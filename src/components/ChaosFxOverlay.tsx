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
  shape: 'dot' | 'shard' | 'petal' | 'bubble' | 'pus' | 'fly' | 'note' | 'diamond';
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
  khorne_laugh: {
    title: 'HA! HA! HA! · KHORNE CƯỜI',
    borderClass: 'border-amber-300',
    bgClass: 'bg-[#2B060B]/95',
    titleClass: 'text-amber-200',
    subClass: 'text-rose-200',
    glow: '0 0 34px rgba(245,158,11,0.8)',
  },
  khorne_axe_slam: {
    title: 'THỊNH NỘ KHORNE · ĐẦU LÂU ĐỎ',
    borderClass: 'border-rose-400',
    bgClass: 'bg-[#310408]/96',
    titleClass: 'text-amber-100',
    subClass: 'text-red-200',
    glow: '0 0 42px rgba(239,68,68,0.95)',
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
    title: 'Bắt tay tạm thời',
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
      return `Nâng cấp +1 bậc cho ${fx.fluxLinks?.length ?? fx.count ?? 0} ô · +10% thưởng!`;
    case 'nurgle_spread':
      return `Lây nhiễm ${fx.cells?.length ?? 0} ô dịch hạch mới`;
    case 'nurgle_sevenfold':
      return `≥7 ô dịch kích hoạt · ×${(fx.multiplier ?? 1.18).toFixed(2)} thưởng!`;
    case 'khorne_laugh':
      return `-10% Φ${(fx.coinDrain ?? 0) > 0 ? ` (-${fx.coinDrain!.toLocaleString('vi-VN')})` : ''} · +1 LƯỢT MIỄN PHÍ!`;
    case 'khorne_axe_slam':
      return `${(fx.hpLost ?? 0) > 0 ? `-${fx.hpLost} SL · ` : ''}JACKPOT ${(fx.redSkullValue ?? 6).toLocaleString('vi-VN')} Φ/ô!`;
    case 'slaanesh_encore':
      return `Vang vọng thêm ${fx.count ?? 1} đội hình${fx.ecstasy ? ` · ♪ ${fx.ecstasy}/${fx.maxEcstasy ?? 6}` : ''}!`;
    case 'slaanesh_perfection':
      return `${fx.ecstasy ?? 6}/${fx.maxEcstasy ?? 6} Hưng Phấn · ×${(fx.multiplier ?? 1.30).toFixed(2)} thưởng!`;
    case 'chaos_undivided':
      return '3 Ngôi Sao giữa hóa biểu tượng vạn năng!';
  }
}

/** Iconic Slaanesh Mark of Excess filigree (crescent horns, sacred ring, spear & crossbar) */
function drawSlaaneshMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  rot: number,
  primaryColor = '#F472B6',
  goldColor = '#FDE68A',
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = primaryColor;
  ctx.shadowBlur = 16;

  // Central sacred ring
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = Math.max(2, radius * 0.075);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  // Upper twin crescent horns (Mark of Slaanesh)
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = Math.max(2.2, radius * 0.085);
  ctx.beginPath();
  ctx.arc(0, -radius * 0.56, radius * 0.42, Math.PI * 0.16, Math.PI * 0.84, false);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -radius * 0.66, radius * 0.28, Math.PI * 0.12, Math.PI * 0.88, false);
  ctx.stroke();

  // Vertical lance + gilded crossbars
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = Math.max(2, radius * 0.07);
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.96);
  ctx.lineTo(0, radius * 0.98);
  ctx.moveTo(-radius * 0.34, radius * 0.64);
  ctx.lineTo(radius * 0.34, radius * 0.64);
  ctx.moveTo(-radius * 0.22, -radius * 0.18);
  ctx.lineTo(radius * 0.22, -radius * 0.18);
  ctx.stroke();

  // Spear tip at bottom
  ctx.fillStyle = goldColor;
  ctx.beginPath();
  ctx.moveTo(0, radius * 1.12);
  ctx.lineTo(-radius * 0.13, radius * 0.9);
  ctx.lineTo(radius * 0.13, radius * 0.9);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/** 28-bar mirrored Noise Marine audio spectrum equalizer curtain along top & bottom edges */
function drawSonicEqualizerCurtain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tSec: number,
  alpha: number,
  intensity: number,
  isPerfection: boolean,
) {
  if (alpha <= 0.01) return;
  const barCount = 28;
  const slotW = width / barCount;
  const barW = Math.max(3, slotW * 0.56);
  const maxBarH = Math.min(height * (isPerfection ? 0.25 : 0.19), isPerfection ? 74 : 56) * intensity;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  for (let i = 0; i < barCount; i++) {
    const u = (i + 0.5) / barCount;
    const edgeFocus = 0.58 + 0.42 * Math.sin(u * Math.PI);
    const waveA = Math.abs(Math.sin(i * 0.68 + tSec * 19));
    const waveB = Math.abs(Math.cos(i * 1.15 - tSec * 27));
    const h = Math.max(5, (0.22 + 0.78 * (waveA * 0.62 + waveB * 0.38)) * maxBarH * edgeFocus);
    const x = i * slotW + (slotW - barW) * 0.5;

    // Bottom equalizer bar
    const gradBot = ctx.createLinearGradient(x, height, x, height - h);
    gradBot.addColorStop(0, 'rgba(192, 38, 211, 0.85)');
    gradBot.addColorStop(0.55, 'rgba(236, 72, 153, 0.88)');
    gradBot.addColorStop(1, isPerfection ? 'rgba(254, 240, 138, 0.96)' : 'rgba(253, 230, 138, 0.92)');
    ctx.fillStyle = gradBot;
    ctx.fillRect(x, height - h, barW, h);
    // Glowing white-gold peak cap
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(x, height - h - 2.5, barW, 2.5);

    // Mirrored top equalizer bar (slightly subtler so banner stays crisp)
    const hTop = h * 0.62;
    const gradTop = ctx.createLinearGradient(x, 0, x, hTop);
    gradTop.addColorStop(0, 'rgba(162, 28, 175, 0.78)');
    gradTop.addColorStop(0.65, 'rgba(244, 114, 182, 0.72)');
    gradTop.addColorStop(1, 'rgba(253, 230, 138, 0.85)');
    ctx.fillStyle = gradTop;
    ctx.fillRect(x, 0, barW, hTop);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x, hTop, barW, 2);
  }
  ctx.restore();
}

/** Crisp canvas musical eighth-note (♪) particle */
function drawMusicalNote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  color: string,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * 0.25);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;

  // Oval notehead
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.85, size * 0.58, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Stem + curved flag
  ctx.lineWidth = Math.max(1.5, size * 0.28);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.68, -size * 0.1);
  ctx.lineTo(size * 0.68, -size * 2.45);
  ctx.quadraticCurveTo(size * 1.85, -size * 1.95, size * 1.45, -size * 1.0);
  ctx.stroke();
  ctx.restore();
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

/** Custom colossal Brass-Crimson Khorne double-headed Chain-Greataxe */
function drawKhorneGreataxe(
  ctx: CanvasRenderingContext2D,
  pivotX: number,
  pivotY: number,
  scale: number,
  angle: number,
  alpha: number,
  glowBoost: number,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  ctx.shadowColor = '#EF4444';
  ctx.shadowBlur = 18 + glowBoost * 28;

  // Heavy wrapped obsidian-iron shaft
  const shaftGrad = ctx.createLinearGradient(-8, -190, 8, -190);
  shaftGrad.addColorStop(0, '#1C0303');
  shaftGrad.addColorStop(0.5, '#57534E');
  shaftGrad.addColorStop(1, '#1C0303');
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(-7, -210, 14, 245);

  // Brass spiral wrap rings along handle
  ctx.fillStyle = '#D97706';
  for (let y = -160; y <= 20; y += 22) {
    ctx.fillRect(-9, y, 18, 5);
  }

  // Pommel spike (skull-cap)
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(-11, 30);
  ctx.lineTo(11, 30);
  ctx.closePath();
  ctx.fill();

  // Twin sweeping serrated crimson-steel blades
  const drawBladeSide = (dir: 1 | -1) => {
    ctx.save();
    ctx.scale(dir, 1);

    // Outer molten crimson bevel
    const bladeGrad = ctx.createLinearGradient(12, -195, 118, -155);
    bladeGrad.addColorStop(0, '#450A0A');
    bladeGrad.addColorStop(0.55, '#B91C1C');
    bladeGrad.addColorStop(0.84, '#EF4444');
    bladeGrad.addColorStop(1, '#FEF08A');
    ctx.fillStyle = bladeGrad;
    ctx.beginPath();
    ctx.moveTo(10, -172);
    ctx.quadraticCurveTo(58, -228, 108, -212);
    ctx.quadraticCurveTo(134, -162, 104, -104);
    ctx.quadraticCurveTo(56, -122, 10, -142);
    ctx.closePath();
    ctx.fill();

    // Jagged glowing edge highlight
    ctx.strokeStyle = glowBoost > 0.3 ? '#FEF08A' : '#FCA5A5';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(108, -212);
    ctx.quadraticCurveTo(134, -162, 104, -104);
    ctx.stroke();

    // Ornate brass frame ribs
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(10, -172);
    ctx.lineTo(66, -184);
    ctx.lineTo(74, -162);
    ctx.lineTo(56, -146);
    ctx.lineTo(10, -142);
    ctx.closePath();
    ctx.fill();

    // Glowing dark-iron rune notch
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(46, -162, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };
  drawBladeSide(1);
  drawBladeSide(-1);

  // Center spiked brass skull boss & top spearhead
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(0, -252);
  ctx.lineTo(-15, -184);
  ctx.lineTo(15, -184);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -158, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Angry brass eyes inside the axe-head skull
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-9, -162, 6, 5);
  ctx.fillRect(3, -162, 6, 5);

  ctx.restore();
}

/** Deterministic spiderweb stone-cracks radiating out from axe impact point */
function drawImpactCracks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxRadius: number,
  progress: number,
  alpha: number,
) {
  if (progress <= 0.01 || alpha <= 0.01) return;
  const rays = [
    -2.9, -2.35, -1.9, -1.25, -0.78, -0.32, 0.14, 0.62, 1.15, 1.68, 2.25, 2.75,
  ];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  rays.forEach((baseAng, idx) => {
    const reach = maxRadius * progress * (idx % 3 === 0 ? 1.05 : idx % 2 === 0 ? 0.86 : 0.72);
    const pts: Array<[number, number]> = [[cx, cy]];
    const segs = 5;
    for (let s = 1; s <= segs; s++) {
      const f = s / segs;
      const jitter = Math.sin(idx * 9.7 + s * 4.3) * 0.14;
      const a = baseAng + jitter;
      pts.push([cx + Math.cos(a) * reach * f, cy + Math.sin(a) * reach * f * 0.68]);
    }
    // Outer molten red-gold crack glow
    ctx.strokeStyle = `rgba(239, 68, 68, ${(0.88 * alpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(2, (idx % 3 === 0 ? 7.5 : 4.5) * (0.65 + 0.35 * (1 - progress)));
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
    ctx.stroke();

    // Inner white-hot fracture core
    ctx.strokeStyle = `rgba(254, 240, 138, ${(0.95 * alpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, idx % 3 === 0 ? 2.6 : 1.5);
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
    ctx.stroke();

    // Sub-branch crack on major rays
    if (idx % 2 === 0 && progress > 0.25) {
      const bPt = pts[2];
      const ba = baseAng + (idx % 4 === 0 ? 0.55 : -0.58);
      const bLen = reach * 0.32;
      ctx.strokeStyle = `rgba(251, 146, 60, ${(0.72 * alpha).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bPt[0], bPt[1]);
      ctx.lineTo(bPt[0] + Math.cos(ba) * bLen, bPt[1] + Math.sin(ba) * bLen * 0.7);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawMarkOfKhorne(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  glowBoost: number,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.shadowColor = '#EF4444';
  ctx.shadowBlur = 22 + glowBoost * 24;

  // Outer brass ring segments
  ctx.strokeStyle = `rgba(251, 191, 36, ${(0.88 * alpha).toFixed(3)})`;
  ctx.lineWidth = Math.max(2.5, radius * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.02, 0, Math.PI * 2);
  ctx.stroke();

  // Jagged crimson skull-throne outer spikes (8 cardinal/diagonal points)
  ctx.fillStyle = `rgba(225, 29, 72, ${(0.42 * alpha).toFixed(3)})`;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16 - Math.PI * 0.5;
    const r = i % 2 === 0 ? radius * 1.36 : radius * 0.86;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Iconic angular Mark of Khorne brass rune
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = Math.max(4, radius * 0.14);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.shadowColor = '#F59E0B';
  ctx.shadowBlur = 18 + glowBoost * 18;

  // Top twin horns / crown bar
  ctx.beginPath();
  ctx.moveTo(-radius * 0.62, -radius * 0.72);
  ctx.lineTo(-radius * 0.34, -radius * 0.34);
  ctx.lineTo(radius * 0.34, -radius * 0.34);
  ctx.lineTo(radius * 0.62, -radius * 0.72);
  ctx.stroke();

  // Central jagged spine + crossbar
  ctx.beginPath();
  ctx.moveTo(-radius * 0.72, 0);
  ctx.lineTo(radius * 0.72, 0);
  ctx.moveTo(0, -radius * 0.54);
  ctx.lineTo(0, radius * 0.72);
  ctx.stroke();

  // Lower brass inverted chevrons (axe-blade silhouette)
  ctx.beginPath();
  ctx.moveTo(-radius * 0.58, radius * 0.32);
  ctx.lineTo(0, radius * 0.78);
  ctx.lineTo(radius * 0.58, radius * 0.32);
  ctx.stroke();

  // Incandescent blood-ruby diamond core
  ctx.fillStyle = '#FFE4E6';
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = Math.max(2, radius * 0.06);
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.22);
  ctx.lineTo(radius * 0.22, 0);
  ctx.lineTo(0, radius * 0.22);
  ctx.lineTo(-radius * 0.22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function nurgleSeedRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Writhing necrotic slime vein / fleshy umbilical rot tendril pumping pus bolus from source -> target */
function drawNurgleSlimeTendril(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  progress: number,
  fade: number,
  tSec: number,
  seed: number,
  isGrossTier6: boolean,
) {
  if (progress <= 0.01 || fade <= 0.01) return;
  const reach = Math.min(1, progress);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.max(12, Math.hypot(dx, dy));
  const nx = -dy / dist;
  const ny = dx / dist;
  const segs = 16;

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= segs; i++) {
    const u = (i / segs) * reach;
    const wave =
      Math.sin(u * Math.PI * 2.4 + tSec * 7.5 + seed) * (isGrossTier6 ? 13 : 8) * Math.sin(u * Math.PI) +
      Math.cos(u * Math.PI * 5.2 - tSec * 5.1 + seed * 2.1) * (isGrossTier6 ? 4.5 : 2.5) * Math.sin(u * Math.PI);
    pts.push({
      x: x0 + dx * u + nx * wave,
      y: y0 + dy * u + ny * wave,
    });
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, fade));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer bruised-flesh / gangrene vein casing
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = isGrossTier6 ? 'rgba(59, 7, 100, 0.88)' : 'rgba(26, 46, 5, 0.82)';
  ctx.lineWidth = isGrossTier6 ? 11.5 : 7;
  ctx.shadowColor = isGrossTier6 ? '#65A30D' : '#84CC16';
  ctx.shadowBlur = isGrossTier6 ? 14 : 8;
  ctx.stroke();

  // Mid diseased olive-bile fleshy core
  ctx.strokeStyle = isGrossTier6 ? '#65A30D' : '#84CC16';
  ctx.lineWidth = isGrossTier6 ? 6.2 : 3.8;
  ctx.shadowBlur = 4;
  ctx.stroke();

  // Wet glistening pus specular streak along top of tendril
  ctx.strokeStyle = isGrossTier6 ? 'rgba(254, 240, 138, 0.9)' : 'rgba(217, 249, 157, 0.85)';
  ctx.lineWidth = isGrossTier6 ? 2.1 : 1.4;
  ctx.stroke();

  // Branching thin capillary rot-hairs
  if (reach > 0.35) {
    ctx.lineWidth = isGrossTier6 ? 2.2 : 1.3;
    ctx.strokeStyle = isGrossTier6 ? 'rgba(132, 204, 22, 0.78)' : 'rgba(163, 230, 53, 0.65)';
    for (let i = 3; i < segs - 2; i += isGrossTier6 ? 3 : 5) {
      const p = pts[i];
      const side = i % 2 === 0 ? 1 : -1;
      const bLen = (isGrossTier6 ? 18 : 11) * (0.6 + nurgleSeedRand(seed + i * 3.7) * 0.6);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(
        p.x + nx * side * bLen * 0.65,
        p.y + ny * side * bLen * 0.65,
        p.x + nx * side * bLen + (dx / dist) * 6,
        p.y + ny * side * bLen + (dy / dist) * 6,
      );
      ctx.stroke();
    }
  }

  // Tier 6+: Visibly bulging pus bolus pumping peristaltically along the fleshy vein!
  if (isGrossTier6 && reach > 0.25) {
    const bolusT = (progress * 1.35) % 1;
    const bIdx = Math.min(segs, Math.max(0, Math.floor(bolusT * segs)));
    const bp = pts[bIdx];
    const bR = 6.5 + Math.sin(tSec * 22 + seed) * 1.8;
    const bg = ctx.createRadialGradient(bp.x - 1.5, bp.y - 1.5, 1, bp.x, bp.y, bR * 1.35);
    bg.addColorStop(0, '#FEF9C3');
    bg.addColorStop(0.55, '#BEF264');
    bg.addColorStop(0.85, '#4D7C0F');
    bg.addColorStop(1, 'rgba(59, 7, 100, 0.85)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bp.x, bp.y, bR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Swelling & violently rupturing Nurgle pus carbuncles, dripping mucus, and writhing rot larvae */
function drawNurglePustuleCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cw: number,
  ch: number,
  p: number,
  tSec: number,
  seed: number,
  isGrossTier6: boolean,
) {
  const minD = Math.min(cw, ch);
  const env = p < 0.14 ? p / 0.14 : p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
  if (env <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = env;

  // 1. Asymmetric oozing necrotic slime puddle beneath the boils
  const poolR = minD * (0.28 + Math.min(0.42, p * 0.55));
  const poolGrad = ctx.createRadialGradient(cx, cy, poolR * 0.08, cx, cy, poolR * 1.25);
  if (isGrossTier6) {
    poolGrad.addColorStop(0, 'rgba(217, 249, 157, 0.58)');
    poolGrad.addColorStop(0.42, 'rgba(101, 163, 13, 0.52)');
    poolGrad.addColorStop(0.75, 'rgba(74, 29, 98, 0.44)');
    poolGrad.addColorStop(1, 'rgba(20, 35, 8, 0)');
  } else {
    poolGrad.addColorStop(0, 'rgba(217, 249, 157, 0.48)');
    poolGrad.addColorStop(0.58, 'rgba(132, 204, 22, 0.36)');
    poolGrad.addColorStop(1, 'rgba(54, 83, 20, 0)');
  }
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  const lobes = 12;
  for (let i = 0; i <= lobes; i++) {
    const ang = (Math.PI * 2 * i) / lobes;
    const wobble =
      1 +
      0.22 * Math.sin(ang * 3 + seed) +
      0.14 * Math.cos(ang * 5 - tSec * 4 + seed * 1.7);
    const rx = cx + Math.cos(ang) * poolR * wobble;
    const ry = cy + Math.sin(ang) * poolR * 0.88 * wobble;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();

  // 2. Classic 3-Lobe Mark of Nurgle rot ring etched in glowing mucus
  const ringR = minD * (0.2 + p * 0.32);
  ctx.save();
  ctx.globalAlpha = env * (1 - p * 0.45);
  ctx.strokeStyle = isGrossTier6 ? '#D9F99D' : '#A3E635';
  ctx.lineWidth = isGrossTier6 ? 2.4 : 1.9;
  ctx.shadowColor = '#84CC16';
  ctx.shadowBlur = 10;
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI * 2 * i) / 3 - Math.PI * 0.5 + tSec * 0.6;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * ringR * 0.48, cy + Math.sin(a) * ringR * 0.48, ringR * 0.38, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Clustered Swelling -> POPPING Pus Pustules / Carbuncles!
  const boilCount = isGrossTier6 ? 7 : 4;
  for (let b = 0; b < boilCount; b++) {
    const ang = (Math.PI * 2 * b) / boilCount + nurgleSeedRand(seed + b * 9.1) * 0.7;
    const dist = minD * (b === 0 ? 0.04 : 0.16 + nurgleSeedRand(seed + b * 4.3) * 0.24);
    const bx = cx + Math.cos(ang) * dist;
    const by = cy + Math.sin(ang) * dist * 0.86;
    const maxR = (isGrossTier6 ? 7.5 : 5.5) + nurgleSeedRand(seed + b * 7.7) * (isGrossTier6 ? 6.5 : 4.2);
    const popAt = 0.34 + (b % 4) * 0.095;

    if (p < popAt) {
      // Swelling glossy pus boil pulsating tightly right before bursting
      const swellP = Math.min(1, p / popAt);
      const throb = 1 + Math.sin(tSec * 24 + b * 2.1) * 0.1 * swellP;
      const r = maxR * (0.3 + 0.75 * Math.pow(swellP, 0.65)) * throb;

      // Bruised necrotic ring around base of boil
      ctx.fillStyle = isGrossTier6 ? 'rgba(74, 29, 98, 0.85)' : 'rgba(54, 83, 20, 0.78)';
      ctx.beginPath();
      ctx.arc(bx, by, r * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Jaundiced yellow-green pus dome
      const bg = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, r * 0.1, bx, by, r);
      bg.addColorStop(0, '#FEFCE8');
      bg.addColorStop(0.45, '#FEF08A');
      bg.addColorStop(0.78, '#84CC16');
      bg.addColorStop(1, isGrossTier6 ? '#3F6212' : '#365314');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();

      // Wet glossy specular highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.beginPath();
      ctx.ellipse(bx - r * 0.28, by - r * 0.3, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // RUPTURED CRATER + STICKY SPLATTER RING!
      const afterP = Math.min(1, (p - popAt) / 0.36);
      const splashR = maxR * (1.1 + afterP * 1.65);
      const splashAlpha = Math.max(0, 1 - afterP) * env;

      // Open oozing dark bruised sore crater
      ctx.fillStyle = isGrossTier6 ? 'rgba(46, 16, 66, 0.75)' : 'rgba(26, 46, 5, 0.65)';
      ctx.beginPath();
      ctx.arc(bx, by, maxR * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 249, 157, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Bursting pus splatter droplets & sticky mucus strings
      if (splashAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = splashAlpha;
        ctx.strokeStyle = '#FEF08A';
        ctx.fillStyle = '#BEF264';
        ctx.lineWidth = isGrossTier6 ? 2.1 : 1.5;
        const jets = isGrossTier6 ? 6 : 4;
        for (let j = 0; j < jets; j++) {
          const ja = (Math.PI * 2 * j) / jets + b * 0.8 + seed;
          const jx = bx + Math.cos(ja) * splashR;
          const jy = by + Math.sin(ja) * splashR;
          ctx.beginPath();
          ctx.moveTo(bx + Math.cos(ja) * maxR * 0.4, by + Math.sin(ja) * maxR * 0.4);
          ctx.lineTo(jx, jy);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(jx, jy, 1.8 + (1 - afterP) * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  // 4. Heavy Viscous Dripping Slime Stalactites oozing down across the cell
  const dripCount = isGrossTier6 ? 5 : 3;
  for (let d = 0; d < dripCount; d++) {
    const dxOff = ((d + 0.5) / dripCount - 0.5) * cw * 0.78;
    const startY = cy - ch * 0.42;
    const dripLen = ch * (0.2 + p * (isGrossTier6 ? 0.52 : 0.34)) * (0.65 + nurgleSeedRand(seed + d * 13.3) * 0.55);
    const dripW = isGrossTier6 ? 3.2 : 2.2;
    const x = cx + dxOff;

    const dg = ctx.createLinearGradient(x, startY, x, startY + dripLen);
    dg.addColorStop(0, 'rgba(77, 124, 15, 0.88)');
    dg.addColorStop(0.65, 'rgba(163, 230, 53, 0.92)');
    dg.addColorStop(1, 'rgba(254, 240, 138, 0.96)');
    ctx.strokeStyle = dg;
    ctx.lineWidth = dripW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.lineTo(x + Math.sin(tSec * 6 + d) * 1.5, startY + dripLen);
    ctx.stroke();

    // Hanging heavy slime droplet at tip
    ctx.fillStyle = '#ECFCCB';
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(tSec * 6 + d) * 1.5, startY + dripLen + 1.5, dripW * 0.85, dripW * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Tier 6+ ONLY: Writhing pale-cream rot larvae / maggots squirming out of the ruptured sores!
  if (isGrossTier6 && p > 0.34 && p < 0.94) {
    const wormEnv = p < 0.46 ? (p - 0.34) / 0.12 : p > 0.78 ? (0.94 - p) / 0.16 : 1;
    ctx.save();
    ctx.globalAlpha = wormEnv * 0.94;
    for (let w = 0; w < 3; w++) {
      const wa = (Math.PI * 2 * w) / 3 + seed * 1.3;
      const crawlDist = minD * (0.08 + (p - 0.34) * 0.48);
      const wx = cx + Math.cos(wa) * crawlDist;
      const wy = cy + Math.sin(wa) * crawlDist * 0.85;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(wa + Math.sin(tSec * 16 + w * 2.4) * 0.38);
      // 4 plump wriggling pale-cream segments
      for (let seg = 0; seg < 4; seg++) {
        const sx = (seg - 1.5) * 3.4;
        const sy = Math.sin(tSec * 22 + seg * 1.4 + w) * 1.6;
        const sr = seg === 0 || seg === 3 ? 1.7 : 2.3;
        ctx.fillStyle = seg === 0 ? '#A16207' : '#FEF9C3';
        ctx.strokeStyle = '#365314';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore();
}

/** Tiny buzzing Nurgle Plague Fly with frantic fluttering wings */
function drawNurglePlagueFly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  wingPhase: number,
  size: number,
  alpha: number,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const flutter = 0.45 + Math.abs(Math.sin(wingPhase)) * 0.65;
  // Translucent buzzing wings
  ctx.fillStyle = 'rgba(217, 249, 157, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.2, -size * 0.85 * flutter, size * 0.95, size * 0.42 * flutter, -0.4, 0, Math.PI * 2);
  ctx.ellipse(-size * 0.2, size * 0.85 * flutter, size * 0.95, size * 0.42 * flutter, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Plump dark-obsidian iridescent green body
  ctx.fillStyle = '#090D06';
  ctx.strokeStyle = '#84CC16';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.9, size * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny sickly glowing compound eyes
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(size * 0.55, -size * 0.28, size * 0.28, size * 0.22);
  ctx.fillRect(size * 0.55, size * 0.06, size * 0.28, size * 0.22);

  ctx.restore();
}

/** Tier 6+ crawling necrotic purple-green flesh veins creeping in from all 4 board corners */
function drawNurgleRotCornerVeins(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha: number,
  tSec: number,
) {
  if (alpha <= 0.01) return;
  const corners = [
    { x: 0, y: 0, dx: 1, dy: 1 },
    { x: width, y: 0, dx: -1, dy: 1 },
    { x: 0, y: height, dx: 1, dy: -1 },
    { x: width, y: height, dx: -1, dy: -1 },
  ];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  corners.forEach((c, ci) => {
    for (let v = 0; v < 3; v++) {
      const len = Math.min(width, height) * (0.28 + v * 0.08);
      const angOff = (v - 1) * 0.34;
      const baseAng = Math.atan2(c.dy, c.dx) + angOff;
      const ex = c.x + Math.cos(baseAng) * len;
      const ey = c.y + Math.sin(baseAng) * len;
      const mx = (c.x + ex) * 0.5 + Math.sin(tSec * 5 + ci * 2 + v) * 9;
      const my = (c.y + ey) * 0.5 + Math.cos(tSec * 4.5 + ci + v * 2) * 9;

      ctx.strokeStyle = 'rgba(59, 7, 100, 0.72)';
      ctx.lineWidth = 6.5 - v * 1.4;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(132, 204, 22, 0.68)';
      ctx.lineWidth = 2.6 - v * 0.5;
      ctx.stroke();
    }
  });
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
        if (fx.nurgleLinks) {
          for (const link of fx.nurgleLinks) {
            const tk = `${link.to.row}-${link.to.col}`;
            if (!cellMap.has(tk)) cellMap.set(tk, measureCell(link.to.row, link.to.col, rect));
            if (link.from) {
              const fk = `${link.from.row}-${link.from.col}`;
              if (!cellMap.has(fk)) cellMap.set(fk, measureCell(link.from.row, link.from.col, rect));
            }
          }
        }
      };

      syncSize();
      const observer = new ResizeObserver(syncSize);
      observer.observe(container);

      const isNurgleTier6 = (fx.nurgleTier ?? 0) >= 3;
      const isMajor =
        fx.kind === 'khorne_axe_slam' ||
        fx.kind === 'khorne_laugh' ||
        fx.kind === 'nurgle_sevenfold' ||
        fx.kind === 'slaanesh_perfection' ||
        fx.kind === 'tzeentch_flux' ||
        (fx.kind === 'nurgle_spread' && isNurgleTier6);
      const durationMs = isTurboMode
        ? fx.kind === 'khorne_axe_slam'
          ? 190
          : fx.kind === 'khorne_laugh'
            ? 160
            : isMajor
              ? 155
              : 115
        : fastMode
          ? fx.kind === 'khorne_axe_slam'
            ? 520
            : fx.kind === 'khorne_laugh'
              ? 420
              : isMajor
                ? 460
                : 360
          : fx.kind === 'khorne_axe_slam'
            ? 1400
            : fx.kind === 'khorne_laugh'
              ? 1250
              : fx.kind === 'nurgle_spread' && isNurgleTier6
                ? 1440
                : isMajor
                  ? 1220
                  : 1180;
      const lifeScale = isTurboMode ? 0.25 : fastMode ? 0.67 : 1.0;

      const particles: Particle[] = [];
      const seeded = { done: false };
      let khorneImpactBurstDone = false;
      const spawnKhorneBurst = (ox: number, oy: number, count: number, speedMult: number) => {
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.34;
          const spd = (110 + Math.random() * 340) * speedMult;
          particles.push({
            x: ox + (Math.random() - 0.5) * 90,
            y: oy + (Math.random() - 0.5) * 40,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 70,
            size: 3 + Math.random() * 6.2,
            life: 0,
            maxLife: (0.52 + Math.random() * 0.48) * lifeScale,
            color:
              i % 4 === 0
                ? '#FEF08A'
                : i % 3 === 0
                  ? '#FCA5A5'
                  : i % 2 === 0
                    ? '#DC2626'
                    : '#F59E0B',
            shape: i % 2 === 0 ? 'shard' : 'dot',
            angle: ang,
            spin: (Math.random() - 0.5) * 16,
            gravity: 280,
          });
        }
      };
      const seedParticles = () => {
        if (seeded.done) return;
        seeded.done = true;
        const cx = width * 0.5;
        const cy = height * 0.5;
        if (fx.kind === 'khorne_laugh') {
          // Golden Throne coin sparks spiraling inward & upward from across the board
          for (let i = 0; i < 42; i++) {
            const sx = Math.random() * width;
            const sy = Math.random() * height;
            const dx = cx - sx;
            const dy = cy - sy;
            const dist = Math.max(40, Math.hypot(dx, dy));
            const speed = (dist / 0.72) * (0.75 + Math.random() * 0.55);
            particles.push({
              x: sx,
              y: sy,
              vx: (dx / dist) * speed,
              vy: (dy / dist) * speed - 25,
              size: 2.8 + Math.random() * 3.8,
              life: 0,
              maxLife: (0.55 + Math.random() * 0.55) * lifeScale,
              color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#F59E0B' : '#FB7185',
              shape: i % 4 === 0 ? 'shard' : 'dot',
              angle: Math.random() * Math.PI * 2,
              spin: (Math.random() - 0.5) * 10,
              gravity: -60,
            });
          }
        } else if (fx.kind === 'khorne_axe_slam') {
          // Ambient rising blood-ember sparks during axe wind-up
          for (let i = 0; i < 24; i++) {
            particles.push({
              x: cx + (Math.random() - 0.5) * width * 0.85,
              y: height * (0.7 + Math.random() * 0.35),
              vx: (Math.random() - 0.5) * 40,
              vy: -(60 + Math.random() * 110),
              size: 2.5 + Math.random() * 3.5,
              life: 0,
              maxLife: (0.5 + Math.random() * 0.45) * lifeScale,
              color: i % 2 === 0 ? '#EF4444' : '#FDE047',
              shape: 'dot',
              angle: 0,
              spin: 0,
              gravity: -45,
            });
          }
        } else if (fx.kind === 'slaanesh_perfection' || fx.kind === 'slaanesh_encore') {
          const isPerf = fx.kind === 'slaanesh_perfection';
          const targetPts =
            !isPerf && fx.cells && fx.cells.length > 0
              ? fx.cells
                  .map((c) => cellMap.get(`${c.row}-${c.col}`))
                  .filter((v): v is { x: number; y: number; w: number; h: number } => Boolean(v))
              : [{ x: cx, y: cy, w: width, h: height }];

          const n = isPerf ? 48 : Math.max(28, targetPts.length * 9);
          for (let i = 0; i < n; i++) {
            const origin = targetPts[i % targetPts.length];
            const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
            const spd = (isPerf ? 90 : 75) + Math.random() * (isPerf ? 245 : 195);
            const shapeChoice: Particle['shape'] =
              i % 3 === 0 ? 'note' : i % 3 === 1 ? 'diamond' : 'petal';
            particles.push({
              x: origin.x + (Math.random() - 0.5) * 26,
              y: origin.y + (Math.random() - 0.5) * 20,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - (shapeChoice === 'note' ? 42 : 18),
              size: shapeChoice === 'note' ? 4.2 + Math.random() * 2.6 : 3.6 + Math.random() * 4.4,
              life: 0,
              maxLife: (0.58 + Math.random() * 0.42) * lifeScale,
              color:
                i % 4 === 0
                  ? '#FEF08A'
                  : i % 3 === 0
                    ? '#F9A8D4'
                    : i % 2 === 0
                      ? '#EC4899'
                      : '#E879F9',
              shape: shapeChoice,
              angle: ang,
              spin: (Math.random() - 0.5) * 7,
              gravity: shapeChoice === 'note' ? -24 : 36,
            });
          }
        } else if (fx.kind === 'nurgle_spread' || fx.kind === 'nurgle_sevenfold') {
          const isGross = fx.kind === 'nurgle_sevenfold' || isNurgleTier6;
          const targetCoords = fx.cells ?? [];
          const pts =
            fx.kind === 'nurgle_spread' && targetCoords.length > 0
              ? targetCoords
                  .map((c) => cellMap.get(`${c.row}-${c.col}`))
                  .filter((v): v is { x: number; y: number; w: number; h: number } => Boolean(v))
              : [{ x: cx, y: cy, w: width, h: height }];

          for (const pt of pts) {
            // Bursting viscous pus & slime droplets
            const dropletCount = fx.kind === 'nurgle_sevenfold' ? 42 : isGross ? 24 : 14;
            for (let i = 0; i < dropletCount; i++) {
              const ang = (Math.PI * 2 * i) / dropletCount + Math.random() * 0.45;
              const spd = 48 + Math.random() * (fx.kind === 'nurgle_sevenfold' ? 210 : isGross ? 155 : 108);
              const pusPalette = isGross
                ? ['#FEF08A', '#BEF264', '#84CC16', '#581C87', '#4D7C0F', '#D9F99D']
                : ['#D9F99D', '#BEF264', '#84CC16', '#4D7C0F'];
              particles.push({
                x: pt.x + (Math.random() - 0.5) * 14,
                y: pt.y + (Math.random() - 0.5) * 14,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - (isGross ? 48 : 26),
                size: (isGross ? 3.4 : 2.8) + Math.random() * (isGross ? 5.8 : 4.5),
                life: 0,
                maxLife: (0.52 + Math.random() * 0.42) * lifeScale,
                color: pusPalette[i % pusPalette.length],
                shape: i % 3 === 0 ? 'pus' : 'bubble',
                angle: ang,
                spin: (Math.random() - 0.5) * 8,
                gravity: i % 3 === 0 ? 185 : -36,
              });
            }

            // Swarming Nurgle Plague Flies buzzing erratically around infected cells (extra dense at Tier 6+!)
            const flyCount = fx.kind === 'nurgle_sevenfold' ? 18 : isGross ? 8 : 2;
            for (let f = 0; f < flyCount; f++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 55 + Math.random() * 115;
              particles.push({
                x: pt.x + (Math.random() - 0.5) * (isGross ? 48 : 24),
                y: pt.y + (Math.random() - 0.5) * (isGross ? 44 : 24),
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: (isGross ? 3.2 : 2.6) + Math.random() * 1.8,
                life: 0,
                maxLife: (0.72 + Math.random() * 0.45) * lifeScale,
                color: '#84CC16',
                shape: 'fly',
                angle: ang,
                spin: (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 7),
                gravity: 0,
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
                maxLife: (0.46 + Math.random() * 0.3) * lifeScale,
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
              maxLife: (0.5 + Math.random() * 0.28) * lifeScale,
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
          const env = p < 0.14 ? p / 0.14 : p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;

          // Tier 6+: Gangrenous bruised-purple & toxic vomit miasma fog + creeping corner flesh-veins!
          if (isNurgleTier6) {
            const mg = ctx.createRadialGradient(cx, cy, minDim * 0.18, cx, cy, Math.max(width, height) * 0.72);
            mg.addColorStop(0, `rgba(132, 204, 22, ${(0.12 * env).toFixed(3)})`);
            mg.addColorStop(0.55, `rgba(54, 83, 20, ${(0.28 * env).toFixed(3)})`);
            mg.addColorStop(0.84, `rgba(59, 7, 100, ${(0.34 * env).toFixed(3)})`);
            mg.addColorStop(1, `rgba(15, 24, 6, ${(0.56 * env).toFixed(3)})`);
            ctx.fillStyle = mg;
            ctx.fillRect(0, 0, width, height);
            drawNurgleRotCornerVeins(ctx, width, height, env * 0.78, tSec);
          }

          // 1. Crawling necrotic slime / fleshy umbilical tendrils from existing source -> newly infected cells
          const links = fx.nurgleLinks ?? [];
          links.forEach((link, idx) => {
            if (!link.from) return;
            const src = cellMap.get(`${link.from.row}-${link.from.col}`);
            const dst = cellMap.get(`${link.to.row}-${link.to.col}`);
            if (!src || !dst) return;
            const tendrilReach = Math.min(1, p / 0.34);
            const tendrilFade = p > 0.72 ? Math.max(0, (1 - p) / 0.28) : 1;
            drawNurgleSlimeTendril(
              ctx,
              src.x,
              src.y,
              dst.x,
              dst.y,
              tendrilReach,
              tendrilFade,
              tSec,
              fx.seq * 19 + idx * 13.7,
              isNurgleTier6,
            );
          });

          // 2. Swelling & rupturing yellow-green carbuncles, dripping mucus, and Tier 6+ writhing larvae
          const targetCoords = fx.cells ?? [];
          targetCoords.forEach((coord, idx) => {
            const c = cellMap.get(`${coord.row}-${coord.col}`);
            if (!c) return;
            drawNurglePustuleCluster(
              ctx,
              c.x,
              c.y,
              c.w,
              c.h,
              p,
              tSec,
              fx.seq * 31 + idx * 17.3,
              isNurgleTier6,
            );
          });
        } else if (fx.kind === 'nurgle_sevenfold') {
          // Grotesque festering 3-lobe Nurgle plague sigil + bruised necrotic rot fog & bursting boils
          const a = Math.sin(p * Math.PI);
          const mg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.7);
          mg.addColorStop(0, `rgba(190, 242, 100, ${(0.36 * a).toFixed(3)})`);
          mg.addColorStop(0.55, `rgba(63, 98, 18, ${(0.42 * a).toFixed(3)})`);
          mg.addColorStop(0.85, `rgba(59, 7, 100, ${(0.44 * a).toFixed(3)})`);
          mg.addColorStop(1, `rgba(12, 22, 5, ${(0.64 * a).toFixed(3)})`);
          ctx.fillStyle = mg;
          ctx.fillRect(0, 0, width, height);

          drawNurgleRotCornerVeins(ctx, width, height, a * 0.9, tSec);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tSec * 1.15);
          const lr = minDim * 0.24;
          for (let i = 0; i < 3; i++) {
            const ang = (Math.PI * 2 * i) / 3 - Math.PI * 0.5;
            const lx = Math.cos(ang) * lr * 0.85;
            const ly = Math.sin(ang) * lr * 0.85;

            // Bruised fleshy ring
            ctx.strokeStyle = `rgba(74, 29, 98, ${(0.88 * a).toFixed(3)})`;
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(lx, ly, lr * 0.66, 0, Math.PI * 2);
            ctx.stroke();

            // Glowing pustule-bile ring
            ctx.strokeStyle = `rgba(217, 249, 157, ${(0.96 * a).toFixed(3)})`;
            ctx.lineWidth = 4.2;
            ctx.shadowColor = '#84CC16';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(lx, ly, lr * 0.66, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          // Center rupturing plague cluster on top of the sigil
          drawNurglePustuleCluster(ctx, cx, cy, minDim * 0.72, minDim * 0.72, p, tSec, fx.seq * 47 + 7, true);
        } else if (fx.kind === 'khorne_laugh') {
          // Deep crimson-obsidian eclipse backdrop
          const env = Math.sin(Math.min(1, p * 1.05) * Math.PI);
          const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, Math.max(width, height) * 0.72);
          bg.addColorStop(0, `rgba(180, 83, 9, ${(0.28 * env).toFixed(3)})`);
          bg.addColorStop(0.45, `rgba(127, 29, 29, ${(0.52 * env).toFixed(3)})`);
          bg.addColorStop(1, `rgba(18, 2, 6, ${(0.72 * env).toFixed(3)})`);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, width, height);

          // 4 booming laugh beats ("HA! - HA! - HA! - HA!")
          const laughBeats = [0.06, 0.28, 0.5, 0.72];
          let beatPulse = 0;
          laughBeats.forEach((b, idx) => {
            const d = p - b;
            if (d >= 0 && d < 0.2) {
              const bp = Math.sin((d / 0.2) * Math.PI);
              beatPulse = Math.max(beatPulse, bp);
              const rp = d / 0.42;
              ctx.save();
              ctx.strokeStyle =
                idx % 2 === 0
                  ? `rgba(253, 224, 71, ${(0.88 * (1 - rp)).toFixed(3)})`
                  : `rgba(239, 68, 68, ${(0.92 * (1 - rp)).toFixed(3)})`;
              ctx.lineWidth = Math.max(1.5, 6 * (1 - rp));
              ctx.shadowColor = idx % 2 === 0 ? '#F59E0B' : '#DC2626';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              ctx.arc(cx, cy, minDim * 0.16 + rp * Math.max(width, height) * 0.45, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          });

          // Laughing Mark of Khorne lunging & shaking on each beat
          const lungeY = -beatPulse * 14 + Math.sin(p * Math.PI * 10) * 4;
          const sigilScale = 0.88 + beatPulse * 0.22;
          const sigilAlpha = p < 0.06 ? p / 0.06 : p > 0.84 ? Math.max(0, 1 - (p - 0.84) / 0.16) : 0.96;
          drawMarkOfKhorne(ctx, cx, cy + lungeY, minDim * 0.29 * sigilScale, sigilAlpha, beatPulse);

          // Bold demonic "HA! HA! HA!" text echo pulsing beside the sigil
          ctx.save();
          ctx.font = `900 ${Math.round(minDim * (0.095 + beatPulse * 0.03))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const textAlpha = env * (0.65 + beatPulse * 0.35);
          ctx.fillStyle = `rgba(254, 240, 138, ${textAlpha.toFixed(3)})`;
          ctx.shadowColor = '#DC2626';
          ctx.shadowBlur = 18;
          const laughWords = [
            { x: cx - minDim * 0.56, y: cy - minDim * 0.22, t: 'HA!', s: 0.06 },
            { x: cx + minDim * 0.56, y: cy - minDim * 0.16, t: 'HA!', s: 0.28 },
            { x: cx - minDim * 0.52, y: cy + minDim * 0.24, t: 'HA!', s: 0.5 },
            { x: cx + minDim * 0.52, y: cy + minDim * 0.22, t: 'HA!', s: 0.72 },
          ];
          laughWords.forEach((w) => {
            if (p >= w.s) {
              const pop = Math.min(1, (p - w.s) / 0.1);
              ctx.save();
              ctx.translate(w.x, w.y - (p - w.s) * 28);
              ctx.scale(0.6 + pop * 0.55, 0.6 + pop * 0.55);
              ctx.fillText(w.t, 0, 0);
              ctx.restore();
            }
          });
          ctx.restore();
        } else if (fx.kind === 'khorne_axe_slam') {
          const IMPACT_P = 0.48;
          if (!khorneImpactBurstDone && p >= IMPACT_P) {
            khorneImpactBurstDone = true;
            spawnKhorneBurst(cx, cy, 86, 1.38);
          }

          // Deep molten-crimson darkening across entire board
          const env = Math.sin(Math.min(1, p * 1.03) * Math.PI);
          const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.76);
          bg.addColorStop(0, `rgba(220, 38, 38, ${(0.38 * env).toFixed(3)})`);
          bg.addColorStop(0.55, `rgba(76, 5, 16, ${(0.6 * env).toFixed(3)})`);
          bg.addColorStop(1, `rgba(18, 2, 5, ${(0.78 * env).toFixed(3)})`);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, width, height);

          // Spinning ominous Mark of Khorne behind the axe
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(p * 1.1);
          const markAlpha = p < 0.08 ? p / 0.08 : p > 0.85 ? Math.max(0, 1 - (p - 0.85) / 0.15) : 0.48;
          drawMarkOfKhorne(ctx, 0, 0, minDim * (0.34 + (p >= IMPACT_P ? 0.08 : 0)), markAlpha, p >= IMPACT_P ? 0.9 : 0.25);
          ctx.restore();

          // Blinding crimson-white flash right at exact axe slam impact
          const impactFlash = Math.max(0, 1 - Math.abs(p - IMPACT_P) / 0.09);
          if (impactFlash > 0.01) {
            ctx.fillStyle = `rgba(255, 224, 210, ${(impactFlash * 0.62).toFixed(3)})`;
            ctx.fillRect(0, 0, width, height);
          }

          // Spiderweb cracks shattering across the entire board from impact
          if (p >= IMPACT_P) {
            const cp = Math.min(1, (p - IMPACT_P) / 0.18);
            const ca = Math.max(0, 1 - Math.max(0, p - 0.66) / 0.34);
            drawImpactCracks(ctx, cx, cy, Math.max(width, height) * 0.62, cp, ca);

            // Triple expanding shockwave rings
            [0, 0.07, 0.16].forEach((delay, idx) => {
              const rp = Math.max(0, Math.min(1, (p - IMPACT_P - delay) / 0.42));
              if (rp <= 0.01 || rp >= 1) return;
              ctx.save();
              ctx.strokeStyle =
                idx === 1
                  ? `rgba(253, 224, 71, ${(0.94 * (1 - rp)).toFixed(3)})`
                  : `rgba(239, 68, 68, ${(0.96 * (1 - rp)).toFixed(3)})`;
              ctx.lineWidth = Math.max(2, (idx === 0 ? 11 : 7) * (1 - rp));
              ctx.shadowColor = idx === 1 ? '#F59E0B' : '#DC2626';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.arc(cx, cy, 20 + Math.pow(rp, 0.62) * Math.max(width, height) * 0.68, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            });
          }

          // Colossal Brass-Crimson Greataxe wind-up -> ferocious slam down!
          const axeBaseScale = (minDim / 340) * 1.15;
          let axeAngle = -1.25;
          let axeY = cy + minDim * 0.35;
          let axeAlpha = 1;
          let axeGlow = 0.25;

          if (p < 0.32) {
            const u = p / 0.32;
            const ease = 1 - Math.pow(1 - u, 3);
            axeAngle = -0.35 - 0.92 * ease;
            axeY = cy + minDim * (0.48 - 0.14 * ease);
            axeAlpha = Math.min(1, p / 0.08);
            axeGlow = 0.2 + 0.3 * u;
          } else if (p < 0.41) {
            const u = (p - 0.32) / 0.09;
            axeAngle = -1.27 - 0.2 * Math.sin(u * Math.PI * 0.5) + Math.sin(tSec * 55) * 0.02;
            axeY = cy + minDim * 0.34;
            axeGlow = 0.6 + 0.35 * u;
          } else if (p < IMPACT_P) {
            const u = (p - 0.41) / (IMPACT_P - 0.41);
            const ease = Math.pow(u, 2.6);
            axeAngle = -1.47 + 1.47 * ease;
            axeY = cy + minDim * (0.34 + 0.06 * ease);
            axeGlow = 1.0;

            ctx.save();
            ctx.translate(cx, cy + minDim * 0.36);
            ctx.strokeStyle = `rgba(239, 68, 68, ${(0.55 * (1 - u * 0.3)).toFixed(3)})`;
            ctx.lineWidth = minDim * 0.22;
            ctx.beginPath();
            ctx.arc(0, 0, minDim * 0.5, -Math.PI * 0.5 + axeAngle - 0.65, -Math.PI * 0.5 + axeAngle);
            ctx.stroke();
            ctx.restore();
          } else {
            const d = p - IMPACT_P;
            const shake = Math.exp(-d * 14) * Math.sin(tSec * 70) * 0.05;
            axeAngle = shake;
            axeY = cy + minDim * 0.42;
            axeGlow = Math.max(0, 1 - d * 2.2);
            axeAlpha = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.26) : 1;
          }

          drawKhorneGreataxe(ctx, cx, axeY, axeBaseScale, axeAngle, axeAlpha, axeGlow);
        } else if (fx.kind === 'slaanesh_encore') {
          // Noise Marine Doom Siren Sonic Blaster Wavefront + Equalizer Curtain + Cell Shock-Rings
          const a = Math.sin(p * Math.PI);
          const ecstasyBoost = 1 + Math.min(0.65, ((fx.ecstasy ?? 0) / Math.max(1, fx.maxEcstasy ?? 6)) * 0.55);

          // 1) Deep royal-velvet acoustic atmospheric backdrop + radial bass bloom
          const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.72);
          bgGrad.addColorStop(0, `rgba(236, 72, 153, ${(0.24 * a).toFixed(3)})`);
          bgGrad.addColorStop(0.45, `rgba(112, 26, 117, ${(0.22 * a).toFixed(3)})`);
          bgGrad.addColorStop(1, `rgba(38, 5, 40, ${(0.34 * a).toFixed(3)})`);
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);

          // 2) Live 28-bar top/bottom audio spectrum equalizer curtain
          drawSonicEqualizerCurtain(ctx, width, height, tSec, a * 0.92, ecstasyBoost, false);

          // 3) Subtle glowing Slaanesh Mark of Excess watermark pulsing behind waveforms
          drawSlaaneshMark(
            ctx,
            cx,
            cy,
            minDim * (0.28 + 0.08 * Math.sin(p * Math.PI)),
            a * 0.34,
            Math.sin(tSec * 2.4) * 0.08,
            '#F472B6',
            '#FDE68A',
          );

          // 4) Expanding twin concentric Noise Marine bass-drop shockwave rings
          for (let ring = 0; ring < 2; ring++) {
            const rp = Math.max(0, Math.min(1, p * 1.25 - ring * 0.22));
            if (rp <= 0 || rp >= 1) continue;
            const ringAlpha = Math.sin(rp * Math.PI) * (ring === 0 ? 0.85 : 0.6);
            const rX = width * (0.14 + rp * 0.52);
            const rY = height * (0.18 + rp * 0.56);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.strokeStyle =
              ring === 0
                ? `rgba(254, 240, 138, ${ringAlpha.toFixed(3)})`
                : `rgba(244, 114, 182, ${ringAlpha.toFixed(3)})`;
            ctx.lineWidth = (4.5 - ring * 1.4) * (1 - rp * 0.55);
            ctx.shadowColor = ring === 0 ? '#F59E0B' : '#EC4899';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Compute focal Y from matched echoed cells (falls back to board center)
          const cellPts = (fx.cells ?? [])
            .map((c) => cellMap.get(`${c.row}-${c.col}`))
            .filter((v): v is { x: number; y: number; w: number; h: number } => Boolean(v));
          const waveFocalY =
            cellPts.length > 0
              ? cellPts.reduce((acc, pt) => acc + pt.y, 0) / cellPts.length
              : cy;

          // 5) 5-layer Multi-Harmonic Acoustic Ribbons ripping horizontally across the board
          const ribbonDefs = [
            { color: 'rgba(168, 85, 247, 0.72)', glow: '#A855F7', width: 5.2, freq: 8, speed: 18, amp: 36, yOff: -24 },
            { color: 'rgba(236, 72, 153, 0.90)', glow: '#EC4899', width: 3.6, freq: 13, speed: 26, amp: 28, yOff: 22 },
            { color: 'rgba(244, 114, 182, 0.88)', glow: '#F472B6', width: 2.8, freq: 18, speed: -22, amp: 22, yOff: -8 },
            { color: 'rgba(253, 224, 71, 0.95)', glow: '#F59E0B', width: 3.2, freq: 11, speed: 29, amp: 20, yOff: 0 },
            { color: 'rgba(255, 241, 242, 0.95)', glow: '#FBCFE8', width: 1.8, freq: 24, speed: 34, amp: 13, yOff: 0 },
          ];
          for (let w = 0; w < ribbonDefs.length; w++) {
            const rd = ribbonDefs[w];
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, a));
            ctx.strokeStyle = rd.color;
            ctx.lineWidth = rd.width;
            ctx.shadowColor = rd.glow;
            ctx.shadowBlur = w >= 3 ? 18 : 13;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 8) {
              const u = x / width;
              const env = Math.sin(u * Math.PI);
              const standing =
                Math.sin(u * rd.freq - tSec * rd.speed + w * 1.15) * 0.75 +
                Math.sin(u * (rd.freq * 2.1) + tSec * (rd.speed * 0.7)) * 0.25;
              const y = waveFocalY + rd.yOff * (1 - p * 0.3) + standing * rd.amp * env * a * ecstasyBoost;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          }

          // 6) Targeted Cell Sonic Resonance Rings & Harmonic Chords linking echoed pattern cells
          if (cellPts.length > 0) {
            if (cellPts.length >= 2) {
              ctx.save();
              ctx.globalAlpha = a * 0.92;
              ctx.strokeStyle = '#FDE68A';
              ctx.lineWidth = 2.6;
              ctx.shadowColor = '#EC4899';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              for (let i = 0; i < cellPts.length; i++) {
                const pt = cellPts[i];
                if (i === 0) {
                  ctx.moveTo(pt.x, pt.y);
                } else {
                  const prev = cellPts[i - 1];
                  const mx = (prev.x + pt.x) * 0.5;
                  const my = (prev.y + pt.y) * 0.5 + Math.sin(tSec * 28 + i * 1.7) * 14 * a;
                  ctx.quadraticCurveTo(mx, my, pt.x, pt.y);
                }
              }
              ctx.stroke();
              ctx.restore();
            }

            for (let i = 0; i < cellPts.length; i++) {
              const pt = cellPts[i];
              const baseR = Math.min(pt.w, pt.h) * 0.42;
              const pulse1 = (p * 1.8 + i * 0.12) % 1;
              ctx.save();
              ctx.translate(pt.x, pt.y);
              ctx.strokeStyle = `rgba(244, 114, 182, ${((1 - pulse1) * a * 0.92).toFixed(3)})`;
              ctx.lineWidth = 2.8 * (1 - pulse1 * 0.5);
              ctx.shadowColor = '#EC4899';
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.arc(0, 0, baseR * (0.65 + pulse1 * 0.95), 0, Math.PI * 2);
              ctx.stroke();

              // Golden harmonic glint cross inside each echoed cell
              const starR = baseR * (0.35 + 0.15 * Math.sin(tSec * 24 + i));
              ctx.strokeStyle = `rgba(254, 240, 138, ${(0.82 * a).toFixed(3)})`;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(-starR, 0);
              ctx.lineTo(starR, 0);
              ctx.moveTo(0, -starR);
              ctx.lineTo(0, starR);
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (fx.kind === 'slaanesh_perfection') {
          // Grand Slaanesh Symphony of Excess (6/12 Peak): Velvet Gold Rays + 6-Fold Mandala + Radial Equalizer + Mark of Excess
          const a = Math.sin(p * Math.PI);
          const pg = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(width, height) * 0.78);
          pg.addColorStop(0, `rgba(254, 249, 195, ${(0.52 * a).toFixed(3)})`);
          pg.addColorStop(0.32, `rgba(244, 114, 182, ${(0.40 * a).toFixed(3)})`);
          pg.addColorStop(0.68, `rgba(134, 25, 143, ${(0.28 * a).toFixed(3)})`);
          pg.addColorStop(1, 'rgba(38, 4, 38, 0.18)');
          ctx.fillStyle = pg;
          ctx.fillRect(0, 0, width, height);

          // 1) 12 rotating gilded cathedral light rays blooming from center
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tSec * 0.45);
          const rayLen = Math.max(width, height) * 0.78;
          for (let i = 0; i < 12; i++) {
            const ang = (Math.PI * 2 * i) / 12;
            ctx.save();
            ctx.rotate(ang);
            const rGrad = ctx.createLinearGradient(0, 0, rayLen, 0);
            rGrad.addColorStop(0, i % 2 === 0 ? `rgba(254, 240, 138, ${(0.36 * a).toFixed(3)})` : `rgba(244, 114, 182, ${(0.32 * a).toFixed(3)})`);
            rGrad.addColorStop(1, 'rgba(236, 72, 153, 0)');
            ctx.fillStyle = rGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(rayLen, -16);
            ctx.lineTo(rayLen, 16);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();

          // 2) Full-intensity top/bottom audio spectrum equalizer curtain
          drawSonicEqualizerCurtain(ctx, width, height, tSec * 1.25, a, 1.25, true);

          // 3) 36-spoke circular radial audio equalizer halo around sacred 6-fold mandala
          const mandalaR = minDim * (0.24 + 0.2 * Math.sin(p * Math.PI * 0.85));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.globalAlpha = a * 0.95;
          const spokes = 36;
          for (let i = 0; i < spokes; i++) {
            const ang = (Math.PI * 2 * i) / spokes + tSec * 0.7;
            const eqAmp = 10 + Math.abs(Math.sin(i * 0.85 - tSec * 22)) * (minDim * 0.14);
            const r0 = mandalaR * 0.92;
            const r1 = r0 + eqAmp;
            ctx.strokeStyle = i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#F472B6' : '#E879F9';
            ctx.lineWidth = i % 6 === 0 ? 3.2 : 2;
            ctx.shadowColor = i % 3 === 0 ? '#F59E0B' : '#EC4899';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
            ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
            ctx.stroke();
          }

          // 4) Counter-rotating 6-fold Sacred Hexagram (Sacred Number 6 of Slaanesh)
          for (let tri = 0; tri < 2; tri++) {
            ctx.save();
            ctx.rotate((tri === 0 ? 1 : -1) * (p * 0.9 + Math.PI / 6) + tri * (Math.PI / 3));
            ctx.strokeStyle = tri === 0 ? `rgba(254, 240, 138, ${(0.95 * a).toFixed(3)})` : `rgba(244, 114, 182, ${(0.9 * a).toFixed(3)})`;
            ctx.lineWidth = tri === 0 ? 3.2 : 2.4;
            ctx.shadowColor = tri === 0 ? '#F59E0B' : '#EC4899';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            for (let v = 0; v < 3; v++) {
              const va = (Math.PI * 2 * v) / 3 - Math.PI / 2;
              const vx = Math.cos(va) * mandalaR * 0.96;
              const vy = Math.sin(va) * mandalaR * 0.96;
              if (v === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          }

          // Expanding gilded shockwave rings
          for (let rr = 0; rr < 2; rr++) {
            const rp = Math.max(0, Math.min(1, p * 1.18 - rr * 0.2));
            if (rp <= 0 || rp >= 1) continue;
            ctx.strokeStyle = rr === 0 ? `rgba(254, 240, 138, ${(Math.sin(rp * Math.PI) * 0.9).toFixed(3)})` : `rgba(236, 72, 153, ${(Math.sin(rp * Math.PI) * 0.85).toFixed(3)})`;
            ctx.lineWidth = 4 - rr * 1.2;
            ctx.beginPath();
            ctx.arc(0, 0, minDim * (0.16 + rp * 0.72), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          // 5) Blazing Slaanesh Mark of Excess at heart of the Symphony
          drawSlaaneshMark(
            ctx,
            cx,
            cy,
            mandalaR * 0.56,
            a * 0.98,
            Math.sin(tSec * 3.2) * 0.06,
            '#F472B6',
            '#FEF08A',
          );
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
          if (pt.shape === 'fly') {
            // Erratic darting figure-8 insect trajectory
            pt.angle += pt.spin * dt + Math.sin(tSec * 24 + i * 3.1) * 4.5 * dt;
            const spd = Math.max(45, Math.hypot(pt.vx, pt.vy));
            pt.vx = Math.cos(pt.angle) * spd;
            pt.vy = Math.sin(pt.angle) * spd;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            const flyAlpha = k < 0.12 ? k / 0.12 : Math.max(0, 1 - Math.pow((k - 0.12) / 0.88, 2));
            drawNurglePlagueFly(ctx, pt.x, pt.y, pt.angle, tSec * 72 + i * 2.3, pt.size, flyAlpha);
            continue;
          }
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
          } else if (pt.shape === 'note') {
            ctx.restore();
            drawMusicalNote(ctx, pt.x, pt.y, pt.size, pt.angle, pt.color, Math.max(0, 1 - k * k));
            continue;
          } else if (pt.shape === 'diamond') {
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.angle);
            ctx.shadowColor = pt.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(0, -pt.size * 1.45);
            ctx.lineTo(pt.size * 0.72, 0);
            ctx.lineTo(0, pt.size * 1.45);
            ctx.lineTo(-pt.size * 0.72, 0);
            ctx.closePath();
            ctx.fill();
          } else if (pt.shape === 'petal') {
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.angle);
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.size * 1.25, pt.size * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (pt.shape === 'pus') {
            // Glossy stretching viscous pus globule with dark rot outline
            const spdNow = Math.hypot(pt.vx, pt.vy);
            const stretch = 1 + Math.min(1.4, spdNow / 140);
            ctx.translate(pt.x, pt.y);
            ctx.rotate(Math.atan2(pt.vy, pt.vx));
            ctx.strokeStyle = 'rgba(26, 46, 5, 0.72)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.size * 0.75 * stretch, pt.size * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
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

    const isKhorne = fx.kind === 'khorne_laugh' || fx.kind === 'khorne_axe_slam';
    const isSlaanesh = fx.kind === 'slaanesh_encore' || fx.kind === 'slaanesh_perfection';
    const isSlaaneshPerf = fx.kind === 'slaanesh_perfection';

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl ${
          isKhorne ? 'animate-khorne-blood-shake' : ''
        }`}
      >
        {isKhorne && (
          <div
            key={`khorne-vig-${fx.seq}`}
            className="animate-khorne-vignette pointer-events-none absolute inset-0 rounded-xl border-2 border-rose-500/80"
            style={{
              boxShadow:
                'inset 0 0 64px rgba(225,29,72,0.85), inset 0 0 24px rgba(245,158,11,0.55)',
            }}
          />
        )}
        {isSlaanesh && (
          <div
            key={`slaanesh-vig-${fx.seq}`}
            className="animate-slaanesh-vignette pointer-events-none absolute inset-0 rounded-xl border-2"
            style={{
              borderColor: isSlaaneshPerf ? 'rgba(253, 224, 71, 0.88)' : 'rgba(244, 114, 182, 0.82)',
              boxShadow: isSlaaneshPerf
                ? 'inset 0 0 68px rgba(236,72,153,0.75), inset 0 0 28px rgba(253,224,71,0.58)'
                : 'inset 0 0 54px rgba(236,72,153,0.68), inset 0 0 20px rgba(192,38,211,0.5)',
            }}
          />
        )}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {!fx.suppressBanner && (
          <div
            className={`absolute inset-x-0 flex justify-center px-2 ${
              isKhorne || isSlaanesh ? 'top-2' : 'top-1.5'
            }`}
          >
            {isKhorne ? (
              <div
                key={`chaos-fx-banner-${fx.seq}-${fx.kind}`}
                className="animate-khorne-banner inline-flex items-center gap-2.5 rounded-lg border-2 border-amber-300/95 bg-gradient-to-r from-[#38040A]/95 via-[#580814]/96 to-[#38040A]/95 px-4 py-1.5 backdrop-blur-xs"
                style={{
                  boxShadow:
                    '0 8px 28px rgba(0,0,0,0.9), 0 0 36px rgba(225,29,72,0.9), inset 0 0 14px rgba(251,191,36,0.32)',
                }}
              >
                <svg
                  className="h-4 w-4 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(244,63,94,0.95)]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="square"
                >
                  <path d="M5 4l3.5 4h7L19 4" />
                  <path d="M4 12h16M12 6v14" />
                  <path d="M6 15l6 5 6-5" />
                </svg>
                <span className="font-display text-sm font-black tracking-wider uppercase text-amber-200 drop-shadow-[0_0_10px_rgba(244,63,94,0.95)]">
                  {meta.title}
                </span>
                <span className="h-4 w-px bg-amber-300/50" />
                <span className="font-pixel text-[11px] font-black text-rose-200">
                  {getSubline(fx)}
                </span>
              </div>
            ) : isSlaanesh ? (
              <div
                key={`chaos-fx-banner-${fx.seq}-${fx.kind}`}
                className="animate-slaanesh-banner inline-flex items-center gap-2.5 rounded-lg border-2 px-3.5 py-1.5 backdrop-blur-xs"
                style={{
                  borderColor: isSlaaneshPerf ? '#FDE047' : '#F472B6',
                  background: isSlaaneshPerf
                    ? 'linear-gradient(90deg, rgba(59,7,70,0.96) 0%, rgba(131,24,67,0.96) 50%, rgba(59,7,70,0.96) 100%)'
                    : 'linear-gradient(90deg, rgba(46,7,54,0.95) 0%, rgba(96,14,72,0.96) 50%, rgba(46,7,54,0.95) 100%)',
                  boxShadow: isSlaaneshPerf
                    ? '0 8px 28px rgba(0,0,0,0.9), 0 0 36px rgba(236,72,153,0.9), inset 0 0 16px rgba(253,224,71,0.34)'
                    : '0 8px 24px rgba(0,0,0,0.88), 0 0 28px rgba(236,72,153,0.82), inset 0 0 12px rgba(244,114,182,0.28)',
                }}
              >
                {/* Live pulsing 4-bar Sonic Equalizer emblem */}
                <span className="inline-flex h-4 items-end gap-[2px] shrink-0" aria-hidden="true">
                  {[0, 1, 2, 3].map((b) => (
                    <span
                      key={b}
                      className="animate-slaanesh-eq-bar w-[2.5px] rounded-full"
                      style={{
                        height: b === 1 || b === 2 ? '14px' : '10px',
                        backgroundColor: b % 2 === 0 ? '#F472B6' : '#FDE047',
                        animationDelay: `${b * 110}ms`,
                        animationDuration: `${420 + b * 65}ms`,
                      }}
                    />
                  ))}
                </span>
                <span
                  className={`font-display text-xs sm:text-sm font-black tracking-wider uppercase ${
                    isSlaaneshPerf ? 'text-amber-100' : 'text-pink-100'
                  }`}
                  style={{
                    textShadow: isSlaaneshPerf
                      ? '0 0 12px rgba(253,224,71,0.9)'
                      : '0 0 10px rgba(236,72,153,0.95)',
                  }}
                >
                  {isSlaaneshPerf ? '★ HOÀN MỸ SLAANESH' : '♪ SÓNG ÂM DƯ VANG'}
                </span>
                <span className="h-3.5 w-px bg-pink-300/45" />
                <span className="font-pixel text-[10px] sm:text-[11px] font-black text-amber-200">
                  {getSubline(fx)}
                </span>
              </div>
            ) : (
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
            )}
          </div>
        )}
      </div>
    );
  },
);
ChaosFxOverlay.displayName = 'ChaosFxOverlay';
