import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';

const MENU_CATEGORIES = [
  {
    title: 'Latex Balloons',
    emoji: '🎈',
    items: [
      { name: '11" Latex Balloon', price: '$0.99 – $1.50' },
      { name: '16" Latex Balloon', price: '$1.50 – $2.00' },
      { name: '36" Jumbo Latex Balloon', price: '$10.00 – $15.00' },
      { name: 'Balloon Inflation (with helium)', price: 'From $1.50/balloon' },
    ],
  },
  {
    title: 'Foil Balloons',
    emoji: '✨',
    items: [
      { name: '18" Foil Mylar Balloon', price: '$3.00 – $5.00' },
      { name: '36" Foil Balloon', price: '$10.00 – $15.00' },
      { name: 'Number Balloons (40")', price: '$8.00 – $12.00' },
      { name: 'Letter Balloons (40")', price: '$8.00 – $12.00' },
      { name: 'Shape Foil Balloons', price: '$5.00 – $20.00' },
    ],
  },
  {
    title: 'Balloon Bouquets',
    emoji: '💐',
    items: [
      { name: 'Mini Bouquet (3 balloons)', price: 'From $12' },
      { name: 'Standard Bouquet (5 balloons)', price: 'From $20' },
      { name: 'Deluxe Bouquet (8 balloons)', price: 'From $32' },
      { name: 'Grand Bouquet (12 balloons)', price: 'From $45' },
      { name: 'Custom Bouquet', price: 'Call for pricing' },
    ],
  },
  {
    title: 'Balloon Arches & Décor',
    emoji: '🌈',
    items: [
      { name: 'Small Balloon Arch (6ft)', price: 'From $60' },
      { name: 'Medium Balloon Arch (10ft)', price: 'From $100' },
      { name: 'Large Balloon Arch (15ft)', price: 'From $150' },
      { name: 'Balloon Garland (per foot)', price: 'From $8/ft' },
      { name: 'Balloon Column (pair)', price: 'From $50' },
      { name: 'Full Event Décor Package', price: 'Call for quote' },
    ],
  },
  {
    title: 'Delivery',
    emoji: '🚚',
    items: [
      { name: 'Delivery (Brandon area)', price: 'From $30' },
      { name: 'Delivery (Tampa Bay area)', price: 'From $40' },
      { name: 'Setup Service', price: 'Additional charge — call' },
    ],
  },
];

export default function BalloonMenuPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-party-pink to-party-purple py-14 text-white text-center">
        <div className="container-xl">
          <div className="text-5xl mb-4">🎈</div>
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Balloon Menu</h1>
          <p className="text-xl text-white/90 max-w-xl mx-auto">
            Explore our full range of balloon options and services — all available in-store and online!
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        <div className="max-w-4xl mx-auto">
          {/* Note */}
          <div className="bg-party-yellow-light/50 border border-yellow-200 rounded-2xl p-5 mb-10 text-center">
            <p className="font-semibold text-gray-800">
              💡 Prices shown are estimates. Actual prices vary by color, design, and availability.
              Call <a href="tel:8133247325" className="text-party-pink font-bold hover:underline">813-324-7325</a> for custom quotes and special orders.
            </p>
          </div>

          {/* Menu sections */}
          <div className="space-y-8">
            {MENU_CATEGORIES.map(cat => (
              <div key={cat.title} className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-100">
                <div className="bg-gradient-to-r from-party-pink to-party-purple px-6 py-4 flex items-center gap-3">
                  <span className="text-2xl">{cat.emoji}</span>
                  <h2 className="text-xl font-black text-white">{cat.title}</h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {cat.items.map(item => (
                    <div key={item.name} className="flex items-center justify-between px-6 py-3.5">
                      <span className="text-gray-800 font-medium text-sm">{item.name}</span>
                      <span className="font-bold text-party-pink text-sm">{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-10 text-center bg-gradient-to-r from-party-pink to-party-purple rounded-2xl p-10 text-white">
            <h2 className="text-2xl font-black font-display mb-3">Ready to Order?</h2>
            <p className="text-white/80 mb-6">Shop online or call us to customize your balloon order!</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="tel:8133247325" className="flex items-center gap-2 bg-white text-party-pink font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
                <Phone className="h-4 w-4" />
                Call Us
              </a>
              <Link to="/category/balloons" className="flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
                Shop Balloons →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
