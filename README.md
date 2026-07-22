# Party Planet Brandon — Full-Stack Party Supply Platform

A modern, mobile-first e-commerce platform for Party Planet Brandon (Tampa Bay area).
A **React + TypeScript frontend** consumes product/cart data directly from the
WooCommerce Store API, while a dedicated **Node.js + Express backend** (in
[`/server`](./server)) handles authentication, order creation, Stripe payments,
transactional email, WooCommerce webhooks, and real-time inventory updates over
Socket.io.

```
┌──────────────┐   Store API (products/cart)   ┌────────────────────┐
│  React (Vite)│ ─────────────────────────────▶│  WooCommerce / WP  │
│   frontend   │                                └────────────────────┘
│              │   REST + WebSocket             ┌────────────────────┐
│              │ ─────────────────────────────▶ │  Express backend   │──▶ Stripe
│              │◀── real-time inventory/orders ─│  (/server)         │──▶ SendGrid
└──────────────┘                                └────────────────────┘──▶ Redis
                                                          ▲ webhooks
                                                          └── WooCommerce
```

See [`server/README.md`](./server/README.md) for the full backend API reference.

---

## Tech Stack

| Layer | Frontend | Backend |
|---|---|---|
| Language | TypeScript | TypeScript |
| Runtime / build | React 18 + Vite 5 | Node.js + Express 4 |
| Styling | Tailwind CSS 3 | — |
| Routing | React Router v6 | Express routers |
| Data fetching | TanStack Query v5 | Axios (WooCommerce v3) |
| State | Zustand v4 (cart/wishlist/auth) | — |
| Real-time | socket.io-client | Socket.io |
| Payments | (Stripe.js ready) | Stripe SDK |
| Email | — | SendGrid |
| Cache | — | Redis (in-memory fallback) |
| Auth | JWT (persisted) | JWT + scrypt |

---

## Running both halves

```bash
# Terminal 1 — backend
cd server && npm install && cp .env.example .env && npm run dev   # :5000

# Terminal 2 — frontend
npm install && cp .env.example .env && npm run dev                # :5173
```

Point the frontend at the backend with `VITE_API_URL=http://localhost:5000`.
The backend boots with **no secrets required** and degrades gracefully, so you
can develop the full stack locally without external accounts.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and set VITE_WC_BASE_URL to your WooCommerce site

# 3. Start development server
npm run dev

# 4. Build for production
npm run build
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Required: Your WooCommerce site URL (no trailing slash)
VITE_WC_BASE_URL=https://partyplanetbrandon.com

# Optional: Override the checkout URL
VITE_WC_CHECKOUT_URL=https://partyplanetbrandon.com/checkout

# Development: use mock product data instead of live API
VITE_USE_MOCK_DATA=false
```

**⚠️ Never put WooCommerce API keys (consumer key/secret) in `VITE_*` variables** — they would be
exposed in the browser bundle. The Store API used by this frontend requires no authentication for
product reads, and cart operations use session tokens (automatically managed).

---

## WooCommerce Setup Required

### 1. CORS Headers (Critical)

The WordPress site must expose cart token headers. Add to `functions.php` or a plugin:

```php
add_filter('rest_pre_serve_request', function($served, $result, $request) {
    header('Access-Control-Expose-Headers: Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages');
    header('Access-Control-Allow-Headers: Cart-Token, Nonce, Content-Type');
    return $served;
}, 10, 3);
```

Without this, the cart will not work in a cross-origin setup (e.g., React on Vercel + WP on server).

### 2. WooCommerce Store API

This frontend uses the **Store API** (`/wp-json/wc/store/v1`) — not the authenticated REST API.
Requires WooCommerce 3.9+ (bundled with the Store API by default in WooCommerce 6.9+).

### 3. Checkout URL

All checkouts redirect to the native WooCommerce checkout page at `{VITE_WC_BASE_URL}/checkout`.
This is intentional — WooCommerce handles all payment processing, order creation, tax, and shipping.

### 4. Deployment Options

**Option A — Same domain (recommended)**
Deploy React to a subdirectory or configure Nginx to serve React on `/` and WordPress on `/wp-*`:
```nginx
location /wp-admin { proxy_pass http://wordpress; }
location /wp-json  { proxy_pass http://wordpress; }
location /checkout { proxy_pass http://wordpress; }
location /         { try_files $uri $uri/ /index.html; }
```

**Option B — Subdomain**
Deploy React to `shop.partyplanetbrandon.com`. Ensure WordPress CORS is configured to allow
requests from the React app's origin.

---

## Project Structure

```
src/
├── api/                  # Backend (Express) client — auth, orders, payments, realtime
│   ├── client.ts         # Axios instance + JWT interceptors + token refresh
│   ├── auth.ts           # register / login / me
│   ├── orders.ts         # createOrder, getMyOrders, payment intents, bookings
│   └── webhooks.ts       # Socket.io client + subscription helpers
├── lib/
│   ├── types.ts          # All TypeScript interfaces
│   ├── utils.ts          # formatPrice, cn, helpers
│   ├── woocommerce.ts    # Store API client + cart session
│   ├── wordpress.ts      # WP REST API (static pages)
│   └── mockData.ts       # Placeholder data (dev only)
├── store/
│   ├── cartStore.ts      # Zustand: cart state + actions
│   ├── wishlistStore.ts  # Zustand: wishlist (persisted)
│   └── authStore.ts      # Zustand: user/token (persisted, backed by /api/auth)
├── hooks/
│   ├── useProducts.ts    # Product list queries
│   ├── useProduct.ts     # Single product + related
│   ├── useCategories.ts  # Category queries
│   ├── useSearch.ts      # Debounced search
│   └── useWebSocket.ts   # Real-time product/inventory/order subscriptions
├── components/
│   ├── layout/           # Header, Footer, MobileMenu, Layout
│   ├── home/             # HeroSection, CategoryTiles, FeaturedProducts, ...
│   ├── product/          # ProductCard, ProductGrid, ProductGallery, ...
│   ├── cart/             # CartDrawer
│   └── ui/               # LoadingSpinner, EmptyState, Badge, StarRating
└── pages/
    ├── HomePage.tsx
    ├── ShopPage.tsx
    ├── CategoryPage.tsx
    ├── ProductPage.tsx   # Handles simple + variable products
    ├── CartPage.tsx
    ├── AboutPage.tsx
    ├── ContactPage.tsx
    ├── DeliveryPage.tsx
    ├── BalloonMenuPage.tsx
    ├── BalloonBookPage.tsx
    ├── CustomPrintingPage.tsx
    ├── ColorChartPage.tsx
    ├── StoreLocationsPage.tsx
    └── NotFoundPage.tsx
```

---

## WooCommerce Product Type Handling

| Product Type | Behavior |
|---|---|
| `simple` | Full add-to-cart via Store API |
| `variable` | Shows variation selectors; adds selected variation to cart |
| `grouped` | Redirects to WooCommerce native product page |
| `external` | Opens external URL |
| `bundle` / `composite` / `woosb` | Redirects to WooCommerce native product page |

For grouped/bundle products, the frontend gracefully redirects to the WooCommerce product URL.
This ensures these complex product types work correctly without duplicating WooCommerce's logic.

---

## Cart & Checkout Flow

```
User adds product
    → Store API: POST /cart/add-item
    → Cart token saved to localStorage + cookie
    → CartDrawer opens with updated cart

User clicks "Proceed to Checkout"
    → Redirects to: {WC_BASE_URL}/checkout?cart-token={token}
    → WooCommerce native checkout handles payment
    → Order created in WooCommerce admin
```

**The cart-token URL parameter ensures WooCommerce recognizes the session** even if the
cookie doesn't transfer (e.g., cross-origin setups).

---

## Using Mock Data

During development without a live WooCommerce backend:

```env
VITE_USE_MOCK_DATA=true
```

Mock products and categories are in `src/lib/mockData.ts`. All API calls are intercepted
and return realistic placeholder data. Disable this in production.

---

## Connecting to Live WordPress Content Pages

For pages like About Us, Delivery, Contact (where content lives in WordPress), the
`wordpress.ts` client fetches from the WP REST API:

```typescript
import { getPage } from '../lib/wordpress';
const page = await getPage('about-us'); // fetches by slug
```

If the WP pages have the right slugs, their content renders automatically. Fall back to
hardcoded content if the API isn't available.

---

## Brand Colors

Defined in `tailwind.config.ts`:

| Token | Color | Usage |
|---|---|---|
| `party-pink` | `#E91E8C` | Primary brand color, CTAs |
| `party-blue` | `#1E88E5` | Secondary actions |
| `party-yellow` | `#FFC107` | Accents, promo banners |
| `party-purple` | `#9C27B0` | Gradients, highlights |
| `party-teal` | `#009688` | Custom printing, info |

---

## Business Details

- **Store:** Party Planet Brandon
- **Phone:** [813-324-7325](tel:8133247325)
- **Location:** Brandon, Florida (serving Tampa Bay area)
- **Services:** Balloons, balloon bouquets, balloon arches, delivery, costumes, custom printing, party supplies

---

## Adding New Features

### Add a new category page
Category pages are automatic — just create the category in WooCommerce and link to
`/category/{slug}`. The `CategoryPage` component fetches all products dynamically.

### Add a new static page
1. Create the page in WordPress with the desired slug
2. Create a React page component
3. Add the route to `src/router.tsx`
4. Optionally fetch WP content via `getPage(slug)` from `src/lib/wordpress.ts`

### Connect newsletter to Mailchimp / Klaviyo
Edit `src/components/home/NewsletterSignup.tsx` — replace the mock `setTimeout` with
your actual newsletter API call.
