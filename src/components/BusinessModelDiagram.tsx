import { IDENTITY_CONCEPTS } from '../data/presentationData';

interface BusinessModelDiagramProps {
  activeProgress: number; // 0..1 from scroll
}

export function BusinessModelDiagram({ activeProgress }: BusinessModelDiagramProps) {
  const lineDashOffset = Math.max(0, 1 - activeProgress * 1.4) * 160;

  return (
    <div className="relative rounded-sm border border-[#30251F]/14 bg-[#FAF7F2] p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between border-b border-[#30251F]/10 pb-4">
        <div>
          <span className="font-en-sans text-[11px] tracking-[0.2em] text-[#A99B89]">
            OPERATIONAL ARCHITECTURE
          </span>
          <h3 className="mt-1 text-base font-semibold text-[#30251F]">
            زیرساخت متمرکز تولید · خروجی مستقل برای هر کافه
          </h3>
        </div>
        <span className="font-en-sans text-xs text-[#A99B89]">B2B PRIVATE LABEL</span>
      </div>

      {/* Central Manufacturing Hub */}
      <div className="mx-auto max-w-md rounded-sm border border-[#30251F]/25 bg-[#30251F] px-6 py-4 text-center text-[#F3EFE7]">
        <span className="font-en-sans text-[10px] tracking-[0.22em] text-[#C8B08A]">
          CENTRAL PRODUCTION STUDIO
        </span>
        <p className="mt-1 text-base font-semibold">کارگاه تولید استاندارد و متمرکز</p>
        <p className="mt-1 text-xs text-[#E8DFD0]/75">
          تامین مواد اولیه · فرمولاسیون پایدار · پرکن ۱۰۰ گرمی · کنترل کیفیت · زنجیره سرد
        </p>
      </div>

      {/* Animated SVG Delivery Connections */}
      <div className="my-2 flex justify-center" aria-hidden="true">
        <svg viewBox="0 0 600 96" className="h-16 w-full max-w-2xl sm:h-24">
          {/* Center stem */}
          <line
            x1="300"
            y1="0"
            x2="300"
            y2="42"
            stroke="#30251F"
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          {/* Horizontal distributor bar */}
          <line
            x1="100"
            y1="42"
            x2="500"
            y2="42"
            stroke="#30251F"
            strokeWidth="1.2"
            strokeOpacity="0.4"
          />
          {/* 3 Delivery branches */}
          {[100, 300, 500].map((x, i) => (
            <g key={x}>
              <line
                x1={x}
                y1="42"
                x2={x}
                y2="90"
                stroke="#30251F"
                strokeWidth="1.5"
                strokeDasharray="6 4"
                strokeDashoffset={lineDashOffset + i * 8}
              />
              <circle cx={x} cy="42" r="3" fill="#30251F" />
              <path d={`M${x - 4} 84 L${x} 91 L${x + 4} 84`} fill="none" stroke="#30251F" strokeWidth="1.4" />
            </g>
          ))}
        </svg>
      </div>

      {/* 3 Separate Cafe Brand Nodes */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {IDENTITY_CONCEPTS.map((concept, idx) => (
          <div
            key={concept.id}
            className="flex flex-col justify-between rounded-sm border border-[#30251F]/14 bg-[#F3EFE7] p-4 transition-transform duration-500"
            style={{
              transform: `translateY(${Math.max(0, 1 - activeProgress * 1.3) * (10 + idx * 4)}px)`,
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-en-sans text-[10px] tracking-[0.18em] text-[#A99B89]">
                  {concept.code}
                </span>
                <span
                  className="h-3 w-6 rounded-xs border border-[#30251F]/15"
                  style={{ backgroundColor: concept.palette.surface }}
                  aria-hidden="true"
                />
              </div>
              <h4 className="font-en-sans mt-2 text-sm font-semibold text-[#30251F]">
                {concept.enTitle}
              </h4>
              <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                {concept.faSubtitle}
              </p>
            </div>
            <div className="mt-4 border-t border-[#30251F]/10 pt-2.5 text-[11px] text-[#30251F]/70">
              تحویل بسته اختصاصی ۱۰۰ گرمی · آماده سرو در کافه
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
