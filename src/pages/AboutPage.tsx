import { ArrowRight, Award, Compass, Layers, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { ShoeImage } from '../components/ShoeImage';
import { SolexBrand } from '../components/SolexBrand';
import { SHOE_ASSETS } from '../data/products';

const PILLARS = [
  {
    icon: Layers,
    title: 'Biomechanically Tuned',
    body: 'Every midsole compound is wear-tested across 400+ miles of asphalt, hardwood, and alpine singletrack before production approval.',
  },
  {
    icon: Compass,
    title: 'Architectural Restraint',
    body: 'We strip away loud ornamental overlays in favor of clean geometry, honest full-grain leathers, and high-airflow engineered knits.',
  },
  {
    icon: ShieldCheck,
    title: '30-Day Trial Guarantee',
    body: 'Run, lift, or commute in your pair for thirty days. If the fit or ride falls short of expectation, returns are straightforward.',
  },
  {
    icon: Award,
    title: 'Responsible Craft',
    body: 'Over 68% of our knit uppers and heel counters incorporate post-consumer recycled yarns and chrome-free tanneries.',
  },
];

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-16">
      <div>
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mt-6">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="mb-4">
              <SolexBrand size="lg" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6B35] mb-3">
              Our Story
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111111] dark:text-white [text-wrap:balance] mb-5">
              Footwear Built Around Natural Motion
            </h1>
            <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed mb-4">
              Founded by footwear biomechanists and patternmakers, SOLEX was built to bridge high-output athletic engineering with everyday architectural minimalism.
            </p>
            <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed mb-7">
              We partner directly with specialist workshops across Vietnam and northern Italy, uniting supercritical midsole foams with supple leathers that age gracefully through seasons of daily wear.
            </p>
            <div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-[#FF6B35] dark:hover:bg-[#FF6B35] dark:hover:text-white text-sm font-semibold transition-colors"
              >
                <span>Explore the Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] rounded-2xl overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <ShoeImage
                src={SHOE_ASSETS.lifestyle}
                alt="SOLEX Atelier Court craftsmanship"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-8 rounded-2xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
            Mission
          </p>
          <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white mb-3">
            Deliver Uncompromising Ride and Fit
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            To engineer durable, responsive shoes that respect foot anatomy—whether you are chasing a marathon split, defending on hardwood, or logging twenty thousand urban steps.
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
            Vision
          </p>
          <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white mb-3">
            Fewer, Longer-Lasting Pairs
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            To replace disposable seasonal hype with timeless, repairable, and sustainably sourced silhouettes that stay in your rotation year after year.
          </p>
        </div>
      </section>

      {/* Why Choose Us & Brand Values */}
      <section>
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
            Why SOLEX
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
            Values That Shape Every Sole
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800"
              >
                <Icon className="w-6 h-6 text-[#FF6B35] mb-4" />
                <h3 className="text-base font-bold text-[#111111] dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
