# Deployment Guide: Tap Battle Rewards to Vercel

## Metode 1: Deployment via Vercel CLI (Cepat & Langsung)

### Langkah 1: Install Vercel CLI
```bash
# Install Vercel CLI secara global
npm install -g vercel
```

### Langkah 2: Login ke Vercel
```bash
# Login ke akun Vercel Anda
vercel login
```
- Browser akan terbuka untuk login
- Pilih akun GitHub/Google Anda

### Langkah 3: Build Project
```bash
# Masuk ke direktori project
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle

# Build project untuk produksi
pnpm build
```

### Langkah 4: Deploy ke Vercel
```bash
# Deploy ke Vercel (preview)
vercel

# Deploy ke production (langsung live)
vercel --prod
```

### Langkah 5: Konfirmasi Konfigurasi
Saat ditanya, jawab dengan:
- **Set up and deploy?** → `Y`
- **Link to existing project?** → `N` (untuk project baru)
- **Project name** → `tap-battle-rewards` (atau nama lain)
- **Directory** → `./` (default)
- **Override settings?** → `N` (gunakan default)

Setelah selesai, Anda akan mendapatkan URL seperti:
- Preview: `https://tap-battle-rewards-xyz.vercel.app`
- Production: `https://tap-battle-rewards.vercel.app`

---

## Metode 2: Deployment via GitHub (Auto-Deploy) - Disarankan

### Langkah 1: Push ke GitHub
```bash
# Inisialisasi git jika belum
git init

# Tambahkan semua file
git add .

# Commit pertama
git commit -m "Initial commit: Tap Battle Rewards PWA"

# Buat repository baru di GitHub (manual di browser)
# Lalu hubungkan:
git remote add origin https://github.com/USERNAME/tap-battle-rewards.git

# Push ke GitHub
git branch -M main
git push -u origin main
```

### Langkah 2: Hubungkan ke Vercel
1. Buka [vercel.com](https://vercel.com)
2. Login dengan akun GitHub Anda
3. Klik "Add New" → "Project"
4. Pilih repository `tap-battle-rewards`
5. Vercel akan otomatis mendeteksi konfigurasi

### Langkah 3: Konfigurasi Build di Vercel
Vercel akan otomatis mendeteksi:
- **Framework Preset**: Vite
- **Build Command**: `pnpm build`
- **Output Directory**: `dist/public`

Jika tidak terdeteksi, set manual:
```yaml
Build Command: pnpm build
Output Directory: dist/public
Install Command: pnpm install
```

### Langkah 4: Deploy
Klik "Deploy" dan tunggu beberapa detik. URL akan muncul setelah selesai.

### Langkah 5: Auto-Deploy Setup
Setelah terhubung ke GitHub:
- Setiap `git push` ke branch `main` akan otomatis trigger deploy
- Deploy akan berjalan di background
- URL akan otomatis update setelah deploy selesai

---

## Metode 3: Deployment ke Netlify (Alternatif Gratis)

### Via CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist/public
```

### Via GitHub (Auto-Deploy)
1. Buka [netlify.com](https://netlify.com)
2. Login dengan GitHub
3. "Add new site" → "Import an existing project"
4. Pilih repository
5. Konfigurasi:
   - Build command: `pnpm build`
   - Publish directory: `dist/public`

---

## Tips: Membuat Domain Bawaan Terlihat Profesional

### 1. Pilih Nama Project yang Bagus
- **Buruk**: `tap-battle-123`, `game-v2`, `my-game`
- **Baik**: `tap-battle-rewards`, `monster-tap-game`, `battle-heroes`

### 2. Gunakan Subdomain yang Pendek
Vercel memberikan format: `project-name.vercel.app`
- Hindari nama terlalu panjang
- Gunakan kebab-case (bukan snake_case)
- Contoh: `tapbattle.vercel.app` (lebih pendek dari `tap-battle-rewards.vercel.app`)

### 3. Custom Domain Gratis (Subdomain)
Vercel dan Netlify mendukung subdomain gratis jika Anda punya domain utama:
- `game.yourdomain.com`
- `play.yourdomain.com`

### 4. Gunakan Domain Murah
Jika ingin domain sendiri:
- **Namecheap**: ~$10/tahun
- **Cloudflare**: ~$10/tahun (gratis SSL)
- **GoDaddy**: ~$12/tahun

### 5. Konfigurasi SEO Meta Tags
Tambahkan di `index.html`:
```html
<meta name="description" content="Battle monsters, earn rewards, and become the ultimate champion!">
<meta property="og:title" content="Tap Battle Rewards">
<meta property="og:description" content="Battle monsters, earn rewards!">
<meta property="og:image" content="/opengraph.jpg">
```

### 6. Aktifkan HTTPS
Vercel dan Netlify otomatis menyediakan HTTPS gratis (Let's Encrypt).

---

## Troubleshooting

### Build Gagal di Vercel
```bash
# Cek error di Vercel dashboard
# Pastikan package.json memiliki script build:
"scripts": {
  "build": "vite build --config vite.config.ts"
}
```

### Output Directory Salah
Jika Vercel tidak menemukan file:
- Set manual: `dist/public`
- Atau ubah vite.config.ts:
```ts
build: {
  outDir: "dist", // Ubah dari "dist/public"
}
```

### Environment Variables
Jika menggunakan Firebase atau API keys:
1. Buka Vercel Dashboard → Settings → Environment Variables
2. Tambahkan variabel:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_PROJECT_ID`
3. Re-deploy setelah menambahkan

### PWA Tidak Terinstall
Pastikan:
- HTTPS aktif (otomatis di Vercel)
- Icons ada di folder `public/`
- Manifest valid (cek di DevTools)

---

## Perbandingan Platform

| Platform | Gratis | Auto-Deploy | Custom Domain | Speed |
|----------|--------|-------------|---------------|-------|
| Vercel   | ✅     | ✅          | ✅            | ⭐⭐⭐⭐⭐ |
| Netlify  | ✅     | ✅          | ✅            | ⭐⭐⭐⭐ |
| GitHub   | ✅     | ✅          | ❌            | ⭐⭐⭐ |
| Firebase  | ✅     | ✅          | ✅            | ⭐⭐⭐⭐ |

**Rekomendasi**: Vercel (tercepat, paling mudah, auto-deploy terbaik)

---

## Workflow Development yang Disarankan

```bash
# 1. Buat branch untuk fitur baru
git checkout -b feature/new-feature

# 2. Lakukan perubahan
# ... coding ...

# 3. Commit dan push
git add .
git commit -m "Add new feature"
git push origin feature/new-feature

# 4. Buat Pull Request di GitHub
# 5. Merge ke main → Auto-deploy ke production
```

---

## Cek Deployment Status

### Via Vercel CLI
```bash
# Lihat list project
vercel list

# Cek status deploy terakhir
vercel inspect

# Lihat logs
vercel logs
```

### Via Dashboard
- Buka [vercel.com/dashboard](https://vercel.com/dashboard)
- Klik project Anda
- Lihat tab "Deployments"

---

## Update Konten Tanpa Deploy Baru

Untuk konten statis (gambar, teks), Vercel akan otomatis cache. Untuk memaksa update:
```bash
# Re-deploy manual
vercel --prod
```

Atau tambahkan query string di URL:
`https://tap-battle-rewards.vercel.app?v=2`

---

## Monitoring dan Analytics

### Vercel Analytics
1. Buka Vercel Dashboard
2. Tab "Analytics"
3. Aktifkan (gratis)

### Google Analytics
Tambahkan di `index.html`:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## Ringkasan Perintah Cepat

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Build
pnpm build

# Deploy preview
vercel

# Deploy production
vercel --prod

# Cek status
vercel list
```

---

## Langkah Berikutnya Setelah Deploy

1. **Test PWA Installation**
   - Buka di HP Android
   - Tap "Add to Home Screen"
   - Verifikasi app terinstall

2. **Test Offline Mode**
   - Matikan WiFi
   - Buka app
   - Verifikasi masih bisa dibuka

3. **Test Iklan**
   - Verifikasi AdSense script terload
   - Test rewarded ads

4. **Share URL**
   - Share ke teman untuk testing
   - Kumpulkan feedback

5. **Monitor Analytics**
   - Lihat traffic dan user behavior
   - Optimize berdasarkan data

---

## Support

- Vercel Docs: https://vercel.com/docs
- Vercel Community: https://vercel.com/community
- GitHub Issues: https://github.com/vercel/vercel/issues
