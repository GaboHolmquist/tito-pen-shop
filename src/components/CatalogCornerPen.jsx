import { useId } from 'react';

export default function CatalogCornerPen() {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const idGoldNib = `${uid}-goldNib`;
  const idGoldHoriz = `${uid}-goldHorizontal`;
  const idLacquer = `${uid}-lacquerBody`;
  const idFeed = `${uid}-eboniteFeed`;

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
        </defs>
      </svg>

      {/* TOP-RIGHT FIXED DIAGONAL CAP */}
      <div className="fixed top-[58px] -right-4 sm:right-0 z-30 w-24 sm:w-32 md:w-36 drop-shadow-[0_14px_24px_rgba(20,19,17,0.18)]">
        <svg
          viewBox="120 85 80 215"
          className="w-full h-auto -rotate-[42deg] origin-center overflow-visible"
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

      {/* BOTTOM FIXED DIAGONAL OPEN PEN BODY + 18K NIB */}
      <div className="fixed -bottom-24 left-8 sm:left-16 md:left-24 z-30 w-24 sm:w-28 md:w-32 drop-shadow-[0_14px_24px_rgba(20,19,17,0.22)]">
        <svg
          viewBox="130 125 60 385"
          className="w-full h-auto rotate-[78deg] origin-center overflow-visible"
        >
          {/* Feed */}
          <path
            d="M150 226 L152 178 Q160 166 168 178 L170 226 Z"
            fill={`url(#${idFeed})`}
          />
          {/* 18K Gold Nib */}
          <path
            d="M160 132 C164 148, 174 166, 176 184 L171 226 L149 226 L144 184 C146 166, 156 148, 160 132 Z"
            fill={`url(#${idGoldNib})`}
            stroke="#7A5718"
            strokeWidth="0.7"
          />
          <line
            x1="160"
            y1="133"
            x2="160"
            y2="177"
            stroke="#4A3510"
            strokeWidth="1.1"
          />
          <circle cx="160" cy="179" r="2.6" fill="#2A2012" />
          <circle cx="160" cy="133" r="1.9" fill="#EAE6DF" />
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

          {/* Grip collar & section */}
          <rect
            x="143"
            y="224"
            width="34"
            height="6"
            rx="1.5"
            fill={`url(#${idGoldHoriz})`}
          />
          <path
            d="M144 230 Q147 262 143 292 L177 292 Q173 262 176 230 Z"
            fill={`url(#${idLacquer})`}
          />
          {/* Barrel */}
          <rect
            x="141"
            y="292"
            width="38"
            height="6"
            rx="1.5"
            fill={`url(#${idGoldHoriz})`}
          />
          <path
            d="M141 298 L179 298 L176 472 Q175 496 160 502 Q145 496 144 472 Z"
            fill={`url(#${idLacquer})`}
          />
          <path
            d="M151 304 L152 475"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="146"
            y="476"
            width="28"
            height="4"
            rx="1"
            fill={`url(#${idGoldHoriz})`}
          />
          <ellipse cx="160" cy="498" rx="9" ry="4.5" fill={`url(#${idGoldHoriz})`} />
        </svg>
      </div>
    </div>
  );
}
