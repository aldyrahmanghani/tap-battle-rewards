# Cache Cleanup Commands for Firebase Build Error

## Perintah untuk Membersihkan Cache Build

### Windows (PowerShell)

```powershell
# Masuk ke direktori project
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle

# Hapus cache Vite
Remove-Item -Recurse -Force node_modules\.vite -ErrorAction SilentlyContinue

# Hapus cache build
Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue

# Hapus cache pnpm
Remove-Item -Recurse -Force node_modules\.pnpm -ErrorAction SilentlyContinue

# Reinstall dependencies (opsional, jika masih error)
pnpm install

# Build project
pnpm build
```

### Windows (CMD)

```cmd
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle

rmdir /s /q node_modules\.vite 2>nul
rmdir /s /q dist 2>nul
rmdir /s /q node_modules\.pnpm 2>nul

pnpm install
pnpm build
```

### Linux/Mac

```bash
cd c:/Users/ASUS/Downloads/Tap-Battle-Rewards/artifacts/tap-battle

rm -rf node_modules/.vite
rm -rf dist
rm -rf node_modules/.pnpm

pnpm install
pnpm build
```

---

## Perintah Satu Baris (Quick Fix)

### PowerShell
```powershell
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle; Remove-Item -Recurse -Force node_modules\.vite,dist -ErrorAction SilentlyContinue; pnpm build
```

### CMD
```cmd
cd c:\Users\ASUS\Downloads\Tap-Battle-Rewards\artifacts\tap-battle && rmdir /s /q node_modules\.vite dist 2>nul && pnpm build
```

---

## Perbaikan yang Telah Dilakukan

### 1. vite.config.ts - optimizeDeps
```typescript
optimizeDeps: {
  include: [
    "firebase/app",
    "firebase/auth",
    "firebase/firestore",
  ],
},
```

### 2. vite.config.ts - manualChunks
```typescript
manualChunks: {
  vendor: ["react", "react-dom"],
  firebase: ["firebase/app", "firebase/auth", "firebase/firestore"], // Fixed: was ["firebase"]
  radix: [...],
},
```

### 3. Firebase Imports (Sudah Benar)
Semua file di src/ sudah menggunakan modular SDK:
- ✅ `import { initializeApp } from "firebase/app"`
- ✅ `import { getAuth } from "firebase/auth"`
- ✅ `import { getFirestore } from "firebase/firestore"`

---

## Jika Masih Error Setelah Cleanup

### Cek Versi Firebase
```bash
# Cek versi Firebase yang terinstall
pnpm list firebase

# Jika versi lama, upgrade ke v9+
pnpm add firebase@latest
```

### Cek Environment Variables
Pastikan file `.env` ada di `artifacts/tap-battle/.env`:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

### Reinstall Semua Dependencies
```powershell
# Hapus node_modules seluruhnya
Remove-Item -Recurse -Force node_modules

# Install ulang
pnpm install

# Build
pnpm build
```

---

## Verifikasi Build Sukses

Setelah build selesai, cek:
```powershell
# Pastikan folder dist/public terbentuk
ls dist/public

# Pastikan index.html ada
ls dist/public/index.html
```

Jika build sukses, lanjutkan ke deployment:
```bash
vercel --prod
```
