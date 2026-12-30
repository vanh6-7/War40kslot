import React, { useEffect, useRef, useState } from 'react';
import { getStageDimensions, toStageRect } from '../utils/viewportScale';

/* ── 1. Boss Attack / Interference Strike Overlay (Canvas 2D, Full Density in All Modes) ── */
export interface BossAttackFxEvent {
  seq: number;
  accentHex: string;
  label: string;
  subLabel?: string;
  targetCells?: Array<{ row: number; col: number }>;
  tone: 'crimson' | 'amber' | 'violet';
}

interface BossAttackFxOverlayProps {
  fx: BossAttackFxEvent | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface BossParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'shard' | 'ember';
  rot: number;
  vrot: number;
}

interface LightningBolt {
  points: Array<{ x: number; y: number }>;
  color: string;
  width: number;
}

function buildJaggedBolt(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const bx = x1 + (x2 - x1) * t;
    const by = y1 + (y2 - y1) * t;
    const falloff = Math.sin(t * Math.PI);
    pts.push({
      x: bx + (Math.random() - 0.5) * jitter * falloff,
      y: by + (Math.random() - 0.5) * jitter * 0.45 * falloff,
    });
  }
  pts.push({ x: x2, y: y2 });
  return pts;
}

export const BossAttackFxOverlay: React.FC<BossAttackFxOverlayProps> = ({
  fx,
  fastMode = false,
  isTurboMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [badge, setBadge] = useState<{
    seq: number;
    label: string;
    subLabel?: string;
    accentHex: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    if (!fx || fx.seq <= 0) return;

    const bossEl = document.querySelector('[data-boss-strip]') as HTMLElement | null;
    const gridEl = document.querySelector('[data-slot-grid]') as HTMLElement | null;
    if (!gridEl) return;

    const gridRect = toStageRect(gridEl.getBoundingClientRect());
    const bossRect = bossEl ? toStageRect(bossEl.getBoundingClientRect()) : null;
    const originX = bossRect ? bossRect.left + Math.min(34, bossRect.width * 0.08) : gridRect.left + gridRect.width * 0.5;
    const originY = bossRect ? bossRect.top + bossRect.height * 0.5 : Math.max(24, gridRect.top - 90);
    const impactX = gridRect.left + gridRect.width * 0.5;
    const impactY = gridRect.top + gridRect.height * 0.48;

    const durationMs = isTurboMode ? 480 : fastMode ? 627 : 940;

    setBadge({
      seq: fx.seq,
      label: fx.label,
      subLabel: fx.subLabel,
      accentHex: fx.accentHex,
      x: impactX,
      y: gridRect.top + 28,
    });

    const clearBadgeTimer = window.setTimeout(() => {
      setBadge((prev) => (prev?.seq === fx.seq ? null : prev));
    }, durationMs);

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => window.clearTimeout(clearBadgeTimer);
    }

    const { width, height } = getStageDimensions();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => window.clearTimeout(clearBadgeTimer);
    }

    const accent = fx.accentHex || '#F43F5E';
    const secondary =
      fx.tone === 'violet' ? '#C084FC' : fx.tone === 'amber' ? '#FBBF24' : '#FB7185';

    // Target points: either explicit locked cells or spread across the grid
    const targets: Array<{ x: number; y: number }> =
      fx.targetCells && fx.targetCells.length > 0
        ? fx.targetCells.slice(0, 6).map((c) => ({
            x: gridRect.left + ((c.col + 0.5) / 5) * gridRect.width,
            y: gridRect.top + ((c.row + 0.5) / 3) * gridRect.height,
          }))
        : [
            { x: impactX, y: impactY },
            { x: gridRect.left + gridRect.width * 0.24, y: gridRect.top + gridRect.height * 0.52 },
            { x: gridRect.left + gridRect.width * 0.76, y: gridRect.top + gridRect.height * 0.52 },
          ];

    const bolts: LightningBolt[] = targets.flatMap((t, idx) => [
      {
        points: buildJaggedBolt(originX, originY, t.x, t.y, 12, idx === 0 ? 48 : 34),
        color: accent,
        width: idx === 0 ? 4.2 : 2.8,
      },
      {
        points: buildJaggedBolt(originX, originY, t.x, t.y, 10, 26),
        color: '#FEF2F2',
        width: 1.6,
      },
    ]);

    // Full-density burst particles (68 particles regardless of fastMode/isTurboMode!)
    const particles: BossParticle[] = [];
    const totalParticles = 68;
    for (let i = 0; i < totalParticles; i++) {
      const anchor = targets[i % targets.length];
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 340;
      const kind: BossParticle['kind'] =
        i % 3 === 0 ? 'shard' : i % 3 === 1 ? 'spark' : 'ember';
      particles.push({
        x: anchor.x + (Math.random() - 0.5) * 18,
        y: anchor.y + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'ember' ? 60 : 18),
        size: kind === 'shard' ? 4 + Math.random() * 5 : 2 + Math.random() * 3.5,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.48,
        color: i % 4 === 0 ? '#FEF3C7' : i % 2 === 0 ? accent : secondary,
        kind,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
      });
    }

    let rafId = 0;
    const start = performance.now();
    let last = start;

    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Soft atmospheric flash across the grid frame
      if (progress < 0.35) {
        const flashAlpha = (1 - progress / 0.35) * 0.24;
        const grad = ctx.createRadialGradient(
          impactX,
          impactY,
          20,
          impactX,
          impactY,
          Math.max(gridRect.width, gridRect.height) * 0.72,
        );
        grad.addColorStop(0, `${accent}AA`);
        grad.addColorStop(0.55, `${secondary}44`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = flashAlpha;
        ctx.fillStyle = grad;
        ctx.fillRect(
          gridRect.left - 60,
          gridRect.top - 60,
          gridRect.width + 120,
          gridRect.height + 120,
        );
        ctx.restore();
      }

      // 2. Jagged energy bolts descending from Boss Strip into grid / locked cells
      if (progress < 0.58) {
        const boltAlpha = progress < 0.12 ? progress / 0.12 : 1 - (progress - 0.12) / 0.46;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const bolt of bolts) {
          const count = Math.max(
            2,
            Math.floor(bolt.points.length * Math.min(1, progress * 5.2)),
          );
          ctx.beginPath();
          ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
          for (let i = 1; i < count; i++) {
            const jx = (Math.random() - 0.5) * 3.5;
            const jy = (Math.random() - 0.5) * 3.5;
            ctx.lineTo(bolt.points[i].x + jx, bolt.points[i].y + jy);
          }
          ctx.globalAlpha = boltAlpha * 0.92;
          ctx.strokeStyle = bolt.color;
          ctx.shadowColor = bolt.color;
          ctx.shadowBlur = 16;
          ctx.lineWidth = bolt.width;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Twin diagonal tactical slash streaks across the grid
      if (progress > 0.08 && progress < 0.52) {
        const sProg = (progress - 0.08) / 0.44;
        const slashAlpha = Math.sin(sProg * Math.PI) * 0.82;
        ctx.save();
        ctx.globalAlpha = slashAlpha;
        ctx.strokeStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 20;
        ctx.lineWidth = 4 * (1 - sProg * 0.5);
        ctx.beginPath();
        ctx.moveTo(gridRect.left + 12, gridRect.top + 18);
        ctx.lineTo(
          gridRect.left + 12 + (gridRect.width - 24) * Math.min(1, sProg * 1.45),
          gridRect.top + 18 + (gridRect.height - 36) * Math.min(1, sProg * 1.45),
        );
        ctx.stroke();

        ctx.strokeStyle = '#FEF2F2';
        ctx.lineWidth = 1.6 * (1 - sProg * 0.4);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Expanding concentric shockwave rings on targets
      if (progress > 0.08) {
        const rProg = Math.min(1, (progress - 0.08) / 0.62);
        const eased = 1 - Math.pow(1 - rProg, 3);
        ctx.save();
        for (let i = 0; i < Math.min(targets.length, 3); i++) {
          const t = targets[i];
          const radius = 16 + eased * (i === 0 ? 155 : 78);
          ctx.globalAlpha = (1 - rProg) * 0.78;
          ctx.strokeStyle = i === 0 ? accent : secondary;
          ctx.lineWidth = Math.max(1, 4.5 * (1 - rProg));
          ctx.beginPath();
          ctx.arc(t.x, t.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Full-density embers, sparks, and armor shards
      for (const p of particles) {
        p.life += dt;
        const pProg = Math.min(1, p.life / p.maxLife);
        if (pProg >= 1) continue;
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + (p.kind === 'ember' ? -28 : 220) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        ctx.save();
        ctx.globalAlpha = (1 - pProg) * 0.96;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.kind === 'spark' ? 8 : 4;
        if (p.kind === 'shard') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.55, 0);
          ctx.lineTo(0, p.size * 0.85);
          ctx.lineTo(-p.size * 0.45, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'spark') {
          ctx.fillRect(-p.size * 1.4, -p.size * 0.35, p.size * 2.8, p.size * 0.7);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(clearBadgeTimer);
    };
  }, [fx, fastMode, isTurboMode]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[44] overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      {badge && (
        <div
          key={`boss-atk-badge-${badge.seq}`}
          className="fixed -translate-x-1/2 animate-boss-card-in"
          style={{ left: badge.x, top: badge.y }}
        >
          <div
            className="flex items-center gap-1.5 rounded-md border px-2.5 py-1 shadow-[0_0_24px_rgba(0,0,0,0.9)]"
            style={{
              backgroundColor: 'rgba(20, 7, 10, 0.94)',
              borderColor: `${badge.accentHex}CC`,
              boxShadow: `0 0 18px ${badge.accentHex}66`,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: badge.accentHex,
                boxShadow: `0 0 8px ${badge.accentHex}`,
              }}
            />
            <span className="font-display text-[11px] font-black uppercase tracking-wider text-amber-50 whitespace-nowrap">
              {badge.label}
            </span>
            {badge.subLabel && (
              <span
                className="font-mono-num text-[11px] font-black whitespace-nowrap"
                style={{ color: badge.accentHex }}
              >
                {badge.subLabel}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── 2. Grand Jackpot Climax Overlay (Canvas 2D, Full 100% Density in All Modes) ── */
interface GrandJackpotClimaxOverlayProps {
  active: boolean;
}

interface JackpotConfetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
  ember: boolean;
}

export const GrandJackpotClimaxOverlay: React.FC<GrandJackpotClimaxOverlayProps> = ({
  active,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = Math.max(100, container.clientWidth);
    let height = Math.max(100, container.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(100, container.clientWidth);
      height = Math.max(100, container.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const palette = ['#FEF08A', '#FACC15', '#F59E0B', '#FB7185', '#FFFFFF', '#FDE68A'];
    const particles: JackpotConfetti[] = [];

    // Full-density initial radial burst (110 gold/brass/crimson shards & embers)
    const cx = width * 0.5;
    const cy = height * 0.48;
    for (let i = 0; i < 110; i++) {
      const ang = (Math.PI * 2 * i) / 110 + (Math.random() - 0.5) * 0.14;
      const spd = 120 + Math.random() * 340;
      const ember = i % 3 === 0;
      particles.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (ember ? 40 : 120),
        w: ember ? 2.5 + Math.random() * 3 : 5 + Math.random() * 5,
        h: ember ? 2.5 + Math.random() * 3 : 2.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        color: palette[i % palette.length],
        alpha: 0.9 + Math.random() * 0.1,
        ember,
      });
    }

    let rafId = 0;
    const start = performance.now();
    let last = start;
    let spawnAcc = 0;

    const frame = (now: number) => {
      const elapsed = (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const maxR = Math.hypot(width, height) * 0.55;

      // 1. Rotating golden sunburst rays behind/around cabinet frame
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(elapsed * 0.28);
      const rayCount = 16;
      for (let i = 0; i < rayCount; i++) {
        const a0 = (Math.PI * 2 * i) / rayCount;
        const spread = (Math.PI * 2) / (rayCount * 2.4);
        const grad = ctx.createRadialGradient(0, 0, maxR * 0.18, 0, 0, maxR);
        grad.addColorStop(
          0,
          i % 2 === 0 ? 'rgba(254, 240, 138, 0.28)' : 'rgba(245, 158, 11, 0.2)',
        );
        grad.addColorStop(0.55, i % 4 === 0 ? 'rgba(244, 63, 94, 0.14)' : 'rgba(250, 204, 21, 0.1)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxR, a0 - spread * 0.5, a0 + spread * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Expanding shockwave rings on climax entrance + periodic golden pulse
      const ringPhases = [elapsed * 1.1, (elapsed * 1.1 - 0.35)];
      for (const rp of ringPhases) {
        if (rp > 0 && rp < 1.2) {
          const t = Math.min(1, rp / 1.2);
          const eased = 1 - Math.pow(1 - t, 3);
          ctx.save();
          ctx.globalAlpha = (1 - t) * 0.72;
          ctx.strokeStyle = '#FEF08A';
          ctx.shadowColor = '#F59E0B';
          ctx.shadowBlur = 18;
          ctx.lineWidth = Math.max(1.5, 6 * (1 - t));
          ctx.beginPath();
          ctx.ellipse(
            centerX,
            centerY,
            width * (0.28 + eased * 0.36),
            height * (0.28 + eased * 0.36),
            0,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
          ctx.restore();
        }
      }

      // 3. Continuous rising fountain embers while Jackpot aura stays active (full density)
      spawnAcc += dt * 42;
      while (spawnAcc >= 1 && particles.length < 180) {
        spawnAcc -= 1;
        const fromBottom = Math.random() < 0.72;
        particles.push({
          x: fromBottom
            ? Math.random() * width
            : Math.random() < 0.5
              ? Math.random() * 44
              : width - Math.random() * 44,
          y: fromBottom ? height - 10 : Math.random() * height,
          vx: (Math.random() - 0.5) * 70,
          vy: -(110 + Math.random() * 190),
          w: 2.5 + Math.random() * 3.5,
          h: 2.5 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.92,
          ember: Math.random() < 0.55,
        });
      }

      // 4. Update & draw confetti + embers
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= 0.985;
        p.vy += (p.ember ? -40 : 210) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.alpha -= (p.ember ? 0.58 : 0.44) * dt;

        if (p.alpha <= 0.02 || p.y < -40 || p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.ember ? 9 : 3;
        if (p.ember) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-6 sm:-inset-10 z-[1] overflow-visible"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
};

/* ── 3. 3D Lever Pull Sparks & Sweeping Arc Trail (Full 18 Sparks in All Modes) ── */
const LEVER_SPARK_VECTORS: ReadonlyArray<{ dx: number; dy: number; rot: number; color: string; delay: number }> = [
  { dx: 36, dy: -28, rot: -38, color: '#FEF08A', delay: 0 },
  { dx: 46, dy: -6, rot: -8, color: '#F59E0B', delay: 10 },
  { dx: 34, dy: 24, rot: 36, color: '#FB7185', delay: 15 },
  { dx: 18, dy: 42, rot: 68, color: '#FDE68A', delay: 8 },
  { dx: -16, dy: 38, rot: 112, color: '#F59E0B', delay: 20 },
  { dx: -32, dy: 14, rot: 155, color: '#FEF3C7', delay: 12 },
  { dx: -30, dy: -22, rot: -140, color: '#EF4444', delay: 5 },
  { dx: -6, dy: -42, rot: -96, color: '#FACC15', delay: 18 },
  { dx: 24, dy: -40, rot: -58, color: '#FFFFFF', delay: 14 },
  { dx: 52, dy: 10, rot: 12, color: '#FDE68A', delay: 24 },
  { dx: 44, dy: -20, rot: -24, color: '#F87171', delay: 28 },
  { dx: 28, dy: 34, rot: 50, color: '#FBBF24', delay: 6 },
  { dx: -24, dy: 28, rot: 132, color: '#FEF08A', delay: 26 },
  { dx: -38, dy: -4, rot: 176, color: '#F59E0B', delay: 16 },
  { dx: 10, dy: -48, rot: -78, color: '#FB923C', delay: 22 },
  { dx: 40, dy: 30, rot: 38, color: '#FFFFFF', delay: 30 },
  { dx: 56, dy: -2, rot: -4, color: '#FACC15', delay: 32 },
  { dx: -14, dy: -36, rot: -115, color: '#FDE68A', delay: 10 },
];

export const LeverPullSparksBurst: React.FC<{
  seq: number;
  accentHex?: string;
}> = ({ seq, accentHex = '#F59E0B' }) => {
  if (seq <= 0) return null;

  return (
    <span
      key={`lever-sparks-${seq}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {/* Expanding outer hot ring */}
      <span
        className="absolute -inset-1 rounded-full border animate-lever-orb-flash"
        style={{
          borderColor: '#FEF08A',
          boxShadow: `0 0 18px ${accentHex}`,
        }}
      />
      {/* 18 directional forged-brass & ember sparks */}
      {LEVER_SPARK_VECTORS.map((s, idx) => (
        <span
          key={idx}
          className="absolute left-1/2 top-1/2 h-[3px] w-2.5 rounded-full animate-lever-spark-shoot"
          style={
            {
              '--lsx': `${s.dx}px`,
              '--lsy': `${s.dy}px`,
              '--lsr': `${s.rot}deg`,
              backgroundColor: s.color,
              boxShadow: `0 0 7px ${s.color}`,
              animationDelay: `${s.delay}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
};
