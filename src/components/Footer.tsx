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
    <footer
      id="contact"
      className="relative bg-[#FAF4E8] border-t border-[#2A1A10]/10 pt-12 sm:pt-16 pb-10 sm:pb-12 text-[14.5px] sm:text-[15px] text-[#6E5A4F]"
    >
        <div
          className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#8A3F14] via-[#E5BE66] to-[#2F5E43] opacity-70"
          aria-hidden="true"
        />
        <div className="wrap relative z-10 grid grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_1.3fr_1.2fr] gap-x-6 gap-y-8 sm:gap-10">
          <div className="col-span-2 lg:col-span-1">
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
                className="w-11 h-11 rounded-full object-cover bg-white border border-[#E6D8C9] shrink-0"
              />
              <h4 className="font-hd font-bold text-[16px] text-[#2A1A10]">
                {FOUNDATION_INFO.name}
              </h4>
            </a>
            <p>
              Antogattva Foundation (AGF) is a grassroots Indian not-for-profit organisation working
              for the people development has not yet reached. Working on health, livelihoods,
              education, clean energy, heritage, and the welfare of our veterans.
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
                  className="w-10 h-10 rounded-full border-[1.5px] border-[#2A1A10] grid place-items-center font-bold text-[13px] text-[#2A1A10] no-underline transition-all duration-300 hover:bg-[#8A3F14] hover:border-[#8A3F14] hover:text-white hover:-translate-y-1"
                >
                  {social.text}
                </a>
              ))}
            </div>
          </div>

          <div className="col-span-1">
            <h4 className="font-hd font-bold text-[15.5px] sm:text-[16px] text-[#2A1A10] mb-3">Quick Links</h4>
            <div className="flex flex-col">
              {[
                { label: 'About us', route: '/' as const, section: 'about' },
                { label: 'Our 11 objectives', route: '/' as const, section: 'objectives' },
                { label: 'Our story', route: '/' as const, section: 'story' },
                { label: 'Gallery', route: '/' as const, section: 'gallery' },
                { label: 'Leadership', route: '/' as const, section: 'leadership' },
                { label: 'Donate', route: '/donate' as const },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.section ? `/#${link.section}` : link.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.route, link.section);
                  }}
                  className="py-[3px] no-underline hover:text-[#6B2E0D] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 order-4 lg:order-none">
            <h4 className="font-hd font-bold text-[15.5px] sm:text-[16px] text-[#2A1A10] mb-3">Governance</h4>
            <div className="space-y-1 text-[13.5px] tabular-nums text-[#2A1A10]">
              <p>Charitable Registration: {FOUNDATION_INFO.reg12A}</p>
              <p>Tax-Deductible Donation Approval: {FOUNDATION_INFO.reg80G}</p>
              <p>Validity: {FOUNDATION_INFO.regValidity}</p>
              <p>CSR-1: {FOUNDATION_INFO.csrReg}</p>
              <p>NGO Darpan: {FOUNDATION_INFO.darpanId}</p>
            </div>
            <div className="flex flex-col items-start mt-3 pt-2 border-t border-[#E6D8C9] text-[13.5px]">
              <button
                type="button"
                onClick={() => setActivePolicy(LEGAL_POLICIES['80g'])}
                className="py-[2px] text-left hover:text-[#6B2E0D] transition-colors cursor-pointer"
              >
                80G &amp; 12A/12B policy
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy(LEGAL_POLICIES.privacy)}
                className="py-[2px] text-left hover:text-[#6B2E0D] transition-colors cursor-pointer"
              >
                Privacy and data policy
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy(LEGAL_POLICIES.refund)}
                className="py-[2px] text-left hover:text-[#6B2E0D] transition-colors cursor-pointer"
              >
                Refund and cancellation
              </button>
            </div>
          </div>

          <div className="col-span-1">
            <h4 className="font-hd font-bold text-[15.5px] sm:text-[16px] text-[#2A1A10] mb-3">Contact</h4>
            <div className="space-y-0.5 text-[#2A1A10]">
              {FOUNDATION_INFO.addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <a
              href={`tel:${FOUNDATION_INFO.phone.replace(/\s+/g, '')}`}
              className="block py-[3px] mt-2 no-underline hover:text-[#6B2E0D] transition-colors tabular-nums"
            >
              Ph – {FOUNDATION_INFO.phone}
            </a>
            <a
              href={`mailto:${FOUNDATION_INFO.email}`}
              className="block py-[3px] no-underline hover:text-[#6B2E0D] transition-colors break-all"
            >
              {FOUNDATION_INFO.email}
            </a>
          </div>

          <div className="col-span-full border-t border-[#E6D8C9] pt-5 mt-2 flex flex-col sm:flex-row sm:justify-between gap-2 text-[13px] sm:text-[13.5px] text-center sm:text-left">
            <span>
              © 2026 Antogattva Foundation. Registered Section 8 Non-Profit Organisation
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
  );
}
