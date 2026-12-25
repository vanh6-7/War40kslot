import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SYMBOLS } from '../data/symbols';
import {
  ActiveKnightColossusFx,
  BlightedCell,
  ColossusBlockState,
  MatchedPattern,
  SpinFxStage,
} from '../types/game';
import { SymbolSvg } from './SymbolIcons';

interface KnightColossusOverlayProps {
  block: ColossusBlockState | null;
  fx: ActiveKnightColossusFx | null;
  spinFxStage: SpinFxStage;
  activeMatch: MatchedPattern | null;
  blightedCells?: BlightedCell[];
  fastMode?: boolean;
  isTurboMode?: boolean;
}

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
  hostWidth: number;
  hostHeight: number;
}

interface Point {
  x: number;
  y: number;
}

interface ImpactParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'smoke' | 'sixShard' | 'thermal';
  gravity: number;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export const KnightColossusOverlay: React.FC<KnightColossusOverlayProps> = React.memo(
  ({
    block,
    fx,
    spinFxStage,
    activeMatch,
    blightedCells = [],
    fastMode = false,
    isTurboMode = false,
  }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [boxRect, setBoxRect] = useState<BoxRect | null>(null);
    const [cellCenters, setCellCenters] = useState<Record<string, Point>>({});

    // Measure exact 2x2 bounding box + all 15 cell centers relative to data-slot-grid via ResizeObserver
    useLayoutEffect(() => {
      const container = containerRef.current;
      if (!block || !container) {
        setBoxRect(null);
        return;
      }

      const measure = () => {
        const host = container.getBoundingClientRect();
        if (host.width <= 0 || host.height <= 0) return;
        const parentGrid = container.parentElement;
        const tlEl = parentGrid?.querySelector<HTMLElement>(
          `[data-grid-cell="${block.row}-${block.col}"]`
        );
        const brEl = parentGrid?.querySelector<HTMLElement>(
          `[data-grid-cell="${block.row + 1}-${block.col + 1}"]`
        );

        let nextRect: BoxRect;
        if (tlEl && brEl) {
          const tl = tlEl.getBoundingClientRect();
          const br = brEl.getBoundingClientRect();
          nextRect = {
            left: tl.left - host.left,
            top: tl.top - host.top,
            width: br.right - tl.left,
            height: br.bottom - tl.top,
            hostWidth: host.width,
            hostHeight: host.height,
          };
        } else {
          const cellW = host.width / 5;
          const cellH = host.height / 3;
          nextRect = {
            left: block.col * cellW,
            top: block.row * cellH,
            width: cellW * 2,
            height: cellH * 2,
            hostWidth: host.width,
            hostHeight: host.height,
          };
        }
        setBoxRect(nextRect);

        const centers: Record<string, Point> = {};
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 5; c++) {
            const el = parentGrid?.querySelector<HTMLElement>(
              `[data-grid-cell="${r}-${c}"]`
            );
            if (el) {
              const cr = el.getBoundingClientRect();
              centers[`${r}-${c}`] = {
                x: cr.left - host.left + cr.width * 0.5,
                y: cr.top - host.top + cr.height * 0.5,
              };
            } else {
              centers[`${r}-${c}`] = {
                x: ((c + 0.5) / 5) * host.width,
                y: ((r + 0.5) / 3) * host.height,
              };
            }
          }
        }
        setCellCenters(centers);
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(container);
      if (container.parentElement) {
        observer.observe(container.parentElement);
      }
      window.addEventListener('resize', measure);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', measure);
      };
    }, [block]);

    // Beat 3 Canvas FX: Shockwave rings + steel sparks + dust smoke + 666 crush burst + thermal beam
    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!fx || !block || !boxRect || !container || !canvas) return;
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, boxRect.hostWidth);
      const height = Math.max(1, boxRect.hostHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = boxRect.left + boxRect.width * 0.5;
      const cy = boxRect.top + boxRect.height * 0.5;
      const totalDurationMs = isTurboMode
        ? 185
        : fastMode
          ? Math.max(440, fx.durationMs)
          : Math.max(1100, fx.durationMs);
      const impactAtMs = Math.round(totalDurationMs * 0.38);

      const particles: ImpactParticle[] = [];
      const rings: ShockRing[] = [];
      let impactSpawned = false;

      const spawnImpactBurst = () => {
        const baseMaxR = Math.max(boxRect.width, boxRect.height) * 0.92;
        rings.push({
          x: cx,
          y: cy,
          r: boxRect.width * 0.25,
          maxR: baseMaxR * 1.18,
          life: 0,
          maxLife: isTurboMode ? 0.14 : fastMode ? 0.28 : 0.48,
          color: '#F59E0B',
          lineWidth: 4.5,
        });
        rings.push({
          x: cx,
          y: cy,
          r: boxRect.width * 0.18,
          maxR: baseMaxR * 0.92,
          life: 0,
          maxLife: isTurboMode ? 0.12 : fastMode ? 0.24 : 0.42,
          color: block.isCanisRex ? '#38BDF8' : '#EF4444',
          lineWidth: 2.8,
        });

        // Steel sparks & gray dust ejecting out from the 4 edges of the 2x2 frame
        const sparkCount = isTurboMode ? 12 : fastMode ? 22 : 34;
        for (let i = 0; i < sparkCount; i++) {
          const edge = i % 4;
          let sx = cx;
          let sy = cy;
          let baseAngle = 0;
          if (edge === 0) {
            sx = boxRect.left + Math.random() * boxRect.width;
            sy = boxRect.top;
            baseAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
          } else if (edge === 1) {
            sx = boxRect.left + boxRect.width;
            sy = boxRect.top + Math.random() * boxRect.height;
            baseAngle = (Math.random() - 0.5) * 0.9;
          } else if (edge === 2) {
            sx = boxRect.left + Math.random() * boxRect.width;
            sy = boxRect.top + boxRect.height;
            baseAngle = Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
          } else {
            sx = boxRect.left;
            sy = boxRect.top + Math.random() * boxRect.height;
            baseAngle = Math.PI + (Math.random() - 0.5) * 0.9;
          }
          const speed = 110 + Math.random() * 220;
          particles.push({
            x: sx,
            y: sy,
            vx: Math.cos(baseAngle) * speed,
            vy: Math.sin(baseAngle) * speed - 20,
            size: 2.2 + Math.random() * 2.8,
            life: 0,
            maxLife: (isTurboMode ? 0.16 : fastMode ? 0.28 : 0.48) + Math.random() * 0.18,
            color:
              i % 4 === 0
                ? '#FEF08A'
                : i % 3 === 0
                  ? '#F59E0B'
                  : i % 2 === 0
                    ? '#38BDF8'
                    : '#E2E8F0',
            kind: 'spark',
            gravity: 240,
          });
        }

        const smokeCount = isTurboMode ? 6 : 14;
        for (let i = 0; i < smokeCount; i++) {
          const ang = (Math.PI * 2 * i) / smokeCount + (Math.random() - 0.5) * 0.3;
          const spd = 45 + Math.random() * 75;
          particles.push({
            x: cx + Math.cos(ang) * (boxRect.width * 0.45),
            y: cy + Math.sin(ang) * (boxRect.height * 0.45),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 15,
            size: 10 + Math.random() * 10,
            life: 0,
            maxLife: isTurboMode ? 0.18 : fastMode ? 0.35 : 0.62,
            color: 'rgba(168, 162, 158, 0.42)',
            kind: 'smoke',
            gravity: -16,
          });
        }

        // Crushed 666 crimson-violet shard burst
        for (const sixCell of block.crushedSixCells) {
          const pt = cellCenters[`${sixCell.row}-${sixCell.col}`] ?? { x: cx, y: cy };
          const shardCount = isTurboMode ? 8 : 16;
          for (let k = 0; k < shardCount; k++) {
            const ang = (Math.PI * 2 * k) / shardCount + (Math.random() - 0.5) * 0.35;
            const spd = 115 + Math.random() * 195;
            particles.push({
              x: pt.x,
              y: pt.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 45,
              size: 3.5 + Math.random() * 3.5,
              life: 0,
              maxLife: isTurboMode ? 0.18 : fastMode ? 0.34 : 0.56,
              color: k % 3 === 0 ? '#F43F5E' : k % 2 === 0 ? '#A855F7' : '#FDE047',
              kind: 'sixShard',
              gravity: 280,
            });
          }
        }

        // Thermal Cannon melta burst on converted adjacent cell
        if (block.thermalConvertedCell) {
          const tc = block.thermalConvertedCell;
          const pt = cellCenters[`${tc.row}-${tc.col}`];
          if (pt) {
            for (let k = 0; k < 14; k++) {
              const ang = (Math.PI * 2 * k) / 14;
              const spd = 70 + Math.random() * 120;
              particles.push({
                x: pt.x,
                y: pt.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 3 + Math.random() * 2.5,
                life: 0,
                maxLife: isTurboMode ? 0.16 : 0.42,
                color: k % 2 === 0 ? '#FB923C' : '#FDE047',
                kind: 'thermal',
                gravity: 60,
              });
            }
          }
        }
      };

      const startAt = performance.now();
      let prevAt = startAt;
      let rafId = 0;

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));
        prevAt = now;
        const elapsed = now - startAt;

        ctx.clearRect(0, 0, width, height);

        if (!impactSpawned && elapsed >= impactAtMs) {
          impactSpawned = true;
          spawnImpactBurst();
        }

        // Draw thermal melta beam briefly right after impact
        if (impactSpawned && block.thermalConvertedCell) {
          const beamAge = elapsed - impactAtMs;
          const beamMax = isTurboMode ? 100 : 280;
          if (beamAge >= 0 && beamAge < beamMax) {
            const pt = cellCenters[`${block.thermalConvertedCell.row}-${block.thermalConvertedCell.col}`];
            if (pt) {
              const alpha = 1 - beamAge / beamMax;
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.strokeStyle = '#FB923C';
              ctx.lineWidth = 6 * alpha + 1.5;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(pt.x, pt.y);
              ctx.stroke();
              ctx.strokeStyle = '#FEF08A';
              ctx.lineWidth = 2.2 * alpha + 0.8;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(pt.x, pt.y);
              ctx.stroke();
              ctx.restore();
            }
          }
        }

        // Update & draw shockwave rings
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i];
          rg.life += dt;
          if (rg.life >= rg.maxLife) {
            rings.splice(i, 1);
            continue;
          }
          const t = rg.life / rg.maxLife;
          const ease = 1 - Math.pow(1 - t, 3);
          const curR = rg.r + (rg.maxR - rg.r) * ease;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - t);
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = rg.lineWidth * (1 - t * 0.65);
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, curR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Update & draw particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const t = p.life / p.maxLife;
          const alpha = 1 - t;

          ctx.save();
          ctx.globalAlpha = alpha;
          if (p.kind === 'smoke') {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.7 + t * 0.9), 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'sixShard') {
            ctx.fillStyle = p.color;
            ctx.translate(p.x, p.y);
            ctx.rotate(t * 7);
            ctx.fillRect(-p.size * 0.6, -p.size * 0.6, p.size * 1.2, p.size * 1.2);
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (elapsed < totalDurationMs + 220 || particles.length > 0 || rings.length > 0) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, width, height);
        }
      };

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, width, height);
      };
    }, [fx?.seq, block, boxRect, cellCenters, fastMode, isTurboMode]);

    // Determine if Nurgle Blighted Cells exist beneath the 4 colossus cells
    const nurgleUnderneath = useMemo(() => {
      if (!block || blightedCells.length === 0) return { count: 0, maxStack: 0 };
      let count = 0;
      let maxStack = 0;
      for (const bc of blightedCells) {
        if (
          bc.row >= block.row &&
          bc.row <= block.row + 1 &&
          bc.col >= block.col &&
          bc.col <= block.col + 1
        ) {
          count += 1;
          if (bc.stacks > maxStack) maxStack = bc.stacks;
        }
      }
      return { count, maxStack };
    }, [block, blightedCells]);

    // External matched cells for Act 3 scoring energy beams
    const isScoringResonance =
      spinFxStage === 'scoring' && Boolean(activeMatch?.isColossusBoosted);

    const externalMatchPoints = useMemo(() => {
      if (!block || !isScoringResonance || !activeMatch) return [];
      const pts: Point[] = [];
      for (const cell of activeMatch.cells) {
        const inside2x2 =
          cell.row >= block.row &&
          cell.row <= block.row + 1 &&
          cell.col >= block.col &&
          cell.col <= block.col + 1;
        if (!inside2x2) {
          const pt = cellCenters[`${cell.row}-${cell.col}`];
          if (pt) pts.push(pt);
        }
      }
      return pts;
    }, [block, isScoringResonance, activeMatch, cellCenters]);

    if (!block) return null;

    const isDropping = spinFxStage === 'knight_colossus_drop' || fx?.phase === 'dropping';
    const animDurMs = fx
      ? isTurboMode
        ? 155
        : fastMode
          ? Math.max(380, fx.durationMs)
          : Math.max(1050, fx.durationMs)
      : 0;
    const symDef = SYMBOLS[block.symbolId];
    const bonusPct = Math.round(block.bonusMult * 100);
    const beamColor = block.isCanisRex ? '#38BDF8' : '#F59E0B';
    const centerX = boxRect ? boxRect.left + boxRect.width * 0.5 : 0;
    const centerY = boxRect ? boxRect.top + boxRect.height * 0.5 : 0;

    return (
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        aria-hidden="true"
      >
        {/* Lightweight shockwave / steel sparks / 666 shard canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full z-30"
        />

        {/* Act 3 Scoring Resonance: SVG energy beams from 2x2 center to external matched cells */}
        {boxRect && isScoringResonance && externalMatchPoints.length > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full z-[25] overflow-visible"
            viewBox={`0 0 ${boxRect.hostWidth} ${boxRect.hostHeight}`}
          >
            {externalMatchPoints.map((pt, idx) => (
              <g key={idx}>
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={pt.x}
                  y2={pt.y}
                  stroke={beamColor}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeOpacity="0.45"
                  className="knight-colossus-beam"
                />
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={pt.x}
                  y2={pt.y}
                  stroke="#FEF9C3"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                  className="knight-colossus-beam"
                />
                <circle cx={pt.x} cy={pt.y} r="5" fill={beamColor} fillOpacity="0.85" />
              </g>
            ))}
          </svg>
        )}

        {/* Top-edge compact drop banner (never covers 2x2 icon) */}
        {isDropping && (
          <div className="pointer-events-none absolute inset-x-0 top-1.5 z-40 flex justify-center px-2">
            <div className="knight-colossus-banner inline-flex items-center gap-2 rounded-lg border border-amber-400/80 bg-[#1B1008]/95 px-3 py-1 shadow-lg">
              <span className="font-pixel text-[10px] tracking-wider text-amber-300">
                {block.isCanisRex ? 'CANIS REX · GIÁNG LÂM' : 'KỴ SĨ GIÁNG LÂM'}
              </span>
              <span className="text-[11px] font-bold text-stone-100">
                2×2 {symDef?.shortName ?? block.symbolId}
              </span>
              <span className="rounded bg-amber-500/25 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-amber-200 border border-amber-400/45">
                +{bonusPct}% TITAN
              </span>
              {block.brokenLockCells.length > 0 && (
                <span className="rounded bg-rose-600/35 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                  PHÁ {block.brokenLockCells.length} XIỀNG
                </span>
              )}
              {block.crushedSixCells.length > 0 && (
                <span className="rounded bg-purple-700/45 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                  NGHIỀN {block.crushedSixCells.length} SAO
                </span>
              )}
            </div>
          </div>
        )}

        {/* Pixel-perfect 2×2 Colossus Frame */}
        {boxRect && (
          <div
            key={fx ? `knight-drop-${fx.seq}` : `knight-lock-${block.row}-${block.col}-${block.symbolId}`}
            style={
              {
                left: `${boxRect.left}px`,
                top: `${boxRect.top}px`,
                width: `${boxRect.width}px`,
                height: `${boxRect.height}px`,
                ['--knight-dur' as string]: `${animDurMs}ms`,
              } as React.CSSProperties
            }
            className="absolute z-20"
          >
            {/* Beat 1: Growing Imperial Knight Drop Shadow */}
            {isDropping && (
              <div className="knight-colossus-shadow pointer-events-none absolute inset-1 rounded-xl bg-black/80" />
            )}

            {/* Beat 1: 4 Gold-Red L-Shaped Targeting Brackets */}
            {isDropping && (
              <div className="knight-colossus-brackets pointer-events-none absolute -inset-1 z-30">
                <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-amber-400" />
                <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-amber-400" />
                <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-red-500" />
                <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-red-500" />
              </div>
            )}

            {/* Act 3 Scoring Resonance Chip above top edge of 2×2 */}
            {isScoringResonance && (
              <div className="knight-colossus-chip pointer-events-none absolute -top-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md border border-amber-300/90 bg-[#1B1007]/95 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-amber-200">
                +{bonusPct}% TITAN
              </div>
            )}

            {/* Main 2×2 Armored Titan Plate (GPU transform/opacity only) */}
            <div
              className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border-2 ${
                block.isCanisRex
                  ? 'border-sky-300/90 bg-gradient-to-br from-[#1B130A]/94 via-[#120D09]/95 to-[#0D1A26]/94'
                  : 'border-amber-400/90 bg-gradient-to-br from-[#1E1309]/94 via-[#120C08]/95 to-[#210D0C]/94'
              } ${
                isDropping
                  ? 'knight-colossus-slam'
                  : isScoringResonance
                    ? 'knight-colossus-scoring-pulse'
                    : 'knight-colossus-settled'
              }`}
            >
              {/* Inner House Terryn crimson / Ion cyan trim */}
              <div
                className={`pointer-events-none absolute inset-[3px] rounded-[9px] border ${
                  block.isCanisRex ? 'border-amber-400/60' : 'border-red-500/55'
                }`}
              />

              {/* Subtle Knight armor diagonal plating watermark */}
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(135deg, rgba(245,158,11,0.18) 0px, rgba(245,158,11,0.18) 2px, transparent 2px, transparent 14px)',
                }}
              />

              {/* Diagonal golden sheen sweep on lock-in */}
              {isDropping && (
                <div className="knight-colossus-sheen pointer-events-none absolute -inset-y-6 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-amber-200/55 to-transparent" />
              )}

              {/* Beat 2 Hitstop Flash (~50ms at impact) */}
              {isDropping && (
                <div className="knight-colossus-flash pointer-events-none absolute inset-0 bg-amber-100" />
              )}

              {/* 4 Brass-Steel Corner Rivets */}
              <span className="pointer-events-none absolute left-1.5 top-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-200 to-amber-600" />
              <span className="pointer-events-none absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-200 to-amber-600" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-200 to-amber-600" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-200 to-amber-600" />

              {/* Center Oversized Clear Symbol Icon */}
              <div className="relative z-10 flex flex-col items-center justify-center">
                <SymbolSvg
                  symbolId={block.symbolId}
                  className="h-16 w-16 sm:h-20 sm:w-20 drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
                />
              </div>

              {/* Bottom-left compact 2×2 / TITAN badge */}
              <div className="pointer-events-none absolute bottom-1.5 left-4 z-10 flex items-center gap-1 rounded border border-amber-400/60 bg-black/75 px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold tracking-wide text-amber-200">
                <span>2×2</span>
                <span className="text-amber-500">/</span>
                <span className={block.isCanisRex ? 'text-sky-300' : 'text-red-300'}>
                  {block.isCanisRex ? 'CANIS' : 'TITAN'}
                </span>
              </div>

              {/* Bottom-right Resonance Bonus mini badge */}
              <div className="pointer-events-none absolute bottom-1.5 right-4 z-10 rounded border border-amber-500/45 bg-amber-950/85 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-amber-200">
                +{bonusPct}%
              </div>

              {/* Top-right Nurgle Blighted Spore indicator (so players know blight underneath is still active!) */}
              {nurgleUnderneath.count > 0 && (
                <div
                  className="pointer-events-none absolute right-4 top-1.5 z-10 flex items-center gap-1 rounded border border-lime-400/75 bg-lime-950/90 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-lime-200"
                  title={`Dịch hạch Nurgle vẫn hoạt động dưới ${nurgleUnderneath.count} ô Kỵ Sĩ (tối đa tầng ${nurgleUnderneath.maxStack})`}
                >
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-lime-400" />
                  <span>☣×{nurgleUnderneath.count} (T{nurgleUnderneath.maxStack})</span>
                </div>
              )}

              {/* Top-left Crushed 666 badge during drop */}
              {isDropping && block.crushedSixCells.length > 0 && (
                <div className="pointer-events-none absolute left-4 top-1.5 z-10 rounded border border-fuchsia-400/80 bg-purple-950/90 px-1.5 py-0.5 font-pixel text-[8px] text-fuchsia-200">
                  NGHIỀN SAO!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);

KnightColossusOverlay.displayName = 'KnightColossusOverlay';
