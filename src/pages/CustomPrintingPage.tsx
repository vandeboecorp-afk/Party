import { Link } from 'react-router-dom';
import { Phone, CheckCircle } from 'lucide-react';

const PRINT_ITEMS = [
  { emoji: '🖼️', name: 'Custom Banners', desc: 'Happy Birthday, Congratulations, Welcome Home — any size.', from: 'From $15' },
  { emoji: '🪧', name: 'Yard Signs', desc: 'Giant yard signs for birthdays, graduations, and announcements.', from: 'From $25' },
  { emoji: '🎈', name: 'Photo Balloons', desc: 'Personalized balloons with photos, names, or custom messages.', from: 'From $8/balloon' },
  { emoji: '📛', name: 'Custom Labels & Stickers', desc: 'Personalized stickers, favor labels, and event signage.', from: 'From $12' },
  { emoji: '📋', name: 'Event Programs', desc: 'Beautifully printed event programs and menus.', from: 'From $20' },
  { emoji: '🎟️', name: 'Invitations', desc: 'Custom printed party invitations — design assistance available.', from: 'From $30' },
];

export default function CustomPrintingPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-party-teal to-party-blue py-14 text-white text-center">
        <div className="container-xl">
          <div className="text-5xl mb-4">🖨️</div>
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Custom Printing</h1>
          <p className="text-xl text-white/90 max-w-xl mx-auto">
            Personalize your celebration with custom-printed banners, signs, balloons, and more —
            all made right here in Brandon!
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        {/* Products */}
        <div className="text-center mb-10">
          <h2 className="section-title">What We Print</h2>
          <p className="section-subtitle">Professional printing for every occasion</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {PRINT_ITEMS.map(item => (
            <div key={item.name} className="bg-white rounded-2xl shadow-card p-6 border border-gray-100 hover:shadow-card-hover transition-shadow">
              <span className="text-4xl block mb-3">{item.emoji}</span>
              <h3 className="font-bold text-gray-900 mb-1.5">{item.name}</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">{item.desc}</p>
              <span className="text-sm font-bold text-party-pink bg-party-pink-50 px-3 py-1 rounded-full">{item.from}</span>
            </div>
          ))}
        </div>

        {/* Process */}
        <div className="bg-gray-50 rounded-2xl p-8 mb-14">
          <h2 className="text-xl font-bold text-gray-900 mb-6">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Contact Us', desc: 'Call or visit us with your design idea.' },
              { step: '2', title: 'Design Approval', desc: 'We create a proof for your review.' },
              { step: '3', title: 'Production', desc: 'We print your custom item, usually same day.' },
              { step: '4', title: 'Pickup or Delivery', desc: 'Collect in-store or arrange delivery.' },
            ].map(s => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 bg-party-teal text-white rounded-full flex items-center justify-center mx-auto mb-3 font-black text-lg">
                  {s.step}
                </div>
                <h3 className="font-bold text-gray-900 text-sm mb-1">{s.title}</h3>
                <p className="text-xs text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What's included */}
        <div className="bg-white rounded-2xl shadow-card p-8 mb-14 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-5">What's Included</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              'Free design consultation',
              'Professional full-color printing',
              'Same-day or next-day turnaround (most orders)',
              'File upload accepted (PDF, PNG, AI)',
              'Design assistance available',
              'Bulk order discounts',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center bg-gradient-to-r from-party-teal to-party-blue rounded-2xl p-10 text-white">
          <h2 className="text-2xl font-black font-display mb-3">Get Your Custom Order Started</h2>
          <p className="text-white/80 mb-6">Call us today to discuss your custom printing needs!</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="tel:8133247325" className="flex items-center gap-2 bg-white text-party-teal font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              <Phone className="h-4 w-4" />
              813-324-7325
            </a>
            <Link to="/contact" className="flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              Contact Us →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
