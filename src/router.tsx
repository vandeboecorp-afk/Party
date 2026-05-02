import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from './components/layout/Layout';
import { PageLoadingSpinner } from './components/ui/LoadingSpinner';

// Eagerly load the most-visited pages
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';

// Lazily load the rest to keep initial bundle small
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const DeliveryPage = lazy(() => import('./pages/DeliveryPage'));
const ColorChartPage = lazy(() => import('./pages/ColorChartPage'));
const StoreLocationsPage = lazy(() => import('./pages/StoreLocationsPage'));
const BalloonMenuPage = lazy(() => import('./pages/BalloonMenuPage'));
const BalloonBookPage = lazy(() => import('./pages/BalloonBookPage'));
const CustomPrintingPage = lazy(() => import('./pages/CustomPrintingPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoadingSpinner />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      // Core pages
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      {
        path: 'category/:slug',
        element: <SuspenseWrapper><CategoryPage /></SuspenseWrapper>,
      },
      {
        path: 'product/:slug',
        element: <SuspenseWrapper><ProductPage /></SuspenseWrapper>,
      },
      {
        path: 'cart',
        element: <SuspenseWrapper><CartPage /></SuspenseWrapper>,
      },

      // Named section pages → redirect to category routes
      { path: 'balloons', element: <Navigate to="/category/balloons" replace /> },
      { path: 'balloons/bouquets', element: <Navigate to="/category/balloon-bouquets" replace /> },
      { path: 'birthdays', element: <Navigate to="/category/birthdays" replace /> },
      { path: 'party-supplies', element: <Navigate to="/category/party-supplies" replace /> },
      { path: 'themes-occasions', element: <Navigate to="/category/themes-occasions" replace /> },
      { path: 'seasonal', element: <Navigate to="/category/seasonal" replace /> },
      { path: 'shop-by-color', element: <Navigate to="/category/shop-by-color" replace /> },
      { path: 'costumes', element: <Navigate to="/category/costumes" replace /> },

      // Content pages
      {
        path: 'about',
        element: <SuspenseWrapper><AboutPage /></SuspenseWrapper>,
      },
      {
        path: 'contact',
        element: <SuspenseWrapper><ContactPage /></SuspenseWrapper>,
      },
      {
        path: 'delivery',
        element: <SuspenseWrapper><DeliveryPage /></SuspenseWrapper>,
      },
      {
        path: 'color-chart',
        element: <SuspenseWrapper><ColorChartPage /></SuspenseWrapper>,
      },
      {
        path: 'locations',
        element: <SuspenseWrapper><StoreLocationsPage /></SuspenseWrapper>,
      },
      {
        path: 'balloon-menu',
        element: <SuspenseWrapper><BalloonMenuPage /></SuspenseWrapper>,
      },
      {
        path: 'balloon-book',
        element: <SuspenseWrapper><BalloonBookPage /></SuspenseWrapper>,
      },
      {
        path: 'custom-printing',
        element: <SuspenseWrapper><CustomPrintingPage /></SuspenseWrapper>,
      },

      // 404
      {
        path: '*',
        element: <SuspenseWrapper><NotFoundPage /></SuspenseWrapper>,
      },
    ],
  },
]);
