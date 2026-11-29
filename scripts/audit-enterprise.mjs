import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const DIST_ASSETS = path.join(ROOT, 'dist', 'assets');

const FORBIDDEN_PATTERNS = [
  'GITHUB_CONTENT_PAT',
  'SUPABASE_SERVICE_ROLE_KEY',
  'OFFLINE_JWT_PRIVATE_KEY',
  'ghp_',
  'ATATT',
  'fonts.googleapis.com',
  'cdn.jsdelivr.net',
  'unpkg.com',
];

function fail(msg) {
  console.error(`AUDIT FAILED: ${msg}`);
  process.exit(1);
}

if (!fs.existsSync(DIST_ASSETS)) {
  fail('dist/assets does not exist. Run npm run build first.');
}

const files = fs.readdirSync(DIST_ASSETS);
let initialJsGzipBytes = 0;

for (const file of files) {
  if (!file.endsWith('.js')) continue;
  const fullPath = path.join(DIST_ASSETS, file);
  const content = fs.readFileSync(fullPath, 'utf8');

  for (const pat of FORBIDDEN_PATTERNS) {
    if (content.includes(pat)) {
      fail(`Forbidden string "${pat}" found in ${file}`);
    }
  }

  if (file.startsWith('index-') || file.startsWith('vendor-')) {
    const gz = zlib.gzipSync(Buffer.from(content, 'utf8'));
    initialJsGzipBytes += gz.length;
  }
}

const initialKb = initialJsGzipBytes / 1024;
console.log(`Initial JS (vendor + index) gzipped: ${initialKb.toFixed(2)} KB (budget: < 120 KB)`);
if (initialKb >= 120) {
  fail(`Initial JS bundle ${initialKb.toFixed(2)} KB exceeds 120 KB budget.`);
}

const manifestXml = fs.readFileSync(
  path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'),
  'utf8'
);
if (!manifestXml.includes('android:usesCleartextTraffic="false"')) {
  fail('AndroidManifest.xml missing usesCleartextTraffic="false"');
}
if (!manifestXml.includes('android:allowBackup="false"')) {
  fail('AndroidManifest.xml missing allowBackup="false"');
}

const buildGradle = fs.readFileSync(path.join(ROOT, 'android', 'app', 'build.gradle'), 'utf8');
if (!buildGradle.includes('minifyEnabled true')) {
  fail('android/app/build.gradle missing minifyEnabled true');
}

const vercelJson = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
if (!vercelJson.includes('Content-Security-Policy')) {
  fail('vercel.json missing Content-Security-Policy header');
}

console.log('ALL ENTERPRISE SECURITY & PERFORMANCE AUDITS PASSED.');
