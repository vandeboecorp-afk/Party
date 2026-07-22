# Party Planet Brandon — Backend API

Node.js + Express + TypeScript API that powers the Party Planet Brandon storefront.
It wraps the WooCommerce REST API, processes Stripe payments, sends transactional
email via SendGrid, receives WooCommerce webhooks, and pushes real-time
product/inventory/order updates to the frontend over Socket.io.

The server is designed to **boot and run with zero secrets** — every external
integration degrades gracefully (in-memory cache instead of Redis, console logs
instead of SendGrid, `503` instead of crashing when Stripe/WooCommerce aren't
configured), so you can develop the frontend against it immediately.

---

## Quick start

```bash
cd server
npm install
cp .env.example .env      # fill in WooCommerce keys etc. (all optional to boot)
npm run dev               # ts-node + nodemon on http://localhost:5000
```

Production:

```bash
npm run build             # compiles to dist/
npm start                 # node dist/index.js
```

Health check: `GET /health` reports which integrations are configured.

---

## Architecture

```
src/
├── index.ts                 # bootstrap: HTTP server + Socket.io + graceful shutdown
├── app.ts                   # Express app: middleware, routes, webhook raw-body mounts
├── config/env.ts            # env loading + validation + startup warnings
├── middleware/
│   ├── auth.ts              # JWT sign/verify, requireAuth / optionalAuth / requireAdmin
│   ├── errorHandler.ts      # centralised error → JSON (ApiError + Zod aware)
│   ├── rateLimiter.ts       # in-memory fixed-window limiter
│   └── requestLogger.ts     # per-request timing logs
├── services/
│   ├── woocommerce.ts       # WC REST v3 wrapper: retry/backoff + Redis caching
│   ├── cache.ts             # Redis with in-memory fallback (same API)
│   ├── stripe.ts            # payment intents, refunds, webhook verification
│   ├── email.ts             # SendGrid templates (console fallback)
│   ├── userStore.ts         # in-memory users w/ scrypt hashing (swap for a DB)
│   └── cartStore.ts         # session carts (WooCommerce has no cart on v3 REST)
├── controllers/             # request handlers, one per resource
├── routes/                  # Express routers, assembled in routes/index.ts
├── sockets/index.ts         # Socket.io server + `realtime.*` broadcast helpers
└── types/index.ts           # shared TypeScript types
```

---

## API reference

Base path: `/api` (webhooks are mounted at the root).

### Products
| Method | Path | Notes |
|---|---|---|
| GET | `/api/products` | `page, limit, category, search, minPrice, maxPrice, orderby, order, featured, onSale` |
| GET | `/api/products/search?q=` | full-text search |
| GET | `/api/products/filter` | price/category filtering |
| GET | `/api/products/:id` | single product |
| GET | `/api/categories` | all categories |

### Cart (session-based)
Pass the cart id back via the `x-cart-id` header (returned in each response).

| Method | Path |
|---|---|
| GET | `/api/cart` |
| POST | `/api/cart/add` |
| PUT | `/api/cart/update` |
| DELETE | `/api/cart/:itemId` |
| POST | `/api/cart/clear` |

### Orders (JWT required)
| Method | Path | Notes |
|---|---|---|
| POST | `/api/orders` | create order in WooCommerce |
| GET | `/api/orders` | current user's orders |
| GET | `/api/orders/:id` | single order (owner or admin) |
| PUT | `/api/orders/:id/status` | **admin only** |

### Payments
| Method | Path | Notes |
|---|---|---|
| POST | `/api/payment/intent` | create Stripe PaymentIntent → `clientSecret` |
| POST | `/api/payment/confirm` | verify a PaymentIntent server-side |
| POST | `/api/payment/webhook` | Stripe events (raw body, signature-verified) |

### Auth
| Method | Path |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| POST | `/api/auth/refresh` |
| GET | `/api/auth/me` |

### Email
| Method | Path | Notes |
|---|---|---|
| POST | `/api/email/booking-inquiry` | public (rate limited) — custom-services form |
| POST | `/api/email/order-confirmation` | admin |
| POST | `/api/email/shipping-notification` | admin |

### Webhooks
| Method | Path | Notes |
|---|---|---|
| POST | `/webhooks/woocommerce` | HMAC-SHA256 signature verified; handles `order.*`, `product.updated`, `product.deleted` |

---

## Real-time (Socket.io)

Client events → rooms:

| Emit | Effect |
|---|---|
| `subscribe:product` `(id)` | updates for one product |
| `subscribe:inventory` | all stock changes |
| `subscribe:order` `(id)` | status changes for one order |
| `subscribe:admin` | admin notifications (requires admin JWT) |

Server → client events: `product:updated`, `product:deleted`,
`inventory:changed`, `order:status`, `admin:notification`.

The flow: WooCommerce fires a webhook → `webhookController` invalidates the
relevant caches and calls `realtime.*` → connected clients in the matching room
receive the update instantly.

---

## Environment variables

See `.env.example`. Everything is optional to boot; unconfigured integrations
are reported at startup and degrade gracefully. Configure `WC_URL` / `WC_KEY` /
`WC_SECRET` to enable live product and order data, `STRIPE_SECRET_KEY` for
payments, `SENDGRID_API_KEY` for real email, and `REDIS_URL` for shared caching.

---

## Notes & production hardening

- **User store is in-memory** (`services/userStore.ts`) as a zero-dependency
  reference. Back it with Postgres/MySQL — or delegate entirely to WooCommerce
  customers — before production. Password hashing (scrypt) and the API surface
  are already in place; only storage needs to change.
- **Session carts are in-memory** too; move to Redis for multi-instance
  deployments (the `cache` service is already Redis-ready).
- Set a strong `JWT_SECRET` and a real `WC_WEBHOOK_SECRET` in production.
- The rate limiter is per-instance; use a Redis-backed limiter behind a load
  balancer.
