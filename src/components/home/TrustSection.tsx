import { Star, MapPin, Clock, Award, Users, Heart } from 'lucide-react';

const STATS = [
  { icon: <Clock className="h-6 w-6" />, value: '10+', label: 'Years in Business' },
  { icon: <Users className="h-6 w-6" />, value: '10,000+', label: 'Happy Customers' },
  { icon: <Heart className="h-6 w-6" />, value: '1,000+', label: 'Events Decorated' },
  { icon: <Award className="h-6 w-6" />, value: '#1', label: 'Party Store in Brandon' },
];

const REVIEWS = [
  {
    name: 'Sarah M.',
    rating: 5,
    text: 'Amazing balloon bouquets! The team at Party Planet went above and beyond for my daughter\'s quinceañera. Highly recommend!',
    event: 'Quinceañera',
  },
  {
    name: 'James T.',
    rating: 5,
    text: 'Best party supply store in Tampa Bay. Their balloon arches are absolutely stunning. We use them for all our company events.',
    event: 'Corporate Event',
  },
  {
    name: 'Maria G.',
    rating: 5,
    text: 'Love this store! They have everything you need and the staff is so helpful. The custom printing came out perfect for my son\'s graduation.',
    event: 'Graduation Party',
  },
];

export default function TrustSection() {
  return (
    <section className="py-16 bg-white">
      <div className="container-xl">
        {/* Main trust statement */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-party-pink-50 text-party-pink rounded-full px-4 py-2 text-sm font-bold mb-5">
            <MapPin className="h-4 w-4" />
            Proudly Local
          </div>
          <h2 className="section-title mb-4">
            Proudly Serving Brandon & the <br className="hidden sm:block" />Tampa Bay Area
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            For over 10 years, Party Planet Brandon has been the go-to destination for
            party supplies, balloon décor, and celebration needs across Brandon, Valrico,
            Riverview, Plant City, and the greater Tampa Bay area.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {STATS.map(stat => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-2 p-6 rounded-2xl bg-gray-50 border border-gray-100 text-center"
            >
              <div className="w-12 h-12 bg-party-pink-50 rounded-full flex items-center justify-center text-party-pink">
                {stat.icon}
              </div>
              <p className="text-3xl font-black text-gray-900 font-display">{stat.value}</p>
              <p className="text-sm text-gray-600 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Reviews */}
        <div className="mb-10">
          <h3 className="text-xl font-bold text-gray-900 text-center mb-6">What Our Customers Say</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map(review => (
              <div
                key={review.name}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-card"
              >
                <div className="flex items-center gap-0.5 mb-3">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">"{review.text}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{review.name}</p>
                    <p className="text-xs text-party-pink font-medium">{review.event}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-8 border-t border-gray-100">
          {[
            '✓ Locally Owned & Operated',
            '✓ Same-Day Pickup Available',
            '✓ Delivery to Brandon & Tampa Bay',
            '✓ Balloon Inflation Available',
            '✓ Custom Orders Welcome',
          ].map(badge => (
            <span key={badge} className="text-sm font-semibold text-gray-600">
              {badge}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
