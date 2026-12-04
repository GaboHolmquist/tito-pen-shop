import { useId } from 'react';

export default function CatalogCornerPen() {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const idGoldNib = `${uid}-goldNib`;
  const idGoldHoriz = `${uid}-goldHorizontal`;
  const idLacquer = `${uid}-lacquerBody`;
  const idFeed = `${uid}-eboniteFeed`;
  const idSoftPen = `${uid}-softPen`;

  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      {/* Shared SVG Defs */}
      <svg width="0" height="0" className="absolute">
        <defs>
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

          <linearGradient id={idLacquer} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0E0D0C" />
            <stop offset="22%" stopColor="#2A2723" />
            <stop offset="40%" stopColor="#45403A" />
            <stop offset="58%" stopColor="#1A1816" />
            <stop offset="100%" stopColor="#0B0A09" />
          </linearGradient>

          <linearGradient id={idFeed} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A1817" />
            <stop offset="50%" stopColor="#322F2C" />
            <stop offset="100%" stopColor="#121110" />
          </linearGradient>

          <filter id={idSoftPen} x="-25%" y="-10%" width="150%" height="120%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.35" result="soft" />
            <feDropShadow
              dx="3"
              dy="6"
              stdDeviation="4.5"
              floodColor="#141311"
              floodOpacity="0.26"
            />
          </filter>
        </defs>
      </svg>

      {/* TOP-RIGHT FLOATING DIAGONAL CAP (full-scale & clearly visible) */}
      <div className="fixed top-[68px] right-2 sm:right-6 z-30 w-24 sm:w-28 md:w-32 drop-shadow-[6px_14px_16px_rgba(20,19,17,0.26)]">
        <svg
          viewBox="120 90 80 210"
          className="w-full h-auto -rotate-[38deg] origin-center overflow-visible blur-[0.35px]"
        >
          <path
            d="M144 108 Q160 94 176 108 L181 124 L139 124 Z"
            fill={`url(#${idLacquer})`}
          />
          <ellipse cx="160" cy="104" rx="11" ry="4" fill={`url(#${idGoldHoriz})`} />
          <path
            d="M139 124 L181 124 L183 282 L137 282 Z"
            fill={`url(#${idLacquer})`}
          />
          <line
            x1="149"
            y1="130"
            x2="148"
            y2="276"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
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
          <path
            d="M156 108 L164 108 L163 228 C163 233 165 236 160 239 C155 236 157 233 157 228 Z"
            fill={`url(#${idGoldNib})`}
            stroke="#6E4E14"
            strokeWidth="0.5"
          />
          <circle cx="160" cy="237" r="4.5" fill={`url(#${idGoldNib})`} />
        </svg>
      </div>

      {/* BOTTOM FLOATING OPEN PEN BODY + 18K NIB (same scale as home uncapped pen) */}
      <div className="fixed bottom-1 left-2 sm:left-6 z-30 w-[300px] sm:w-[400px] md:w-[460px] drop-shadow-[6px_14px_18px_rgba(20,19,17,0.28)]">
        <svg
          viewBox="0 0 410 98"
          className="w-full h-auto overflow-visible blur-[0.35px]"
        >
          <g transform="translate(388, 12) rotate(82)">
            {/* Feed */}
            <path
              d="M10 106 L12 58 Q20 46 28 58 L30 106 Z"
              fill={`url(#${idFeed})`}
            />
            {[70, 76, 82, 88, 94, 100].map((yPos) => (
              <line
                key={yPos}
                x1="11"
                y1={yPos}
                x2="29"
                y2={yPos}
                stroke="#090807"
                strokeWidth="1.2"
              />
            ))}
            {/* 18K Gold Nib */}
            <path
              d="M20 12 C24 28, 34 46, 36 64 L31 106 L9 106 L4 64 C6 46, 16 28, 20 12 Z"
              fill={`url(#${idGoldNib})`}
              stroke="#7A5718"
              strokeWidth="0.7"
            />
            <line
              x1="20"
              y1="13"
              x2="20"
              y2="57"
              stroke="#4A3510"
              strokeWidth="1.1"
            />
            <circle cx="20" cy="59" r="2.6" fill="#2A2012" />
            <circle cx="20" cy="13" r="1.9" fill="#EAE6DF" />
            <path
              d="M11 66 Q15 76 13 92 M29 66 Q25 76 27 92"
              fill="none"
              stroke="#8A641D"
              strokeWidth="0.9"
              opacity="0.8"
            />
            <text
              x="20"
              y="86"
              textAnchor="middle"
              fill="#6E4E14"
              fontSize="7"
              fontFamily="Georgia, serif"
              fontWeight="600"
              letterSpacing="0.8"
            >
              18K
            </text>

            {/* Grip collar & section */}
            <rect
              x="3"
              y="104"
              width="34"
              height="6"
              rx="1.5"
              fill={`url(#${idGoldHoriz})`}
            />
            <path
              d="M4 110 Q7 142 3 172 L37 172 Q33 142 36 110 Z"
              fill={`url(#${idLacquer})`}
            />
            {/* Barrel */}
            <rect
              x="1"
              y="172"
              width="38"
              height="6"
              rx="1.5"
              fill={`url(#${idGoldHoriz})`}
            />
            <path
              d="M1 178 L39 178 L36 352 Q35 376 20 382 Q5 376 4 352 Z"
              fill={`url(#${idLacquer})`}
            />
            <path
              d="M11 184 L12 355"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="6"
              y="356"
              width="28"
              height="4"
              rx="1"
              fill={`url(#${idGoldHoriz})`}
            />
            <ellipse
              cx="20"
              cy="378"
              rx="9"
              ry="4.5"
              fill={`url(#${idGoldHoriz})`}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
