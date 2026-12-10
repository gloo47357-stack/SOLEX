import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getEffectivePrice, PRODUCTS } from '../data/products';
import { useHeroParallax } from '../utils/useHeroParallax';
import { ShoeImage } from './ShoeImage';
import { SolexBrand } from './SolexBrand';
import { StudioBackground } from './StudioBackground';

const HERO_VIDEO_SRC = '/assets/aistudio/3997f82c32acc19cf8ba239f1bfd7a04_720w_d780a506.mp4';

const HERO_SHOWCASE_SHOES = [
  PRODUCTS[0],
  PRODUCTS[2],
  PRODUCTS[3],
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useHeroParallax(sectionRef);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let unmuted = false;
    const events: Array<keyof WindowEventMap> = [
      'click',
      'pointerdown',
      'touchstart',
      'keydown',
    ];

    const cleanupListeners = () => {
      events.forEach((ev) => window.removeEventListener(ev, unlockAudio));
    };

    const unlockAudio = () => {
      if (!video || unmuted) return;
      video.muted = false;
      video.volume = 1;
      void video
        .play()
        .then(() => {
          unmuted = true;
          cleanupListeners();
        })
        .catch(() => {
          video.muted = true;
        });
    };

    video.muted = false;
    video.volume = 1;
    void video
      .play()
      .then(() => {
        unmuted = true;
      })
      .catch(() => {
        // Browser blocked unmuted autoplay prior to interaction: play muted immediately
        // and enable audio automatically as soon as the user interacts anywhere on the page.
        video.muted = true;
        void video.play().catch(() => {});
        events.forEach((ev) =>
          window.addEventListener(ev, unlockAudio, { passive: true })
        );
      });

    return () => {
      cleanupListeners();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#ECECEF] dark:bg-[#08080A] text-[#111111] dark:text-white border-b border-neutral-200 dark:border-neutral-800/80 overflow-hidden"
    >
      {/* Background stage with subtle slower scroll parallax depth */}
      <div
        aria-hidden="true"
        style={{
          transform: 'translate3d(0, calc(var(--hero-y, 0px) * 0.22), 0)',
        }}
        className="solex-parallax-layer pointer-events-none select-none absolute -inset-y-16 inset-x-0"
      >
        <StudioBackground variant="hero" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Content Column with subtle upward typography parallax & staggered entry */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div
              style={{
                transform: 'translate3d(0, calc(var(--hero-y, 0px) * -0.055), 0)',
                opacity: 'calc(1 - var(--hero-p, 0) * 0.26)',
              }}
              className="solex-parallax-layer"
            >
              <div className="mb-4 solex-hero-enter" style={{ animationDelay: '40ms' }}>
                <SolexBrand
                  size="sm"
                  suffix="FOOTWEAR COLLECTION"
                  textClassName="text-[#111111] dark:text-white"
                  suffixClassName="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]"
                />
              </div>
              <h1
                className="solex-hero-enter font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.02] [text-wrap:balance] text-[#111111] dark:text-white mb-5"
                style={{ animationDelay: '110ms' }}
              >
                STEP INTO YOUR STYLE
              </h1>
              <p
                className="solex-hero-enter text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-xl mb-7"
                style={{ animationDelay: '180ms' }}
              >
                Feel the future of every stride. Engineered road runners, tailored leather court classics, and responsive hardwood silhouettes crafted for daily comfort.
              </p>

              <div
                className="solex-hero-enter flex flex-wrap items-center gap-3.5"
                style={{ animationDelay: '250ms' }}
              >
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#111111] hover:bg-[#FF6B35] text-white dark:bg-white dark:text-[#111111] dark:hover:bg-[#FF6B35] dark:hover:text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 shadow-sm"
                >
                  <span>SHOP NOW</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop?category=Running"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/60 hover:border-[#111111] dark:hover:border-white text-[#111111] dark:text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Running</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 3-Card Hero Sneaker Preview Strip with subtle floating sneaker parallax */}
            <div
              style={{
                transform: 'translate3d(0, calc(var(--hero-y, 0px) * -0.025), 0)',
              }}
              className="solex-parallax-layer mt-10 pt-8 border-t border-neutral-300/70 dark:border-neutral-800 solex-hero-enter"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {HERO_SHOWCASE_SHOES.map((shoe, idx) => (
                  <Link
                    key={shoe.id}
                    to={`/product/${shoe.id}`}
                    style={{ animationDelay: `${300 + idx * 70}ms` }}
                    className="solex-hero-enter group flex items-center gap-3 p-3 rounded-xl bg-white/85 dark:bg-[#111115]/95 border border-neutral-200/90 dark:border-neutral-800/90 hover:border-[#FF6B35] shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1"
                  >
                    <div
                      style={{
                        transform: `translate3d(0, calc(var(--hero-y, 0px) * ${(-0.018 - idx * 0.008).toFixed(3)}), 0)`,
                      }}
                      className="solex-parallax-layer w-16 h-14 rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0"
                    >
                      <ShoeImage
                        src={shoe.images[0].src}
                        alt={shoe.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111111] dark:text-white truncate group-hover:text-[#FF6B35] transition-colors">
                        {shoe.name}
                      </p>
                      <p className="text-xs font-semibold tabular-nums text-neutral-600 dark:text-neutral-400 mt-0.5">
                        ${getEffectivePrice(shoe)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Hero Sneaker Showcase with Subtle Scroll Parallax */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
            <div
              style={{
                transform:
                  'translate3d(0, calc(var(--hero-y, 0px) * 0.11), 0) scale(calc(1 - var(--hero-p, 0) * 0.035))',
                animationDelay: '160ms',
              }}
              className="solex-parallax-layer solex-hero-enter relative w-full max-w-[300px] sm:max-w-[320px] lg:max-w-[330px] aspect-[9/16] max-h-[76vh] rounded-2xl overflow-hidden bg-black border border-neutral-300/60 dark:border-white/15 shadow-2xl"
            >
              <video
                ref={videoRef}
                src={HERO_VIDEO_SRC}
                autoPlay
                loop
                playsInline
                preload="auto"
                aria-label="Featured white court sneaker campaign video"
                className="w-full h-full object-cover object-center"
              />

              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-neutral-300">Featured Collection</p>
                  <p className="text-base font-bold text-white truncate">Court Classics</p>
                </div>
                <Link
                  to="/shop?category=Lifestyle"
                  className="px-3.5 py-2 rounded-lg bg-white text-[#111111] hover:bg-[#FF6B35] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Shop Lifestyle
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
