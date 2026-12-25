import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ActiveBeastSkillFx, PatternCoord } from '../types/game';

interface BeastSkillFxCanvasProps {
  fx: ActiveBeastSkillFx | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface Point2D {
  x: number;
  y: number;
}

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  secondary?: string;
  alpha: number;
  life: number;
  maxLife: number;
  delay: number;
  shape:
    | 'ice_shard'
    | 'snow_hex'
    | 'mist'
    | 'ember'
    | 'flame'
    | 'plasma_orb'
    | 'spark'
    | 'feather'
    | 'coin'
    | 'benediction';
  targetIdx?: number;
  curveOffset?: number;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function easeInOutQuad(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function seededRand(seed: number): () => number {
  let s = (seed | 0) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 10000) / 10000;
  };
}

function measureAnchors(targetCells: PatternCoord[]): {
  mechOrigin: Point2D;
  cells: RectBox[];
  boardBox: RectBox;
} {
  const targetCandidates = Array.from(
    document.querySelectorAll<HTMLElement>('[data-beast-target="true"]')
  );
  const visibleTarget = targetCandidates.find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const targetRect = visibleTarget?.getBoundingClientRect();

  // Compute full 3x5 grid bounds from existing [data-grid-cell] nodes
  const allCellEls = Array.from(
    document.querySelectorAll<HTMLElement>('[data-grid-cell]')
  );
  let minL = Infinity;
  let minT = Infinity;
  let maxR = -Infinity;
  let maxB = -Infinity;
  for (const el of allCellEls) {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (r.left < minL) minL = r.left;
    if (r.top < minT) minT = r.top;
    if (r.right > maxR) maxR = r.right;
    if (r.bottom > maxB) maxB = r.bottom;
  }

  const boardBox: RectBox =
    minL < maxR && minT < maxB
      ? {
          left: minL,
          top: minT,
          width: maxR - minL,
          height: maxB - minT,
          cx: (minL + maxR) / 2,
          cy: (minT + maxB) / 2,
        }
      : {
          left: window.innerWidth * 0.22,
          top: window.innerHeight * 0.28,
          width: window.innerWidth * 0.52,
          height: window.innerHeight * 0.42,
          cx: window.innerWidth * 0.48,
          cy: window.innerHeight * 0.49,
        };

  const mechOrigin: Point2D =
    targetRect && targetRect.width > 0
      ? {
          x: targetRect.left + targetRect.width * 0.42,
          y: Math.max(48, Math.min(window.innerHeight - 48, targetRect.top + targetRect.height * 0.5)),
        }
      : {
          x: Math.min(window.innerWidth - 40, boardBox.left + boardBox.width + 64),
          y: boardBox.cy - 20,
        };

  const cells: RectBox[] = [];
  const effectiveTargets =
    targetCells.length > 0 ? targetCells : [{ row: 1, col: 2 }];

  for (const tc of effectiveTargets) {
    const el = document.querySelector<HTMLElement>(
      `[data-grid-cell="${tc.row}-${tc.col}"]`
    );
    const r = el?.getBoundingClientRect();
    if (r && r.width > 0 && r.height > 0) {
      cells.push({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
      });
    } else {
      const cellW = boardBox.width / 5;
      const cellH = boardBox.height / 3;
      const left = boardBox.left + tc.col * cellW;
      const top = boardBox.top + tc.row * cellH;
      cells.push({
        left,
        top,
        width: cellW,
        height: cellH,
        cx: left + cellW / 2,
        cy: top + cellH / 2,
      });
    }
  }

  return { mechOrigin, cells, boardBox };
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rot = 0
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rot: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r, 0);
    ctx.moveTo(r * 0.58, 0);
    ctx.lineTo(r * 0.82, -r * 0.24);
    ctx.moveTo(r * 0.58, 0);
    ctx.lineTo(r * 0.82, r * 0.24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawIceShard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(size * 1.45, 0);
  ctx.lineTo(0, -size * 0.42);
  ctx.lineTo(-size * 0.85, 0);
  ctx.lineTo(0, size * 0.42);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

function drawFeather(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string,
  tipColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.48, size * 1.15, 0);
  ctx.quadraticCurveTo(0, size * 0.48, -size, 0);
  ctx.closePath();
  const g = ctx.createLinearGradient(-size, 0, size * 1.15, 0);
  g.addColorStop(0, color);
  g.addColorStop(1, tipColor);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size * 1.1, 0);
  ctx.lineTo(size * 0.95, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

function drawGoldCoin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  spinAngle: number
) {
  ctx.save();
  ctx.translate(x, y);
  const scaleX = Math.max(0.22, Math.abs(Math.cos(spinAngle)));
  ctx.scale(scaleX, 1);
  ctx.beginPath();
  ctx.arc(0, 0, size, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-size * 0.3, -size * 0.3, 1, 0, 0, size);
  g.addColorStop(0, '#FEF9C3');
  g.addColorStop(0.55, '#FACC15');
  g.addColorStop(1, '#B45309');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Imperial Aquila inner square/diamond
  ctx.fillStyle = '#78350F';
  ctx.fillRect(-size * 0.32, -size * 0.32, size * 0.64, size * 0.64);
  ctx.restore();
}

function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number,
  seed: number,
  color: string,
  width: number
) {
  const rand = seededRand(seed);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const off = (rand() - 0.5) * 2 * jitter * envelope;
    ctx.lineTo(x0 + dx * t + nx * off, y0 + dy * t + ny * off);
  }
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export const BeastSkillFxCanvas: React.FC<BeastSkillFxCanvasProps> = React.memo(
  ({ fx, fastMode = false, isTurboMode = false }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fxRef = useRef<ActiveBeastSkillFx | null>(fx);
    fxRef.current = fx;

    // Trigger canvas animation once per unique skill seq
    const activeSeq = fx?.seq ?? 0;

    useEffect(() => {
      const curFx = fxRef.current;
      if (!curFx || !activeSeq) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      };
      resize();
      window.addEventListener('resize', resize);

      const { mechOrigin, cells, boardBox } = measureAnchors(curFx.targetCells);
      const kind = curFx.kind;

      const defaultTotal = isTurboMode ? 220 : fastMode ? 680 : 1320;
      const totalDuration = Math.max(150, curFx.durationMs ?? defaultTotal);
      const resolveMs =
        curFx.resolveDelayMs ??
        (kind === 'water_tidal_release'
          ? Math.round(totalDuration * 0.25)
          : Math.round(totalDuration * 0.56));
      const resolveRatio = clamp01(resolveMs / totalDuration);

      const rand = seededRand(curFx.seq * 7919 + cells.length * 97);
      const particles: FxParticle[] = [];

      // ── Seed bespoke particle ensembles per evolved mech skill ──
      if (kind === 'ice_freeze') {
        // Billowing cryo-mist + speeding ice shards from mech to every target cell
        cells.forEach((cell, cIdx) => {
          const dx = cell.cx - mechOrigin.x;
          const dy = cell.cy - mechOrigin.y;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const perpX = -uy;
          const perpY = ux;

          // Breath stream ice shards (charge phase)
          const shardCount = isTurboMode ? 8 : 22;
          for (let i = 0; i < shardCount; i++) {
            const spread = (rand() - 0.5) * 34;
            const speed = (dist / Math.max(0.18, resolveMs / 1000)) * (0.78 + rand() * 0.5);
            particles.push({
              x: mechOrigin.x + perpX * spread * 0.25,
              y: mechOrigin.y + perpY * spread * 0.25,
              vx: ux * speed + perpX * spread * 1.4,
              vy: uy * speed + perpY * spread * 1.4,
              size: 4 + rand() * 7.5,
              rot: Math.atan2(dy, dx),
              vrot: (rand() - 0.5) * 4,
              color: rand() < 0.45 ? '#FFFFFF' : rand() < 0.75 ? '#A5F3FC' : '#38BDF8',
              alpha: 0.95,
              life: 0,
              maxLife: Math.max(0.12, (resolveMs / 1000) * (0.55 + rand() * 0.45)),
              delay: (resolveMs / 1000) * rand() * 0.48,
              shape: rand() < 0.7 ? 'ice_shard' : 'snow_hex',
              targetIdx: cIdx,
            });
          }

          // Flash-freeze crystal burst on resolve!
          const burstCount = isTurboMode ? 10 : 26;
          for (let i = 0; i < burstCount; i++) {
            const angle = (i / burstCount) * Math.PI * 2 + (rand() - 0.5) * 0.35;
            const spd = 70 + rand() * 190;
            particles.push({
              x: cell.cx + (rand() - 0.5) * cell.width * 0.45,
              y: cell.cy + (rand() - 0.5) * cell.height * 0.45,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 20,
              size: 4.5 + rand() * 7,
              rot: angle,
              vrot: (rand() - 0.5) * 9,
              color: rand() < 0.4 ? '#FFFFFF' : rand() < 0.75 ? '#CFFAFE' : '#22D3EE',
              alpha: 1,
              life: 0,
              maxLife: Math.max(0.16, ((totalDuration - resolveMs) / 1000) * (0.72 + rand() * 0.35)),
              delay: resolveMs / 1000,
              shape: rand() < 0.65 ? 'ice_shard' : 'snow_hex',
            });
          }
        });
      } else if (kind === 'fire_scorch' || kind === 'fire_ward') {
        cells.forEach((cell, cIdx) => {
          const dx = cell.cx - mechOrigin.x;
          const dy = cell.cy - mechOrigin.y;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const perpX = -uy;
          const perpY = ux;

          const streamCount = isTurboMode ? 9 : 26;
          for (let i = 0; i < streamCount; i++) {
            const spread = (rand() - 0.5) * 42;
            const speed = (dist / Math.max(0.16, resolveMs / 1000)) * (0.8 + rand() * 0.55);
            particles.push({
              x: mechOrigin.x + perpX * spread * 0.2,
              y: mechOrigin.y + perpY * spread * 0.2,
              vx: ux * speed + perpX * spread * 1.5,
              vy: uy * speed + perpY * spread * 1.5,
              size: 4 + rand() * 9,
              rot: rand() * Math.PI * 2,
              vrot: (rand() - 0.5) * 6,
              color:
                rand() < 0.25
                  ? '#FEF9C3'
                  : rand() < 0.58
                    ? '#F97316'
                    : rand() < 0.85
                      ? '#EF4444'
                      : '#FB7185',
              alpha: 0.96,
              life: 0,
              maxLife: Math.max(0.12, (resolveMs / 1000) * (0.55 + rand() * 0.48)),
              delay: (resolveMs / 1000) * rand() * 0.45,
              shape: rand() < 0.55 ? 'flame' : 'ember',
              targetIdx: cIdx,
            });
          }

          // Explosive molten resolve burst
          const burstCount = isTurboMode ? 10 : 28;
          for (let i = 0; i < burstCount; i++) {
            const angle = rand() * Math.PI * 2;
            const spd = 85 + rand() * 230;
            particles.push({
              x: cell.cx + (rand() - 0.5) * cell.width * 0.35,
              y: cell.cy + (rand() - 0.5) * cell.height * 0.35,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 45,
              size: 3.5 + rand() * 6.5,
              rot: angle,
              vrot: (rand() - 0.5) * 10,
              color: rand() < 0.3 ? '#FFFFFF' : rand() < 0.65 ? '#FACC15' : '#FB7185',
              alpha: 1,
              life: 0,
              maxLife: Math.max(0.16, ((totalDuration - resolveMs) / 1000) * (0.7 + rand() * 0.35)),
              delay: resolveMs / 1000,
              shape: 'ember',
            });
          }
        });
      } else if (kind === 'water_morph') {
        cells.forEach((cell) => {
          const burstCount = isTurboMode ? 10 : 26;
          for (let i = 0; i < burstCount; i++) {
            const angle = (i / burstCount) * Math.PI * 2 + (rand() - 0.5) * 0.3;
            const spd = 75 + rand() * 195;
            particles.push({
              x: cell.cx,
              y: cell.cy,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              size: 3.5 + rand() * 6,
              rot: angle,
              vrot: 0,
              color: rand() < 0.38 ? '#FFFFFF' : rand() < 0.74 ? '#7DD3FC' : '#0EA5E9',
              alpha: 1,
              life: 0,
              maxLife: Math.max(0.16, ((totalDuration - resolveMs) / 1000) * (0.75 + rand() * 0.3)),
              delay: resolveMs / 1000,
              shape: 'plasma_orb',
            });
          }
        });
      } else if (kind === 'water_tidal_charge') {
        // Siphon orbs flying from cells/board -> mechOrigin
        const orbCount = isTurboMode ? 12 : 28;
        for (let i = 0; i < orbCount; i++) {
          const cell = cells[i % cells.length];
          particles.push({
            x: cell.cx + (rand() - 0.5) * cell.width * 0.7,
            y: cell.cy + (rand() - 0.5) * cell.height * 0.7,
            vx: 0,
            vy: 0,
            size: 4 + rand() * 6,
            rot: 0,
            vrot: 0,
            color: rand() < 0.35 ? '#E0F2FE' : rand() < 0.7 ? '#38BDF8' : '#0284C7',
            alpha: 1,
            life: 0,
            maxLife: Math.max(0.14, (resolveMs / 1000) * (0.65 + rand() * 0.35)),
            delay: (resolveMs / 1000) * rand() * 0.35,
            shape: 'plasma_orb',
            curveOffset: (rand() - 0.5) * 180,
          });
        }
      } else if (kind === 'water_tidal_release') {
        const sprayCount = isTurboMode ? 18 : 56;
        for (let i = 0; i < sprayCount; i++) {
          particles.push({
            x: boardBox.left + boardBox.width * (0.1 + rand() * 0.85),
            y: boardBox.top + boardBox.height * (0.1 + rand() * 0.8),
            vx: -(140 + rand() * 260),
            vy: (rand() - 0.55) * 180,
            size: 3.5 + rand() * 7.5,
            rot: rand() * Math.PI * 2,
            vrot: (rand() - 0.5) * 8,
            color: rand() < 0.4 ? '#FFFFFF' : rand() < 0.75 ? '#7DD3FC' : '#38BDF8',
            alpha: 0.95,
            life: 0,
            maxLife: Math.max(0.22, (totalDuration / 1000) * (0.45 + rand() * 0.45)),
            delay: (totalDuration / 1000) * rand() * 0.38,
            shape: 'plasma_orb',
          });
        }
      } else if (kind === 'deer_blessing') {
        // Seraphim feathers & ascending emerald-gold benediction motes
        const featherCount = isTurboMode ? 10 : 28;
        for (let i = 0; i < featherCount; i++) {
          const cell = cells[i % cells.length];
          particles.push({
            x: cell.cx + (rand() - 0.5) * (boardBox.width * 0.55),
            y: boardBox.top - 10 + rand() * boardBox.height * 0.65,
            vx: (rand() - 0.5) * 75,
            vy: 35 + rand() * 65,
            size: 8 + rand() * 9,
            rot: (rand() - 0.5) * 1.4,
            vrot: (rand() - 0.5) * 2.8,
            color: rand() < 0.5 ? '#34D399' : '#6EE7B7',
            secondary: '#FEF08A',
            alpha: 0.96,
            life: 0,
            maxLife: Math.max(0.2, (totalDuration / 1000) * (0.65 + rand() * 0.35)),
            delay: (totalDuration / 1000) * rand() * 0.3,
            shape: 'feather',
          });
        }
        // Ascending blessing orbs on resolve
        cells.forEach((cell) => {
          const orbCount = isTurboMode ? 6 : 14;
          for (let i = 0; i < orbCount; i++) {
            particles.push({
              x: cell.cx + (rand() - 0.5) * cell.width * 0.6,
              y: cell.cy + (rand() - 0.5) * cell.height * 0.4,
              vx: (rand() - 0.5) * 60,
              vy: -(110 + rand() * 160),
              size: 4 + rand() * 5.5,
              rot: 0,
              vrot: 0,
              color: rand() < 0.45 ? '#FEF08A' : '#34D399',
              alpha: 1,
              life: 0,
              maxLife: Math.max(0.18, ((totalDuration - resolveMs) / 1000) * (0.8 + rand() * 0.35)),
              delay: (resolveMs / 1000) * 0.72 + rand() * 0.12,
              shape: 'benediction',
            });
          }
        });
      } else if (kind === 'cat_fortune') {
        // Golden Imperial medallions & Auramite sparks erupting from target cells
        cells.forEach((cell) => {
          const coinCount = isTurboMode ? 8 : 18;
          for (let i = 0; i < coinCount; i++) {
            const angle = -Math.PI / 2 + (rand() - 0.5) * 1.9;
            const spd = 140 + rand() * 230;
            particles.push({
              x: cell.cx + (rand() - 0.5) * cell.width * 0.4,
              y: cell.cy + (rand() - 0.5) * cell.height * 0.3,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 45,
              size: 6 + rand() * 5,
              rot: rand() * Math.PI * 2,
              vrot: 8 + rand() * 9,
              color: '#FACC15',
              alpha: 1,
              life: 0,
              maxLife: Math.max(0.2, ((totalDuration - resolveMs) / 1000) * (0.85 + rand() * 0.3)),
              delay: (resolveMs / 1000) * 0.85 + rand() * 0.08,
              shape: 'coin',
            });
          }
        });
      }

      const startTime = performance.now();
      let lastTime = startTime;
      let rafId = 0;

      const render = (now: number) => {
        const elapsedMs = now - startTime;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const elapsedSec = elapsedMs / 1000;
        const p = clamp01(elapsedMs / totalDuration);

        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // ──────────────────────────────────────────────────────────────────
        // 1) CƠ LONG HƯ KHÔNG: CRYO-VOID BREATH CONE → CRYSTAL STASIS SNAP
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'ice_freeze') {
          const chargeP = clamp01(p / Math.max(0.01, resolveRatio));
          const resolveP = clamp01((p - resolveRatio) / Math.max(0.01, 1 - resolveRatio));
          const breathAlpha =
            p < resolveRatio
              ? Math.sin(Math.min(1, chargeP * 1.15) * Math.PI * 0.85)
              : Math.max(0, 1 - resolveP * 2.8);

          // Muzzle Cryo-Void intake ring at Mech portrait
          if (breathAlpha > 0.02) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const muzzleR = 32 + chargeP * 26;
            const mg = ctx.createRadialGradient(
              mechOrigin.x,
              mechOrigin.y,
              2,
              mechOrigin.x,
              mechOrigin.y,
              muzzleR
            );
            mg.addColorStop(0, `rgba(255,255,255,${(0.9 * breathAlpha).toFixed(3)})`);
            mg.addColorStop(0.42, `rgba(103,232,249,${(0.68 * breathAlpha).toFixed(3)})`);
            mg.addColorStop(1, 'rgba(14,165,233,0)');
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mechOrigin.x, mechOrigin.y, muzzleR, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = `rgba(224,242,254,${(0.85 * breathAlpha).toFixed(3)})`;
            ctx.lineWidth = 2;
            drawHexagon(ctx, mechOrigin.x, mechOrigin.y, 18 + chargeP * 12, elapsedSec * 2.8);
            ctx.stroke();
            ctx.restore();
          }

          // Sweeping Glacial Frost Breath Cone from Mech → each target cell
          cells.forEach((cell, idx) => {
            const beamReach = easeOutCubic(clamp01(chargeP * 1.45 - idx * 0.08));
            const curX = lerp(mechOrigin.x, cell.cx, beamReach);
            const curY = lerp(mechOrigin.y, cell.cy, beamReach);
            const dx = curX - mechOrigin.x;
            const dy = curY - mechOrigin.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = -dy / dist;
            const ny = dx / dist;

            if (breathAlpha > 0.02 && beamReach > 0.02) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';

              // Outer billowing glacial mist cone
              const coneTipW = 10;
              const coneEndW = Math.max(cell.width, cell.height) * 0.62 * beamReach;
              const grad = ctx.createLinearGradient(mechOrigin.x, mechOrigin.y, curX, curY);
              grad.addColorStop(0, `rgba(224,242,254,${(0.85 * breathAlpha).toFixed(3)})`);
              grad.addColorStop(0.35, `rgba(56,189,248,${(0.55 * breathAlpha).toFixed(3)})`);
              grad.addColorStop(0.75, `rgba(103,232,249,${(0.42 * breathAlpha).toFixed(3)})`);
              grad.addColorStop(1, `rgba(165,243,252,${(0.28 * breathAlpha).toFixed(3)})`);

              ctx.beginPath();
              ctx.moveTo(mechOrigin.x + nx * coneTipW, mechOrigin.y + ny * coneTipW);
              ctx.lineTo(curX + nx * coneEndW, curY + ny * coneEndW);
              ctx.lineTo(curX - nx * coneEndW, curY - ny * coneEndW);
              ctx.lineTo(mechOrigin.x - nx * coneTipW, mechOrigin.y - ny * coneTipW);
              ctx.closePath();
              ctx.fillStyle = grad;
              ctx.fill();

              // Inner braided sub-zero cryo wind streams
              for (let s = -1; s <= 1; s++) {
                ctx.beginPath();
                ctx.moveTo(mechOrigin.x, mechOrigin.y);
                const steps = 14;
                for (let k = 1; k <= steps; k++) {
                  const u = k / steps;
                  const wave =
                    Math.sin(u * 10 - elapsedSec * 22 + s * 2.1 + idx) * (8 + u * 22);
                  const spread = s * u * coneEndW * 0.42;
                  const px = lerp(mechOrigin.x, curX, u) + nx * (wave + spread);
                  const py = lerp(mechOrigin.y, curY, u) + ny * (wave + spread);
                  ctx.lineTo(px, py);
                }
                ctx.strokeStyle =
                  s === 0
                    ? `rgba(255,255,255,${(0.92 * breathAlpha).toFixed(3)})`
                    : `rgba(165,243,252,${(0.65 * breathAlpha).toFixed(3)})`;
                ctx.lineWidth = s === 0 ? 4.5 : 2.2;
                ctx.lineCap = 'round';
                ctx.stroke();
              }

              // Swirling frost fog cloud enveloping the target cell during breath impact
              if (beamReach > 0.65) {
                const hitIntensity = clamp01((beamReach - 0.65) / 0.35) * breathAlpha;
                const fogR = Math.max(cell.width, cell.height) * (0.45 + chargeP * 0.42);
                const fg = ctx.createRadialGradient(cell.cx, cell.cy, 4, cell.cx, cell.cy, fogR);
                fg.addColorStop(0, `rgba(255,255,255,${(0.65 * hitIntensity).toFixed(3)})`);
                fg.addColorStop(0.45, `rgba(103,232,249,${(0.55 * hitIntensity).toFixed(3)})`);
                fg.addColorStop(1, 'rgba(14,165,233,0)');
                ctx.fillStyle = fg;
                ctx.beginPath();
                ctx.arc(cell.cx, cell.cy, fogR, 0, Math.PI * 2);
                ctx.fill();

                // Contracting hexagonal stasis frost lock ring
                ctx.strokeStyle = `rgba(224,242,254,${(0.9 * hitIntensity).toFixed(3)})`;
                ctx.lineWidth = 2.4;
                const lockR = lerp(cell.width * 0.85, cell.width * 0.46, chargeP);
                drawHexagon(ctx, cell.cx, cell.cy, lockR, elapsedSec * 3.2 * (idx % 2 === 0 ? 1 : -1));
                ctx.stroke();
              }
              ctx.restore();
            }

            // PHASE 2 (RESOLVE): Flash-Freeze Crystal Snap!
            if (p >= resolveRatio) {
              const snapAlpha = 1 - easeOutCubic(resolveP);
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';

              // Blinding crystal diamond burst
              const flashR = Math.max(cell.width, cell.height) * lerp(0.45, 1.35, easeOutCubic(resolveP));
              const snapGrad = ctx.createRadialGradient(cell.cx, cell.cy, 2, cell.cx, cell.cy, flashR);
              snapGrad.addColorStop(0, `rgba(255,255,255,${(0.95 * snapAlpha).toFixed(3)})`);
              snapGrad.addColorStop(0.42, `rgba(103,232,249,${(0.75 * snapAlpha).toFixed(3)})`);
              snapGrad.addColorStop(1, 'rgba(56,189,248,0)');
              ctx.fillStyle = snapGrad;
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, flashR, 0, Math.PI * 2);
              ctx.fill();

              // Expanding crystalline hex shockwave
              ctx.strokeStyle = `rgba(224,242,254,${(0.95 * snapAlpha).toFixed(3)})`;
              ctx.lineWidth = 3.2 * (1 - resolveP * 0.6);
              drawHexagon(ctx, cell.cx, cell.cy, flashR * 0.78, Math.PI / 6);
              ctx.stroke();

              // Crisp rotating snowflake sigil stamping into the frozen block
              ctx.strokeStyle = `rgba(255,255,255,${(0.92 * snapAlpha).toFixed(3)})`;
              ctx.lineWidth = 2.4;
              drawSnowflake(
                ctx,
                cell.cx,
                cell.cy,
                Math.min(cell.width, cell.height) * lerp(0.28, 0.56, easeOutCubic(resolveP)),
                resolveP * 0.5
              );
              ctx.restore();
            }
          });
        }

        // ──────────────────────────────────────────────────────────────────
        // 2) CƠ LONG HỎA NGỤC: MELTA HELLFIRE BREATH & 3-STAR MAGMA WARD
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'fire_scorch' || kind === 'fire_ward') {
          const chargeP = clamp01(p / Math.max(0.01, resolveRatio));
          const resolveP = clamp01((p - resolveRatio) / Math.max(0.01, 1 - resolveRatio));
          const flameAlpha =
            p < resolveRatio
              ? Math.sin(Math.min(1, chargeP * 1.15) * Math.PI * 0.88)
              : Math.max(0, 1 - resolveP * 2.5);

          // Melta furnace flare at Mech
          if (flameAlpha > 0.02) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const r = 36 + chargeP * 24;
            const mg = ctx.createRadialGradient(mechOrigin.x, mechOrigin.y, 2, mechOrigin.x, mechOrigin.y, r);
            mg.addColorStop(0, `rgba(255,255,255,${(0.95 * flameAlpha).toFixed(3)})`);
            mg.addColorStop(0.38, `rgba(250,204,21,${(0.75 * flameAlpha).toFixed(3)})`);
            mg.addColorStop(0.75, `rgba(239,68,68,${(0.5 * flameAlpha).toFixed(3)})`);
            mg.addColorStop(1, 'rgba(185,28,28,0)');
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mechOrigin.x, mechOrigin.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          cells.forEach((cell, idx) => {
            const reach = easeOutCubic(clamp01(chargeP * 1.48 - idx * 0.07));
            const curX = lerp(mechOrigin.x, cell.cx, reach);
            const curY = lerp(mechOrigin.y, cell.cy, reach);
            const dx = curX - mechOrigin.x;
            const dy = curY - mechOrigin.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = -dy / dist;
            const ny = dx / dist;

            if (flameAlpha > 0.02 && reach > 0.02) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const coneEndW = Math.max(cell.width, cell.height) * 0.52 * reach;

              const g = ctx.createLinearGradient(mechOrigin.x, mechOrigin.y, curX, curY);
              g.addColorStop(0, `rgba(254,249,195,${(0.92 * flameAlpha).toFixed(3)})`);
              g.addColorStop(0.35, `rgba(249,115,22,${(0.72 * flameAlpha).toFixed(3)})`);
              g.addColorStop(0.75, `rgba(220,38,38,${(0.55 * flameAlpha).toFixed(3)})`);
              g.addColorStop(1, `rgba(251,113,133,${(0.35 * flameAlpha).toFixed(3)})`);

              ctx.beginPath();
              ctx.moveTo(mechOrigin.x + nx * 8, mechOrigin.y + ny * 8);
              ctx.lineTo(curX + nx * coneEndW, curY + ny * coneEndW);
              ctx.lineTo(curX - nx * coneEndW, curY - ny * coneEndW);
              ctx.lineTo(mechOrigin.x - nx * 8, mechOrigin.y - ny * 8);
              ctx.closePath();
              ctx.fillStyle = g;
              ctx.fill();

              // White-hot melta lance core
              ctx.beginPath();
              ctx.moveTo(mechOrigin.x, mechOrigin.y);
              for (let k = 1; k <= 12; k++) {
                const u = k / 12;
                const wobble = Math.sin(u * 14 - elapsedSec * 28 + idx) * (4 + u * 10);
                ctx.lineTo(lerp(mechOrigin.x, curX, u) + nx * wobble, lerp(mechOrigin.y, curY, u) + ny * wobble);
              }
              ctx.strokeStyle = `rgba(255,251,235,${(0.95 * flameAlpha).toFixed(3)})`;
              ctx.lineWidth = 5;
              ctx.lineCap = 'round';
              ctx.stroke();

              // Incandescent target melt glow
              if (reach > 0.6) {
                const hitA = clamp01((reach - 0.6) / 0.4) * flameAlpha;
                const gr = Math.max(cell.width, cell.height) * 0.7;
                const cg = ctx.createRadialGradient(cell.cx, cell.cy, 4, cell.cx, cell.cy, gr);
                cg.addColorStop(0, `rgba(255,255,255,${(0.8 * hitA).toFixed(3)})`);
                cg.addColorStop(0.4, `rgba(250,204,21,${(0.65 * hitA).toFixed(3)})`);
                cg.addColorStop(0.8, `rgba(239,68,68,${(0.45 * hitA).toFixed(3)})`);
                cg.addColorStop(1, 'rgba(185,28,28,0)');
                ctx.fillStyle = cg;
                ctx.beginPath();
                ctx.arc(cell.cx, cell.cy, gr, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }

            // Molten Resolve Detonation (or Magma Ward Shield Wall for fire_ward)
            if (p >= resolveRatio) {
              const burstA = 1 - easeOutCubic(resolveP);
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const br = Math.max(cell.width, cell.height) * lerp(0.42, 1.38, easeOutCubic(resolveP));
              const bg = ctx.createRadialGradient(cell.cx, cell.cy, 2, cell.cx, cell.cy, br);
              bg.addColorStop(0, `rgba(255,255,255,${(0.95 * burstA).toFixed(3)})`);
              bg.addColorStop(0.38, `rgba(250,204,21,${(0.8 * burstA).toFixed(3)})`);
              bg.addColorStop(0.72, `rgba(244,63,94,${(0.5 * burstA).toFixed(3)})`);
              bg.addColorStop(1, 'rgba(220,38,38,0)');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, br, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = `rgba(254,240,138,${(0.95 * burstA).toFixed(3)})`;
              ctx.lineWidth = 3.5 * (1 - resolveP * 0.5);
              if (kind === 'fire_ward') {
                drawHexagon(ctx, cell.cx, cell.cy, br * 0.72, 0);
              } else {
                ctx.beginPath();
                ctx.arc(cell.cx, cell.cy, br * 0.72, 0, Math.PI * 2);
              }
              ctx.stroke();
              ctx.restore();
            }
          });

          // Extra full molten barrier bar across the 3 Chaos Star cells for fire_ward
          if (kind === 'fire_ward' && cells.length >= 3) {
            const shieldA =
              p < resolveRatio ? chargeP * 0.75 : (1 - easeOutCubic(resolveP)) * 0.95;
            const leftX = Math.min(...cells.map((c) => c.left)) - 10;
            const rightX = Math.max(...cells.map((c) => c.left + c.width)) + 10;
            const topY = Math.min(...cells.map((c) => c.top)) - 8;
            const botY = Math.max(...cells.map((c) => c.top + c.height)) + 8;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(251,191,36,${shieldA.toFixed(3)})`;
            ctx.lineWidth = 4;
            ctx.strokeRect(leftX, topY, rightX - leftX, botY - topY);
            ctx.restore();
          }
        }

        // ──────────────────────────────────────────────────────────────────
        // 3) CƠ LONG PLASMA: HYDRO-PLASMA CLEANSE BEAM (`water_morph`)
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'water_morph') {
          const chargeP = clamp01(p / Math.max(0.01, resolveRatio));
          const resolveP = clamp01((p - resolveRatio) / Math.max(0.01, 1 - resolveRatio));
          const beamAlpha =
            p < resolveRatio
              ? Math.sin(Math.min(1, chargeP * 1.12) * Math.PI * 0.88)
              : Math.max(0, 1 - resolveP * 3);

          cells.forEach((cell, idx) => {
            const reach = easeOutCubic(clamp01(chargeP * 1.5 - idx * 0.08));
            const curX = lerp(mechOrigin.x, cell.cx, reach);
            const curY = lerp(mechOrigin.y, cell.cy, reach);
            const dx = curX - mechOrigin.x;
            const dy = curY - mechOrigin.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = -dy / dist;
            const ny = dx / dist;

            if (beamAlpha > 0.02 && reach > 0.02) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';

              // Outer ionized plasma beam glow
              ctx.beginPath();
              ctx.moveTo(mechOrigin.x, mechOrigin.y);
              ctx.lineTo(curX, curY);
              ctx.strokeStyle = `rgba(14,165,233,${(0.45 * beamAlpha).toFixed(3)})`;
              ctx.lineWidth = 22;
              ctx.lineCap = 'round';
              ctx.stroke();

              // Helical braided twin azure plasma streams
              for (const sign of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(mechOrigin.x, mechOrigin.y);
                for (let k = 1; k <= 16; k++) {
                  const u = k / 16;
                  const helix = Math.sin(u * 12 - elapsedSec * 24) * 14 * sign * Math.sin(u * Math.PI);
                  ctx.lineTo(lerp(mechOrigin.x, curX, u) + nx * helix, lerp(mechOrigin.y, curY, u) + ny * helix);
                }
                ctx.strokeStyle = `rgba(125,211,252,${(0.9 * beamAlpha).toFixed(3)})`;
                ctx.lineWidth = 3.2;
                ctx.stroke();
              }

              // Electric lightning filament inside the plasma beam
              drawLightningBolt(
                ctx,
                mechOrigin.x,
                mechOrigin.y,
                curX,
                curY,
                10,
                14,
                Math.floor(elapsedMs / 45) + idx * 31,
                `rgba(255,255,255,${(0.92 * beamAlpha).toFixed(3)})`,
                2.2
              );

              // Swirling hydro-plasma purification cyclone on target cell
              if (reach > 0.65) {
                const ringR = Math.min(cell.width, cell.height) * 0.48;
                ctx.strokeStyle = `rgba(56,189,248,${(0.9 * beamAlpha).toFixed(3)})`;
                ctx.lineWidth = 3;
                for (let arm = 0; arm < 3; arm++) {
                  const a0 = elapsedSec * 8 + (arm * Math.PI * 2) / 3;
                  ctx.beginPath();
                  ctx.arc(cell.cx, cell.cy, ringR * (0.68 + arm * 0.14), a0, a0 + Math.PI * 0.85);
                  ctx.stroke();
                }
              }
              ctx.restore();
            }

            if (p >= resolveRatio) {
              const burstA = 1 - easeOutCubic(resolveP);
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const br = Math.max(cell.width, cell.height) * lerp(0.4, 1.32, easeOutCubic(resolveP));
              const bg = ctx.createRadialGradient(cell.cx, cell.cy, 2, cell.cx, cell.cy, br);
              bg.addColorStop(0, `rgba(255,255,255,${(0.95 * burstA).toFixed(3)})`);
              bg.addColorStop(0.45, `rgba(56,189,248,${(0.75 * burstA).toFixed(3)})`);
              bg.addColorStop(1, 'rgba(14,165,233,0)');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, br, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = `rgba(224,242,254,${(0.92 * burstA).toFixed(3)})`;
              ctx.lineWidth = 3 * (1 - resolveP * 0.5);
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, br * 0.75, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          });
        }

        // ──────────────────────────────────────────────────────────────────
        // 4) CƠ LONG PLASMA: PLASMA SIPHON INTO REACTOR (`water_tidal_charge`)
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'water_tidal_charge') {
          const chargeP = clamp01(p / Math.max(0.01, resolveRatio));
          const resolveP = clamp01((p - resolveRatio) / Math.max(0.01, 1 - resolveRatio));
          const ribbonAlpha =
            p < resolveRatio ? Math.sin(chargeP * Math.PI * 0.9) : Math.max(0, 1 - resolveP * 2.6);

          // Luminous curved plasma siphon ribbons flowing FROM cells -> Mech Reactor
          if (ribbonAlpha > 0.02) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            cells.forEach((cell, idx) => {
              const ctrlX = (cell.cx + mechOrigin.x) * 0.5;
              const ctrlY = Math.min(cell.cy, mechOrigin.y) - 85 - (idx % 3) * 28;
              ctx.beginPath();
              ctx.moveTo(cell.cx, cell.cy);
              ctx.quadraticCurveTo(ctrlX, ctrlY, mechOrigin.x, mechOrigin.y);
              ctx.strokeStyle = `rgba(56,189,248,${(0.58 * ribbonAlpha).toFixed(3)})`;
              ctx.lineWidth = 8;
              ctx.lineCap = 'round';
              ctx.stroke();

              // Traveling energy pulse along Bezier curve
              const t = easeInOutQuad(chargeP);
              const inv = 1 - t;
              const px = inv * inv * cell.cx + 2 * inv * t * ctrlX + t * t * mechOrigin.x;
              const py = inv * inv * cell.cy + 2 * inv * t * ctrlY + t * t * mechOrigin.y;
              const pg = ctx.createRadialGradient(px, py, 2, px, py, 22);
              pg.addColorStop(0, `rgba(255,255,255,${ribbonAlpha.toFixed(3)})`);
              pg.addColorStop(0.5, `rgba(56,189,248,${(0.8 * ribbonAlpha).toFixed(3)})`);
              pg.addColorStop(1, 'rgba(14,165,233,0)');
              ctx.fillStyle = pg;
              ctx.beginPath();
              ctx.arc(px, py, 22, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.restore();
          }

          // Reactor turbine surge around Mech on resolve
          if (p >= resolveRatio) {
            const burstA = 1 - easeOutCubic(resolveP);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const r = lerp(24, 92, easeOutCubic(resolveP));
            const rg = ctx.createRadialGradient(mechOrigin.x, mechOrigin.y, 4, mechOrigin.x, mechOrigin.y, r);
            rg.addColorStop(0, `rgba(255,255,255,${(0.95 * burstA).toFixed(3)})`);
            rg.addColorStop(0.45, `rgba(56,189,248,${(0.75 * burstA).toFixed(3)})`);
            rg.addColorStop(1, 'rgba(2,132,199,0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(mechOrigin.x, mechOrigin.y, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = `rgba(224,242,254,${(0.92 * burstA).toFixed(3)})`;
            ctx.lineWidth = 3;
            drawHexagon(ctx, mechOrigin.x, mechOrigin.y, r * 0.72, elapsedSec * 4);
            ctx.stroke();
            ctx.restore();
          }
        }

        // ──────────────────────────────────────────────────────────────────
        // 5) CƠ LONG PLASMA: BOARD-WIDE PLASMA TSUNAMI (`water_tidal_release`)
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'water_tidal_release') {
          const sweepX = lerp(
            boardBox.left + boardBox.width + 60,
            boardBox.left - 120,
            easeInOutQuad(p)
          );
          const waveAlpha = p < 0.14 ? p / 0.14 : p > 0.78 ? (1 - p) / 0.22 : 1;

          ctx.save();
          ctx.beginPath();
          ctx.rect(boardBox.left - 18, boardBox.top - 18, boardBox.width + 36, boardBox.height + 36);
          ctx.clip();
          ctx.globalCompositeOperation = 'lighter';

          // Multi-layered surging plasma wave front sweeping right-to-left across board
          const waveW = boardBox.width * 0.56;
          const wg = ctx.createLinearGradient(sweepX, 0, sweepX + waveW, 0);
          wg.addColorStop(0, `rgba(255,255,255,${(0.92 * waveAlpha).toFixed(3)})`);
          wg.addColorStop(0.18, `rgba(125,211,252,${(0.82 * waveAlpha).toFixed(3)})`);
          wg.addColorStop(0.55, `rgba(14,165,233,${(0.55 * waveAlpha).toFixed(3)})`);
          wg.addColorStop(1, 'rgba(3,105,161,0)');

          ctx.beginPath();
          ctx.moveTo(sweepX + waveW, boardBox.top - 18);
          for (let i = 0; i <= 18; i++) {
            const u = i / 18;
            const y = lerp(boardBox.top - 18, boardBox.top + boardBox.height + 18, u);
            const crest = Math.sin(u * Math.PI * 3 + elapsedSec * 16) * 20;
            ctx.lineTo(sweepX + crest, y);
          }
          ctx.lineTo(sweepX + waveW, boardBox.top + boardBox.height + 18);
          ctx.closePath();
          ctx.fillStyle = wg;
          ctx.fill();

          // Crackling plasma lightning arcs jumping along the crest
          drawLightningBolt(
            ctx,
            sweepX + 6,
            boardBox.top,
            sweepX + 6,
            boardBox.top + boardBox.height,
            12,
            24,
            Math.floor(elapsedMs / 50),
            `rgba(224,242,254,${(0.95 * waveAlpha).toFixed(3)})`,
            3.2
          );
          ctx.restore();
        }

        // ──────────────────────────────────────────────────────────────────
        // 6) THÁNH DỰC SERAPHIM: ANGELIC WINGS & CATHEDRAL BENEDICTION (`deer_blessing`)
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'deer_blessing') {
          const wingOpen = easeOutCubic(clamp01(p * 1.65));
          const wingAlpha = p < 0.72 ? clamp01(p * 3.5) : clamp01((1 - p) / 0.28);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          // Radiant Twin Angelic Light Wings unfurling above the 3x5 board
          const wingOriginX = boardBox.cx;
          const wingOriginY = boardBox.top + boardBox.height * 0.22;
          for (const side of [-1, 1]) {
            for (let feather = 0; feather < 5; feather++) {
              const span = (120 + feather * 34) * wingOpen;
              const lift = (48 - feather * 15) * wingOpen;
              const endX = wingOriginX + side * span;
              const endY = wingOriginY - lift + feather * 14;
              const ctrlX = wingOriginX + side * span * 0.52;
              const ctrlY = wingOriginY - lift - 26 + feather * 8;

              ctx.beginPath();
              ctx.moveTo(wingOriginX, wingOriginY + feather * 4);
              ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
              const fg = ctx.createLinearGradient(wingOriginX, wingOriginY, endX, endY);
              fg.addColorStop(0, `rgba(254,249,195,${(0.75 * wingAlpha).toFixed(3)})`);
              fg.addColorStop(0.55, `rgba(52,211,153,${(0.52 * wingAlpha).toFixed(3)})`);
              fg.addColorStop(1, 'rgba(16,185,129,0)');
              ctx.strokeStyle = fg;
              ctx.lineWidth = Math.max(3, 14 - feather * 2.1);
              ctx.lineCap = 'round';
              ctx.stroke();
            }
          }

          // Cathedral emerald-gold sunbeams descending onto every blessed cell
          cells.forEach((cell) => {
            const beamG = ctx.createLinearGradient(cell.cx, boardBox.top - 50, cell.cx, cell.cy + cell.height * 0.6);
            beamG.addColorStop(0, 'rgba(254,240,138,0)');
            beamG.addColorStop(0.35, `rgba(254,240,138,${(0.34 * wingAlpha).toFixed(3)})`);
            beamG.addColorStop(0.7, `rgba(52,211,153,${(0.42 * wingAlpha).toFixed(3)})`);
            beamG.addColorStop(1, 'rgba(16,185,129,0)');
            ctx.fillStyle = beamG;
            ctx.fillRect(cell.left + 4, boardBox.top - 40, cell.width - 8, cell.cy - boardBox.top + cell.height * 0.9);

            // Sacred expanding halo ring on cell
            const haloR = Math.min(cell.width, cell.height) * lerp(0.3, 0.88, easeOutCubic(p));
            ctx.strokeStyle = `rgba(167,243,208,${(0.88 * (1 - p * 0.65)).toFixed(3)})`;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(cell.cx, cell.cy, haloR, 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.restore();
        }

        // ──────────────────────────────────────────────────────────────────
        // 7) CHIẾN NGAO CUSTODES: AURAMITE FANG SLASH & GOLDEN SEALS (`cat_fortune`)
        // ──────────────────────────────────────────────────────────────────
        if (kind === 'cat_fortune') {
          const chargeP = clamp01(p / Math.max(0.01, resolveRatio));
          const resolveP = clamp01((p - resolveRatio) / Math.max(0.01, 1 - resolveRatio));
          const slashAlpha = p < resolveRatio ? Math.sin(chargeP * Math.PI) : 0;

          cells.forEach((cell, idx) => {
            // Blazing triple Auramite golden claw/fang crescent slashes across each target cell
            if (slashAlpha > 0.02) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const progress = easeOutCubic(clamp01(chargeP * 1.35 - idx * 0.06));
              for (let claw = -1; claw <= 1; claw++) {
                const offset = claw * 13;
                const x0 = cell.left - 12 + offset;
                const y0 = cell.top - 8 - offset * 0.4;
                const x1 = lerp(x0, cell.left + cell.width + 12 + offset, progress);
                const y1 = lerp(y0, cell.top + cell.height + 8 - offset * 0.4, progress);

                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
                ctx.strokeStyle = `rgba(250,204,21,${(0.95 * slashAlpha).toFixed(3)})`;
                ctx.lineWidth = claw === 0 ? 6 : 3.5;
                ctx.lineCap = 'round';
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
                ctx.strokeStyle = `rgba(255,255,255,${(0.9 * slashAlpha).toFixed(3)})`;
                ctx.lineWidth = claw === 0 ? 2.4 : 1.3;
                ctx.stroke();
              }
              ctx.restore();
            }

            // Golden Imperial Aquila stamp burst on resolve
            if (p >= resolveRatio) {
              const burstA = 1 - easeOutCubic(resolveP);
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const br = Math.max(cell.width, cell.height) * lerp(0.38, 1.3, easeOutCubic(resolveP));
              const bg = ctx.createRadialGradient(cell.cx, cell.cy, 2, cell.cx, cell.cy, br);
              bg.addColorStop(0, `rgba(255,251,235,${(0.95 * burstA).toFixed(3)})`);
              bg.addColorStop(0.42, `rgba(250,204,21,${(0.75 * burstA).toFixed(3)})`);
              bg.addColorStop(0.78, `rgba(220,38,38,${(0.35 * burstA).toFixed(3)})`);
              bg.addColorStop(1, 'rgba(180,83,9,0)');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, br, 0, Math.PI * 2);
              ctx.fill();

              // Rotating 8-point golden sun-star burst
              ctx.strokeStyle = `rgba(254,240,138,${(0.92 * burstA).toFixed(3)})`;
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.arc(cell.cx, cell.cy, br * 0.72, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          });
        }

        // ──────────────────────────────────────────────────────────────────
        // 8) UPDATE & DRAW ALL ACTIVE PARTICLES
        // ──────────────────────────────────────────────────────────────────
        ctx.save();
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          if (elapsedSec < pt.delay) continue;
          pt.life += dt;
          if (pt.life >= pt.maxLife) continue;
          const u = pt.life / pt.maxLife;
          const fade = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
          const alpha = clamp01(fade * pt.alpha);
          if (alpha <= 0.01) continue;

          if (kind === 'water_tidal_charge' && pt.shape === 'plasma_orb') {
            // Bezier flight into Mech Reactor
            const t = easeInOutQuad(u);
            const inv = 1 - t;
            const ctrlX = (pt.x + mechOrigin.x) * 0.5;
            const ctrlY = Math.min(pt.y, mechOrigin.y) - 65 + (pt.curveOffset ?? 0) * 0.4;
            const px = inv * inv * pt.x + 2 * inv * t * ctrlX + t * t * mechOrigin.x;
            const py = inv * inv * pt.y + 2 * inv * t * ctrlY + t * t * mechOrigin.y;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(px, py, pt.size * (1 - u * 0.4), 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rot += pt.vrot * dt;

          if (pt.shape === 'coin' || pt.shape === 'ember') {
            pt.vy += 320 * dt;
          } else if (pt.shape === 'feather') {
            pt.x += Math.sin(elapsedSec * 5 + i) * 32 * dt;
          } else if (pt.shape === 'flame') {
            pt.vy -= 40 * dt;
          }

          ctx.globalAlpha = alpha;
          switch (pt.shape) {
            case 'ice_shard':
              drawIceShard(ctx, pt.x, pt.y, pt.size, pt.rot, pt.color);
              break;
            case 'snow_hex':
              ctx.strokeStyle = pt.color;
              ctx.lineWidth = 1.6;
              drawSnowflake(ctx, pt.x, pt.y, pt.size, pt.rot);
              break;
            case 'flame':
            case 'ember':
            case 'plasma_orb':
            case 'benediction': {
              const r = pt.size * (pt.shape === 'flame' ? 1 - u * 0.35 : 1 - u * 0.45);
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, Math.max(1.2, r), 0, Math.PI * 2);
              ctx.fill();
              if (pt.shape === 'benediction' || pt.shape === 'plasma_orb') {
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, Math.max(0.8, r * 0.45), 0, Math.PI * 2);
                ctx.fill();
              }
              break;
            }
            case 'feather':
              drawFeather(ctx, pt.x, pt.y, pt.size, pt.rot, pt.color, pt.secondary ?? '#FEF08A');
              break;
            case 'coin':
              drawGoldCoin(ctx, pt.x, pt.y, pt.size, pt.rot);
              break;
            default:
              break;
          }
        }
        ctx.restore();

        if (elapsedMs < totalDuration + 80) {
          rafId = window.requestAnimationFrame(render);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      };

      rafId = window.requestAnimationFrame(render);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, [activeSeq, fastMode, isTurboMode]);

    if (!fx || typeof document === 'undefined') return null;

    return createPortal(
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998]"
      />,
      document.body
    );
  }
);

BeastSkillFxCanvas.displayName = 'BeastSkillFxCanvas';
