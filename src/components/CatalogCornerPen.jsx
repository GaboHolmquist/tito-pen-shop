import { useId } from 'react';
import { motion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

export default function CatalogCornerPen() {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const idGoldNib = `${uid}-goldNib`;
  const idGoldHoriz = `${uid}-goldHorizontal`;
  const idDemoGlass = `${uid}-demoGlass`;
  const idDemoRim = `${uid}-demoRim`;
  const idFeed = `${uid}-eboniteFeed`;
  const idConverter = `${uid}-converterGlass`;
  const idInk = `${uid}-oxbloodInk`;

  // Subtle scroll-velocity spring: nudges gently down/up while scrolling, settles back to center (0) on stop
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const rawNudge = useTransform(scrollVelocity, [-1800, 0, 1800], [-14, 0, 14]);
  const smoothNudge = useSpring(rawNudge, { stiffness: 160, damping: 24, mass: 0.6 });

  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      {/* Shared SVG Defs (matched to Jinhao 9019 Demonstrator) */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={idGoldNib} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B6720" />
            <stop offset="22%" stopColor="#E9C87B" />
            <stop offset="48%" stopColor="#FFF5D4" />
            <stop offset="76%" stopColor="#C89E46" />
            <stop offset="100%" stopColor="#7A5718" />
          </linearGradient>

          <linearGradient id={idGoldHoriz} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B6720" />
            <stop offset="25%" stopColor="#E9C87B" />
            <stop offset="50%" stopColor="#FFF3CA" />
            <stop offset="75%" stopColor="#C59B43" />
            <stop offset="100%" stopColor="#7A5718" />
          </linearGradient>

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

          <linearGradient id={idFeed} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A1817" />
            <stop offset="50%" stopColor="#322F2C" />
            <stop offset="100%" stopColor="#121110" />
          </linearGradient>

          <linearGradient id={idConverter} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="100%" stopColor="rgba(200,192,180,0.25)" />
          </linearGradient>

          <linearGradient id={idInk} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8A2E37" />
            <stop offset="100%" stopColor="#461318" />
          </linearGradient>
        </defs>
      </svg>

      {/* TOP-RIGHT FLOATING TRANSPARENT TORPEDO CAP (gentler tilt, tucked slightly outward) */}
      <motion.div
        style={{ y: smoothNudge }}
        className="fixed top-[62px] -right-4 sm:-right-2 z-30 w-20 sm:w-24 md:w-28 drop-shadow-[6px_14px_16px_rgba(20,19,17,0.22)]"
      >
        <svg
          viewBox="120 88 80 212"
          className="w-full h-auto -rotate-[22deg] origin-center overflow-visible blur-[0.25px]"
        >
          {/* Parabolic Torpedo Clear Cap */}
          <path
            d="M136 286 L138 158 Q139 102 160 94 Q181 102 182 158 L184 286 Z"
            fill={`url(#${idDemoGlass})`}
            stroke={`url(#${idDemoRim})`}
            strokeWidth="1"
          />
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
          <path
            d="M145 140 L144 278"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Bottom Gold Cap Band (KORI) */}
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
          {/* Jinhao Triangular Tapered Gold Clip + Ball End */}
          <polygon
            points="152.5,118 167.5,118 162,222 158,222"
            fill={`url(#${idGoldNib})`}
            stroke="#6E4E14"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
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
        </svg>
      </motion.div>

      {/* BOTTOM FLOATING TRANSPARENT PEN + PILOT NIB + CONVERTER (slightly tucked at bottom edge) */}
      <motion.div
        style={{ y: smoothNudge }}
        className="fixed -bottom-4 sm:-bottom-5 left-2 sm:left-6 z-30 w-[300px] sm:w-[390px] md:w-[450px] drop-shadow-[6px_14px_18px_rgba(20,19,17,0.24)]"
      >
        <svg
          viewBox="0 0 410 98"
          className="w-full h-auto overflow-visible blur-[0.25px]"
        >
          <g transform="translate(388, 12) rotate(83)">
            {/* Converter inside transparent barrel */}
            <g style={{ opacity: 0.96 }}>
              <rect
                x="8"
                y="166"
                width="24"
                height="16"
                rx="2"
                fill={`url(#${idConverter})`}
                stroke="rgba(160,152,140,0.65)"
                strokeWidth="0.8"
              />
              <rect
                x="7"
                y="182"
                width="26"
                height="74"
                rx="2"
                fill={`url(#${idConverter})`}
                stroke="rgba(150,142,130,0.55)"
                strokeWidth="0.9"
              />
              <rect
                x="9"
                y="204"
                width="22"
                height="44"
                rx="1.5"
                fill={`url(#${idInk})`}
                opacity="0.84"
              />
              <rect x="7.5" y="252" width="25" height="8" rx="1.5" fill="#1E1C1A" />
              <rect
                x="6.5"
                y="260"
                width="27"
                height="24"
                rx="2"
                fill={`url(#${idGoldHoriz})`}
                stroke="#7A5718"
                strokeWidth="0.5"
              />
              <rect x="10" y="284" width="20" height="4" fill="#1E1C1A" />
              <rect
                x="11.5"
                y="288"
                width="17"
                height="24"
                rx="2"
                fill={`url(#${idGoldHoriz})`}
              />
              <rect
                x="10"
                y="312"
                width="20"
                height="14"
                rx="2.5"
                fill={`url(#${idGoldHoriz})`}
                stroke="#7A5718"
                strokeWidth="0.5"
              />
            </g>

            {/* Pilot-style Gold Nib (5% narrower, 5% taller) */}
            <g transform="translate(20, 104) scale(0.95, 1.05) translate(-20, -104)">
              <path
                d="M10 104 L12 64 Q20 52 28 64 L30 104 Z"
                fill={`url(#${idFeed})`}
              />
              <path
                d="M20 34 C22.5 44, 29.5 55, 35.5 63 Q37.5 66, 35.5 71 L30.5 104 L9.5 104 L4.5 71 Q2.5 66, 4.5 63 C10.5 55, 17.5 44, 20 34 Z"
                fill={`url(#${idGoldNib})`}
                stroke="#8F671B"
                strokeWidth="0.95"
                strokeLinejoin="round"
              />
              <path
                d="M20 49 L31.5 66 L27.5 99 L20 101.5 L12.5 99 L8.5 66 Z"
                fill="none"
                stroke="#8A6218"
                strokeWidth="0.7"
                opacity="0.9"
              />
              <line
                x1="20"
                y1="35"
                x2="20"
                y2="64"
                stroke="#5C3F0E"
                strokeWidth="0.95"
              />
              <circle cx="20" cy="65.5" r="2" fill="#6E4C12" />
              <circle cx="20" cy="35" r="1.4" fill="#F2EFE9" />
              <text
                x="20"
                y="78"
                textAnchor="middle"
                fill="#6E4C12"
                fontSize="4.8"
                fontFamily="Georgia, serif"
                fontWeight="700"
                letterSpacing="0.7"
              >
                18K
              </text>
            </g>

            {/* Black nib housing: smooth top half, threaded bottom half */}
            <path d="M8 104 L32 104 L30 158 L10 158 Z" fill="#1E1C1A" />
            {[132, 137, 142, 147, 152, 156].map((yPos) => (
              <line
                key={yPos}
                x1="9"
                y1={yPos}
                x2="31"
                y2={yPos}
                stroke="#0D0C0B"
                strokeWidth="1.4"
              />
            ))}

            {/* Transparent Grip Section + Gold Collar */}
            <rect
              x="1"
              y="102"
              width="38"
              height="4"
              rx="1.5"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.8"
            />
            <path
              d="M2 106 Q5 134 2 160 L38 160 Q35 134 38 106 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="0.9"
            />
            <rect
              x="2"
              y="160"
              width="36"
              height="8"
              rx="1"
              fill={`url(#${idGoldHoriz})`}
              stroke="#7A5718"
              strokeWidth="0.4"
            />

            {/* Torpedo Clear Barrel */}
            <path
              d="M-1 173 L41 173 L39 328 Q37 372 20 382 Q3 372 1 328 Z"
              fill={`url(#${idDemoGlass})`}
              stroke={`url(#${idDemoRim})`}
              strokeWidth="1"
            />
            <path
              d="M8 181 L9.5 332"
              stroke="rgba(255,255,255,0.58)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
