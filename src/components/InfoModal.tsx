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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A110C]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl sm:rounded-[22px] border border-[#2A1A10]/10 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-5 bg-gradient-to-r from-[#FAF4E8] to-[#F5E8DC] border-b border-[#E6D8C9] flex items-start justify-between gap-4">
          <div>
            {subtitle && (
              <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#8A3F14] mb-1">
                {subtitle}
              </p>
            )}
            <h3 id="info-modal-title" className="font-hd text-xl sm:text-2xl font-bold text-[#2A1A10]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#2A1A10] hover:bg-white/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 sm:py-6 overflow-y-auto space-y-4 text-[15px] sm:text-[15.5px] leading-relaxed text-[#2A1A10]">
          {paragraphs.map((p, i) => (
            <p key={i} className={i > 0 ? 'text-[#6E5A4F]' : ''}>
              {p}
            </p>
          ))}

          {keyFacts && keyFacts.length > 0 && (
            <dl className="mt-5 pt-5 border-t border-[#E6D8C9] grid grid-cols-1 sm:grid-cols-2 gap-3">
              {keyFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="bg-[#FAF4E8] border border-[#E6D8C9] rounded-xl px-4 py-3"
                >
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#6E5A4F]">
                    {fact.label}
                  </dt>
                  <dd className="text-sm font-bold text-[#2A1A10] mt-1 tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="px-5 sm:px-6 py-4 bg-[#FAF4E8] border-t border-[#E6D8C9] flex items-center justify-end gap-3">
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
