import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { SolexBrand } from '../components/SolexBrand';
import { useToast } from '../context/ToastContext';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Sizing & Fit Advice');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      showToast('Please fill in your name, a valid email, and a message.', 'error');
      return;
    }
    setSubmitted(true);
    showToast('Message received. Our footwear specialists will reply shortly.');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-[#111111] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/40 focus:border-[#FF6B35]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />

      <div className="mt-4 pb-8 border-b border-neutral-200 dark:border-neutral-800">
        <div className="mb-4">
          <SolexBrand size="lg" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white">
          Contact SOLEX
        </h1>
        <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-2 max-w-2xl">
          Questions about sizing, marathon plate fit, or order assistance? Reach our Portland footwear studio directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 space-y-5">
            <h2 className="text-lg font-bold text-[#111111] dark:text-white">
              Direct Channels
            </h2>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Email Support
                </p>
                <p className="text-sm font-medium text-[#111111] dark:text-white mt-0.5">
                  support@solex.example
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Typical reply within 1 business day</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Studio Phone
                </p>
                <p className="text-sm font-medium tabular-nums text-[#111111] dark:text-white mt-0.5">
                  +1 (503) 555-0194
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Monday – Friday, 9:00 AM – 6:00 PM PT</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Design Lab & Showroom
                </p>
                <p className="text-sm font-medium text-[#111111] dark:text-white mt-0.5">
                  1120 NW Couch St, Suite 300
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Portland, OR 97209</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#111111] dark:text-white mb-3">
              Social Channels
            </h2>
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Instagram', href: 'https://instagram.com' },
                { label: 'Strava Run Club', href: 'https://strava.com' },
                { label: 'YouTube Wear-Tests', href: 'https://youtube.com' },
                { label: 'X / Updates', href: 'https://x.com' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#FF6B35] mx-auto" />
                <h2 className="font-display text-2xl font-bold">Inquiry Sent</h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                  Thanks for reaching out, {name}. We logged your message regarding <span className="font-medium text-[#111111] dark:text-white">{topic}</span> and will respond to {email}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] text-sm font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                  Send Us a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Chen"
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-semibold mb-1.5">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Sizing & Fit Advice">Sizing & Fit Advice</option>
                    <option value="Order & Shipping Status">Order & Shipping Status</option>
                    <option value="30-Day Wear-Test Returns">30-Day Wear-Test Returns</option>
                    <option value="Wholesale & Press">Wholesale & Press</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what shoe model or sizing question we can help with..."
                    className={inputClass}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FF6B35] hover:bg-[#e85d2a] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
