import React, { useLayoutEffect, useState } from 'react';
import { BossDef } from '../types/game';
import { BossPixelAvatar } from './BossPixelAvatars';

export interface BossKillSealFxState {
  seq: number;
  boss: BossDef;
  isFinalBoss?: boolean;
}

export interface TicketFlightFxState {
  seq: number;
  ticketCount: number;
}

export interface RedButtonIgnitionFxState {
  seq: number;
  isMechanicus: boolean;
  mechanicusMult?: number;
}

export interface ShieldBreakFxState {
  seq: number;
  isKhorne: boolean;
  skullsGained?: number;
}

const BOSS_SHARDS = [
  { sx: '-92px', sy: '-68px', sr: '-160deg', color: '#F43F5E', size: 10 },
  { sx: '88px', sy: '-74px', sr: '145deg', color: '#FB7185', size: 9 },
  { sx: '-110px', sy: '-14px', sr: '-210deg', color: '#F59E0B', size: 11 },
  { sx: '108px', sy: '-18px', sr: '195deg', color: '#DC2626', size: 10 },
  { sx: '-84px', sy: '56px', sr: '-140deg', color: '#FDE047', size: 8 },
  { sx: '92px', sy: '62px', sr: '165deg', color: '#E11D48', size: 9 },
  { sx: '-42px', sy: '-95px', sr: '-110deg', color: '#FCA5A5', size: 8 },
  { sx: '46px', sy: '-92px', sr: '125deg', color: '#FBBF24', size: 9 },
  { sx: '-52px', sy: '86px', sr: '-180deg', color: '#991B1B', size: 10 },
  { sx: '54px', sy: '82px', sr: '175deg', color: '#B91C1C', size: 10 },
  { sx: '-18px', sy: '-78px', sr: '-90deg', color: '#FDE68A', size: 7 },
  { sx: '24px', sy: '90px', sr: '210deg', color: '#EF4444', size: 8 },
  { sx: '-72px', sy: '-36px', sr: '-130deg', color: '#F97316', size: 9 },
  { sx: '76px', sy: '34px', sr: '140deg', color: '#FB923C', size: 8 },
];

/**
 * 1A. Inquisitorial Red Wax Seal Stamp ("ĐÃ THANH TRỪNG") + Boss Pixel Avatar Shatter
 */
export const BossKillSealOverlay: React.FC<{ fx: BossKillSealFxState | null }> = ({ fx }) => {
  if (!fx) return null;
  const accent = fx.boss.accentHex || '#EF4444';
  return (
    <div
      key={fx.seq}
      className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center"
      aria-hidden="true"
    >
      {/* Subtle crimson vignette flash */}
      <div
        className="absolute inset-0 animate-seal-stamp-slam"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(185, 28, 28, 0.28) 0%, rgba(12, 8, 8, 0.42) 55%, transparent 100%)',
        }}
      />

      <div className="relative flex flex-col items-center justify-center">
        {/* Shattering Boss Avatar + Pixel Shards */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="animate-boss-shard-fly opacity-90" style={{ '--sx': '0px', '--sy': '18px', '--sr': '-12deg' } as React.CSSProperties}>
            <BossPixelAvatar
              bossId={fx.boss.id}
              accentHex={accent}
              sizeClass="h-16 w-16"
            />
          </div>
          {BOSS_SHARDS.map((shard, i) => (
            <span
              key={i}
              className="animate-boss-shard-fly absolute rounded-[1px] shadow-[0_0_8px_rgba(244,63,94,0.8)]"
              style={
                {
                  width: `${shard.size}px`,
                  height: `${shard.size}px`,
                  backgroundColor: i % 3 === 0 ? accent : shard.color,
                  border: '1px solid rgba(254, 240, 138, 0.5)',
                  '--sx': shard.sx,
                  '--sy': shard.sy,
                  '--sr': shard.sr,
                  animationDelay: `${(i % 4) * 18}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Crimson Inquisitorial Wax Seal Stamp */}
        <div className="animate-seal-stamp-slam -mt-14 flex flex-col items-center">
          <div
            className="relative flex items-center gap-2.5 rounded-xl border-[3px] border-amber-300/90 px-5 py-2.5 shadow-[0_0_38px_rgba(220,38,38,0.85),inset_0_0_18px_rgba(254,202,202,0.3)]"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #DC2626 0%, #991B1B 58%, #5F1111 100%)',
            }}
          >
            {/* Wax Rosette Medallion */}
            <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]" fill="none">
              <circle cx="18" cy="18" r="15" fill="#7F1D1D" stroke="#FDE047" strokeWidth="2" strokeDasharray="3 2" />
              <circle cx="18" cy="18" r="11" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
              {/* Inquisitorial "I" + Skull */}
              <path d="M18 7V29M13 10H23M13 26H23" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="square" />
              <circle cx="18" cy="18" r="3.4" fill="#FEF08A" />
              <circle cx="16.8" cy="17.6" r="0.8" fill="#7F1D1D" />
              <circle cx="19.2" cy="17.6" r="0.8" fill="#7F1D1D" />
            </svg>
            <div className="flex flex-col">
              <span className="font-pixel text-[10px] tracking-[0.22em] text-amber-200/90 uppercase">
                {fx.isFinalBoss ? 'CHUNG KẾT IMPERIUM' : 'INQUISITION DECREE'}
              </span>
              <span className="font-pixel text-lg sm:text-xl font-black tracking-[0.14em] text-amber-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                ĐÃ THANH TRỪNG
              </span>
              <span className="text-[11px] font-bold text-rose-100/90 truncate max-w-[240px]">
                {fx.boss.name}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 1B. Ticket Flight Overlay: 3–5 emerald light beams flying from Pay Debt button to Header Ticket counter
 */
export const TicketFlightOverlay: React.FC<{ fx: TicketFlightFxState | null }> = ({ fx }) => {
  const [coords, setCoords] = useState<{
    startX: number;
    startY: number;
    dx: number;
    dy: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!fx) {
      setCoords(null);
      return;
    }
    const fromEl = document.querySelector('[data-pay-debt-btn]');
    const toEl = document.querySelector('[data-header-tickets]');
    if (!fromEl || !toEl) {
      // Fallback approximate screen trajectory (center-top to header-right)
      setCoords({
        startX: window.innerWidth * 0.5,
        startY: window.innerHeight * 0.28,
        dx: window.innerWidth * 0.12,
        dy: -window.innerHeight * 0.22,
      });
      return;
    }
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    const startX = fromRect.left + fromRect.width / 2;
    const startY = fromRect.top + fromRect.height / 2;
    const endX = toRect.left + toRect.width / 2;
    const endY = toRect.top + toRect.height / 2;
    setCoords({
      startX,
      startY,
      dx: endX - startX,
      dy: endY - startY,
    });
  }, [fx]);

  if (!fx || !coords) return null;

  const beamCount = Math.max(3, Math.min(5, fx.ticketCount + 2));

  return (
    <div
      key={fx.seq}
      className="pointer-events-none fixed inset-0 z-[94] overflow-hidden"
      aria-hidden="true"
    >
      {Array.from({ length: beamCount }).map((_, idx) => {
        const curveSpread = (idx - (beamCount - 1) / 2) * 34;
        return (
          <div
            key={idx}
            className="animate-ticket-beam-fly fixed flex items-center justify-center"
            style={
              {
                left: `${coords.startX}px`,
                top: `${coords.startY}px`,
                '--tx': `${coords.dx}px`,
                '--ty': `${coords.dy}px`,
                '--cx': `${curveSpread}px`,
                animationDelay: `${idx * 68}ms`,
              } as React.CSSProperties
            }
          >
            <div className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute h-6 w-6 rounded-full bg-emerald-400/45 blur-[4px]" />
              <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] border border-emerald-100 bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.95)]" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 2. Orbital Exterminatus Beam (15-Cell Jackpot) piercing through center of 3×5 grid
 */
export const ExterminatusBeamOverlay: React.FC<{
  active: boolean;
  seq: number;
  isOmega?: boolean;
}> = ({ active, seq, isOmega = false }) => {
  if (!active) return null;

  return (
    <div
      key={seq}
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden rounded-lg flex items-center justify-center"
      aria-hidden="true"
    >
      {/* Flash perimeter ring */}
      <div
        className="absolute inset-0 rounded-lg border-2 animate-exterminatus-text"
        style={{
          borderColor: isOmega ? 'rgba(253, 224, 71, 0.95)' : 'rgba(251, 146, 60, 0.95)',
          boxShadow: isOmega
            ? 'inset 0 0 38px rgba(250, 204, 21, 0.65), 0 0 34px rgba(245, 158, 11, 0.7)'
            : 'inset 0 0 34px rgba(234, 88, 12, 0.6), 0 0 28px rgba(239, 68, 68, 0.65)',
        }}
      />

      {/* Vertical Orbital Beam Column */}
      <div
        className="animate-orbital-beam absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-24 sm:w-32"
        style={{
          background: isOmega
            ? 'linear-gradient(90deg, transparent 0%, rgba(250,204,21,0.35) 16%, rgba(254,249,195,0.96) 44%, #FFFFFF 50%, rgba(254,249,195,0.96) 56%, rgba(250,204,21,0.35) 84%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(239,68,68,0.38) 16%, rgba(254,215,170,0.94) 44%, #FFFFFF 50%, rgba(254,215,170,0.94) 56%, rgba(239,68,68,0.38) 84%, transparent 100%)',
          boxShadow: isOmega
            ? '0 0 42px rgba(250,204,21,0.95)'
            : '0 0 42px rgba(249,115,22,0.95)',
        }}
      />

      {/* Expanding Ground Impact Shockwave */}
      <div
        className="animate-exterminatus-ring absolute h-28 w-28 rounded-full border-4"
        style={{
          borderColor: isOmega ? 'rgba(254,240,138,0.9)' : 'rgba(253,186,116,0.9)',
        }}
      />

      {/* Gothic EXTERMINATUS Title */}
      <div className="animate-exterminatus-text relative z-10 flex flex-col items-center text-center px-3">
        <span className="rounded bg-black/75 border border-amber-300/75 px-3 py-1 font-pixel text-lg sm:text-2xl font-black tracking-[0.2em] text-amber-100 drop-shadow-[0_0_16px_rgba(251,191,36,0.95)]">
          {isOmega ? 'OMEGA EXTERMINATUS' : 'EXTERMINATUS'}
        </span>
        <span className="mt-1 rounded bg-rose-950/85 border border-amber-400/50 px-2 py-0.5 font-pixel text-[10px] tracking-[0.18em] text-amber-200">
          OANH TẠC QUỸ ĐẠO · 15 Ô TOÀN BẢNG
        </span>
      </div>
    </div>
  );
};

/**
 * 3. Raven Guard Lightning Claw Ambush & Aeldari Divination CRIT / Glass Crack Overlay
 */
export const AmbushAeldariOverlay: React.FC<{
  ambushMult: number;
  fortuneMult?: number;
  seq: number;
  show: boolean;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({ ambushMult, fortuneMult, seq, show, fastMode = false, isTurboMode = false }) => {
  if (!show) return null;
  const hasAmbush = ambushMult > 1.001;
  const hasFortuneCrit = fortuneMult !== undefined && fortuneMult > 1.001;
  const hasFortuneMiss = fortuneMult !== undefined && fortuneMult < 0.999;

  if (!hasAmbush && !hasFortuneCrit && !hasFortuneMiss) return null;

  const speedClass = isTurboMode
    ? 'aeldari-speed-turbo'
    : fastMode
      ? 'aeldari-speed-fast'
      : 'aeldari-speed-normal';

  const fateMotes = [
    'aeldari-mote-0',
    'aeldari-mote-1',
    'aeldari-mote-2',
    'aeldari-mote-3',
    'aeldari-mote-4',
    'aeldari-mote-5',
    'aeldari-mote-6',
    'aeldari-mote-7',
    'aeldari-mote-8',
    'aeldari-mote-9',
    'aeldari-mote-10',
    'aeldari-mote-11',
  ];

  const missShards = [
    'aeldari-shard-0',
    'aeldari-shard-1',
    'aeldari-shard-2',
    'aeldari-shard-3',
    'aeldari-shard-4',
    'aeldari-shard-5',
  ];

  return (
    <div
      key={seq}
      className={`pointer-events-none absolute inset-0 z-35 overflow-hidden rounded-lg ${speedClass}`}
      aria-hidden="true"
    >
      {/* 3A. Raven Guard: 3 Glowing Cyan-Amber Lightning Claw Slashes */}
      {hasAmbush && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <defs>
              <linearGradient id="rgClawGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="52%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
              <filter id="rgClawGlow">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 42 18 Q 190 78 362 172"
              stroke="url(#rgClawGrad)"
              strokeWidth="6.5"
              strokeLinecap="round"
              filter="url(#rgClawGlow)"
              className="animate-ambush-claw"
            />
            <path
              d="M 26 50 Q 178 112 346 202"
              stroke="url(#rgClawGrad)"
              strokeWidth="5.5"
              strokeLinecap="round"
              filter="url(#rgClawGlow)"
              className="animate-ambush-claw"
              style={{ animationDelay: '55ms' }}
            />
            <path
              d="M 68 8 Q 214 58 380 144"
              stroke="#E0F2FE"
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#rgClawGlow)"
              className="animate-ambush-claw"
              style={{ animationDelay: '105ms' }}
            />
          </svg>
          <div className="animate-ambush-banner relative z-10 rounded-lg border-2 border-cyan-300/90 bg-slate-950/90 px-3.5 py-1.5 shadow-[0_0_24px_rgba(34,211,238,0.65)]">
            <span className="font-pixel text-sm sm:text-base font-black tracking-[0.14em] text-amber-200 drop-shadow-[0_0_10px_rgba(56,189,248,0.85)]">
              ⚡ PHỤC KÍCH ×{ambushMult.toFixed(2).replace(/\.00$/, '')}!
            </span>
          </div>
        </div>
      )}

      {/* 3B. Aeldari Divination CRIT: Ulthwé Farseer Astral Rune Circle, Spirit Lightning & Fate Stars */}
      {hasFortuneCrit && (
        <div
          className={`absolute inset-0 flex ${hasAmbush ? 'items-start pt-3' : 'items-center'} justify-center`}
        >
          {/* Astral Ulthwé radial veil + diagonal sheen beams */}
          <div className="animate-aeldari-veil absolute inset-0" />
          <div className="animate-aeldari-sweep-beam aeldari-beam-1 pointer-events-none absolute inset-y-[-20%] w-24" />
          <div className="animate-aeldari-sweep-beam aeldari-beam-2 pointer-events-none absolute inset-y-[-20%] w-16" />

          {/* Expanding shockwave rings from the Spirit Stone eye */}
          <div className="animate-aeldari-wave absolute h-20 w-20 rounded-full border-2 border-amber-200/90 shadow-[0_0_16px_rgba(253,224,71,0.75)]" />
          <div className="animate-aeldari-wave aeldari-delay-120 absolute h-20 w-20 rounded-full border-2 border-fuchsia-300/85 shadow-[0_0_16px_rgba(232,121,249,0.7)]" />
          <div className="animate-aeldari-wave aeldari-delay-260 absolute h-20 w-20 rounded-full border border-teal-300/85" />

          {/* Rotating Wraithbone Rune Mandala + Light Rays + Triple Spirit Lightning + Orbiters */}
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <defs>
              <linearGradient id="aeldariBoltGold" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="38%" stopColor="#FDE047" />
                <stop offset="72%" stopColor="#E879F9" />
                <stop offset="100%" stopColor="#2DD4BF" />
              </linearGradient>
              <linearGradient id="aeldariBoltCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#5EEAD4" />
                <stop offset="50%" stopColor="#F0ABFC" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
              <radialGradient id="aeldariEyeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#5EEAD4" stopOpacity="0.6" />
                <stop offset="70%" stopColor="#C026D3" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="aeldariRayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0" />
                <stop offset="50%" stopColor="#FDE047" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
              </linearGradient>
              <filter id="aeldariGlow">
                <feGaussianBlur stdDeviation="2.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Spinning radiant sunburst rays behind the mandala */}
            <g className="animate-aeldari-rays">
              <polygon points="200,110 186,0 214,0" fill="url(#aeldariRayGrad)" />
              <polygon points="200,110 186,220 214,220" fill="url(#aeldariRayGrad)" />
              <polygon points="200,110 40,68 48,46" fill="url(#aeldariRayGrad)" />
              <polygon points="200,110 360,152 352,174" fill="url(#aeldariRayGrad)" />
              <polygon points="200,110 360,68 352,46" fill="url(#aeldariRayGrad)" />
              <polygon points="200,110 40,152 48,174" fill="url(#aeldariRayGrad)" />
            </g>

            {/* Center spirit-stone glow pulse */}
            <circle
              cx="200"
              cy="110"
              r="78"
              fill="url(#aeldariEyeGlow)"
              className="animate-aeldari-eye"
            />

            {/* Outer counter-rotating celestial Wraithbone ring (self-drawing stroke) */}
            <g className="animate-aeldari-ring-outer">
              <circle
                cx="200"
                cy="110"
                r="86"
                stroke="#FDE047"
                strokeWidth="1.9"
                strokeDasharray="540"
                className="animate-aeldari-circle-draw"
                opacity="0.92"
              />
              <circle
                cx="200"
                cy="110"
                r="76"
                stroke="#5EEAD4"
                strokeWidth="1.2"
                strokeDasharray="4 6"
                opacity="0.8"
              />
              {/* 8 Eldar cardinal fate ticks */}
              <path
                d="M200 18 L205 34 L195 34 Z M200 202 L205 186 L195 186 Z M108 110 L124 105 L124 115 Z M292 110 L276 105 L276 115 Z"
                fill="#FEF08A"
                opacity="0.95"
              />
              <path
                d="M140 50 L149 59 M260 50 L251 59 M140 170 L149 161 M260 170 L251 161"
                stroke="#F0ABFC"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>

            {/* Inner rotating sacred geometry (self-drawing hexagram + Aeldari diamond eye) */}
            <g className="animate-aeldari-ring-inner">
              <circle
                cx="200"
                cy="110"
                r="58"
                stroke="#E879F9"
                strokeWidth="1.6"
                opacity="0.88"
              />
              <polygon
                points="200,52 250,139 150,139"
                stroke="#FEF08A"
                strokeWidth="1.8"
                fill="rgba(168,85,247,0.14)"
                strokeDasharray="340"
                className="animate-aeldari-hex-draw"
              />
              <polygon
                points="200,168 250,81 150,81"
                stroke="#5EEAD4"
                strokeWidth="1.8"
                fill="rgba(45,212,191,0.1)"
                strokeDasharray="340"
                className="animate-aeldari-hex-draw"
              />
              {/* Central Farseer Spirit Stone Diamond */}
              <polygon
                points="200,74 220,110 200,146 180,110"
                stroke="#FEF9C3"
                strokeWidth="2"
                fill="rgba(94,234,212,0.28)"
              />
            </g>

            {/* 4 Orbiting Spirit-Stone satellites */}
            <g className="animate-aeldari-orbiters" filter="url(#aeldariGlow)">
              <polygon points="200,18 205,26 200,34 195,26" fill="#5EEAD4" />
              <polygon points="200,186 205,194 200,202 195,194" fill="#FDE047" />
              <polygon points="108,110 116,105 124,110 116,115" fill="#F0ABFC" />
              <polygon points="276,110 284,105 292,110 284,115" fill="#5EEAD4" />
            </g>

            {/* Main twin-arch astral spirit lightning bolts (cascade draw) */}
            <g filter="url(#aeldariGlow)" className="animate-aeldari-rune">
              <path
                d="M202 0 L176 54 L212 64 L172 110 L216 122 L178 176 L206 188 L194 220"
                stroke="url(#aeldariBoltGold)"
                strokeWidth="6.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="340"
                className="animate-aeldari-bolt-draw"
              />
              <path
                d="M202 0 L176 54 L212 64 L172 110 L216 122 L178 176 L206 188 L194 220"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="340"
                className="animate-aeldari-bolt-draw"
              />
              {/* Left flanking spirit arc */}
              <path
                d="M92 0 L132 52 L114 68 L178 110 L118 152 L134 168 L96 220"
                stroke="url(#aeldariBoltCyan)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="320"
                className="animate-aeldari-bolt-draw aeldari-delay-100"
                opacity="0.88"
              />
              {/* Right flanking spirit arc */}
              <path
                d="M308 0 L268 52 L286 68 L222 110 L282 152 L266 168 L304 220"
                stroke="url(#aeldariBoltCyan)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="320"
                className="animate-aeldari-bolt-draw aeldari-delay-100"
                opacity="0.88"
              />
            </g>
          </svg>

          {/* Double wave bursting fate star motes */}
          <div className="absolute inset-0 flex items-center justify-center">
            {fateMotes.map((cls) => (
              <span key={`w1-${cls}`} className={`aeldari-mote ${cls}`} />
            ))}
            {fateMotes.map((cls) => (
              <span key={`w2-${cls}`} className={`aeldari-mote aeldari-mote-wave2 ${cls}`} />
            ))}
          </div>

          {/* Ornate Ulthwé Farseer CRIT Banner */}
          <div className="animate-aeldari-banner relative z-10 overflow-hidden rounded-lg border-2 border-amber-200 bg-gradient-to-r from-[#1E1038]/95 via-[#2E1065]/95 to-[#134E4A]/92 px-5 py-2 shadow-[0_0_32px_rgba(232,121,249,0.72),0_0_18px_rgba(94,234,212,0.5),inset_0_1px_0_rgba(254,249,195,0.65)]">
            <span className="animate-aeldari-sheen pointer-events-none absolute inset-0" />
            <div className="relative z-10 flex items-center gap-2.5">
              <span className="animate-aeldari-gem text-xs text-teal-300 drop-shadow-[0_0_8px_rgba(94,234,212,0.95)]">◆</span>
              <div className="flex flex-col items-center leading-tight">
                <span className="font-display text-[9px] font-bold uppercase tracking-[0.22em] text-teal-200/95">
                  Tiên Tri Đại Cát
                </span>
                <span className="font-pixel text-base sm:text-lg font-black tracking-[0.12em] text-amber-200 drop-shadow-[0_0_12px_rgba(253,224,71,0.85)]">
                  ×{fortuneMult!.toFixed(2).replace(/\.00$/, '')}!
                </span>
              </div>
              <span className="animate-aeldari-gem text-xs text-teal-300 drop-shadow-[0_0_8px_rgba(94,234,212,0.95)]">◆</span>
            </div>
          </div>
        </div>
      )}

      {/* 3C. Aeldari Divination MISS (×0.75): Shattered Spirit-Stone Astral Mirror */}
      {hasFortuneMiss && (
        <div className="animate-aeldari-crack absolute inset-0 flex items-center justify-center">
          {/* Frosted indigo mirror wash + brief white-violet impact flash */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-purple-950/30 to-slate-950/42 backdrop-blur-[1px]" />
          <div className="animate-aeldari-miss-flash pointer-events-none absolute inset-0" />

          {/* Spiderweb crystalline fractures radiating from a splitting diamond */}
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <defs>
              <radialGradient id="aeldariMissCore" cx="50%" cy="50%" r="48%">
                <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.54" />
                <stop offset="42%" stopColor="#818CF8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="110" r="88" fill="url(#aeldariMissCore)" />
            {/* Cracked Farseer mirror circle spinning slightly backward */}
            <circle
              cx="200"
              cy="110"
              r="58"
              stroke="#C4B5FD"
              strokeWidth="1.5"
              strokeDasharray="16 5 8 7"
              opacity="0.78"
              className="animate-aeldari-miss-ring"
            />
            {/* Primary jagged lightning fractures */}
            <path
              d="M200 110 L166 72 L122 36 M200 110 L238 68 L286 24 M200 110 L264 114 L344 134 M200 110 L234 158 L272 204 M200 110 L160 156 L112 198 M200 110 L132 108 L48 96"
              stroke="#EDE9FE"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-aeldari-crack-lines"
            />
            {/* Secondary spiderweb cross-cracks rippled slightly after primary */}
            <path
              d="M166 72 L200 58 L238 68 M238 68 L264 114 M264 114 L234 158 M234 158 L160 156 M160 156 L132 108 M132 108 L166 72 M122 36 L82 30 M286 24 L322 18 M112 198 L76 194"
              stroke="#A5B4FC"
              strokeWidth="1.4"
              opacity="0.86"
              className="animate-aeldari-crack-lines aeldari-delay-120"
            />
            {/* Splitting central Spirit Stone diamond halves */}
            <polygon
              points="200,76 200,144 182,110"
              stroke="#DDD6FE"
              strokeWidth="1.8"
              fill="rgba(129,140,248,0.22)"
              className="animate-aeldari-split-left"
            />
            <polygon
              points="200,76 218,110 200,144"
              stroke="#F5F3FF"
              strokeWidth="1.8"
              fill="rgba(196,181,253,0.18)"
              className="animate-aeldari-split-right"
            />
          </svg>

          {/* 10 falling / tumbling fractured mirror shards */}
          <div className="absolute inset-0 flex items-center justify-center">
            {missShards.map((cls) => (
              <span key={cls} className={`aeldari-shard ${cls}`} />
            ))}
            <span className="aeldari-shard aeldari-shard-6" />
            <span className="aeldari-shard aeldari-shard-7" />
            <span className="aeldari-shard aeldari-shard-8" />
            <span className="aeldari-shard aeldari-shard-9" />
          </div>

          {/* Fractured Fate Banner */}
          <div className="animate-aeldari-miss-banner relative z-10 overflow-hidden rounded-lg border-2 border-indigo-200/80 bg-[#17122B]/94 px-4 py-1.5 shadow-[0_0_24px_rgba(165,180,252,0.45),inset_0_1px_0_rgba(237,233,254,0.35)]">
            <div className="flex flex-col items-center leading-tight">
              <span className="font-display text-[9px] font-bold uppercase tracking-[0.2em] text-indigo-200/85">
                ✧ Quẻ Vỡ · Trượt ✧
              </span>
              <span className="font-pixel text-sm sm:text-base font-black tracking-[0.14em] text-purple-200 drop-shadow-[0_0_10px_rgba(196,181,253,0.6)]">
                ×{fortuneMult!.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 4. Red Button Ignition Wave sweeping up across the 3×5 grid + Mechanicus Golden Cog Spark
 */
export const RedButtonIgnitionOverlay: React.FC<{ fx: RedButtonIgnitionFxState | null }> = ({ fx }) => {
  if (!fx) return null;
  return (
    <div
      key={fx.seq}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-lg"
      aria-hidden="true"
    >
      {/* Rising Red-Gold Ignition Wave */}
      <div
        className="animate-ignition-wave absolute inset-x-0 bottom-0 h-3/4"
        style={{
          background:
            'linear-gradient(0deg, rgba(220,38,38,0.58) 0%, rgba(245,158,11,0.42) 48%, rgba(254,240,138,0.22) 78%, transparent 100%)',
        }}
      />

      {/* Mechanicus Golden Cog Spark jumping up toward Cơ Giáo badge */}
      {fx.isMechanicus && (
        <div className="animate-cog-spark-jump absolute top-2 right-6 flex items-center gap-1 rounded-full border border-amber-300/90 bg-amber-950/90 px-2 py-0.5 shadow-[0_0_16px_rgba(251,191,36,0.9)]">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-amber-300" fill="none">
            <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="2.2" />
            <path
              d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M19.1 4.9L17 7M7 17L4.9 19.1"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-pixel text-[10px] font-bold text-amber-200">
            CƠ GIÁO{fx.mechanicusMult && fx.mechanicusMult > 1 ? ` ×${fx.mechanicusMult.toFixed(2)}` : '+'}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * 5B. Compact Tumbling Crimson-Violet Chaos Die in top-right corner of 3×5 grid for dice_chaos Bosses
 */
export const BossChaosDieBadge: React.FC<{
  activeBoss: BossDef | null;
  isSpinning: boolean;
  bossChaosRoll?: number;
}> = ({ activeBoss, isSpinning, bossChaosRoll }) => {
  if (!activeBoss || activeBoss.modifierType !== 'dice_chaos') return null;

  const hasResult = !isSpinning && bossChaosRoll !== undefined;
  const isFavorable = hasResult && bossChaosRoll! >= 1;
  const isUnfavorable = hasResult && bossChaosRoll! < 1;

  return (
    <div
      className={`pointer-events-none absolute top-1.5 right-1.5 z-25 flex items-center gap-1.5 rounded-md border px-2 py-1 backdrop-blur-sm transition-colors ${
        isSpinning
          ? 'border-fuchsia-400/80 bg-purple-950/90 text-fuchsia-200 shadow-[0_0_12px_rgba(192,38,211,0.55)]'
          : isFavorable
            ? 'border-amber-300/90 bg-amber-950/90 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.65)]'
            : isUnfavorable
              ? 'border-rose-400/90 bg-rose-950/90 text-rose-200 shadow-[0_0_14px_rgba(244,63,94,0.65)]'
              : 'border-fuchsia-500/60 bg-slate-950/85 text-fuchsia-200'
      }`}
      title="Xúc Xắc Hỗn Mang của Trùm (thay đổi hệ số mỗi lượt quay)"
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-4 w-4 shrink-0 ${isSpinning ? 'animate-chaos-die-tumble' : ''}`}
        fill="none"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="3.5"
          fill={isFavorable ? '#78350F' : isUnfavorable ? '#881337' : '#581C87'}
          stroke={isFavorable ? '#FDE047' : isUnfavorable ? '#FDA4AF' : '#E879F9'}
          strokeWidth="1.8"
        />
        <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
        <circle cx="15.5" cy="8.5" r="1.5" fill="currentColor" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        <circle cx="8.5" cy="15.5" r="1.5" fill="currentColor" />
        <circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" />
      </svg>
      <span className="font-mono-num text-[11px] font-black leading-none">
        {isSpinning
          ? '×?.??'
          : bossChaosRoll !== undefined
            ? `×${bossChaosRoll.toFixed(2)}`
            : '×0.7–1.4'}
      </span>
    </div>
  );
};

const SHIELD_SHARDS = [
  { dx: '-46px', dy: '-26px', dr: '-140deg' },
  { dx: '48px', dy: '-30px', dr: '130deg' },
  { dx: '-34px', dy: '28px', dr: '-105deg' },
  { dx: '38px', dy: '26px', dr: '115deg' },
  { dx: '0px', dy: '-42px', dr: '85deg' },
  { dx: '-56px', dy: '4px', dr: '-175deg' },
];

/**
 * 5C. Shield Break Shards + Khorne Crimson Skull flying toward ☠ X/8 counter
 */
export const ShieldBreakOverlay: React.FC<{ fx: ShieldBreakFxState | null }> = ({ fx }) => {
  const [skullVec, setSkullVec] = useState<{
    startX: number;
    startY: number;
    dx: number;
    dy: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!fx) {
      setSkullVec(null);
      return;
    }
    const shieldEl =
      document.querySelector('[data-shield-bar]') ??
      document.querySelector('[data-slot-grid]');
    const khorneEl = document.querySelector('[data-khorne-skull-badge]');
    const sRect = shieldEl?.getBoundingClientRect();
    const startX = sRect ? sRect.left + sRect.width / 2 : window.innerWidth * 0.5;
    const startY = sRect ? sRect.top + sRect.height / 2 : window.innerHeight * 0.34;

    if (fx.isKhorne && khorneEl) {
      const kRect = khorneEl.getBoundingClientRect();
      setSkullVec({
        startX,
        startY,
        dx: kRect.left + kRect.width / 2 - startX,
        dy: kRect.top + kRect.height / 2 - startY,
      });
    } else {
      setSkullVec({
        startX,
        startY,
        dx: 0,
        dy: -48,
      });
    }
  }, [fx]);

  if (!fx || !skullVec) return null;

  return (
    <div
      key={fx.seq}
      className="pointer-events-none fixed inset-0 z-[92] overflow-hidden"
      aria-hidden="true"
    >
      {/* Shattered Ceramite Shield Shards */}
      <div
        className="fixed"
        style={{ left: `${skullVec.startX}px`, top: `${skullVec.startY}px` }}
      >
        {SHIELD_SHARDS.map((s, idx) => (
          <span
            key={idx}
            className="animate-shield-shard absolute block h-2.5 w-2.5"
            style={
              {
                clipPath: 'polygon(50% 0%, 100% 60%, 35% 100%, 0% 45%)',
                backgroundColor: fx.isKhorne ? '#FB7185' : '#38BDF8',
                boxShadow: fx.isKhorne
                  ? '0 0 10px rgba(244,63,94,0.85)'
                  : '0 0 10px rgba(56,189,248,0.85)',
                '--dx': s.dx,
                '--dy': s.dy,
                '--dr': s.dr,
              } as React.CSSProperties
            }
          />
        ))}
        <span className="animate-shield-shard absolute -translate-x-1/2 -translate-y-4 whitespace-nowrap rounded border border-sky-300/75 bg-slate-950/90 px-2 py-0.5 font-pixel text-[10px] font-bold text-sky-200 shadow-lg" style={{ '--dx': '0px', '--dy': '-28px', '--dr': '0deg' } as React.CSSProperties}>
          {fx.isKhorne
            ? `☠ KHORNE ĐẬP GIÁP${fx.skullsGained ? ` +${fx.skullsGained} SỌ` : ''}!`
            : '💥 VỠ GIÁP!'}
        </span>
      </div>

      {/* Khorne Crimson Skull Flying to ☠ X/8 Counter */}
      {fx.isKhorne && (
        <div
          className="animate-ticket-beam-fly fixed flex items-center justify-center"
          style={
            {
              left: `${skullVec.startX}px`,
              top: `${skullVec.startY}px`,
              '--tx': `${skullVec.dx}px`,
              '--ty': `${skullVec.dy}px`,
              '--cx': '28px',
            } as React.CSSProperties
          }
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-amber-300 bg-rose-700 text-xs font-bold text-amber-100 shadow-[0_0_16px_rgba(244,63,94,0.95)]">
            ☠
          </span>
        </div>
      )}
    </div>
  );
};

const EMBER_SEEDS = [
  { side: 'left', offset: '1.2%', bottom: '8%', size: 4, dur: '4.8s', delay: '0s', ex: '16px', color: '#F97316' },
  { side: 'left', offset: '2.8%', bottom: '24%', size: 3, dur: '6.1s', delay: '1.1s', ex: '22px', color: '#FACC15' },
  { side: 'left', offset: '1.6%', bottom: '42%', size: 5, dur: '5.3s', delay: '2.3s', ex: '14px', color: '#EF4444' },
  { side: 'left', offset: '3.2%', bottom: '62%', size: 3, dur: '6.4s', delay: '0.6s', ex: '18px', color: '#FB923C' },
  { side: 'left', offset: '0.9%', bottom: '18%', size: 4, dur: '5.8s', delay: '3.0s', ex: '20px', color: '#FDE047' },
  { side: 'left', offset: '2.2%', bottom: '52%', size: 3, dur: '4.9s', delay: '1.8s', ex: '15px', color: '#DC2626' },
  { side: 'right', offset: '1.2%', bottom: '10%', size: 4, dur: '5.1s', delay: '0.4s', ex: '-18px', color: '#F97316' },
  { side: 'right', offset: '2.6%', bottom: '28%', size: 3, dur: '6.0s', delay: '1.6s', ex: '-22px', color: '#FACC15' },
  { side: 'right', offset: '1.5%', bottom: '46%', size: 5, dur: '5.4s', delay: '2.7s', ex: '-16px', color: '#EF4444' },
  { side: 'right', offset: '3.1%', bottom: '66%', size: 3, dur: '6.5s', delay: '0.9s', ex: '-20px', color: '#FB923C' },
  { side: 'right', offset: '0.8%', bottom: '20%', size: 4, dur: '5.7s', delay: '3.4s', ex: '-15px', color: '#FDE047' },
  { side: 'right', offset: '2.3%', bottom: '56%', size: 3, dur: '4.7s', delay: '2.1s', ex: '-18px', color: '#DC2626' },
];

/**
 * 7. Campaign Tier 4 (CD 48–52) Forge Embers floating along screen edges
 * Automatically paused when any modal is open via `.modal-open-pause-bg .forge-ember`
 */
export const ForgeEmbersBackdrop: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {EMBER_SEEDS.map((e, i) => (
        <span
          key={i}
          className="forge-ember absolute rounded-full"
          style={
            {
              [e.side]: e.offset,
              bottom: e.bottom,
              width: `${e.size}px`,
              height: `${e.size}px`,
              backgroundColor: e.color,
              boxShadow: `0 0 ${e.size * 2.5}px ${e.color}`,
              '--edur': e.dur,
              '--edelay': e.delay,
              '--ex': e.ex,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
