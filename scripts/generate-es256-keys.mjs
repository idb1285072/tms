import { exportJWK, generateKeyPair } from 'jose';

const { publicKey, privateKey } = await generateKeyPair('ES256', { extractable: true });
const publicJwk = await exportJWK(publicKey);
const privateJwk = await exportJWK(privateKey);

console.log('=== 1. CLIENT PUBLIC KEY (set as VITE_OFFLINE_JWT_PUBLIC_KEY in .env / Vercel) ===');
console.log(JSON.stringify(publicJwk));
console.log('');
console.log('=== 2. SERVER PRIVATE KEY (set as OFFLINE_JWT_PRIVATE_KEY in Supabase Secrets) ===');
console.log(JSON.stringify(privateJwk));
