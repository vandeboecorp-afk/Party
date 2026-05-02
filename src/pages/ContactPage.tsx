import { useState } from 'react';
import { Phone, MapPin, Mail, Clock, MessageCircle, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Integrate with WooCommerce contact form plugin, Gravity Forms, or CF7 REST endpoint
    await new Promise(r => setTimeout(r, 1000));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="pt-[104px]">
      {/* Hero */}
      <div className="bg-gradient-to-r from-party-pink to-party-purple py-14 text-white text-center">
        <div className="container-xl">
          <h1 className="text-4xl sm:text-5xl font-black font-display mb-3">Contact Us</h1>
          <p className="text-xl text-white/90">We'd love to hear from you!</p>
        </div>
      </div>

      <div className="container-xl py-14">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Contact info */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Get in Touch</h2>
            <p className="text-gray-600">
              Have a question about our products, need help planning your party, or want to
              place a custom order? We're here to help!
            </p>

            {[
              {
                icon: <Phone className="h-5 w-5" />,
                title: 'Phone',
                content: <a href="tel:8133247325" className="font-bold text-party-pink text-lg hover:text-party-pink-dark">813-324-7325</a>,
              },
              {
                icon: <Mail className="h-5 w-5" />,
                title: 'Email',
                content: <a href="mailto:info@partyplanetbrandon.com" className="font-medium text-party-pink hover:text-party-pink-dark">info@partyplanetbrandon.com</a>,
              },
              {
                icon: <MapPin className="h-5 w-5" />,
                title: 'Location',
                content: <p className="font-medium text-gray-700">Brandon, Florida<br />Serving all of Tampa Bay</p>,
              },
              {
                icon: <Clock className="h-5 w-5" />,
                title: 'Store Hours',
                content: (
                  <div className="text-sm space-y-0.5 text-gray-700">
                    <p><span className="font-medium">Mon–Fri:</span> 10am – 7pm</p>
                    <p><span className="font-medium">Saturday:</span> 9am – 6pm</p>
                    <p><span className="font-medium">Sunday:</span> 11am – 5pm</p>
                  </div>
                ),
              },
            ].map(item => (
              <div key={item.title} className="flex gap-4">
                <div className="w-10 h-10 bg-party-pink-50 rounded-full flex items-center justify-center flex-shrink-0 text-party-pink">
                  {item.icon}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm mb-1">{item.title}</p>
                  {item.content}
                </div>
              </div>
            ))}
          </div>

          {/* Contact form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-card p-8">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-10 text-center gap-4">
                  <CheckCircle className="h-14 w-14 text-green-500" />
                  <h3 className="text-xl font-bold text-gray-900">Message Sent! 🎉</h3>
                  <p className="text-gray-600">
                    Thanks for reaching out! We'll get back to you within 1 business day.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-6">
                    <MessageCircle className="h-5 w-5 text-party-pink" />
                    <h3 className="text-lg font-bold text-gray-900">Send Us a Message</h3>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name *</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          className="input-base"
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          className="input-base"
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          className="input-base"
                          placeholder="(optional)"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject *</label>
                        <select
                          required
                          value={form.subject}
                          onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                          className="input-base"
                        >
                          <option value="">Select a topic…</option>
                          <option>General Question</option>
                          <option>Product Availability</option>
                          <option>Custom Order / Printing</option>
                          <option>Balloon Delivery</option>
                          <option>Balloon Arch / Event Décor</option>
                          <option>Order Issue / Return</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message *</label>
                      <textarea
                        required
                        rows={5}
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        className="input-base resize-none"
                        placeholder="Tell us how we can help…"
                      />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                      {loading ? 'Sending…' : 'Send Message →'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
