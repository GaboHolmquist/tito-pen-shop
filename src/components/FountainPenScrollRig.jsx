import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FountainPenScrollRig({ view = 'home' }) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const idGoldNib = `${uid}-goldNib`;
  const idSilverNib = `${uid}-silverNib`;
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
        // Single deterministic master timeline so scrolling up/down at any speed never desyncs y/rotate
        const getEndScroll = () =>
          Math.max(300, vintageEl.offsetTop - 72);

        const masterTl = gsap.timeline({
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: () => `+=${getEndScroll()}`,
            scrub: 1.4,
            invalidateOnRefresh: true,
          },
        });

        const total = getEndScroll();
        const pCol = Math.min(0.45, Math.max(0.15, (coleccionEl.offsetTop - 72) / total));
        const pAna = Math.min(0.78, Math.max(pCol + 0.15, (anatomiaEl.offsetTop - 72) / total));

        // Explicit starting state at scroll = 0
        gsap.set(capRef.current, { y: 0, rotate: 0, transformOrigin: 'center bottom' });
        gsap.set(barrelRef.current, { y: 0, rotate: 0, transformOrigin: 'center top' });
        gsap.set(converterRef.current, { y: 0 });
        gsap.set(nibGlowRef.current, { opacity: 0, scale: 1, transformOrigin: 'center center' });
        gsap.set(vintageGlowRef.current, { opacity: 0, scale: 1, transformOrigin: 'center center' });
        gsap.set(vintageSparkleRef.current, { opacity: 0, scale: 0.9, rotate: 0, transformOrigin: 'center center' });

        // Phase 1 (0 -> pCol): Uncap smoothly as #coleccion reaches the top bar
        masterTl
          .to(
            capRef.current,
            { y: -145, rotate: -3.5, ease: 'power2.inOut', duration: pCol * 0.85 },
            pCol * 0.1
          )
          .to(
            nibGlowRef.current,
            { opacity: 0.95, scale: 1.15, ease: 'sine.inOut', duration: pCol * 0.6 },
            pCol * 0.35
          );

        // Phase 2 (pCol -> pAna): Barrel tilts open & converter detaches cleanly by the time #anatomia reaches top bar
        const phase2Start = pCol + (pAna - pCol) * 0.15;
        const phase2Dur = (pAna - pCol) * 0.75;
        masterTl
          .to(
            barrelRef.current,
            { y: 136, rotate: 2.5, ease: 'power2.inOut', duration: phase2Dur },
            phase2Start
          )
          .to(
            converterRef.current,
            { y: 26, ease: 'sine.inOut', duration: phase2Dur * 0.85 },
            phase2Start + phase2Dur * 0.1
          );

        // Phase 3 (pAna -> 1.0): Converter seats back into grip FIRST, then cap & barrel close + vintage golden gleam
        const phase3Start = Math.max(pAna + 0.04, 1 - (1 - pAna) * 0.82);
        const phase3Dur = 1 - phase3Start;
        masterTl
          .to(
            converterRef.current,
            { y: 0, ease: 'power2.inOut', duration: phase3Dur * 0.45 },
            phase3Start
          )
          .to(
            capRef.current,
            { y: 0, rotate: 0, ease: 'power2.inOut', duration: phase3Dur * 0.65 },
            phase3Start + phase3Dur * 0.1
          )
          .to(
            nibGlowRef.current,
            { opacity: 0, scale: 1, ease: 'sine.inOut', duration: phase3Dur * 0.5 },
            phase3Start + phase3Dur * 0.1
          )
          .to(
            barrelRef.current,
            { y: 0, rotate: 0, ease: 'power2.inOut', duration: phase3Dur * 0.68 },
            phase3Start + phase3Dur * 0.18
          )
          .to(
            vintageGlowRef.current,
            { opacity: 1, scale: 1.25, ease: 'sine.out', duration: phase3Dur * 0.5 },
            phase3Start + phase3Dur * 0.48
          )
          .to(
            vintageSparkleRef.current,
            { opacity: 1, scale: 1.08, rotate: 12, ease: 'sine.out', duration: phase3Dur * 0.45 },
            phase3Start + phase3Dur * 0.55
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

      {/* Precision SVG Fountain Pen Assembly (consistent fixed width on mobile regardless of aspect ratio, larger on PC) */}
      <svg
        viewBox="112 -52 96 680"
        className="w-[78px] md:w-[118px] lg:w-[140px] h-auto max-h-[80vh] overflow-visible drop-shadow-[8px_18px_18px_rgba(20,19,17,0.26)]"
      >
        <defs>
          {/* Champagne Gold Nib & Trim Gradient (matched to converter gold) */}
          <linearGradient id={idGoldNib} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B6720" />
            <stop offset="22%" stopColor="#E9C87B" />
            <stop offset="48%" stopColor="#FFF5D4" />
            <stop offset="76%" stopColor="#C89E46" />
            <stop offset="100%" stopColor="#7A5718" />
          </linearGradient>

          {/* Rhodium / Silver Two-Tone Inner Nib Shield */}
          <linearGradient id={idSilverNib} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D8D6D0" />
            <stop offset="45%" stopColor="#F7F6F2" />
            <stop offset="75%" stopColor="#E3E1DB" />
            <stop offset="100%" stopColor="#C2BFB8" />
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

        <g ref={penGroupRef} transform="translate(0, 12)">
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

          {/* 1. JINHAO 9019 GIANT SCREW-IN CONVERTER (Always screwed flush into grip with zero gap) */}
          <g ref={converterRef} style={{ opacity: 0.96 }}>
            {/* Top clear threaded collar seated directly inside grip */}
            <rect
              x="148"
              y="286"
              width="24"
              height="16"
              rx="2"
              fill={`url(#${idConverter})`}
              stroke="rgba(160,152,140,0.65)"
              strokeWidth="0.8"
            />
            {[290, 293, 296, 299].map((yPos) => (
              <line
                key={yPos}
                x1="148"
                y1={yPos}
                x2="172"
                y2={yPos}
                stroke="rgba(140,132,120,0.55)"
                strokeWidth="0.7"
              />
            ))}

            {/* Clear high-capacity ink reservoir */}
            <rect
              x="147"
              y="302"
              width="26"
              height="74"
              rx="2"
              fill={`url(#${idConverter})`}
              stroke="rgba(150,142,130,0.55)"
              strokeWidth="0.9"
            />
            {/* Ink inside reservoir */}
            <rect
              x="149"
              y="324"
              width="22"
              height="48"
              rx="1.5"
              fill={`url(#${idInk})`}
              opacity="0.84"
            />
            {/* Black rubber piston seal */}
            <rect
              x="147.5"
              y="372"
              width="25"
              height="8"
              rx="1.5"
              fill="#1E1C1A"
            />
            {/* Wide champagne-gold piston collar */}
            <rect
              x="146.5"
              y="380"
              width="27"
              height="24"
              rx="2"
              fill={`url(#${idGoldHoriz})`}
              stroke="#7A5718"
              strokeWidth="0.5"
            />
            {/* Black o-ring spacer */}
            <rect x="150" y="404" width="20" height="4" fill="#1E1C1A" />
            {/* Shorter slender champagne-gold shaft so knob stays well inside barrel */}
            <rect
              x="151.5"
              y="408"
              width="17"
              height="24"
              rx="2"
              fill={`url(#${idGoldHoriz})`}
            />
            {/* Bottom knurled twist knob (ends at y=446, plenty of clearance inside 502 barrel) */}
            <rect
              x="150"
              y="432"
              width="20"
              height="14"
              rx="2.5"
              fill={`url(#${idGoldHoriz})`}
              stroke="#7A5718"
              strokeWidth="0.5"
            />
            {[153, 156, 159, 162, 165, 167].map((xPos) => (
              <line
                key={xPos}
                x1={xPos}
                y1="434"
                x2={xPos}
                y2="444"
                stroke="#6E4E14"
                strokeWidth="0.8"
              />
            ))}
          </g>

          {/* 2. JINHAO 9019 #8 TWO-TONE NIB, BLACK RIBBED HOUSING & CLEAR GRIP */}
          <g ref={nibAssemblyRef}>
            {/* Compact Pilot-proportioned Gold Nib (5% narrower, 5% taller, anchored at grip y=224) */}
            <g transform="translate(160, 224) scale(0.95, 1.05) translate(-160, -224)">
              {/* Ebonite feed behind nib */}
              <path
                d="M150 224 L152 184 Q160 172 168 184 L170 224 Z"
                fill={`url(#${idFeed})`}
              />

            {/* Main Gold Nib Body (compact ~68px height, graceful Pilot concave tines & soft shoulders) */}
            <path
              d="M160 154
                 C162.5 164, 169.5 175, 175.5 183
                 Q177.5 186, 175.5 191
                 L170.5 224
                 L149.5 224
                 L144.5 191
                 Q142.5 186, 144.5 183
                 C150.5 175, 157.5 164, 160 154 Z"
              fill={`url(#${idGoldNib})`}
              stroke="#8F671B"
              strokeWidth="0.95"
              strokeLinejoin="round"
            />
            {/* Subtle 3D gold bevel shading on left wing & shoulder (matching drawing) */}
            <path
              d="M144.5 185 Q143.5 188, 145.5 192 L150 223 L152.5 223 L148 190 Q146.5 186, 144.5 185 Z"
              fill="#9E7322"
              opacity="0.45"
            />
            <path
              d="M175.5 185 Q176.5 188, 174.5 192 L170 223 L167.5 223 L172 190 Q173.5 186, 175.5 185 Z"
              fill="#B3872E"
              opacity="0.35"
            />
            {/* Inner Pilot-style engraved border line */}
            <path
              d="M160 169
                 L171.5 186
                 L167.5 219
                 L160 221.5
                 L152.5 219
                 L148.5 186
                 Z"
              fill="none"
              stroke="#8A6218"
              strokeWidth="0.7"
              opacity="0.9"
            />
            {/* Wavy Pilot scrollwork along left & right inner edges */}
            <path
              d="M153.5 180 Q156 184, 153 188 Q150 192, 153 196 Q156 200, 153 205 Q150.5 210, 153.5 215
                 M166.5 180 Q164 184, 167 188 Q170 192, 167 196 Q164 200, 167 205 Q169.5 210, 166.5 215"
              fill="none"
              stroke="#8A6218"
              strokeWidth="0.75"
              strokeLinecap="round"
              opacity="0.88"
            />
            {/* Fine Nib Slit */}
            <line
              x1="160"
              y1="155"
              x2="160"
              y2="184"
              stroke="#5C3F0E"
              strokeWidth="0.95"
            />
            {/* Round Breather Hole */}
            <circle cx="160" cy="185.5" r="2" fill="#6E4C12" />
            {/* Iridium Tipping */}
            <circle cx="160" cy="155" r="1.4" fill="#F2EFE9" />
            {/* Stamp */}
            <text
              x="160"
              y="198"
              textAnchor="middle"
              fill="#6E4C12"
              fontSize="4.8"
              fontFamily="Georgia, serif"
              fontWeight="700"
              letterSpacing="0.7"
              textRendering="geometricPrecision"
            >
              18K
            </text>
            <text
              x="160"
              y="206"
              textAnchor="middle"
              fill="#7A5616"
              fontSize="3.8"
              fontFamily="Georgia, serif"
              fontWeight="600"
              letterSpacing="0.5"
              textRendering="geometricPrecision"
            >
              &lt;EF&gt;
            </text>
            </g>

            {/* Black nib housing inside transparent grip: smooth top half, threaded bottom half */}
            <path
              d="M148 224 L172 224 L170 278 L150 278 Z"
              fill="#1E1C1A"
            />
            {[252, 257, 262, 267, 272, 276].map((yPos) => (
              <line
                key={yPos}
                x1="149"
                y1={yPos}
                x2="171"
                y2={yPos}
                stroke="#0D0C0B"
                strokeWidth="1.4"
              />
            ))}

            {/* Ergonomic Transparent Grip Section with clean clear top lip */}
            <rect
              x="141"
              y="222"
              width="38"
              height="4"
              rx="1.5"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.8"
            />
            <path
              d="M142 226
                 Q145 254 142 280
                 L178 280
                 Q175 254 178 226 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.9"
            />
            {/* Gold collar ring integrated at base of grip section */}
            <rect
              x="142"
              y="280"
              width="36"
              height="8"
              rx="1"
              fill={`url(#${idGoldHoriz})`}
              stroke="#7A5718"
              strokeWidth="0.4"
            />
            {/* Clear Section Threads */}
            <rect
              x="144"
              y="288"
              width="32"
              height="8"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.7"
            />
            {[290.5, 293.5].map((yPos) => (
              <line
                key={yPos}
                x1="144"
                y1={yPos}
                x2="176"
                y2={yPos}
                stroke="rgba(160,152,140,0.65)"
                strokeWidth="0.8"
              />
            ))}
          </g>

          {/* 3. TORPEDO CLEAR BARREL (Jinhao 9019 Cigar Shape) */}
          <g ref={barrelRef}>
            {/* Clear Torpedo Barrel */}
            <path
              d="M139 293
                 L181 293
                 L179 448
                 Q177 492 160 502
                 Q143 492 141 448 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="1"
            />
            {/* Glass wall refraction lines */}
            <path
              d="M143.5 297 L145.5 448 Q147 482 160 494 M176.5 297 L174.5 448 Q173 482 160 494"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="0.9"
              fill="none"
            />
            {/* Specular glass reflection along barrel */}
            <path
              d="M148 301 L149.5 452"
              stroke="rgba(255,255,255,0.58)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>

          {/* 4. TORPEDO CLEAR CAP (Seated flush at y=294 when closed + Triangular Jinhao Clip) */}
          <g ref={capRef}>
            {/* Parabolic Torpedo Clear Cap */}
            <path
              d="M136 286
                 L138 158
                 Q139 102 160 94
                 Q181 102 182 158
                 L184 286 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="1"
            />
            {/* Inner cap sleeve & top dome threads */}
            <path
              d="M144 134 L176 134 L177 230 L143 230 Z"
              fill="rgba(255,255,255,0.12)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.6"
            />
            <rect
              x="154"
              y="104"
              width="12"
              height="12"
              rx="2"
              fill="rgba(200,175,120,0.45)"
            />
            {/* Cap Specular Glass Highlight */}
            <path
              d="M145 140 L144 278"
              stroke="rgba(255,255,255,0.62)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Single Bottom Gold Cap Band seated flush against barrel */}
            <rect
              x="135.5"
              y="284.5"
              width="49"
              height="9.5"
              rx="1.5"
              fill={`url(#${idGoldHoriz})`}
              stroke="#7A5718"
              strokeWidth="0.4"
            />
            <text
              x="160"
              y="291.5"
              textAnchor="middle"
              fill="#4A3510"
              fontSize="6"
              fontFamily="Georgia, serif"
              fontWeight="700"
              letterSpacing="1.6"
              textRendering="geometricPrecision"
            >
              KORI
            </text>
            {/* Jinhao 9019 Triangular Tapered Gold Clip + Ball End */}
            <polygon
              points="152.5,118 167.5,118 162,222 158,222"
              fill={`url(#${idGoldNib})`}
              stroke="#6E4E14"
              strokeWidth="0.5"
              strokeLinejoin="round"
            />
            {/* Subtle center bevel highlight on triangular clip */}
            <line
              x1="160"
              y1="120"
              x2="160"
              y2="220"
              stroke="rgba(255,245,210,0.55)"
              strokeWidth="1.1"
            />
            <circle
              cx="160"
              cy="226"
              r="5"
              fill={`url(#${idGoldNib})`}
              stroke="#6E4E14"
              strokeWidth="0.5"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
