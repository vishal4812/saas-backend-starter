# SaaS Backend Starter

TypeScript + Express backend starter with JWT auth, RBAC-protected user APIs, Stripe billing, and Swagger docs.

## Features
- JWT-based authentication (`register`, `login`, `me`)
- Role-based access control (`ADMIN`, `USER`)
- User CRUD endpoints with access rules
- Stripe customer creation, subscription creation/cancelation, and webhook handling
- Prisma ORM with PostgreSQL
- Swagger UI docs at `/docs`

## Tech Stack
Node.js, TypeScript, Express, Prisma, PostgreSQL, JWT, Stripe, Swagger

## Prerequisites
- Node.js 20+
- PostgreSQL running locally or remotely
- Stripe account (test mode is fine)

## Environment Variables
Use `.env.example` as template:

```env
PORT=5000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5433/saas_backend_starter"
JWT_SECRET="supersecretkey"
STRIPE_SECRET_KEY="sk_test_your_stripe_secret"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
ADMIN_NAME="Admin User"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="change_this_password"
```

## Database Setup
This project uses **PostgreSQL** with Prisma.

1. Create a database:
```bash
createdb saas_backend_starter
```

2. Set `DATABASE_URL` in `.env` to your Postgres instance.
Example:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/saas_backend_starter"
```

3. Run migrations and generate Prisma client:
```bash
npm run prisma:migrate
npm run prisma:generate
```

If your local Postgres is on a different port (for example `5433`), keep that port in `DATABASE_URL`.

## Quick Start
```bash
npm install
cp .env.example .env

# Create database if needed
createdb saas_backend_starter

npm run prisma:migrate
npm run prisma:generate
npm run seed:admin
npm run dev
```

## NPM Scripts
- `npm run dev` - run local dev server with auto-reload
- `npm run build` - compile TypeScript to `dist`
- `npm run start` - run compiled server
- `npm run seed:admin` - create or promote admin user from env values
- `npm run prisma:migrate` - run Prisma migrations
- `npm run prisma:generate` - regenerate Prisma client

## Prisma Workflow
- After changing `prisma/schema.prisma`, run:
```bash
npm run prisma:migrate
npm run prisma:generate
```
- To inspect DB data locally:
```bash
npx prisma studio
```

## Admin Bootstrap
Public signup (`/auth/register`) creates `USER` role by design.

Create an admin with:

```bash
npm run seed:admin
```

Behavior:
- If `ADMIN_EMAIL` does not exist, a new admin user is created.
- If `ADMIN_EMAIL` exists, that user is promoted to `ADMIN` and password is updated from `ADMIN_PASSWORD`.

After running seed:
1. Login with `ADMIN_EMAIL` and `ADMIN_PASSWORD` using `/auth/login`.
2. Copy returned token.
3. Click **Authorize** in Swagger and paste the token.
4. Test admin-only endpoints like `GET /users` and `DELETE /users/:id`.

## API Base URL
- Local server: `http://localhost:5000`
- Swagger docs: `http://localhost:5000/docs`

## API Endpoints

### Health
| Method | Route    | Access |
|--------|----------|--------|
| GET    | /health  | Public |

### Auth
| Method | Route          | Access |
|--------|----------------|--------|
| POST   | /auth/register | Public |
| POST   | /auth/login    | Public |
| GET    | /auth/me       | Auth   |

### Users
| Method | Route       | Access        |
|--------|-------------|---------------|
| GET    | /users      | Admin only    |
| GET    | /users/:id  | Auth          |
| PUT    | /users/:id  | Admin or self |
| DELETE | /users/:id  | Admin only    |

### Billing
| Method | Route                         | Access |
|--------|-------------------------------|--------|
| POST   | /billing/create-customer      | Auth   |
| POST   | /billing/create-subscription  | Auth   |
| POST   | /billing/cancel-subscription  | Auth   |
| POST   | /billing/webhook              | Stripe |

## Stripe Local Testing
```bash
stripe listen --forward-to localhost:5000/billing/webhook
```
