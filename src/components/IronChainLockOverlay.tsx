import React from 'react';

interface IronChainLockOverlayProps {
  /** Zero-based index among locked cells this spin for rapid-fire cascade stagger */
  lockIndex?: number;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

const IMPACT_SPARKS = [
  { sx: '-34px', sy: '-26px', rot: '-38deg', color: '#FEF08A', len: 10 },
  { sx: '36px', sy: '-24px', rot: '34deg', color: '#FDBA74', len: 11 },
  { sx: '-38px', sy: '22px', rot: '32deg', color: '#FB7185', len: 9 },
  { sx: '34px', sy: '28px', rot: '-40deg', color: '#FDE047', len: 10 },
  { sx: '-8px', sy: '-34px', rot: '-82deg', color: '#FFFBEB', len: 8 },
  { sx: '10px', sy: '34px', rot: '78deg', color: '#FB923C', len: 9 },
  { sx: '-40px', sy: '2px', rot: '4deg', color: '#FDE68A', len: 8 },
  { sx: '40px', sy: '-4px', rot: '-6deg', color: '#F87171', len: 8 },
];

/**
 * Renders a forged interlocking steel chain strip along a diagonal line (0,0 -> 140,140)
 * using alternating flat oval links and edge-on bridge links for authentic metallic depth.
 */
const ForgedChainStrand: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
  const linkOffsets = [-8, 12, 32, 52, 72, 92, 112, 132];
  return (
    <g>
      <defs>
        <linearGradient id={`${idPrefix}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5F5F4" />
          <stop offset="35%" stopColor="#A8A29E" />
          <stop offset="72%" stopColor="#44403C" />
          <stop offset="100%" stopColor="#1C1917" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-inner`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E7E5E4" />
          <stop offset="55%" stopColor="#57534E" />
          <stop offset="100%" stopColor="#0C0A09" />
        </linearGradient>
      </defs>

      {/* Soft cast drop-shadow underneath the iron chain */}
      <line
        x1="-12"
        y1="0"
        x2="152"
        y2="0"
        stroke="rgba(0,0,0,0.78)"
        strokeWidth="15"
        strokeLinecap="round"
        transform="translate(0, 3)"
      />

      {/* Alternating flat oval links */}
      {linkOffsets.map((x, idx) => (
        <g key={`flat-${idx}`} transform={`translate(${x}, 0)`}>
          <rect
            x="0"
            y="-6.5"
            width="23"
            height="13"
            rx="6.5"
            fill="none"
            stroke="#0C0A09"
            strokeWidth="5.2"
          />
          <rect
            x="0"
            y="-6.5"
            width="23"
            height="13"
            rx="6.5"
            fill="none"
            stroke={`url(#${idPrefix}-steel)`}
            strokeWidth="3.2"
          />
          {/* Top specular forged-iron glint */}
          <path
            d="M4.5 -5.4 H18.5"
            stroke="#FAFAF9"
            strokeOpacity="0.62"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Interlocking perpendicular bridge links */}
      {linkOffsets.map((x, idx) => (
        <g key={`bridge-${idx}`} transform={`translate(${x + 15.5}, 0)`}>
          <rect
            x="0"
            y="-3.1"
            width="12"
            height="6.2"
            rx="3.1"
            fill={`url(#${idPrefix}-inner)`}
            stroke="#0C0A09"
            strokeWidth="1.2"
          />
          <line
            x1="2"
            y1="-1.3"
            x2="10"
            y2="-1.3"
            stroke="#F5F5F4"
            strokeOpacity="0.72"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Multi-stage Warhammer 40K Forged Iron Chain Lock appearance overlay:
 * 1) Dark iron shadow snap + brief crimson heat flash
 * 2) Dual staggered forged iron chains whipping across from opposite corners & snapping taut
 * 3) Four riveted iron corner anchor shackles clamping down
 * 4) Center anvil impact shockwave + 8 metallic sparks
 * 5) Heavy gothic iron padlock seal slamming down onto the chain cross-point
 */
export const IronChainLockOverlay: React.FC<IronChainLockOverlayProps> = React.memo(
  ({ lockIndex = 0, fastMode = false, isTurboMode = false }) => {
    const staggerMs = isTurboMode ? 18 : fastMode ? 45 : 68;
    const baseDelayMs = Math.min(lockIndex, 4) * staggerMs;
    const speedScale = isTurboMode ? 0.48 : fastMode ? 0.67 : 1;

    const d = (ms: number) => `${Math.round(baseDelayMs + ms * speedScale)}ms`;
    const dur = (ms: number) => `${Math.round(ms * speedScale)}ms`;

    return (
      <div
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden rounded-xl select-none"
        aria-hidden="true"
      >
        {/* Stage 1: Dark iron shadow + initial crimson impact flash */}
        <div
          className="animate-chain-backdrop absolute inset-0 rounded-xl"
          style={{
            animationDelay: d(0),
            animationDuration: dur(260),
            background:
              'radial-gradient(ellipse at center, rgba(24,10,12,0.58) 0%, rgba(9,7,7,0.82) 72%, rgba(5,4,4,0.92) 100%)',
            boxShadow:
              'inset 0 0 18px rgba(0,0,0,0.92), inset 0 0 0 1.5px rgba(120,113,108,0.5)',
          }}
        />

        {/* Crimson forge flash ring on chain collision */}
        <div
          className="animate-chain-flash absolute inset-0 rounded-xl"
          style={{
            animationDelay: d(105),
            animationDuration: dur(320),
          }}
        />

        {/* Stage 2A: First heavy forged iron chain (Top-Left → Bottom-Right) */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="animate-chain-whip-a absolute inset-0 h-full w-full"
          style={{
            animationDelay: d(0),
            animationDuration: dur(230),
          }}
          fill="none"
        >
          <g transform="translate(50 50) rotate(36) translate(-70 0)">
            <ForgedChainStrand idPrefix={`chainA-${lockIndex}`} />
          </g>
        </svg>

        {/* Stage 2B: Second heavy forged iron chain (Top-Right → Bottom-Left, staggered) */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="animate-chain-whip-b absolute inset-0 h-full w-full"
          style={{
            animationDelay: d(58),
            animationDuration: dur(235),
          }}
          fill="none"
        >
          <g transform="translate(50 50) rotate(-36) translate(-70 0)">
            <ForgedChainStrand idPrefix={`chainB-${lockIndex}`} />
          </g>
        </svg>

        {/* Stage 3: Four Bolted Iron Corner Anchor Shackles */}
        {[
          { pos: 'top-1 left-1', delay: 40 },
          { pos: 'bottom-1 right-1', delay: 55 },
          { pos: 'top-1 right-1', delay: 95 },
          { pos: 'bottom-1 left-1', delay: 110 },
        ].map((bolt, idx) => (
          <svg
            key={idx}
            viewBox="0 0 14 14"
            className={`animate-chain-bolt absolute h-3 w-3 ${bolt.pos}`}
            style={{
              animationDelay: d(bolt.delay),
              animationDuration: dur(180),
            }}
            fill="none"
          >
            <circle cx="7" cy="7" r="5.4" fill="#1C1917" stroke="#A8A29E" strokeWidth="1.4" />
            <circle cx="7" cy="7" r="2.2" fill="#44403C" stroke="#E7E5E4" strokeWidth="0.7" />
          </svg>
        ))}

        {/* Stage 4: Center Anvil Impact Shockwave Ring + Flying Forged Sparks */}
        <span
          className="animate-chain-shockwave absolute h-12 w-12 rounded-full border-2 border-amber-300/90"
          style={{
            animationDelay: d(115),
            animationDuration: dur(360),
            boxShadow: '0 0 16px rgba(251,146,60,0.85), inset 0 0 10px rgba(244,63,94,0.65)',
          }}
        />

        {IMPACT_SPARKS.map((sp, sIdx) => (
          <span
            key={sIdx}
            className="animate-chain-lock-spark absolute rounded-full"
            style={
              {
                width: `${sp.len}px`,
                height: '2.5px',
                backgroundColor: sp.color,
                boxShadow: `0 0 7px ${sp.color}`,
                animationDelay: d(112 + (sIdx % 3) * 14),
                animationDuration: dur(340),
                '--sx': sp.sx,
                '--sy': sp.sy,
                '--srot': sp.rot,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Stage 5: Heavy Forged Gothic Padlock Seal slamming onto the cross-point */}
        <div
          className="animate-chain-padlock relative z-10 flex flex-col items-center"
          style={{
            animationDelay: d(115),
            animationDuration: dur(260),
          }}
        >
          <div className="animate-chain-seal-glow relative flex flex-col items-center rounded-md border border-rose-400/75 bg-gradient-to-b from-[#2A1718] via-[#170C0D] to-[#0D0708] px-2 py-0.5 shadow-[0_4px_14px_rgba(0,0,0,0.9),0_0_14px_rgba(225,29,72,0.55),inset_0_1px_0_rgba(254,205,211,0.3)]">
            {/* Custom Forged Iron Padlock Icon */}
            <svg viewBox="0 0 24 24" className="h-4 w-4 drop-shadow-[0_0_6px_rgba(244,63,94,0.85)]" fill="none">
              {/* Thick Steel Shackle */}
              <path
                d="M7.5 10.5V7.5C7.5 5 9.5 3 12 3C14.5 3 16.5 5 16.5 7.5V10.5"
                stroke="#E7E5E4"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Armored Iron Padlock Body */}
              <path
                d="M5 10.5H19L20 12.5V19.5L18.5 21H5.5L4 19.5V12.5L5 10.5Z"
                fill="#292524"
                stroke="#F43F5E"
                strokeWidth="1.4"
              />
              {/* Corner Rivets */}
              <circle cx="6.8" cy="12.6" r="0.8" fill="#D6D3D1" />
              <circle cx="17.2" cy="12.6" r="0.8" fill="#D6D3D1" />
              {/* Glowing Crimson Keyhole */}
              <circle cx="12" cy="14.7" r="1.5" fill="#FDA4AF" />
              <path d="M11.3 15.8L10.8 18.8H13.2L12.7 15.8Z" fill="#FB7185" />
            </svg>
            <span className="font-display text-[9px] font-black uppercase tracking-wider text-rose-200 leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
              Khóa
            </span>
          </div>
        </div>
      </div>
    );
  }
);
IronChainLockOverlay.displayName = 'IronChainLockOverlay';

const SHATTER_LINKS = [
  { bx: '-42px', by: '-34px', brot: '-145deg', delay: 0 },
  { bx: '44px', by: '-30px', brot: '160deg', delay: 14 },
  { bx: '-46px', by: '28px', brot: '132deg', delay: 18 },
  { bx: '42px', by: '32px', brot: '-152deg', delay: 24 },
  { bx: '-10px', by: '-44px', brot: '-96deg', delay: 8 },
  { bx: '14px', by: '42px', brot: '112deg', delay: 28 },
];

const SHATTER_SPARKS = [
  { sx: '-48px', sy: '-18px', rot: '-22deg', color: '#FEF08A', len: 13 },
  { sx: '48px', sy: '-16px', rot: '20deg', color: '#FDBA74', len: 13 },
  { sx: '-36px', sy: '-42px', rot: '-52deg', color: '#FFFBEB', len: 11 },
  { sx: '38px', sy: '-40px', rot: '48deg', color: '#FDE047', len: 12 },
  { sx: '-42px', sy: '38px', rot: '42deg', color: '#FB923C', len: 11 },
  { sx: '44px', sy: '36px', rot: '-40deg', color: '#F87171', len: 11 },
  { sx: '-54px', sy: '4px', rot: '5deg', color: '#FACC15', len: 10 },
  { sx: '54px', sy: '-6px', rot: '-8deg', color: '#FDE68A', len: 10 },
  { sx: '0px', sy: '-50px', rot: '90deg', color: '#FFFBEB', len: 11 },
  { sx: '4px', sy: '48px', rot: '86deg', color: '#FB923C', len: 10 },
];

/**
 * High-impact Iron Chain Shatter overlay matching IronChainLockOverlay:
 * Hot forge blast flash, padlock splitting into 2 jagged flying halves,
 * 6 spinning broken forged iron chain links, 10 welding sparks & PHÁ KHÓA! banner.
 */
export const IronChainBreakOverlay: React.FC = React.memo(() => (
  <div
    className="pointer-events-none absolute inset-0 z-[25] flex items-center justify-center overflow-visible select-none"
    aria-hidden="true"
  >
    {/* Radial forge shatter flash */}
    <span className="animate-chain-break-flash absolute inset-0 rounded-xl" />

    {/* Expanding fractured steel & ember shockwave ring */}
    <span
      className="animate-chain-break-ring absolute h-14 w-14 rounded-full border-2 border-amber-300"
      style={{
        boxShadow: '0 0 22px rgba(251,191,36,0.9), inset 0 0 14px rgba(249,115,22,0.75)',
      }}
    />

    {/* Left & Right jagged broken Padlock halves recoiling outward */}
    <svg
      viewBox="0 0 24 24"
      className="animate-chain-padlock-split-l absolute h-6 w-6 drop-shadow-[0_0_8px_rgba(251,146,60,0.9)]"
      fill="none"
    >
      <path d="M7.5 10.5V7.5C7.5 5 9.5 3 12 3" stroke="#E7E5E4" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M5 10.5H12L10.6 14L12.4 16.5L10.8 21H5.5L4 19.5V12.5L5 10.5Z" fill="#292524" stroke="#FDBA74" strokeWidth="1.3" />
    </svg>
    <svg
      viewBox="0 0 24 24"
      className="animate-chain-padlock-split-r absolute h-6 w-6 drop-shadow-[0_0_8px_rgba(251,146,60,0.9)]"
      fill="none"
    >
      <path d="M12 3C14.5 3 16.5 5 16.5 7.5V10.5" stroke="#E7E5E4" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 10.5H19L20 12.5V19.5L18.5 21H10.8L12.4 16.5L10.6 14L12 10.5Z" fill="#292524" stroke="#FB7185" strokeWidth="1.3" />
    </svg>

    {/* 6 Broken Forged Iron Oval Chain Links flying & spinning outward */}
    {SHATTER_LINKS.map((link, idx) => (
      <svg
        key={`link-${idx}`}
        viewBox="0 0 22 12"
        className="animate-chain-link-fly absolute h-3 w-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
        style={
          {
            animationDelay: `${link.delay}ms`,
            '--bx': link.bx,
            '--by': link.by,
            '--brot': link.brot,
          } as React.CSSProperties
        }
        fill="none"
      >
        <path
          d="M5 2H17C19.2 2 20.5 3.6 20.5 6C20.5 8.4 19.2 10 17 10H9.5"
          stroke="#0C0A09"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M5 2H17C19.2 2 20.5 3.6 20.5 6C20.5 8.4 19.2 10 17 10H9.5"
          stroke="#D6D3D1"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M6.5 2.4H15.5"
          stroke="#FEF08A"
          strokeOpacity="0.8"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>
    ))}

    {/* 10 Hot Welding / Anvil Sparks */}
    {SHATTER_SPARKS.map((sp, sIdx) => (
      <span
        key={`sp-${sIdx}`}
        className="animate-chain-lock-spark absolute rounded-full"
        style={
          {
            width: `${sp.len}px`,
            height: '2.5px',
            backgroundColor: sp.color,
            boxShadow: `0 0 8px ${sp.color}`,
            animationDelay: `${(sIdx % 3) * 18}ms`,
            animationDuration: '440ms',
            '--sx': sp.sx,
            '--sy': sp.sy,
            '--srot': sp.rot,
          } as React.CSSProperties
        }
      />
    ))}

    {/* Forged PHÁ KHÓA! impact banner */}
    <span className="animate-chain-break-banner relative z-10 whitespace-nowrap rounded border border-amber-300/90 bg-gradient-to-b from-amber-900/95 to-[#1A0D07]/95 px-1.5 py-0.5 font-display text-[9px] font-black uppercase tracking-wider text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.85)]">
      ✦ PHÁ KHÓA!
    </span>
  </div>
));
IronChainBreakOverlay.displayName = 'IronChainBreakOverlay';

