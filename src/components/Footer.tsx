import { useState } from 'react';
import { FOUNDATION_INFO, LEGAL_POLICIES } from '../data/foundation';
import type { AppRoute } from '../types';
import { InfoModal } from './InfoModal';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [activePolicy, setActivePolicy] = useState<
    (typeof LEGAL_POLICIES)[keyof typeof LEGAL_POLICIES] | null
  >(null);

  return (
    <>
      <div className="arches-divider" aria-hidden="true" />

      <footer
        id="contact"
        className="site-footer bg-[#F6F3EF] pt-16 pb-[110px] text-[15px] text-[#6B605A]"
      >
        <div className="wrap relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] gap-10">
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-3 mb-3 no-underline"
            >
              <img
                src={FOUNDATION_INFO.logoUrl}
                alt={`${FOUNDATION_INFO.name} logo`}
                className="w-11 h-11 rounded-full object-cover bg-white border border-[#E7E0D8] shrink-0"
              />
              <h4 className="font-hd font-bold text-[16px] text-[#231C19]">
                {FOUNDATION_INFO.name}
              </h4>
            </a>
            <p>
              A registered Indian non-profit dedicated to holistic rural development, artisan
              livelihoods, veteran welfare and ecological balance.
            </p>
            <div className="flex gap-2.5 mt-[18px]">
              {[
                { label: 'Facebook', text: 'f' },
                { label: 'Instagram', text: 'ig' },
                { label: 'LinkedIn', text: 'in' },
                { label: 'YouTube', text: 'yt' },
              ].map((social) => (
                <a
                  key={social.label}
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'contact');
                  }}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full border-[1.5px] border-[#231C19] grid place-items-center font-bold text-[13px] text-[#231C19] no-underline transition-all duration-300 hover:bg-[#E8684E] hover:border-[#E8684E] hover:text-white hover:-translate-y-1"
                >
                  {social.text}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-hd font-bold text-[16px] text-[#231C19] mb-3">Quick links</h4>
            <div className="flex flex-col">
              {[
                { label: 'About us', route: '/' as const, section: 'about' },
                { label: 'Our 11 objectives', route: '/' as const, section: 'objectives' },
                { label: 'Our story', route: '/' as const, section: 'story' },
                { label: 'Leadership', route: '/' as const, section: 'leadership' },
                { label: 'Artisan shop', route: '/shop' as const },
                { label: 'Donate', route: '/donate' as const },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.section ? `/#${link.section}` : link.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.route, link.section);
                  }}
                  className="py-[3px] no-underline hover:text-[#B8432D] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-hd font-bold text-[16px] text-[#231C19] mb-3">Governance</h4>
            <div className="flex flex-col items-start">
              <button
                type="button"
                onClick={() => setActivePolicy(LEGAL_POLICIES['80g'])}
                className="py-[3px] text-left hover:text-[#B8432D] transition-colors cursor-pointer"
              >
                80G and 12A exemption
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy(LEGAL_POLICIES.privacy)}
                className="py-[3px] text-left hover:text-[#B8432D] transition-colors cursor-pointer"
              >
                Privacy and data policy
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy(LEGAL_POLICIES.refund)}
                className="py-[3px] text-left hover:text-[#B8432D] transition-colors cursor-pointer"
              >
                Refund and cancellation
              </button>
              <p className="mt-2 text-[13.5px] tabular-nums">
                80G Reg: {FOUNDATION_INFO.reg80G}
              </p>
              <p className="text-[13.5px] tabular-nums">CSR-1: {FOUNDATION_INFO.csrReg}</p>
            </div>
          </div>

          <div>
            <h4 className="font-hd font-bold text-[16px] text-[#231C19] mb-3">Contact</h4>
            <p>{FOUNDATION_INFO.address}</p>
            <a
              href={`tel:${FOUNDATION_INFO.phone.replace(/\s+/g, '')}`}
              className="block py-[3px] no-underline hover:text-[#B8432D] transition-colors tabular-nums"
            >
              {FOUNDATION_INFO.phone}
            </a>
            <a
              href={`mailto:${FOUNDATION_INFO.email}`}
              className="block py-[3px] no-underline hover:text-[#B8432D] transition-colors break-all"
            >
              {FOUNDATION_INFO.email}
            </a>
          </div>

          <div className="col-span-full border-t border-[#E7E0D8] pt-[22px] mt-4 flex justify-between gap-3 flex-wrap text-[13.5px]">
            <span>
              © {new Date().getFullYear()} {FOUNDATION_INFO.name}. Registered Public Charitable
              Trust, India.
            </span>
            <span>Donations eligible for 80G tax exemption</span>
          </div>
        </div>

        {activePolicy && (
          <InfoModal
            title={activePolicy.title}
            subtitle={activePolicy.subtitle}
            paragraphs={activePolicy.paragraphs}
            keyFacts={activePolicy.facts}
            onClose={() => setActivePolicy(null)}
          />
        )}
      </footer>
    </>
  );
}
