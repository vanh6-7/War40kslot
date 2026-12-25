import React, { useEffect, useRef } from 'react';

interface RavenGuardFxCanvasProps {
  ambushMult: number;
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
  const steps = 22;
  const leftPts: Array<[number, number]> = [];
  const rightPts: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = tStart + (tEnd - tStart) * u;
    const pt = evalQuadBezier(x0, y0, cx, cy, x1, y1, t);
    // Asymmetric razor taper: sharp leading point (u -> 1), sweeping tail (u -> 0)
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
  const segs = 14;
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

/** Crisp silhouette obsidian raven feather with metallic moonlight-cyan rim */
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
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = f.rimTint;
  ctx.stroke();

  // Central luminous quill rachis
  ctx.beginPath();
  ctx.moveTo(-hl * 1.12, 0.2);
  ctx.quadraticCurveTo(0, -hw * 0.12, hl * 0.92, 0);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
  ctx.lineWidth = 0.95;
  ctx.stroke();

  ctx.restore();
}

/**
 * RavenGuardFxCanvas — 60fps Canvas Raven Guard Corax Lightning-Claw Ambush VFX.
 * Immune to CSS prefers-reduced-motion static freeze; scales smoothly for Normal / Fast / Turbo.
 */
export const RavenGuardFxCanvas: React.FC<RavenGuardFxCanvasProps> = React.memo(
  ({ ambushMult, seq, fastMode = false, isTurboMode = false }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const bannerRef = useRef<HTMLDivElement | null>(null);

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

      const durationMs = isTurboMode ? 220 : fastMode ? 480 : 1080;
      const rng = mulberry32(seq * 2654435761 + 0x517cc1b7);

      // 4 iconic Corvus Corax parallel Lightning Claw tracks tearing top-left -> bottom-right
      const claws: ClawTrack[] = [
        {
          x0: 0.08,
          y0: 0.04,
          cx: 0.49,
          cy: 0.29,
          x1: 0.94,
          y1: 0.72,
          delay: 0.03,
          maxWidth: 11.5,
          coreColor: '#FFFFFF',
          edgeColor: '#67E8F9',
          glowColor: 'rgba(14, 165, 233, 0.55)',
          seed: 1.2,
        },
        {
          x0: 0.05,
          y0: 0.16,
          cx: 0.46,
          cy: 0.44,
          x1: 0.91,
          y1: 0.87,
          delay: 0.075,
          maxWidth: 14.5,
          coreColor: '#FFFBEB',
          edgeColor: '#38BDF8',
          glowColor: 'rgba(56, 189, 248, 0.62)',
          seed: 3.7,
        },
        {
          x0: 0.12,
          y0: 0.30,
          cx: 0.48,
          cy: 0.58,
          x1: 0.84,
          y1: 0.97,
          delay: 0.12,
          maxWidth: 11.0,
          coreColor: '#FEF9C3',
          edgeColor: '#FBBF24',
          glowColor: 'rgba(245, 158, 11, 0.52)',
          seed: 6.1,
        },
        {
          x0: 0.21,
          y0: -0.02,
          cx: 0.59,
          cy: 0.22,
          x1: 0.97,
          y1: 0.56,
          delay: 0.16,
          maxWidth: 8.5,
          coreColor: '#F0F9FF',
          edgeColor: '#7DD3FC',
          glowColor: 'rgba(34, 211, 238, 0.48)',
          seed: 8.9,
        },
      ];

      // 16 obsidian raven feathers erupting out of the shadow veil
      const featherCount = isTurboMode ? 8 : 16;
      const feathers: Feather[] = Array.from({ length: featherCount }, (_, i) => {
        const u = (i + rng()) / featherCount;
        return {
          x: width * (0.08 + u * 0.84),
          y: height * (0.08 + rng() * 0.78),
          vx: (35 + rng() * 95) * (rng() > 0.25 ? 1 : -0.6),
          vy: 18 + rng() * 58,
          angle: -0.9 + rng() * 1.8,
          vAngle: (rng() - 0.5) * 3.8,
          len: 14 + rng() * 14,
          width: 4.5 + rng() * 3.5,
          swayFreq: 5 + rng() * 5,
          swayAmp: 12 + rng() * 20,
          phase: rng() * Math.PI * 2,
          delay: rng() * 0.18,
          rimTint: i % 3 === 0 ? 'rgba(251,191,36,0.72)' : 'rgba(103,232,249,0.75)',
        };
      });

      // Directional high-energy metallic sparks shearing off the 4 claw trajectories
      const sparkCount = isTurboMode ? 22 : 52;
      const sparks: ClawSpark[] = Array.from({ length: sparkCount }, (_, i) => {
        const claw = claws[i % claws.length];
        const tSample = 0.1 + rng() * 0.84;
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
        const spread = (rng() - 0.5) * 1.05;
        const speed = 135 + rng() * 260;
        const palette = ['#FFFFFF', '#67E8F9', '#38BDF8', '#FEF08A', '#F59E0B'];
        return {
          x: pt.x,
          y: pt.y,
          vx: Math.cos(tangentAngle + spread) * speed,
          vy: Math.sin(tangentAngle + spread) * speed,
          life: 0,
          maxLife: 0.26 + rng() * 0.34,
          len: 8 + rng() * 16,
          width: 1.2 + rng() * 1.6,
          color: palette[i % palette.length],
          delay: claw.delay + tSample * 0.18,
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

        ctx.clearRect(0, 0, width, height);

        // 1. Corax Shadow-Veil Eclipse backdrop (brief nocturnal contrast surge)
        const veilAlpha =
          p < 0.14
            ? (p / 0.14) * 0.54
            : p < 0.7
              ? 0.54 * (1 - ((p - 0.14) / 0.56) * 0.4)
              : 0.32 * (1 - (p - 0.7) / 0.3);

        if (veilAlpha > 0.01) {
          const vg = ctx.createRadialGradient(
            width * 0.5,
            height * 0.5,
            width * 0.12,
            width * 0.5,
            height * 0.5,
            width * 0.75,
          );
          vg.addColorStop(0, `rgba(7, 11, 24, ${(veilAlpha * 0.55).toFixed(3)})`);
          vg.addColorStop(0.65, `rgba(4, 7, 18, ${(veilAlpha * 0.88).toFixed(3)})`);
          vg.addColorStop(1, `rgba(2, 4, 12, ${veilAlpha.toFixed(3)})`);
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, width, height);
        }

        // 2. Brief cyan-white specular flash right as the middle claws bisect the board
        const flashWindow = p >= 0.1 && p <= 0.34 ? Math.sin(((p - 0.1) / 0.24) * Math.PI) : 0;
        if (flashWindow > 0.01) {
          const fg = ctx.createLinearGradient(0, 0, width, height);
          fg.addColorStop(0, 'rgba(56, 189, 248, 0)');
          fg.addColorStop(0.45, `rgba(186, 230, 253, ${(flashWindow * 0.26).toFixed(3)})`);
          fg.addColorStop(0.55, `rgba(254, 240, 138, ${(flashWindow * 0.22).toFixed(3)})`);
          fg.addColorStop(1, 'rgba(14, 165, 233, 0)');
          ctx.fillStyle = fg;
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
            localP < 0.15
              ? localP / 0.15
              : localP > 0.72
                ? Math.max(0, 1 - (localP - 0.72) / 0.28)
                : 0.92;
          if (fAlpha > 0.02) {
            drawRavenFeather(ctx, f, fAlpha);
          }
        }

        // 4. Four Tapered Corax Lightning Claw Energy Slashes
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const electricStep = Math.floor(elapsed / 38);

        for (const claw of claws) {
          const localP = clamp01((p - claw.delay) / 0.82);
          if (localP <= 0) continue;

          const x0 = claw.x0 * width;
          const y0 = claw.y0 * height;
          const cx = claw.cx * width;
          const cy = claw.cy * height;
          const x1 = claw.x1 * width;
          const y1 = claw.y1 * height;

          // Leading head slices swiftly across [0..0.34]; trailing edge chases and dissolves cleanly
          const headT = easeOutExpo(clamp01(localP / 0.34));
          const tailT = localP < 0.22 ? 0 : easeOutCubic(clamp01((localP - 0.22) / 0.72)) * 0.88;
          const fade = localP > 0.52 ? Math.max(0, 1 - (localP - 0.52) / 0.48) : 1;
          const widthScale = (1 - clamp01((localP - 0.25) / 0.75) * 0.62) * (0.45 + 0.55 * fade);

          // Scorched afterburn scar left across the board
          if (headT > 0.12 && fade > 0.04) {
            ctx.save();
            ctx.globalAlpha = fade * 0.42;
            const scarGrad = ctx.createLinearGradient(x0, y0, x1, y1);
            scarGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
            scarGrad.addColorStop(0.3, claw.edgeColor);
            scarGrad.addColorStop(0.7, '#F59E0B');
            scarGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cx,
              cy,
              x1,
              y1,
              0,
              headT,
              claw.maxWidth * 0.26,
              scarGrad,
            );
            ctx.restore();
          }

          if (headT > tailT + 0.02 && fade > 0.02) {
            // Pass A: Wide electric cyan-cobalt outer plasma corona
            ctx.save();
            ctx.globalAlpha = fade * 0.58;
            ctx.shadowColor = claw.edgeColor;
            ctx.shadowBlur = 18;
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cx,
              cy,
              x1,
              y1,
              tailT,
              headT,
              claw.maxWidth * 1.42 * widthScale,
              claw.glowColor,
            );
            ctx.restore();

            // Pass B: Luminous cyan-to-amber tapered blade body
            ctx.save();
            ctx.globalAlpha = fade * 0.94;
            const bladeGrad = ctx.createLinearGradient(x0, y0, x1, y1);
            bladeGrad.addColorStop(0, '#38BDF8');
            bladeGrad.addColorStop(0.45, claw.edgeColor);
            bladeGrad.addColorStop(0.82, '#FEF08A');
            bladeGrad.addColorStop(1, '#FFFFFF');
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cx,
              cy,
              x1,
              y1,
              tailT,
              headT,
              claw.maxWidth * 0.82 * widthScale,
              bladeGrad,
            );
            ctx.restore();

            // Pass C: Razor-thin blinding white-hot center spine
            ctx.save();
            ctx.globalAlpha = fade;
            drawTaperedBlade(
              ctx,
              x0,
              y0,
              cx,
              cy,
              x1,
              y1,
              Math.min(headT - 0.02, tailT + 0.05),
              headT,
              claw.maxWidth * 0.34 * widthScale,
              claw.coreColor,
            );
            ctx.restore();

            // Pass D: Crackling electric lightning tendrils snapping along the slash
            if (localP < 0.76) {
              ctx.save();
              ctx.globalAlpha = fade * 0.88;
              ctx.shadowColor = '#38BDF8';
              ctx.shadowBlur = 8;
              drawClawLightningArc(
                ctx,
                x0,
                y0,
                cx,
                cy,
                x1,
                y1,
                tailT,
                headT,
                11 * widthScale + 3,
                electricStep * 2.3 + claw.seed,
                '#BAE6FD',
                1.6,
              );
              ctx.restore();
            }

            // Pass E: Incandescent leading claw tip flare during active slice
            if (headT > 0.05 && headT < 0.98 && localP < 0.45) {
              const tip = evalQuadBezier(x0, y0, cx, cy, x1, y1, headT);
              const tipR = 16 * (1 - localP * 1.4);
              if (tipR > 2) {
                const tg = ctx.createRadialGradient(tip.x, tip.y, 0.5, tip.x, tip.y, tipR);
                tg.addColorStop(0, 'rgba(255,255,255,0.98)');
                tg.addColorStop(0.35, 'rgba(103,232,249,0.75)');
                tg.addColorStop(1, 'rgba(14,165,233,0)');
                ctx.fillStyle = tg;
                ctx.beginPath();
                ctx.arc(tip.x, tip.y, tipR, 0, Math.PI * 2);
                ctx.fill();
              }
            }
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
          ctx.globalAlpha = (1 - sp) * 0.95;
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

        // 6. Drive tactical Raven Guard banner via rAF (immune to prefers-reduced-motion)
        if (bannerRef.current) {
          const enter = easeOutCubic(clamp01((p - 0.08) / 0.18));
          const exit = p > 0.78 ? 1 - clamp01((p - 0.78) / 0.22) : 1;
          const alpha = enter * exit;
          const scale = 0.76 + enter * 0.28 - (1 - exit) * 0.06;
          const yOff = (1 - enter) * 10 - (1 - exit) * 6;
          bannerRef.current.style.opacity = alpha.toFixed(3);
          bannerRef.current.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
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
    }, [seq, ambushMult, fastMode, isTurboMode]);

    const multDisplay = ambushMult.toFixed(2).replace(/\.00$/, '');

    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {/* Crisp Chamfered Raven Guard Shadow-Steel Banner */}
        <div
          ref={bannerRef}
          style={{ opacity: 0, willChange: 'transform, opacity' }}
          className="relative z-10 flex items-center gap-2.5 rounded-md border border-cyan-300/85 bg-[#060913]/94 px-3.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.92),0_0_24px_rgba(34,211,238,0.52),inset_0_1px_0_rgba(186,230,253,0.4)]"
        >
          {/* Corner Brackets */}
          <span className="pointer-events-none absolute -top-px -left-px h-2 w-2 border-t-2 border-l-2 border-amber-300" />
          <span className="pointer-events-none absolute -bottom-px -right-px h-2 w-2 border-b-2 border-r-2 border-amber-300" />

          {/* Bespoke 4-Blade Lightning Claw Emblem */}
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
      </div>
    );
  },
);
RavenGuardFxCanvas.displayName = 'RavenGuardFxCanvas';
