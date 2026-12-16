import type { DeityThemeKey } from '@dainikmantra/shared';

interface DeityPalette {
  bgTop: string;
  bgBottom: string;
  ring: string;
  accent: string;
}

const DEITY_PALETTES: Record<DeityThemeKey, DeityPalette> = {
  shiva: { bgTop: '#FFFDF8', bgBottom: '#F5EAE0', ring: '#762C24', accent: '#D4A84F' },
  ganesha: { bgTop: '#FFFDF7', bgBottom: '#FDECD6', ring: '#E58A24', accent: '#762C24' },
  vishnu: { bgTop: '#FFFDF6', bgBottom: '#FDF3D7', ring: '#B88428', accent: '#762C24' },
  hanuman: { bgTop: '#FFF9F3', bgBottom: '#FBE2D0', ring: '#C95418', accent: '#762C24' },
  durga: { bgTop: '#FFF8F7', bgBottom: '#F8DFDC', ring: '#762C24', accent: '#E58A24' },
  lakshmi: { bgTop: '#FFFBF4', bgBottom: '#FCEAD5', ring: '#C97316', accent: '#D4A84F' },
  surya: { bgTop: '#FFFDF5', bgBottom: '#FDECC6', ring: '#E58A24', accent: '#762C24' },
  shani: { bgTop: '#FAF8F5', bgBottom: '#E9E2DB', ring: '#4C3932', accent: '#D4A84F' },
  krishna: { bgTop: '#F9FAFE', bgBottom: '#E9EEF9', ring: '#762C24', accent: '#D4A84F' },
  saraswati: { bgTop: '#FFFFFF', bgBottom: '#FBF3DF', ring: '#B88428', accent: '#762C24' },
  brihaspati: { bgTop: '#FFFDF4', bgBottom: '#FBF0C9', ring: '#B88428', accent: '#762C24' },
};

function renderDeitySymbol(theme: DeityThemeKey, p: DeityPalette) {
  switch (theme) {
    case 'shiva':
      return (
        <g>
          {/* Crescent Moon */}
          <path d="M56 26 A14 14 0 1 0 70 40 A11 11 0 1 1 56 26 Z" fill={p.accent} />
          {/* Trishul */}
          <line x1="50" y1="22" x2="50" y2="78" stroke={p.ring} strokeWidth="4" strokeLinecap="round" />
          <path d="M35 30 Q35 48 50 48 Q65 48 65 30" fill="none" stroke={p.ring} strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="50,16 46,25 54,25" fill={p.ring} />
          <polygon points="35,24 31.5,31 38.5,31" fill={p.ring} />
          <polygon points="65,24 61.5,31 68.5,31" fill={p.ring} />
          {/* Tripundra */}
          <line x1="42" y1="58" x2="58" y2="58" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="44" y1="63" x2="56" y2="63" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'ganesha':
      return (
        <g>
          {/* Crown / Mukut */}
          <path d="M38 35 L44 23 L50 30 L56 23 L62 35 Z" fill={p.accent} />
          {/* Stylised Ganesha trunk & ears */}
          <ellipse cx="32" cy="48" rx="9" ry="13" fill="#F8D29D" stroke={p.ring} strokeWidth="2.5" />
          <ellipse cx="68" cy="48" rx="9" ry="13" fill="#F8D29D" stroke={p.ring} strokeWidth="2.5" />
          <circle cx="50" cy="48" r="15" fill="#FFFDF8" stroke={p.ring} strokeWidth="3" />
          <path d="M50 48 Q50 66 60 66 Q65 66 64 60" fill="none" stroke={p.ring} strokeWidth="4" strokeLinecap="round" />
          {/* Tilak */}
          <line x1="50" y1="38" x2="50" y2="44" stroke={p.accent} strokeWidth="3" strokeLinecap="round" />
          {/* Modak base */}
          <path d="M40 74 Q50 67 60 74 Z" fill={p.accent} />
        </g>
      );
    case 'vishnu':
      return (
        <g>
          {/* Sudarshana Chakra */}
          <circle cx="50" cy="46" r="21" fill="none" stroke={p.ring} strokeWidth="3" />
          <circle cx="50" cy="46" r="13" fill="none" stroke={p.accent} strokeWidth="2" />
          <circle cx="50" cy="46" r="4" fill={p.ring} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="25"
              x2="50"
              y2="20"
              stroke={p.ring}
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 46)`}
            />
          ))}
          {/* Urdhva Pundra Tilak */}
          <path d="M44 70 L44 79 Q50 82 56 79 L56 70" fill="none" stroke={p.accent} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'hanuman':
      return (
        <g>
          {/* Sun halo */}
          <circle cx="50" cy="38" r="15" fill="#FDE6B8" stroke={p.accent} strokeWidth="2" />
          {/* Gada (Mace) */}
          <line x1="50" y1="45" x2="50" y2="79" stroke={p.ring} strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="39" r="11" fill={p.ring} />
          <circle cx="50" cy="39" r="5" fill={p.accent} />
          <text x="50" y="76" textAnchor="middle" fill={p.accent} fontSize="11" fontWeight="700" fontFamily="'Noto Serif Devanagari', serif">
            राम
          </text>
        </g>
      );
    case 'durga':
      return (
        <g>
          {/* Lotus */}
          <path d="M50 28 Q37 46 42 66 Q50 71 58 66 Q63 46 50 28 Z" fill={p.ring} />
          <path d="M32 40 Q28 56 39 66 Q45 64 46 57 Q41 48 32 40 Z" fill={p.accent} />
          <path d="M68 40 Q72 56 61 66 Q55 64 54 57 Q59 48 68 40 Z" fill={p.accent} />
          {/* Trident tip */}
          <line x1="50" y1="20" x2="50" y2="78" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          <circle cx="50" cy="52" r="4" fill="#FFFDF8" />
        </g>
      );
    case 'lakshmi':
      return (
        <g>
          {/* Blooming Lotus */}
          <path d="M50 24 Q38 42 43 60 Q50 64 57 60 Q62 42 50 24 Z" fill={p.ring} />
          <path d="M33 35 Q28 52 40 61 Q45 58 46 52 Q40 42 33 35 Z" fill="#F29F3D" />
          <path d="M67 35 Q72 52 60 61 Q55 58 54 52 Q60 42 67 35 Z" fill="#F29F3D" />
          {/* Golden Kalash Base */}
          <path d="M36 66 Q50 78 64 66 Z" fill={p.accent} />
          <circle cx="50" cy="76" r="3" fill={p.ring} />
        </g>
      );
    case 'surya':
      return (
        <g>
          <circle cx="50" cy="50" r="15" fill={p.ring} />
          <circle cx="50" cy="50" r="9" fill="#FFE8A3" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="28"
              x2="50"
              y2="19"
              stroke={p.ring}
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>
      );
    case 'shani':
      return (
        <g>
          <circle cx="50" cy="50" r="20" fill="none" stroke={p.ring} strokeWidth="3.5" />
          <circle cx="50" cy="50" r="6" fill={p.accent} />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="30"
              x2="50"
              y2="70"
              stroke={p.ring}
              strokeWidth="2"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>
      );
    case 'krishna':
      return (
        <g>
          {/* Peacock feather */}
          <ellipse cx="56" cy="36" rx="11" ry="15" fill={p.accent} transform="rotate(20 56 36)" />
          <ellipse cx="56" cy="36" rx="6" ry="9" fill="#2A5B6C" transform="rotate(20 56 36)" />
          <circle cx="56" cy="35" r="3" fill={p.ring} />
          {/* Flute (Bansuri) */}
          <line x1="25" y1="68" x2="75" y2="48" stroke={p.ring} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="42" cy="61" r="1.6" fill="#FFF9F0" />
          <circle cx="50" cy="58" r="1.6" fill="#FFF9F0" />
          <circle cx="58" cy="55" r="1.6" fill="#FFF9F0" />
        </g>
      );
    case 'brihaspati':
      return (
        <g>
          {/* Sacred Vedic Manuscript (Pustak) & Guru Tilak */}
          <rect x="30" y="34" width="40" height="26" rx="4" fill="#FFFDF8" stroke={p.ring} strokeWidth="2.8" />
          <line x1="36" y1="43" x2="64" y2="43" stroke={p.accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="36" y1="51" x2="58" y2="51" stroke={p.accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 68 L50 76 L56 68" fill="none" stroke={p.ring} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'saraswati':
    default:
      return (
        <g>
          {/* White Lotus & Veena string motif */}
          <path d="M50 26 Q39 44 43 60 Q50 64 57 60 Q61 44 50 26 Z" fill="#FFFDF8" stroke={p.ring} strokeWidth="2.5" />
          <path d="M33 38 Q29 53 40 61 Q45 58 46 53 Q40 45 33 38 Z" fill="#F8ECCD" stroke={p.ring} strokeWidth="2" />
          <path d="M67 38 Q71 53 60 61 Q55 58 54 53 Q60 45 67 38 Z" fill="#F8ECCD" stroke={p.ring} strokeWidth="2" />
          <line x1="34" y1="70" x2="66" y2="70" stroke={p.accent} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
  }
}

export function DeityEmblem({ theme, size = 64 }: { theme: DeityThemeKey; size?: number }) {
  const palette = DEITY_PALETTES[theme] ?? DEITY_PALETTES.shiva;

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle at 30% 30%, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
        border: `2px solid ${palette.ring}`,
        boxShadow: '0 4px 12px rgba(118, 44, 36, 0.08), inset 0 0 0 3px rgba(212, 168, 79, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <svg viewBox="0 0 100 100" width="88%" height="88%">
        <circle cx="50" cy="50" r="45" fill="none" stroke={palette.accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
        {renderDeitySymbol(theme, palette)}
      </svg>
    </div>
  );
}

export function HeroDevotionalVisual() {
  return (
    <svg
      viewBox="0 0 380 310"
      className="hero-svg"
      role="img"
      aria-label="पवित्र स्वर्ण मंदिर मेहराब, घंटियाँ, ॐ, कमल और प्रज्वलित दीपक"
    >
      <defs>
        <radialGradient id="heroAura" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#FFE8A6" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#E58A24" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFF9F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="templeGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ECC56B" />
          <stop offset="50%" stopColor="#D4A84F" />
          <stop offset="100%" stopColor="#A9741D" />
        </linearGradient>
        <linearGradient id="lotusCenter" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F4A13B" />
          <stop offset="100%" stopColor="#762C24" />
        </linearGradient>
        <linearGradient id="diyaBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8E362B" />
          <stop offset="100%" stopColor="#4F1913" />
        </linearGradient>
      </defs>

      {/* Soft mandala halo */}
      <circle cx="190" cy="148" r="134" fill="url(#heroAura)" />
      <circle cx="190" cy="142" r="98" fill="none" stroke="#D4A84F" strokeWidth="1" strokeDasharray="3 5" opacity="0.6" />

      {/* Kalash Finial */}
      <circle cx="190" cy="24" r="6" fill="url(#templeGold)" />
      <path d="M182 36 Q190 29 198 36 L195 43 L185 43 Z" fill="url(#templeGold)" />

      {/* Ornate Temple Mandapa Arch */}
      <path
        d="M66 266 L66 154 Q66 104 114 90 Q154 78 190 42 Q226 78 266 90 Q314 104 314 154 L314 266"
        fill="#FFFFFF"
        fillOpacity="0.78"
        stroke="url(#templeGold)"
        strokeWidth="4.5"
      />
      <path
        d="M80 266 L80 158 Q80 115 122 102 Q158 91 190 58 Q222 91 258 102 Q300 115 300 158 L300 266"
        fill="none"
        stroke="#D4A84F"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      {/* Temple Pillars */}
      <rect x="60" y="160" width="12" height="106" rx="4" fill="url(#templeGold)" opacity="0.88" />
      <rect x="308" y="160" width="12" height="106" rx="4" fill="url(#templeGold)" opacity="0.88" />

      {/* Hanging Temple Bells */}
      <line x1="120" y1="103" x2="120" y2="132" stroke="#B88428" strokeWidth="1.8" />
      <path d="M112 146 Q120 128 128 146 Z" fill="url(#templeGold)" />
      <circle cx="120" cy="148" r="2.5" fill="#762C24" />

      <line x1="260" y1="103" x2="260" y2="132" stroke="#B88428" strokeWidth="1.8" />
      <path d="M252 146 Q260 128 268 146 Z" fill="url(#templeGold)" />
      <circle cx="260" cy="148" r="2.5" fill="#762C24" />

      {/* Radiant rays around Om */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="190"
          y1="82"
          x2="190"
          y2="72"
          stroke="#D4A84F"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
          transform={`rotate(${deg} 190 118)`}
        />
      ))}

      {/* Sacred Om */}
      <text
        x="190"
        y="134"
        textAnchor="middle"
        fill="#762C24"
        fontSize="54"
        fontFamily="'Noto Serif Devanagari', serif"
        fontWeight="700"
      >
        ॐ
      </text>

      {/* Multi-layered Blooming Lotus */}
      <path d="M190 148 Q166 178 174 208 Q190 215 206 208 Q214 178 190 148 Z" fill="url(#lotusCenter)" />
      <path d="M150 162 Q140 190 162 211 Q176 208 178 196 Q168 176 150 162 Z" fill="#E58A24" opacity="0.94" />
      <path d="M230 162 Q240 190 218 211 Q204 208 202 196 Q212 176 230 162 Z" fill="#E58A24" opacity="0.94" />
      <path d="M116 184 Q122 208 152 218 Q164 214 164 204 Q145 193 116 184 Z" fill="#D4A84F" opacity="0.92" />
      <path d="M264 184 Q258 208 228 218 Q216 214 216 204 Q235 193 264 184 Z" fill="#D4A84F" opacity="0.92" />

      {/* Ornate Clay/Brass Diya */}
      <ellipse cx="190" cy="232" rx="54" ry="14" fill="#762C24" />
      <path d="M136 232 Q190 264 244 232 Z" fill="url(#diyaBody)" />
      <ellipse cx="190" cy="231" rx="42" ry="8" fill="#D4A84F" opacity="0.6" />
      {/* Gold decorative scallops on diya */}
      <path d="M154 240 Q172 252 190 242 Q208 252 226 240" fill="none" stroke="#D4A84F" strokeWidth="1.8" />

      {/* Glowing Diya Flame */}
      <path d="M190 182 Q204 206 190 227 Q176 206 190 182 Z" fill="#E58A24" />
      <path d="M190 193 Q198 209 190 225 Q182 209 190 193 Z" fill="#FFF4B8" />

      {/* Marigold Flower Accents */}
      <circle cx="114" cy="258" r="8" fill="#E58A24" />
      <circle cx="114" cy="258" r="3" fill="#FFF4B8" />
      <circle cx="266" cy="258" r="8" fill="#E58A24" />
      <circle cx="266" cy="258" r="3" fill="#FFF4B8" />

      {/* Sacred Pedestal Line */}
      <line x1="48" y1="266" x2="332" y2="266" stroke="url(#templeGold)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
