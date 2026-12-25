import React, { useId } from 'react';
import { DEITIES } from '../data/deities';
import { DeityHandMotion, TraitId } from '../types/game';

type HandArchetype =
  | 'celestial_grace'
  | 'armored_gauntlet'
  | 'demon_claw'
  | 'bark_vine'
  | 'crystal_prism'
  | 'clockwork_mech'
  | 'abyssal_tentacle'
  | 'cosmic_void';

interface DeityHandVisualSpec {
  archetype: HandArchetype;
  skinLight: string;
  skinMid: string;
  skinDark: string;
  outline: string;
  cuffPrimary: string;
  cuffSecondary: string;
  trimGold: string;
  nailColor: string;
  nailGlow: string;
  auraColor: string;
  veinColor: string;
  hasRing?: boolean;
  ringColor?: string;
}

/**
 * 27 lore-accurate Warhammer 40K Primarch & Entity hand visual palettes & archetypes
 * — one bespoke divine/armored hand design for every Trait Entity.
 */
const DEITY_HAND_SPECS: Record<TraitId, DeityHandVisualSpec> = {
  // 1. Thánh Macharius (Astra Militarum): Cadian Olive-Drab & Imperial Gold Command Gauntlet + Purity Seal
  orchard: {
    archetype: 'armored_gauntlet',
    skinLight: '#84A955',
    skinMid: '#4B6B2B',
    skinDark: '#233315',
    outline: '#0E1608',
    cuffPrimary: '#365314',
    cuffSecondary: '#CA8A04',
    trimGold: '#FACC15',
    nailColor: '#FEF08A',
    nailGlow: '#FACC15',
    auraColor: '#4ADE80',
    veinColor: '#D9F99D',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 2. Constantin Valdor (Adeptus Custodes): Radiant Auramite Gold Power Gauntlet + Royal Crimson Trim
  gilded: {
    archetype: 'armored_gauntlet',
    skinLight: '#FEF08A',
    skinMid: '#D97706',
    skinDark: '#78350F',
    outline: '#271203',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#FACC15',
    trimGold: '#FEF9C3',
    nailColor: '#FEF9C3',
    nailGlow: '#FDE047',
    auraColor: '#FACC15',
    veinColor: '#FEF08A',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 3. Szarekh Vô Ngôn (Triều Đại Necron): Angular Living-Metal Necrodermis Bronze-Gunmetal + Gauss Green
  geometer: {
    archetype: 'crystal_prism',
    skinLight: '#D6D3D1',
    skinMid: '#78716C',
    skinDark: '#292524',
    outline: '#0C0A09',
    cuffPrimary: '#44403C',
    cuffSecondary: '#B45309',
    trimGold: '#F59E0B',
    nailColor: '#86EFAC',
    nailGlow: '#22C55E',
    auraColor: '#22C55E',
    veinColor: '#4ADE80',
  },
  // 4. Eldrad Ulthran (Tiên Tri Aeldari — Craftworld Ulthwé): Wraithbone Ivory & Ulthwé Jet-Black Rune Armour + Spirit Stone
  fortune: {
    archetype: 'celestial_grace',
    skinLight: '#F7F1E3',
    skinMid: '#C8B99B',
    skinDark: '#5C503D',
    outline: '#14101D',
    cuffPrimary: '#181326',
    cuffSecondary: '#4C1D95',
    trimGold: '#FACC15',
    nailColor: '#FDE047',
    nailGlow: '#C084FC',
    auraColor: '#C084FC',
    veinColor: '#E9D5FF',
    hasRing: true,
    ringColor: '#A855F7',
  },
  // 5. Belisarius Cawl (Adeptus Mechanicus): Martian Crimson Robe-Cuff + Steel & Brass Bionic Augmetic Hand + Opus Machina
  clockwork: {
    archetype: 'clockwork_mech',
    skinLight: '#E2E8F0',
    skinMid: '#94A3B8',
    skinDark: '#334155',
    outline: '#120907',
    cuffPrimary: '#7F1D1D',
    cuffSecondary: '#DC2626',
    trimGold: '#F59E0B',
    nailColor: '#FDBA74',
    nailGlow: '#38BDF8',
    auraColor: '#FB923C',
    veinColor: '#FDE68A',
  },
  // 6. Von Valancius (Thương Đoàn Rogue): Baroque Void-Teal & Burnished Gold Lord-Captain Gauntlet + Warrant Seal
  tycoon: {
    archetype: 'armored_gauntlet',
    skinLight: '#5EEAD4',
    skinMid: '#0F766E',
    skinDark: '#134E4A',
    outline: '#042322',
    cuffPrimary: '#1E1B4B',
    cuffSecondary: '#0D9488',
    trimGold: '#FACC15',
    nailColor: '#FEF08A',
    nailGlow: '#FACC15',
    auraColor: '#2DD4BF',
    veinColor: '#99F6E4',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 7. Angron Huyết Thần (Khorne — World Eaters): Blood-Red Daemonic Musculature + Nuceria Gladiator Chains + Khorne Brass
  cursed: {
    archetype: 'demon_claw',
    skinLight: '#DC2626',
    skinMid: '#7F1D1D',
    skinDark: '#2A0505',
    outline: '#0D0202',
    cuffPrimary: '#78350F',
    cuffSecondary: '#B45309',
    trimGold: '#F59E0B',
    nailColor: '#1E293B',
    nailGlow: '#EF4444',
    auraColor: '#EF4444',
    veinColor: '#FB923C',
  },
  // 8. Abaddon Hủy Diệt (Black Legion): Left = Black-and-Gold Terminator Gauntlet; Right = Talon of Horus (override below)
  hex666: {
    archetype: 'armored_gauntlet',
    skinLight: '#3F3F46',
    skinMid: '#18181B',
    skinDark: '#09090B',
    outline: '#030304',
    cuffPrimary: '#27272A',
    cuffSecondary: '#B45309',
    trimGold: '#F59E0B',
    nailColor: '#F43F5E',
    nailGlow: '#F59E0B',
    auraColor: '#F43F5E',
    veinColor: '#F43F5E',
  },
  // 9. Tigurius (Thư Viện Astartes — Chief Librarian): Cobalt-Blue & Gold Astartes Librarian Power Gauntlet + Psychic Hood Arcs
  scholar: {
    archetype: 'armored_gauntlet',
    skinLight: '#60A5FA',
    skinMid: '#1D4ED8',
    skinDark: '#172554',
    outline: '#09112A',
    cuffPrimary: '#1E3A8A',
    cuffSecondary: '#3B82F6',
    trimGold: '#FACC15',
    nailColor: '#E0F2FE',
    nailGlow: '#38BDF8',
    auraColor: '#60A5FA',
    veinColor: '#BAE6FD',
  },
  // 10. Archmagos Biologis (Biologis Magos — Genetor): Sterile Silver-Brass Bionic Genetor Hand + Geneseed Vials
  alchemist: {
    archetype: 'clockwork_mech',
    skinLight: '#F1F5F9',
    skinMid: '#94A3B8',
    skinDark: '#3B1E54',
    outline: '#160B22',
    cuffPrimary: '#581C87',
    cuffSecondary: '#A855F7',
    trimGold: '#EAB308',
    nailColor: '#86EFAC',
    nailGlow: '#22C55E',
    auraColor: '#A855F7',
    veinColor: '#E879F9',
  },
  // 11. Corvus Corax (Raven Guard): Matte Raven-Black & Silver Master-Crafted Lightning Claws + Black Feathers
  ambush: {
    archetype: 'demon_claw',
    skinLight: '#52525B',
    skinMid: '#18181B',
    skinDark: '#09090B',
    outline: '#020203',
    cuffPrimary: '#18181B',
    cuffSecondary: '#71717A',
    trimGold: '#E4E4E7',
    nailColor: '#F8FAFC',
    nailGlow: '#38BDF8',
    auraColor: '#94A3B8',
    veinColor: '#38BDF8',
  },
  // 12. Roboute Guilliman (Ultramarines): Macragge Cobalt-Blue & Imperial Filigree Gold Armour of Fate + Hand of Dominion (Left)
  harmony: {
    archetype: 'armored_gauntlet',
    skinLight: '#60A5FA',
    skinMid: '#1D4ED8',
    skinDark: '#1E3A8A',
    outline: '#0A1633',
    cuffPrimary: '#1E3A8A',
    cuffSecondary: '#2563EB',
    trimGold: '#FACC15',
    nailColor: '#FEF08A',
    nailGlow: '#F59E0B',
    auraColor: '#3B82F6',
    veinColor: '#93C5FD',
    hasRing: true,
    ringColor: '#FACC15',
  },
  // 13. Malcador Ấn Quan (Regent of Terra): Aged Regent Psyker Hand + Imperial Burgundy-Gold Robe Cuff + Sigillite Wax Seals
  tribute: {
    archetype: 'celestial_grace',
    skinLight: '#F5E6D3',
    skinMid: '#D6B894',
    skinDark: '#7C5A3B',
    outline: '#241409',
    cuffPrimary: '#7F1D1D',
    cuffSecondary: '#B45309',
    trimGold: '#FACC15',
    nailColor: '#FEF3C7',
    nailGlow: '#F59E0B',
    auraColor: '#FACC15',
    veinColor: '#FDE68A',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 14. Inquisitor Eisenhorn (Ordo Xenos): Dark Charcoal-Leather & Tarnished Bronze Inquisitor Gauntlet + Rosette
  contraband: {
    archetype: 'armored_gauntlet',
    skinLight: '#71717A',
    skinMid: '#3F3F46',
    skinDark: '#18181B',
    outline: '#09090B',
    cuffPrimary: '#450A0A',
    cuffSecondary: '#92400E',
    trimGold: '#F59E0B',
    nailColor: '#A7F3D0',
    nailGlow: '#34D399',
    auraColor: '#34D399',
    veinColor: '#34D399',
    hasRing: true,
    ringColor: '#10B981',
  },
  // 15. Thánh Celestine (Adepta Sororitas): Radiant Golden Armour of Saint Katherine + Pure White-Gold Feathered Wings + Fleur-de-Lys
  blessed: {
    archetype: 'celestial_grace',
    skinLight: '#FEF9C3',
    skinMid: '#F59E0B',
    skinDark: '#92400E',
    outline: '#3B1706',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#FEF08A',
    trimGold: '#FFFBEB',
    nailColor: '#FFFFFF',
    nailGlow: '#FDE047',
    auraColor: '#FDE047',
    veinColor: '#FEF9C3',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 16. Tzeentch Biến Hóa (Chaos God of Change): Iridescent Sapphire-Cyan, Magenta & Gold Warp-Flame Hand + Lord of Change Feathers
  doomsday_dice: {
    archetype: 'cosmic_void',
    skinLight: '#38BDF8',
    skinMid: '#2563EB',
    skinDark: '#1E1B4B',
    outline: '#08051A',
    cuffPrimary: '#6B21A8',
    cuffSecondary: '#0EA5E9',
    trimGold: '#FACC15',
    nailColor: '#F472B6',
    nailGlow: '#38BDF8',
    auraColor: '#38BDF8',
    veinColor: '#E879F9',
  },
  // 17. Kaldor Draigo (Grey Knights): Unpainted Burnished Aegis Silver-Steel Terminator Gauntlet + Nemesis Psychic Wards
  exorcist: {
    archetype: 'armored_gauntlet',
    skinLight: '#F8FAFC',
    skinMid: '#94A3B8',
    skinDark: '#334155',
    outline: '#0F172A',
    cuffPrimary: '#475569',
    cuffSecondary: '#E2E8F0',
    trimGold: '#FACC15',
    nailColor: '#BAE6FD',
    nailGlow: '#38BDF8',
    auraColor: '#38BDF8',
    veinColor: '#38BDF8',
  },
  // 18. Horus Lupercal (Hắc Quân Đoàn — Warmaster): Left = Serpent's Scales Black-Gold Terminator Gauntlet; Right = Talon of Horus
  archfiend: {
    archetype: 'armored_gauntlet',
    skinLight: '#44403C',
    skinMid: '#1C1917',
    skinDark: '#0C0A09',
    outline: '#030202',
    cuffPrimary: '#7F1D1D',
    cuffSecondary: '#D97706',
    trimGold: '#FACC15',
    nailColor: '#FDE047',
    nailGlow: '#EF4444',
    auraColor: '#EF4444',
    veinColor: '#F59E0B',
  },
  // 19. Hoàng Đế Nhân Loại (Emperor of Mankind): Left = Emperor's Golden Solar Lightning Claw; Right = Radiant Solar Gauntlet (override below)
  sovereign: {
    archetype: 'demon_claw',
    skinLight: '#FEFCE8',
    skinMid: '#EAB308',
    skinDark: '#854D0E',
    outline: '#2A1403',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#FACC15',
    trimGold: '#FEFCE8',
    nailColor: '#FFFFFF',
    nailGlow: '#FDE047',
    auraColor: '#FACC15',
    veinColor: '#FEF9C3',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 20. Rogal Dorn (Imperial Fists — Praetorian of Terra): Imperial Yellow & Burnished Auric Gold Power Gauntlet + Black Fist Crest
  aegis: {
    archetype: 'armored_gauntlet',
    skinLight: '#FEF08A',
    skinMid: '#EAB308',
    skinDark: '#A16207',
    outline: '#1C1204',
    cuffPrimary: '#18181B',
    cuffSecondary: '#CA8A04',
    trimGold: '#FEF9C3',
    nailColor: '#FEF08A',
    nailGlow: '#F59E0B',
    auraColor: '#FACC15',
    veinColor: '#FEF9C3',
  },
  // 21. Sanguinius (Blood Angels — The Great Angel): Resplendent Golden Artificer Armour + Crimson Trim + Pure White Angelic Wings
  bloodfury: {
    archetype: 'armored_gauntlet',
    skinLight: '#FEF08A',
    skinMid: '#EAB308',
    skinDark: '#92400E',
    outline: '#2E0A0D',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#DC2626',
    trimGold: '#FEF9C3',
    nailColor: '#FFE4E6',
    nailGlow: '#FACC15',
    auraColor: '#F43F5E',
    veinColor: '#FEF08A',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 22. Jaghatai Khan (White Scars — Warhawk of Chogoris): Pearl-White Ceramite Armour + Chogorian Crimson Lightning + Gold Lamellar
  four_horsemen: {
    archetype: 'armored_gauntlet',
    skinLight: '#FFFFFF',
    skinMid: '#E2E8F0',
    skinDark: '#64748B',
    outline: '#0F172A',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#F8FAFC',
    trimGold: '#F59E0B',
    nailColor: '#FFFFFF',
    nailGlow: '#EF4444',
    auraColor: '#EF4444',
    veinColor: '#DC2626',
  },
  // 23. Vulkan Thợ Rèn (Salamanders — Lord of Drakes): Nocturne Deep-Emerald Green & Forged Gold Power Gauntlet + Firedrake Scales & Forge Embers
  beast_tamer: {
    archetype: 'armored_gauntlet',
    skinLight: '#4ADE80',
    skinMid: '#15803D',
    skinDark: '#052E16',
    outline: '#04140A',
    cuffPrimary: '#1C1917',
    cuffSecondary: '#B45309',
    trimGold: '#F59E0B',
    nailColor: '#FED7AA',
    nailGlow: '#F97316',
    auraColor: '#F97316',
    veinColor: '#FB923C',
  },
  // 24. Mortarion (Nurgle — Vệ Binh Tử Thần): Pallid Bone-Olive & Rusted Bronze Death Guard Terminator Gauntlet + Mark of Nurgle
  nurgle: {
    archetype: 'armored_gauntlet',
    skinLight: '#D9E5B2',
    skinMid: '#6B7F38',
    skinDark: '#263210',
    outline: '#0B1104',
    cuffPrimary: '#5C3A1B',
    cuffSecondary: '#84CC16',
    trimGold: '#B45309',
    nailColor: '#BEF264',
    nailGlow: '#84CC16',
    auraColor: '#84CC16',
    veinColor: '#BEF264',
    hasRing: false,
  },
  // 25. Fulgrim (Slaanesh — Con Của Hoàng Đế): Royal Imperial Purple, Rose-Magenta & Filigree Gold Phoenician Hand
  slaanesh: {
    archetype: 'celestial_grace',
    skinLight: '#FCE7F3',
    skinMid: '#D946EF',
    skinDark: '#701A75',
    outline: '#1B0418',
    cuffPrimary: '#581C87',
    cuffSecondary: '#EC4899',
    trimGold: '#FACC15',
    nailColor: '#FDE047',
    nailGlow: '#F472B6',
    auraColor: '#EC4899',
    veinColor: '#F472B6',
    hasRing: true,
    ringColor: '#FACC15',
  },
  // 26. Gork & Mork (Orks Da Xanh): Left = Gork's brutal iron-plated green Ork fist; Right = Mork's Mekboy scrap-wrench cyber hand
  orks: {
    archetype: 'armored_gauntlet',
    skinLight: '#A3E635',
    skinMid: '#4D7C0F',
    skinDark: '#1A2E05',
    outline: '#091204',
    cuffPrimary: '#334155',
    cuffSecondary: '#94A3B8',
    trimGold: '#FACC15',
    nailColor: '#E2E8F0',
    nailGlow: '#FACC15',
    auraColor: '#65A30D',
    veinColor: '#BEF264',
    hasRing: true,
    ringColor: '#EF4444',
  },
  // 27. Swarmlord (Bầy Đàn Tyranids — Hive Fleet Leviathan): 4-clawed purple-ivory chitin hands wielding bio-acid Bone Sabres
  tyranids: {
    archetype: 'demon_claw',
    skinLight: '#F0ABFC',
    skinMid: '#9333EA',
    skinDark: '#3B0764',
    outline: '#12031C',
    cuffPrimary: '#581C87',
    cuffSecondary: '#E879F9',
    trimGold: '#F5E6D3',
    nailColor: '#FFFBEB',
    nailGlow: '#84CC16',
    auraColor: '#C026D3',
    veinColor: '#A3E635',
    hasRing: false,
  },
  // 28. Canis Rex (Kỵ Sĩ Đế Chế — House Terryn / Freeblade): Imperial Gold & Crimson Questoris Freedom's Hand gauntlet with cyan Ion Shield
  knights: {
    archetype: 'armored_gauntlet',
    skinLight: '#FDE68A',
    skinMid: '#D97706',
    skinDark: '#78350F',
    outline: '#1C1107',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#F59E0B',
    trimGold: '#FDE047',
    nailColor: '#E2E8F0',
    nailGlow: '#38BDF8',
    auraColor: '#F59E0B',
    veinColor: '#38BDF8',
    hasRing: true,
    ringColor: '#38BDF8',
  },
  // 29. Watch Captain Artemis (Biệt Đội Tử Vệ — Deathwatch): Silver-steel Deathwatch left gauntlet with matte-black Ceramite cuff & crimson lens
  deathwatch: {
    archetype: 'armored_gauntlet',
    skinLight: '#F8FAFC',
    skinMid: '#94A3B8',
    skinDark: '#334155',
    outline: '#09090B',
    cuffPrimary: '#18181B',
    cuffSecondary: '#CBD5E1',
    trimGold: '#EF4444',
    nailColor: '#E2E8F0',
    nailGlow: '#EF4444',
    auraColor: '#CBD5E1',
    veinColor: '#EF4444',
    hasRing: true,
    ringColor: '#EF4444',
  },
};

/**
 * Lore-accurate asymmetric RIGHT-hand overrides for iconic dual-loadout entities:
 * - Gork (Left) & Mork (Right)
 * - Abaddon: Terminator Gauntlet (Left) & Talon of Horus Lightning Claw (Right)
 * - Horus Lupercal: Warmaster Gauntlet (Left) & Talon of Horus Lightning Claw (Right)
 * - Emperor of Mankind: Golden Solar Lightning Claw (Left) & Flaming-Sword Solar Gauntlet (Right)
 */
const DEITY_RIGHT_HAND_OVERRIDES: Partial<Record<TraitId, DeityHandVisualSpec>> = {
  orks: {
    archetype: 'clockwork_mech',
    skinLight: '#CBD5E1',
    skinMid: '#64748B',
    skinDark: '#1E293B',
    outline: '#090D12',
    cuffPrimary: '#4D7C0F',
    cuffSecondary: '#FACC15',
    trimGold: '#FACC15',
    nailColor: '#BEF264',
    nailGlow: '#FACC15',
    auraColor: '#84CC16',
    veinColor: '#FACC15',
    hasRing: false,
  },
  hex666: {
    // Talon of Horus (Abaddon's Right Hand)
    archetype: 'demon_claw',
    skinLight: '#3F3F46',
    skinMid: '#18181B',
    skinDark: '#09090B',
    outline: '#030304',
    cuffPrimary: '#18181B',
    cuffSecondary: '#D97706',
    trimGold: '#FACC15',
    nailColor: '#FDE047',
    nailGlow: '#F43F5E',
    auraColor: '#F43F5E',
    veinColor: '#F59E0B',
    hasRing: false,
  },
  archfiend: {
    // Talon of Horus (Horus Lupercal's Right Hand)
    archetype: 'demon_claw',
    skinLight: '#44403C',
    skinMid: '#1C1917',
    skinDark: '#0C0A09',
    outline: '#030202',
    cuffPrimary: '#7F1D1D',
    cuffSecondary: '#F59E0B',
    trimGold: '#FDE047',
    nailColor: '#FEF08A',
    nailGlow: '#EF4444',
    auraColor: '#EF4444',
    veinColor: '#FACC15',
    hasRing: false,
  },
  sovereign: {
    // Emperor's Right Hand — Radiant Solar Artificer Gauntlet wielding the Flaming Sword
    archetype: 'armored_gauntlet',
    skinLight: '#FEFCE8',
    skinMid: '#EAB308',
    skinDark: '#854D0E',
    outline: '#2A1403',
    cuffPrimary: '#991B1B',
    cuffSecondary: '#FACC15',
    trimGold: '#FEFCE8',
    nailColor: '#FEF9C3',
    nailGlow: '#F97316',
    auraColor: '#FACC15',
    veinColor: '#FEF08A',
    hasRing: true,
    ringColor: '#DC2626',
  },
};

function getDeityHandSpec(traitId: TraitId, side: 'left' | 'right'): DeityHandVisualSpec {
  if (side === 'right' && DEITY_RIGHT_HAND_OVERRIDES[traitId]) {
    return DEITY_RIGHT_HAND_OVERRIDES[traitId]!;
  }
  return DEITY_HAND_SPECS[traitId];
}

/**
 * Renders 27 bespoke Warhammer 40K lore-accurate SVG ornaments
 * (Imperial Aquilas, Purity Seals, Talon of Horus bolters, Necron Ankh, Opus Machina,
 * Inquisitorial Rosette, Fleur-de-Lys, Winged Blood Drop, Chaos Marks, Bone Sabres, etc.)
 */
function renderDeitySignature(
  traitId: TraitId,
  _spec: DeityHandVisualSpec,
  side: 'left' | 'right' = 'left'
): React.ReactNode {
  switch (traitId) {
    case 'orchard':
      // Thánh Macharius (Astra Militarum): Gold-rimmed Command Carapace + Red Wax Purity Seal & Parchment + Imperial Command Star
      return (
        <g>
          {/* Reinforced Cadian Commander Vambrace with Golden Trim & Rivets */}
          <path
            d="M12,102 L48,96 L54,184 L12,178 Z"
            fill="#365314"
            stroke="#FACC15"
            strokeWidth="2.4"
          />
          <circle cx="22" cy="114" r="2.6" fill="#FACC15" />
          <circle cx="22" cy="166" r="2.6" fill="#FACC15" />
          {/* Flowing Crimson Wax Purity Seal & Litany Parchment Strip */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 140px' }}>
            <path d="M28,144 L22,198 L33,191 L39,202 L42,144 Z" fill="#F5E6C8" stroke="#78350F" strokeWidth="1.5" />
            <line x1="29" y1="158" x2="36" y2="158" stroke="#78350F" strokeWidth="1.2" opacity="0.7" />
            <line x1="28" y1="168" x2="36" y2="168" stroke="#78350F" strokeWidth="1.2" opacity="0.7" />
            <line x1="27" y1="178" x2="35" y2="178" stroke="#78350F" strokeWidth="1.2" opacity="0.7" />
            <circle cx="34" cy="140" r="9" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.8" />
            <circle cx="34" cy="140" r="4" fill="#EF4444" />
          </g>
          {/* Astra Militarum Winged Imperial Command Star on dorsum */}
          <g transform="translate(86, 138)">
            <path d="M-19,-4 L-7,-12 L-5,-3 L-16,4 Z M19,-4 L7,-12 L5,-3 L16,4 Z" fill="#FACC15" stroke="#422006" strokeWidth="1.2" />
            <polygon
              points="0,-16 4,-5 15,-5 6,2 10,14 0,7 -10,14 -6,2 -15,-5 -4,-5"
              fill="#FEF08A"
              stroke="#713F12"
              strokeWidth="1.6"
            />
            <circle cx="0" cy="0" r="3.5" fill="#166534" />
          </g>
        </g>
      );

    case 'gilded':
      // Constantin Valdor (Adeptus Custodes): Winged Auramite Plates + Royal Crimson Trim + Custodes Lightning Aquila
      return (
        <g>
          {/* Sculpted Auramite & Crimson Custodes Vambrace */}
          <path
            d="M14,102 L48,94 L54,186 L14,178 Z"
            fill="#991B1B"
            stroke="#FEF08A"
            strokeWidth="2.6"
          />
          <path d="M22,102 L46,98 L49,182 L22,178 Z" fill="none" stroke="#FACC15" strokeWidth="1.6" />
          <circle cx="34" cy="116" r="3.4" fill="#FEF08A" />
          <circle cx="34" cy="140" r="4.5" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.6" />
          <circle cx="34" cy="164" r="3.4" fill="#FEF08A" />
          {/* Custodes Winged Aquila & Crackling Lightning Bolts on dorsum */}
          <g transform="translate(86, 138)">
            <path
              d="M-21,-10 L-8,-14 L-4,-4 L4,-4 L8,-14 L21,-10 L15,4 L6,12 L0,17 L-6,12 L-15,4 Z"
              fill="#78350F"
              stroke="#FEF08A"
              strokeWidth="2"
            />
            <path
              d="M-16,-6 L-6,-9 L0,-2 L6,-9 L16,-6 L11,2 L0,11 L-11,2 Z"
              fill="#FACC15"
            />
            {/* Custodes Thunderbolts */}
            <path d="M-2,-17 L2,-7 L-2,-2 L3,10" fill="none" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="0" cy="-2" r="3" fill="#FEF9C3" />
          </g>
        </g>
      );

    case 'geometer':
      // Szarekh Vô Ngôn (Triều Đại Necron): Living-Metal Szarekhan Bronze Plates + Glowing Gauss Green Triarch Ankh
      return (
        <g>
          {/* Geometric Necron Szarekhan Dynasty Bronze Cuff with Gauss Conduits */}
          <polygon
            points="10,104 46,96 52,184 10,176"
            fill="#292524"
            stroke="#B45309"
            strokeWidth="2.6"
          />
          <line x1="18" y1="116" x2="44" y2="112" stroke="#22C55E" strokeWidth="2.4" />
          <line x1="18" y1="140" x2="46" y2="140" stroke="#4ADE80" strokeWidth="3" />
          <line x1="18" y1="164" x2="44" y2="168" stroke="#22C55E" strokeWidth="2.4" />
          {/* Glowing Gauss-Green Ankh of the Triarch on dorsum */}
          <g transform="translate(86, 138)">
            <polygon points="0,-20 15,-6 11,16 0,20 -11,16 -15,-6" fill="#0C0A09" stroke="#B45309" strokeWidth="2.2" />
            <path
              d="M0,-14 L7,-6 L0,2 L-7,-6 Z"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <line x1="0" y1="2" x2="0" y2="15" stroke="#4ADE80" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="-10" y1="4" x2="10" y2="4" stroke="#4ADE80" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="0" cy="-6" r="2.6" fill="#BBF7D0" />
          </g>
        </g>
      );

    case 'fortune':
      // Eldrad Ulthran (Craftworld Ulthwé Aeldari): Black-and-Bone Rune Cuff + Glowing Oval Spirit Stone + Farseer Rune
      return (
        <g>
          {/* Ulthwé Jet-Black & Wraithbone Ribbed Rune Cuff */}
          <path
            d="M12,102 C28,96 42,96 52,102 L54,178 C42,184 28,184 12,178 Z"
            fill="#14101D"
            stroke="#F7F1E3"
            strokeWidth="2.2"
          />
          {/* Iconic Aeldari Oval Spirit Stone (Linh Thạch) mounted in gold bezel */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 140px' }}>
            <ellipse cx="34" cy="140" rx="11" ry="17" fill="#4C1D95" stroke="#FACC15" strokeWidth="2.6" />
            <ellipse cx="34" cy="140" rx="6.5" ry="11" fill="#C084FC" />
            <ellipse cx="31.5" cy="135" rx="2.5" ry="4.5" fill="#FAF5FF" opacity="0.85" />
          </g>
          {/* Glowing Aeldari Farseer Psychic Rune on Wraithbone dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="-11" r="6" fill="none" stroke="#C084FC" strokeWidth="2.2" />
            <path d="M-12,-2 Q0,-10 12,-2" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="0" y1="-5" x2="0" y2="16" stroke="#FACC15" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M-10,12 L0,4 L10,12" fill="none" stroke="#C084FC" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="0" cy="-11" r="2.2" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'clockwork':
      // Belisarius Cawl (Adeptus Mechanicus): Martian Crimson Cog-Tooth Cuff + Mechadendrite Gears + Opus Machina (Skull-in-Cog)
      return (
        <g>
          {/* Martian Crimson Mechanicus Robe-Cuff with White Cog-Tooth Trim */}
          <path d="M8,100 L48,96 L52,184 L8,180 Z" fill="#7F1D1D" stroke="#F59E0B" strokeWidth="2.2" />
          <path
            d="M44,102 L50,102 L50,112 L44,112 L44,122 L50,122 L50,132 L44,132 L44,148 L50,148 L50,158 L44,158 L44,168 L50,168 L50,178 L44,178"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="2.4"
          />
          {/* Spinning Brass Mechadendrite Gear */}
          <g className="deity-ornament-spin" style={{ transformOrigin: '28px 140px' }}>
            <circle cx="28" cy="140" r="14" fill="#1E293B" stroke="#F59E0B" strokeWidth="3.2" strokeDasharray="5 3.5" />
            <circle cx="28" cy="140" r="7" fill="#DC2626" stroke="#FDE68A" strokeWidth="1.5" />
          </g>
          {/* Opus Machina (Adeptus Mechanicus Skull-in-Cogwheel) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="#0F172A" stroke="#F59E0B" strokeWidth="3.6" strokeDasharray="6 3.5" />
            {/* Half-Bone / Half-Bionic Mechanicus Skull */}
            <path d="M0,-10 C-7,-10 -10,-5 -10,1 C-10,6 -6,9 -4,10 L0,10 Z" fill="#F8FAFC" />
            <path d="M0,-10 C7,-10 10,-5 10,1 C10,6 6,9 4,10 L0,10 Z" fill="#64748B" />
            <circle cx="-4" cy="-1" r="2.5" fill="#0F172A" />
            <circle cx="4" cy="-1" r="2.5" fill="#38BDF8" />
            <line x1="-3" y1="6" x2="3" y2="6" stroke="#0F172A" strokeWidth="1.6" />
          </g>
        </g>
      );

    case 'tycoon':
      // Von Valancius (Rogue Trader): Baroque Admiral Cuff + Crimson Warrant of Trade Wax Seal + 8-Point Navigator Compass Star
      return (
        <g>
          {/* Baroque Void-Navy & Gold Filigree Admiral Cuff */}
          <rect x="14" y="100" width="34" height="80" rx="6" fill="#134E4A" stroke="#FACC15" strokeWidth="2.6" />
          <line x1="20" y1="112" x2="42" y2="112" stroke="#FACC15" strokeWidth="2" />
          <line x1="20" y1="168" x2="42" y2="168" stroke="#FACC15" strokeWidth="2" />
          {/* Warrant of Trade Wax Seal & Ribbon */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '31px 140px' }}>
            <path d="M26,144 L23,194 L31,188 L39,194 L36,144 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.4" />
            <circle cx="31" cy="140" r="9.5" fill="#991B1B" stroke="#FACC15" strokeWidth="2" />
            <circle cx="31" cy="140" r="4" fill="#FDE047" />
          </g>
          {/* Golden 8-Point Rogue Trader Void-Navigator Compass Star on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="#042F2E" stroke="#FACC15" strokeWidth="2.2" />
            <path
              d="M0,-15 L3,-3 L15,0 L3,3 L0,15 L-3,3 L-15,0 L-3,-3 Z"
              fill="#FACC15"
            />
            <path
              d="M-9,-9 L-2,-2 L9,-9 L2,-2 L9,9 L2,2 L-9,9 L-2,2 Z"
              fill="#5EEAD4"
              opacity="0.9"
            />
            <circle cx="0" cy="0" r="3.5" fill="#FEF9C3" />
          </g>
        </g>
      );

    case 'cursed':
      // Angron (Khorne — World Eaters): Brass Khorne Vambrace + Nuceria Gladiator Chains + Iconic Mark of Khorne
      return (
        <g>
          {/* Tarnished Khorne Brass Vambrace + Wrapped Nuceria Gladiator Chains */}
          <rect x="12" y="100" width="34" height="80" rx="5" fill="#78350F" stroke="#F59E0B" strokeWidth="2.4" />
          <path d="M14,116 L46,126 M14,138 L46,148 M14,160 L46,170" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="28" cy="192" rx="8" ry="11" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
          <ellipse cx="26" cy="212" rx="7" ry="10" fill="none" stroke="#64748B" strokeWidth="3.2" />
          {/* Authentic Geometric Mark of Khorne (8-angled Blood God Rune) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#1C0303" stroke="#F59E0B" strokeWidth="2.2" />
            <path
              d="M-10,-12 L-10,-3 L10,-3 L10,-12 M0,-14 L0,14 M-11,4 L11,4 M-8,13 L0,5 L8,13"
              fill="none"
              stroke="#EF4444"
              strokeWidth="3"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <circle cx="0" cy="-3" r="3" fill="#FACC15" />
          </g>
        </g>
      );

    case 'hex666':
      // Abaddon the Despoiler (Black Legion):
      // Right = Talon of Horus (Twin Storm-Bolter Ports + Eye of Horus); Left = Black Legion Terminator Gauntlet + 8-Pointed Chaos Star
      if (side === 'right') {
        return (
          <g>
            {/* Talon of Horus Underslung Twin Storm-Bolter Housing on Vambrace */}
            <rect x="12" y="98" width="38" height="84" rx="5" fill="#18181B" stroke="#F59E0B" strokeWidth="2.6" />
            <rect x="16" y="78" width="32" height="22" rx="4" fill="#27272A" stroke="#F59E0B" strokeWidth="2.2" />
            <circle cx="46" cy="85" r="3.2" fill="#F43F5E" />
            <circle cx="46" cy="93" r="3.2" fill="#F43F5E" />
            <polygon points="14,182 28,204 40,182" fill="#F59E0B" stroke="#09090B" strokeWidth="1.6" />
            {/* Blazing Eye of Horus on Talon of Horus */}
            <g transform="translate(86, 138)">
              <path d="M-20,0 Q0,-16 20,0 Q0,16 -20,0 Z" fill="#18181B" stroke="#FACC15" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="7.5" fill="#F43F5E" />
              <ellipse cx="0" cy="0" rx="2.2" ry="7" fill="#09090B" />
            </g>
          </g>
        );
      }
      return (
        <g>
          {/* Black Legion Jet-Black & Gold Spiked Terminator Cuff */}
          <polygon points="10,104 46,96 50,184 10,176" fill="#18181B" stroke="#F59E0B" strokeWidth="2.6" />
          <polygon points="16,96 28,74 36,98" fill="#F59E0B" stroke="#09090B" strokeWidth="1.6" />
          <polygon points="16,182 28,204 36,180" fill="#F59E0B" stroke="#09090B" strokeWidth="1.6" />
          {/* 8-Pointed Star of Chaos (Ngôi Sao Hỗn Mang) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="14" fill="#09090B" stroke="#F59E0B" strokeWidth="2.2" />
            <path
              d="M0,-20 L0,20 M-20,0 L20,0 M-14,-14 L14,14 M-14,14 L14,-14"
              stroke="#F59E0B"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="6" fill="#9F1239" stroke="#FDE047" strokeWidth="1.6" />
          </g>
        </g>
      );

    case 'scholar':
      // Tigurius (Chief Librarian Ultramarines): Psychic Hood Conduits + Wax Purity Seal + Librarius Horned Skull
      return (
        <g>
          {/* Librarian Blue-Gold Vambrace with Psychic Energy Cables */}
          <rect x="12" y="100" width="36" height="80" rx="6" fill="#1E3A8A" stroke="#FACC15" strokeWidth="2.4" />
          <path d="M18,116 L46,116 M18,164 L46,164" stroke="#38BDF8" strokeWidth="2.4" />
          {/* Crackling Psychic Lightning Arcs */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 140px' }}>
            <path
              d="M22,126 L34,136 L26,144 L44,154"
              fill="none"
              stroke="#BAE6FD"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          {/* Librarius Horned Skull Crest on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#0F172A" stroke="#FACC15" strokeWidth="2.2" />
            {/* Curved Ram Horns */}
            <path d="M-8,-6 C-16,-14 -17,-2 -10,4 M8,-6 C16,-14 17,-2 10,4" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            {/* Glowing Psychic Skull */}
            <circle cx="0" cy="-2" r="8" fill="#E0F2FE" />
            <rect x="-4" y="4" width="8" height="6" rx="1.5" fill="#E0F2FE" />
            <circle cx="-3" cy="-2" r="2.2" fill="#38BDF8" />
            <circle cx="3" cy="-2" r="2.2" fill="#38BDF8" />
          </g>
        </g>
      );

    case 'alchemist':
      // Archmagos Biologis (Genetor Mechanicus): Glowing Geneseed Bio-Vials + Double-Helix DNA inside Mechanicus Cog
      return (
        <g>
          {/* Genetor Plum-Crimson Vambrace with Glowing Geneseed Glass Vials */}
          <rect x="12" y="100" width="36" height="80" rx="6" fill="#3B0764" stroke="#EAB308" strokeWidth="2.2" />
          <rect x="18" y="109" width="24" height="10" rx="4" fill="#052E16" stroke="#86EFAC" strokeWidth="1.6" />
          <rect x="20" y="111" width="16" height="6" rx="3" fill="#22C55E" />
          <rect x="18" y="135" width="24" height="10" rx="4" fill="#3B0764" stroke="#F0ABFC" strokeWidth="1.6" />
          <rect x="20" y="137" width="18" height="6" rx="3" fill="#D946EF" />
          <rect x="18" y="161" width="24" height="10" rx="4" fill="#082F49" stroke="#7DD3FC" strokeWidth="1.6" />
          <rect x="20" y="163" width="15" height="6" rx="3" fill="#38BDF8" />
          {/* Double-Helix Geneseed inside Mechanicus Cogwheel on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#170B24" stroke="#EAB308" strokeWidth="3.2" strokeDasharray="6 3.5" />
            <path d="M-6,-11 C6,-5 -6,5 6,11" fill="none" stroke="#4ADE80" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M6,-11 C-6,-5 6,5 -6,11" fill="none" stroke="#E879F9" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="-4" y1="-5" x2="4" y2="-5" stroke="#FEF08A" strokeWidth="1.4" />
            <line x1="-4" y1="5" x2="4" y2="5" stroke="#FEF08A" strokeWidth="1.4" />
          </g>
        </g>
      );

    case 'ambush':
      // Corvus Corax (Raven Guard): Swept Black-Silver Raven Feathers + Lightning Claw Conduit + White Raven Crest
      return (
        <g>
          {/* Swept Raven-Black & Silver Wing-Feathers trailing from vambrace */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 104px' }}>
            <path d="M44,104 C28,74 10,58 2,42 C24,52 44,68 58,94 Z" fill="#18181B" stroke="#E4E4E7" strokeWidth="1.8" />
            <path d="M48,110 C32,88 18,78 8,66 C28,72 44,84 56,102 Z" fill="#3F3F46" stroke="#94A3B8" strokeWidth="1.4" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 176px', animationDelay: '-0.85s' }}>
            <path d="M44,176 C28,206 10,222 2,238 C24,228 44,212 58,186 Z" fill="#18181B" stroke="#E4E4E7" strokeWidth="1.8" />
          </g>
          {/* White Raven Guard Winged Crest on matte-black dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="#09090B" stroke="#CBD5E1" strokeWidth="2" />
            <path
              d="M-14,-4 L-5,-10 L0,-3 L5,-10 L14,-4 L9,4 L0,13 L-9,4 Z"
              fill="#F8FAFC"
              stroke="#38BDF8"
              strokeWidth="1.2"
            />
            <polygon points="0,-10 3,-4 0,-1 -3,-4" fill="#09090B" />
          </g>
        </g>
      );

    case 'harmony':
      // Roboute Guilliman (Ultramarines): Armour of Fate Blue-Gold + Left = Hand of Dominion Bolters, Right = Emperor's Sword Fire + Ultima Ω
      return (
        <g>
          {/* Ornate Macragge Blue & Filigree Gold Vambrace */}
          <path d="M12,100 L48,94 L54,186 L12,180 Z" fill="#1E3A8A" stroke="#FACC15" strokeWidth="2.6" />
          {side === 'left' ? (
            <>
              {/* Hand of Dominion: Underslung Twin Bolter Muzzles & Power-Fist Conduits */}
              <rect x="18" y="80" width="30" height="18" rx="3" fill="#334155" stroke="#FACC15" strokeWidth="2" />
              <circle cx="46" cy="86" r="2.6" fill="#38BDF8" />
              <circle cx="46" cy="93" r="2.6" fill="#38BDF8" />
              <line x1="24" y1="116" x2="46" y2="116" stroke="#60A5FA" strokeWidth="2.5" />
              <line x1="24" y1="164" x2="46" y2="164" stroke="#60A5FA" strokeWidth="2.5" />
            </>
          ) : (
            <>
              {/* Armour of Fate Right Hand: Blazing Solar Fire of the Emperor's Sword */}
              <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 140px' }}>
                <path d="M22,100 C26,76 42,68 48,88 C38,88 36,96 34,102 Z" fill="#F97316" stroke="#FEF08A" strokeWidth="1.6" />
                <path d="M22,180 C26,204 42,212 48,192 C38,192 36,184 34,178 Z" fill="#F97316" stroke="#FEF08A" strokeWidth="1.6" />
              </g>
            </>
          )}
          {/* Iconic Ultramarines White-Gold Ultima (Ω) Crest framed by Imperial Laurels */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#172554" stroke="#FACC15" strokeWidth="2.4" />
            {/* Inverted Omega / Ultima */}
            <path
              d="M-10,-10 L-4,-10 L-4,-6 C-9,-3 -10,4 -6,9 C-2,13 2,13 6,9 C10,4 9,-3 4,-6 L4,-10 L10,-10"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      );

    case 'tribute':
      // Malcador the Sigillite (Regent of Terra): Imperial Burgundy-Gold Robe Cuff + Tithe Wax Seals + Sigillite Seal
      return (
        <g>
          {/* Regent of Terra Burgundy & Imperial Gold Embroidered Cuff */}
          <rect x="12" y="100" width="36" height="80" rx="7" fill="#7F1D1D" stroke="#FACC15" strokeWidth="2.6" />
          <line x1="20" y1="114" x2="40" y2="114" stroke="#FDE047" strokeWidth="1.8" />
          <line x1="20" y1="166" x2="40" y2="166" stroke="#FDE047" strokeWidth="1.8" />
          {/* Draped Imperial Tithe Scrolls & Crimson Wax Seal */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '30px 140px' }}>
            <path d="M24,144 L19,198 L30,192 L41,198 L36,144 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.5" />
            <circle cx="30" cy="140" r="9.5" fill="#B91C1C" stroke="#FEF08A" strokeWidth="2" />
            <circle cx="30" cy="140" r="4" fill="#FACC15" />
          </g>
          {/* Golden Seal of the Sigillite (Crowned Pillar 'I' with Winged Halo) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="#291408" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#FEF08A" strokeWidth="3.4" strokeLinecap="round" />
            <line x1="-8" y1="-10" x2="8" y2="-10" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="-8" y1="10" x2="8" y2="10" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="0" cy="0" r="4.5" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'contraband':
      // Inquisitor Eisenhorn (Ordo Xenos): Hexagrammic Ward Bracer + Purity Seal + Iconic Inquisitorial Rosette (I + Skull)
      return (
        <g>
          {/* Dark Inquisitorial Flak-Bronze Bracer with Glowing Hexagrammic Wards */}
          <path d="M12,102 L48,96 L52,184 L12,178 Z" fill="#27272A" stroke="#F59E0B" strokeWidth="2.4" />
          <path d="M20,114 L42,114 M20,166 L42,166" stroke="#34D399" strokeWidth="2" />
          {/* Crimson Inquisitorial Wax Seal & Litany Strip */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '30px 140px' }}>
            <path d="M26,144 L22,194 L30,188 L38,194 L34,144 Z" fill="#E7E5E4" stroke="#57534E" strokeWidth="1.4" />
            <circle cx="30" cy="140" r="8.5" fill="#991B1B" stroke="#F59E0B" strokeWidth="1.8" />
          </g>
          {/* Iconic Inquisitorial Rosette ('I' with 3 Crossbars & Center Skull) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#09090B" stroke="#34D399" strokeWidth="2.2" />
            <line x1="0" y1="-14" x2="0" y2="14" stroke="#FACC15" strokeWidth="3.6" strokeLinecap="round" />
            <line x1="-9" y1="-11" x2="9" y2="-11" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="-11" y1="0" x2="11" y2="0" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="-9" y1="11" x2="9" y2="11" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="0" cy="0" r="5" fill="#F8FAFC" stroke="#09090B" strokeWidth="1.4" />
            <circle cx="-1.6" cy="-0.8" r="1.1" fill="#09090B" />
            <circle cx="1.6" cy="-0.8" r="1.1" fill="#09090B" />
          </g>
        </g>
      );

    case 'blessed':
      // Thánh Celestine (Adepta Sororitas): Pure White-Gold Feathered Angel Wings + Iron Halo + Blazing Golden Fleur-de-Lys
      return (
        <g>
          {/* Radiant Pure White-Gold Feathered Living Saint Wings */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 104px' }}>
            <path
              d="M44,106 C30,72 8,54 2,34 C22,44 42,60 56,88 Z"
              fill="#FFFFFF"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <path
              d="M48,112 C28,88 12,78 4,62 C26,68 46,80 60,100 Z"
              fill="#FEF9C3"
              stroke="#FACC15"
              strokeWidth="1.6"
            />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 176px', animationDelay: '-0.9s' }}>
            <path
              d="M44,174 C30,208 8,226 2,246 C22,236 42,220 56,192 Z"
              fill="#FFFFFF"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <path
              d="M48,168 C28,192 12,202 4,218 C26,212 46,200 60,180 Z"
              fill="#FEF9C3"
              stroke="#FACC15"
              strokeWidth="1.6"
            />
          </g>
          {/* Iconic Adepta Sororitas Fleur-de-Lys inside Golden Iron Halo */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#7F1D1D" stroke="#FEF08A" strokeWidth="2.2" />
            <path
              d="M0,-14 C3,-6 3,0 0,7 C-3,0 -3,-6 0,-14 Z M-11,-3 C-10,-9 -4,-7 -2,2 C-7,1 -10,0 -11,-3 Z M11,-3 C10,-9 4,-7 2,2 C7,1 10,0 11,-3 Z"
              fill="#FEF08A"
              stroke="#92400E"
              strokeWidth="1.1"
            />
            <line x1="-8" y1="5" x2="8" y2="5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M0,5 L0,13" stroke="#FEF08A" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'doomsday_dice':
      // Tzeentch (Architect of Fate): Iridescent Lord of Change Feathers + Floating Arcane Die + Authentic Mark of Tzeentch
      return (
        <g>
          {/* Iridescent Lord of Change Feathers & Hovering Warp Die */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 102px' }}>
            <path d="M44,104 C28,74 10,58 2,42 C24,52 42,68 54,94 Z" fill="#2563EB" stroke="#FACC15" strokeWidth="1.8" />
            <circle cx="24" cy="68" r="4" fill="#E879F9" stroke="#FACC15" strokeWidth="1.2" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 176px', animationDelay: '-0.8s' }}>
            <rect
              x="14"
              y="162"
              width="28"
              height="28"
              rx="6"
              fill="#1E1B4B"
              stroke="#38BDF8"
              strokeWidth="2.2"
              transform="rotate(14 28 176)"
            />
            <circle cx="23" cy="171" r="2.2" fill="#FACC15" />
            <circle cx="33" cy="171" r="2.2" fill="#E879F9" />
            <circle cx="28" cy="176" r="2.4" fill="#38BDF8" />
            <circle cx="23" cy="181" r="2.2" fill="#E879F9" />
            <circle cx="33" cy="181" r="2.2" fill="#FACC15" />
          </g>
          {/* Mark of Tzeentch (Twin Flame-Horns + Shifting Crescent + All-Seeing Eye) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#0F0C29" stroke="#38BDF8" strokeWidth="2.2" />
            <path d="M-12,-4 A12,12 0 1 0 12,-4" fill="none" stroke="#FACC15" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M-10,-4 C-13,-12 -6,-15 -2,-10 M10,-4 C13,-12 6,-15 2,-10" fill="none" stroke="#E879F9" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-10,1 Q0,-7 10,1 Q0,9 -10,1 Z" fill="#1E1B4B" stroke="#38BDF8" strokeWidth="1.8" />
            <circle cx="0" cy="1" r="3.4" fill="#FACC15" />
            <ellipse cx="0" cy="1" rx="1.2" ry="3" fill="#0F0C29" />
          </g>
        </g>
      );

    case 'exorcist':
      // Kaldor Draigo (Grey Knights): Unpainted Silver Aegis Terminator Cuff + Psychic Wards + Sword-Piercing-Book Crest
      return (
        <g>
          {/* Heavy Aegis Silver Terminator Vambrace with Glowing Cyan Psychic Wards & Red Purity Seal */}
          <path d="M12,100 L48,94 L54,186 L12,180 Z" fill="#475569" stroke="#F8FAFC" strokeWidth="2.4" />
          <line x1="20" y1="114" x2="44" y2="112" stroke="#38BDF8" strokeWidth="2.2" />
          <line x1="20" y1="166" x2="44" y2="168" stroke="#38BDF8" strokeWidth="2.2" />
          <circle cx="32" cy="140" r="7.5" fill="#991B1B" stroke="#FACC15" strokeWidth="1.8" />
          {/* Iconic Grey Knights Emblem: Nemesis Sword Piercing the Liber Daemonica Book */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#0F172A" stroke="#FACC15" strokeWidth="2.2" />
            {/* Open Book Pages */}
            <path d="M-13,-7 L-1,-5 L-1,9 L-13,7 Z M13,-7 L1,-5 L1,9 L13,7 Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.4" />
            {/* Glowing Nemesis Sword vertically piercing the book */}
            <polygon points="0,-16 3,-7 3,10 0,15 -3,10 -3,-7" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.2" />
            <line x1="-8" y1="-9" x2="8" y2="-9" stroke="#FACC15" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'archfiend':
      // Horus Lupercal (Warmaster of Chaos): Left = Serpent's Scales & Luna Wolf Pelt; Right = Talon of Horus Bolters; Eye of Horus on both
      return (
        <g>
          {/* Warmaster Serpent's Scales Vambrace + Luna Wolves Fur Mantle Trim */}
          <path d="M10,100 L48,94 L54,186 L10,180 Z" fill="#1C1917" stroke="#FACC15" strokeWidth="2.6" />
          {side === 'right' ? (
            <>
              {/* Talon of Horus Twin Storm-Bolter Housing */}
              <rect x="16" y="76" width="32" height="22" rx="4" fill="#292524" stroke="#FACC15" strokeWidth="2.2" />
              <circle cx="45" cy="83" r="3" fill="#EF4444" />
              <circle cx="45" cy="91" r="3" fill="#EF4444" />
            </>
          ) : (
            <>
              {/* Luna Wolves Fur Pelt Tufts along Warmaster Vambrace */}
              <path d="M12,98 L20,82 L28,96 L36,80 L44,96" fill="#E7E5E4" stroke="#44403C" strokeWidth="1.6" />
              <path d="M12,182 L20,198 L28,184 L36,200 L44,184" fill="#E7E5E4" stroke="#44403C" strokeWidth="1.6" />
            </>
          )}
          {/* Blazing Eye of Horus (Con Mắt Horus) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#140204" stroke="#FACC15" strokeWidth="2.4" />
            <path d="M-16,0 Q0,-13 16,0 Q0,13 -16,0 Z" fill="#EF4444" stroke="#FDE047" strokeWidth="2" />
            <ellipse cx="0" cy="0" rx="2.8" ry="9" fill="#090404" />
            <circle cx="-3" cy="-2" r="1.8" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'sovereign':
      // Hoàng Đế Nhân Loại (Emperor of Mankind): Imperial Crimson & Solar Sunburst Cuff + Two-Headed Imperial Aquila
      return (
        <g>
          {/* Radiant Solar Sunburst & Imperial Crimson Cuff */}
          <path
            d="M12,100 L28,80 L36,96 L48,84 L54,104 L54,176 L48,196 L36,184 L28,200 L12,180 Z"
            fill="#991B1B"
            stroke="#FEF08A"
            strokeWidth="2.4"
          />
          <circle cx="34" cy="140" r="9" fill="#FEF08A" stroke="#B45309" strokeWidth="2" />
          <circle cx="34" cy="140" r="4" fill="#FFFFFF" />
          {/* Supreme Two-Headed Imperial Aquila (Đại Bàng Hai Đầu Đế Chế) on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="19" fill="#451A03" stroke="#FEF08A" strokeWidth="2.4" />
            {/* Twin Eagle Wings */}
            <path
              d="M-16,-7 L-4,-3 L-4,8 L-15,5 Z M16,-7 L4,-3 L4,8 L15,5 Z"
              fill="#FACC15"
              stroke="#FEFCE8"
              strokeWidth="1.2"
            />
            {/* Twin Eagle Heads facing left & right */}
            <path
              d="M-5,-5 L-7,-12 L-11,-11 L-5,-8 L0,-5 L5,-8 L11,-11 L7,-12 L5,-5 L3,12 L-3,12 Z"
              fill="#FEFCE8"
            />
            <circle cx="0" cy="2" r="2.8" fill="#DC2626" />
          </g>
        </g>
      );

    case 'aegis':
      // Rogal Dorn (Imperial Fists): Crenellated Fortress-Wall Cuff + Iconic Black Clenched Fist inside Golden Laurel Circle
      return (
        <g>
          {/* Fortress Battlement (Crenellated Wall) Black & Auric Gold Vambrace */}
          <path
            d="M12,100 L48,96 L54,184 L12,180 Z"
            fill="#18181B"
            stroke="#FACC15"
            strokeWidth="2.6"
          />
          {/* Fortress Battlement Notches along Cuff Edge */}
          <path
            d="M44,104 L51,104 L51,116 L44,116 L44,128 L51,128 L51,152 L44,152 L44,164 L51,164 L51,176 L44,176"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="2.6"
          />
          {/* Iconic Imperial Fists Black Clenched Fist inside Golden Circle on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#FEF08A" stroke="#18181B" strokeWidth="2.8" />
            <circle cx="0" cy="0" r="14" fill="none" stroke="#B45309" strokeWidth="1.5" strokeDasharray="3 2" />
            {/* Clenched Black Fist Silhouette */}
            <rect x="-8" y="-8" width="16" height="12" rx="3" fill="#18181B" />
            <rect x="-6" y="4" width="12" height="6" rx="1.5" fill="#18181B" />
            <line x1="-4" y1="-8" x2="-4" y2="-1" stroke="#FEF08A" strokeWidth="1.3" />
            <line x1="0" y1="-8" x2="0" y2="-1" stroke="#FEF08A" strokeWidth="1.3" />
            <line x1="4" y1="-8" x2="4" y2="-1" stroke="#FEF08A" strokeWidth="1.3" />
          </g>
        </g>
      );

    case 'bloodfury':
      // Sanguinius (Blood Angels — The Great Angel): Pure White Angelic Wings + Crimson-Gold Artificer Cuff + Winged Blood Drop
      return (
        <g>
          {/* Noble Pure White Angelic Wings sweeping from crimson-gold vambrace */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 104px' }}>
            <path d="M44,106 C28,70 8,52 2,32 C24,44 44,62 58,90 Z" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.8" />
            <path d="M48,112 C30,88 14,76 6,62 C26,70 46,82 58,100 Z" fill="#F8FAFC" stroke="#FACC15" strokeWidth="1.4" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 176px', animationDelay: '-0.85s' }}>
            <path d="M44,174 C28,210 8,228 2,248 C24,236 44,218 58,190 Z" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.8" />
            <path d="M48,168 C30,192 14,204 6,218 C26,210 46,198 58,180 Z" fill="#F8FAFC" stroke="#FACC15" strokeWidth="1.4" />
          </g>
          {/* Iconic Blood Angels Winged Crimson Blood Drop on Golden Artificer Dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#450A0A" stroke="#FEF08A" strokeWidth="2.2" />
            {/* Twin White-Gold Angel Wings flanking the Blood Drop */}
            <path d="M-16,-6 L-6,-2 L-6,6 L-14,3 Z M16,-6 L6,-2 L6,6 L14,3 Z" fill="#FFFFFF" />
            {/* Glowing Crimson Blood Drop */}
            <path
              d="M0,-12 C5,-4 8,1 8,5 C8,10 4.5,13 0,13 C-4.5,13 -8,10 -8,5 C-8,1 -5,-4 0,-12 Z"
              fill="#EF4444"
              stroke="#FEF08A"
              strokeWidth="1.5"
            />
            <circle cx="-2" cy="4" r="1.8" fill="#FFE4E6" />
          </g>
        </g>
      );

    case 'four_horsemen':
      // Jaghatai Khan (White Scars): Pearl-White & Crimson Chogorian Lamellar Cuff + Iconic White Scars Lightning Bolt
      return (
        <g>
          {/* Chogorian Crimson-Red & Gold Lamellar Scale Vambrace */}
          <path d="M12,100 L48,92 L54,188 L12,180 Z" fill="#991B1B" stroke="#F59E0B" strokeWidth="2.4" />
          {/* White Scars Jagged Red-White Tribal Zigzags */}
          <path
            d="M18,112 L28,122 L18,132 L28,142 L18,152 L28,162 L18,172"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <line x1="40" y1="104" x2="44" y2="176" stroke="#FACC15" strokeWidth="2.4" />
          {/* Iconic White Scars Golden-Red Lightning Bolt on Crimson Sun */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.6" />
            <circle cx="0" cy="0" r="12" fill="#DC2626" />
            <polygon
              points="4,-15 -8,1 0,1 -5,15 9,-1 1,-1"
              fill="#FACC15"
              stroke="#78350F"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      );

    case 'beast_tamer':
      // Vulkan (Salamanders — Lord of Drakes): Obsidian Firedrake Scales + Nocturne Forge Flames + Salamanders Anvil & Flame Crest
      return (
        <g>
          {/* Nocturne Volcanic Obsidian & Firedrake Scale Vambrace */}
          <path d="M12,100 L48,94 L54,186 L12,180 Z" fill="#1C1917" stroke="#F59E0B" strokeWidth="2.4" />
          {/* Layered Firedrake Scales */}
          <path d="M18,114 Q28,108 38,114 M18,132 Q28,126 38,132 M18,150 Q28,144 38,150 M18,168 Q28,162 38,168" fill="none" stroke="#22C55E" strokeWidth="2.4" strokeLinecap="round" />
          {/* Rising Nocturne Forge Embers */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 140px' }}>
            <path d="M22,98 C28,74 44,68 48,88 C38,88 36,94 34,100 Z" fill="#F97316" stroke="#FACC15" strokeWidth="1.4" />
            <path d="M22,182 C28,206 44,212 48,192 C38,192 36,186 34,180 Z" fill="#F97316" stroke="#FACC15" strokeWidth="1.4" />
          </g>
          {/* Salamanders Forge Flame & Hammer-Anvil Crest on Emerald Dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#052E16" stroke="#F59E0B" strokeWidth="2.4" />
            {/* Volcanic Forge Flame */}
            <path
              d="M0,-15 C7,-7 10,1 6,9 C3,13 -3,13 -6,9 C-10,1 -7,-7 0,-15 Z"
              fill="#F97316"
            />
            <path
              d="M0,-8 C4,-2 5,3 3,8 C1,10 -1,10 -3,8 C-5,3 -4,-2 0,-8 Z"
              fill="#FEF08A"
            />
            {/* Blacksmith Anvil Silhouette */}
            <path d="M-11,5 L11,5 L8,11 L-8,11 Z" fill="#1C1917" stroke="#FACC15" strokeWidth="1.2" />
          </g>
        </g>
      );

    case 'nurgle':
      // Mortarion (Death Guard — Nurgle): Rusted Brass Censer Trim + Triple-Ring Mark of Nurgle + Plague Spores
      return (
        <g>
          <path d="M12,102 L48,96 L52,184 L12,178 Z" fill="#422006" stroke="#B45309" strokeWidth="2.4" />
          <g className="deity-ornament-spin" style={{ transformOrigin: '84px 140px' }}>
            <circle cx="84" cy="126" r="10" fill="#1A2E05" stroke="#84CC16" strokeWidth="2.6" />
            <circle cx="72" cy="147" r="10" fill="#1A2E05" stroke="#84CC16" strokeWidth="2.6" />
            <circle cx="96" cy="147" r="10" fill="#1A2E05" stroke="#84CC16" strokeWidth="2.6" />
            <circle cx="84" cy="140" r="4.5" fill="#BEF264" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 140px' }}>
            <circle cx="42" cy="116" r="5" fill="#84CC16" opacity="0.75" />
            <circle cx="52" cy="164" r="4" fill="#BEF264" opacity="0.7" />
            <circle cx="28" cy="142" r="4" fill="#84CC16" opacity="0.85" />
          </g>
        </g>
      );

    case 'slaanesh':
      // Fulgrim (Emperor's Children — Slaanesh): Gilded Phoenician Wing Filigree + Sonic Wave Rings + Mark of Slaanesh
      return (
        <g>
          {/* Gilded Phoenician Wing Filigree on Purple-Pink Cuff */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 104px' }}>
            <path d="M44,104 C30,74 14,60 6,46 C26,56 44,70 56,94 Z" fill="#581C87" stroke="#FACC15" strokeWidth="1.8" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 176px', animationDelay: '-0.8s' }}>
            <path d="M44,176 C30,206 14,220 6,234 C26,224 44,210 56,186 Z" fill="#581C87" stroke="#FACC15" strokeWidth="1.8" />
          </g>
          {/* Rotating pink-violet sonic wave rings & golden Mark of Slaanesh */}
          <g className="deity-ornament-spin-rev" style={{ transformOrigin: '84px 140px' }}>
            <circle cx="84" cy="140" r="18" fill="none" stroke="#EC4899" strokeWidth="2" strokeDasharray="5 3" opacity="0.85" />
            <circle cx="84" cy="140" r="11" fill="#581C87" fillOpacity="0.65" stroke="#FACC15" strokeWidth="2.2" />
            <path
              d="M78,131 A8,8 0 1 0 90,131"
              fill="none"
              stroke="#FDE047"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <line x1="84" y1="124" x2="84" y2="156" stroke="#F472B6" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '38px 140px' }}>
            <path d="M22,118 Q40,128 22,140 Q40,152 22,162" fill="none" stroke="#F472B6" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M36,122 Q50,131 36,140 Q50,149 36,158" fill="none" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          </g>
        </g>
      );

    case 'orks':
      if (side === 'right') {
        // Mork (Xảo Quyệt Nhưng Tàn Bạo): Mekboy cyber-hand with giant scrap-wrench & yellow-green WAAAGH! lightning
        return (
          <g>
            {/* Spinning Ork Scrap Gear on wrist */}
            <g className="deity-ornament-spin" style={{ transformOrigin: '34px 138px' }}>
              <circle cx="34" cy="138" r="18" fill="#1E293B" stroke="#FACC15" strokeWidth="3.2" strokeDasharray="7 4" />
              <circle cx="34" cy="138" r="9" fill="#4D7C0F" stroke="#BEF264" strokeWidth="1.8" />
            </g>
            {/* Giant Bolted Mekboy Wrench strapped across forearm & dorsum */}
            <path
              d="M28,84 L44,72 L52,82 L44,92 L68,128 L96,138 L92,148 L60,136 L34,96 L22,94 Z"
              fill="#94A3B8"
              stroke="#090D12"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="66" cy="133" r="4" fill="#FACC15" stroke="#090D12" strokeWidth="1.5" />
            {/* Crackling yellow-green Mekboy lightning arcs */}
            <g className="deity-ornament-flutter" style={{ transformOrigin: '86px 138px' }}>
              <path
                d="M66,116 L78,126 L70,138 L92,148 L82,164"
                fill="none"
                stroke="#FACC15"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M72,112 L86,124 L78,136 L100,146"
                fill="none"
                stroke="#A3E635"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        );
      }
      // Gork (Tàn Bạo Nhưng Xảo Quyệt): Riveted scrap-iron Ork war-plate, red warpaint & horned iron jaw emblem
      return (
        <g>
          {/* Heavy riveted scrap-iron bracer with jagged spikes */}
          <path
            d="M12,102 L48,94 L54,184 L12,176 Z"
            fill="#334155"
            stroke="#091204"
            strokeWidth="2.8"
          />
          <polygon points="18,96 28,74 38,94" fill="#94A3B8" stroke="#091204" strokeWidth="2" />
          <polygon points="18,180 28,202 38,182" fill="#94A3B8" stroke="#091204" strokeWidth="2" />
          <circle cx="24" cy="116" r="3" fill="#FACC15" />
          <circle cx="24" cy="140" r="3.4" fill="#EF4444" />
          <circle cx="24" cy="164" r="3" fill="#FACC15" />
          {/* Grinning Iron-Jaw WAAAGH! Glyph on dorsum */}
          <g transform="translate(86, 138)">
            <polygon
              points="-16,-14 16,-14 18,4 10,16 -10,16 -18,4"
              fill="#1E293B"
              stroke="#FACC15"
              strokeWidth="2.4"
            />
            <circle cx="-6" cy="-4" r="3" fill="#EF4444" />
            <circle cx="6" cy="-4" r="3" fill="#EF4444" />
            <path d="M-10,6 L-6,11 L-2,6 L2,11 L6,6 L10,11" fill="none" stroke="#FEFCE8" strokeWidth="2.2" />
          </g>
        </g>
      );

    case 'tyranids':
      return (
        <g>
          {/* Twin Curved Bone Sabres (Tứ Kiếm Xương) extending from chitin wrist dripping green bio-acid */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 104px' }}>
            <path
              d="M42,104 C28,76 14,54 2,38 C24,48 44,68 58,96 Z"
              fill="#FFFBEB"
              stroke="#581C87"
              strokeWidth="2.2"
            />
            <path d="M12,50 Q24,62 34,76" fill="none" stroke="#84CC16" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="14" cy="64" r="3" fill="#A3E635" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 176px', animationDelay: '-0.85s' }}>
            <path
              d="M42,176 C28,204 14,226 2,242 C24,232 44,212 58,184 Z"
              fill="#FFFBEB"
              stroke="#581C87"
              strokeWidth="2.2"
            />
            <path d="M12,230 Q24,218 34,204" fill="none" stroke="#84CC16" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="18" cy="216" r="3" fill="#A3E635" />
          </g>
          {/* Chitin Hive-Mind Synaptic Node on dorsum */}
          <g transform="translate(86, 138)">
            <polygon
              points="0,-19 15,-6 11,16 0,20 -11,16 -15,-6"
              fill="#3B0764"
              stroke="#F5E6D3"
              strokeWidth="2.2"
            />
            <circle cx="0" cy="-2" r="7" fill="#A21CAF" stroke="#F0ABFC" strokeWidth="1.6" />
            <circle cx="0" cy="-2" r="3.2" fill="#A3E635" />
            <line x1="-10" y1="8" x2="10" y2="8" stroke="#84CC16" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      );
    case 'knights':
      // Canis Rex — Questoris Freedom's Hand brass-riveted plate + crimson heraldic banner + cyan Ion Shield hex crest
      return (
        <g>
          {/* Twin crimson-gold knight pennant ribbons streaming from vambrace */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 96px' }}>
            <path
              d="M36,96 C20,82 8,66 2,52 L16,58 C24,70 36,80 48,92 Z"
              fill="#991B1B"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <line x1="12" y1="62" x2="36" y2="84" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 184px', animationDelay: '-0.8s' }}>
            <path
              d="M36,184 C20,198 8,214 2,228 L16,222 C24,210 36,200 48,188 Z"
              fill="#991B1B"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <line x1="12" y1="218" x2="36" y2="196" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          {/* Hexagonal Ion Shield + Questoris Knight Crest on dorsum */}
          <g transform="translate(86, 140)">
            <polygon
              points="0,-22 19,-11 19,11 0,22 -19,11 -19,-11"
              fill="#0C1929"
              fillOpacity="0.88"
              stroke="#38BDF8"
              strokeWidth="2.4"
            />
            <polygon
              points="0,-15 13,-7.5 13,7.5 0,15 -13,7.5 -13,-7.5"
              fill="#7F1D1D"
              stroke="#F59E0B"
              strokeWidth="1.8"
            />
            {/* Questoris Knight Visor */}
            <path d="M-8,-4 L0,-9 L8,-4 L6,7 L0,11 L-6,7 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="1.4" />
            <line x1="-5" y1="-1" x2="5" y2="-1" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
            {/* 4 Brass Corner Rivets */}
            <circle cx="-13" cy="-8" r="1.8" fill="#FDE047" />
            <circle cx="13" cy="-8" r="1.8" fill="#FDE047" />
            <circle cx="-13" cy="8" r="1.8" fill="#FDE047" />
            <circle cx="13" cy="8" r="1.8" fill="#FDE047" />
          </g>
        </g>
      );
    case 'deathwatch':
      // Watch Captain Artemis — Silver-Steel Deathwatch Inquisition =I= Rosette, crimson targeting crosshairs & black-red purity ribbons
      return (
        <g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 98px' }}>
            <path
              d="M36,98 C20,84 8,68 2,54 L15,60 C24,72 35,82 47,94 Z"
              fill="#18181B"
              stroke="#CBD5E1"
              strokeWidth="1.8"
            />
            <line x1="12" y1="64" x2="36" y2="86" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 182px', animationDelay: '-0.7s' }}>
            <path
              d="M36,182 C20,196 8,212 2,226 L15,220 C24,208 35,198 47,186 Z"
              fill="#18181B"
              stroke="#CBD5E1"
              strokeWidth="1.8"
            />
            <line x1="12" y1="216" x2="36" y2="194" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g transform="translate(86, 140)">
            <circle cx="0" cy="0" r="21" fill="#09090B" fillOpacity="0.88" stroke="#CBD5E1" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="16" fill="none" stroke="#EF4444" strokeWidth="1.2" strokeDasharray="4 3" />
            {/* Iconic Deathwatch Inquisition 'I' */}
            <path
              d="M-9,-12 H9 V-8 H3 V8 H9 V12 H-9 V8 H-3 V-8 H-9 Z"
              fill="#E2E8F0"
              stroke="#0F172A"
              strokeWidth="1.1"
            />
            {/* Three horizontal bars across the I */}
            <line x1="-11" y1="-4" x2="11" y2="-4" stroke="#94A3B8" strokeWidth="1.4" />
            <line x1="-11" y1="4" x2="11" y2="4" stroke="#94A3B8" strokeWidth="1.4" />
            {/* Crimson Targeting Skull Eye */}
            <circle cx="0" cy="0" r="4.2" fill="#991B1B" stroke="#EF4444" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="1.6" fill="#FEE2E2" />
          </g>
        </g>
      );
  }
}

interface FingerConfig {
  id: string;
  pivotX: number;
  pivotY: number;
  delay: string;
  bodyPath: string;
  highlightPath: string;
  knucklePath: string;
  nailPath: string;
  ringX?: number;
  ringY?: number;
}

/**
 * Anatomically sculpted side-gripping 4 fingers (Index, Middle, Ring, Pinky)
 * adapting silhouette to each Deity's archetype (slender grace, armored plate, razor claws, etc.)
 */
function getFingerConfigs(archetype: HandArchetype): FingerConfig[] {
  const isClaw = archetype === 'demon_claw' || archetype === 'abyssal_tentacle';
  const isPrism = archetype === 'crystal_prism';

  if (isClaw) {
    return [
      {
        id: 'index',
        pivotX: 112,
        pivotY: 96,
        delay: '0s',
        bodyPath: 'M108,85 C132,78 158,82 178,94 C188,100 184,112 170,111 C152,107 132,108 110,111 Z',
        highlightPath: 'M116,90 C138,85 158,88 172,96',
        knucklePath: 'M140,84 L138,107 M162,88 L159,108',
        nailPath: 'M172,91 L202,106 L170,110 Z',
      },
      {
        id: 'middle',
        pivotX: 116,
        pivotY: 124,
        delay: '-0.48s',
        bodyPath: 'M112,113 C138,108 166,112 186,124 C196,130 192,142 176,141 C156,138 136,138 114,140 Z',
        highlightPath: 'M120,118 C144,114 166,117 180,126',
        knucklePath: 'M146,113 L144,137 M170,117 L166,138',
        nailPath: 'M179,120 L209,136 L176,140 Z',
      },
      {
        id: 'ring',
        pivotX: 114,
        pivotY: 152,
        delay: '-0.96s',
        bodyPath: 'M110,141 C134,138 160,142 178,153 C188,159 183,170 168,169 C150,166 132,166 112,167 Z',
        highlightPath: 'M118,146 C140,144 160,147 172,155',
        knucklePath: 'M142,142 L140,164 M164,146 L160,166',
        nailPath: 'M171,149 L200,165 L168,168 Z',
        ringX: 132,
        ringY: 154,
      },
      {
        id: 'pinky',
        pivotX: 108,
        pivotY: 178,
        delay: '-1.44s',
        bodyPath: 'M104,168 C126,166 146,170 162,180 C170,186 165,196 152,195 C136,192 120,191 104,191 Z',
        highlightPath: 'M112,173 C130,172 146,175 156,182',
        knucklePath: 'M132,170 L130,190',
        nailPath: 'M156,177 L184,193 L152,194 Z',
      },
    ];
  }

  if (isPrism) {
    return [
      {
        id: 'index',
        pivotX: 112,
        pivotY: 96,
        delay: '0s',
        bodyPath: 'M110,86 L152,82 L182,94 L180,108 L148,108 L110,109 Z',
        highlightPath: 'M114,91 L150,87 L176,97',
        knucklePath: 'M148,83 L146,108 M168,89 L166,108',
        nailPath: 'M176,92 L196,99 L176,108 Z',
      },
      {
        id: 'middle',
        pivotX: 116,
        pivotY: 124,
        delay: '-0.48s',
        bodyPath: 'M114,114 L158,111 L190,123 L187,138 L154,138 L114,138 Z',
        highlightPath: 'M118,119 L156,116 L184,126',
        knucklePath: 'M154,112 L152,138 M174,117 L172,138',
        nailPath: 'M184,121 L204,129 L183,138 Z',
      },
      {
        id: 'ring',
        pivotX: 114,
        pivotY: 152,
        delay: '-0.96s',
        bodyPath: 'M112,142 L152,140 L182,152 L179,166 L148,166 L112,165 Z',
        highlightPath: 'M116,147 L150,145 L176,155',
        knucklePath: 'M148,141 L146,166 M168,146 L166,166',
        nailPath: 'M176,150 L195,158 L175,166 Z',
        ringX: 134,
        ringY: 153,
      },
      {
        id: 'pinky',
        pivotX: 108,
        pivotY: 178,
        delay: '-1.44s',
        bodyPath: 'M106,169 L140,168 L166,179 L163,192 L136,192 L106,190 Z',
        highlightPath: 'M110,174 L138,173 L160,182',
        knucklePath: 'M138,169 L136,192',
        nailPath: 'M160,177 L178,185 L159,192 Z',
      },
    ];
  }

  // Sculpted Realistic Human / Armored Gauntlet / Steampunk / Living Bark Anatomy
  return [
    {
      id: 'index',
      pivotX: 112,
      pivotY: 96,
      delay: '0s',
      bodyPath: 'M108,86 C132,81 160,84 180,92 C191,97 190,111 176,112 C156,112 132,110 110,111 Z',
      highlightPath: 'M116,91 C138,87 160,89 176,96',
      knucklePath: 'M142,85 Q145,98 141,110 M165,88 Q168,99 164,111',
      nailPath: 'M173,93 C182,94 188,99 186,106 C181,108 175,107 172,104 Z',
    },
    {
      id: 'middle',
      pivotX: 116,
      pivotY: 124,
      delay: '-0.48s',
      bodyPath: 'M112,114 C138,110 168,113 189,121 C200,126 199,141 184,142 C162,142 136,140 114,140 Z',
      highlightPath: 'M120,119 C144,116 168,118 184,125',
      knucklePath: 'M148,114 Q151,127 147,140 M172,117 Q175,129 171,141',
      nailPath: 'M181,122 C191,123 197,128 195,136 C189,138 183,137 180,133 Z',
    },
    {
      id: 'ring',
      pivotX: 114,
      pivotY: 152,
      delay: '-0.96s',
      bodyPath: 'M110,142 C134,139 162,142 180,150 C191,155 190,169 176,170 C154,170 132,167 112,167 Z',
      highlightPath: 'M118,147 C140,145 162,147 176,154',
      knucklePath: 'M144,142 Q147,155 143,167 M166,146 Q169,157 165,169',
      nailPath: 'M173,151 C182,152 188,157 186,164 C180,166 175,165 172,162 Z',
      ringX: 132,
      ringY: 154,
    },
    {
      id: 'pinky',
      pivotX: 108,
      pivotY: 178,
      delay: '-1.44s',
      bodyPath: 'M104,169 C126,167 148,170 164,178 C174,183 173,195 160,196 C142,196 122,193 104,192 Z',
      highlightPath: 'M112,174 C130,173 148,175 160,181',
      knucklePath: 'M134,170 Q137,181 133,193',
      nailPath: 'M157,179 C165,180 170,184 168,191 C163,192 158,192 156,189 Z',
    },
  ];
}

/**
 * High-Detail Layered Vector SVG Deity Hand (anatomical side-embracing silhouette with
 * individually articulated 60fps animated fingers, opposable thumb, realistic shading,
 * and bespoke per-Deity ornaments). Export name preserved for seamless imports.
 */
export const DeityPixelHandSvg: React.FC<{
  traitId: TraitId;
  side: 'left' | 'right';
  className?: string;
  animated?: boolean;
}> = React.memo(({ traitId, side, className = 'w-40 h-52', animated = true }) => {
  const uid = useId().replace(/:/g, '');
  const deity = DEITIES[traitId];
  const spec = getDeityHandSpec(traitId, side);
  const fingers = getFingerConfigs(spec.archetype);
  const isClaw = spec.archetype === 'demon_claw' || spec.archetype === 'abyssal_tentacle';
  const isArmored =
    spec.archetype === 'armored_gauntlet' || spec.archetype === 'clockwork_mech';

  const skinGradId = `dh-skin-${uid}`;
  const fingerGradId = `dh-fgr-${uid}`;
  const auraGradId = `dh-aura-${uid}`;
  const cuffGradId = `dh-cuff-${uid}`;

  return (
    <svg
      viewBox="0 0 214 268"
      className={className}
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      aria-label={`Bàn tay ${side === 'left' ? 'trái' : 'phải'} của ${deity.name}`}
    >
      <defs>
        <linearGradient id={skinGradId} x1="0%" y1="12%" x2="95%" y2="88%">
          <stop offset="0%" stopColor={spec.skinLight} />
          <stop offset="48%" stopColor={spec.skinMid} />
          <stop offset="100%" stopColor={spec.skinDark} />
        </linearGradient>
        <linearGradient id={fingerGradId} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor={spec.skinLight} />
          <stop offset="55%" stopColor={spec.skinMid} />
          <stop offset="100%" stopColor={spec.skinDark} />
        </linearGradient>
        <linearGradient id={cuffGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={spec.cuffSecondary} />
          <stop offset="55%" stopColor={spec.cuffPrimary} />
          <stop offset="100%" stopColor={spec.outline} />
        </linearGradient>
        <radialGradient id={auraGradId} cx="46%" cy="50%" r="52%">
          <stop offset="0%" stopColor={spec.auraColor} stopOpacity="0.62" />
          <stop offset="55%" stopColor={spec.auraColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={spec.auraColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Layer 1: Breathing Ambient Divine Aura */}
      <ellipse
        cx="94"
        cy="138"
        rx="88"
        ry="104"
        fill={`url(#${auraGradId})`}
        className={animated ? 'deity-aura-breathe' : undefined}
        style={animated ? { transformOrigin: '94px 138px' } : undefined}
      />

      {/* Layer 2: Opposable Thumb (articulated independently at top-inner grip) */}
      <g
        className={animated ? 'deity-thumb-anim' : undefined}
        style={animated ? { transformOrigin: '84px 92px' } : undefined}
      >
        {/* Cast shadow of thumb gripping the bezel */}
        <path
          d="M74,88 C94,64 122,42 150,42 C164,42 168,55 156,64 C138,74 118,84 96,100 Z"
          fill="#000000"
          opacity="0.38"
          transform="translate(2, 6)"
        />
        <path
          d="M72,88 C92,62 120,38 148,38 C162,38 166,52 154,62 C136,72 116,84 94,98 Z"
          fill={`url(#${fingerGradId})`}
          stroke={spec.outline}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Thumb highlight ridge & joint */}
        <path
          d="M84,82 C104,61 124,45 144,44"
          fill="none"
          stroke={spec.skinLight}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M118,56 Q125,65 123,74"
          fill="none"
          stroke={spec.outline}
          strokeWidth="1.8"
          opacity="0.55"
        />
        {/* Sculpted Thumbnail / Claw */}
        {isClaw ? (
          <path
            d="M148,39 L178,34 L154,58 Z"
            fill={spec.nailColor}
            stroke={spec.outline}
            strokeWidth="2"
          />
        ) : (
          <path
            d="M142,41 C152,40 160,44 159,53 C153,56 146,55 142,51 Z"
            fill={spec.nailColor}
            stroke={spec.nailGlow}
            strokeWidth="1.3"
          />
        )}
      </g>

      {/* Layer 3: Sculpted Forearm, Wrist & Anatomical Back-of-Hand (Dorsum) */}
      <g>
        {/* Deep drop-shadow under forearm & palm */}
        <path
          d="M4,108 L46,100 C66,86 92,82 116,86 C126,102 126,174 114,192 C92,198 66,192 46,180 L4,174 Z"
          fill="#000000"
          opacity="0.45"
          transform="translate(4, 7)"
        />

        {/* Forearm base */}
        <path
          d="M2,106 L52,98 L56,180 L2,174 Z"
          fill={`url(#${cuffGradId})`}
          stroke={spec.outline}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Anatomical Hand Dorsum / Metacarpals */}
        <path
          d="M46,98 C66,84 94,81 116,85 C124,96 126,120 126,138 C126,158 122,180 112,192 C92,197 66,192 46,180 C41,158 41,120 46,98 Z"
          fill={`url(#${skinGradId})`}
          stroke={spec.outline}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Realistic Dorsal Tendons & Specular Rim Lighting */}
        <path
          d="M54,106 C74,95 96,93 114,96"
          fill="none"
          stroke={spec.skinLight}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M58,124 C78,121 98,121 118,124"
          fill="none"
          stroke={spec.veinColor}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M58,152 C78,154 98,154 116,153"
          fill="none"
          stroke={spec.veinColor}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M54,174 C76,181 96,182 110,180"
          fill="none"
          stroke={spec.outline}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* Armored Knuckle Plate Bridge (for gauntlets & clockwork) */}
        {isArmored && (
          <path
            d="M104,88 L119,92 L122,182 L104,187 L109,138 Z"
            fill={spec.trimGold}
            stroke={spec.outline}
            strokeWidth="2"
            opacity="0.88"
          />
        )}

        {/* Sculpted Knuckle Mounds */}
        {[98, 126, 154, 180].map((ky, i) => (
          <ellipse
            key={i}
            cx={i === 1 ? 116 : i === 3 ? 108 : 113}
            cy={ky}
            rx="6"
            ry="7.5"
            fill={spec.skinLight}
            stroke={spec.outline}
            strokeWidth="1.6"
            opacity="0.72"
          />
        ))}
      </g>

      {/* Layer 4: Bespoke Per-Deity Wrist Cuff & Dorsal Signature Artwork */}
      {renderDeitySignature(traitId, spec, side)}

      {/* Layer 5: 4 Individually Articulated Gripping Fingers (60fps staggered flex!) */}
      {fingers.map((f) => (
        <g
          key={f.id}
          className={animated ? 'deity-finger-anim' : undefined}
          style={
            animated
              ? {
                  transformOrigin: `${f.pivotX}px ${f.pivotY}px`,
                  animationDelay: f.delay,
                }
              : undefined
          }
        >
          {/* Contact shadow cast onto the slot machine cabinet bezel */}
          <path
            d={f.bodyPath}
            fill="#000000"
            opacity="0.42"
            transform="translate(3, 6)"
          />
          {/* Finger body */}
          <path
            d={f.bodyPath}
            fill={`url(#${fingerGradId})`}
            stroke={spec.outline}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Top specular highlight along finger length */}
          <path
            d={f.highlightPath}
            fill="none"
            stroke={spec.skinLight}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.78"
          />
          {/* Anatomical knuckle creases / armor plate joints */}
          <path
            d={f.knucklePath}
            fill="none"
            stroke={isArmored ? spec.trimGold : spec.outline}
            strokeWidth={isArmored ? '2.2' : '1.8'}
            strokeLinecap="round"
            opacity={isArmored ? '0.9' : '0.52'}
          />
          {/* Royal Ring / Band on Ring Finger when applicable */}
          {spec.hasRing && f.ringX !== undefined && f.ringY !== undefined && (
            <g>
              <rect
                x={f.ringX - 4}
                y={f.ringY - 11}
                width="8"
                height="22"
                rx="3"
                fill={spec.trimGold}
                stroke={spec.outline}
                strokeWidth="1.6"
              />
              <circle
                cx={f.ringX}
                cy={f.ringY}
                r="4.2"
                fill={spec.ringColor || spec.trimGold}
                stroke="#FFFFFF"
                strokeWidth="1"
              />
            </g>
          )}
          {/* Sculpted Fingernail / Razor Talon / Crystal Tip */}
          <path
            d={f.nailPath}
            fill={spec.nailColor}
            stroke={isClaw ? spec.outline : spec.nailGlow}
            strokeWidth={isClaw ? '2' : '1.3'}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
});

DeityPixelHandSvg.displayName = 'DeityPixelHandSvg';

function getIdleClass(motion: DeityHandMotion, side: 'left' | 'right'): string {
  const dir = side === 'left' ? 'l' : 'r';
  switch (motion) {
    case 'float':
      return `deity-hand-idle-float-${dir}`;
    case 'grip':
      return `deity-hand-idle-grip-${dir}`;
    case 'clockwork':
      return `deity-hand-idle-clockwork-${dir}`;
    case 'eldritch':
      return `deity-hand-idle-eldritch-${dir}`;
    case 'flame':
      return `deity-hand-idle-flame-${dir}`;
    case 'harmonic':
      return `deity-hand-idle-harmonic-${dir}`;
  }
}

interface DeityHandsOverlayProps {
  traitId: TraitId;
  surgeSeq: number;
  emergeKey: string;
}

/**
 * Renders the 2 LARGE, detailed, articulated vector SVG hands of the featured Deity
 * emerging from the left and right shadows to embrace the slot machine cabinet from both sides
 * at a smooth 60fps! Positioned symmetrically on the upper-mid left & right flanks so they
 * hug the cabinet bezel dramatically without ever covering reels or colliding with the lever.
 */
export const DeityHandsOverlay: React.FC<DeityHandsOverlayProps> = React.memo(({
  traitId,
  surgeSeq,
  emergeKey,
}) => {
  const deity = DEITIES[traitId];
  const leftIdle = getIdleClass(deity.handMotion, 'left');
  const rightIdle = getIdleClass(deity.handMotion, 'right');

  return (
    <>
      {/* LEFT DEITY HAND — Large articulated hand embracing the left flank of the slot machine */}
      <div
        key={`emerge-l-${emergeKey}`}
        aria-hidden="true"
        className="pointer-events-none absolute top-[17%] sm:top-[15%] -left-[64px] sm:-left-[80px] xl:-left-[90px] z-30 select-none deity-hand-emerge-l"
      >
        <div
          key={surgeSeq > 0 ? `surge-l-${surgeSeq}` : 'idle-l'}
          className={surgeSeq > 0 ? 'deity-hand-surge-l' : ''}
        >
          <div className={`relative ${leftIdle}`}>
            <DeityPixelHandSvg
              traitId={traitId}
              side="left"
              className="relative w-[124px] h-[156px] sm:w-[158px] sm:h-[198px] xl:w-[178px] xl:h-[222px] drop-shadow-[0_14px_20px_rgba(0,0,0,0.88)]"
            />
          </div>
        </div>
      </div>

      {/* RIGHT DEITY HAND — Large symmetrical hand embracing the right flank above the lever */}
      <div
        key={`emerge-r-${emergeKey}`}
        aria-hidden="true"
        className="pointer-events-none absolute top-[17%] sm:top-[15%] -right-[64px] sm:-right-[80px] xl:-right-[90px] z-30 select-none deity-hand-emerge-r"
      >
        <div
          key={surgeSeq > 0 ? `surge-r-${surgeSeq}` : 'idle-r'}
          className={surgeSeq > 0 ? 'deity-hand-surge-r' : ''}
        >
          <div className={`relative ${rightIdle}`}>
            <DeityPixelHandSvg
              traitId={traitId}
              side="right"
              className="relative w-[124px] h-[156px] sm:w-[158px] sm:h-[198px] xl:w-[178px] xl:h-[222px] drop-shadow-[0_14px_20px_rgba(0,0,0,0.88)]"
            />
          </div>
        </div>
      </div>
    </>
  );
});
DeityHandsOverlay.displayName = 'DeityHandsOverlay';

/** Dual-hand side-embrace showcase used inside the Deity Codex modal (static by default for 60fps scrolling) */
export const DeityHandsPairPreview: React.FC<{
  traitId: TraitId;
  unlocked?: boolean;
  animated?: boolean;
}> = React.memo(({ traitId, unlocked = true, animated = false }) => {
  const deity = DEITIES[traitId];
  const leftIdle = animated ? getIdleClass(deity.handMotion, 'left') : '';
  const rightIdle = animated ? getIdleClass(deity.handMotion, 'right') : '';

  return (
    <div
      className={`relative flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 overflow-hidden shrink-0 ${
        animated ? '' : 'deity-preview-static'
      } ${
        unlocked
          ? 'border-amber-500/30 bg-[#120E0B]'
          : 'border-stone-800 bg-[#0B0908]'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${deity.accentHex}66, transparent 74%)`,
        }}
      />
      <div className={leftIdle}>
        <DeityPixelHandSvg
          traitId={traitId}
          side="left"
          animated={animated}
          className={`w-14 h-[70px] ${unlocked ? '' : 'opacity-85'}`}
        />
      </div>
      <div className={rightIdle}>
        <DeityPixelHandSvg
          traitId={traitId}
          side="right"
          animated={animated}
          className={`w-14 h-[70px] ${unlocked ? '' : 'opacity-85'}`}
        />
      </div>
    </div>
  );
});
DeityHandsPairPreview.displayName = 'DeityHandsPairPreview';

