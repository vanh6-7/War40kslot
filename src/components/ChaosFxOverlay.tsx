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
            ? 840
            : 650;

      const particles: Particle[] = [];
      const seeded = { done: false };
      const seedParticles = () => {
        if (seeded.done) return;
        seeded.done = true;
        const cx = width * 0.5;
        const cy = height * 0.5;
        if (fx.kind === 'khorne_bloodlust') {
          for (let i = 0; i < 34; i++) {
            const ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.3;
            const spd = 110 + Math.random() * 260;
            particles.push({
              x: cx + (Math.random() - 0.5) * 140,
              y: cy + (Math.random() - 0.5) * 70,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 35,
              size: 3 + Math.random() * 4.5,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.32,
              color: i % 3 === 0 ? '#FCA5A5' : i % 2 === 0 ? '#E11D48' : '#F59E0B',
              shape: i % 2 === 0 ? 'shard' : 'dot',
              angle: ang,
              spin: (Math.random() - 0.5) * 12,
              gravity: 280,
            });
          }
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
              maxLife: 0.52 + Math.random() * 0.35,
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
                maxLife: 0.48 + Math.random() * 0.32,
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
                maxLife: 0.46 + Math.random() * 0.3,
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
              maxLife: 0.5 + Math.random() * 0.28,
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
          // Brutal crimson Chainaxe criss-cross slashes + shaking blood-brass pulse
          const a = 1 - p * 0.72;
          ctx.fillStyle = `rgba(60, 6, 12, ${(0.36 * a).toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);

          const s1 = Math.min(1, p * 2.8);
          if (s1 > 0.02) {
            ctx.save();
            ctx.strokeStyle = `rgba(255, 228, 230, ${(0.95 * (1 - p)).toFixed(3)})`;
            ctx.shadowColor = '#E11D48';
            ctx.shadowBlur = 22;
            ctx.lineWidth = Math.max(2, 12 * (1 - p * 0.7));
            ctx.beginPath();
            ctx.moveTo(width * 0.08, height * 0.12);
            ctx.lineTo(width * (0.08 + 0.84 * s1), height * (0.12 + 0.76 * s1));
            ctx.stroke();
            ctx.restore();
          }
          const s2 = Math.min(1, Math.max(0, (p - 0.14) * 2.8));
          if (s2 > 0.02) {
            ctx.save();
            ctx.strokeStyle = `rgba(253, 224, 71, ${(0.9 * (1 - p)).toFixed(3)})`;
            ctx.shadowColor = '#F43F5E';
            ctx.shadowBlur = 20;
            ctx.lineWidth = Math.max(2, 10 * (1 - p * 0.7));
            ctx.beginPath();
            ctx.moveTo(width * 0.92, height * 0.12);
            ctx.lineTo(width * (0.92 - 0.84 * s2), height * (0.12 + 0.76 * s2));
            ctx.stroke();
            ctx.restore();
          }
          ctx.save();
          ctx.strokeStyle = `rgba(244, 63, 94, ${(0.88 * (1 - p)).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.5, 6 * (1 - p));
          ctx.beginPath();
          ctx.arc(cx, cy, 20 + Math.pow(p, 0.7) * Math.max(width, height) * 0.62, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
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

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl ${
          fx.kind === 'khorne_bloodlust' ? 'animate-orks-waaagh-shake' : ''
        }`}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {!fx.suppressBanner && (
          <div className="absolute inset-x-0 top-1.5 flex justify-center px-2">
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
          </div>
        )}
      </div>
    );
  },
);
ChaosFxOverlay.displayName = 'ChaosFxOverlay';
