import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import { z } from 'https://esm.sh/zod@3.24.1';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Strict allowlist prevents path traversal (../) or arbitrary repo file reads
const ALLOWED_PATH_REGEX = /^(manifest\.json|(packs|templates)\/[a-z0-9/_-]+\.json)$/;

const RequestSchema = z.object({
  path: z.string().regex(ALLOWED_PATH_REGEX, 'Invalid content path'),
  deviceId: z.string().min(1).max(128),
});

// Simple in-memory per-device rate limiter (max 60 requests / minute per warm isolate)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(deviceId: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(deviceId);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(deviceId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    return false;
  }
  bucket.count += 1;
  return true;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: CORS_HEADERS });
    }

    const body = RequestSchema.parse(await req.json());
    if (!checkRateLimit(body.deviceId)) {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429, headers: CORS_HEADERS });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const githubPat = Deno.env.get('GITHUB_CONTENT_PAT');
    const contentRepo = Deno.env.get('GITHUB_CONTENT_REPO') ?? 'idb1285072/master-cottage-content';

    if (!githubPat) {
      return Response.json({ error: 'Content proxy not configured' }, { status: 500, headers: CORS_HEADERS });
    }

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await callerClient.auth.getUser();
    if (userErr || !userData.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: CORS_HEADERS });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: profile } = await adminClient
      .from('profiles')
      .select('approval_status, device_id, expires_at')
      .eq('id', userData.user.id)
      .single();

    if (
      !profile ||
      profile.approval_status !== 'approved' ||
      profile.device_id !== body.deviceId ||
      (profile.expires_at && new Date(profile.expires_at).getTime() <= Date.now())
    ) {
      return Response.json({ error: 'Forbidden' }, { status: 403, headers: CORS_HEADERS });
    }

    const ghResp = await fetch(
      `https://api.github.com/repos/${contentRepo}/contents/${body.path}`,
      {
        headers: {
          Authorization: `Bearer ${githubPat}`,
          Accept: 'application/vnd.github.raw+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      }
    );

    if (!ghResp.ok) {
      return Response.json(
        { error: `Content fetch failed (${ghResp.status})` },
        { status: ghResp.status === 404 ? 404 : 502, headers: CORS_HEADERS }
      );
    }

    const contentText = await ghResp.text();
    const parsedJson: unknown = JSON.parse(contentText);
    return Response.json(parsedJson, { status: 200, headers: CORS_HEADERS });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Bad request';
    return Response.json({ error: message }, { status: 400, headers: CORS_HEADERS });
  }
});
