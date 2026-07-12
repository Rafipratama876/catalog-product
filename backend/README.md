# Rizal Heritage — Backend API

REST API for the Rizal Heritage catalog, built with **Express + TypeScript + Prisma + MySQL**.
It replaces the dummy data in `lib/products.ts`, `lib/collections.ts`, and `lib/gallery.ts` on the
frontend with a real database-backed API, and adds simple email/password auth (JWT) for the
existing login page.

## Stack

- Express 4 + TypeScript
- Prisma ORM → MySQL 8
- JWT auth (`jsonwebtoken` + `bcryptjs`)
- Validation with `zod`

## Data model

| Table            | Notes                                                        |
|-------------------|---------------------------------------------------------------|
| `collections`     | matches `Collection` type on the frontend                     |
| `products`        | matches `Product` type; `images` and `specifications` are relations |
| `product_images`  | ordered list of image URLs per product                        |
| `specifications`  | ordered label/value spec rows per product                     |
| `gallery_items`   | matches `GalleryItem` type                                    |
| `users`           | email/password accounts for the login page (`CUSTOMER`/`ADMIN`) |

## Running with Docker (recommended)

From the **project root** (where `docker-compose.yml` lives):

```bash
# 1. Start MySQL + the API
docker compose up --build -d

# 2. Seed the database with the catalog's existing dummy data
docker compose run --rm seed

# API is now at http://localhost:4000
# Adminer (DB UI) is at http://localhost:8080  (system: MySQL, server: mysql, user: rizal, password: rizalpassword, db: rizal_heritage)
curl http://localhost:4000/health
```

The `backend` service automatically runs `prisma migrate deploy` on startup, so tables are
created on first boot. The `seed` service is a one-off container (`profiles: [tools]`), so it
only runs when you explicitly call `docker compose run --rm seed` — it won't start with `up`.

## Running locally without Docker

```bash
cd backend
cp .env.example .env      # then point DATABASE_URL at your MySQL instance
npm install
npx prisma migrate deploy # or `npx prisma migrate dev` while developing the schema
npm run seed               # loads the catalog's dummy data into the DB
npm run dev                 # starts the API on http://localhost:4000
```

## Environment variables (`backend/.env`)

| Variable        | Description                                     |
|------------------|--------------------------------------------------|
| `DATABASE_URL`   | MySQL connection string for Prisma                |
| `PORT`           | API port (default `4000`)                         |
| `CORS_ORIGIN`    | Comma-separated list of allowed frontend origins   |
| `JWT_SECRET`     | Secret used to sign JWTs — change this in production |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`                          |

## API reference

All list/detail endpoints are public. Write endpoints require a Bearer token from a user with
`role = ADMIN` (the seed script creates one — see below).

### Auth
| Method | Path              | Body                                | Notes                       |
|--------|-------------------|--------------------------------------|------------------------------|
| POST   | `/api/auth/register` | `{ name, email, password, phone? }` | Creates a `CUSTOMER` account |
| POST   | `/api/auth/login`    | `{ email, password }`               | Returns `{ token, user }`    |
| GET    | `/api/auth/me`       | —  (Bearer token)                   | Returns the current user     |

### Collections
| Method | Path                     | Auth  |
|--------|---------------------------|-------|
| GET    | `/api/collections`        | none  |
| GET    | `/api/collections/:slug`  | none — includes its products |
| POST   | `/api/collections`        | admin |
| PUT    | `/api/collections/:slug`  | admin |
| DELETE | `/api/collections/:slug`  | admin |

### Products
| Method | Path                        | Auth  | Notes |
|--------|------------------------------|-------|-------|
| GET    | `/api/products`              | none  | Query: `search`, `category`, `collection` (slug), `featured=true`, `page`, `pageSize` |
| GET    | `/api/products/:slug`        | none  | Includes images, specs, collection |
| GET    | `/api/products/:slug/related`| none  | Up to 4 related products |
| POST   | `/api/products`              | admin | |
| PUT    | `/api/products/:slug`        | admin | Partial update |
| DELETE | `/api/products/:slug`        | admin | |

### Gallery
| Method | Path                    | Auth  | Notes |
|--------|---------------------------|-------|-------|
| GET    | `/api/gallery`            | none  | Query: `tag` (Exhibition/Visit/Event/Workshop/Showcase) |
| GET    | `/api/gallery/:slug`      | none  | |
| POST   | `/api/gallery`            | admin | |
| PUT    | `/api/gallery/:slug`      | admin | |
| DELETE | `/api/gallery/:slug`      | admin | |

## Seeded admin account

The seed script creates one admin account so you can immediately call the write endpoints:

```
email:    admin@rizalheritage.com
password: Admin123!
```

Log in via `POST /api/auth/login` to get a token, then send it as `Authorization: Bearer <token>`.

## Connecting the Next.js frontend

The frontend currently reads from `lib/products.ts` / `lib/collections.ts` / `lib/gallery.ts`.
To point it at this API instead, replace those functions with `fetch` calls to
`process.env.NEXT_PUBLIC_API_URL` (e.g. `http://localhost:4000/api/products`) — the response
shapes match the existing `Product`, `Collection`, and `GalleryItem` types (with `images` and
`specifications` as arrays of `{ url }` / `{ label, value }`, same as before). This keeps the UI
components unchanged.
