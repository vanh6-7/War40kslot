import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ActiveSilverBulletFx, PatternCoord } from '../types/game';

interface SilverBulletFxCanvasProps {
  fx: ActiveSilverBulletFx | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface CellBox {
  row: number;
  col: number;
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

interface BoardBox {
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

interface ShatterShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  sides: number;
  bornAt: number;
  maxLife: number;
  kind: 'chaos_shard' | 'silver_spark' | 'ozone_wisp' | 'rune_mote';
  color: string;
  edgeColor: string;
}

interface ShotPlan {
  target: CellBox;
  originX: number;
  originY: number;
  fireAt: number; // ms from fx start
  impactAt: number; // ms from fx start
  angle: number;
  dist: number;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function seededRand(seed: number): () => number {
  let s = (seed | 0) || 40001;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 10000) / 10000;
  };
}

function measureTargetsAndBoard(targets: PatternCoord[]): {
  cells: CellBox[];
  board: BoardBox;
} {
  const allEls = Array.from(document.querySelectorAll<HTMLElement>('[data-grid-cell]'));
  let minL = Infinity;
  let minT = Infinity;
  let maxR = -Infinity;
  let maxB = -Infinity;

  for (const el of allEls) {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (r.left < minL) minL = r.left;
    if (r.top < minT) minT = r.top;
    if (r.right > maxR) maxR = r.right;
    if (r.bottom > maxB) maxB = r.bottom;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const board: BoardBox =
    minL < Infinity
      ? {
          left: minL,
          top: minT,
          width: maxR - minL,
          height: maxB - minT,
          cx: (minL + maxR) / 2,
          cy: (minT + maxB) / 2,
        }
      : {
          left: vw * 0.25,
          top: vh * 0.28,
          width: vw * 0.5,
          height: vh * 0.36,
          cx: vw * 0.5,
          cy: vh * 0.46,
        };

  const cells: CellBox[] = [];
  for (const t of targets) {
    const el = document.querySelector<HTMLElement>(
      `[data-grid-cell="${t.row}-${t.col}"]`
    );
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cells.push({
          row: t.row,
          col: t.col,
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
        });
        continue;
      }
    }
    const cw = board.width / 5;
    const ch = board.height / 3;
    const left = board.left + t.col * cw;
    const top = board.top + t.row * ch;
    cells.push({
      row: t.row,
      col: t.col,
      left,
      top,
      width: cw,
      height: ch,
      cx: left + cw / 2,
      cy: top + ch / 2,
    });
  }

  return { cells, board };
}

/**
 * Draws a precision Gothic Inquisition Auspex targeting reticle —
 * completely distinct from chaotic Ork Dakka: sterile sterling-silver,
 * pale psychic azure, geometric vernier brackets & rotating hexagram ring.
 */
function drawInquisitorialReticle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  baseRadius: number,
  lockProgress: number, // 0 -> 1
  elapsedSec: number,
  alpha: number,
  isLocked: boolean
) {
  if (alpha <= 0.01) return;
  const p = easeOutCubic(lockProgress);
  const scale = 1.65 - 0.65 * p;
  const r = baseRadius * scale;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp01(alpha);

  // Subtle crimson-black danger aura around doomed Chaos Star before impact
  const dangerGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15);
  dangerGrad.addColorStop(0, 'rgba(220, 38, 38, 0.22)');
  dangerGrad.addColorStop(0.6, 'rgba(153, 27, 27, 0.10)');
  dangerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = dangerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Outer rotating dashed silver precision ring
  ctx.save();
  ctx.rotate(elapsedSec * 1.9);
  ctx.strokeStyle = isLocked ? '#E0F2FE' : '#CBD5E1';
  ctx.lineWidth = isLocked ? 2.2 : 1.6;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Inner counter-rotating hexagrammic inscribed ring (6 precise ticks)
  ctx.save();
  ctx.rotate(-elapsedSec * 2.6);
  ctx.strokeStyle = isLocked ? '#38BDF8' : 'rgba(186, 230, 253, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  ctx.stroke();

  // Inscribed dual-triangle hexagram (Inquisition / Grey Knights ward)
  ctx.globalAlpha = clamp01(alpha * (isLocked ? 0.65 : 0.35));
  for (let tri = 0; tri < 2; tri++) {
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3 + (tri === 1 ? Math.PI : 0) - Math.PI / 2;
      const px = Math.cos(a) * r * 0.64;
      const py = Math.sin(a) * r * 0.64;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  // Four razor-sharp converging sniper corner brackets
  const bOff = r * 0.78;
  const bLen = r * 0.34;
  ctx.strokeStyle = isLocked ? '#FFFFFF' : '#E2E8F0';
  ctx.lineWidth = isLocked ? 2.8 : 2.1;
  ctx.shadowColor = isLocked ? '#38BDF8' : '#94A3B8';
  ctx.shadowBlur = isLocked ? 14 : 6;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(sx * bOff, sy * (bOff - bLen));
    ctx.lineTo(sx * bOff, sy * bOff);
    ctx.lineTo(sx * (bOff - bLen), sy * bOff);
    ctx.stroke();
  }

  // Cardinal sniper hairlines with central open aperture
  ctx.shadowBlur = 8;
  ctx.strokeStyle = isLocked ? '#7DD3FC' : 'rgba(226, 232, 240, 0.75)';
  ctx.lineWidth = 1.5;
  const gap = r * 0.24;
  const tip = r * 1.18;
  ctx.beginPath();
  ctx.moveTo(-tip, 0);
  ctx.lineTo(-gap, 0);
  ctx.moveTo(gap, 0);
  ctx.lineTo(tip, 0);
  ctx.moveTo(0, -tip);
  ctx.lineTo(0, -gap);
  ctx.moveTo(0, gap);
  ctx.lineTo(0, tip);
  ctx.stroke();

  // Center laser lock dot
  ctx.fillStyle = isLocked ? '#FFFFFF' : '#38BDF8';
  ctx.beginPath();
  ctx.arc(0, 0, isLocked ? 3.8 : 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the blinding hyper-velocity Psycannon Silver Rail-Lance beam
 * with tilted supersonic Mach shock-cones along its trajectory.
 */
function drawSilverRailLance(
  ctx: CanvasRenderingContext2D,
  shot: ShotPlan,
  ageSinceFireMs: number,
  travelDurationMs: number,
  beamFadeMs: number
) {
  if (ageSinceFireMs < 0 || ageSinceFireMs > travelDurationMs + beamFadeMs) return;

  const flightT = clamp01(ageSinceFireMs / Math.max(1, travelDurationMs));
  const afterImpactMs = Math.max(0, ageSinceFireMs - travelDurationMs);
  const fadeT = afterImpactMs > 0 ? 1 - clamp01(afterImpactMs / Math.max(1, beamFadeMs)) : 1;
  const beamAlpha = fadeT * fadeT;

  const curDist = shot.dist * easeOutCubic(flightT);
  const cos = Math.cos(shot.angle);
  const sin = Math.sin(shot.angle);
  const tipX = shot.originX + cos * curDist;
  const tipY = shot.originY + sin * curDist;

  // Tail trails behind the slug during flight, then full-line fades after impact
  const tailStartDist = afterImpactMs > 0 ? shot.dist * (1 - fadeT) * 0.38 : 0;
  const tailX = shot.originX + cos * tailStartDist;
  const tailY = shot.originY + sin * tailStartDist;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 1. Wide ethereal psychic-azure ionization corridor
  const outerW = (afterImpactMs > 0 ? 34 * fadeT + 8 : 26);
  const gradOuter = ctx.createLinearGradient(tailX, tailY, tipX, tipY);
  gradOuter.addColorStop(0, `rgba(56, 189, 248, 0)`);
  gradOuter.addColorStop(0.25, `rgba(56, 189, 248, ${0.32 * beamAlpha})`);
  gradOuter.addColorStop(0.82, `rgba(186, 230, 253, ${0.65 * beamAlpha})`);
  gradOuter.addColorStop(1, `rgba(255, 255, 255, ${0.95 * beamAlpha})`);
  ctx.strokeStyle = gradOuter;
  ctx.lineWidth = outerW;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // 2. Crisp sterling-silver inner rail core
  ctx.strokeStyle = `rgba(226, 232, 240, ${0.92 * beamAlpha})`;
  ctx.lineWidth = afterImpactMs > 0 ? 11 * fadeT + 2 : 11;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // 3. Blinding pure-white supersonic center filament
  ctx.strokeStyle = `rgba(255, 255, 255, ${beamAlpha})`;
  ctx.lineWidth = afterImpactMs > 0 ? 4.5 * fadeT + 1 : 5;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // 4. Supersonic Mach diamond shock-rings spaced along the rail trajectory
  const ringCount = 6;
  for (let i = 1; i <= ringCount; i++) {
    const frac = i / (ringCount + 0.6);
    const ringDist = shot.dist * frac;
    if (ringDist > curDist) continue;
    const rx = shot.originX + cos * ringDist;
    const ry = shot.originY + sin * ringDist;
    const ringAge = clamp01((ageSinceFireMs - frac * travelDurationMs) / (beamFadeMs * 0.85));
    const ringAlpha = (1 - ringAge) * 0.85;
    if (ringAlpha <= 0.02) continue;
    const radY = 12 + ringAge * 26;
    const radX = 3.5 + ringAge * 6;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(shot.angle);
    ctx.strokeStyle = `rgba(224, 242, 254, ${ringAlpha})`;
    ctx.lineWidth = 2.2 * (1 - ringAge * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, radX, radY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Pointed consecrated sterling-silver Psycannon slug spearhead (while in flight)
  if (flightT < 1) {
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(shot.angle);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, -7.5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-14, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws the sanctified 4-pointed Inquisition Cross-Flare & hexagram shockwave on impact!
 */
function drawImpactExorcismBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ageMs: number,
  maxMs: number,
  cellSize: number
) {
  if (ageMs < 0 || ageMs > maxMs) return;
  const t = clamp01(ageMs / maxMs);
  const inv = 1 - t;
  const expand = easeOutExpo(t);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = 'lighter';

  // 1. Blinding initial flash disc
  if (t < 0.32) {
    const fAlpha = (1 - t / 0.32) * 0.95;
    const fRad = cellSize * (0.35 + (t / 0.32) * 0.95);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, fRad);
    g.addColorStop(0, `rgba(255, 255, 255, ${fAlpha})`);
    g.addColorStop(0.35, `rgba(224, 242, 254, ${fAlpha * 0.85})`);
    g.addColorStop(0.7, `rgba(56, 189, 248, ${fAlpha * 0.35})`);
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, fRad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Razor-sharp 4-pointed sterling-silver Inquisition Cross Star Flare
  const flareLen = cellSize * (0.4 + expand * 1.45);
  const flareThick = Math.max(1.5, cellSize * 0.14 * inv);
  ctx.fillStyle = `rgba(255, 255, 255, ${inv * 0.95})`;
  ctx.shadowColor = '#38BDF8';
  ctx.shadowBlur = 18;
  for (let arm = 0; arm < 2; arm++) {
    ctx.save();
    ctx.rotate((arm * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(-flareLen, 0);
    ctx.quadraticCurveTo(0, -flareThick, flareLen, 0);
    ctx.quadraticCurveTo(0, flareThick, -flareLen, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Secondary 45-degree thin silver needle flare
  const diagLen = flareLen * 0.56;
  ctx.strokeStyle = `rgba(186, 230, 253, ${inv * 0.8})`;
  ctx.lineWidth = Math.max(1, 2.5 * inv);
  ctx.beginPath();
  ctx.moveTo(-diagLen, -diagLen);
  ctx.lineTo(diagLen, diagLen);
  ctx.moveTo(diagLen, -diagLen);
  ctx.lineTo(-diagLen, diagLen);
  ctx.stroke();

  // 3. Expanding concentric silver & azure shockwave rings
  const ringR1 = cellSize * (0.22 + expand * 1.35);
  ctx.strokeStyle = `rgba(241, 245, 249, ${inv * 0.92})`;
  ctx.lineWidth = Math.max(1.2, 5.5 * inv);
  ctx.beginPath();
  ctx.arc(0, 0, ringR1, 0, Math.PI * 2);
  ctx.stroke();

  const ringR2 = cellSize * (0.12 + easeOutCubic(t) * 0.95);
  ctx.strokeStyle = `rgba(56, 189, 248, ${inv * 0.72})`;
  ctx.lineWidth = Math.max(1, 3 * inv);
  ctx.beginPath();
  ctx.arc(0, 0, ringR2, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Sanctified engraved octagon/hexagram ward expanding cleanly
  ctx.save();
  ctx.rotate(t * 0.55);
  ctx.strokeStyle = `rgba(224, 242, 254, ${inv * 0.65})`;
  ctx.lineWidth = 1.6;
  const wardR = cellSize * (0.28 + expand * 0.85);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x = Math.cos(a) * wardR;
    const y = Math.sin(a) * wardR;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export const SilverBulletFxCanvas: React.FC<SilverBulletFxCanvasProps> = React.memo(
  ({ fx, fastMode = false, isTurboMode = false }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      if (!fx || fx.targets.length === 0) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { cells, board } = measureTargetsAndBoard(fx.targets);
      if (cells.length === 0) return;

      const rand = seededRand(fx.seq * 7919 + cells.length * 313);

      // Compute precision sniper shot schedule aligned with App's resolveDelayMs
      const totalDur = Math.max(220, fx.durationMs);
      const baseImpactAt = Math.max(70, fx.resolveDelayMs);
      const travelMs = isTurboMode ? 32 : fastMode ? 70 : 105;
      const staggerMs = isTurboMode ? 38 : fastMode ? 153 : 230;
      const beamFadeMs = isTurboMode ? 110 : fastMode ? 320 : 480;
      const burstDurMs = isTurboMode ? 160 : fastMode ? 427 : 640;

      // Upper-right & upper-left elevated sniper vantage (distinct from Ork bottom-corner Dakka!)
      const shots: ShotPlan[] = cells.map((cell, idx) => {
        const fromLeft = cells.length > 1 && idx === 0 && cell.col <= 1;
        const originX = fromLeft
          ? Math.max(24, board.left - 130)
          : Math.min(vw - 24, board.left + board.width + 135);
        const originY = Math.max(18, board.top - 155 - (idx % 2) * 28);
        const impactAt = baseImpactAt + idx * staggerMs;
        const fireAt = Math.max(40, impactAt - travelMs);
        const dx = cell.cx - originX;
        const dy = cell.cy - originY;
        return {
          target: cell,
          originX,
          originY,
          fireAt,
          impactAt,
          angle: Math.atan2(dy, dx),
          dist: Math.hypot(dx, dy),
        };
      });

      // Pre-seed chaotic star shatter shards + silver sparks + sacred vapor wisps per shot
      const particles: ShatterShard[] = [];
      const shardCount = isTurboMode ? 12 : fastMode ? 20 : 32;
      for (const shot of shots) {
        const { cx, cy, width } = shot.target;
        // 1. Fractured Chaos Star crimson-obsidian shards blown radially outward
        for (let i = 0; i < shardCount; i++) {
          const isChaosShard = i < Math.floor(shardCount * 0.45);
          const isSilverSpark = !isChaosShard && i < Math.floor(shardCount * 0.82);
          const ang = rand() * Math.PI * 2;
          const speed = isChaosShard
            ? 140 + rand() * 340
            : isSilverSpark
              ? 180 + rand() * 440
              : 24 + rand() * 68;
          particles.push({
            x: cx + (rand() - 0.5) * width * 0.28,
            y: cy + (rand() - 0.5) * width * 0.28,
            vx: Math.cos(ang) * speed + (isChaosShard ? Math.cos(shot.angle) * 90 : 0),
            vy: Math.sin(ang) * speed + (isChaosShard ? Math.sin(shot.angle) * 60 : -35),
            rot: rand() * Math.PI * 2,
            vrot: (rand() - 0.5) * (isChaosShard ? 14 : 7),
            size: isChaosShard ? 5 + rand() * 8.5 : isSilverSpark ? 2 + rand() * 3.8 : 10 + rand() * 14,
            sides: isChaosShard ? 3 + Math.floor(rand() * 3) : 4,
            bornAt: shot.impactAt,
            maxLife: isChaosShard
              ? isTurboMode ? 170 : 540 + rand() * 240
              : isSilverSpark
                ? isTurboMode ? 150 : 420 + rand() * 260
                : isTurboMode ? 190 : 680 + rand() * 260,
            kind: isChaosShard ? 'chaos_shard' : isSilverSpark ? 'silver_spark' : 'ozone_wisp',
            color: isChaosShard
              ? rand() < 0.55 ? '#991B1B' : '#450A0A'
              : isSilverSpark
                ? rand() < 0.6 ? '#FFFFFF' : '#7DD3FC'
                : 'rgba(224, 242, 254, 0.35)',
            edgeColor: isChaosShard ? '#F87171' : '#E0F2FE',
          });
        }
      }

      const startTime = performance.now();
      let rafId = 0;

      const render = (now: number) => {
        const elapsed = now - startTime;
        const elapsedSec = elapsed / 1000;
        ctx.clearRect(0, 0, vw, vh);

        // Overall fade-in / fade-out envelope
        const envIn = clamp01(elapsed / 85);
        const envOut = clamp01((totalDur - elapsed) / Math.min(260, totalDur * 0.28));
        const env = Math.min(envIn, envOut);

        // 1. Subtle obsidian-azure sniper scope focus vignette around board
        if (env > 0.01) {
          const vigGrad = ctx.createRadialGradient(
            board.cx,
            board.cy,
            Math.min(board.width, board.height) * 0.25,
            board.cx,
            board.cy,
            Math.max(vw, vh) * 0.65
          );
          vigGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
          vigGrad.addColorStop(0.55, `rgba(7, 11, 20, ${0.26 * env})`);
          vigGrad.addColorStop(1, `rgba(4, 7, 14, ${0.58 * env})`);
          ctx.fillStyle = vigGrad;
          ctx.fillRect(0, 0, vw, vh);
        }

        // 2. Per-shot precision laser rangefinder & Gothic Auspex Reticle (pre-impact)
        for (const shot of shots) {
          const { target } = shot;
          const baseRadius = Math.min(target.width, target.height) * 0.52;

          if (elapsed < shot.impactAt) {
            const lockP = clamp01(elapsed / Math.max(1, shot.fireAt));
            const isLocked = lockP >= 0.72;

            // Hair-thin cold psychic-azure rangefinder laser beam from sniper perch to target
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const laserAlpha = (0.18 + 0.42 * lockP) * env;
            const lGrad = ctx.createLinearGradient(
              shot.originX,
              shot.originY,
              target.cx,
              target.cy
            );
            lGrad.addColorStop(0, `rgba(56, 189, 248, 0)`);
            lGrad.addColorStop(0.45, `rgba(125, 211, 252, ${laserAlpha * 0.6})`);
            lGrad.addColorStop(1, `rgba(255, 255, 255, ${laserAlpha})`);
            ctx.strokeStyle = lGrad;
            ctx.lineWidth = isLocked ? 1.8 : 1.1;
            ctx.setLineDash(isLocked ? [] : [6, 5]);
            ctx.beginPath();
            ctx.moveTo(shot.originX, shot.originY);
            ctx.lineTo(target.cx, target.cy);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            drawInquisitorialReticle(
              ctx,
              target.cx,
              target.cy,
              baseRadius,
              lockP,
              elapsedSec,
              env,
              isLocked
            );
          }

          // 3. Hyper-velocity Psycannon Silver Rail-Lance
          if (elapsed >= shot.fireAt) {
            drawSilverRailLance(
              ctx,
              shot,
              elapsed - shot.fireAt,
              travelMs,
              beamFadeMs
            );
          }

          // 4. Sanctified impact exorcism burst + rising "+6 LĐ" bounty callout
          if (elapsed >= shot.impactAt) {
            const postAge = elapsed - shot.impactAt;
            drawImpactExorcismBurst(
              ctx,
              target.cx,
              target.cy,
              postAge,
              burstDurMs,
              Math.min(target.width, target.height)
            );

            // Floating "+6 LĐ" gilded silver-amber execution bounty callout
            const floatT = clamp01(postAge / Math.max(260, totalDur - shot.impactAt));
            const floatAlpha =
              clamp01(postAge / 85) * (1 - clamp01((floatT - 0.68) / 0.32));
            if (floatAlpha > 0.02) {
              const fy = target.top + target.height * 0.25 - easeOutCubic(floatT) * 34;
              ctx.save();
              ctx.globalAlpha = floatAlpha;
              ctx.font = '800 15px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              const label = '+6 LĐ';
              const tw = ctx.measureText(label).width + 18;
              const rx = target.cx - tw / 2;
              const ry = fy - 12;
              ctx.fillStyle = 'rgba(11, 15, 25, 0.9)';
              ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.roundRect(rx, ry, tw, 24, 6);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#FDE68A';
              ctx.shadowColor = 'rgba(56, 189, 248, 0.75)';
              ctx.shadowBlur = 8;
              ctx.fillText(label, target.cx, fy + 0.5);
              ctx.restore();
            }
          }
        }

        // 5. Render shattering Chaos Star shards, sterling silver sparks & rising ozone wisps
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const age = elapsed - p.bornAt;
          if (age < 0 || age > p.maxLife) continue;
          const dt = age / 1000;
          const lifeT = age / p.maxLife;
          const alpha = 1 - lifeT * lifeT;
          if (alpha <= 0.01) continue;

          // Ballistic motion with subtle air drag / gravity
          const drag = p.kind === 'ozone_wisp' ? 0.55 : 0.82;
          const grav = p.kind === 'chaos_shard' ? 280 : p.kind === 'ozone_wisp' ? -55 : 90;
          const px = p.x + p.vx * dt * drag;
          const py = p.y + p.vy * dt * drag + 0.5 * grav * dt * dt;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.rot + p.vrot * dt);
          ctx.globalAlpha = clamp01(alpha);

          if (p.kind === 'chaos_shard') {
            // Sharp jagged dark-crimson obsidian fragment with glowing seared edge
            ctx.fillStyle = p.color;
            ctx.strokeStyle = p.edgeColor;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            for (let s = 0; s < p.sides; s++) {
              const a = (s * Math.PI * 2) / p.sides;
              const rad = p.size * (s % 2 === 0 ? 1 : 0.55);
              const sx = Math.cos(a) * rad;
              const sy = Math.sin(a) * rad;
              if (s === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (p.kind === 'silver_spark') {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = p.color;
            ctx.shadowColor = '#38BDF8';
            ctx.shadowBlur = 10;
            // Diamond glint spark
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 1.6);
            ctx.lineTo(p.size * 0.55, 0);
            ctx.lineTo(0, p.size * 1.6);
            ctx.lineTo(-p.size * 0.55, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            // Soft rising consecrated silver-ozone smoke wisp
            const rad = p.size * (0.7 + lifeT * 1.2);
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
            g.addColorStop(0, `rgba(224, 242, 254, ${0.32 * alpha})`);
            g.addColorStop(1, 'rgba(186, 230, 253, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (elapsed < totalDur) {
          rafId = requestAnimationFrame(render);
        } else {
          ctx.clearRect(0, 0, vw, vh);
        }
      };

      rafId = requestAnimationFrame(render);
      return () => {
        cancelAnimationFrame(rafId);
      };
    }, [fx, fastMode, isTurboMode]);

    if (!fx || fx.targets.length === 0) return null;

    return createPortal(
      <div
        className="pointer-events-none fixed inset-0 z-[72] overflow-hidden"
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="h-full w-full block" />
        {/* Crisp Inquisitorial Silver-Bullet Execution Banner */}
        <div
          key={`silver-banner-${fx.seq}`}
          className="fixed left-1/2 top-5 -translate-x-1/2 flex items-center gap-3 rounded-xl border border-sky-200/75 bg-[#090D16]/95 px-5 py-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.9),0_0_28px_rgba(56,189,248,0.38)]"
          style={{
            animation: 'silverBannerSnap 260ms cubic-bezier(0.16, 1, 0.3, 1) both',
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            className="shrink-0 text-sky-200 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]"
            fill="none"
          >
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M12 2.5V6.5M12 17.5V21.5M2.5 12H6.5M17.5 12H21.5" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M12 7L14.8 12L12 17L9.2 12L12 7Z" fill="#E0F2FE" />
          </svg>
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold tracking-wider text-sky-100 whitespace-nowrap">
              ĐẠN BẠC PSYCANNON · HÀNH QUYẾT NGÔI SAO
            </div>
            <div className="font-mono-num text-[11px] text-slate-300 whitespace-nowrap">
              Bắn hạ{' '}
              <span className="font-bold text-white">{fx.targets.length}</span>{' '}
              Ngôi Sao Hỗn Mang ·{' '}
              <span className="font-bold text-amber-300">
                +{fx.blackCoinsGained} Lệnh Đen
              </span>
            </div>
          </div>
        </div>
      </div>,
      document.body
    );
  }
);

SilverBulletFxCanvas.displayName = 'SilverBulletFxCanvas';
