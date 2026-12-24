import React, { useMemo } from 'react';
import {
  BOSS_H,
  BOSS_SPRITES_A,
  BOSS_W,
  type BossLorePalette,
  type BossPixelCode,
  type BossSpriteRecipe,
  createBossCanvas,
} from '../data/bossSpritesA';
import { BOSS_SPRITES_B } from '../data/bossSpritesB';

/* ============================================================================
 * 50 WARHAMMER 40,000 LORE-ACCURATE PIXEL-ART BOSS AVATARS (40x44 Crisp Canvas)
 *
 * - Each of the 50 bosses (#1..#50) is hand-crafted to match its exact 40K lore
 *   silhouette, faction heraldry, armor trim, and asymmetrical signature wargear.
 * - Automatic subtle 16-bit checkerboard shadow dithering & crisp 1px outer border.
 * - Pre-compiled horizontal run-length merged SVG <path> cache for 60fps.
 * ========================================================================== */

const ALL_BOSS_SPRITES: Record<string, BossSpriteRecipe> = {
  ...BOSS_SPRITES_A,
  ...BOSS_SPRITES_B,
};

interface CompiledPath {
  fill: string;
  d: string;
}

const BOSS_PATH_CACHE = new Map<string, CompiledPath[]>();

export function getAllBossSpriteIds(): string[] {
  return Object.keys(ALL_BOSS_SPRITES);
}

export function compileBossSprite(bossId: string): CompiledPath[] {
  const cached = BOSS_PATH_CACHE.get(bossId);
  if (cached) return cached;

  const recipe =
    ALL_BOSS_SPRITES[bossId] ?? ALL_BOSS_SPRITES.boss_50_abyss_emperor;
  const pal: BossLorePalette = recipe.palette;

  // 1. Render boss-specific full 40x44 lore portrait
  const raw = createBossCanvas();
  recipe.draw(raw);

  // 2. Subtle 16-bit dark-fantasy checkerboard dithering on shadow transition pixels
  const dithered: BossPixelCode[][] = raw.map((row) => [...row]);
  for (let y = 1; y < BOSS_H - 1; y++) {
    for (let x = 1; x < BOSS_W - 1; x++) {
      if (raw[y][x] === 'D' && (x + y) % 2 === 0) {
        const up = raw[y - 1][x];
        const dn = raw[y + 1][x];
        if (up === 'M' || dn === 'K' || up === 'L') {
          dithered[y][x] = 'K';
        }
      }
    }
  }

  // 3. Crisp 1px outer dark silhouette border ('O') around every opaque pixel
  const finalGrid: BossPixelCode[][] = dithered.map((row) => [...row]);
  for (let y = 0; y < BOSS_H; y++) {
    for (let x = 0; x < BOSS_W; x++) {
      if (dithered[y][x] !== '') continue;
      const touchesBody =
        (y > 0 && dithered[y - 1][x] !== '') ||
        (y < BOSS_H - 1 && dithered[y + 1][x] !== '') ||
        (x > 0 && dithered[y][x - 1] !== '') ||
        (x < BOSS_W - 1 && dithered[y][x + 1] !== '');
      if (touchesBody) {
        finalGrid[y][x] = 'O';
      }
    }
  }

  // 4. Horizontal run-length merge grouped by fill color for fast 60fps SVG rendering
  const pathPartsByFill = new Map<string, string[]>();
  for (let y = 0; y < BOSS_H; y++) {
    const row = finalGrid[y];
    let x = 0;
    while (x < BOSS_W) {
      const code = row[x];
      if (!code) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < BOSS_W && row[end] === code) {
        end++;
      }
      const fill = pal[code];
      const w = end - x;
      let parts = pathPartsByFill.get(fill);
      if (!parts) {
        parts = [];
        pathPartsByFill.set(fill, parts);
      }
      parts.push(`M${x} ${y}h${w}v1h-${w}z`);
      x = end;
    }
  }

  const paths: CompiledPath[] = [];
  pathPartsByFill.forEach((parts, fill) => {
    paths.push({ fill, d: parts.join('') });
  });

  BOSS_PATH_CACHE.set(bossId, paths);
  return paths;
}

export interface BossPixelAvatarProps {
  bossId: string;
  accentHex?: string;
  sizeClass?: string;
  framed?: boolean;
  animated?: boolean;
  glow?: boolean;
  label?: string;
}

export const BossPixelAvatar: React.FC<BossPixelAvatarProps> = React.memo(({
  bossId,
  accentHex = '#F43F5E',
  sizeClass = 'h-12 w-12',
  framed = false,
  animated = false,
  glow = false,
  label,
}) => {
  const paths = useMemo(() => compileBossSprite(bossId), [bossId]);

  const svg = (
    <svg
      viewBox={`0 0 ${BOSS_W} ${BOSS_H}`}
      className={framed ? 'h-full w-full' : sizeClass}
      shapeRendering="crispEdges"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        imageRendering: 'pixelated',
        filter: glow ? `drop-shadow(0 0 8px ${accentHex}66)` : undefined,
      }}
    >
      {paths.map((p, idx) => (
        <path key={idx} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );

  if (!framed) return svg;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border bg-[#0A0814] p-1.5 shrink-0 ${sizeClass} ${
        animated ? 'animate-boss-pixel-float' : ''
      }`}
      style={{
        borderColor: `${accentHex}88`,
        boxShadow: `inset 0 0 18px ${accentHex}26, 0 0 16px ${accentHex}28`,
        backgroundImage: `radial-gradient(circle at 50% 42%, ${accentHex}22 0%, #0A0814 72%)`,
      }}
    >
      {svg}
    </div>
  );
});

BossPixelAvatar.displayName = 'BossPixelAvatar';
