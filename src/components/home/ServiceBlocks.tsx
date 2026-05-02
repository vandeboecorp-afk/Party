import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';

const SERVICES = [
  {
    icon: <span className="text-4xl">🎈</span>,
    title: 'Balloon Arches & Décor',
    description: 'Transform any venue with a stunning balloon arch. Perfect for weddings, birthdays, graduations, and corporate events.',
    cta: { label: 'Balloon Menu', href: '/balloon-menu' },
    promo: 'Starting from $60',
    color: 'from-party-pink to-party-purple',
    bg: 'bg-party-pink-50',
    badge: 'bg-party-pink text-white',
  },
  {
    icon: <span className="text-4xl">🚚</span>,
    title: 'Balloon Delivery',
    description: 'Fast and reliable balloon delivery to your door in Brandon and the greater Tampa Bay area. Surprise someone special!',
    cta: { label: 'Delivery Info', href: '/delivery' },
    promo: 'From $30',
    color: 'from-party-blue to-party-blue-dark',
    bg: 'bg-party-blue-50',
    badge: 'bg-party-blue text-white',
  },
  {
    icon: <span className="text-4xl">🖨️</span>,
    title: 'Custom Printing',
    description: 'Personalize your celebration with custom banners, signs, photo balloons, and yard cards made right here in Brandon.',
    cta: { label: 'View Options', href: '/custom-printing' },
    promo: 'Custom Orders',
    color: 'from-party-teal to-party-green',
    bg: 'bg-teal-50',
    badge: 'bg-teal-600 text-white',
  },
  {
    icon: <span className="text-4xl">🛍️</span>,
    title: 'In-Store Pickup',
    description: 'Order online and pick up in-store same day. Visit our Brandon location — we have everything for your party!',
    cta: { label: 'Store Locations', href: '/locations' },
    promo: 'Same Day Available',
    color: 'from-yellow-500 to-orange-500',
    bg: 'bg-yellow-50',
    badge: 'bg-yellow-500 text-white',
  },
];

export default function ServiceBlocks() {
  return (
    <section className="py-14 bg-gray-50">
      <div className="container-xl">
        <div className="text-center mb-10">
          <h2 className="section-title">Everything You Need to Celebrate</h2>
          <p className="section-subtitle">
            Brandon's one-stop party shop — we make celebration easy
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map(service => (
            <div
              key={service.title}
              className={`${service.bg} rounded-2xl p-6 flex flex-col gap-4 border border-white shadow-card hover:shadow-card-hover transition-shadow duration-200`}
            >
              <div className="flex items-start justify-between">
                {service.icon}
                <span className={`${service.badge} text-xs font-bold px-2.5 py-1 rounded-full`}>
                  {service.promo}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-gray-900 text-base mb-1.5">{service.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{service.description}</p>
              </div>

              <Link
                to={service.cta.href}
                className="mt-auto text-sm font-bold text-party-pink hover:text-party-pink-dark transition-colors flex items-center gap-1"
              >
                {service.cta.label} →
              </Link>
            </div>
          ))}
        </div>

        {/* Phone CTA */}
        <div className="mt-8 bg-gradient-to-r from-party-pink to-party-purple rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-white">
          <div className="text-center sm:text-left">
            <p className="text-xl font-black">Need help planning your party?</p>
            <p className="text-white/80 text-sm mt-1">Our team is ready to help you create the perfect celebration</p>
          </div>
          <a
            href="tel:8133247325"
            className="flex items-center gap-2 bg-white text-party-pink font-bold px-6 py-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 whitespace-nowrap"
          >
            <Phone className="h-4 w-4" />
            813-324-7325
          </a>
        </div>
      </div>
    </section>
  );
}
