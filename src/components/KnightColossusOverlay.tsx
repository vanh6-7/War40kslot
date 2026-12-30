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
import { toStageRect } from '../utils/viewportScale';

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
  coreColor?: string;
  kind: 'spark' | 'smoke' | 'sixShard' | 'thermal' | 'chainShard' | 'ember';
  gravity: number;
  drag: number;
  rot: number;
  vRot: number;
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
  dashed?: boolean;
}

interface GroundFissure {
  points: Point[];
  branches: Point[][];
  maxLife: number;
  life: number;
  width: number;
}

interface ChainswordSlash {
  x: number;
  y: number;
  angle: number;
  length: number;
  life: number;
  maxLife: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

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

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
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
        const host = toStageRect(container.getBoundingClientRect());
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
          const tl = toStageRect(tlEl.getBoundingClientRect());
          const br = toStageRect(brEl.getBoundingClientRect());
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
              const cr = toStageRect(el.getBoundingClientRect());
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

    // High-Detail 60fps Canvas FX:
    // Beat 1: Mechanicus Auspex HUD + Retro-Thruster Plasma Plumes + Hazard Perimeter
    // Beat 2: Seismic Ferrocrete Fissures + Ion Shield Hex Lattice + Multi-Stage Shockwaves
    //         + Velocity-Streaked Molten Sparks + Corner Hydraulic Steam + Lock Shatter / Chainsword + Thermal Melta Lance
    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!fx || !block || !boxRect || !container || !canvas) return;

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
      const isCanis = Boolean(block.isCanisRex);
      const primaryHex = isCanis ? '#38BDF8' : '#F59E0B';
      const secondaryHex = isCanis ? '#FCD34D' : '#EF4444';
      const coreHex = isCanis ? '#E0F2FE' : '#FEF9C3';

      const totalDurationMs = isTurboMode
        ? 195
        : fastMode
          ? Math.max(460, fx.durationMs)
          : Math.max(1180, fx.durationMs);
      const impactAtMs = Math.round(totalDurationMs * 0.36);

      const rng = mulberry32(fx.seq * 7919 + block.row * 31 + block.col * 17);
      const particles: ImpactParticle[] = [];
      const rings: ShockRing[] = [];
      const fissures: GroundFissure[] = [];
      const slashes: ChainswordSlash[] = [];
      let impactSpawned = false;
      let descentSparkAccum = 0;

      // Precompute hexagonal Ion Shield lattice centers covering the 2x2 footprint
      const hexR = Math.max(13, Math.min(boxRect.width, boxRect.height) * 0.115);
      const hexCenters: { x: number; y: number; distNorm: number }[] = [];
      const stepX = hexR * 1.54;
      const stepY = hexR * Math.sqrt(3);
      const maxHexDist = Math.hypot(boxRect.width * 0.58, boxRect.height * 0.58);
      for (let gx = boxRect.left - hexR; gx <= boxRect.left + boxRect.width + hexR; gx += stepX) {
        const colIdx = Math.round((gx - boxRect.left) / stepX);
        const yOff = (colIdx & 1) * (stepY * 0.5);
        for (let gy = boxRect.top - hexR + yOff; gy <= boxRect.top + boxRect.height + hexR; gy += stepY) {
          const d = Math.hypot(gx - cx, gy - cy);
          if (d <= maxHexDist) {
            hexCenters.push({ x: gx, y: gy, distNorm: d / maxHexDist });
          }
        }
      }

      const spawnFissures = () => {
        const count = isTurboMode ? 6 : fastMode ? 9 : 12;
        for (let i = 0; i < count; i++) {
          const baseAng = (Math.PI * 2 * i) / count + (rng() - 0.5) * 0.28;
          // Start right along the perimeter of the 2x2 armor plate
          const cosA = Math.cos(baseAng);
          const sinA = Math.sin(baseAng);
          const edgeScaleX = Math.abs(cosA) > 0.001 ? (boxRect.width * 0.48) / Math.abs(cosA) : 9999;
          const edgeScaleY = Math.abs(sinA) > 0.001 ? (boxRect.height * 0.48) / Math.abs(sinA) : 9999;
          const startDist = Math.min(edgeScaleX, edgeScaleY) * 0.92;
          const sx = cx + cosA * startDist;
          const sy = cy + sinA * startDist;

          const segs = 4 + Math.floor(rng() * 3);
          const totalLen = (34 + rng() * 58) * (isTurboMode ? 0.72 : 1);
          const pts: Point[] = [{ x: sx, y: sy }];
          let curX = sx;
          let curY = sy;
          let curAng = baseAng;

          const branches: Point[][] = [];
          for (let s = 1; s <= segs; s++) {
            curAng += (rng() - 0.5) * 0.52;
            const segLen = (totalLen / segs) * (0.78 + rng() * 0.44);
            curX += Math.cos(curAng) * segLen;
            curY += Math.sin(curAng) * segLen;
            pts.push({ x: curX, y: curY });

            if (s >= 2 && s < segs && rng() < 0.65) {
              const bAng = curAng + (rng() < 0.5 ? -1 : 1) * (0.45 + rng() * 0.45);
              const bLen = segLen * (0.75 + rng() * 0.6);
              branches.push([
                { x: curX, y: curY },
                {
                  x: curX + Math.cos(bAng) * bLen,
                  y: curY + Math.sin(bAng) * bLen,
                },
              ]);
            }
          }

          fissures.push({
            points: pts,
            branches,
            life: 0,
            maxLife: isTurboMode ? 0.22 : fastMode ? 0.52 : 0.78,
            width: 1.6 + rng() * 1.4,
          });
        }
      };

      const spawnImpactBurst = () => {
        spawnFissures();

        const baseMaxR = Math.max(boxRect.width, boxRect.height) * 0.96;
        // Ring 1: White-hot blinding core shockwave
        rings.push({
          x: cx,
          y: cy,
          r: boxRect.width * 0.16,
          maxR: baseMaxR * 0.98,
          life: 0,
          maxLife: isTurboMode ? 0.12 : fastMode ? 0.24 : 0.36,
          color: coreHex,
          lineWidth: 5.5,
        });
        // Ring 2: Wide tectonic gold / Canis ion pressure wave
        rings.push({
          x: cx,
          y: cy,
          r: boxRect.width * 0.26,
          maxR: baseMaxR * 1.32,
          life: 0,
          maxLife: isTurboMode ? 0.16 : fastMode ? 0.37 : 0.56,
          color: primaryHex,
          lineWidth: 4.2,
        });
        // Ring 3: Secondary crimson / gold dashed harmonic wave
        rings.push({
          x: cx,
          y: cy,
          r: boxRect.width * 0.2,
          maxR: baseMaxR * 1.12,
          life: 0,
          maxLife: isTurboMode ? 0.14 : fastMode ? 0.32 : 0.48,
          color: secondaryHex,
          lineWidth: 2.6,
          dashed: true,
        });

        // Directional velocity-streaked molten steel sparks ejecting from all 4 edges
        const sparkCount = isTurboMode ? 18 : fastMode ? 32 : 52;
        for (let i = 0; i < sparkCount; i++) {
          const edge = i % 4;
          let sx = cx;
          let sy = cy;
          let baseAngle = 0;
          if (edge === 0) {
            sx = boxRect.left + rng() * boxRect.width;
            sy = boxRect.top;
            baseAngle = -Math.PI * 0.5 + (rng() - 0.5) * 0.95;
          } else if (edge === 1) {
            sx = boxRect.left + boxRect.width;
            sy = boxRect.top + rng() * boxRect.height;
            baseAngle = (rng() - 0.5) * 0.95;
          } else if (edge === 2) {
            sx = boxRect.left + rng() * boxRect.width;
            sy = boxRect.top + boxRect.height;
            baseAngle = Math.PI * 0.5 + (rng() - 0.5) * 0.95;
          } else {
            sx = boxRect.left;
            sy = boxRect.top + rng() * boxRect.height;
            baseAngle = Math.PI + (rng() - 0.5) * 0.95;
          }
          const speed = 150 + rng() * 290;
          particles.push({
            x: sx,
            y: sy,
            vx: Math.cos(baseAngle) * speed,
            vy: Math.sin(baseAngle) * speed - 25,
            size: 1.8 + rng() * 2.4,
            life: 0,
            maxLife: (isTurboMode ? 0.16 : fastMode ? 0.35 : 0.52) + rng() * 0.2,
            color:
              i % 5 === 0
                ? coreHex
                : i % 3 === 0
                  ? primaryHex
                  : i % 2 === 0
                    ? secondaryHex
                    : '#F8FAFC',
            coreColor: '#FFFFFF',
            kind: 'spark',
            gravity: 290,
            drag: 0.965,
            rot: 0,
            vRot: 0,
          });
        }

        // Pressurized hydraulic steam & ferrocrete dust jets venting from the 4 Titan corners
        const corners = [
          { x: boxRect.left + 6, y: boxRect.top + 6, ang: -Math.PI * 0.75 },
          { x: boxRect.left + boxRect.width - 6, y: boxRect.top + 6, ang: -Math.PI * 0.25 },
          { x: boxRect.left + boxRect.width - 6, y: boxRect.top + boxRect.height - 6, ang: Math.PI * 0.25 },
          { x: boxRect.left + 6, y: boxRect.top + boxRect.height - 6, ang: Math.PI * 0.75 },
        ];
        const steamPerCorner = isTurboMode ? 2 : fastMode ? 4 : 6;
        for (const corner of corners) {
          for (let s = 0; s < steamPerCorner; s++) {
            const ang = corner.ang + (rng() - 0.5) * 0.48;
            const spd = 65 + rng() * 115;
            particles.push({
              x: corner.x,
              y: corner.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 12,
              size: 8 + rng() * 12,
              life: 0,
              maxLife: isTurboMode ? 0.18 : fastMode ? 0.43 : 0.64,
              color: isCanis ? 'rgba(186, 230, 253, 0.34)' : 'rgba(214, 211, 209, 0.36)',
              kind: 'smoke',
              gravity: -28,
              drag: 0.94,
              rot: 0,
              vRot: 0,
            });
          }
        }

        // Broken Boss Lock iron chain shards + Reaper Chainsword slash if outside 2x2
        for (const lockCell of block.brokenLockCells) {
          const pt = cellCenters[`${lockCell.row}-${lockCell.col}`] ?? { x: cx, y: cy };
          const isOutside =
            lockCell.row < block.row ||
            lockCell.row > block.row + 1 ||
            lockCell.col < block.col ||
            lockCell.col > block.col + 1;
          if (isOutside) {
            slashes.push({
              x: pt.x,
              y: pt.y,
              angle: -Math.PI * 0.24,
              length: Math.max(58, boxRect.width * 0.45),
              life: 0,
              maxLife: isTurboMode ? 0.15 : fastMode ? 0.28 : 0.42,
            });
          }
          const chainCount = isTurboMode ? 6 : 14;
          for (let k = 0; k < chainCount; k++) {
            const ang = (Math.PI * 2 * k) / chainCount + (rng() - 0.5) * 0.4;
            const spd = 95 + rng() * 185;
            particles.push({
              x: pt.x,
              y: pt.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 55,
              size: 3.5 + rng() * 3.5,
              life: 0,
              maxLife: isTurboMode ? 0.18 : fastMode ? 0.37 : 0.56,
              color: k % 3 === 0 ? '#FB7185' : k % 2 === 0 ? '#FBBF24' : '#94A3B8',
              kind: 'chainShard',
              gravity: 340,
              drag: 0.97,
              rot: rng() * Math.PI * 2,
              vRot: (rng() - 0.5) * 18,
            });
          }
        }

        // Crushed Chaos Star crimson-violet crystalline shard detonation + purifying gold shock ring
        for (const sixCell of block.crushedSixCells) {
          const pt = cellCenters[`${sixCell.row}-${sixCell.col}`] ?? { x: cx, y: cy };
          rings.push({
            x: pt.x,
            y: pt.y,
            r: 8,
            maxR: 54,
            life: 0,
            maxLife: isTurboMode ? 0.14 : 0.34,
            color: '#FDE047',
            lineWidth: 3.2,
          });
          const shardCount = isTurboMode ? 10 : 18;
          for (let k = 0; k < shardCount; k++) {
            const ang = (Math.PI * 2 * k) / shardCount + (rng() - 0.5) * 0.35;
            const spd = 125 + rng() * 215;
            particles.push({
              x: pt.x,
              y: pt.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 50,
              size: 3.8 + rng() * 3.8,
              life: 0,
              maxLife: isTurboMode ? 0.2 : fastMode ? 0.41 : 0.62,
              color: k % 3 === 0 ? '#F43F5E' : k % 2 === 0 ? '#C084FC' : '#FDE047',
              kind: 'sixShard',
              gravity: 310,
              drag: 0.97,
              rot: rng() * Math.PI * 2,
              vRot: (rng() - 0.5) * 16,
            });
          }
        }

        // Thermal Cannon melta burst on converted adjacent cell
        if (block.thermalConvertedCell) {
          const tc = block.thermalConvertedCell;
          const pt = cellCenters[`${tc.row}-${tc.col}`];
          if (pt) {
            rings.push({
              x: pt.x,
              y: pt.y,
              r: 6,
              maxR: 48,
              life: 0,
              maxLife: isTurboMode ? 0.16 : 0.38,
              color: '#FB923C',
              lineWidth: 3.6,
            });
            for (let k = 0; k < 20; k++) {
              const ang = (Math.PI * 2 * k) / 20 + (rng() - 0.5) * 0.2;
              const spd = 75 + rng() * 145;
              particles.push({
                x: pt.x,
                y: pt.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 2.6 + rng() * 2.8,
                life: 0,
                maxLife: isTurboMode ? 0.18 : 0.48,
                color: k % 3 === 0 ? '#FEF08A' : k % 2 === 0 ? '#FB923C' : '#EF4444',
                kind: 'thermal',
                gravity: 85,
                drag: 0.95,
                rot: 0,
                vRot: 0,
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

        // ── BEAT 1 (Before Touchdown): Auspex Targeting HUD + Twin Retro-Thruster Plumes ──
        if (elapsed < impactAtMs) {
          const p1 = clamp01(elapsed / Math.max(1, impactAtMs));
          const e1 = easeOutCubic(p1);
          const hudR = Math.min(boxRect.width, boxRect.height) * (0.58 - 0.14 * e1);

          // 1A. Imperial Hazard Perimeter Lock-On Glow
          ctx.save();
          ctx.strokeStyle = isCanis
            ? `rgba(56, 189, 248, ${0.35 + 0.55 * p1})`
            : `rgba(245, 158, 11, ${0.35 + 0.55 * p1})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 6]);
          ctx.lineDashOffset = -elapsed * 0.08;
          ctx.strokeRect(
            boxRect.left + 2,
            boxRect.top + 2,
            boxRect.width - 4,
            boxRect.height - 4
          );
          ctx.setLineDash([]);
          ctx.restore();

          // 1B. Mechanicus / Knight House Rotating Cog-Tooth Auspex Reticle
          ctx.save();
          ctx.translate(cx, cy);
          ctx.globalCompositeOperation = 'lighter';

          // Outer toothed cog ring
          ctx.save();
          ctx.rotate(elapsed * 0.0022);
          ctx.strokeStyle = primaryHex;
          ctx.globalAlpha = 0.78 * clamp01(p1 * 2.2);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, hudR, 0, Math.PI * 2);
          ctx.stroke();

          const teeth = 24;
          for (let i = 0; i < teeth; i++) {
            const a = (Math.PI * 2 * i) / teeth;
            const len = i % 3 === 0 ? 8 : 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * hudR, Math.sin(a) * hudR);
            ctx.lineTo(Math.cos(a) * (hudR + len), Math.sin(a) * (hudR + len));
            ctx.stroke();
          }
          ctx.restore();

          // Inner counter-rotating dashed rangefinder + converging crosshair needles
          ctx.save();
          ctx.rotate(-elapsed * 0.0036);
          ctx.strokeStyle = secondaryHex;
          ctx.globalAlpha = 0.82 * clamp01(p1 * 2.2);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, hudR * 0.68, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // 4 converging cardinal targeting needles
          const needleOuter = hudR * 1.18;
          const needleInner = hudR * (0.48 - 0.24 * e1);
          ctx.strokeStyle = coreHex;
          ctx.globalAlpha = 0.85 * p1;
          ctx.lineWidth = 1.8;
          for (let k = 0; k < 4; k++) {
            const a = k * Math.PI * 0.5;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * needleOuter, Math.sin(a) * needleOuter);
            ctx.lineTo(Math.cos(a) * needleInner, Math.sin(a) * needleInner);
            ctx.stroke();
          }
          ctx.restore();

          // 1C. Twin Orbital Retro-Thruster Plasma Plumes roaring down onto the 2x2 zone (p1 > 0.28)
          if (p1 > 0.28) {
            const dp = clamp01((p1 - 0.28) / 0.72);
            const dropY = -height * 0.2 + dp * (cy + height * 0.2);
            const jetSpread = boxRect.width * 0.25;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const side of [-1, 1]) {
              const jx = cx + side * jetSpread;
              const jetW = 14 + dp * 16;
              const jetH = 95 + dp * 120;
              const jg = ctx.createLinearGradient(jx, dropY - jetH, jx, dropY + 12);
              jg.addColorStop(0, 'rgba(255,255,255,0)');
              jg.addColorStop(
                0.5,
                isCanis ? 'rgba(56, 189, 248, 0.52)' : 'rgba(249, 115, 22, 0.55)'
              );
              jg.addColorStop(
                0.85,
                isCanis ? 'rgba(224, 242, 254, 0.92)' : 'rgba(254, 240, 138, 0.92)'
              );
              jg.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = jg;
              ctx.fillRect(jx - jetW * 0.5, dropY - jetH, jetW, jetH + 12);

              // Hot white inner thruster core
              ctx.fillStyle = `rgba(255, 255, 255, ${0.7 * dp})`;
              ctx.fillRect(jx - jetW * 0.16, dropY - jetH * 0.6, jetW * 0.32, jetH * 0.62);
            }
            ctx.restore();

            // Shed burning thruster embers upward during descent
            descentSparkAccum += dt;
            if (descentSparkAccum > 0.025 && !isTurboMode) {
              descentSparkAccum = 0;
              for (const side of [-1, 1]) {
                particles.push({
                  x: cx + side * jetSpread + (rng() - 0.5) * 14,
                  y: dropY,
                  vx: (rng() - 0.5) * 65,
                  vy: -80 - rng() * 120,
                  size: 1.5 + rng() * 1.8,
                  life: 0,
                  maxLife: 0.24 + rng() * 0.14,
                  color: isCanis ? '#7DD3FC' : '#FBBF24',
                  kind: 'ember',
                  gravity: -30,
                  drag: 0.96,
                  rot: 0,
                  vRot: 0,
                });
              }
            }
          }
        }

        // ── TRIGGER TOUCHDOWN IMPACT BURST ──
        if (!impactSpawned && elapsed >= impactAtMs) {
          impactSpawned = true;
          spawnImpactBurst();
        }

        // ── BEAT 2 (Post-Impact): Seismic Ground Fissures + Hexagonal Ion Shield Activation ──
        if (impactSpawned) {
          const postMs = elapsed - impactAtMs;

          // 2A. Draw glowing molten seismic ferrocrete fissures radiating around 2x2
          for (let i = fissures.length - 1; i >= 0; i--) {
            const f = fissures[i];
            f.life += dt;
            if (f.life >= f.maxLife) {
              fissures.splice(i, 1);
              continue;
            }
            const t = f.life / f.maxLife;
            const reveal = clamp01(t / 0.14);
            const alpha = t < 0.28 ? 1 : clamp01(1 - (t - 0.28) / 0.72);
            const maxSeg = Math.max(1, Math.floor((f.points.length - 1) * reveal));

            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const drawPath = (pts: Point[], limit: number) => {
              ctx.beginPath();
              ctx.moveTo(pts[0].x, pts[0].y);
              for (let k = 1; k <= limit && k < pts.length; k++) {
                ctx.lineTo(pts[k].x, pts[k].y);
              }
              ctx.stroke();
            };

            // Outer magma / plasma fissure glow
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = isCanis
              ? `rgba(56, 189, 248, ${alpha * 0.78})`
              : `rgba(249, 115, 22, ${alpha * 0.85})`;
            ctx.lineWidth = f.width * 2.6;
            drawPath(f.points, maxSeg);

            // Inner white-hot fracture core
            ctx.strokeStyle = `rgba(255, 251, 235, ${alpha * 0.95})`;
            ctx.lineWidth = f.width * 0.9;
            drawPath(f.points, maxSeg);

            if (reveal >= 0.65) {
              ctx.strokeStyle = isCanis
                ? `rgba(125, 211, 252, ${alpha * 0.68})`
                : `rgba(251, 191, 36, ${alpha * 0.72})`;
              ctx.lineWidth = f.width * 0.75;
              for (const br of f.branches) {
                drawPath(br, br.length - 1);
              }
            }
            ctx.restore();
          }

          // 2B. Expanding Faceted Hexagonal Ion Shield Dome Sweep
          const ionDur = isTurboMode ? 140 : fastMode ? 413 : 620;
          if (postMs >= 0 && postMs < ionDur) {
            const ip = postMs / ionDur;
            const waveFront = easeOutCubic(ip) * 1.35;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const hc of hexCenters) {
              const band = 1 - Math.abs(hc.distNorm - waveFront) * 3.1;
              if (band <= 0.04) continue;
              const hexAlpha = band * (1 - ip * 0.65) * 0.82;
              drawHexagon(ctx, hc.x, hc.y, hexR * 0.9);
              ctx.fillStyle = isCanis
                ? `rgba(56, 189, 248, ${hexAlpha * 0.24})`
                : `rgba(251, 191, 36, ${hexAlpha * 0.2})`;
              ctx.fill();
              ctx.strokeStyle = isCanis
                ? `rgba(186, 230, 253, ${hexAlpha})`
                : `rgba(253, 224, 71, ${hexAlpha})`;
              ctx.lineWidth = 1.35;
              ctx.stroke();
            }
            ctx.restore();
          }

          // 2C. Reaper Chainsword Blazing Slash Arcs (on adjacent broken Boss Locks)
          for (let i = slashes.length - 1; i >= 0; i--) {
            const sl = slashes[i];
            sl.life += dt;
            if (sl.life >= sl.maxLife) {
              slashes.splice(i, 1);
              continue;
            }
            const t = sl.life / sl.maxLife;
            const alpha = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75;
            ctx.save();
            ctx.translate(sl.x, sl.y);
            ctx.rotate(sl.angle);
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.9})`;
            ctx.lineWidth = 8 * (1 - t * 0.45);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-sl.length * 0.5, 0);
            ctx.quadraticCurveTo(0, -10, sl.length * 0.5, 0);
            ctx.stroke();

            ctx.strokeStyle = `rgba(254, 249, 195, ${alpha})`;
            ctx.lineWidth = 2.6 * (1 - t * 0.3);
            ctx.beginPath();
            ctx.moveTo(-sl.length * 0.48, 0);
            ctx.quadraticCurveTo(0, -10, sl.length * 0.48, 0);
            ctx.stroke();
            ctx.restore();
          }

          // 2D. Multi-Layered Thermal Cannon Melta Plasma Lance
          if (block.thermalConvertedCell) {
            const beamMax = isTurboMode ? 120 : fastMode ? 280 : 420;
            if (postMs >= 0 && postMs < beamMax) {
              const pt =
                cellCenters[`${block.thermalConvertedCell.row}-${block.thermalConvertedCell.col}`];
              if (pt) {
                const bp = postMs / beamMax;
                const alpha = bp < 0.2 ? bp / 0.2 : 1 - (bp - 0.2) / 0.8;
                const dx = pt.x - cx;
                const dy = pt.y - cy;
                const dist = Math.hypot(dx, dy) || 1;
                const nx = -dy / dist;
                const ny = dx / dist;

                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.lineCap = 'round';

                // Outer orange-red melta corona
                ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.7})`;
                ctx.lineWidth = 14 * alpha + 2;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(pt.x, pt.y);
                ctx.stroke();

                // Mid amber plasma shaft
                ctx.strokeStyle = `rgba(251, 146, 60, ${alpha * 0.92})`;
                ctx.lineWidth = 7 * alpha + 1.5;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(pt.x, pt.y);
                ctx.stroke();

                // Helical heat ripple around melta beam
                ctx.strokeStyle = `rgba(254, 240, 138, ${alpha * 0.85})`;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                const steps = 18;
                for (let s = 0; s <= steps; s++) {
                  const u = s / steps;
                  const env = Math.sin(u * Math.PI);
                  const wave = Math.sin(u * 18 - elapsed * 0.045) * 6.5 * env;
                  const bx = cx + dx * u + nx * wave;
                  const by = cy + dy * u + ny * wave;
                  if (s === 0) ctx.moveTo(bx, by);
                  else ctx.lineTo(bx, by);
                }
                ctx.stroke();

                // Incandescent white-yellow core
                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.lineWidth = 2.6 * alpha + 0.8;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(pt.x, pt.y);
                ctx.stroke();

                // Glowing impact flare on target cell
                const mg = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, 26);
                mg.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
                mg.addColorStop(0.45, `rgba(251, 146, 60, ${alpha * 0.8})`);
                mg.addColorStop(1, 'rgba(239, 68, 68, 0)');
                ctx.fillStyle = mg;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 26, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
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
          const ease = easeOutCubic(t);
          const curR = rg.r + (rg.maxR - rg.r) * ease;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.max(0, 1 - t);
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = rg.lineWidth * (1 - t * 0.65);
          if (rg.dashed) ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, curR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Update & draw particles (streaked molten sparks, steam plumes, chain shards, chaos shards)
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.vx *= Math.pow(p.drag, dt * 60);
          p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          const t = p.life / p.maxLife;
          const alpha = 1 - t;

          ctx.save();
          ctx.globalAlpha = alpha;
          if (p.kind === 'smoke') {
            const rad = p.size * (0.65 + t * 1.15);
            const sg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
            sg.addColorStop(0, p.color);
            sg.addColorStop(1, 'rgba(120, 113, 108, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'spark') {
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            const tail = 0.026;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * (1 - t * 0.45);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * tail, p.y - p.vy * tail);
            ctx.stroke();

            if (p.coreColor) {
              ctx.strokeStyle = p.coreColor;
              ctx.lineWidth = Math.max(0.8, p.size * 0.42);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x - p.vx * (tail * 0.55), p.y - p.vy * (tail * 0.55));
              ctx.stroke();
            }
          } else if (p.kind === 'chainShard') {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.strokeRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
          } else if (p.kind === 'sixShard') {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = p.color;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size * 0.7, 0);
            ctx.lineTo(0, p.size);
            ctx.lineTo(-p.size * 0.7, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - t * 0.45), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (
          elapsed < totalDurationMs + 280 ||
          particles.length > 0 ||
          rings.length > 0 ||
          fissures.length > 0 ||
          slashes.length > 0
        ) {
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
        ? 165
        : fastMode
          ? Math.max(410, fx.durationMs)
          : Math.max(1120, fx.durationMs)
      : 0;
    const symDef = SYMBOLS[block.symbolId];
    const bonusPct = Math.round(block.bonusMult * 100);
    const beamColor = block.isCanisRex ? '#38BDF8' : '#F59E0B';
    const trimColor = block.isCanisRex ? '#7DD3FC' : '#FBBF24';
    const heraldColor = block.isCanisRex ? '#0284C7' : '#DC2626';
    const centerX = boxRect ? boxRect.left + boxRect.width * 0.5 : 0;
    const centerY = boxRect ? boxRect.top + boxRect.height * 0.5 : 0;

    return (
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        aria-hidden="true"
      >
        {/* High-Detail 60fps Canvas: Auspex HUD, Retro-Thrusters, Seismic Fissures, Hex Ion Shield & Debris */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full z-30"
        />

        {/* Act 3 Scoring Resonance: Multi-layer flowing Titan energy conduits */}
        {boxRect && isScoringResonance && externalMatchPoints.length > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full z-[25] overflow-visible"
            viewBox={`0 0 ${boxRect.hostWidth} ${boxRect.hostHeight}`}
          >
            {/* Central Titan emitter halo */}
            <circle
              cx={centerX}
              cy={centerY}
              r={Math.min(boxRect.width, boxRect.height) * 0.34}
              fill="none"
              stroke={beamColor}
              strokeWidth="2.5"
              strokeDasharray="10 6"
              strokeOpacity="0.85"
              className="knight-colossus-beam-flow"
            />
            {externalMatchPoints.map((pt, idx) => (
              <g key={idx}>
                {/* Wide plasma outer aura */}
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={pt.x}
                  y2={pt.y}
                  stroke={beamColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeOpacity="0.28"
                  className="knight-colossus-beam"
                />
                {/* Mid conduit */}
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={pt.x}
                  y2={pt.y}
                  stroke={beamColor}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeOpacity="0.72"
                  className="knight-colossus-beam"
                />
                {/* Flowing directional energy pulse */}
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={pt.x}
                  y2={pt.y}
                  stroke="#FEF9C3"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="8 16"
                  className="knight-colossus-beam-flow"
                />
                {/* Target lock-on node ring */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="11"
                  fill="none"
                  stroke={beamColor}
                  strokeWidth="2"
                  strokeOpacity="0.85"
                  className="knight-colossus-beam"
                />
                <circle cx={pt.x} cy={pt.y} r="4.5" fill="#FEF9C3" fillOpacity="0.95" />
              </g>
            ))}
          </svg>
        )}

        {/* Top-edge compact drop banner (never covers 2x2 icon) */}
        {isDropping && (
          <div className="pointer-events-none absolute inset-x-0 top-1.5 z-40 flex justify-center px-2">
            <div
              className={`knight-colossus-banner inline-flex items-center gap-2 rounded-lg border px-3 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.88)] ${
                block.isCanisRex
                  ? 'border-sky-300/85 bg-[#0A1624]/95'
                  : 'border-amber-400/85 bg-[#1B1008]/95'
              }`}
            >
              <span
                className={`font-pixel text-[10px] tracking-wider ${
                  block.isCanisRex ? 'text-sky-300' : 'text-amber-300'
                }`}
              >
                {block.isCanisRex ? 'CANIS REX · GIÁNG LÂM' : 'KỴ SĨ ĐẾ CHẾ GIÁNG LÂM'}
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

        {/* Pixel-perfect 2×2 Gothic Armored Titan Plate */}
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
            {/* Beat 1: Growing Imperial Knight Orbital Drop Shadow */}
            {isDropping && (
              <div className="knight-colossus-shadow pointer-events-none absolute inset-0 rounded-xl bg-black/85 shadow-[0_0_28px_rgba(0,0,0,0.95)]" />
            )}

            {/* Beat 1: Heavy 4-Corner Servo-Clamp Targeting Brackets */}
            {isDropping && (
              <div className="knight-colossus-brackets pointer-events-none absolute -inset-1.5 z-30">
                <span
                  className={`absolute left-0 top-0 h-5 w-5 border-l-[3px] border-t-[3px] ${
                    block.isCanisRex ? 'border-sky-300' : 'border-amber-400'
                  }`}
                />
                <span
                  className={`absolute right-0 top-0 h-5 w-5 border-r-[3px] border-t-[3px] ${
                    block.isCanisRex ? 'border-sky-300' : 'border-amber-400'
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-5 w-5 border-b-[3px] border-l-[3px] ${
                    block.isCanisRex ? 'border-amber-300' : 'border-red-500'
                  }`}
                />
                <span
                  className={`absolute bottom-0 right-0 h-5 w-5 border-b-[3px] border-r-[3px] ${
                    block.isCanisRex ? 'border-amber-300' : 'border-red-500'
                  }`}
                />
              </div>
            )}

            {/* Act 3 Scoring Resonance Chip above top edge of 2×2 */}
            {isScoringResonance && (
              <div className="knight-colossus-chip pointer-events-none absolute -top-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md border border-amber-300/90 bg-[#1B1007]/95 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-amber-200 shadow-[0_4px_14px_rgba(0,0,0,0.8)]">
                +{bonusPct}% CỘNG HƯỞNG TITAN
              </div>
            )}

            {/* Main 2×2 Armored Knight Carapace Plate */}
            <div
              className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border-2 ${
                block.isCanisRex
                  ? 'border-sky-300/95 bg-gradient-to-br from-[#16202F]/95 via-[#0E1117]/96 to-[#1D170E]/95 shadow-[inset_0_0_24px_rgba(56,189,248,0.28),0_0_18px_rgba(56,189,248,0.34)]'
                  : 'border-amber-400/95 bg-gradient-to-br from-[#23150B]/95 via-[#120C08]/96 to-[#270E0D]/95 shadow-[inset_0_0_24px_rgba(245,158,11,0.26),0_0_16px_rgba(245,158,11,0.28)]'
              } ${
                isDropping
                  ? 'knight-colossus-slam'
                  : isScoringResonance
                    ? 'knight-colossus-scoring-pulse'
                    : 'knight-colossus-settled'
              }`}
            >
              {/* Crisp Gothic Knight Carapace Armor SVG Filigree, Pauldron Corners, Vent Slits & Crest */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 200 180"
                preserveAspectRatio="none"
                fill="none"
              >
                {/* Inner Ion Shield luminous perimeter */}
                <rect
                  x="4"
                  y="4"
                  width="192"
                  height="172"
                  rx="7"
                  stroke={trimColor}
                  strokeWidth="1.2"
                  strokeOpacity="0.6"
                  className="knight-ion-pulse"
                />

                {/* 4 Chamfered Adamantium Corner Pauldron Plates */}
                <polygon points="0,0 32,0 24,8 8,8 8,24 0,32" fill={heraldColor} fillOpacity="0.48" stroke={trimColor} strokeWidth="1.2" />
                <polygon points="200,0 168,0 176,8 192,8 192,24 200,32" fill={heraldColor} fillOpacity="0.48" stroke={trimColor} strokeWidth="1.2" />
                <polygon points="0,180 32,180 24,172 8,172 8,156 0,148" fill={heraldColor} fillOpacity="0.48" stroke={trimColor} strokeWidth="1.2" />
                <polygon points="200,180 168,180 176,172 192,172 192,156 200,148" fill={heraldColor} fillOpacity="0.48" stroke={trimColor} strokeWidth="1.2" />

                {/* Left & Right Hydraulic Exhaust Vent Louvers */}
                <g stroke={trimColor} strokeWidth="1.3" strokeOpacity="0.45">
                  <line x1="6" y1="68" x2="14" y2="72" />
                  <line x1="6" y1="78" x2="14" y2="82" />
                  <line x1="6" y1="88" x2="14" y2="92" />
                  <line x1="6" y1="98" x2="14" y2="102" />
                  <line x1="194" y1="68" x2="186" y2="72" />
                  <line x1="194" y1="78" x2="186" y2="82" />
                  <line x1="194" y1="88" x2="186" y2="92" />
                  <line x1="194" y1="98" x2="186" y2="102" />
                </g>

                {/* Subtle central circular Reactor Halo behind Symbol */}
                <circle
                  cx="100"
                  cy="90"
                  r="52"
                  stroke={beamColor}
                  strokeWidth="1.2"
                  strokeDasharray="8 6"
                  strokeOpacity="0.32"
                />
                <circle
                  cx="100"
                  cy="90"
                  r="44"
                  stroke={trimColor}
                  strokeWidth="0.8"
                  strokeOpacity="0.22"
                />
              </svg>

              {/* Top-Center Mini Imperial Knight Visor / Crown Crest */}
              <div className="pointer-events-none absolute top-1 left-1/2 z-10 -translate-x-1/2">
                <svg width="36" height="16" viewBox="0 0 36 16" fill="none">
                  <path
                    d="M3 3 L11 1 L18 4 L25 1 L33 3 L29 11 L18 15 L7 11 Z"
                    fill={block.isCanisRex ? '#0C2D48' : '#3B0F0E'}
                    stroke={trimColor}
                    strokeWidth="1.3"
                  />
                  {/* Knight glowing eye slits */}
                  <path d="M11 7 L16 8.5 L11 9.5 Z" fill={block.isCanisRex ? '#38BDF8' : '#FDE047'} />
                  <path d="M25 7 L20 8.5 L25 9.5 Z" fill={block.isCanisRex ? '#38BDF8' : '#FDE047'} />
                  {/* Vertical faceplate ridge */}
                  <line x1="18" y1="4" x2="18" y2="14" stroke={trimColor} strokeWidth="1" strokeOpacity="0.85" />
                </svg>
              </div>

              {/* Subtle Knight armor diagonal plating watermark */}
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage: block.isCanisRex
                    ? 'repeating-linear-gradient(135deg, rgba(56,189,248,0.18) 0px, rgba(56,189,248,0.18) 2px, transparent 2px, transparent 14px)'
                    : 'repeating-linear-gradient(135deg, rgba(245,158,11,0.18) 0px, rgba(245,158,11,0.18) 2px, transparent 2px, transparent 14px)',
                }}
              />

              {/* Diagonal golden/ion sheen sweep on lock-in */}
              {isDropping && (
                <div
                  className={`knight-colossus-sheen pointer-events-none absolute -inset-y-6 -left-1/2 w-1/2 bg-gradient-to-r from-transparent ${
                    block.isCanisRex ? 'via-sky-200/60' : 'via-amber-200/60'
                  } to-transparent`}
                />
              )}

              {/* Beat 2 Hitstop Flash at touchdown */}
              {isDropping && (
                <div
                  className={`knight-colossus-flash pointer-events-none absolute inset-0 ${
                    block.isCanisRex ? 'bg-sky-100' : 'bg-amber-100'
                  }`}
                />
              )}

              {/* 4 Brass-Steel Corner Rivets */}
              <span className="pointer-events-none absolute left-1.5 top-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-100 to-amber-600" />
              <span className="pointer-events-none absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-100 to-amber-600" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-100 to-amber-600" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full border border-amber-950 bg-gradient-to-br from-yellow-100 to-amber-600" />

              {/* Center Oversized Clear Symbol Icon */}
              <div className="relative z-10 flex flex-col items-center justify-center">
                <SymbolSvg
                  symbolId={block.symbolId}
                  className="h-16 w-16 sm:h-20 sm:w-20 drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]"
                />
              </div>

              {/* Bottom-left compact 2×2 / TITAN badge */}
              <div className="pointer-events-none absolute bottom-1.5 left-4 z-10 flex items-center gap-1 rounded border border-amber-400/65 bg-black/80 px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold tracking-wide text-amber-200">
                <span>2×2</span>
                <span className="text-amber-500">/</span>
                <span className={block.isCanisRex ? 'text-sky-300' : 'text-red-300'}>
                  {block.isCanisRex ? 'CANIS REX' : 'TITAN'}
                </span>
              </div>

              {/* Bottom-right Resonance Bonus mini badge */}
              <div className="pointer-events-none absolute bottom-1.5 right-4 z-10 rounded border border-amber-500/55 bg-amber-950/90 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-amber-200">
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

              {/* Top-left Crushed Chaos Star badge during drop */}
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
