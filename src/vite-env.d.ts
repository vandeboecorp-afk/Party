/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WC_BASE_URL?: string;
  readonly VITE_WC_CHECKOUT_URL?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_GA_TRACKING_ID?: string;
  readonly VITE_SITE_NAME?: string;
  readonly VITE_SITE_PHONE?: string;
  readonly VITE_SITE_EMAIL?: string;
  readonly VITE_ENABLE_WISHLIST?: string;
  readonly VITE_ENABLE_REVIEWS?: string;
  readonly VITE_ENABLE_NEWSLETTER?: string;
  readonly VITE_USE_MOCK_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
