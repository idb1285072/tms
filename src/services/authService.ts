import { z } from 'zod';
import {
  AppError,
  BatchSchema,
  ProfileSchema,
  SignInInputSchema,
  SignUpInputSchema,
  type Batch,
  type Profile,
  type SignInInput,
  type SignUpInput,
} from '../types/auth';
import { getSupabaseClient } from './supabaseClient';
import { clearOfflineToken, saveOfflineToken } from './tokenStorage';

const ApproveResponseSchema = z.object({
  token: z.string().min(1).optional(),
  profile: ProfileSchema,
});

export async function signUpStudent(input: SignUpInput, deviceId: string): Promise<Profile> {
  const valid = SignUpInputSchema.parse(input);
  const supabase = await getSupabaseClient();

  const { data, error } = await supabase.auth.signUp({
    email: valid.email,
    password: valid.password,
  });

  if (error || !data.user) {
    throw new AppError('INVALID_CREDENTIALS', error?.message ?? 'Unable to create account.');
  }

  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: data.user.id,
      full_name: valid.fullName,
      role: 'student',
      device_id: deviceId,
      approval_status: 'pending',
    })
    .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
    .single();

  if (profileError) {
    throw new AppError('NETWORK_ERROR', profileError.message);
  }

  return ProfileSchema.parse(profileData);
}

export async function signInUser(input: SignInInput): Promise<Profile> {
  const valid = SignInInputSchema.parse(input);
  const supabase = await getSupabaseClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: valid.email,
    password: valid.password,
  });

  if (error) {
    throw new AppError('INVALID_CREDENTIALS', error.message);
  }

  return fetchMyProfile(data.user.id);
}

export async function signOutUser(): Promise<void> {
  try {
    const supabase = await getSupabaseClient();
    await supabase.auth.signOut();
  } finally {
    await clearOfflineToken();
  }
}

export async function fetchMyProfile(userId: string): Promise<Profile> {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
    .eq('id', userId)
    .single();

  if (error) {
    throw new AppError('NETWORK_ERROR', error.message);
  }

  return ProfileSchema.parse(data);
}

export async function fetchBatches(): Promise<Batch[]> {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase
    .from('batches')
    .select('id, name, description, is_active')
    .order('name', { ascending: true });

  if (error) {
    throw new AppError('NETWORK_ERROR', error.message);
  }

  return z.array(BatchSchema).parse(data);
}

export async function fetchManagedStudents(): Promise<Profile[]> {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, batch_id, device_id, approval_status, expires_at')
    .eq('role', 'student')
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError('NETWORK_ERROR', error.message);
  }

  return z.array(ProfileSchema).parse(data);
}

export interface ApproveStudentRequest {
  studentId: string;
  batchId: string | null;
  action: 'approve' | 'suspend' | 'reset_device';
  expiresInDays?: number;
}

/** Calls the approve-student Edge Function to update status/batch and mint an ES256 offline JWT. */
export async function manageStudentViaEdge(
  payload: ApproveStudentRequest
): Promise<{ profile: Profile; token?: string | undefined }> {
  const supabase = await getSupabaseClient();
  const res = await supabase.functions.invoke<unknown>('approve-student', {
    body: payload,
  });

  if (res.error) {
    const msg = res.error instanceof Error ? res.error.message : 'Edge function failed.';
    throw new AppError('FORBIDDEN', msg);
  }

  return ApproveResponseSchema.parse(res.data);
}

/** Fetches a fresh offline JWT for the currently logged-in approved student. */
export async function refreshMyOfflineToken(): Promise<string> {
  const supabase = await getSupabaseClient();
  const res = await supabase.functions.invoke<unknown>('approve-student', {
    body: { action: 'refresh_self' },
  });

  if (res.error) {
    const msg = res.error instanceof Error ? res.error.message : 'Unable to refresh token.';
    throw new AppError('FORBIDDEN', msg);
  }

  const parsed = z.object({ token: z.string().min(1) }).parse(res.data);
  await saveOfflineToken(parsed.token);
  return parsed.token;
}
