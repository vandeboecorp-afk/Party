import { Link } from 'react-router-dom';

const COLOR_FAMILIES = [
  {
    family: 'Reds & Pinks',
    colors: [
      { name: 'Red', hex: '#CC0000', slug: 'red' },
      { name: 'Bright Red', hex: '#FF0000', slug: 'bright-red' },
      { name: 'Rose', hex: '#E8517C', slug: 'rose' },
      { name: 'Hot Pink', hex: '#E91E8C', slug: 'hot-pink' },
      { name: 'Light Pink', hex: '#F4A8C4', slug: 'light-pink' },
      { name: 'Blush', hex: '#F8D0D8', slug: 'blush' },
    ],
  },
  {
    family: 'Oranges & Yellows',
    colors: [
      { name: 'Orange', hex: '#FF6600', slug: 'orange' },
      { name: 'Bright Orange', hex: '#FF4500', slug: 'bright-orange' },
      { name: 'Yellow', hex: '#FFD700', slug: 'yellow' },
      { name: 'Gold', hex: '#FFC107', slug: 'gold' },
      { name: 'Lemon', hex: '#FFF176', slug: 'lemon' },
      { name: 'Peach', hex: '#FFCBA4', slug: 'peach' },
    ],
  },
  {
    family: 'Greens',
    colors: [
      { name: 'Dark Green', hex: '#1B5E20', slug: 'dark-green' },
      { name: 'Forest Green', hex: '#2E7D32', slug: 'forest-green' },
      { name: 'Green', hex: '#4CAF50', slug: 'green' },
      { name: 'Lime', hex: '#8BC34A', slug: 'lime' },
      { name: 'Mint', hex: '#A5D6A7', slug: 'mint' },
      { name: 'Sage', hex: '#B2DFDB', slug: 'sage' },
    ],
  },
  {
    family: 'Blues',
    colors: [
      { name: 'Navy', hex: '#1A237E', slug: 'navy' },
      { name: 'Royal Blue', hex: '#1565C0', slug: 'royal-blue' },
      { name: 'Blue', hex: '#1E88E5', slug: 'blue' },
      { name: 'Sky Blue', hex: '#64B5F6', slug: 'sky-blue' },
      { name: 'Baby Blue', hex: '#BBDEFB', slug: 'baby-blue' },
      { name: 'Teal', hex: '#009688', slug: 'teal' },
    ],
  },
  {
    family: 'Purples',
    colors: [
      { name: 'Deep Purple', hex: '#4A148C', slug: 'deep-purple' },
      { name: 'Purple', hex: '#9C27B0', slug: 'purple' },
      { name: 'Lavender', hex: '#CE93D8', slug: 'lavender' },
      { name: 'Lilac', hex: '#E1BEE7', slug: 'lilac' },
      { name: 'Violet', hex: '#7B1FA2', slug: 'violet' },
      { name: 'Plum', hex: '#6A1B9A', slug: 'plum' },
    ],
  },
  {
    family: 'Neutrals & Metallics',
    colors: [
      { name: 'White', hex: '#FFFFFF', slug: 'white' },
      { name: 'Black', hex: '#212121', slug: 'black' },
      { name: 'Silver', hex: '#9E9E9E', slug: 'silver' },
      { name: 'Gold Metallic', hex: '#D4AC0D', slug: 'gold-metallic' },
      { name: 'Rose Gold', hex: '#C7956C', slug: 'rose-gold' },
      { name: 'Champagne', hex: '#F5DEB3', slug: 'champagne' },
    ],
  },
];

export default function ColorChartPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div
        className="py-14 text-white text-center"
        style={{ background: 'linear-gradient(135deg, #E91E8C, #9C27B0, #1E88E5, #4CAF50)' }}
      >
        <div className="container-xl">
          <div className="text-5xl mb-4">🌈</div>
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Color Chart</h1>
          <p className="text-xl text-white/90 max-w-xl mx-auto">
            Browse our full range of balloon and party supply colors to find the perfect match for your theme!
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        <div className="bg-party-yellow-light/30 border border-yellow-200 rounded-2xl p-5 mb-10 text-center">
          <p className="text-gray-700 font-medium text-sm">
            ⚠️ Colors shown are for reference only. Actual balloon colors may vary slightly from screen display.
            For exact color matching, visit us in-store or call <a href="tel:8133247325" className="text-party-pink font-bold">813-324-7325</a>.
          </p>
        </div>

        <div className="space-y-10">
          {COLOR_FAMILIES.map(family => (
            <div key={family.family}>
              <h2 className="text-xl font-bold text-gray-900 mb-4">{family.family}</h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {family.colors.map(color => (
                  <Link
                    key={color.slug}
                    to={`/category/shop-by-color?color=${color.slug}`}
                    className="group flex flex-col items-center gap-2 hover:-translate-y-1 transition-transform duration-200"
                  >
                    <div
                      className="w-full aspect-square rounded-xl shadow-sm border border-gray-200 group-hover:shadow-md transition-shadow"
                      style={{
                        backgroundColor: color.hex,
                        borderColor: color.hex === '#FFFFFF' ? '#E5E7EB' : 'transparent',
                      }}
                    />
                    <span className="text-xs font-semibold text-gray-700 text-center leading-tight">
                      {color.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Can't Find Your Color?</h2>
          <p className="text-gray-600 mb-6">
            We stock hundreds of balloon colors in-store. Call us or visit us in Brandon!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="tel:8133247325" className="btn-primary">Call 813-324-7325</a>
            <Link to="/shop-by-color" className="btn-outline">Browse Shop by Color</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
