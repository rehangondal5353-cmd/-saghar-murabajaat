# Saghar Murabajaat

Premium herbal preserve & superfood e-commerce store — _Ancient Wisdom, Modern Wellness_.
Traditional Pakistani/Unani preserves (Muraba, Gulqand, Achar, Sharbat) with a
Cash-on-Delivery checkout and a full admin panel.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS v3** — custom brand theme (forest green / amber / honey)
- **Prisma 6** ORM → **Supabase** (PostgreSQL)
- **NextAuth.js** (credentials, admin only) + middleware-protected `/admin`
- **Framer Motion** animations, **Lucide** icons, **React Hook Form + Zod**
- Cart state via **React Context** (persisted to `localStorage`)

## Getting started

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy the example and fill in real values:

```bash
cp .env.example .env.local
```

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | Supabase Postgres connection string (use the **direct** string for `db push`/seed). |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase keys (safe in the browser). |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | `http://localhost:3000` in dev. |
| `NEXT_PUBLIC_WHATSAPP` | WhatsApp number, e.g. `923001234567` (no `+`/spaces). |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | For direct image upload in the admin (see below). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Used by the seed to create the first admin. |

#### Image upload (Cloudinary)

Product images are uploaded straight from the admin form to **Cloudinary**, and
only the resulting hosted URL is saved in the database.

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. Copy your **Cloud name** from the dashboard → set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
3. **Settings → Upload → Upload presets → Add upload preset**, set
   **Signing Mode: Unsigned**, save, and copy its name →
   set `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`.

Unsigned presets keep your API secret off the client. If these vars are empty,
the upload box is disabled and you can still paste image URLs manually.

### 3. Push schema + seed

```bash
npx prisma generate     # already runs on install via postinstall
npx prisma db push      # create tables in Supabase
npm run db:seed         # 8 products + 1 admin user
```

### 4. Run

```bash
npm run dev             # http://localhost:3000
```

Admin panel: **/admin/login** — sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Project structure

```
src/
├── app/                # routes (storefront + /admin + /api route handlers)
├── components/
│   ├── layout/         # Navbar, Footer, AnnouncementBar, WhatsApp, SiteShell
│   ├── home/           # Hero, CategoryGrid, Featured, Benefits, Testimonials
│   ├── shop/           # ProductCard, Grid, Filters, ShopView, ProductDetail
│   ├── cart/           # CartContext, CartDrawer, CartItem
│   ├── admin/          # AdminShell (sidebar), StatusBadge
│   └── ui/             # Button, Badge, Spinner, EmptyState, Icons
└── lib/                # prisma, supabase, utils, validations, types, auth, rateLimit
prisma/                 # schema.prisma + seed.ts
```

> **Note:** API route handlers live under `src/app/api/**` (required by the App
> Router), not a top-level `src/api/`.

## Security notes

- `/admin` is protected in **two layers**: NextAuth edge middleware
  (`src/middleware.ts`) **and** a server-side session check in the
  `admin/(dashboard)` route-group layout. Hitting any `/admin` URL without a
  valid session redirects to `/admin/login` before any admin UI renders.
- Admin passwords are bcrypt-hashed (12 rounds).
- Every API input is validated with Zod; Prisma parameterises all queries.
- Order totals and order numbers are computed **server-side** — client prices
  are never trusted. Stock is decremented atomically inside a transaction.
- Orders are rate-limited to **5 per IP per hour** (`src/lib/rateLimit.ts`,
  in-memory — swap for Upstash/Redis if you run multiple instances).

## Notes / next steps

- Seeded products ship with **no images** (the UI shows a clean emoji
  fallback). Add image URLs per product in the admin → _Add/Edit Product_ form,
  or via Supabase Storage.
- **Contact form** messages are saved to the DB and shown in **Admin →
  Messages** (with an unread badge). Optionally also forward them to an email
  service (Resend, etc.).
- **Product reviews**: customers can rate (1–5 stars) and review on each product
  page; the average rating + review count show in the product header and the
  Reviews section. Reviews are auto-published (`Review.approved` defaults to
  `true`) and rate-limited to 10/IP/hour — flip `approved` to `false` by default
  in the schema if you'd prefer to moderate them first.
- Deploy to **Vercel**; set the same env vars in the project settings.
