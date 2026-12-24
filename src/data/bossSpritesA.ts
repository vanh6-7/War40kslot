/* ============================================================================
 * WARHAMMER 40,000 LORE BOSS SPRITES — PART A (Bosses #1..#25)
 * Full 40x44 pixel canvas supporting both crisp symmetrical silhouettes and
 * asymmetrical iconic 40K wargear (bionics, weapons, familiars, banners).
 * ========================================================================== */

export const BOSS_W = 40;
export const BOSS_H = 44;

export interface BossLorePalette {
  O: string; // Crisp 1px outer border
  K: string; // Deepest void / armor core
  D: string; // Dark armor / chitin / cloth
  M: string; // Mid armor / chitin / cloth
  L: string; // Light armor highlight
  S: string; // Metal / bone shadow
  B: string; // Bright steel / ivory / silver
  W: string; // Pure specular white
  A: string; // Dark trim / brass / blood base
  F: string; // Primary accent / energy / gold / crimson
  H: string; // Bright accent highlight
  G: string; // White-hot eye / optic / warp spark
  P: string; // Pale flesh / bone-skull / Ork highlight
  Q: string; // Flesh shadow / Ork moss / secondary contrast
}

export type BossPixelCode = '' | keyof BossLorePalette;
export type BossCanvas = BossPixelCode[][];

export interface BossSpriteRecipe {
  palette: BossLorePalette;
  draw: (g: BossCanvas) => void;
}

/* ── Palettes tailored per 40K faction & character ── */
export const LORE_PALETTES = {
  drukhari: {
    O: '#05030B', K: '#0D061A', D: '#1E1138', M: '#371E61', L: '#5B3699',
    S: '#5A5573', B: '#A9A4C4', W: '#F3F4F6',
    A: '#0F5132', F: '#10B981', H: '#F59E0B', G: '#6EE7B7',
    P: '#CBD5E1', Q: '#64748B',
  },
  ironWarriors: {
    O: '#05060A', K: '#0E1118', D: '#222938', M: '#3B465E', L: '#60708F',
    S: '#64748B', B: '#CBD5E1', W: '#F8FAFC',
    A: '#78350F', F: '#F59E0B', H: '#FACC15', G: '#FB923C',
    P: '#D6D3D1', Q: '#78716C',
  },
  nurgle: {
    O: '#040804', K: '#0B140A', D: '#1E3016', M: '#365314', L: '#4D7C0F',
    S: '#6E5A3E', B: '#D6C79C', W: '#FEF3C7',
    A: '#5C3A16', F: '#84CC16', H: '#BEF264', G: '#FDE047',
    P: '#A3B18A', Q: '#4A5D3B',
  },
  genestealer: {
    O: '#05030D', K: '#110824', D: '#27144D', M: '#4C1D95', L: '#7C3AED',
    S: '#6D688A', B: '#D8D4F2', W: '#F5F3FF',
    A: '#14532D', F: '#22C55E', H: '#A78BFA', G: '#86EFAC',
    P: '#C4B5FD', Q: '#6D28D9',
  },
  ork: {
    O: '#060705', K: '#121310', D: '#292924', M: '#44443B', L: '#6B6B5E',
    S: '#64748B', B: '#CBD5E1', W: '#F8FAFC',
    A: '#7F1D1D', F: '#EF4444', H: '#FBBF24', G: '#FEF08A',
    P: '#4ADE80', Q: '#15803D',
  },
  tyranidLeviathan: {
    O: '#07030E', K: '#160926', D: '#3B0764', M: '#6B21A8', L: '#A855F7',
    S: '#A89F8D', B: '#EFE7D4', W: '#FFFBEB',
    A: '#881337', F: '#E11D48', H: '#FB7185', G: '#FDE047',
    P: '#F5ECD7', Q: '#B5A68E',
  },
  wordBearers: {
    O: '#080205', K: '#1A060B', D: '#450A0A', M: '#7F1D1D', L: '#B91C1C',
    S: '#64748B', B: '#CBD5E1', W: '#F8FAFC',
    A: '#78350F', F: '#F43F5E', H: '#FBBF24', G: '#FEF08A',
    P: '#D6D3D1', Q: '#78716C',
  },
  necronGold: {
    O: '#040706', K: '#0D1412', D: '#1E292B', M: '#33414A', L: '#526573',
    S: '#64748B', B: '#CBD5E1', W: '#F8FAFC',
    A: '#854D0E', F: '#EAB308', H: '#FEF08A', G: '#22C55E',
    P: '#94A3B8', Q: '#15803D',
  },
  alphaLegion: {
    O: '#03080B', K: '#081821', D: '#0F3640', M: '#115E59', L: '#14B8A6',
    S: '#475569', B: '#94A3B8', W: '#E2E8F0',
    A: '#1E3A8A', F: '#2DD4BF', H: '#38BDF8', G: '#EF4444',
    P: '#5EEAD4', Q: '#0F766E',
  },
  khorne: {
    O: '#080203', K: '#1A0507', D: '#450A0A', M: '#881313', L: '#DC2626',
    S: '#57534E', B: '#D6D3D1', W: '#FEF2F2',
    A: '#92400E', F: '#F97316', H: '#FBBF24', G: '#FEF08A',
    P: '#E5A89C', Q: '#993D3D',
  },
  voidDragon: {
    O: '#04060A', K: '#0C121D', D: '#1E293B', M: '#475569', L: '#94A3B8',
    S: '#64748B', B: '#E2E8F0', W: '#FFFFFF',
    A: '#9A3412', F: '#F97316', H: '#38BDF8', G: '#FEF08A',
    P: '#CBD5E1', Q: '#0284C7',
  },
  haemonculus: {
    O: '#07040B', K: '#140A1E', D: '#2E1065', M: '#581C87', L: '#7E22CE',
    S: '#64748B', B: '#CBD5E1', W: '#F8FAFC',
    A: '#14532D', F: '#22C55E', H: '#F43F5E', G: '#BEF264',
    P: '#E2D9C8', Q: '#9A8C7A',
  },
  necronOrikan: {
    O: '#03060C', K: '#091124', D: '#172542', M: '#2B3F66', L: '#476599',
    S: '#64748B', B: '#CBD5E1', W: '#F0F9FF',
    A: '#92400E', F: '#38BDF8', H: '#FBBF24', G: '#E0F2FE',
    P: '#94A3B8', Q: '#0284C7',
  },
  blackstone: {
    O: '#03020A', K: '#09061A', D: '#1A143B', M: '#312E81', L: '#4F46E5',
    S: '#475569', B: '#A5B4FC', W: '#EEF2FF',
    A: '#881337', F: '#818CF8', H: '#F43F5E', G: '#FFFFFF',
    P: '#C7D2FE', Q: '#4338CA',
  },
  thousandSons: {
    O: '#04060D', K: '#0B132B', D: '#1E3A8A', M: '#1D4ED8', L: '#38BDF8',
    S: '#92400E', B: '#FBBF24', W: '#FEF9C3',
    A: '#9D174D', F: '#F59E0B', H: '#EC4899', G: '#FDE047',
    P: '#991B1B', Q: '#7F1D1D',
  },
  shadowWarp: {
    O: '#020107', K: '#08031A', D: '#1B0B42', M: '#3B1278', L: '#6366F1',
    S: '#4C1D95', B: '#C4B5FD', W: '#F5F3FF',
    A: '#701A75', F: '#A855F7', H: '#F0ABFC', G: '#E0E7FF',
    P: '#818CF8', Q: '#312E81',
  },
  emperorsChildren: {
    O: '#08020A', K: '#1A061E', D: '#4A044E', M: '#831843', L: '#BE185D',
    S: '#785A28', B: '#FBBF24', W: '#FEF9C3',
    A: '#701A75', F: '#EC4899', H: '#FDE047', G: '#FBCFE8',
    P: '#E2E8F0', Q: '#94A3B8',
  },
  vashtorr: {
    O: '#070505', K: '#141110', D: '#292524', M: '#44403C', L: '#78716C',
    S: '#713F12', B: '#D97706', W: '#FEF3C7',
    A: '#7C2D12', F: '#FB923C', H: '#FACC15', G: '#FEF08A',
    P: '#B8A89A', Q: '#786258',
  },
  tzeentch: {
    O: '#03050C', K: '#0A1026', D: '#172554', M: '#1D4ED8', L: '#38BDF8',
    S: '#6D28D9', B: '#C4B5FD', W: '#F0F9FF',
    A: '#92400E', F: '#A855F7', H: '#FBBF24', G: '#FEF08A',
    P: '#67E8F9', Q: '#7E22CE',
  },
  belakor: {
    O: '#020204', K: '#09090D', D: '#18181B', M: '#27272A', L: '#3F3F46',
    S: '#52525B', B: '#D4D4D8', W: '#FAFAFA',
    A: '#881337', F: '#F43F5E', H: '#FDA4AF', G: '#FFE4E6',
    P: '#A1A1AA', Q: '#52525B',
  },
  tauFarsight: {
    O: '#080304', K: '#180809', D: '#450A0A', M: '#991B1B', L: '#DC2626',
    S: '#475569', B: '#E2E8F0', W: '#FFFFFF',
    A: '#92400E', F: '#FACC15', H: '#38BDF8', G: '#E0F2FE',
    P: '#CBD5E1', Q: '#64748B',
  },
  maulerfiend: {
    O: '#040609', K: '#0F141C', D: '#1E293B', M: '#334155', L: '#64748B',
    S: '#78350F', B: '#D97706', W: '#FEF3C7',
    A: '#9A3412', F: '#06B6D4', H: '#F97316', G: '#E0F2FE',
    P: '#94A3B8', Q: '#B91C1C',
  },
  nightbringer: {
    O: '#020408', K: '#070E17', D: '#0F1E2E', M: '#1E3A52', L: '#335E7A',
    S: '#475569', B: '#CBD5E1', W: '#F0FDFA',
    A: '#0F766E', F: '#2DD4BF', H: '#99F6E4', G: '#FFFFFF',
    P: '#5EEAD4', Q: '#115E59',
  },
  chaosUndivided: {
    O: '#040208', K: '#0E0717', D: '#221433', M: '#3B2359', L: '#6B21A8',
    S: '#78350F', B: '#FBBF24', W: '#FFFFFF',
    A: '#991B1B', F: '#EF4444', H: '#22C55E', G: '#38BDF8',
    P: '#EC4899', Q: '#A855F7',
  },
  abaddon: {
    O: '#030306', K: '#0A0A10', D: '#181822', M: '#272736', L: '#3F3F54',
    S: '#78350F', B: '#F59E0B', W: '#FEF9C3',
    A: '#7F1D1D', F: '#DC2626', H: '#FBBF24', G: '#FEF08A',
    P: '#D6D3D1', Q: '#78716C',
  },
} satisfies Record<string, BossLorePalette>;

/* ── Canvas Drawing Primitives ── */
export function createBossCanvas(): BossCanvas {
  return Array.from({ length: BOSS_H }, () => Array<BossPixelCode>(BOSS_W).fill(''));
}

export function px(g: BossCanvas, x: number, y: number, c: BossPixelCode) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 1 || ix >= BOSS_W - 1 || iy < 1 || iy >= BOSS_H - 1) return;
  g[iy][ix] = c;
}

export function spx(g: BossCanvas, x: number, y: number, c: BossPixelCode) {
  px(g, x, y, c);
  px(g, BOSS_W - 1 - x, y, c);
}

export function hline(g: BossCanvas, x0: number, x1: number, y: number, c: BossPixelCode) {
  const a = Math.min(Math.round(x0), Math.round(x1));
  const b = Math.max(Math.round(x0), Math.round(x1));
  for (let x = a; x <= b; x++) px(g, x, y, c);
}

export function shline(g: BossCanvas, x0: number, x1: number, y: number, c: BossPixelCode) {
  hline(g, x0, x1, y, c);
  hline(g, BOSS_W - 1 - x1, BOSS_W - 1 - x0, y, c);
}

export function vline(g: BossCanvas, x: number, y0: number, y1: number, c: BossPixelCode) {
  const a = Math.min(Math.round(y0), Math.round(y1));
  const b = Math.max(Math.round(y0), Math.round(y1));
  for (let y = a; y <= b; y++) px(g, x, y, c);
}

export function svline(g: BossCanvas, x: number, y0: number, y1: number, c: BossPixelCode) {
  vline(g, x, y0, y1, c);
  vline(g, BOSS_W - 1 - x, y0, y1, c);
}

export function rect(g: BossCanvas, x0: number, y0: number, x1: number, y1: number, c: BossPixelCode) {
  const ya = Math.min(Math.round(y0), Math.round(y1));
  const yb = Math.max(Math.round(y0), Math.round(y1));
  for (let y = ya; y <= yb; y++) hline(g, x0, x1, y, c);
}

export function srect(g: BossCanvas, x0: number, y0: number, x1: number, y1: number, c: BossPixelCode) {
  rect(g, x0, y0, x1, y1, c);
  rect(g, BOSS_W - 1 - x1, y0, BOSS_W - 1 - x0, y1, c);
}

export function line(
  g: BossCanvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  c: BossPixelCode,
  thick = 1,
) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    px(g, x, y, c);
    if (thick >= 2) px(g, x + 1, y, c);
    if (thick >= 3) px(g, x, y + 1, c);
  }
}

export function sline(
  g: BossCanvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  c: BossPixelCode,
  thick = 1,
) {
  line(g, x0, y0, x1, y1, c, thick);
  line(g, BOSS_W - 1 - x0, y0, BOSS_W - 1 - x1, y1, c, thick);
}

export function ellipse(
  g: BossCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  c: BossPixelCode,
) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1.0) px(g, x, y, c);
    }
  }
}

export function sellipse(
  g: BossCanvas,
  cxLeft: number,
  cy: number,
  rx: number,
  ry: number,
  c: BossPixelCode,
) {
  ellipse(g, cxLeft, cy, rx, ry, c);
  ellipse(g, BOSS_W - 1 - cxLeft, cy, rx, ry, c);
}

/* ── Reusable Warhammer 40K Lore Building Blocks ── */
export function drawPauldrons(
  g: BossCanvas,
  yTop: number,
  trim: BossPixelCode = 'B',
  plate: BossPixelCode = 'D',
  hi: BossPixelCode = 'M',
  spiked = false,
) {
  // Huge curved Space Marine / Chaos pauldrons (x: 3..13 & 26..36)
  for (let dy = 0; dy <= 11; dy++) {
    const y = yTop + dy;
    const xOut = dy < 3 ? 6 - dy : dy > 8 ? 3 + (dy - 8) : 3;
    const xIn = dy < 2 ? 12 + dy : 14;
    shline(g, xOut, xIn, y, dy < 4 ? hi : plate);
    // Bold raised metallic trim
    if (dy <= 1 || dy >= 10) {
      shline(g, xOut, xIn, y, trim);
    } else {
      spx(g, xOut, y, trim);
      spx(g, xOut + 1, y, trim);
    }
  }
  if (spiked) {
    // Chaos trophy spikes bursting from pauldrons
    sline(g, 6, yTop, 3, yTop - 6, 'S', 1);
    spx(g, 3, yTop - 6, 'B');
    sline(g, 10, yTop, 8, yTop - 5, 'S', 1);
    spx(g, 8, yTop - 5, 'B');
  }
}

export function drawMarineChest(
  g: BossCanvas,
  yTop: number,
  plate: BossPixelCode = 'D',
  shade: BossPixelCode = 'K',
  trim: BossPixelCode = 'B',
) {
  for (let y = yTop; y <= 41; y++) {
    const t = y - yTop;
    const halfSpan = t > 11 ? 9 : t > 6 ? 11 : 10;
    shline(g, 20 - halfSpan, 19, y, t % 5 === 0 ? shade : plate);
  }
  // Ribbed abdominal plates & belt
  shline(g, 13, 19, 36, shade);
  shline(g, 12, 19, 38, trim);
  shline(g, 13, 19, 39, 'A');
  // Gorget collar
  shline(g, 14, 19, yTop, trim);
  shline(g, 15, 19, yTop + 1, shade);
}

export function drawMiniSkull(
  g: BossCanvas,
  cx: number,
  cy: number,
  bone: BossPixelCode = 'B',
  eye: BossPixelCode = 'K',
) {
  hline(g, cx - 1, cx + 1, cy - 1, bone);
  hline(g, cx - 2, cx + 2, cy, bone);
  hline(g, cx - 1, cx + 1, cy + 1, bone);
  px(g, cx - 1, cy, eye);
  px(g, cx + 1, cy, eye);
  px(g, cx, cy + 2, bone);
}

export function drawChaosStar(
  g: BossCanvas,
  cx: number,
  cy: number,
  r: number,
  core: BossPixelCode,
  ray: BossPixelCode,
) {
  vline(g, cx, cy - r, cy + r, ray);
  hline(g, cx - r, cx + r, cy, ray);
  line(g, cx - Math.round(r * 0.72), cy - Math.round(r * 0.72), cx + Math.round(r * 0.72), cy + Math.round(r * 0.72), ray);
  line(g, cx - Math.round(r * 0.72), cy + Math.round(r * 0.72), cx + Math.round(r * 0.72), cy - Math.round(r * 0.72), ray);
  ellipse(g, cx, cy, 1.5, 1.5, core);
}

/* ============================================================================
 * BOSSES #1..#25
 * ========================================================================== */
export const BOSS_SPRITES_A: Record<string, BossSpriteRecipe> = {
  // 1. Thủ Lĩnh Cướp Bóc Drukhari — Archon of the Kabal (tall bladed helm, trophy rack, agoniser)
  boss_01_tax_warden: {
    palette: LORE_PALETTES.drukhari,
    draw(g) {
      // Back trophy rack spikes + impaled skulls
      sline(g, 13, 21, 7, 6, 'S', 1);
      sline(g, 11, 22, 4, 12, 'S', 1);
      drawMiniSkull(g, 7, 5, 'P', 'K');
      drawMiniSkull(g, 4, 11, 'P', 'K');
      // High jagged Kabalite collar & segmented spiked pauldrons
      drawPauldrons(g, 24, 'B', 'D', 'M', true);
      drawMarineChest(g, 24, 'D', 'K', 'H');
      shline(g, 12, 19, 25, 'M');
      svline(g, 12, 17, 25, 'L');
      // Tall swept-back pointed Archon helmet crest
      ellipse(g, 19.5, 15, 5.2, 6.2, 'D');
      svline(g, 15, 4, 14, 'M');
      sline(g, 15, 4, 18, 12, 'L', 1);
      spx(g, 15, 3, 'B');
      vline(g, 19, 6, 13, 'H');
      vline(g, 20, 6, 13, 'H');
      // Menacing venomous visor slit & respirator teeth
      sline(g, 16, 15, 18, 16, 'F', 1);
      spx(g, 17, 15, 'G');
      shline(g, 17, 19, 19, 'S');
      shline(g, 18, 19, 20, 'B');
      // Right-hand glowing Soul-trap crystal & left Huskblade tip
      ellipse(g, 33, 35, 2.2, 2.5, 'F');
      px(g, 33, 35, 'G');
      line(g, 6, 39, 9, 27, 'B', 1);
      px(g, 9, 26, 'F');
    },
  },

  // 2. Bạo Chúa Sắt Iron Warriors — Warsmith (MK III helm, horns, hazard stripes)
  boss_02_rust_locksmith: {
    palette: LORE_PALETTES.ironWarriors,
    draw(g) {
      // Heavy Iron Warriors servo-arm rising over left shoulder
      line(g, 9, 21, 5, 10, 'S', 2);
      line(g, 5, 10, 10, 6, 'B', 1);
      px(g, 11, 7, 'F');
      drawPauldrons(g, 22, 'B', 'D', 'M', false);
      // Unmistakable Iron Warriors Hazard Stripes on both pauldrons!
      for (let i = 0; i < 4; i++) {
        sline(g, 5 + i * 2, 25, 4 + i * 2, 31, i % 2 === 0 ? 'H' : 'K', 1);
      }
      drawMarineChest(g, 23, 'D', 'K', 'B');
      // Skull-iron cog buckle
      ellipse(g, 19.5, 31, 3, 3, 'S');
      drawMiniSkull(g, 19, 31, 'B', 'G');
      // Sweeping Chaos bull-horns from MK III Iron Helm
      sline(g, 14, 13, 8, 7, 'S', 2);
      sline(g, 8, 7, 10, 3, 'B', 1);
      ellipse(g, 19.5, 15, 5.8, 6.2, 'M');
      rect(g, 16, 17, 23, 21, 'S');
      // Vertical MK III grille slots & glowing furnace slit eyes
      for (let x = 16; x <= 23; x += 2) vline(g, x, 18, 21, 'K');
      shline(g, 16, 18, 15, 'G');
      px(g, 17, 15, 'H');
    },
  },

  // 3. Dịch Hạch Quân Nurgle — Plague Marine (1 asymmetric giant horn, triple fly-eye, belly maw)
  boss_03_blight_orchardist: {
    palette: LORE_PALETTES.nurgle,
    draw(g) {
      // Back blight power-pack spewing toxic fumes
      srect(g, 11, 14, 14, 21, 'D');
      px(g, 11, 11, 'F'); px(g, 10, 9, 'H');
      px(g, 29, 10, 'F'); px(g, 30, 8, 'H');
      drawPauldrons(g, 22, 'A', 'D', 'M', false);
      // Bloated cracked chest with exposed grinning Nurgle belly-maw!
      drawMarineChest(g, 23, 'M', 'D', 'A');
      ellipse(g, 19.5, 33, 5.5, 4.2, 'K');
      for (let x = 15; x <= 24; x += 2) {
        px(g, x, 30, 'B');
        px(g, x + 1, 36, 'B');
      }
      hline(g, 16, 23, 33, 'F');
      // Left shoulder rusty bell / plague vial
      rect(g, 5, 25, 8, 30, 'F');
      px(g, 6, 27, 'H');
      // Bulbous Plague Marine helmet + ONE giant asymmetrical horn sprouting right-top!
      ellipse(g, 19.5, 15, 6.2, 6.4, 'M');
      line(g, 23, 11, 29, 5, 'S', 2);
      line(g, 29, 5, 32, 2, 'B', 1);
      // Iconic 3-eye Nurgle fly-visor cluster
      px(g, 17, 14, 'G'); px(g, 22, 14, 'G'); px(g, 19, 12, 'H'); px(g, 20, 12, 'H');
      // Tube rebreather mask
      rect(g, 17, 17, 22, 21, 'A');
      hline(g, 18, 21, 19, 'S');
    },
  },

  // 4. Ký Sinh Genestealer Patriarch — Swollen ridged psychic cranium & 4 rending arms
  boss_04_luck_leech: {
    palette: LORE_PALETTES.genestealer,
    draw(g) {
      // Twin dorsal spore-chimneys & 4 rending arms!
      sline(g, 12, 23, 4, 15, 'M', 2);
      sline(g, 4, 15, 3, 21, 'B', 1); // Upper rending claws
      sline(g, 11, 29, 3, 34, 'D', 2);
      sline(g, 3, 34, 6, 40, 'B', 1); // Lower rending claws
      // Armored Tyranid ribcage
      ellipse(g, 19.5, 29, 7.5, 9.0, 'D');
      for (let y = 24; y <= 36; y += 3) shline(g, 14, 19, y, 'M');
      // Massive pulsing psychic Genestealer cranium
      ellipse(g, 19.5, 12, 8.2, 7.8, 'L');
      ellipse(g, 19.5, 10, 6.0, 5.2, 'P');
      for (let y = 6; y <= 13; y += 2) shline(g, 14, 19, y, 'M');
      // Psychic glowing brain fissure
      vline(g, 19, 6, 12, 'F');
      px(g, 20, 8, 'G');
      // Snarling fanged alien face
      ellipse(g, 19.5, 18, 4.8, 3.8, 'K');
      sline(g, 16, 16, 18, 17, 'G', 1);
      for (let x = 16; x <= 23; x += 2) px(g, x, 19, 'W');
    },
  },

  // 5. Tướng Cướp Ork Freebooterz — Pirate Kaptin with tricorn hat, bionic eye & giant tusks
  boss_05_drought_broker: {
    palette: LORE_PALETTES.ork,
    draw(g) {
      // Pirate greatcoat collar + Ork skull-and-cutlass pauldrons
      drawPauldrons(g, 24, 'H', 'A', 'M', false);
      drawMarineChest(g, 25, 'D', 'K', 'H');
      // Bandolier of huge Ork shells across chest
      line(g, 12, 26, 28, 39, 'S', 2);
      for (let i = 0; i < 5; i++) {
        px(g, 13 + i * 3, 27 + i * 2, 'H');
      }
      // Broad muscular green Ork face & iron gob jaw
      ellipse(g, 19.5, 17, 7.2, 6.5, 'P');
      ellipse(g, 19.5, 15, 6.0, 4.5, 'Q');
      // Iconic Pirate Tricorn Hat with Ork skull glyph!
      hline(g, 8, 31, 11, 'K');
      hline(g, 10, 29, 9, 'D');
      hline(g, 11, 28, 10, 'D');
      hline(g, 13, 26, 7, 'K');
      hline(g, 13, 26, 8, 'D');
      drawMiniSkull(g, 19, 8, 'W', 'F');
      px(g, 30, 8, 'F'); px(g, 31, 7, 'H'); // Red pirate feather plume!
      // Left glowing red bionic targeting eye + right furious Ork eye
      rect(g, 14, 14, 17, 16, 'S');
      px(g, 15, 15, 'F'); px(g, 16, 15, 'G');
      px(g, 23, 15, 'F');
      // Massive jutting iron jaw + giant curved white Ork tusks!
      rect(g, 14, 19, 25, 22, 'S');
      hline(g, 15, 24, 20, 'K');
      vline(g, 15, 18, 21, 'W');
      vline(g, 24, 18, 21, 'W');
      px(g, 18, 20, 'B'); px(g, 21, 20, 'B');
    },
  },

  // 6. Pháo Thủ Pháo Đài Perturabo — Bare-headed Primarch w/ 3 cortex-cables & shoulder cannons
  boss_06_iron_locksmith: {
    palette: LORE_PALETTES.ironWarriors,
    draw(g) {
      // Twin massive shoulder-mounted siege cannons on Logos armor
      srect(g, 5, 12, 9, 22, 'S');
      srect(g, 6, 10, 8, 12, 'B');
      spx(g, 7, 9, 'G');
      drawPauldrons(g, 22, 'B', 'D', 'M', false);
      sline(g, 4, 25, 8, 29, 'H', 1);
      sline(g, 4, 29, 8, 33, 'H', 1);
      drawMarineChest(g, 22, 'D', 'K', 'B');
      // High Iron Terminator hood framing grim bare Primarch head
      shline(g, 12, 19, 8, 'S');
      svline(g, 12, 9, 21, 'M');
      ellipse(g, 19.5, 15, 5.2, 6.2, 'P');
      // Metallic cortex-cables plugging directly into Perturabo's skull!
      sline(g, 14, 11, 17, 13, 'S', 1);
      vline(g, 19, 9, 12, 'S');
      px(g, 19, 12, 'F');
      // Stern furrowed brow & glowing tactical cyber-optics
      hline(g, 16, 23, 14, 'Q');
      px(g, 17, 15, 'G'); px(g, 22, 15, 'G');
      hline(g, 18, 21, 18, 'Q');
    },
  },

  // 7. Bạo Long Tyranid Carnifex — Hulking armored dome crest & giant scything talons
  boss_07_pattern_devourer: {
    palette: LORE_PALETTES.tyranidLeviathan,
    draw(g) {
      // Giant sweeping scything talons on both flanks!
      sline(g, 10, 25, 3, 16, 'M', 2);
      sline(g, 3, 16, 4, 34, 'B', 2);
      sline(g, 4, 34, 9, 41, 'W', 1);
      // Heavy domed Leviathan carapace shell hunched over head
      ellipse(g, 19.5, 14, 11.0, 9.0, 'M');
      ellipse(g, 19.5, 13, 8.5, 6.5, 'D');
      // Segmented purple carapace ridges + dorsal chimney vents
      svline(g, 13, 6, 11, 'K');
      spx(g, 13, 5, 'L');
      for (let y = 8; y <= 18; y += 3) shline(g, 12, 19, y, 'L');
      // Armored rib-thorax
      ellipse(g, 19.5, 29, 8.0, 9.0, 'P');
      shline(g, 14, 19, 27, 'Q');
      shline(g, 15, 19, 31, 'Q');
      // Low crouched snarling skull & blazing bio-plasma mouth!
      ellipse(g, 19.5, 21, 5.5, 4.5, 'P');
      ellipse(g, 19.5, 23, 3.2, 2.2, 'F');
      px(g, 19, 23, 'G'); px(g, 20, 23, 'G');
      spx(g, 16, 20, 'G');
      for (let x = 16; x <= 23; x += 2) px(g, x, 24, 'W');
    },
  },

  // 8. Tà Giáo Sĩ Word Bearers — Dark Apostle (Skull mask, Chaos Star halo, Crozius)
  boss_08_six_whisperer: {
    palette: LORE_PALETTES.wordBearers,
    draw(g) {
      // Blazing 8-pointed Chaos Star halo crowning his head!
      drawChaosStar(g, 19, 7, 5, 'G', 'H');
      drawPauldrons(g, 22, 'B', 'D', 'M', true);
      drawMarineChest(g, 22, 'M', 'D', 'B');
      // Unholy parchment Colchisian seals hanging down chest
      vline(g, 16, 25, 37, 'P');
      vline(g, 23, 25, 36, 'P');
      px(g, 16, 24, 'F'); px(g, 23, 24, 'F');
      // Left-side Crozius Arcanum Chaos mace!
      vline(g, 5, 10, 39, 'S');
      drawChaosStar(g, 5, 9, 3, 'G', 'H');
      // Horned Chaplin Skull-Helm
      ellipse(g, 19.5, 15, 5.0, 5.8, 'P');
      sline(g, 15, 12, 11, 7, 'S', 1);
      spx(g, 11, 6, 'B');
      spx(g, 17, 15, 'F'); spx(g, 17, 15, 'G');
      hline(g, 17, 22, 18, 'K');
      for (let x = 17; x <= 22; x += 2) px(g, x, 19, 'W');
    },
  },

  // 9. Trazyn Kẻ Sưu Tầm — Necron Overlord w/ Nemes crown, monocle & Empathic Obliterator
  boss_09_gilded_auditor: {
    palette: LORE_PALETTES.necronGold,
    draw(g) {
      // Tall Necron royal cloak mantle & Triarch ribs
      for (let y = 14; y <= 40; y++) {
        const w = Math.min(13, 6 + Math.floor((y - 14) * 0.35));
        shline(g, 19 - w, 19, y, y % 4 === 0 ? 'A' : 'D');
        spx(g, 19 - w, y, 'F');
      }
      // Flared royal Pharaoh Nemes hood (gold & pewter stripes)
      for (let y = 5; y <= 20; y++) {
        const w = y < 12 ? 3 + (y - 5) : 10 - (y - 12) * 0.5;
        shline(g, Math.round(19 - w), 19, y, y % 2 === 0 ? 'F' : 'M');
      }
      // Metallic silver Necron death-mask skull
      ellipse(g, 19.5, 14, 4.4, 5.6, 'B');
      hline(g, 17, 22, 17, 'K');
      vline(g, 18, 17, 19, 'S'); vline(g, 21, 17, 19, 'S');
      // Asymmetrical glowing emerald monocle over right eye!
      px(g, 17, 13, 'G');
      ellipse(g, 22, 13, 1.8, 1.8, 'H');
      px(g, 22, 13, 'G');
      // Glowing emerald Necron Ankh on gold ribcage
      vline(g, 19, 25, 34, 'G');
      hline(g, 16, 23, 28, 'G');
      ellipse(g, 19.5, 24, 2, 2, 'H');
      // Empathic Obliterator staff held upright on right
      vline(g, 34, 6, 40, 'F');
      px(g, 34, 5, 'G'); px(g, 33, 7, 'H'); px(g, 35, 7, 'H');
    },
  },

  // 10. Đặc Công Alpha Legion — Iridescent Hydra Operative (scaled cloak, glowing red visor, 3-head hydra)
  boss_10_wire_cutter: {
    palette: LORE_PALETTES.alphaLegion,
    draw(g) {
      // Tactical camo-cloak draped asymmetrically across left shoulder
      for (let y = 14; y <= 40; y++) {
        const w = Math.min(14, 6 + Math.floor((y - 14) * 0.35));
        shline(g, 19 - w, 19, y, (y + w) % 3 === 0 ? 'M' : 'D');
      }
      drawPauldrons(g, 22, 'B', 'D', 'L', false);
      // Glowing 3-headed Alpha Legion Hydra emblem on chest!
      vline(g, 19, 26, 35, 'F');
      sline(g, 19, 30, 15, 26, 'F', 1);
      px(g, 19, 25, 'H'); px(g, 14, 25, 'H'); px(g, 25, 25, 'H');
      // Sleek MK VI Beaky / Hydra helm with glowing crimson sniper optics
      ellipse(g, 19.5, 14, 4.8, 5.5, 'L');
      vline(g, 19, 6, 13, 'B');
      // Asymmetrical twin targeting lenses on right eye
      px(g, 17, 14, 'G');
      px(g, 21, 13, 'G'); px(g, 22, 14, 'G');
      // Long sniper rifle barrel / dagger silhouetted diagonally behind!
      line(g, 28, 36, 36, 6, 'S', 1);
      px(g, 36, 5, 'B');
    },
  },

  // 11. Chiến Giáp Chaos Dreadnought — Boxy armored sarcophagus, red visor slit, twin tusks, siege weapons
  boss_11_column_jailer: {
    palette: LORE_PALETTES.ironWarriors,
    draw(g) {
      // Massive boxy armored Dreadnought upper carapace
      for (let y = 8; y <= 39; y++) {
        const w = y < 12 ? 9 + (y - 8) : y > 35 ? 14 - (y - 35) : 14;
        shline(g, 19 - w, 19, y, y < 14 ? 'M' : 'D');
        spx(g, 19 - w, y, 'S');
      }
      // Twin smokestacks + Chaos trophy spikes atop hull
      srect(g, 9, 4, 12, 9, 'S');
      spx(g, 10, 3, 'F');
      // Recessed central Sarcophagus armored coffin & glowing fiery slit!
      rect(g, 14, 13, 25, 29, 'M');
      rect(g, 15, 15, 24, 26, 'K');
      hline(g, 16, 23, 19, 'F');
      hline(g, 17, 22, 19, 'G');
      // Heavy riveted lower armor plates & Chaos tusks
      sline(g, 14, 28, 10, 34, 'B', 2);
      // Left Twin Autocannon barrels, Right Power Scourge claw!
      rect(g, 2, 19, 5, 34, 'S');
      vline(g, 3, 20, 36, 'B');
      line(g, 34, 20, 38, 32, 'A', 2);
      line(g, 38, 32, 35, 39, 'F', 1);
    },
  },

  // 12. Hải Tặc Đỏ Huron Blackheart — Half-bionic skull face, Tyrant's Claw + Hamadrya familiar
  boss_12_crimson_collector: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      drawPauldrons(g, 22, 'H', 'D', 'M', true);
      drawMarineChest(g, 23, 'M', 'D', 'H');
      // Red Corsairs jagged cross-scar emblem
      sline(g, 16, 26, 23, 33, 'F', 1);
      // Perched little purple/shadow Hamadrya warp-familiar on right shoulder!
      ellipse(g, 32, 17, 3.0, 3.8, 'K');
      px(g, 31, 16, 'G'); px(g, 33, 16, 'G');
      px(g, 30, 13, 'F'); px(g, 34, 13, 'F');
      // Huge Tyrant's Claw burning with heavy flamer on left!
      rect(g, 2, 26, 8, 36, 'S');
      line(g, 3, 36, 2, 41, 'B', 1);
      line(g, 6, 36, 6, 41, 'B', 1);
      px(g, 4, 24, 'F'); px(g, 5, 22, 'G');
      // Half burned pale flesh (left) / Half gleaming steel bionic skull (right)!
      ellipse(g, 19.5, 14, 5.2, 6.0, 'P');
      rect(g, 20, 9, 24, 19, 'S');
      rect(g, 21, 10, 23, 18, 'B');
      px(g, 17, 14, 'G'); // Living fierce eye
      px(g, 22, 14, 'F'); px(g, 23, 14, 'G'); // Cybernetic red optic
      hline(g, 17, 23, 18, 'K');
    },
  },

  // 13. Sứ Giả Hỗn Mang Erebus — Tattooed bald skull, Chaos scripture & sacrificial athame
  boss_13_six_herald: {
    palette: LORE_PALETTES.wordBearers,
    draw(g) {
      drawPauldrons(g, 22, 'H', 'D', 'M', true);
      drawMarineChest(g, 22, 'M', 'D', 'H');
      // High spiked Word Bearers collar
      sline(g, 12, 22, 10, 14, 'H', 2);
      // Bald shaved pale skull tattooed with Colchisian Chaos runes!
      ellipse(g, 19.5, 14, 5.2, 6.2, 'P');
      // Tattoo lines & glowing Chaos star on forehead!
      px(g, 19, 10, 'F'); px(g, 20, 10, 'F');
      sline(g, 16, 11, 18, 12, 'A', 1);
      sline(g, 16, 16, 18, 17, 'A', 1);
      spx(g, 17, 14, 'G');
      hline(g, 18, 21, 18, 'Q');
      // Blazing Chaos script & sacrificial athame blade
      drawChaosStar(g, 19, 30, 4, 'G', 'H');
      line(g, 33, 38, 36, 20, 'B', 1);
      px(g, 36, 19, 'F');
    },
  },

  // 14. Thần C’tan Mảnh Vỡ Void Dragon — Winged chrome necrodermis god + blazing orange/cyan lightning
  boss_14_symbol_suppressor: {
    palette: LORE_PALETTES.voidDragon,
    draw(g) {
      // Hovering geometric Blackstone wings crackling with Canoptek energy!
      sline(g, 15, 20, 4, 8, 'M', 2);
      sline(g, 4, 8, 3, 28, 'D', 2);
      sline(g, 14, 22, 6, 14, 'H', 1);
      sline(g, 14, 26, 5, 24, 'F', 1);
      // Floating obsidian prism nodes around head & chest
      spx(g, 8, 5, 'H'); spx(g, 7, 6, 'F');
      // Sleek horned chrome C'tan god body & spear across chest
      ellipse(g, 19.5, 14, 3.8, 5.2, 'B');
      sline(g, 17, 10, 14, 3, 'W', 1);
      vline(g, 19, 20, 39, 'L');
      ellipse(g, 19.5, 26, 5.0, 6.5, 'S');
      // Blazing Canoptek reactor core & crackling eyes
      ellipse(g, 19.5, 25, 2.5, 2.8, 'F');
      px(g, 19, 25, 'G'); px(g, 20, 25, 'G');
      spx(g, 18, 14, 'G');
      // Diagonal Spear of the Void Dragon!
      line(g, 6, 39, 34, 9, 'H', 1);
      px(g, 35, 8, 'G');
    },
  },

  // 15. Quái Nhân Haemonculus Covens — Hunched flesh-crafter, stitched mask, poison vials & 4 limbs
  boss_15_shackle_master: {
    palette: LORE_PALETTES.haemonculus,
    draw(g) {
      // Spine rack of 4 glowing alchemy poison vials rising behind shoulders!
      for (const vx of [10, 14, 25, 29]) {
        vline(g, vx, 7, 17, 'S');
        rect(g, vx - 1, 9, vx + 1, 14, vx % 2 === 0 ? 'F' : 'H');
        px(g, vx, 10, 'G');
      }
      // Hunched tattered surgical robes & 4 spindly scissor-limbs
      ellipse(g, 19.5, 28, 8.5, 10.0, 'D');
      sline(g, 11, 25, 4, 21, 'S', 1); sline(g, 4, 21, 3, 29, 'B', 1);
      sline(g, 11, 32, 4, 35, 'S', 1); sline(g, 4, 35, 6, 41, 'B', 1);
      // Pale stitched flesh-mask face & multiple brass ocular lenses
      ellipse(g, 19.5, 17, 5.2, 5.8, 'P');
      px(g, 17, 15, 'G'); px(g, 22, 14, 'G'); px(g, 23, 17, 'H');
      // Stitched vertical mouth sutures
      hline(g, 16, 23, 20, 'K');
      for (let x = 16; x <= 23; x += 2) vline(g, x, 19, 21, 'S');
    },
  },

  // 16. Pháp Sư Thời Không Orikan — Hooded Cryptek, single blazing cyan cyclops, floating chronomantic ring
  boss_16_geometry_censor: {
    palette: LORE_PALETTES.necronOrikan,
    draw(g) {
      // Orbiting chronomantic zodiac arcs around head
      for (let a = 0; a < 360; a += 20) {
        const rad = (a * Math.PI) / 180;
        const rx = Math.round(19.5 + Math.cos(rad) * 12);
        const ry = Math.round(15 + Math.sin(rad) * 11);
        if (ry < 22) px(g, rx, ry, a % 40 === 0 ? 'H' : 'F');
      }
      // Tall arched Necron Cryptek hood & shoulder mantle
      for (let y = 7; y <= 40; y++) {
        const w = y < 18 ? 4 + Math.floor((y - 7) * 0.5) : Math.min(13, 9 + Math.floor((y - 18) * 0.25));
        shline(g, 19 - w, 19, y, 'D');
        spx(g, 19 - w, y, 'B');
      }
      // Skeletal skull with SINGLE glowing cyan cyclops sensor + ribbed chin!
      ellipse(g, 19.5, 15, 4.0, 5.2, 'S');
      ellipse(g, 19.5, 14, 2.0, 2.0, 'F');
      px(g, 19, 14, 'G'); px(g, 20, 14, 'G');
      vline(g, 19, 17, 21, 'B');
      // Glowing cyan hourglass chronometer on chest + Staff of Tomorrow
      line(g, 16, 25, 23, 33, 'F', 1);
      line(g, 23, 25, 16, 33, 'F', 1);
      hline(g, 16, 23, 25, 'H');
      hline(g, 16, 23, 33, 'H');
      vline(g, 34, 8, 40, 'H');
      ellipse(g, 34, 7, 2.5, 2.5, 'F');
      px(g, 34, 7, 'G');
    },
  },

  // 17. Pháo Đài Đen Blackstone — Iconic 8-pointed floating obsidian star-fortress megastructure!
  boss_17_edge_warden: {
    palette: LORE_PALETTES.blackstone,
    draw(g) {
      // Colossal geometric obsidian Blackstone Fortress (NO humanoid body!)
      // Top & bottom soaring spires
      vline(g, 19, 2, 41, 'M'); vline(g, 20, 2, 41, 'L');
      // Left & right razor fortress wings
      hline(g, 2, 37, 21, 'M'); hline(g, 2, 37, 22, 'L');
      // Octagonal main citadel crystal hull
      for (let d = 0; d <= 13; d++) {
        const w = 13 - d;
        shline(g, 19 - w, 19, 21 - d, d % 3 === 0 ? 'L' : 'D');
        shline(g, 19 - w, 19, 22 + d, d % 3 === 0 ? 'L' : 'D');
      }
      // Diagonal star-pylons
      sline(g, 19, 21, 5, 7, 'B', 1);
      sline(g, 19, 22, 5, 36, 'B', 1);
      spx(g, 4, 6, 'F'); spx(g, 4, 37, 'F');
      // Blazing crimson-indigo Warp-canon eye core!
      ellipse(g, 19.5, 21.5, 4.5, 4.5, 'F');
      ellipse(g, 19.5, 21.5, 2.8, 2.8, 'H');
      px(g, 19, 21, 'G'); px(g, 20, 21, 'G');
    },
  },

  // 18. Đại Pháp Sư Ahriman — Tall Egyptian horned golden crest, cerulean helm, Warp fire
  boss_18_hex_taxman: {
    palette: LORE_PALETTES.thousandSons,
    draw(g) {
      // Towering flared Thousand Sons Egyptian Nemes Crest (blue & gold horizontal bands!)
      for (let y = 3; y <= 17; y++) {
        const w = y < 10 ? 7 - Math.floor((y - 3) * 0.4) : 4 + Math.floor((y - 10) * 0.6);
        shline(g, 19 - w, 19, y, y % 2 === 0 ? 'B' : 'M');
      }
      // Sweeping twin golden horns curving inward over crown!
      sline(g, 12, 11, 8, 5, 'B', 2);
      sline(g, 8, 5, 13, 3, 'H', 1);
      // Crimson cloak & gold-trimmed Thousand Sons armor
      drawPauldrons(g, 22, 'B', 'M', 'L', false);
      drawMarineChest(g, 22, 'D', 'K', 'B');
      // Flowing crimson inner cape
      shline(g, 13, 19, 31, 'P');
      shline(g, 14, 19, 35, 'Q');
      // Striated golden helm mask & glowing third-eye jewel
      ellipse(g, 19.5, 15, 4.4, 5.2, 'B');
      px(g, 19, 11, 'H'); px(g, 20, 11, 'H');
      spx(g, 17, 15, 'G');
      // Swirling pink Tzeentch Warp flame in raised left hand!
      ellipse(g, 5, 22, 3.0, 3.5, 'H');
      px(g, 5, 20, 'G'); px(g, 4, 18, 'H');
      // Black Staff of Ahriman on right
      vline(g, 35, 7, 40, 'B');
      ellipse(g, 35, 6, 2.2, 2.2, 'L');
    },
  },

  // 19. Bạo Chúa Tổ Ong Hive Tyrant — Swept horned chitin crown, torn bio-wings & venom cannon
  boss_19_void_eater: {
    palette: LORE_PALETTES.tyranidLeviathan,
    draw(g) {
      // Sweeping torn Tyranid bat-wings
      sline(g, 14, 21, 3, 10, 'M', 2);
      sline(g, 3, 10, 2, 26, 'D', 2);
      for (let x = 3; x <= 13; x++) {
        sline(g, x, 12 + Math.floor((x - 3) * 0.6), x, 27, 'K', 1);
      }
      // Armored Tyranid ribcage + shoulder spore-chimneys
      ellipse(g, 19.5, 28, 7.5, 9.5, 'P');
      for (let y = 22; y <= 34; y += 3) shline(g, 14, 19, y, 'M');
      // Signature sweeping Hive Tyrant horned chitin crest!
      sline(g, 17, 11, 8, 3, 'M', 2);
      sline(g, 8, 3, 4, 5, 'L', 1);
      ellipse(g, 19.5, 15, 5.2, 5.6, 'D');
      sline(g, 19, 10, 19, 3, 'L', 1);
      // Fierce glowing predator eyes & long fanged jaws
      spx(g, 17, 15, 'G');
      for (let x = 17; x <= 22; x += 2) px(g, x, 19, 'W');
      // Bone-sword silhouette on right flank
      line(g, 32, 39, 36, 17, 'W', 2);
    },
  },

  // 20. Bóng Đêm Trong Warp — Swirling psychic Tyranid synapse vortex blotting out Astronomican!
  boss_20_eclipse_leech: {
    palette: LORE_PALETTES.shadowWarp,
    draw(g) {
      // Faint dying golden Astronomican star at very top being strangled!
      px(g, 19, 3, 'G'); px(g, 20, 3, 'G');
      hline(g, 18, 21, 4, 'H');
      // Swirling abyssal psychic tentacles & Tyranid horror-skull
      for (let a = 0; a < 360; a += 18) {
        const rad = (a * Math.PI) / 180;
        const r1 = 14;
        const x1 = Math.round(19.5 + Math.cos(rad) * r1);
        const y1 = Math.round(23 + Math.sin(rad) * r1);
        line(g, 19, 23, x1, y1, a % 36 === 0 ? 'F' : 'D', 1);
      }
      ellipse(g, 19.5, 22, 9.0, 10.5, 'K');
      ellipse(g, 19.5, 20, 7.0, 7.5, 'D');
      // Ghostly Hive-Mind silhouette inside void
      sline(g, 14, 15, 9, 8, 'F', 2);
      spx(g, 9, 7, 'H');
      sline(g, 15, 19, 17, 20, 'G', 1);
      // Hollow screaming psychic maw
      ellipse(g, 19.5, 27, 4.0, 4.5, 'K');
      hline(g, 17, 22, 25, 'H');
      hline(g, 17, 22, 29, 'H');
    },
  },

  // 21. Typhus Sứ Giả Dịch Hạch — Terminator hood, Destroyer Hive swarm chimneys, Manreaper Scythe
  boss_21_rot_harvest: {
    palette: LORE_PALETTES.nurgle,
    draw(g) {
      // Twin massive rusted Destroyer Hive chimneys belching buzzing black-green flies!
      srect(g, 10, 8, 13, 21, 'A');
      px(g, 8, 5, 'F'); px(g, 11, 3, 'K'); px(g, 14, 6, 'H');
      px(g, 28, 4, 'K'); px(g, 31, 6, 'F'); px(g, 26, 5, 'H');
      px(g, 6, 9, 'K'); px(g, 33, 9, 'K');
      drawPauldrons(g, 22, 'A', 'P', 'M', false);
      drawMarineChest(g, 22, 'P', 'Q', 'A');
      // Iconic Cataphractii Terminator hood + giant horned Plague helmet
      shline(g, 13, 19, 10, 'P');
      svline(g, 13, 11, 21, 'Q');
      ellipse(g, 19.5, 16, 4.8, 5.2, 'W');
      line(g, 19, 11, 22, 4, 'A', 2); // Central curved plague horn
      hline(g, 17, 22, 16, 'F');
      px(g, 17, 15, 'G'); px(g, 22, 15, 'G');
      for (let x = 17; x <= 22; x += 2) vline(g, x, 17, 20, 'K');
      // Towering Manreaper Plague Scythe crescent blade arcing across top-right!
      vline(g, 35, 9, 41, 'S');
      line(g, 35, 9, 25, 4, 'B', 2);
      line(g, 25, 4, 21, 7, 'F', 1);
    },
  },

  // 22. Lucius Kẻ Bất Diệt — Scarred pale bald face, armor of screaming faces, Lash of Torment
  boss_22_vault_embezzler: {
    palette: LORE_PALETTES.emperorsChildren,
    draw(g) {
      drawPauldrons(g, 22, 'B', 'M', 'L', false);
      drawMarineChest(g, 22, 'D', 'K', 'B');
      // Trapped screaming faces embossed onto pauldrons & chestplate!
      ellipse(g, 8, 28, 2.2, 2.5, 'P'); px(g, 8, 29, 'K');
      ellipse(g, 31, 28, 2.2, 2.5, 'P'); px(g, 31, 29, 'K');
      ellipse(g, 19.5, 30, 2.5, 2.8, 'P'); px(g, 19, 31, 'K');
      // Coiling Lash of Torment whip snaking around right flank
      line(g, 34, 28, 37, 20, 'F', 1);
      line(g, 37, 20, 32, 11, 'H', 1);
      px(g, 31, 10, 'G');
      // Grotesque scarred bald pale head with sadistic grin & long pink tongue!
      ellipse(g, 19.5, 14, 5.2, 6.2, 'P');
      sline(g, 16, 10, 18, 17, 'A', 1);
      spx(g, 17, 13, 'G');
      hline(g, 17, 22, 17, 'K');
      vline(g, 20, 18, 22, 'F'); // Long serpentine Slaanesh tongue!
      px(g, 21, 22, 'G');
    },
  },

  // 23. Quỷ Vương Bloodthirster Ka’Bandha — Giant horned Bloodthirster, bat-wings, brass collar, greataxe
  boss_23_infernal_caller: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Colossal crimson Bloodthirster bat-wings filling frame
      sline(g, 14, 21, 3, 6, 'D', 2);
      sline(g, 3, 6, 2, 27, 'K', 2);
      for (let x = 3; x <= 14; x++) {
        sline(g, x, 8 + Math.floor((x - 3) * 0.8), x, 29, 'D', 1);
      }
      // Muscular crimson daemon torso + Brass Collar of Khorne
      ellipse(g, 19.5, 29, 7.5, 9.5, 'M');
      shline(g, 14, 19, 22, 'H');
      shline(g, 15, 19, 23, 'A');
      // Massive sweeping ridged Khorne bull-horns
      sline(g, 15, 12, 8, 3, 'K', 2);
      sline(g, 8, 3, 13, 2, 'B', 1);
      // Fierce canine/bovine daemon skull-face
      ellipse(g, 19.5, 15, 4.8, 5.5, 'L');
      spx(g, 17, 14, 'G');
      for (let x = 16; x <= 23; x += 2) px(g, x, 19, 'W');
      // Flaming double-headed Bloodthirster Greataxe on right!
      vline(g, 35, 11, 41, 'A');
      rect(g, 31, 12, 38, 18, 'F');
      px(g, 31, 12, 'G'); px(g, 38, 18, 'G');
    },
  },

  // 24. Ác Thần Cơ Giới Vashtorr — Mechanical winged Daemon, iron skull, smokestacks & forge-hammer
  boss_24_clock_breaker: {
    palette: LORE_PALETTES.vashtorr,
    draw(g) {
      // Twin mechanical piston-wings & belching brass smokestacks!
      sline(g, 14, 21, 3, 10, 'S', 2);
      sline(g, 3, 10, 4, 27, 'B', 1);
      sline(g, 13, 24, 5, 18, 'F', 1);
      srect(g, 11, 6, 13, 18, 'M');
      spx(g, 12, 5, 'F'); spx(g, 12, 4, 'H');
      // Cyber-muscular stitched daemon torso with glowing forge furnace ribs
      ellipse(g, 19.5, 29, 7.0, 9.5, 'P');
      for (let y = 24; y <= 33; y += 3) shline(g, 15, 19, y, 'F');
      px(g, 19, 27, 'G'); px(g, 20, 27, 'G');
      // Iconic Vashtorr iron-plated skull & splayed crown of forge-horns
      sline(g, 16, 10, 11, 3, 'S', 1);
      ellipse(g, 19.5, 15, 4.6, 5.8, 'L');
      rect(g, 17, 13, 22, 16, 'K');
      spx(g, 17, 14, 'G');
      for (let x = 17; x <= 22; x += 2) vline(g, x, 17, 20, 'B');
      // Heavy Arkifane Forge-Hammer held on right!
      vline(g, 34, 15, 40, 'S');
      rect(g, 30, 10, 38, 16, 'B');
      hline(g, 31, 37, 13, 'F');
    },
  },

  // 25. Khârn Kẻ Phản Bội — Iconic Khorne "Bunny-Ears" winged helm, bare muscular left arm, Gorechild
  boss_25_tyrant_collector: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Right-shoulder horned crimson pauldron + BARE muscular scarred left shoulder/arm!
      // Left side (player view left = x 3..13): bare muscular World Eater arm!
      ellipse(g, 8, 28, 4.5, 6.2, 'P');
      line(g, 6, 33, 5, 41, 'P', 3);
      px(g, 7, 27, 'A'); px(g, 9, 30, 'A'); // Blood scars
      // Right side: spiked crimson & brass World Eaters pauldron
      for (let dy = 0; dy <= 11; dy++) {
        hline(g, 26, 36 - (dy < 3 ? 2 - dy : 0), 22 + dy, dy < 2 ? 'H' : 'M');
      }
      drawMarineChest(g, 22, 'M', 'D', 'H');
      // Iconic towering Khorne "Bunny-Ear" helm crests flanking skull grille!
      srect(g, 11, 3, 14, 16, 'H');
      sline(g, 11, 3, 14, 10, 'F', 1);
      ellipse(g, 19.5, 15, 4.8, 5.5, 'D');
      spx(g, 17, 15, 'G');
      rect(g, 17, 17, 22, 20, 'B');
      for (let x = 17; x <= 22; x += 2) px(g, x, 18, 'K');
      // Glowing blood-drenched Gorechild Chainaxe on right!
      vline(g, 35, 14, 41, 'S');
      rect(g, 31, 10, 38, 17, 'B');
      vline(g, 31, 10, 17, 'F'); // Saw teeth dripping crimson
      px(g, 31, 12, 'G'); px(g, 31, 15, 'G');
    },
  },
};
