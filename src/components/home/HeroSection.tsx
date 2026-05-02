import { Link } from 'react-router-dom';
import { ShoppingBag, Truck, Star } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative min-h-[85vh] sm:min-h-[90vh] flex items-center overflow-hidden">
      {/* Gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, #E91E8C 0%, #9C27B0 40%, #1E88E5 100%)',
        }}
      />

      {/* Decorative balloon circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large balloon shapes */}
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/10 rounded-full" />
        <div className="absolute top-1/4 -right-10 w-64 h-64 bg-white/10 rounded-full" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/10 rounded-full" />
        <div className="absolute top-1/3 left-1/4 w-32 h-32 bg-white/10 rounded-full" />
        {/* Stars / confetti */}
        {['🎈', '⭐', '🎉', '✨', '🎊', '🎈', '⭐', '🎊'].map((emoji, i) => (
          <span
            key={i}
            className="absolute text-3xl opacity-20"
            style={{
              top: `${[10, 25, 50, 70, 15, 60, 80, 35][i]}%`,
              left: `${[5, 15, 85, 5, 75, 90, 20, 50][i]}%`,
              animation: `float ${2 + i * 0.3}s ease-in-out infinite alternate`,
            }}
          >
            {emoji}
          </span>
        ))}
      </div>

      {/* Content */}
      <div className="relative container-xl w-full py-24 md:py-32">
        <div className="max-w-3xl">
          {/* Trust badge */}
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2 mb-6">
            <Star className="h-4 w-4 text-yellow-300 fill-yellow-300" />
            <span className="text-white text-sm font-semibold">
              Brandon's Favorite Party Store — 10+ Years Serving Tampa Bay
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-[1.05] font-display mb-3">
            Your Party
            <br />
            <span className="text-yellow-300">Starts Here.</span>
          </h1>

          <p className="text-xl sm:text-2xl text-white/90 font-medium mb-3">
            Celebrate Every Moment
          </p>

          <p className="text-base sm:text-lg text-white/80 max-w-xl mb-8 leading-relaxed">
            Balloons, bouquets, costumes, party supplies, custom printing, and everything you need
            to make your celebration unforgettable — all in Brandon, Florida.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-3 mb-10">
            <Link
              to="/balloons"
              className="flex items-center gap-2 bg-white text-party-pink font-bold px-6 py-3.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 text-sm sm:text-base"
            >
              🎈 Shop Balloons
            </Link>
            <Link
              to="/party-supplies"
              className="flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-3.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 text-sm sm:text-base"
            >
              🎉 Party Supplies
            </Link>
            <Link
              to="/delivery"
              className="flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/50 text-white font-bold px-6 py-3.5 rounded-full hover:bg-white/30 transition-all duration-200 text-sm sm:text-base"
            >
              <Truck className="h-4 w-4" />
              Balloon Delivery
            </Link>
          </div>

          {/* Quick stats */}
          <div className="flex flex-wrap gap-6">
            {[
              { icon: '🎈', text: 'Balloon Bouquets from $19' },
              { icon: '🎉', text: 'Arches from $60' },
              { icon: '🚚', text: 'Delivery from $30' },
            ].map(stat => (
              <div key={stat.text} className="flex items-center gap-2 text-white/90">
                <span className="text-lg">{stat.icon}</span>
                <span className="text-sm font-semibold">{stat.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 80H1440V40C1200 80 960 0 720 40C480 80 240 0 0 40V80Z" fill="white" />
        </svg>
      </div>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          100% { transform: translateY(-20px) rotate(10deg); }
        }
      `}</style>
    </section>
  );
}
