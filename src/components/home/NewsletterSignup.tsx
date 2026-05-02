import { useState } from 'react';
import { Mail, CheckCircle } from 'lucide-react';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    // In production: integrate with Mailchimp, Klaviyo, or WooCommerce newsletter plugin
    await new Promise(resolve => setTimeout(resolve, 800));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <section
      className="py-16"
      style={{ background: 'linear-gradient(135deg, #FCE4F2 0%, #E3F2FD 100%)' }}
    >
      <div className="container-xl">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-5 shadow-card">
            <Mail className="h-8 w-8 text-party-pink" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display mb-3">
            Get Party Tips & Exclusive Deals
          </h2>
          <p className="text-gray-600 mb-7">
            Sign up for our newsletter and be the first to know about new arrivals,
            special promotions, and party planning inspiration!
          </p>

          {submitted ? (
            <div className="flex flex-col items-center gap-3 animate-fade-in">
              <CheckCircle className="h-12 w-12 text-green-500" />
              <p className="text-lg font-bold text-gray-900">You're on the list! 🎉</p>
              <p className="text-gray-600 text-sm">
                Thanks for subscribing. Watch your inbox for party tips and exclusive offers!
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:border-party-pink bg-white text-sm shadow-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-6 py-3 rounded-full text-sm flex-shrink-0"
              >
                {loading ? (
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  'Subscribe'
                )}
              </button>
            </form>
          )}

          <p className="text-xs text-gray-500 mt-4">
            No spam, ever. Unsubscribe at any time. 🎈
          </p>
        </div>
      </div>
    </section>
  );
}
