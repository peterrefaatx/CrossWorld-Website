import { useState, useEffect, useRef } from 'react';
import { AlignLeft, ChevronDown, ChevronUp } from 'lucide-react';

export default function ArticleIndex({ sections = [], isRTL = true, isMobile = false }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || '');
  const [readProgress, setReadProgress] = useState(0);
  const [isOpen, setIsOpen] = useState(!isMobile);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const rafIdRef = useRef(null);

  // Sync open state if isMobile changes
  useEffect(() => {
    setIsOpen(!isMobile);
  }, [isMobile]);

  // Track scroll position to update reading progress & active section
  useEffect(() => {
    if (!sections.length) return;

    const handleScroll = () => {
      if (rafIdRef.current) return;

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;

        // 1. Reading progress calculation (Desktop only)
        if (!isMobile) {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (totalHeight > 0) {
            const currentProgress = Math.min(
              100,
              Math.max(0, Math.round((window.scrollY / totalHeight) * 100))
            );
            setReadProgress((prev) => (prev !== currentProgress ? currentProgress : prev));
          }
        }

        // 2. Stable active section detection with forward threshold scan
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollBottom = window.innerHeight + window.scrollY;
        const isAtBottom = totalHeight > 0 && scrollBottom >= document.documentElement.scrollHeight - 60;

        let newActiveId = sections[0]?.id || '';

        if (isAtBottom && sections.length > 0) {
          newActiveId = sections[sections.length - 1].id;
        } else {
          for (let i = 0; i < sections.length; i++) {
            const el = document.getElementById(sections[i].id);
            if (el) {
              const rect = el.getBoundingClientRect();
              // Heading entered upper 170px viewport threshold
              if (rect.top <= 170) {
                newActiveId = sections[i].id;
              }
            }
          }
        }

        if (newActiveId && newActiveId !== activeIdRef.current) {
          setActiveId(newActiveId);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [sections, isMobile]);

  if (!sections || sections.length < 2) {
    return null;
  }

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
      if (isMobile) {
        setIsOpen(false);
      }
      if (window.history.pushState) {
        window.history.pushState(null, '', `#${id}`);
      }
    }
  };

  return (
    <nav
      aria-label={isRTL ? "فهرس المقال" : "Article Table of Contents"}
      className="bg-[#F8FAFB] rounded-[6px] border border-[#032C48]/10 p-3.5 sm:p-5 shadow-xs transition-all"
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between ${
          isOpen ? 'pb-3 mb-3 border-b border-[#032C48]/10' : ''
        } ${isMobile ? 'cursor-pointer select-none py-0.5' : ''}`}
        onClick={isMobile ? () => setIsOpen(!isOpen) : undefined}
      >
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-[5px] bg-[#032C48]/5 text-[#032C48] flex items-center justify-center shrink-0">
            <AlignLeft className="w-4 h-4" />
          </span>
          <span className="font-bold text-xs sm:text-sm text-[#032C48]">
            {isRTL ? "فهرس المقال" : "Table of Contents"}
          </span>
          <span className="text-[11px] font-semibold text-[#032C48]/60 bg-[#032C48]/5 px-2 py-0.5 rounded-full tabular-nums">
            {sections.length} {isRTL ? "أقسام" : "sections"}
          </span>
        </div>

        {isMobile && (
          <div className="flex items-center gap-1.5 text-[#032C48]/70 text-xs font-semibold">
            <span className="text-[11px] text-[#032C48]/60">
              {isOpen ? (isRTL ? "إخفاء" : "Hide") : (isRTL ? "عرض الفهرس" : "Show Index")}
            </span>
            <span className="w-6 h-6 rounded bg-[#032C48]/5 text-[#032C48] flex items-center justify-center shrink-0">
              {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </div>
        )}
      </div>

      {isOpen && (
        <>
          {/* Reading Progress Line - STRICTLY DESKTOP ONLY */}
          {!isMobile && (
            <div className="hidden lg:block mb-4">
              <div className="flex items-center justify-between text-[11px] text-[#032C48]/60 mb-1.5">
                <span>{isRTL ? "تقدم القراءة" : "Reading Progress"}</span>
                <span className="font-semibold text-[#032C48] tabular-nums">{readProgress}%</span>
              </div>
              <div className="w-full h-1 bg-[#032C48]/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#032C48] transition-[width] duration-150 ease-out rounded-full"
                  style={{ width: `${readProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Navigation List - Flicker-free styling */}
          <ul className="space-y-1 relative">
            {sections.map((sec, idx) => {
              const isActive = activeId === sec.id;
              const displayNum = String(idx + 1).padStart(2, '0');

              return (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    onClick={(e) => scrollToSection(e, sec.id)}
                    className={`group flex items-center justify-between gap-2.5 px-3 py-2 rounded-[5px] text-xs transition-colors duration-150 select-none border ${
                      isActive
                        ? 'bg-white text-[#032C48] font-semibold shadow-2xs border-[#032C48]/12'
                        : 'text-[#032C48]/75 hover:text-[#032C48] hover:bg-white/60 font-medium border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-[10px] font-mono tabular-nums shrink-0 px-1 py-0.5 rounded transition-colors duration-150 ${
                          isActive
                            ? 'bg-[#032C48] text-white font-bold'
                            : 'text-[#032C48]/50 group-hover:text-[#032C48]'
                        }`}
                      >
                        {displayNum}
                      </span>
                      <span className="truncate leading-normal">{sec.title}</span>
                    </div>

                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#032C48] shrink-0" />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </nav>
  );
}

