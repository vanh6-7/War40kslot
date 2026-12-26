import React, { useEffect, useRef } from 'react';

export interface BlackMarketPurchaseEvent {
  seq: number;
  itemId: string;
  itemName: string;
  cost: number;
  headline: string;
  subline: string;
  accentHex: string;
  selectedTraitName?: string;
}

interface BlackMarketPurchaseFxProps {
  event: BlackMarketPurchaseEvent | null;
}

interface VaultParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  secondary?: string;
  maxLife: number;
  delay: number;
  kind: 'spark' | 'ember' | 'shard' | 'silver_glint' | 'rune_dot' | 'smoke' | 'gold_ray';
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function seededRand(seed: number): () => number {
  let s = (seed | 0) || 9187;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/**
 * 60fps Canvas & Inquisitorial Decree stamp overlay inside Kho Mật Tòa Dị Giáo.
 * Renders a completely bespoke animation tailored to the exact item purchased!
 */
export const BlackMarketPurchaseFx: React.FC<BlackMarketPurchaseFxProps> = React.memo(
  ({ event }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      if (!event) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = parent.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(320, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = w * 0.5;
      const cy = h * 0.48;
      const rand = seededRand(event.seq * 4999 + event.itemId.length * 131);
      const totalDur = 1280;

      // Seed item-specific particle choreography
      const particles: VaultParticle[] = [];
      const itemId = event.itemId;

      if (itemId === 'bm_overdrive') {
        // Thermal Melta plasma blast & rising superheated embers
        for (let i = 0; i < 52; i++) {
          const ang = rand() * Math.PI * 2;
          const spd = 120 + rand() * 380;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45,
            size: 3 + rand() * 6,
            rot: ang,
            vrot: (rand() - 0.5) * 6,
            color: rand() < 0.45 ? '#FDE68A' : rand() < 0.78 ? '#F97316' : '#EF4444',
            maxLife: 480 + rand() * 440,
            delay: rand() * 90,
            kind: i % 5 === 0 ? 'smoke' : 'ember',
          });
        }
      } else if (itemId === 'bm_boss_breaker') {
        // Shattering dark-iron chain links + crimson-gold decree sparks
        for (let i = 0; i < 42; i++) {
          const ang = rand() * Math.PI * 2;
          const spd = 150 + rand() * 360;
          const isShard = i < 22;
          particles.push({
            x: cx + (rand() - 0.5) * 140,
            y: cy + (rand() - 0.5) * 32,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 90,
            size: isShard ? 6 + rand() * 7 : 2.5 + rand() * 3.5,
            rot: rand() * Math.PI * 2,
            vrot: (rand() - 0.5) * 16,
            color: isShard ? '#57534E' : '#FBBF24',
            secondary: isShard ? '#F59E0B' : '#FEF08A',
            maxLife: 560 + rand() * 380,
            delay: 140 + rand() * 65,
            kind: isShard ? 'shard' : 'spark',
          });
        }
      } else if (itemId === 'bm_silver_bullets') {
        // Consecrated sterling-silver diamond glints & psychic azure motes
        for (let i = 0; i < 48; i++) {
          const ang = rand() * Math.PI * 2;
          const spd = 110 + rand() * 340;
          particles.push({
            x: cx + (rand() - 0.5) * 90,
            y: cy + (rand() - 0.5) * 40,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 3 + rand() * 4.5,
            rot: rand() * Math.PI,
            vrot: (rand() - 0.5) * 5,
            color: rand() < 0.55 ? '#FFFFFF' : '#7DD3FC',
            maxLife: 520 + rand() * 420,
            delay: 170 + rand() * 140,
            kind: 'silver_glint',
          });
        }
      } else if (itemId.startsWith('bm_smuggled_map_')) {
        // Glowing astrolabe chart nodes & parchment gold/crimson/emerald motes
        const mapCol =
          itemId === 'bm_smuggled_map_symbol'
            ? '#FBBF24'
            : itemId === 'bm_smuggled_map_pattern'
              ? '#FB7185'
              : '#34D399';
        for (let i = 0; i < 38; i++) {
          const ang = rand() * Math.PI * 2;
          const spd = 70 + rand() * 210;
          particles.push({
            x: cx + (rand() - 0.5) * 160,
            y: cy + (rand() - 0.5) * 90,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 25,
            size: 2.5 + rand() * 3.8,
            rot: 0,
            vrot: 0,
            color: rand() < 0.7 ? mapCol : '#FEF3C7',
            maxLife: 560 + rand() * 420,
            delay: 60 + rand() * 220,
            kind: 'rune_dot',
          });
        }
      } else if (itemId === 'bm_iron_anchor') {
        // Heavy iron impact sparks blasting horizontally along the deck
        for (let i = 0; i < 44; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const spdX = side * (160 + rand() * 340);
          const spdY = -(80 + rand() * 240);
          particles.push({
            x: cx + (rand() - 0.5) * 60,
            y: cy + 30,
            vx: spdX,
            vy: spdY,
            size: 2.5 + rand() * 4.5,
            rot: 0,
            vrot: (rand() - 0.5) * 10,
            color: rand() < 0.65 ? '#FBBF24' : '#38BDF8',
            maxLife: 520 + rand() * 360,
            delay: 150 + rand() * 60,
            kind: 'spark',
          });
        }
      } else if (itemId === 'bm_gilded_cannon' || itemId === 'bm_trait_emblem') {
        // Monumental Imperial gold & ruby sunburst sparks
        for (let i = 0; i < 64; i++) {
          const ang = rand() * Math.PI * 2;
          const spd = 120 + rand() * 390;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 30,
            size: 3 + rand() * 5,
            rot: rand() * Math.PI,
            vrot: (rand() - 0.5) * 8,
            color:
              itemId === 'bm_trait_emblem'
                ? rand() < 0.55
                  ? '#FDE68A'
                  : '#F87171'
                : rand() < 0.65
                  ? '#FEF08A'
                  : '#F59E0B',
            maxLife: 580 + rand() * 460,
            delay: 80 + rand() * 140,
            kind: 'silver_glint',
          });
        }
      } else {
        // bm_admiral_pact: Dark crimson-violet blood covenant embers & warp shards
        for (let i = 0; i < 48; i++) {
          const ang = rand() * Math.PI * 2;
          const spd = 100 + rand() * 310;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 20,
            size: 3 + rand() * 5.5,
            rot: rand() * Math.PI,
            vrot: (rand() - 0.5) * 9,
            color: rand() < 0.55 ? '#EF4444' : rand() < 0.82 ? '#C084FC' : '#FDE68A',
            maxLife: 540 + rand() * 440,
            delay: 70 + rand() * 130,
            kind: 'ember',
          });
        }
      }

      const startTime = performance.now();
      let rafId = 0;

      const draw = (now: number) => {
        const elapsed = now - startTime;
        const t = clamp01(elapsed / totalDur);
        ctx.clearRect(0, 0, w, h);

        const fadeOut = 1 - clamp01((t - 0.72) / 0.28);

        // === ITEM-SPECIFIC CENTERPIECE CHOREOGRAPHY ===
        ctx.save();
        if (itemId === 'bm_overdrive') {
          // Expanding molten Melta thermal rings + plasma core bloom
          const p = easeOutExpo(clamp01(elapsed / 680));
          ctx.globalCompositeOperation = 'lighter';
          const coreAlpha = (1 - clamp01(elapsed / 520)) * 0.7;
          if (coreAlpha > 0.01) {
            const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 240 * p + 40);
            g.addColorStop(0, `rgba(255, 247, 214, ${coreAlpha})`);
            g.addColorStop(0.38, `rgba(249, 115, 22, ${coreAlpha * 0.75})`);
            g.addColorStop(0.75, `rgba(220, 38, 38, ${coreAlpha * 0.3})`);
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx, cy, 240 * p + 40, 0, Math.PI * 2);
            ctx.fill();
          }
          for (let rIdx = 0; rIdx < 3; rIdx++) {
            const rp = clamp01((elapsed - rIdx * 85) / 620);
            if (rp <= 0 || rp >= 1) continue;
            const rad = 28 + easeOutCubic(rp) * (250 + rIdx * 55);
            ctx.strokeStyle =
              rIdx === 0
                ? `rgba(254, 240, 138, ${(1 - rp) * 0.9})`
                : `rgba(249, 115, 22, ${(1 - rp) * 0.75})`;
            ctx.lineWidth = (5.5 - rIdx * 1.2) * (1 - rp * 0.6);
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (itemId === 'bm_boss_breaker') {
          // Taut iron chains across vault snapping cleanly at 160ms under crimson seal slam!
          const snapAt = 165;
          if (elapsed < snapAt) {
            const p = clamp01(elapsed / snapAt);
            ctx.strokeStyle = `rgba(168, 162, 158, ${0.85 * p})`;
            ctx.lineWidth = 7;
            ctx.setLineDash([16, 8]);
            ctx.beginPath();
            ctx.moveTo(w * 0.12, h * 0.25);
            ctx.lineTo(w * 0.88, h * 0.72);
            ctx.moveTo(w * 0.88, h * 0.25);
            ctx.lineTo(w * 0.12, h * 0.72);
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            const postT = clamp01((elapsed - snapAt) / 560);
            const snapSplit = easeOutCubic(postT) * 170;
            const alpha = (1 - postT) * 0.85;
            if (alpha > 0.02) {
              ctx.strokeStyle = `rgba(120, 113, 108, ${alpha})`;
              ctx.lineWidth = 6;
              ctx.setLineDash([14, 8]);
              ctx.beginPath();
              // 4 recoiling broken chain tails
              ctx.moveTo(w * 0.12, h * 0.25);
              ctx.lineTo(cx - 24 - snapSplit * 0.7, cy - 14 - snapSplit * 0.4);
              ctx.moveTo(w * 0.88, h * 0.72);
              ctx.lineTo(cx + 24 + snapSplit * 0.7, cy + 14 + snapSplit * 0.4);
              ctx.moveTo(w * 0.88, h * 0.25);
              ctx.lineTo(cx + 24 + snapSplit * 0.7, cy - 14 - snapSplit * 0.4);
              ctx.moveTo(w * 0.12, h * 0.72);
              ctx.lineTo(cx - 24 - snapSplit * 0.7, cy + 14 + snapSplit * 0.4);
              ctx.stroke();
              ctx.setLineDash([]);

              // Crimson-gold decree shockwave ring
              ctx.globalCompositeOperation = 'lighter';
              ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
              ctx.lineWidth = 4 * (1 - postT * 0.5);
              ctx.beginPath();
              ctx.arc(cx, cy, 24 + easeOutExpo(postT) * 210, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        } else if (itemId === 'bm_silver_bullets') {
          // 3 gleaming sterling-silver Psycannon shells chambering into rotating hexagrammic breech!
          ctx.globalCompositeOperation = 'lighter';
          const breechP = easeOutCubic(clamp01(elapsed / 320));
          const ringR = 54 + breechP * 44;

          // Rotating azure-silver hexagram breech ring
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(elapsed * 0.0022);
          ctx.strokeStyle = `rgba(186, 230, 253, ${0.78 * fadeOut})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // Three silver shells sliding sharply from left & locking in formation
          for (let b = 0; b < 3; b++) {
            const bStart = b * 75;
            const slideP = easeOutExpo(clamp01((elapsed - bStart) / 220));
            const targetX = cx + (b - 1) * 56;
            const startX = targetX - 180;
            const bx = startX + (targetX - startX) * slideP;
            const by = cy - 42;
            const bAlpha = clamp01((elapsed - bStart) / 60) * fadeOut;
            if (bAlpha <= 0.01) continue;

            ctx.save();
            ctx.translate(bx, by);
            ctx.globalAlpha = bAlpha;
            // Shell casing + pointed consecrated silver warhead
            const grad = ctx.createLinearGradient(-14, 0, 14, 0);
            grad.addColorStop(0, '#94A3B8');
            grad.addColorStop(0.5, '#FFFFFF');
            grad.addColorStop(1, '#38BDF8');
            ctx.fillStyle = grad;
            ctx.shadowColor = '#38BDF8';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.quadraticCurveTo(9, -10, 8, 16);
            ctx.lineTo(-8, 16);
            ctx.quadraticCurveTo(-9, -10, 0, -24);
            ctx.closePath();
            ctx.fill();

            // Glowing azure ward band on bullet
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(-7, 2, 14, 3.5);
            ctx.restore();

            // Chamber-lock flash ring when shell seats
            const lockAge = elapsed - (bStart + 180);
            if (lockAge > 0 && lockAge < 360) {
              const lp = lockAge / 360;
              ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - lp) * 0.9})`;
              ctx.lineWidth = 2.5 * (1 - lp);
              ctx.beginPath();
              ctx.arc(targetX, by, 10 + easeOutCubic(lp) * 46, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        } else if (itemId.startsWith('bm_smuggled_map_')) {
          // Arcane holographic star-chart / 3x5 tactical grid / warp compass unfurling!
          const mapAccent =
            itemId === 'bm_smuggled_map_symbol'
              ? '251, 191, 36'
              : itemId === 'bm_smuggled_map_pattern'
                ? '251, 113, 133'
                : '52, 211, 153';
          const expand = easeOutCubic(clamp01(elapsed / 380));
          ctx.globalCompositeOperation = 'lighter';

          // Rotating astrolabe rings
          for (let r = 0; r < 2; r++) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate((r === 0 ? 1 : -1) * elapsed * 0.0014);
            ctx.strokeStyle = `rgba(${mapAccent}, ${(r === 0 ? 0.65 : 0.45) * fadeOut})`;
            ctx.lineWidth = r === 0 ? 2 : 1.3;
            ctx.setLineDash(r === 0 ? [12, 6] : [4, 6]);
            ctx.beginPath();
            ctx.arc(0, 0, (r === 0 ? 150 : 102) * expand, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }

          if (itemId === 'bm_smuggled_map_pattern') {
            // 3x5 tactical holo-blueprint grid illuminating
            const gw = 250 * expand;
            const gh = 138 * expand;
            const gx = cx - gw / 2;
            const gy = cy - gh / 2;
            ctx.strokeStyle = `rgba(${mapAccent}, ${0.42 * fadeOut})`;
            ctx.lineWidth = 1.2;
            for (let c = 0; c <= 5; c++) {
              ctx.beginPath();
              ctx.moveTo(gx + (gw * c) / 5, gy);
              ctx.lineTo(gx + (gw * c) / 5, gy + gh);
              ctx.stroke();
            }
            for (let row = 0; row <= 3; row++) {
              ctx.beginPath();
              ctx.moveTo(gx, gy + (gh * row) / 3);
              ctx.lineTo(gx + gw, gy + (gh * row) / 3);
              ctx.stroke();
            }
          } else if (itemId === 'bm_smuggled_map_symbol') {
            // Golden constellation vector web connecting 7 star nodes
            const pts = [
              [-110, -45],
              [-48, -72],
              [12, -25],
              [88, -60],
              [115, 22],
              [35, 58],
              [-76, 42],
            ];
            ctx.strokeStyle = `rgba(${mapAccent}, ${0.58 * fadeOut})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            pts.forEach(([px, py], i) => {
              const x = cx + px * expand;
              const y = cy + py * expand;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
            ctx.closePath();
            ctx.stroke();
            pts.forEach(([px, py]) => {
              ctx.fillStyle = `rgba(254, 243, 199, ${0.9 * fadeOut})`;
              ctx.beginPath();
              ctx.arc(cx + px * expand, cy + py * expand, 4, 0, Math.PI * 2);
              ctx.fill();
            });
          } else {
            // Warp compass rose star (8 points spinning smoothly)
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(elapsed * 0.0018);
            ctx.strokeStyle = `rgba(${mapAccent}, ${0.72 * fadeOut})`;
            ctx.lineWidth = 1.8;
            for (let k = 0; k < 8; k++) {
              const a = (k * Math.PI) / 4;
              const len = (k % 2 === 0 ? 128 : 74) * expand;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
              ctx.stroke();
            }
            ctx.restore();
          }
        } else if (itemId === 'bm_iron_anchor') {
          // Massive Gothic Anchor slam from above + horizontal seismic shockwave!
          const slamAt = 160;
          const dropP = easeOutExpo(clamp01(elapsed / slamAt));
          const ay = cy - 160 + dropP * 145;
          ctx.save();
          ctx.translate(cx, ay);
          ctx.globalAlpha = fadeOut * 0.9;
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 5;
          ctx.shadowColor = '#F59E0B';
          ctx.shadowBlur = 16;
          // Anchor shaft & crossbar & crescent flukes
          ctx.beginPath();
          ctx.arc(0, -38, 10, 0, Math.PI * 2);
          ctx.moveTo(0, -28);
          ctx.lineTo(0, 34);
          ctx.moveTo(-24, -14);
          ctx.lineTo(24, -14);
          ctx.moveTo(-36, 12);
          ctx.quadraticCurveTo(0, 52, 36, 12);
          ctx.stroke();
          ctx.restore();

          if (elapsed >= slamAt) {
            const postP = clamp01((elapsed - slamAt) / 560);
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - postP) * 0.85})`;
            ctx.lineWidth = 4 * (1 - postP * 0.5);
            ctx.beginPath();
            ctx.ellipse(
              cx,
              cy + 26,
              30 + easeOutExpo(postP) * 260,
              10 + easeOutExpo(postP) * 44,
              0,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }
        } else if (itemId === 'bm_gilded_cannon' || itemId === 'bm_trait_emblem') {
          // Monumental Imperial 12-ray sunburst + sacred Rosette shockwave!
          ctx.globalCompositeOperation = 'lighter';
          const rayExpand = easeOutCubic(clamp01(elapsed / 420));
          const isEmblem = itemId === 'bm_trait_emblem';
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(elapsed * 0.0009);
          for (let r = 0; r < 12; r++) {
            ctx.save();
            ctx.rotate((r * Math.PI * 2) / 12);
            const rayLen = (r % 2 === 0 ? 270 : 185) * rayExpand;
            const g = ctx.createLinearGradient(0, 0, rayLen, 0);
            g.addColorStop(
              0,
              isEmblem
                ? `rgba(254, 226, 226, ${0.55 * fadeOut})`
                : `rgba(254, 249, 195, ${0.62 * fadeOut})`
            );
            g.addColorStop(
              0.45,
              isEmblem
                ? `rgba(245, 158, 11, ${0.28 * fadeOut})`
                : `rgba(245, 158, 11, ${0.34 * fadeOut})`
            );
            g.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, -3);
            ctx.lineTo(rayLen, -18);
            ctx.lineTo(rayLen, 18);
            ctx.lineTo(0, 3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();

          const ringP = clamp01(elapsed / 680);
          ctx.strokeStyle = isEmblem
            ? `rgba(248, 113, 113, ${(1 - ringP) * 0.85})`
            : `rgba(253, 224, 71, ${(1 - ringP) * 0.9})`;
          ctx.lineWidth = 4.5 * (1 - ringP * 0.6);
          ctx.beginPath();
          ctx.arc(cx, cy, 24 + easeOutExpo(ringP) * 260, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // bm_admiral_pact: Blood-crimson & warp-violet covenant seal flash
          ctx.globalCompositeOperation = 'lighter';
          const p = clamp01(elapsed / 650);
          const rad = 32 + easeOutExpo(p) * 240;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          g.addColorStop(0, `rgba(248, 113, 113, ${(1 - p) * 0.52})`);
          g.addColorStop(0.55, `rgba(147, 51, 234, ${(1 - p) * 0.34})`);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(239, 68, 68, ${(1 - p) * 0.85})`;
          ctx.lineWidth = 3.5 * (1 - p * 0.5);
          ctx.beginPath();
          ctx.arc(cx, cy, rad * 0.88, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // === RENDER ALL PARTICLES ===
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const age = elapsed - p.delay;
          if (age < 0 || age > p.maxLife) continue;
          const dt = age / 1000;
          const lt = age / p.maxLife;
          const alpha = (1 - lt * lt) * fadeOut;
          if (alpha <= 0.01) continue;

          const grav = p.kind === 'shard' ? 420 : p.kind === 'smoke' ? -45 : 110;
          const px = p.x + p.vx * dt * 0.82;
          const py = p.y + p.vy * dt * 0.82 + 0.5 * grav * dt * dt;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.rot + p.vrot * dt);
          ctx.globalAlpha = clamp01(alpha);

          if (p.kind === 'shard') {
            // Iron chain link fragment
            ctx.strokeStyle = p.secondary ?? '#F59E0B';
            ctx.fillStyle = p.color;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(-p.size, -p.size * 0.48, p.size * 2, p.size * 0.96, 3);
            ctx.fill();
            ctx.stroke();
          } else if (p.kind === 'silver_glint') {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 1.8);
            ctx.lineTo(p.size * 0.5, 0);
            ctx.lineTo(0, p.size * 1.8);
            ctx.lineTo(-p.size * 0.5, 0);
            ctx.closePath();
            ctx.fill();
          } else if (p.kind === 'smoke') {
            const r = p.size * (1.2 + lt * 2.5);
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
            g.addColorStop(0, `rgba(251, 146, 60, ${0.28 * alpha})`);
            g.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * (1 - lt * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (elapsed < totalDur) {
          rafId = requestAnimationFrame(draw);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      };

      rafId = requestAnimationFrame(draw);
      return () => {
        cancelAnimationFrame(rafId);
      };
    }, [event]);

    if (!event) return null;

    return (
      <div
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-2xl"
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="h-full w-full block" />
        {/* Crisp Gothic Inquisitorial Decree Stamp Toast */}
        <div
          key={`bm-stamp-${event.seq}`}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center px-6 py-3.5 rounded-xl border bg-[#0A0807]/94 shadow-[0_20px_50px_rgba(0,0,0,0.92)]"
          style={{
            borderColor: `${event.accentHex}CC`,
            boxShadow: `0 20px 50px rgba(0,0,0,0.92), 0 0 36px ${event.accentHex}44`,
            animation: 'bmDecreeStamp 1250ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        >
          <div
            className="font-display text-sm sm:text-base font-bold tracking-wider uppercase whitespace-nowrap"
            style={{ color: event.accentHex }}
          >
            {event.headline}
          </div>
          <div className="mt-1 font-mono-num text-xs font-semibold text-stone-100 whitespace-nowrap">
            {event.subline}
          </div>
          <div className="mt-1 font-mono-num text-[11px] text-orange-300/90 whitespace-nowrap">
            −{event.cost} Lệnh Đen
          </div>
        </div>
      </div>
    );
  }
);

BlackMarketPurchaseFx.displayName = 'BlackMarketPurchaseFx';
