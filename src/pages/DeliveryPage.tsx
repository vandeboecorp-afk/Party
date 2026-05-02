import { Link } from 'react-router-dom';
import { Truck, Clock, MapPin, Phone, Package, CheckCircle } from 'lucide-react';

const DELIVERY_ZONES = [
  { zone: 'Brandon (ZIP: 33510, 33511)', time: 'Same day available', price: 'From $30' },
  { zone: 'Valrico, Riverview', time: 'Same day / Next day', price: 'From $35' },
  { zone: 'Tampa, Plant City', time: 'Next day', price: 'From $40' },
  { zone: 'Other Tampa Bay Areas', time: 'Call for availability', price: 'Call for pricing' },
];

export default function DeliveryPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-party-blue to-party-blue-dark py-14 text-white text-center">
        <div className="container-xl">
          <div className="text-5xl mb-4">🚚</div>
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Balloon Delivery</h1>
          <p className="text-xl text-white/90 max-w-xl mx-auto">
            Surprise someone special with a balloon delivery to their door!
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        {/* How it works */}
        <div className="mb-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">How Delivery Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {[
              { step: '1', icon: <Package />, title: 'Choose Your Balloons', desc: 'Browse our balloon bouquets, arches, and décor online or call us to customize.' },
              { step: '2', icon: <MapPin />, title: 'Tell Us Where', desc: 'Provide the delivery address in Brandon or surrounding Tampa Bay areas.' },
              { step: '3', icon: <Clock />, title: 'Choose Your Time', desc: 'Pick a delivery date and time that works for your celebration.' },
              { step: '4', icon: <Truck />, title: 'We Deliver!', desc: 'Our team delivers fresh, inflated balloons right to the destination.' },
            ].map(s => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 bg-party-blue text-white rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-black">
                  {s.step}
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{s.title}</h3>
                <p className="text-sm text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery zones */}
        <div className="mb-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Delivery Areas & Pricing</h2>
          <div className="overflow-hidden rounded-2xl border border-gray-200">
            <table className="w-full">
              <thead className="bg-party-pink text-white">
                <tr>
                  <th className="text-left px-5 py-3 text-sm font-bold">Area</th>
                  <th className="text-left px-5 py-3 text-sm font-bold">Delivery Time</th>
                  <th className="text-left px-5 py-3 text-sm font-bold">Starting Price</th>
                </tr>
              </thead>
              <tbody>
                {DELIVERY_ZONES.map((z, i) => (
                  <tr key={z.zone} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{z.zone}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{z.time}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-party-pink">{z.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-500 mt-3">
            * Prices vary based on order size and distance. Call us for an exact quote.
          </p>
        </div>

        {/* What we deliver */}
        <div className="bg-gray-50 rounded-2xl p-8 mb-14">
          <h2 className="text-xl font-bold text-gray-900 mb-5">What We Can Deliver</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              '🎈 Balloon Bouquets',
              '🌈 Balloon Arches',
              '🎉 Party Decoration Kits',
              '⭐ Jumbo Balloons',
              '💐 Custom Arrangements',
              '🎓 Theme Packages',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Order CTA */}
        <div className="text-center bg-gradient-to-r from-party-pink to-party-purple rounded-2xl p-10 text-white">
          <h2 className="text-2xl font-black font-display mb-3">Ready to Order Delivery?</h2>
          <p className="text-white/80 mb-6">
            Call us to arrange your balloon delivery today!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="tel:8133247325" className="flex items-center gap-2 bg-white text-party-pink font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              <Phone className="h-4 w-4" />
              Call: 813-324-7325
            </a>
            <Link to="/balloons/bouquets" className="flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              Browse Bouquets →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
