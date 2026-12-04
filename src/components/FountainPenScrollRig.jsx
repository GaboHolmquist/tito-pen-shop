import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FountainPenScrollRig({ view = 'home' }) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const idGoldNib = `${uid}-goldNib`;
  const idGoldHoriz = `${uid}-goldHorizontal`;
  const idDemoGlass = `${uid}-demoGlass`;
  const idDemoRim = `${uid}-demoRim`;
  const idFeed = `${uid}-eboniteFeed`;
  const idConverter = `${uid}-converterGlass`;
  const idInk = `${uid}-oxbloodInk`;
  const idAura = `${uid}-nibAura`;
  const idSoftPen = `${uid}-softPen`;

  const containerRef = useRef(null);
  const penGroupRef = useRef(null);
  const capRef = useRef(null);
  const nibAssemblyRef = useRef(null);
  const nibGlowRef = useRef(null);
  const converterRef = useRef(null);
  const barrelRef = useRef(null);
  const vintageGlowRef = useRef(null);
  const vintageSparkleRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      // Static open-anatomy state for reduced motion users
      gsap.set(capRef.current, { y: -110, opacity: 0.92 });
      gsap.set(barrelRef.current, { y: 95 });
      gsap.set(converterRef.current, { y: 34, opacity: 1 });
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

      const coleccionEl = document.getElementById('coleccion');
      const anatomiaEl = document.getElementById('anatomia');
      const vintageEl = document.getElementById('vintage');

      if (coleccionEl && anatomiaEl && vintageEl) {
        // 0 -> 01: Closed at top; uncaps as #coleccion approaches top bar
        const capTl = gsap.timeline({
          scrollTrigger: {
            trigger: coleccionEl,
            start: 'top 460px',
            end: 'top 100px',
            scrub: 1.8,
          },
        });
        capTl
          .to(
            capRef.current,
            {
              y: -145,
              rotate: -3,
              transformOrigin: 'center bottom',
              ease: 'power3.inOut',
            },
            0
          )
          .to(
            nibGlowRef.current,
            {
              opacity: 0.95,
              scale: 1.15,
              transformOrigin: 'center center',
              ease: 'sine.inOut',
            },
            0.2
          );

        // 01 -> 02: Opens early so by the time #anatomia (02 · Taller) reaches top bar, converter is already open
        const barrelTl = gsap.timeline({
          scrollTrigger: {
            trigger: anatomiaEl,
            start: 'top 560px',
            end: 'top 140px',
            scrub: 1.8,
          },
        });
        barrelTl
          .to(
            barrelRef.current,
            {
              y: 132,
              rotate: 2,
              transformOrigin: 'center top',
              ease: 'power3.inOut',
            },
            0
          )
          .to(
            converterRef.current,
            {
              y: 44,
              opacity: 1,
              ease: 'sine.inOut',
            },
            0.12
          );

        // 02 -> 03: Closes later (once #vintage is close to top bar) & emits golden vintage gleam
        const vintageCloseTl = gsap.timeline({
          scrollTrigger: {
            trigger: vintageEl,
            start: 'top 260px',
            end: 'top 72px',
            scrub: 1.6,
          },
        });
        vintageCloseTl
          .to(
            capRef.current,
            {
              y: 0,
              rotate: 0,
              ease: 'power3.inOut',
              immediateRender: false,
            },
            0
          )
          .to(
            nibGlowRef.current,
            {
              opacity: 0,
              scale: 1,
              ease: 'sine.inOut',
              immediateRender: false,
            },
            0.08
          )
          .to(
            converterRef.current,
            {
              y: 0,
              opacity: 0.92,
              ease: 'power3.inOut',
              immediateRender: false,
            },
            0.08
          )
          .to(
            barrelRef.current,
            {
              y: 0,
              rotate: 0,
              ease: 'power3.inOut',
              immediateRender: false,
            },
            0.08
          )
          .to(
            vintageGlowRef.current,
            {
              opacity: 1,
              scale: 1.25,
              transformOrigin: 'center center',
              ease: 'sine.out',
              immediateRender: false,
            },
            0.35
          )
          .to(
            vintageSparkleRef.current,
            {
              opacity: 1,
              scale: 1.08,
              rotate: 12,
              transformOrigin: 'center center',
              ease: 'sine.out',
              immediateRender: false,
            },
            0.4
          );
      } else {
        // Fallback for Catalog view (#productos)
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.15,
          },
        });
        tl.to(
          capRef.current,
          {
            y: -145,
            rotate: -3,
            transformOrigin: 'center bottom',
            ease: 'power2.inOut',
            duration: 0.35,
          },
          0.05
        )
          .to(
            nibGlowRef.current,
            {
              opacity: 0.95,
              scale: 1.15,
              transformOrigin: 'center center',
              duration: 0.3,
            },
            0.15
          )
          .to(
            barrelRef.current,
            {
              y: 132,
              rotate: 2,
              transformOrigin: 'center top',
              ease: 'power2.inOut',
              duration: 0.4,
            },
            0.45
          )
          .to(
            converterRef.current,
            {
              y: 44,
              opacity: 1,
              ease: 'power2.out',
              duration: 0.35,
            },
            0.5
          );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [view]);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Subtle architectural halo + soft grounded paper shadow behind pen */}
      <div className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-br from-[#C59B43]/15 via-[#E2BE6B]/5 to-transparent blur-3xl" />
      <div className="absolute w-14 sm:w-20 h-[56vh] rounded-full bg-[#141311]/12 blur-2xl translate-x-3 translate-y-4" />

      {/* Precision SVG Fountain Pen Assembly (tight viewBox centered on pen) */}
      <svg
        viewBox="112 -52 96 680"
        className="h-[74vh] sm:h-[80vh] w-auto max-w-full overflow-visible drop-shadow-[8px_18px_18px_rgba(20,19,17,0.26)]"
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

          {/* Crystal Clear Demonstrator Acrylic Body & Cap */}
          <linearGradient id={idDemoGlass} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(180,172,160,0.34)" />
            <stop offset="16%" stopColor="rgba(255,255,255,0.48)" />
            <stop offset="38%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="68%" stopColor="rgba(235,230,222,0.16)" />
            <stop offset="88%" stopColor="rgba(255,255,255,0.38)" />
            <stop offset="100%" stopColor="rgba(170,162,150,0.36)" />
          </linearGradient>

          <linearGradient id={idDemoRim} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(120,112,102,0.55)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="100%" stopColor="rgba(120,112,102,0.55)" />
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

          {/* Subtle optical edge softening + natural cast shadow */}
          <filter id={idSoftPen} x="-25%" y="-10%" width="150%" height="120%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.35" result="soft" />
            <feDropShadow
              dx="3"
              dy="6"
              stdDeviation="4.5"
              floodColor="#141311"
              floodOpacity="0.28"
            />
          </filter>
        </defs>

        <g ref={penGroupRef} transform="translate(0, 12)" filter={`url(#${idSoftPen})`}>
          {/* Vintage Golden Aura (Section 03) */}
          <ellipse
            ref={vintageGlowRef}
            cx="160"
            cy="295"
            rx="78"
            ry="195"
            fill={`url(#${idAura})`}
            opacity="0"
          />

          {/* Vintage Golden Star Sparkles (Section 03) */}
          <g ref={vintageSparkleRef} opacity="0">
            {/* Top-left 4-point star */}
            <path
              d="M124 138 Q126 150 138 152 Q126 154 124 166 Q122 154 110 152 Q122 150 124 138 Z"
              fill="#FFE9A3"
            />
            {/* Right-center 4-point star */}
            <path
              d="M196 270 Q198 280 208 282 Q198 284 196 294 Q194 284 184 282 Q194 280 196 270 Z"
              fill="#E2BE6B"
            />
            {/* Bottom-left small star */}
            <path
              d="M128 430 Q129.5 437 136 438.5 Q129.5 440 128 447 Q126.5 440 120 438.5 Q126.5 437 128 430 Z"
              fill="#FFF2C2"
            />
          </g>

          {/* Nib Golden Aura */}
          <circle
            ref={nibGlowRef}
            cx="160"
            cy="195"
            r="72"
            fill={`url(#${idAura})`}
            opacity="0"
          />

          {/* 1. CONVERTER / CARTRIDGE (Always visible through transparent demonstrator barrel!) */}
          <g ref={converterRef} opacity="0.92">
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
            {/* Ergonomic Grip Section (Transparent Demonstrator) */}
            <path
              d="M144 230
                 Q147 262 143 292
                 L177 292
                 Q173 262 176 230 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.9"
            />
            {/* Internal feed stem visible through clear grip */}
            <rect
              x="156.5"
              y="230"
              width="7"
              height="62"
              rx="2"
              fill="rgba(30,28,26,0.78)"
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

          {/* 3. BARREL (Transparent Demonstrator — reveals converter & ink inside!) */}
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
            {/* Main Crystal-Clear Barrel */}
            <path
              d="M141 298
                 L179 298
                 L176 472
                 Q175 496 160 502
                 Q145 496 144 472 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="1"
            />
            {/* Subtle glass wall thickness lines */}
            <path
              d="M144.5 302 L147 470 M175.5 302 L173 470"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="0.8"
              fill="none"
            />
            {/* Specular glass reflection along barrel */}
            <path
              d="M149 304 L150 475"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="2.2"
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

          {/* 4. CAP (Transparent Demonstrator — shows 18K gold nib underneath!) */}
          <g ref={capRef}>
            {/* Cap Finial Crown */}
            <path
              d="M144 108
                 Q160 94 176 108
                 L181 124
                 L139 124 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.9"
            />
            <ellipse
              cx="160"
              cy="104"
              rx="11"
              ry="4"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Cap Main Crystal-Clear Cylinder */}
            <path
              d="M139 124
                 L181 124
                 L183 282
                 L137 282 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="1"
            />
            {/* Inner cap sleeve (authentic demonstrator detail around nib) */}
            <path
              d="M145 128 L175 128 L176 226 L144 226 Z"
              fill="rgba(255,255,255,0.14)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.6"
            />
            {/* Cap Specular Glass Highlight */}
            <line
              x1="147"
              y1="130"
              x2="146"
              y2="274"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth="2.4"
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
        </g>
      </svg>
    </div>
  );
}
