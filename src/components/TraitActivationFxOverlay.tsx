import React, { useEffect, useRef } from 'react';
import { CoreSymbolId, TraitId } from '../types/game';
import { TraitPixelAvatar } from './PixelAvatars';
import { CenterpieceKind, TRAIT_FX_PROFILES } from './traitFxProfiles';
import { getStageDimensions } from '../utils/viewportScale';

export type TraitEscalationKind = 'activate' | 'upgrade' | 'capstone';

export interface TraitActivationEvent {
  uid: number;
  traitId: TraitId;
  traitName: string;
  tierCount: number;
  prevTierCount?: number;
  kind?: TraitEscalationKind;
  isUnique: boolean;
  accentHex: string;
  blessedSymbol: CoreSymbolId;
}

interface TraitActivationFxOverlayProps {
  events: TraitActivationEvent[];
  banner: TraitActivationEvent | null;
}

type SpriteKind =
  | 'lemon'
  | 'cherry'
  | 'clover'
  | 'bell'
  | 'diamond'
  | 'chest'
  | 'seven'
  | 'coin'
  | 'gear'
  | 'dice'
  | 'ticket'
  | 'prism'
  | 'six'
  | 'blade'
  | 'note'
  | 'book'
  | 'vial'
  | 'bubble'
  | 'cannonball'
  | 'anchor'
  | 'halo'
  | 'cross'
  | 'crown'
  | 'spark';

interface ScreenParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
  size: number;
  rot: number;
  rotSpeed: number;
  bounce: number;
  bouncesLeft: number;
  kind: SpriteKind;
  color: string;
  secondary: string;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'circle' | 'diamond' | 'triangle' | 'hex' | 'beam';
}

interface TracerBolt {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  life: number;
  maxLife: number;
  width: number;
  color: string;
  core: string;
}

interface CenterpieceAnim {
  kind: CenterpieceKind;
  primary: string;
  secondary: string;
  cx: number;
  cy: number;
  life: number;
  maxLife: number;
  scale: number;
  isCapstone: boolean;
  edgeStyle: 'radial' | 'vertical' | 'slash' | 'corner' | 'pulse';
}

function drawPixelSprite(ctx: CanvasRenderingContext2D, p: ScreenParticle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  const s = p.size;
  const px = Math.max(2.2, s / 7);

  switch (p.kind) {
    case 'lemon': {
      // Bolter Shell (.75 caliber brass casing + crimson tip)
      ctx.fillStyle = '#2A1205';
      ctx.fillRect(-3.2 * px, -5 * px, 6.4 * px, 10 * px);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-2.2 * px, -4.4 * px, 4.4 * px, 2.4 * px);
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(-2.4 * px, -2 * px, 4.8 * px, 6 * px);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-1.8 * px, -1.8 * px, 1.4 * px, 5.4 * px);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-3 * px, 3.6 * px, 6 * px, 1.2 * px);
      break;
    }
    case 'cherry': {
      // Purity Seal (Crimson wax + parchment strips)
      ctx.fillStyle = '#E7D7B9';
      ctx.fillRect(-3.2 * px, 0, 2.4 * px, 5 * px);
      ctx.fillRect(0.8 * px, 0, 2.4 * px, 5 * px);
      ctx.fillStyle = '#450A0A';
      ctx.fillRect(-3.6 * px, -4.6 * px, 7.2 * px, 6.2 * px);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-2.9 * px, -3.9 * px, 5.8 * px, 4.8 * px);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-1.2 * px, -2.2 * px, 2.4 * px, 1.8 * px);
      break;
    }
    case 'clover': {
      // Cog Mechanicus
      ctx.fillStyle = '#0A1B12';
      ctx.fillRect(-5 * px, -1.8 * px, 10 * px, 3.6 * px);
      ctx.fillRect(-1.8 * px, -5 * px, 3.6 * px, 10 * px);
      ctx.fillRect(-3.8 * px, -3.8 * px, 7.6 * px, 7.6 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-4.3 * px, -1.2 * px, 8.6 * px, 2.4 * px);
      ctx.fillRect(-1.2 * px, -4.3 * px, 2.4 * px, 8.6 * px);
      ctx.fillRect(-3.2 * px, -3.2 * px, 6.4 * px, 6.4 * px);
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(-1.5 * px, -1.5 * px, 1.6 * px, 3 * px);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0.1 * px, -1.5 * px, 1.5 * px, 3 * px);
      break;
    }
    case 'bell': {
      // Servo-Skull
      ctx.fillStyle = '#23140A';
      ctx.fillRect(-4 * px, -4.5 * px, 8 * px, 8 * px);
      ctx.fillStyle = '#EFE0BE';
      ctx.fillRect(-3.2 * px, -3.8 * px, 6.4 * px, 6 * px);
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-2.2 * px, -1.2 * px, 1.6 * px, 1.6 * px);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(0.6 * px, -1.2 * px, 1.8 * px, 1.8 * px);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(-2 * px, 2.5 * px, 4 * px, 2 * px);
      break;
    }
    case 'diamond': {
      // Plasma Cell
      ctx.fillStyle = '#0B1926';
      ctx.fillRect(-4.2 * px, -5 * px, 8.4 * px, 10 * px);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-3.5 * px, -4.3 * px, 7 * px, 1.6 * px);
      ctx.fillRect(-3.5 * px, 2.7 * px, 7 * px, 1.6 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.2 * px, -2.5 * px, 6.4 * px, 5 * px);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-1.2 * px, -2.2 * px, 2.4 * px, 4.4 * px);
      break;
    }
    case 'chest': {
      ctx.fillStyle = '#1C0E05';
      ctx.fillRect(-5 * px, -4 * px, 10 * px, 8 * px);
      ctx.fillStyle = '#5C2609';
      ctx.fillRect(-4.3 * px, -3.2 * px, 8.6 * px, 6.4 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-4.3 * px, -0.8 * px, 8.6 * px, 1.6 * px);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-1.2 * px, -1.6 * px, 2.4 * px, 3.2 * px);
      break;
    }
    case 'seven': {
      // Twin-Headed Golden Imperial Aquila
      ctx.fillStyle = '#3B0808';
      ctx.fillRect(-5.5 * px, -3.5 * px, 11 * px, 7 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-5 * px, -2.4 * px, 4 * px, 3.2 * px);
      ctx.fillRect(1 * px, -2.4 * px, 4 * px, 3.2 * px);
      ctx.fillRect(-2 * px, -3.4 * px, 4 * px, 6.4 * px);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-1 * px, -1.2 * px, 2 * px, 2.4 * px);
      break;
    }
    case 'coin': {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-3.5 * px, -4 * px, 7 * px, 8 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-2.8 * px, -3.3 * px, 5.6 * px, 6.6 * px);
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(-1.8 * px, -2.4 * px, 1.6 * px, 2 * px);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(-0.6 * px, -2 * px, 1.2 * px, 4 * px);
      break;
    }
    case 'gear': {
      ctx.fillStyle = '#431407';
      ctx.fillRect(-5 * px, -1.5 * px, 10 * px, 3 * px);
      ctx.fillRect(-1.5 * px, -5 * px, 3 * px, 10 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-4.5 * px, -1.2 * px, 9 * px, 2.4 * px);
      ctx.fillRect(-1.2 * px, -4.5 * px, 2.4 * px, 9 * px);
      ctx.fillRect(-3.2 * px, -3.2 * px, 6.4 * px, 6.4 * px);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-1.3 * px, -1.3 * px, 2.6 * px, 2.6 * px);
      break;
    }
    case 'dice': {
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(-4.5 * px, -4.5 * px, 9 * px, 9 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.8 * px, -3.8 * px, 7.6 * px, 7.6 * px);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-2.4 * px, -2.4 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(0.9 * px, -2.4 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(-0.75 * px, -0.75 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(-2.4 * px, 0.9 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(0.9 * px, 0.9 * px, 1.5 * px, 1.5 * px);
      break;
    }
    case 'ticket': {
      ctx.fillStyle = '#052E16';
      ctx.fillRect(-5.5 * px, -3 * px, 11 * px, 6 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-4.8 * px, -2.3 * px, 9.6 * px, 4.6 * px);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-1.5 * px, -1.2 * px, 3 * px, 2.4 * px);
      break;
    }
    case 'prism': {
      ctx.beginPath();
      ctx.moveTo(0, -5.5 * px);
      ctx.lineTo(4.5 * px, 4 * px);
      ctx.lineTo(-4.5 * px, 4 * px);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }
    case 'six': {
      // 8-Pointed Chaos Star
      ctx.fillStyle = '#18040C';
      ctx.fillRect(-4.5 * px, -4.5 * px, 9 * px, 9 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-1 * px, -4.4 * px, 2 * px, 8.8 * px);
      ctx.fillRect(-4.4 * px, -1 * px, 8.8 * px, 2 * px);
      ctx.fillRect(-3.2 * px, -3.2 * px, 6.4 * px, 6.4 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-1 * px, -1 * px, 2 * px, 2 * px);
      break;
    }
    case 'blade': {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-6 * px, -1 * px, 8 * px, 2 * px);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2 * px, -0.7 * px, 3 * px, 1.4 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-7.5 * px, -2.5 * px, 2 * px, 5 * px);
      ctx.fillRect(-9.5 * px, -1 * px, 2 * px, 2 * px);
      break;
    }
    case 'note': {
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.5 * px, 1 * px, 3.2 * px, 3 * px);
      ctx.fillRect(-1.2 * px, -4.5 * px, 1.6 * px, 7.5 * px);
      ctx.fillRect(0.2 * px, -4.5 * px, 3.6 * px, 1.8 * px);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-3 * px, 1.4 * px, 1.2 * px, 1.2 * px);
      break;
    }
    case 'book': {
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(-5 * px, -3.8 * px, 10 * px, 7.6 * px);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-4.2 * px, -3 * px, 3.8 * px, 6 * px);
      ctx.fillRect(0.4 * px, -3 * px, 3.8 * px, 6 * px);
      ctx.fillStyle = '#60A5FA';
      ctx.fillRect(-3.4 * px, -1.6 * px, 2.4 * px, 1 * px);
      ctx.fillRect(1.2 * px, 0.2 * px, 2.4 * px, 1 * px);
      break;
    }
    case 'vial': {
      ctx.fillStyle = '#4C1D95';
      ctx.fillRect(-1.5 * px, -5 * px, 3 * px, 2.5 * px);
      ctx.fillRect(-3.8 * px, -2.5 * px, 7.6 * px, 6.8 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-2.8 * px, 0, 5.6 * px, 3.5 * px);
      ctx.fillStyle = '#F5D0FE';
      ctx.fillRect(-1.8 * px, -1.5 * px, 1.4 * px, 1.4 * px);
      break;
    }
    case 'bubble': {
      ctx.beginPath();
      ctx.arc(0, 0, 3.8 * px, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-1.8 * px, -2 * px, 1.4 * px, 1.4 * px);
      break;
    }
    case 'cannonball': {
      ctx.fillStyle = '#090D16';
      ctx.fillRect(-4 * px, -4 * px, 8 * px, 8 * px);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-3 * px, -3 * px, 6 * px, 6 * px);
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(-2 * px, -2 * px, 2 * px, 2 * px);
      break;
    }
    case 'anchor': {
      ctx.fillStyle = p.color;
      ctx.fillRect(-1 * px, -4.5 * px, 2 * px, 8.5 * px);
      ctx.fillRect(-3 * px, -2.5 * px, 6 * px, 1.4 * px);
      ctx.fillRect(-4 * px, 2.5 * px, 8 * px, 1.8 * px);
      ctx.fillRect(-4.5 * px, 1 * px, 1.5 * px, 2 * px);
      ctx.fillRect(3 * px, 1 * px, 1.5 * px, 2 * px);
      break;
    }
    case 'halo': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 5 * px, 2.2 * px, 0, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      break;
    }
    case 'cross': {
      ctx.fillStyle = '#422006';
      ctx.fillRect(-1.8 * px, -5 * px, 3.6 * px, 10 * px);
      ctx.fillRect(-4.5 * px, -2.5 * px, 9 * px, 3.6 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-1.2 * px, -4.3 * px, 2.4 * px, 8.6 * px);
      ctx.fillRect(-3.8 * px, -1.9 * px, 7.6 * px, 2.4 * px);
      break;
    }
    case 'crown': {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-5 * px, -3.5 * px, 10 * px, 7.5 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-4.3 * px, 0, 8.6 * px, 3.2 * px);
      ctx.fillRect(-4.3 * px, -3 * px, 2 * px, 3.2 * px);
      ctx.fillRect(-1 * px, -4 * px, 2 * px, 4.2 * px);
      ctx.fillRect(2.3 * px, -3 * px, 2 * px, 3.2 * px);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-0.8 * px, 0.8 * px, 1.6 * px, 1.6 * px);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-3.5 * px, 0.8 * px, 1.2 * px, 1.2 * px);
      ctx.fillRect(2.3 * px, 0.8 * px, 1.2 * px, 1.2 * px);
      break;
    }
    case 'spark':
    default: {
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.5 * px, -0.9 * px, 7 * px, 1.8 * px);
      ctx.fillRect(-0.9 * px, -3.5 * px, 1.8 * px, 7 * px);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * px, -1 * px, 2 * px, 2 * px);
      break;
    }
  }

  ctx.restore();
}

/** Helper to draw a crisp toothed gear wheel */
function drawGearWheel(
  ctx: CanvasRenderingContext2D,
  radius: number,
  teeth: number,
  color: string,
  innerColor: string
) {
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (Math.PI * 2 * i) / teeth;
    const a1 = a0 + (Math.PI * 2 * 0.25) / teeth;
    const a2 = a0 + (Math.PI * 2 * 0.5) / teeth;
    const a3 = a0 + (Math.PI * 2 * 0.75) / teeth;
    const rIn = radius * 0.78;
    const rOut = radius;
    if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
  }
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
  ctx.strokeStyle = innerColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = innerColor;
  ctx.fill();
}

/** Helper to draw stylized sweeping armored/angelic wings */
function drawWingPair(
  ctx: CanvasRenderingContext2D,
  spread: number,
  feathers: number,
  primary: string,
  secondary: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const dir of [-1, 1]) {
    for (let f = 0; f < feathers; f++) {
      const frac = f / Math.max(1, feathers - 1);
      const len = spread * (0.45 + (1 - frac) * 0.75);
      const angle = dir * (0.28 + frac * 0.85) - (dir === 1 ? Math.PI * 0.14 : Math.PI * 0.86);
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = f % 2 === 0 ? primary : secondary;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(len * 0.55, -14 * dir, len, 0);
      ctx.quadraticCurveTo(len * 0.55, 8 * dir, 0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Draw faction-specific centerpiece choreography!
 * Every single one of the 27 Warhammer 40K factions gets its own unmistakable visual signature.
 */
function drawCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: CenterpieceAnim,
  cw: number,
  ch: number
) {
  const t = c.life / c.maxLife;
  const easeOut = 1 - Math.pow(1 - t, 3);
  const fade = t < 0.16 ? t / 0.16 : t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
  const sc = c.scale;

  // Screen-edge faction atmospheric vignette pulse (subtle, crisp, never muddy)
  ctx.save();
  const edgeAlpha = fade * (c.isCapstone ? 0.34 : 0.2);
  if (c.edgeStyle === 'vertical') {
    const gradTop = ctx.createLinearGradient(0, 0, 0, ch * 0.42);
    gradTop.addColorStop(0, c.primary);
    gradTop.addColorStop(1, 'transparent');
    ctx.globalAlpha = edgeAlpha;
    ctx.fillStyle = gradTop;
    ctx.fillRect(0, 0, cw, ch * 0.42);
  } else if (c.edgeStyle === 'slash') {
    ctx.globalAlpha = edgeAlpha * 0.9;
    const gL = ctx.createLinearGradient(0, 0, cw * 0.26, 0);
    gL.addColorStop(0, c.primary);
    gL.addColorStop(1, 'transparent');
    ctx.fillStyle = gL;
    ctx.fillRect(0, 0, cw * 0.26, ch);
    const gR = ctx.createLinearGradient(cw, 0, cw * 0.74, 0);
    gR.addColorStop(0, c.primary);
    gR.addColorStop(1, 'transparent');
    ctx.fillStyle = gR;
    ctx.fillRect(cw * 0.74, 0, cw * 0.26, ch);
  } else {
    const rg = ctx.createRadialGradient(
      cw * 0.5,
      ch * 0.48,
      Math.min(cw, ch) * 0.22,
      cw * 0.5,
      ch * 0.48,
      Math.max(cw, ch) * 0.72
    );
    rg.addColorStop(0, 'transparent');
    rg.addColorStop(1, c.primary);
    ctx.globalAlpha = edgeAlpha;
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.restore();

  // Capstone grand radiant starlight rays behind centerpiece!
  if (c.isCapstone) {
    ctx.save();
    ctx.translate(c.cx, c.cy);
    ctx.rotate(t * 0.45);
    ctx.globalAlpha = fade * 0.22;
    const rayCount = 12;
    const rayLen = Math.max(cw, ch) * 0.75;
    for (let i = 0; i < rayCount; i++) {
      const ang = (Math.PI * 2 * i) / rayCount;
      ctx.fillStyle = i % 2 === 0 ? c.primary : c.secondary;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang - 0.06) * rayLen, Math.sin(ang - 0.06) * rayLen);
      ctx.lineTo(Math.cos(ang + 0.06) * rayLen, Math.sin(ang + 0.06) * rayLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(c.cx, c.cy);
  ctx.globalAlpha = fade;

  switch (c.kind) {
    case 'aquila_salvo': {
      // Tactical artillery targeting crosshair + rising emerald lasgun flares
      const r = (95 + easeOut * 140) * sc;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i + t * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 22), Math.sin(a) * (r - 22));
        ctx.lineTo(Math.cos(a) * (r + 34), Math.sin(a) * (r + 34));
        ctx.stroke();
      }
      // Subtle artillery flare glow
      ctx.globalAlpha = fade * 0.25;
      ctx.fillStyle = c.primary;
      ctx.fillRect(-cw * 0.5, -2 - easeOut * 10, cw, 4 + easeOut * 20);
      break;
    }

    case 'custodes_sun': {
      // Blinding golden auramite solar flare + spreading angelic wings
      drawWingPair(ctx, (185 + easeOut * 130) * sc, 6, c.primary, c.secondary, fade * 0.65);
      ctx.rotate(-t * 0.4);
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const a = (Math.PI * 2 * i) / rays;
        const len = (i % 2 === 0 ? 220 : 140) * sc * (0.4 + easeOut * 0.7);
        ctx.strokeStyle = i % 2 === 0 ? c.secondary : c.primary;
        ctx.lineWidth = i % 2 === 0 ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      break;
    }

    case 'necron_monolith': {
      // Multi-layered emerald Gauss Flayer scan beam + crackling lightning tendrils!
      const scanY = -ch * 0.42 + t * ch * 0.84;
      const beamHalfH = 26 * sc * (1 - t * 0.25);
      const bg = ctx.createLinearGradient(0, scanY - beamHalfH, 0, scanY + beamHalfH);
      bg.addColorStop(0, 'rgba(16,185,129,0)');
      bg.addColorStop(0.32, 'rgba(16,185,129,0.52)');
      bg.addColorStop(0.5, 'rgba(236,253,245,0.95)');
      bg.addColorStop(0.68, 'rgba(16,185,129,0.52)');
      bg.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.globalAlpha = fade * 0.92;
      ctx.fillStyle = bg;
      ctx.fillRect(-cw * 0.5, scanY - beamHalfH, cw, beamHalfH * 2);

      // White-hot needle core
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = fade;
      ctx.fillRect(-cw * 0.5, scanY - 1.8, cw, 3.6);

      // Crackling Necron Gauss lightning arc snapping along scan beam
      ctx.save();
      ctx.strokeStyle = '#6EE7B7';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#10B981';
      ctx.shadowBlur = 12;
      ctx.globalAlpha = fade * 0.9;
      ctx.beginPath();
      const segs = 22;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const bx = -cw * 0.5 + u * cw;
        const jitter =
          i === 0 || i === segs
            ? 0
            : (Math.sin(i * 5.7 + Math.floor(t * 28) * 2.1) * 14 +
                Math.cos(i * 11.3 - Math.floor(t * 28) * 1.7) * 7) *
              sc;
        if (i === 0) ctx.moveTo(bx, scanY + jitter);
        else ctx.lineTo(bx, scanY + jitter);
      }
      ctx.stroke();
      ctx.restore();

      // Ancient rotating Necron tri-ring obelisk glyph with luminous emerald nodes
      ctx.globalAlpha = fade * 0.85;
      for (let ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.rotate((ring % 2 === 0 ? 1 : -1) * t * (1.2 + ring * 0.4));
        const r = (70 + ring * 52) * sc * (0.55 + easeOut * 0.5);
        ctx.strokeStyle = ring === 1 ? '#6EE7B7' : c.primary;
        ctx.lineWidth = ring === 1 ? 2.5 : 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.25, Math.PI * 1.75);
        ctx.stroke();
        // Triangular Triarch glyph peak
        ctx.beginPath();
        ctx.moveTo(0, -r - 14);
        ctx.lineTo(15, -r + 12);
        ctx.lineTo(-15, -r + 12);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = '#ECFDF5';
        ctx.beginPath();
        ctx.arc(0, -r + 2, 3.2 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'eldar_webway': {
      // Braided iridescent Fate strands curving dynamically around a central diamond
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        const phase = t * 5 + s * ((Math.PI * 2) / 3);
        ctx.strokeStyle = s === 1 ? c.secondary : c.primary;
        ctx.lineWidth = 3.5;
        for (let x = -cw * 0.48; x <= cw * 0.48; x += 24) {
          const y =
            Math.sin(x * 0.014 + phase) * (58 * sc * (1 - t * 0.35)) +
            Math.cos(x * 0.008 - phase * 0.6) * 20;
          if (x === -cw * 0.48) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Central Webway Diamond Rune
      const dr = (55 + easeOut * 90) * sc;
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -dr);
      ctx.lineTo(dr * 0.62, 0);
      ctx.lineTo(0, dr);
      ctx.lineTo(-dr * 0.62, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'mechanicus_cog': {
      // Twin massive counter-rotating interlocking brass Cog Mechanicus gears!
      const gR = (105 + easeOut * 65) * sc;
      ctx.save();
      ctx.translate(-gR * 0.85, -18);
      ctx.rotate(t * 2.4);
      drawGearWheel(ctx, gR, 12, c.primary, c.secondary);
      ctx.restore();

      ctx.save();
      ctx.translate(gR * 0.85, 18);
      ctx.rotate(-t * 2.4 + 0.25);
      drawGearWheel(ctx, gR * 0.82, 10, c.secondary, c.primary);
      ctx.restore();
      break;
    }

    case 'rogue_vault': {
      // Rotating Imperial golden Compass Rose with sweeping light beams
      ctx.rotate(t * 0.9);
      const rLong = (170 + easeOut * 120) * sc;
      const rShort = rLong * 0.56;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        const len = i % 2 === 0 ? rLong : rShort;
        ctx.fillStyle = i % 2 === 0 ? c.secondary : c.primary;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.14) * 28, Math.sin(a - 0.14) * 28);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.14) * 28, Math.sin(a + 0.14) * 28);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 26 * sc, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'khorne_cleave': {
      // Brutal crimson X-shaped chainsword blood-slashes across the screen!
      const slashProg = Math.min(1, t * 3.4);
      const diagLen = Math.hypot(cw, ch) * 0.55 * slashProg;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.rotate(dir * 0.52);
        ctx.fillStyle = c.primary;
        ctx.fillRect(-diagLen, -10 * sc * (1 - t * 0.55), diagLen * 2, 20 * sc * (1 - t * 0.55));
        ctx.fillStyle = '#FFF1F2';
        ctx.fillRect(-diagLen * 0.9, -2.5, diagLen * 1.8, 5);
        ctx.restore();
      }
      // Octagonal brazen brass Khorne shock ring
      const kr = (80 + easeOut * 165) * sc;
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i + Math.PI / 8;
        const px = Math.cos(a) * kr;
        const py = Math.sin(a) * kr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'chaos_rift': {
      // Spinning 8-pointed Chaos Star & tearing vertical magenta Immaterium crack!
      ctx.save();
      ctx.rotate(-t * 1.1);
      const cr = (90 + easeOut * 155) * sc;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.lineTo(Math.cos(a) * cr, Math.sin(a) * cr);
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (cr + 18), Math.sin(a) * (cr + 18));
        ctx.lineTo(Math.cos(a - 0.14) * (cr - 14), Math.sin(a - 0.14) * (cr - 14));
        ctx.lineTo(Math.cos(a + 0.14) * (cr - 14), Math.sin(a + 0.14) * (cr - 14));
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? c.primary : c.secondary;
        ctx.fill();
      }
      ctx.restore();
      // Jagged Warp tear seam
      ctx.beginPath();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5 * (1 - t * 0.5);
      for (let y = -ch * 0.45; y <= ch * 0.45; y += 26) {
        const jx = Math.sin(y * 0.08 + t * 20) * 18 * sc;
        if (y === -ch * 0.45) ctx.moveTo(jx, y);
        else ctx.lineTo(jx, y);
      }
      ctx.stroke();
      break;
    }

    case 'librarium_tome': {
      // Glowing azure psychic magic circle + jagged electric arcs
      ctx.rotate(t * 0.85);
      const r = (95 + easeOut * 145) * sc;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      // Inscribed hexagram rune
      for (let tri = 0; tri < 2; tri++) {
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (Math.PI * 2 * k) / 3 + tri * (Math.PI / 3);
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = tri === 0 ? c.secondary : c.primary;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      break;
    }

    case 'biologis_helix': {
      // Glowing DNA double-helix spiraling smoothly across center
      const h = ch * 0.65;
      const amp = (72 + easeOut * 28) * sc;
      for (let strand = 0; strand < 2; strand++) {
        const offset = strand * Math.PI;
        ctx.beginPath();
        ctx.strokeStyle = strand === 0 ? c.primary : c.secondary;
        ctx.lineWidth = 4;
        for (let y = -h * 0.5; y <= h * 0.5; y += 16) {
          const x = Math.sin(y * 0.025 + t * 5 + offset) * amp;
          if (y === -h * 0.5) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Connecting glowing base-pair rungs
      ctx.lineWidth = 2.2;
      for (let y = -h * 0.45; y <= h * 0.45; y += 34) {
        const x1 = Math.sin(y * 0.025 + t * 5) * amp;
        const x2 = Math.sin(y * 0.025 + t * 5 + Math.PI) * amp;
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = fade * 0.55;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
      }
      break;
    }

    case 'raven_shadow': {
      // 4 curved razor-tapered Corax Lightning Claw energy slashes + crackling arcs
      const prog = Math.min(1, t * 3.4);
      const bladeSpread = [-48, -16, 16, 48];
      ctx.rotate(-0.36);

      for (let idx = 0; idx < bladeSpread.length; idx++) {
        const localP = Math.max(0, Math.min(1, prog - idx * 0.06));
        if (localP <= 0.02) continue;
        const oy = bladeSpread[idx] * sc;
        const halfLen = (230 + easeOut * 270) * sc * localP;
        const bow = (18 + idx * 4) * sc;
        const halfW = (idx === 1 || idx === 2 ? 12 : 9) * sc * (1 - t * 0.48);

        // Outer electric cyan/amber crescent blade
        const bg = ctx.createLinearGradient(-halfLen, oy, halfLen, oy);
        bg.addColorStop(0, 'rgba(56,189,248,0)');
        bg.addColorStop(0.28, '#38BDF8');
        bg.addColorStop(0.68, c.primary);
        bg.addColorStop(1, '#FFFFFF');

        ctx.save();
        ctx.shadowColor = idx % 2 === 0 ? '#38BDF8' : c.primary;
        ctx.shadowBlur = 18;
        ctx.globalAlpha = fade * 0.92;
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-halfLen, oy);
        ctx.quadraticCurveTo(0, oy - bow - halfW, halfLen, oy);
        ctx.quadraticCurveTo(0, oy - bow + halfW, -halfLen, oy);
        ctx.closePath();
        ctx.fill();

        // White-hot razor spine
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-halfLen * 0.86, oy);
        ctx.quadraticCurveTo(0, oy - bow - halfW * 0.3, halfLen * 0.96, oy);
        ctx.quadraticCurveTo(0, oy - bow + halfW * 0.3, -halfLen * 0.86, oy);
        ctx.closePath();
        ctx.fill();

        // Crackling cyan lightning edge
        ctx.strokeStyle = '#BAE6FD';
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = fade * 0.78;
        ctx.beginPath();
        for (let s = 0; s <= 12; s++) {
          const u = s / 12;
          const x = -halfLen * 0.8 + u * halfLen * 1.6;
          const curveY = oy - Math.sin(u * Math.PI) * bow;
          const jit =
            s === 0 || s === 12
              ? 0
              : Math.sin(s * 6.3 + Math.floor(t * 24) + idx * 3.1) * 9 * sc;
          if (s === 0) ctx.moveTo(x, curveY + jit);
          else ctx.lineTo(x, curveY + jit);
        }
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'ultima_banner': {
      // Crisp cobalt/teal marching chevrons + proud U-framed shield crest
      const spread = (65 + easeOut * 145) * sc;
      for (let i = 0; i < 3; i++) {
        const oy = -spread * 0.6 + i * 38 * sc;
        ctx.strokeStyle = i % 2 === 0 ? c.primary : c.secondary;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-spread, oy + 26);
        ctx.lineTo(0, oy - 24);
        ctx.lineTo(spread, oy + 26);
        ctx.stroke();
      }
      // Laurel ring
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, spread * 0.9, -Math.PI * 0.15, Math.PI * 1.15);
      ctx.stroke();
      break;
    }

    case 'tithe_beams': {
      // Monumental Administratum Vault Cathedral: 5 graduated golden shafts + rotating Imperial Seal mandala
      const offsets = [-0.34, -0.17, 0, 0.17, 0.34];
      for (let idx = 0; idx < offsets.length; idx++) {
        const bx = offsets[idx] * cw;
        const isCenter = idx === 2;
        const isInner = idx === 1 || idx === 3;
        const beamW = (isCenter ? 68 : isInner ? 38 : 22) * (0.75 + (1 - t) * 0.45) * sc;
        const grad = ctx.createLinearGradient(0, -ch * 0.56, 0, ch * 0.52);
        grad.addColorStop(0, '#FEF9C3');
        grad.addColorStop(0.28, c.primary);
        grad.addColorStop(0.68, c.secondary);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.globalAlpha = fade * (isCenter ? 0.62 : isInner ? 0.38 : 0.22);
        ctx.fillRect(bx - beamW * 0.5, -ch * 0.56, beamW, ch * 1.12);

        // Bright specular inner core on center & inner pillars
        if (isCenter || isInner) {
          ctx.fillStyle = '#FFFBEB';
          ctx.globalAlpha = fade * (isCenter ? 0.42 : 0.22);
          ctx.fillRect(bx - beamW * 0.14, -ch * 0.56, beamW * 0.28, ch * 0.96);
        }
      }

      // Rotating sacred Imperial Tithe Seal mandala at center
      const mandalaR = (68 + easeOut * 96) * sc;
      ctx.save();
      ctx.rotate(t * 1.35);
      ctx.globalAlpha = fade * 0.88;
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, mandalaR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, mandalaR * 0.74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 8-point Imperial Aquila compass starburst ticks
      for (let ray = 0; ray < 8; ray++) {
        const ang = (Math.PI / 4) * ray;
        const r0 = mandalaR * 0.78;
        const r1 = mandalaR * (ray % 2 === 0 ? 1.24 : 1.08);
        ctx.strokeStyle = ray % 2 === 0 ? '#FEF9C3' : c.primary;
        ctx.lineWidth = ray % 2 === 0 ? 3 : 1.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
        ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'inquisition_seal': {
      // Stark emerald/gold =I= Inquisition Rosette Cross
      const size = (88 + easeOut * 95) * sc;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 7;
      // Central tall bar with serifs
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(0, size);
      ctx.moveTo(-size * 0.34, -size);
      ctx.lineTo(size * 0.34, -size);
      ctx.moveTo(-size * 0.34, size);
      ctx.lineTo(size * 0.34, size);
      // Triple horizontal Inquisition cross-bars
      ctx.moveTo(-size * 0.55, -size * 0.32);
      ctx.lineTo(size * 0.55, -size * 0.32);
      ctx.moveTo(-size * 0.68, 0);
      ctx.lineTo(size * 0.68, 0);
      ctx.moveTo(-size * 0.55, size * 0.32);
      ctx.lineTo(size * 0.55, size * 0.32);
      ctx.stroke();

      // Crimson eye scanner dot in center
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.arc(0, 0, 14 * sc, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sororitas_pillar': {
      // Twin rose-gold cathedral stained-glass rays + fiery golden halo
      const w = (70 + easeOut * 80) * sc;
      const grad = ctx.createLinearGradient(0, -ch * 0.55, 0, ch * 0.5);
      grad.addColorStop(0, c.secondary);
      grad.addColorStop(0.5, c.primary);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = fade * 0.42;
      ctx.fillRect(-w, -ch * 0.55, w * 2, ch * 1.1);

      ctx.globalAlpha = fade * 0.9;
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -24, (78 + easeOut * 90) * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -24, (54 + easeOut * 115) * sc, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'tzeentch_eye': {
      // Sacred 9 rotating iridescent rays around an eerie blinking cosmic Eye
      ctx.save();
      ctx.rotate(t * 1.6);
      for (let i = 0; i < 9; i++) {
        const a = (Math.PI * 2 * i) / 9;
        const rIn = 46 * sc;
        const rOut = (155 + Math.sin(t * 12 + i) * 32) * sc;
        ctx.strokeStyle = i % 2 === 0 ? c.primary : c.secondary;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a + 0.12) * rOut, Math.sin(a + 0.12) * rOut);
        ctx.stroke();
      }
      ctx.restore();
      // Cosmic Eye almond contour
      const ew = 86 * sc;
      const eh = 40 * sc * (0.45 + easeOut * 0.65);
      ctx.beginPath();
      ctx.moveTo(-ew, 0);
      ctx.quadraticCurveTo(0, -eh * 1.8, ew, 0);
      ctx.quadraticCurveTo(0, eh * 1.8, -ew, 0);
      ctx.closePath();
      ctx.fillStyle = '#0F0A2E';
      ctx.fill();
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Vertical glowing slit pupil
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 * sc, eh * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'aegis_bastion': {
      // Interlocking cyan-gold hexagonal fortress barrier wall!
      const hexR = (52 + easeOut * 28) * sc;
      const offsets: Array<[number, number]> = [
        [0, 0],
        [hexR * 1.78, 0],
        [-hexR * 1.78, 0],
        [hexR * 0.89, -hexR * 1.54],
        [-hexR * 0.89, -hexR * 1.54],
        [hexR * 0.89, hexR * 1.54],
        [-hexR * 0.89, hexR * 1.54],
      ];
      offsets.forEach(([ox, oy], idx) => {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k + Math.PI / 6;
          const x = ox + Math.cos(a) * hexR;
          const y = oy + Math.sin(a) * hexR;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = c.primary;
        ctx.globalAlpha = fade * (idx === 0 ? 0.24 : 0.11);
        ctx.fill();
        ctx.globalAlpha = fade * 0.82;
        ctx.strokeStyle = idx === 0 ? c.secondary : c.primary;
        ctx.lineWidth = idx === 0 ? 4 : 2.5;
        ctx.stroke();
      });
      break;
    }

    case 'blood_wings': {
      // Double heartbeat crimson shock pulse + soaring ruby-gold Sanguinary wings!
      const beat = t < 0.25 ? Math.sin(t * Math.PI * 4) * 0.18 : 0;
      drawWingPair(ctx, (180 + easeOut * 140) * sc * (1 + beat), 7, c.primary, c.secondary, fade * 0.72);
      const hr = (68 + easeOut * 155) * sc;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, hr, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'scars_blitz': {
      // Blistering L-shaped Chogorian white-red lightning bolts across the viewport!
      const prog = Math.min(1, t * 4);
      const pts = [
        [-cw * 0.45, -ch * 0.22],
        [-cw * 0.08, -ch * 0.14],
        [-cw * 0.04, ch * 0.18],
        [cw * 0.46, ch * 0.22],
      ];
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 14 * (1 - t * 0.65);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(
          pts[0][0] + (pts[i][0] - pts[0][0]) * prog,
          pts[0][1] + (pts[i][1] - pts[0][1]) * prog
        );
      }
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 'salamander_forge': {
      // Rising molten heat-curtain + fiery lime-orange anvil shockwave!
      const hGrad = ctx.createLinearGradient(0, ch * 0.52, 0, -ch * 0.15);
      hGrad.addColorStop(0, c.secondary);
      hGrad.addColorStop(0.55, c.primary);
      hGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = hGrad;
      ctx.globalAlpha = fade * 0.3;
      ctx.fillRect(-cw * 0.5, -ch * 0.15, cw, ch * 0.68);
      ctx.globalAlpha = fade * 0.9;
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 30, (100 + easeOut * 220) * sc, (30 + easeOut * 55) * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'grey_knights_beam': {
      // Massive daemon-banishing silver-gold purification cross-beam!
      const vwBeam = (46 + (1 - t) * 58) * sc;
      const vGrad = ctx.createLinearGradient(0, -ch * 0.55, 0, ch * 0.55);
      vGrad.addColorStop(0, '#FFFFFF');
      vGrad.addColorStop(0.5, c.primary);
      vGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = vGrad;
      ctx.globalAlpha = fade * 0.65;
      ctx.fillRect(-vwBeam * 0.5, -ch * 0.55, vwBeam, ch * 1.1);
      // Horizontal sword cross-flare
      ctx.fillStyle = c.secondary;
      ctx.globalAlpha = fade * 0.52;
      ctx.fillRect(-cw * 0.45, -vwBeam * 0.24, cw * 0.9, vwBeam * 0.48);
      break;
    }

    case 'black_legion_eye': {
      // Burning eclipsing Eye of Horus rimmed in molten gold-crimson!
      const r = (92 + easeOut * 88) * sc;
      ctx.fillStyle = '#090205';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      // Fiery slit
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 * sc, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'astronomican': {
      // Monumental slowly rotating golden Astronomican lighthouse beam array!
      ctx.rotate(t * 0.55);
      const beamLen = Math.max(cw, ch) * 0.85;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        ctx.fillStyle = i % 2 === 0 ? c.primary : c.secondary;
        ctx.globalAlpha = fade * (i % 2 === 0 ? 0.34 : 0.2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.11) * beamLen, Math.sin(a - 0.11) * beamLen);
        ctx.lineTo(Math.cos(a + 0.11) * beamLen, Math.sin(a + 0.11) * beamLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = fade * 0.95;
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(0, 0, (44 + easeOut * 30) * sc, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'nurgle_miasma': {
      // Sacred Nurgle Trefoil (3 interlocking sickly rings) + chartreuse haze!
      const nr = (62 + easeOut * 90) * sc;
      const d = nr * 0.62;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 - Math.PI / 2 + t * 0.45;
        const cx = Math.cos(a) * d;
        const cy = Math.sin(a) * d;
        ctx.fillStyle = c.secondary;
        ctx.globalAlpha = fade * 0.22;
        ctx.beginPath();
        ctx.arc(cx, cy, nr * 0.64, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = fade * 0.85;
        ctx.stroke();
      }
      break;
    }

    case 'slaanesh_sonic': {
      // 24-bar radial Noise Marine sonic equalizer + 4 harmonic waveforms + Slaanesh Mark of Excess
      const baseR = (88 + easeOut * 110) * sc;
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + t * 0.6;
        const barLen = (18 + Math.abs(Math.sin(i * 1.1 - t * 24)) * 52) * sc * (1 - t * 0.35);
        ctx.beginPath();
        ctx.strokeStyle = i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? c.primary : c.secondary;
        ctx.lineWidth = (i % 4 === 0 ? 4.5 : 3) * sc;
        ctx.moveTo(Math.cos(ang) * baseR, Math.sin(ang) * baseR);
        ctx.lineTo(Math.cos(ang) * (baseR + barLen), Math.sin(ang) * (baseR + barLen));
        ctx.stroke();
      }
      for (let w = 0; w < 4; w++) {
        const r = (56 + w * 42 + easeOut * 145) * sc;
        ctx.beginPath();
        ctx.strokeStyle = w === 1 ? '#FEF08A' : w % 2 === 0 ? c.primary : c.secondary;
        ctx.lineWidth = (4.2 - w * 0.7) * sc;
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.1) {
          const wobble = Math.sin(a * 6 + t * 20 + w * 1.8) * (16 * sc * (1 - t * 0.45));
          const x = Math.cos(a) * (r + wobble);
          const y = Math.sin(a) * (r + wobble);
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      // Blazing Slaanesh Mark of Excess filigree at center
      const mr = (68 + easeOut * 28) * sc;
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.5 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, mr * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = c.primary;
      ctx.beginPath();
      ctx.arc(0, -mr * 0.56, mr * 0.42, Math.PI * 0.16, Math.PI * 0.84, false);
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(0, -mr * 0.92);
      ctx.lineTo(0, mr * 0.96);
      ctx.moveTo(-mr * 0.34, mr * 0.62);
      ctx.lineTo(mr * 0.34, mr * 0.62);
      ctx.stroke();
      break;
    }

    case 'ork_waaagh': {
      // Jagged ragged comic blast starburst!
      ctx.rotate(t * 0.4);
      const spikes = 14;
      const rOut = (140 + easeOut * 180) * sc;
      const rIn = rOut * 0.58;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (Math.PI * i) / spikes;
        const rr = i % 2 === 0 ? rOut * (0.9 + (i % 4 === 0 ? 0.18 : 0)) : rIn;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = c.primary;
      ctx.globalAlpha = fade * 0.24;
      ctx.fill();
      ctx.globalAlpha = fade * 0.9;
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 5;
      ctx.stroke();
      break;
    }

    case 'tyranid_swarm': {
      // Sweeping magenta-lime chitinous scythe arcs slashing inward!
      const prog = Math.min(1, t * 2.8);
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.rotate(dir * (0.2 + (1 - prog) * 0.55));
        ctx.beginPath();
        ctx.arc(0, 0, (125 + easeOut * 130) * sc, dir > 0 ? -0.9 : Math.PI - 0.9, dir > 0 ? 0.9 : Math.PI + 0.9);
        ctx.strokeStyle = dir > 0 ? c.primary : c.secondary;
        ctx.lineWidth = 10 * (1 - t * 0.55);
        ctx.stroke();
        ctx.restore();
      }
      // Organic spore web lines
      ctx.lineWidth = 2;
      ctx.strokeStyle = c.secondary;
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + t * 0.6;
        const r = (90 + easeOut * 165) * sc;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(
          Math.cos(a + 0.4) * r * 0.5,
          Math.sin(a + 0.4) * r * 0.5,
          Math.cos(a) * r,
          Math.sin(a) * r
        );
        ctx.stroke();
      }
      break;
    }
    case 'knight_titan': {
      // Orbital Titan descent beam + interlocking gold-crimson 2x2 colossus frame + cyan Ion Shield hex ring
      const dropScale = 1.65 - easeOut * 0.65;
      const beamW = (110 + (1 - easeOut) * 90) * sc;
      const beamGrad = ctx.createLinearGradient(0, -320 * sc, 0, 220 * sc);
      beamGrad.addColorStop(0, 'rgba(245, 158, 11, 0)');
      beamGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.34)');
      beamGrad.addColorStop(0.72, 'rgba(56, 189, 248, 0.28)');
      beamGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(-beamW * 0.5, -320 * sc, beamW, 540 * sc);

      // Expanding hexagonal Ion Shield wave
      ctx.save();
      ctx.rotate(t * 0.25);
      const hexR = (90 + easeOut * 165) * sc;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const hx = Math.cos(a) * hexR;
        const hy = Math.sin(a) * hexR;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 4.5 * (1 - t * 0.45);
      ctx.stroke();
      ctx.restore();

      // Locking 2x2 Imperial Knight armored square with 4 corner L-brackets & brass rivets
      ctx.save();
      ctx.scale(dropScale, dropScale);
      const half = 92 * sc;
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 6;
      ctx.strokeRect(-half, -half, half * 2, half * 2);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-half + 10 * sc, -half + 10 * sc, (half - 10 * sc) * 2, (half - 10 * sc) * 2);

      // Crosshairs dividing 2x2
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-half, 0);
      ctx.lineTo(half, 0);
      ctx.moveTo(0, -half);
      ctx.lineTo(0, half);
      ctx.stroke();

      // 4 brass corner rivets
      ctx.fillStyle = '#FDE047';
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(sx * (half - 14 * sc), sy * (half - 14 * sc), 5 * sc, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }
  }

  ctx.restore();
}

function getBlessedSprite(sym: CoreSymbolId): SpriteKind {
  return sym;
}

export const TraitActivationFxOverlay: React.FC<TraitActivationFxOverlayProps> = ({
  events,
  banner,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ScreenParticle[]>([]);
  const ringsRef = useRef<ShockwaveRing[]>([]);
  const tracersRef = useRef<TracerBolt[]>([]);
  const centerpiecesRef = useRef<CenterpieceAnim[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const processedUidsRef = useRef<Set<number>>(new Set());
  const waveTimersRef = useRef<number[]>([]);
  const canvasSizeRef = useRef({ cw: 1280, ch: 720, dpr: 1 });

  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const stage = getStageDimensions();
      const cw = stage.width || canvas.clientWidth || 1280;
      const ch = stage.height || canvas.clientHeight || 720;
      canvasSizeRef.current = { cw, ch, dpr };
      const targetW = Math.max(1, Math.floor(cw * dpr));
      const targetH = Math.max(1, Math.floor(ch * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;
      const { cw, ch, dpr } = canvasSizeRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, cw, ch);

      // 1. Render faction centerpiece choreographies + edge atmospheric flashes
      const cps = centerpiecesRef.current;
      let cpWrite = 0;
      for (let i = 0; i < cps.length; i++) {
        const c = cps[i];
        c.life += dt;
        if (c.life >= c.maxLife) continue;
        drawCenterpiece(ctx, c, cw, ch);
        cps[cpWrite++] = c;
      }
      cps.length = cpWrite;

      // 2. Render geometric shockwaves / purification beams
      const rings = ringsRef.current;
      let ringWrite = 0;
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) continue;
        const t = r.life / r.maxLife;
        const alpha = (1 - t) * 0.78;
        const curR = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - t, 3));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.shape === 'beam' ? 6 : 2.8;
        if (r.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
          ctx.stroke();
        } else if (r.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y - curR);
          ctx.lineTo(r.x + curR, r.y);
          ctx.lineTo(r.x, r.y + curR);
          ctx.lineTo(r.x - curR, r.y);
          ctx.closePath();
          ctx.stroke();
        } else if (r.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y - curR);
          ctx.lineTo(r.x + curR * 0.88, r.y + curR * 0.65);
          ctx.lineTo(r.x - curR * 0.88, r.y + curR * 0.65);
          ctx.closePath();
          ctx.stroke();
        } else if (r.shape === 'hex') {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k + t * 0.6;
            const px = r.x + Math.cos(ang) * curR;
            const py = r.y + Math.sin(ang) * curR;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        } else if (r.shape === 'beam') {
          ctx.fillStyle = r.color;
          ctx.globalAlpha = alpha * 0.38;
          ctx.fillRect(r.x - curR * 0.14, 0, curR * 0.28, ch);
        }
        ctx.restore();
        rings[ringWrite++] = r;
      }
      rings.length = ringWrite;

      // 3. Render rapid tracer lines (Dakka bullets, Gauss beams, Lasgun salvos, Lightning)
      const tracers = tracersRef.current;
      let trWrite = 0;
      for (let i = 0; i < tracers.length; i++) {
        const b = tracers[i];
        b.life += dt;
        if (b.life >= b.maxLife) continue;
        const t = b.life / b.maxLife;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.92;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width * (1 - t * 0.45);
        ctx.beginPath();
        ctx.moveTo(b.x0, b.y0);
        ctx.lineTo(b.x1, b.y1);
        ctx.stroke();
        ctx.strokeStyle = b.core;
        ctx.lineWidth = Math.max(1.2, b.width * 0.35);
        ctx.stroke();
        ctx.restore();
        tracers[trWrite++] = b;
      }
      tracers.length = trWrite;

      // 4. Render bursting pixel sprites
      const list = particlesRef.current;
      let writeIdx = 0;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= p.drag;
        p.rot += p.rotSpeed * dt;

        if (p.bouncesLeft > 0 && p.y > ch - 26 && p.vy > 0) {
          p.y = ch - 26;
          p.vy = -p.vy * p.bounce;
          p.vx *= 0.82;
          p.bouncesLeft -= 1;
        }

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : 1;
        ctx.globalAlpha = alpha;
        drawPixelSprite(ctx, p);
        list[writeIdx++] = p;
      }
      list.length = writeIdx;
      ctx.globalAlpha = 1;

      if (list.length > 0 || rings.length > 0 || tracers.length > 0 || cps.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (events.length === 0) return;

    const stage = getStageDimensions();
    const vw = stage.width;
    const vh = stage.height;

    const spawnBurst = (ev: TraitActivationEvent, waveScale: number = 1, includeCenterpiece = false) => {
      const profile = TRAIT_FX_PROFILES[ev.traitId];
      const isUpgrade = ev.kind === 'upgrade';
      const isCapstone = ev.kind === 'capstone';
      const tierBoost = isCapstone ? 1.55 : isUpgrade ? 1.26 : 1.0;

      const list = particlesRef.current;
      const rings = ringsRef.current;
      const tracers = tracersRef.current;
      const scale = Math.min(1.8, (0.9 + ev.tierCount * 0.08) * tierBoost) * waveScale;
      const count = Math.round(30 * scale);

      if (includeCenterpiece) {
        centerpiecesRef.current.push({
          kind: profile.centerpiece,
          primary: profile.primary,
          secondary: profile.secondary,
          cx: vw * 0.5,
          cy: vh * 0.46,
          life: 0,
          maxLife: isCapstone ? 1.55 : isUpgrade ? 1.15 : 0.96,
          scale: isCapstone ? 1.32 : isUpgrade ? 1.08 : 0.92,
          isCapstone,
          edgeStyle: profile.edgeStyle,
        });
        if (centerpiecesRef.current.length > 4) {
          centerpiecesRef.current.splice(0, centerpiecesRef.current.length - 4);
        }
      }

      const pushParticle = (
        kind: SpriteKind,
        opts?: {
          x?: number;
          y?: number;
          vx?: number;
          vy?: number;
          gravity?: number;
          size?: number;
          color?: string;
          bounce?: number;
          bouncesLeft?: number;
          maxLife?: number;
        }
      ) => {
        list.push({
          x: opts?.x ?? vw * (0.14 + Math.random() * 0.72),
          y: opts?.y ?? vh * 0.9,
          vx: opts?.vx ?? (Math.random() - 0.5) * 540,
          vy: opts?.vy ?? -(720 + Math.random() * 540),
          gravity: opts?.gravity ?? 940,
          drag: 0.994,
          life: 0,
          maxLife: opts?.maxLife ?? 2.1 + Math.random() * 0.85,
          size: opts?.size ?? 26 + Math.random() * 14,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 10,
          bounce: opts?.bounce ?? 0.46,
          bouncesLeft: opts?.bouncesLeft ?? 1,
          kind,
          color: opts?.color ?? ev.accentHex,
          secondary: '#FFFFFF',
        });
      };

      const spawnSalvoTracers = (n: number, col: string, core: string, style: 'chaos' | 'up' | 'side') => {
        for (let i = 0; i < n; i++) {
          if (style === 'up') {
            const bx = vw * (0.1 + Math.random() * 0.8);
            tracers.push({
              x0: bx + (Math.random() - 0.5) * 60,
              y0: vh + 20,
              x1: bx + (Math.random() - 0.5) * 140,
              y1: vh * (0.08 + Math.random() * 0.35),
              life: 0,
              maxLife: 0.28 + Math.random() * 0.16,
              width: 4.5,
              color: col,
              core,
            });
          } else if (style === 'side') {
            const fromLeft = i % 2 === 0;
            const y = vh * (0.18 + Math.random() * 0.64);
            tracers.push({
              x0: fromLeft ? -20 : vw + 20,
              y0: y + (Math.random() - 0.5) * 110,
              x1: fromLeft ? vw * (0.42 + Math.random() * 0.45) : vw * (0.13 + Math.random() * 0.45),
              y1: y + (Math.random() - 0.5) * 120,
              life: 0,
              maxLife: 0.22 + Math.random() * 0.14,
              width: 5,
              color: col,
              core,
            });
          } else {
            const cx = vw * (0.28 + Math.random() * 0.44);
            const cy = vh * (0.24 + Math.random() * 0.48);
            const a = Math.random() * Math.PI * 2;
            const len = 180 + Math.random() * 260;
            tracers.push({
              x0: cx - Math.cos(a) * len * 0.5,
              y0: cy - Math.sin(a) * len * 0.5,
              x1: cx + Math.cos(a) * len * 0.5,
              y1: cy + Math.sin(a) * len * 0.5,
              life: 0,
              maxLife: 0.24 + Math.random() * 0.12,
              width: 4.5,
              color: col,
              core,
            });
          }
        }
      };

      switch (ev.traitId) {
        case 'orchard': {
          spawnSalvoTracers(isCapstone ? 14 : 7, '#22C55E', '#FEF08A', 'up');
          const pool: SpriteKind[] = ['lemon', 'cherry', 'clover'];
          for (let i = 0; i < count + 8; i++) {
            const originX =
              i % 3 === 0
                ? vw * (0.14 + Math.random() * 0.18)
                : i % 3 === 1
                  ? vw * (0.68 + Math.random() * 0.18)
                  : vw * (0.35 + Math.random() * 0.3);
            pushParticle(pool[i % pool.length], {
              x: originX,
              y: vh * 0.92,
              vx: (Math.random() - 0.5) * 560,
              vy: -(760 + Math.random() * 520),
              gravity: 960,
              size: 28 + Math.random() * 12,
            });
          }
          break;
        }
        case 'gilded': {
          const pool: SpriteKind[] = ['bell', 'diamond', 'chest', 'seven', 'coin'];
          for (let i = 0; i < count + 6; i++) {
            pushParticle(pool[i % pool.length], {
              x: vw * (0.22 + Math.random() * 0.56),
              y: vh * 0.9,
              vx: (Math.random() - 0.5) * 520,
              vy: -(720 + Math.random() * 480),
              size: 28 + Math.random() * 12,
              color: '#FBBF24',
            });
          }
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 30,
            maxRadius: 430 * tierBoost,
            life: 0,
            maxLife: 0.9,
            color: '#FACC15',
            shape: 'circle',
          });
          break;
        }
        case 'geometer': {
          spawnSalvoTracers(isCapstone ? 12 : 6, '#10B981', '#E0F2FE', 'side');
          ['diamond', 'triangle', 'hex'].forEach((shape, idx) => {
            rings.push({
              x: vw * 0.5,
              y: vh * 0.48,
              radius: 20 + idx * 24,
              maxRadius: (380 + idx * 75) * tierBoost,
              life: 0,
              maxLife: 0.92,
              color: idx % 2 === 0 ? '#38BDF8' : '#10B981',
              shape: shape as ShockwaveRing['shape'],
            });
          });
          for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count;
            const spd = 280 + Math.random() * 380;
            pushParticle(i % 2 === 0 ? 'prism' : 'diamond', {
              x: vw * 0.5,
              y: vh * 0.48,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 140,
              gravity: 420,
              size: 26 + Math.random() * 10,
              color: i % 3 === 0 ? '#10B981' : '#38BDF8',
              bouncesLeft: 0,
            });
          }
          break;
        }
        case 'fortune': {
          const pool: SpriteKind[] = ['dice', 'ticket', 'spark'];
          for (let i = 0; i < count; i++) {
            pushParticle(pool[i % pool.length], {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 460,
              vy: -(680 + Math.random() * 440),
              gravity: 780,
              color: i % 2 === 0 ? '#A855F7' : '#67E8F9',
              size: 27 + Math.random() * 11,
            });
          }
          break;
        }
        case 'clockwork': {
          for (let i = 0; i < count + 4; i++) {
            const ang = -Math.PI + Math.random() * Math.PI;
            const spd = 280 + Math.random() * 420;
            pushParticle(i % 3 === 0 ? 'spark' : 'gear', {
              x: vw * (0.25 + (i % 2) * 0.5),
              y: vh * 0.82,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 260,
              gravity: 820,
              color: i % 2 === 0 ? '#F97316' : '#FBBF24',
              size: 28 + Math.random() * 13,
            });
          }
          break;
        }
        case 'tycoon': {
          for (let i = 0; i < count + 6; i++) {
            const left = i % 2 === 0;
            pushParticle(i % 5 === 0 ? 'chest' : i % 4 === 0 ? 'ticket' : 'coin', {
              x: left ? vw * 0.22 : vw * 0.78,
              y: vh * 0.9,
              vx: (left ? 1 : -1) * (100 + Math.random() * 320),
              vy: -(720 + Math.random() * 440),
              gravity: 900,
              color: i % 4 === 0 ? '#14B8A6' : '#FACC15',
              size: 27 + Math.random() * 11,
            });
          }
          break;
        }
        case 'cursed':
        case 'hex666':
        case 'archfiend': {
          spawnSalvoTracers(isCapstone ? 12 : 6, ev.accentHex, '#FEF08A', 'chaos');
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 30,
            maxRadius: 460 * tierBoost,
            life: 0,
            maxLife: 0.82,
            color: ev.traitId === 'archfiend' ? '#FBBF24' : '#F43F5E',
            shape: 'hex',
          });
          for (let i = 0; i < count + 6; i++) {
            const ang = (Math.PI * 2 * i) / (count + 6);
            const spd = 250 + Math.random() * 400;
            pushParticle(
              ev.traitId === 'archfiend' && i % 4 === 0
                ? 'crown'
                : i % 3 === 0
                  ? 'spark'
                  : 'six',
              {
                x: vw * 0.5,
                y: vh * 0.48,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 160,
                gravity: 660,
                color: i % 2 === 0 ? '#F43F5E' : '#F59E0B',
                size: 28 + Math.random() * 12,
              }
            );
          }
          break;
        }
        case 'scholar': {
          spawnSalvoTracers(isCapstone ? 10 : 5, '#60A5FA', '#FFFFFF', 'chaos');
          for (let i = 0; i < count; i++) {
            pushParticle(i % 2 === 0 ? 'book' : 'spark', {
              x: vw * (0.12 + Math.random() * 0.76),
              y: vh * 0.92,
              vx: (Math.random() - 0.5) * 300,
              vy: -(640 + Math.random() * 420),
              gravity: 620,
              color: i % 2 === 0 ? '#60A5FA' : '#E0F2FE',
              size: 26 + Math.random() * 10,
            });
          }
          break;
        }
        case 'alchemist': {
          for (let i = 0; i < count + 6; i++) {
            const isBubble = i % 2 === 0;
            pushParticle(isBubble ? 'bubble' : 'vial', {
              x: vw * (0.15 + Math.random() * 0.7),
              y: vh * 0.94,
              vx: (Math.random() - 0.5) * 280,
              vy: isBubble ? -(280 + Math.random() * 300) : -(660 + Math.random() * 380),
              gravity: isBubble ? -90 : 860,
              color: i % 3 === 0 ? '#2DD4BF' : '#C084FC',
              size: 26 + Math.random() * 11,
              bouncesLeft: isBubble ? 0 : 1,
            });
          }
          break;
        }
        case 'ambush': {
          spawnSalvoTracers(isCapstone ? 12 : 6, '#FB923C', '#FFFBEB', 'side');
          for (let i = 0; i < count; i++) {
            const fromLeft = i % 2 === 0;
            pushParticle(i % 3 === 0 ? 'spark' : 'blade', {
              x: fromLeft ? -24 : vw + 24,
              y: vh * (0.2 + Math.random() * 0.6),
              vx: (fromLeft ? 1 : -1) * (660 + Math.random() * 480),
              vy: -(180 + Math.random() * 260),
              gravity: 480,
              color: '#FB923C',
              size: 28 + Math.random() * 10,
              bouncesLeft: 0,
            });
          }
          break;
        }
        case 'harmony': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 25,
            maxRadius: 460 * tierBoost,
            life: 0,
            maxLife: 0.95,
            color: '#2DD4BF',
            shape: 'circle',
          });
          const colors = ['#2DD4BF', '#38BDF8', '#FACC15', '#FFFFFF'];
          for (let i = 0; i < count; i++) {
            pushParticle(i % 3 === 0 ? 'spark' : 'crown', {
              x: vw * (0.15 + Math.random() * 0.7),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 380,
              vy: -(580 + Math.random() * 400),
              gravity: 640,
              color: colors[i % colors.length],
              size: 26 + Math.random() * 10,
            });
          }
          break;
        }
        case 'tribute': {
          // Twin golden concentric Imperial Tithe shockwaves + ascending vault beam
          rings.push({
            x: vw * 0.5,
            y: vh * 0.46,
            radius: 26,
            maxRadius: 430 * tierBoost,
            life: 0,
            maxLife: 0.88,
            color: '#FEF08A',
            shape: 'circle',
          });
          rings.push({
            x: vw * 0.5,
            y: vh * 0.46,
            radius: 18,
            maxRadius: 340 * tierBoost,
            life: 0,
            maxLife: 0.72,
            color: '#F59E0B',
            shape: 'diamond',
          });
          rings.push({
            x: vw * 0.5,
            y: vh * 0.5,
            radius: 28,
            maxRadius: 190 * tierBoost,
            life: 0,
            maxLife: 0.65,
            color: '#FACC15',
            shape: 'beam',
          });
          const titheColors = ['#FEF08A', '#FACC15', '#F59E0B', '#FFFBEB'];
          for (let i = 0; i < count + 10; i++) {
            const kind: SpriteKind =
              i % 5 === 0 ? 'chest' : i % 5 === 3 ? 'spark' : i % 7 === 0 ? 'crown' : 'coin';
            pushParticle(kind, {
              x: vw * (0.18 + Math.random() * 0.64),
              y: vh * 0.9,
              vx: (Math.random() - 0.5) * 580,
              vy: -(760 + Math.random() * 480),
              gravity: 900,
              color: titheColors[i % titheColors.length],
              size: kind === 'chest' ? 32 + Math.random() * 10 : 25 + Math.random() * 11,
            });
          }
          break;
        }
        case 'contraband': {
          for (let i = 0; i < count; i++) {
            const left = i % 2 === 0;
            pushParticle(i % 3 === 0 ? 'cannonball' : i % 3 === 1 ? 'anchor' : 'spark', {
              x: left ? vw * 0.08 : vw * 0.92,
              y: vh * 0.86,
              vx: (left ? 1 : -1) * (320 + Math.random() * 450),
              vy: -(700 + Math.random() * 420),
              gravity: 880,
              color: i % 3 === 2 ? '#EF4444' : '#34D399',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'blessed': {
          const blessedSprite = getBlessedSprite(ev.blessedSymbol);
          rings.push({
            x: vw * 0.5,
            y: vh * 0.45,
            radius: 30,
            maxRadius: 430 * tierBoost,
            life: 0,
            maxLife: 0.92,
            color: '#F472B6',
            shape: 'circle',
          });
          for (let i = 0; i < count + 6; i++) {
            const kind: SpriteKind =
              i % 3 === 0 ? 'halo' : i % 4 === 3 ? 'spark' : blessedSprite;
            pushParticle(kind, {
              x: vw * (0.18 + Math.random() * 0.64),
              y: vh * 0.9,
              vx: (Math.random() - 0.5) * 480,
              vy: -(700 + Math.random() * 450),
              gravity: 780,
              color: i % 2 === 0 ? '#F472B6' : '#FEF08A',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'doomsday_dice': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 26,
            maxRadius: 470 * tierBoost,
            life: 0,
            maxLife: 0.92,
            color: '#818CF8',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 8; i++) {
            pushParticle(i % 3 === 0 ? 'dice' : i % 3 === 1 ? 'prism' : 'spark', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 560,
              vy: -(680 + Math.random() * 480),
              gravity: 800,
              color: i % 2 === 0 ? '#818CF8' : '#E879F9',
              size: 28 + Math.random() * 12,
            });
          }
          break;
        }
        case 'exorcist': {
          [0.22, 0.5, 0.78].forEach((xr) => {
            rings.push({
              x: vw * xr,
              y: vh * 0.5,
              radius: 20,
              maxRadius: 270 * tierBoost,
              life: 0,
              maxLife: 0.85,
              color: '#FEF08A',
              shape: 'beam',
            });
          });
          for (let i = 0; i < count; i++) {
            pushParticle(i % 2 === 0 ? 'cross' : 'halo', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 380,
              vy: -(640 + Math.random() * 400),
              gravity: 680,
              color: '#FEF08A',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'sovereign': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.44,
            radius: 30,
            maxRadius: 520 * tierBoost,
            life: 0,
            maxLife: 1.05,
            color: '#FBBF24',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 12; i++) {
            pushParticle(i % 3 === 0 ? 'crown' : i % 3 === 1 ? 'seven' : 'spark', {
              x: vw * 0.5 + (Math.random() - 0.5) * 180,
              y: vh * 0.45,
              vx: (Math.random() - 0.5) * 680,
              vy: -(520 + Math.random() * 480),
              gravity: 800,
              color: i % 2 === 0 ? '#FBBF24' : '#FFFBEB',
              size: 30 + Math.random() * 12,
            });
          }
          break;
        }
        case 'aegis': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.46,
            radius: 26,
            maxRadius: 480 * tierBoost,
            life: 0,
            maxLife: 0.92,
            color: '#06B6D4',
            shape: 'hex',
          });
          for (let i = 0; i < count + 6; i++) {
            pushParticle(i % 3 === 0 ? 'prism' : i % 3 === 1 ? 'halo' : 'spark', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.85,
              vx: (Math.random() - 0.5) * 420,
              vy: -(620 + Math.random() * 420),
              gravity: 700,
              color: i % 2 === 0 ? '#06B6D4' : '#FEF08A',
              size: 26 + Math.random() * 12,
            });
          }
          break;
        }
        case 'bloodfury': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 24,
            maxRadius: 460 * tierBoost,
            life: 0,
            maxLife: 0.88,
            color: '#E11D48',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 8; i++) {
            pushParticle(i % 2 === 0 ? 'blade' : 'spark', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 580,
              vy: -(680 + Math.random() * 460),
              gravity: 780,
              color: i % 2 === 0 ? '#E11D48' : '#FDA4AF',
              size: 28 + Math.random() * 13,
            });
          }
          break;
        }
        case 'four_horsemen': {
          spawnSalvoTracers(isCapstone ? 12 : 6, '#E2E8F0', '#EF4444', 'side');
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 26,
            maxRadius: 500 * tierBoost,
            life: 0,
            maxLife: 0.9,
            color: '#CBD5E1',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 10; i++) {
            const fromLeft = i % 2 === 0;
            pushParticle(i % 3 === 0 ? 'crown' : i % 3 === 1 ? 'blade' : 'spark', {
              x: fromLeft ? vw * 0.08 : vw * 0.92,
              y: vh * (0.25 + Math.random() * 0.5),
              vx: (fromLeft ? 1 : -1) * (580 + Math.random() * 460),
              vy: -(240 + Math.random() * 320),
              gravity: 540,
              color: i % 3 === 0 ? '#F8FAFC' : i % 3 === 1 ? '#EF4444' : '#CBD5E1',
              size: 28 + Math.random() * 14,
            });
          }
          break;
        }
        case 'beast_tamer': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 22,
            maxRadius: 460 * tierBoost,
            life: 0,
            maxLife: 0.85,
            color: '#A3E635',
            shape: 'circle',
          });
          for (let i = 0; i < count + 8; i++) {
            const angle = (Math.PI * 2 * i) / (count + 8);
            const speed = 260 + Math.random() * 360;
            pushParticle(i % 3 === 0 ? 'clover' : i % 3 === 1 ? 'spark' : 'halo', {
              x: vw * 0.5,
              y: vh * 0.48,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 120,
              gravity: 420,
              color: i % 3 === 0 ? '#A3E635' : i % 3 === 1 ? '#F97316' : '#FACC15',
              size: 24 + Math.random() * 12,
            });
          }
          break;
        }
        case 'nurgle': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 20,
            maxRadius: 470 * tierBoost,
            life: 0,
            maxLife: 0.96,
            color: '#84CC16',
            shape: 'hex',
          });
          for (let i = 0; i < count + 10; i++) {
            const angle = (Math.PI * 2 * i) / (count + 10);
            const speed = 200 + Math.random() * 310;
            pushParticle(i % 3 === 0 ? 'vial' : i % 3 === 1 ? 'bubble' : 'spark', {
              x: vw * 0.5 + (Math.random() - 0.5) * 90,
              y: vh * 0.48 + (Math.random() - 0.5) * 60,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 90,
              gravity: 300,
              color: i % 3 === 0 ? '#84CC16' : i % 3 === 1 ? '#BEF264' : '#4D7C0F',
              size: 22 + Math.random() * 14,
            });
          }
          break;
        }
        case 'slaanesh': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 18,
            maxRadius: 520 * tierBoost,
            life: 0,
            maxLife: 0.82,
            color: '#EC4899',
            shape: 'circle',
          });
          for (let i = 0; i < count + 12; i++) {
            const angle = (Math.PI * 2 * i) / (count + 12);
            const speed = 290 + Math.random() * 380;
            pushParticle(i % 3 === 0 ? 'note' : i % 3 === 1 ? 'halo' : 'spark', {
              x: vw * 0.5,
              y: vh * 0.48,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 110,
              gravity: 260,
              color: i % 3 === 0 ? '#EC4899' : i % 3 === 1 ? '#F472B6' : '#FACC15',
              size: 24 + Math.random() * 12,
            });
          }
          break;
        }
        case 'orks': {
          spawnSalvoTracers(isCapstone ? 18 : 10, '#FACC15', '#FFFFFF', 'chaos');
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 24,
            maxRadius: 520 * tierBoost,
            life: 0,
            maxLife: 0.78,
            color: '#65A30D',
            shape: 'hex',
          });
          for (let i = 0; i < count + 14; i++) {
            const angle = (Math.PI * 2 * i) / (count + 14);
            const speed = 340 + Math.random() * 440;
            pushParticle(i % 3 === 0 ? 'lemon' : i % 3 === 1 ? 'gear' : 'spark', {
              x: vw * 0.5,
              y: vh * 0.48,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 150,
              gravity: 760,
              color: i % 3 === 0 ? '#84CC16' : i % 3 === 1 ? '#FACC15' : '#EF4444',
              size: 26 + Math.random() * 12,
            });
          }
          break;
        }
        case 'tyranids': {
          spawnSalvoTracers(isCapstone ? 10 : 5, '#C026D3', '#A3E635', 'chaos');
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 20,
            maxRadius: 490 * tierBoost,
            life: 0,
            maxLife: 0.88,
            color: '#C026D3',
            shape: 'circle',
          });
          for (let i = 0; i < count + 12; i++) {
            const angle = (Math.PI * 2 * i) / (count + 12);
            const speed = 260 + Math.random() * 360;
            pushParticle(i % 3 === 0 ? 'blade' : i % 3 === 1 ? 'bubble' : 'vial', {
              x: vw * 0.5 + (Math.random() - 0.5) * 80,
              y: vh * 0.48 + (Math.random() - 0.5) * 60,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 100,
              gravity: 420,
              color: i % 3 === 0 ? '#E879F9' : i % 3 === 1 ? '#A3E635' : '#C026D3',
              size: 24 + Math.random() * 12,
            });
          }
          break;
        }
        case 'knights': {
          spawnSalvoTracers(isCapstone ? 10 : 5, '#F59E0B', '#38BDF8', 'up');
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 26,
            maxRadius: 510 * tierBoost,
            life: 0,
            maxLife: 0.9,
            color: '#F59E0B',
            shape: 'hex',
          });
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 16,
            maxRadius: 380 * tierBoost,
            life: 0,
            maxLife: 0.72,
            color: '#38BDF8',
            shape: 'circle',
          });
          for (let i = 0; i < count + 12; i++) {
            const angle = (Math.PI * 2 * i) / (count + 12);
            const speed = 250 + Math.random() * 360;
            pushParticle(i % 3 === 0 ? 'crown' : i % 3 === 1 ? 'gear' : 'spark', {
              x: vw * 0.5 + (Math.random() - 0.5) * 90,
              y: vh * 0.48 + (Math.random() - 0.5) * 70,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 110,
              gravity: 440,
              color: i % 3 === 0 ? '#F59E0B' : i % 3 === 1 ? '#EF4444' : '#38BDF8',
              size: 24 + Math.random() * 12,
            });
          }
          break;
        }
        case 'deathwatch': {
          spawnSalvoTracers(isCapstone ? 10 : 5, '#CBD5E1', '#EF4444', 'side');
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 22,
            maxRadius: 480 * tierBoost,
            life: 0,
            maxLife: 0.85,
            color: '#CBD5E1',
            shape: 'hex',
          });
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 14,
            maxRadius: 340 * tierBoost,
            life: 0,
            maxLife: 0.68,
            color: '#EF4444',
            shape: 'circle',
          });
          for (let i = 0; i < count + 10; i++) {
            const angle = (Math.PI * 2 * i) / (count + 10);
            const speed = 260 + Math.random() * 340;
            pushParticle(i % 3 === 0 ? 'cross' : i % 3 === 1 ? 'blade' : 'spark', {
              x: vw * 0.5 + (Math.random() - 0.5) * 80,
              y: vh * 0.48 + (Math.random() - 0.5) * 60,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 90,
              gravity: 380,
              color: i % 3 === 0 ? '#F8FAFC' : i % 3 === 1 ? '#EF4444' : '#94A3B8',
              size: 22 + Math.random() * 11,
            });
          }
          break;
        }
      }

      if (list.length > 260) list.splice(0, list.length - 260);
      if (tracers.length > 60) tracers.splice(0, tracers.length - 60);
    };

    let spawnedAny = false;
    for (const ev of events) {
      if (!processedUidsRef.current.has(ev.uid)) {
        processedUidsRef.current.add(ev.uid);
        if (processedUidsRef.current.size > 120) {
          processedUidsRef.current.clear();
          processedUidsRef.current.add(ev.uid);
        }
        const isUpgrade = ev.kind === 'upgrade';
        const isCapstone = ev.kind === 'capstone';
        spawnBurst(ev, 1.0, true);

        const t2 = window.setTimeout(() => {
          waveTimersRef.current = waveTimersRef.current.filter((id) => id !== t2);
          spawnBurst(ev, isCapstone ? 0.92 : isUpgrade ? 0.78 : 0.62, false);
          ensureLoop();
        }, 190);
        waveTimersRef.current.push(t2);

        if (isCapstone || isUpgrade) {
          const t3 = window.setTimeout(() => {
            waveTimersRef.current = waveTimersRef.current.filter((id) => id !== t3);
            spawnBurst(ev, isCapstone ? 0.85 : 0.52, isCapstone);
            ensureLoop();
          }, 420);
          waveTimersRef.current.push(t3);
        }
        spawnedAny = true;
      }
    }

    if (spawnedAny) ensureLoop();
  }, [events]);

  useEffect(() => {
    return () => {
      waveTimersRef.current.forEach((id) => window.clearTimeout(id));
      waveTimersRef.current = [];
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const bannerProfile = banner ? TRAIT_FX_PROFILES[banner.traitId] : null;
  const isCapstoneBanner = banner?.kind === 'capstone';
  const isUpgradeBanner = banner?.kind === 'upgrade';

  const bannerLabel = banner
    ? isCapstoneBanner
      ? `★ MỐC TỐI THƯỢNG (${banner.tierCount}) ★`
      : isUpgradeBanner
        ? `LÊN MỐC BINH CHỦNG ▲ ${banner.prevTierCount ? `${banner.prevTierCount} → ${banner.tierCount}` : `(${banner.tierCount})`}`
        : banner.isUnique
          ? 'KÍCH HOẠT BINH CHỦNG ĐỘC NHẤT'
          : `KÍCH HOẠT BINH CHỦNG (${banner.tierCount})`
    : '';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full" />

      {banner && bannerProfile && (
        <div
          key={banner.uid}
          className={`fixed top-12 left-1/2 -translate-x-1/2 flex items-center gap-3.5 overflow-hidden border bg-[#0E0907]/96 ${
            isCapstoneBanner
              ? 'animate-trait-banner-capstone rounded-2xl px-6 py-3'
              : 'animate-trait-banner rounded-xl px-5 py-2.5'
          }`}
          style={{
            borderColor: isCapstoneBanner ? bannerProfile.secondary : banner.accentHex,
            boxShadow: isCapstoneBanner
              ? `0 0 42px ${banner.accentHex}AA, 0 0 18px ${bannerProfile.secondary}88, 0 16px 38px rgba(0,0,0,0.88)`
              : `0 0 28px ${banner.accentHex}77, 0 12px 32px rgba(0,0,0,0.84)`,
          }}
        >
          {/* Left & Right Armored Faction Energy Rails */}
          <div
            className="absolute inset-y-0 left-0 w-1.5"
            style={{
              background: `linear-gradient(180deg, ${bannerProfile.secondary}, ${banner.accentHex}, ${bannerProfile.secondary})`,
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-1.5"
            style={{
              background: `linear-gradient(180deg, ${bannerProfile.secondary}, ${banner.accentHex}, ${bannerProfile.secondary})`,
            }}
          />
          {/* Subtle Metallic Light Sweep */}
          <div
            className="animate-trait-banner-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 opacity-30"
            style={{
              background: `linear-gradient(90deg, transparent, ${bannerProfile.secondary}, transparent)`,
            }}
          />

          <div
            className={`relative shrink-0 rounded-lg p-0.5 ${
              isCapstoneBanner ? 'scale-110' : ''
            }`}
            style={{
              boxShadow: `0 0 16px ${banner.accentHex}99`,
            }}
          >
            <TraitPixelAvatar
              traitId={banner.traitId}
              active
              unique={banner.isUnique}
              accentHex={banner.accentHex}
              sizeClass={isCapstoneBanner ? 'h-10 w-10' : 'h-9 w-9'}
            />
          </div>

          <div className="relative leading-tight">
            <div
              className={`font-mono-num font-bold uppercase tracking-widest ${
                isCapstoneBanner ? 'text-[11px]' : 'text-[10px]'
              }`}
              style={{
                color: isCapstoneBanner ? bannerProfile.secondary : banner.accentHex,
              }}
            >
              {bannerLabel}
            </div>
            <div
              className={`font-display font-bold whitespace-nowrap ${
                isCapstoneBanner ? 'text-lg text-[#FFFBEB]' : 'text-base text-[#F5ECD8]'
              }`}
            >
              {banner.traitName}
            </div>
            <div
              className="text-[11px] italic whitespace-nowrap opacity-90"
              style={{ color: isCapstoneBanner ? bannerProfile.secondary : '#D6CFC2' }}
            >
              “{bannerProfile.battleCry}”
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
