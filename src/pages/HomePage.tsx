import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import {
  ABOUT_PARAGRAPHS,
  CORE_OBJECTIVES,
  ETHOS_VALUES,
  FOUNDATION_INFO,
  GOVERNANCE_ITEMS,
  LEADERSHIP_CONTENT,
  SITE_IMAGES,
  STORY_CONTENT,
} from '../data/foundation';
import type { AppRoute, GovernanceItem } from '../types';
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

// Veterans & their Families is the biggest 2x2 callout box
const BENTO_STYLES: Record<string, string> = {
  'health-hunger': 'bg-[#F5E8DC]',
  'education-livelihood': 'bg-white',
  'veterans-families':
    'tile-hero2 md:col-span-2 md:row-span-2 bg-[#8A3F14] text-white p-9',
  'equality-care': 'bg-[#E6EFE9]',
  'environment-sustainability': 'bg-white',
  'heritage-culture': 'md:col-span-2 bg-[#2A1A10] text-white',
  'employment-generation': 'bg-[#F5E8DC]',
  sports: 'bg-[#E6EFE9]',
  'rural-community': 'bg-white',
  'traditional-medicine': 'md:col-span-2 bg-[#F5E8DC]',
  'human-rights-security': 'bg-[#E6EFE9]',
};

const BENTO_ORDER = [
  'health-hunger',
  'education-livelihood',
  'veterans-families',
  'equality-care',
  'environment-sustainability',
  'heritage-culture',
  'employment-generation',
  'sports',
  'rural-community',
  'traditional-medicine',
  'human-rights-security',
];

const HEADLINE_LINE_1 = ['Reaching', 'the', 'last', 'mile,'];
const HEADLINE_LINE_2 = ['for', 'good', 'and', 'for', 'all'];

export function HomePage({ onNavigate }: HomePageProps) {
  const [bigSlide, setBigSlide] = useState(0);
  const [circSlide, setCircSlide] = useState(0);
  const [headlineGo, setHeadlineGo] = useState(false);
  const [activeGovernance, setActiveGovernance] = useState<GovernanceItem | null>(null);
  const [showTop, setShowTop] = useState(false);

  const [newsletterName, setNewsletterName] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'success'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const rootRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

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
  }, []);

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
      {/* 1. LANDING PAGE (HERO) */}
      <section className="py-0">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-14 items-center pt-10 pb-16 lg:pt-16 lg:pb-[72px]">
          <div>
            <h1
              className={`hero-h1 font-hd font-extrabold text-[clamp(38px,5vw,66px)] leading-[1.08] tracking-[-0.02em] text-[#2A1A10] ${
                headlineGo ? 'go' : ''
              }`}
            >
              <span>
                {HEADLINE_LINE_1.map((word) => {
                  const delay = wordIdx++ * 90;
                  return (
                    <span key={`l1-${wordIdx}`}>
                      <span className="hero-word" style={{ transitionDelay: `${delay}ms` }}>
                        {word}
                      </span>{' '}
                    </span>
                  );
                })}
              </span>
              <em className="block not-italic text-[#8A3F14] mt-1">
                {HEADLINE_LINE_2.map((word) => {
                  const delay = wordIdx++ * 90;
                  return (
                    <span key={`l2-${wordIdx}`}>
                      <span className="hero-word" style={{ transitionDelay: `${delay}ms` }}>
                        {word}
                      </span>{' '}
                    </span>
                  );
                })}
              </em>
            </h1>
            <p className="hero-p mt-6 mb-8 max-w-[36em] text-[18px] leading-[1.65] text-[#6E5A4F]">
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
                See our Objectives
              </a>
            </div>
          </div>

          <div className="mosaic-frame relative grid grid-cols-[1.25fr_1fr] grid-rows-[auto_auto] gap-4 items-end">
            <div
              className="hero-badge hidden sm:block absolute z-10 -left-9 -top-5 w-[118px] h-[118px] rounded-full bg-white text-[#224632] shadow-lg"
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
                className="absolute inset-[38%] bg-[#8A3F14]"
                style={{ borderRadius: '50% 50% 8px 8px' }}
              />
            </div>

            <div className="mosaic-big arch relative overflow-hidden row-span-2 h-[340px] lg:h-[480px] z-[1] bg-[#C9A688]">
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

            <div className="mosaic-circ relative overflow-hidden rounded-full aspect-square z-[1] bg-[#2F5E43]">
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

            <div className="mosaic-note arch relative z-[1] bg-[#8A3F14] text-white px-5 pt-10 pb-6 text-center font-hd font-bold text-[18px] leading-[1.25] min-h-[148px] flex items-center justify-center">
              Established March 2024 · Section 8
            </div>
          </div>
        </div>
      </section>

      {/* NUMBERS BAR */}
      <div className="border-y border-[#E6D8C9]">
        <div className="wrap grid grid-cols-2 md:grid-cols-4">
          {[
            { count: 240000, suf: '+', initial: '2,40,000+', label: 'lives reached' },
            { count: 14, suf: '', initial: '14', label: 'states' },
            { count: 380, suf: '+', initial: '380+', label: 'villages' },
            { count: 3800, suf: '+', initial: '3,800+', label: 'micro-enterprise livelihoods' },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-7 px-6 transition-colors duration-300 hover:bg-[#FAF4E8] ${
                idx === 0 ? 'pl-0' : 'border-l border-[#E6D8C9]'
              } ${idx === 2 ? 'max-md:border-l-0 max-md:pl-0' : ''}`}
            >
              <b
                data-count={stat.count}
                data-suf={stat.suf}
                className="block font-hd font-extrabold text-[clamp(30px,4vw,48px)] leading-none text-[#224632] tabular-nums"
              >
                {stat.initial}
              </b>
              <span className="text-[15px] text-[#6E5A4F] mt-1 block">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 7. ABOUT SECTION */}
      <section id="about" className="belief-bg py-24 scroll-mt-18">
        <div className="wrap grid grid-cols-1 md:grid-cols-[0.9fr_1.3fr] gap-8 lg:gap-16 items-start">
          <h2 className="fx-l font-hd font-extrabold text-[clamp(32px,4.4vw,52px)] text-[#2A1A10]">
            Ultimately, it is about people....
          </h2>
          <div className="fx-r space-y-5 text-[17px] leading-[1.75] text-[#2A1A10]">
            {ABOUT_PARAGRAPHS.map((p, idx) => (
              <p key={idx} className={idx > 0 ? 'text-[#6E5A4F]' : ''}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* SCROLLABLE 7-ARCH PHOTO STRIP */}
      <div
        ref={stripRef}
        className="w-full overflow-x-auto pt-8 pb-24 px-[clamp(24px,4vw,64px)]"
        style={{ scrollbarColor: 'var(--coral) transparent', scrollbarWidth: 'thin' }}
      >
        <div ref={trackRef} className="flex gap-5 w-max items-start">
          {PHOTO_STRIP.map((img, i) => (
            <div
              key={img.src}
              className={`group arch w-[240px] h-[320px] flex-none overflow-hidden bg-[#FAF4E8] border border-[#E6D8C9] will-change-transform ${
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

      {/* 8. OUR OBJECTIVES (Veterans & their Families = biggest callout box) */}
      <section id="objectives" className="bg-[#FAF4E8] py-24 scroll-mt-18">
        <div className="wrap">
          <h2 className="fx-r font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-[#2A1A10]">
            Eleven objectives, one connected village
          </h2>
          <p className="fx-u lead text-[#6E5A4F] max-w-[38em] mt-4">
            Each one is run through local committees and self-help groups, so the work keeps going
            without us. Click any objective to support it directly.
          </p>

          <div className="mt-11 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {orderedObjectives.map((obj, idx) => {
              const isHero2 = obj.id === 'veterans-families';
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
                        Priority Pillar · VeerSahayata
                      </span>
                      <h3 className="font-hd font-bold text-[32px] sm:text-[36px] mt-1">
                        {obj.title}
                      </h3>
                    </div>
                    <p className="text-[16px] leading-[1.55] text-white/95 mt-2">
                      {obj.description} {obj.impactHighlight}
                    </p>
                    <div className="mt-auto pt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('/donate', undefined, obj.title)}
                        className="btn-base btn-white"
                      >
                        Fund this objective
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('/donate', 'veersahayata')}
                        className="btn-base !border-white/60 !text-white hover:!bg-white/15"
                      >
                        VeerSahayata Portal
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
                      isDark ? 'text-[#E6D8C9]' : 'text-[#6E5A4F]'
                    }`}
                  >
                    {obj.description}
                  </p>
                  <span
                    className={`mt-auto pt-2 inline-block text-[12px] font-semibold ${
                      isDark ? 'text-[#F5E8DC]' : 'text-[#224632]'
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

      {/* 9. HOW WE WORK */}
      <section className="py-24">
        <div className="wrap">
          <h2 className="fx-l font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-[#2A1A10]">
            How we work
          </h2>
          <p className="fx-u lead text-[#6E5A4F] max-w-[38em] mt-4">
            Four principles keep our field teams humble, transparent and accountable to the people
            they serve.
          </p>

          <div className="mt-12 border-t-2 border-[#2A1A10]">
            {ETHOS_VALUES.map((val, idx) => (
              <div
                key={val.title}
                className={`ethos-row ${
                  idx % 2 === 0 ? 'fx-l' : 'fx-r'
                } grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-2 md:gap-10 py-[30px] border-b border-[#E6D8C9] items-baseline`}
              >
                <h3
                  className={`font-hd font-bold text-[clamp(26px,3.4vw,40px)] ${
                    idx % 2 === 0 ? 'text-[#6B2E0D]' : 'text-[#224632]'
                  }`}
                >
                  {val.title}
                </h3>
                <p className="text-[#6E5A4F]">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVERSE TICKER */}
      <div
        className="bg-[#F5E8DC] text-[#6B2E0D] overflow-hidden whitespace-nowrap py-4"
        aria-hidden="true"
      >
        <div className="animate-marquee-rev font-hd font-bold text-[24px]">
          {[0, 1].map((dup) => (
            <span key={dup}>
              {ETHOS_VALUES.map((v) => (
                <span key={`${dup}-${v.title}`}>
                  <span className="mx-1">{v.title}</span>
                  <i
                    className="inline-block w-[14px] h-[19px] bg-[#8A3F14] mx-[26px] align-[-2px]"
                    style={{ borderRadius: '99px 99px 3px 3px' }}
                  />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* 10. OUR STORY */}
      <section id="story" className="bg-[#224632] text-white py-24 scroll-mt-18">
        <div className="wrap">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5E8DC] mb-2">
            {STORY_CONTENT.heading}
          </p>
          <h2 className="fx-r font-hd font-extrabold text-[clamp(30px,4.2vw,50px)] text-white max-w-4xl">
            {STORY_CONTENT.subheading}
          </h2>

          <div className="mt-8 space-y-5 text-[17px] leading-[1.75] text-white/90 max-w-4xl">
            {STORY_CONTENT.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {STORY_CONTENT.reports.map((rep) => (
              <button
                key={rep.label}
                type="button"
                onClick={() => setActiveGovernance(GOVERNANCE_ITEMS[2])}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{rep.label}</span>
              </button>
            ))}
          </div>

          <h3 className="font-hd font-bold text-2xl sm:text-3xl text-[#F5E8DC] mt-14 mb-8">
            {STORY_CONTENT.timelineHeading}
          </h3>

          <div className="story-tl">
            {STORY_CONTENT.timeline.map((item, idx) => (
              <article key={item.date} className={idx % 2 === 0 ? 'fx-l' : 'fx-r'}>
                <time className="font-hd font-extrabold text-[28px] sm:text-[32px] block text-[#F5E8DC]">
                  {item.date}
                </time>
                <p className="mt-1.5 text-[17px] text-white/95 max-w-[40em]">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 11. LEADERSHIP (Diya image + Quiet hands. Lasting work.) */}
      <section id="leadership" className="py-24 scroll-mt-18">
        <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 fx-l">
            <div className="arch overflow-hidden border border-[#E6D8C9] shadow-sm bg-[#2A1A10] aspect-[16/11]">
              <SafeImage
                src={SITE_IMAGES.leadershipDiya}
                alt="Traditional Indian brass diya and clay oil lamps glowing at dusk"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 fx-r space-y-5">
            <div>
              <h2 className="font-hd font-extrabold text-[clamp(30px,4vw,46px)] text-[#2A1A10]">
                {LEADERSHIP_CONTENT.heading}
              </h2>
              <p className="mt-1 font-hd italic text-xl text-[#8A3F14]">
                {LEADERSHIP_CONTENT.subtitle}
              </p>
            </div>

            <div className="space-y-4 text-[17px] leading-[1.7] text-[#2A1A10]">
              {LEADERSHIP_CONTENT.paragraphs.map((p, idx) => (
                <p key={idx} className={idx > 0 ? 'text-[#6E5A4F]' : 'font-medium'}>
                  {p}
                </p>
              ))}
            </div>

            <blockquote className="p-5 rounded-2xl bg-[#FAF4E8] border border-[#E6D8C9]">
              <p className="font-hd text-lg sm:text-xl font-bold text-[#8A3F14]">
                {LEADERSHIP_CONTENT.sanskritQuote}
              </p>
              <p className="mt-1.5 text-sm text-[#6E5A4F]">
                {LEADERSHIP_CONTENT.quoteTranslation}
              </p>
            </blockquote>

            <p className="font-hd font-bold text-lg text-[#2A1A10]">
              {LEADERSHIP_CONTENT.closingLine}
            </p>
          </div>
        </div>
      </section>

      {/* TRUST & GOVERNANCE */}
      <section className="bg-[#F5E8DC] py-24">
        <div className="wrap">
          <h2 className="fx-r font-hd font-extrabold text-[clamp(30px,4.2vw,50px)] max-w-4xl text-[#2A1A10]">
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
                } text-left grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-6 border-t border-[#2A1A10]/20 cursor-pointer`}
              >
                <h3 className="font-hd font-bold text-[21px] text-[#2A1A10]">{item.title}</h3>
                <p className="col-start-1 text-[#6E5A4F] text-[15px]">{item.summary}</p>
                <span
                  className="plus-circle row-span-2 col-start-2 self-center w-11 h-11 rounded-full bg-[#2A1A10] text-white grid place-items-center text-[20px]"
                  aria-hidden="true"
                >
                  +
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 12. STAY CLOSE TO THE WORK */}
      <div className="bg-[#8A3F14] text-white py-[88px]">
        <div className="wrap grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-8 md:gap-14 items-center">
          <div className="fx-l">
            <h2 className="font-hd font-extrabold text-[clamp(32px,4.6vw,56px)] text-white">
              Stay close to the work
            </h2>
            <p className="mt-3.5 max-w-[30em] text-white/90">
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
              className="px-[18px] py-[15px] border-0 rounded-full text-[16px] text-[#2A1A10] bg-white w-full focus:outline-[3px] focus:outline-[#2A1A10] focus:outline-offset-2"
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
              className="px-[18px] py-[15px] border-0 rounded-full text-[16px] text-[#2A1A10] bg-white w-full focus:outline-[3px] focus:outline-[#2A1A10] focus:outline-offset-2"
            />
            <button type="submit" className="btn-base btn-white w-full sm:w-auto justify-self-start">
              Subscribe
            </button>
            <small className="opacity-90 text-[13.5px]">
              One email a quarter. Unsubscribe any time.
            </small>

            {newsletterState === 'error' && (
              <p role="alert" className="text-sm font-semibold text-[#F5E8DC]">
                {newsletterMessage}
              </p>
            )}
            {newsletterState === 'success' && (
              <p
                role="status"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#224632] px-4 py-2 rounded-full"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {newsletterMessage}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Back to top arch button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed right-5 bottom-6 w-12 h-12 border-0 bg-[#2A1A10] hover:bg-[#8A3F14] text-white font-bold text-xl cursor-pointer z-30 transition-all duration-300 ${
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
