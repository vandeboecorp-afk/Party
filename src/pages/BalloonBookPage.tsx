import { Link } from 'react-router-dom';
import { Phone, BookOpen, Star } from 'lucide-react';

const BALLOON_DESIGNS = [
  { name: 'Classic Round', emoji: '🟡', desc: 'Timeless round balloons in any color.' },
  { name: 'Heart Shape', emoji: '❤️', desc: 'Perfect for weddings, anniversaries, and romance.' },
  { name: 'Star Shape', emoji: '⭐', desc: 'Great for birthday and graduation celebrations.' },
  { name: 'Animal Designs', emoji: '🐱', desc: 'Balloon animals made to delight kids and adults.' },
  { name: 'Column Arrangements', emoji: '🏛️', desc: 'Balloon columns for entrances and stages.' },
  { name: 'Organic Clouds', emoji: '☁️', desc: 'Modern organic-style balloon cloud installations.' },
  { name: 'Flower Arrangements', emoji: '🌸', desc: 'Beautiful balloon flowers for any occasion.' },
  { name: 'Number & Letter Balloons', emoji: '🔤', desc: 'Jumbo numbers and letters for special messages.' },
  { name: 'Theme Packages', emoji: '🎨', desc: 'Complete themed setups for your celebration.' },
];

export default function BalloonBookPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-party-purple to-party-pink py-14 text-white text-center">
        <div className="container-xl">
          <div className="text-5xl mb-4">📖</div>
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Balloon Book</h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Get inspired! Browse our gallery of balloon designs and arrangements.
            Every celebration deserves something beautiful.
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        {/* Intro */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <BookOpen className="h-10 w-10 text-party-pink mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Our Balloon Design Gallery</h2>
          <p className="text-gray-600 leading-relaxed">
            Whether you're looking for a single balloon bouquet or a full event transformation,
            our team can bring your vision to life. Below are some of our most popular designs.
            Visit us in-store to see even more options, or call us to discuss custom arrangements!
          </p>
        </div>

        {/* Design grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {BALLOON_DESIGNS.map(design => (
            <div key={design.name} className="bg-white rounded-2xl shadow-card p-6 border border-gray-100 hover:shadow-card-hover transition-shadow">
              <span className="text-4xl block mb-3">{design.emoji}</span>
              <h3 className="font-bold text-gray-900 mb-1.5">{design.name}</h3>
              <p className="text-sm text-gray-600">{design.desc}</p>
            </div>
          ))}
        </div>

        {/* Testimonial */}
        <div className="bg-party-pink-50 rounded-2xl p-8 mb-14 border border-party-pink-100">
          <div className="flex items-center gap-1 mb-3">
            {[1,2,3,4,5].map(i => <Star key={i} className="h-5 w-5 text-yellow-400 fill-yellow-400" />)}
          </div>
          <p className="text-gray-700 italic text-lg leading-relaxed mb-4">
            "Party Planet Brandon created the most beautiful balloon arch for my daughter's
            quinceañera! The colors were perfect and it was exactly what we had dreamed of.
            We couldn't be happier!"
          </p>
          <p className="font-bold text-gray-900">— Maria G., Brandon FL</p>
        </div>

        {/* CTA */}
        <div className="text-center bg-gradient-to-r from-party-purple to-party-pink rounded-2xl p-10 text-white">
          <h2 className="text-2xl font-black font-display mb-3">Like What You See?</h2>
          <p className="text-white/80 mb-6">
            Bring your balloon dreams to life! Call us or browse our balloon menu for pricing.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="tel:8133247325" className="flex items-center gap-2 bg-white text-party-purple font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              <Phone className="h-4 w-4" />
              Call to Order
            </a>
            <Link to="/balloon-menu" className="flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all">
              See Balloon Menu →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
