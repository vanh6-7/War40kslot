import type { PixelSprite16 } from './achievementSpritesA';

/**
 * 42 bespoke 16x16 Warhammer 40,000 pixel-art sprites for Achievements Group C:
 * - Orks / Tyranids Mechanics (2)
 * - Chaos Undivided & Four Chaos Gods Mechanics (10)
 * - Imperial Knights Mechanics (4)
 * - Imperial & Xenos Signature Mechanics (8)
 * - Warhammer 40K Iconic Lore Bosses & Alliances (18)
 */
export const ACHIEVEMENT_SPRITES_C: Record<string, PixelSprite16> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ORKS & TYRANIDS MECHANICS (2)
  // ═══════════════════════════════════════════════════════════════════════════

  // Overheated exploding Ork Shoota (Kẹt Nòng)
  orks_misfire_chaos: {
    palette: { o: '#0B111C', r: '#EF4444', f: '#F97316', y: '#FACC15', w: '#FEF9C3', s: '#64748B', d: '#334155', g: '#16A34A' },
    grid: [
      '.......oo...o...',
      '.....ooffo.oyo..',
      '....offwwfoyyo..',
      '...ofrwyywffo...',
      '..ofrrryyyrfo...',
      '...oofrrrfoo....',
      '..ossssooo......',
      '.osddddssso.....',
      '.osdggdddsso....',
      '.osddddddddso...',
      '..oosssddssso...',
      '....oss..oss....',
      '...osdo..osdo...',
      '...ooo....ooo...',
      '................',
      '................',
    ],
  },

  // Massive Tyranid Digestion Pool / 1000 Biomass
  tyranids_biomass_1000: {
    palette: { o: '#0B111C', v: '#6B21A8', p: '#C084FC', g: '#22C55E', l: '#86EFAC', w: '#FEF9C3', d: '#14532D' },
    grid: [
      '...oo......oo...',
      '..ovpo....opvo..',
      '.ovvpo.oo.opvvo.',
      '.ovvpooggoopvvo.',
      '..ovvoglggovvo..',
      '.oovvoglggovvoo.',
      '.ovppgllwlgppvo.',
      '.ovvvgllllgvvvo.',
      '..ovvgddddgvvo..',
      '..ovvddddddvvo..',
      '...ovdggggdvo...',
      '...oodgllgdoo...',
      '....oodggdoo....',
      '.....oooooo.....',
      '................',
      '................',
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. CHAOS UNDIVIDED & FOUR CHAOS GODS MECHANICS (10)
  // ═══════════════════════════════════════════════════════════════════════════

  // Chaos Undivided Pact (Bắt tay tạm thời) — 4-color 8-pointed Chaos Star
  chaos_undivided_pact: {
    palette: { o: '#0B111C', r: '#EF4444', g: '#84CC16', c: '#06B6D4', m: '#EC4899', y: '#FACC15', w: '#FEF9C3', k: '#1E293B' },
    grid: [
      '.......oo.......',
      '..oo..orro..oo..',
      '.orro.orro.occo.',
      '..orroorroocco..',
      '...oroyyyyoco...',
      '....oykwwkyo....',
      '.oooykwyywkyooo.',
      'orrrykywwykyccco',
      'ogggykywwykymmmo',
      '.oooykwyywkyooo.',
      '....oykwwkyo....',
      '...ogoyyyyomo...',
      '..oggooggoommo..',
      '.oggo.oggo.ommo.',
      '..oo..oggo..oo..',
      '.......oo.......',
    ],
  },

  // Victory with Chaos Undivided — Crowned 4-color Chaos Star Trophy
  chaos_undivided_victory: {
    palette: { o: '#0B111C', y: '#FACC15', a: '#B45309', w: '#FEF9C3', r: '#EF4444', g: '#84CC16', c: '#06B6D4', m: '#EC4899' },
    grid: [
      '.oo...oooo...oo.',
      'oyyo.oywwyo.oyyo',
      'oyyyooyyyyooyyyo',
      '.oyyrrroocccyyo.',
      '.oyyrrywwyccyyo.',
      '..oyyrywwycyyo..',
      '..oyygywwymyyo..',
      '..oygggywmmmyo..',
      '...oayyyyyyao...',
      '.....oayyao.....',
      '....oaywwyao....',
      '...oayyyyyyao...',
      '..oaaaaaaaaaao..',
      '..oooooooooooo..',
      '................',
      '................',
    ],
  },

  // Khorne Laughs Survived — Flaming Brass Grinning Khorne Skull
  khorne_laughs_survived: {
    palette: { o: '#0B111C', r: '#DC2626', f: '#F97316', y: '#FACC15', w: '#FEF9C3', a: '#92400E', d: '#7F1D1D' },
    grid: [
      '....oo....oo....',
      '...offo..offo...',
      '..ofrrfooffrfo..',
      '..ofrryyyyrrfo..',
      '.ofrrywwwwyrrfo.',
      '.ofrrywrrwyrrfo.',
      '.ofrrywwwwyrrfo.',
      '..ofrywoowyfro..',
      '..ofrrwwwwrrfo..',
      '...oaywowwyao...',
      '...oaywwwwyao...',
      '....oayyyyao....',
      '.....oaaaao.....',
      '......oooo......',
      '................',
      '................',
    ],
  },

  // Khorne Axe Slams — Giant Crimson & Brass Chainaxe cleaving flame
  khorne_axe_slams: {
    palette: { o: '#0B111C', r: '#DC2626', d: '#7F1D1D', y: '#F59E0B', a: '#92400E', w: '#FEF08A', s: '#94A3B8', f: '#F97316' },
    grid: [
      '......oooo......',
      '....oorrrroo....',
      '...orrrwwrrro...',
      '..orrrsyyssryo..',
      '.orrrssyyssrrro.',
      '.osrrssyyssrrso.',
      '..osrrsyyssrrso.',
      '...oosryysooso..',
      '.....ooyyoo.....',
      '.....oayyao.....',
      '....offyyffo....',
      '...ofwwyywwfo...',
      '..offrryyrrffo..',
      '...ooooyyoooo...',
      '.......oo.......',
      '................',
    ],
  },

  // Nurgle Plague Garden — Bubbling emerald miasma spores & triple blisters
  nurgle_plague_garden: {
    palette: { o: '#0B111C', d: '#3F6212', g: '#84CC16', l: '#BEF264', w: '#ECFCCB', y: '#A3E635', b: '#14532D' },
    grid: [
      '......oooo......',
      '.....oglggo.....',
      '....oglwgggo....',
      '....oggggggo....',
      '..oooooddooooo..',
      '.oglggdggdglggo.',
      '.oglwgggggglwgo.',
      '.oggggggggggggo.',
      '..odddggggdddo..',
      '.oobddggggddboo.',
      '.obbbddggddbbbo.',
      '..obbbddddbbbo..',
      '...oobbbbbboo...',
      '.....oooooo.....',
      '................',
      '................',
    ],
  },

  // Nurgle Sevenfold Blessing — Glowing toxic '7' inside Plague Ring
  nurgle_sevenfold_blessing: {
    palette: { o: '#0B111C', d: '#365314', g: '#84CC16', l: '#BEF264', w: '#FEF9C3', y: '#FACC15' },
    grid: [
      '....oooooooo....',
      '..oodggggggdoo..',
      '.odggddddddggdo.',
      '.ogdwwwwwwwwdgo.',
      '.ogdwyllllwydgo.',
      '.ogdddddddlydgo.',
      '.ogddddddlyddgo.',
      '.ogdddddlydddgo.',
      '.ogddddlyddddgo.',
      '.ogdddlydddddgo.',
      '.ogdddlydddddgo.',
      '.odggddddddggdo.',
      '..oodggggggdoo..',
      '....oooooooo....',
      '................',
      '................',
    ],
  },

  // Slaanesh Sonic Encore — Magenta-Gold Noise Marine Sonic Blaster waves
  slaanesh_sonic_encore: {
    palette: { o: '#0B111C', m: '#EC4899', p: '#F472B6', v: '#7E22CE', y: '#FACC15', w: '#FDF2F8', s: '#475569' },
    grid: [
      '.........oo.....',
      '........opmo....',
      '....oo...opmo...',
      '...oyyo.o.opmo..',
      '..oyvvyoop.opmo.',
      '.ossvvvyoop.pmo.',
      '.osvvvvymwpopmo.',
      '.osvvvvywwpopmo.',
      '.ossvvvyoop.pmo.',
      '..oyvvyoop.opmo.',
      '...oyyo.o.opmo..',
      '....oo...opmo...',
      '........opmo....',
      '.........oo.....',
      '................',
      '................',
    ],
  },

  // Slaanesh Ecstasy Peak — Radiant Pink/Violet Overflowing Crystal Heart
  slaanesh_ecstasy_peak: {
    palette: { o: '#0B111C', m: '#EC4899', p: '#F472B6', v: '#7E22CE', w: '#FDF2F8', y: '#FACC15' },
    grid: [
      '.......oo.......',
      '..ooo.oyyo.ooo..',
      '.omppoooyooppmo.',
      '.omwwpmyyppwwmo.',
      '.omwppmmmmmppmo.',
      '.ompmmmwwmmmpmo.',
      '..ommmwwwwmmmo..',
      '..ovmmmwwmmmvo..',
      '...ovmmmmmmvo...',
      '....ovvmmvvo....',
      '.....ovvvvo.....',
      '......ovvo......',
      '......oyyo......',
      '.......oo.......',
      '................',
      '................',
    ],
  },

  // Tzeentch Warp Flux — Swirling Azure/Violet Transmutation Vortex
  tzeentch_warp_flux: {
    palette: { o: '#0B111C', c: '#06B6D4', l: '#67E8F9', b: '#2563EB', v: '#9333EA', m: '#E879F9', y: '#FACC15', w: '#FEF9C3' },
    grid: [
      '....oooooooo....',
      '...ovvmmmmvvo...',
      '..ovmccccccmvo..',
      '.ovmclbbbbclmvo.',
      '.ovmcbyyyycbmvo.',
      '.obmcbywwycbmbo.',
      '.obmcbywwycbmbo.',
      '.obmcbyyyycbmbo.',
      '.ovmclbbbbclmvo.',
      '..ovmccccccmvo..',
      '...ovvmmmmvvo...',
      '....oooooooo....',
      '.....oc..co.....',
      '....olc..clo....',
      '....oo....oo....',
      '................',
    ],
  },

  // Tzeentch Warp Rearrange — Cosmic Blue/Gold Arrows Shifting Grid Tiles
  tzeentch_warp_rearrange: {
    palette: { o: '#0B111C', c: '#06B6D4', l: '#67E8F9', v: '#9333EA', y: '#FACC15', w: '#FEF9C3', b: '#1E3A8A' },
    grid: [
      '..ooooo...oo....',
      '.obcccyo..oyo...',
      '.obcwwyo.oywyo..',
      '.obcccyoooyyyyo.',
      '..ooooo...oyo...',
      '..........oo....',
      '.....ooyyoo.....',
      '....oyvwwvyo....',
      '.....ooyyoo.....',
      '....oo..........',
      '...oyo...ooooo..',
      '.oyyyyo.oyccbo..',
      '..oywyo.oywwbo..',
      '...oyo..oyccbo..',
      '....oo...ooooo..',
      '................',
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. IMPERIAL KNIGHTS MECHANICS (4)
  // ═══════════════════════════════════════════════════════════════════════════

  // Knight Colossus Drops — 2x2 Golden-Iron Titan Stomp & Shockwave
  knights_colossus_drops: {
    palette: { o: '#0B111C', y: '#F59E0B', w: '#FEF3C7', s: '#94A3B8', d: '#475569', c: '#38BDF8', f: '#F97316' },
    grid: [
      '....oooooooo....',
      '...oyywwwwyyo...',
      '...oysddddsyo...',
      '...oysdccdsyo...',
      '...oysdccdsyo...',
      '...oysddddsyo...',
      '...oyyssssyyo...',
      '...oooooooooo...',
      '..offoooooooffo.',
      '.offyyssssyyffo.',
      'ofwwyssssssywwfo',
      '.offyyyyyyyyffo.',
      '..oooooooooooo..',
      '................',
      '................',
      '................',
    ],
  },

  // Knight Titan Resonance — Glowing 2x2 Cyan/Gold Core with Energy Beams
  knights_titan_resonance: {
    palette: { o: '#0B111C', y: '#F59E0B', w: '#FEF3C7', c: '#38BDF8', l: '#BAE6FD', b: '#0284C7' },
    grid: [
      '.......oo.......',
      '......oclo......',
      '....ooyccyoo....',
      '...oyyccccyyo...',
      '..oyyccwwccyyo..',
      '.ooyccwwwwccyoo.',
      'oclyccwwwwccylco',
      'oclyccwwwwccylco',
      '.ooyccwwwwccyoo.',
      '..oyyccwwccyyo..',
      '...oyyccccyyo...',
      '....ooyccyoo....',
      '......oclo......',
      '.......oo.......',
      '................',
      '................',
    ],
  },

  // Knight Lock Crusher — Armored Gauntlet Shattering Chains & 6-6-6
  knights_lock_crusher: {
    palette: { o: '#0B111C', y: '#F59E0B', w: '#FEF3C7', s: '#94A3B8', d: '#475569', r: '#EF4444', c: '#38BDF8' },
    grid: [
      '..oo........oo..',
      '.osso.oooo.osso.',
      '..osoyywwyyoso..',
      '...oyssssssyo...',
      '...oysccccsyo...',
      '...oyssssssyo...',
      '..ooyyssssyyoo..',
      '.orrssoooossrro.',
      'orwws.orrr.swwro',
      '.orrs.orwr.srro.',
      '..oo..orrr..oo..',
      '.....or..ro.....',
      '....or....ro....',
      '....oo....oo....',
      '................',
      '................',
    ],
  },

  // Knight Castellan Drop — Descending Castellan Plasma-Gold Core
  knights_castellan_drop: {
    palette: { o: '#0B111C', y: '#F59E0B', w: '#FEFCE8', c: '#38BDF8', l: '#BAE6FD', r: '#EF4444', f: '#F97316' },
    grid: [
      '......oooo......',
      '.....ofwwfo.....',
      '....offwwffo....',
      '...ofrrwwrrfo...',
      '..ooyyccccyyoo..',
      '..oyyccwwccyyo..',
      '..oyycwwwwcyyo..',
      '..oyycwwwwcyyo..',
      '..oyyccwwccyyo..',
      '..ooyyccccyyoo..',
      '...oyyssssyyo...'.replace(/s/g, 'y'),
      '....ooyyyyoo....',
      '.....ooccoo.....',
      '......oclo......',
      '.......oo.......',
      '................',
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. IMPERIAL & XENOS SIGNATURE MECHANICS (8)
  // ═══════════════════════════════════════════════════════════════════════════

  // Astra Artillery Barrage — Basilisk Cannon Firing Shells
  astra_artillery_barrage: {
    palette: { o: '#0B111C', g: '#4D7C0F', l: '#84CC16', s: '#64748B', d: '#334155', f: '#F97316', y: '#FACC15', w: '#FEF9C3', r: '#EF4444' },
    grid: [
      '..........ooo...',
      '.........offwo..',
      '........offwwfo.',
      '.......ofrryffo.',
      '......oossssoo..',
      '.....osssggso...',
      '....osssggso....',
      '...osssggso.....',
      '..ooggllggoo....',
      '.oggggggggggo...',
      '.oggggggggggo...',
      '.oosssddsssoo...',
      '..osddssddso....',
      '...oooooooo.....',
      '................',
      '................',
    ],
  },

  // Custodes Pure Radiance — Golden Auramite Starburst
  custodes_pure_radiance: {
    palette: { o: '#0B111C', y: '#FACC15', a: '#D97706', w: '#FEFCE8', r: '#DC2626', c: '#38BDF8' },
    grid: [
      '.......oo.......',
      '......oyyo......',
      '..o...oyyo...o..',
      '.oyo.oywwyo.oyo.',
      '..oyyoywwyoyyo..',
      '...oyywwwwyyo...',
      '.oooyywccwyyooo.',
      'oywwywcwwcwywwyo',
      '.oooyywccwyyooo.',
      '...oyywwwwyyo...',
      '..oyyoywwyoyyo..',
      '.oyo.oywwyo.oyo.',
      '..o...oyyo...o..',
      '......oyyo......',
      '.......oo.......',
      '................',
    ],
  },

  // Necron Gauss Sweep — Sweeping Emerald Disintegration Beam
  necron_gauss_sweep: {
    palette: { o: '#0B111C', g: '#22C55E', l: '#86EFAC', w: '#F0FDF4', d: '#1E293B', s: '#64748B', y: '#FACC15' },
    grid: [
      '................',
      '....oo..........',
      '...odso....oo...',
      '..oddso...oglo..',
      '.oddggso..oggo..',
      '.odggggsooooooo.',
      '.odgllgggglwwwgo',
      '.odgwwwwwwwwwww.',
      '.odgllgggglwwwgo',
      '.odggggsooooooo.',
      '.oddggso..oggo..',
      '..oddso...oglo..',
      '...odso....oo...',
      '....oo..........',
      '................',
      '................',
    ],
  },

  // Aeldari Fate Crits — Shimmering Cyan Strands of Fate & Golden Crit Star
  aeldari_fate_crits: {
    palette: { o: '#0B111C', c: '#06B6D4', l: '#67E8F9', y: '#FACC15', w: '#FEFCE8', b: '#0E7490' },
    grid: [
      '.......oo.......',
      '......oyyo......',
      '.....oywwyo.....',
      '..oo.oywwyo.oo..',
      '.oclooywwyoolco.',
      '.occcyywwyyccco.',
      '..occywwwwycco..',
      '..obcywwwwycbo..',
      '...obyywwyybo...',
      '..oobyoyyoyboo..',
      '.occl..yy..lcco.',
      '.occo..oo..occo.',
      '..oo........oo..',
      '................',
      '................',
      '................',
    ],
  },

  // Ultramarines Oath Reroll — Cobalt Purity Seal & Golden Reroll Loop
  ultra_oath_reroll: {
    palette: { o: '#0B111C', b: '#1D4ED8', l: '#60A5FA', y: '#FACC15', w: '#F8FAFC', r: '#DC2626' },
    grid: [
      '....oooooooo....',
      '..ooyyyyyyyyoo..',
      '.oyybbbbbbbbyyo.',
      '.oybbwwwwwwbbyo.',
      '.oybwbbllbbwbyo.',
      '..oywbbllbbwyo..',
      '...oywwbbwwyo...',
      '....ooyyyyoo....',
      '....orrrrrro....',
      '...orrwwwwrro...',
      '...orrwwwwrro...',
      '....orrrrrro....',
      '.....ooyyoo.....',
      '......oooo......',
      '................',
      '................',
    ],
  },

  // Tycoon Coin Heads — Gleaming Golden Rogue Trader Aquila Coin
  tycoon_coin_heads: {
    palette: { o: '#0B111C', y: '#FACC15', a: '#B45309', w: '#FEFCE8', r: '#DC2626' },
    grid: [
      '....oooooooo....',
      '..ooyywwwwyyoo..',
      '.oyywwyyyywwyyo.',
      '.oywyyyaayyywyo.',
      'oywyyywrrwyyywyo',
      'oyyyywrrrrwyyyyo',
      'oyyyywrrrrwyyyyo',
      'oyyyyawwwwayyyyo',
      'oyyyyaayyaayyyyo',
      '.oyyyaayyaayyyo.',
      '.oyyyaaaaaayyyo.',
      '..ooyyaaaayyoo..',
      '....oooooooo....',
      '................',
      '................',
      '................',
    ],
  },

  // Scholar Warp Steal — Psychic Hand Siphoning Violet Energy from 6-6-6
  scholar_warp_steal: {
    palette: { o: '#0B111C', b: '#2563EB', c: '#38BDF8', w: '#E0F2FE', v: '#9333EA', m: '#E879F9', r: '#EF4444' },
    grid: [
      '....oo....oo....',
      '...obco..ocbo...',
      '..obcwo..owcbo..',
      '..obcccoocccbo..',
      '...obcwwwwcbo...',
      '....ooccccoo....',
      '......ovvo......',
      '.....ovmmvo.....',
      '....ovmwwmvo....',
      '...oorrmmrroo...',
      '..orrrvmmvrrro..',
      '..orrrvvvvrrro..',
      '...oorrrrrroo...',
      '.....oooooo.....',
      '................',
      '................',
    ],
  },

  // Biologis STC Upgrade — Glowing Emerald-Gold STC Chip & Helix
  biologis_stc_upgrade: {
    palette: { o: '#0B111C', y: '#FACC15', a: '#B45309', g: '#10B981', l: '#6EE7B7', w: '#ECFDF5', d: '#064E3B' },
    grid: [
      '...oo.oooo.oo...',
      '..oyyoyyyyoyyo..',
      '.ooyyddddddyyoo.',
      '.oyyddgllgddyyo.',
      '.oyyddglwgddyyo.',
      '..oyddddgdddyo..',
      '.oyyddgllgddyyo.',
      '.oyyddwglgddyyo.',
      '..oyddddgdddyo..',
      '.oyyddgllgddyyo.',
      '.ooyyddddddyyoo.',
      '..oyyoyyyyoyyo..',
      '...oo.oooo.oo...',
      '................',
      '................',
      '................',
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. WARHAMMER 40K LORE BOSSES & ALLIANCES (18)
  // ═══════════════════════════════════════════════════════════════════════════

  // Fuck Erebus! — Cursed Word Bearers Tome Pierced by Golden Blade
  lore_screw_erebus: {
    palette: { o: '#0B111C', r: '#991B1B', p: '#EF4444', y: '#FACC15', w: '#FEFCE8', s: '#CBD5E1', k: '#1E293B' },
    grid: [
      '.......oo.......',
      '......oyyo......',
      '.....oywwyo.....',
      '...oooywwyooo...',
      '..orrrswwsrrro..',
      '..orkrswwsrkro..',
      '..orkpswwspkro..',
      '..orkrswwsrkro..',
      '..orkpswwspkro..',
      '..orkrswwsrkro..',
      '..orrrswwsrrro..',
      '...oooswwsooo...',
      '......osso......',
      '......oyyo......',
      '.......oo.......',
      '................',
    ],
  },

  // The Infinite and the Divine — Trazyn Emerald Cube vs Orikan Gold Hourglass
  lore_infinite_divine: {
    palette: { o: '#0B111C', g: '#22C55E', l: '#86EFAC', y: '#FACC15', w: '#FEFCE8', c: '#38BDF8', d: '#1E293B' },
    grid: [
      '................',
      '..oooo....oooo..',
      '.ogllgo..oywwyo.',
      '.ogwwgo..oyccyo.',
      '.oglggo...oyyo..',
      '.oggggo....oo...',
      '..oooo....oyyo..',
      '....ooyyyyoo....',
      '....oywwwwyo....',
      '....ooyyyyoo....',
      '..oooo....oyyo..',
      '.ogddgo...oyyo..',
      '.ogllgo..oyccyo.',
      '.oggggo..oywwyo.',
      '..oooo....oooo..',
      '................',
    ],
  },

  // The Iron Cage — Iron Warriors Hazard Stripes Shattered by Imperial Fist
  lore_iron_cage: {
    palette: { o: '#0B111C', y: '#FACC15', k: '#1E293B', s: '#94A3B8', w: '#FEF9C3', a: '#B45309' },
    grid: [
      '.oooooooooooooo.',
      '.oyykkyykkyykko.',
      '.okkyykkyykkyyo.',
      '.oyyoooooooooyo.',
      '.okkoossssookko.',
      '.oyyosywwysokyo.',
      '.okkosyyyysoyyo.',
      '.oyyosywwysoyyo.',
      '.okkosyyyysoyyo.',
      '.oyyoossssookko.',
      '.okkooooooooyyo.',
      '.oyykkyykkyykko.',
      '.okkyykkyykkyyo.',
      '.oooooooooooooo.',
      '................',
      '................',
    ],
  },

  // War for Armageddon — Burning World with Ork Choppa & Chainsword
  lore_armageddon_war: {
    palette: { o: '#0B111C', r: '#DC2626', f: '#F97316', y: '#FACC15', s: '#CBD5E1', d: '#475569', g: '#16A34A' },
    grid: [
      '.oo..........oo.',
      'osso..oooo..osso',
      '.ossorffrroosso.',
      '..osrfyyffrsoo..',
      '..ofrfyyyyfrfo..',
      '.ofrryyssyyrffo.',
      '.ofrryssssyrffo.',
      '..ofrrssssrrfo..',
      '..ofrrssssrrfo..',
      '...oogrssrgoo...',
      '..oggossssoyyo..',
      '.oggo..oo..oyyo.',
      '.ooo........ooo.',
      '................',
      '................',
      '................',
    ],
  },

  // Devastation of Baal — Shattered Ka'Bandha Skull & White Angel Wing
  lore_ka_bandha_baal: {
    palette: { o: '#0B111C', r: '#DC2626', d: '#7F1D1D', w: '#F8FAFC', s: '#CBD5E1', y: '#FACC15' },
    grid: [
      '.oo..........oo.',
      'orbo..oooo..owwo'.replace('b', 'r'),
      '.orroorrrroowwwo',
      '..ooorrdyyowswo.',
      '...orrddyyowso..',
      '...orrrddrowso..',
      '....orrrrowwo...',
      '....ooyyowwo....',
      '...oyywwowwo....',
      '..oyywwwowo.....',
      '..oyywwwo.......',
      '...ooyyo........',
      '.....oo.........',
      '................',
      '................',
      '................',
    ],
  },

  // Dies Irae — Imperator Titan Cathedral Silhouette in Fire
  lore_dies_irae: {
    palette: { o: '#0B111C', r: '#DC2626', f: '#F97316', y: '#FACC15', s: '#64748B', d: '#334155', w: '#FEF08A' },
    grid: [
      '.......oo.......',
      '....o.osso.o....',
      '...os.osso.so...',
      '..ossosssoosso..',
      '..osddddddddso..',
      '..osdrrddrrds...',
      '.oosddddddddsoo.',
      '.ofsdwddddwdsofo',
      'ofysddddddddsyfo',
      'ofysddssssddsffo',
      '.ofssddssddssfo.',
      '..osddsoosddso..',
      '..osddsoosddso..',
      '..ossssoosssso..',
      '..ooooo..ooooo..',
      '................',
    ],
  },

  // C'tan Slayer — Shattered Emerald-Gold Star God in Tesseract Vault
  lore_ctan_slayer: {
    palette: { o: '#0B111C', g: '#22C55E', l: '#86EFAC', y: '#FACC15', w: '#FEFCE8', c: '#06B6D4', d: '#1E293B' },
    grid: [
      '....oooooooo....',
      '..ooddggggddoo..',
      '.oddgglwwlggddo.',
      '.odgglwyywlggdo.',
      '.odglwywwywlggo.',
      '.odglwyyyywlggo.',
      '.odgglwyywlggdo.',
      '.oddgglwwlggddo.',
      '..ooddggggddoo..',
      '...oyyddddyyo...',
      '..oyyccwwccyyo..',
      '...ooyyyyyyoo...',
      '.....oooooo.....',
      '................',
      '................',
      '................',
    ],
  },

  // Slayer of Mortal Champions — Four Cracked Chaos Marks
  lore_chaos_champions: {
    palette: { o: '#0B111C', r: '#EF4444', g: '#84CC16', c: '#06B6D4', m: '#EC4899', y: '#FACC15', w: '#FEF9C3' },
    grid: [
      '..oooo....oooo..',
      '.orrrro..occcco.',
      '.orwwro..ocwwco.',
      '.orrrro..occcco.',
      '..oooo.oo.oooo..',
      '......oyyo......',
      '.....oywwyo.....',
      '....oyywwyyo....',
      '.....oywwyo.....',
      '......oyyo......',
      '..oooo.oo.oooo..',
      '.oggggo..ommmmo.',
      '.ogwwgo..omwwmo.',
      '.oggggo..ommmmo.',
      '..oooo....oooo..',
      '................',
    ],
  },

  // Exorcist of the Four Greater Daemons — Silver Blade Piercing 4-Horned Mask
  lore_greater_daemons: {
    palette: { o: '#0B111C', s: '#CBD5E1', w: '#F8FAFC', c: '#38BDF8', r: '#DC2626', v: '#9333EA', y: '#FACC15' },
    grid: [
      '.oo....oo....oo.',
      'orro..owwo..ovvo',
      '.orro.owco.ovvo.',
      '..ooroowcoovoo..',
      '...orrswcsrvvo..',
      '...orrswwsrvvo..',
      '...oryswcsyvvo..',
      '....orswwsrvo...',
      '.....oswwso.....',
      '.....osccso.....',
      '....ooyyyyoo....',
      '......oyyo......',
      '......oyyo......',
      '......oooo......',
      '................',
      '................',
    ],
  },

  // Bane of God-Engines — Crowned Titan Aquila & Shattered Warhorn
  lore_god_engines: {
    palette: { o: '#0B111C', y: '#F59E0B', a: '#B45309', w: '#FEFCE8', s: '#94A3B8', d: '#475569', r: '#EF4444' },
    grid: [
      '..oo..oooo..oo..',
      '.oyyooywwyooyyo.',
      '.oyyssssssssyyo.',
      '..oysddddddsyo..',
      '..oysdrrrrdsyo..',
      '.ooysdrwwrdsyoo.',
      '.osssddddddssso.',
      '.osddssyyssddso.',
      '..ossddyyddss...',
      '...ooosyysooo...',
      '.....oayyao.....',
      '....oaywwyao....',
      '...oaaaaaaaaao..',
      '...ooooooooooo..',
      '................',
      '................',
    ],
  },

  // Severer of the Hive Mind — Split Violet Tyranid Synapse Brain
  lore_hive_mind_bane: {
    palette: { o: '#0B111C', v: '#6B21A8', p: '#C084FC', g: '#22C55E', l: '#86EFAC', y: '#FACC15', w: '#FEF9C3' },
    grid: [
      '......oooo......',
      '....oovppvoo....',
      '...ovppvvppvo...',
      '..ovpvvyyvvpvo..',
      '.ovpvvywwyvvpvo.',
      '.ovpvvywwyvvpvo.',
      '.ovvvvgyygvvvvo.',
      '..ovvvgllgvvvo..',
      '...ovvgllgvvo...',
      '....oogglloo....',
      '.....ogllgo.....',
      '......oggo......',
      '.......oo.......',
      '................',
      '................',
      '................',
    ],
  },

  // Ender of the 13th Black Crusade — Broken Chaos Helm & Golden Aquila
  lore_black_crusade_ender: {
    palette: { o: '#0B111C', y: '#FACC15', w: '#FEFCE8', k: '#1E293B', s: '#64748B', r: '#EF4444' },
    grid: [
      '......oooo......',
      '.....oywwyo.....',
      '.oo.oyywwyyo.oo.',
      'oywooyywwyyoowyo',
      'oyyyyooyyyooyyyo',
      '.oyyyyyyyyyyyyo.',
      '..ooyykkkkyyoo..',
      '...okkrrrrkko...',
      '..okksskksskko..',
      '..okksrkkrsKko..'.replace('K', 'k'),
      '...okkkkkkkko...',
      '....oookkooo....',
      '.......oo.......',
      '................',
      '................',
      '................',
    ],
  },

  // End of the Horus Heresy — Emperor's Flaming Sword vs Eye of Horus
  lore_horus_heresy_duel: {
    palette: { o: '#0B111C', y: '#FACC15', f: '#F97316', w: '#FEFCE8', r: '#DC2626', k: '#1E293B' },
    grid: [
      '.......oo.......',
      '......ofwo......',
      '.....offwfo.....',
      '....oyywwyyo....',
      '...okkywwykko...',
      '..okkkywwykkko..',
      '..okkrywwyrkko..',
      '..okkrrwwrrkko..',
      '..okkrywwyrkko..',
      '...okkywwykko...',
      '....ooyyyyoo....',
      '....oyywwyyo....',
      '.....ooyyoo.....',
      '......oyyo......',
      '......oooo......',
      '................',
    ],
  },

  // Return of the Loyalist Primarchs — Three Golden Crowns on Imperial Shield
  lore_loyalist_primarchs: {
    palette: { o: '#0B111C', y: '#FACC15', a: '#B45309', w: '#FEFCE8', b: '#1D4ED8', r: '#DC2626', g: '#16A34A' },
    grid: [
      '.oo...oooo...oo.',
      'oyyo.oywwyo.oyyo',
      'oyyyooyyyyooyyyo',
      '..oooooooooooo..',
      '..oybbbbrrrryo..',
      '..oybbbbrrrryo..',
      '..oybbwwwwrryo..',
      '..oyggwwwwggyo..',
      '...oyggggggyo...',
      '...oyyggggyyo...',
      '....oyyggyyo....',
      '.....oyyyyo.....',
      '......oyyo......',
      '.......oo.......',
      '................',
      '................',
    ],
  },

  // Gathering of the Dark Pantheon — Four Chaos Sigils Orbiting Abyssal Crown
  lore_dark_pantheon: {
    palette: { o: '#0B111C', k: '#1E293B', r: '#EF4444', g: '#84CC16', c: '#06B6D4', m: '#EC4899', y: '#FACC15', w: '#FEF9C3' },
    grid: [
      '.ooo........ooo.',
      'orrro..oo..occco',
      '.orro.oyyo.occo.',
      '..oo.oykkko.oo..',
      '....oykwwkyo....',
      '...oykkwwkkyo...',
      '...oykkyykkyo...',
      '...oykkkkkkyo...',
      '....oyyyyyyo....',
      '..oo..oyyo..oo..',
      '.oggo.oyyo.ommo.',
      'ogggo..oo..ommmo',
      '.ooo........ooo.',
      '................',
      '................',
      '................',
    ],
  },

  // Xenos Coalition — Tri-Xenos Emblem (Necron Green, Aeldari Cyan, Ork/Tyranid Violet)
  lore_xenos_coalition: {
    palette: { o: '#0B111C', g: '#22C55E', l: '#86EFAC', c: '#06B6D4', v: '#9333EA', p: '#C084FC', y: '#FACC15', w: '#FEFCE8' },
    grid: [
      '......oooo......',
      '.....ogllgo.....',
      '....oggggggo....',
      '....oggyyggo....',
      '...ooyywwyyoo...',
      '..occyywwyyvvo..',
      '.occccywwyvvvvo.',
      '.occlcyyyypvvvo.',
      '.occccyyyyvvvvo.',
      '..occcoyyovvvo..',
      '...oo.oyyo.oo...',
      '......oyyo......',
      '.......oo.......',
      '................',
      '................',
      '................',
    ],
  },

  // Trinity of Red Mars — Red Planet Mars Ringed by Mechanicus Cog & Biologis Spark
  lore_mars_trinity: {
    palette: { o: '#0B111C', r: '#DC2626', f: '#F97316', s: '#94A3B8', g: '#10B981', l: '#6EE7B7', y: '#FACC15', w: '#FEF9C3' },
    grid: [
      '....oo.oo.oo....',
      '...ossossosso...',
      '..osoorrrrooso..',
      '.oooorrffrroooo.',
      '.osorrffwfrroso.',
      '.osorrrrrrrroso.',
      '..oorrrggrrroo..',
      '.osorrgllgrroso.',
      '.osorrgwwgrroso.',
      '..oorrrggrrroo..',
      '...osorrrroso...',
      '...oooyyyyooo...',
      '.....oywwyo.....',
      '......oooo......',
      '................',
      '................',
    ],
  },

  // Holy Ordos of the Imperium — Crimson Inquisition 'I', Sororitas Flame & Grey Knight Sword
  lore_holy_ordos: {
    palette: { o: '#0B111C', r: '#DC2626', y: '#FACC15', f: '#F97316', s: '#CBD5E1', c: '#38BDF8', w: '#F8FAFC' },
    grid: [
      '..oo..oooo..oo..',
      '.offooyyyyoowco.',
      '.ofwfoorrroowco.',
      '..offoorrroosco.',
      '...oo.orrroosco.',
      '.....orwwroosco.',
      '....orwowwrosco.',
      '.....orwwroosco.',
      '.....orrrrooyyo.',
      '...oooorrrooyyo.',
      '..oyyyrrrryyoo..',
      '..oyyyrrrryyo...',
      '...ooooooooo....',
      '................',
      '................',
      '................',
    ],
  },
};
