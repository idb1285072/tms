import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import { importJWK, SignJWT } from 'https://esm.sh/jose@5.9.6';
import { z } from 'https://esm.sh/zod@3.24.1';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const RequestSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('approve'),
    studentId: z.string().uuid(),
    batchId: z.string().uuid().nullable(),
    expiresInDays: z.number().int().min(1).max(365).default(90),
  }),
  z.object({
    action: z.literal('suspend'),
    studentId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('reset_device'),
    studentId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('refresh_self'),
  }),
]);

async function mintOfflineJwt(profile: {
  id: string;
  device_id: string;
  batch_id: string | null;
  role: string;
  full_name: string;
  expires_at: string;
}): Promise<string> {
  const rawPrivateJwk = Deno.env.get('OFFLINE_JWT_PRIVATE_KEY');
  if (!rawPrivateJwk) {
    throw new Error('Missing OFFLINE_JWT_PRIVATE_KEY secret');
  }

  const privateKey = await importJWK(JSON.parse(rawPrivateJwk), 'ES256');
  const expSeconds = Math.floor(new Date(profile.expires_at).getTime() / 1000);

  return new SignJWT({
    device_id: profile.device_id,
    batch_id: profile.batch_id,
    role: profile.role,
    full_name: profile.full_name,
  })
    .setProtectedHeader({ alg: 'ES256' })
    .setSubject(profile.id)
    .setIssuer('master-cottage')
    .setAudience('master-cottage-student')
    .setIssuedAt()
    .setExpirationTime(expSeconds)
    .sign(privateKey);
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json({ error: 'Missing Authorization header' }, { status: 401, headers: CORS_HEADERS });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await callerClient.auth.getUser();
    if (userErr || !userData.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: CORS_HEADERS });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const body = RequestSchema.parse(await req.json());

    if (body.action === 'refresh_self') {
      const { data: selfProfile, error: selfErr } = await adminClient
        .from('profiles')
        .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
        .eq('id', userData.user.id)
        .single();

      if (selfErr || !selfProfile || selfProfile.approval_status !== 'approved' || !selfProfile.device_id) {
        return Response.json({ error: 'Account not approved for offline token' }, { status: 403, headers: CORS_HEADERS });
      }

      const token = await mintOfflineJwt({
        ...selfProfile,
        expires_at: selfProfile.expires_at ?? new Date(Date.now() + 90 * 86400_000).toISOString(),
      });

      return Response.json({ token }, { status: 200, headers: CORS_HEADERS });
    }

    // All management actions require approved teacher or admin
    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role, approval_status')
      .eq('id', userData.user.id)
      .single();

    if (!callerProfile || !['teacher', 'admin'].includes(callerProfile.role) || callerProfile.approval_status !== 'approved') {
      return Response.json({ error: 'Forbidden: teacher/admin required' }, { status: 403, headers: CORS_HEADERS });
    }

    if (body.action === 'suspend') {
      const { data: updated, error } = await adminClient
        .from('profiles')
        .update({ approval_status: 'suspended', updated_at: new Date().toISOString() })
        .eq('id', body.studentId)
        .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
        .single();

      if (error || !updated) {
        return Response.json({ error: error?.message ?? 'Update failed' }, { status: 400, headers: CORS_HEADERS });
      }
      return Response.json({ profile: updated }, { status: 200, headers: CORS_HEADERS });
    }

    if (body.action === 'reset_device') {
      const { data: updated, error } = await adminClient
        .from('profiles')
        .update({ device_id: null, updated_at: new Date().toISOString() })
        .eq('id', body.studentId)
        .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
        .single();

      if (error || !updated) {
        return Response.json({ error: error?.message ?? 'Reset failed' }, { status: 400, headers: CORS_HEADERS });
      }
      return Response.json({ profile: updated }, { status: 200, headers: CORS_HEADERS });
    }

    const expiresAt = new Date(Date.now() + body.expiresInDays * 86400_000).toISOString();
    const { data: approved, error: approveErr } = await adminClient
      .from('profiles')
      .update({
        approval_status: 'approved',
        batch_id: body.batchId,
        expires_at: expiresAt,
        approved_by: userData.user.id,
        approved_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', body.studentId)
      .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
      .single();

    if (approveErr || !approved) {
      return Response.json({ error: approveErr?.message ?? 'Approval failed' }, { status: 400, headers: CORS_HEADERS });
    }

    const token = approved.device_id
      ? await mintOfflineJwt({ ...approved, expires_at: expiresAt })
      : undefined;

    return Response.json({ profile: approved, token }, { status: 200, headers: CORS_HEADERS });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Bad request';
    return Response.json({ error: message }, { status: 400, headers: CORS_HEADERS });
  }
});
