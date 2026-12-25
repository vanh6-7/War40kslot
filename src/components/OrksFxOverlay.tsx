import React, { useEffect, useRef } from 'react';
import { ActiveOrksFx } from '../types/game';

interface OrksFxOverlayProps {
  fx: ActiveOrksFx | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'smoke' | 'casing' | 'scrap' | 'lockShard';
  angle: number;
  spin: number;
  gravity: number;
}

interface BulletHole {
  x: number;
  y: number;
  r: number;
  bornAt: number;
  isWaaagh: boolean;
  brokeLock: boolean;
}

function drawLightning(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number,
  color: string,
  width: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const off = (Math.random() - 0.5) * 2 * jitter * Math.sin(t * Math.PI);
    ctx.lineTo(x0 + dx * t + nx * off, y0 + dy * t + ny * off);
  }
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
}

export const OrksFxOverlay: React.FC<OrksFxOverlayProps> = React.memo(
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
      const measureCellCenter = (row: number, col: number, hostRect: DOMRect) => {
        const cellEl = parentGrid?.querySelector<HTMLElement>(`[data-grid-cell="${row}-${col}"]`);
        if (cellEl) {
          const r = cellEl.getBoundingClientRect();
          return {
            x: r.left - hostRect.left + r.width * 0.5,
            y: r.top - hostRect.top + r.height * 0.5,
          };
        }
        return {
          x: ((col + 0.5) / 5) * hostRect.width,
          y: ((row + 0.5) / 3) * hostRect.height,
        };
      };

      let width = 0;
      let height = 0;
      const cellMap = new Map<string, { x: number; y: number }>();

      const syncSize = () => {
        const rect = container.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cellMap.clear();
        if (fx.shots) {
          for (const s of fx.shots) {
            const k = `${s.row}-${s.col}`;
            if (!cellMap.has(k)) cellMap.set(k, measureCellCenter(s.row, s.col, rect));
          }
        }
      };

      syncSize();
      const observer = new ResizeObserver(syncSize);
      observer.observe(container);

      const shots = fx.shots ?? [];
      const shotCount = shots.length;
      const shotStepMs =
        fx.kind === 'dakka'
          ? isTurboMode
            ? Math.max(14, Math.floor(85 / Math.max(1, shotCount)))
            : fastMode
              ? Math.max(42, Math.floor(340 / Math.max(1, shotCount)))
              : Math.max(68, Math.floor(580 / Math.max(1, shotCount)))
          : 0;
      const totalDurationMs =
        fx.kind === 'dakka'
          ? isTurboMode
            ? shotCount * shotStepMs + 100
            : fastMode
              ? shotCount * shotStepMs + 240
              : Math.max(1180, shotCount * shotStepMs + 420)
          : fx.kind === 'misfire'
            ? isTurboMode
              ? 180
              : fastMode
                ? 560
                : 1180
            : isTurboMode
              ? 260
              : fastMode
                ? 760
                : 1180;

      const particles: FxParticle[] = [];
      const holes: BulletHole[] = [];
      const spawnedShot = new Array<boolean>(shotCount).fill(false);
      let misfireBurstDone = false;
      let waaaghBurstDone = false;

      const startAt = performance.now();
      let prevAt = startAt;
      let rafId = 0;

      const spawnImpact = (
        x: number,
        y: number,
        fromLeft: boolean,
        isWaaagh: boolean,
        brokeLock: boolean,
        nowMs: number,
      ) => {
        const ox = (Math.random() - 0.5) * 20;
        const oy = (Math.random() - 0.5) * 16;
        const ix = x + ox;
        const iy = y + oy;
        holes.push({ x: ix, y: iy, r: isWaaagh ? 7 : 5.5, bornAt: nowMs, isWaaagh, brokeLock });

        // Hot sparks flying outward
        const sparkN = isWaaagh ? 12 : 8;
        for (let i = 0; i < sparkN; i++) {
          const ang = (Math.PI * 2 * i) / sparkN + (Math.random() - 0.5) * 0.5;
          const spd = 95 + Math.random() * (isWaaagh ? 240 : 170);
          particles.push({
            x: ix,
            y: iy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 20,
            size: 2 + Math.random() * 2.5,
            life: 0,
            maxLife: 0.22 + Math.random() * 0.22,
            color: i % 3 === 0 ? '#FFFFFF' : isWaaagh && i % 2 === 0 ? '#A3E635' : '#FACC15',
            kind: 'spark',
            angle: ang,
            spin: 0,
            gravity: 160,
          });
        }

        // Ejected spinning brass shell casing from gun side
        const sideX = fromLeft ? 18 : width - 18;
        const sideY = Math.max(24, Math.min(height - 24, iy + (Math.random() - 0.5) * 40));
        particles.push({
          x: sideX,
          y: sideY,
          vx: (fromLeft ? 1 : -1) * (45 + Math.random() * 75),
          vy: -135 - Math.random() * 80,
          size: 5,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.2,
          color: '#FBBF24',
          kind: 'casing',
          angle: Math.random() * Math.PI,
          spin: (fromLeft ? 1 : -1) * (10 + Math.random() * 10),
          gravity: 540,
        });

        // Tiny cordite smoke puff
        particles.push({
          x: ix,
          y: iy,
          vx: (Math.random() - 0.5) * 28,
          vy: -26 - Math.random() * 24,
          size: 11 + Math.random() * 8,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.25,
          color: isWaaagh ? 'rgba(132, 204, 22, 0.55)' : 'rgba(214, 211, 209, 0.5)',
          kind: 'smoke',
          angle: 0,
          spin: 0,
          gravity: -18,
        });

        // Padlock shattered iron shards if shot broke a Boss Lock!
        if (brokeLock) {
          for (let k = 0; k < 14; k++) {
            const ang = (Math.PI * 2 * k) / 14 + (Math.random() - 0.5) * 0.35;
            const spd = 110 + Math.random() * 185;
            particles.push({
              x: ix,
              y: iy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 65,
              size: 4 + Math.random() * 4.5,
              life: 0,
              maxLife: 0.48 + Math.random() * 0.25,
              color: k % 3 === 0 ? '#FB7185' : k % 2 === 0 ? '#FDE047' : '#94A3B8',
              kind: 'lockShard',
              angle: Math.random() * Math.PI,
              spin: (Math.random() - 0.5) * 16,
              gravity: 420,
            });
          }
        }
      };

      const spawnMisfireBoom = () => {
        const cx = width * 0.5;
        const cy = height * 0.46;
        // Thick soot & smoke clouds
        for (let i = 0; i < 24; i++) {
          const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.4;
          const spd = 30 + Math.random() * 145;
          particles.push({
            x: cx + (Math.random() - 0.5) * 44,
            y: cy + (Math.random() - 0.5) * 28,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 42,
            size: 18 + Math.random() * 24,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.38,
            color:
              i % 4 === 0
                ? 'rgba(249, 115, 22, 0.7)'
                : i % 2 === 0
                  ? 'rgba(68, 64, 60, 0.78)'
                  : 'rgba(28, 25, 23, 0.85)',
            kind: 'smoke',
            angle: 0,
            spin: 0,
            gravity: -55,
          });
        }
        // Flying scrap nuts, bolts & jammed springs
        for (let i = 0; i < 20; i++) {
          const ang = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
          const spd = 120 + Math.random() * 210;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 95,
            size: 4 + Math.random() * 4.5,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.25,
            color: i % 3 === 0 ? '#F97316' : i % 2 === 0 ? '#A8A29E' : '#FACC15',
            kind: 'scrap',
            angle: Math.random() * Math.PI,
            spin: (Math.random() - 0.5) * 18,
            gravity: 480,
          });
        }
      };

      const spawnWaaaghStorm = () => {
        const cx = width * 0.5;
        const cy = height * 0.5;
        for (let i = 0; i < 36; i++) {
          const ang = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.28;
          const spd = 140 + Math.random() * 290;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 30,
            size: i % 3 === 0 ? 5.5 + Math.random() * 4 : 2.5 + Math.random() * 3,
            life: 0,
            maxLife: 0.52 + Math.random() * 0.35,
            color:
              i % 4 === 0
                ? '#FEF08A'
                : i % 2 === 0
                  ? '#A3E635'
                  : '#65A30D',
            kind: i % 3 === 0 ? 'scrap' : 'spark',
            angle: ang,
            spin: (Math.random() - 0.5) * 14,
            gravity: i % 3 === 0 ? 320 : 80,
          });
        }
      };

      const render = (now: number) => {
        const elapsedMs = now - startAt;
        const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));
        prevAt = now;
        const progress = Math.min(1, elapsedMs / Math.max(1, totalDurationMs));

        ctx.clearRect(0, 0, width, height);

        if (fx.kind === 'dakka') {
          const isWaaagh = Boolean(fx.isWaaaghActive);
          // Warm battlefield muzzle tint
          if (progress < 0.92) {
            ctx.fillStyle = isWaaagh
              ? `rgba(22, 46, 8, ${(0.22 * (1 - progress * 0.65)).toFixed(3)})`
              : `rgba(45, 28, 6, ${(0.18 * (1 - progress * 0.65)).toFixed(3)})`;
            ctx.fillRect(0, 0, width, height);
          }

          // Active tracer streaks + trigger impacts
          for (let i = 0; i < shotCount; i++) {
            const shot = shots[i];
            const hitTime = i * shotStepMs + 35;
            const target = cellMap.get(`${shot.row}-${shot.col}`);
            if (!target) continue;
            const fromLeft = i % 2 === 0;
            const gunX = fromLeft ? -12 : width + 12;
            const gunY = height * (0.2 + ((i * 37) % 60) / 100);

            if (!spawnedShot[i] && elapsedMs >= hitTime) {
              spawnedShot[i] = true;
              spawnImpact(target.x, target.y, fromLeft, shot.isWaaagh, shot.brokeLock, elapsedMs);
            }

            // Draw blazing tracer line for ~115ms around impact
            const delta = elapsedMs - hitTime;
            if (delta >= -70 && delta <= 95) {
              const alpha = delta < 0 ? 1 : Math.max(0, 1 - delta / 95);
              ctx.save();
              ctx.lineCap = 'round';
              // Outer glow
              ctx.strokeStyle = shot.isWaaagh
                ? `rgba(163, 230, 53, ${(alpha * 0.78).toFixed(3)})`
                : `rgba(249, 115, 22, ${(alpha * 0.72).toFixed(3)})`;
              ctx.lineWidth = shot.isWaaagh ? 8.5 : 6;
              ctx.shadowColor = shot.isWaaagh ? '#A3E635' : '#FACC15';
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.moveTo(gunX, gunY);
              ctx.lineTo(target.x, target.y);
              ctx.stroke();

              // White-hot tracer core
              ctx.strokeStyle = `rgba(255, 253, 230, ${alpha.toFixed(3)})`;
              ctx.lineWidth = shot.isWaaagh ? 3.2 : 2.2;
              ctx.beginPath();
              ctx.moveTo(gunX, gunY);
              ctx.lineTo(target.x, target.y);
              ctx.stroke();
              ctx.restore();

              // Side muzzle flash starburst
              const mx = fromLeft ? 8 : width - 8;
              ctx.save();
              const mg = ctx.createRadialGradient(mx, gunY, 2, mx, gunY, 28);
              mg.addColorStop(0, `rgba(255,255,255,${alpha.toFixed(3)})`);
              mg.addColorStop(0.45, shot.isWaaagh ? `rgba(190,242,100,${(alpha * 0.8).toFixed(3)})` : `rgba(250,204,21,${(alpha * 0.8).toFixed(3)})`);
              mg.addColorStop(1, 'rgba(249,115,22,0)');
              ctx.fillStyle = mg;
              ctx.beginPath();
              ctx.arc(mx, gunY, 28, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();

              // Occasional green lightning arc during WAAAGH! barrage
              if (shot.isWaaagh && delta >= 0 && delta <= 65) {
                drawLightning(ctx, gunX, gunY, target.x, target.y, 7, 14, '#BEF264', 2.2, alpha * 0.9);
              }
            }
          }

          // Bullet crater flares & crosshair marks
          for (const h of holes) {
            const age = Math.max(0, elapsedMs - h.bornAt);
            const flash = Math.max(0, 1 - age / 140);
            const fade = Math.max(0, 1 - age / 520);
            if (flash > 0.02) {
              const fg = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, 26 + (1 - flash) * 18);
              fg.addColorStop(0, `rgba(255,255,255,${(flash * 0.9).toFixed(3)})`);
              fg.addColorStop(0.45, h.brokeLock ? `rgba(251,113,133,${(flash * 0.8).toFixed(3)})` : h.isWaaagh ? `rgba(163,230,53,${(flash * 0.78).toFixed(3)})` : `rgba(250,204,21,${(flash * 0.75).toFixed(3)})`);
              fg.addColorStop(1, 'rgba(249,115,22,0)');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(h.x, h.y, 26 + (1 - flash) * 18, 0, Math.PI * 2);
              ctx.fill();
            }
            if (fade > 0.05) {
              ctx.save();
              ctx.globalAlpha = fade;
              ctx.fillStyle = '#0C0A09';
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = h.brokeLock ? '#FB7185' : h.isWaaagh ? '#A3E635' : '#FACC15';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (fx.kind === 'misfire') {
          const cx = width * 0.5;
          const cy = height * 0.46;
          const boomAtMs = isTurboMode ? 45 : fastMode ? 105 : 220;
          const flashEndMs = isTurboMode ? Math.min(totalDurationMs, 165) : fastMode ? 320 : 860;
          const sparkEndMs = isTurboMode ? Math.min(totalDurationMs, 150) : fastMode ? 280 : 760;

          if (!misfireBurstDone && elapsedMs >= boomAtMs) {
            misfireBurstDone = true;
            spawnMisfireBoom();
          }

          // Smoky dark vignette
          const vigA = 0.42 * (1 - progress * 0.55);
          const vg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(width, height) * 0.7);
          vg.addColorStop(0, 'rgba(249, 115, 22, 0.08)');
          vg.addColorStop(1, `rgba(12, 10, 9, ${vigA.toFixed(3)})`);
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, width, height);

          // Initial jam warning flicker -> backfire flash
          if (elapsedMs >= boomAtMs && elapsedMs <= flashEndMs) {
            const p = (elapsedMs - boomAtMs) / Math.max(1, flashEndMs - boomAtMs);
            const fg = ctx.createRadialGradient(cx, cy, 6, cx, cy, Math.min(width, height) * (0.42 + p * 0.4));
            fg.addColorStop(0, `rgba(255, 250, 220, ${(0.85 * (1 - p)).toFixed(3)})`);
            fg.addColorStop(0.4, `rgba(249, 115, 22, ${(0.72 * (1 - p)).toFixed(3)})`);
            fg.addColorStop(0.75, `rgba(127, 29, 29, ${(0.45 * (1 - p)).toFixed(3)})`);
            fg.addColorStop(1, 'rgba(28, 25, 23, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.min(width, height) * (0.42 + p * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }

          // Erratic orange spark arcs during jam rattle
          if (elapsedMs < sparkEndMs && Math.random() < 0.55) {
            const a = Math.random() * Math.PI * 2;
            const dist = 55 + Math.random() * 85;
            drawLightning(
              ctx,
              cx,
              cy,
              cx + Math.cos(a) * dist,
              cy + Math.sin(a) * dist,
              5,
              12,
              '#FDBA74',
              2.5,
              0.85,
            );
          }

          // Expanding smoky soot shockwave ring
          if (elapsedMs >= boomAtMs) {
            const rp = Math.min(1, (elapsedMs - boomAtMs) / Math.max(1, totalDurationMs - boomAtMs));
            ctx.save();
            ctx.strokeStyle = `rgba(249, 115, 22, ${(0.82 * (1 - rp)).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.2, 6 * (1 - rp));
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.arc(cx, cy, 24 + rp * Math.max(width, height) * 0.52, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        } else if (fx.kind === 'waaagh') {
          const cx = width * 0.5;
          const cy = height * 0.5;
          if (!waaaghBurstDone) {
            waaaghBurstDone = true;
            spawnWaaaghStorm();
          }

          // Electrified green-gold background surge
          const bgA = 0.34 * (1 - progress * 0.85);
          const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.72);
          bg.addColorStop(0, `rgba(254, 240, 138, ${(bgA * 1.1).toFixed(3)})`);
          bg.addColorStop(0.45, `rgba(132, 204, 22, ${(bgA * 0.9).toFixed(3)})`);
          bg.addColorStop(1, 'rgba(20, 40, 8, 0)');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, width, height);

          // Twin shockwave rings
          ctx.save();
          ctx.strokeStyle = `rgba(190, 242, 100, ${(0.95 * (1 - progress)).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.5, 8 * (1 - progress));
          ctx.beginPath();
          ctx.arc(cx, cy, 18 + Math.pow(progress, 0.7) * Math.max(width, height) * 0.72, 0, Math.PI * 2);
          ctx.stroke();

          const p2 = Math.min(1, progress * 1.25);
          ctx.strokeStyle = `rgba(250, 204, 21, ${(0.88 * (1 - p2)).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, 4.5 * (1 - p2));
          ctx.beginPath();
          ctx.arc(cx, cy, 10 + p2 * Math.max(width, height) * 0.58, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Diagonal jagged Ork WAAAGH! scrap lightning arcs
          if (progress < 0.78 && Math.random() < 0.65) {
            const x0 = Math.random() * width;
            const x1 = Math.random() * width;
            drawLightning(ctx, x0, 0, x1, height, 8, 22, '#D9F99D', 3.2, 1 - progress);
            drawLightning(ctx, 0, Math.random() * height, width, Math.random() * height, 8, 18, '#FACC15', 2.1, (1 - progress) * 0.85);
          }

          // Radial speed lines around border
          ctx.save();
          ctx.strokeStyle = `rgba(254, 240, 138, ${(0.55 * (1 - progress)).toFixed(3)})`;
          ctx.lineWidth = 2;
          const lines = 18;
          for (let i = 0; i < lines; i++) {
            const ang = (Math.PI * 2 * i) / lines + progress * 0.15;
            const r0 = Math.min(width, height) * (0.48 + (i % 3) * 0.08);
            const r1 = Math.max(width, height) * 0.85;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
            ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Update & draw all particles (sparks, shell casings, smoke, lock shards, scrap)
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) continue;
          const k = p.life / p.maxLife;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += p.gravity * dt;
          p.vx *= Math.pow(0.45, dt);
          p.angle += p.spin * dt;

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k * k);
          ctx.fillStyle = p.color;
          if (p.kind === 'smoke') {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.75 + k * 0.9), 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'casing') {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillRect(-p.size, -p.size * 0.36, p.size * 2, p.size * 0.72);
          } else if (p.kind === 'scrap' || p.kind === 'lockShard') {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.beginPath();
            ctx.moveTo(p.size, 0);
            ctx.lineTo(-p.size * 0.75, p.size * 0.85);
            ctx.lineTo(-p.size * 0.45, -p.size * 0.85);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - k * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (elapsedMs < totalDurationMs + 80) {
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

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl ${
          fx.kind === 'misfire' ? 'animate-orks-misfire-shake' : fx.kind === 'waaagh' ? 'animate-orks-waaagh-shake' : ''
        }`}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {fx.kind === 'dakka' && (
          <div className="absolute inset-x-0 top-1.5 flex justify-center px-2">
            <div
              key={`orks-dakka-banner-${fx.seq}`}
              className="animate-orks-banner inline-flex items-center gap-2 rounded-lg border border-yellow-400/90 bg-[#1B1707]/92 px-3 py-1 shadow-[0_6px_22px_rgba(0,0,0,0.85),0_0_20px_rgba(163,230,53,0.58)] backdrop-blur-xs"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-yellow-300" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="7" stroke="#A3E635" />
                <path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="#FACC15" strokeLinecap="round" />
                <circle cx="12" cy="12" r="2" fill="#FEF08A" stroke="none" />
              </svg>
              <span className="font-display text-xs font-black tracking-wide text-yellow-200 uppercase">
                {fx.isWaaaghActive ? 'WAAAGH! ×2 DAKKA' : 'DAKKA! DAKKA!'}
              </span>
              <span className="h-3 w-px bg-yellow-400/45" />
              <span className="font-pixel text-[10px] font-bold text-lime-300">
                {fx.shots?.length ?? 0} phát
                {(fx.locksBroken ?? 0) > 0 ? ` · Phá ${fx.locksBroken} Khóa!` : ''}
              </span>
            </div>
          </div>
        )}

        {fx.kind === 'misfire' && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center px-2">
            <div
              key={`orks-misfire-banner-${fx.seq}`}
              className="animate-orks-misfire-banner inline-flex flex-col items-center gap-0.5 rounded-xl border-2 border-orange-500 bg-[#1F0F09]/95 px-5 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.92),0_0_28px_rgba(249,115,22,0.72)]"
            >
              <span className="font-display text-base font-black tracking-wider text-orange-300 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                KẸT NÒNG!
              </span>
              <span className="font-pixel text-[10px] font-bold text-amber-200">
                {fx.hasPayout === false
                  ? 'Súng kẹt nòng bốc khói · không nhận bù WAAAGH!'
                  : 'Súng nổ ngược (-25% thưởng · +1 WAAAGH!)'}
              </span>
            </div>
          </div>
        )}

        {fx.kind === 'waaagh' && (
          <div className="absolute inset-0 flex items-center justify-center px-3">
            <div
              key={`orks-waaagh-banner-${fx.seq}`}
              className="animate-orks-waaagh-banner flex flex-col items-center gap-1 rounded-2xl border-2 border-yellow-300 bg-gradient-to-b from-[#1D2D0A]/96 via-[#141F07]/96 to-[#2A1806]/96 px-7 py-3 shadow-[0_14px_40px_rgba(0,0,0,0.92),0_0_40px_rgba(163,230,53,0.85)]"
            >
              <span className="font-display text-3xl sm:text-4xl font-black tracking-widest text-yellow-300 uppercase drop-shadow-[0_0_16px_rgba(163,230,53,0.9)]">
                WAAAGH!!!
              </span>
              <span className="font-pixel text-[11px] font-bold text-lime-200">
                {fx.waaaghDuration ?? 2} lượt · ×2 DAKKA · +{fx.freeSpins ?? 1} lượt miễn phí
              </span>
            </div>
          </div>
        )}
      </div>
    );
  },
);
OrksFxOverlay.displayName = 'OrksFxOverlay';
