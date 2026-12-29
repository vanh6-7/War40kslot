import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../engine/audio';
import { getStageDimensions, toStageRect } from '../utils/viewportScale';

interface TitleSpaceMarineCanvasProps {
  /** Ref to the "40K" DOM element so the Space Marine aims & fires accurately into it */
  targetRef: React.RefObject<HTMLSpanElement | null>;
  /** Start scheduling cameos only after "40K" has been corrupted by the Warp */
  active: boolean;
}

type MarinePhase =
  | 'HIDDEN'
  | 'WALK_IN'
  | 'AIM'
  | 'SHOOT'
  | 'DEJECTED'
  | 'TURN_AWAY'
  | 'WALK_OUT';

interface BoltProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  angle: number;
  trail: Array<{ x: number; y: number }>;
  alive: boolean;
}

interface ShellCasing {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  floorY: number;
}

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  drag?: number;
}

interface WarpDeflectRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  rot: number;
}

interface WarpArc {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
  color: string;
}

interface WarpShieldPatch {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
}

// Grimdark Ultramarine 2nd Company 6-tone ceramite + 5-tone burnished gold palette
const PAL = {
  outline: '#0B0A17',
  blueShadow: '#121B42',
  blueDark: '#1D2F6E',
  blueMid: '#2E52B8',
  blueLight: '#5282EC',
  blueSpec: '#94BDFF',
  blueRim: '#D8E8FF',
  goldShadow: '#5C2209',
  goldDark: '#9A4311',
  goldMid: '#E0891B',
  goldBright: '#FACC15',
  goldSpec: '#FEF9C3',
  visorDark: '#7F1D1D',
  visorGlow: '#FF3B30',
  visorHot: '#FFF1F2',
  bolterRedDark: '#691217',
  bolterRedMid: '#A81E27',
  bolterRedHi: '#E23B43',
  gunDark: '#1B1A26',
  gunMid: '#3C394E',
  gunLight: '#6F6B87',
  gunSpec: '#B6B2CC',
  jointDark: '#141524',
  jointMid: '#282C45',
  jointHi: '#42486B',
  waxDark: '#7F1D1D',
  waxMid: '#DC2626',
  waxHi: '#F87171',
  parchDark: '#A3906E',
  parchMid: '#DDD0B2',
  parchHi: '#F7EFE0',
  omegaWhite: '#F8FAFC',
  omegaShade: '#CBD5E1',
  reactorGlow: '#38BDF8',
  shadow: 'rgba(6, 4, 12, 0.58)',
} as const;

/**
 * Draw a crisp pixel rectangle on the virtual integer pixel grid.
 */
function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * Draw an animated fluttering Purity Seal (crimson wax disc + twin parchment ribbons)
 * on the virtual pixel grid.
 */
function drawPuritySeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  phase: number,
  flutterAmp: number
) {
  const sway1 = Math.sin(phase) * flutterAmp;
  const sway2 = Math.sin(phase - 0.9) * (flutterAmp * 1.45);
  const sway3 = Math.sin(phase - 1.8) * (flutterAmp * 1.9);

  // Twin staggered parchment strips
  const seg = Math.max(2, Math.floor(length / 3));
  // Back shorter strip
  px(ctx, x + 2 + sway1 * 0.5, y + 2, 2, seg, PAL.outline);
  px(ctx, x + 2.5 + sway1 * 0.5, y + 2, 1, seg - 1, PAL.parchDark);
  px(ctx, x + 2.5 + sway2 * 0.8, y + 2 + seg - 1, 2, seg, PAL.outline);
  px(ctx, x + 3 + sway2 * 0.8, y + 2 + seg - 1, 1, seg - 1, PAL.parchMid);

  // Main front parchment ribbon
  px(ctx, x - 1 + sway1 * 0.4, y + 2, 4, seg, PAL.outline);
  px(ctx, x + sway1 * 0.4, y + 2, 2, seg, PAL.parchHi);
  px(ctx, x + 1 + sway1 * 0.4, y + 3, 1, 1, PAL.parchDark);

  px(ctx, x - 1 + sway2 * 0.75, y + 2 + seg, 4, seg, PAL.outline);
  px(ctx, x + sway2 * 0.75, y + 2 + seg, 2, seg, PAL.parchMid);
  px(ctx, x + sway2 * 0.75, y + 3 + seg, 1, 1, PAL.parchDark);

  px(ctx, x - 1 + sway3, y + 2 + seg * 2, 3, Math.max(2, seg - 1), PAL.outline);
  px(ctx, x + sway3, y + 2 + seg * 2, 1, Math.max(1, seg - 1), PAL.parchHi);

  // Crimson Imperial wax seal disc
  px(ctx, x - 1, y - 2, 5, 5, PAL.outline);
  px(ctx, x, y - 1, 3, 3, PAL.waxDark);
  px(ctx, x, y - 1, 2, 2, PAL.waxMid);
  px(ctx, x, y - 1, 1, 1, PAL.waxHi);
}

/**
 * Draw an articulated high-detail Ultramarine Space Marine leg in 2x logical pixel grid.
 */
function drawArmoredLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  strideRad: number,
  lift: number,
  isBack: boolean,
  muzzleBounce: number,
  breathTime: number
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(strideRad);
  ctx.translate(0, -lift);

  const bDark = isBack ? PAL.blueShadow : PAL.blueDark;
  const bMid = isBack ? PAL.blueDark : PAL.blueMid;
  const bLight = isBack ? PAL.blueMid : PAL.blueLight;
  const bSpec = isBack ? PAL.blueLight : PAL.blueSpec;
  const gDark = isBack ? PAL.goldShadow : PAL.goldDark;
  const gMid = isBack ? PAL.goldDark : PAL.goldMid;
  const gHi = isBack ? PAL.goldMid : PAL.goldBright;

  // === THIGH CUISSE ===
  px(ctx, -6, 0, 13, 13, PAL.outline);
  px(ctx, -5, 1, 11, 11, bDark);
  px(ctx, -4, 1, 8, 10, bMid);
  px(ctx, -4, 1, 4, 8, bLight);
  px(ctx, -3, 2, 2, 5, bSpec);
  // Subtle panel seam & rivet on thigh
  px(ctx, 2, 3, 2, 1, PAL.blueShadow);
  px(ctx, 3, 8, 1, 1, bSpec);

  // === BLACK RIBBED KNEE JOINT ===
  px(ctx, -5, 12, 11, 5, PAL.outline);
  px(ctx, -4, 13, 9, 3, PAL.jointDark);
  px(ctx, -3, 13, 7, 1, PAL.jointMid);
  px(ctx, -2, 15, 5, 1, PAL.jointMid);

  // === SCULPTED GOLD-TRIMMED DOMED KNEEPAD ===
  px(ctx, -7, 11, 9, 8, PAL.outline);
  px(ctx, -6, 12, 7, 6, gDark);
  px(ctx, -6, 12, 6, 5, gMid);
  px(ctx, -5, 12, 4, 4, gHi);
  px(ctx, -5, 12, 2, 2, PAL.goldSpec);
  // Cobalt inner shield inset on front knee
  if (!isBack) {
    px(ctx, -5, 13, 4, 3, PAL.blueMid);
    px(ctx, -5, 13, 2, 2, PAL.blueLight);
    px(ctx, -4, 14, 1, 1, PAL.omegaWhite);
  }

  // === FLARED MkVII GREAVE ===
  px(ctx, -7, 18, 15, 17, PAL.outline);
  px(ctx, -6, 19, 13, 15, bDark);
  px(ctx, -5, 19, 10, 14, bMid);
  px(ctx, -5, 19, 5, 12, bLight);
  px(ctx, -4, 20, 2, 9, bSpec);
  // Lower flare widen
  px(ctx, -8, 26, 17, 9, PAL.outline);
  px(ctx, -7, 27, 15, 7, bDark);
  px(ctx, -6, 27, 12, 6, bMid);
  px(ctx, -6, 27, 6, 5, bLight);
  px(ctx, -5, 28, 2, 3, bSpec);
  // Side metallic ankle stabilizer piston
  px(ctx, 4, 24, 4, 8, PAL.outline);
  px(ctx, 5, 25, 2, 6, PAL.gunMid);
  px(ctx, 5, 26, 1, 4, PAL.gunSpec);
  // Gold greave cuff trim
  px(ctx, -7, 32, 15, 3, PAL.outline);
  px(ctx, -6, 33, 13, 1, gMid);
  px(ctx, -5, 33, 7, 1, gHi);

  // Purity seal on front greave
  if (!isBack) {
    drawPuritySeal(ctx, 2, 22, 7, breathTime * 4.2 + strideRad * 3.5, 0.9);
  }

  // === HEAVY ARMORED SABATON (BOOT) ===
  px(ctx, -11, 34, 21, 8, PAL.outline);
  px(ctx, -10, 35, 19, 6, bDark);
  px(ctx, -9, 35, 14, 4, bMid);
  px(ctx, -9, 35, 8, 3, bLight);
  px(ctx, -8, 35, 4, 2, bSpec);
  // Gold toe-cap rim
  px(ctx, -10, 38, 6, 2, gMid);
  px(ctx, -9, 38, 3, 1, gHi);
  // Heavy treaded sole
  px(ctx, -10, 40, 19, 2, PAL.jointDark);
  px(ctx, -8, 41, 3, 1, PAL.jointMid);
  px(ctx, -2, 41, 3, 1, PAL.jointMid);
  px(ctx, 4, 41, 3, 1, PAL.jointMid);

  // Dynamic muzzle-flash warm bounce light kissing front greave & knee
  if (!isBack && muzzleBounce > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.75, muzzleBounce * 0.65);
    px(ctx, -6, 12, 2, 5, PAL.goldSpec);
    px(ctx, -6, 20, 2, 11, PAL.goldSpec);
    px(ctx, -9, 35, 3, 2, PAL.goldSpec);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * High-detail articulated Ultramarine Space Marine drawn in razor-sharp pixel art
 * on a double-density ~80×104 logical pixel grid (origin at bottom-center feet = (0, 0)).
 */
function drawUltramarinePixelSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    scale: number;
    facing: -1 | 1; // -1 = facing LEFT, +1 = facing RIGHT
    walkCycle: number;
    walkBlend: number;
    aimAngle: number; // radians, 0 = horizontal forward, positive = aiming UP toward "40K"
    recoil: number; // 0..1
    muzzleFlash: number; // 0..1
    barrelHeat: number; // 0..1 overheated barrel glow
    slump: number; // 0..1 disappointed shoulder/head droop
    headShake: number; // -1..1 disappointed head shake
    gunHang: number; // 0..1 lowered defeated Bolter
    breathTime: number;
  }
) {
  const {
    x,
    y,
    scale,
    facing,
    walkCycle,
    walkBlend,
    aimAngle,
    recoil,
    muzzleFlash,
    barrelHeat,
    slump,
    headShake,
    gunHang,
    breathTime,
  } = opts;

  // Double-density unit size (~56% of legacy scale so silhouette is ~15% grander yet 2x finer!)
  const u = scale * 0.56;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));

  // === LAYERED GROUNDED CONTACT SHADOW ===
  ctx.fillStyle = 'rgba(5, 4, 12, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * u, 28 * u, 6.2 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(0, 1.5 * u, 21 * u, 4.2 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mirror horizontally if facing RIGHT (+1); base sprite faces LEFT (-1)
  ctx.scale(facing === -1 ? u : -u, u);

  // Subtle heavy breathing & stride bob
  const strideSin = Math.sin(walkCycle) * walkBlend;
  const strideCos = Math.cos(walkCycle) * walkBlend;
  const walkBob = Math.abs(Math.sin(walkCycle)) * 2.4 * walkBlend;
  const idleBreath = Math.sin(breathTime * 2.3) * 0.65 * (1 - walkBlend);
  const bodyY = -walkBob + idleBreath + slump * 3.4;
  const torsoTilt = walkBlend * 0.045 - slump * 0.085 + recoil * 0.06;

  // Dynamic bounce light intensity on armor from muzzle flash
  const muzzleBounce = muzzleFlash;

  // =========================================================================
  // 1. BACK LEG (behind torso)
  // =========================================================================
  const backStrideAngle = -strideSin * 0.29;
  const backLift = Math.max(0, -strideCos) * 4.5 * walkBlend;
  drawArmoredLeg(
    ctx,
    -7,
    -41 + bodyY * 0.35,
    backStrideAngle,
    backLift,
    true,
    0,
    breathTime
  );

  // =========================================================================
  // 2. UPPER BODY CONTAINER (Power Pack + Torso + Belt + Head + Support Arm)
  // =========================================================================
  ctx.save();
  ctx.translate(0, -40 + bodyY);
  ctx.rotate(torsoTilt);

  // --- 2A. MkVII POWER PACK (behind shoulders & back) ---
  // Far-left gimballed exhaust vent peeking over front shoulder
  px(ctx, -18, -36, 11, 12, PAL.outline);
  px(ctx, -17, -35, 9, 10, PAL.blueShadow);
  px(ctx, -16, -34, 7, 7, PAL.blueDark);
  px(ctx, -15, -34, 4, 4, PAL.blueMid);
  px(ctx, -18, -33, 3, 6, PAL.gunDark);
  px(ctx, -17, -32, 1, 4, PAL.gunLight);

  // Main rear backpack reactor housing (right side behind torso)
  px(ctx, 11, -34, 15, 29, PAL.outline);
  px(ctx, 12, -33, 13, 27, PAL.blueShadow);
  px(ctx, 13, -32, 11, 24, PAL.blueDark);
  px(ctx, 14, -31, 6, 18, PAL.blueMid);
  px(ctx, 15, -30, 3, 10, PAL.blueLight);
  // Reactor central exhaust grille & faint cyan core glint
  px(ctx, 18, -24, 6, 10, PAL.outline);
  px(ctx, 19, -23, 4, 8, PAL.gunDark);
  px(ctx, 20, -22, 2, 2, PAL.reactorGlow);
  px(ctx, 20, -19, 2, 1, PAL.gunLight);
  px(ctx, 20, -17, 2, 1, PAL.gunLight);
  // Top-right spherical gimballed exhaust thruster nozzle
  px(ctx, 17, -41, 13, 13, PAL.outline);
  px(ctx, 18, -40, 11, 11, PAL.blueDark);
  px(ctx, 19, -39, 9, 8, PAL.blueMid);
  px(ctx, 20, -39, 5, 4, PAL.blueLight);
  px(ctx, 21, -38, 2, 2, PAL.blueSpec);
  // Thruster exhaust ring & port
  px(ctx, 25, -38, 5, 7, PAL.outline);
  px(ctx, 26, -37, 3, 5, PAL.gunDark);
  px(ctx, 27, -36, 2, 3, PAL.gunMid);
  px(ctx, 28, -35, 1, 1, PAL.gunSpec);
  // Lower backpack stabilizer vent
  px(ctx, 17, -11, 9, 7, PAL.outline);
  px(ctx, 18, -10, 7, 5, PAL.gunDark);
  px(ctx, 19, -9, 5, 3, PAL.gunMid);
  px(ctx, 20, -9, 2, 1, PAL.gunLight);

  // --- 2B. BACK (SUPPORT) ARM BRACING BOLTER ---
  // Drawn behind torso chest/bolter so it visibly supports the weapon forend
  const supportAngle = gunHang > 0.05 ? -0.55 * gunHang : aimAngle * 0.72;
  ctx.save();
  ctx.translate(-12, -21);
  ctx.rotate(supportAngle);
  // Left dark pauldron edge peeking behind chest
  px(ctx, -10, -8, 13, 13, PAL.outline);
  px(ctx, -9, -7, 11, 11, PAL.goldDark);
  px(ctx, -8, -6, 9, 9, PAL.blueShadow);
  px(ctx, -7, -5, 6, 6, PAL.blueDark);
  px(ctx, -8, -7, 9, 2, PAL.goldMid);
  // Forearm & vambrace extending forward under bolter
  const reachX = gunHang > 0.2 ? -10 : -24;
  const reachY = gunHang > 0.2 ? 6 : 2;
  px(ctx, reachX, reachY, 17, 9, PAL.outline);
  px(ctx, reachX + 1, reachY + 1, 15, 7, PAL.blueShadow);
  px(ctx, reachX + 1, reachY + 1, 13, 5, PAL.blueDark);
  px(ctx, reachX + 2, reachY + 1, 9, 2, PAL.blueMid);
  // Armored gauntlet fingers gripping forend
  px(ctx, reachX - 3, reachY + 1, 5, 7, PAL.outline);
  px(ctx, reachX - 2, reachY + 2, 3, 5, PAL.blueDark);
  px(ctx, reachX - 2, reachY + 2, 2, 2, PAL.blueLight);
  ctx.restore();

  // --- 2C. TORSO PLASTRON, AQUILA & ARMORED WAIST ---
  // Ribbed black abdomen undersuit + power cabling
  px(ctx, -12, -7, 24, 9, PAL.outline);
  px(ctx, -11, -6, 22, 7, PAL.jointDark);
  px(ctx, -9, -5, 18, 2, PAL.jointMid);
  px(ctx, -9, -2, 18, 2, PAL.jointMid);
  px(ctx, -7, -5, 2, 5, PAL.jointHi);
  px(ctx, 5, -5, 2, 5, PAL.jointHi);

  // Armored Belt, Buckles, Ammo Pouches & Tassets
  px(ctx, -14, -4, 28, 7, PAL.outline);
  px(ctx, -13, -3, 26, 5, PAL.blueShadow);
  px(ctx, -12, -3, 24, 3, PAL.blueDark);
  px(ctx, -13, -2, 26, 2, PAL.goldDark);
  px(ctx, -12, -2, 24, 1, PAL.goldMid);
  // Central Golden Belt Buckle (Imperial Skull)
  px(ctx, -6, -5, 8, 8, PAL.outline);
  px(ctx, -5, -4, 6, 6, PAL.goldDark);
  px(ctx, -4, -3, 4, 4, PAL.goldBright);
  px(ctx, -3, -2, 2, 2, PAL.goldSpec);
  // Armored hip pouch (right side)
  px(ctx, 5, -4, 7, 7, PAL.outline);
  px(ctx, 6, -3, 5, 5, PAL.goldShadow);
  px(ctx, 6, -3, 4, 3, PAL.goldDark);
  px(ctx, 7, -1, 2, 1, PAL.goldBright);
  // Hanging groin tasset armor plate
  px(ctx, -8, 2, 12, 8, PAL.outline);
  px(ctx, -7, 3, 10, 6, PAL.blueDark);
  px(ctx, -6, 3, 8, 4, PAL.blueMid);
  px(ctx, -6, 3, 4, 3, PAL.blueLight);
  px(ctx, -7, 7, 10, 2, PAL.goldMid);
  px(ctx, -6, 7, 6, 1, PAL.goldBright);

  // Broad Ceramite Chest Plastron
  px(ctx, -16, -28, 31, 23, PAL.outline);
  px(ctx, -15, -27, 29, 21, PAL.blueDark);
  px(ctx, -14, -27, 26, 18, PAL.blueMid);
  px(ctx, -14, -27, 13, 13, PAL.blueLight);
  px(ctx, -13, -26, 6, 7, PAL.blueSpec);
  // Raised gorget neck guard collar
  px(ctx, -12, -31, 22, 6, PAL.outline);
  px(ctx, -11, -30, 20, 4, PAL.blueDark);
  px(ctx, -10, -30, 15, 3, PAL.blueMid);
  px(ctx, -9, -30, 7, 2, PAL.blueLight);
  px(ctx, -10, -27, 18, 1, PAL.goldMid);

  // Sculpted Golden Imperial Aquila across the chest!
  // Left wing feathers (facing forward)
  px(ctx, -14, -23, 11, 3, PAL.goldShadow);
  px(ctx, -14, -23, 10, 2, PAL.goldBright);
  px(ctx, -13, -23, 5, 1, PAL.goldSpec);
  px(ctx, -13, -20, 9, 2, PAL.goldMid);
  px(ctx, -12, -20, 5, 1, PAL.goldBright);
  px(ctx, -11, -18, 7, 2, PAL.goldDark);
  px(ctx, -10, -18, 4, 1, PAL.goldMid);
  // Central Aquila skull
  px(ctx, -5, -23, 6, 7, PAL.goldShadow);
  px(ctx, -4, -22, 4, 5, PAL.goldBright);
  px(ctx, -3, -22, 2, 2, PAL.goldSpec);
  px(ctx, -4, -20, 1, 1, PAL.outline);
  px(ctx, -2, -20, 1, 1, PAL.outline);
  // Right wing feathers
  px(ctx, 1, -23, 10, 3, PAL.goldShadow);
  px(ctx, 1, -23, 9, 2, PAL.goldMid);
  px(ctx, 2, -23, 4, 1, PAL.goldBright);
  px(ctx, 1, -20, 8, 2, PAL.goldDark);
  px(ctx, 2, -20, 4, 1, PAL.goldMid);
  px(ctx, 1, -18, 6, 2, PAL.goldShadow);
  px(ctx, 1, -18, 3, 1, PAL.goldDark);

  // Muzzle bounce light on Aquila & chest front
  if (muzzleBounce > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.82, muzzleBounce * 0.72);
    px(ctx, -15, -26, 3, 12, PAL.goldSpec);
    px(ctx, -13, -23, 11, 2, '#FFFFFF');
    ctx.restore();
  }

  // --- 2D. ICONIC MkVII AQUILA HELMET ---
  const headX = Math.round(headShake * 2.6) - Math.round(slump * 2.4);
  const headY = -30 + Math.round(slump * 4.2);
  const headTilt = slump > 0.08 ? -slump * 0.24 : aimAngle * 0.26;

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);

  // Neck undersuit seal
  px(ctx, -6, -3, 12, 5, PAL.outline);
  px(ctx, -5, -2, 10, 3, PAL.jointDark);
  px(ctx, -4, -1, 8, 1, PAL.jointMid);

  // Helmet Dome (stepped curved pixel silhouette)
  px(ctx, -9, -22, 18, 4, PAL.outline);
  px(ctx, -12, -19, 23, 15, PAL.outline);
  px(ctx, -13, -15, 25, 11, PAL.outline);
  // Ceramite shading layers
  px(ctx, -8, -21, 16, 4, PAL.blueMid);
  px(ctx, -11, -18, 21, 13, PAL.blueDark);
  px(ctx, -11, -18, 16, 11, PAL.blueMid);
  px(ctx, -10, -19, 10, 8, PAL.blueLight);
  px(ctx, -8, -20, 6, 3, PAL.blueSpec);
  px(ctx, -7, -20, 3, 1, PAL.blueRim);
  // Central helmet crown ridge crest
  px(ctx, -4, -22, 8, 2, PAL.blueLight);
  px(ctx, -3, -22, 4, 1, PAL.blueSpec);
  // Subtle battle-damage ceramite scratch on temple
  px(ctx, 2, -16, 3, 1, PAL.blueSpec);
  px(ctx, 3, -15, 2, 1, PAL.blueShadow);

  // Ear comms pod + stub antenna (right side of helmet)
  px(ctx, 5, -14, 7, 8, PAL.outline);
  px(ctx, 6, -13, 5, 6, PAL.gunDark);
  px(ctx, 7, -12, 3, 4, PAL.gunMid);
  px(ctx, 7, -12, 2, 2, PAL.gunSpec);
  // Tiny brass/steel antenna
  px(ctx, 9, -21, 2, 8, PAL.outline);
  px(ctx, 9, -20, 1, 6, PAL.gunSpec);

  // Grim angled brow plate
  px(ctx, -13, -13, 15, 3, PAL.outline);
  px(ctx, -12, -13, 12, 2, PAL.blueLight);
  px(ctx, -11, -13, 6, 1, PAL.blueSpec);

  // Deep-set Crimson Optic Lenses (dim when dejected!)
  const opticIntensity = Math.max(0.32, 1 - slump * 0.65);
  px(ctx, -12, -11, 11, 4, PAL.outline);
  // Far-left lens (foreshortened)
  px(ctx, -12, -10, 3, 2, PAL.visorDark);
  px(ctx, -11, -10, 2, 2, slump > 0.5 ? '#B91C1C' : PAL.visorGlow);
  // Primary front-left lens (angled menacingly)
  px(ctx, -7, -10, 5, 2, PAL.visorDark);
  px(ctx, -6, -10, 4, 2, slump > 0.5 ? '#DC2626' : PAL.visorGlow);
  if (slump < 0.55) {
    px(ctx, -6, -10, 2, 1, PAL.visorHot);
  }
  // Subtle emissive optic bloom
  ctx.save();
  ctx.globalAlpha = 0.34 * opticIntensity;
  ctx.fillStyle = PAL.visorGlow;
  ctx.fillRect(-13, -11, 13, 4);
  ctx.restore();

  // Iconic Trapezoidal MkVII Vox-Grille Snout + Cheek Vents
  px(ctx, -14, -8, 17, 9, PAL.outline);
  px(ctx, -13, -7, 15, 7, PAL.blueDark);
  px(ctx, -13, -7, 10, 6, PAL.blueMid);
  px(ctx, -12, -7, 5, 4, PAL.blueLight);
  // Dark trapezoidal vox-grille faceplate
  px(ctx, -13, -6, 8, 6, PAL.gunDark);
  px(ctx, -12, -6, 6, 5, PAL.gunMid);
  // 3 Vertical respirator grille slits
  px(ctx, -12, -5, 1, 4, PAL.outline);
  px(ctx, -10, -5, 1, 4, PAL.outline);
  px(ctx, -8, -5, 1, 4, PAL.outline);
  // Silver metallic cheek pipe/vent
  px(ctx, -3, -5, 6, 4, PAL.outline);
  px(ctx, -2, -4, 4, 2, PAL.gunLight);
  px(ctx, -1, -4, 2, 1, PAL.gunSpec);

  // Muzzle flash warm reflection across helmet face
  if (muzzleBounce > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.75, muzzleBounce * 0.65);
    px(ctx, -13, -17, 3, 6, PAL.goldSpec);
    px(ctx, -13, -7, 3, 5, PAL.goldBright);
    ctx.restore();
  }

  ctx.restore(); // end head

  ctx.restore(); // end upper body

  // =========================================================================
  // 3. FRONT LEG (in front of torso belt)
  // =========================================================================
  const frontStrideAngle = strideSin * 0.31;
  const frontLift = Math.max(0, strideCos) * 4.5 * walkBlend;
  drawArmoredLeg(
    ctx,
    6,
    -40 + bodyY * 0.35,
    frontStrideAngle,
    frontLift,
    false,
    muzzleBounce,
    breathTime
  );

  // =========================================================================
  // 4. FOREGROUND HERO PAULDRON + ARTICULATED ARM + GODWYN BOLTER
  // =========================================================================
  const shoulderPivotX = 7;
  const shoulderPivotY = -64 + bodyY + slump * 2.2;
  const weaponAngle = gunHang > 0.02 ? -0.68 * gunHang : aimAngle;

  ctx.save();
  ctx.translate(shoulderPivotX, shoulderPivotY);
  ctx.rotate(weaponAngle);

  const kickX = recoil * 4.6;
  const kickY = -recoil * 1.4;

  // --- 4A. UPPER ARM & ELBOW & GAUNTLET ---
  px(ctx, -5 + kickX * 0.4, 5, 12, 12, PAL.outline);
  px(ctx, -4 + kickX * 0.4, 6, 10, 10, PAL.blueDark);
  px(ctx, -3 + kickX * 0.4, 6, 6, 8, PAL.blueMid);
  // Black ribbed elbow flex
  px(ctx, -6 + kickX * 0.5, 13, 10, 5, PAL.outline);
  px(ctx, -5 + kickX * 0.5, 14, 8, 3, PAL.jointMid);
  // Forearm vambrace angled forward into Bolter grip
  px(ctx, -18 + kickX * 0.8, 10 + kickY * 0.5, 18, 9, PAL.outline);
  px(ctx, -17 + kickX * 0.8, 11 + kickY * 0.5, 16, 7, PAL.blueDark);
  px(ctx, -16 + kickX * 0.8, 11 + kickY * 0.5, 13, 5, PAL.blueMid);
  px(ctx, -15 + kickX * 0.8, 11 + kickY * 0.5, 8, 2, PAL.blueLight);
  // Gold vambrace cuff trim
  px(ctx, -18 + kickX * 0.8, 11 + kickY * 0.5, 3, 7, PAL.goldMid);
  px(ctx, -17 + kickX * 0.8, 11 + kickY * 0.5, 1, 5, PAL.goldSpec);

  // --- 4B. GODWYN-PATTERN BOLTER RIFLE (Classic Ultramarine Red + Gunmetal) ---
  ctx.save();
  ctx.translate(-14 + kickX, 6 + kickY);

  // Pistol grip & trigger guard
  px(ctx, -6, 6, 8, 10, PAL.outline);
  px(ctx, -5, 7, 6, 8, PAL.gunDark);
  px(ctx, -4, 8, 3, 5, PAL.gunMid);
  // Armored gauntlet hand gripping pistol grip
  px(ctx, -8, 7, 8, 8, PAL.outline);
  px(ctx, -7, 8, 6, 6, PAL.blueMid);
  px(ctx, -6, 8, 4, 3, PAL.blueLight);
  px(ctx, -6, 8, 2, 1, PAL.blueSpec);

  // Curved Bolter Sickle Magazine (angled slightly forward)
  px(ctx, -22, 6, 9, 13, PAL.outline);
  px(ctx, -21, 7, 7, 11, PAL.gunDark);
  px(ctx, -20, 7, 5, 9, PAL.gunMid);
  px(ctx, -19, 8, 2, 7, PAL.gunLight);
  // Tiny brass cartridge glimpse + mag ribs
  px(ctx, -20, 10, 4, 1, PAL.outline);
  px(ctx, -20, 13, 4, 1, PAL.outline);
  px(ctx, -16, 7, 1, 3, PAL.goldBright);

  // Heavy Bolter Main Receiver Body (Classic Ultramarine Crimson Housing!)
  px(ctx, -31, -6, 36, 15, PAL.outline);
  // Upper gunmetal rail & sight shroud
  px(ctx, -30, -5, 34, 4, PAL.gunMid);
  px(ctx, -29, -5, 28, 2, PAL.gunLight);
  px(ctx, -27, -5, 14, 1, PAL.gunSpec);
  // Crimson side casing
  px(ctx, -29, -1, 32, 9, PAL.bolterRedDark);
  px(ctx, -28, -1, 30, 7, PAL.bolterRedMid);
  px(ctx, -27, -1, 24, 3, PAL.bolterRedHi);
  // Ejection port recess (brass flash visible during shot)
  px(ctx, -14, -2, 8, 4, PAL.outline);
  px(ctx, -13, -1, 6, 2, muzzleFlash > 0.2 ? PAL.goldSpec : PAL.gunDark);
  // Golden skull emblem embossed on side of bolter casing
  px(ctx, -24, 1, 7, 4, PAL.goldDark);
  px(ctx, -23, 1, 5, 3, PAL.goldBright);
  px(ctx, -22, 1, 2, 1, PAL.goldSpec);

  // Rear iron sight & forward targeter scope with emerald optic lens
  px(ctx, -21, -10, 14, 5, PAL.outline);
  px(ctx, -20, -9, 12, 3, PAL.gunDark);
  px(ctx, -19, -9, 10, 2, PAL.gunMid);
  px(ctx, -18, -9, 6, 1, PAL.gunSpec);
  px(ctx, -21, -9, 2, 3, '#10B981');
  px(ctx, -21, -9, 1, 1, '#A7F3D0');

  // Heavy Perforated Gunmetal Barrel Shroud + Muzzle Brake
  px(ctx, -40, -4, 11, 10, PAL.outline);
  px(ctx, -39, -3, 9, 8, PAL.gunDark);
  px(ctx, -38, -3, 8, 6, PAL.gunMid);
  px(ctx, -38, -3, 7, 2, PAL.gunLight);
  // Barrel cooling vents (glow molten orange-red when barrelHeat > 0!)
  const ventColor =
    barrelHeat > 0.25
      ? barrelHeat > 0.65
        ? '#FDE047'
        : '#F97316'
      : PAL.outline;
  px(ctx, -37, -1, 2, 3, ventColor);
  px(ctx, -34, -1, 2, 3, ventColor);
  // Flared .75-caliber muzzle brake
  px(ctx, -43, -4, 4, 10, PAL.outline);
  px(ctx, -42, -3, 2, 8, PAL.gunLight);
  px(ctx, -42, -2, 1, 5, PAL.gunSpec);
  if (barrelHeat > 0.15) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.65, barrelHeat * 0.6);
    ctx.fillStyle = '#FB923C';
    ctx.fillRect(-43, -4, 12, 9);
    ctx.restore();
  }

  // Tiny Purity Seal pinned to Bolter receiver
  drawPuritySeal(
    ctx,
    -26,
    7,
    6,
    breathTime * 5.2 + recoil * 5,
    0.8 + recoil * 1.4
  );

  // --- 4C. MULTI-LAYERED STAR-CONE MUZZLE FLASH ---
  if (muzzleFlash > 0.05) {
    const f = muzzleFlash;
    ctx.save();
    ctx.translate(-44, 1);

    // Wide warm radial glow halo
    const glowGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 26 * f);
    glowGrad.addColorStop(0, `rgba(255, 251, 235, ${0.9 * f})`);
    glowGrad.addColorStop(0.4, `rgba(251, 146, 60, ${0.55 * f})`);
    glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 26 * f, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pixel star-cone spikes
    const len = Math.round(14 + 14 * f);
    const spread = Math.round(8 + 6 * f);
    // Outer crimson-orange flame envelope
    px(ctx, -len, -3, len, 6, '#EA580C');
    px(ctx, -Math.round(len * 0.65), -spread, 5, spread * 2, '#F97316');
    px(ctx, -Math.round(len * 0.82), -Math.round(spread * 0.72), 6, Math.round(spread * 1.44), '#F97316');
    // Mid blazing yellow core
    px(ctx, -Math.round(len * 0.8), -2, Math.round(len * 0.8), 4, '#FDE047');
    px(ctx, -Math.round(len * 0.45), -Math.round(spread * 0.7), 3, Math.round(spread * 1.4), '#FACC15');
    // Incandescent white-hot center
    px(ctx, -Math.round(len * 0.45), -2, Math.round(len * 0.45), 4, '#FFFFFF');
    px(ctx, -4, -4, 4, 8, '#FFFFFF');

    ctx.restore();
  }

  ctx.restore(); // end bolter

  // --- 4D. MASSIVE ICONIC ULTRAMARINE HERO PAULDRON (on top of shoulder joint) ---
  ctx.save();
  ctx.rotate(-weaponAngle * 0.48); // counter-rotate so shoulder pad stays seated naturally
  const pX = -11 + kickX * 0.25;
  const pY = -11 + kickY * 0.25;

  // Stepped rounded silhouette outline
  px(ctx, pX + 3, pY - 2, 18, 22, PAL.outline);
  px(ctx, pX, pY + 1, 24, 18, PAL.outline);
  px(ctx, pX - 1, pY + 5, 26, 13, PAL.outline);

  // Thick 2nd Company Burnished Gold Rim
  px(ctx, pX + 4, pY - 1, 16, 20, PAL.goldDark);
  px(ctx, pX + 1, pY + 2, 22, 16, PAL.goldDark);
  px(ctx, pX, pY + 6, 24, 11, PAL.goldMid);
  // Gold rim highlight bevels (top-left lit)
  px(ctx, pX + 4, pY - 1, 14, 3, PAL.goldBright);
  px(ctx, pX + 5, pY - 1, 8, 1, PAL.goldSpec);
  px(ctx, pX + 1, pY + 2, 4, 12, PAL.goldBright);
  px(ctx, pX + 1, pY + 3, 2, 6, PAL.goldSpec);
  px(ctx, pX + 1, pY + 15, 22, 2, PAL.goldBright);
  px(ctx, pX + 3, pY + 15, 12, 1, PAL.goldSpec);
  // Corner gold rivets
  px(ctx, pX + 2, pY + 14, 1, 1, PAL.goldShadow);
  px(ctx, pX + 21, pY + 14, 1, 1, PAL.goldShadow);

  // Cobalt Ceramite Dome Interior
  px(ctx, pX + 5, pY + 2, 14, 13, PAL.blueDark);
  px(ctx, pX + 3, pY + 4, 18, 11, PAL.blueDark);
  px(ctx, pX + 4, pY + 3, 15, 11, PAL.blueMid);
  px(ctx, pX + 4, pY + 3, 9, 8, PAL.blueLight);
  px(ctx, pX + 5, pY + 3, 5, 4, PAL.blueSpec);
  px(ctx, pX + 6, pY + 3, 2, 2, PAL.blueRim);

  // Crisp White Ultramarine OMEGA (Ω) Chapter Emblem centered on pauldron!
  const ox = pX + 8;
  const oy = pY + 5;
  // Subtle dark drop shadow behind Omega
  px(ctx, ox + 1, oy + 1, 7, 1, PAL.blueShadow);
  px(ctx, ox, oy + 2, 2, 5, PAL.blueShadow);
  px(ctx, ox + 7, oy + 2, 2, 5, PAL.blueShadow);
  // White Omega horseshoe arc + serifs (actually inverted U = Ultramarine Ultima!)
  // Ultramarine Ultima symbol is an inverted Omega (open at top, U-shaped with top serifs!)
  px(ctx, ox, oy, 3, 2, PAL.omegaWhite);
  px(ctx, ox + 6, oy, 3, 2, PAL.omegaWhite);
  px(ctx, ox + 1, oy + 1, 2, 5, PAL.omegaWhite);
  px(ctx, ox + 6, oy + 1, 2, 5, PAL.omegaWhite);
  px(ctx, ox + 2, oy + 6, 5, 2, PAL.omegaWhite);
  px(ctx, ox + 3, oy + 7, 3, 1, PAL.omegaShade);

  // Fluttering Purity Seal pinned to lower rear edge of hero pauldron
  drawPuritySeal(
    ctx,
    pX + 18,
    pY + 14,
    8,
    breathTime * 4.6 + walkCycle * 0.5 + recoil * 4,
    1.05 + walkBlend * 0.65 + recoil * 1.2
  );

  // Muzzle bounce light kissing front rim of pauldron
  if (muzzleBounce > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.8, muzzleBounce * 0.7);
    px(ctx, pX, pY + 3, 3, 11, '#FFFFFF');
    px(ctx, pX + 3, pY + 2, 4, 6, PAL.goldSpec);
    ctx.restore();
  }

  ctx.restore(); // end pauldron
  ctx.restore(); // end weapon/arm

  ctx.restore(); // end root sprite transform
}

/**
 * Crisp pixel-art Imperial emotion badge:
 * - 'alert': bold gold-framed "!" pop with micro corner sparks (AIM phase)
 * - 'sigh': dark gothic "..." thought bubble with sequential dots + animated sweat drop (DEJECTED phase)
 */
function drawPixelEmotionBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  mode: 'alert' | 'sigh',
  progress: number
) {
  const u = scale * 0.72;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));

  if (mode === 'alert') {
    const pop = progress < 0.25 ? 0.5 + (progress / 0.25) * 0.65 : 1.05 - Math.min(0.05, (progress - 0.25) * 0.12);
    ctx.scale(u * pop, u * pop);
    // Warm golden aura glow behind badge
    ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.fillRect(-10, -21, 20, 22);
    // Gothic diamond-trimmed plaque
    px(ctx, -7, -18, 14, 16, PAL.outline);
    px(ctx, -6, -17, 12, 14, '#1B110B');
    px(ctx, -6, -17, 12, 1, PAL.goldBright);
    px(ctx, -6, -4, 12, 1, PAL.goldMid);
    px(ctx, -6, -17, 1, 14, PAL.goldMid);
    px(ctx, 5, -17, 1, 14, PAL.goldMid);
    // Tail pointer
    px(ctx, -2, -2, 4, 3, PAL.outline);
    px(ctx, -1, -3, 2, 3, '#1B110B');
    // Bold crimson-gold "!"
    px(ctx, -2, -15, 4, 7, '#DC2626');
    px(ctx, -1, -15, 2, 6, '#FACC15');
    px(ctx, -1, -15, 1, 3, '#FEF9C3');
    px(ctx, -2, -7, 4, 2, '#DC2626');
    px(ctx, -1, -7, 2, 2, '#FEF08A');
    // Diagonal comic alert spikes
    px(ctx, -11, -19, 3, 2, PAL.goldBright);
    px(ctx, 8, -19, 3, 2, PAL.goldBright);
    px(ctx, -1, -23, 2, 3, PAL.goldSpec);
  } else {
    const bob = Math.sin(progress * Math.PI * 2.5) * 1.4;
    ctx.scale(u, u);
    ctx.translate(0, bob);
    // Gothic thought bubble
    px(ctx, -12, -14, 24, 12, PAL.outline);
    px(ctx, -11, -13, 22, 10, '#141729');
    px(ctx, -11, -13, 22, 1, '#475569');
    px(ctx, -10, -12, 20, 8, '#1E243B');
    // Thought bubble descending pearls
    px(ctx, -4, -1, 4, 3, PAL.outline);
    px(ctx, -3, 0, 2, 1, '#475569');
    px(ctx, -6, 3, 3, 2, PAL.outline);
    // Sequential blinking "..." dots
    const dotCount = Math.min(3, 1 + Math.floor(progress * 4.2));
    for (let i = 0; i < dotCount; i++) {
      const dx = -8 + i * 7;
      px(ctx, dx, -10, 4, 4, PAL.outline);
      px(ctx, dx + 1, -9, 2, 2, '#E2E8F0');
      px(ctx, dx + 1, -9, 1, 1, '#FFFFFF');
    }
    // Gleaming animated cyan sweat drop sliding down near helmet temple
    const dropT = (progress * 1.8) % 1;
    const dropY = 4 + dropT * 9;
    const dropAlpha = dropT < 0.78 ? 0.95 : (1 - dropT) / 0.22;
    ctx.save();
    ctx.globalAlpha = Math.max(0, dropAlpha);
    px(ctx, 11, dropY - 2, 2, 2, PAL.outline);
    px(ctx, 10, dropY, 4, 5, PAL.outline);
    px(ctx, 11, dropY, 2, 4, '#38BDF8');
    px(ctx, 11, dropY + 1, 1, 2, '#E0F2FE');
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw a shimmering Chaos Warp hexagonal ward patch at impact point on "40K"
 */
function drawWarpHexShield(ctx: CanvasRenderingContext2D, patch: WarpShieldPatch) {
  const t = patch.life / patch.maxLife;
  const alpha = Math.sin(Math.min(1, t) * Math.PI) * 0.78;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.translate(patch.x, patch.y);
  ctx.globalAlpha = alpha;

  const r = patch.radius * (0.82 + t * 0.32);
  // Translucent magenta energy glow
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.25);
  grad.addColorStop(0, 'rgba(245, 208, 254, 0.45)');
  grad.addColorStop(0.55, 'rgba(217, 70, 239, 0.22)');
  grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Concentric hexagonal Warp rune frames
  ctx.strokeStyle = t < 0.35 ? '#F5D0FE' : '#E879F9';
  ctx.lineWidth = Math.max(1.2, 2.4 * (1 - t * 0.5));
  for (const scaleR of [0.58, 1.0]) {
    const hr = r * scaleR;
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const ang = (Math.PI / 3) * s + Math.PI / 6;
      const hx = Math.cos(ang) * hr * 0.78;
      const hy = Math.sin(ang) * hr;
      if (s === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

export const TitleSpaceMarineCanvas: React.FC<TitleSpaceMarineCanvasProps> = React.memo(
  ({ targetRef, active }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      if (!active) return;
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
        ctx.imageSmoothingEnabled = false;
      };
      resize();
      window.addEventListener('resize', resize);

      // Compute responsive stage anchor coordinates relative to "40K"
      const getStageGeometry = () => {
        const stage = getStageDimensions();
        const vw = stage.width;
        const vh = stage.height;
        const domRect = targetRef.current?.getBoundingClientRect();
        const rawRect = domRect ? toStageRect(domRect) : null;
        const rect = rawRect && rawRect.width > 0 && rawRect.height > 0 ? rawRect : null;

        const scale = vw < 520 ? 1.95 : vw < 900 ? 2.3 : 2.6;
        const targetX = rect ? rect.left + rect.width * 0.56 : vw * 0.52;
        const targetY = rect ? rect.top + rect.height * 0.52 : vh * 0.27;

        const floorY = rect
          ? Math.min(vh - 28, Math.max(150, rect.bottom + (vw < 640 ? 96 : 118)))
          : Math.min(vh - 36, vh * 0.44);

        const preferredStandX = rect
          ? Math.min(vw - 72, Math.max(rect.right + (vw < 640 ? 52 : 122), vw * 0.64))
          : vw * 0.78;

        return { vw, vh, scale, targetX, targetY, floorY, standX: preferredStandX };
      };

      // Cameo state machine
      let phase: MarinePhase = 'HIDDEN';
      let phaseTime = 0;
      let nextSpawnDelay = 0.75;

      const initStage = getStageDimensions();
      let marineX = initStage.width + 48;
      let marineY = initStage.height * 0.4;
      let standX = initStage.width * 0.78;
      let facing: -1 | 1 = -1;
      let walkCycle = 0;
      let walkBlend = 0;
      let aimAngle = 0;
      let recoil = 0;
      let muzzleFlash = 0;
      let barrelHeat = 0;
      let slump = 0;
      let headShake = 0;
      let gunHang = 0;
      let breathTime = 0;
      let shotsFired = 0;
      let totalShotsPlanned = 9;
      let shotCooldown = 0;
      let lastFootstepHalf = -1;
      let sighPlayed = false;
      let barrelSmokeTimer = 0;

      const bolts: BoltProjectile[] = [];
      const casings: ShellCasing[] = [];
      const particles: PixelParticle[] = [];
      const rings: WarpDeflectRing[] = [];
      const arcs: WarpArc[] = [];
      const shields: WarpShieldPatch[] = [];

      const spawnDust = (fx: number, fy: number, count: number) => {
        for (let i = 0; i < count; i++) {
          particles.push({
            x: fx + (Math.random() - 0.5) * 26,
            y: fy - 1 - Math.random() * 5,
            vx: (Math.random() - 0.5) * 46,
            vy: -14 - Math.random() * 34,
            size: Math.random() > 0.45 ? 3 : 2,
            color: i % 2 === 0 ? 'rgba(180, 152, 118, 0.72)' : 'rgba(120, 113, 108, 0.55)',
            life: 0,
            maxLife: 0.36 + Math.random() * 0.24,
            gravity: 58,
          });
        }
      };

      const spawnWarpDeflectImpact = (ix: number, iy: number) => {
        // Expanding Warp ward ellipse ring
        rings.push({
          x: ix,
          y: iy,
          radius: 5,
          maxRadius: 30 + Math.random() * 14,
          life: 0,
          maxLife: 0.34,
          rot: -0.22 + (Math.random() - 0.5) * 0.3,
        });

        // Hexagonal Chaos Warp barrier shimmer
        shields.push({
          x: ix,
          y: iy,
          radius: 22 + Math.random() * 10,
          life: 0,
          maxLife: 0.32,
        });

        // 2 crackling magenta/violet Warp lightning branches
        for (let a = 0; a < 2; a++) {
          const pts: Array<{ x: number; y: number }> = [{ x: ix, y: iy }];
          let cx = ix;
          let cy = iy;
          const baseAng = (Math.random() - 0.5) * Math.PI * 1.45;
          for (let step = 0; step < 4; step++) {
            const segLen = 8 + Math.random() * 11;
            const ang = baseAng + (Math.random() - 0.5) * 1.1;
            cx += Math.cos(ang) * segLen;
            cy += Math.sin(ang) * segLen;
            pts.push({ x: cx, y: cy });
          }
          arcs.push({
            points: pts,
            life: 0,
            maxLife: 0.16 + Math.random() * 0.08,
            color: a === 0 ? '#F5D0FE' : '#D946EF',
          });
        }

        // Ricocheting Warp & Bolter spark shower
        const sparkColors = ['#F5D0FE', '#E879F9', '#A855F7', '#FDE047', '#FB923C', '#FFFFFF'];
        for (let i = 0; i < 12; i++) {
          const ang = -Math.PI * 0.65 + Math.random() * Math.PI * 1.3;
          const spd = 75 + Math.random() * 215;
          particles.push({
            x: ix,
            y: iy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 24,
            size: i % 3 === 0 ? 4 : i % 2 === 0 ? 3 : 2,
            color: sparkColors[i % sparkColors.length],
            life: 0,
            maxLife: 0.24 + Math.random() * 0.26,
            gravity: 340,
          });
        }
      };

      const startCameo = () => {
        const g = getStageGeometry();
        phase = 'WALK_IN';
        phaseTime = 0;
        facing = -1;
        marineX = g.vw + 48;
        marineY = g.floorY;
        standX = g.standX;
        walkCycle = 0;
        walkBlend = 1;
        aimAngle = -0.06;
        recoil = 0;
        muzzleFlash = 0;
        barrelHeat = 0;
        slump = 0;
        headShake = 0;
        gunHang = 0;
        shotsFired = 0;
        totalShotsPlanned = 8 + Math.floor(Math.random() * 3); // 8–10 rapid Bolter shots
        shotCooldown = 0;
        lastFootstepHalf = -1;
        sighPlayed = false;
        barrelSmokeTimer = 0;
      };

      let lastTs = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        breathTime += dt;

        const g = getStageGeometry();
        const u = g.scale * 0.56;
        ctx.clearRect(0, 0, g.vw, g.vh);

        // Keep anchors synced cleanly on window resize or browser zoom
        if (phase !== 'HIDDEN') {
          marineY += (g.floorY - marineY) * Math.min(1, dt * 8);
          standX = g.standX;
          if (phase === 'AIM' || phase === 'SHOOT' || phase === 'DEJECTED') {
            marineX += (standX - marineX) * Math.min(1, dt * 8);
          }
        }

        // Cool down barrel gradually outside active fire
        if (phase !== 'SHOOT') {
          barrelHeat = Math.max(0, barrelHeat - dt * 0.42);
        }

        // === STATE MACHINE ===
        if (phase === 'HIDDEN') {
          phaseTime += dt;
          if (phaseTime >= nextSpawnDelay) {
            startCameo();
          }
        } else if (phase === 'WALK_IN') {
          phaseTime += dt;
          const speed = g.vw < 640 ? 115 : 168;
          marineX -= speed * dt;
          walkCycle += dt * 8.0;
          walkBlend += (1 - walkBlend) * Math.min(1, dt * 10);
          aimAngle += (-0.06 - aimAngle) * Math.min(1, dt * 6);

          const halfStep = Math.floor(walkCycle / Math.PI);
          if (halfStep !== lastFootstepHalf) {
            lastFootstepHalf = halfStep;
            spawnDust(marineX, marineY, 4);
            audioEngine.playMarineFootstep(true);
          }

          if (marineX <= standX) {
            marineX = standX;
            phase = 'AIM';
            phaseTime = 0;
            spawnDust(marineX, marineY, 6);
            audioEngine.playMarineFootstep(false);
          }
        } else if (phase === 'AIM') {
          phaseTime += dt;
          walkBlend += (0 - walkBlend) * Math.min(1, dt * 12);
          // Shoulder pivot in world coords: local (7, -64) * u (facing = -1)
          const shoulderX = marineX + 7 * u;
          const shoulderY = marineY - 64 * u;
          const dx = shoulderX - g.targetX;
          const dy = shoulderY - g.targetY;
          const desiredAngle = Math.max(-0.36, Math.min(0.56, Math.atan2(dy, Math.max(40, dx))));
          aimAngle += (desiredAngle - aimAngle) * Math.min(1, dt * 11);

          if (phaseTime >= 0.62) {
            phase = 'SHOOT';
            phaseTime = 0;
            shotCooldown = 0.05;
          }
        } else if (phase === 'SHOOT') {
          phaseTime += dt;
          walkBlend += (0 - walkBlend) * Math.min(1, dt * 12);
          recoil = Math.max(0, recoil - dt * 8.0);
          muzzleFlash = Math.max(0, muzzleFlash - dt * 15.5);

          const shoulderX = marineX + 7 * u;
          const shoulderY = marineY - 64 * u;
          const dx = shoulderX - g.targetX;
          const dy = shoulderY - g.targetY;
          const desiredAngle = Math.max(-0.36, Math.min(0.56, Math.atan2(dy, Math.max(40, dx))));
          aimAngle += (desiredAngle - aimAngle) * Math.min(1, dt * 14);

          shotCooldown -= dt;
          if (shotCooldown <= 0 && shotsFired < totalShotsPlanned) {
            shotsFired++;
            // Natural 5-round burst -> micro-pause -> furious follow-up barrage
            shotCooldown = shotsFired === 5 ? 0.34 : 0.14 + Math.random() * 0.045;
            recoil = 1.0;
            muzzleFlash = 1.0;
            barrelHeat = Math.min(1, barrelHeat + 0.16);

            // Compute exact rotated muzzle world position:
            // Local weapon offset (-14, 6), muzzle at (-44, 1) => total (-58, 7) from shoulder pivot
            const cosA = Math.cos(aimAngle);
            const sinA = Math.sin(aimAngle);
            const mx = shoulderX + (-58 * cosA - 7 * sinA) * u;
            const my = shoulderY + (-58 * sinA + 7 * cosA) * u;

            const tx = g.targetX + (Math.random() - 0.5) * 46;
            const ty = g.targetY + (Math.random() - 0.5) * 28;
            const bdx = tx - mx;
            const bdy = ty - my;
            const len = Math.hypot(bdx, bdy) || 1;
            const boltSpeed = 1040;

            bolts.push({
              x: mx,
              y: my,
              vx: (bdx / len) * boltSpeed,
              vy: (bdy / len) * boltSpeed,
              targetX: tx,
              targetY: ty,
              angle: Math.atan2(bdy, bdx),
              trail: [{ x: mx, y: my }],
              alive: true,
            });

            // Eject spinning brass shell casing from ejection port local (-24, 5)
            casings.push({
              x: shoulderX + (-24 * cosA - 5 * sinA) * u,
              y: shoulderY + (-24 * sinA + 5 * cosA) * u,
              vx: 46 + Math.random() * 52,
              vy: -102 - Math.random() * 58,
              rot: Math.random() * Math.PI,
              vrot: 11 + Math.random() * 14,
              life: 0,
              maxLife: 1.0,
              floorY: marineY - 2,
            });

            // Hot gunsmoke + fiery muzzle spark puffs
            for (let s = 0; s < 2; s++) {
              particles.push({
                x: mx,
                y: my,
                vx: -30 - Math.random() * 34,
                vy: -16 - Math.random() * 24,
                size: s === 0 ? 4 : 3,
                color: s === 0 ? 'rgba(226, 232, 240, 0.72)' : '#FDBA74',
                life: 0,
                maxLife: s === 0 ? 0.48 : 0.22,
                gravity: s === 0 ? -20 : 120,
                drag: 0.96,
              });
            }

            audioEngine.playBolterShot();
          }

          if (shotsFired >= totalShotsPlanned && shotCooldown <= -0.35 && bolts.length === 0) {
            phase = 'DEJECTED';
            phaseTime = 0;
            sighPlayed = false;
            barrelSmokeTimer = 0;
          }
        } else if (phase === 'DEJECTED') {
          phaseTime += dt;
          recoil = Math.max(0, recoil - dt * 6);
          muzzleFlash = 0;
          slump += (1 - slump) * Math.min(1, dt * 3.4);
          gunHang += (0.88 - gunHang) * Math.min(1, dt * 3.2);
          aimAngle += (0 - aimAngle) * Math.min(1, dt * 4);

          if (!sighPlayed && phaseTime >= 0.42) {
            sighPlayed = true;
            audioEngine.playMarineSigh();
          }

          if (phaseTime >= 0.55 && phaseTime <= 1.85) {
            const shakeT = (phaseTime - 0.55) / 1.3;
            headShake = Math.sin(shakeT * Math.PI * 3) * (1 - shakeT * 0.25);
          } else {
            headShake += (0 - headShake) * Math.min(1, dt * 8);
          }

          // Curled smoke wisps drifting off the overheated Bolter muzzle
          barrelSmokeTimer -= dt;
          if (barrelSmokeTimer <= 0 && phaseTime < 2.0) {
            barrelSmokeTimer = 0.16;
            particles.push({
              x: marineX - 36 * u,
              y: marineY - 34 * u,
              vx: -7 + (Math.random() - 0.5) * 12,
              vy: -24 - Math.random() * 18,
              size: Math.random() > 0.4 ? 4 : 3,
              color: 'rgba(148, 163, 184, 0.58)',
              life: 0,
              maxLife: 0.85,
              gravity: -12,
              drag: 0.98,
            });
          }

          if (phaseTime >= 2.25) {
            phase = 'TURN_AWAY';
            phaseTime = 0;
          }
        } else if (phase === 'TURN_AWAY') {
          phaseTime += dt;
          headShake += (0 - headShake) * Math.min(1, dt * 10);
          gunHang += (1 - gunHang) * Math.min(1, dt * 8);
          if (phaseTime >= 0.22) {
            facing = 1;
            phase = 'WALK_OUT';
            phaseTime = 0;
            lastFootstepHalf = Math.floor(walkCycle / Math.PI);
          }
        } else if (phase === 'WALK_OUT') {
          phaseTime += dt;
          const speed = g.vw < 640 ? 64 : 84;
          marineX += speed * dt;
          walkCycle += dt * 5.2;
          walkBlend += (0.85 - walkBlend) * Math.min(1, dt * 8);
          slump = 0.92;
          gunHang = 1.0;

          const halfStep = Math.floor(walkCycle / Math.PI);
          if (halfStep !== lastFootstepHalf) {
            lastFootstepHalf = halfStep;
            spawnDust(marineX, marineY, 3);
            audioEngine.playMarineFootstep(true);
          }

          if (marineX > g.vw + 100) {
            phase = 'HIDDEN';
            phaseTime = 0;
            nextSpawnDelay = 13 + Math.random() * 8;
          }
        }

        // === UPDATE & DRAW HEXAGONAL CHAOS WARP SHIELD PATCHES ON "40K" ===
        for (let i = shields.length - 1; i >= 0; i--) {
          const sh = shields[i];
          sh.life += dt;
          if (sh.life >= sh.maxLife) {
            shields.splice(i, 1);
            continue;
          }
          drawWarpHexShield(ctx, sh);
        }

        // === UPDATE & DRAW BOLT PROJECTILES ===
        for (let i = bolts.length - 1; i >= 0; i--) {
          const b = bolts[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 8) b.trail.shift();

          // Tiny rocket-exhaust smoke mote
          if (Math.random() < 0.45) {
            particles.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 16,
              vy: -8 - Math.random() * 14,
              size: 2,
              color: 'rgba(203, 213, 225, 0.42)',
              life: 0,
              maxLife: 0.25,
              gravity: -8,
            });
          }

          const reached = b.x <= b.targetX || b.x < -60 || b.x > g.vw + 60;
          if (reached) {
            spawnWarpDeflectImpact(b.targetX, b.targetY);
            bolts.splice(i, 1);
            continue;
          }

          // Plasma wake trail
          for (let t = 0; t < b.trail.length - 1; t++) {
            const p0 = b.trail[t];
            const ratio = (t + 1) / b.trail.length;
            ctx.fillStyle = `rgba(251, 146, 60, ${0.18 + ratio * 0.65})`;
            const sz = ratio > 0.6 ? 4 : 3;
            ctx.fillRect(Math.round(p0.x - sz * 0.5), Math.round(p0.y - sz * 0.5), sz, sz);
          }

          // Rotated rocket-propelled Bolter warhead
          ctx.save();
          ctx.translate(Math.round(b.x), Math.round(b.y));
          ctx.rotate(b.angle);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(-10, -3, 15, 6);
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(-6, -2, 10, 4);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-1, -1, 5, 2);
          ctx.restore();
        }

        // === UPDATE & DRAW WARP DEFLECTION RINGS ===
        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          r.life += dt;
          if (r.life >= r.maxLife) {
            rings.splice(i, 1);
            continue;
          }
          const t = r.life / r.maxLife;
          const rad = r.radius + (r.maxRadius - r.radius) * t;
          ctx.save();
          ctx.globalAlpha = (1 - t) * 0.88;
          ctx.strokeStyle = t < 0.35 ? '#F5D0FE' : '#D946EF';
          ctx.lineWidth = Math.max(1.2, 3.2 * (1 - t));
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, rad * 0.65, rad, r.rot, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // === UPDATE & DRAW CRACKLING WARP LIGHTNING ARCS ===
        for (let i = arcs.length - 1; i >= 0; i--) {
          const arc = arcs[i];
          arc.life += dt;
          if (arc.life >= arc.maxLife) {
            arcs.splice(i, 1);
            continue;
          }
          const alpha = 1 - arc.life / arc.maxLife;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = arc.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          arc.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.restore();
        }

        // === UPDATE & DRAW EJECTED BRASS SHELL CASINGS ===
        for (let i = casings.length - 1; i >= 0; i--) {
          const c = casings[i];
          c.life += dt;
          if (c.life >= c.maxLife) {
            casings.splice(i, 1);
            continue;
          }
          c.vy += 440 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.rot += c.vrot * dt;
          if (c.y > c.floorY) {
            c.y = c.floorY;
            c.vy = -Math.abs(c.vy) * 0.36;
            c.vx *= 0.62;
            c.vrot *= 0.5;
          }
          const alpha =
            c.life > c.maxLife * 0.7 ? 1 - (c.life - c.maxLife * 0.7) / (c.maxLife * 0.3) : 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.translate(Math.round(c.x), Math.round(c.y));
          ctx.rotate(c.rot);
          ctx.fillStyle = PAL.outline;
          ctx.fillRect(-4, -2, 8, 4);
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(-3, -1, 6, 2);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(-3, -1, 3, 1);
          ctx.restore();
        }

        // === UPDATE & DRAW PIXEL SPARKS / SMOKE / DUST ===
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          if (p.drag) {
            p.vx *= p.drag;
            p.vy *= p.drag;
          }
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const alpha = 1 - p.life / p.maxLife;
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
          ctx.restore();
        }

        // === DRAW ULTRAMARINE PIXEL SPACE MARINE ===
        if (phase !== 'HIDDEN') {
          drawUltramarinePixelSprite(ctx, {
            x: marineX,
            y: marineY,
            scale: g.scale,
            facing,
            walkCycle,
            walkBlend,
            aimAngle,
            recoil,
            muzzleFlash,
            barrelHeat,
            slump,
            headShake,
            gunHang,
            breathTime,
          });

          // Crisp pixel emotion plates during AIM ("!") and DEJECTED ("..." + sweat drop)
          if (phase === 'AIM') {
            drawPixelEmotionBubble(
              ctx,
              marineX - 3 * u,
              marineY - 99 * u,
              g.scale,
              'alert',
              phaseTime / 0.62
            );
          } else if (phase === 'DEJECTED') {
            drawPixelEmotionBubble(
              ctx,
              marineX + 5 * u,
              marineY - 94 * u,
              g.scale,
              'sigh',
              phaseTime / 2.25
            );
          }
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, [active, targetRef]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[15] [image-rendering:pixelated]"
      />
    );
  }
);
