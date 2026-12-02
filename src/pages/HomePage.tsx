import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  CORE_OBJECTIVES,
  ETHOS_VALUES,
  FOUNDATION_INFO,
  GOVERNANCE_ITEMS,
  LEADERS,
  LEADERSHIP_CATEGORIES,
  SITE_IMAGES,
  STORY_MILESTONES,
} from '../data/foundation';
import type { AppRoute, GovernanceItem, LeadershipCategory } from '../types';
import { InfoModal } from '../components/InfoModal';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  onNavigate: (route: AppRoute, sectionId?: string, cause?: string) => void;
}

const HERO_BIG_SLIDES = [
  { src: SITE_IMAGES.hero, alt: 'Rural Indian women artisans gathered in morning sunlight' },
  { src: SITE_IMAGES.mission, alt: 'Village classroom with schoolchildren and teacher' },
  { src: SITE_IMAGES.ethos, alt: 'Women artisans weaving at a traditional wooden handloom' },
];

const HERO_CIRC_SLIDES = [
  { src: SITE_IMAGES.mission, alt: 'Sunlit village classroom learning circle' },
  { src: SITE_IMAGES.newsletter, alt: 'Green terraced agricultural fields in rural India' },
  { src: SITE_IMAGES.ethos, alt: 'Handloom artisan cooperative at work' },
];

const PHOTO_STRIP = [
  { src: SITE_IMAGES.ethos, alt: 'Women artisans at the handloom' },
  { src: SITE_IMAGES.hero, alt: 'Community gathering in rural India' },
  { src: SITE_IMAGES.mission, alt: 'Village classroom education' },
  { src: SITE_IMAGES.newsletter, alt: 'Terraced agricultural fields' },
  { src: SITE_IMAGES.products.khadiScarf, alt: 'Handwoven organic khadi textile' },
  { src: SITE_IMAGES.products.terracottaLamp, alt: 'Terracotta heritage carved lamp' },
  { src: SITE_IMAGES.products.dokraBrass, alt: 'Bastar Dokra lost-wax brass craft' },
];

const BENTO_STYLES: Record<string, string> = {
  'health-hunger': 'bg-[#FCE9E3]',
  'education-livelihood': 'bg-white',
  'employment-generation':
    'tile-hero2 md:col-span-2 md:row-span-2 bg-[#E8684E] text-white p-9',
  'equality-care': 'bg-[#E3F1E8]',
  'environment-sustainability': 'bg-white',
  'heritage-culture': 'md:col-span-2 bg-[#231C19] text-white',
  'veterans-families': 'bg-[#FCE9E3]',
  sports: 'bg-[#E3F1E8]',
  'rural-community': 'bg-white',
  'traditional-medicine': 'md:col-span-2 bg-[#FCE9E3]',
  'human-rights-security': 'bg-[#E3F1E8]',
};

const BENTO_ORDER = [
  'health-hunger',
  'education-livelihood',
  'employment-generation',
  'equality-care',
  'environment-sustainability',
  'heritage-culture',
  'veterans-families',
  'sports',
  'rural-community',
  'traditional-medicine',
  'human-rights-security',
];

const HEADLINE_LINE_1 = ['For', 'good', 'and', 'for', 'all'];
const HEADLINE_LINE_2 = ['Empowering', 'rural', 'India'];

export function HomePage({ onNavigate }: HomePageProps) {
  const [bigSlide, setBigSlide] = useState(0);
  const [circSlide, setCircSlide] = useState(0);
  const [headlineGo, setHeadlineGo] = useState(false);
  const [leaderTab, setLeaderTab] = useState<LeadershipCategory>('Founders');
  const [activeGovernance, setActiveGovernance] = useState<GovernanceItem | null>(null);
  const [showTop, setShowTop] = useState(false);

  const [newsletterName, setNewsletterName] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'success'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const rootRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Enable .js animations only if prefers-reduced-motion is not reduced
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      document.documentElement.classList.add('js');
      requestAnimationFrame(() => requestAnimationFrame(() => setHeadlineGo(true)));
    } else {
      document.documentElement.classList.remove('js');
      setHeadlineGo(true);
    }

    if (reduced) return;
    const t1 = setInterval(() => setBigSlide((i) => (i + 1) % HERO_BIG_SLIDES.length), 3600);
    const t2 = setInterval(() => setCircSlide((i) => (i + 1) % HERO_CIRC_SLIDES.length), 4500);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, []);

  // Scroll reveals & number counters (IntersectionObserver, threshold .15)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const countUp = (el: HTMLElement) => {
      const to = Number(el.dataset.count || 0);
      const suf = el.dataset.suf || '';
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min((t - t0) / 1600, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased).toLocaleString('en-IN') + (p < 1 ? '' : suf);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          if (el.dataset.count) {
            countUp(el);
          } else {
            el.classList.add('in');
            setTimeout(() => {
              el.style.transitionDelay = '';
              el.classList.add('done');
            }, 1400);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );

    root.querySelectorAll('.fx-l, .fx-r, .fx-u, [data-count]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [leaderTab]);

  // Vertical scroll-linked parallax on the 7-arch gallery + back-to-top visibility
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;
    const update = () => {
      ticking = false;
      setShowTop(window.scrollY > 700);
      if (!reduced && stripRef.current && trackRef.current) {
        const rect = stripRef.current.getBoundingClientRect();
        const progress = Math.min(
          Math.max((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0),
          1
        );
        const wave = (progress - 0.5) * 48;
        Array.from(trackRef.current.children).forEach((child, idx) => {
          const dir = idx % 2 === 0 ? -1 : 1;
          (child as HTMLElement).style.transform = `translateY(${dir * wave}px)`;
        });
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, []);

  const orderedObjectives = BENTO_ORDER.map(
    (id) => CORE_OBJECTIVES.find((o) => o.id === id)!
  ).filter(Boolean);

  const visibleLeaders = LEADERS.filter((l) => l.category === leaderTab);

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterName.trim() || newsletterName.trim().length < 2) {
      setNewsletterState('error');
      setNewsletterMessage('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterState('error');
      setNewsletterMessage('Please enter a valid email address.');
      return;
    }
    setNewsletterState('success');
    setNewsletterMessage(
      `Thank you, ${newsletterName.trim()}. You are subscribed to quarterly field updates.`
    );
    setNewsletterName('');
    setNewsletterEmail('');
  };

  let wordIdx = 0;

  return (
    <div ref={rootRef} className="overflow-x-clip">
      {/* 1. HERO */}
      <section className="py-0">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-14 items-center pt-10 pb-16 lg:pt-16 lg:pb-[72px]">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FCE9E3] text-[#B8432D] text-xs font-semibold tracking-wide mb-5">
              <span>{FOUNDATION_INFO.sanskritMotto}</span>
              <span aria-hidden="true">·</span>
              <span>{FOUNDATION_INFO.sanskritTranslation}</span>
            </div>
            <h1
              className={`hero-h1 font-hd font-extrabold text-[clamp(38px,5.2vw,68px)] leading-[1.08] tracking-[-0.02em] text-[#231C19] ${
                headlineGo ? 'go' : ''
              }`}
            >
              <span>
                {HEADLINE_LINE_1.map((word) => {
                  const delay = wordIdx++ * 90;
                  return (
                    <span key={`l1-${wordIdx}`}>
                      <span
                        className="hero-word"
                        style={{ transitionDelay: `${delay}ms` }}
                      >
                        {word}
                      </span>{' '}
                    </span>
                  );
                })}
              </span>
              <em className="block not-italic text-[#E8684E] mt-1">
                {HEADLINE_LINE_2.map((word) => {
                  const delay = wordIdx++ * 90;
                  return (
                    <span key={`l2-${wordIdx}`}>
                      <span
                        className="hero-word"
                        style={{ transitionDelay: `${delay}ms` }}
                      >
                        {word}
                      </span>{' '}
                    </span>
                  );
                })}
              </em>
            </h1>
            <p className="hero-p mt-6 mb-8 max-w-[36em] text-[18px] leading-[1.6] text-[#6B605A]">
              {FOUNDATION_INFO.heroSubtitle}
            </p>
            <div className="hero-acts flex gap-3 flex-wrap">
              <a
                href="/donate"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/donate');
                }}
                className="btn-base btn-fill"
              >
                Support our mission
              </a>
              <a
                href="#objectives"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/', 'objectives');
                }}
                className="btn-base btn-outline"
              >
                See our 11 objectives
              </a>
            </div>
          </div>

          <div className="mosaic-frame relative grid grid-cols-[1.25fr_1fr] grid-rows-[auto_auto] gap-4 items-end">
            {/* 5. Spinning Badge */}
            <div
              className="hero-badge hidden sm:block absolute z-10 -left-9 -top-5 w-[118px] h-[118px] rounded-full bg-white text-[#1E6A41] shadow-lg"
              aria-hidden="true"
            >
              <svg viewBox="0 0 120 120" className="w-full h-full animate-spin-slow">
                <defs>
                  <path
                    id="badge-circle-path"
                    d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
                  />
                </defs>
                <text fontSize="11.2" fontWeight="700" letterSpacing="1.5" fill="currentColor">
                  <textPath href="#badge-circle-path">
                    Empowering rural India – For good and for all –{' '}
                  </textPath>
                </text>
              </svg>
              <i
                className="absolute inset-[38%] bg-[#E8684E]"
                style={{ borderRadius: '50% 50% 8px 8px' }}
              />
            </div>

            {/* 3,4,6. Big Arch Slides */}
            <div className="mosaic-big arch relative overflow-hidden row-span-2 h-[340px] lg:h-[480px] z-[1] bg-[#CF936A]">
              {HERO_BIG_SLIDES.map((s, idx) => (
                <div key={s.src} className={`slide-item ${idx === bigSlide ? 'is-on' : ''}`}>
                  <SafeImage
                    src={s.src}
                    alt={s.alt}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>

            {/* 3,4,6. Circle Slides */}
            <div className="mosaic-circ relative overflow-hidden rounded-full aspect-square z-[1] bg-[#6FA373]">
              {HERO_CIRC_SLIDES.map((s, idx) => (
                <div key={s.src} className={`slide-item ${idx === circSlide ? 'is-on' : ''}`}>
                  <SafeImage
                    src={s.src}
                    alt={s.alt}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>

            {/* 3,4. Coral Arch Note */}
            <div className="mosaic-note arch relative z-[1] bg-[#E8684E] text-white px-5 pt-10 pb-6 text-center font-hd font-bold text-[18px] leading-[1.25] min-h-[148px] flex items-center justify-center">
              Working in villages since 2014
            </div>
          </div>
        </div>
      </section>

      {/* 8. NUMBERS BAR */}
      <div className="border-y border-[#E7E0D8]">
        <div className="wrap grid grid-cols-2 md:grid-cols-4">
          {[
            { count: 240000, suf: '+', initial: '2,40,000+', label: 'lives reached' },
            { count: 14, suf: '', initial: '14', label: 'states' },
            { count: 380, suf: '+', initial: '380+', label: 'villages' },
            { count: 3800, suf: '+', initial: '3,800+', label: 'micro-enterprise livelihoods' },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-7 px-6 transition-colors duration-300 hover:bg-[#F6F3EF] ${
                idx === 0 ? 'pl-0' : 'border-l border-[#E7E0D8]'
              } ${idx === 2 ? 'max-md:border-l-0 max-md:pl-0' : ''}`}
            >
              <b
                data-count={stat.count}
                data-suf={stat.suf}
                className="block font-hd font-extrabold text-[clamp(30px,4vw,48px)] leading-none text-[#1E6A41] tabular-nums"
              >
                {stat.initial}
              </b>
              <span className="text-[15px] text-[#6B605A] mt-1 block">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. BELIEF SECTION */}
      <section id="about" className="belief-bg py-24 scroll-mt-18">
        <div className="wrap grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-18">
          <h2 className="fx-l font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] max-w-[10em] text-[#231C19]">
            Lasting change starts inside the village
          </h2>
          <div className="fx-r space-y-4 text-[17px] leading-[1.7] text-[#231C19]">
            <p>
              Lasting transformation across India begins when rural families, women’s collectives,
              craftspeople, elders, and veterans are trusted as co-architects of their own future.
              Rather than isolated relief, we invest in interconnected local institutions that stay
              vibrant long after a project concludes.
            </p>
            <p className="text-[#6B605A]">
              From eradicating childhood malnutrition and strengthening village classrooms to
              reviving heritage handlooms, natural farming, traditional wellness, and rural
              athletics, every initiative is anchored in community ownership and measurable
              accountability.
            </p>
            <p className="text-[#6B605A]">
              When a village secures clean water, quality learning, dignified employment, and
              compassionate healthcare together, generational poverty gives way to enduring
              self-reliance.
            </p>
          </div>
        </div>
      </section>

      {/* 9. SCROLLABLE 7-ARCH PHOTO STRIP (big 240x320 cards, scrollable + vertical parallax) */}
      <div
        ref={stripRef}
        className="w-full overflow-x-auto pt-8 pb-24 px-[clamp(24px,4vw,64px)]"
        style={{ scrollbarColor: 'var(--coral) transparent', scrollbarWidth: 'thin' }}
      >
        <div ref={trackRef} className="flex gap-5 w-max items-start">
          {PHOTO_STRIP.map((img, i) => (
            <div
              key={img.src}
              className={`group arch w-[240px] h-[320px] flex-none overflow-hidden bg-[#F6F3EF] border border-[#E7E0D8] will-change-transform ${
                i % 2 === 1 ? 'mt-12' : ''
              }`}
            >
              <SafeImage
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 5. 11 CORE OBJECTIVES BENTO GRID */}
      <section id="objectives" className="bg-[#F6F3EF] py-24 scroll-mt-18">
        <div className="wrap">
          <h2 className="fx-r font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-[#231C19]">
            Eleven objectives, one connected village
          </h2>
          <p className="fx-u lead text-[#6B605A] max-w-[38em] mt-4">
            Each one is run through local committees and self-help groups, so the work keeps going
            without us. Click any objective to support it directly.
          </p>

          <div className="mt-11 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {orderedObjectives.map((obj, idx) => {
              const isHero2 = obj.id === 'employment-generation';
              const tileClass = BENTO_STYLES[obj.id] || 'bg-white';
              const isDark = obj.id === 'heritage-culture';
              const fxClass = idx % 2 === 0 ? 'fx-l' : 'fx-r';
              const delay = `${(idx % 4) * 90}ms`;

              if (isHero2) {
                return (
                  <div
                    key={obj.id}
                    className={`bento-tile ${fxClass} ${tileClass}`}
                    style={{ transitionDelay: delay }}
                  >
                    <div>
                      <span className="text-[13px] font-semibold opacity-90">
                        Active programme
                      </span>
                      <h3 className="font-hd font-bold text-[32px] sm:text-[36px] mt-1">
                        {obj.title}
                      </h3>
                    </div>
                    <p className="text-[16px] leading-[1.55] text-white/95 mt-2">
                      {obj.description} {obj.impactHighlight}
                    </p>
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => onNavigate('/donate', undefined, obj.title)}
                        className="btn-base btn-white"
                      >
                        Fund this objective
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => onNavigate('/donate', undefined, obj.title)}
                  className={`bento-tile ${fxClass} text-left cursor-pointer ${tileClass}`}
                  style={{ transitionDelay: delay }}
                >
                  <h3 className="font-hd font-bold text-[20px]">{obj.title}</h3>
                  <p
                    className={`text-[14.5px] leading-[1.5] ${
                      isDark ? 'text-[#D9CFC8]' : 'text-[#6B605A]'
                    }`}
                  >
                    {obj.description}
                  </p>
                  <span
                    className={`mt-auto pt-2 inline-block text-[12px] font-semibold ${
                      isDark ? 'text-[#FCE9E3]' : 'text-[#1E6A41]'
                    }`}
                  >
                    {obj.impactHighlight}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. ETHOS ("HOW WE WORK") */}
      <section className="py-24">
        <div className="wrap">
          <h2 className="fx-l font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-[#231C19]">
            How we work
          </h2>
          <p className="fx-u lead text-[#6B605A] max-w-[38em] mt-4">
            Four principles keep our field teams humble, transparent and accountable to the people
            they serve.
          </p>

          <div className="mt-12 border-t-2 border-[#231C19]">
            {ETHOS_VALUES.map((val, idx) => (
              <div
                key={val.title}
                className={`ethos-row ${
                  idx % 2 === 0 ? 'fx-l' : 'fx-r'
                } grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-2 md:gap-10 py-[30px] border-b border-[#E7E0D8] items-baseline`}
              >
                <h3
                  className={`font-hd font-bold text-[clamp(26px,3.4vw,40px)] ${
                    idx % 2 === 0 ? 'text-[#B8432D]' : 'text-[#1E6A41]'
                  }`}
                >
                  {val.title}
                </h3>
                <p className="text-[#6B605A]">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. REVERSE TICKER */}
      <div
        className="bg-[#FCE9E3] text-[#B8432D] overflow-hidden whitespace-nowrap py-4"
        aria-hidden="true"
      >
        <div className="animate-marquee-rev font-hd font-bold text-[24px]">
          {[0, 1].map((dup) => (
            <span key={dup}>
              {ETHOS_VALUES.map((v) => (
                <span key={`${dup}-${v.title}`}>
                  <span className="mx-1">{v.title}</span>
                  <i
                    className="inline-block w-[14px] h-[19px] bg-[#E8684E] mx-[26px] align-[-2px]"
                    style={{ borderRadius: '99px 99px 3px 3px' }}
                  />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* 8. OUR STORY (GREEN TIMELINE) */}
      <section id="story" className="bg-[#1E6A41] text-white py-24 scroll-mt-18">
        <div className="wrap">
          <h2 className="fx-r font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-white">
            Our story
          </h2>

          <div className="story-tl mt-12">
            {STORY_MILESTONES.map((m, idx) => (
              <article key={m.year} className={idx % 2 === 0 ? 'fx-l' : 'fx-r'}>
                <time className="font-hd font-extrabold text-[34px] block">{m.year}</time>
                <h3 className="font-hd font-bold text-[22px] mt-1.5 mb-2">{m.heading}</h3>
                <p className="opacity-90 max-w-[38em]">{m.body}</p>
                <blockquote className="story-quote mt-4 py-4 px-5 bg-white/12 rounded-[14px] font-hd font-semibold text-[19px] leading-[1.4]">
                  “{m.quote}”
                  <cite className="block font-sans not-italic font-medium text-[14px] opacity-85 mt-2">
                    — {m.attribution}
                  </cite>
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. LEADERSHIP */}
      <section id="leadership" className="py-24 scroll-mt-18">
        <div className="wrap">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2 className="fx-l font-hd font-extrabold text-[clamp(32px,4.4vw,52px)] text-[#231C19]">
              The people behind the work
            </h2>
            <div
              role="tablist"
              aria-label="Leadership categories"
              className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0"
            >
              {LEADERSHIP_CATEGORIES.map((cat) => {
                const isActive = leaderTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setLeaderTab(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#231C19] border-[#231C19] text-white'
                        : 'bg-white border-[#E7E0D8] text-[#231C19] hover:border-[#231C19]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
          >
            {visibleLeaders.map((leader, idx) => {
              const fx = ['fx-l', 'fx-u', 'fx-r'][idx % 3];
              return (
                <div key={leader.id} className={`group ${fx}`}>
                  <div className="arch aspect-[3/4] mb-4 overflow-hidden bg-[#F6F3EF] outline-2 outline-transparent outline-offset-8 transition-all duration-300 group-hover:outline-[#E8684E]">
                    <SafeImage
                      src={leader.image}
                      alt={`${leader.name}, ${leader.role}`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <h3 className="font-hd font-bold text-[22px] text-[#231C19] group-hover:text-[#E8684E] transition-colors">
                    {leader.name}
                  </h3>
                  <div className="text-[#B8432D] font-semibold text-[15px] mt-1 mb-2">
                    {leader.role}
                  </div>
                  <p className="text-[#6B605A] text-[15.5px]">
                    {leader.bio}{' '}
                    <span className="font-semibold text-[#231C19]">{leader.location}.</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. TRUST & GOVERNANCE */}
      <section className="bg-[#FCE9E3] py-24">
        <div className="wrap">
          <h2 className="fx-r font-hd font-extrabold text-[clamp(30px,4.2vw,50px)] max-w-4xl text-[#231C19]">
            Where your money goes, and how we prove it
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            {GOVERNANCE_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveGovernance(item)}
                className={`trust-item ${
                  idx % 2 === 0 ? 'fx-l' : 'fx-r'
                } text-left grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-6 border-t border-[#231C19]/20 cursor-pointer`}
              >
                <h3 className="font-hd font-bold text-[21px] text-[#231C19]">{item.title}</h3>
                <p className="col-start-1 text-[#6B605A] text-[15px]">{item.summary}</p>
                <span
                  className="plus-circle row-span-2 col-start-2 self-center w-11 h-11 rounded-full bg-[#231C19] text-white grid place-items-center text-[20px]"
                  aria-hidden="true"
                >
                  +
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 11. STAY CLOSE TO THE WORK (CORAL BAND) */}
      <div className="bg-[#E8684E] text-white py-[88px]">
        <div className="wrap grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-8 md:gap-14 items-center">
          <div className="fx-l">
            <h2 className="font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-white">
              Stay close to the work
            </h2>
            <p className="mt-3.5 max-w-[30em]">
              A quarterly field report with impact numbers, artisan stories and where the money went.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} noValidate className="fx-r grid gap-2.5">
            <label htmlFor="newsletter-name" className="sr-only">
              Your name
            </label>
            <input
              id="newsletter-name"
              type="text"
              value={newsletterName}
              onChange={(e) => {
                setNewsletterName(e.target.value);
                if (newsletterState !== 'idle') setNewsletterState('idle');
              }}
              placeholder="Your name"
              className="px-[18px] py-[15px] border-0 rounded-full text-[16px] text-[#231C19] bg-white w-full focus:outline-[3px] focus:outline-[#231C19] focus:outline-offset-2"
            />
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                if (newsletterState !== 'idle') setNewsletterState('idle');
              }}
              placeholder="Email address"
              required
              className="px-[18px] py-[15px] border-0 rounded-full text-[16px] text-[#231C19] bg-white w-full focus:outline-[3px] focus:outline-[#231C19] focus:outline-offset-2"
            />
            <button type="submit" className="btn-base btn-white w-full sm:w-auto justify-self-start">
              Subscribe
            </button>
            <small className="opacity-90 text-[13.5px]">
              One email a quarter. Unsubscribe any time.
            </small>

            {newsletterState === 'error' && (
              <p role="alert" className="text-sm font-semibold text-[#FCE9E3]">
                {newsletterMessage}
              </p>
            )}
            {newsletterState === 'success' && (
              <p
                role="status"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#1E6A41] px-4 py-2 rounded-full"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {newsletterMessage}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* 14. Back to top arch button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed right-5 bottom-6 w-12 h-12 border-0 bg-[#231C19] hover:bg-[#E8684E] text-white font-bold text-xl cursor-pointer z-30 transition-all duration-300 ${
          showTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-5 pointer-events-none'
        }`}
        style={{ borderRadius: '999px 999px 10px 10px' }}
      >
        ↑
      </button>

      {activeGovernance && (
        <InfoModal
          title={activeGovernance.title}
          subtitle={activeGovernance.modalSubtitle}
          paragraphs={activeGovernance.details}
          keyFacts={activeGovernance.keyFacts}
          onClose={() => setActiveGovernance(null)}
          ctaLabel="Support Our Work"
          onCtaClick={() => {
            setActiveGovernance(null);
            onNavigate('/donate');
          }}
        />
      )}
    </div>
  );
}
