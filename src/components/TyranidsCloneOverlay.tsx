import React, { useEffect, useMemo, useRef } from 'react';
import { SYMBOLS } from '../data/symbols';
import { ActiveTyranidsCloneFx } from '../types/game';

interface TyranidsCloneOverlayProps {
  fx: ActiveTyranidsCloneFx | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface SporeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spore' | 'shard' | 'drop';
  angle: number;
  spin: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function quadPoint(p0: Point, p1: Point, p2: Point, t: number): Point {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function computeControlPoint(p0: Point, p2: Point, seed: number, time: number, ampScale: number): Point {
  const mx = (p0.x + p2.x) * 0.5;
  const my = (p0.y + p2.y) * 0.5;
  const dx = p2.x - p0.x;
  const dy = p2.y - p0.y;
  const len = Math.max(24, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const bendDir = seed % 2 === 0 ? 1 : -1;
  const baseBend = Math.min(54, Math.max(20, len * 0.28)) * bendDir;
  const sway = Math.sin(time * 7.5 + seed * 1.9) * 10 * ampScale;
  return {
    x: mx + nx * (baseBend + sway),
    y: my + ny * (baseBend + sway),
  };
}

export const TyranidsCloneOverlay: React.FC<TyranidsCloneOverlayProps> = React.memo(
  ({ fx, fastMode = false, isTurboMode = false }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const uniqueMothers = useMemo(() => {
      if (!fx) return [];
      const seen = new Set<string>();
      const list: { row: number; col: number }[] = [];
      for (const link of fx.links) {
        const key = `${link.fromRow}-${link.fromCol}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ row: link.fromRow, col: link.fromCol });
        }
      }
      return list;
    }, [fx]);

    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!fx || !container || !canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const parentGrid = container.parentElement;
      const measureCellRect = (row: number, col: number, hostRect: DOMRect) => {
        const cellEl = parentGrid?.querySelector<HTMLElement>(`[data-grid-cell="${row}-${col}"]`);
        if (cellEl) {
          const r = cellEl.getBoundingClientRect();
          return {
            x: r.left - hostRect.left + r.width * 0.5,
            y: r.top - hostRect.top + r.height * 0.5,
            w: r.width,
            h: r.height,
          };
        }
        const cw = hostRect.width / 5;
        const ch = hostRect.height / 3;
        return {
          x: (col + 0.5) * cw,
          y: (row + 0.5) * ch,
          w: cw,
          h: ch,
        };
      };

      let width = 0;
      let height = 0;
      let dpr = 1;
      const cellCache = new Map<string, { x: number; y: number; w: number; h: number }>();

      const syncSize = () => {
        const rect = container.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cellCache.clear();
        for (const link of fx.links) {
          const mk = `${link.fromRow}-${link.fromCol}`;
          const tk = `${link.toRow}-${link.toCol}`;
          if (!cellCache.has(mk)) cellCache.set(mk, measureCellRect(link.fromRow, link.fromCol, rect));
          if (!cellCache.has(tk)) cellCache.set(tk, measureCellRect(link.toRow, link.toCol, rect));
        }
      };

      syncSize();
      const observer = new ResizeObserver(syncSize);
      observer.observe(container);

      const durationMs =
        fx.phase === 'charge'
          ? isTurboMode
            ? 85
            : fastMode
              ? 360
              : 740
          : isTurboMode
            ? 110
            : fastMode
              ? 440
              : 940;

      const particles: SporeParticle[] = [];
      if (fx.phase === 'resolve') {
        const palette = ['#F0ABFC', '#E879F9', '#C026D3', '#A3E635', '#D9F99D', '#FAF5FF'];
        for (let i = 0; i < fx.links.length; i++) {
          const link = fx.links[i];
          const target = cellCache.get(`${link.toRow}-${link.toCol}`);
          if (!target) continue;
          const burstCount = isTurboMode ? 12 : 24;
          for (let p = 0; p < burstCount; p++) {
            const ang = (Math.PI * 2 * p) / burstCount + (Math.random() - 0.5) * 0.45;
            const speed = 70 + Math.random() * 175;
            const roll = Math.random();
            particles.push({
              x: target.x + Math.cos(ang) * 8,
              y: target.y + Math.sin(ang) * 8,
              vx: Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed - 18,
              size: roll < 0.35 ? 3 + Math.random() * 4 : 2 + Math.random() * 3.5,
              life: 0,
              maxLife: 0.38 + Math.random() * 0.34,
              color: palette[Math.floor(Math.random() * palette.length)],
              kind: roll < 0.32 ? 'shard' : roll < 0.72 ? 'spore' : 'drop',
              angle: ang,
              spin: (Math.random() - 0.5) * 10,
            });
          }
        }
      }

      const startAt = performance.now();
      let prevAt = startAt;
      let rafId = 0;

      const drawFrame = (now: number) => {
        const elapsedMs = now - startAt;
        const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));
        prevAt = now;
        const progress = Math.min(1, elapsedMs / Math.max(1, durationMs));
        const timeSec = elapsedMs / 1000;

        ctx.clearRect(0, 0, width, height);

        // Subtle Hive-Mind bioluminescent vignette during active cloning
        const vignetteAlpha =
          fx.phase === 'charge'
            ? 0.34 * Math.min(1, progress * 3.2)
            : 0.3 * (1 - progress * 0.9);
        if (vignetteAlpha > 0.01) {
          const vg = ctx.createRadialGradient(
            width * 0.5,
            height * 0.5,
            Math.min(width, height) * 0.2,
            width * 0.5,
            height * 0.5,
            Math.max(width, height) * 0.68,
          );
          vg.addColorStop(0, 'rgba(30, 8, 38, 0)');
          vg.addColorStop(1, `rgba(26, 4, 34, ${vignetteAlpha.toFixed(3)})`);
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, width, height);
        }

        // 1. Mother Cell Bioluminescent Synapse Nodes
        for (let m = 0; m < uniqueMothers.length; m++) {
          const mc = cellCache.get(`${uniqueMothers[m].row}-${uniqueMothers[m].col}`);
          if (!mc) continue;
          const baseR = Math.min(mc.w, mc.h) * 0.42;
          const pulse = 0.5 + 0.5 * Math.sin(timeSec * 12 + m * 1.4);
          const alphaScale = fx.phase === 'charge' ? 0.95 : 1 - progress * 0.85;

          // Soft violet-magenta aura
          const mg = ctx.createRadialGradient(mc.x, mc.y, baseR * 0.12, mc.x, mc.y, baseR * 1.45);
          mg.addColorStop(0, `rgba(240, 171, 252, ${(0.34 * alphaScale).toFixed(3)})`);
          mg.addColorStop(0.55, `rgba(192, 38, 211, ${(0.24 * alphaScale).toFixed(3)})`);
          mg.addColorStop(1, 'rgba(192, 38, 211, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(mc.x, mc.y, baseR * 1.45, 0, Math.PI * 2);
          ctx.fill();

          // Concentric synaptic rings
          ctx.save();
          ctx.strokeStyle = `rgba(232, 121, 249, ${(0.88 * alphaScale).toFixed(3)})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(
            mc.x,
            mc.y,
            baseR * (fx.phase === 'resolve' ? 0.85 + easeOutCubic(progress) * 0.85 : 0.72 + pulse * 0.18),
            0,
            Math.PI * 2,
          );
          ctx.stroke();

          ctx.strokeStyle = `rgba(163, 230, 53, ${(0.72 * alphaScale).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 6]);
          ctx.lineDashOffset = -timeSec * 36;
          ctx.beginPath();
          ctx.arc(mc.x, mc.y, baseR * (0.94 + pulse * 0.12), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Living chitin filaments orbiting mother cell
          const clawCount = 6;
          ctx.save();
          ctx.strokeStyle = `rgba(245, 208, 254, ${(0.65 * alphaScale).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          for (let k = 0; k < clawCount; k++) {
            const ang = (Math.PI * 2 * k) / clawCount + timeSec * 1.1;
            const r0 = baseR * 0.68;
            const r1 = baseR * (1.02 + Math.sin(timeSec * 9 + k) * 0.14);
            ctx.beginPath();
            ctx.moveTo(mc.x + Math.cos(ang) * r0, mc.y + Math.sin(ang) * r0);
            ctx.quadraticCurveTo(
              mc.x + Math.cos(ang + 0.18) * ((r0 + r1) * 0.54),
              mc.y + Math.sin(ang + 0.18) * ((r0 + r1) * 0.54),
              mc.x + Math.cos(ang) * r1,
              mc.y + Math.sin(ang) * r1,
            );
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. Umbilical Bio-Tendrils (Double-Helix Hyphae) & Racing Gene-Spores
        for (let i = 0; i < fx.links.length; i++) {
          const link = fx.links[i];
          const from = cellCache.get(`${link.fromRow}-${link.fromCol}`);
          const to = cellCache.get(`${link.toRow}-${link.toCol}`);
          if (!from || !to) continue;

          const p0 = { x: from.x, y: from.y };
          const p2 = { x: to.x, y: to.y };
          const sameCell = Math.hypot(p2.x - p0.x, p2.y - p0.y) < 4;
          const cp = computeControlPoint(p0, p2, i + fx.seq, timeSec, fx.phase === 'charge' ? 1 : 0.4);

          if (!sameCell) {
            const growth =
              fx.phase === 'charge' ? easeOutCubic(Math.min(1, progress / 0.55)) : 1;
            const fadeOut = fx.phase === 'charge' ? 1 : Math.max(0, 1 - progress * 1.45);

            if (fadeOut > 0.02) {
              const segs = 28;
              const maxSeg = Math.max(2, Math.floor(segs * growth));

              const buildStrandPts = (helixAmp: number, phaseOffset: number): Point[] => {
                const pts: Point[] = [];
                for (let s = 0; s <= maxSeg; s++) {
                  const u = s / segs;
                  const pt = quadPoint(p0, cp, p2, u);
                  const eps = 0.02;
                  const next = quadPoint(p0, cp, p2, Math.min(1, u + eps));
                  const tdx = next.x - pt.x;
                  const tdy = next.y - pt.y;
                  const tlen = Math.max(0.001, Math.hypot(tdx, tdy));
                  const env = Math.sin(u * Math.PI);
                  const offset =
                    helixAmp * env * Math.sin(u * Math.PI * 3.5 - timeSec * 14 + phaseOffset);
                  pts.push({
                    x: pt.x + (-tdy / tlen) * offset,
                    y: pt.y + (tdx / tlen) * offset,
                  });
                }
                return pts;
              };

              const strokeCurve = (pts: Point[]) => {
                if (pts.length < 2) return;
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                for (let k = 1; k < pts.length; k++) {
                  ctx.lineTo(pts[k].x, pts[k].y);
                }
                ctx.stroke();
              };

              const corePts = buildStrandPts(3.5, i);
              const helixPts = buildStrandPts(7.5, i + Math.PI);

              ctx.save();
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';

              // Outer dark chitin sheath
              ctx.strokeStyle = `rgba(36, 6, 42, ${(0.88 * fadeOut).toFixed(3)})`;
              ctx.lineWidth = 9.5;
              strokeCurve(corePts);

              // Main glowing magenta bio-tendril
              ctx.shadowColor = '#E879F9';
              ctx.shadowBlur = fx.phase === 'resolve' ? 22 : 12;
              ctx.strokeStyle =
                fx.phase === 'resolve'
                  ? `rgba(250, 204, 255, ${(fadeOut).toFixed(3)})`
                  : `rgba(217, 70, 239, ${(0.92 * fadeOut).toFixed(3)})`;
              ctx.lineWidth = fx.phase === 'resolve' ? 5.5 : 4.6;
              strokeCurve(corePts);

              // Interwoven toxic-lime DNA helix strand
              ctx.shadowColor = '#A3E635';
              ctx.shadowBlur = 10;
              ctx.strokeStyle = `rgba(163, 230, 53, ${(0.86 * fadeOut).toFixed(3)})`;
              ctx.lineWidth = 2.4;
              strokeCurve(helixPts);

              // Inner synaptic white core
              ctx.shadowBlur = 0;
              ctx.strokeStyle = `rgba(253, 244, 255, ${(0.72 * fadeOut).toFixed(3)})`;
              ctx.lineWidth = 1.4;
              strokeCurve(corePts);
              ctx.restore();

              // Racing glowing gene-spore packets during charge
              if (fx.phase === 'charge') {
                for (let sp = 0; sp < 3; sp++) {
                  const sporeU = ((progress * 1.9 + sp * 0.28 + i * 0.11) % 1.0);
                  if (sporeU > growth) continue;
                  const pt = quadPoint(p0, cp, p2, sporeU);
                  ctx.save();
                  const sg = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 11);
                  sg.addColorStop(0, '#FFFFFF');
                  sg.addColorStop(0.35, sp % 2 === 0 ? '#D9F99D' : '#F5D0FE');
                  sg.addColorStop(1, 'rgba(192, 38, 211, 0)');
                  ctx.fillStyle = sg;
                  ctx.beginPath();
                  ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.restore();
                }
              }
            }
          }

          // 3. Target Cell Chrysalis Cocoon (charge) OR Hatch Shockwave Burst (resolve)
          const tRadius = Math.min(to.w, to.h) * 0.44;
          if (fx.phase === 'charge') {
            const wrap = easeOutCubic(Math.min(1, Math.max(0, (progress - 0.18) / 0.65)));
            const trembleX = Math.sin(timeSec * 46 + i * 2.1) * 1.8 * wrap;
            const trembleY = Math.cos(timeSec * 52 + i * 1.7) * 1.4 * wrap;
            const cx = to.x + trembleX;
            const cy = to.y + trembleY;

            // Translucent chrysalis glow wrapping cell
            ctx.save();
            const cg = ctx.createRadialGradient(cx, cy, tRadius * 0.18, cx, cy, tRadius * 1.25);
            cg.addColorStop(0, `rgba(217, 70, 239, ${(0.08 + 0.22 * wrap).toFixed(3)})`);
            cg.addColorStop(0.68, `rgba(163, 230, 53, ${(0.18 * wrap).toFixed(3)})`);
            cg.addColorStop(1, 'rgba(134, 25, 143, 0)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(cx, cy, tRadius * 1.25, 0, Math.PI * 2);
            ctx.fill();

            // Organic trembling spore-pod outline
            const lobes = 10;
            const podAlpha = 0.35 + 0.65 * wrap;
            ctx.strokeStyle = `rgba(190, 242, 100, ${podAlpha.toFixed(3)})`;
            ctx.lineWidth = 2.4;
            ctx.shadowColor = '#C026D3';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            for (let k = 0; k <= lobes * 4; k++) {
              const a = (Math.PI * 2 * k) / (lobes * 4);
              const wobble = 1 + Math.sin(a * 5 + timeSec * 14 + i) * 0.065;
              const rx = cx + Math.cos(a) * tRadius * (0.86 + 0.14 * wrap) * wobble;
              const ry = cy + Math.sin(a) * tRadius * (0.86 + 0.14 * wrap) * wobble;
              if (k === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.closePath();
            ctx.stroke();

            // Two orbiting mitosis preview nuclei spinning faster as hatch nears
            const orbitR = tRadius * (0.78 - 0.32 * wrap);
            for (let o = 0; o < 2; o++) {
              const oa = timeSec * (6 + wrap * 10) + o * Math.PI + i;
              const ox = cx + Math.cos(oa) * orbitR;
              const oy = cy + Math.sin(oa) * orbitR * 0.72;
              ctx.fillStyle = o === 0 ? '#E879F9' : '#BEF264';
              ctx.beginPath();
              ctx.arc(ox, oy, 3.5 + wrap * 2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          } else {
            // Hatch burst shockwaves & bioluminescent flash
            const flashAlpha = Math.max(0, 1 - progress * 2.6);
            if (flashAlpha > 0.01) {
              const fg = ctx.createRadialGradient(to.x, to.y, 4, to.x, to.y, tRadius * 1.4);
              fg.addColorStop(0, `rgba(255, 255, 255, ${(0.82 * flashAlpha).toFixed(3)})`);
              fg.addColorStop(0.45, `rgba(232, 121, 249, ${(0.62 * flashAlpha).toFixed(3)})`);
              fg.addColorStop(0.8, `rgba(163, 230, 53, ${(0.4 * flashAlpha).toFixed(3)})`);
              fg.addColorStop(1, 'rgba(163, 230, 53, 0)');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(to.x, to.y, tRadius * 1.4, 0, Math.PI * 2);
              ctx.fill();
            }

            // Outer magenta hatch ring
            const rOuter = tRadius * (0.38 + easeOutQuart(progress) * 1.45);
            ctx.save();
            ctx.strokeStyle = `rgba(232, 121, 249, ${(0.95 * (1 - progress)).toFixed(3)})`;
            ctx.lineWidth = Math.max(1, 5 * (1 - progress));
            ctx.beginPath();
            ctx.arc(to.x, to.y, rOuter, 0, Math.PI * 2);
            ctx.stroke();

            // Inner lime-acid hatch ring
            const innerP = Math.min(1, progress * 1.15);
            const rInner = tRadius * (0.24 + easeOutCubic(innerP) * 1.15);
            ctx.strokeStyle = `rgba(190, 242, 100, ${(0.9 * (1 - innerP)).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, 3.2 * (1 - innerP));
            ctx.beginPath();
            ctx.arc(to.x, to.y, rInner, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 4. Radial Chitin Shards & Glowing Spores (resolve burst)
        if (particles.length > 0) {
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.life += dt;
            if (p.life >= p.maxLife) continue;
            const k = p.life / p.maxLife;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= Math.pow(0.24, dt);
            p.vy = p.vy * Math.pow(0.28, dt) + 90 * dt;
            p.angle += p.spin * dt;

            const alpha = Math.max(0, 1 - k * k);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            if (p.kind === 'shard') {
              ctx.translate(p.x, p.y);
              ctx.rotate(p.angle);
              ctx.beginPath();
              ctx.moveTo(p.size * 1.6, 0);
              ctx.lineTo(-p.size, p.size * 0.72);
              ctx.lineTo(-p.size * 0.45, -p.size * 0.72);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.shadowColor = p.color;
              ctx.shadowBlur = 7;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * (1 - k * 0.4), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        if (elapsedMs < durationMs + 60) {
          rafId = requestAnimationFrame(drawFrame);
        }
      };

      rafId = requestAnimationFrame(drawFrame);
      return () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }, [fx, uniqueMothers, fastMode, isTurboMode]);

    if (!fx) return null;

    const targetName = SYMBOLS[fx.targetSymbol]?.shortName ?? fx.targetSymbol;
    const count = fx.links.length;

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl"
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* Bioluminescent Tyranids Hive-Mind Clone Banner */}
        <div className="absolute inset-x-0 top-1.5 flex justify-center px-2">
          <div
            key={`tyr-clone-banner-${fx.seq}-${fx.phase}`}
            className="animate-tyranids-banner inline-flex items-center gap-2 rounded-lg border border-fuchsia-400/85 bg-[#1B0622]/92 px-3 py-1 shadow-[0_6px_22px_rgba(0,0,0,0.85),0_0_22px_rgba(192,38,211,0.68),inset_0_0_12px_rgba(163,230,53,0.18)] backdrop-blur-xs"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 text-lime-300 drop-shadow-[0_0_6px_rgba(163,230,53,0.85)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="7" cy="12" r="3.4" stroke="#E879F9" />
              <circle cx="17" cy="12" r="3.4" stroke="#BEF264" />
              <path d="M9.8 10.2C11.3 8.8 12.7 8.8 14.2 10.2" stroke="#F5D0FE" />
              <path d="M9.8 13.8C11.3 15.2 12.7 15.2 14.2 13.8" stroke="#A3E635" />
            </svg>
            <span className="font-display text-xs font-extrabold tracking-wide text-fuchsia-200 uppercase">
              Nhân Bản Bầy Đàn
            </span>
            <span className="h-3 w-px bg-fuchsia-400/45" />
            <span className="font-pixel text-[10px] font-bold text-lime-300">
              {fx.phase === 'charge'
                ? `Truyền gen sang ${count} ô...`
                : `${count} ô → ${targetName}`}
            </span>
          </div>
        </div>
      </div>
    );
  },
);
TyranidsCloneOverlay.displayName = 'TyranidsCloneOverlay';
