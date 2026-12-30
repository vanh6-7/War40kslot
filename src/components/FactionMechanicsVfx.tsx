import React, { useEffect, useRef, useState } from 'react';
import { formatMoney } from '../engine/slotEngine';
import { PatternCoord } from '../types/game';
import { getStageDimensions, toStageRect } from '../utils/viewportScale';

/* ============================================================================
 * SHARED GRID MEASUREMENT & CANVAS MATH HELPERS
 * ============================================================================ */
interface MeasuredCellRect {
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

interface MeasuredGrid {
  width: number;
  height: number;
  cells: MeasuredCellRect[][]; // [row 0..2][col 0..4]
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Measure exact pixel bounds of every [data-grid-cell="r-c"] relative to `host`.
 * Eliminates percentage-math drift caused by CSS grid gaps & padding.
 */
function measureGrid(host: HTMLElement): MeasuredGrid {
  const hostRect = host.getBoundingClientRect();
  const width = Math.max(200, hostRect.width);
  const height = Math.max(120, hostRect.height);
  const gridRoot = host.closest('[data-slot-grid]') ?? host.parentElement ?? document;

  const cells: MeasuredCellRect[][] = [];
  for (let r = 0; r < 3; r++) {
    const rowArr: MeasuredCellRect[] = [];
    for (let c = 0; c < 5; c++) {
      const el = gridRoot.querySelector(`[data-grid-cell="${r}-${c}"]`) as HTMLElement | null;
      if (el) {
        const cr = el.getBoundingClientRect();
        const left = cr.left - hostRect.left;
        const top = cr.top - hostRect.top;
        rowArr.push({
          left,
          top,
          width: cr.width,
          height: cr.height,
          cx: left + cr.width * 0.5,
          cy: top + cr.height * 0.5,
        });
      } else {
        const cw = width / 5;
        const ch = height / 3;
        const left = c * cw;
        const top = r * ch;
        rowArr.push({
          left,
          top,
          width: cw,
          height: ch,
          cx: left + cw * 0.5,
          cy: top + ch * 0.5,
        });
      }
    }
    cells.push(rowArr);
  }
  return { width, height, cells };
}

function drawJaggedBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitterAmp: number,
  seed: number,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < segments; i++) {
    const u = i / segments;
    const env = Math.sin(u * Math.PI);
    const j =
      (Math.sin(i * 6.7 + seed * 3.1) * 0.6 + Math.cos(i * 11.3 - seed * 2.3) * 0.4) *
      jitterAmp *
      env;
    ctx.lineTo(x0 + dx * u + nx * j, y0 + dy * u + ny * j);
  }
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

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
 * 2. THƯ VIỆN ASTARTES (4+ LIGHTNING & 6+ WARP KNOWLEDGE STEAL) — 60FPS CANVAS
 * ============================================================================ */
export interface ScholarXpFxEvent {
  seq: number;
  kind: 'lightning_10' | 'warp_666';
  xpGain: number;
}

export const ScholarXpFxOverlay: React.FC<{
  event: ScholarXpFxEvent | null;
}> = ({ event }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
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
    const stage = getStageDimensions();
    const xpEl = document.querySelector('[data-xp-buy-btn]') as HTMLElement | null;
    const gridEl = document.querySelector('[data-slot-grid]') as HTMLElement | null;
    const xpRect = xpEl ? toStageRect(xpEl.getBoundingClientRect()) : undefined;
    const gridRect = gridEl ? toStageRect(gridEl.getBoundingClientRect()) : undefined;

    const rawTx = xpRect ? xpRect.left + xpRect.width * 0.5 : 130;
    const rawTy = xpRect ? xpRect.top + xpRect.height * 0.5 : 140;
    const tx = Math.max(76, Math.min(stage.width - 76, rawTx));
    const ty = Math.max(36, Math.min(stage.height - 48, rawTy));
    const sx = gridRect ? gridRect.left + gridRect.width * 0.5 : stage.width * 0.5;
    const sy = gridRect ? gridRect.top + gridRect.height * 0.5 : stage.height * 0.45;
    setCoords({ tx, ty, sx, sy });
  }, [event]);

  useEffect(() => {
    if (!event || !coords) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const stage = getStageDimensions();
    const width = stage.width;
    const height = stage.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rng = mulberry32(event.seq * 48271 + 19);
    const durationMs = event.kind === 'lightning_10' ? 760 : 940;

    // Impact sparks at Buy XP button
    const sparks = Array.from({ length: 24 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 24 + (rng() - 0.5) * 0.4;
      const spd = 75 + rng() * 170;
      return {
        x: coords.tx,
        y: coords.ty,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 1.5 + rng() * 2.2,
        life: 0,
        maxLife: 0.3 + rng() * 0.32,
        color:
          event.kind === 'lightning_10'
            ? i % 2 === 0
              ? '#E0F2FE'
              : '#38BDF8'
            : i % 2 === 0
              ? '#C7D2FE'
              : '#818CF8',
      };
    });

    const runes = ['Ψ', '✦', 'Ω', 'Ψ', '✦'];
    const orbConfigs = runes.map((glyph, idx) => {
      const spread = (idx - 2) * 34;
      const midX = (coords.sx + coords.tx) * 0.5 + spread * 1.4;
      const midY = Math.min(coords.sy, coords.ty) - 65 - Math.abs(idx - 2) * 18;
      return {
        glyph,
        x0: coords.sx + spread * 0.7,
        y0: coords.sy + (rng() - 0.5) * 24,
        cx: midX,
        cy: midY,
        delay: idx * 0.06,
      };
    });

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = clamp01(elapsed / durationMs);

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (event.kind === 'lightning_10') {
        const boltAlpha = p < 0.14 ? p / 0.14 : Math.max(0, 1 - (p - 0.14) / 0.62);
        const jitterStep = Math.floor(elapsed / 42);
        const startX = Math.max(20, Math.min(width - 20, coords.tx + 34));

        if (boltAlpha > 0.01) {
          // Outer azure plasma glow
          ctx.save();
          ctx.globalAlpha = boltAlpha * 0.55;
          ctx.strokeStyle = '#0EA5E9';
          ctx.lineWidth = 11;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = '#38BDF8';
          ctx.shadowBlur = 18;
          drawJaggedBolt(ctx, startX, 0, coords.tx, coords.ty, 10, 26, jitterStep + event.seq);

          // Main sky-blue arc
          ctx.globalAlpha = boltAlpha * 0.9;
          ctx.strokeStyle = '#7DD3FC';
          ctx.lineWidth = 4.5;
          drawJaggedBolt(ctx, startX, 0, coords.tx, coords.ty, 10, 26, jitterStep + event.seq);

          // White-hot lightning spine
          ctx.globalAlpha = boltAlpha;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.9;
          drawJaggedBolt(ctx, startX, 0, coords.tx, coords.ty, 10, 26, jitterStep + event.seq);

          // 3 Forking sub-branches
          ctx.globalAlpha = boltAlpha * 0.68;
          ctx.strokeStyle = '#BAE6FD';
          ctx.lineWidth = 1.6;
          for (let b = 0; b < 3; b++) {
            const frac = 0.25 + b * 0.22;
            const bx = startX + (coords.tx - startX) * frac;
            const by = coords.ty * frac;
            const dir = b % 2 === 0 ? -1 : 1;
            drawJaggedBolt(
              ctx,
              bx,
              by,
              bx + dir * (38 + b * 14),
              by + 42 + b * 12,
              5,
              12,
              jitterStep * 1.7 + b * 9,
            );
          }
          ctx.restore();

          // Electric impact corona at Buy XP button
          const coronaR = 14 + easeOutCubic(clamp01(p / 0.45)) * 34;
          const cg = ctx.createRadialGradient(coords.tx, coords.ty, 2, coords.tx, coords.ty, coronaR);
          cg.addColorStop(0, `rgba(255,255,255,${(boltAlpha * 0.95).toFixed(3)})`);
          cg.addColorStop(0.42, `rgba(56,189,248,${(boltAlpha * 0.6).toFixed(3)})`);
          cg.addColorStop(1, 'rgba(14,165,233,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(coords.tx, coords.ty, coronaR, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // warp_666: Curved glowing psychic rune streams arcing from 6-6-6 board -> Buy XP button
        for (const orb of orbConfigs) {
          const op = clamp01((p - orb.delay) / 0.62);
          if (op <= 0 || op >= 1) continue;
          const ease = easeOutCubic(op);
          const mt = 1 - ease;
          const ox = mt * mt * orb.x0 + 2 * mt * ease * orb.cx + ease * ease * coords.tx;
          const oy = mt * mt * orb.y0 + 2 * mt * ease * orb.cy + ease * ease * coords.ty;

          // Luminous trailing comet arc
          ctx.save();
          ctx.beginPath();
          const trailSteps = 10;
          for (let s = 0; s <= trailSteps; s++) {
            const tu = Math.max(0, ease - (s / trailSteps) * 0.24);
            const tmt = 1 - tu;
            const txp = tmt * tmt * orb.x0 + 2 * tmt * tu * orb.cx + tu * tu * coords.tx;
            const typ = tmt * tmt * orb.y0 + 2 * tmt * tu * orb.cy + tu * tu * coords.ty;
            if (s === 0) ctx.moveTo(txp, typ);
            else ctx.lineTo(txp, typ);
          }
          ctx.strokeStyle = 'rgba(129, 140, 248, 0.72)';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Glowing Warp orb + rune glyph
          const oa = op > 0.85 ? (1 - op) / 0.15 : Math.min(1, op / 0.12);
          ctx.globalAlpha = oa;
          const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, 16);
          og.addColorStop(0, 'rgba(224,231,255,0.95)');
          og.addColorStop(0.45, 'rgba(99,102,241,0.75)');
          og.addColorStop(1, 'rgba(99,102,241,0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(ox, oy, 16, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '900 13px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(orb.glyph, ox, oy);
          ctx.restore();
        }
      }

      // Impact sparks (fire immediately for lightning, or on orb arrival for warp_666)
      const sparkStart = event.kind === 'lightning_10' ? 0.04 : 0.45;
      if (p >= sparkStart) {
        for (const s of sparks) {
          s.life += dt;
          if (s.life >= s.maxLife) continue;
          const sp = s.life / s.maxLife;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx *= Math.pow(0.22, dt);
          s.vy *= Math.pow(0.22, dt);
          ctx.save();
          ctx.globalAlpha = 1 - sp;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * (1 - sp * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();

      // Drive floating +XP badge smoothly via rAF
      if (badgeRef.current) {
        const badgeStart = event.kind === 'lightning_10' ? 0.05 : 0.42;
        const bp = clamp01((p - badgeStart) / (1 - badgeStart));
        const enter = easeOutCubic(clamp01(bp / 0.25));
        const exit = bp > 0.72 ? Math.max(0, 1 - (bp - 0.72) / 0.28) : 1;
        badgeRef.current.style.opacity = (enter * exit).toFixed(3);
        badgeRef.current.style.transform = `translate3d(-50%, ${(-12 - bp * 20).toFixed(1)}px, 0) scale(${(0.84 + enter * 0.16).toFixed(3)})`;
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [event, coords]);

  if (!event || !coords) return null;

  return (
    <div key={event.seq} className="pointer-events-none fixed inset-0 z-[94] overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div
        ref={badgeRef}
        style={{
          left: coords.tx,
          top: Math.max(28, coords.ty - 10),
          opacity: 0,
          willChange: 'transform, opacity',
        }}
        className={`fixed whitespace-nowrap rounded border px-2.5 py-1 font-mono text-[11px] font-black uppercase tracking-wider text-sky-100 ${
          event.kind === 'lightning_10'
            ? 'border-sky-300/90 bg-sky-950/95 shadow-[0_0_22px_rgba(56,189,248,0.85)]'
            : 'border-indigo-300/90 bg-gradient-to-r from-indigo-950/95 via-sky-950/95 to-purple-950/95 shadow-[0_0_24px_rgba(99,102,241,0.9)]'
        }`}
      >
        {event.kind === 'lightning_10'
          ? `THƯ VIỆN · +${event.xpGain} XP`
          : `Ψ ĐỌC TRỘM WARP · +${event.xpGain} XP`}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. ASTRA MILITARUM (4+ / ★15): 60FPS CANVAS BASILISK ARTILLERY BARRAGE
 * ============================================================================ */
export const AstraArtilleryOverlay: React.FC<{
  cols: number[];
  activeStrike: boolean;
  locksBroken?: number;
  brokenLockCells?: PatternCoord[];
  seq: number;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({
  cols,
  activeStrike,
  locksBroken = 0,
  brokenLockCells = [],
  seq,
  fastMode = false,
  isTurboMode = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const [colBoxes, setColBoxes] = useState<Array<{ col: number; left: number; width: number }>>([]);
  const colsKey = cols.join(',');
  const brokenKey = brokenLockCells.map((c) => `${c.row}-${c.col}`).join(',');

  // Keep column tactical frames aligned pixel-perfectly with real [data-grid-cell] columns
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const updateBoxes = () => {
      const m = measureGrid(host);
      setColBoxes(
        cols.map((c) => {
          const cell = m.cells[0]?.[c];
          return {
            col: c,
            left: cell ? cell.left : (c / 5) * m.width,
            width: cell ? cell.width : m.width / 5,
          };
        }),
      );
    };
    updateBoxes();
    const ro = new ResizeObserver(updateBoxes);
    ro.observe(host);
    return () => ro.disconnect();
  }, [colsKey, seq]);

  // 60fps Canvas Basilisk Artillery Salvo when activeStrike fires
  useEffect(() => {
    if (!activeStrike) return;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let grid = measureGrid(host);
    const syncSize = () => {
      grid = measureGrid(host);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(grid.width * dpr);
      const th = Math.round(grid.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const durationMs = isTurboMode ? 240 : fastMode ? 693 : 1040;
    const rng = mulberry32(seq * 131071 + cols.length * 97);

    // Build incoming shell trajectories for each (col, row 0..2)
    interface ShellEvent {
      col: number;
      row: number;
      launchP: number;
      impactP: number;
      angleOffset: number;
    }
    const shells: ShellEvent[] = [];
    cols.forEach((col, colIdx) => {
      for (let r = 0; r < 3; r++) {
        const launchP = colIdx * 0.08 + r * 0.085;
        shells.push({
          col,
          row: r,
          launchP,
          impactP: launchP + 0.16,
          angleOffset: -26 + (rng() - 0.5) * 14,
        });
      }
    });

    interface Debris {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rot: number;
      vRot: number;
      life: number;
      maxLife: number;
      triggerP: number;
      color: string;
      isChain: boolean;
      spawned: boolean;
    }

    const debris: Debris[] = [];
    for (const sh of shells) {
      const target = grid.cells[sh.row]?.[sh.col];
      if (!target) continue;
      const count = isTurboMode ? 4 : 8;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (rng() - 0.5) * 0.4;
        const spd = 75 + rng() * 165;
        debris.push({
          x: target.cx,
          y: target.cy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 30,
          size: 1.6 + rng() * 2.4,
          rot: rng() * Math.PI,
          vRot: (rng() - 0.5) * 10,
          life: 0,
          maxLife: 0.28 + rng() * 0.3,
          triggerP: sh.impactP,
          color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#FB923C' : '#EF4444',
          isChain: false,
          spawned: false,
        });
      }
    }

    // Iron chain-link shards exploding off shattered Boss Locks
    for (const lc of brokenLockCells) {
      const target = grid.cells[lc.row]?.[lc.col];
      if (!target) continue;
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10 + (rng() - 0.5) * 0.35;
        const spd = 95 + rng() * 170;
        debris.push({
          x: target.cx,
          y: target.cy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 50,
          size: 3 + rng() * 3,
          rot: rng() * Math.PI,
          vRot: (rng() - 0.5) * 14,
          life: 0,
          maxLife: 0.38 + rng() * 0.28,
          triggerP: 0.24,
          color: i % 2 === 0 ? '#CBD5E1' : '#F59E0B',
          isChain: true,
          spawned: false,
        });
      }
    }

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = clamp01(elapsed / durationMs);

      ctx.clearRect(0, 0, grid.width, grid.height);

      // 1. Tactical artillery rangefinder column glow
      for (const c of cols) {
        const topCell = grid.cells[0]?.[c];
        const botCell = grid.cells[2]?.[c];
        if (!topCell || !botCell) continue;
        const pulse = p < 0.72 ? 0.24 : 0.24 * (1 - (p - 0.72) / 0.28);
        const cg = ctx.createLinearGradient(0, topCell.top, 0, botCell.top + botCell.height);
        cg.addColorStop(0, `rgba(251, 146, 60, ${pulse.toFixed(3)})`);
        cg.addColorStop(0.55, `rgba(239, 68, 68, ${(pulse * 0.75).toFixed(3)})`);
        cg.addColorStop(1, `rgba(34, 197, 94, ${(pulse * 0.65).toFixed(3)})`);
        ctx.fillStyle = cg;
        ctx.fillRect(topCell.left, topCell.top, topCell.width, botCell.top + botCell.height - topCell.top);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 2. Incoming Basilisk Artillery Tracer Shells + Multi-Ring Crater Explosions
      for (const sh of shells) {
        const target = grid.cells[sh.row]?.[sh.col];
        if (!target) continue;

        // Incoming parabolic streak
        if (p >= sh.launchP && p <= sh.impactP) {
          const sp = clamp01((p - sh.launchP) / (sh.impactP - sh.launchP));
          const sx = target.cx + sh.angleOffset * (1 - sp);
          const sy = -22 + (target.cy + 22) * sp;
          const tailX = target.cx + sh.angleOffset * (1 - Math.max(0, sp - 0.34));
          const tailY = -22 + (target.cy + 22) * Math.max(0, sp - 0.34);

          const grad = ctx.createLinearGradient(tailX, tailY, sx, sy);
          grad.addColorStop(0, 'rgba(249, 115, 22, 0)');
          grad.addColorStop(0.55, 'rgba(251, 146, 60, 0.85)');
          grad.addColorStop(1, '#FEF9C3');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 4.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          // Blazing warhead tip
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Impact blast & concentric dust/fireball shockwaves
        if (p >= sh.impactP) {
          const bp = clamp01((p - sh.impactP) / 0.44);
          if (bp < 1) {
            const ease = easeOutCubic(bp);
            const fade = 1 - bp;
            const maxR = Math.min(target.width, target.height) * 0.72;

            // Fireball flash core
            const coreR = maxR * (0.28 + ease * 0.72);
            const fg = ctx.createRadialGradient(target.cx, target.cy, 1, target.cx, target.cy, coreR);
            fg.addColorStop(0, `rgba(255, 251, 235, ${(fade * 0.92).toFixed(3)})`);
            fg.addColorStop(0.38, `rgba(251, 146, 60, ${(fade * 0.72).toFixed(3)})`);
            fg.addColorStop(0.72, `rgba(220, 38, 38, ${(fade * 0.34).toFixed(3)})`);
            fg.addColorStop(1, 'rgba(185, 28, 28, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(target.cx, target.cy, coreR, 0, Math.PI * 2);
            ctx.fill();

            // Crisp expanding shockwave ring
            ctx.save();
            ctx.globalAlpha = fade * 0.85;
            ctx.strokeStyle = '#FDE047';
            ctx.lineWidth = 2.6 * (1 - bp * 0.65);
            ctx.beginPath();
            ctx.arc(target.cx, target.cy, maxR * (0.18 + ease * 0.95), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 3. Hot shrapnel sparks & shattered boss-lock iron shards
      for (const d of debris) {
        if (p < d.triggerP) continue;
        if (!d.spawned) d.spawned = true;
        d.life += dt;
        if (d.life >= d.maxLife) continue;
        const dp = d.life / d.maxLife;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += (d.isChain ? 280 : 160) * dt;
        d.rot += d.vRot * dt;

        ctx.save();
        ctx.globalAlpha = (1 - dp) * 0.95;
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        if (d.isChain) {
          ctx.fillStyle = d.color;
          ctx.fillRect(-d.size, -d.size * 0.45, d.size * 2, d.size * 0.9);
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(-d.size, -d.size * 0.45, d.size * 2, d.size * 0.9);
        } else {
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(0, 0, d.size * (1 - dp * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Crisp "PHÁ XIỀNG!" tactical callout on shattered boss lock cells
      if (brokenLockCells.length > 0 && p >= 0.22 && p <= 0.92) {
        const lp = clamp01((p - 0.22) / 0.7);
        const la = lp < 0.16 ? lp / 0.16 : lp > 0.75 ? (1 - lp) / 0.25 : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = la;
        ctx.font = '900 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const lc of brokenLockCells) {
          const cell = grid.cells[lc.row]?.[lc.col];
          if (!cell) continue;
          const yPop = cell.cy - 4 - easeOutCubic(lp) * 14;
          ctx.fillStyle = 'rgba(69, 10, 10, 0.92)';
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 1.4;
          const tw = 66;
          ctx.beginPath();
          ctx.roundRect(cell.cx - tw / 2, yPop - 9, tw, 18, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FEF08A';
          ctx.fillText('PHÁ XIỀNG!', cell.cx, yPop + 0.5);
        }
        ctx.restore();
      }

      ctx.restore();

      if (bannerRef.current) {
        const enter = easeOutCubic(clamp01(p / 0.16));
        const exit = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
        bannerRef.current.style.opacity = (enter * exit).toFixed(3);
        bannerRef.current.style.transform = `translate3d(-50%, ${((1 - enter) * -8).toFixed(1)}px, 0)`;
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [activeStrike, colsKey, brokenKey, seq, fastMode, isTurboMode]);

  const colsLabel = cols.map((c) => c + 1).join(' & ');

  return (
    <div
      ref={hostRef}
      key={`astra_${seq}_${cols.join('-')}`}
      className="pointer-events-none absolute inset-0 z-[36] overflow-hidden rounded-[6px]"
      aria-hidden="true"
    >
      {/* Persistent Pixel-Aligned Tactical Artillery Column Frames */}
      {colBoxes.map((b) => (
        <div
          key={`col_${b.col}`}
          className="absolute top-0 bottom-0 transition-opacity duration-250"
          style={{
            left: `${b.left}px`,
            width: `${b.width}px`,
            background: activeStrike
              ? 'linear-gradient(180deg, rgba(251,146,60,0.20) 0%, rgba(239,68,68,0.12) 60%, rgba(34,197,94,0.12) 100%)'
              : 'linear-gradient(180deg, rgba(22,163,74,0.14) 0%, rgba(245,158,11,0.08) 100%)',
            borderLeft: '1.5px solid rgba(251, 191, 36, 0.55)',
            borderRight: '1.5px solid rgba(251, 191, 36, 0.55)',
            boxShadow: 'inset 0 0 14px rgba(34, 197, 94, 0.28)',
          }}
        >
          {/* Tactical Corner Ticks */}
          <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-amber-300" />
          <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-amber-300" />
          <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-emerald-400" />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-emerald-400" />

          {/* Clean Military Stencil Tag */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-amber-400/75 bg-[#0A190E]/92 px-1.5 py-0.5 font-mono text-[8.5px] font-black uppercase tracking-wider text-amber-200 shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
            PHÁO ×1.5
          </div>
        </div>
      ))}

      {/* 60fps Canvas Barrage Salvo */}
      {activeStrike && (
        <>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <div
            ref={bannerRef}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
            className="absolute bottom-1.5 left-1/2 z-10 flex items-center gap-2 whitespace-nowrap rounded border border-amber-400/90 bg-[#141008]/94 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-amber-200 shadow-[0_6px_22px_rgba(0,0,0,0.88),0_0_18px_rgba(245,158,11,0.55)]"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="10" cy="10" r="6" />
              <path d="M10 1v4M10 15v4M1 10h4M15 10h4" />
            </svg>
            <span>
              OANH TẠC PHÁO BINH CỘT {colsLabel} · QUÂN NHU ×1.5
              {locksBroken > 0 ? ` · PHÁ ${locksBroken} XIỀNG` : ''}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. ULTRAMARINES (4+): PIXEL-ALIGNED VÒNG LAM (Ω) STAMP + 60FPS SWEEP CANVAS
 * ============================================================================ */
function drawUltimaCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  goldGlow = true
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;

  // Outer Macragge cobalt ring
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = Math.max(1.8, radius * 0.13);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Inner Auramite gold filigree ring
  ctx.strokeStyle = goldGlow ? '#FCD34D' : '#93C5FD';
  ctx.lineWidth = Math.max(1.1, radius * 0.065);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();

  // 12 Roman laurel ticks around perimeter
  const tickCount = 12;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
  ctx.lineWidth = Math.max(1, radius * 0.055);
  for (let i = 0; i < tickCount; i++) {
    const a = (Math.PI * 2 * i) / tickCount;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.86, Math.sin(a) * radius * 0.86);
    ctx.lineTo(Math.cos(a) * radius * 1.04, Math.sin(a) * radius * 1.04);
    ctx.stroke();
  }

  // Iconic crisp Ultima (Ω) glyph in center
  ctx.fillStyle = '#F0F9FF';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.95)';
  ctx.shadowBlur = Math.max(6, radius * 0.45);
  ctx.font = `900 ${Math.round(radius * 1.08)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ω', 0, radius * 0.05);

  ctx.restore();
}

export const UltramarinesOathOverlay: React.FC<{
  row: number;
  isStamping?: boolean;
  isRerolling: boolean;
  seq: number;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({
  row,
  isStamping = false,
  isRerolling,
  seq,
  fastMode = false,
  isTurboMode = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rowLayout, setRowLayout] = useState<{
    top: number;
    height: number;
    cells: { left: number; width: number; cx: number; cy: number }[];
  } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const syncRow = () => {
      const m = measureGrid(host);
      const rowCells = m.cells[row];
      if (rowCells && rowCells.length > 0) {
        setRowLayout({
          top: rowCells[0].top,
          height: rowCells[0].height,
          cells: rowCells.map((c) => ({
            left: c.left,
            width: c.width,
            cx: c.cx,
            cy: c.cy,
          })),
        });
      } else {
        const cw = m.width / 5;
        const ch = m.height / 3;
        const top = row * ch;
        setRowLayout({
          top,
          height: ch,
          cells: Array.from({ length: 5 }, (_, c) => ({
            left: c * cw,
            width: cw,
            cx: c * cw + cw * 0.5,
            cy: top + ch * 0.5,
          })),
        });
      }
    };
    syncRow();
    const ro = new ResizeObserver(syncRow);
    ro.observe(host);
    return () => ro.disconnect();
  }, [row, seq]);

  // 60fps Canvas Engine: Beat-based Vòng Lam Ω Stamp Impact OR Holographic Re-Roll Sweep
  useEffect(() => {
    if (!isStamping && !isRerolling) return;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let grid = measureGrid(host);
    const syncSize = () => {
      grid = measureGrid(host);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(grid.width * dpr);
      const th = Math.round(grid.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const rng = mulberry32(seq * 2654435761 + row * 97 + (isRerolling ? 503 : 17));
    const startTs = performance.now();
    let prevTs = startTs;
    let rafId = 0;

    if (isStamping && !isRerolling) {
      // ── PHASE A: VÒNG LAM Ω BLUE RING SEAL STAMP ANIMATION ──
      const totalMs = isTurboMode ? 175 : fastMode ? 520 : 780;
      const impactP = 0.34;

      interface StampSpark {
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        life: number;
        maxLife: number;
        color: string;
      }

      const sparks: StampSpark[] = [];
      const spawnedCols = [false, false, false, false, false];
      let centerBurstSpawned = false;

      const spawnCellSparks = (cx: number, cy: number, count: number, boost = 1) => {
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (rng() - 0.5) * 0.45;
          const spd = (75 + rng() * 165) * boost;
          sparks.push({
            x: cx + Math.cos(ang) * 8,
            y: cy + Math.sin(ang) * 8,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 1.8 + rng() * 2.4,
            life: 0,
            maxLife: (isTurboMode ? 0.14 : fastMode ? 0.31 : 0.46) + rng() * 0.14,
            color:
              i % 4 === 0
                ? '#FEF08A'
                : i % 3 === 0
                  ? '#FBBF24'
                  : i % 2 === 0
                    ? '#E0F2FE'
                    : '#38BDF8',
          });
        }
      };

      const renderStamp = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
        prevTs = now;
        const elapsed = now - startTs;
        const p = clamp01(elapsed / totalMs);

        const rowCells = grid.cells[row] ?? [];
        const firstCell = rowCells[0];
        const midCell = rowCells[2];
        const top = firstCell ? firstCell.top : (row / 3) * grid.height;
        const h = firstCell ? firstCell.height : grid.height / 3;
        const midX = midCell ? midCell.cx : grid.width * 0.5;
        const midY = midCell ? midCell.cy : top + h * 0.5;

        ctx.clearRect(0, 0, grid.width, grid.height);

        // 1. Twin Cobalt-Gold Calibration Rails converging inward along top & bottom of marked row
        const railP = easeOutCubic(clamp01(p / 0.36));
        const railHalfW = grid.width * 0.5 * railP;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const railAlpha = p < 0.78 ? 0.92 : (1 - (p - 0.78) / 0.22) * 0.92;
        ctx.strokeStyle = `rgba(56, 189, 248, ${railAlpha})`;
        ctx.lineWidth = 2.4;
        // Left & right converging top/bottom beams
        ctx.beginPath();
        ctx.moveTo(0, top + 1);
        ctx.lineTo(railHalfW, top + 1);
        ctx.moveTo(grid.width, top + 1);
        ctx.lineTo(grid.width - railHalfW, top + 1);
        ctx.moveTo(0, top + h - 1);
        ctx.lineTo(railHalfW, top + h - 1);
        ctx.moveTo(grid.width, top + h - 1);
        ctx.lineTo(grid.width - railHalfW, top + h - 1);
        ctx.stroke();

        // Crisp golden graduation ruler ticks along rails
        if (railP > 0.25) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${railAlpha * 0.72})`;
          ctx.lineWidth = 1.2;
          const ticks = 20;
          for (let i = 1; i < ticks; i++) {
            const tx = (i / ticks) * grid.width;
            if (tx <= railHalfW || tx >= grid.width - railHalfW) {
              const tickLen = i % 4 === 0 ? 7 : 4;
              ctx.beginPath();
              ctx.moveTo(tx, top + 1);
              ctx.lineTo(tx, top + 1 + tickLen);
              ctx.moveTo(tx, top + h - 1);
              ctx.lineTo(tx, top + h - 1 - tickLen);
              ctx.stroke();
            }
          }
        }
        ctx.restore();

        // 2. Descending & Slamming Central Vòng Lam Ω Emblem (0 -> 0.72)
        if (p < 0.85) {
          const baseSealR = Math.min(h * 0.44, grid.width * 0.085);
          if (p < impactP) {
            const dp = easeOutCubic(p / impactP);
            const scale = 2.35 - 1.35 * dp;
            const rot = (1 - dp) * -0.55;
            ctx.save();
            ctx.translate(midX, midY);
            ctx.rotate(rot);
            ctx.scale(scale, scale);

            // Outer translucent cobalt lock aura
            const rg = ctx.createRadialGradient(0, 0, baseSealR * 0.2, 0, 0, baseSealR * 1.4);
            rg.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
            rg.addColorStop(0.65, 'rgba(37, 99, 235, 0.22)');
            rg.addColorStop(1, 'rgba(37, 99, 235, 0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(0, 0, baseSealR * 1.4, 0, Math.PI * 2);
            ctx.fill();

            drawUltimaCrest(ctx, 0, 0, baseSealR, clamp01(dp * 1.35));
            ctx.restore();
          } else {
            const settleP = (p - impactP) / (0.85 - impactP);
            const bounce =
              settleP < 0.22
                ? 0.88 + (settleP / 0.22) * 0.22
                : 1.1 - Math.min(1, (settleP - 0.22) / 0.28) * 0.1;
            const sealAlpha = settleP < 0.5 ? 1 : clamp01(1 - (settleP - 0.5) / 0.5);
            ctx.save();
            ctx.translate(midX, midY);
            ctx.scale(bounce, bounce);
            drawUltimaCrest(ctx, 0, 0, baseSealR, sealAlpha);
            ctx.restore();
          }
        }

        // 3. Impact Flash & Expanding Twin Cobalt-Gold Shockwaves + Row Surge
        if (p >= impactP) {
          if (!centerBurstSpawned) {
            centerBurstSpawned = true;
            spawnCellSparks(midX, midY, isTurboMode ? 12 : 24, 1.25);
          }

          const impP = clamp01((p - impactP) / (1 - impactP));

          // Brief crisp sky-white impact flash across the marked row
          if (impP < 0.28) {
            const flashAlpha = (1 - impP / 0.28) * 0.58;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const fg = ctx.createRadialGradient(midX, midY, 6, midX, midY, grid.width * 0.52);
            fg.addColorStop(0, `rgba(224, 242, 254, ${flashAlpha})`);
            fg.addColorStop(0.45, `rgba(56, 189, 248, ${flashAlpha * 0.72})`);
            fg.addColorStop(1, 'rgba(37, 99, 235, 0)');
            ctx.fillStyle = fg;
            ctx.fillRect(0, top, grid.width, h);
            ctx.restore();
          }

          // Twin concentric impact shockwaves (Macragge Cobalt + Auramite Gold)
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const wave1 = easeOutCubic(clamp01(impP / 0.65));
          const wave2 = easeOutCubic(clamp01(impP / 0.52));
          if (wave1 < 1) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - wave1) * 0.92})`;
            ctx.lineWidth = Math.max(1.2, 4.5 * (1 - wave1));
            ctx.beginPath();
            ctx.arc(midX, midY, 16 + wave1 * Math.max(h * 1.45, grid.width * 0.34), 0, Math.PI * 2);
            ctx.stroke();
          }
          if (wave2 < 1) {
            ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - wave2) * 0.85})`;
            ctx.lineWidth = Math.max(1, 2.8 * (1 - wave2));
            ctx.beginPath();
            ctx.arc(midX, midY, 10 + wave2 * Math.max(h * 1.15, grid.width * 0.24), 0, Math.PI * 2);
            ctx.stroke();
          }

          // Twin horizontal surge pulses shooting from center to left & right edges of row
          const surgeP = easeOutCubic(clamp01(impP / 0.62));
          if (surgeP < 1) {
            const surgeAlpha = (1 - surgeP) * 0.9;
            const leftX = midX - surgeP * midX;
            const rightX = midX + surgeP * (grid.width - midX);
            for (const sx of [leftX, rightX]) {
              const sg = ctx.createLinearGradient(sx - 22, 0, sx + 22, 0);
              sg.addColorStop(0, 'rgba(56, 189, 248, 0)');
              sg.addColorStop(0.5, `rgba(224, 242, 254, ${surgeAlpha})`);
              sg.addColorStop(1, 'rgba(56, 189, 248, 0)');
              ctx.fillStyle = sg;
              ctx.fillRect(sx - 22, top, 44, h);
            }
          }
          ctx.restore();

          // 4. Sequential 5-Cell Vòng Lam (Blue Ring) Stamp Cascade from center outward!
          for (let c = 0; c < 5; c++) {
            const distFromCenter = Math.abs(c - 2);
            const cellStart = impactP + distFromCenter * 0.075;
            if (p < cellStart) continue;

            const cell = rowCells[c];
            if (!cell) continue;

            if (!spawnedCols[c]) {
              spawnedCols[c] = true;
              if (c !== 2) {
                spawnCellSparks(cell.cx, cell.cy, isTurboMode ? 5 : 10, 0.85);
              }
            }

            const cp = clamp01((p - cellStart) / 0.42);
            const ce = easeOutCubic(cp);
            const ringR = Math.min(cell.width, cell.height) * 0.39;
            const stampScale = cp < 0.35 ? 1.48 - 0.52 * (cp / 0.35) : 0.96 + 0.04 * ((cp - 0.35) / 0.65);
            const ringAlpha = cp < 0.65 ? 0.95 : 0.95 - ((cp - 0.65) / 0.35) * 0.45;

            ctx.save();
            ctx.translate(cell.cx, cell.cy);
            ctx.scale(stampScale, stampScale);

            // Soft Macragge sapphire radial halo inside ring
            const halo = ctx.createRadialGradient(0, 0, ringR * 0.55, 0, 0, ringR * 1.12);
            halo.addColorStop(0, 'rgba(37, 99, 235, 0)');
            halo.addColorStop(0.75, `rgba(56, 189, 248, ${ringAlpha * 0.36})`);
            halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(0, 0, ringR * 1.12, 0, Math.PI * 2);
            ctx.fill();

            // Outer glowing Vòng Lam circle
            ctx.strokeStyle = `rgba(56, 189, 248, ${ringAlpha})`;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(0, 0, ringR, 0, Math.PI * 2);
            ctx.stroke();

            // Inner dashed Auramite gold tactical ring
            ctx.strokeStyle = `rgba(251, 191, 36, ${ringAlpha * 0.85})`;
            ctx.lineWidth = 1.25;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.arc(0, 0, ringR * 0.84, ce * 0.6, Math.PI * 2 + ce * 0.6);
            ctx.stroke();
            ctx.setLineDash([]);

            // 4 golden cardinal compass pips around the Blue Ring
            ctx.fillStyle = `rgba(254, 240, 138, ${ringAlpha})`;
            for (let k = 0; k < 4; k++) {
              const a = (Math.PI * 0.5) * k;
              ctx.beginPath();
              ctx.arc(Math.cos(a) * ringR, Math.sin(a) * ringR, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }

            // Crisp translucent Ω mark pulsing inside each cell right on stamp
            const glyphAlpha = clamp01(1 - cp * 1.15) * 0.65;
            if (glyphAlpha > 0.02) {
              ctx.fillStyle = `rgba(224, 242, 254, ${glyphAlpha})`;
              ctx.font = `900 ${Math.round(ringR * 0.9)}px Georgia, "Times New Roman", serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('Ω', 0, 1);
            }

            ctx.restore();

            // Outward expanding ripple ring per cell
            if (cp < 0.72) {
              const rp = cp / 0.72;
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - rp) * 0.7})`;
              ctx.lineWidth = 2 * (1 - rp);
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, ringR * (1 + rp * 0.45), 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }
        }

        // 5. Kinetic Cobalt-Gold Sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.vx *= 0.94;
          sp.vy *= 0.94;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          const st = sp.life / sp.maxLife;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1 - st;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = sp.size * (1 - st * 0.45);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - sp.vx * 0.028, sp.y - sp.vy * 0.028);
          ctx.stroke();
          ctx.restore();
        }

        if (elapsed < totalMs + 120 || sparks.length > 0) {
          rafId = window.requestAnimationFrame(renderStamp);
        } else {
          ctx.clearRect(0, 0, grid.width, grid.height);
        }
      };

      rafId = window.requestAnimationFrame(renderStamp);
      return () => {
        window.cancelAnimationFrame(rafId);
        ro.disconnect();
      };
    }

    // ── PHASE B: HOLOGRAPHIC SHUTTER SWEEP + CELL RING PULSE DURING OATH RE-ROLL ──
    const cycleMs = isTurboMode ? 240 : fastMode ? 480 : 720;
    const motes = Array.from({ length: 24 }, (_, i) => ({
      u: i / 24,
      yOff: rng(),
      r: 1.4 + rng() * 2.0,
      color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#E0F2FE' : '#38BDF8',
    }));

    const renderReroll = (now: number) => {
      const elapsed = now - startTs;
      const p = (elapsed % cycleMs) / cycleMs;
      const rowCells = grid.cells[row] ?? [];
      const firstCell = rowCells[0];
      const top = firstCell ? firstCell.top : (row / 3) * grid.height;
      const h = firstCell ? firstCell.height : grid.height / 3;

      ctx.clearRect(0, 0, grid.width, grid.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, grid.width, h);
      ctx.clip();

      ctx.globalCompositeOperation = 'lighter';
      const sweepX = -grid.width * 0.25 + p * (grid.width * 1.5);
      const sw = grid.width * 0.34;
      const sg = ctx.createLinearGradient(sweepX - sw, 0, sweepX + sw, 0);
      sg.addColorStop(0, 'rgba(56,189,248,0)');
      sg.addColorStop(0.42, 'rgba(56,189,248,0.44)');
      sg.addColorStop(0.54, 'rgba(224,242,254,0.92)');
      sg.addColorStop(0.64, 'rgba(251,191,36,0.58)');
      sg.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sweepX - sw, top, sw * 2, h);

      // Sharp leading holographic scanline
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sweepX + sw * 0.08, top);
      ctx.lineTo(sweepX + sw * 0.08, top + h);
      ctx.stroke();

      // Ignite each cell's Vòng Lam ring as the shutter sweep crosses it!
      for (const cell of rowCells) {
        const dist = Math.abs(sweepX - cell.cx);
        const prox = clamp01(1 - dist / (cell.width * 1.15));
        if (prox > 0.05) {
          const r = Math.min(cell.width, cell.height) * (0.35 + prox * 0.06);
          ctx.strokeStyle = `rgba(125, 211, 252, ${prox * 0.9})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cell.cx, cell.cy, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(253, 224, 71, ${prox * 0.72})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cell.cx, cell.cy, r * 0.82, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Kinetic blue-gold dust trailing the sweep front
      for (const m of motes) {
        const mx = sweepX - m.u * sw * 0.92;
        const my = top + m.yOff * h + Math.sin(elapsed * 0.012 + m.u * 12) * 4.5;
        ctx.globalAlpha = (1 - m.u) * 0.88;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(renderReroll);
    };

    rafId = window.requestAnimationFrame(renderReroll);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isStamping, isRerolling, row, seq, fastMode, isTurboMode]);

  return (
    <div
      ref={hostRef}
      key={`ultra_${seq}_${row}`}
      className="pointer-events-none absolute inset-0 z-[37] overflow-hidden rounded-[6px]"
      aria-hidden="true"
    >
      {/* Pixel-Aligned Macragge Cobalt-Gold Vòng Lam Ω Row Frame */}
      {rowLayout && (
        <div
          className={`absolute left-0 right-0 transition-all duration-200 ${
            isStamping ? 'animate-ultra-oath-frame' : ''
          }`}
          style={{
            top: `${rowLayout.top}px`,
            height: `${rowLayout.height}px`,
            borderTop: '2px solid rgba(56, 189, 248, 0.92)',
            borderBottom: '2px solid rgba(56, 189, 248, 0.92)',
            boxShadow: isRerolling
              ? 'inset 0 0 26px rgba(56,189,248,0.65), 0 0 22px rgba(37,99,235,0.8)'
              : isStamping
                ? 'inset 0 0 22px rgba(56,189,248,0.48), 0 0 18px rgba(37,99,235,0.65)'
                : 'inset 0 0 14px rgba(56,189,248,0.28), 0 0 10px rgba(37,99,235,0.32)',
            background: isRerolling
              ? 'linear-gradient(90deg, rgba(29,78,216,0.3) 0%, rgba(56,189,248,0.2) 50%, rgba(29,78,216,0.3) 100%)'
              : 'linear-gradient(90deg, rgba(30,58,138,0.18) 0%, rgba(56,189,248,0.08) 50%, rgba(30,58,138,0.18) 100%)',
          }}
        >
          {/* Persistent Per-Cell Vòng Lam (Blue Ring) Reticle Halo on all 5 cells */}
          {rowLayout.cells.map((cell, idx) => (
            <div
              key={idx}
              className="pointer-events-none absolute top-0 bottom-0 flex items-center justify-center"
              style={{ left: `${cell.left}px`, width: `${cell.width}px` }}
            >
              <svg
                className="h-[82%] w-[82%] overflow-visible opacity-70"
                viewBox="0 0 64 64"
                fill="none"
              >
                {/* Segmented Blue Ring outer halo */}
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  stroke="#38BDF8"
                  strokeWidth="1.4"
                  strokeDasharray="16 8 10 8"
                  strokeOpacity="0.72"
                />
                {/* Fine Auramite gold accent arcs */}
                <circle
                  cx="32"
                  cy="32"
                  r="23.5"
                  stroke="#FBBF24"
                  strokeWidth="0.9"
                  strokeDasharray="6 14"
                  strokeOpacity="0.62"
                />
                {/* 4 crisp blue-ring tactical corner pips */}
                <circle cx="32" cy="5" r="1.4" fill="#BAE6FD" />
                <circle cx="59" cy="32" r="1.4" fill="#BAE6FD" />
                <circle cx="32" cy="59" r="1.4" fill="#BAE6FD" />
                <circle cx="5" cy="32" r="1.4" fill="#BAE6FD" />
              </svg>
            </div>
          ))}

          {/* Left Ω Medallion Seal */}
          <div
            className={`absolute left-1.5 top-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-amber-300 bg-[#0A1838]/95 font-serif text-base font-black text-sky-200 ${
              isStamping ? 'animate-ultra-oath-stamp -translate-y-1/2' : 'animate-ultra-oath-seal'
            }`}
          >
            Ω
          </div>

          {/* Right Vòng Lam Stencil Tag */}
          <div className="absolute right-1.5 top-1 rounded-sm border border-sky-400/80 bg-[#0A1838]/94 px-1.5 py-0.5 font-mono text-[8.5px] font-black uppercase tracking-wider text-sky-200 shadow-[0_0_10px_rgba(56,189,248,0.45)]">
            VÒNG LAM Ω · ×1.35
          </div>
        </div>
      )}

      {(isStamping || isRerolling) && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full z-10" />
      )}

      {(isStamping || isRerolling) && (
        <div
          className={`animate-ultra-oath-banner absolute left-1/2 z-20 whitespace-nowrap rounded border border-sky-300/90 bg-[#091736]/95 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-amber-200 shadow-[0_6px_22px_rgba(0,0,0,0.88),0_0_20px_rgba(56,189,248,0.78)] ${
            row === 0 ? 'bottom-1.5' : 'top-1.5'
          }`}
        >
          {isRerolling
            ? `Ω OATH OF MOMENT · TÁI QUAY HÀNG ${row + 1} MIỄN PHÍ`
            : `Ω VÒNG LAM ULTRAMARINES · ĐÁNH DẤU HÀNG ${row + 1} (×1.35)`}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. TRIỀU ĐẠI NECRON (4+): 60FPS CANVAS GAUSS FLAYER DISINTEGRATION ENGINE
 * ============================================================================ */
export const NecronGaussOverlay: React.FC<{
  emptyRows: number[];
  emptyCols: number[];
  destroyedCells: PatternCoord[];
  payout: number;
  seq: number;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({
  emptyRows,
  emptyCols,
  destroyedCells,
  payout,
  seq,
  fastMode = false,
  isTurboMode = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const rowsKey = emptyRows.join(',');
  const colsKey = emptyCols.join(',');
  const cellsKey = destroyedCells.map((c) => `${c.row}-${c.col}`).join(',');

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let grid = measureGrid(host);
    const syncSize = () => {
      grid = measureGrid(host);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(grid.width * dpr);
      const th = Math.round(grid.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const durationMs = isTurboMode ? 260 : fastMode ? 747 : 1120;
    const rng = mulberry32(seq * 16777619 + destroyedCells.length * 31);

    // Molecular flaying pixel-atoms peeling off every destroyed cell!
    interface FlayAtom {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      life: number;
      maxLife: number;
      delay: number;
      color: string;
      isHex: boolean;
    }

    const atoms: FlayAtom[] = [];
    const atomsPerCell = isTurboMode ? 5 : Math.max(8, Math.min(16, Math.floor(140 / Math.max(1, destroyedCells.length))));
    const atomPalette = ['#ECFDF5', '#6EE7B7', '#34D399', '#10B981', '#A7F3D0'];

    for (const cell of destroyedCells) {
      const rect = grid.cells[cell.row]?.[cell.col];
      if (!rect) continue;
      for (let i = 0; i < atomsPerCell; i++) {
        atoms.push({
          x: rect.left + 6 + rng() * Math.max(8, rect.width - 12),
          y: rect.top + 6 + rng() * Math.max(8, rect.height - 12),
          vx: (rng() - 0.5) * 68,
          vy: -(42 + rng() * 115),
          size: 2.2 + rng() * 3.4,
          life: 0,
          maxLife: 0.34 + rng() * 0.42,
          delay: 0.18 + rng() * 0.22,
          color: atomPalette[i % atomPalette.length],
          isHex: i % 4 === 0,
        });
      }
    }

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = clamp01(elapsed / durationMs);
      const jitterTick = Math.floor(elapsed / 36);

      ctx.clearRect(0, 0, grid.width, grid.height);

      // 1. Subtle Blackstone Tomb-World atmospheric dim so emerald Gauss arcs blaze
      const dimA = p < 0.14 ? (p / 0.14) * 0.32 : p > 0.76 ? (1 - (p - 0.76) / 0.24) * 0.32 : 0.32;
      if (dimA > 0.01) {
        ctx.fillStyle = `rgba(2, 14, 10, ${dimA.toFixed(3)})`;
        ctx.fillRect(0, 0, grid.width, grid.height);
      }

      // 2. Targeted Cells — Triarch Lock Reticle -> Molecular Flay Flash & Wireframe Peel
      for (const cell of destroyedCells) {
        const rect = grid.cells[cell.row]?.[cell.col];
        if (!rect) continue;

        // Phase A (0..0.24): Rotating Necron targeting hex reticle
        if (p < 0.28) {
          const lp = clamp01(p / 0.18);
          const la = p > 0.2 ? 1 - (p - 0.2) / 0.08 : lp;
          const rr = Math.min(rect.width, rect.height) * (0.44 - lp * 0.12);
          ctx.save();
          ctx.translate(rect.cx, rect.cy);
          ctx.rotate(p * 4.2);
          ctx.globalAlpha = la * 0.75;
          ctx.strokeStyle = '#34D399';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const hx = Math.cos(ang) * rr;
            const hy = Math.sin(ang) * rr;
            if (k === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        // Phase B (0.16..0.92): Molecular Flaying Emerald Dissolve Wash + Crisp Corner Brackets
        if (p >= 0.16) {
          const fp = clamp01((p - 0.16) / 0.76);
          const flash = fp < 0.16 ? fp / 0.16 : Math.max(0, 1 - (fp - 0.16) / 0.84);
          if (flash > 0.02) {
            // Emerald ionization fill
            const cg = ctx.createRadialGradient(
              rect.cx,
              rect.cy,
              2,
              rect.cx,
              rect.cy,
              Math.max(rect.width, rect.height) * 0.65,
            );
            cg.addColorStop(0, `rgba(236, 253, 245, ${(flash * 0.42).toFixed(3)})`);
            cg.addColorStop(0.5, `rgba(16, 185, 129, ${(flash * 0.38).toFixed(3)})`);
            cg.addColorStop(1, `rgba(6, 78, 59, ${(flash * 0.14).toFixed(3)})`);
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.roundRect(rect.left + 1, rect.top + 1, rect.width - 2, rect.height - 2, 5);
            ctx.fill();

            // Crisp Necron emerald corner brackets (never hides the cell icon!)
            const br = Math.min(11, rect.width * 0.16);
            ctx.save();
            ctx.globalAlpha = flash * 0.92;
            ctx.strokeStyle = '#6EE7B7';
            ctx.lineWidth = 2;
            const l = rect.left + 2;
            const t = rect.top + 2;
            const r = rect.left + rect.width - 2;
            const b = rect.top + rect.height - 2;
            ctx.beginPath();
            ctx.moveTo(l, t + br); ctx.lineTo(l, t); ctx.lineTo(l + br, t);
            ctx.moveTo(r - br, t); ctx.lineTo(r, t); ctx.lineTo(r, t + br);
            ctx.moveTo(l, b - br); ctx.lineTo(l, b); ctx.lineTo(l + br, b);
            ctx.moveTo(r - br, b); ctx.lineTo(r, b); ctx.lineTo(r, b - br);
            ctx.stroke();

            // Horizontal molecular scanline sweeping upward through the cell
            const scanY = rect.top + rect.height * (1 - clamp01(fp * 1.45));
            if (fp < 0.72) {
              ctx.strokeStyle = '#ECFDF5';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(l + 2, scanY);
              ctx.lineTo(r - 2, scanY);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Helper to render one high-energy multi-layered Necron Gauss Flayer Beam
      const drawGaussBeam = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        thickness: number,
        seedOffset: number,
      ) => {
        const isHoriz = Math.abs(y1 - y0) < 1;

        // Pre-fire targeting laser (0..0.18)
        if (p < 0.2) {
          const tp = clamp01(p / 0.15);
          ctx.save();
          ctx.globalAlpha = tp * 0.75;
          ctx.setLineDash([7, 6]);
          ctx.strokeStyle = '#34D399';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Main Gauss Discharge (0.14..0.88)
        if (p >= 0.14 && p <= 0.9) {
          const bp = clamp01((p - 0.14) / 0.76);
          const extend = easeOutCubic(clamp01(bp / 0.16));
          const decay = bp > 0.52 ? Math.max(0, 1 - (bp - 0.52) / 0.48) : 1;
          const pulse = 1 + Math.sin(elapsed * 0.055 + seedOffset) * 0.11;
          const ex = x0 + (x1 - x0) * extend;
          const ey = y0 + (y1 - y0) * extend;
          const halfOuter = thickness * 1.35 * decay * pulse;
          const halfMid = thickness * 0.56 * decay * pulse;
          const halfCore = Math.max(1.4, thickness * 0.2 * decay);

          // Layer 1: Wide emerald ionization sheath
          if (isHoriz) {
            const g1 = ctx.createLinearGradient(0, y0 - halfOuter, 0, y0 + halfOuter);
            g1.addColorStop(0, 'rgba(16,185,129,0)');
            g1.addColorStop(0.25, `rgba(16,185,129,${(0.42 * decay).toFixed(3)})`);
            g1.addColorStop(0.5, `rgba(52,211,153,${(0.75 * decay).toFixed(3)})`);
            g1.addColorStop(0.75, `rgba(16,185,129,${(0.42 * decay).toFixed(3)})`);
            g1.addColorStop(1, 'rgba(16,185,129,0)');
            ctx.fillStyle = g1;
            ctx.fillRect(x0, y0 - halfOuter, ex - x0, halfOuter * 2);

            // Layer 2: Intense lime-emerald plasma channel
            const g2 = ctx.createLinearGradient(0, y0 - halfMid, 0, y0 + halfMid);
            g2.addColorStop(0, 'rgba(52,211,153,0)');
            g2.addColorStop(0.35, `rgba(110,231,183,${(0.92 * decay).toFixed(3)})`);
            g2.addColorStop(0.5, `rgba(236,253,245,${decay.toFixed(3)})`);
            g2.addColorStop(0.65, `rgba(110,231,183,${(0.92 * decay).toFixed(3)})`);
            g2.addColorStop(1, 'rgba(52,211,153,0)');
            ctx.fillStyle = g2;
            ctx.fillRect(x0, y0 - halfMid, ex - x0, halfMid * 2);

            // Layer 3: White-hot needle core
            ctx.fillStyle = `rgba(255,255,255,${(decay * 0.96).toFixed(3)})`;
            ctx.fillRect(x0, y0 - halfCore, ex - x0, halfCore * 2);
          } else {
            const g1 = ctx.createLinearGradient(x0 - halfOuter, 0, x0 + halfOuter, 0);
            g1.addColorStop(0, 'rgba(16,185,129,0)');
            g1.addColorStop(0.25, `rgba(16,185,129,${(0.42 * decay).toFixed(3)})`);
            g1.addColorStop(0.5, `rgba(52,211,153,${(0.75 * decay).toFixed(3)})`);
            g1.addColorStop(0.75, `rgba(16,185,129,${(0.42 * decay).toFixed(3)})`);
            g1.addColorStop(1, 'rgba(16,185,129,0)');
            ctx.fillStyle = g1;
            ctx.fillRect(x0 - halfOuter, y0, halfOuter * 2, ey - y0);

            const g2 = ctx.createLinearGradient(x0 - halfMid, 0, x0 + halfMid, 0);
            g2.addColorStop(0, 'rgba(52,211,153,0)');
            g2.addColorStop(0.35, `rgba(110,231,183,${(0.92 * decay).toFixed(3)})`);
            g2.addColorStop(0.5, `rgba(236,253,245,${decay.toFixed(3)})`);
            g2.addColorStop(0.65, `rgba(110,231,183,${(0.92 * decay).toFixed(3)})`);
            g2.addColorStop(1, 'rgba(52,211,153,0)');
            ctx.fillStyle = g2;
            ctx.fillRect(x0 - halfMid, y0, halfMid * 2, ey - y0);

            ctx.fillStyle = `rgba(255,255,255,${(decay * 0.96).toFixed(3)})`;
            ctx.fillRect(x0 - halfCore, y0, halfCore * 2, ey - y0);
          }

          // Layer 4: Twin crackling Necron Gauss lightning tendrils coiling around the beam
          ctx.save();
          ctx.shadowColor = '#10B981';
          ctx.shadowBlur = 10;
          ctx.globalAlpha = decay * 0.9;
          ctx.strokeStyle = '#6EE7B7';
          ctx.lineWidth = 1.9;
          drawJaggedBolt(ctx, x0, y0, ex, ey, 18, thickness * 0.95, jitterTick + seedOffset);
          ctx.globalAlpha = decay * 0.75;
          ctx.strokeStyle = '#ECFDF5';
          ctx.lineWidth = 1.15;
          drawJaggedBolt(ctx, x0, y0, ex, ey, 16, thickness * 0.65, jitterTick * 1.3 + seedOffset + 7.4);
          ctx.restore();

          // Layer 5: Fast streaming Gauss energy pulses racing along the beam
          for (let k = 0; k < 3; k++) {
            const u = ((elapsed * 0.0022 + k * 0.33 + seedOffset * 0.1) % 1) * extend;
            const px = x0 + (x1 - x0) * u;
            const py = y0 + (y1 - y0) * u;
            const pr = thickness * 0.8 * decay;
            if (pr > 1.5) {
              const pg = ctx.createRadialGradient(px, py, 0.5, px, py, pr);
              pg.addColorStop(0, `rgba(255,255,255,${(decay * 0.92).toFixed(3)})`);
              pg.addColorStop(0.5, `rgba(52,211,153,${(decay * 0.65).toFixed(3)})`);
              pg.addColorStop(1, 'rgba(16,185,129,0)');
              ctx.fillStyle = pg;
              ctx.beginPath();
              ctx.arc(px, py, pr, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Glowing Necron Pylon Emitter Flares at beam origin & terminus
          const drawEmitterFlare = (fx: number, fy: number) => {
            const er = 14 * decay + 4;
            const eg = ctx.createRadialGradient(fx, fy, 1, fx, fy, er);
            eg.addColorStop(0, `rgba(255,255,255,${(decay * 0.95).toFixed(3)})`);
            eg.addColorStop(0.4, `rgba(52,211,153,${(decay * 0.78).toFixed(3)})`);
            eg.addColorStop(1, 'rgba(16,185,129,0)');
            ctx.fillStyle = eg;
            ctx.beginPath();
            ctx.arc(fx, fy, er, 0, Math.PI * 2);
            ctx.fill();
          };
          drawEmitterFlare(x0, y0);
          if (extend > 0.95) drawEmitterFlare(x1, y1);
        }
      };

      // 3. Fire Horizontal Gauss Beams aligned cleanly to exact row centerlines
      for (const r of emptyRows) {
        const cLeft = grid.cells[r]?.[0];
        if (!cLeft) continue;
        drawGaussBeam(0, cLeft.cy, grid.width, cLeft.cy, Math.max(11, cLeft.height * 0.16), r * 3.1 + 1.2);
      }

      // 4. Fire Vertical Gauss Beams aligned cleanly to exact column centerlines
      for (const c of emptyCols) {
        const cTop = grid.cells[0]?.[c];
        if (!cTop) continue;
        drawGaussBeam(cTop.cx, 0, cTop.cx, grid.height, Math.max(10, cTop.width * 0.14), c * 4.3 + 9.7);
      }

      // 5. Radiant Intersection Star-Flares where Row + Col Gauss Beams cross
      if (p >= 0.18 && p <= 0.88 && emptyRows.length > 0 && emptyCols.length > 0) {
        const ip = clamp01((p - 0.18) / 0.7);
        const fade = ip > 0.5 ? Math.max(0, 1 - (ip - 0.5) / 0.5) : Math.min(1, ip / 0.12);
        for (const r of emptyRows) {
          for (const c of emptyCols) {
            const cell = grid.cells[r]?.[c];
            if (!cell) continue;
            const starR = 26 * fade;
            const ig = ctx.createRadialGradient(cell.cx, cell.cy, 1, cell.cx, cell.cy, starR);
            ig.addColorStop(0, `rgba(255,255,255,${fade.toFixed(3)})`);
            ig.addColorStop(0.35, `rgba(110,231,183,${(fade * 0.85).toFixed(3)})`);
            ig.addColorStop(1, 'rgba(16,185,129,0)');
            ctx.fillStyle = ig;
            ctx.beginPath();
            ctx.arc(cell.cx, cell.cy, starR, 0, Math.PI * 2);
            ctx.fill();

            // Shock ring expanding out from beam intersection
            const ringR = 8 + easeOutCubic(ip) * 32;
            ctx.save();
            ctx.globalAlpha = fade * 0.8;
            ctx.strokeStyle = '#A7F3D0';
            ctx.lineWidth = 1.8 * fade;
            ctx.beginPath();
            ctx.arc(cell.cx, cell.cy, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 6. Molecular Flaying Emerald Pixel-Atom Streams peeling off destroyed cells
      for (const a of atoms) {
        if (p < a.delay) continue;
        a.life += dt;
        if (a.life >= a.maxLife) continue;
        const ap = a.life / a.maxLife;
        a.x += (a.vx + Math.sin(ap * 10 + a.x * 0.1) * 18) * dt;
        a.y += a.vy * dt;
        a.vy *= Math.pow(0.55, dt);

        ctx.save();
        ctx.globalAlpha = (1 - ap) * 0.94;
        ctx.fillStyle = a.color;
        if (a.isHex) {
          const hr = a.size * (1 - ap * 0.35);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const hx = a.x + Math.cos(ang) * hr;
            const hy = a.y + Math.sin(ang) * hr;
            if (k === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          const s = a.size * (1 - ap * 0.45);
          ctx.fillRect(Math.round(a.x - s * 0.5), Math.round(a.y - s * 0.5), s, s);
        }
        ctx.restore();
      }

      ctx.restore();

      // Drive sleek Necron Blackstone bottom banner via rAF
      if (bannerRef.current) {
        const enter = easeOutCubic(clamp01((p - 0.1) / 0.16));
        const exit = p > 0.8 ? Math.max(0, 1 - (p - 0.8) / 0.2) : 1;
        bannerRef.current.style.opacity = (enter * exit).toFixed(3);
        bannerRef.current.style.transform = `translate3d(-50%, ${((1 - enter) * 10).toFixed(1)}px, 0)`;
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [rowsKey, colsKey, cellsKey, seq, fastMode, isTurboMode]);

  return (
    <div
      ref={hostRef}
      key={`necron_${seq}`}
      className="pointer-events-none absolute inset-0 z-[42] overflow-hidden rounded-[6px]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Sleek Necron Blackstone-Emerald HUD Banner */}
      <div
        ref={bannerRef}
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        className="absolute bottom-2 left-1/2 z-10 flex items-center gap-2 whitespace-nowrap rounded border border-emerald-300/90 bg-[#03130E]/95 px-3.5 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.92),0_0_24px_rgba(16,185,129,0.75)]"
      >
        {/* Bespoke Necron Ankh-Triarch Emblem */}
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12,2 21,18 3,18" />
          <circle cx="12" cy="12" r="3" fill="#6EE7B7" stroke="none" />
        </svg>
        <span className="font-mono text-[11px] font-black uppercase tracking-[0.12em] text-emerald-200">
          TIA GAUSS NECRON · QUÉT {destroyedCells.length} Ô
        </span>
        <span className="h-3.5 w-px bg-emerald-400/45" />
        <span className="font-pixel text-xs font-black text-emerald-100 drop-shadow-[0_0_10px_rgba(52,211,153,0.95)]">
          +{formatMoney(payout)} Φ
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. ADEPTUS CUSTODES (4+): 60FPS CANVAS AURAMITE SOLAR RADIANCE
 * ============================================================================ */
export const CustodesRadianceOverlay: React.FC<{
  cells: PatternCoord[];
  bonus: number;
  rate: number;
  seq: number;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({ cells, bonus, rate, seq, fastMode = false, isTurboMode = false }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const cellsKey = cells.map((c) => `${c.row}-${c.col}`).join(',');

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let grid = measureGrid(host);
    const syncSize = () => {
      grid = measureGrid(host);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(grid.width * dpr);
      const th = Math.round(grid.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const durationMs = isTurboMode ? 260 : fastMode ? 747 : 1120;
    const rng = mulberry32(seq * 65537 + cells.length * 13);

    // Rising golden auramite dust motes across the cathedral rays
    const motes = Array.from({ length: isTurboMode ? 16 : 38 }, (_, i) => ({
      x: grid.width * (0.04 + rng() * 0.92),
      y: grid.height * (0.12 + rng() * 0.86),
      vx: (rng() - 0.5) * 16,
      vy: -(24 + rng() * 52),
      r: 1.4 + rng() * 2.4,
      phase: rng() * Math.PI * 2,
      color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FEF08A' : '#F59E0B',
    }));

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const drawFourPointStar = (x: number, y: number, r: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
      ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = clamp01(elapsed / durationMs);
      const enter = easeOutCubic(clamp01(p / 0.18));
      const exit = p > 0.74 ? Math.max(0, 1 - (p - 0.74) / 0.26) : 1;
      const masterA = enter * exit;

      ctx.clearRect(0, 0, grid.width, grid.height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Diagonal Golden Cathedral God-Rays descending majestically across the 3x5 grid
      for (let i = 0; i < 5; i++) {
        const rayX = grid.width * (0.08 + i * 0.22) + Math.sin(p * Math.PI + i) * 14;
        const rayW = grid.width * (0.08 + (i % 2) * 0.04);
        const rayA = masterA * (0.14 + (i % 2) * 0.05);
        const rg = ctx.createLinearGradient(rayX, 0, rayX + grid.height * 0.35, grid.height);
        rg.addColorStop(0, `rgba(254, 240, 138, ${rayA.toFixed(3)})`);
        rg.addColorStop(0.55, `rgba(245, 158, 11, ${(rayA * 0.65).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(217, 119, 6, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rayX - rayW * 0.5, 0);
        ctx.lineTo(rayX + rayW * 0.5, 0);
        ctx.lineTo(rayX + rayW * 0.9 + grid.height * 0.32, grid.height);
        ctx.lineTo(rayX - rayW * 0.2 + grid.height * 0.32, grid.height);
        ctx.closePath();
        ctx.fill();
      }

      // 2. Pixel-Aligned Auramite Halos & Corner Filigree on every pure Relic cell (keeps symbol crisp!)
      for (let idx = 0; idx < cells.length; idx++) {
        const cell = cells[idx];
        const rect = grid.cells[cell.row]?.[cell.col];
        if (!rect) continue;

        const cellPulse = 0.78 + Math.sin(elapsed * 0.012 + idx * 0.9) * 0.22;

        // Soft peripheral auramite halo ring (transparent center so symbol stays readable!)
        const hg = ctx.createRadialGradient(
          rect.cx,
          rect.cy,
          Math.min(rect.width, rect.height) * 0.22,
          rect.cx,
          rect.cy,
          Math.max(rect.width, rect.height) * 0.68,
        );
        hg.addColorStop(0, 'rgba(254, 249, 195, 0.04)');
        hg.addColorStop(0.65, `rgba(251, 191, 36, ${(masterA * 0.38 * cellPulse).toFixed(3)})`);
        hg.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.roundRect(rect.left - 2, rect.top - 2, rect.width + 4, rect.height + 4, 8);
        ctx.fill();

        // Crisp gilded Auramite frame
        ctx.save();
        ctx.globalAlpha = masterA * 0.92;
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(rect.left + 1.5, rect.top + 1.5, rect.width - 3, rect.height - 3, 6);
        ctx.stroke();
        ctx.restore();

        // Twin 4-point solar glints sparkling on opposite corners of the cell frame
        const glintR = 7 + Math.sin(elapsed * 0.018 + idx * 1.4) * 3.5;
        drawFourPointStar(rect.left + 6, rect.top + 6, glintR, masterA * 0.92);
        drawFourPointStar(
          rect.left + rect.width - 6,
          rect.top + rect.height - 6,
          glintR * 0.82,
          masterA * 0.78,
        );
      }

      // 3. Rising Golden Auramite Dust Motes
      for (const m of motes) {
        m.x += (m.vx + Math.sin(elapsed * 0.004 + m.phase) * 12) * dt;
        m.y += m.vy * dt;
        if (m.y < -6) m.y = grid.height + 4;
        ctx.save();
        ctx.globalAlpha = masterA * (0.55 + 0.45 * Math.sin(elapsed * 0.01 + m.phase));
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      // Drive non-obstructive bottom Imperial Gold banner via rAF
      if (bannerRef.current) {
        bannerRef.current.style.opacity = masterA.toFixed(3);
        bannerRef.current.style.transform = `translate3d(-50%, ${((1 - enter) * 10).toFixed(1)}px, 0)`;
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [cellsKey, seq, fastMode, isTurboMode]);

  return (
    <div
      ref={hostRef}
      key={`custodes_${seq}`}
      className="pointer-events-none absolute inset-0 z-[43] overflow-hidden rounded-[6px]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Gleaming Custodes Banner pinned cleanly near bottom edge (never covers center relics!) */}
      <div
        ref={bannerRef}
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        className="absolute bottom-2 left-1/2 z-10 flex items-center gap-2.5 whitespace-nowrap rounded border border-amber-200/95 bg-gradient-to-r from-[#1D1204]/95 via-[#2C1B05]/95 to-[#1D1204]/95 px-3.5 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.92),0_0_26px_rgba(251,191,36,0.75)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" fill="currentColor">
          <path d="M12 1l2.4 7.4L22 10l-7.6 1.6L12 19l-2.4-7.4L2 10l7.6-1.6z" />
        </svg>
        <div className="flex items-baseline gap-2 leading-none">
          <span className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-amber-200">
            ADEPTUS CUSTODES · THÁNH VẬT (+{Math.round(rate * 100)}%)
          </span>
          <span className="h-3.5 w-px bg-amber-300/45" />
          <span className="font-pixel text-xs font-black text-yellow-200 drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]">
            +{formatMoney(bonus)} Φ
          </span>
        </div>
      </div>
    </div>
  );
};
