import React, { useEffect, useRef } from 'react';

interface RavenGuardFxCanvasProps {
  ambushMult: number;
  ambushTier?: number;
  seq: number;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface Feather {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  len: number;
  width: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  delay: number;
  rimTint: string;
  quillTint: string;
}

interface ClawSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  len: number;
  width: number;
  color: string;
  delay: number;
}

interface ClawTrack {
  /** Normalized start / control / end points in [0..1] */
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  delay: number;
  maxWidth: number;
  coreColor: string;
  edgeColor: string;
  glowColor: string;
  bladeStartColor: string;
  bladeEndColor: string;
  arcColor: string;
  seed: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/** Deterministic PRNG so every seq renders a fresh yet crisp spark pattern */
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

function evalQuadBezier(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number,
): { x: number; y: number; tx: number; ty: number } {
  const mt = 1 - t;
  const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
  const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
  const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
  const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
  const len = Math.hypot(tx, ty) || 1;
  return { x, y, tx: tx / len, ty: ty / len };
}

/**
 * Draw a razor-sharp tapered energy blade polygon along a quadratic Bezier from [tStart..tEnd].
 * True tapered sword/claw crescent profile — needle tip, luminous belly, razor tail.
 */
function drawTaperedBlade(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  tStart: number,
  tEnd: number,
  halfWidth: number,
  fillStyle: string | CanvasGradient,
) {
  if (tEnd <= tStart + 0.01 || halfWidth <= 0.25) return;
  const steps = 24;
  const leftPts: Array<[number, number]> = [];
  const rightPts: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = tStart + (tEnd - tStart) * u;
    const pt = evalQuadBezier(x0, y0, cx, cy, x1, y1, t);
    const profile = Math.pow(Math.sin(u * Math.PI), 0.72) * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.75));
    const w = halfWidth * profile;
    const nx = -pt.ty;
    const ny = pt.tx;
    leftPts.push([pt.x + nx * w, pt.y + ny * w]);
    rightPts.push([pt.x - nx * w, pt.y - ny * w]);
  }

  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < leftPts.length; i++) {
    ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

/** Draw crackling electric lightning arcs dancing along a claw slash path */
function drawClawLightningArc(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  tStart: number,
  tEnd: number,
  amplitude: number,
  phaseSeed: number,
  strokeStyle: string,
  lineWidth: number,
) {
  if (tEnd <= tStart + 0.04) return;
  const segs = 16;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const t = tStart + (tEnd - tStart) * u;
    const pt = evalQuadBezier(x0, y0, cx, cy, x1, y1, t);
    const nx = -pt.ty;
    const ny = pt.tx;
    const edgeDamp = Math.sin(u * Math.PI);
    const jitter =
      i === 0 || i === segs
        ? 0
        : (Math.sin(i * 4.7 + phaseSeed) * 0.65 + Math.cos(i * 9.3 - phaseSeed * 1.4) * 0.35) *
          amplitude *
          edgeDamp;
    const px = pt.x + nx * jitter;
    const py = pt.y + ny * jitter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Tier 6+ Spectral Corvus Corax Shadow-Wingspan Emblem unfurling behind the X-slash.
 * Crisp angular Gothic-Imperial silhouettes in obsidian-indigo with moonlight-cyan & gold filigree rims.
 */
function drawCoraxSpectralWings(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  spread: number,
  alpha: number,
  isCapstone: boolean,
) {
  if (alpha <= 0.01 || spread <= 0.02) return;
  const wingSpan = width * 0.46 * spread;
  const wingH = height * 0.42 * (0.7 + 0.3 * spread);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;

  const rimColor = isCapstone ? '#FDE047' : '#A5F3FC';
  const accentRim = isCapstone ? '#C084FC' : '#818CF8';

  // Mirror left (-1) and right (+1) razor-feathered raven wings
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);

    // 5 Sweeping Primary Pinion Blades per wing
    for (let i = 0; i < 5; i++) {
      const frac = i / 4;
      const tipX = wingSpan * (1.02 - frac * 0.24);
      const tipY = -wingH * (0.72 - frac * 0.38) + frac * wingH * 0.26;
      const ctrlX = tipX * 0.56;
      const ctrlY = tipY - wingH * (0.28 - frac * 0.06);
      const baseY = -wingH * 0.05 + frac * wingH * 0.24;

      ctx.beginPath();
      ctx.moveTo(10, baseY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX * 0.88, tipY + wingH * 0.22, 14, baseY + wingH * 0.14);
      ctx.closePath();

      const grad = ctx.createLinearGradient(10, baseY, tipX, tipY);
      grad.addColorStop(0, 'rgba(6, 9, 24, 0.92)');
      grad.addColorStop(0.55, 'rgba(17, 24, 52, 0.72)');
      grad.addColorStop(1, isCapstone ? 'rgba(250, 204, 21, 0.48)' : 'rgba(56, 189, 248, 0.46)');

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = i === 0 ? 1.8 : 1.15;
      ctx.strokeStyle = i % 2 === 0 ? rimColor : accentRim;
      ctx.shadowColor = rimColor;
      ctx.shadowBlur = i === 0 ? 14 : 7;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Central Obsidian Raven Crest + Twin Luminous Predator Eye Slits
  ctx.beginPath();
  ctx.moveTo(0, -wingH * 0.44);
  ctx.lineTo(18 * spread, -wingH * 0.08);
  ctx.lineTo(10 * spread, wingH * 0.34);
  ctx.lineTo(0, wingH * 0.48);
  ctx.lineTo(-10 * spread, wingH * 0.34);
  ctx.lineTo(-18 * spread, -wingH * 0.08);
  ctx.closePath();
  ctx.fillStyle = 'rgba(5, 8, 20, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#FDE68A';
  ctx.shadowColor = '#FBBF24';
  ctx.shadowBlur = 12;
  ctx.stroke();

  // Twin razor glowing shadow-predator eyes
  const eyeY = -wingH * 0.16;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 4, eyeY + 2);
    ctx.lineTo(side * 12, eyeY - 3);
    ctx.lineTo(side * 8.5, eyeY + 3.5);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = isCapstone ? '#FDE047' : '#38BDF8';
    ctx.shadowBlur = 12;
    ctx.fill();
  }

  ctx.restore();
}

/** Crisp silhouette obsidian raven feather with metallic moonlight-cyan / amethyst / gold rim */
function drawRavenFeather(ctx: CanvasRenderingContext2D, f: Feather, alpha: number) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle);
  ctx.globalAlpha = alpha;

  const hl = f.len * 0.5;
  const hw = f.width * 0.5;

  // Obsidian feather vane with subtle notch
  ctx.beginPath();
  ctx.moveTo(-hl, 0);
  ctx.quadraticCurveTo(-hl * 0.2, -hw * 1.25, hl * 0.48, -hw * 0.72);
  ctx.lineTo(hl * 0.32, -hw * 0.25);
  ctx.lineTo(hl * 0.65, -hw * 0.45);
  ctx.quadraticCurveTo(hl * 0.9, -hw * 0.15, hl, 0);
  ctx.quadraticCurveTo(hl * 0.55, hw * 0.9, -hl * 0.25, hw * 0.85);
  ctx.quadraticCurveTo(-hl * 0.75, hw * 0.4, -hl, 0);
  ctx.closePath();

  ctx.fillStyle = '#070B16';
  ctx.fill();
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = f.rimTint;
  ctx.stroke();

  // Central luminous quill rachis
  ctx.beginPath();
  ctx.moveTo(-hl * 1.12, 0.2);
  ctx.quadraticCurveTo(0, -hw * 0.12, hl * 0.92, 0);
  ctx.strokeStyle = f.quillTint;
  ctx.lineWidth = 0.95;
  ctx.stroke();

  ctx.restore();
}

/**
 * RavenGuardFxCanvas — 60fps Canvas Raven Guard Corax Lightning-Claw Ambush VFX.
 * At Tier 6+ (Ẩn Sát), upgrades to the Shadow-Step Eclipse: spectral Corvus Corax wingspan,
 * twin-beat X-Cross 8-claw execution slashes, moonlight horizon shear glint, dense gilded raven feathers,
 * and a prestige shadow-gold Ẩn Sát emblem banner.
 */
export const RavenGuardFxCanvas: React.FC<RavenGuardFxCanvasProps> = React.memo(
  ({ ambushMult, ambushTier = 0, seq, fastMode = false, isTurboMode = false }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const bannerRef = useRef<HTMLDivElement | null>(null);
    const isEliteTier6 = ambushTier >= 6;
    const isCapstoneTier = ambushTier >= 11;

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = 0;
      let height = 0;
      const syncSize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(240, rect.width);
        height = Math.max(140, rect.height);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const tw = Math.round(width * dpr);
        const th = Math.round(height * dpr);
        if (canvas.width !== tw || canvas.height !== th) {
          canvas.width = tw;
          canvas.height = th;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      syncSize();
      const ro = new ResizeObserver(syncSize);
      ro.observe(canvas);

      const durationMs = isEliteTier6
        ? isTurboMode
          ? 260
          : fastMode
            ? 560
            : 1380
        : isTurboMode
          ? 220
          : fastMode
            ? 480
            : 1080;

      const rng = mulberry32(seq * 2654435761 + 0x517cc1b7 + ambushTier * 97);

      // Volley 1: 4 iconic Corvus Corax parallel Lightning Claw tracks (Top-Left -> Bottom-Right)
      const primaryClaws: ClawTrack[] = [
        {
          x0: 0.06,
          y0: 0.03,
          cx: 0.49,
          cy: 0.28,
          x1: 0.95,
          y1: 0.72,
          delay: isEliteTier6 ? 0.03 : 0.03,
          maxWidth: isEliteTier6 ? 13.5 : 11.5,
          coreColor: '#FFFFFF',
          edgeColor: isEliteTier6 ? '#A5F3FC' : '#67E8F9',
          glowColor: isEliteTier6 ? 'rgba(99, 102, 241, 0.62)' : 'rgba(14, 165, 233, 0.55)',
          bladeStartColor: isEliteTier6 ? '#818CF8' : '#38BDF8',
          bladeEndColor: '#FFFFFF',
          arcColor: isEliteTier6 ? '#C4B5FD' : '#BAE6FD',
          seed: 1.2,
        },
        {
          x0: 0.04,
          y0: 0.16,
          cx: 0.46,
          cy: 0.44,
          x1: 0.92,
          y1: 0.88,
          delay: isEliteTier6 ? 0.065 : 0.075,
          maxWidth: isEliteTier6 ? 17.0 : 14.5,
          coreColor: '#FFFBEB',
          edgeColor: '#38BDF8',
          glowColor: isEliteTier6 ? 'rgba(56, 189, 248, 0.72)' : 'rgba(56, 189, 248, 0.62)',
          bladeStartColor: isEliteTier6 ? '#38BDF8' : '#38BDF8',
          bladeEndColor: '#FFFFFF',
          arcColor: '#E0F2FE',
          seed: 3.7,
        },
        {
          x0: 0.11,
          y0: 0.3,
          cx: 0.48,
          cy: 0.58,
          x1: 0.85,
          y1: 0.98,
          delay: isEliteTier6 ? 0.1 : 0.12,
          maxWidth: isEliteTier6 ? 13.0 : 11.0,
          coreColor: '#FEF9C3',
          edgeColor: '#FBBF24',
          glowColor: 'rgba(245, 158, 11, 0.58)',
          bladeStartColor: isEliteTier6 ? '#6366F1' : '#38BDF8',
          bladeEndColor: '#FEF08A',
          arcColor: '#FDE68A',
          seed: 6.1,
        },
        {
          x0: 0.2,
          y0: -0.02,
          cx: 0.59,
          cy: 0.22,
          x1: 0.98,
          y1: 0.56,
          delay: isEliteTier6 ? 0.13 : 0.16,
          maxWidth: isEliteTier6 ? 10.0 : 8.5,
          coreColor: '#F0F9FF',
          edgeColor: '#7DD3FC',
          glowColor: 'rgba(34, 211, 238, 0.52)',
          bladeStartColor: '#38BDF8',
          bladeEndColor: '#FFFFFF',
          arcColor: '#BAE6FD',
          seed: 8.9,
        },
      ];

      // Volley 2 (Tier 6+ ONLY): Counter-Strike X-Cross 4 Gilded Moonlight Lightning Claws (Top-Right -> Bottom-Left!)
      const counterClaws: ClawTrack[] = isEliteTier6
        ? [
            {
              x0: 0.94,
              y0: 0.04,
              cx: 0.51,
              cy: 0.29,
              x1: 0.06,
              y1: 0.73,
              delay: 0.19,
              maxWidth: 14.5,
              coreColor: '#FFFFFF',
              edgeColor: '#FDE047',
              glowColor: 'rgba(245, 158, 11, 0.68)',
              bladeStartColor: '#F59E0B',
              bladeEndColor: '#FFFFFF',
              arcColor: '#FEF08A',
              seed: 12.4,
            },
            {
              x0: 0.96,
              y0: 0.18,
              cx: 0.53,
              cy: 0.46,
              x1: 0.08,
              y1: 0.89,
              delay: 0.225,
              maxWidth: 17.5,
              coreColor: '#FFFFFF',
              edgeColor: isCapstoneTier ? '#FACC15' : '#A78BFA',
              glowColor: isCapstoneTier ? 'rgba(250, 204, 21, 0.78)' : 'rgba(139, 92, 246, 0.74)',
              bladeStartColor: isCapstoneTier ? '#F59E0B' : '#8B5CF6',
              bladeEndColor: '#FFFFFF',
              arcColor: isCapstoneTier ? '#FEF9C3' : '#DDD6FE',
              seed: 15.8,
            },
            {
              x0: 0.88,
              y0: 0.31,
              cx: 0.51,
              cy: 0.6,
              x1: 0.14,
              y1: 0.98,
              delay: 0.26,
              maxWidth: 13.0,
              coreColor: '#F0F9FF',
              edgeColor: '#67E8F9',
              glowColor: 'rgba(34, 211, 238, 0.66)',
              bladeStartColor: '#06B6D4',
              bladeEndColor: '#FFFFFF',
              arcColor: '#CFFAFE',
              seed: 19.2,
            },
            {
              x0: 0.79,
              y0: -0.02,
              cx: 0.42,
              cy: 0.21,
              x1: 0.03,
              y1: 0.56,
              delay: 0.285,
              maxWidth: 10.5,
              coreColor: '#FEFCE8',
              edgeColor: '#FBBF24',
              glowColor: 'rgba(251, 191, 36, 0.58)',
              bladeStartColor: '#A855F7',
              bladeEndColor: '#FEF08A',
              arcColor: '#FDE68A',
              seed: 22.7,
            },
          ]
        : [];

      const claws = [...primaryClaws, ...counterClaws];

      // Obsidian Raven Feathers erupting out of the Shadow Veil (2× denser & gilded at Tier 6+)
      const featherCount = isEliteTier6 ? (isTurboMode ? 14 : 34) : isTurboMode ? 8 : 16;
      const feathers: Feather[] = Array.from({ length: featherCount }, (_, i) => {
        const u = (i + rng()) / featherCount;
        const fromCross = isEliteTier6 && i % 2 === 1;
        const rimPalette = isEliteTier6
          ? [
              'rgba(253,224,71,0.88)',
              'rgba(103,232,249,0.85)',
              'rgba(196,181,253,0.86)',
              'rgba(248,250,252,0.78)',
            ]
          : ['rgba(103,232,249,0.75)', 'rgba(251,191,36,0.72)'];
        return {
          x: width * (0.06 + u * 0.88),
          y: height * (0.06 + rng() * 0.82),
          vx: (42 + rng() * 115) * (fromCross ? -1 : rng() > 0.22 ? 1 : -0.6),
          vy: (isEliteTier6 ? 12 : 18) + rng() * 58,
          angle: -1.1 + rng() * 2.2,
          vAngle: (rng() - 0.5) * (isEliteTier6 ? 4.8 : 3.8),
          len: (isEliteTier6 ? 15 : 14) + rng() * 16,
          width: 4.6 + rng() * 3.8,
          swayFreq: 5 + rng() * 5.5,
          swayAmp: 14 + rng() * 24,
          phase: rng() * Math.PI * 2,
          delay: (fromCross ? 0.16 : 0.02) + rng() * 0.18,
          rimTint: rimPalette[i % rimPalette.length],
          quillTint:
            isEliteTier6 && i % 3 === 0
              ? 'rgba(254, 240, 138, 0.85)'
              : 'rgba(186, 230, 253, 0.78)',
        };
      });

      // Directional high-velocity shearing sparks across all active claw trajectories
      const sparkCount = isEliteTier6 ? (isTurboMode ? 36 : 96) : isTurboMode ? 22 : 52;
      const sparks: ClawSpark[] = Array.from({ length: sparkCount }, (_, i) => {
        const claw = claws[i % claws.length];
        const tSample = 0.08 + rng() * 0.86;
        const pt = evalQuadBezier(
          claw.x0 * width,
          claw.y0 * height,
          claw.cx * width,
          claw.cy * height,
          claw.x1 * width,
          claw.y1 * height,
          tSample,
        );
        const tangentAngle = Math.atan2(pt.ty, pt.tx);
        const spread = (rng() - 0.5) * 1.1;
        const speed = (isEliteTier6 ? 160 : 135) + rng() * 290;
        const palette = isEliteTier6
          ? ['#FFFFFF', '#67E8F9', '#C4B5FD', '#FDE047', '#F59E0B', '#A5F3FC']
          : ['#FFFFFF', '#67E8F9', '#38BDF8', '#FEF08A', '#F59E0B'];
        return {
          x: pt.x,
          y: pt.y,
          vx: Math.cos(tangentAngle + spread) * speed,
          vy: Math.sin(tangentAngle + spread) * speed,
          life: 0,
          maxLife: 0.28 + rng() * 0.38,
          len: (isEliteTier6 ? 10 : 8) + rng() * 18,
          width: (isEliteTier6 ? 1.4 : 1.2) + rng() * 1.7,
          color: palette[i % palette.length],
          delay: claw.delay + tSample * 0.15,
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
        const cx = width * 0.5;
        const cy = height * 0.5;

        ctx.clearRect(0, 0, width, height);

        // 1. Shadow-Step Eclipse backdrop (deeper nocturnal obsidian-indigo contrast at Tier 6+)
        const maxVeil = isEliteTier6 ? 0.78 : 0.54;
        const veilAlpha =
          p < 0.12
            ? (p / 0.12) * maxVeil
            : p < 0.74
              ? maxVeil * (1 - ((p - 0.12) / 0.62) * 0.34)
              : maxVeil * 0.66 * (1 - (p - 0.74) / 0.26);

        if (veilAlpha > 0.01) {
          const vg = ctx.createRadialGradient(cx, cy, width * 0.1, cx, cy, width * 0.75);
          if (isEliteTier6) {
            vg.addColorStop(0, `rgba(12, 10, 32, ${(veilAlpha * 0.52).toFixed(3)})`);
            vg.addColorStop(0.55, `rgba(6, 7, 22, ${(veilAlpha * 0.88).toFixed(3)})`);
            vg.addColorStop(1, `rgba(2, 3, 10, ${veilAlpha.toFixed(3)})`);
          } else {
            vg.addColorStop(0, `rgba(7, 11, 24, ${(veilAlpha * 0.55).toFixed(3)})`);
            vg.addColorStop(0.65, `rgba(4, 7, 18, ${(veilAlpha * 0.88).toFixed(3)})`);
            vg.addColorStop(1, `rgba(2, 4, 12, ${veilAlpha.toFixed(3)})`);
          }
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, width, height);
        }

        // 1B. Tier 6+ Spectral Corvus Corax Shadow-Wingspan Emblem unfurling across the board
        if (isEliteTier6) {
          const wingSpread = easeOutExpo(clamp01(p / 0.26));
          const wingAlpha =
            p < 0.14
              ? (p / 0.14) * 0.82
              : p < 0.62
                ? 0.82 * (1 - ((p - 0.14) / 0.48) * 0.25)
                : Math.max(0, 0.62 * (1 - (p - 0.62) / 0.34));
          drawCoraxSpectralWings(ctx, cx, cy, width, height, wingSpread, wingAlpha, isCapstoneTier);
        }

        // 2. Specular slash flashes (single at Tier 2/4; double-beat at Tier 6+!)
        const flash1 = p >= 0.09 && p <= 0.29 ? Math.sin(((p - 0.09) / 0.2) * Math.PI) : 0;
        const flash2 =
          isEliteTier6 && p >= 0.24 && p <= 0.48 ? Math.sin(((p - 0.24) / 0.24) * Math.PI) : 0;
        if (flash1 > 0.01) {
          const fg = ctx.createLinearGradient(0, 0, width, height);
          fg.addColorStop(0, 'rgba(56, 189, 248, 0)');
          fg.addColorStop(0.45, `rgba(186, 230, 253, ${(flash1 * 0.28).toFixed(3)})`);
          fg.addColorStop(0.55, `rgba(196, 181, 253, ${(flash1 * 0.24).toFixed(3)})`);
          fg.addColorStop(1, 'rgba(14, 165, 233, 0)');
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, width, height);
        }
        if (flash2 > 0.01) {
          const fg2 = ctx.createLinearGradient(width, 0, 0, height);
          fg2.addColorStop(0, 'rgba(251, 191, 36, 0)');
          fg2.addColorStop(0.45, `rgba(254, 240, 138, ${(flash2 * 0.34).toFixed(3)})`);
          fg2.addColorStop(0.55, `rgba(255, 255, 255, ${(flash2 * 0.32).toFixed(3)})`);
          fg2.addColorStop(1, 'rgba(139, 92, 246, 0)');
          ctx.fillStyle = fg2;
          ctx.fillRect(0, 0, width, height);
        }

        // 3. Drifting Obsidian Raven Feathers
        for (const f of feathers) {
          if (p < f.delay) continue;
          const localP = clamp01((p - f.delay) / (1 - f.delay));
          f.x += f.vx * dt;
          f.y += (f.vy + Math.sin(localP * f.swayFreq + f.phase) * f.swayAmp) * dt;
          f.angle += f.vAngle * dt;
          const fAlpha =
            localP < 0.14
              ? localP / 0.14
              : localP > 0.72
                ? Math.max(0, 1 - (localP - 0.72) / 0.28)
                : 0.94;
          if (fAlpha > 0.02) {
            drawRavenFeather(ctx, f, fAlpha);
          }
        }

        // 4. Tapered Corax Lightning Claw Energy Slashes (4 slashes at Tier 2/4; 8 X-Cross slashes at Tier 6+!)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const electricStep = Math.floor(elapsed / 34);

        for (const claw of claws) {
          const localP = clamp01((p - claw.delay) / (isEliteTier6 ? 0.68 : 0.82));
          if (localP <= 0) continue;

          const x0 = claw.x0 * width;
          const y0 = claw.y0 * height;
          const cpx = claw.cx * width;
          const cpy = claw.cy * height;
          const x1 = claw.x1 * width;
          const y1 = claw.y1 * height;

          const headT = easeOutExpo(clamp01(localP / 0.32));
          const tailT = localP < 0.2 ? 0 : easeOutCubic(clamp01((localP - 0.2) / 0.74)) * 0.88;
          const fade = localP > 0.5 ? Math.max(0, 1 - (localP - 0.5) / 0.5) : 1;
          const widthScale = (1 - clamp01((localP - 0.24) / 0.76) * 0.6) * (0.45 + 0.55 * fade);

          // Scorched afterburn scar left across the board
          if (headT > 0.12 && fade > 0.04) {
            ctx.save();
            ctx.globalAlpha = fade * (isEliteTier6 ? 0.52 : 0.42);
            const scarGrad = ctx.createLinearGradient(x0, y0, x1, y1);
            scarGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
            scarGrad.addColorStop(0.32, claw.edgeColor);
            scarGrad.addColorStop(0.7, '#F59E0B');
            scarGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cpx,
              cpy,
              x1,
              y1,
              0,
              headT,
              claw.maxWidth * 0.28,
              scarGrad,
            );
            ctx.restore();
          }

          if (headT > tailT + 0.02 && fade > 0.02) {
            // Pass A: Wide outer plasma corona
            ctx.save();
            ctx.globalAlpha = fade * (isEliteTier6 ? 0.68 : 0.58);
            ctx.shadowColor = claw.edgeColor;
            ctx.shadowBlur = isEliteTier6 ? 24 : 18;
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cpx,
              cpy,
              x1,
              y1,
              tailT,
              headT,
              claw.maxWidth * 1.48 * widthScale,
              claw.glowColor,
            );
            ctx.restore();

            // Pass B: Luminous tapered blade body
            ctx.save();
            ctx.globalAlpha = fade * 0.96;
            const bladeGrad = ctx.createLinearGradient(x0, y0, x1, y1);
            bladeGrad.addColorStop(0, claw.bladeStartColor);
            bladeGrad.addColorStop(0.45, claw.edgeColor);
            bladeGrad.addColorStop(0.82, '#FEF08A');
            bladeGrad.addColorStop(1, claw.bladeEndColor);
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cpx,
              cpy,
              x1,
              y1,
              tailT,
              headT,
              claw.maxWidth * 0.84 * widthScale,
              bladeGrad,
            );
            ctx.restore();

            // Pass C: Blinding white-hot center spine
            ctx.save();
            ctx.globalAlpha = fade;
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cpx,
              cpy,
              x1,
              y1,
              Math.min(headT - 0.02, tailT + 0.05),
              headT,
              claw.maxWidth * 0.36 * widthScale,
              claw.coreColor,
            );
            ctx.restore();

            // Pass D: Crackling electric lightning tendrils snapping along the slash
            if (localP < 0.78) {
              ctx.save();
              ctx.globalAlpha = fade * 0.92;
              ctx.shadowColor = claw.edgeColor;
              ctx.shadowBlur = 10;
              drawClawLightningArc(
                ctx,
                x0,
                y0,
                cpx,
                cpy,
                x1,
                y1,
                tailT,
                headT,
                (isEliteTier6 ? 14 : 11) * widthScale + 3,
                electricStep * 2.5 + claw.seed,
                claw.arcColor,
                isEliteTier6 ? 1.9 : 1.6,
              );
              ctx.restore();
            }

            // Pass E: Incandescent leading claw tip flare during active slice
            if (headT > 0.05 && headT < 0.98 && localP < 0.45) {
              const tip = evalQuadBezier(x0, y0, cpx, cpy, x1, y1, headT);
              const tipR = (isEliteTier6 ? 22 : 16) * (1 - localP * 1.4);
              if (tipR > 2) {
                const tg = ctx.createRadialGradient(tip.x, tip.y, 0.5, tip.x, tip.y, tipR);
                tg.addColorStop(0, 'rgba(255,255,255,0.98)');
                tg.addColorStop(0.35, claw.edgeColor);
                tg.addColorStop(1, 'rgba(14,165,233,0)');
                ctx.fillStyle = tg;
                ctx.beginPath();
                ctx.arc(tip.x, tip.y, tipR, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }

        // 4B. Tier 6+ X-INTERSECTION MOONLIGHT SHEAR GLINT & TWIN SHOCKWAVE RINGS
        if (isEliteTier6 && p >= 0.25 && p <= 0.85) {
          const ip = (p - 0.25) / 0.6;
          const ease = easeOutCubic(ip);
          const ringFade = ip < 0.12 ? ip / 0.12 : Math.max(0, 1 - (ip - 0.12) / 0.88);

          // Expanding outer violet-cyan shadow shockwave
          ctx.save();
          ctx.globalAlpha = ringFade * 0.86;
          ctx.strokeStyle = isCapstoneTier ? '#FDE047' : '#A78BFA';
          ctx.shadowColor = isCapstoneTier ? '#F59E0B' : '#8B5CF6';
          ctx.shadowBlur = 18;
          ctx.lineWidth = (1 - ip) * 5 + 1.2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 20 + ease * width * 0.5, 14 + ease * height * 0.46, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Inner molten-gold sharp shockwave
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = (1 - ip) * 3.2 + 0.8;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 12 + ease * width * 0.36, 9 + ease * height * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Anisotropic razor horizon katana/talon glint slicing full width at center!
          if (ip < 0.55) {
            const glintFade = Math.sin((ip / 0.55) * Math.PI);
            const glintW = width * (0.38 + easeOutExpo(ip / 0.55) * 0.6);
            const glintH = 2.6 + glintFade * 5.2;
            const gg = ctx.createLinearGradient(cx - glintW * 0.5, cy, cx + glintW * 0.5, cy);
            gg.addColorStop(0, 'rgba(103, 232, 249, 0)');
            gg.addColorStop(0.25, `rgba(167, 139, 250, ${(glintFade * 0.72).toFixed(3)})`);
            gg.addColorStop(0.46, `rgba(254, 240, 138, ${(glintFade * 0.96).toFixed(3)})`);
            gg.addColorStop(0.5, `rgba(255, 255, 255, ${glintFade.toFixed(3)})`);
            gg.addColorStop(0.54, `rgba(254, 240, 138, ${(glintFade * 0.96).toFixed(3)})`);
            gg.addColorStop(0.75, `rgba(103, 232, 249, ${(glintFade * 0.72).toFixed(3)})`);
            gg.addColorStop(1, 'rgba(103, 232, 249, 0)');

            ctx.save();
            ctx.fillStyle = gg;
            ctx.beginPath();
            ctx.moveTo(cx - glintW * 0.5, cy);
            ctx.quadraticCurveTo(cx, cy - glintH, cx + glintW * 0.5, cy);
            ctx.quadraticCurveTo(cx, cy + glintH, cx - glintW * 0.5, cy);
            ctx.closePath();
            ctx.fill();

            // Vertical moonlight star-flare spike at exact intersection
            const vSpike = height * 0.36 * glintFade;
            const vg2 = ctx.createLinearGradient(cx, cy - vSpike, cx, cy + vSpike);
            vg2.addColorStop(0, 'rgba(255,255,255,0)');
            vg2.addColorStop(0.5, `rgba(255,255,255,${(glintFade * 0.95).toFixed(3)})`);
            vg2.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = vg2;
            ctx.beginPath();
            ctx.moveTo(cx, cy - vSpike);
            ctx.quadraticCurveTo(cx + 4.5, cy, cx, cy + vSpike);
            ctx.quadraticCurveTo(cx - 4.5, cy, cx, cy - vSpike);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // 5. High-velocity shearing metallic sparks
        for (const s of sparks) {
          if (p < s.delay) continue;
          s.life += dt;
          if (s.life >= s.maxLife) continue;
          const sp = s.life / s.maxLife;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx *= Math.pow(0.18, dt);
          s.vy *= Math.pow(0.18, dt);

          const speedNow = Math.hypot(s.vx, s.vy) || 1;
          const ux = s.vx / speedNow;
          const uy = s.vy / speedNow;
          const segLen = s.len * (1 - sp * 0.65);

          ctx.save();
          ctx.globalAlpha = (1 - sp) * 0.96;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width * (1 - sp * 0.4);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - ux * segLen, s.y - uy * segLen);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // 6. Drive tactical Raven Guard banner via rAF
        if (bannerRef.current) {
          const enterStart = isEliteTier6 ? 0.14 : 0.08;
          const enter = easeOutCubic(clamp01((p - enterStart) / 0.17));
          const exit = p > 0.8 ? 1 - clamp01((p - 0.8) / 0.2) : 1;
          const alpha = enter * exit;
          const punchScale = isEliteTier6
            ? 0.72 + enter * 0.34 - (1 - exit) * 0.06
            : 0.76 + enter * 0.28 - (1 - exit) * 0.06;
          const yOff = (1 - enter) * 12 - (1 - exit) * 6;
          bannerRef.current.style.opacity = alpha.toFixed(3);
          bannerRef.current.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0) scale(${punchScale.toFixed(3)})`;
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
    }, [seq, ambushMult, ambushTier, isEliteTier6, isCapstoneTier, fastMode, isTurboMode]);

    const multDisplay = ambushMult.toFixed(2).replace(/\.00$/, '');
    const tierBadgeNum = Math.max(6, ambushTier);

    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {isEliteTier6 ? (
          /* Prestige Tier 6+ Shadow-Gold Ẩn Sát Emblem Banner */
          <div
            ref={bannerRef}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
            className={`relative z-10 flex items-center gap-3 overflow-hidden rounded-lg border-2 px-4 py-2 ${
              isCapstoneTier
                ? 'border-amber-300 bg-[#080716]/96 shadow-[0_14px_40px_rgba(0,0,0,0.96),0_0_38px_rgba(250,204,21,0.68),inset_0_1px_0_rgba(254,249,195,0.75)]'
                : 'border-amber-300/90 bg-[#070818]/96 shadow-[0_14px_38px_rgba(0,0,0,0.95),0_0_34px_rgba(139,92,246,0.65),0_0_18px_rgba(56,189,248,0.45),inset_0_1px_0_rgba(221,214,254,0.55)]'
            }`}
          >
            {/* Top & bottom gilded hairline accents */}
            <span className="pointer-events-none absolute inset-x-3 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-200 to-transparent opacity-90" />
            <span className="pointer-events-none absolute inset-x-3 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent opacity-80" />

            {/* Four Gothic Corner Filigree Brackets */}
            <span className="pointer-events-none absolute top-0.5 left-0.5 h-2.5 w-2.5 border-t-2 border-l-2 border-amber-300" />
            <span className="pointer-events-none absolute top-0.5 right-0.5 h-2.5 w-2.5 border-t-2 border-r-2 border-cyan-300" />
            <span className="pointer-events-none absolute bottom-0.5 left-0.5 h-2.5 w-2.5 border-b-2 border-l-2 border-cyan-300" />
            <span className="pointer-events-none absolute bottom-0.5 right-0.5 h-2.5 w-2.5 border-b-2 border-r-2 border-amber-300" />

            {/* Bespoke Crossed Twin-Talon + Raven Wing Emblem */}
            <svg
              viewBox="0 0 34 34"
              className="h-8 w-8 shrink-0 drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]"
              fill="none"
            >
              {/* Winged diamond crest */}
              <path
                d="M17 3L23 11L31 8L25 17L31 26L23 23L17 31L11 23L3 26L9 17L3 8L11 11L17 3Z"
                fill="rgba(15, 23, 42, 0.9)"
                stroke="#A78BFA"
                strokeWidth="1.2"
              />
              {/* X-Crossed Twin Lightning Claws */}
              <path d="M5 6L26 27" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M9 4L29 24" stroke="#A5F3FC" strokeWidth="2.1" strokeLinecap="round" />
              <path d="M29 6L8 27" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M25 4L5 24" stroke="#FEF08A" strokeWidth="2.1" strokeLinecap="round" />
              {/* Center incandescent clash point */}
              <circle cx="17" cy="16" r="2.6" fill="#FFFFFF" />
            </svg>

            <div className="flex items-center gap-2.5 leading-none">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-violet-200/95">
                  RAVEN GUARD · MỐC {tierBadgeNum}
                </span>
                <span className="font-display text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-amber-100 drop-shadow-[0_0_10px_rgba(251,191,36,0.55)]">
                  ẨN SÁT PHỤC KÍCH
                </span>
              </div>
              <span className="h-7 w-px bg-gradient-to-b from-amber-300/20 via-amber-200/80 to-cyan-300/20" />
              <span className="font-pixel text-lg sm:text-xl font-black tracking-wider text-amber-200 drop-shadow-[0_0_16px_rgba(251,191,36,1)]">
                ×{multDisplay}
              </span>
            </div>
          </div>
        ) : (
          /* Standard Tier 2 / Tier 4 Raven Guard Shadow-Steel Banner */
          <div
            ref={bannerRef}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
            className="relative z-10 flex items-center gap-2.5 rounded-md border border-cyan-300/85 bg-[#060913]/94 px-3.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.92),0_0_24px_rgba(34,211,238,0.52),inset_0_1px_0_rgba(186,230,253,0.4)]"
          >
            <span className="pointer-events-none absolute -top-px -left-px h-2 w-2 border-t-2 border-l-2 border-amber-300" />
            <span className="pointer-events-none absolute -bottom-px -right-px h-2 w-2 border-b-2 border-r-2 border-amber-300" />

            <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0 drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]" fill="none">
              <path d="M4 5L19 20" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M9 3L24 18" stroke="#67E8F9" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M3 11L16 24" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M14 3L25 14" stroke="#E0F2FE" strokeWidth="1.7" strokeLinecap="round" />
            </svg>

            <div className="flex items-baseline gap-2 leading-none">
              <div className="flex flex-col">
                <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.22em] text-cyan-300/90">
                  RAVEN GUARD
                </span>
                <span className="font-display text-xs sm:text-sm font-black uppercase tracking-[0.12em] text-slate-100">
                  PHỤC KÍCH
                </span>
              </div>
              <span className="h-5 w-px bg-cyan-400/35" />
              <span className="font-pixel text-base sm:text-lg font-black tracking-wider text-amber-200 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]">
                ×{multDisplay}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  },
);
RavenGuardFxCanvas.displayName = 'RavenGuardFxCanvas';
