# Pet Premium Care — Backend

Production-ready REST + Socket.IO API for the Pet Premium Care mobile app.

## Tech stack
Node.js · Express · TypeScript · PostgreSQL · Prisma · JWT · bcrypt · Socket.IO ·
Zod · Multer · Cloudinary-ready · Helmet · CORS · express-rate-limit · Morgan.

## Setup

```bash
cd backend
cp .env.example .env          # then fill in DATABASE_URL and JWT_SECRET
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run seed
npm run dev                   # http://localhost:4000
```

Demo logins after seeding:
- `alex@petpremium.dev` / `password123`
- `sarah@petpremium.dev` / `password123`
- `admin@petpremium.dev` / `admin123` (ADMIN — admin panel)

## Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Start with hot reload (ts-node-dev) |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run compiled server |
| `npm run prisma:migrate` | Create/apply a migration |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run seed` | Seed realistic demo data |
| `npm run typecheck` | Type-check without emitting |

## Response format
Every endpoint returns:
```json
{ "success": true, "message": "OK", "data": { }, "meta": { } }
```
Errors return `{ "success": false, "message": "...", "details": { } }`.

## REST endpoints

### Auth (`/api/auth`)
| Method | Path | Auth |
| --- | --- | --- |
| POST | `/register` | – |
| POST | `/login` | – |
| POST | `/send-otp` | – |
| POST | `/verify-otp` | – |
| POST | `/logout` | – |
| GET | `/me` | ✔ |

### Users (`/api/users`)
`GET /me` · `PATCH /profile` · `PATCH /location` · `PATCH /avatar` (multipart `image`)

### Pets (`/api/pets`)
`GET /` (pagination, search, filters, nearby) · `GET /my-listings` · `GET /:id` ·
`POST /` · `PATCH /:id` · `DELETE /:id` · `PATCH /:id/status` ·
`POST /:id/images` (multipart `images[]`)

Query params for `GET /pets`: `page, limit, search, type, breed, gender, vaccinated,
minPrice, maxPrice, city, state, status, lat, lng, radiusKm, sort`.

### Shops (`/api/shops`)
`GET /` · `GET /my-shop` · `GET /:id` · `POST /` · `PATCH /:id` · `DELETE /:id` ·
`POST /:id/images` · `POST /:id/services` · `PATCH /:id/services/:serviceId` ·
`DELETE /:id/services/:serviceId`

### Favorites (`/api/favorites`)
`GET /` · `POST /` · `POST /toggle` · `DELETE /:id`

### Chats (`/api/chats`)
`GET /` · `POST /` · `GET /:id/messages` · `POST /:id/messages` ·
`PATCH /api/messages/:id/read`

### Reviews / Reports / Notifications / Sellers
`GET /api/reviews` · `POST /api/reviews`
`POST /api/reports` · `GET /api/reports/my-reports`
`GET /api/notifications` · `PATCH /api/notifications/:id/read` · `PATCH /api/notifications/read-all`
`GET /api/sellers/:sellerId/trust-profile`

### Admin (`/api/admin`) — requires `ADMIN` role
Login is rate-limited; all other routes require a Bearer token for an admin user.
`POST /auth/login` · `GET /auth/me` · `GET /dashboard`
`GET /users` · `GET|PATCH|DELETE /users/:id` · `PATCH /users/:id/role` · `PATCH /users/:id/status`
`GET /pets` · `GET|PATCH|DELETE /pets/:id` · `PATCH /pets/:id/status`
`GET /shops` · `GET|PATCH|DELETE /shops/:id` · `PATCH /shops/:id/status` · `PATCH /shops/:id/verify`
`GET /reports` · `GET /reports/:id` · `PATCH /reports/:id/status` · `PATCH /reports/:id/note`
`GET /reviews` · `GET|DELETE /reviews/:id` · `GET /chats` · `GET /chats/:id/messages`
`GET|POST /notifications` · `GET /settings` · `PATCH /settings/:key`

## Socket.IO events
Authenticate with `io(url, { auth: { token } })`.

| Event (client → server) | Payload |
| --- | --- |
| `join_user_room` | – |
| `join_chat_room` | `chatId` |
| `send_message` | `{ chatId, message?, imageUrl?, messageType? }` |
| `typing_start` / `typing_stop` | `{ chatId }` |
| `message_read` | `{ messageId, chatId }` |

| Event (server → client) | Payload |
| --- | --- |
| `receive_message` | saved message |
| `typing_start` / `typing_stop` | `{ chatId, userId }` |
| `message_read` | `{ messageId, chatId }` |

## Uploads
`UPLOAD_PROVIDER=local` stores files under `backend/uploads/` and serves them at
`/uploads/...`. Set `UPLOAD_PROVIDER=cloudinary` plus the Cloudinary keys to switch
providers without changing any controller.

## Production notes
- Set a strong `JWT_SECRET`, lock `CORS_ORIGIN` to known origins.
- Run `npm run build` then `npm start`; apply migrations with `prisma migrate deploy`.
- Consider PostGIS for nearby queries (the distance helper is isolated in `utils/distance.ts`).
