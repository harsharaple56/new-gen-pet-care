# 🐾 Pet Premium Care · Admin Panel

A production-ready administration dashboard for the Pet Premium Care platform.
Built with **React + Vite + TypeScript**, it manages users, pets, shops, reports,
reviews, chats, notifications and application settings via the secured `/api/admin` API.

> The admin panel is fully additive — it does **not** alter the mobile app design or
> remove any existing backend endpoints. It consumes a dedicated, role-protected
> `/api/admin` surface on the same Express backend.

---

## ✨ Features

- **Admin authentication** — JWT login restricted to `ADMIN` role, persisted token, auto-logout on 401.
- **Dashboard** — platform stats + charts (pet status, shop verification, reports) via Recharts.
- **User management** — search/filter, change role, activate/deactivate, delete.
- **Pet management** — filter by status/gender/price, moderate status, delete listings.
- **Shop management** — verify/unverify, change status, delete.
- **Reports** — review, set status, attach admin notes.
- **Reviews** — browse and remove.
- **Chats** — inspect conversations and messages (read-only).
- **Notifications** — broadcast to all users or by role; view history.
- **Settings** — edit application configuration key/value pairs.
- **Reusable components** — `DataTable`, `ConfirmModal`, `StatusBadge`, `PageHeader`, `SearchFilterBar`, `Pagination`.

---

## 🧱 Tech Stack

| Layer    | Technology |
|----------|------------|
| UI       | React 18, Vite 5, TypeScript (strict), React Router 6 |
| State    | Zustand |
| Data     | Axios → `/api/admin` (dev proxy to `http://localhost:4000`) |
| Charts   | Recharts |
| Tests    | Vitest, Testing Library, jsdom, v8 coverage |

---

## 📁 Structure

```
admin/
├── index.html
├── vite.config.ts            # dev proxy + vitest config
└── src/
    ├── components/            # DataTable, ConfirmModal, StatusBadge, PageHeader, SearchFilterBar, Pagination, Layout, ProtectedRoute
    ├── hooks/                 # useList (paginated/search/filter loader)
    ├── pages/                 # Login, Dashboard, Users, Pets, Shops, Reports, Reviews, Chats, Notifications, Settings
    ├── services/              # api (axios + token), admin (typed endpoint wrappers)
    ├── store/                 # authStore
    ├── types/                 # shared domain + envelope types
    ├── test/                  # vitest suites + setup
    ├── App.tsx                # router
    └── main.tsx
```

---

## 🚀 Getting Started

```bash
cd admin
npm install
npm run dev          # http://localhost:5173 (proxies /api → :4000)
```

Backend must be running and seeded:

```bash
cd ../backend
npm run seed         # creates demo data incl. admin user
npm run dev
```

**Demo admin login:** `admin@petpremium.dev` / `admin123`

---

## 🧪 Tests & Coverage

```bash
npm run test         # run all suites
npm run coverage     # v8 coverage report (text + html + lcov)
```

Current coverage exceeds the 75% target (≈88% statements, ≈78% branches).

---

## 📦 Build

```bash
npm run build        # tsc -b && vite build → dist/
npm run preview
```
