const SCENE_CHAPTERS = [
  { id: 'scene-01', index: '01', label: 'آغاز' },
  { id: 'scene-02', index: '02', label: 'محصول' },
  { id: 'scene-03', index: '03', label: 'فرصت' },
  { id: 'scene-04', index: '04', label: 'هویت‌ها' },
  { id: 'scene-05', index: '05', label: 'شخصی‌سازی' },
  { id: 'scene-06', index: '06', label: 'فرآیند' },
  { id: 'scene-07', index: '07', label: 'مدل کسب‌وکار' },
  { id: 'scene-08', index: '08', label: 'جمع‌بندی' },
];

interface SceneChapterNavProps {
  activeScene: number;
  isDarkScene: boolean;
  onNavigate: (id: string) => void;
}

export function SceneChapterNav({
  activeScene,
  isDarkScene,
  onNavigate,
}: SceneChapterNavProps) {
  return (
    <aside
      aria-label="فهرست صحنه‌ها"
      className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 lg:flex"
    >
      {SCENE_CHAPTERS.map((chapter, idx) => {
        const isActive = activeScene === idx;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => onNavigate(chapter.id)}
            className="group flex cursor-pointer items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-current={isActive ? 'step' : undefined}
          >
            <span
              className={`block h-[1px] transition-all duration-300 ${
                isActive ? 'w-7' : 'w-3 group-hover:w-5'
              } ${
                isDarkScene
                  ? isActive
                    ? 'bg-[#F3EFE7]'
                    : 'bg-[#F3EFE7]/35'
                  : isActive
                    ? 'bg-[#30251F]'
                    : 'bg-[#30251F]/30'
              }`}
            />
            <span
              className={`font-en-sans text-[11px] tracking-widest tabular-nums transition-opacity duration-300 ${
                isActive ? 'opacity-100 font-semibold' : 'opacity-45 group-hover:opacity-80'
              } ${isDarkScene ? 'text-[#F3EFE7]' : 'text-[#30251F]'}`}
            >
              {chapter.index}
            </span>
            <span
              className={`text-[11px] transition-opacity duration-300 ${
                isActive ? 'opacity-85' : 'opacity-0 group-hover:opacity-70'
              } ${isDarkScene ? 'text-[#E8DFD0]' : 'text-[#30251F]'}`}
            >
              {chapter.label}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
