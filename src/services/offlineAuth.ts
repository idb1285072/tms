import { importJWK, jwtVerify, errors as joseErrors, type JWK } from 'jose';
import { AppError, OfflineJwtPayloadSchema, type OfflineJwtPayload } from '../types/auth';

const EXPECTED_ISSUER = 'master-cottage';
const EXPECTED_AUDIENCE = 'master-cottage-student';

function parsePublicJwk(rawJwk?: string): JWK {
  const source = rawJwk ?? (import.meta.env.VITE_OFFLINE_JWT_PUBLIC_KEY as string | undefined);
  if (!source) {
    throw new AppError(
      'CONFIG_MISSING',
      'Offline JWT public key is missing. Set VITE_OFFLINE_JWT_PUBLIC_KEY.'
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new AppError('INVALID_TOKEN', 'Invalid offline public key format.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new AppError('INVALID_TOKEN', 'Invalid offline public key object.');
  }

  return parsed;
}

/**
 * Verifies an ES256 offline JWT 100% locally without network access.
 * Enforces signature, issuer, audience, expiration, and exact device_id match.
 */
export async function verifyOfflineJwt(
  token: string,
  currentDeviceId: string,
  publicKeyJwkJson?: string
): Promise<OfflineJwtPayload> {
  if (!token) {
    throw new AppError('TOKEN_MISSING', 'No offline authorization token found.');
  }

  const jwk = parsePublicJwk(publicKeyJwkJson);
  const key = await importJWK(jwk, 'ES256');

  let rawPayload: unknown;
  try {
    const verified = await jwtVerify(token, key, {
      algorithms: ['ES256'],
      issuer: EXPECTED_ISSUER,
      audience: EXPECTED_AUDIENCE,
    });
    rawPayload = verified.payload;
  } catch (err: unknown) {
    if (err instanceof joseErrors.JWTExpired) {
      throw new AppError('TOKEN_EXPIRED', 'Your offline access token has expired. Connect to sync.');
    }
    throw new AppError('INVALID_TOKEN', 'Offline access token signature is invalid.');
  }

  const parsed = OfflineJwtPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    throw new AppError('INVALID_TOKEN', 'Offline access token payload is malformed.');
  }

  if (parsed.data.device_id !== currentDeviceId) {
    throw new AppError(
      'DEVICE_MISMATCH',
      'This account is locked to another device. Ask your teacher to reset your device lock.'
    );
  }

  return parsed.data;
}
