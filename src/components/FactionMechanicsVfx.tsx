import React, { useEffect, useState } from 'react';
import { formatMoney } from '../engine/slotEngine';
import { PatternCoord } from '../types/game';

/* ============================================================================
 * 1. THƯƠNG ĐOÀN ROGUE (4+): CENTER-SCREEN 3D COIN FLIP OVERLAY
 * ============================================================================ */
export interface RogueCoinFlipEvent {
  seq: number;
  isHeads: boolean;
  bonusCoins: number;
  coinsBefore: number;
  nextDeadline: number;
}

export const RogueCoinFlipOverlay: React.FC<{
  event: RogueCoinFlipEvent | null;
  onDismiss?: () => void;
}> = ({ event, onDismiss }) => {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!event) {
      setRevealed(false);
      return;
    }
    setRevealed(false);
    const id = window.setTimeout(() => setRevealed(true), 920);
    return () => window.clearTimeout(id);
  }, [event]);

  if (!event) return null;

  return (
    <div
      key={event.seq}
      onClick={() => {
        if (revealed && onDismiss) onDismiss();
      }}
      className="fixed inset-0 z-[97] flex items-center justify-center bg-black/80 backdrop-blur-[4px] select-none"
      style={{ perspective: '1100px' }}
    >
      <div className="relative flex flex-col items-center gap-4 px-6 py-5">
        {/* Top Imperial Rogue Trader Header */}
        <div className="text-center">
          <div className="font-mono text-[10px] font-black uppercase tracking-[0.26em] text-teal-300/90">
            THƯƠNG ĐOÀN ROGUE · CHIẾN DỊCH {event.nextDeadline}
          </div>
          <div className="mt-0.5 text-lg font-black uppercase tracking-[0.12em] text-amber-200 drop-shadow-[0_2px_10px_rgba(245,158,11,0.5)]">
            TUNG ĐỒNG XU GIAO KÈO
          </div>
        </div>

        {/* Radiant Backdrop Halo when revealed */}
        <div className="relative flex h-44 w-44 items-center justify-center">
          {revealed && event.isHeads && (
            <div
              className="pointer-events-none absolute -inset-8 rounded-full animate-custodes-sunburst"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.55) 20deg, transparent 42deg, rgba(45,212,191,0.45) 75deg, transparent 102deg, rgba(251,191,36,0.6) 150deg, transparent 180deg, rgba(253,224,71,0.5) 235deg, transparent 270deg, rgba(45,212,191,0.4) 320deg, transparent 360deg)',
              }}
            />
          )}

          {/* 3D Spinning Coin */}
          <div
            className={`relative h-36 w-36 ${
              event.isHeads ? 'animate-rogue-coin-heads' : 'animate-rogue-coin-tails'
            }`}
          >
            {/* FRONT FACE — NGỬA (HEADS / AQUILA GOLD) */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-[5px] border-amber-300 bg-[radial-gradient(circle_at_32%_28%,#FEF08A_0%,#F59E0B_48%,#92400E_100%)] shadow-[0_0_42px_rgba(245,158,11,0.85),inset_0_0_16px_rgba(255,255,255,0.65)]"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="absolute inset-2 rounded-full border-2 border-dashed border-amber-950/45" />
              <svg viewBox="0 0 64 64" className="h-16 w-16 text-amber-950 drop-shadow-[0_1px_1px_rgba(255,247,205,0.75)]">
                <path
                  fill="currentColor"
                  d="M32 10l5 8 15-4-6 12 8 6-14 4-4 14-4-8-4 8-4-14-14-4 8-6-6-12 15 4z"
                />
                <circle cx="32" cy="30" r="5" fill="#FEF08A" />
              </svg>
              <span className="mt-0.5 font-mono text-[11px] font-black uppercase tracking-[0.22em] text-amber-950">
                NGỬA · +20%
              </span>
            </div>

            {/* BACK FACE — XẤP (TAILS / OBSIDIAN SKULL) */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-[5px] border-stone-500 bg-[radial-gradient(circle_at_35%_28%,#57534E_0%,#292524_55%,#0C0A09_100%)] shadow-[0_0_26px_rgba(0,0,0,0.9),inset_0_0_14px_rgba(168,162,158,0.28)]"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="absolute inset-2 rounded-full border-2 border-dashed border-stone-400/30" />
              <svg viewBox="0 0 64 64" className="h-14 w-14 text-stone-400">
                <path
                  fill="currentColor"
                  d="M32 12c-10 0-17 7-17 16 0 6 3 10 6 13v7h22v-7c3-3 6-7 6-13 0-9-7-16-17-16zm-7 19a3.5 3.5 0 110-7 3.5 3.5 0 010 7zm14 0a3.5 3.5 0 110-7 3.5 3.5 0 010 7zm-10 12v-5h2v5h-2zm6 0v-5h2v5h-2z"
                />
              </svg>
              <span className="mt-0.5 font-mono text-[11px] font-black uppercase tracking-[0.22em] text-stone-300">
                XẤP
              </span>
            </div>
          </div>
        </div>

        {/* Result Banner */}
        <div
          className={`min-h-[62px] text-center transition-all duration-300 ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          {event.isHeads ? (
            <div className="rounded-md border border-amber-300/80 bg-gradient-to-r from-amber-950/90 via-amber-900/90 to-teal-950/90 px-5 py-2.5 shadow-[0_0_28px_rgba(245,158,11,0.5)]">
              <div className="font-mono text-sm font-black uppercase tracking-[0.14em] text-amber-200">
                ★ NGỬA! TÀI LỘC THƯƠNG ĐOÀN +20% ★
              </div>
              <div className="mt-0.5 font-mono text-base font-black text-emerald-300">
                +{formatMoney(event.bonusCoins)} Φ NGAY LẬP TỨC!
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-stone-600/80 bg-stone-950/90 px-5 py-2.5 shadow-[0_0_20px_rgba(0,0,0,0.75)]">
              <div className="font-mono text-sm font-black uppercase tracking-[0.14em] text-stone-300">
                XẤP — KHÔNG NHẬN ĐƯỢC THƯỞNG
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-stone-400">
                Thương Đoàn giữ nguyên ngân khố bước vào Chiến Dịch {event.nextDeadline}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. THƯ VIỆN ASTARTES (4+ LIGHTNING & 6+ WARP KNOWLEDGE STEAL) OVERLAY
 * ============================================================================ */
export interface ScholarXpFxEvent {
  seq: number;
  kind: 'lightning_10' | 'warp_666';
  xpGain: number;
}

export const ScholarXpFxOverlay: React.FC<{
  event: ScholarXpFxEvent | null;
}> = ({ event }) => {
  const [coords, setCoords] = useState<{
    tx: number;
    ty: number;
    sx: number;
    sy: number;
  } | null>(null);

  useEffect(() => {
    if (!event) {
      setCoords(null);
      return;
    }
    const xpEl = document.querySelector('[data-xp-buy-btn]') as HTMLElement | null;
    const gridEl = document.querySelector('[data-slot-grid]') as HTMLElement | null;
    const xpRect = xpEl?.getBoundingClientRect();
    const gridRect = gridEl?.getBoundingClientRect();

    const rawTx = xpRect ? xpRect.left + xpRect.width * 0.5 : 130;
    const rawTy = xpRect ? xpRect.top + xpRect.height * 0.5 : 140;
    const tx = Math.max(72, Math.min(window.innerWidth - 72, rawTx));
    const ty = Math.max(36, Math.min(window.innerHeight - 48, rawTy));
    const sx = gridRect ? gridRect.left + gridRect.width * 0.5 : window.innerWidth * 0.5;
    const sy = gridRect ? gridRect.top + gridRect.height * 0.5 : window.innerHeight * 0.45;
    setCoords({ tx, ty, sx, sy });
  }, [event]);

  if (!event || !coords) return null;

  if (event.kind === 'lightning_10') {
    const startX = Math.max(24, coords.tx + 28);
    const topY = 0;
    const mid1X = coords.tx - 18;
    const mid1Y = coords.ty * 0.34;
    const mid2X = coords.tx + 22;
    const mid2Y = coords.ty * 0.68;

    return (
      <div key={event.seq} className="pointer-events-none fixed inset-0 z-[94] overflow-hidden">
        <svg className="h-full w-full animate-scholar-lightning">
          <defs>
            <filter id="scholarBoltGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Outer cyan plasma glow */}
          <polyline
            points={`${startX},${topY} ${mid1X},${mid1Y} ${mid2X},${mid2Y} ${coords.tx},${coords.ty}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
            filter="url(#scholarBoltGlow)"
          />
          {/* White-hot lightning core */}
          <polyline
            points={`${startX},${topY} ${mid1X},${mid1Y} ${mid2X},${mid2Y} ${coords.tx},${coords.ty}`}
            fill="none"
            stroke="#F0F9FF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Impact spark ring */}
          <circle
            cx={coords.tx}
            cy={coords.ty}
            r="26"
            fill="rgba(56,189,248,0.28)"
            stroke="#BAE6FD"
            strokeWidth="2.5"
          />
        </svg>

        {/* Floating +1 XP badge at Buy XP button */}
        <div
          className="fixed animate-scholar-xp-pop rounded border border-sky-300/90 bg-sky-950/95 px-2.5 py-1 font-mono text-xs font-black uppercase tracking-wider text-sky-100 shadow-[0_0_20px_rgba(56,189,248,0.85)]"
          style={{ left: coords.tx, top: Math.max(24, coords.ty - 14) }}
        >
          ⚡ THƯ VIỆN · +{event.xpGain} XP!
        </div>
      </div>
    );
  }

  // kind === 'warp_666': Psychic Warp knowledge stolen from 6-6-6 center -> XP Buy button
  const dx = coords.tx - coords.sx;
  const dy = coords.ty - coords.sy;
  const runes = ['Ψ', '✦', 'Ω', '⚡', 'Ψ'];

  return (
    <div key={event.seq} className="pointer-events-none fixed inset-0 z-[94] overflow-hidden">
      {runes.map((glyph, idx) => (
        <div
          key={idx}
          className="fixed flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-indigo-300/90 bg-indigo-950/90 font-mono text-sm font-black text-sky-200 shadow-[0_0_18px_rgba(129,140,248,0.95)] animate-scholar-warp-orb"
          style={
            {
              left: coords.sx + (idx - 2) * 26,
              top: coords.sy,
              '--wx': `${dx - (idx - 2) * 26}px`,
              '--wy': `${dy}px`,
              '--wdelay': `${idx * 65}ms`,
            } as React.CSSProperties
          }
        >
          {glyph}
        </div>
      ))}

      <div
        className="fixed animate-scholar-xp-pop rounded border border-indigo-300/90 bg-gradient-to-r from-indigo-950/95 via-sky-950/95 to-purple-950/95 px-3 py-1 font-mono text-[11px] font-black uppercase tracking-wider text-sky-100 shadow-[0_0_24px_rgba(99,102,241,0.9)]"
        style={{ left: coords.tx, top: Math.max(24, coords.ty - 18) }}
      >
        Ψ ĐỌC TRỘM WARP · +{event.xpGain} XP!
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. ASTRA MILITARUM (4+ / ★15): ARTILLERY BARRAGE COLUMN OVERLAY
 * ============================================================================ */
export const AstraArtilleryOverlay: React.FC<{
  cols: number[];
  activeStrike: boolean;
  locksBroken?: number;
  brokenLockCells?: PatternCoord[];
  seq: number;
}> = ({ cols, activeStrike, locksBroken = 0, brokenLockCells = [], seq }) => {
  const colsLabel = cols.map((c) => c + 1).join(' & ');

  return (
    <div
      key={`astra_${seq}_${cols.join('-')}`}
      className="pointer-events-none absolute inset-0 z-[36] overflow-hidden rounded-[6px]"
    >
      {/* Persistent Artillery Zone Column Highlights (stay visible while spin resolves) */}
      {cols.map((col) => {
        const leftPct = col * 20;
        return (
          <div
            key={`col_${col}`}
            className="absolute top-0 bottom-0 transition-opacity duration-300"
            style={{
              left: `${leftPct}%`,
              width: '20%',
              background: activeStrike
                ? 'linear-gradient(180deg, rgba(251,146,60,0.42) 0%, rgba(239,68,68,0.28) 55%, rgba(34,197,94,0.24) 100%)'
                : 'linear-gradient(180deg, rgba(34,197,94,0.16) 0%, rgba(245,158,11,0.12) 100%)',
              boxShadow: activeStrike
                ? 'inset 0 0 24px rgba(251,146,60,0.85), 0 0 22px rgba(249,115,22,0.7)'
                : 'inset 0 0 14px rgba(34,197,94,0.45)',
              borderLeft: '1.5px dashed rgba(251,191,36,0.65)',
              borderRight: '1.5px dashed rgba(251,191,36,0.65)',
            }}
          >
            {/* Top Column Tag */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-emerald-950/95 px-1.5 py-0.5 font-mono text-[9px] font-black uppercase tracking-wider text-amber-200 border border-amber-400/75 shadow-[0_0_10px_rgba(245,158,11,0.55)]">
              🎯 PHÁO ×1.5
            </div>
          </div>
        );
      })}

      {/* Active Barrage Shell Streaks & Triple Explosions across both columns */}
      {activeStrike && (
        <>
          {cols.map((col, colOrder) => {
            const leftPct = col * 20;
            const colDelay = colOrder * 75;
            return (
              <React.Fragment key={`strike_${col}`}>
                {[0, 1, 2].map((rowIdx) => (
                  <React.Fragment key={`${col}_${rowIdx}`}>
                    {/* Incoming fiery shell */}
                    <div
                      className="absolute animate-astra-shell"
                      style={
                        {
                          left: `${leftPct + 8.5}%`,
                          top: `${rowIdx * 33.33 + 6}%`,
                          width: '3%',
                          height: '22%',
                          background:
                            'linear-gradient(180deg, transparent 0%, #F97316 45%, #FEF08A 100%)',
                          borderRadius: '999px',
                          boxShadow: '0 0 16px #FB923C',
                          '--sdelay': `${colDelay + rowIdx * 95}ms`,
                        } as React.CSSProperties
                      }
                    />
                    {/* Impact explosion ring */}
                    <div
                      className="absolute animate-astra-blast rounded-full border-2 border-amber-300/90"
                      style={
                        {
                          left: `${leftPct + 2}%`,
                          top: `${rowIdx * 33.33 + 4}%`,
                          width: '16%',
                          height: '26%',
                          background:
                            'radial-gradient(circle, rgba(254,240,138,0.85) 0%, rgba(249,115,22,0.55) 45%, transparent 72%)',
                          '--bdelay': `${colDelay + 110 + rowIdx * 95}ms`,
                        } as React.CSSProperties
                      }
                    />
                  </React.Fragment>
                ))}
              </React.Fragment>
            );
          })}

          {/* Shattered Boss Lock sparks */}
          {brokenLockCells.map((lc, idx) => (
            <div
              key={`lock_${idx}`}
              className="absolute flex items-center justify-center animate-astra-blast"
              style={
                {
                  left: `${lc.col * 20}%`,
                  top: `${lc.row * 33.33}%`,
                  width: '20%',
                  height: '33.33%',
                  '--bdelay': `${150 + idx * 70}ms`,
                } as React.CSSProperties
              }
            >
              <span className="rounded bg-red-950/95 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-200 border border-amber-400">
                💥 PHÁ XIỀNG!
              </span>
            </div>
          ))}

          {/* Center-top Barrage Banner */}
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-amber-400/90 bg-gradient-to-r from-emerald-950/95 via-amber-950/95 to-red-950/95 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.75)]">
            💥 OANH TẠC PHÁO BINH CỘT {colsLabel} · QUÂN NHU ×1.5
            {locksBroken > 0 ? ` · PHÁ ${locksBroken} XIỀNG!` : ''}
          </div>
        </>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. ULTRAMARINES (4+): OATH OF MOMENT (Ω ROW) STAMP & FREE RE-ROLL SWEEP
 * ============================================================================ */
export const UltramarinesOathOverlay: React.FC<{
  row: number;
  isRerolling: boolean;
  seq: number;
}> = ({ row, isRerolling, seq }) => {
  const topPct = row * 33.333;

  return (
    <div
      key={`ultra_${seq}_${row}`}
      className="pointer-events-none absolute inset-0 z-[37] overflow-hidden rounded-[6px]"
    >
      {/* Blue-Gold Ω Row Frame */}
      <div
        className={`absolute left-0 right-0 transition-all duration-200 ${
          isRerolling ? 'animate-pulse' : 'animate-ultra-oath-stamp'
        }`}
        style={{
          top: `${topPct}%`,
          height: '33.333%',
          borderTop: '2px solid rgba(56,189,248,0.88)',
          borderBottom: '2px solid rgba(56,189,248,0.88)',
          boxShadow: isRerolling
            ? 'inset 0 0 26px rgba(56,189,248,0.75), 0 0 22px rgba(37,99,235,0.8)'
            : 'inset 0 0 14px rgba(56,189,248,0.35)',
          background: isRerolling
            ? 'linear-gradient(90deg, rgba(29,78,216,0.36) 0%, rgba(56,189,248,0.28) 50%, rgba(29,78,216,0.36) 100%)'
            : 'linear-gradient(90deg, rgba(30,58,138,0.16) 0%, rgba(56,189,248,0.08) 50%, rgba(30,58,138,0.16) 100%)',
        }}
      >
        {/* Left Ω Seal Badge */}
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-amber-300 bg-blue-950/95 font-serif text-base font-black text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.85)]">
          Ω
        </div>
        {/* Right Oath Tag */}
        <div className="absolute right-1.5 top-1 rounded border border-sky-400/75 bg-blue-950/92 px-1.5 py-0.5 font-mono text-[8.5px] font-black uppercase tracking-wider text-sky-200">
          OATH Ω
        </div>

        {/* Active Re-Roll Light Shutter Sweep */}
        {isRerolling && (
          <div
            className="absolute inset-y-0 w-1/2 animate-ultra-respin-sweep"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(186,230,253,0.75) 50%, rgba(251,191,36,0.65) 70%, transparent 100%)',
            }}
          />
        )}
      </div>

      {isRerolling && (
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-sky-300/90 bg-gradient-to-r from-blue-950/95 via-sky-900/95 to-blue-950/95 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-amber-200 shadow-[0_0_22px_rgba(56,189,248,0.85)]">
          Ω OATH OF MOMENT · TÁI QUAY HÀNG {row + 1} MIỄN PHÍ!
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. TRIỀU ĐẠI NECRON (4+): EMERALD GAUSS LASER SWEEP OVERLAY
 * ============================================================================ */
export const NecronGaussOverlay: React.FC<{
  emptyRows: number[];
  emptyCols: number[];
  destroyedCells: PatternCoord[];
  payout: number;
  seq: number;
}> = ({ emptyRows, emptyCols, destroyedCells, payout, seq }) => {
  return (
    <div
      key={`necron_${seq}`}
      className="pointer-events-none absolute inset-0 z-[42] overflow-hidden rounded-[6px]"
    >
      {/* Horizontal Emerald Gauss Laser Beams */}
      {emptyRows.map((r) => (
        <div
          key={`nr_${r}`}
          className="absolute left-0 right-0 animate-necron-beam-h"
          style={{
            top: `${r * 33.333 + 11}%`,
            height: '11%',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(16,185,129,0.85) 28%, #ECFDF5 50%, rgba(16,185,129,0.85) 72%, transparent 100%)',
            boxShadow: '0 0 26px rgba(16,185,129,0.95), 0 0 44px rgba(52,211,153,0.75)',
          }}
        />
      ))}

      {/* Vertical Emerald Gauss Laser Beams */}
      {emptyCols.map((c) => (
        <div
          key={`nc_${c}`}
          className="absolute top-0 bottom-0 animate-necron-beam-v"
          style={{
            left: `${c * 20 + 6.5}%`,
            width: '7%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.85) 28%, #ECFDF5 50%, rgba(16,185,129,0.85) 72%, transparent 100%)',
            boxShadow: '0 0 26px rgba(16,185,129,0.95), 0 0 44px rgba(52,211,153,0.75)',
          }}
        />
      ))}

      {/* Disintegrating Cells Glow */}
      {destroyedCells.map((cell, idx) => (
        <div
          key={`nd_${idx}`}
          className="absolute flex items-center justify-center animate-necron-vaporize rounded-[5px] border border-emerald-300/90"
          style={{
            left: `${cell.col * 20 + 1}%`,
            top: `${cell.row * 33.333 + 1.5}%`,
            width: '18%',
            height: '30%',
            background:
              'radial-gradient(circle, rgba(167,243,208,0.65) 0%, rgba(16,185,129,0.45) 55%, rgba(6,78,59,0.2) 100%)',
            boxShadow: 'inset 0 0 18px rgba(52,211,153,0.9)',
          }}
        >
          <span className="font-mono text-[10px] font-black text-emerald-100 drop-shadow-[0_0_8px_#10B981]">
            ✦ HỦY
          </span>
        </div>
      ))}

      {/* Center Necron Gauss Payout Banner */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-emerald-300/95 bg-emerald-950/95 px-3.5 py-1.5 font-mono text-xs font-black uppercase tracking-[0.12em] text-emerald-200 shadow-[0_0_26px_rgba(16,185,129,0.9)]">
        ⚡ TIA GAUSS NECRON · QUÉT {destroyedCells.length} Ô · +{formatMoney(payout)} Φ!
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. ADEPTUS CUSTODES (4+): PURE RELIC GOLDEN RADIANCE OVERLAY
 * ============================================================================ */
export const CustodesRadianceOverlay: React.FC<{
  cells: PatternCoord[];
  bonus: number;
  rate: number;
  seq: number;
}> = ({ cells, bonus, rate, seq }) => {
  return (
    <div
      key={`custodes_${seq}`}
      className="pointer-events-none absolute inset-0 z-[43] overflow-hidden rounded-[6px]"
    >
      {/* Subtle Golden Cathedral Sheen across the whole grid */}
      <div
        className="absolute inset-0 animate-custodes-gold-aura"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(253,224,71,0.28) 0%, rgba(217,119,6,0.12) 60%, transparent 100%)',
        }}
      />

      {/* Radiant Golden Auras on every Relic Pattern Cell */}
      {cells.map((cell, idx) => (
        <div
          key={`cr_${idx}`}
          className="absolute flex items-center justify-center animate-custodes-gold-aura rounded-[6px] border-2 border-amber-200"
          style={{
            left: `${cell.col * 20 + 0.8}%`,
            top: `${cell.row * 33.333 + 1.2}%`,
            width: '18.4%',
            height: '30.8%',
            background:
              'radial-gradient(circle, rgba(254,249,195,0.72) 0%, rgba(245,158,11,0.38) 58%, transparent 100%)',
            boxShadow:
              '0 0 24px rgba(251,191,36,0.95), inset 0 0 18px rgba(254,249,195,0.9)',
          }}
        >
          <span className="text-lg text-amber-100 drop-shadow-[0_0_10px_#F59E0B]">✦</span>
        </div>
      ))}

      {/* Gleaming Custodes Pure Relic Banner */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border-2 border-amber-200 bg-gradient-to-r from-amber-950/95 via-yellow-900/95 to-amber-950/95 px-4 py-2 text-center shadow-[0_0_34px_rgba(251,191,36,0.95)]">
        <div className="font-mono text-[10px] font-black uppercase tracking-[0.18em] text-amber-200">
          ✦ ADEPTUS CUSTODES · THÁNH VẬT THUẦN KHIẾT (+{Math.round(rate * 100)}%) ✦
        </div>
        <div className="mt-0.5 font-mono text-sm font-black text-yellow-200 drop-shadow-[0_0_10px_rgba(253,224,71,0.85)]">
          +{formatMoney(bonus)} Φ THƯỞNG HOÀNG KIM!
        </div>
      </div>
    </div>
  );
};
