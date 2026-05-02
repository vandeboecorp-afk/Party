import { Phone, MapPin, Clock, ExternalLink } from 'lucide-react';

const STORES = [
  {
    name: 'Party Planet Brandon — Main Store',
    address: 'Brandon, Florida',
    phone: '813-324-7325',
    hours: {
      'Mon – Fri': '10:00 AM – 7:00 PM',
      Saturday: '9:00 AM – 6:00 PM',
      Sunday: '11:00 AM – 5:00 PM',
    },
    mapUrl: 'https://www.google.com/maps/search/Party+Planet+Brandon+Florida',
    notes: 'Balloon inflation available in-store. Custom orders welcome.',
  },
];

export default function StoreLocationsPage() {
  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-party-pink to-party-purple py-14 text-white text-center">
        <div className="container-xl">
          <div className="text-5xl mb-4">📍</div>
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Store Locations</h1>
          <p className="text-xl text-white/90">Visit us in Brandon, Florida!</p>
        </div>
      </div>

      <div className="container-xl py-14">
        <div className="max-w-2xl mx-auto space-y-6">
          {STORES.map(store => (
            <div key={store.name} className="bg-white rounded-2xl shadow-card p-8 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-5">{store.name}</h2>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <MapPin className="h-5 w-5 text-party-pink flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-800">{store.address}</p>
                    <a
                      href={store.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-party-pink font-semibold hover:text-party-pink-dark flex items-center gap-1 mt-1"
                    >
                      Get Directions <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Phone className="h-5 w-5 text-party-pink flex-shrink-0 mt-0.5" />
                  <a href={`tel:${store.phone.replace(/\D/g, '')}`} className="font-bold text-party-pink hover:text-party-pink-dark text-lg">
                    {store.phone}
                  </a>
                </div>

                <div className="flex gap-3">
                  <Clock className="h-5 w-5 text-party-pink flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    {Object.entries(store.hours).map(([day, hours]) => (
                      <div key={day} className="flex gap-4 text-sm">
                        <span className="font-semibold text-gray-700 w-24">{day}</span>
                        <span className="text-gray-600">{hours}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {store.notes && (
                  <div className="bg-party-pink-50 rounded-xl px-4 py-3 text-sm text-gray-700 font-medium">
                    ℹ️ {store.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Map embed placeholder */}
        <div className="mt-8 max-w-2xl mx-auto rounded-2xl overflow-hidden bg-gray-100 h-64 flex items-center justify-center border border-gray-200">
          <div className="text-center text-gray-400">
            <MapPin className="h-10 w-10 mx-auto mb-2" />
            <p className="font-medium">Interactive Map</p>
            <p className="text-sm">Add Google Maps embed via API key</p>
            <a
              href="https://www.google.com/maps/search/Party+Planet+Brandon+Florida"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-party-pink text-sm font-semibold hover:text-party-pink-dark"
            >
              Open in Google Maps <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
