import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../engine/audio';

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
}

interface WarpDeflectRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

// Faithful Ultramarine pixel-art palette matching reference sprite
const PAL = {
  outline: '#141326',
  blueDark: '#1E295E',
  blueMid: '#2D489E',
  blueLight: '#4973D9',
  blueSpec: '#7FA8FF',
  goldDark: '#9A3412',
  goldMid: '#E67E17',
  goldBright: '#FBBF24',
  goldSpec: '#FEF08A',
  visorDark: '#991B1B',
  visorGlow: '#FF3B30',
  visorHot: '#FFE4E6',
  gunDark: '#262330',
  gunMid: '#4A4658',
  gunLight: '#757089',
  gunSpec: '#A5A0B8',
  jointDark: '#1A1B2E',
  jointMid: '#2E324D',
  shadow: 'rgba(8, 6, 14, 0.55)',
} as const;

/**
 * Draw a crisp pixel rectangle on the virtual integer pixel grid (1 logical px = scale screen px).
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
 * High-detail articulated Ultramarine Space Marine drawn purely in crisp pixel art
 * on a 64×64 logical pixel coordinate system (origin at bottom-center feet = (0, 0)),
 * matching the reference sprite's silhouette, 4-tone cobalt shading, bright gold trim,
 * Aquila chestplate, knee domes, MkVII helmet, and chunky Bolter rifle.
 */
function drawUltramarinePixelSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    scale: number;
    facing: -1 | 1; // -1 = facing LEFT (like reference), +1 = facing RIGHT
    walkCycle: number; // continuous phase for smooth stride
    walkBlend: number; // 0 = standing, 1 = walking
    aimAngle: number; // radians, 0 = horizontal forward, negative = aiming up
    recoil: number; // 0..1 sharp kickback on shot
    muzzleFlash: number; // 0..1 bright flash frames
    slump: number; // 0..1 disappointed shoulder/head droop
    headShake: number; // -1..1 horizontal head-shake offset
    gunHang: number; // 0 = raised/ready, 1 = hanging defeated by side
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
    slump,
    headShake,
    gunHang,
    breathTime,
  } = opts;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale * (facing === -1 ? 1 : -1), scale);
  // In local space, the Space Marine ALWAYS faces LEFT (-X), matching the reference image!

  const strideSin = Math.sin(walkCycle) * walkBlend;
  const strideCos = Math.cos(walkCycle) * walkBlend;
  const walkBob = Math.abs(Math.sin(walkCycle)) * 1.4 * walkBlend;
  const breath = Math.sin(breathTime * 2.6) * 0.45 * (1 - walkBlend * 0.6);
  const torsoY = -walkBob + slump * 2.4 + breath;
  const recoilX = recoil * 2.6;

  // --- 0. Ground Contact Shadow ---
  px(ctx, -16, -1, 32, 2, PAL.shadow);
  px(ctx, -19, 0, 3, 1, 'rgba(20, 19, 38, 0.55)');
  px(ctx, 17, 0, 3, 1, 'rgba(20, 19, 38, 0.55)');
  px(ctx, -22, 0, 1, 1, 'rgba(20, 19, 38, 0.4)');
  px(ctx, 21, 0, 1, 1, 'rgba(20, 19, 38, 0.4)');

  // --- 1. Power Pack (behind torso & shoulders) ---
  ctx.save();
  ctx.translate(recoilX * 0.45, torsoY);
  // Top arched dome & right exhaust vent
  px(ctx, -3, -46, 13, 14, PAL.outline);
  px(ctx, -2, -45, 11, 12, PAL.blueDark);
  px(ctx, -1, -44, 9, 4, PAL.blueMid);
  px(ctx, 1, -44, 5, 2, PAL.blueLight);
  // Right vent nozzle pod
  px(ctx, 7, -43, 6, 11, PAL.outline);
  px(ctx, 8, -42, 4, 9, PAL.blueDark);
  px(ctx, 9, -41, 2, 5, PAL.blueMid);
  px(ctx, 9, -41, 2, 2, PAL.blueLight);
  px(ctx, 10, -35, 2, 2, PAL.jointDark);
  ctx.restore();

  // --- 2. Back Leg (Left leg in screen space — further left, stride phase A) ---
  const leftLegX = -8 + strideSin * 4.5;
  const leftLegLift = Math.max(0, -strideCos) * 2.5;
  drawMarineLeg(ctx, leftLegX, -leftLegLift, true);

  // --- 3. Front Leg (Right leg in screen space — right side, opposite stride phase) ---
  const rightLegX = 6 - strideSin * 4.5;
  const rightLegLift = Math.max(0, strideCos) * 2.5;
  drawMarineLeg(ctx, rightLegX, -rightLegLift, false);

  // --- 4. Pelvis & Golden Belt ---
  ctx.save();
  ctx.translate(recoilX * 0.35, torsoY);
  // Pelvis codpiece
  px(ctx, -8, -23, 16, 7, PAL.outline);
  px(ctx, -7, -22, 14, 5, PAL.blueDark);
  px(ctx, -5, -22, 10, 4, PAL.blueMid);
  px(ctx, -3, -21, 5, 3, PAL.blueLight);
  px(ctx, -2, -21, 2, 1, PAL.blueSpec);
  // Dark hip joints
  px(ctx, -9, -20, 2, 3, PAL.jointDark);
  px(ctx, 7, -20, 2, 3, PAL.jointDark);

  // Golden waist belt & buckle
  px(ctx, -9, -26, 18, 4, PAL.outline);
  px(ctx, -8, -25, 16, 2, PAL.goldDark);
  px(ctx, -7, -25, 14, 2, PAL.goldMid);
  px(ctx, -6, -25, 3, 1, PAL.goldBright);
  px(ctx, 3, -25, 3, 1, PAL.goldBright);
  // Center Ultramarine belt buckle
  px(ctx, -3, -26, 6, 4, PAL.outline);
  px(ctx, -2, -25, 4, 2, PAL.goldBright);
  px(ctx, -1, -25, 2, 1, PAL.goldSpec);
  px(ctx, -1, -24, 2, 1, PAL.goldDark);

  // --- 5. Torso / Ceramite Chestplate & Golden Aquila ---
  px(ctx, -11, -39, 22, 14, PAL.outline);
  px(ctx, -10, -38, 20, 12, PAL.blueDark);
  px(ctx, -9, -37, 18, 10, PAL.blueMid);
  // Sculpted pectoral highlight
  px(ctx, -8, -37, 14, 4, PAL.blueLight);
  px(ctx, -6, -37, 8, 2, PAL.blueSpec);
  // Gorget collar rim
  px(ctx, -7, -39, 14, 3, PAL.outline);
  px(ctx, -6, -38, 12, 2, PAL.blueDark);
  px(ctx, -5, -38, 9, 1, PAL.blueLight);

  // Iconic Golden Chest Aquila (Winged Skull)
  // Left & right wing feathers
  px(ctx, -8, -34, 5, 2, PAL.goldMid);
  px(ctx, -7, -34, 4, 1, PAL.goldBright);
  px(ctx, -6, -32, 3, 1, PAL.goldDark);
  px(ctx, 2, -34, 5, 2, PAL.goldMid);
  px(ctx, 2, -34, 4, 1, PAL.goldBright);
  px(ctx, 2, -32, 3, 1, PAL.goldDark);
  // Center Aquila skull
  px(ctx, -2, -35, 4, 4, PAL.goldDark);
  px(ctx, -2, -35, 3, 3, PAL.goldBright);
  px(ctx, -1, -35, 2, 1, PAL.goldSpec);
  px(ctx, -2, -33, 1, 1, PAL.outline);
  px(ctx, 0, -33, 1, 1, PAL.outline);

  // --- 6. Right Arm (Screen-Left Gun Arm) + Right Pauldron + Heavy Bolter ---
  // Note: Because Marine faces LEFT, his shooting arm extends to the LEFT (-X)
  ctx.save();
  // Pivot at left-side shoulder socket
  ctx.translate(-10, -35 + slump * 1.4);

  // Right-side (screen-left) curved Pauldron with thick gold trim
  px(ctx, -6, -5, 10, 12, PAL.outline);
  px(ctx, -5, -4, 8, 10, PAL.blueDark);
  px(ctx, -4, -3, 6, 7, PAL.blueMid);
  px(ctx, -3, -3, 4, 3, PAL.blueLight);
  // Gold pauldron trim band
  px(ctx, -6, -4, 3, 10, PAL.goldDark);
  px(ctx, -5, -4, 2, 9, PAL.goldMid);
  px(ctx, -5, -3, 1, 6, PAL.goldBright);
  px(ctx, -5, 4, 8, 2, PAL.goldMid);
  px(ctx, -4, 4, 6, 1, PAL.goldBright);

  // Gun arm + Bolter assembly rotates toward aimAngle (or hangs low when defeated)
  const effectiveGunAngle = gunHang > 0.01 ? -0.78 * gunHang : aimAngle;
  ctx.save();
  ctx.translate(-2 + recoilX * 0.9, 5 + slump * 1.8);
  ctx.rotate(effectiveGunAngle);

  // Forearm vambrace & gauntlet holding Bolter grip
  px(ctx, -9, -2, 10, 7, PAL.outline);
  px(ctx, -8, -1, 8, 5, PAL.blueDark);
  px(ctx, -7, -1, 6, 3, PAL.blueMid);
  px(ctx, -6, -1, 4, 1, PAL.blueLight);
  // Gold wrist trim
  px(ctx, -8, -1, 2, 5, PAL.goldMid);
  px(ctx, -8, 0, 1, 3, PAL.goldBright);
  // Armored gauntlet hand
  px(ctx, -13, -3, 6, 7, PAL.outline);
  px(ctx, -12, -2, 4, 5, PAL.blueMid);
  px(ctx, -12, -2, 3, 2, PAL.blueLight);

  // === CHUNKY MKVB GODWYN BOLTER RIFLE ===
  // Main gun receiver body
  px(ctx, -25, -10, 20, 9, PAL.outline);
  px(ctx, -24, -9, 18, 7, PAL.gunDark);
  px(ctx, -23, -8, 16, 4, PAL.gunMid);
  px(ctx, -22, -8, 13, 2, PAL.gunLight);
  px(ctx, -20, -8, 6, 1, PAL.gunSpec);
  // Upper vent slits & iron sights
  px(ctx, -21, -7, 1, 2, PAL.outline);
  px(ctx, -18, -7, 1, 2, PAL.outline);
  px(ctx, -15, -7, 1, 2, PAL.outline);
  px(ctx, -24, -11, 3, 2, PAL.outline);
  px(ctx, -23, -10, 2, 1, PAL.gunLight);
  // Ejection port (flashes warm brass on recoil)
  px(ctx, -13, -7, 4, 2, recoil > 0.35 ? PAL.goldSpec : PAL.outline);
  // Heavy muzzle barrel & stabilizer
  px(ctx, -28, -9, 4, 5, PAL.outline);
  px(ctx, -27, -8, 3, 3, PAL.gunLight);
  px(ctx, -27, -7, 1, 1, PAL.outline); // bore hole
  // Lower forend shroud
  px(ctx, -24, -3, 14, 3, PAL.outline);
  px(ctx, -23, -2, 12, 1, PAL.gunMid);
  // Curved Bolter ammo magazine
  px(ctx, -19, -1, 5, 7, PAL.outline);
  px(ctx, -18, 0, 3, 5, PAL.gunMid);
  px(ctx, -17, 0, 2, 4, PAL.gunLight);

  // Blazing Pixel Muzzle Flash (when firing)
  if (muzzleFlash > 0.05) {
    const f = muzzleFlash;
    const len = Math.round(7 + f * 9);
    px(ctx, -28 - len, -9, len, 5, '#F97316');
    px(ctx, -28 - Math.round(len * 0.72), -11, Math.round(len * 0.55), 9, '#FACC15');
    px(ctx, -28 - Math.round(len * 0.48), -8, Math.round(len * 0.48), 3, '#FFFBEB');
    // Diagonal pixel sparks
    px(ctx, -31 - Math.round(len * 0.8), -12, 2, 2, '#FDE047');
    px(ctx, -30 - Math.round(len * 0.7), -2, 2, 2, '#FB923C');
  }

  ctx.restore(); // end gun arm rotation
  ctx.restore(); // end shoulder socket

  // --- 7. MkVII Aquila Power-Armor Helmet ---
  const headX = Math.round(headShake * 2.2) - Math.round(slump * 1.4);
  const headY = Math.round(slump * 2.6);
  ctx.save();
  ctx.translate(headX, headY);
  // Outer helmet silhouette
  px(ctx, -7, -47, 13, 11, PAL.outline);
  px(ctx, -6, -46, 11, 9, PAL.blueDark);
  // Rounded helmet dome & crown highlight
  px(ctx, -5, -46, 9, 4, PAL.blueMid);
  px(ctx, -4, -46, 6, 2, PAL.blueLight);
  px(ctx, -3, -46, 3, 1, PAL.blueSpec);
  // Frowning brow ridge
  px(ctx, -6, -43, 9, 2, PAL.outline);
  px(ctx, -5, -43, 7, 1, PAL.blueDark);
  // Glowing Crimson Visor Eyes (dim slightly when dejected)
  const eyeColor = slump > 0.45 ? '#DC2626' : PAL.visorGlow;
  px(ctx, -6, -41, 3, 2, PAL.visorDark);
  px(ctx, -5, -41, 2, 1, eyeColor);
  if (slump < 0.35) {
    px(ctx, -5, -41, 1, 1, PAL.visorHot);
  }
  px(ctx, -1, -41, 3, 2, PAL.visorDark);
  px(ctx, -1, -41, 2, 1, eyeColor);
  // Iconic MkVII Vader-style Vox Grille Respirator
  px(ctx, -7, -39, 10, 4, PAL.outline);
  px(ctx, -6, -39, 8, 3, PAL.blueMid);
  px(ctx, -5, -38, 1, 2, PAL.outline);
  px(ctx, -3, -38, 1, 2, PAL.outline);
  px(ctx, -1, -38, 1, 2, PAL.outline);
  px(ctx, 2, -41, 3, 4, PAL.blueDark); // ear pod
  px(ctx, 3, -40, 1, 2, PAL.blueLight);
  ctx.restore();

  // --- 8. Massive Foreground Left Pauldron & Armored Left Arm (Right side of screen) ---
  ctx.save();
  const armSwing = strideSin * 2.2 * (1 - slump * 0.4);
  ctx.translate(10, -35 + slump * 2.0);
  // Huge domed Space Marine Pauldron (signature 40K silhouette!)
  px(ctx, -4, -5, 14, 13, PAL.outline);
  px(ctx, -3, -4, 12, 11, PAL.blueDark);
  px(ctx, -2, -3, 10, 8, PAL.blueMid);
  px(ctx, -1, -3, 7, 4, PAL.blueLight);
  px(ctx, 0, -3, 4, 2, PAL.blueSpec);
  // Thick Gold Pauldron Trim (left curve + flared bottom rim)
  px(ctx, -4, -4, 3, 11, PAL.goldDark);
  px(ctx, -3, -4, 2, 10, PAL.goldMid);
  px(ctx, -3, -3, 1, 8, PAL.goldBright);
  px(ctx, -3, 5, 14, 3, PAL.outline);
  px(ctx, -3, 5, 13, 2, PAL.goldDark);
  px(ctx, -2, 5, 12, 1, PAL.goldBright);
  px(ctx, 8, 5, 3, 1, PAL.goldSpec);

  // Foreground hanging/swinging left arm & armored fist
  ctx.save();
  ctx.translate(3 + armSwing * 0.4, 8 + slump * 1.4);
  px(ctx, -4, 0, 8, 12, PAL.outline);
  px(ctx, -3, 1, 6, 10, PAL.blueDark);
  px(ctx, -2, 1, 4, 8, PAL.blueMid);
  px(ctx, -1, 1, 2, 5, PAL.blueLight);
  // Gold cuff rim
  px(ctx, -3, 9, 6, 2, PAL.goldMid);
  px(ctx, -2, 9, 4, 1, PAL.goldBright);
  // Gauntlet fist
  px(ctx, -4, 11, 8, 6, PAL.outline);
  px(ctx, -3, 12, 6, 4, PAL.blueDark);
  px(ctx, -2, 12, 4, 3, PAL.blueMid);
  // Knuckle grooves
  px(ctx, -2, 14, 1, 2, PAL.outline);
  px(ctx, 0, 14, 1, 2, PAL.outline);
  px(ctx, 2, 14, 1, 2, PAL.outline);
  ctx.restore();

  ctx.restore(); // end foreground pauldron
  ctx.restore(); // end torsoY
  ctx.restore(); // end marine root
}

/** Draw one heavy flared MkVII Space Marine leg + golden dome kneepad + sabaton boot */
function drawMarineLeg(
  ctx: CanvasRenderingContext2D,
  cx: number,
  liftY: number,
  isBackLeg: boolean
) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(liftY));

  // Upper thigh plate
  px(ctx, -4, -20, 9, 8, PAL.outline);
  px(ctx, -3, -19, 7, 6, PAL.blueDark);
  px(ctx, -2, -19, 5, 5, isBackLeg ? PAL.blueMid : PAL.blueLight);
  if (!isBackLeg) {
    px(ctx, -1, -18, 2, 3, PAL.blueSpec);
  }

  // Heavy flared lower greave
  px(ctx, -5, -13, 11, 11, PAL.outline);
  px(ctx, -4, -12, 9, 9, PAL.blueDark);
  px(ctx, -3, -12, 7, 8, PAL.blueMid);
  px(ctx, -2, -11, 4, 6, PAL.blueLight);
  px(ctx, -1, -10, 2, 3, PAL.blueSpec);

  // Side ankle stabilizer stud
  px(ctx, 4, -7, 3, 4, PAL.outline);
  px(ctx, 5, -6, 1, 2, PAL.blueLight);

  // Massive Sabaton Boot (wide planted Warhammer power-stance matching reference)
  if (isBackLeg) {
    px(ctx, -7, -4, 13, 4, PAL.outline);
    px(ctx, -6, -3, 11, 2, PAL.blueDark);
    px(ctx, -5, -3, 7, 1, PAL.blueMid);
    px(ctx, -4, -3, 3, 1, PAL.blueLight);
    px(ctx, -7, -1, 13, 1, PAL.jointMid);
  } else {
    px(ctx, -6, -4, 13, 4, PAL.outline);
    px(ctx, -5, -3, 11, 2, PAL.blueDark);
    px(ctx, -3, -3, 7, 1, PAL.blueMid);
    px(ctx, -1, -3, 4, 1, PAL.blueLight);
    px(ctx, -6, -1, 13, 1, PAL.jointMid);
  }

  // Iconic Golden Dome Kneepad
  px(ctx, -5, -15, 7, 7, PAL.outline);
  px(ctx, -4, -14, 5, 5, PAL.goldDark);
  px(ctx, -4, -14, 4, 4, PAL.goldMid);
  px(ctx, -3, -13, 3, 3, PAL.goldBright);
  px(ctx, -3, -13, 1, 1, PAL.goldSpec);

  ctx.restore();
}

/** Crisp pixel-art speech/emotion bubble above the Space Marine's helmet */
function drawPixelEmotionBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  mode: 'alert' | 'sigh',
  progress: number
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  const pop = Math.min(1, progress * 5);
  const fade = progress > 0.8 ? Math.max(0, 1 - (progress - 0.8) / 0.2) : 1;
  ctx.globalAlpha = pop * fade;
  ctx.scale(scale, scale);

  if (mode === 'alert') {
    // Crisp dark-crimson pixel alert plate with golden "!"
    px(ctx, -7, -13, 14, 11, PAL.outline);
    px(ctx, -6, -12, 12, 9, '#450A0A');
    px(ctx, -6, -12, 12, 1, '#F59E0B');
    px(ctx, -2, -2, 4, 2, PAL.outline);
    px(ctx, -1, -2, 2, 1, '#450A0A');
    // Pixel "!"
    px(ctx, -1, -10, 2, 4, '#FEF08A');
    px(ctx, -1, -5, 2, 1, '#FEF08A');
  } else {
    // Disappointed pixel "... " cloud + drooping blue sigh drop
    const bob = Math.sin(progress * Math.PI * 3) * 0.7;
    ctx.translate(0, bob);
    px(ctx, -10, -13, 20, 10, PAL.outline);
    px(ctx, -9, -12, 18, 8, '#1E1B2E');
    px(ctx, -9, -12, 18, 1, '#64748B');
    px(ctx, -2, -3, 4, 2, PAL.outline);
    px(ctx, -1, -3, 2, 1, '#1E1B2E');
    // Animated three dots "..."
    const dots = Math.min(3, Math.floor(progress * 6) + 1);
    for (let i = 0; i < dots; i++) {
      px(ctx, -6 + i * 5, -9, 2, 2, '#CBD5E1');
    }
    // Comedic pixel sweat/sigh drop beside helmet
    const dropY = Math.round(progress * 6);
    px(ctx, 9, -4 + dropY, 3, 4, PAL.outline);
    px(ctx, 10, -3 + dropY, 1, 2, '#7DD3FC');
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
      let lastTs = performance.now();

      // Choreography state
      let phase: MarinePhase = 'HIDDEN';
      let phaseTime = 0;
      // First cameo arrives fairly quickly (~3.4s after 40K corrupts) so player witnesses it naturally
      let nextSpawnDelay = 3.4;

      let marineX = 0;
      let marineY = 0;
      let standX = 0;
      let facing: -1 | 1 = -1;
      let walkCycle = 0;
      let walkBlend = 0;
      let aimAngle = -0.15;
      let recoil = 0;
      let muzzleFlash = 0;
      let slump = 0;
      let headShake = 0;
      let gunHang = 0;
      let breathTime = 0;
      let shotsFired = 0;
      let totalShotsPlanned = 12;
      let shotCooldown = 0;
      let lastFootstepHalf = 0;
      let sighPlayed = false;
      let barrelSmokeTimer = 0;

      const bolts: BoltProjectile[] = [];
      const casings: ShellCasing[] = [];
      const particles: PixelParticle[] = [];
      const rings: WarpDeflectRing[] = [];

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      };
      resize();
      window.addEventListener('resize', resize);

      const getStageGeometry = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const rect = targetRef.current?.getBoundingClientRect();
        const scale = vw < 640 ? 1.85 : vw < 1024 ? 2.15 : 2.45;

        if (rect && rect.width > 0) {
          const targetX = rect.left + rect.width * 0.52;
          const targetY = rect.top + rect.height * 0.52;
          // Stand to the right of "40K", slightly lower so he aims up-left cleanly at "40K"
          const preferredStandX = rect.right + (vw < 640 ? 44 : 118);
          const clampedStandX = Math.min(vw - (vw < 640 ? 46 : 84), Math.max(rect.right + 28, preferredStandX));
          const floorY = Math.min(vh - 90, rect.bottom + (vw < 640 ? 46 : 36));
          return { vw, vh, scale, targetX, targetY, standX: clampedStandX, floorY };
        }
        return {
          vw,
          vh,
          scale,
          targetX: vw * 0.64,
          targetY: vh * 0.36,
          standX: Math.min(vw - 80, vw * 0.8),
          floorY: vh * 0.44,
        };
      };

      const spawnDust = (x: number, y: number, count: number) => {
        for (let i = 0; i < count; i++) {
          particles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y - 2,
            vx: (Math.random() - 0.5) * 32,
            vy: -12 - Math.random() * 24,
            size: 2 + Math.floor(Math.random() * 2),
            color: Math.random() > 0.5 ? '#A89F91' : '#78716C',
            life: 0,
            maxLife: 0.32 + Math.random() * 0.24,
            gravity: 40,
          });
        }
      };

      const spawnWarpDeflectImpact = (ix: number, iy: number) => {
        // Purple/crimson Warp shield ring shrugging off the Bolter shell
        rings.push({
          x: ix,
          y: iy,
          radius: 4,
          maxRadius: 24 + Math.random() * 14,
          life: 0,
          maxLife: 0.28,
        });
        // Fiery Bolter explosion + mocking magenta Warp sparks
        const colors = ['#FFFBEB', '#FACC15', '#F97316', '#E879F9', '#F43F5E', '#A855F7'];
        for (let i = 0; i < 11; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 48 + Math.random() * 125;
          particles.push({
            x: ix + (Math.random() - 0.5) * 8,
            y: iy + (Math.random() - 0.5) * 8,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 20,
            size: i < 4 ? 3 : 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 0,
            maxLife: 0.22 + Math.random() * 0.28,
            gravity: 190,
          });
        }
      };

      const startCameo = () => {
        const g = getStageGeometry();
        phase = 'WALK_IN';
        phaseTime = 0;
        facing = -1;
        standX = g.standX;
        marineX = g.vw + 70;
        marineY = g.floorY;
        walkCycle = 0;
        walkBlend = 1;
        aimAngle = 0;
        recoil = 0;
        muzzleFlash = 0;
        slump = 0;
        headShake = 0;
        gunHang = 0;
        shotsFired = 0;
        totalShotsPlanned = 10 + Math.floor(Math.random() * 5); // 10..14 rapid Bolter rounds
        shotCooldown = 0.08;
        lastFootstepHalf = 0;
        sighPlayed = false;
      };

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        breathTime += dt;

        const g = getStageGeometry();
        ctx.clearRect(0, 0, g.vw, g.vh);

        // Keep vertical anchor synced cleanly on window resize
        if (phase !== 'HIDDEN') {
          marineY += (g.floorY - marineY) * Math.min(1, dt * 8);
          standX = g.standX;
        }

        // === STATE MACHINE ===
        if (phase === 'HIDDEN') {
          phaseTime += dt;
          if (phaseTime >= nextSpawnDelay) {
            startCameo();
          }
        } else if (phase === 'WALK_IN') {
          phaseTime += dt;
          const speed = g.vw < 640 ? 92 : 128;
          marineX -= speed * dt;
          walkCycle += dt * 7.8;
          walkBlend += (1 - walkBlend) * Math.min(1, dt * 10);
          aimAngle += (-0.08 - aimAngle) * Math.min(1, dt * 6);

          const halfStep = Math.floor(walkCycle / Math.PI);
          if (halfStep !== lastFootstepHalf) {
            lastFootstepHalf = halfStep;
            spawnDust(marineX, marineY, 3);
            audioEngine.playMarineFootstep(true);
          }

          if (marineX <= standX) {
            marineX = standX;
            phase = 'AIM';
            phaseTime = 0;
            spawnDust(marineX, marineY, 5);
            audioEngine.playMarineFootstep(false);
          }
        } else if (phase === 'AIM') {
          phaseTime += dt;
          walkBlend += (0 - walkBlend) * Math.min(1, dt * 12);
          // Smoothly raise Bolter toward "40K"
          const muzzleOriginX = marineX - 24 * g.scale;
          const muzzleOriginY = marineY - 34 * g.scale;
          const dx = muzzleOriginX - g.targetX;
          const dy = muzzleOriginY - g.targetY;
          const desiredAngle = Math.max(-0.38, Math.min(0.58, Math.atan2(dy, Math.max(40, dx))));
          aimAngle += (desiredAngle - aimAngle) * Math.min(1, dt * 11);

          if (phaseTime >= 0.62) {
            phase = 'SHOOT';
            phaseTime = 0;
            shotCooldown = 0.05;
          }
        } else if (phase === 'SHOOT') {
          phaseTime += dt;
          walkBlend += (0 - walkBlend) * Math.min(1, dt * 12);
          recoil = Math.max(0, recoil - dt * 7.5);
          muzzleFlash = Math.max(0, muzzleFlash - dt * 15);

          // Track exact target angle
          const shoulderX = marineX - 12 * g.scale;
          const shoulderY = marineY - 30 * g.scale;
          const dx = shoulderX - g.targetX;
          const dy = shoulderY - g.targetY;
          const desiredAngle = Math.max(-0.38, Math.min(0.58, Math.atan2(dy, Math.max(40, dx))));
          aimAngle += (desiredAngle - aimAngle) * Math.min(1, dt * 14);

          shotCooldown -= dt;
          if (shotCooldown <= 0 && shotsFired < totalShotsPlanned) {
            shotsFired++;
            // Brief natural pause mid-barrage (burst of 5 -> micro pause -> furious burst of rest!)
            shotCooldown = shotsFired === 5 ? 0.34 : 0.145 + Math.random() * 0.045;
            recoil = 1.0;
            muzzleFlash = 1.0;

            // Compute exact rotated muzzle world position from local (-28, -7)
            const cosA = Math.cos(aimAngle);
            const sinA = Math.sin(aimAngle);
            const mx = shoulderX + (-28 * cosA + 7 * sinA) * g.scale;
            const my = shoulderY + (-28 * sinA - 7 * cosA) * g.scale;

            const tx = g.targetX + (Math.random() - 0.5) * 44;
            const ty = g.targetY + (Math.random() - 0.5) * 26;
            const bdx = tx - mx;
            const bdy = ty - my;
            const len = Math.hypot(bdx, bdy) || 1;
            const boltSpeed = 980;

            bolts.push({
              x: mx,
              y: my,
              vx: (bdx / len) * boltSpeed,
              vy: (bdy / len) * boltSpeed,
              targetX: tx,
              targetY: ty,
              trail: [{ x: mx, y: my }],
              alive: true,
            });

            // Eject spinning brass shell casing from Bolter ejection port local (-12, -7)
            casings.push({
              x: shoulderX + (-12 * cosA + 7 * sinA) * g.scale,
              y: shoulderY + (-12 * sinA - 7 * cosA) * g.scale,
              vx: 42 + Math.random() * 48,
              vy: -95 - Math.random() * 55,
              rot: Math.random() * Math.PI,
              vrot: 10 + Math.random() * 12,
              life: 0,
              maxLife: 0.95,
              floorY: marineY - 2,
            });

            // Small gunsmoke puff at muzzle
            particles.push({
              x: mx,
              y: my,
              vx: -24 - Math.random() * 25,
              vy: -14 - Math.random() * 18,
              size: 3,
              color: 'rgba(203, 213, 225, 0.72)',
              life: 0,
              maxLife: 0.42,
              gravity: -18,
            });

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
          // Smoothly slump shoulders, droop helmet, and lower Bolter in utter defeat
          slump += (1 - slump) * Math.min(1, dt * 3.4);
          gunHang += (0.85 - gunHang) * Math.min(1, dt * 3.2);
          aimAngle += (0 - aimAngle) * Math.min(1, dt * 4);

          if (!sighPlayed && phaseTime >= 0.42) {
            sighPlayed = true;
            audioEngine.playMarineSigh();
          }

          // Slow disappointed head shake left-right between 0.55s and 1.85s
          if (phaseTime >= 0.55 && phaseTime <= 1.85) {
            const shakeT = (phaseTime - 0.55) / 1.3;
            headShake = Math.sin(shakeT * Math.PI * 3) * (1 - shakeT * 0.25);
          } else {
            headShake += (0 - headShake) * Math.min(1, dt * 8);
          }

          // Lazy wisp of smoke curling off overheated Bolter barrel
          barrelSmokeTimer -= dt;
          if (barrelSmokeTimer <= 0 && phaseTime < 1.9) {
            barrelSmokeTimer = 0.22;
            particles.push({
              x: marineX - 24 * g.scale,
              y: marineY - 22 * g.scale,
              vx: -6 + (Math.random() - 0.5) * 10,
              vy: -22 - Math.random() * 14,
              size: 3,
              color: 'rgba(148, 163, 184, 0.55)',
              life: 0,
              maxLife: 0.72,
              gravity: -10,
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
            facing = 1; // turn right to trudge back out
            phase = 'WALK_OUT';
            phaseTime = 0;
            lastFootstepHalf = Math.floor(walkCycle / Math.PI);
          }
        } else if (phase === 'WALK_OUT') {
          phaseTime += dt;
          // Slower, defeated heavy trudge away
          const speed = g.vw < 640 ? 64 : 84;
          marineX += speed * dt;
          walkCycle += dt * 5.2;
          walkBlend += (0.85 - walkBlend) * Math.min(1, dt * 8);
          slump = 0.92;
          gunHang = 1.0;

          const halfStep = Math.floor(walkCycle / Math.PI);
          if (halfStep !== lastFootstepHalf) {
            lastFootstepHalf = halfStep;
            spawnDust(marineX, marineY, 2);
            audioEngine.playMarineFootstep(true);
          }

          if (marineX > g.vw + 95) {
            phase = 'HIDDEN';
            phaseTime = 0;
            // Reappear periodically every 13–21 seconds
            nextSpawnDelay = 13 + Math.random() * 8;
          }
        }

        // === UPDATE & DRAW BOLT PROJECTILES ===
        for (let i = bolts.length - 1; i >= 0; i--) {
          const b = bolts[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 6) b.trail.shift();

          const reached = b.x <= b.targetX || b.x < -60 || b.x > g.vw + 60;
          if (reached) {
            spawnWarpDeflectImpact(b.targetX, b.targetY);
            bolts.splice(i, 1);
            continue;
          }

          // Draw pixel-crisp glowing Bolter tracer streak
          for (let t = 0; t < b.trail.length - 1; t++) {
            const p0 = b.trail[t];
            const ratio = (t + 1) / b.trail.length;
            ctx.fillStyle = `rgba(251, 146, 60, ${0.22 + ratio * 0.55})`;
            ctx.fillRect(Math.round(p0.x - 2), Math.round(p0.y - 1), 4, 3);
          }
          // Bolt rocket warhead
          ctx.fillStyle = '#F97316';
          ctx.fillRect(Math.round(b.x - 5), Math.round(b.y - 2), 10, 5);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(Math.round(b.x - 4), Math.round(b.y - 1), 7, 3);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 1), 3, 2);
        }

        // === UPDATE & DRAW WARP DEFLECTION RINGS ON "40K" ===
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
          ctx.globalAlpha = (1 - t) * 0.85;
          ctx.strokeStyle = t < 0.35 ? '#F5D0FE' : '#D946EF';
          ctx.lineWidth = Math.max(1.2, 3 * (1 - t));
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, rad * 0.65, rad, -0.22, 0, Math.PI * 2);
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
          c.vy += 420 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.rot += c.vrot * dt;
          if (c.y > c.floorY) {
            c.y = c.floorY;
            c.vy = -Math.abs(c.vy) * 0.35;
            c.vx *= 0.6;
            c.vrot *= 0.5;
          }
          const alpha = c.life > c.maxLife * 0.7 ? 1 - (c.life - c.maxLife * 0.7) / (c.maxLife * 0.3) : 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.translate(Math.round(c.x), Math.round(c.y));
          ctx.rotate(c.rot);
          ctx.fillStyle = PAL.outline;
          ctx.fillRect(-3, -2, 6, 4);
          ctx.fillStyle = '#FBBF24';
          ctx.fillRect(-2, -1, 4, 2);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(-2, -1, 2, 1);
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
            slump,
            headShake,
            gunHang,
            breathTime,
          });

          // Crisp pixel emotion bubbles during AIM ("!") and DEJECTED ("..." + sweat drop)
          if (phase === 'AIM') {
            drawPixelEmotionBubble(
              ctx,
              marineX - 2 * g.scale,
              marineY - 50 * g.scale,
              g.scale * 0.9,
              'alert',
              phaseTime / 0.62
            );
          } else if (phase === 'DEJECTED') {
            drawPixelEmotionBubble(
              ctx,
              marineX + 2 * g.scale,
              marineY - 48 * g.scale,
              g.scale * 0.9,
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
        className="pointer-events-none fixed inset-0 z-[12] [image-rendering:pixelated]"
      />
    );
  }
);
