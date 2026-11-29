import { z } from 'zod';

export type AuthErrorCode =
  | 'CONFIG_MISSING'
  | 'NETWORK_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_MISSING'
  | 'TOKEN_EXPIRED'
  | 'DEVICE_MISMATCH'
  | 'INVALID_TOKEN'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR';

/** Typed domain error surfaced safely to UI without leaking internal stack traces. */
export class AppError extends Error {
  public readonly code: AuthErrorCode;

  public constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
  }
}

export const ApprovalStatusSchema = z.enum(['pending', 'approved', 'suspended']);
export type ApprovalStatus = z.infer<typeof ApprovalStatusSchema>;

export const UserRoleSchema = z.enum(['student', 'teacher', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const ProfileSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().min(1),
  role: UserRoleSchema,
  batch_id: z.string().uuid().nullable(),
  device_id: z.string().nullable(),
  approval_status: ApprovalStatusSchema,
  expires_at: z.string().nullable(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const BatchSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  is_active: z.boolean(),
});
export type Batch = z.infer<typeof BatchSchema>;

export const OfflineJwtPayloadSchema = z.object({
  sub: z.string().uuid(),
  device_id: z.string().min(1),
  batch_id: z.string().uuid().nullable(),
  role: UserRoleSchema,
  full_name: z.string().min(1),
  exp: z.number().int().positive(),
  iss: z.literal('master-cottage'),
  aud: z.literal('master-cottage-student'),
});
export type OfflineJwtPayload = z.infer<typeof OfflineJwtPayloadSchema>;

export const SignUpInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
export type SignUpInput = z.infer<typeof SignUpInputSchema>;

export const SignInInputSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type SignInInput = z.infer<typeof SignInInputSchema>;
