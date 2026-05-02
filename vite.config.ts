import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const wcBaseUrl = env.VITE_WC_BASE_URL || 'https://partyplanetbrandon.com';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      // Proxy WooCommerce API calls to avoid CORS issues in development
      proxy: {
        '/wp-json': {
          target: wcBaseUrl,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
