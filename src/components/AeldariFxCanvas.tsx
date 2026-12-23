import React, { useEffect, useRef } from 'react';

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  delay: number;
  life: number;
  color: string;
  glow: string;
  kind: 'diamond' | 'spark' | 'shard';
  gravity: number;
}

interface BoltSegment {
  x: number;
  y: number;
}

function buildLightningPath(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number
): BoltSegment[] {
  const pts: BoltSegment[] = [{ x: x0, y: y0 }];
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const offset = (Math.random() - 0.5) * 2 * jitter * envelope;
    pts.push({
      x: x0 + dx * t + nx * offset,
      y: y0 + dy * t + ny * offset,
    });
  }
  pts.push({ x: x1, y: y1 });
  return pts;
}

function tracePolyline(
  ctx: CanvasRenderingContext2D,
  pts: BoltSegment[],
  progress = 1
) {
  if (pts.length < 2) return;
  const clamped = Math.max(0, Math.min(1, progress));
  const maxSeg = (pts.length - 1) * clamped;
  const fullCount = Math.floor(maxSeg);
  const frac = maxSeg - fullCount;

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i <= fullCount; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  if (fullCount < pts.length - 1 && frac > 0) {
    const a = pts[fullCount];
    const b = pts[fullCount + 1];
    ctx.lineTo(a.x + (b.x - a.x) * frac, a.y + (b.y - a.y) * frac);
  }
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sides: number,
  rotation: number
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const ang = rotation + (i * Math.PI * 2) / sides;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function easeOutBack(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export const AeldariFxCanvas: React.FC<{
  fortuneMult: number;
  seq: number;
  hasAmbush?: boolean;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({ fortuneMult, seq, hasAmbush = false, fastMode = false, isTurboMode = false }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLSpanElement | null>(null);
  const leftGemRef = useRef<HTMLSpanElement | null>(null);
  const rightGemRef = useRef<HTMLSpanElement | null>(null);

  const isCrit = fortuneMult > 1.001;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(container);

    const durationMs = isTurboMode ? 155 : fastMode ? 375 : 1160;
    const cx = () => width * 0.5;
    const cy = () => (hasAmbush ? height * 0.3 : height * 0.5);

    const particles: StarParticle[] = [];
    const spawnCritParticles = () => {
      const x0 = cx();
      const y0 = cy();
      const palette = [
        { c: '#FEF9C3', g: 'rgba(253,224,71,0.9)' },
        { c: '#5EEAD4', g: 'rgba(94,234,212,0.9)' },
        { c: '#F0ABFC', g: 'rgba(232,121,249,0.9)' },
        { c: '#FDE047', g: 'rgba(250,204,21,0.85)' },
      ];
      // Two staggered waves of diamonds & sparks
      for (let i = 0; i < 44; i++) {
        const wave = i < 24 ? 0 : 1;
        const ang = ((i % 24) / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
        const spd = (wave === 0 ? 115 + Math.random() * 195 : 165 + Math.random() * 225) * (isTurboMode ? 1.8 : fastMode ? 1.4 : 1);
        const swatch = palette[i % palette.length];
        particles.push({
          x: x0,
          y: y0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: wave === 0 ? 4.5 + Math.random() * 4.5 : 3.2 + Math.random() * 3.6,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 9,
          delay: wave === 0 ? 0.03 + Math.random() * 0.04 : 0.18 + Math.random() * 0.06,
          life: 0.52 + Math.random() * 0.28,
          color: swatch.c,
          glow: swatch.g,
          kind: i % 3 === 0 ? 'spark' : 'diamond',
          gravity: 0,
        });
      }
    };

    const spawnMissShards = () => {
      const x0 = cx();
      const y0 = cy();
      const colors = ['#EDE9FE', '#C4B5FD', '#A5B4FC', '#DDD6FE', '#818CF8'];
      for (let i = 0; i < 26; i++) {
        const ang = (i / 26) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const spd = (95 + Math.random() * 210) * (isTurboMode ? 1.7 : fastMode ? 1.35 : 1);
        particles.push({
          x: x0 + (Math.random() - 0.5) * 18,
          y: y0 + (Math.random() - 0.5) * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: 5 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 11,
          delay: 0.04 + Math.random() * 0.08,
          life: 0.62 + Math.random() * 0.28,
          color: colors[i % colors.length],
          glow: 'rgba(196,181,253,0.75)',
          kind: 'shard',
          gravity: 280,
        });
      }
    };

    if (isCrit) spawnCritParticles();
    else spawnMissShards();

    let mainBolt: BoltSegment[] = [];
    let leftBolt: BoltSegment[] = [];
    let rightBolt: BoltSegment[] = [];
    let lastBoltRebuildAt = -999;

    const rebuildBolts = () => {
      const x0 = cx();
      const y0 = cy();
      mainBolt = buildLightningPath(x0 + (Math.random() - 0.5) * 26, 0, x0 + (Math.random() - 0.5) * 26, height, 10, 28);
      leftBolt = buildLightningPath(width * 0.2, 0, x0, y0, 6, 22).concat(
        buildLightningPath(x0, y0, width * 0.22, height, 6, 22).slice(1)
      );
      rightBolt = buildLightningPath(width * 0.8, 0, x0, y0, 6, 22).concat(
        buildLightningPath(x0, y0, width * 0.78, height, 6, 22).slice(1)
      );
    };

    // Static seeded primary & secondary crack geometry for MISS
    const crackAngles = [-2.55, -1.9, -1.08, -0.45, 0.22, 0.82, 1.48, 2.15, 2.75];
    const crackPaths = crackAngles.map((ang) => {
      const len = Math.max(width, height) * 0.65;
      return buildLightningPath(
        cx(),
        cy(),
        cx() + Math.cos(ang) * len,
        cy() + Math.sin(ang) * len,
        7,
        18
      );
    });

    let rafId = 0;
    const startAt = performance.now();
    let prevAt = startAt;

    const render = (now: number) => {
      const elapsed = now - startAt;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));
      prevAt = now;
      const p = Math.min(1, elapsed / Math.max(1, durationMs));
      const x0 = cx();
      const y0 = cy();
      const minDim = Math.min(width, height);
      const baseR = minDim * 0.36;

      ctx.clearRect(0, 0, width, height);

      if (isCrit) {
        const fadeOut = p > 0.78 ? 1 - (p - 0.78) / 0.22 : 1;
        const fadeIn = Math.min(1, p / 0.14);
        const alpha = fadeIn * fadeOut;

        // 1. Astral Ulthwé radial veil
        const veil = ctx.createRadialGradient(x0, y0, baseR * 0.15, x0, y0, Math.max(width, height) * 0.72);
        veil.addColorStop(0, `rgba(94, 234, 212, ${(0.28 * alpha).toFixed(3)})`);
        veil.addColorStop(0.38, `rgba(139, 92, 246, ${(0.34 * alpha).toFixed(3)})`);
        veil.addColorStop(1, `rgba(15, 23, 42, ${(0.42 * alpha).toFixed(3)})`);
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, width, height);

        // 2. Twin diagonal astral sweep beams across the board
        const drawBeam = (progress: number, skewDir: number, c1: string, c2: string) => {
          if (progress <= 0 || progress >= 1) return;
          const bx = -width * 0.3 + width * 1.6 * progress;
          ctx.save();
          ctx.translate(bx, y0);
          ctx.transform(1, 0, skewDir * 0.42, 1, 0, 0);
          const bw = width * 0.16;
          const bg = ctx.createLinearGradient(-bw, 0, bw, 0);
          bg.addColorStop(0, 'rgba(255,255,255,0)');
          bg.addColorStop(0.5, c1);
          bg.addColorStop(0.7, c2);
          bg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.65;
          ctx.fillStyle = bg;
          ctx.fillRect(-bw, -height * 1.2, bw * 2, height * 2.4);
          ctx.restore();
        };
        drawBeam(Math.min(1, p * 1.25), -1, 'rgba(254,240,138,0.52)', 'rgba(94,234,212,0.34)');
        drawBeam(Math.max(0, Math.min(1, (p - 0.16) * 1.35)), 1, 'rgba(232,121,249,0.45)', 'rgba(254,249,195,0.28)');

        // 3. Spinning radiant sunburst light rays
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(p * 1.9);
        const rayCount = 12;
        const rayLen = Math.max(width, height) * 0.72 * (0.65 + 0.55 * easeOutCubic(p));
        for (let i = 0; i < rayCount; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / rayCount);
          const rg = ctx.createLinearGradient(0, 0, rayLen, 0);
          rg.addColorStop(0, i % 2 === 0 ? `rgba(253,224,71,${(0.32 * alpha).toFixed(3)})` : `rgba(94,234,212,${(0.26 * alpha).toFixed(3)})`);
          rg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(rayLen, -rayLen * 0.085);
          ctx.lineTo(rayLen, rayLen * 0.085);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // 4. Three staggered expanding shockwave rings
        const ringColors = ['#FDE047', '#E879F9', '#5EEAD4'];
        [0, 0.13, 0.27].forEach((offset, idx) => {
          const rp = (p - offset) / 0.72;
          if (rp <= 0 || rp >= 1) return;
          ctx.save();
          ctx.strokeStyle = ringColors[idx];
          ctx.globalAlpha = (1 - rp) * 0.85;
          ctx.lineWidth = 3.2 - rp * 2;
          ctx.beginPath();
          ctx.arc(x0, y0, baseR * (0.4 + easeOutCubic(rp) * 2.7), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });

        // 5. Center Spirit-Stone glow pulse
        const pulse = 1 + Math.sin(p * Math.PI * 5) * 0.12;
        const eyeGrad = ctx.createRadialGradient(x0, y0, 4, x0, y0, baseR * 1.15 * pulse);
        eyeGrad.addColorStop(0, `rgba(254,249,195,${(0.92 * alpha).toFixed(3)})`);
        eyeGrad.addColorStop(0.38, `rgba(94,234,212,${(0.55 * alpha).toFixed(3)})`);
        eyeGrad.addColorStop(0.75, `rgba(192,38,211,${(0.24 * alpha).toFixed(3)})`);
        eyeGrad.addColorStop(1, 'rgba(76,29,149,0)');
        ctx.fillStyle = eyeGrad;
        ctx.beginPath();
        ctx.arc(x0, y0, baseR * 1.15 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // 6. Outer counter-rotating Wraithbone rune circle (progressive arc draw)
        const drawArc = Math.min(1, p / 0.28);
        const outerR = baseR * (0.76 + 0.34 * easeOutBack(Math.min(1, p * 2.4)));
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(p * 2.45 - 0.5);
        ctx.globalAlpha = alpha;

        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = 'rgba(253,224,71,0.85)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * drawArc);
        ctx.stroke();

        // Dashed turquoise inner track
        ctx.shadowBlur = 6;
        ctx.shadowColor = 'rgba(94,234,212,0.85)';
        ctx.strokeStyle = '#5EEAD4';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, outerR * 0.87, 0, Math.PI * 2 * drawArc);
        ctx.stroke();
        ctx.setLineDash([]);

        // 8 cardinal Eldar rune ticks
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          if (i % 2 === 0) {
            ctx.fillStyle = '#FEF08A';
            ctx.beginPath();
            ctx.moveTo(outerR + 10, 0);
            ctx.lineTo(outerR - 6, -5);
            ctx.lineTo(outerR - 6, 5);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.strokeStyle = '#F0ABFC';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(outerR - 7, 0);
            ctx.lineTo(outerR + 6, 0);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();

        // 7. Inner counter-rotating sacred hexagram & Farseer diamond eye
        const innerR = baseR * (0.58 + 0.22 * easeOutBack(Math.min(1, p * 2.2)));
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(-p * 3.15 + 0.4);
        ctx.globalAlpha = alpha;

        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(232,121,249,0.8)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.stroke();

        // Two counter-oriented triangles
        ctx.strokeStyle = '#FEF08A';
        ctx.fillStyle = 'rgba(168,85,247,0.12)';
        ctx.lineWidth = 2;
        drawPolygon(ctx, 0, 0, innerR, 3, -Math.PI * 0.5);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#5EEAD4';
        ctx.fillStyle = 'rgba(45,212,191,0.09)';
        drawPolygon(ctx, 0, 0, innerR, 3, Math.PI * 0.5);
        ctx.fill();
        ctx.stroke();

        // Central Spirit Stone Diamond
        ctx.strokeStyle = '#FEF9C3';
        ctx.fillStyle = 'rgba(94,234,212,0.28)';
        ctx.lineWidth = 2.2;
        drawDiamond(ctx, 0, 0, innerR * 0.34, innerR * 0.62);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 8. 4 Orbiting Spirit-Stone satellites with luminous comet trails
        const orbitR = outerR * 1.06;
        const baseOrbAng = p * 5.2;
        const orbColors = ['#5EEAD4', '#FDE047', '#F0ABFC', '#FEF9C3'];
        for (let i = 0; i < 4; i++) {
          const ang = baseOrbAng + (i * Math.PI) / 2;
          ctx.save();
          ctx.globalAlpha = alpha;
          // Comet tail arc
          ctx.strokeStyle = orbColors[i];
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(x0, y0, orbitR, ang - 0.52, ang);
          ctx.stroke();
          // Glowing satellite diamond
          const ox = x0 + Math.cos(ang) * orbitR;
          const oy = y0 + Math.sin(ang) * orbitR;
          ctx.fillStyle = orbColors[i];
          ctx.shadowColor = orbColors[i];
          ctx.shadowBlur = 14;
          drawDiamond(ctx, ox, oy, 7, 7);
          ctx.fill();
          ctx.restore();
        }

        // 9. Crackling procedural spirit lightning bolts (re-jitter every ~75ms!)
        const strikeWindow = isTurboMode ? 24 : fastMode ? 45 : 78;
        if (elapsed - lastBoltRebuildAt >= strikeWindow || mainBolt.length === 0) {
          rebuildBolts();
          lastBoltRebuildAt = elapsed;
        }
        const boltAlpha = alpha * (0.62 + 0.38 * Math.abs(Math.sin(p * Math.PI * 6)));
        const boltDraw = Math.min(1, p / 0.14);

        const drawBolt = (pts: BoltSegment[], color: string, w: number, blur: number) => {
          ctx.save();
          ctx.globalAlpha = boltAlpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = w;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = color;
          ctx.shadowBlur = blur;
          tracePolyline(ctx, pts, boltDraw);
          ctx.stroke();
          ctx.restore();
        };

        drawBolt(leftBolt, '#5EEAD4', 4.5, 14);
        drawBolt(leftBolt, '#F5D0FE', 1.8, 6);
        drawBolt(rightBolt, '#F0ABFC', 4.5, 14);
        drawBolt(rightBolt, '#FEF9C3', 1.8, 6);
        drawBolt(mainBolt, '#E879F9', 8.5, 22);
        drawBolt(mainBolt, '#FDE047', 4.6, 12);
        drawBolt(mainBolt, '#FFFFFF', 2.0, 4);

        // 10. Bursting fate-star diamonds & sparks
        for (const pt of particles) {
          const lp = (p - pt.delay) / pt.life;
          if (lp <= 0 || lp >= 1) continue;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= Math.pow(0.28, dt);
          pt.vy *= Math.pow(0.28, dt);
          pt.rot += pt.spin * dt;
          const pa = Math.sin(lp * Math.PI);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.globalAlpha = pa;
          ctx.fillStyle = pt.color;
          ctx.shadowColor = pt.glow;
          ctx.shadowBlur = 10;
          if (pt.kind === 'diamond') {
            const s = pt.size * (0.65 + (1 - lp) * 0.65);
            drawDiamond(ctx, 0, 0, s, s * 1.35);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, pt.size * 0.52 * (1 - lp * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else {
        // === MISS (×0.75): Frosted Shattered Spirit-Stone Mirror ===
        const fadeOut = p > 0.78 ? 1 - (p - 0.78) / 0.22 : 1;
        const shakeX = p < 0.24 ? Math.sin(p * Math.PI * 22) * (1 - p / 0.24) * 6 : 0;

        ctx.save();
        ctx.translate(shakeX, 0);

        // Frosted indigo veil + initial white-violet impact flash
        ctx.fillStyle = `rgba(22, 16, 46, ${(0.44 * fadeOut).toFixed(3)})`;
        ctx.fillRect(-10, -10, width + 20, height + 20);
        if (p < 0.26) {
          const fl = (1 - p / 0.26) * 0.55;
          const fg = ctx.createRadialGradient(x0, y0, 10, x0, y0, Math.max(width, height) * 0.7);
          fg.addColorStop(0, `rgba(245,243,255,${fl.toFixed(3)})`);
          fg.addColorStop(0.55, `rgba(165,180,252,${(fl * 0.4).toFixed(3)})`);
          fg.addColorStop(1, 'rgba(30,27,75,0)');
          ctx.fillStyle = fg;
          ctx.fillRect(-10, -10, width + 20, height + 20);
        }

        // Counter-rotating cracked mirror ring
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(-p * 0.95);
        ctx.globalAlpha = 0.78 * fadeOut;
        ctx.strokeStyle = '#C4B5FD';
        ctx.lineWidth = 2;
        ctx.setLineDash([18, 6, 9, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, baseR * (0.9 + p * 0.12), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Progressive spiderweb fracture lines snapping outward
        const crackDraw = easeOutCubic(Math.min(1, p / 0.24));
        ctx.save();
        ctx.globalAlpha = 0.9 * fadeOut;
        ctx.strokeStyle = '#EDE9FE';
        ctx.shadowColor = 'rgba(196,181,253,0.75)';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2.4;
        for (const cp of crackPaths) {
          tracePolyline(ctx, cp, crackDraw);
          ctx.stroke();
        }
        // Secondary cross-web fractures rippling outward slightly after primary
        const webP = Math.max(0, Math.min(1, (p - 0.1) / 0.22));
        if (webP > 0) {
          ctx.strokeStyle = '#A5B4FC';
          ctx.lineWidth = 1.4;
          for (const radiusFactor of [0.46, 0.88]) {
            const rr = baseR * radiusFactor;
            ctx.beginPath();
            for (let i = 0; i <= crackAngles.length; i++) {
              const ang = crackAngles[i % crackAngles.length];
              const px = x0 + Math.cos(ang) * rr;
              const py = y0 + Math.sin(ang) * rr;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.globalAlpha = webP * 0.8 * fadeOut;
            ctx.stroke();
          }
        }
        ctx.restore();

        // Splitting Spirit-Stone diamond halves drifting apart
        const splitT = easeOutCubic(Math.max(0, Math.min(1, (p - 0.08) / 0.72)));
        const dH = baseR * 0.56;
        const dW = baseR * 0.3;
        const drawHalf = (dir: -1 | 1) => {
          ctx.save();
          ctx.translate(x0 + dir * splitT * 28, y0 + splitT * 18);
          ctx.rotate(dir * splitT * 0.32);
          ctx.globalAlpha = (1 - splitT * 0.75) * fadeOut;
          ctx.fillStyle = dir < 0 ? 'rgba(129,140,248,0.3)' : 'rgba(196,181,253,0.24)';
          ctx.strokeStyle = '#F5F3FF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -dH);
          ctx.lineTo(dir * dW, 0);
          ctx.lineTo(0, dH);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };
        drawHalf(-1);
        drawHalf(1);

        // 26 falling tumbling glass shards
        for (const pt of particles) {
          const lp = (p - pt.delay) / pt.life;
          if (lp <= 0 || lp >= 1) continue;
          pt.vy += pt.gravity * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rot += pt.spin * dt;
          const pa = Math.min(1, lp / 0.14) * (1 - lp);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.globalAlpha = pa;
          ctx.fillStyle = pt.color;
          ctx.shadowColor = pt.glow;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.moveTo(0, -pt.size);
          ctx.lineTo(pt.size * 0.65, pt.size * 0.2);
          ctx.lineTo(-pt.size * 0.25, pt.size * 0.9);
          ctx.lineTo(-pt.size * 0.72, -pt.size * 0.18);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
      }

      // Direct rAF Banner motion (works even when prefers-reduced-motion: reduce!)
      const banner = bannerRef.current;
      if (banner) {
        if (isCrit) {
          const inP = easeOutBack(Math.min(1, p / 0.22));
          const outP = p > 0.8 ? (p - 0.8) / 0.2 : 0;
          const pulseScale = 1 + Math.sin(p * Math.PI * 6) * 0.035;
          const scale = (0.6 + 0.4 * inP) * (1 + outP * 0.12) * pulseScale;
          const ty = (1 - inP) * 14 - outP * 10;
          const op = Math.min(1, p / 0.12) * (1 - outP);
          banner.style.transform = `translateY(${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          banner.style.opacity = op.toFixed(3);
        } else {
          const inP = easeOutCubic(Math.min(1, p / 0.18));
          const outP = p > 0.8 ? (p - 0.8) / 0.2 : 0;
          const jx = p < 0.28 ? Math.sin(p * Math.PI * 26) * (1 - p / 0.28) * 5 : 0;
          const scale = (1.28 - 0.28 * inP) * (1 - outP * 0.06);
          const ty = outP * 6;
          const op = Math.min(1, p / 0.1) * (1 - outP);
          banner.style.transform = `translate(${jx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          banner.style.opacity = op.toFixed(3);
        }
      }

      if (sheenRef.current && isCrit) {
        const sp = Math.max(0, Math.min(1, (p - 0.14) / 0.48));
        const sx = -130 + sp * 280;
        sheenRef.current.style.transform = `translateX(${sx.toFixed(1)}%) skewX(-22deg)`;
        sheenRef.current.style.opacity = (Math.sin(sp * Math.PI) * 0.9).toFixed(3);
      }

      if (isCrit) {
        const gemScale = 1 + Math.abs(Math.sin(p * Math.PI * 5)) * 0.45;
        const gemRot = p * 260;
        if (leftGemRef.current) {
          leftGemRef.current.style.transform = `scale(${gemScale.toFixed(2)}) rotate(${gemRot.toFixed(1)}deg)`;
        }
        if (rightGemRef.current) {
          rightGemRef.current.style.transform = `scale(${gemScale.toFixed(2)}) rotate(${(-gemRot).toFixed(1)}deg)`;
        }
      }

      if (elapsed < durationMs + 40) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [fortuneMult, isCrit, seq, hasAmbush, fastMode, isTurboMode]);

  return (
    <div
      ref={containerRef}
      key={seq}
      className={`pointer-events-none absolute inset-0 flex ${
        hasAmbush ? 'items-start pt-3' : 'items-center'
      } justify-center overflow-hidden rounded-lg`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {isCrit ? (
        <div
          ref={bannerRef}
          className="relative z-10 overflow-hidden rounded-lg border-2 border-amber-200 bg-gradient-to-r from-[#1E1038]/95 via-[#2E1065]/95 to-[#134E4A]/92 px-5 py-2 shadow-[0_0_32px_rgba(232,121,249,0.72),0_0_18px_rgba(94,234,212,0.5),inset_0_1px_0_rgba(254,249,195,0.65)]"
        >
          <span
            ref={sheenRef}
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/50 to-transparent opacity-0"
          />
          <div className="relative z-10 flex items-center gap-2.5">
            <span
              ref={leftGemRef}
              className="inline-block text-xs text-teal-300 drop-shadow-[0_0_8px_rgba(94,234,212,0.95)]"
            >
              ◆
            </span>
            <div className="flex flex-col items-center leading-tight">
              <span className="font-display text-[9px] font-bold uppercase tracking-[0.22em] text-teal-200/95">
                Tiên Tri Đại Cát
              </span>
              <span className="font-pixel text-base sm:text-lg font-black tracking-[0.12em] text-amber-200 drop-shadow-[0_0_12px_rgba(253,224,71,0.85)]">
                ×{fortuneMult.toFixed(2).replace(/\.00$/, '')}!
              </span>
            </div>
            <span
              ref={rightGemRef}
              className="inline-block text-xs text-teal-300 drop-shadow-[0_0_8px_rgba(94,234,212,0.95)]"
            >
              ◆
            </span>
          </div>
        </div>
      ) : (
        <div
          ref={bannerRef}
          className="relative z-10 overflow-hidden rounded-lg border-2 border-indigo-200/80 bg-[#17122B]/94 px-4 py-1.5 shadow-[0_0_24px_rgba(165,180,252,0.45),inset_0_1px_0_rgba(237,233,254,0.35)]"
        >
          <div className="flex flex-col items-center leading-tight">
            <span className="font-display text-[9px] font-bold uppercase tracking-[0.2em] text-indigo-200/85">
              ✧ Quẻ Vỡ · Trượt ✧
            </span>
            <span className="font-pixel text-sm sm:text-base font-black tracking-[0.14em] text-purple-200 drop-shadow-[0_0_10px_rgba(196,181,253,0.6)]">
              ×{fortuneMult.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
