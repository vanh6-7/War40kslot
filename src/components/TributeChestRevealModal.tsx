import React, { useEffect, useRef, useState } from 'react';
import { PendingTributeChestReveal } from '../types/game';
import { audioEngine } from '../engine/audio';
import { formatMoney } from '../engine/slotEngine';
import { CoinPhiIcon, TributeChestIcon } from './SymbolIcons';
import { Crown, Sparkles, Ticket, TrendingUp } from 'lucide-react';
import { getStageDimensions, toStageRect } from '../utils/viewportScale';

interface TributeChestRevealModalProps {
  reveal: PendingTributeChestReveal;
  onClaim: () => void;
}

type ModalStage = 'closed' | 'charging' | 'bursting' | 'revealed';

interface FxParticle {
  kind: 'coin' | 'gem' | 'spark' | 'confetti' | 'ember';
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  rot: number;
  vrot: number;
  spin: number;
  vspin: number;
  life: number;
  maxLife: number;
  color: string;
  hiColor: string;
  bouncesLeft: number;
}

interface ChargeStreak {
  angle: number;
  dist: number;
  startDist: number;
  speed: number;
  len: number;
  color: string;
  width: number;
}

interface CanvasRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

interface CelestialArc {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
  color: string;
}

const TIER_FLAVOR: string[] = [
  'Rương đồng mộc mạc của Hạm đội Thuế Vụ.',
  'Két thép Ceramite gia cố chuẩn Astra Militarum.',
  'Hòm bạc chạm khắc cánh Thiên Tướng.',
  'Quách ngọc Cơ Giáo phát ánh lục quang.',
  'Bảo rương Aquila đúc vàng nguyên khối.',
  'Thánh khố Bạch Kim của Vệ Binh Hoàng Gia.',
  'Hòm Tinh Thể Terra chiếu rọi ánh tinh vân.',
  'Đại Khố Ngai Vàng — Ấn Quang Hoàng Đế!',
];

export const TributeChestRevealModal: React.FC<TributeChestRevealModalProps> = ({
  reveal,
  onClaim,
}) => {
  const [stage, setStage] = useState<ModalStage>('closed');
  const stageRef = useRef<ModalStage>('closed');
  const timersRef = useRef<number[]>([]);
  const claimLockRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chestBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerDetonationRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const accent = reveal.accentHex;
  const tierIndex = Math.max(0, Math.min(7, reveal.tierIndex));
  const isGrandTier = tierIndex >= 5;
  const isMythicTier = tierIndex >= 7;

  // === 60FPS FULL-VIEWPORT CANVAS VFX STAGE ===
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const stage = getStageDimensions();
      canvas.width = Math.floor(stage.width * dpr);
      canvas.height = Math.floor(stage.height * dpr);
      canvas.style.width = `${stage.width}px`;
      canvas.style.height = `${stage.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const getChestOrigin = () => {
      const domRect = chestBtnRef.current?.getBoundingClientRect();
      const rect = domRect ? toStageRect(domRect) : null;
      if (rect && rect.width > 0) {
        return {
          cx: rect.left + rect.width * 0.5,
          cy: rect.top + rect.height * 0.48,
        };
      }
      const stage = getStageDimensions();
      return { cx: stage.width * 0.5, cy: stage.height * 0.4 };
    };

    const particles: FxParticle[] = [];
    const streaks: ChargeStreak[] = [];
    const rings: CanvasRing[] = [];
    const arcs: CelestialArc[] = [];

    let ambientTimer = 0;
    let streakTimer = 0;
    let confettiTimer = 0;
    let elapsed = 0;

    // Seed initial floating golden incense embers so modal feels alive immediately
    const { cx: initCx, cy: initCy } = getChestOrigin();
    for (let i = 0; i < 16; i++) {
      particles.push({
        kind: 'ember',
        x: initCx + (Math.random() - 0.5) * 320,
        y: initCy + (Math.random() - 0.3) * 200,
        vx: (Math.random() - 0.5) * 18,
        vy: -18 - Math.random() * 28,
        gravity: -4,
        drag: 0.995,
        size: 2 + Math.random() * 2.5,
        rot: 0,
        vrot: 0,
        spin: Math.random() * Math.PI * 2,
        vspin: 3 + Math.random() * 3,
        life: Math.random() * 1.4,
        maxLife: 1.8 + Math.random() * 1.4,
        color: i % 2 === 0 ? accent : '#FEF08A',
        hiColor: '#FFFFFF',
        bouncesLeft: 0,
      });
    }

    // Triggered at the exact millisecond the seal breaks (420ms after click)
    triggerDetonationRef.current = () => {
      const { cx, cy } = getChestOrigin();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tierPower = 1 + tierIndex * 0.14;
      const countScale = Math.min(1.35, 0.85 + reveal.chestCount * 0.12);

      // 3 staggered concentric shockwave rings
      rings.push(
        {
          x: cx,
          y: cy,
          r: 22,
          maxR: 260 * tierPower,
          life: 0,
          maxLife: 0.48,
          color: '#FFFBEB',
          lineWidth: 6,
        },
        {
          x: cx,
          y: cy,
          r: 14,
          maxR: 350 * tierPower,
          life: 0,
          maxLife: 0.68,
          color: accent,
          lineWidth: 4,
        }
      );
      if (tierIndex >= 4) {
        rings.push({
          x: cx,
          y: cy,
          r: 10,
          maxR: 440 * tierPower,
          life: 0,
          maxLife: 0.85,
          color: '#FEF08A',
          lineWidth: 2.5,
        });
      }

      // 1) Physics-simulated spinning 3D Gold Throne Coins (Φ)
      const coinCount = Math.round((26 + tierIndex * 5) * countScale);
      for (let i = 0; i < coinCount; i++) {
        const spreadAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 0.92;
        const speed = (340 + Math.random() * 440) * (0.9 + tierIndex * 0.04);
        particles.push({
          kind: 'coin',
          x: cx + (Math.random() - 0.5) * 38,
          y: cy - 8 + (Math.random() - 0.5) * 16,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed - 90,
          gravity: 980,
          drag: 0.992,
          size: 8.5 + Math.random() * 5.5,
          rot: (Math.random() - 0.5) * 0.8,
          vrot: (Math.random() - 0.5) * 6,
          spin: Math.random() * Math.PI * 2,
          vspin: 9 + Math.random() * 11,
          life: 0,
          maxLife: 1.35 + Math.random() * 0.85,
          color: i % 4 === 0 ? accent : '#FACC15',
          hiColor: '#FEF9C3',
          bouncesLeft: 1,
        });
      }

      // 2) Faceted Tier Gem Shards exploding outward
      const gemCount = Math.round((14 + tierIndex * 3) * countScale);
      for (let i = 0; i < gemCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 220 + Math.random() * 440;
        particles.push({
          kind: 'gem',
          x: cx + (Math.random() - 0.5) * 24,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 140,
          gravity: 620,
          drag: 0.986,
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          spin: 0,
          vspin: 0,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.65,
          color: i % 2 === 0 ? accent : '#FFFBEB',
          hiColor: '#FFFFFF',
          bouncesLeft: 0,
        });
      }

      // 3) Blazing Star Sparks
      const sparkCount = Math.round((28 + tierIndex * 4) * countScale);
      for (let i = 0; i < sparkCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 160 + Math.random() * 540;
        particles.push({
          kind: 'spark',
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 70,
          gravity: 240,
          drag: 0.96,
          size: 3 + Math.random() * 4.5,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 8,
          spin: 0,
          vspin: 0,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.55,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FEF08A' : accent,
          hiColor: '#FFFFFF',
          bouncesLeft: 0,
        });
      }

      // 4) High-tier Celestial Lightning / Star-Flare Arcs (tier 5–7)
      if (tierIndex >= 5) {
        const arcCount = tierIndex >= 7 ? 7 : 4;
        for (let a = 0; a < arcCount; a++) {
          const pts: Array<{ x: number; y: number }> = [{ x: cx, y: cy }];
          let ax = cx;
          let ay = cy;
          const baseAng = -Math.PI * 0.92 + (a / Math.max(1, arcCount - 1)) * Math.PI * 0.84;
          const segs = 6;
          for (let s = 0; s < segs; s++) {
            const stepLen = (Math.min(vw, vh) * 0.085) * (0.7 + Math.random() * 0.55);
            const ang = baseAng + (Math.random() - 0.5) * 0.65;
            ax += Math.cos(ang) * stepLen;
            ay += Math.sin(ang) * stepLen;
            pts.push({ x: ax, y: ay });
          }
          arcs.push({
            points: pts,
            life: 0,
            maxLife: 0.36 + Math.random() * 0.14,
            color: a % 2 === 0 ? '#FEF9C3' : accent,
          });
        }
      }
    };

    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      const stage = getStageDimensions();
      const vw = stage.width;
      const vh = stage.height;
      ctx.clearRect(0, 0, vw, vh);

      const { cx, cy } = getChestOrigin();
      const curStage = stageRef.current;

      // === STAGE-SPECIFIC EMITTERS ===
      if (curStage === 'closed') {
        ambientTimer -= dt;
        if (ambientTimer <= 0) {
          ambientTimer = isGrandTier ? 0.07 : 0.11;
          particles.push({
            kind: 'ember',
            x: cx + (Math.random() - 0.5) * 250,
            y: cy + 75 + Math.random() * 45,
            vx: (Math.random() - 0.5) * 22,
            vy: -26 - Math.random() * 38,
            gravity: -6,
            drag: 0.995,
            size: 2 + Math.random() * 2.8,
            rot: 0,
            vrot: 0,
            spin: Math.random() * Math.PI * 2,
            vspin: 4,
            life: 0,
            maxLife: 1.7 + Math.random() * 1.1,
            color: Math.random() > 0.35 ? accent : '#FEF08A',
            hiColor: '#FFFFFF',
            bouncesLeft: 0,
          });
        }

        // Orbiting sacred star motes around closed pedestal
        const orbitCount = 3 + Math.min(4, Math.floor(tierIndex / 2));
        for (let i = 0; i < orbitCount; i++) {
          const ang = elapsed * (0.9 + (i % 2) * 0.35) + (i * Math.PI * 2) / orbitCount;
          const rx = 112 + (i % 2) * 22;
          const ry = 96 + (i % 2) * 18;
          const ox = cx + Math.cos(ang) * rx;
          const oy = cy + Math.sin(ang) * ry;
          ctx.save();
          ctx.globalAlpha = 0.5 + 0.35 * Math.sin(elapsed * 4 + i);
          ctx.fillStyle = i % 2 === 0 ? '#FEF9C3' : accent;
          ctx.beginPath();
          ctx.arc(ox, oy, 2.2 + (i % 2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (curStage === 'charging') {
        // Converging energy filaments streaking inward to the chest lock!
        streakTimer -= dt;
        if (streakTimer <= 0) {
          streakTimer = 0.018;
          const ang = Math.random() * Math.PI * 2;
          const startDist = 175 + Math.random() * 135;
          streaks.push({
            angle: ang,
            dist: startDist,
            startDist,
            speed: 480 + Math.random() * 340,
            len: 26 + Math.random() * 32,
            color: Math.random() > 0.4 ? accent : '#FEF9C3',
            width: 1.8 + Math.random() * 2.2,
          });
        }
      } else if (curStage === 'revealed') {
        // Subtle ascending golden cathedral beam behind the opened chest
        const beamW = isMythicTier ? 240 : isGrandTier ? 200 : 165;
        const beamGrad = ctx.createLinearGradient(cx, cy + 20, cx, cy - 260);
        beamGrad.addColorStop(0, `${accent}44`);
        beamGrad.addColorStop(0.45, `${accent}18`);
        beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(cx - beamW * 0.32, cy + 12);
        ctx.lineTo(cx + beamW * 0.32, cy + 12);
        ctx.lineTo(cx + beamW * 0.72, cy - 260);
        ctx.lineTo(cx - beamW * 0.72, cy - 260);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Celebratory drifting gold-leaf confetti & stardust
        confettiTimer -= dt;
        if (confettiTimer <= 0) {
          confettiTimer = isGrandTier ? 0.065 : 0.1;
          const isLeaf = Math.random() > 0.42;
          particles.push({
            kind: isLeaf ? 'confetti' : 'ember',
            x: cx + (Math.random() - 0.5) * Math.min(vw * 0.76, 680),
            y: isLeaf ? cy - 190 - Math.random() * 70 : cy + 40 + Math.random() * 80,
            vx: (Math.random() - 0.5) * 44,
            vy: isLeaf ? 52 + Math.random() * 58 : -36 - Math.random() * 44,
            gravity: isLeaf ? 22 : -8,
            drag: 0.992,
            size: isLeaf ? 5 + Math.random() * 4 : 2.2 + Math.random() * 2.4,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 5,
            spin: Math.random() * Math.PI * 2,
            vspin: 5 + Math.random() * 6,
            life: 0,
            maxLife: isLeaf ? 2.4 + Math.random() * 1.2 : 1.6 + Math.random() * 0.8,
            color: Math.random() > 0.38 ? accent : '#FEF08A',
            hiColor: '#FFFFFF',
            bouncesLeft: 0,
          });
        }
      }

      // === UPDATE & DRAW CONVERGING CHARGE STREAKS ===
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.dist -= s.speed * dt;
        if (s.dist <= 12) {
          streaks.splice(i, 1);
          continue;
        }
        const x0 = cx + Math.cos(s.angle) * s.dist;
        const y0 = cy + Math.sin(s.angle) * s.dist;
        const tailDist = Math.min(s.startDist, s.dist + s.len);
        const x1 = cx + Math.cos(s.angle) * tailDist;
        const y1 = cy + Math.sin(s.angle) * tailDist;
        const alpha = Math.min(1, (1 - s.dist / s.startDist) * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x0, y0);
        ctx.stroke();
        ctx.restore();
      }

      // === UPDATE & DRAW SHOCKWAVE RINGS ===
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const t = r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        const rad = r.r + (r.maxR - r.r) * ease;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.92;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1, r.lineWidth * (1 - t * 0.72));
        ctx.beginPath();
        ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // === UPDATE & DRAW CELESTIAL ARCS ===
      for (let i = arcs.length - 1; i >= 0; i--) {
        const a = arcs[i];
        a.life += dt;
        if (a.life >= a.maxLife) {
          arcs.splice(i, 1);
          continue;
        }
        const alpha = 1 - a.life / a.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha * 0.95;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        a.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // === UPDATE & DRAW PHYSICS PARTICLES ===
      const floorY = vh - 22;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.spin += p.vspin * dt;

        if (p.bouncesLeft > 0 && p.y > floorY) {
          p.y = floorY;
          p.vy = -Math.abs(p.vy) * 0.44;
          p.vx *= 0.74;
          p.bouncesLeft -= 1;
        }

        const t = p.life / p.maxLife;
        const alpha = t < 0.14 ? t / 0.14 : t > 0.72 ? (1 - t) / 0.28 : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === 'coin') {
          // 3D foreshortened tumbling Gold Throne Coin (Φ)
          const cosS = Math.cos(p.spin);
          const rx = Math.max(1.8, Math.abs(cosS) * p.size);
          const ry = p.size;
          // Coin edge thickness
          ctx.fillStyle = '#92400E';
          ctx.beginPath();
          ctx.ellipse(cosS >= 0 ? -1.4 : 1.4, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          // Metallic face
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          // Inner specular rim
          ctx.strokeStyle = p.hiColor;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, Math.max(0.8, rx * 0.72), ry * 0.72, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Crisp "Φ" mark when coin faces camera
          if (Math.abs(cosS) > 0.42 && p.size >= 9) {
            ctx.fillStyle = '#451A03';
            ctx.font = `900 ${Math.round(p.size * 1.15)}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Φ', 0, 0.5);
          }
        } else if (p.kind === 'gem') {
          const r = p.size;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.68, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.68, 0);
          ctx.closePath();
          ctx.fill();
          // Bright top facet
          ctx.fillStyle = p.hiColor;
          ctx.globalAlpha *= 0.75;
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.85);
          ctx.lineTo(r * 0.42, -r * 0.1);
          ctx.lineTo(-r * 0.25, -r * 0.1);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'spark') {
          const r = p.size;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.5);
          ctx.lineTo(r * 0.36, -r * 0.36);
          ctx.lineTo(r * 1.5, 0);
          ctx.lineTo(r * 0.36, r * 0.36);
          ctx.lineTo(0, r * 1.5);
          ctx.lineTo(-r * 0.36, r * 0.36);
          ctx.lineTo(-r * 1.5, 0);
          ctx.lineTo(-r * 0.36, -r * 0.36);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'confetti') {
          const w = p.size;
          const h = Math.max(1.5, Math.abs(Math.cos(p.spin)) * p.size * 0.58);
          ctx.fillStyle = p.color;
          ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        } else {
          // Floating warm ember mote
          const pulse = 0.72 + 0.28 * Math.sin(p.spin);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * pulse, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      triggerDetonationRef.current = null;
    };
  }, [accent, isGrandTier, isMythicTier, reveal.chestCount, tierIndex]);

  const handleOpenChest = () => {
    if (stage !== 'closed') return;
    setStage('charging');
    audioEngine.playTributeChestBurst();

    // 420ms escalating tension rattle -> seal shatters & treasure fountain erupts!
    const tDetonate = window.setTimeout(() => {
      setStage('bursting');
      triggerDetonationRef.current?.();
    }, 420);

    // Fan in reward cards cleanly after peak burst
    const tReveal = window.setTimeout(
      () => {
        setStage('revealed');
        audioEngine.playLevelUp();
      },
      tierIndex >= 6 ? 940 : 780
    );

    timersRef.current.push(tDetonate, tReveal);
  };

  const handleConfirmClaim = () => {
    if (stage !== 'revealed' || claimLockRef.current) return;
    claimLockRef.current = true;
    onClaim();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (stage === 'closed') {
          handleOpenChest();
        } else if (stage === 'revealed') {
          handleConfirmClaim();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const isOpeningSequence = stage === 'charging' || stage === 'bursting';
  const isChestOpen = stage === 'bursting' || stage === 'revealed';
  const auraSize = isMythicTier
    ? 'h-[380px] w-[380px]'
    : isGrandTier
      ? 'h-[330px] w-[330px]'
      : 'h-[270px] w-[270px]';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 42%, ${accent}33 0%, rgba(10,7,5,0.93) 54%, rgba(4,3,2,0.98) 100%)`,
        backdropFilter: 'blur(5px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Khai mở ${reveal.tierLabel}`}
    >
      {/* Full-Viewport 60fps Canvas VFX Layer (Embers -> Charge Filaments -> Coin/Gem Fountain -> Celebration) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[71]"
      />

      <div className="relative z-[72] flex w-full max-w-3xl flex-col items-center">
        {/* Top Kicker & Title */}
        <div className="mb-3 text-center">
          <div
            className="text-[11px] font-bold uppercase tracking-[0.22em]"
            style={{ color: accent }}
          >
            {stage === 'closed'
              ? 'Lượt Quay Thập Luân Hoàn Tất'
              : stage === 'charging'
                ? 'Đang Phá Ấn Thánh Khố...'
                : stage === 'bursting'
                  ? 'Thánh Ấn Đã Vỡ!'
                  : `Khai Mở ${reveal.chestCount} Lần Thưởng`}
          </div>
          <h2
            className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-wide drop-shadow-[0_4px_18px_rgba(0,0,0,0.92)]"
            style={{ color: isMythicTier ? '#FEF08A' : '#FFFBEB' }}
          >
            {reveal.tierLabel}
          </h2>
          <p className="mt-1 text-xs text-stone-300">
            {TIER_FLAVOR[tierIndex]}
          </p>
        </div>

        {/* Center Stage Interactive Reliquary Chest */}
        <div className="relative flex h-56 w-full items-center justify-center">
          {/* Ambient radial glow halo */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute rounded-full transition-all duration-500 ${auraSize} ${
              stage === 'bursting'
                ? 'scale-150 opacity-100'
                : stage === 'charging'
                  ? 'scale-110 opacity-95'
                  : stage === 'revealed'
                    ? 'scale-115 opacity-90'
                    : 'opacity-72'
            }`}
            style={{
              background: `radial-gradient(circle, ${accent}5C 0%, ${accent}22 44%, transparent 72%)`,
            }}
          />

          {/* Rotating sacred ring for tier 3+ */}
          {tierIndex >= 3 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-dashed animate-tribute-orbit"
              style={{
                borderColor: `${accent}88`,
                boxShadow: `0 0 28px ${accent}38`,
              }}
            />
          )}

          {/* Second counter-rotating halo ring for tier 6–7 */}
          {tierIndex >= 6 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-64 w-64 rounded-full border animate-tribute-orbit-rev"
              style={{
                borderColor: `${accent}54`,
                boxShadow: `inset 0 0 24px ${accent}22`,
              }}
            />
          )}

          {/* Seal-Shatter Detonation Flash + Rotating Volumetric God-Rays */}
          {isChestOpen && (
            <>
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute h-80 w-80 rounded-full ${
                  stage === 'bursting' ? 'animate-chest-ray-burst' : 'opacity-45 animate-tribute-orbit'
                }`}
                style={{
                  background: `repeating-conic-gradient(from 0deg, ${accent}99 0deg 10deg, transparent 10deg 26deg)`,
                  filter: 'blur(2px)',
                }}
              />
              {stage === 'bursting' && (
                <>
                  {/* Blinding white-gold seal break flash */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-64 w-64 rounded-full animate-tribute-shatter-flash"
                    style={{
                      background: `radial-gradient(circle, #FFFFFF 0%, #FEF08A 34%, ${accent}99 62%, transparent 78%)`,
                    }}
                  />
                  {/* Twin staggered DOM shockwave rings */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-36 w-36 rounded-full border-4 animate-tribute-shock"
                    style={{ borderColor: '#FEF9C3' }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-40 w-40 rounded-full border-2 animate-tribute-shock"
                    style={{ borderColor: accent, animationDelay: '75ms' }}
                  />
                </>
              )}
            </>
          )}

          {/* Clickable Giant Reliquary Chest */}
          <button
            ref={chestBtnRef}
            type="button"
            onClick={handleOpenChest}
            disabled={stage !== 'closed'}
            aria-label={stage === 'closed' ? `Bấm để mở ${reveal.tierLabel}` : reveal.tierLabel}
            className={`group relative z-10 flex h-44 w-44 sm:h-48 sm:w-48 items-center justify-center rounded-3xl border-2 transition-transform focus:outline-none ${
              stage === 'closed'
                ? 'cursor-pointer animate-tribute-float hover:scale-105 active:scale-95'
                : stage === 'charging'
                  ? 'animate-chest-rattle cursor-wait'
                  : stage === 'bursting'
                    ? 'animate-chest-burst-pop cursor-wait'
                    : 'scale-100 cursor-default'
            }`}
            style={{
              borderColor: stage === 'bursting' ? '#FEF9C3' : accent,
              background:
                stage === 'charging'
                  ? `radial-gradient(circle at 50% 45%, #FEF9C366 0%, ${accent}48 36%, #1C130C 74%, #0C0906 100%)`
                  : `radial-gradient(circle at 50% 35%, ${accent}40 0%, #1C130C 68%, #0C0906 100%)`,
              boxShadow:
                stage === 'closed'
                  ? `0 18px 48px rgba(0,0,0,0.86), 0 0 42px ${accent}5C, inset 0 0 24px ${accent}2E`
                  : stage === 'charging'
                    ? `0 18px 54px rgba(0,0,0,0.9), 0 0 78px ${accent}CC, inset 0 0 46px #FEF08A66`
                    : `0 22px 62px rgba(0,0,0,0.9), 0 0 72px ${accent}99, inset 0 0 42px ${accent}44`,
            }}
          >
            {/* Inner filigree corner ticks */}
            <span className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 border-t-2 border-l-2 rounded-tl-md opacity-85" style={{ borderColor: accent }} />
            <span className="pointer-events-none absolute top-2 right-2 h-3.5 w-3.5 border-t-2 border-r-2 rounded-tr-md opacity-85" style={{ borderColor: accent }} />
            <span className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 border-b-2 border-l-2 rounded-bl-md opacity-85" style={{ borderColor: accent }} />
            <span className="pointer-events-none absolute bottom-2 right-2 h-3.5 w-3.5 border-b-2 border-r-2 rounded-br-md opacity-85" style={{ borderColor: accent }} />

            {/* Subtle diagonal metallic gleam on closed chest pedestal */}
            {stage === 'closed' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]"
              >
                <span className="animate-tribute-btn-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              </span>
            )}

            <TributeChestIcon
              accentHex={accent}
              tierIndex={tierIndex}
              unlocked
              open={isChestOpen}
              className="relative z-10 h-32 w-32 sm:h-36 sm:w-36 drop-shadow-[0_10px_22px_rgba(0,0,0,0.88)]"
            />

            {/* Count Indicator */}
            <span
              className="pointer-events-none absolute -bottom-3 z-20 rounded-full border-2 bg-[#120D09] px-3 py-0.5 font-mono-num text-xs font-black tracking-wide shadow-lg whitespace-nowrap tabular-nums"
              style={{ borderColor: accent, color: '#FEF9C3' }}
            >
              ×{reveal.chestCount} LẦN THƯỞNG
            </span>
          </button>
        </div>

        {/* Closed prompt OR Opening Status OR Staggered Reward Cards */}
        {stage === 'closed' && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleOpenChest}
              className="relative overflow-hidden rounded-xl border-2 px-7 py-3 font-display text-sm font-extrabold uppercase tracking-wider text-[#140B03] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              style={{
                borderColor: '#FEF08A',
                background: `linear-gradient(180deg, #FEF08A 0%, ${accent} 58%, #92400E 100%)`,
                boxShadow: `0 0 30px ${accent}80`,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px]"
              >
                <span className="animate-tribute-btn-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/65 to-transparent" />
              </span>
              <span className="relative z-10 inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Bấm Vào Hòm Để Mở · Space
              </span>
            </button>
            <div className="font-mono-num text-[11px] text-stone-400 tabular-nums">
              Bảng đã xuất hiện {reveal.chestCount} ký hiệu Hòm Thập Luân — tương ứng {reveal.chestCount} lần rút kho báu
            </div>
          </div>
        )}

        {isOpeningSequence && (
          <div className="mt-6 font-display text-sm font-bold tracking-widest uppercase text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            {stage === 'charging' ? 'Ấn niêm phong đang vỡ...' : 'Kho báu Đế Chế đang khai mở!'}
          </div>
        )}

        {stage === 'revealed' && (
          <div className="mt-4 w-full space-y-3">
            {/* Staggered Fan of Individual Chest Draw Cards with Holographic Sheen */}
            <div className="flex flex-wrap justify-center gap-2.5">
              {reveal.draws.map((d, idx) => (
                <div
                  key={d.drawIndex}
                  className="animate-tribute-card-in relative overflow-hidden flex min-w-[132px] flex-1 max-w-[178px] flex-col rounded-xl border bg-[#16110D]/95 p-2.5 text-center shadow-lg"
                  style={{
                    borderColor: `${accent}94`,
                    animationDelay: `${idx * 95}ms`,
                    boxShadow: `0 10px 26px rgba(0,0,0,0.68), inset 0 1px 0 ${accent}55, inset 0 0 18px ${accent}1A`,
                  }}
                >
                  {/* Holographic metallic sheen sweep across each revealed draw card */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
                  >
                    <span
                      className="animate-tribute-card-sheen absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      style={{ animationDelay: `${idx * 95 + 180}ms` }}
                    />
                  </span>

                  <div
                    className="relative z-10 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: accent }}
                  >
                    Hòm #{d.drawIndex}
                  </div>
                  <div className="relative z-10 mt-1.5 space-y-1 font-mono-num text-xs tabular-nums">
                    <div className="flex items-center justify-center gap-1 font-bold text-amber-300">
                      <CoinPhiIcon className="h-3.5 w-3.5" />
                      <span>+{formatMoney(d.coins)} Φ</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 font-semibold text-emerald-300">
                      <Ticket className="h-3 w-3" />
                      <span>+{d.tickets} Lệnh Ấn · +{d.xp} XP</span>
                    </div>
                    {(d.permSymMult > 0 || d.permPatMult > 0) && (
                      <div className="flex items-center justify-center gap-1 text-[10.5px] font-semibold text-sky-300">
                        <TrendingUp className="h-3 w-3" />
                        <span>
                          {d.permSymMult > 0 ? `+${d.permSymMult.toFixed(2)}× Ký hiệu` : ''}
                          {d.permSymMult > 0 && d.permPatMult > 0 ? ' · ' : ''}
                          {d.permPatMult > 0 ? `+${d.permPatMult.toFixed(2)}× Đội hình` : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Grand Consolidated Summary Strip */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-[#0F0B08]/95 px-4 py-3 text-xs shadow-[0_12px_30px_rgba(0,0,0,0.75)]"
              style={{
                borderColor: `${accent}78`,
                boxShadow: `0 12px 30px rgba(0,0,0,0.75), inset 0 1px 0 ${accent}44`,
              }}
            >
              <div className="space-y-0.5">
                <div className="font-mono-num text-sm font-bold text-amber-100 tabular-nums">
                  Tổng: <span className="text-amber-300">+{formatMoney(reveal.totalCoins)} Φ</span> ·{' '}
                  <span className="text-emerald-300">+{reveal.totalTickets} Lệnh Ấn</span> ·{' '}
                  <span className="text-amber-200">+{reveal.totalXp} XP</span>
                  {(reveal.totalPermSymMult > 0 || reveal.totalPermPatMult > 0) && (
                    <span className="text-sky-300">
                      {' '}· +{reveal.totalPermSymMult.toFixed(2)}× Ký hiệu · +{reveal.totalPermPatMult.toFixed(2)}× Đội hình
                    </span>
                  )}
                </div>
                {(reveal.grantsSlot || reveal.grantsFreeRarity) && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-yellow-300">
                    <Crown className="h-3.5 w-3.5" />
                    <span>
                      {[
                        reveal.grantsSlot ? '+1 Ô Thánh Tích (tối đa +1)' : '',
                        reveal.grantsFreeRarity === 'epic'
                          ? 'Tặng 1 Thánh Tích Thánh Chế'
                          : reveal.grantsFreeRarity === 'legendary'
                            ? 'Tặng 1 Thánh Tích Hoàng Kim'
                            : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleConfirmClaim}
                className="relative overflow-hidden rounded-xl border-2 border-amber-200 px-5 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#140B03] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  background: `linear-gradient(180deg, #FEF08A 0%, ${accent} 62%, #B45309 100%)`,
                  boxShadow: `0 0 24px ${accent}70`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px]"
                >
                  <span className="animate-tribute-btn-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
                </span>
                <span className="relative z-10">Nhận Kho Báu · Space</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
