import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { ScrollReveal } from './ScrollReveal';

export function Newsletter() {
  const { newsletterEmail, setNewsletterEmail } = usePreferences();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setNewsletterEmail(cleaned);
    setEmail('');
    showToast('Subscribed to SOLEX release alerts.');
  };

  return (
    <section className="relative overflow-hidden py-16 bg-[#111111] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#FF6B35]/[0.06] blur-3xl"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
                Release Dispatch
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance] mb-2">
                Early Access to Limited Colorways
              </h2>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Receive drop schedules, restock alerts, and wear-test insights from our footwear design studio. Zero clutter, unsubscribe anytime.
              </p>
            </div>

            {newsletterEmail ? (
              <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-neutral-900 border border-neutral-800 max-w-md w-full">
                <CheckCircle2 className="w-5 h-5 text-[#FF6B35] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Subscribed for release updates</p>
                  <p className="text-xs text-neutral-400 truncate">{newsletterEmail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNewsletterEmail('')}
                  className="text-xs font-medium text-neutral-400 hover:text-white underline shrink-0"
                >
                  Change
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="flex-1 px-4 py-3 rounded-lg bg-neutral-900 border border-neutral-700 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/50 focus:border-[#FF6B35]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FF6B35] hover:bg-[#e85d2a] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
