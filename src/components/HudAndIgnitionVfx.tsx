import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getStageDimensions, toStageRect } from '../utils/viewportScale';
import { formatMoney } from '../engine/slotEngine';

export interface RedButtonRelicArcFxState {
  seq: number;
  activatedUids: string[];
  isMechanicus: boolean;
}

export interface PayoffTitheFxState {
  seq: number;
  deadline: number;
  debtAmount: number;
  wasEarly: boolean;
  ticketReward: number;
  hasBossSeal: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface ArcBolt {
  points: Point[];
  from: Point;
  to: Point;
  delay: number;
  color: string;
  coreColor: string;
  jitterSeed: number;
}

function buildLightningPoints(
  from: Point,
  to: Point,
  segments: number,
  spread: number,
  seed: number,
): Point[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const pts: Point[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    if (i === 0 || i === segments) {
      pts.push({ x: from.x + dx * t, y: from.y + dy * t });
      continue;
    }
    const env = Math.sin(t * Math.PI);
    const wave = Math.sin(t * 17 + seed * 3.7) * 0.55 + Math.cos(t * 29 + seed * 7.1) * 0.45;
    // Slight upward arc bias so bolts leap dramatically across the column gap
    const arcLift = -Math.min(48, len * 0.08) * env;
    const off = wave * spread * env;
    pts.push({
      x: from.x + dx * t + nx * off,
      y: from.y + dy * t + ny * off + arcLift,
    });
  }
  return pts;
}

function clampRectCenter(
  el: Element,
  containerEl?: Element | null,
): Point {
  const rect = toStageRect(el.getBoundingClientRect());
  let cx = rect.left + rect.width * 0.5;
  let cy = rect.top + rect.height * 0.5;
  if (containerEl) {
    const crect = toStageRect(containerEl.getBoundingClientRect());
    cx = Math.max(crect.left + 12, Math.min(crect.right - 12, cx));
    cy = Math.max(crect.top + 14, Math.min(crect.bottom - 14, cy));
  }
  return { x: cx, y: cy };
}

/**
 * #6 Red Button (R) -> Equipped Relics crimson/amber lightning link.
 * Fires staggered electric arcs from every activated relic card on the right shelf
 * straight into the Slot Machine reel core (and pulses the Red Button deck),
 * making it immediately obvious which relics fired on press.
 */
export const RedButtonRelicArcOverlay: React.FC<{
  fx: RedButtonRelicArcFxState | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = React.memo(({ fx, fastMode = false, isTurboMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!fx || fx.activatedUids.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stage = getStageDimensions();
    const width = Math.max(320, stage.width);
    const height = Math.max(240, stage.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const slotEl = document.querySelector('[data-slot-grid]');
    const redBtnEl = document.querySelector('[data-red-button]');
    const rackEl = document.querySelector('[data-relics-rack]');

    const coreTarget: Point = slotEl
      ? (() => {
          const r = toStageRect(slotEl.getBoundingClientRect());
          return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.52 };
        })()
      : { x: width * 0.5, y: height * 0.5 };

    const buttonOrigin: Point | null = redBtnEl
      ? (() => {
          const r = toStageRect(redBtnEl.getBoundingClientRect());
          return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
        })()
      : null;

    // Collect origins for every relic that fired (clamped inside visible rack viewport)
    const targetUidSet = new Set(fx.activatedUids);
    const cardByUid = new Map<string, Element>();
    document.querySelectorAll('[data-charm-uid]').forEach((el) => {
      const uid = el.getAttribute('data-charm-uid');
      if (uid && targetUidSet.has(uid)) {
        cardByUid.set(uid, el);
      }
    });
    const origins: Point[] = [];
    fx.activatedUids.forEach((uid) => {
      const cardEl = cardByUid.get(uid);
      if (cardEl) {
        origins.push(clampRectCenter(cardEl, rackEl));
      } else if (rackEl) {
        const r = toStageRect(rackEl.getBoundingClientRect());
        origins.push({
          x: r.left + r.width * 0.5,
          y: r.top + Math.min(r.height - 20, 48 + origins.length * 26),
        });
      }
    });

    if (origins.length === 0) return;

    const maxVisibleBolts = Math.min(origins.length, 10);
    const staggerStep = maxVisibleBolts > 1 ? Math.min(0.055, 0.24 / maxVisibleBolts) : 0;
    const bolts: ArcBolt[] = origins.slice(0, maxVisibleBolts).map((from, i) => {
      const spreadJitter = (i - (maxVisibleBolts - 1) / 2) * 14;
      const to: Point = {
        x: coreTarget.x + Math.max(-70, Math.min(70, spreadJitter * 1.4)),
        y: coreTarget.y + Math.max(-44, Math.min(44, spreadJitter * 0.7)),
      };
      const useGold = fx.isMechanicus && i % 2 === 1;
      return {
        points: buildLightningPoints(from, to, 12, 26, i + fx.seq * 0.7),
        from,
        to,
        delay: i * staggerStep,
        color: useGold ? '#F59E0B' : '#EF4444',
        coreColor: useGold ? '#FEF08A' : '#FECACA',
        jitterSeed: i + fx.seq * 1.3,
      };
    });

    const durationMs = isTurboMode ? 360 : fastMode ? 520 : 760;
    const sparks = Array.from({ length: Math.min(42, 14 + bolts.length * 5) }, (_, i) => {
      const b = bolts[i % bolts.length];
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      return {
        x: b.to.x,
        y: b.to.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 1.8 + Math.random() * 2.4,
        color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#FB7185' : '#F97316',
        delay: Math.min(0.45, b.delay + 0.24),
      };
    });

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const drawStrokeBolt = (
      pts: Point[],
      progress: number,
      alpha: number,
      glowColor: string,
      coreColor: string,
      lineScale: number,
    ) => {
      if (pts.length < 2 || progress <= 0 || alpha <= 0.01) return;
      const maxIdx = Math.min(pts.length - 1, progress * (pts.length - 1));
      const whole = Math.floor(maxIdx);
      const frac = maxIdx - whole;

      const buildPath = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i <= whole; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        if (whole < pts.length - 1 && frac > 0) {
          ctx.lineTo(
            pts[whole].x + (pts[whole + 1].x - pts[whole].x) * frac,
            pts[whole].y + (pts[whole + 1].y - pts[whole].y) * frac,
          );
        }
      };

      // Outer crimson/gold aura
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = glowColor;
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = 8.5 * lineScale;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 16;
      buildPath();
      ctx.stroke();

      // Mid plasma strand
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = 3.2 * lineScale;
      buildPath();
      ctx.stroke();

      // Hot white-gold inner core
      ctx.strokeStyle = coreColor;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.45 * lineScale;
      ctx.shadowBlur = 8;
      buildPath();
      ctx.stroke();
      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = Math.min(1, Math.max(0, elapsed / durationMs));

      ctx.clearRect(0, 0, width, height);

      // Subtle trigger pulse ring at the Red Button itself
      if (buttonOrigin && p < 0.65) {
        const bp = p / 0.65;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = fx.isMechanicus ? '#FBBF24' : '#F43F5E';
        ctx.globalAlpha = (1 - bp) * 0.85;
        ctx.lineWidth = 2.5 * (1 - bp * 0.5);
        ctx.beginPath();
        ctx.arc(buttonOrigin.x, buttonOrigin.y, 16 + bp * 54, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw each relic -> machine lightning arc
      for (let i = 0; i < bolts.length; i++) {
        const b = bolts[i];
        const localP = (p - b.delay) / Math.max(0.28, 1 - b.delay);
        if (localP <= 0 || localP >= 1) continue;

        // Fast shoot (0..0.38), electric sustain flicker (0.38..0.72), fade (0.72..1)
        const headT = Math.min(1, localP / 0.36);
        const fade = localP < 0.66 ? 1 : Math.max(0, 1 - (localP - 0.66) / 0.34);
        const flicker = localP > 0.34 ? 0.78 + 0.22 * Math.sin(now * 0.06 + b.jitterSeed * 5) : 1;

        // Regenerate slight jitter every frame for authentic live electricity
        const livePts = buildLightningPoints(
          b.from,
          b.to,
          12,
          20 * (0.7 + 0.3 * fade),
          b.jitterSeed + Math.floor(elapsed / 38) * 1.9,
        );

        // Origin burst halo right over the equipped relic card
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rPulse = 12 + Math.min(1, localP / 0.45) * 26;
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = fade * 0.9;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(b.from.x, b.from.y, rPulse, 0, Math.PI * 2);
        ctx.stroke();

        const og = ctx.createRadialGradient(b.from.x, b.from.y, 1, b.from.x, b.from.y, 26);
        og.addColorStop(0, `rgba(255, 241, 242, ${(0.85 * fade).toFixed(3)})`);
        og.addColorStop(0.4, `rgba(239, 68, 68, ${(0.45 * fade).toFixed(3)})`);
        og.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(b.from.x, b.from.y, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Main jagged bolt
        drawStrokeBolt(livePts, headT, fade * flicker, b.color, b.coreColor, 1);

        // Leading plasma orb racing along the arc
        if (headT < 1) {
          const maxIdx = headT * (livePts.length - 1);
          const whole = Math.floor(maxIdx);
          const next = Math.min(livePts.length - 1, whole + 1);
          const frac = maxIdx - whole;
          const ox = livePts[whole].x + (livePts[next].x - livePts[whole].x) * frac;
          const oy = livePts[whole].y + (livePts[next].y - livePts[whole].y) * frac;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const pg = ctx.createRadialGradient(ox, oy, 1, ox, oy, 16);
          pg.addColorStop(0, '#FFFFFF');
          pg.addColorStop(0.35, b.coreColor);
          pg.addColorStop(0.7, b.color);
          pg.addColorStop(1, 'rgba(239,68,68,0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(ox, oy, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Convergence shockwave ring inside the Slot Machine reel core
      if (p > 0.24) {
        const cp = Math.min(1, (p - 0.24) / 0.76);
        const cFade = Math.max(0, 1 - cp);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rad = 18 + Math.pow(cp, 0.72) * 145;
        ctx.strokeStyle = fx.isMechanicus ? '#FBBF24' : '#F43F5E';
        ctx.globalAlpha = cFade * 0.85;
        ctx.lineWidth = 4 * cFade + 1;
        ctx.beginPath();
        ctx.arc(coreTarget.x, coreTarget.y, rad, 0, Math.PI * 2);
        ctx.stroke();

        const cg = ctx.createRadialGradient(
          coreTarget.x,
          coreTarget.y,
          4,
          coreTarget.x,
          coreTarget.y,
          rad * 0.82,
        );
        cg.addColorStop(0, `rgba(254, 240, 138, ${(0.55 * cFade).toFixed(3)})`);
        cg.addColorStop(0.45, `rgba(239, 68, 68, ${(0.32 * cFade).toFixed(3)})`);
        cg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(coreTarget.x, coreTarget.y, rad * 0.82, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Core impact sparks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const s of sparks) {
        if (p < s.delay) continue;
        const sp = Math.min(1, (p - s.delay) / Math.max(0.2, 1 - s.delay));
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.max(0, 1 - sp);
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
      }
      ctx.restore();

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [fx, fastMode, isTurboMode]);

  if (!fx || fx.activatedUids.length === 0) return null;

  return (
    <div
      key={fx.seq}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[92] overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
});
RedButtonRelicArcOverlay.displayName = 'RedButtonRelicArcOverlay';

/**
 * #7 Campaign Tithe Payoff VFX:
 * Streams golden Throne energy arcs from the top HUD Throne counter (and pay button)
 * into the Campaign Tribute goal bar, then slams a crisp Imperial Completion Stamp.
 */
export const PayoffTitheStampOverlay: React.FC<{
  fx: PayoffTitheFxState | null;
  isTurboMode?: boolean;
}> = React.memo(({ fx, isTurboMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stampPos, setStampPos] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    if (!fx) {
      setStampPos(null);
      return;
    }
    const stage = getStageDimensions();
    const barEl = document.querySelector('[data-payoff-bar]');
    if (barEl) {
      const r = toStageRect(barEl.getBoundingClientRect());
      setStampPos({
        x: r.left + r.width * 0.5,
        y: r.top + r.height * 0.5 + (fx.hasBossSeal ? 2 : 28),
      });
    } else {
      setStampPos({ x: stage.width * 0.5, y: stage.height * 0.2 });
    }
  }, [fx]);

  useEffect(() => {
    if (!fx) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stage = getStageDimensions();
    const width = Math.max(320, stage.width);
    const height = Math.max(240, stage.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const coinsEl = document.querySelector('[data-header-coins]');
    const barEl = document.querySelector('[data-payoff-bar]');
    const origin: Point = coinsEl
      ? (() => {
          const r = toStageRect(coinsEl.getBoundingClientRect());
          return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
        })()
      : { x: width * 0.34, y: 26 };

    const barRect = barEl ? toStageRect(barEl.getBoundingClientRect()) : null;
    const targetCenter: Point = barRect
      ? { x: barRect.left + barRect.width * 0.5, y: barRect.top + barRect.height * 0.5 }
      : { x: width * 0.5, y: height * 0.16 };

    const streamCount = isTurboMode ? 12 : 22;
    const streams = Array.from({ length: streamCount }, (_, i) => {
      const spreadX = barRect ? (Math.random() - 0.5) * Math.min(barRect.width * 0.72, 260) : (Math.random() - 0.5) * 140;
      const to: Point = { x: targetCenter.x + spreadX, y: targetCenter.y };
      const ctrl: Point = {
        x: (origin.x + to.x) * 0.5 + (Math.random() - 0.5) * 120,
        y: Math.min(origin.y, to.y) + 22 + Math.random() * 58,
      };
      return {
        from: origin,
        ctrl,
        to,
        delay: i * (isTurboMode ? 0.014 : 0.02),
        size: 2.6 + Math.random() * 2.6,
        color: i % 3 === 0 ? '#FEF9C3' : i % 2 === 0 ? '#FBBF24' : '#34D399',
      };
    });

    const impactSparks = Array.from({ length: isTurboMode ? 12 : 24 }, (_, i) => {
      const ang = (i / (isTurboMode ? 12 : 24)) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 65 + Math.random() * 145;
      return {
        x: targetCenter.x,
        y: targetCenter.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.65,
        size: 2 + Math.random() * 2.2,
        color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#F59E0B' : '#6EE7B7',
      };
    });

    const durationMs = isTurboMode ? 520 : 880;
    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const quadPt = (a: Point, c: Point, b: Point, t: number): Point => {
      const u = 1 - t;
      return {
        x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
        y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
      };
    };

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = Math.min(1, Math.max(0, elapsed / durationMs));
      ctx.clearRect(0, 0, width, height);

      // Phase 1: Curved golden Throne streams draining into the Tribute Goal bar
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const s of streams) {
        const lp = (p - s.delay) / 0.44;
        if (lp <= 0 || lp >= 1) continue;
        const ease = 1 - Math.pow(1 - lp, 2.4);
        const tailT = Math.max(0, ease - 0.28);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.sin(lp * Math.PI) * 0.92;
        ctx.lineWidth = s.size * 0.85;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) {
          const pt = quadPt(s.from, s.ctrl, s.to, tailT + (ease - tailT) * (k / 10));
          if (k === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        const head = quadPt(s.from, s.ctrl, s.to, ease);
        ctx.fillStyle = '#FEFCE8';
        ctx.beginPath();
        ctx.arc(head.x, head.y, s.size * 0.95, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Phase 2: Golden convergence bar flash + shockwave burst when stamp slams (p >= 0.34)
      if (p >= 0.32) {
        const ip = Math.min(1, (p - 0.32) / 0.68);
        const fade = Math.max(0, 1 - ip);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Bar horizontal gold-emerald flash
        if (barRect) {
          const bg = ctx.createRadialGradient(
            targetCenter.x,
            targetCenter.y,
            8,
            targetCenter.x,
            targetCenter.y,
            Math.max(110, barRect.width * 0.62),
          );
          bg.addColorStop(0, `rgba(254, 240, 138, ${(0.75 * fade).toFixed(3)})`);
          bg.addColorStop(0.5, `rgba(52, 211, 153, ${(0.35 * fade).toFixed(3)})`);
          bg.addColorStop(1, 'rgba(52, 211, 153, 0)');
          ctx.fillStyle = bg;
          ctx.fillRect(
            barRect.left - 24,
            barRect.top - 28,
            barRect.width + 48,
            barRect.height + 56,
          );
        }

        // Expanding golden seal ring
        ctx.strokeStyle = '#FBBF24';
        ctx.globalAlpha = fade * 0.9;
        ctx.lineWidth = 3 * fade + 0.8;
        ctx.beginPath();
        ctx.ellipse(
          targetCenter.x,
          targetCenter.y,
          28 + Math.pow(ip, 0.7) * 145,
          12 + Math.pow(ip, 0.7) * 44,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();

        // Radial gold/emerald sparks
        for (const sp of impactSparks) {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          ctx.globalAlpha = fade * 0.95;
          ctx.fillStyle = sp.color;
          ctx.fillRect(sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
        }
        ctx.restore();
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [fx, isTurboMode]);

  if (!fx) return null;

  return (
    <div
      key={fx.seq}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[93] overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
      {stampPos && !fx.hasBossSeal && (
        <div
          className="animate-tithe-stamp-slam fixed flex flex-col items-center"
          style={{
            left: `${stampPos.x}px`,
            top: `${stampPos.y}px`,
          }}
        >
          <div className="flex items-center gap-2 rounded-lg border-2 border-amber-300 bg-gradient-to-r from-[#211506]/95 via-[#0B2E22]/95 to-[#211506]/95 px-3.5 py-1.5 shadow-[0_0_26px_rgba(251,191,36,0.68),0_10px_28px_rgba(0,0,0,0.88)]">
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-emerald-200 bg-emerald-500/30 text-[10px] font-black text-emerald-200">
              ✓
            </span>
            <div className="leading-none">
              <div className="font-display text-xs font-black uppercase tracking-[0.14em] text-amber-200 whitespace-nowrap">
                Cống Nạp Hoàn Tất · CD {fx.deadline}
              </div>
              <div className="mt-0.5 flex items-center gap-2 font-mono-num text-[10px] font-bold whitespace-nowrap">
                <span className="text-amber-300">-{formatMoney(fx.debtAmount)} Φ</span>
                {fx.ticketReward > 0 && (
                  <span className="text-emerald-300">
                    +{fx.ticketReward} Ấn{fx.wasEarly ? ' sớm' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
PayoffTitheStampOverlay.displayName = 'PayoffTitheStampOverlay';

type HudDeltaTone = 'amber' | 'emerald' | 'crimson' | 'sky';

interface HudDeltaItem {
  id: number;
  text: string;
  positive: boolean;
  offsetX: number;
}

/**
 * #7 Micro floating +/- delta indicator anchored directly to a top HUD stat.
 * Silently ignores initial mount and caps concurrent chips so rapid spins stay crisp.
 */
export const HudDeltaFloat: React.FC<{
  value: number;
  tone: HudDeltaTone;
  suffix?: string;
  format?: (absDelta: number) => string;
  resetKey?: string | number;
}> = React.memo(({ value, tone, suffix = '', format, resetKey }) => {
  const prevValueRef = useRef<number>(value);
  const prevResetRef = useRef<string | number | undefined>(resetKey);
  const seqRef = useRef<number>(0);
  const [items, setItems] = useState<HudDeltaItem[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (prevResetRef.current !== resetKey) {
      prevResetRef.current = resetKey;
      prevValueRef.current = value;
      setItems([]);
      return;
    }
    const prev = prevValueRef.current;
    prevValueRef.current = value;
    const delta = value - prev;
    if (!Number.isFinite(delta) || Math.abs(delta) < 1) return;

    const abs = Math.round(Math.abs(delta));
    const positive = delta > 0;
    const id = (seqRef.current += 1);
    const formatted = format ? format(abs) : String(abs);
    const text = `${positive ? '+' : '-'}${formatted}${suffix}`;
    const offsetX = ((id % 3) - 1) * 10;

    setItems((cur) => [...cur.slice(-1), { id, text, positive, offsetX }]);
    const tid = window.setTimeout(() => {
      setItems((cur) => cur.filter((it) => it.id !== id));
    }, 1050);
    timersRef.current.push(tid);
  }, [value, suffix, format, resetKey]);

  if (items.length === 0) return null;

  const getColorClass = (positive: boolean): string => {
    if (!positive) {
      return tone === 'sky'
        ? 'text-amber-200 border-amber-400/70 bg-[#241608]/95'
        : 'text-rose-200 border-rose-400/75 bg-[#2A0B14]/95';
    }
    switch (tone) {
      case 'amber':
        return 'text-amber-200 border-amber-300/80 bg-[#261806]/95';
      case 'emerald':
        return 'text-emerald-200 border-emerald-300/80 bg-[#082419]/95';
      case 'sky':
        return 'text-sky-200 border-sky-300/80 bg-[#081F2E]/95';
      case 'crimson':
        return 'text-emerald-200 border-emerald-300/80 bg-[#082419]/95';
    }
  };

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-full left-1/2 z-[70] h-0 w-0"
    >
      {items.map((item) => (
        <span
          key={item.id}
          className={`animate-hud-delta-float absolute top-0 left-0 whitespace-nowrap rounded border px-1 py-px font-mono-num text-[10px] font-black shadow-[0_4px_12px_rgba(0,0,0,0.8)] ${getColorClass(item.positive)}`}
          style={{ '--hdx': `${item.offsetX}px` } as React.CSSProperties}
        >
          {item.text}
        </span>
      ))}
    </span>
  );
});
HudDeltaFloat.displayName = 'HudDeltaFloat';
