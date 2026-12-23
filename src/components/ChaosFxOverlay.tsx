import React, { useEffect, useRef } from 'react';
import { ActiveChaosFx, ChaosFxKind } from '../types/game';

interface ChaosFxOverlayProps {
  fx: ActiveChaosFx | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'dot' | 'shard' | 'petal' | 'bubble';
  angle: number;
  spin: number;
  gravity: number;
}

const BANNER_META: Record<
  ChaosFxKind,
  {
    title: string;
    borderClass: string;
    bgClass: string;
    titleClass: string;
    subClass: string;
    glow: string;
  }
> = {
  tzeentch_rearrange: {
    title: 'Hoán Đổi Warp',
    borderClass: 'border-cyan-300/90',
    bgClass: 'bg-[#0C1232]/94',
    titleClass: 'text-cyan-200',
    subClass: 'text-fuchsia-200',
    glow: '0 0 26px rgba(56,189,248,0.68)',
  },
  tzeentch_flux: {
    title: 'Biến Động Warp · Số 9',
    borderClass: 'border-indigo-300/90',
    bgClass: 'bg-[#101235]/94',
    titleClass: 'text-sky-200',
    subClass: 'text-indigo-200',
    glow: '0 0 26px rgba(129,140,248,0.72)',
  },
  nurgle_spread: {
    title: 'Bào Tử Lây Lan',
    borderClass: 'border-lime-400/90',
    bgClass: 'bg-[#0E1E0B]/94',
    titleClass: 'text-lime-200',
    subClass: 'text-emerald-200',
    glow: '0 0 24px rgba(132,204,22,0.65)',
  },
  nurgle_sevenfold: {
    title: 'Thất Trùng Dịch Hạch',
    borderClass: 'border-lime-300',
    bgClass: 'bg-[#11230A]/95',
    titleClass: 'text-lime-200',
    subClass: 'text-amber-200',
    glow: '0 0 32px rgba(163,230,53,0.78)',
  },
  khorne_bloodlust: {
    title: 'Bão Huyết Chiến!',
    borderClass: 'border-rose-400',
    bgClass: 'bg-[#2B060B]/95',
    titleClass: 'text-rose-200',
    subClass: 'text-amber-200',
    glow: '0 0 34px rgba(244,63,94,0.85)',
  },
  slaanesh_encore: {
    title: 'Dư Âm Sóng Âm',
    borderClass: 'border-pink-300/90',
    bgClass: 'bg-[#2B0825]/94',
    titleClass: 'text-pink-200',
    subClass: 'text-amber-200',
    glow: '0 0 26px rgba(236,72,153,0.74)',
  },
  slaanesh_perfection: {
    title: 'Hoàn Mỹ Slaanesh',
    borderClass: 'border-amber-200',
    bgClass: 'bg-[#2D0928]/95',
    titleClass: 'text-amber-100',
    subClass: 'text-pink-200',
    glow: '0 0 32px rgba(244,114,182,0.8)',
  },
  chaos_undivided: {
    title: 'Ấn Hỗn Mang Vạn Năng',
    borderClass: 'border-amber-300',
    bgClass: 'bg-[#1B0D1D]/95',
    titleClass: 'text-amber-200',
    subClass: 'text-rose-200',
    glow: '0 0 30px rgba(251,191,36,0.76)',
  },
};

function getSubline(fx: ActiveChaosFx): string {
  switch (fx.kind) {
    case 'tzeentch_rearrange':
      return 'Ma trận tái sắp xếp tối ưu đội hình';
    case 'tzeentch_flux':
      return `Nâng cấp +1 bậc cho ${fx.fluxLinks?.length ?? fx.count ?? 0} ô · +15% thưởng!`;
    case 'nurgle_spread':
      return `Lây nhiễm ${fx.cells?.length ?? 0} ô dịch hạch mới`;
    case 'nurgle_sevenfold':
      return `≥7 ô dịch kích hoạt · ×${(fx.multiplier ?? 1.55).toFixed(2)} thưởng!`;
    case 'khorne_bloodlust':
      return `8 Đầu Lâu · ×${(fx.multiplier ?? 1.4).toFixed(2)} thưởng máu!`;
    case 'slaanesh_encore':
      return `Vang vọng thêm ${fx.count ?? 1} đội hình!`;
    case 'slaanesh_perfection':
      return `6/12 Hưng Phấn · ×${(fx.multiplier ?? 1.50).toFixed(2)} thưởng!`;
    case 'chaos_undivided':
      return '3 Ấn 6-6-6 giữa hóa biểu tượng vạn năng!';
  }
}

function drawJaggedLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  width: number,
  jitter: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  const steps = 6;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const o = (Math.random() - 0.5) * 2 * jitter * Math.sin(t * Math.PI);
    ctx.lineTo(x0 + dx * t + nx * o, y0 + dy * t + ny * o);
  }
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
}

function drawMarkOfKhorne(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  glowBoost: number,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.shadowColor = '#EF4444';
  ctx.shadowBlur = 22 + glowBoost * 24;

  // Outer brass ring segments
  ctx.strokeStyle = `rgba(251, 191, 36, ${(0.88 * alpha).toFixed(3)})`;
  ctx.lineWidth = Math.max(2.5, radius * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.02, 0, Math.PI * 2);
  ctx.stroke();

  // Jagged crimson skull-throne outer spikes (8 cardinal/diagonal points)
  ctx.fillStyle = `rgba(225, 29, 72, ${(0.42 * alpha).toFixed(3)})`;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16 - Math.PI * 0.5;
    const r = i % 2 === 0 ? radius * 1.36 : radius * 0.86;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Iconic angular Mark of Khorne brass rune
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = Math.max(4, radius * 0.14);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.shadowColor = '#F59E0B';
  ctx.shadowBlur = 18 + glowBoost * 18;

  // Top twin horns / crown bar
  ctx.beginPath();
  ctx.moveTo(-radius * 0.62, -radius * 0.72);
  ctx.lineTo(-radius * 0.34, -radius * 0.34);
  ctx.lineTo(radius * 0.34, -radius * 0.34);
  ctx.lineTo(radius * 0.62, -radius * 0.72);
  ctx.stroke();

  // Central jagged spine + crossbar
  ctx.beginPath();
  ctx.moveTo(-radius * 0.72, 0);
  ctx.lineTo(radius * 0.72, 0);
  ctx.moveTo(0, -radius * 0.54);
  ctx.lineTo(0, radius * 0.72);
  ctx.stroke();

  // Lower brass inverted chevrons (axe-blade silhouette)
  ctx.beginPath();
  ctx.moveTo(-radius * 0.58, radius * 0.32);
  ctx.lineTo(0, radius * 0.78);
  ctx.lineTo(radius * 0.58, radius * 0.32);
  ctx.stroke();

  // Incandescent blood-ruby diamond core
  ctx.fillStyle = '#FFE4E6';
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = Math.max(2, radius * 0.06);
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.22);
  ctx.lineTo(radius * 0.22, 0);
  ctx.lineTo(0, radius * 0.22);
  ctx.lineTo(-radius * 0.22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBloodSlash(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  progress: number,
  lifeFade: number,
  maxWidth: number,
  accentHex: string,
) {
  if (progress <= 0.01 || lifeFade <= 0.01) return;
  const ex = x0 + (x1 - x0) * progress;
  const ey = y0 + (y1 - y0) * progress;
  ctx.save();
  ctx.lineCap = 'round';

  // Wide crimson blood-mist wake
  ctx.strokeStyle = `rgba(190, 18, 60, ${(0.55 * lifeFade).toFixed(3)})`;
  ctx.lineWidth = maxWidth * 2.1 * (0.45 + 0.55 * lifeFade);
  ctx.shadowColor = '#9F1239';
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  // Molten brass / crimson blade streak
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = Math.max(0, Math.min(1, lifeFade * 0.96));
  ctx.lineWidth = maxWidth * (0.35 + 0.65 * lifeFade);
  ctx.shadowColor = '#EF4444';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  // Hot white-gold cutting edge
  ctx.strokeStyle = '#FFF7ED';
  ctx.globalAlpha = Math.max(0, Math.min(1, Math.pow(lifeFade, 1.35)));
  ctx.lineWidth = Math.max(1.8, maxWidth * 0.34 * lifeFade);
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x0 + (ex - x0) * 0.08, y0 + (ey - y0) * 0.08);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  ctx.restore();
}

export const ChaosFxOverlay: React.FC<ChaosFxOverlayProps> = React.memo(
  ({ fx, fastMode = false, isTurboMode = false }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!fx || !container || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const parentGrid = container.parentElement;
      const measureCell = (row: number, col: number, hostRect: DOMRect) => {
        const el = parentGrid?.querySelector<HTMLElement>(`[data-grid-cell="${row}-${col}"]`);
        if (el) {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - hostRect.left + r.width * 0.5,
            y: r.top - hostRect.top + r.height * 0.5,
            w: r.width,
            h: r.height,
          };
        }
        const cw = hostRect.width / 5;
        const ch = hostRect.height / 3;
        return { x: (col + 0.5) * cw, y: (row + 0.5) * ch, w: cw, h: ch };
      };

      let width = 0;
      let height = 0;
      const cellMap = new Map<string, { x: number; y: number; w: number; h: number }>();

      const syncSize = () => {
        const rect = container.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cellMap.clear();
        const coords =
          fx.fluxLinks?.map((l) => ({ row: l.row, col: l.col })) ??
          fx.cells ??
          (fx.kind === 'chaos_undivided'
            ? [
                { row: 1, col: 1 },
                { row: 1, col: 2 },
                { row: 1, col: 3 },
              ]
            : []);
        for (const c of coords) {
          const k = `${c.row}-${c.col}`;
          if (!cellMap.has(k)) cellMap.set(k, measureCell(c.row, c.col, rect));
        }
      };

      syncSize();
      const observer = new ResizeObserver(syncSize);
      observer.observe(container);

      const isMajor =
        fx.kind === 'khorne_bloodlust' ||
        fx.kind === 'nurgle_sevenfold' ||
        fx.kind === 'slaanesh_perfection' ||
        fx.kind === 'tzeentch_flux';
      const durationMs = isTurboMode
        ? isMajor
          ? 145
          : 110
        : fastMode
          ? isMajor
            ? 460
            : 360
          : isMajor
            ? 1680
            : 1620;
      const lifeScale = isTurboMode ? 0.25 : fastMode ? 0.62 : 1.38;

      const particles: Particle[] = [];
      const seeded = { done: false };
      let khorneWave2Done = false;
      const spawnKhorneBurst = (ox: number, oy: number, count: number, speedMult: number) => {
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.34;
          const spd = (95 + Math.random() * 290) * speedMult;
          particles.push({
            x: ox + (Math.random() - 0.5) * 110,
            y: oy + (Math.random() - 0.5) * 60,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45,
            size: 3 + Math.random() * 5.2,
            life: 0,
            maxLife: (0.48 + Math.random() * 0.42) * lifeScale,
            color:
              i % 4 === 0
                ? '#FEF08A'
                : i % 3 === 0
                  ? '#FCA5A5'
                  : i % 2 === 0
                    ? '#E11D48'
                    : '#F59E0B',
            shape: i % 3 === 0 ? 'shard' : 'dot',
            angle: ang,
            spin: (Math.random() - 0.5) * 14,
            gravity: 240,
          });
        }
      };
      const seedParticles = () => {
        if (seeded.done) return;
        seeded.done = true;
        const cx = width * 0.5;
        const cy = height * 0.5;
        if (fx.kind === 'khorne_bloodlust') {
          spawnKhorneBurst(cx, cy, 48, 1.0);
        } else if (fx.kind === 'slaanesh_perfection' || fx.kind === 'slaanesh_encore') {
          const n = fx.kind === 'slaanesh_perfection' ? 32 : 20;
          for (let i = 0; i < n; i++) {
            const ang = (Math.PI * 2 * i) / n + Math.random() * 0.25;
            const spd = 65 + Math.random() * 195;
            particles.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 15,
              size: 3.5 + Math.random() * 4,
              life: 0,
              maxLife: (0.52 + Math.random() * 0.35) * lifeScale,
              color: i % 3 === 0 ? '#FEF3C7' : i % 2 === 0 ? '#F472B6' : '#E879F9',
              shape: 'petal',
              angle: ang,
              spin: (Math.random() - 0.5) * 8,
              gravity: 40,
            });
          }
        } else if (fx.kind === 'nurgle_spread' || fx.kind === 'nurgle_sevenfold') {
          const pts =
            fx.kind === 'nurgle_spread' && cellMap.size > 0
              ? Array.from(cellMap.values())
              : [{ x: cx, y: cy, w: width, h: height }];
          for (const pt of pts) {
            const n = fx.kind === 'nurgle_sevenfold' ? 32 : 11;
            for (let i = 0; i < n; i++) {
              const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
              const spd = 45 + Math.random() * (fx.kind === 'nurgle_sevenfold' ? 190 : 105);
              particles.push({
                x: pt.x,
                y: pt.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 30,
                size: 3 + Math.random() * 5.5,
                life: 0,
                maxLife: (0.48 + Math.random() * 0.32) * lifeScale,
                color: i % 3 === 0 ? '#D9F99D' : i % 2 === 0 ? '#84CC16' : '#4D7C0F',
                shape: 'bubble',
                angle: 0,
                spin: 0,
                gravity: -45,
              });
            }
          }
        } else if (fx.kind === 'tzeentch_flux' || fx.kind === 'tzeentch_rearrange') {
          const pts =
            fx.kind === 'tzeentch_flux' && cellMap.size > 0
              ? Array.from(cellMap.values())
              : [{ x: cx, y: cy, w: width, h: height }];
          for (const pt of pts) {
            const n = fx.kind === 'tzeentch_rearrange' ? 30 : 12;
            for (let i = 0; i < n; i++) {
              const ang = (Math.PI * 2 * i) / n + Math.random() * 0.25;
              const spd = 60 + Math.random() * (fx.kind === 'tzeentch_rearrange' ? 210 : 125);
              particles.push({
                x: pt.x,
                y: pt.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 20,
                size: 2.5 + Math.random() * 4,
                life: 0,
                maxLife: (0.46 + Math.random() * 0.3) * lifeScale,
                color: i % 3 === 0 ? '#67E8F9' : i % 2 === 0 ? '#818CF8' : '#E879F9',
                shape: i % 2 === 0 ? 'shard' : 'dot',
                angle: ang,
                spin: (Math.random() - 0.5) * 10,
                gravity: -15,
              });
            }
          }
        } else if (fx.kind === 'chaos_undivided') {
          for (let i = 0; i < 28; i++) {
            const ang = (Math.PI * 2 * i) / 28;
            const spd = 85 + Math.random() * 190;
            particles.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 2.5 + Math.random() * 3.8,
              life: 0,
              maxLife: (0.5 + Math.random() * 0.28) * lifeScale,
              color: i % 3 === 0 ? '#FDE68A' : i % 2 === 0 ? '#F43F5E' : '#C084FC',
              shape: 'shard',
              angle: ang,
              spin: (Math.random() - 0.5) * 10,
              gravity: 20,
            });
          }
        }
      };

      const startAt = performance.now();
      let prevAt = startAt;
      let rafId = 0;

      const render = (now: number) => {
        const elapsedMs = now - startAt;
        const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));
        prevAt = now;
        const p = Math.min(1, elapsedMs / Math.max(1, durationMs));
        const tSec = elapsedMs / 1000;
        const cx = width * 0.5;
        const cy = height * 0.5;
        const minDim = Math.min(width, height);

        seedParticles();
        ctx.clearRect(0, 0, width, height);

        // Bespoke choreography per Chaos God mechanic
        if (fx.kind === 'tzeentch_rearrange') {
          // Rotating 9-pointed Warp astrolabe + dimensional shift rings
          const a = 0.9 * Math.sin(p * Math.PI);
          ctx.fillStyle = `rgba(12, 16, 48, ${(0.34 * a).toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tSec * 2.8);
          ctx.strokeStyle = `rgba(103, 232, 249, ${(0.85 * a).toFixed(3)})`;
          ctx.lineWidth = 2.4;
          const R = minDim * (0.28 + 0.34 * p);
          ctx.beginPath();
          for (let i = 0; i <= 9; i++) {
            const ang = (Math.PI * 2 * ((i * 2) % 9)) / 9;
            const px = Math.cos(ang) * R;
            const py = Math.sin(ang) * R;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();

          ctx.strokeStyle = `rgba(232, 121, 249, ${(0.78 * a).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, R * 1.18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (fx.kind === 'tzeentch_flux') {
          // Ascending prismatic rune pillars over upgraded cells
          const a = Math.sin(p * Math.PI);
          ctx.fillStyle = `rgba(14, 15, 45, ${(0.28 * a).toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);
          for (const c of cellMap.values()) {
            const g = ctx.createLinearGradient(c.x, c.y + c.h * 0.65, c.x, c.y - c.h * 0.95);
            g.addColorStop(0, 'rgba(56, 189, 248, 0)');
            g.addColorStop(0.5, `rgba(103, 232, 249, ${(0.48 * a).toFixed(3)})`);
            g.addColorStop(1, `rgba(232, 121, 249, ${(0.2 * a).toFixed(3)})`);
            ctx.fillStyle = g;
            ctx.fillRect(c.x - c.w * 0.42, c.y - c.h * 0.85, c.w * 0.84, c.h * 1.5);

            ctx.save();
            ctx.strokeStyle = `rgba(165, 180, 252, ${(0.95 * a).toFixed(3)})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(c.x, c.y, Math.min(c.w, c.h) * (0.3 + 0.3 * p), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        } else if (fx.kind === 'nurgle_spread') {
          // Bubbling toxic slime splash rings over newly blighted cells
          const a = 1 - p * 0.85;
          for (const c of cellMap.values()) {
            const r = Math.min(c.w, c.h) * (0.2 + 0.52 * p);
            const g = ctx.createRadialGradient(c.x, c.y, r * 0.1, c.x, c.y, r * 1.25);
            g.addColorStop(0, `rgba(217, 249, 157, ${(0.5 * a).toFixed(3)})`);
            g.addColorStop(0.6, `rgba(132, 204, 22, ${(0.35 * a).toFixed(3)})`);
            g.addColorStop(1, 'rgba(54, 83, 20, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(c.x, c.y, r * 1.25, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.strokeStyle = `rgba(163, 230, 53, ${(0.9 * a).toFixed(3)})`;
            ctx.lineWidth = 2.5;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        } else if (fx.kind === 'nurgle_sevenfold') {
          // Rotating 3-lobe Nurgle plague sigil + toxic miasma wave
          const a = Math.sin(p * Math.PI);
          const mg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.65);
          mg.addColorStop(0, `rgba(163, 230, 53, ${(0.32 * a).toFixed(3)})`);
          mg.addColorStop(1, `rgba(20, 38, 10, ${(0.42 * a).toFixed(3)})`);
          ctx.fillStyle = mg;
          ctx.fillRect(0, 0, width, height);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tSec * 1.2);
          ctx.strokeStyle = `rgba(190, 242, 100, ${(0.92 * a).toFixed(3)})`;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#84CC16';
          ctx.shadowBlur = 16;
          const lr = minDim * 0.22;
          for (let i = 0; i < 3; i++) {
            const ang = (Math.PI * 2 * i) / 3 - Math.PI * 0.5;
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * lr * 0.85, Math.sin(ang) * lr * 0.85, lr * 0.65, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        } else if (fx.kind === 'khorne_bloodlust') {
          // Second ember/shard burst synchronized with the heavy horizontal cleave
          if (!khorneWave2Done && p >= 0.42) {
            khorneWave2Done = true;
            spawnKhorneBurst(cx, cy, 42, 1.18);
          }

          // Deep crimson-obsidian darkening + boiling brass-blood core glow
          const env = Math.sin(Math.min(1, p * 1.04) * Math.PI);
          const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.72);
          bg.addColorStop(0, `rgba(185, 28, 28, ${(0.34 * env).toFixed(3)})`);
          bg.addColorStop(0.55, `rgba(76, 5, 25, ${(0.52 * env).toFixed(3)})`);
          bg.addColorStop(1, `rgba(24, 2, 8, ${(0.68 * env).toFixed(3)})`);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, width, height);

          // Brief crimson-white impact flashes on each axe strike
          const flash1 = Math.max(0, 1 - Math.abs(p - 0.08) / 0.07);
          const flash2 = Math.max(0, 1 - Math.abs(p - 0.24) / 0.07);
          const flash3 = Math.max(0, 1 - Math.abs(p - 0.44) / 0.09);
          const flashTotal = Math.min(1, flash1 * 0.35 + flash2 * 0.35 + flash3 * 0.5);
          if (flashTotal > 0.01) {
            ctx.fillStyle = `rgba(255, 210, 200, ${(flashTotal * 0.38).toFixed(3)})`;
            ctx.fillRect(0, 0, width, height);
          }

          // Pulsing crimson blood-lightning arcs erupting from the Mark of Khorne
          if (p > 0.06 && p < 0.88) {
            const arcCount = 5;
            const arcAlpha = Math.sin(Math.min(1, (p - 0.06) / 0.82) * Math.PI) * 0.78;
            for (let i = 0; i < arcCount; i++) {
              const baseAng = (Math.PI * 2 * i) / arcCount + Math.floor(tSec * 14) * 0.47;
              const len = minDim * (0.48 + 0.38 * ((i % 2) * 0.5 + 0.5));
              drawJaggedLine(
                ctx,
                cx,
                cy,
                cx + Math.cos(baseAng) * len * 1.35,
                cy + Math.sin(baseAng) * len,
                i % 2 === 0 ? '#FDE047' : '#FB7185',
                i % 2 === 0 ? 2.4 : 3.2,
                14,
                arcAlpha,
              );
            }
          }

          // Mark of Khorne brass sigil slamming into the center
          const slamT = Math.min(1, p / 0.14);
          const sigilScale =
            slamT < 1
              ? 2.15 - 1.2 * (1 - Math.pow(1 - slamT, 3))
              : 0.95 + Math.sin((p - 0.14) * Math.PI * 3) * 0.06 + flash3 * 0.16;
          const sigilAlpha =
            p < 0.05 ? p / 0.05 : p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.18) : 0.96;
          drawMarkOfKhorne(
            ctx,
            cx,
            cy,
            minDim * 0.27 * sigilScale,
            sigilAlpha,
            flashTotal,
          );

          // Triple expanding brass-crimson shockwave rings
          const ringDelays = [0.05, 0.24, 0.42];
          ringDelays.forEach((delay, idx) => {
            const rp = Math.max(0, Math.min(1, (p - delay) / 0.56));
            if (rp <= 0.01 || rp >= 1) return;
            ctx.save();
            ctx.strokeStyle =
              idx === 1
                ? `rgba(253, 224, 71, ${(0.88 * (1 - rp)).toFixed(3)})`
                : `rgba(244, 63, 94, ${(0.92 * (1 - rp)).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.5, (idx === 2 ? 9 : 6.5) * (1 - rp));
            ctx.shadowColor = idx === 1 ? '#F59E0B' : '#E11D48';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(cx, cy, 18 + Math.pow(rp, 0.68) * Math.max(width, height) * 0.64, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          });

          // Cleave 1: Diagonal Chainaxe slash top-left -> bottom-right
          const s1Prog = Math.min(1, Math.max(0, (p - 0.03) / 0.13));
          const s1Fade = p < 0.03 ? 0 : Math.max(0, 1 - Math.max(0, p - 0.16) / 0.66);
          drawBloodSlash(
            ctx,
            width * 0.06,
            height * 0.08,
            width * 0.94,
            height * 0.92,
            s1Prog,
            s1Fade,
            13,
            '#F43F5E',
          );

          // Cleave 2: Diagonal Chainaxe slash top-right -> bottom-left
          const s2Prog = Math.min(1, Math.max(0, (p - 0.2) / 0.13));
          const s2Fade = p < 0.2 ? 0 : Math.max(0, 1 - Math.max(0, p - 0.33) / 0.58);
          drawBloodSlash(
            ctx,
            width * 0.94,
            height * 0.08,
            width * 0.06,
            height * 0.92,
            s2Prog,
            s2Fade,
            12,
            '#FBBF24',
          );

          // Cleave 3: Brutal horizontal finisher slicing right across the board center
          const s3Prog = Math.min(1, Math.max(0, (p - 0.4) / 0.12));
          const s3Fade = p < 0.4 ? 0 : Math.max(0, 1 - Math.max(0, p - 0.52) / 0.46);
          drawBloodSlash(
            ctx,
            width * 0.02,
            cy,
            width * 0.98,
            cy,
            s3Prog,
            s3Fade,
            16,
            '#FB7185',
          );
        } else if (fx.kind === 'slaanesh_encore') {
          // Horizontal neon-magenta sonic soundwaves rippling through the board
          const a = Math.sin(p * Math.PI);
          ctx.fillStyle = `rgba(48, 8, 42, ${(0.22 * a).toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);
          for (let w = 0; w < 3; w++) {
            ctx.save();
            ctx.strokeStyle =
              w === 1 ? `rgba(253, 230, 138, ${(0.88 * a).toFixed(3)})` : `rgba(244, 114, 182, ${(0.85 * a).toFixed(3)})`;
            ctx.lineWidth = 3 - w * 0.5;
            ctx.shadowColor = '#EC4899';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 12) {
              const u = x / width;
              const amp = Math.sin(u * Math.PI) * (24 + w * 14) * a;
              const y = cy + (w - 1) * 28 + Math.sin(u * 14 - tSec * 22 + w * 1.4) * amp;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          }
        } else if (fx.kind === 'slaanesh_perfection') {
          // Luminous diamond-rose perfection aura & golden expanding halo
          const a = Math.sin(p * Math.PI);
          const pg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.7);
          pg.addColorStop(0, `rgba(254, 243, 199, ${(0.42 * a).toFixed(3)})`);
          pg.addColorStop(0.5, `rgba(244, 114, 182, ${(0.28 * a).toFixed(3)})`);
          pg.addColorStop(1, 'rgba(76, 5, 65, 0)');
          ctx.fillStyle = pg;
          ctx.fillRect(0, 0, width, height);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(Math.PI * 0.25 + p * 0.5);
          const dr = minDim * (0.18 + 0.34 * p);
          ctx.strokeStyle = `rgba(253, 230, 138, ${(0.95 * a).toFixed(3)})`;
          ctx.lineWidth = 3.5;
          ctx.strokeRect(-dr, -dr, dr * 2, dr * 2);
          ctx.rotate(Math.PI * 0.25);
          ctx.strokeStyle = `rgba(244, 114, 182, ${(0.88 * a).toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(-dr * 0.82, -dr * 0.82, dr * 1.64, dr * 1.64);
          ctx.restore();
        } else if (fx.kind === 'chaos_undivided') {
          // Eight-Pointed Star of Chaos binding the 3 center sixes with void-gold arcs
          const a = Math.sin(p * Math.PI);
          ctx.fillStyle = `rgba(24, 10, 26, ${(0.34 * a).toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);

          const pts = Array.from(cellMap.values());
          for (let i = 0; i < pts.length - 1; i++) {
            drawJaggedLine(ctx, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, '#FDE047', 3.4, 12, a);
          }

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tSec * 1.6);
          ctx.strokeStyle = `rgba(251, 191, 36, ${(0.95 * a).toFixed(3)})`;
          ctx.lineWidth = 2.6;
          ctx.shadowColor = '#F43F5E';
          ctx.shadowBlur = 14;
          const R = minDim * 0.36;
          for (let i = 0; i < 8; i++) {
            const ang = (Math.PI * 2 * i) / 8;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(ang) * R, Math.sin(ang) * R);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(0, 0, R * 0.48, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Particles update & draw
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          pt.life += dt;
          if (pt.life >= pt.maxLife) continue;
          const k = pt.life / pt.maxLife;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += pt.gravity * dt;
          pt.vx *= Math.pow(0.4, dt);
          pt.angle += pt.spin * dt;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k * k);
          ctx.fillStyle = pt.color;
          if (pt.shape === 'shard') {
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.angle);
            ctx.beginPath();
            ctx.moveTo(pt.size * 1.3, 0);
            ctx.lineTo(-pt.size, pt.size * 0.68);
            ctx.lineTo(-pt.size * 0.4, -pt.size * 0.68);
            ctx.closePath();
            ctx.fill();
          } else if (pt.shape === 'petal') {
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.angle);
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.size * 1.25, pt.size * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size * (pt.shape === 'bubble' ? 0.8 + k * 0.55 : 1 - k * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (elapsedMs < durationMs + 50) {
          rafId = requestAnimationFrame(render);
        }
      };

      rafId = requestAnimationFrame(render);
      return () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }, [fx, fastMode, isTurboMode]);

    if (!fx) return null;
    const meta = BANNER_META[fx.kind];

    const isKhorne = fx.kind === 'khorne_bloodlust';

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl ${
          isKhorne ? 'animate-khorne-blood-shake' : ''
        }`}
      >
        {isKhorne && (
          <div
            key={`khorne-vig-${fx.seq}`}
            className="animate-khorne-vignette pointer-events-none absolute inset-0 rounded-xl border-2 border-rose-500/80"
            style={{
              boxShadow:
                'inset 0 0 64px rgba(225,29,72,0.85), inset 0 0 24px rgba(245,158,11,0.55)',
            }}
          />
        )}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {!fx.suppressBanner && (
          <div
            className={`absolute inset-x-0 flex justify-center px-2 ${
              isKhorne ? 'top-2.5' : 'top-1.5'
            }`}
          >
            {isKhorne ? (
              <div
                key={`chaos-fx-banner-${fx.seq}-${fx.kind}`}
                className="animate-khorne-banner inline-flex items-center gap-2.5 rounded-lg border-2 border-amber-300/95 bg-gradient-to-r from-[#38040A]/95 via-[#580814]/96 to-[#38040A]/95 px-4 py-1.5 backdrop-blur-xs"
                style={{
                  boxShadow:
                    '0 8px 28px rgba(0,0,0,0.9), 0 0 36px rgba(225,29,72,0.9), inset 0 0 14px rgba(251,191,36,0.32)',
                }}
              >
                <svg
                  className="h-4 w-4 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(244,63,94,0.95)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="square"
                >
                  <path d="M5 4l3.5 4h7L19 4" />
                  <path d="M4 12h16M12 6v14" />
                  <path d="M6 15l6 5 6-5" />
                </svg>
                <span className="font-display text-sm font-black tracking-wider uppercase text-amber-200 drop-shadow-[0_0_10px_rgba(244,63,94,0.95)]">
                  {meta.title}
                </span>
                <span className="h-4 w-px bg-amber-300/50" />
                <span className="font-pixel text-[11px] font-black text-rose-200">
                  {getSubline(fx)}
                </span>
              </div>
            ) : (
              <div
                key={`chaos-fx-banner-${fx.seq}-${fx.kind}`}
                className={`animate-orks-banner inline-flex items-center gap-2 rounded-lg border px-3 py-1 backdrop-blur-xs ${meta.borderClass} ${meta.bgClass}`}
                style={{ boxShadow: `0 6px 22px rgba(0,0,0,0.86), ${meta.glow}` }}
              >
                <span className={`font-display text-xs font-black tracking-wide uppercase ${meta.titleClass}`}>
                  {meta.title}
                </span>
                <span className="h-3 w-px bg-white/25" />
                <span className={`font-pixel text-[10px] font-bold ${meta.subClass}`}>
                  {getSubline(fx)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);
ChaosFxOverlay.displayName = 'ChaosFxOverlay';
