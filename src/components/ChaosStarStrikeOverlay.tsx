import React, { useEffect, useRef } from 'react';
import { SpinFxStage } from '../types/game';

interface ChaosStarStrikeOverlayProps {
  stage: SpinFxStage;
  triggered666: boolean;
  isSafe: boolean;
  damage: number;
  seq: number;
  fastMode: boolean;
  isTurboMode: boolean;
}

interface ShardParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  color: string;
  isShard: boolean;
}

interface SiphonOrb {
  colIdx: number;
  xOffset: number;
  progress: number;
  speed: number;
  size: number;
  wobblePhase: number;
  color: string;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawEightPointedChaosStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  rot: number,
  alpha: number,
  strokeColor: string,
  fillColor: string,
  glowColor: string,
) {
  if (alpha <= 0.01 || outerR <= 1) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = Math.max(10, outerR * 0.42);

  // Outer 8-pointed barbed spears (4 long cardinal + 4 slightly shorter diagonal)
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    const isTip = i % 2 === 0;
    const isCardinal = i % 4 === 0;
    const r = isTip ? (isCardinal ? outerR : outerR * 0.86) : innerR;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = Math.max(1.4, outerR * 0.045);
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  // Inner ritual ring + jagged eye
  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.72, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1.3, outerR * 0.05);
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#090105';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#FECDD3';
  ctx.stroke();

  ctx.restore();
}

function drawJaggedWarpBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  amplitude: number,
  segments: number,
  coreWidth: number,
  glowColor: string,
  coreColor: string,
  alpha: number,
  drawBranches: boolean = false,
) {
  if (alpha <= 0.01) return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const jitter = (seededRand(seed + i * 19.37) - 0.5) * 2 * amplitude * envelope;
    pts.push({
      x: x1 + dx * t + nx * jitter,
      y: y1 + dy * t + ny * jitter,
    });
  }
  pts.push({ x: x2, y: y2 });

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';

  // Dark obsidian under-halo so crimson bolt pops violently against bright symbols
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = 'rgba(12, 1, 6, 0.88)';
  ctx.lineWidth = coreWidth * 3.4;
  ctx.stroke();

  // Outer crimson-violet plasma glow
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = coreWidth * 1.9;
  ctx.stroke();

  // White-hot crimson filament core
  ctx.shadowBlur = 6;
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = coreWidth;
  ctx.stroke();

  // Branching micro-forks
  if (drawBranches) {
    ctx.lineWidth = Math.max(1, coreWidth * 0.55);
    for (let i = 2; i < segments - 1; i += 2) {
      const origin = pts[i];
      const side = seededRand(seed + i * 7.13) > 0.5 ? 1 : -1;
      const bLen = (0.14 + seededRand(seed + i * 13.7) * 0.2) * len;
      const angle = Math.atan2(dy, dx) + side * (0.45 + seededRand(seed + i * 3.1) * 0.45);
      const midX = origin.x + Math.cos(angle) * bLen * 0.55 + nx * side * 7;
      const midY = origin.y + Math.sin(angle) * bLen * 0.55 + ny * side * 7;
      const endX = origin.x + Math.cos(angle) * bLen;
      const endY = origin.y + Math.sin(angle) * bLen;

      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(midX, midY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = glowColor;
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawClawRiftSlash(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  fade: number,
  thickness: number,
  seed: number,
) {
  if (progress <= 0.01 || fade <= 0.01) return;
  const curX = x1 + (x2 - x1) * Math.min(1, progress);
  const curY = y1 + (y2 - y1) * Math.min(1, progress);
  const dx = curX - x1;
  const dy = curY - y1;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const nx = -dy / len;
  const ny = dx / len;

  const steps = 10;
  const topEdge: Array<{ x: number; y: number }> = [];
  const botEdge: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const taper = Math.sin(t * Math.PI);
    const halfW = thickness * taper * (0.72 + seededRand(seed + i * 5.7) * 0.45);
    const wobble = (seededRand(seed + i * 11.3) - 0.5) * thickness * 0.55 * taper;
    const bx = x1 + dx * t + nx * wobble;
    const by = y1 + dy * t + ny * wobble;
    topEdge.push({ x: bx + nx * halfW, y: by + ny * halfW });
    botEdge.push({ x: bx - nx * halfW, y: by - ny * halfW });
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, fade));

  // Outer bleeding dark-crimson Warp tear
  ctx.beginPath();
  topEdge.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  for (let i = botEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(botEdge[i].x, botEdge[i].y);
  }
  ctx.closePath();
  ctx.shadowColor = '#E11D48';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#0D0106';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#F43F5E';
  ctx.stroke();

  // Inner blinding crimson-white razor wound
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const wobble = (seededRand(seed + i * 11.3) - 0.5) * thickness * 0.35 * Math.sin(t * Math.PI);
    ctx.lineTo(x1 + dx * t + nx * wobble, y1 + dy * t + ny * wobble);
  }
  ctx.lineTo(curX, curY);
  ctx.strokeStyle = '#FFF1F2';
  ctx.lineWidth = Math.max(1.8, thickness * 0.24);
  ctx.shadowColor = '#FB7185';
  ctx.shadowBlur = 12;
  ctx.stroke();

  ctx.restore();
}

/**
 * 60fps Canvas 2D Chaos Star (3 Ngôi Sao Hỗn Mang) Warp Appearance & Lethal HP-Drain Overlay.
 * Renders directly over the 3×5 grid during `six_appear`, `six_coin` (armed bridge), and `six_damage`.
 */
export const ChaosStarStrikeOverlay: React.FC<ChaosStarStrikeOverlayProps> = ({
  stage,
  triggered666,
  isSafe,
  damage,
  seq,
  fastMode,
  isTurboMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isActive =
    triggered666 &&
    (stage === 'six_appear' ||
      stage === 'six_damage' ||
      (stage === 'six_coin' && !isSafe));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const startTime = performance.now();
    const durationMs =
      stage === 'six_appear'
        ? isTurboMode
          ? 160
          : fastMode
            ? 340
            : 680
        : stage === 'six_damage'
          ? isTurboMode
            ? 240
            : fastMode
              ? 480
              : 1020
          : isTurboMode
            ? 140
            : fastMode
              ? 240
              : 420;

    // Pre-seed shards & blood-soul siphon orbs
    const shards: ShardParticle[] = [];
    const spawnBurst = (cx: number, cy: number, count: number, speedScale: number, upwardBias = 0) => {
      const palette = ['#FB7185', '#E11D48', '#9F1239', '#FFF1F2', '#1C030B', '#C026D3'];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (65 + Math.random() * 210) * speedScale;
        shards.push({
          x: cx + (Math.random() - 0.5) * 18,
          y: cy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - upwardBias,
          size: 2.5 + Math.random() * 5.2,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.44,
          color: palette[Math.floor(Math.random() * palette.length)],
          isShard: Math.random() > 0.35,
        });
      }
    };

    const siphonOrbs: SiphonOrb[] = [];
    if (stage === 'six_damage') {
      for (let i = 0; i < 24; i++) {
        siphonOrbs.push({
          colIdx: i % 3,
          xOffset: (Math.random() - 0.5) * 34,
          progress: -Math.random() * 0.32,
          speed: 1.55 + Math.random() * 1.15,
          size: 2.6 + Math.random() * 4.4,
          wobblePhase: Math.random() * Math.PI * 2,
          color: i % 4 === 0 ? '#FFF1F2' : i % 3 === 0 ? '#F43F5E' : '#BE123C',
        });
      }
    }

    const lockedSpawned = [false, false, false];
    let damageBurstSpawned = false;
    let lastTime = startTime;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const cellW = width / 5;
      const cellH = height / 3;
      const starCenters = [
        { x: cellW * 1.5, y: cellH * 1.5 },
        { x: cellW * 2.5, y: cellH * 1.5 },
        { x: cellW * 3.5, y: cellH * 1.5 },
      ];
      const centerX = cellW * 2.5;
      const centerY = cellH * 1.5;
      const jitterTick = Math.floor(elapsed / 32);

      // ──────────────────────────────────────────────────────────────────
      // PHASE 1: six_appear — WARP RIFT TEAR & 3-CELL CURSED LOCK-IN
      // ──────────────────────────────────────────────────────────────────
      if (stage === 'six_appear') {
        const vignetteAlpha =
          progress < 0.14
            ? (progress / 0.14) * 0.84
            : progress < 0.85
              ? 0.84
              : ((1 - progress) / 0.15) * 0.84;

        // Suffocating crimson-obsidian Warp vignette choking the outer grid
        const vig = ctx.createRadialGradient(
          centerX,
          centerY,
          cellW * 0.45,
          centerX,
          centerY,
          width * 0.62,
        );
        vig.addColorStop(0, `rgba(159, 18, 57, ${vignetteAlpha * 0.14})`);
        vig.addColorStop(0.55, `rgba(28, 3, 12, ${vignetteAlpha * 0.68})`);
        vig.addColorStop(1, `rgba(7, 1, 4, ${vignetteAlpha * 0.94})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);

        // Glitching crimson Warp scanlines slashing across the center row
        ctx.save();
        for (let s = 0; s < 5; s++) {
          const sy = cellH * (0.95 + seededRand(jitterTick * 17 + s * 31) * 1.1);
          const sh = 1.5 + seededRand(jitterTick * 7 + s * 13) * 3.5;
          ctx.fillStyle =
            s % 2 === 0
              ? `rgba(244, 63, 94, ${0.22 * vignetteAlpha})`
              : `rgba(192, 38, 211, ${0.16 * vignetteAlpha})`;
          ctx.fillRect(0, sy, width, sh);
        }
        ctx.restore();

        // Massive rotating cursed summoning wheel behind center cell
        const wheelScale = Math.min(1, progress * 1.85);
        const wheelR = Math.min(width, height) * (0.34 + 0.12 * wheelScale);
        drawEightPointedChaosStar(
          ctx,
          centerX,
          centerY,
          wheelR,
          wheelR * 0.42,
          elapsed * 0.0018,
          vignetteAlpha * 0.44,
          '#FB7185',
          'rgba(136, 19, 55, 0.18)',
          '#E11D48',
        );

        // Sequential Warp slam onto cells (1,1) -> (1,2) -> (1,3)
        const lockThresholds = [0.02, 0.2, 0.38];
        starCenters.forEach((pt, idx) => {
          const localP = (progress - lockThresholds[idx]) / 0.42;
          if (localP <= 0) return;

          if (!lockedSpawned[idx]) {
            lockedSpawned[idx] = true;
            spawnBurst(pt.x, pt.y, isTurboMode ? 8 : 18, 0.95, 25);
          }

          const clamped = Math.min(1, localP);
          // Brief vertical descending crimson Warp tear slamming into the cell
          if (localP < 0.36) {
            const tearAlpha = 1 - localP / 0.36;
            const beamGrad = ctx.createLinearGradient(pt.x, 0, pt.x, pt.y + cellH * 0.45);
            beamGrad.addColorStop(0, 'rgba(225, 29, 72, 0)');
            beamGrad.addColorStop(0.5, `rgba(244, 63, 94, ${tearAlpha * 0.85})`);
            beamGrad.addColorStop(1, `rgba(255, 241, 242, ${tearAlpha * 0.95})`);
            ctx.save();
            ctx.fillStyle = beamGrad;
            const bw = (1 - localP / 0.36) * cellW * 0.48 + 4;
            ctx.fillRect(pt.x - bw / 2, 0, bw, pt.y + cellH * 0.32);
            ctx.restore();
          }

          // Expanding double crimson-obsidian shockwave ring
          const ringR = cellW * (0.18 + clamped * 0.72);
          const ringAlpha = Math.max(0, 1 - clamped) * 0.95;
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(251, 113, 133, ${ringAlpha})`;
          ctx.lineWidth = 3.2 * (1 - clamped * 0.6);
          ctx.shadowColor = '#E11D48';
          ctx.shadowBlur = 16;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ringR * 0.72, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 241, 242, ${ringAlpha * 0.85})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();

          // Razor-sharp 8-pointed Chaos Star stamp sealing onto the cell
          const stampScale = localP < 0.25 ? 1.65 - (localP / 0.25) * 0.65 : 1 + Math.sin(elapsed * 0.025 + idx) * 0.05;
          const starR = Math.min(cellW, cellH) * 0.46 * stampScale;
          const starFade = progress > 0.86 ? (1 - progress) / 0.14 : 1;
          drawEightPointedChaosStar(
            ctx,
            pt.x,
            pt.y,
            starR,
            starR * 0.36,
            (idx % 2 === 0 ? 1 : -1) * elapsed * 0.0042 + idx * 0.4,
            0.88 * starFade,
            '#FFE4E6',
            'rgba(190, 18, 60, 0.34)',
            '#F43F5E',
          );
        });

        // Crackling crimson-violet Warp lightning chaining (1,1) <-> (1,2) <-> (1,3)
        const chainFade = progress > 0.86 ? (1 - progress) / 0.14 : 1;
        if (progress >= lockThresholds[1]) {
          drawJaggedWarpBolt(
            ctx,
            starCenters[0].x,
            starCenters[0].y,
            starCenters[1].x,
            starCenters[1].y,
            jitterTick * 13 + 1 + seq * 17,
            15,
            8,
            2.4,
            '#F43F5E',
            '#FFF1F2',
            0.96 * chainFade,
            true,
          );
          drawJaggedWarpBolt(
            ctx,
            starCenters[0].x,
            starCenters[0].y,
            starCenters[1].x,
            starCenters[1].y,
            jitterTick * 29 + 5 + seq * 19,
            19,
            7,
            1.4,
            '#C026D3',
            '#FDA4AF',
            0.78 * chainFade,
            false,
          );
        }
        if (progress >= lockThresholds[2]) {
          drawJaggedWarpBolt(
            ctx,
            starCenters[1].x,
            starCenters[1].y,
            starCenters[2].x,
            starCenters[2].y,
            jitterTick * 19 + 3 + seq * 23,
            15,
            8,
            2.4,
            '#F43F5E',
            '#FFF1F2',
            0.96 * chainFade,
            true,
          );
          drawJaggedWarpBolt(
            ctx,
            starCenters[1].x,
            starCenters[1].y,
            starCenters[2].x,
            starCenters[2].y,
            jitterTick * 37 + 9 + seq * 29,
            19,
            7,
            1.4,
            '#C026D3',
            '#FDA4AF',
            0.78 * chainFade,
            false,
          );
        }
      }

      // ──────────────────────────────────────────────────────────────────
      // PHASE 2: six_coin (ARMED DREAD BRIDGE BEFORE HP STRIKE)
      // ──────────────────────────────────────────────────────────────────
      if (stage === 'six_coin') {
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * 0.022);
        // Darkened crimson aura keeping tension alive before six_damage hits
        const vig = ctx.createRadialGradient(
          centerX,
          centerY,
          cellW * 0.6,
          centerX,
          centerY,
          width * 0.62,
        );
        vig.addColorStop(0, 'rgba(159, 18, 57, 0.06)');
        vig.addColorStop(1, `rgba(12, 1, 6, ${0.42 + pulse * 0.16})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);

        // Pulsing Warp tether connecting the 3 armed stars
        drawJaggedWarpBolt(
          ctx,
          starCenters[0].x,
          starCenters[0].y,
          starCenters[2].x,
          starCenters[2].y,
          jitterTick * 11 + seq * 7,
          10,
          12,
          1.9,
          '#E11D48',
          '#FECDD3',
          0.62 + pulse * 0.25,
          false,
        );
      }

      // ──────────────────────────────────────────────────────────────────
      // PHASE 3: six_damage — CLAW RIFT SLASHES + UPWARD SOUL-SIPHON BEAMS
      // ──────────────────────────────────────────────────────────────────
      if (stage === 'six_damage') {
        if (!damageBurstSpawned) {
          damageBurstSpawned = true;
          starCenters.forEach((pt) => {
            spawnBurst(pt.x, pt.y, isTurboMode ? 12 : 24, 1.35, 110);
          });
        }

        const intensityBoost = Math.min(1.35, 0.95 + Math.max(0, damage - 1) * 0.12);
        const envFade = progress < 0.72 ? 1 : Math.max(0, (1 - progress) / 0.28);

        // 1. Instant blood-black negative flash at impact frame (0..14%)
        if (progress < 0.16) {
          const flash = (1 - progress / 0.16) * 0.72;
          ctx.fillStyle =
            progress < 0.05
              ? `rgba(255, 228, 230, ${flash * 0.55})`
              : `rgba(136, 19, 55, ${flash})`;
          ctx.fillRect(0, 0, width, height);
        }

        // 2. Heavy abyssal crimson-black danger vignette choking the grid
        const vig = ctx.createRadialGradient(
          centerX,
          centerY,
          cellW * 0.35,
          centerX,
          centerY,
          width * 0.62,
        );
        vig.addColorStop(0, `rgba(225, 29, 72, ${0.18 * envFade})`);
        vig.addColorStop(0.5, `rgba(38, 3, 14, ${0.62 * envFade})`);
        vig.addColorStop(1, `rgba(6, 0, 3, ${0.92 * envFade})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);

        // 3. Expanding massive blood shockwaves erupting from the 3 stars
        if (progress < 0.68) {
          const swP = progress / 0.68;
          const swAlpha = (1 - swP) * 0.92;
          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, width * (0.08 + swP * 0.66), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(244, 63, 94, ${swAlpha})`;
          ctx.lineWidth = (1 - swP) * 9 + 1.5;
          ctx.shadowColor = '#E11D48';
          ctx.shadowBlur = 22;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(centerX, centerY, width * (0.04 + swP * 0.52), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(12, 1, 6, ${swAlpha * 0.9})`;
          ctx.lineWidth = (1 - swP) * 14 + 2;
          ctx.stroke();
          ctx.restore();
        }

        // 4. Giant blazing 8-pointed Chaos Star detonation behind center cell
        const starGrow = 0.85 + Math.min(0.45, progress * 0.95);
        const bigStarR = Math.min(width, height) * 0.44 * starGrow;
        drawEightPointedChaosStar(
          ctx,
          centerX,
          centerY,
          bigStarR,
          bigStarR * 0.34,
          -elapsed * 0.0055,
          envFade * 0.68,
          '#FDA4AF',
          'rgba(159, 18, 57, 0.28)',
          '#E11D48',
        );

        // 5. THREE UPWARD SOUL-SIPHON BEAMS & WARP TENDRILS (tearing straight toward HP Bar!)
        const siphonAlpha =
          progress < 0.1
            ? progress / 0.1
            : progress < 0.74
              ? 1
              : Math.max(0, (1 - progress) / 0.26);

        starCenters.forEach((pt, idx) => {
          const targetX = pt.x + (centerX - pt.x) * 0.28;
          const beamHalfW = (11 + Math.sin(elapsed * 0.035 + idx * 1.9) * 3.5) * intensityBoost;

          // Dark-crimson bleeding column tearing upward out of the top edge
          const colGrad = ctx.createLinearGradient(pt.x, pt.y, targetX, -12);
          colGrad.addColorStop(0, `rgba(255, 241, 242, ${0.88 * siphonAlpha})`);
          colGrad.addColorStop(0.28, `rgba(244, 63, 94, ${0.72 * siphonAlpha})`);
          colGrad.addColorStop(0.75, `rgba(159, 18, 57, ${0.58 * siphonAlpha})`);
          colGrad.addColorStop(1, `rgba(136, 19, 55, ${0.28 * siphonAlpha})`);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pt.x - beamHalfW * 0.85, pt.y + 8);
          ctx.lineTo(targetX - beamHalfW * 1.35, -10);
          ctx.lineTo(targetX + beamHalfW * 1.35, -10);
          ctx.lineTo(pt.x + beamHalfW * 0.85, pt.y + 8);
          ctx.closePath();
          ctx.fillStyle = colGrad;
          ctx.shadowColor = '#E11D48';
          ctx.shadowBlur = 20;
          ctx.fill();
          ctx.restore();

          // Violent jagged Warp lightning ripping upward inside each siphon beam
          drawJaggedWarpBolt(
            ctx,
            pt.x,
            pt.y + 6,
            targetX,
            -14,
            jitterTick * 23 + idx * 41 + seq * 13,
            18 * intensityBoost,
            9,
            2.6 * intensityBoost,
            '#F43F5E',
            '#FFF1F2',
            siphonAlpha,
            true,
          );
          drawJaggedWarpBolt(
            ctx,
            pt.x,
            pt.y,
            targetX + (idx - 1) * 16,
            -14,
            jitterTick * 31 + idx * 17 + seq * 29,
            22,
            8,
            1.4,
            '#A21CAF',
            '#FDA4AF',
            siphonAlpha * 0.72,
            false,
          );

          // Glowing scorched star ring around each source cell
          drawEightPointedChaosStar(
            ctx,
            pt.x,
            pt.y,
            Math.min(cellW, cellH) * 0.42,
            Math.min(cellW, cellH) * 0.16,
            elapsed * 0.008 * (idx === 1 ? -1 : 1),
            siphonAlpha * 0.85,
            '#FFF1F2',
            'rgba(225, 29, 72, 0.36)',
            '#FB7185',
          );
        });

        // 6. Rising blood-soul orbs sucked violently upward into the HP bar
        ctx.save();
        for (const orb of siphonOrbs) {
          orb.progress += dt * orb.speed;
          if (orb.progress > 1.08) {
            orb.progress = -0.05;
          }
          if (orb.progress < 0 || orb.progress > 1) continue;
          const src = starCenters[orb.colIdx];
          const targetX = src.x + (centerX - src.x) * 0.28;
          const ox =
            src.x +
            (targetX - src.x) * orb.progress +
            orb.xOffset * (1 - orb.progress * 0.55) +
            Math.sin(elapsed * 0.018 + orb.wobblePhase) * 7;
          const oy = src.y * (1 - orb.progress) - 8 * orb.progress;
          const oa = Math.sin(orb.progress * Math.PI) * siphonAlpha;

          ctx.globalAlpha = oa;
          ctx.shadowColor = '#F43F5E';
          ctx.shadowBlur = 10;
          ctx.fillStyle = orb.color;
          // Elongated upward velocity streak
          ctx.beginPath();
          ctx.ellipse(ox, oy, orb.size * 0.55, orb.size * 2.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 7. TRIPLE JAGGED BLOOD-RIFT CLAW GOUGES slashing diagonally across the entire board!
        const slash1P = Math.min(1, progress / 0.18);
        const slash2P = Math.min(1, Math.max(0, (progress - 0.06) / 0.18));
        const slash3P = Math.min(1, Math.max(0, (progress - 0.13) / 0.2));
        const slashFade = progress < 0.32 ? 1 : Math.max(0, 1 - (progress - 0.32) / 0.52);

        if (slashFade > 0.01) {
          // Claw 1: Top-left -> Bottom-right through center
          drawClawRiftSlash(
            ctx,
            width * 0.11,
            height * 0.08,
            width * 0.89,
            height * 0.92,
            slash1P,
            slashFade,
            13 * intensityBoost,
            seq * 31 + 11,
          );
          // Claw 2: Parallel gouge slightly offset
          drawClawRiftSlash(
            ctx,
            width * 0.21,
            height * 0.04,
            width * 0.94,
            height * 0.78,
            slash2P,
            slashFade * 0.9,
            10 * intensityBoost,
            seq * 31 + 29,
          );
          // Claw 3: Counter-slash X-scar tearing Top-right -> Bottom-left!
          drawClawRiftSlash(
            ctx,
            width * 0.86,
            height * 0.1,
            width * 0.14,
            height * 0.9,
            slash3P,
            slashFade * 0.95,
            11.5 * intensityBoost,
            seq * 31 + 53,
          );
        }
      }

      // ──────────────────────────────────────────────────────────────────
      // SHARED: Obsidian & Crimson Razor Shards
      // ──────────────────────────────────────────────────────────────────
      for (let i = shards.length - 1; i >= 0; i--) {
        const p = shards[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          shards.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy = p.vy * 0.95 + (stage === 'six_damage' ? -60 : 85) * dt;
        p.rot += p.vrot * dt;

        const lifeFrac = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = lifeFrac;
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#E11D48';
        ctx.shadowBlur = 8;

        if (p.isShard) {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.4);
          ctx.lineTo(p.size * 0.65, 0);
          ctx.lineTo(0, p.size * 1.1);
          ctx.lineTo(-p.size * 0.55, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
        }
        ctx.restore();
      }

      if (progress < 1 || stage === 'six_coin' || shards.length > 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isActive, stage, isSafe, damage, seq, fastMode, isTurboMode]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[46] h-full w-full rounded-xl"
    />
  );
};
