import { Star } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

const REVIEWS = [
  {
    id: 'rev-1',
    name: 'Marcus Vance',
    role: 'Sub-2:55 Marathoner · Boston Track Club',
    shoe: 'Aero Carbon Pro',
    quote:
      'Switched to the Aero Carbon Pro six weeks before race morning. My legs felt noticeably fresher past kilometer 32, and I shaved four minutes off my previous marathon personal best.',
  },
  {
    id: 'rev-2',
    name: 'Elena Rostova',
    role: 'Principal Architect · Studio Nord',
    shoe: 'Atelier Court 84',
    quote:
      'Most leather sneakers pinch across the forefoot or flatten out by afternoon. The Atelier Court 84 breaks in within two days and handles 12-hour studio and site walks without fatigue.',
  },
  {
    id: 'rev-3',
    name: 'Devon Brooks',
    role: 'Point Guard · Metro Pro-Am League',
    shoe: 'Ignite Mid X',
    quote:
      'Zero heel slip on hard defensive slides. Even on dusty community court hardwood, the radial herringbone outsole bites immediately and absorbs landing impact.',
  },
];

export function Testimonials() {
  return (
    <section className="py-16 lg:py-20 border-t border-neutral-200 dark:border-neutral-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
                Verified Wear-Tests
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white [text-wrap:balance]">
                Built for Real Miles and Daily Rotation
              </h2>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 tabular-nums">
              4.8 average across 3,400+ verified pairs
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((rev, idx) => (
            <ScrollReveal key={rev.id} delay={idx * 85} className="h-full">
              <blockquote className="h-full flex flex-col justify-between p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-300 dark:hover:border-neutral-700">
                <div>
                  <div className="flex items-center gap-1 mb-4" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#FF6B35] text-[#FF6B35]" />
                    ))}
                  </div>
                  <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed mb-6">
                    "{rev.quote}"
                  </p>
                </div>
                <footer className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <p className="text-sm font-bold text-[#111111] dark:text-white">{rev.name}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {rev.role}
                  </p>
                  <p className="text-xs font-medium text-[#FF6B35] mt-1.5">
                    Verified pair: {rev.shoe}
                  </p>
                </footer>
              </blockquote>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
