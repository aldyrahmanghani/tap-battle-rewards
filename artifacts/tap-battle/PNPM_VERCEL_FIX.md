# Vercel Deployment Fix for pnpm ERR_INVALID_THIS Error

## Perbaikan yang Telah Dilakukan

### 1. vercel.json (Dibuat)
```json
{
  "buildCommand": "pnpm build",
  "installCommand": "pnpm install --frozen-lockfile",
  "framework": null,
  "outputDirectory": "dist/public",
  "devCommand": "pnpm dev",
  "nodeVersion": "18.x",
  "env": {
    "PNPM_VERSION": "8"
  }
}
```

---

## Validasi pnpm-lock.yaml

### Perintah untuk Memvalidasi Lock File

```powershell
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle

# Cek apakah pnpm-lock.yaml ada
Test-Path pnpm-lock.yaml

# Validasi lock file (cek integritas)
pnpm install --frozen-lockfile

# Jika error, regenerate lock file
pnpm install --force
```

### Perintah untuk Membersihkan dan Regenerate Lock File

```powershell
# Hapus lock file lama
Remove-Item pnpm-lock.yaml -Force

# Hapus node_modules
Remove-Item -Recurse -Force node_modules

# Install ulang dengan lock file baru
pnpm install

# Commit lock file baru
git add pnpm-lock.yaml
git commit -m "Regenerate pnpm-lock.yaml"
git push
```

---

## Force Deployment Commands

### Via Vercel CLI

```powershell
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle

# Force redeploy (tanpa cache)
vercel --force

# Force deploy ke production
vercel --prod --force
```

### Via Git (Auto-Deploy)

```powershell
# Push empty commit untuk trigger deploy
git commit --allow-empty -m "Trigger Vercel redeploy"
git push
```

### Via Vercel Dashboard

1. Buka [vercel.com/dashboard](https://vercel.com/dashboard)
2. Klik project Anda
3. Tab "Deployments"
4. Klik titik tiga (⋮) pada deployment terakhir
5. Pilih "Redeploy"

---

## Mitigasi ERR_INVALID_THIS Error di Vercel Dashboard

### Langkah 1: Set Node.js Version

1. Buka Vercel Dashboard → Project Settings
2. Tab "General"
3. Scroll ke "Node.js Version"
4. Set ke: `18.x` atau `20.x`
5. Klik "Save"

### Langkah 2: Set PNPM_VERSION Environment Variable

1. Vercel Dashboard → Project Settings
2. Tab "Environment Variables"
3. Klik "Add New"
4. Name: `PNPM_VERSION`
5. Value: `8` atau `9`
6. Environment: `Production`, `Preview`, `Development`
7. Klik "Save"

### Langkah 3: Override Build Settings

1. Vercel Dashboard → Project Settings
2. Tab "Build & Development Settings"
3. Override:
   - **Build Command**: `pnpm build`
   - **Output Directory**: `dist/public`
   - **Install Command**: `pnpm install --frozen-lockfile`
4. Klik "Save"

### Langkah 4: Clear Cache di Vercel

1. Vercel Dashboard → Project Settings
2. Tab "Functions"
3. Scroll ke "Git Cache"
4. Klik "Clear Cache"
5. Trigger deploy ulang

---

## Alternatif: Gunakan npm sebagai Fallback

Jika pnpm terus bermasalah, gunakan npm:

### 1. Generate package-lock.json
```powershell
# Generate npm lock file dari pnpm
pnpm import

# Atau install ulang dengan npm
npm install
```

### 2. Update vercel.json
```json
{
  "buildCommand": "npm run build",
  "installCommand": "npm install",
  "framework": null,
  "outputDirectory": "dist/public",
  "devCommand": "npm run dev",
  "nodeVersion": "18.x"
}
```

### 3. Update package.json scripts
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build --config vite.config.ts",
    "serve": "vite preview"
  }
}
```

---

## Troubleshooting ERR_INVALID_THIS

### Causa Umum:
1. **pnpm version conflict** antara local dan Vercel
2. **Corrupted lock file** atau dependencies
3. **Node.js version mismatch**
4. **Registry npm issue** (ERR_INVALID_THIS sering terjadi dengan registry yang tidak kompatibel)

### Solusi:

#### 1. Cek pnpm Version
```powershell
# Cek versi local
pnpm --version

# Jika versi lama, upgrade
npm install -g pnpm@latest
```

#### 2. Cek Registry npm
```powershell
# Cek registry yang digunakan
pnpm config get registry

# Set ke npm official registry
pnpm config set registry https://registry.npmjs.org/

# Atau gunakan registry yang lebih stabil
pnpm config set registry https://registry.yarnpkg.com/
```

#### 3. Hapus .npmrc jika Ada
```powershell
# Cek apakah ada .npmrc
Test-Path .npmrc

# Hapus jika ada
Remove-Item .npmrc -Force
```

#### 4. Cek Environment Variables Lokal
```powershell
# Cek apakah ada env vars yang mengganggu
$env:NPM_CONFIG_REGISTRY
$env:NODE_ENV
```

---

## Deployment Workflow yang Disarankan

### Setelah Perbaikan:

```powershell
# 1. Validasi lock file
pnpm install --frozen-lockfile

# 2. Build lokal untuk test
pnpm build

# 3. Jika build sukses, commit perubahan
git add vercel.json pnpm-lock.yaml
git commit -m "Add vercel.json and fix pnpm config"
git push

# 4. Monitor deploy di Vercel Dashboard
# Atau gunakan CLI:
vercel logs
```

---

## Cek Status Deployment

```powershell
# Lihat list deployment
vercel list

# Cek status deployment terakhir
vercel inspect

# Lihat logs deployment
vercel logs

# Cek environment variables
vercel env ls
```

---

## Jika Masih Gagal: Hubungkan ke GitHub

Cara paling stabil adalah melalui GitHub integration:

1. **Push ke GitHub**
```powershell
git init
git add .
git commit -m "Initial commit with vercel.json"
git remote add origin https://github.com/USERNAME/tap-battle-rewards.git
git branch -M main
git push -u origin main
```

2. **Hubungkan ke Vercel**
- Buka vercel.com
- "Add New" → "Project"
- Pilih repository GitHub
- Vercel akan otomatis mendeteksi konfigurasi
- Klik "Deploy"

3. **Vercel akan otomatis:**
- Mendeteksi pnpm dari pnpm-lock.yaml
- Menggunakan Node.js version yang sesuai
- Build dengan konfigurasi yang benar

---

## Ringkasan Perintah Cepat

```powershell
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle

# 1. Validasi dan regenerate lock file
Remove-Item pnpm-lock.yaml -Force
Remove-Item -Recurse -Force node_modules
pnpm install

# 2. Test build lokal
pnpm build

# 3. Commit perubahan
git add vercel.json pnpm-lock.yaml
git commit -m "Fix pnpm configuration for Vercel"
git push

# 4. Force deploy via CLI
vercel --prod --force

# 5. Atau trigger via GitHub (auto-deploy)
git commit --allow-empty -m "Trigger redeploy"
git push
```
