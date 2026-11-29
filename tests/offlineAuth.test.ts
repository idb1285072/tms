import { describe, expect, it } from 'vitest';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { verifyOfflineJwt } from '../src/services/offlineAuth';
import { AppError } from '../src/types/auth';

async function createTestKeyPair() {
  const { publicKey, privateKey } = await generateKeyPair('ES256');
  const publicJwk = await exportJWK(publicKey);
  return { privateKey, publicJwkJson: JSON.stringify(publicJwk) };
}

describe('verifyOfflineJwt', () => {
  it('verifies a valid ES256 token with matching device_id', async () => {
    const { privateKey, publicJwkJson } = await createTestKeyPair();
    const token = await new SignJWT({
      device_id: 'android-dev-123',
      batch_id: '11111111-1111-4111-8111-111111111111',
      role: 'student',
      full_name: 'Ayesha Rahman',
    })
      .setProtectedHeader({ alg: 'ES256' })
      .setSubject('22222222-2222-4222-8222-222222222222')
      .setIssuer('master-cottage')
      .setAudience('master-cottage-student')
      .setIssuedAt()
      .setExpirationTime('2h')
      .sign(privateKey);

    const payload = await verifyOfflineJwt(token, 'android-dev-123', publicJwkJson);
    expect(payload.full_name).toBe('Ayesha Rahman');
    expect(payload.device_id).toBe('android-dev-123');
  });

  it('rejects a token when device_id does not match', async () => {
    const { privateKey, publicJwkJson } = await createTestKeyPair();
    const token = await new SignJWT({
      device_id: 'android-dev-123',
      batch_id: null,
      role: 'student',
      full_name: 'Ayesha Rahman',
    })
      .setProtectedHeader({ alg: 'ES256' })
      .setSubject('22222222-2222-4222-8222-222222222222')
      .setIssuer('master-cottage')
      .setAudience('master-cottage-student')
      .setIssuedAt()
      .setExpirationTime('2h')
      .sign(privateKey);

    await expect(
      verifyOfflineJwt(token, 'other-device-999', publicJwkJson)
    ).rejects.toMatchObject({ code: 'DEVICE_MISMATCH' } satisfies Partial<AppError>);
  });

  it('rejects an expired token', async () => {
    const { privateKey, publicJwkJson } = await createTestKeyPair();
    const expiredAt = Math.floor(Date.now() / 1000) - 60;
    const token = await new SignJWT({
      device_id: 'android-dev-123',
      batch_id: null,
      role: 'student',
      full_name: 'Ayesha Rahman',
    })
      .setProtectedHeader({ alg: 'ES256' })
      .setSubject('22222222-2222-4222-8222-222222222222')
      .setIssuer('master-cottage')
      .setAudience('master-cottage-student')
      .setExpirationTime(expiredAt)
      .sign(privateKey);

    await expect(
      verifyOfflineJwt(token, 'android-dev-123', publicJwkJson)
    ).rejects.toMatchObject({ code: 'TOKEN_EXPIRED' } satisfies Partial<AppError>);
  });

  it('rejects a token signed by a different key', async () => {
    const { privateKey } = await createTestKeyPair();
    const { publicJwkJson: otherPublicJwkJson } = await createTestKeyPair();

    const token = await new SignJWT({
      device_id: 'android-dev-123',
      batch_id: null,
      role: 'student',
      full_name: 'Ayesha Rahman',
    })
      .setProtectedHeader({ alg: 'ES256' })
      .setSubject('22222222-2222-4222-8222-222222222222')
      .setIssuer('master-cottage')
      .setAudience('master-cottage-student')
      .setExpirationTime('2h')
      .sign(privateKey);

    await expect(
      verifyOfflineJwt(token, 'android-dev-123', otherPublicJwkJson)
    ).rejects.toMatchObject({ code: 'INVALID_TOKEN' } satisfies Partial<AppError>);
  });
});
