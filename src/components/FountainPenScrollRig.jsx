import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  { id: '01', label: 'Sellada · Laca & Oro', range: [0, 0.2] },
  { id: '02', label: 'Destapada · Plumín 18K', range: [0.2, 0.48] },
  { id: '03', label: 'Despiece Anatómico', range: [0.48, 0.8] },
  { id: '04', label: 'Calibración Kori', range: [0.8, 1.01] },
];

export default function FountainPenScrollRig() {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const idGoldNib = `${uid}-goldNib`;
  const idGoldHoriz = `${uid}-goldHorizontal`;
  const idLacquer = `${uid}-lacquerBody`;
  const idFeed = `${uid}-eboniteFeed`;
  const idConverter = `${uid}-converterGlass`;
  const idInk = `${uid}-oxbloodInk`;
  const idAura = `${uid}-nibAura`;

  const containerRef = useRef(null);
  const penGroupRef = useRef(null);
  const capRef = useRef(null);
  const nibAssemblyRef = useRef(null);
  const nibGlowRef = useRef(null);
  const converterRef = useRef(null);
  const barrelRef = useRef(null);
  const calloutsRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const [onDarkBg, setOnDarkBg] = useState(false);

  useEffect(() => {
    const vintageEl = document.getElementById('vintage');
    if (!vintageEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnDarkBg(entry.isIntersecting);
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 }
    );
    observer.observe(vintageEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      // Static open-anatomy state for reduced motion users
      gsap.set(capRef.current, { y: -110, opacity: 0.92 });
      gsap.set(barrelRef.current, { y: 95 });
      gsap.set(converterRef.current, { y: 34, opacity: 1 });
      gsap.set(calloutsRef.current, { opacity: 1 });
      setActiveStage(2);
      return;
    }

    const ctx = gsap.context(() => {
      // Subtle ambient float on the whole rig
      gsap.to(penGroupRef.current, {
        y: -8,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.15,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = STAGES.findIndex(
              (s) => p >= s.range[0] && p < s.range[1]
            );
            setActiveStage(idx === -1 ? STAGES.length - 1 : idx);
          },
        },
      });

      // Stage 1 -> 2 (0% - 30%): Uncap & reveal gleaming 18K gold nib
      tl.to(
        capRef.current,
        {
          y: -155,
          rotate: -3,
          transformOrigin: 'center bottom',
          ease: 'power2.inOut',
          duration: 0.3,
        },
        0.08
      )
        .to(
          nibGlowRef.current,
          {
            opacity: 0.95,
            scale: 1.15,
            transformOrigin: 'center center',
            duration: 0.25,
          },
          0.16
        )
        // Stage 2 -> 3 (35% - 68%): Disassemble barrel & reveal converter
        .to(
          barrelRef.current,
          {
            y: 138,
            rotate: 2,
            transformOrigin: 'center top',
            ease: 'power2.inOut',
            duration: 0.32,
          },
          0.36
        )
        .to(
          converterRef.current,
          {
            y: 44,
            opacity: 1,
            ease: 'power2.out',
            duration: 0.28,
          },
          0.42
        )
        .to(
          calloutsRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.2,
          },
          0.48
        )
        // Stage 3 -> 4 (75% - 100%): Graceful partial re-engagement, nib still proud
        .to(
          calloutsRef.current,
          {
            opacity: 0,
            duration: 0.14,
          },
          0.76
        )
        .to(
          converterRef.current,
          {
            y: 0,
            opacity: 0.35,
            duration: 0.2,
          },
          0.78
        )
        .to(
          barrelRef.current,
          {
            y: 0,
            rotate: 0,
            duration: 0.22,
          },
          0.8
        )
        .to(
          capRef.current,
          {
            y: -98,
            rotate: 0,
            duration: 0.2,
          },
          0.82
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Subtle architectural halo behind pen */}
      <div className="absolute w-72 h-72 rounded-full bg-gradient-to-br from-[#C59B43]/15 via-[#E2BE6B]/5 to-transparent blur-3xl" />

      {/* Stage badge */}
      <div className="mb-3 sm:mb-6 flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-[#C59B43]/30 bg-[#F6F2EA]/90 px-2 sm:px-3.5 py-1 sm:py-1.5 backdrop-blur-md shadow-xs max-w-full">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C59B43]" />
        <span className="font-mono text-[8px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#5C564D] truncate">
          <span className="sm:hidden">{STAGES[activeStage]?.id}</span>
          <span className="hidden sm:inline">
            {STAGES[activeStage]?.id} · {STAGES[activeStage]?.label}
          </span>
        </span>
      </div>

      {/* Precision SVG Fountain Pen Assembly */}
      <svg
        viewBox="0 -60 320 690"
        className="w-full max-w-[82px] sm:max-w-[145px] md:max-w-[230px] lg:max-w-[300px] xl:max-w-[330px] h-auto max-h-[72vh] overflow-visible drop-shadow-[0_24px_38px_rgba(20,19,17,0.14)]"
      >
        <defs>
          {/* 18K Gold Nib & Trim Gradient */}
          <linearGradient id={idGoldNib} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2C2" />
            <stop offset="28%" stopColor="#E4BF6B" />
            <stop offset="55%" stopColor="#C59B43" />
            <stop offset="82%" stopColor="#8E6920" />
            <stop offset="100%" stopColor="#F5DC93" />
          </linearGradient>

          <linearGradient id={idGoldHoriz} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B6720" />
            <stop offset="25%" stopColor="#E9C87B" />
            <stop offset="50%" stopColor="#FFF3CA" />
            <stop offset="75%" stopColor="#C59B43" />
            <stop offset="100%" stopColor="#7A5718" />
          </linearGradient>

          {/* Deep Obsidian / Ivory Lacquer Barrel */}
          <linearGradient id={idLacquer} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0E0D0C" />
            <stop offset="22%" stopColor="#2A2723" />
            <stop offset="40%" stopColor="#45403A" />
            <stop offset="58%" stopColor="#1A1816" />
            <stop offset="100%" stopColor="#0B0A09" />
          </linearGradient>

          {/* Ebonite Feed */}
          <linearGradient id={idFeed} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A1817" />
            <stop offset="50%" stopColor="#322F2C" />
            <stop offset="100%" stopColor="#121110" />
          </linearGradient>

          {/* Translucent Converter Glass */}
          <linearGradient id={idConverter} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="100%" stopColor="rgba(200,192,180,0.25)" />
          </linearGradient>

          {/* Oxblood Ink inside converter */}
          <linearGradient id={idInk} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8A2E37" />
            <stop offset="100%" stopColor="#461318" />
          </linearGradient>

          {/* Radial Glow behind 18K Nib */}
          <radialGradient id={idAura} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E2BE6B" stopOpacity="0.48" />
            <stop offset="60%" stopColor="#C59B43" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#C59B43" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g ref={penGroupRef} transform="translate(0, 12)">
          {/* Nib Golden Aura */}
          <circle
            ref={nibGlowRef}
            cx="160"
            cy="195"
            r="72"
            fill={`url(#${idAura})`}
            opacity="0"
          />

          {/* 1. CONVERTER (Hidden inside barrel until disassembled) */}
          <g ref={converterRef} opacity="0">
            {/* Converter brass collar */}
            <rect
              x="148"
              y="290"
              width="24"
              height="12"
              rx="2"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Translucent ink reservoir */}
            <rect
              x="149"
              y="302"
              width="22"
              height="92"
              rx="3"
              fill={`url(#${idConverter})`}
              stroke="#C59B43"
              strokeWidth="0.8"
            />
            {/* Ink level */}
            <rect
              x="151"
              y="328"
              width="18"
              height="62"
              rx="2"
              fill={`url(#${idInk})`}
              opacity="0.88"
            />
            {/* Piston rod */}
            <rect
              x="158.5"
              y="305"
              width="3"
              height="26"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Golden twist knob */}
            <rect
              x="150"
              y="394"
              width="20"
              height="22"
              rx="3"
              fill={`url(#${idGoldHoriz})`}
            />
            <line
              x1="154"
              y1="398"
              x2="154"
              y2="412"
              stroke="#7A5718"
              strokeWidth="1"
            />
            <line
              x1="160"
              y1="398"
              x2="160"
              y2="412"
              stroke="#7A5718"
              strokeWidth="1"
            />
            <line
              x1="166"
              y1="398"
              x2="166"
              y2="412"
              stroke="#7A5718"
              strokeWidth="1"
            />
          </g>

          {/* 2. NIB, FEED & GRIP SECTION (Core anchor) */}
          <g ref={nibAssemblyRef}>
            {/* Ebonite feed fins behind nib */}
            <path
              d="M150 226 L152 178 Q160 166 168 178 L170 226 Z"
              fill={`url(#${idFeed})`}
            />
            {[190, 196, 202, 208, 214, 220].map((yPos) => (
              <line
                key={yPos}
                x1="151"
                y1={yPos}
                x2="169"
                y2={yPos}
                stroke="#090807"
                strokeWidth="1.2"
              />
            ))}

            {/* 18K Gold Nib */}
            <path
              d="M160 132
                 C164 148, 174 166, 176 184
                 L171 226
                 L149 226
                 L144 184
                 C146 166, 156 148, 160 132 Z"
              fill={`url(#${idGoldNib})`}
              stroke="#7A5718"
              strokeWidth="0.7"
            />
            {/* Nib Slit */}
            <line
              x1="160"
              y1="133"
              x2="160"
              y2="177"
              stroke="#4A3510"
              strokeWidth="1.1"
            />
            {/* Breather Hole */}
            <circle cx="160" cy="179" r="2.6" fill="#2A2012" />
            {/* Iridium Tip */}
            <circle cx="160" cy="133" r="1.9" fill="#EAE6DF" />
            {/* Nib Scrollwork Engraving */}
            <path
              d="M151 186 Q155 196 153 212 M169 186 Q165 196 167 212"
              fill="none"
              stroke="#8A641D"
              strokeWidth="0.9"
              opacity="0.8"
            />
            <text
              x="160"
              y="206"
              textAnchor="middle"
              fill="#6E4E14"
              fontSize="7"
              fontFamily="Georgia, serif"
              fontWeight="600"
              letterSpacing="0.8"
            >
              18K
            </text>

            {/* Grip Section Collar Ring */}
            <rect
              x="143"
              y="224"
              width="34"
              height="6"
              rx="1.5"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Ergonomic Grip Section */}
            <path
              d="M144 230
                 Q147 262 143 292
                 L177 292
                 Q173 262 176 230 Z"
              fill={`url(#${idLacquer})`}
            />
            {/* Section Threads */}
            <rect
              x="145"
              y="292"
              width="30"
              height="10"
              fill={`url(#${idGoldHoriz})`}
            />
            <line
              x1="145"
              y1="295"
              x2="175"
              y2="295"
              stroke="#7A5718"
              strokeWidth="0.8"
            />
            <line
              x1="145"
              y1="299"
              x2="175"
              y2="299"
              stroke="#7A5718"
              strokeWidth="0.8"
            />
          </g>

          {/* 3. BARREL (Unscrews downward) */}
          <g ref={barrelRef}>
            {/* Barrel top gold trim ring */}
            <rect
              x="141"
              y="292"
              width="38"
              height="6"
              rx="1.5"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Main Lacquer Barrel */}
            <path
              d="M141 298
                 L179 298
                 L176 472
                 Q175 496 160 502
                 Q145 496 144 472 Z"
              fill={`url(#${idLacquer})`}
            />
            {/* Subtle specular reflection along barrel */}
            <path
              d="M151 304 L152 475"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* End finial gold ring & jewel */}
            <rect
              x="146"
              y="476"
              width="28"
              height="4"
              rx="1"
              fill={`url(#${idGoldHoriz})`}
            />
            <ellipse
              cx="160"
              cy="498"
              rx="9"
              ry="4.5"
              fill={`url(#${idGoldHoriz})`}
            />
          </g>

          {/* 4. CAP (Covers nib in stage 1, lifts upward on scroll) */}
          <g ref={capRef}>
            {/* Cap Finial Crown */}
            <path
              d="M144 108
                 Q160 94 176 108
                 L181 124
                 L139 124 Z"
              fill={`url(#${idLacquer})`}
            />
            <ellipse
              cx="160"
              cy="104"
              rx="11"
              ry="4"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Cap Main Cylinder */}
            <path
              d="M139 124
                 L181 124
                 L183 282
                 L137 282 Z"
              fill={`url(#${idLacquer})`}
            />
            {/* Cap Specular Highlight */}
            <line
              x1="149"
              y1="130"
              x2="148"
              y2="276"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Double Gold Cap Band */}
            <rect
              x="136.5"
              y="272"
              width="47"
              height="3"
              rx="1"
              fill={`url(#${idGoldHoriz})`}
            />
            <rect
              x="136"
              y="278"
              width="48"
              height="10"
              rx="1.5"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Engraved KORI on cap band */}
            <text
              x="160"
              y="285.5"
              textAnchor="middle"
              fill="#4A3510"
              fontSize="6"
              fontFamily="Georgia, serif"
              fontWeight="700"
              letterSpacing="1.6"
            >
              KORI
            </text>
            {/* Classic Ball-End Gold Clip */}
            <path
              d="M156 108
                 L164 108
                 L163 228
                 C163 233 165 236 160 239
                 C155 236 157 233 157 228 Z"
              fill={`url(#${idGoldNib})`}
              stroke="#6E4E14"
              strokeWidth="0.5"
            />
            <circle cx="160" cy="237" r="4.5" fill={`url(#${idGoldNib})`} />
          </g>

          {/* 5. TECHNICAL CALLOUTS (Visible during Stage 3 Disassembly on >=640px) */}
          <g ref={calloutsRef} opacity="0" className="hidden sm:block">
            {/* Capuchón */}
            <line
              x1="186"
              y1="55"
              x2="225"
              y2="55"
              stroke="#C59B43"
              strokeWidth="0.9"
            />
            <circle cx="186" cy="55" r="2" fill="#C59B43" />
            <text
              x="230"
              y="58"
              fill={onDarkBg ? '#F6F2EA' : '#141311'}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1"
            >
              CAPUCHÓN
            </text>

            {/* Plumín 18K */}
            <line
              x1="176"
              y1="168"
              x2="225"
              y2="168"
              stroke="#C59B43"
              strokeWidth="0.9"
            />
            <circle cx="176" cy="168" r="2" fill="#C59B43" />
            <text
              x="230"
              y="171"
              fill={onDarkBg ? '#E2BE6B' : '#141311'}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1"
            >
              PLUMÍN 18K
            </text>

            {/* Alimentador */}
            <line
              x1="172"
              y1="205"
              x2="225"
              y2="205"
              stroke="#C59B43"
              strokeWidth="0.9"
            />
            <circle cx="172" cy="205" r="2" fill="#C59B43" />
            <text
              x="230"
              y="208"
              fill={onDarkBg ? '#C9C1B4' : '#5C564D'}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.8"
            >
              ALIMENTADOR
            </text>

            {/* Convertidor */}
            <line
              x1="175"
              y1="388"
              x2="225"
              y2="388"
              stroke="#C59B43"
              strokeWidth="0.9"
            />
            <circle cx="175" cy="388" r="2" fill="#C59B43" />
            <text
              x="230"
              y="391"
              fill={onDarkBg ? '#E2BE6B' : '#6B242B'}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.8"
            >
              CONVERTIDOR
            </text>

            {/* Barril */}
            <line
              x1="181"
              y1="525"
              x2="225"
              y2="525"
              stroke="#C59B43"
              strokeWidth="0.9"
            />
            <circle cx="181" cy="525" r="2" fill="#C59B43" />
            <text
              x="230"
              y="528"
              fill={onDarkBg ? '#F6F2EA' : '#141311'}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1"
            >
              BARRIL
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
