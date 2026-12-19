import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import {
  CUSTOMIZATION_LAYERS,
  FLAVOR_CONCEPTS,
  IDENTITY_CONCEPTS,
  IMAGES,
  PROCESS_STEPS,
  PRODUCT_SPECS,
} from './data/presentationData';
import type { FlavorId } from './data/presentationData';
import { GelatoStage } from './three/GelatoStage';
import type { StageTargetState } from './three/GelatoStage';
import { TopBar } from './components/TopBar';
import { SceneChapterNav } from './components/SceneChapterNav';
import { PartnershipModal } from './components/PartnershipModal';
import { FlavorMedia } from './components/FlavorPlates';
import { BusinessModelDiagram } from './components/BusinessModelDiagram';

gsap.registerPlugin(ScrollTrigger);

const SCENE_BACKGROUNDS = [
  '#F3EFE7', // 01 Opening: Warm Ivory
  '#E8DFD0', // 02 Product: Soft Cream
  '#F3EFE7', // 03 Opportunity: Warm Ivory
  '#30251F', // 04 Identities: Deep Espresso Cinema
  '#F3EFE7', // 05 Customization: Warm Ivory
  '#E8DFD0', // 06 How It Works: Soft Cream
  '#F3EFE7', // 07 Business Model: Warm Ivory
  '#30251F', // 08 Finale: Deep Espresso Cinema
];

const OPENING_WORDS = ['یک طعم،', 'یک هویت،', 'یک تجربه', 'اختصاصی'];

export default function App() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeScene, setActiveScene] = useState(0);
  const [activeIdentityIdx, setActiveIdentityIdx] = useState(0);
  const [activeFlavorId, setActiveFlavorId] = useState<FlavorId>('pistachio');
  const [flavorManualOverride, setFlavorManualOverride] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [layerRevealCount, setLayerRevealCount] = useState(5);
  const [diagramProgress, setDiagramProgress] = useState(0);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [studioImgError, setStudioImgError] = useState(false);
  const [cafeImg1Error, setCafeImg1Error] = useState(false);
  const [cafeImg2Error, setCafeImg2Error] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const parallax1Ref = useRef<HTMLDivElement | null>(null);
  const parallax2Ref = useRef<HTMLDivElement | null>(null);
  const timelineFillRef = useRef<HTMLDivElement | null>(null);
  const openingWordsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const flavorManualRef = useRef(false);

  useEffect(() => {
    flavorManualRef.current = flavorManualOverride;
  }, [flavorManualOverride]);

  const stageTargetRef = useRef<StageTargetState>({
    sceneIndex: 0,
    tubX: 0,
    tubY: -0.95,
    tubZ: 0,
    tubRotY: -0.35,
    tubRotX: 0.08,
    tubScale: 1,
    lidLift: 0,
    camX: 0,
    camY: 1.35,
    camZ: 6.4,
    lookX: 0,
    lookY: 0.65,
    opacity: 1,
    identityA: 'ivory',
    identityB: 'ivory',
    identityMix: 0,
    flavorId: 'pistachio',
    ensembleProgress: 0,
    ensembleOrbit: 0,
    spotlightWarmth: 1,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Sync flavor selection directly to 3D stage ref
  useEffect(() => {
    stageTargetRef.current.flavorId = activeFlavorId;
  }, [activeFlavorId]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Global scroll progress bar
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });

      // Opening headline gentle entrance
      const wordEls = openingWordsRef.current.filter(Boolean);
      if (!reducedMotion && wordEls.length) {
        gsap.from(wordEls, {
          y: 16,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }

      // SCENE 01 — The Opening
      ScrollTrigger.create({
        trigger: '#scene-01',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onEnter: () => setActiveScene(0),
        onEnterBack: () => setActiveScene(0),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 0;
          t.tubX = 0;
          t.tubY = gsap.utils.interpolate(-0.95, -0.58, Math.min(1, p * 1.4));
          t.tubZ = 0;
          t.tubRotY = -0.35 + p * 0.9;
          t.tubRotX = 0.08 + p * 0.05;
          t.tubScale = 1.0;
          t.lidLift = 0;
          t.camX = 0;
          t.camY = 1.35 + p * 0.15;
          t.camZ = 6.4 - p * 1.1;
          t.lookX = 0;
          t.lookY = 0.65;
          t.identityA = 'ivory';
          t.identityB = 'ivory';
          t.identityMix = 0;
          t.ensembleProgress = 0;
        },
      });

      // SCENE 02 — The Product (Lid separates + controlled close-up)
      ScrollTrigger.create({
        trigger: '#scene-02',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => setActiveScene(1),
        onEnterBack: () => setActiveScene(1),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 1;
          t.tubX = 0;
          t.tubY = -0.62;
          t.tubZ = 0;
          t.tubRotY = 0.55 + p * 2.1;
          t.tubRotX = 0.12 + Math.sin(p * Math.PI) * 0.08;
          t.tubScale = 1.04;
          // Lid separates gracefully in middle of Scene 02
          const lidCurve = Math.sin(Math.min(1, p * 1.15) * Math.PI);
          t.lidLift = lidCurve * 0.62;
          t.camX = 0;
          t.camY = 1.55;
          t.camZ = 5.1 - Math.sin(p * Math.PI) * 0.72;
          t.lookX = 0;
          t.lookY = 0.72;
          t.identityA = 'ivory';
          t.identityB = 'ivory';
          t.identityMix = 0;
          t.ensembleProgress = 0;
        },
      });

      // SCENE 03 — The Opportunity (Tub moves right + parallax cafe imagery)
      ScrollTrigger.create({
        trigger: '#scene-03',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => setActiveScene(2),
        onEnterBack: () => setActiveScene(2),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 2;
          t.tubX = 1.62;
          t.tubY = -0.68 + p * 0.18;
          t.tubZ = 0;
          t.tubRotY = -0.35 + p * 0.75;
          t.tubRotX = 0.08;
          t.tubScale = 0.96;
          t.lidLift = 0;
          t.camX = 0;
          t.camY = 1.32;
          t.camZ = 5.55;
          t.lookX = 0;
          t.lookY = 0.68;
          t.identityA = 'ivory';
          t.identityB = 'ivory';
          t.identityMix = 0;
          t.ensembleProgress = 0;

          if (!reducedMotion) {
            if (parallax1Ref.current) {
              parallax1Ref.current.style.transform = `translate3d(0, ${(0.5 - p) * 48}px, 0)`;
            }
            if (parallax2Ref.current) {
              parallax2Ref.current.style.transform = `translate3d(0, ${(0.5 - p) * -64}px, 0)`;
            }
          }
        },
      });

      // SCENE 04 — One Product, Different Identities (Central 3D morph across 3 identities)
      ScrollTrigger.create({
        trigger: '#scene-04',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => setActiveScene(3),
        onEnterBack: () => setActiveScene(3),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 3;
          t.tubX = 0;
          t.tubY = -0.64;
          t.tubZ = 0;
          t.tubRotY = p * Math.PI * 2.1;
          t.tubRotX = 0.09;
          t.tubScale = 1.06;
          t.lidLift = 0;
          t.camX = 0;
          t.camY = 1.38;
          t.camZ = 4.95;
          t.lookX = 0;
          t.lookY = 0.68;
          t.ensembleProgress = 0;

          if (p < 0.34) {
            t.identityA = 'lamiz';
            t.identityB = 'sable';
            t.identityMix = p > 0.24 ? (p - 0.24) / 0.1 : 0;
            setActiveIdentityIdx(0);
          } else if (p < 0.68) {
            t.identityA = 'sable';
            t.identityB = 'verdant';
            t.identityMix = p > 0.58 ? (p - 0.58) / 0.1 : 0;
            setActiveIdentityIdx(1);
          } else {
            t.identityA = 'verdant';
            t.identityB = 'verdant';
            t.identityMix = 0;
            setActiveIdentityIdx(2);
          }
        },
      });

      // SCENE 05 — The Product Customization (5 layers + live flavor interior)
      ScrollTrigger.create({
        trigger: '#scene-05',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => setActiveScene(4),
        onEnterBack: () => setActiveScene(4),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 4;
          t.tubX = 0;
          t.tubY = -0.56;
          t.tubZ = 0;
          t.tubRotY = 0.3 + p * 1.4;
          t.tubRotX = 0.22;
          t.tubScale = 0.94;
          t.lidLift = 0.56;
          t.camX = 0;
          t.camY = 1.95;
          t.camZ = 5.35;
          t.lookX = 0;
          t.lookY = 0.72;
          t.identityA = 'ivory';
          t.identityB = 'ivory';
          t.identityMix = 0;
          t.ensembleProgress = 0;

          const revealed = Math.min(5, Math.max(1, Math.floor(p * 5.8) + 1));
          setLayerRevealCount(revealed);

          if (!flavorManualRef.current) {
            const fIdx = Math.min(
              FLAVOR_CONCEPTS.length - 1,
              Math.floor(p * FLAVOR_CONCEPTS.length),
            );
            setActiveFlavorId(FLAVOR_CONCEPTS[fIdx].id);
          }
        },
      });

      // SCENE 06 — How It Works (Timeline activation)
      ScrollTrigger.create({
        trigger: '#scene-06',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => setActiveScene(5),
        onEnterBack: () => setActiveScene(5),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 5;
          t.tubX = -2.35;
          t.tubY = -1.95;
          t.tubZ = -1.2;
          t.tubRotY = p * 1.2;
          t.tubRotX = 0.06;
          t.tubScale = 0.62;
          t.lidLift = 0;
          t.camX = 0;
          t.camY = 1.3;
          t.camZ = 6.2;
          t.lookX = 0;
          t.lookY = 0.65;
          t.identityA = 'sable';
          t.identityB = 'sable';
          t.identityMix = 0;
          t.ensembleProgress = 0;

          const stepIdx = Math.min(4, Math.floor(p * 5));
          setActiveStepIdx(stepIdx);
          if (timelineFillRef.current) {
            timelineFillRef.current.style.transform = `scaleX(${Math.min(1, p * 1.15)})`;
          }
        },
      });

      // SCENE 07 — The Business Model (Hub & Spoke diagram)
      ScrollTrigger.create({
        trigger: '#scene-07',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => setActiveScene(6),
        onEnterBack: () => setActiveScene(6),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 6;
          t.tubX = 2.45;
          t.tubY = -2.3;
          t.tubZ = -1.6;
          t.tubScale = 0.55;
          t.lidLift = 0;
          t.ensembleProgress = 0;
          setDiagramProgress(p);
        },
      });

      // SCENE 08 — The Final Presentation (4 Containers Ensemble + Orbit)
      ScrollTrigger.create({
        trigger: '#scene-08',
        start: 'top center',
        end: 'bottom bottom',
        scrub: true,
        onEnter: () => setActiveScene(7),
        onEnterBack: () => setActiveScene(7),
        onUpdate: (self) => {
          const p = self.progress;
          const t = stageTargetRef.current;
          t.sceneIndex = 7;
          t.tubX = 0;
          t.tubY = -0.95;
          t.tubZ = 0.35;
          t.tubRotY = 0.15 + p * 0.65;
          t.tubRotX = 0.08;
          t.tubScale = 0.86;
          t.lidLift = 0;
          t.camX = 0;
          t.camY = 1.65;
          t.camZ = 7.2 - p * 0.5;
          t.lookX = 0;
          t.lookY = 0.42;
          t.identityA = 'ivory';
          t.identityB = 'ivory';
          t.identityMix = 0;
          t.ensembleProgress = Math.min(1, p * 1.65);
          t.ensembleOrbit = p * 1.3;
        },
      });
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  const navigateToScene = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const jumpToIdentity = (idx: number) => {
    setActiveIdentityIdx(idx);
    const el = document.getElementById('scene-04');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const ratios = [0.14, 0.46, 0.82];
    const targetY = docTop + el.offsetHeight * ratios[idx] - window.innerHeight * 0.15;
    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const isDarkScene = activeScene === 3 || activeScene === 7;
  const activeBg = SCENE_BACKGROUNDS[activeScene] || '#F3EFE7';
  const activeIdentity = IDENTITY_CONCEPTS[activeIdentityIdx];
  const activeFlavor =
    FLAVOR_CONCEPTS.find((f) => f.id === activeFlavorId) || FLAVOR_CONCEPTS[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      {/* Dynamic Backdrop Layer */}
      <div
        className="fixed inset-0 z-0 transition-colors duration-700 ease-out"
        style={{ backgroundColor: activeBg }}
        aria-hidden="true"
      />

      {/* Soft Studio Spotlight Radial Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
        style={{
          background: isDarkScene
            ? 'radial-gradient(circle at 50% 48%, rgba(200, 176, 138, 0.16) 0%, rgba(48, 37, 31, 0) 62%)'
            : 'radial-gradient(circle at 50% 46%, rgba(255, 252, 246, 0.78) 0%, rgba(243, 239, 231, 0) 62%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle Paper Grain Layer */}
      <div className="studio-grain fixed inset-0 z-0" aria-hidden="true" />

      {/* Three.js 3D Product Studio Stage */}
      <GelatoStage targetRef={stageTargetRef} reducedMotion={reducedMotion} />

      {/* Top Navigation Contract */}
      <TopBar
        isDarkScene={isDarkScene}
        progressBarRef={progressBarRef}
        onNavigate={navigateToScene}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      {/* Vertical Chapter Index */}
      <SceneChapterNav
        activeScene={activeScene}
        isDarkScene={isDarkScene}
        onNavigate={navigateToScene}
      />

      {/* Scroll-Driven 8-Scene Storyboard */}
      <main className="relative z-20">
        {/* ============================================================
            SCENE 01 — THE OPENING
           ============================================================ */}
        <section
          id="scene-01"
          className="relative h-[150vh] w-full"
          aria-label="صحنه اول: آغاز"
        >
          <div className="sticky top-0 flex h-screen flex-col items-center justify-between px-6 pt-24 pb-10 text-center">
            <div className="mx-auto max-w-4xl">
              <p
                dir="ltr"
                className="font-en-sans text-[11px] font-medium tracking-[0.28em] uppercase text-[#A99B89]"
              >
                A New Standard for Private Label Gelato.
              </p>
              <h1 className="text-balance mt-5 text-3xl font-semibold leading-[1.35] tracking-tight text-[#30251F] sm:text-5xl lg:text-[3.4rem]">
                {OPENING_WORDS.map((word, idx) => (
                  <span
                    key={word}
                    ref={(el) => {
                      openingWordsRef.current[idx] = el;
                    }}
                    className="mx-1.5 inline-block"
                  >
                    {word}
                  </span>
                ))}
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#242321]/70 sm:text-base">
                تولید تخصصی جلاتوی دست‌ساز در بسته‌بندی ۱۰۰ گرمی با هویت بصری اختصاصی برای هر کافه
              </p>
            </div>

            {/* Center viewport deliberately left open for 3D Tub hero */}

            <button
              type="button"
              onClick={() => navigateToScene('scene-02')}
              className="group flex cursor-pointer flex-col items-center gap-2 text-xs text-[#30251F]/70 transition-colors hover:text-[#30251F] focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span>برای کشف ساختار محصول اسکرول کنید</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#30251F]/20 transition-transform duration-300 group-hover:translate-y-1">
                <ArrowDown className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </section>

        {/* ============================================================
            SCENE 02 — THE PRODUCT (Lid lift + technical drafting specs)
           ============================================================ */}
        <section
          id="scene-02"
          className="relative min-h-screen lg:h-[170vh]"
          aria-label="صحنه دوم: معرفی محصول"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between px-6 py-24 lg:sticky lg:top-0 lg:h-screen lg:px-14 lg:py-24">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[#30251F]/12 pb-5 sm:flex-row sm:items-end">
              <div>
                <span className="font-en-sans text-[11px] tracking-[0.22em] text-[#A99B89]">
                  02. THE VESSEL ARCHITECTURE
                </span>
                <h2 className="text-balance mt-1.5 text-2xl font-semibold text-[#30251F] sm:text-4xl">
                  فرم اصیل ظرف کاغذی؛ طراحی‌شده برای کافه
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-6 text-[#242321]/75 sm:text-sm">
                بدنه استوانه‌ای کاغذی مات، لبه رول‌شده ضخیم و درب هم‌تراز اختصاصی — بدون پلاستیک شفاف یا فرم‌های عمومی
              </p>
            </div>

            {/* Drafting Specs flanking the central 3D Tub */}
            <div
              dir="ltr"
              className="my-auto grid grid-cols-1 gap-8 py-8 lg:grid-cols-12 lg:items-center"
            >
              {/* Left Specs Column */}
              <div dir="rtl" className="space-y-8 lg:col-span-4">
                <div className="border-t border-[#30251F]/20 pt-3">
                  <p className="font-en-sans text-sm font-semibold text-[#30251F]">
                    {PRODUCT_SPECS[1].en}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                    {PRODUCT_SPECS[1].fa}
                  </p>
                </div>
                <div className="border-t border-[#30251F]/20 pt-3">
                  <p className="font-en-sans text-sm font-semibold text-[#30251F]">
                    {PRODUCT_SPECS[3].en}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                    {PRODUCT_SPECS[3].fa}
                  </p>
                </div>
              </div>

              {/* Open Center Stage for 3D Tub + Lid Separation */}
              <div className="hidden h-72 lg:col-span-4 lg:block" aria-hidden="true" />

              {/* Right Specs Column */}
              <div dir="rtl" className="space-y-8 lg:col-span-4">
                <div className="border-t border-[#30251F]/20 pt-3">
                  <p className="font-en-sans text-sm font-semibold text-[#30251F]">
                    {PRODUCT_SPECS[0].en}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                    {PRODUCT_SPECS[0].fa}
                  </p>
                </div>
                <div className="border-t border-[#30251F]/20 pt-3">
                  <p className="font-en-sans text-sm font-semibold text-[#30251F]">
                    {PRODUCT_SPECS[2].en}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                    {PRODUCT_SPECS[2].fa}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#30251F]/12 pt-4 text-xs text-[#242321]/65">
              <span>تناسب دقیق تک‌نفره برای سرو در میز و سفارش بیرون‌بر</span>
              <span dir="ltr" className="font-en-sans tracking-wider">
                MATTE IVORY · ROLLED RIM · MATCHING LID
              </span>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCENE 03 — THE OPPORTUNITY (Tub right, parallax cafe left)
           ============================================================ */}
        <section
          id="scene-03"
          className="relative min-h-[145vh] w-full py-24 lg:py-32"
          aria-label="صحنه سوم: فرصت بازار کافه‌ها"
        >
          <div
            dir="ltr"
            className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-center lg:px-14"
          >
            {/* Left Side: Editorial Typography & Parallax Cafe Photography */}
            <div dir="rtl" className="space-y-10 lg:col-span-7">
              <div className="max-w-2xl">
                <span className="font-en-sans text-[11px] tracking-[0.22em] text-[#A99B89]">
                  03. THE CAFE OPPORTUNITY
                </span>
                <h2 className="text-balance mt-3 text-3xl font-semibold leading-[1.4] text-[#30251F] sm:text-4xl lg:text-[2.65rem]">
                  «کافه‌ها فقط بستنی نمی‌فروشند؛ آن‌ها تجربه و هویت برند خود را می‌فروشند.»
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-8 text-[#242321]/75 sm:text-base">
                  وقتی دسر امضای کافه با ظرف اختصاصی خود مجموعه سرو می‌شود، هر میز و هر تصویر ثبت‌شده به گسترش طبیعی برند شما کمک می‌کند.
                </p>
              </div>

              {/* Parallax Editorial Frames */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-end">
                <div
                  ref={parallax1Ref}
                  className="overflow-hidden rounded-sm border border-[#30251F]/12 bg-[#E8DFD0] sm:col-span-7"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    {!cafeImg1Error ? (
                      <img
                        src={IMAGES.cafeDessertCounter}
                        alt="محیط معمارانه و کانتر دسر کافه تخصصی"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setCafeImg1Error(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#E8DFD0] text-xs text-[#30251F]/60">
                        Specialty Cafe Environment
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/70 via-transparent to-transparent" />
                    <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between text-xs text-[#F3EFE7]">
                      <span>فضای ویترین و کانتر تخصصی دسر</span>
                      <span className="font-en-sans text-[10px] tracking-widest opacity-80">
                        CAFE COUNTER
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  ref={parallax2Ref}
                  className="overflow-hidden rounded-sm border border-[#30251F]/12 bg-[#E8DFD0] sm:col-span-5"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    {!cafeImg2Error ? (
                      <img
                        src={IMAGES.cafeGelatoMoment}
                        alt="سرو جلاتوی اختصاصی در ظرف کاغذی روی میز کافه"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setCafeImg2Error(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#E8DFD0] text-xs text-[#30251F]/60">
                        Table Ritual
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/70 via-transparent to-transparent" />
                    <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between text-xs text-[#F3EFE7]">
                      <span>تجربه سرو روی میز مهمان</span>
                      <span className="font-en-sans text-[10px] tracking-widest opacity-80">
                        100G SERVE
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side reserved for 3D Hero Tub */}
            <div className="hidden h-[420px] lg:col-span-5 lg:block" aria-hidden="true" />
          </div>
        </section>

        {/* ============================================================
            SCENE 04 — ONE PRODUCT, DIFFERENT IDENTITIES (Dark Cinema Stage)
           ============================================================ */}
        <section
          id="scene-04"
          className="relative min-h-screen text-[#F3EFE7] lg:h-[250vh]"
          aria-label="صحنه چهارم: یک محصول، هویت‌های متفاوت"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between px-6 py-24 lg:sticky lg:top-0 lg:h-screen lg:px-14 lg:py-22">
            {/* Top Editorial Title */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#F3EFE7]/15 pb-5 sm:flex-row sm:items-end">
              <div>
                <span className="font-en-sans text-[11px] tracking-[0.22em] text-[#C8B08A]">
                  04. ONE VESSEL, MULTIPLE BRAND WORLDS
                </span>
                <h2 className="text-balance mt-1.5 text-2xl font-semibold text-[#F3EFE7] sm:text-4xl">
                  «یک استاندارد تولید؛ هویت‌های کاملاً متفاوت.»
                </h2>
              </div>
              <p className="text-xs text-[#E8DFD0]/75">
                {activeIdentity.disclaimer}
              </p>
            </div>

            {/* Center Area Open for 3D Morphing Container + Identity Side Readout */}
            <div
              dir="ltr"
              className="my-auto grid grid-cols-1 gap-8 py-6 lg:grid-cols-12 lg:items-center"
            >
              <div dir="rtl" className="lg:col-span-4">
                <span className="font-en-sans text-xs tracking-[0.2em] text-[#C8B08A]">
                  {activeIdentity.code}
                </span>
                <h3 className="font-en-sans mt-2 text-2xl font-semibold tracking-tight text-[#F3EFE7]">
                  {activeIdentity.enTitle}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#E8DFD0]">
                  {activeIdentity.faTitle}
                </p>
                <p className="mt-3 text-xs leading-7 text-[#E8DFD0]/75 sm:text-sm">
                  {activeIdentity.faSubtitle}
                </p>
              </div>

              <div className="hidden h-72 lg:col-span-4 lg:block" aria-hidden="true" />

              <div dir="rtl" className="space-y-3 border-t border-[#F3EFE7]/15 pt-4 lg:col-span-4 lg:border-t-0 lg:pt-0">
                <p className="text-xs font-medium text-[#C8B08A]">
                  ویژگی‌های این جهت بصری
                </p>
                <ul className="space-y-2.5 text-xs leading-6 text-[#F3EFE7]/85 sm:text-sm">
                  {activeIdentity.notes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1 w-3 shrink-0 bg-[#C8B08A]" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Identity Switcher Controls */}
            <div className="flex flex-col items-start justify-between gap-4 border-t border-[#F3EFE7]/15 pt-5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {IDENTITY_CONCEPTS.map((concept, idx) => {
                  const isActive = idx === activeIdentityIdx;
                  return (
                    <button
                      key={concept.id}
                      type="button"
                      onClick={() => jumpToIdentity(idx)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-sm border px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'border-[#F3EFE7] bg-[#F3EFE7] text-[#30251F]'
                          : 'border-[#F3EFE7]/25 bg-transparent text-[#F3EFE7]/80 hover:border-[#F3EFE7]/60'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-xs border border-black/20"
                        style={{ backgroundColor: concept.palette.surface }}
                        aria-hidden="true"
                      />
                      <span dir="ltr" className="font-en-sans">
                        {concept.enTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="text-xs text-[#E8DFD0]/65">
                ابعاد و قالب فیزیکی ظرف در هر سه کانسپت کاملاً یکسان است
              </span>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCENE 05 — THE PRODUCT CUSTOMIZATION (Layers + Flavor Swatches)
           ============================================================ */}
        <section
          id="scene-05"
          className="relative min-h-screen lg:h-[195vh]"
          aria-label="صحنه پنجم: لایه‌های شخصی‌سازی"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between px-6 py-22 lg:sticky lg:top-0 lg:h-screen lg:px-14 lg:py-20">
            <div className="flex flex-col justify-between gap-2 border-b border-[#30251F]/12 pb-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-en-sans text-[11px] tracking-[0.22em] text-[#A99B89]">
                  05. CUSTOMIZATION ARCHITECTURE
                </span>
                <h2 className="text-balance mt-1 text-2xl font-semibold text-[#30251F] sm:text-3xl">
                  پنج لایه اختصاصی‌سازی برای هر برند کافه
                </h2>
              </div>
              <span className="text-xs text-[#242321]/70">
                روی طعم دلخواه کلیک کنید تا داخل ظرف سه‌بعدی تغییر کند
              </span>
            </div>

            {/* 5 Progressive Layers flanking the open 3D Tub */}
            <div
              dir="ltr"
              className="my-auto grid grid-cols-1 gap-6 py-4 lg:grid-cols-12 lg:items-center"
            >
              <div dir="rtl" className="space-y-4 lg:col-span-4">
                {CUSTOMIZATION_LAYERS.slice(0, 3).map((layer, idx) => {
                  const visible = idx < layerRevealCount;
                  return (
                    <div
                      key={layer.index}
                      className="border-t border-[#30251F]/14 pt-2.5 transition-all duration-500"
                      style={{
                        opacity: visible ? 1 : 0.2,
                        transform: `translateY(${visible ? 0 : 10}px)`,
                      }}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#30251F]">
                          <span className="font-en-sans ml-2 text-xs text-[#A99B89]">
                            {layer.index}
                          </span>
                          {layer.faTitle}
                        </h3>
                        <span className="font-en-sans text-[11px] text-[#A99B89]">
                          {layer.enTitle}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                        {layer.faDetail}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="hidden h-64 lg:col-span-4 lg:block" aria-hidden="true" />

              <div dir="rtl" className="space-y-5 lg:col-span-4">
                {CUSTOMIZATION_LAYERS.slice(3).map((layer, idx) => {
                  const visible = idx + 3 < layerRevealCount;
                  return (
                    <div
                      key={layer.index}
                      className="border-t border-[#30251F]/14 pt-2.5 transition-all duration-500"
                      style={{
                        opacity: visible ? 1 : 0.2,
                        transform: `translateY(${visible ? 0 : 10}px)`,
                      }}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#30251F]">
                          <span className="font-en-sans ml-2 text-xs text-[#A99B89]">
                            {layer.index}
                          </span>
                          {layer.faTitle}
                        </h3>
                        <span className="font-en-sans text-[11px] text-[#A99B89]">
                          {layer.enTitle}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-6 text-[#242321]/75">
                        {layer.faDetail}
                      </p>
                    </div>
                  );
                })}

                <div className="rounded-sm border border-[#30251F]/14 bg-[#E8DFD0]/55 p-3.5">
                  <span className="font-en-sans text-[10px] tracking-[0.2em] text-[#A99B89]">
                    ACTIVE FLAVOR PREVIEW
                  </span>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#30251F]">
                      {activeFlavor.faName}
                    </span>
                    <span dir="ltr" className="font-en-serif text-sm italic text-[#30251F]/80">
                      {activeFlavor.enName}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[#242321]/75">
                    {activeFlavor.faNote}
                  </p>
                </div>
              </div>
            </div>

            {/* 5 Flavor Concepts Selector Strip */}
            <div className="border-t border-[#30251F]/12 pt-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {FLAVOR_CONCEPTS.map((flavor) => {
                  const isSelected = flavor.id === activeFlavorId;
                  return (
                    <button
                      key={flavor.id}
                      type="button"
                      onClick={() => {
                        setFlavorManualOverride(true);
                        setActiveFlavorId(flavor.id);
                      }}
                      className={`group flex cursor-pointer items-center gap-3 rounded-sm border p-2 text-right transition-all ${
                        isSelected
                          ? 'border-[#30251F] bg-[#FAF7F2]'
                          : 'border-[#30251F]/14 bg-transparent hover:border-[#30251F]/40'
                      }`}
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xs border border-[#30251F]/10">
                        <FlavorMedia flavor={flavor} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#30251F]">
                          {flavor.faName}
                        </p>
                        <p dir="ltr" className="font-en-sans truncate text-[10px] text-[#A99B89]">
                          {flavor.enName}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCENE 06 — HOW IT WORKS (Scroll-Activated Timeline)
           ============================================================ */}
        <section
          id="scene-06"
          className="relative min-h-[120vh] w-full py-28 lg:py-36"
          aria-label="صحنه ششم: فرآیند همکاری"
        >
          <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
            <div className="max-w-2xl">
              <span className="font-en-sans text-[11px] tracking-[0.22em] text-[#A99B89]">
                06. PROCESS TIMELINE
              </span>
              <h2 className="text-balance mt-2 text-3xl font-semibold text-[#30251F] sm:text-4xl">
                مسیر همکاری از شناخت برند تا تحویل محصول
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#242321]/75">
                پنج گام شفاف و ساختاری که فرآیند طراحی، تولید و تامین مستمر جلاتوی اختصاصی را برای کافه شما ساده می‌کند.
              </p>
            </div>

            {/* Animated Horizontal Timeline Rail (Desktop) */}
            <div className="relative mt-16">
              <div
                className="mb-10 hidden h-[1px] w-full overflow-hidden bg-[#30251F]/15 lg:block"
                aria-hidden="true"
              >
                <div
                  ref={timelineFillRef}
                  className="h-full w-full origin-right bg-[#30251F]"
                  style={{ transform: 'scaleX(0.2)' }}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
                {PROCESS_STEPS.map((item, idx) => {
                  const isReached = idx <= activeStepIdx;
                  return (
                    <div
                      key={item.step}
                      className={`relative rounded-sm border p-5 transition-all duration-500 ${
                        isReached
                          ? 'border-[#30251F]/35 bg-[#FAF7F2]'
                          : 'border-[#30251F]/12 bg-[#F3EFE7]/55 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-[#30251F]/10 pb-3">
                        <span className="font-en-sans text-[11px] font-semibold tracking-[0.18em] text-[#30251F]">
                          {item.step}
                        </span>
                        <span
                          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                            isReached ? 'bg-[#30251F]' : 'bg-[#A99B89]/40'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-[#30251F]">
                        {item.faTitle}
                      </h3>
                      <p dir="ltr" className="font-en-sans mt-1 text-left text-[11px] text-[#A99B89]">
                        {item.enTitle}
                      </p>
                      <p className="mt-3 text-xs leading-6 text-[#242321]/75">
                        {item.faDescription}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCENE 07 — THE BUSINESS MODEL
           ============================================================ */}
        <section
          id="scene-07"
          className="relative min-h-[135vh] w-full py-24 lg:py-32"
          aria-label="صحنه هفتم: مدل کسب‌وکار"
        >
          <div className="mx-auto max-w-[1440px] px-6 lg:px-14">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <span className="font-en-sans text-[11px] tracking-[0.22em] text-[#A99B89]">
                  07. THE B2B OPERATING MODEL
                </span>
                <h2 className="text-balance mt-2 text-3xl font-semibold leading-[1.4] text-[#30251F] sm:text-4xl lg:text-[2.6rem]">
                  «ما پشت صحنه تولید می‌کنیم؛ شما در صحنه می‌درخشید.»
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-8 text-[#242321]/75 sm:text-base">
                  زیرساخت تولید، تجهیزات استاندارد و کنترل کیفیت به‌صورت یکپارچه در کارگاه مرکزی متمرکز است، اما محصول نهایی در دستان مهمان کافه، تماماً با هویت، بسته‌بندی و نام اختصاصی شما دیده می‌شود.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-sm border border-[#30251F]/14 bg-[#E8DFD0]">
                  <div className="relative aspect-video w-full overflow-hidden">
                    {!studioImgError ? (
                      <img
                        src={IMAGES.artisanStudio}
                        alt="کارگاه تولید استاندارد جلاتو با تجهیزات استیل"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setStudioImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#E8DFD0] text-xs text-[#30251F]/65">
                        Artisan Manufacturing Studio
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/70 via-transparent to-transparent" />
                    <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between text-xs text-[#F3EFE7]">
                      <span>خط تولید تخصصی با استاندارد ثابت</span>
                      <span className="font-en-sans text-[10px] tracking-widest opacity-80">
                        CENTRAL KITCHEN
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10">
              <BusinessModelDiagram activeProgress={diagramProgress} />
            </div>
          </div>
        </section>

        {/* ============================================================
            SCENE 08 — THE FINAL PRESENTATION (Ensemble + CTA + Footer)
           ============================================================ */}
        <section
          id="scene-08"
          className="relative min-h-screen text-[#F3EFE7] lg:h-[165vh]"
          aria-label="صحنه هشتم: ارائه نهایی"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between px-6 pt-24 pb-8 text-center lg:sticky lg:top-0 lg:h-screen lg:px-14">
            <div className="mx-auto max-w-3xl">
              <p
                dir="ltr"
                className="font-en-sans text-[11px] tracking-[0.25em] uppercase text-[#C8B08A]"
              >
                Premium Private Label Ice Cream Manufacturing.
              </p>
              <h2 className="text-balance mt-3 text-3xl font-semibold leading-tight text-[#F3EFE7] sm:text-5xl">
                «هویت شما، روی هر ظرف.»
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#E8DFD0]/75">
                آماده طراحی نسخه آزمایشی بسته‌بندی اختصاصی و هماهنگی جلسه تست طعم برای کافه شما هستیم.
              </p>

              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-3 rounded-sm bg-[#F3EFE7] px-7 py-3.5 text-sm font-semibold text-[#30251F] transition-colors hover:bg-[#E8DFD0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3EFE7]"
                >
                  <span>شروع همکاری اختصاصی</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Open lower center for 4-Tub Orbiting 3D Ensemble */}
            <div className="h-64 sm:h-72 lg:h-80" aria-hidden="true" />

            {/* Quiet Editorial Footer */}
            <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#F3EFE7]/15 pt-5 text-xs text-[#E8DFD0]/65 sm:flex-row">
              <span dir="ltr" className="font-en-serif tracking-[0.14em] text-[#F3EFE7]/85">
                ATELIER GELATO · PRIVATE LABEL
              </span>
              <span>تمامی طراحی‌های برند کافه‌ها به‌عنوان کانسپت نمایشی ارائه شده‌اند</span>
              <span dir="ltr" className="font-en-sans text-[11px] tabular-nums">
                © 2026 Atelier Gelato
              </span>
            </footer>
          </div>
        </section>
      </main>

      {/* Partnership Inquiry Modal */}
      <PartnershipModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </div>
  );
}
