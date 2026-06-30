# 🐾 Pet Premium Care

A production-ready, full-stack pet adoption & marketplace application. A pixel-perfect
Expo (React Native) mobile client wired to a secure Express + Prisma + PostgreSQL backend
with real-time chat over Socket.IO.

> The mobile UI is implemented from the Figma designs in [`Screens/`](Screens) and is
> intentionally left visually unchanged — every screen is wired to real backend APIs,
> auth, maps, location, and image uploads behind the existing design.

---

## ✨ Features

- **Authentication** — email/password + JWT, phone OTP verification, secure token storage.
- **Pet marketplace** — browse, search & filter listings, view details, create/manage your own listings with photos.
- **Shops** — register a shop, manage a shop dashboard, browse shop details & services.
- **Favorites / Wishlist** — server-persisted favorites for pets and shops.
- **Real-time chat** — buyer ↔ seller messaging over Socket.IO with image messages.
- **Maps & location** — nearby listings on a map using device location.
- **Seller trust profiles** — verification badges, response rate, and reviews.
- **Image uploads** — avatars, pet photos, and shop banners/logos (local disk or Cloudinary).
- **Admin panel** — React + Vite dashboard for managing users, pets, shops, reports, reviews, chats, notifications & settings via a role-protected `/api/admin` API.

---

## 🧱 Tech Stack

| Layer      | Technology |
|------------|------------|
| Mobile     | Expo SDK 51, React Native 0.74, TypeScript, React Navigation, Zustand, Axios, socket.io-client, react-native-maps, expo-location, expo-image-picker, expo-secure-store |
| Admin      | React 18, Vite 5, TypeScript, React Router, Zustand, Axios, Recharts, Vitest |
| Backend    | Node.js, Express, TypeScript, Prisma ORM, Socket.IO, Zod, JWT, bcryptjs, Multer, Helmet, CORS, rate-limit, Morgan |
| Database   | PostgreSQL |
| Uploads    | Local disk (Multer) or Cloudinary |

---

## 📁 Project Structure

```
pet-care-app/
├── Screens/                 # Figma reference PNGs for every screen
├── admin/                   # React + Vite admin dashboard (/api/admin)
├── backend/                 # Express + Prisma + Socket.IO API
│   ├── prisma/
│   │   ├── schema.prisma     # Data model
│   │   └── seed.ts           # Demo data seeder
│   ├── src/
│   │   ├── config/           # env, prisma client
│   │   ├── controllers/      # Route handlers
│   │   ├── middlewares/       # auth, validation, error handling
│   │   ├── repositories/      # Prisma selectors
│   │   ├── routes/            # REST route definitions
│   │   ├── services/          # Business logic
│   │   ├── sockets/           # Socket.IO chat gateway
│   │   ├── utils/             # AppError, helpers
│   │   ├── validators/        # Zod schemas
│   │   ├── app.ts             # Express app
│   │   └── server.ts          # HTTP + Socket.IO bootstrap
│   └── .env.example
└── mobile/                  # Expo app
    └── src/
        ├── components/        # Reusable UI (unchanged design) + AppMap, ImageUploader
        ├── config/            # env.ts (API/socket URLs)
        ├── constants/         # theme tokens (colors, spacing, fonts…)
        ├── data/              # mock fallbacks
        ├── hooks/             # useImagePicker, useTabNavigation…
        ├── navigation/        # stack + route types
        ├── screens/           # all 22 screens (wired to services)
        ├── services/          # api, auth, user, pet, shop, favorite, chat, upload, seller, socket
        ├── store/             # Zustand stores (auth, pet, shop, favorite, chat, location)
        ├── types/             # shared API + domain types
        └── utils/             # adapters (API → UI domain mapping)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 14+ running locally (or a hosted instance)
- **Expo CLI** (`npx expo`) and the **Expo Go** app, or an Android/iOS emulator

### 1. Backend setup

```powershell
cd backend
npm install

# Create your environment file and fill in the values
Copy-Item .env.example .env
```

Edit `.env` and set at least `DATABASE_URL` and `JWT_SECRET`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pet_premium_care?schema=public"
JWT_SECRET="a-long-random-secret"
PORT=4000
CORS_ORIGIN="*"
UPLOAD_PROVIDER=local
PUBLIC_BASE_URL="http://localhost:4000"
```

Generate the Prisma client, run migrations, and seed demo data:

```powershell
npm run prisma:generate
npm run prisma:migrate      # creates tables (dev migration)
npm run seed                # loads demo users, pets, shops, chats
```

Start the API (with hot reload):

```powershell
npm run dev
```

The API is now available at `http://localhost:4000/api` and Socket.IO at `http://localhost:4000`.
Health check: `GET http://localhost:4000/api/health`.

**Demo credentials** (from the seed):

| Email                   | Password      |
|-------------------------|---------------|
| `alex@petpremium.dev`   | `password123` |
| `sarah@petpremium.dev`  | `password123` |

### 2. Mobile setup

```powershell
cd mobile
npm install
```

Point the app at your backend. Open [`mobile/src/config/env.ts`](mobile/src/config/env.ts):

- **Android emulator** → uses `http://10.0.2.2:4000` automatically.
- **iOS simulator** → uses `http://localhost:4000` automatically.
- **Physical device** → set `DEV_LAN_IP` to your computer's LAN IPv4 (e.g. `192.168.1.6`),
  and set `PUBLIC_BASE_URL` in the backend `.env` to the same `http://<LAN-IP>:4000` so
  uploaded image URLs resolve on the device.

Run the app:

```powershell
npm run start          # Expo dev server (press a / i / w)
# or
npm run android
npm run ios
```

---

## 🔌 API Overview

Base URL: `/api` · Auth: `Authorization: Bearer <token>` · Response envelope:

```json
{ "success": true, "message": "...", "data": { }, "meta": { } }
```

| Group        | Endpoints |
|--------------|-----------|
| **Auth**     | `POST /auth/register`, `POST /auth/login`, `POST /auth/send-otp`, `POST /auth/verify-otp`, `POST /auth/logout`, `GET /auth/me` |
| **Users**    | `GET/PATCH /users/me`, location & avatar updates |
| **Pets**     | `GET /pets`, `GET /pets/:id`, `GET /pets/my-listings`, `POST /pets`, `PATCH /pets/:id`, `DELETE /pets/:id`, image upload |
| **Shops**    | `GET /shops`, `GET /shops/:id`, `GET /shops/my-shop`, `POST /shops`, services & image upload |
| **Favorites**| `GET /favorites`, `POST /favorites`, `POST /favorites/toggle`, `DELETE /favorites/:id` |
| **Chats**    | `GET /chats`, `POST /chats`, `GET /chats/:id/messages`, `POST /chats/:id/messages` |
| **Sellers**  | `GET /sellers/:sellerId/trust-profile` |
| **Misc**     | `GET/POST /reviews`, `POST /reports`, `GET /notifications` |

> The mobile services in [`mobile/src/services`](mobile/src/services) mirror these endpoints.

### Real-time (Socket.IO)

Connect with the JWT in the handshake: `auth: { token }`. Events:

| Event             | Direction        | Purpose |
|-------------------|------------------|---------|
| `chat:join`       | client → server  | Join a chat room |
| `message:send`    | client → server  | Send a message (acked) |
| `message:receive` | server → client  | Receive a new message |
| `typing:start` / `typing:stop` | client ↔ server | Typing indicators |
| `message:read`    | client → server  | Mark messages read |

---

## 🧪 Quality

```powershell
# Backend
cd backend; npm run typecheck

# Mobile
cd mobile; npx tsc --noEmit
```

Both type-check cleanly.

---

## 🖼️ Uploads

- **local** (default): files are stored under `backend/uploads` and served at
  `/uploads/...`. `PUBLIC_BASE_URL` is used to build absolute URLs.
- **cloudinary**: set `UPLOAD_PROVIDER=cloudinary` and the `CLOUDINARY_*` variables.

---

## 🛠️ Troubleshooting

- **Network request failed on a physical device** — your phone and PC must be on the same
  Wi-Fi. Set `DEV_LAN_IP` (mobile) and `PUBLIC_BASE_URL` (backend) to your PC's LAN IP.
- **Android can't reach localhost** — the emulator maps the host to `10.0.2.2` (handled
  automatically in `env.ts`).
- **Images not loading** — confirm `PUBLIC_BASE_URL` matches the host the device uses.
- **Maps blank on Android** — provide a Google Maps API key in `app.json` for release builds.
- **Prisma errors** — ensure PostgreSQL is running and `DATABASE_URL` is correct, then
  re-run `npm run prisma:migrate`.

---

## 🚢 Deployment Notes

- Set `NODE_ENV=production`, a strong `JWT_SECRET`, a locked-down `CORS_ORIGIN`, and a
  managed PostgreSQL `DATABASE_URL`.
- Build the backend with `npm run build` and run `npm start`; apply migrations with
  `npm run prisma:deploy`.
- Use Cloudinary (or another object store) for uploads in production.
- Build the mobile app with EAS (`eas build`) and configure the production API URL.

---

## 📄 License

Provided as-is for the Pet Premium Care project.
