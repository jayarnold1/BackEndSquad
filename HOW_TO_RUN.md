# 🏥 Medicare - Cara Menjalankan

## Requirements
- Node.js v18+
- pnpm (frontend) / npm (backend)

## 🖥️ Frontend
```bash
cd Medicare_TimBebasAja   # folder ini
pnpm install              # jika belum ada node_modules
pnpm dev                  # jalankan di http://localhost:5173
```

## ⚙️ Backend
```bash
cd backend
npm install               # jika belum ada node_modules
cp .env.example .env      # isi DATABASE_URL, JWT_SECRET, dll
npx prisma generate       # generate Prisma client
npm run dev               # jalankan di http://localhost:5005
```

## 🔗 Environment Variables (Backend .env)
```
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-key"
FIREBASE_PROJECT_ID="..."
SUPABASE_URL="..."
SUPABASE_KEY="..."
PORT=5005
NODE_ENV=development
```

## 📋 API Endpoints
- Backend: `https://api.medicares.site/api` (production)
- Local: `http://localhost:5005/api`

Untuk development lokal, ubah `API_BASE_URL` di `src/Services/api.ts`.

## 🔥 Fitur yang Sudah Terhubung ke API
- ✅ Auth (Login, Register, OTP, Google, Forgot Password)
- ✅ Doctor Search (fetch dari API, fallback ke data lokal)
- ✅ Appointments (create sync ke API + context lokal)
- ✅ Lab Results (fetch dari API, fallback)
- ✅ Health Tips (fetch dari API, fallback)
- ✅ Blood Donation (API endpoints diperbaiki)
- ✅ Community Forum (API endpoints diperbaiki)
- ✅ Cart & Payment (API terhubung)
- ✅ Pharmacy Order (API terhubung)
- ✅ Referral System (sudah pakai API)
- ✅ Admin Dashboard (live stats dari API)
- ✅ Admin Inventory (fetch dari adminApi)
- ✅ Admin Tips (fetch dari adminApi, fallback localStorage)
- ✅ Emergency Button (trigger API + geolocation)
