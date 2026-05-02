import { Link } from 'react-router-dom';
import { Phone, MapPin, Heart, Star, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div
        className="py-16 text-white text-center"
        style={{ background: 'linear-gradient(135deg, #E91E8C 0%, #9C27B0 100%)' }}
      >
        <div className="container-xl">
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">About Party Planet Brandon</h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Your neighborhood party supply experts — serving Brandon and Tampa Bay for over 10 years
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        {/* Story */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-party-pink-50 text-party-pink rounded-full px-4 py-2 text-sm font-bold mb-5">
            <Heart className="h-4 w-4 fill-current" />
            Our Story
          </div>
          <h2 className="text-3xl font-black text-gray-900 font-display mb-5">
            Making Every Celebration Special
          </h2>
          <p className="text-gray-600 leading-relaxed text-lg mb-4">
            Party Planet Brandon started with a simple mission: bring joy, color, and celebration to
            our community. From a small party supply store in Brandon, Florida, we've grown into the
            Tampa Bay area's premier destination for balloons, party décor, costumes, and custom printing.
          </p>
          <p className="text-gray-600 leading-relaxed text-lg">
            Whether you're planning an intimate birthday party, a grand graduation celebration, a
            corporate event, or a festive holiday gathering — we have everything you need to make
            your vision come to life. Our team of party experts is passionate about helping you
            celebrate every moment that matters.
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
          {[
            { icon: <Star className="h-7 w-7" />, title: 'Quality First', desc: 'We stock only high-quality products from trusted suppliers, ensuring your decorations look and last their best.' },
            { icon: <Heart className="h-7 w-7" />, title: 'Community Focused', desc: 'Proudly locally owned. We support Brandon businesses and love giving back to our community.' },
            { icon: <Award className="h-7 w-7" />, title: 'Expert Service', desc: 'Our team has years of party planning experience and loves helping customers create perfect celebrations.' },
          ].map(v => (
            <div key={v.title} className="text-center p-6 rounded-2xl bg-party-pink-50 border border-party-pink-100">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-party-pink shadow-sm">
                {v.icon}
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{v.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* Services list */}
        <div className="bg-gray-50 rounded-2xl p-8 mb-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-5">What We Offer</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              '🎈 Latex & Foil Balloons',
              '💐 Balloon Bouquets',
              '🌈 Balloon Arches & Garlands',
              '🚚 Balloon Delivery',
              '🎭 Costumes & Accessories',
              '🎉 Party Supplies & Tableware',
              '🖨️ Custom Printing & Banners',
              '🎊 Piñatas',
              '🎓 Graduation Supplies',
              '🎄 Seasonal Décor',
              '🌸 Baby Shower Supplies',
              '💒 Wedding Decorations',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center bg-gradient-to-r from-party-pink to-party-purple rounded-2xl p-10 text-white">
          <h2 className="text-2xl font-black font-display mb-3">Ready to Plan Your Celebration?</h2>
          <p className="text-white/80 mb-6">
            Visit us in Brandon or give us a call — we're here to help!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="tel:8133247325" className="flex items-center gap-2 bg-white text-party-pink font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              <Phone className="h-4 w-4" />
              813-324-7325
            </a>
            <Link to="/locations" className="flex items-center gap-2 bg-white/20 border border-white/50 text-white font-bold px-6 py-3 rounded-full hover:bg-white/30 transition-all">
              <MapPin className="h-4 w-4" />
              Find Us
            </Link>
            <Link to="/shop" className="flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              Shop Online →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
