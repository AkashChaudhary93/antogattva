import { useEffect } from 'react';
import { X } from 'lucide-react';

interface InfoModalProps {
  title: string;
  subtitle?: string;
  paragraphs: string[];
  keyFacts?: { label: string; value: string }[];
  onClose: () => void;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export function InfoModal({
  title,
  subtitle,
  paragraphs,
  keyFacts,
  onClose,
  ctaLabel,
  onCtaClick,
}: InfoModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#231C19]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-[20px] border border-[#E7E0D8] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-[#FCE9E3] border-b border-[#E7E0D8] flex items-start justify-between gap-4">
          <div>
            {subtitle && (
              <p className="text-[12px] font-semibold tracking-wider uppercase text-[#B8432D] mb-1">
                {subtitle}
              </p>
            )}
            <h3 id="info-modal-title" className="font-hd text-2xl font-bold text-[#231C19]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#231C19] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-6 overflow-y-auto space-y-4 text-[15.5px] leading-relaxed text-[#231C19]">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}

          {keyFacts && keyFacts.length > 0 && (
            <dl className="mt-5 pt-5 border-t border-[#E7E0D8] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {keyFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="bg-[#F6F3EF] border border-[#E7E0D8] rounded-xl px-4 py-3"
                >
                  <dt className="text-[12px] font-semibold uppercase tracking-wider text-[#6B605A]">
                    {fact.label}
                  </dt>
                  <dd className="text-sm font-bold text-[#231C19] mt-1 tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="px-6 py-4 bg-[#F6F3EF] border-t border-[#E7E0D8] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-base btn-outline !py-2 !px-5 !text-sm"
          >
            Close
          </button>
          {ctaLabel && onCtaClick && (
            <button
              type="button"
              onClick={onCtaClick}
              className="btn-base btn-fill !py-2 !px-5 !text-sm"
            >
              {ctaLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
