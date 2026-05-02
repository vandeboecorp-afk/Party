import HeroSection from '../components/home/HeroSection';
import CategoryTiles from '../components/home/CategoryTiles';
import FeaturedProducts from '../components/home/FeaturedProducts';
import ServiceBlocks from '../components/home/ServiceBlocks';
import TrustSection from '../components/home/TrustSection';
import NewsletterSignup from '../components/home/NewsletterSignup';
import { useFeaturedProducts, useProducts } from '../hooks/useProducts';

export default function HomePage() {
  const { data: featuredProducts = [], isLoading: featuredLoading } = useFeaturedProducts(8);
  const { data: latestData, isLoading: latestLoading } = useProducts({
    orderby: 'date',
    order: 'desc',
    per_page: 8,
  });
  const { data: balloonData, isLoading: balloonLoading } = useProducts({
    category: 'balloons',
    per_page: 4,
  });

  const latestProducts = latestData?.products ?? [];
  const balloonProducts = balloonData?.products ?? [];

  return (
    <>
      <HeroSection />

      <CategoryTiles />

      {/* Featured products or latest arrivals */}
      <div className="bg-white">
        <FeaturedProducts
          title="Featured Products"
          subtitle="Hand-picked favorites from our Brandon store"
          products={featuredProducts.length > 0 ? featuredProducts : latestProducts}
          isLoading={featuredLoading && latestLoading}
          viewAllHref="/shop"
          viewAllLabel="View All Products"
        />
      </div>

      <ServiceBlocks />

      {/* Balloons section */}
      {(balloonProducts.length > 0 || balloonLoading) && (
        <div className="bg-party-pink-50">
          <FeaturedProducts
            title="🎈 Balloon Shop"
            subtitle="Latex, foil, and specialty balloons for every occasion"
            products={balloonProducts}
            isLoading={balloonLoading}
            viewAllHref="/balloons"
            viewAllLabel="Shop All Balloons"
            columns={4}
          />
        </div>
      )}

      {/* Promo banner */}
      <div className="bg-party-yellow py-5">
        <div className="container-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-gray-900 font-black text-xl font-display">
            🎉 Balloon Arches Starting at $60 — Perfect for Any Event!
          </p>
          <a href="tel:8133247325" className="btn-primary flex-shrink-0 bg-gray-900 text-white hover:bg-gray-800">
            Call to Order
          </a>
        </div>
      </div>

      <TrustSection />

      <NewsletterSignup />
    </>
  );
}
