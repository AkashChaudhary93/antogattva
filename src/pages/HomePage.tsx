import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Handshake,
  HeartHandshake,
  HeartPulse,
  Home as HomeIcon,
  Landmark,
  Leaf,
  Maximize2,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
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
import { subscribeNewsletter } from '../lib/supabase';

interface HomePageProps {
  onNavigate: (route: AppRoute, sectionId?: string, cause?: string) => void;
}

const HERO_SLIDES = [
  {
    src: SITE_IMAGES.field.hillsideMarch,
    alt: 'Students from remote Northeast border villages marching along a misty hill road with Indian flags',
    tag: 'Border Village Youth',
    caption: 'Reaching remote communities across the Northeast & border areas',
  },
  {
    src: SITE_IMAGES.field.rakhiArmedForces,
    alt: 'Students tying Rakhi to Armed Forces personnel during a community outreach event',
    tag: 'Armed Forces Partnership',
    caption: 'Working side by side with the Armed Forces & local communities',
  },
  {
    src: SITE_IMAGES.field.mountainSolar,
    alt: 'Solar micro-grid panels installed overlooking mountain ranges under Project Bright Horizon',
    tag: 'Project Bright Horizon',
    caption: 'Bringing clean solar energy to remote mountain border villages',
  },
];

const PHOTO_STRIP = [
  { src: SITE_IMAGES.field.projectDeepak, alt: 'Project Deepak scholars in traditional attire', label: 'Project Deepak', region: 'Entrance Exam Mentorship' },
  { src: SITE_IMAGES.field.rakhiArmedForces, alt: 'Students celebrating Raksha Bandhan with soldiers', label: 'Soldiers & Citizens', region: 'Armed Forces Outreach' },
  { src: SITE_IMAGES.field.mountainSolar, alt: 'Mountain solar energy installation', label: 'Project Bright Horizon', region: 'Clean Solar Energy' },
  { src: SITE_IMAGES.field.tricolourScholars, alt: 'Students lined up with Indian tricolour flags', label: 'Youth Leadership', region: 'Northeast Border Schools' },
  { src: SITE_IMAGES.field.harGharTiranga, alt: 'Har Ghar Tiranga celebration with youth and Assam Rifles', label: 'Har Ghar Tiranga', region: 'Community Unity' },
  { src: SITE_IMAGES.field.riverMentorship, alt: 'Scholars and mentors together by a mountain stream', label: 'Field Mentorship', region: 'Student Community' },
  { src: SITE_IMAGES.field.armyCommunity, alt: 'Indian Army personnel and youth group at a community centre', label: 'Grassroots Partnership', region: 'Border Villages' },
  { src: SITE_IMAGES.field.solarVillage, alt: 'Solar panels powering hillside village homes', label: 'Solar-Powered Homes', region: 'Rural Electrification' },
  { src: SITE_IMAGES.field.diwaliScholars, alt: 'Students celebrating Diwali together with rangoli', label: 'Festival of Light', region: 'Residential Scholars' },
  { src: SITE_IMAGES.field.youthSession, alt: 'Interactive student mentoring and community dining hall', label: 'Residential Learning', region: 'Holistic Support' },
];

type GalleryCategory = 'All' | 'Youth & Education' | 'Armed Forces & Community' | 'Clean Solar Energy';

interface GalleryPhoto {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  category: Exclude<GalleryCategory, 'All'>;
  featured?: boolean;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Youth & Education',
  'Armed Forces & Community',
  'Clean Solar Energy',
];

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    src: SITE_IMAGES.field.hillsideMarch,
    alt: 'Students from remote Northeast border villages marching along a misty hill road with Indian flags',
    title: 'Border Village Youth March',
    subtitle: 'Northeast Frontier · Student Outreach',
    category: 'Armed Forces & Community',
    featured: true,
  },
  {
    src: SITE_IMAGES.field.projectDeepak,
    alt: 'Project Deepak scholars in traditional Northeast attire standing beneath the preparatory banner',
    title: 'Project Deepak Scholars',
    subtitle: 'Entrance Exam & Career Mentorship',
    category: 'Youth & Education',
  },
  {
    src: SITE_IMAGES.field.rakhiArmedForces,
    alt: 'Students tying Rakhi to Armed Forces personnel during a community celebration',
    title: 'Raksha Bandhan with Soldiers',
    subtitle: 'Armed Forces & Citizen Bond',
    category: 'Armed Forces & Community',
  },
  {
    src: SITE_IMAGES.field.mountainSolar,
    alt: 'Solar micro-grid panels installed overlooking mountain ranges under Project Bright Horizon',
    title: 'Mountain Solar Micro-Grid',
    subtitle: 'Project Bright Horizon · Clean Energy',
    category: 'Clean Solar Energy',
  },
  {
    src: SITE_IMAGES.field.tricolourScholars,
    alt: 'Students lined up in uniform holding Indian tricolour flags in a lush green village',
    title: 'Independence Day Parade',
    subtitle: 'Border Area School Programme',
    category: 'Youth & Education',
  },
  {
    src: SITE_IMAGES.field.harGharTiranga,
    alt: 'Har Ghar Tiranga celebration with youth scholars and Assam Rifles',
    title: 'Har Ghar Tiranga',
    subtitle: 'Assam Rifles · Community Unity',
    category: 'Armed Forces & Community',
  },
  {
    src: SITE_IMAGES.field.solarVillage,
    alt: 'Hillside rural homes equipped with rooftop solar panels',
    title: 'Solar-Electrified Village',
    subtitle: 'Last-Mile Rural Electrification',
    category: 'Clean Solar Energy',
  },
  {
    src: SITE_IMAGES.field.riverMentorship,
    alt: 'Scholars and mentors together by a mountain stream in the rain',
    title: 'Field Mentorship Retreat',
    subtitle: 'Northeast Youth Fellowship',
    category: 'Youth & Education',
  },
  {
    src: SITE_IMAGES.field.armyCommunity,
    alt: 'Indian Army personnel and youth group gathered at a local community temple',
    title: 'Grassroots Partnership',
    subtitle: 'Indian Army · Local Community',
    category: 'Armed Forces & Community',
  },
  {
    src: SITE_IMAGES.field.rooftopSolar,
    alt: 'Village rooftop solar installation with children playing in the courtyard',
    title: 'Rooftop Solar for Homes',
    subtitle: 'Clean Energy & Study Lighting',
    category: 'Clean Solar Energy',
  },
  {
    src: SITE_IMAGES.field.diwaliScholars,
    alt: 'Residential students celebrating Diwali together with colourful rangoli',
    title: 'Diwali with Residential Scholars',
    subtitle: 'Community & Cultural Belonging',
    category: 'Youth & Education',
  },
  {
    src: SITE_IMAGES.field.youthSession,
    alt: 'Students and mentors seated together in an interactive residential learning hall',
    title: 'Residential Learning Hall',
    subtitle: 'Holistic Youth Support',
    category: 'Youth & Education',
  },
];

const BENTO_STYLES: Record<string, string> = {
  'health-hunger': 'bg-white hover:bg-[#FFFDF9]',
  'education-livelihood': 'bg-white hover:bg-[#FFFDF9]',
  'veterans-families':
    'col-span-2 sm:col-span-2 md:row-span-2 order-first sm:order-none bg-gradient-to-br from-[#9C4A1B] via-[#8A3F14] to-[#5E2709] text-white border-[#8A3F14] !p-5 sm:!p-7 lg:!p-8 shadow-lg shadow-[#8A3F14]/15',
  'equality-care': 'bg-white hover:bg-[#FFFDF9]',
  'environment-sustainability': 'bg-white hover:bg-[#FFFDF9]',
  'heritage-culture':
    'col-span-2 bg-gradient-to-br from-[#2F1E13] to-[#1D120B] text-white border-[#2A1A10] !p-5 sm:!p-6',
  'employment-generation': 'bg-white hover:bg-[#FFFDF9]',
  sports: 'bg-white hover:bg-[#FFFDF9]',
  'rural-community': 'bg-white hover:bg-[#FFFDF9]',
  'traditional-medicine': 'col-span-2 bg-gradient-to-br from-[#F7ECDF] to-[#EFE0CE] border-[#E3CCB5] !p-5 sm:!p-6',
  'human-rights-security': 'col-span-2 sm:col-span-1 bg-white hover:bg-[#FFFDF9]',
};

const OBJECTIVE_ICONS: Record<string, ReactNode> = {
  'health-hunger': <HeartPulse className="w-4 h-4" />,
  'education-livelihood': <GraduationCap className="w-4 h-4" />,
  'veterans-families': <Shield className="w-5 h-5" />,
  'equality-care': <Users className="w-4 h-4" />,
  'environment-sustainability': <Leaf className="w-4 h-4" />,
  'heritage-culture': <Landmark className="w-4 h-4" />,
  'employment-generation': <Briefcase className="w-4 h-4" />,
  sports: <Trophy className="w-4 h-4" />,
  'rural-community': <HomeIcon className="w-4 h-4" />,
  'traditional-medicine': <Sparkles className="w-4 h-4" />,
  'human-rights-security': <Scale className="w-4 h-4" />,
};

const ETHOS_ICONS: ReactNode[] = [
  <HeartHandshake key="0" className="w-5 h-5" />,
  <Handshake key="1" className="w-5 h-5" />,
  <Eye key="2" className="w-5 h-5" />,
  <Compass key="3" className="w-5 h-5" />,
];

const GOVERNANCE_ICONS: ReactNode[] = [
  <ShieldCheck key="0" className="w-5 h-5" />,
  <Handshake key="1" className="w-5 h-5" />,
  <FileSpreadsheet key="2" className="w-5 h-5" />,
  <Award key="3" className="w-5 h-5" />,
];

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
  const [slideIdx, setSlideIdx] = useState(0);
  const [headlineGo, setHeadlineGo] = useState(false);
  const [activeGovernance, setActiveGovernance] = useState<GovernanceItem | null>(null);
  const [showTop, setShowTop] = useState(false);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [galleryCategory, setGalleryCategory] = useState<GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [newsletterName, setNewsletterName] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'success'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      document.documentElement.classList.add('js');
      requestAnimationFrame(() => requestAnimationFrame(() => setHeadlineGo(true)));
    } else {
      document.documentElement.classList.remove('js');
      setHeadlineGo(true);
      return;
    }

    const timer = setInterval(() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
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
            }, 1100);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );

    root.querySelectorAll('.fx-l, .fx-r, .fx-u, [data-count]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      setShowTop(window.scrollY > 700);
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

  const filteredGallery =
    galleryCategory === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === galleryCategory);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filteredGallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filteredGallery.length]);

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = newsletterName.trim();
    const trimmedEmail = newsletterEmail.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setNewsletterState('error');
      setNewsletterMessage('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setNewsletterState('error');
      setNewsletterMessage('Please enter a valid email address.');
      return;
    }

    const res = await subscribeNewsletter(trimmedName, trimmedEmail);
    setNewsletterState('success');
    if (res.ok && res.alreadySubscribed) {
      setNewsletterMessage(`${trimmedName}, this email is already subscribed to our quarterly updates.`);
    } else {
      setNewsletterMessage(
        `Thank you, ${trimmedName}. You are subscribed to quarterly field updates.`
      );
    }
    setNewsletterName('');
    setNewsletterEmail('');
  };

  let wordIdx = 0;
  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div ref={rootRef} className="overflow-x-clip">
      {/* FULL-SCREEN EDITORIAL HERO */}
      <section className="relative w-full min-h-[580px] sm:min-h-[calc(100svh-102px)] flex flex-col justify-between overflow-hidden bg-[#140D09]">
        {/* Full-bleed crossfading background slides with Ken Burns zoom */}
        <div className="absolute inset-0 z-0">
          {HERO_SLIDES.map((s, idx) => (
            <div key={s.src} className={`slide-item ${idx === slideIdx ? 'is-on' : ''}`}>
              <SafeImage
                src={s.src}
                alt={s.alt}
                loading="eager"
                className="w-full h-full object-cover object-center"
              />
            </div>
          ))}
          {/* High-contrast directional editorial scrim so text is crisp on every photo */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(102deg, rgba(16, 11, 8, 0.92) 0%, rgba(20, 14, 10, 0.78) 44%, rgba(20, 14, 10, 0.34) 76%, rgba(20, 14, 10, 0.22) 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#140D09]/85 via-transparent to-[#140D09]/30"
            aria-hidden="true"
          />
        </div>

        {/* Hero foreground content */}
        <div className="wrap relative z-10 flex-1 flex items-center py-8 sm:py-16 lg:py-20">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end">
            <div className="lg:col-span-8 max-w-3xl space-y-3.5 sm:space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] sm:text-xs font-bold uppercase tracking-[0.11em] sm:tracking-[0.18em] text-[#F3C87B]">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#E5BE66] animate-pulse shrink-0" aria-hidden="true" />
                <span>Est. March 2024 · Section 8 Non-Profit</span>
              </div>

              <h1
                className={`hero-h1 font-hd font-extrabold text-[clamp(30px,8.2vw,78px)] leading-[1.08] sm:leading-[1.05] tracking-[-0.025em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)] ${headlineGo ? 'go' : ''
                  }`}
              >
                <span>
                  {HEADLINE_LINE_1.map((word) => {
                    const delay = wordIdx++ * 70;
                    return (
                      <span key={`l1-${wordIdx}`}>
                        <span className="hero-word" style={{ transitionDelay: `${delay}ms` }}>
                          {word}
                        </span>{' '}
                      </span>
                    );
                  })}
                </span>
                <span className="block text-[#F3C87B] mt-1">
                  {HEADLINE_LINE_2.map((word) => {
                    const delay = wordIdx++ * 70;
                    return (
                      <span key={`l2-${wordIdx}`}>
                        <span className="hero-word" style={{ transitionDelay: `${delay}ms` }}>
                          {word}
                        </span>{' '}
                      </span>
                    );
                  })}
                </span>
              </h1>

              <p className="hero-p max-w-[38em] text-[14.5px] sm:text-[18.5px] leading-[1.65] sm:leading-[1.72] text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
                {FOUNDATION_INFO.heroSubtitle}
              </p>

              <div className="hero-acts grid grid-cols-2 sm:flex gap-2.5 sm:gap-3.5 pt-1.5 sm:pt-2">
                <a
                  href="/donate"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/donate');
                  }}
                  className="btn-base btn-fill group w-full sm:w-auto !px-4 sm:!px-7 !py-3 sm:!py-3.5 !text-[13px] sm:!text-[14.5px] shadow-lg shadow-[#8A3F14]/30"
                >
                  <span>Support us</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </a>
                <a
                  href="#objectives"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'objectives');
                  }}
                  className="btn-base w-full sm:w-auto !border-white/50 !bg-white/10 backdrop-blur-md !text-white hover:!bg-white hover:!text-[#2A1A10] !px-4 sm:!px-6 !py-3 sm:!py-3.5 !text-[13px] sm:!text-[14.5px]"
                >
                  Objectives
                </a>
              </div>
            </div>

            {/* Active Slide Story Card (Desktop) */}
            <div className="hidden lg:flex lg:col-span-4 justify-end">
              <div className="w-full max-w-[310px] rounded-2xl bg-[#140D09]/65 backdrop-blur-md border border-white/15 p-5 text-white shadow-2xl">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-[#E5BE66]">
                  <span>{activeSlide.tag}</span>
                  <span className="tabular-nums text-white/60">
                    0{slideIdx + 1} / 0{HERO_SLIDES.length}
                  </span>
                </div>
                <p className="mt-2 text-sm text-white/90 leading-relaxed min-h-[42px]">
                  {activeSlide.caption}
                </p>
                <div className="mt-4 flex gap-1.5">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.src}
                      type="button"
                      aria-label={`View slide ${idx + 1}: ${s.tag}`}
                      onClick={() => setSlideIdx(idx)}
                      className="flex-1 h-1 rounded-full bg-white/20 overflow-hidden cursor-pointer"
                    >
                      {idx === slideIdx && (
                        <span
                          key={`prog-${slideIdx}`}
                          className="block h-full w-full bg-[#E5BE66] slide-progress-fill"
                        />
                      )}
                      {idx < slideIdx && <span className="block h-full w-full bg-white/55" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom impact strip anchored inside full-screen hero */}
        <div className="relative z-10 border-t border-white/15 bg-[#120C08]/75 backdrop-blur-md">
          <div className="wrap py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-0 sm:divide-x sm:divide-white/15 flex-1">
              {[
                { count: 240000, suf: '+', initial: '2,40,000+', label: 'Lives reached' },
                { count: 14, suf: '', initial: '14', label: 'States across India' },
                { count: 380, suf: '+', initial: '380+', label: 'Villages served' },
                { count: 3800, suf: '+', initial: '3,800+', label: 'Livelihoods enabled' },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`rounded-xl sm:rounded-none bg-white/[0.06] sm:bg-transparent border border-white/10 sm:border-0 px-3.5 py-2.5 sm:p-0 ${idx > 0 ? 'sm:pl-8' : ''
                    }`}
                >
                  <b
                    data-count={stat.count}
                    data-suf={stat.suf}
                    className="block font-hd font-extrabold text-[clamp(22px,2.7vw,36px)] leading-none text-white tabular-nums"
                  >
                    {stat.initial}
                  </b>
                  <span className="text-[11.5px] sm:text-[13px] text-white/75 mt-1 sm:mt-1.5 block">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center lg:justify-end gap-4">
              {/* Mobile slide dots */}
              <div className="flex lg:hidden items-center gap-2">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${idx === slideIdx ? 'w-7 bg-[#E5BE66]' : 'w-2 bg-white/40'
                      }`}
                  />
                ))}
              </div>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/', 'about');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/75 hover:text-[#F3C87B] transition-colors"
              >
                <span>Scroll</span>
                <ChevronDown className="w-4 h-4 animate-float-slow" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-14 sm:py-20 lg:py-28 scroll-mt-18 bg-white">
        <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 fx-l space-y-5 sm:space-y-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A3F14] mb-2.5">
                <span className="text-[#8A3F14]/50 tabular-nums">01</span>
                <span className="w-4 h-px bg-[#8A3F14]/40" aria-hidden="true" />
                <span>About Antogattva Foundation</span>
              </p>
              <h2 className="font-hd font-extrabold text-[clamp(28px,4vw,50px)] text-[#2A1A10] leading-[1.08]">
                Ultimately, it is about people.
              </h2>
            </div>

            {/* Editorial Sanskrit Motto Card anchoring the left column */}
            <div className="rounded-2xl bg-[#FAF4E8] border border-[#E6D8C9] p-5 sm:p-6 relative overflow-hidden">
              <div className="w-10 h-1 rounded-full bg-[#8A3F14] mb-3" />
              <p className="font-hd text-xl sm:text-2xl font-bold text-[#8A3F14]">
                सर्वे भवन्तु सुखिनः
              </p>
              <p className="text-sm text-[#6E5A4F] mt-1 italic">
                “May all be happy, may all be free from illness, may all see what is auspicious.”
              </p>
            </div>

            {/* Verified Credentials */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              {['Section 8 Non-Profit', '80G & 12A Exempt', 'CSR-1 Registered', 'NGO Darpan'].map(
                (badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2 sm:py-1.5 rounded-full bg-[#E6EFE9] text-[#224632] text-[11.5px] sm:text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{badge}</span>
                  </span>
                )
              )}
            </div>
          </div>

          <div className="lg:col-span-7 fx-r space-y-4 sm:space-y-5 text-[15.5px] sm:text-[17px] leading-[1.75] sm:leading-[1.8] text-[#2A1A10]">
            {ABOUT_PARAGRAPHS.map((p, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'text-[17px] sm:text-[19.5px] font-medium text-[#2A1A10] leading-[1.65]'
                    : 'text-[#6E5A4F]'
                }
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* INFINITE EDITORIAL PHOTO MARQUEE */}
      <div className="marquee-wrap relative w-full overflow-hidden pt-1 pb-14 sm:pb-24 bg-white">
        {/* Soft side fade edges */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-20 bg-gradient-to-r from-white to-transparent z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-20 bg-gradient-to-l from-white to-transparent z-10"
          aria-hidden="true"
        />

        <div className="marquee-track gap-3.5 sm:gap-5">
          {[...PHOTO_STRIP, ...PHOTO_STRIP].map((img, i) => (
            <div
              key={`${img.src}-${i}`}
              className={`group relative w-[68vw] sm:w-[270px] lg:w-[300px] aspect-[4/3] sm:aspect-[4/5] flex-none rounded-2xl overflow-hidden bg-[#FAF4E8] border border-[#E6D8C9] shadow-sm hover:shadow-xl transition-shadow duration-300 ${i % 2 === 1 ? 'sm:mt-7' : ''
                }`}
            >
              <SafeImage
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1A110C]/80 via-[#1A110C]/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300"
                aria-hidden="true"
              />
              <div className="absolute bottom-0 inset-x-0 p-4 text-white transform translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#E5BE66]">
                  {img.region}
                </span>
                <span className="block font-hd font-bold text-[17px] leading-snug mt-0.5">
                  {img.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 11 CORE OBJECTIVES BENTO */}
      <section
        id="objectives"
        className="bg-[#FAF4E8] border-y border-[#E6D8C9] py-14 sm:py-20 lg:py-28 scroll-mt-18"
      >
        <div className="wrap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 fx-u">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#2F5E43] mb-2">
                <span className="text-[#2F5E43]/50 tabular-nums">02</span>
                <span className="w-4 h-px bg-[#2F5E43]/40" aria-hidden="true" />
                <span>Our Mandate</span>
              </p>
              <h2 className="font-hd font-extrabold text-[clamp(28px,4vw,48px)] text-[#2A1A10]">
                Eleven objectives, one connected village
              </h2>
              <p className="text-[#6E5A4F] mt-2.5 text-[15px] sm:text-base">
                Each programme is run through local committees and self-help groups so communities
                build lasting self-reliance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/donate')}
              className="btn-base btn-outline w-full sm:w-auto self-start md:self-auto shrink-0"
            >
              View all causes <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-7 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {orderedObjectives.map((obj, idx) => {
              const isHero2 = obj.id === 'veterans-families';
              const tileClass = BENTO_STYLES[obj.id] || 'bg-white';
              const isDark = obj.id === 'heritage-culture';
              const fxClass = idx % 2 === 0 ? 'fx-l' : 'fx-r';
              const delay = `${(idx % 4) * 60}ms`;

              if (isHero2) {
                return (
                  <div
                    key={obj.id}
                    className={`bento-tile overflow-hidden ${fxClass} ${tileClass}`}
                    style={{ transitionDelay: delay }}
                  >
                    {/* Subtle decorative crest glow */}
                    <div
                      className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#E5BE66]/15 blur-2xl"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/15 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5E8DC]">
                        <Shield className="w-3.5 h-3.5 text-[#E5BE66]" />
                        Priority Pillar · VeerSahayata
                      </span>
                    </div>
                    <h3 className="relative z-10 font-hd font-bold text-[24px] sm:text-[34px] mt-1.5 text-white leading-tight">
                      {obj.title}
                    </h3>
                    <p className="relative z-10 text-[14px] sm:text-[15.5px] leading-[1.6] sm:leading-[1.65] text-white/90 mt-1">
                      {obj.description} {obj.impactHighlight}
                    </p>
                    <div className="relative z-10 mt-auto pt-4 sm:pt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('/donate', undefined, obj.title)}
                        className="btn-base btn-white w-full sm:w-auto !py-2.5 !px-3 sm:!px-5 !text-[11.5px] sm:!text-xs"
                      >
                        Fund pillar
                      </button>
                      <a
                        href="/veersahayata.html"
                        className="btn-base w-full sm:w-auto !border-white/50 !bg-white/10 !text-white hover:!bg-white/20 !py-2.5 !px-3 sm:!px-5 !text-[11.5px] sm:!text-xs"
                      >
                        VeerSahayata <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              }

              return (
                <article
                  key={obj.id}
                  className={`bento-tile group ${fxClass} text-left ${tileClass}`}
                  style={{ transitionDelay: delay }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl grid place-items-center transition-transform duration-300 group-hover:scale-110 ${isDark
                        ? 'bg-white/10 text-[#E5BE66]'
                        : 'bg-[#FAF4E8] text-[#8A3F14] border border-[#E6D8C9]'
                        }`}
                    >
                      {OBJECTIVE_ICONS[obj.id]}
                    </span>
                  </div>
                  <h3 className="font-hd font-bold text-[15.5px] sm:text-[19px] leading-snug mt-0.5">
                    {obj.title}
                  </h3>
                  <p
                    className={`text-[12.5px] sm:text-[14px] leading-[1.5] sm:leading-[1.6] line-clamp-3 sm:line-clamp-none ${isDark ? 'text-[#E6D8C9]' : 'text-[#6E5A4F]'
                      }`}
                  >
                    {obj.description}
                  </p>
                  <span
                    className={`mt-auto pt-2.5 sm:pt-3 border-t inline-block text-[11px] sm:text-xs font-semibold leading-snug line-clamp-2 sm:line-clamp-none ${isDark
                      ? 'border-white/10 text-[#F3C87B]'
                      : 'border-[#2A1A10]/8 text-[#224632]'
                      }`}
                  >
                    {obj.impactHighlight}
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW WE WORK — 4-CARD EDITORIAL GRID */}
      <section className="py-14 sm:py-20 lg:py-28 bg-white">
        <div className="wrap">
          <div className="max-w-2xl fx-l">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A3F14] mb-2">
              <span className="text-[#8A3F14]/50 tabular-nums">03</span>
              <span className="w-4 h-px bg-[#8A3F14]/40" aria-hidden="true" />
              <span>Operating Ethos</span>
            </p>
            <h2 className="font-hd font-extrabold text-[clamp(28px,4vw,48px)] text-[#2A1A10]">
              How we work
            </h2>
            <p className="text-[#6E5A4F] mt-2.5 text-[15px] sm:text-base">
              Four principles keep our field teams humble, transparent, and accountable to the
              communities they serve.
            </p>
          </div>

          <div className="mt-7 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {ETHOS_VALUES.map((val, idx) => (
              <div
                key={val.title}
                className={`group relative rounded-2xl bg-[#FAF4E8]/70 hover:bg-white border border-[#E6D8C9] hover:border-[#8A3F14]/40 p-4 sm:p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#2A1A10]/5 overflow-hidden ${idx % 2 === 0 ? 'fx-l' : 'fx-r'
                  }`}
                style={{ transitionDelay: `${idx * 70}ms` }}
              >
                {/* Animated top accent line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ${idx % 2 === 0 ? 'bg-[#8A3F14]' : 'bg-[#2F5E43]'
                    }`}
                />
                <div className="flex items-center justify-between mb-3 sm:mb-6">
                  <span
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl grid place-items-center transition-colors duration-300 ${idx % 2 === 0
                      ? 'bg-[#8A3F14]/10 text-[#8A3F14] group-hover:bg-[#8A3F14] group-hover:text-white'
                      : 'bg-[#2F5E43]/10 text-[#2F5E43] group-hover:bg-[#2F5E43] group-hover:text-white'
                      }`}
                  >
                    {ETHOS_ICONS[idx]}
                  </span>
                  <span className="font-hd font-extrabold text-2xl sm:text-3xl text-[#2A1A10]/12 group-hover:text-[#8A3F14]/25 transition-colors">
                    0{idx + 1}
                  </span>
                </div>
                <h3
                  className={`font-hd font-bold text-[17px] sm:text-2xl leading-snug ${idx % 2 === 0 ? 'text-[#6B2E0D]' : 'text-[#224632]'
                    }`}
                >
                  {val.title}
                </h3>
                <p className="mt-2 sm:mt-3 text-[13px] sm:text-[15px] leading-relaxed text-[#6E5A4F]">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR STORY — DEEP FOREST WITH AMBIENT GLOW & GLASS TIMELINE */}
      <section
        id="story"
        className="relative overflow-hidden bg-gradient-to-br from-[#1A3828] via-[#224632] to-[#152E20] text-white py-14 sm:py-20 lg:py-28 scroll-mt-18"
      >
        <div
          className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-[#E5BE66]/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 -left-24 w-[420px] h-[420px] rounded-full bg-[#8A3F14]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="wrap relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-7 fx-l">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-[#E5BE66] mb-2">
              <span className="text-[#E5BE66]/55 tabular-nums">04</span>
              <span className="w-4 h-px bg-[#E5BE66]/45" aria-hidden="true" />
              <span>{STORY_CONTENT.heading}</span>
            </p>
            <h2 className="font-hd font-extrabold text-[clamp(28px,3.8vw,48px)] text-white leading-[1.1]">
              {STORY_CONTENT.subheading}
            </h2>

            <div className="mt-5 sm:mt-7 space-y-3.5 sm:space-y-4 text-[14.5px] sm:text-[16.5px] leading-[1.7] sm:leading-[1.78] text-white/88">
              {STORY_CONTENT.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className={`${idx === 0 ? 'text-white font-medium' : ''} ${idx >= 2 && !storyExpanded ? 'hidden sm:block' : ''
                    }`}
                >
                  {p}
                </p>
              ))}
              {STORY_CONTENT.paragraphs.length > 2 && (
                <button
                  type="button"
                  onClick={() => setStoryExpanded((prev) => !prev)}
                  className="sm:hidden inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#E5BE66] pt-1 cursor-pointer"
                >
                  <span>{storyExpanded ? 'Show less' : 'Read full story'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${storyExpanded ? 'rotate-180' : ''}`}
                  />
                </button>
              )}
            </div>

            <div className="mt-7 grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
              {STORY_CONTENT.reports.map((rep) => (
                <button
                  key={rep.label}
                  type="button"
                  onClick={() => setActiveGovernance(GOVERNANCE_ITEMS[2])}
                  className="inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#E5BE66]" aria-hidden="true" />
                  <span>{rep.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 fx-r lg:pt-2">
            <h3 className="font-hd font-bold text-2xl sm:text-3xl text-[#F5E8DC] mb-7">
              {STORY_CONTENT.timelineHeading}
            </h3>

            <div className="story-tl">
              {STORY_CONTENT.timeline.map((item, idx) => (
                <article key={item.date} className={idx % 2 === 0 ? 'fx-l' : 'fx-r'}>
                  <div className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-[#E5BE66]/40 px-4 py-3.5 transition-all duration-300 hover:translate-x-1">
                    <time className="font-hd font-bold text-lg sm:text-xl block text-[#E5BE66]">
                      {item.date}
                    </time>
                    <p className="mt-1 text-[14.5px] leading-relaxed text-white/90">{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FIELD PHOTO GALLERY */}
      <section
        id="gallery"
        className="bg-[#FAF4E8] border-y border-[#E6D8C9] py-14 sm:py-20 lg:py-28 scroll-mt-18"
      >
        <div className="wrap">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 fx-u">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#2F5E43] mb-2">
                <span className="text-[#2F5E43]/50 tabular-nums">05</span>
                <span className="w-4 h-px bg-[#2F5E43]/40" aria-hidden="true" />
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>From the Field</span>
              </p>
              <h2 className="font-hd font-extrabold text-[clamp(28px,4vw,46px)] text-[#2A1A10]">
                Real moments, real ground impact
              </h2>
              <p className="text-[#6E5A4F] mt-2 text-[14.5px] sm:text-base">
                Photographs from our border village classrooms, solar micro-grid installations, and
                community partnerships with the Armed Forces. Tap any photo to view full screen.
              </p>
            </div>

            {/* Category filter pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:flex-wrap sm:overflow-visible">
              {GALLERY_CATEGORIES.map((cat) => {
                const active = galleryCategory === cat;
                const count =
                  cat === 'All'
                    ? GALLERY_PHOTOS.length
                    : GALLERY_PHOTOS.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setGalleryCategory(cat);
                      setLightboxIdx(null);
                    }}
                    className={`shrink-0 px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-semibold border transition-all cursor-pointer ${active
                      ? 'bg-[#224632] text-white border-[#224632] shadow-sm'
                      : 'bg-white text-[#2A1A10] border-[#E6D8C9] hover:border-[#8A3F14]/50 hover:text-[#8A3F14]'
                      }`}
                  >
                    {cat} <span className={active ? 'text-white/75' : 'text-[#6E5A4F]'}>({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {filteredGallery.map((photo, idx) => {
              const isHeroTile = galleryCategory === 'All' && idx === 0;
              return (
                <button
                  key={`${galleryCategory}-${photo.src}`}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#E6D8C9] bg-[#1D1410] text-left cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 ${isHeroTile
                    ? 'col-span-2 lg:col-span-2 lg:row-span-2 aspect-[16/10] lg:aspect-auto lg:min-h-[380px]'
                    : 'aspect-[4/3]'
                    }`}
                >
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#140D09]/85 via-[#140D09]/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white grid place-items-center opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200"
                    aria-hidden="true"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                  <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 text-white">
                    <span className="inline-block text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E5BE66]">
                      {photo.category}
                    </span>
                    <h3
                      className={`font-hd font-bold leading-snug mt-0.5 text-white ${isHeroTile ? 'text-base sm:text-2xl' : 'text-[13.5px] sm:text-[16px]'
                        }`}
                    >
                      {photo.title}
                    </h3>
                    <p className="hidden sm:block text-xs text-white/75 mt-0.5">{photo.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* LEADERSHIP — THE PEOPLE BEHIND THE WORK */}
      <section id="leadership" className="py-14 sm:py-20 lg:py-28 scroll-mt-18 bg-white">
        <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 fx-l relative">
            {/* Warm ambient glow behind diya photograph */}
            <div
              className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#8A3F14]/20 via-[#E5BE66]/15 to-transparent blur-xl"
              aria-hidden="true"
            />
            <div className="group relative rounded-[20px] p-1.5 sm:p-2 bg-white ring-1 ring-[#2A1A10]/10 shadow-[0_12px_36px_rgba(42,26,16,0.12)]">
              <div className="relative rounded-2xl overflow-hidden bg-[#2A1A10] aspect-[16/10]">
                <SafeImage
                  src={SITE_IMAGES.leadershipDiya}
                  alt="Traditional Indian brass diya and clay oil lamps glowing at dusk"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1A110C]/65 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white/95 text-xs">
                  <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 font-medium">
                    Quiet hands · Lasting work
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 fx-r space-y-5">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#2F5E43] mb-2">
                <span className="text-[#2F5E43]/50 tabular-nums">06</span>
                <span className="w-4 h-px bg-[#2F5E43]/40" aria-hidden="true" />
                <span>Stewardship</span>
              </p>
              <h2 className="font-hd font-extrabold text-[clamp(28px,3.8vw,44px)] text-[#2A1A10]">
                {LEADERSHIP_CONTENT.heading}
              </h2>
              <p className="mt-1 font-hd italic text-xl text-[#8A3F14]">
                {LEADERSHIP_CONTENT.subtitle}
              </p>
            </div>

            <div className="space-y-4 text-[16.5px] leading-[1.75] text-[#2A1A10]">
              {LEADERSHIP_CONTENT.paragraphs.map((p, idx) => (
                <p key={idx} className={idx > 0 ? 'text-[#6E5A4F]' : 'font-medium'}>
                  {p}
                </p>
              ))}
            </div>

            <blockquote className="relative p-6 rounded-2xl bg-gradient-to-br from-[#FAF4E8] to-[#F5E8DC] border border-[#E6D8C9] border-l-4 border-l-[#8A3F14]">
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

      {/* TRUST & GOVERNANCE — TACTILE CARDS */}
      <section className="bg-[#FAF4E8] border-t border-[#E6D8C9] py-14 sm:py-20 lg:py-28">
        <div className="wrap">
          <div className="max-w-3xl fx-u">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A3F14] mb-2">
              <span className="text-[#8A3F14]/50 tabular-nums">07</span>
              <span className="w-4 h-px bg-[#8A3F14]/40" aria-hidden="true" />
              <span>Governance &amp; Transparency</span>
            </p>
            <h2 className="font-hd font-extrabold text-[clamp(26px,3.8vw,44px)] text-[#2A1A10]">
              Where your money goes, and how we prove it
            </h2>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
            {GOVERNANCE_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveGovernance(item)}
                className={`trust-item ${idx % 2 === 0 ? 'fx-l' : 'fx-r'
                  } text-left flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-[#E6D8C9] hover:border-[#8A3F14]/40 hover:shadow-lg hover:shadow-[#2A1A10]/5 hover:-translate-y-1 transition-all duration-300 cursor-pointer group`}
              >
                <div className="flex items-center justify-between sm:block w-full sm:w-auto">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FAF4E8] border border-[#E6D8C9] text-[#8A3F14] grid place-items-center shrink-0 group-hover:bg-[#8A3F14] group-hover:text-white transition-colors duration-300">
                    {GOVERNANCE_ICONS[idx]}
                  </span>
                  <span
                    className="plus-circle sm:hidden w-9 h-9 rounded-full border border-[#2A1A10]/15 bg-[#FAF4E8] text-[#2A1A10] grid place-items-center text-lg shrink-0"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-hd font-bold text-lg sm:text-xl text-[#2A1A10] group-hover:text-[#8A3F14] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[#6E5A4F] text-[14px] sm:text-[14.5px] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <span
                  className="plus-circle hidden sm:grid self-center w-10 h-10 rounded-full border border-[#2A1A10]/15 bg-[#FAF4E8] text-[#2A1A10] place-items-center text-lg shrink-0"
                  aria-hidden="true"
                >
                  +
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* QUARTERLY UPDATES */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#944416] via-[#8A3F14] to-[#5E2609] text-white py-14 sm:py-16 lg:py-24">
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#E5BE66]/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="wrap relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 fx-l">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#F3C87B] mb-2">
              Quarterly Field Dispatches
            </span>
            <h2 className="font-hd font-extrabold text-[clamp(28px,4vw,46px)] text-white">
              Stay close to the work
            </h2>
            <p className="mt-3 max-w-[32em] text-white/90 text-[16px] leading-relaxed">
              A quarterly field report with impact numbers, artisan stories, and transparent
              utilisation updates.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            noValidate
            className="lg:col-span-6 fx-r rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 sm:p-6 space-y-3.5 shadow-xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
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
                  className="px-4 py-3 border border-transparent focus:border-[#E5BE66] rounded-xl text-[15px] text-[#2A1A10] bg-white w-full outline-none transition-colors"
                />
              </div>
              <div>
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
                  className="px-4 py-3 border border-transparent focus:border-[#E5BE66] rounded-xl text-[15px] text-[#2A1A10] bg-white w-full outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <button type="submit" className="btn-base btn-white group w-full sm:w-auto">
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              <small className="text-white/85 text-xs text-center sm:text-left">
                One email a quarter. Unsubscribe any time.
              </small>
            </div>

            {newsletterState === 'error' && (
              <p role="alert" className="text-sm font-semibold text-[#F5E8DC]">
                {newsletterMessage}
              </p>
            )}
            {newsletterState === 'success' && (
              <p
                role="status"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#224632] px-4 py-2 rounded-lg"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {newsletterMessage}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* VEERSAHAYATA VETERAN WELFARE GATEWAY — DISTINCT SIGNATURE SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F4ECE0] via-[#FAF4E8] to-[#F3EBE0] py-14 sm:py-20 lg:py-24 border-y border-[#E6D8C9]">
        {/* Top honour-ribbon hairline */}
        <div
          className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#8A3F14] via-[#E5BE66] to-[#6B2E0D]"
          aria-hidden="true"
        />
        {/* Subtle decorative radial glow */}
        <div
          className="pointer-events-none absolute -top-28 right-1/4 w-[460px] h-[460px] rounded-full bg-[#8A3F14]/[0.05] blur-3xl"
          aria-hidden="true"
        />

        <div className="wrap relative z-10 space-y-10 sm:space-y-12">
          {/* Main split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 fx-l space-y-5">
              {/* Dual emblem partnership pill */}
              <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-white/90 border border-[#E6D8C9] shadow-xs">
                <div className="flex items-center -space-x-1.5">
                  <img
                    src="/assets/images/veernxt_logo.png"
                    alt="VeerNXT"
                    className="h-9 w-auto object-contain shrink-0 relative z-10"
                  />
                  <img
                    src={FOUNDATION_INFO.logoUrl}
                    alt="Antogattva Foundation"
                    className="w-8 h-8 rounded-full object-cover bg-[#FAF4E8] border border-[#E6D8C9] shrink-0"
                  />
                </div>
                <div className="border-l border-[#E6D8C9] pl-3">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#2A1A10]">
                    08 · VeerNXT × Antogattva Foundation
                  </span>
                  <span className="block text-[11.5px] italic text-[#8A3F14] font-medium">
                    सेवा से समृद्ध कल की ओर · From Service to a Prosperous Tomorrow
                  </span>
                </div>
              </div>

              <h2 className="font-hd font-extrabold text-[clamp(30px,4.2vw,50px)] leading-[1.08] text-[#2A1A10]">
                Your Service. <span className="text-[#8A3F14]">Our Commitment.</span>
              </h2>

              <p className="text-[15.5px] sm:text-[17px] leading-[1.75] text-[#6E5A4F] max-w-[40em]">
                VeerSahayata is a dedicated, confidential welfare gateway built exclusively for
                ex-servicemen, transitioning personnel, CAPF veterans, Agniveers, Veer Naris, and
                their eligible families. Whether it is urgent medical care, a child’s education, or
                post-service resettlement, our AGF welfare desk stands beside you with dignity.
              </p>

              {/* Key support areas chips */}
              <div className="flex flex-wrap gap-2 pt-0.5">
                {[
                  'Medical & Emergency Care',
                  'Children’s Education',
                  'Resettlement & Skilling',
                  'Veer Nari & Family Welfare',
                  'Senior Veterans',
                  'Pension & Legal Guidance',
                ].map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6D8C9] text-[#2A1A10] text-[11.5px] sm:text-xs font-semibold shadow-[0_1px_2px_rgba(42,26,16,0.03)]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8A3F14] shrink-0" aria-hidden="true" />
                    <span>{area}</span>
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3.5 pt-2">
                <a
                  href="/veersahayata.html"
                  className="btn-base btn-fill group w-full sm:w-auto !px-4 sm:!px-7 !py-3 sm:!py-3.5 !text-[12.5px] sm:!text-[14.5px]"
                >
                  <span>Explore welfare areas</span>
                  <ArrowRight className="w-4 h-4 hidden sm:inline transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="/veersahayata.html"
                  className="btn-base btn-outline w-full sm:w-auto !bg-white/80 !px-4 sm:!px-6 !py-3 sm:!py-3.5 !text-[12.5px] sm:!text-[14.5px]"
                >
                  <span>Track my request</span>
                </a>
              </div>
            </div>

            {/* Distinct framed card with burnt-sienna / espresso header band */}
            <div className="lg:col-span-5 fx-r">
              <div className="rounded-2xl bg-white border border-[#2A1A10]/10 shadow-[0_4px_12px_rgba(42,26,16,0.04),0_16px_36px_rgba(42,26,16,0.07)] overflow-hidden">
                <div className="bg-gradient-to-r from-[#8A3F14] via-[#73320F] to-[#2A1A10] px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F3C87B]">
                      Dedicated Welfare Desk
                    </span>
                    <span className="block font-hd font-bold text-base sm:text-lg mt-0.5">
                      1,650+ Veteran Families Assisted
                    </span>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-white/10 border border-white/15 grid place-items-center shrink-0">
                    <Shield className="w-4 h-4 text-[#F3C87B]" aria-hidden="true" />
                  </span>
                </div>

                <div className="p-5 sm:p-6 divide-y divide-[#E6D8C9]">
                  <div className="pb-4 flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-xl bg-[#FAF4E8] border border-[#E6D8C9] text-[#8A3F14] grid place-items-center shrink-0 mt-0.5">
                      <Shield className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-hd font-bold text-base sm:text-lg text-[#2A1A10]">
                        11 Welfare Areas
                      </h3>
                      <p className="text-[13px] sm:text-[13.5px] text-[#6E5A4F] mt-0.5 leading-relaxed">
                        Healthcare, children’s education, career resettlement, disability
                        rehabilitation, and bereaved family support.
                      </p>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-xl bg-[#F5E8DC] border border-[#E6D8C9] text-[#6B2E0D] grid place-items-center shrink-0 mt-0.5">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-hd font-bold text-base sm:text-lg text-[#2A1A10]">
                        Confidential Review
                      </h3>
                      <p className="text-[13px] sm:text-[13.5px] text-[#6E5A4F] mt-0.5 leading-relaxed">
                        Every request is reviewed privately by our dedicated AGF welfare desk with
                        respect, sensitivity, and due diligence.
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-xl bg-[#FAF4E8] border border-[#E6D8C9] text-[#8A3F14] grid place-items-center shrink-0 mt-0.5">
                      <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-hd font-bold text-base sm:text-lg text-[#2A1A10]">
                        100% Need-Based
                      </h3>
                      <p className="text-[13px] sm:text-[13.5px] text-[#6E5A4F] mt-0.5 leading-relaxed">
                        Fair assessment strictly on genuine need — completely independent of VeerNXT
                        financial or investment products.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Step Process Strip — Unique to VeerSahayata */}
          <div className="fx-u pt-6 sm:pt-8 border-t border-[#2A1A10]/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <h3 className="font-hd font-bold text-lg sm:text-xl text-[#2A1A10]">
                How VeerSahayata assistance works
              </h3>
              <span className="text-xs font-semibold text-[#8A3F14]">
                Simple · Transparent · Paperwork-light
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
              {[
                {
                  step: '01',
                  title: 'Submit Confidentially',
                  desc: 'Choose your welfare area on the portal and share basic service and need details in under 3 minutes.',
                },
                {
                  step: '02',
                  title: 'AGF Desk Assessment',
                  desc: 'Our veteran welfare team verifies eligibility privately and evaluates the right grant or referral path.',
                },
                {
                  step: '03',
                  title: 'Track & Receive Support',
                  desc: 'Follow real-time case status with your unique Case ID until assistance is sanctioned and disbursed.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl bg-white/90 border border-[#E6D8C9] p-4 sm:p-5 flex items-start gap-3.5 shadow-[0_1px_2px_rgba(42,26,16,0.03)]"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#8A3F14] text-[#FAF4E8] font-hd font-bold text-sm grid place-items-center shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="font-hd font-bold text-[15.5px] text-[#2A1A10]">{item.title}</h4>
                    <p className="text-[13px] text-[#6E5A4F] mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Back to top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed right-4 bottom-4 sm:right-5 sm:bottom-6 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#E6D8C9] bg-[#2A1A10] hover:bg-[#8A3F14] text-white grid place-items-center shadow-lg cursor-pointer z-30 transition-all duration-200 ${showTop
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
      >
        <ArrowUp className="w-4 h-4" aria-hidden="true" />
      </button>

      {lightboxIdx !== null && filteredGallery[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={filteredGallery[lightboxIdx].title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-[#140D09]/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex flex-col items-center"
          >
            {/* Top bar */}
            <div className="w-full flex items-center justify-between text-white/80 text-xs sm:text-sm mb-3">
              <span className="font-semibold text-[#E5BE66]">
                {filteredGallery[lightboxIdx].category} · {lightboxIdx + 1} / {filteredGallery.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close photo preview"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white grid place-items-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image frame with Prev / Next */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-black/50 border border-white/15 flex items-center justify-center max-h-[72vh]">
              <SafeImage
                src={filteredGallery[lightboxIdx].src}
                alt={filteredGallery[lightboxIdx].alt}
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />

              {filteredGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + filteredGallery.length) % filteredGallery.length
                      )
                    }
                    className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-[#8A3F14] border border-white/20 text-white grid place-items-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % filteredGallery.length)}
                    className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-[#8A3F14] border border-white/20 text-white grid place-items-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Caption */}
            <div className="w-full mt-3.5 text-center sm:text-left">
              <h3 className="font-hd font-bold text-lg sm:text-xl text-white">
                {filteredGallery[lightboxIdx].title}
              </h3>
              <p className="text-xs sm:text-sm text-white/75 mt-0.5">
                {filteredGallery[lightboxIdx].subtitle} — {filteredGallery[lightboxIdx].alt}
              </p>
            </div>
          </div>
        </div>
      )}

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
