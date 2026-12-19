import type { MutableRefObject } from 'react';
import { NAV_ITEMS } from '../data/presentationData';

interface TopBarProps {
  isDarkScene: boolean;
  progressBarRef: MutableRefObject<HTMLDivElement | null>;
  onNavigate: (id: string) => void;
  onOpenInquiry: () => void;
}

export function TopBar({
  isDarkScene,
  progressBarRef,
  onNavigate,
  onOpenInquiry,
}: TopBarProps) {
  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-colors duration-500 ${
        isDarkScene
          ? 'bg-[#30251F]/92 text-[#F3EFE7] border-b border-[#F3EFE7]/15'
          : 'bg-[#F3EFE7]/92 text-[#242321] border-b border-[#30251F]/12'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-12">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#scene-01"
          dir="ltr"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('scene-01');
          }}
          className="font-en-serif text-lg font-medium tracking-[0.14em] whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          ATELIER GELATO
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="بخش‌های ارائه"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative cursor-pointer py-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                isDarkScene ? 'text-[#F3EFE7]/85' : 'text-[#242321]/85'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className={`cursor-pointer rounded-sm px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isDarkScene
                ? 'bg-[#F3EFE7] text-[#30251F] hover:bg-[#E8DFD0]'
                : 'bg-[#30251F] text-[#F3EFE7] hover:bg-[#242321]'
            }`}
          >
            شروع همکاری
          </button>
        </div>
      </div>

      {/* Hairline scroll progress indicator */}
      <div className="h-[1.5px] w-full overflow-hidden bg-transparent">
        <div
          ref={progressBarRef}
          className={`h-full w-full origin-right transition-colors duration-500 ${
            isDarkScene ? 'bg-[#C8B08A]' : 'bg-[#30251F]'
          }`}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </header>
  );
}
