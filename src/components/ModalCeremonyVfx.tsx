import React, { useEffect, useRef } from 'react';

/* ── Shared helpers ── */
function setupFullCanvas(canvas: HTMLCanvasElement) {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  return { width, height, dpr };
}

/* ── 1. Augment STC Selection Ceremony (Sunburst Rays + Rising Data Motes + Reroll Burst) ── */
interface AugmentParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  spark: boolean;
  life: number;
  maxLife: number;
}

export const AugmentCeremonyCanvas: React.FC<{
  tierColorHex: string;
  burstSeq: number;
}> = ({ tierColorHex, burstSeq }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<AugmentParticle[]>([]);
  const ringTimeRef = useRef<number>(-10);
  const prevBurstRef = useRef<number>(burstSeq);
  const elapsedRef = useRef<number>(0);

  // Fire radial shockwave + 55 sparks whenever burstSeq increments (reroll or install)
  useEffect(() => {
    if (burstSeq === prevBurstRef.current) return;
    prevBurstRef.current = burstSeq;
    ringTimeRef.current = elapsedRef.current;

    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const cx = width * 0.5;
    const cy = height * 0.45;
    const palette = [tierColorHex, '#FEF08A', '#FFFFFF', '#F59E0B'];

    for (let i = 0; i < 55; i++) {
      const ang = (Math.PI * 2 * i) / 55 + (Math.random() - 0.5) * 0.12;
      const spd = 160 + Math.random() * 420;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 3.5,
        alpha: 1,
        color: palette[i % palette.length],
        spark: true,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.5,
      });
    }
  }, [burstSeq, tierColorHex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let { width, height, dpr } = setupFullCanvas(canvas);
    const onResize = () => {
      ({ width, height, dpr } = setupFullCanvas(canvas));
    };
    window.addEventListener('resize', onResize);

    const palette = [tierColorHex, '#FDE68A', '#F59E0B', '#FFFBEB'];
    const particles = particlesRef.current;
    particles.length = 0;

    // Seed 95 continuous rising sacred embers / STC motes
    for (let i = 0; i < 95; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 28,
        vy: -(32 + Math.random() * 68),
        size: 1.5 + Math.random() * 3.2,
        alpha: 0.25 + Math.random() * 0.65,
        color: palette[i % palette.length],
        spark: false,
        life: Math.random(),
        maxLife: 1,
      });
    }

    ringTimeRef.current = 0;

    let rafId = 0;
    const start = performance.now();
    let last = start;

    const frame = (now: number) => {
      const elapsed = (now - start) / 1000;
      elapsedRef.current = elapsed;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.34;
      const maxR = Math.hypot(width, height) * 0.72;

      // 1. Rotating celestial Mechanicus sunburst rays
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(elapsed * 0.085);
      const rayCount = 18;
      for (let i = 0; i < rayCount; i++) {
        const a0 = (Math.PI * 2 * i) / rayCount;
        const spread = (Math.PI * 2) / (rayCount * 2.8);
        const grad = ctx.createRadialGradient(0, 0, 40, 0, 0, maxR);
        grad.addColorStop(0, `${tierColorHex}2E`);
        grad.addColorStop(0.32, i % 2 === 0 ? 'rgba(253, 224, 71, 0.1)' : `${tierColorHex}14`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxR, a0 - spread * 0.5, a0 + spread * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Soft breathing central atmospheric aura
      const auraPulse = 0.22 + Math.sin(elapsed * 1.9) * 0.05;
      const auraGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.52);
      auraGrad.addColorStop(0, `${tierColorHex}55`);
      auraGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.1)');
      auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = auraPulse * 2.1;
      ctx.fillStyle = auraGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // 3. Expanding shockwave ring on open or reroll/install burst
      const ringAge = elapsed - ringTimeRef.current;
      if (ringAge >= 0 && ringAge < 0.95) {
        const t = ringAge / 0.95;
        const eased = 1 - Math.pow(1 - t, 3);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.strokeStyle = tierColorHex;
        ctx.shadowColor = tierColorHex;
        ctx.shadowBlur = 18;
        ctx.lineWidth = Math.max(1.5, 5.5 * (1 - t));
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.45, 60 + eased * Math.min(width, height) * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Particles (ambient rising motes + burst sparks)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.spark) {
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const a = 1 - p.life / p.maxLife;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          p.x += p.vx * dt + Math.sin(elapsed * 1.4 + i) * 14 * dt;
          p.y += p.vy * dt;
          if (p.y < -20) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 16;
          if (p.x > width + 20) p.x = -16;

          const twinkle = 0.62 + Math.sin(elapsed * 3.1 + i * 1.7) * 0.38;
          ctx.save();
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 7;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [tierColorHex]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};

/* ── 2. Victory Celebration Ceremony (Golden Rays + 140 Confetti Burst + Rising Embers) ── */
interface VictoryParticle {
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

export const VictoryCeremonyCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let { width, height, dpr } = setupFullCanvas(canvas);
    const onResize = () => {
      ({ width, height, dpr } = setupFullCanvas(canvas));
    };
    window.addEventListener('resize', onResize);

    const palette = ['#FEF08A', '#FACC15', '#F59E0B', '#FFFFFF', '#FB7185', '#FDE68A'];
    const particles: VictoryParticle[] = [];

    // Initial 140-particle triumphant burst
    const cx = width * 0.5;
    const cy = height * 0.36;
    for (let i = 0; i < 140; i++) {
      const ang = (Math.PI * 2 * i) / 140 + (Math.random() - 0.5) * 0.14;
      const spd = 140 + Math.random() * 520;
      const ember = i % 3 === 0;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (ember ? 60 : 180),
        w: ember ? 2.5 + Math.random() * 3 : 6 + Math.random() * 7,
        h: ember ? 2.5 + Math.random() * 3 : 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        color: palette[i % palette.length],
        alpha: 0.96,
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
      const centerY = height * 0.32;
      const maxR = Math.hypot(width, height) * 0.78;

      // 1. Twin counter-rotating cathedral sunburst layers
      const drawRayLayer = (count: number, speed: number, colorA: string, colorB: string) => {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(elapsed * speed);
        for (let i = 0; i < count; i++) {
          const a0 = (Math.PI * 2 * i) / count;
          const spread = (Math.PI * 2) / (count * 2.5);
          const grad = ctx.createRadialGradient(0, 0, 30, 0, 0, maxR);
          grad.addColorStop(0, i % 2 === 0 ? colorA : colorB);
          grad.addColorStop(0.5, i % 4 === 0 ? 'rgba(250, 204, 21, 0.08)' : 'rgba(245, 158, 11, 0.04)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxR, a0 - spread * 0.5, a0 + spread * 0.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };
      drawRayLayer(16, 0.14, 'rgba(254, 240, 138, 0.24)', 'rgba(245, 158, 11, 0.14)');
      drawRayLayer(12, -0.08, 'rgba(255, 255, 255, 0.1)', 'rgba(244, 63, 94, 0.08)');

      // 2. Periodic expanding golden shockwave rings
      const cycle = elapsed % 1.9;
      if (cycle < 1.25) {
        const t = cycle / 1.25;
        const eased = 1 - Math.pow(1 - t, 3);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.58;
        ctx.strokeStyle = '#FEF08A';
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 18;
        ctx.lineWidth = Math.max(1.5, 5.5 * (1 - t));
        ctx.beginPath();
        ctx.arc(centerX, centerY, 50 + eased * Math.min(width, height) * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Continuous golden leaf rain + rising embers
      spawnAcc += dt * 44;
      while (spawnAcc >= 1 && particles.length < 200) {
        spawnAcc -= 1;
        const ember = Math.random() < 0.48;
        particles.push({
          x: Math.random() * width,
          y: ember ? height + 12 : -14,
          vx: (Math.random() - 0.5) * 65,
          vy: ember ? -(75 + Math.random() * 145) : 70 + Math.random() * 130,
          w: ember ? 2.2 + Math.random() * 3.2 : 6 + Math.random() * 6,
          h: ember ? 2.2 + Math.random() * 3.2 : 2.8 + Math.random() * 3.6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.94,
          ember,
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= 0.99;
        p.vy += (p.ember ? -12 : 120) * dt;
        p.x += (p.vx + (p.ember ? 0 : Math.sin(elapsed * 2.5 + i) * 26)) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.alpha -= (p.ember ? 0.24 : 0.18) * dt;

        if (p.alpha <= 0.02 || p.y < -60 || p.y > height + 60) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.ember ? 9 : 4;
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
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};

/* ── 3. Defeat Ruin Storm (120 Ash Flakes & Crimson Embers + Subtle Warp Fracture Flash) ── */
interface DefeatParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vrot: number;
  ember: boolean;
  color: string;
}

export const DefeatCeremonyCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let { width, height, dpr } = setupFullCanvas(canvas);
    const onResize = () => {
      ({ width, height, dpr } = setupFullCanvas(canvas));
    };
    window.addEventListener('resize', onResize);

    const ashPalette = ['#57534E', '#78716C', '#44403C', '#292524'];
    const emberPalette = ['#EF4444', '#F43F5E', '#FB923C', '#FCA5A5'];
    const particles: DefeatParticle[] = [];

    for (let i = 0; i < 120; i++) {
      const ember = i % 3 === 0;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -18 - Math.random() * 44,
        vy: ember ? -(38 + Math.random() * 92) : 28 + Math.random() * 68,
        size: ember ? 1.8 + Math.random() * 3.4 : 2.5 + Math.random() * 4.5,
        alpha: ember ? 0.45 + Math.random() * 0.5 : 0.25 + Math.random() * 0.42,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 4,
        ember,
        color: ember
          ? emberPalette[i % emberPalette.length]
          : ashPalette[i % ashPalette.length],
      });
    }

    let rafId = 0;
    const start = performance.now();
    let last = start;

    const frame = (now: number) => {
      const elapsed = (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Slow breathing crimson abyss glow
      const pulse = 0.22 + Math.sin(elapsed * 1.4) * 0.08;
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        30,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.68,
      );
      grad.addColorStop(0, `rgba(190, 18, 60, ${pulse * 0.72})`);
      grad.addColorStop(0.55, `rgba(127, 29, 29, ${pulse * 0.48})`);
      grad.addColorStop(1, 'rgba(6, 3, 4, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle periodic distant lightning pulse (every ~4.2s)
      const flashPhase = elapsed % 4.2;
      if (flashPhase < 0.16) {
        const a = (1 - flashPhase / 0.16) * 0.14;
        ctx.fillStyle = `rgba(244, 63, 94, ${a})`;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Tumbling ash flakes & rising crimson cinders
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(elapsed * 1.2 + i) * 16) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        if (p.ember && p.y < -20) {
          p.y = height + 16;
          p.x = Math.random() * width;
        } else if (!p.ember && p.y > height + 20) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 16;

        ctx.save();
        ctx.globalAlpha = p.ember
          ? p.alpha * (0.65 + Math.sin(elapsed * 5.2 + i) * 0.35)
          : p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.ember) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.3, p.size * 1.3, p.size * 0.6);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
