---
name: add-content-pack
description: Publish a new or updated chapter JSON pack to the private master-cottage-content GitHub repository and update manifest.json with its SHA-256 checksum.
---

# Add Content Pack Skill

## 1. Validate Pack Locally
Ensure the JSON file conforms to `ContentPackSchema` in `src/types/content.ts` (and `digitize-board-questions` rules).

## 2. Compute SHA-256 & Byte Size
```powershell
$bytes = [IO.File]::ReadAllBytes("packs/ict/chapter-02-python.json")
$sha256 = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($bytes)).Replace("-","").ToLower()
Write-Output "sha256=$sha256 size=$($bytes.Length)"
```

## 3. Update `manifest.json` in `master-cottage-content`
- Add or update the pack entry in `manifest.json` with the new `version` (semver bump, e.g. `"1.0.1"`), `sha256`, and `size_bytes`.
- Path MUST match the Edge Function allowlist regex: `^(manifest\.json|(packs|templates)\/[a-z0-9/_-]+\.json)$` (lowercase letters, digits, `/`, `_`, `-` only).

## 4. Push to `master-cottage-content`
Commit and push both the pack file and updated `manifest.json` to `main` in `idb1285072/master-cottage-content`. Approved students will automatically download only the changed pack on their next sync.
