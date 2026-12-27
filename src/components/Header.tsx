import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { FOUNDATION_INFO, NAV_LINKS } from '../data/foundation';
import { useCart } from '../context/CartContext';
import type { AppRoute } from '../types';

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 font-hd font-extrabold text-[13px] min-[390px]:text-[14.5px] sm:text-[18px] lg:text-[19px] tracking-[-0.015em] text-[#2A1A10]">
      <img
        src={FOUNDATION_INFO.logoUrl}
        alt={`${FOUNDATION_INFO.name} logo`}
        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover bg-[#FAF4E8] border border-[#E6D8C9] shrink-0"
      />
      <span>{FOUNDATION_INFO.shortName}</span>
    </span>
  );
}

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { totalItems, openDrawer } = useCart();

  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (currentRoute !== '/') {
      setActiveSection(null);
      return;
    }
    const ids = ['about', 'objectives', 'story', 'gallery', 'leadership', 'contact'];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [currentRoute]);

  const handleNav = (route: AppRoute, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#8A3F14] via-[#E5BE66] to-[#2F5E43] z-50 origin-left pointer-events-none"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <div className="topbar bg-[#1A110C] text-[#FAF4E8]/90 text-[11px] sm:text-[12.5px] tracking-wide flex items-center justify-center gap-x-3 sm:gap-x-5 gap-y-1 px-4 py-[6px] sm:py-[7px] flex-wrap text-center">
        <span className="font-medium">Donations are 80G tax-exempt</span>
        <span className="hidden sm:inline text-[#E5BE66]/60" aria-hidden="true">·</span>
        <span className="hidden sm:inline tabular-nums">Ph – {FOUNDATION_INFO.phone}</span>
        <span className="hidden sm:inline text-[#E5BE66]/60" aria-hidden="true">·</span>
        <span className="hidden sm:inline">{FOUNDATION_INFO.email}</span>
      </div>

      <header
        className={`sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[#2A1A10]/10 transition-shadow duration-300 ${
          compact ? 'shadow-[0_4px_20px_rgba(42,26,16,0.06)]' : 'shadow-none'
        }`}
      >
        <div
          className={`wrap flex items-center gap-2 sm:gap-6 lg:gap-8 transition-[height] duration-300 ${
            compact ? 'h-[56px]' : 'h-[62px] sm:h-[68px]'
          }`}
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            aria-label={`${FOUNDATION_INFO.name} Home`}
            className="mr-auto no-underline"
          >
            <BrandMark />
          </a>

          <nav aria-label="Main" className="hidden lg:flex items-center gap-[22px]">
            {NAV_LINKS.map((item) => {
              const isActive =
                (item.route === '/donate' && currentRoute === '/donate') ||
                (item.route === '/shop' && currentRoute === '/shop') ||
                (currentRoute === '/' && item.sectionId && activeSection === item.sectionId);
              return (
                <a
                  key={item.label}
                  href={item.sectionId ? `/#${item.sectionId}` : item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.route, item.sectionId);
                  }}
                  className={`nav-link whitespace-nowrap ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {(currentRoute === '/shop' || totalItems > 0) && (
              <button
                type="button"
                onClick={openDrawer}
                className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#2A1A10] text-[#2A1A10] hover:bg-[#2A1A10] hover:text-white transition-colors cursor-pointer"
                aria-label={`Open shopping cart with ${totalItems} items`}
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#2F5E43] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            <a
              href="/veersahayata.html"
              aria-label="VeerNXT — VeerSahayata Veteran & Family Welfare Portal"
              title="VeerSahayata — Veteran & Family Welfare"
              className="inline-flex items-center justify-center rounded-full p-0.5 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-[#2F5E43]"
            >
              <img
                src="/assets/images/veernxt_logo.png"
                alt="VeerNXT — VeerSahayata"
                className="h-9 sm:h-11 lg:h-12 w-auto object-contain"
              />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E6D8C9] text-[#2A1A10] hover:bg-[#FAF4E8] transition-colors cursor-pointer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-[#2A1A10]/10 bg-white/98 backdrop-blur-md shadow-xl animate-fade-in">
            <nav aria-label="Mobile navigation" className="wrap py-4 flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.sectionId ? `/#${item.sectionId}` : item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.route, item.sectionId);
                  }}
                  className="px-3 py-2.5 rounded-xl text-[15px] font-medium text-[#2A1A10] hover:bg-[#FAF4E8] hover:text-[#6B2E0D] no-underline"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-[#E6D8C9]">
                <a
                  href="/veersahayata.html"
                  className="flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-[#FAF4E8] border border-[#E6D8C9] text-sm font-semibold text-[#224632] hover:bg-[#F5E8DC] no-underline"
                >
                  <img
                    src="/assets/images/veernxt_logo.png"
                    alt="VeerNXT"
                    className="h-9 w-auto object-contain"
                  />
                  <span>VeerSahayata Welfare Portal</span>
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
