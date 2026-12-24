import {
  type BossSpriteRecipe,
  LORE_PALETTES,
  drawChaosStar,
  drawMarineChest,
  drawMiniSkull,
  drawPauldrons,
  ellipse,
  hline,
  line,
  px,
  rect,
  sellipse,
  shline,
  sline,
  spx,
  srect,
  svline,
  vline,
} from './bossSpritesA';

/* ============================================================================
 * WARHAMMER 40,000 LORE BOSS SPRITES — PART B (Bosses #26..#50)
 * ========================================================================== */
export const BOSS_SPRITES_B: Record<string, BossSpriteRecipe> = {
  // 26. Nguyên Thể Phản Đồ Perturabo — Daemon Primarch Perturabo (Logos siege-mech + 6 Warp cables + Forgebreaker)
  boss_26_iron_fortress: {
    palette: LORE_PALETTES.ironWarriors,
    draw(g) {
      // Titanic dual shoulder missile pods + heavy Warp-cortex cables arching over hood
      srect(g, 3, 9, 9, 20, 'S');
      spx(g, 4, 11, 'F'); spx(g, 6, 11, 'F'); spx(g, 4, 14, 'F'); spx(g, 6, 14, 'F');
      drawPauldrons(g, 21, 'H', 'D', 'M', true);
      // Hazard stripes across massive Daemon Primarch shoulders
      for (let i = 0; i < 4; i++) {
        sline(g, 5 + i * 2, 24, 4 + i * 2, 30, i % 2 === 0 ? 'H' : 'K', 1);
      }
      drawMarineChest(g, 21, 'D', 'K', 'B');
      // Towering Iron Terminator siege hood + demonic Primarch brow & 6 cortex cables
      shline(g, 11, 19, 6, 'B');
      svline(g, 11, 7, 21, 'S');
      ellipse(g, 19.5, 14, 5.2, 6.2, 'P');
      sline(g, 12, 8, 17, 11, 'S', 1);
      sline(g, 13, 12, 16, 13, 'F', 1);
      vline(g, 19, 7, 11, 'S');
      spx(g, 17, 14, 'G');
      // Forgebreaker colossal Thunder Hammer on right flank
      vline(g, 36, 14, 41, 'S');
      rect(g, 32, 8, 38, 15, 'B');
      hline(g, 33, 37, 11, 'H');
    },
  },

  // 27. Chúa Tể Chim Quỷ Kairos Fateweaver — TWO distinct gnarled vulture-daemon heads + azure wings
  boss_27_null_architect: {
    palette: LORE_PALETTES.tzeentch,
    draw(g) {
      // Sweeping iridescent Tzeentch feathered wings
      sline(g, 14, 21, 3, 6, 'L', 2);
      sline(g, 3, 6, 2, 27, 'M', 2);
      for (let x = 3; x <= 13; x++) {
        sline(g, x, 8 + Math.floor((x - 3) * 0.7), x, 28, x % 2 === 0 ? 'F' : 'M', 1);
      }
      // Gilded ceremonial feathered collar & robes
      ellipse(g, 19.5, 29, 7.2, 9.5, 'D');
      shline(g, 12, 19, 21, 'H');
      shline(g, 13, 19, 22, 'B');
      // Iconic TWIN vulture-beak daemon heads (Left = blind past-seer, Right = blazing future-seer)!
      // Left head + curved eagle beak
      ellipse(g, 14, 13, 3.6, 4.4, 'L');
      line(g, 11, 13, 7, 15, 'B', 2);
      px(g, 13, 12, 'S'); // Blind milky eye
      // Right head + curved eagle beak
      ellipse(g, 25, 13, 3.6, 4.4, 'L');
      line(g, 28, 13, 32, 15, 'B', 2);
      px(g, 26, 12, 'G'); // Blazing golden eye!
      // Golden Tzeentch sun-disk behind both necks + Staff of Tomorrow
      ellipse(g, 19.5, 11, 2.5, 2.5, 'H');
      vline(g, 35, 9, 41, 'H');
      px(g, 35, 8, 'G');
    },
  },

  // 28. Lord Invocatus — Khorne Champion riding brazen horned Juggernaut Khal'guruth!
  boss_28_symbol_executioner: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Upper half: Lord Invocatus horned Khorne Berzerker helm & spiky pauldrons!
      srect(g, 13, 3, 15, 12, 'H'); // Winged Khorne helm crest
      ellipse(g, 19.5, 11, 4.0, 4.2, 'M');
      spx(g, 17, 11, 'G');
      drawPauldrons(g, 16, 'H', 'D', 'M', true);
      // Lower half (y=25..41): Massive snorting brazen Juggernaut daemon-bull head!
      for (let y = 26; y <= 40; y++) {
        const w = y < 32 ? 8 + (y - 26) : 13 - Math.floor((y - 32) * 0.6);
        shline(g, 19 - w, 19, y, y % 3 === 0 ? 'A' : 'S');
      }
      // Twin massive brass Juggernaut bull-horns curving wide!
      sline(g, 11, 31, 4, 24, 'H', 2);
      sline(g, 4, 24, 6, 19, 'B', 1);
      // Blazing magma furnace eyes & exhaust vents on Juggernaut snout
      spx(g, 14, 30, 'G');
      hline(g, 16, 23, 36, 'F');
      hline(g, 17, 22, 37, 'G');
    },
  },

  // 29. Hoàng Tử Quỷ Be’lakor — Obsidian shadow-bat Daemon Prince, glowing crimson Chaos Star chest
  boss_29_archon_of_six: {
    palette: LORE_PALETTES.belakor,
    draw(g) {
      // Colossal tattered obsidian shadow-wings
      sline(g, 14, 21, 2, 7, 'M', 2);
      sline(g, 2, 7, 2, 31, 'K', 2);
      for (let x = 3; x <= 14; x++) {
        sline(g, x, 9 + Math.floor((x - 3) * 0.85), x, 30, 'D', 1);
      }
      // Lean pitch-black muscular daemon torso
      ellipse(g, 19.5, 28, 6.2, 9.5, 'D');
      // Blazing rose-crimson 8-pointed Chaos Star branded across Be'lakor's chest!
      drawChaosStar(g, 19, 27, 4, 'G', 'F');
      // Wide sweeping serrated obsidian horns & silver crown
      sline(g, 15, 11, 8, 4, 'M', 2);
      sline(g, 8, 4, 5, 6, 'B', 1);
      ellipse(g, 19.5, 14, 4.4, 5.2, 'M');
      spx(g, 17, 14, 'G');
      // Dark Rune-Blade of Shadows diagonal on right
      line(g, 33, 39, 36, 14, 'B', 2);
      px(g, 36, 13, 'F');
    },
  },

  // 30. Chiến Vương Ork Ghazghkull Thraka — Mega-Armor Prophet of WAAAGH!, Goff checks, Bull Bosspole
  boss_30_clover_sovereign: {
    palette: LORE_PALETTES.ork,
    draw(g) {
      // Iconic Goff Bosspole banner with bull-horns & skull trophy towering on left!
      vline(g, 6, 4, 24, 'S');
      hline(g, 3, 9, 6, 'W'); // Bull horns on bosspole
      drawMiniSkull(g, 6, 9, 'W', 'F');
      // Mountainous Goff black-and-white checkered Mega-Armor pauldrons!
      for (let dy = 0; dy <= 12; dy++) {
        const y = 21 + dy;
        shline(g, 3, 14, y, dy < 2 ? 'S' : 'K');
      }
      // Classic Goff black-and-white checkerboard pattern on pauldrons!
      for (let py = 23; py <= 31; py += 2) {
        for (let px0 = 4; px0 <= 12; px0 += 2) {
          if ((px0 + py) % 4 === 0) spx(g, px0, py, 'W');
        }
      }
      drawMarineChest(g, 21, 'D', 'K', 'S');
      // Red Ork glyph & exhaust pipes behind armor
      srect(g, 11, 10, 14, 20, 'S');
      // Buried muscular green Ork head with steel cranium plate, red eye & huge tusks!
      ellipse(g, 19.5, 16, 6.2, 5.5, 'P');
      rect(g, 15, 11, 24, 14, 'S'); // Steel cranium bolt-plate
      px(g, 17, 15, 'F'); px(g, 22, 15, 'G');
      rect(g, 15, 18, 24, 21, 'S');
      vline(g, 15, 17, 20, 'W'); vline(g, 24, 17, 20, 'W');
      // 4-barrel Big Shoota left + Mork's Klaw right!
      rect(g, 2, 31, 6, 39, 'S');
      rect(g, 34, 30, 38, 39, 'F');
      px(g, 34, 40, 'W'); px(g, 37, 40, 'W');
    },
  },

  // 31. Chúa Tể Eidolon — Sonic shrieking Kakophoni helm-grille, winged gold pauldrons, Thunder Hammer
  boss_31_golden_scales: {
    palette: LORE_PALETTES.emperorsChildren,
    draw(g) {
      // Sweeping purple horsehair crest + winged golden pauldrons
      vline(g, 19, 3, 9, 'F'); vline(g, 20, 3, 9, 'F');
      drawPauldrons(g, 22, 'B', 'M', 'L', false);
      sline(g, 6, 22, 3, 14, 'B', 1); // Winged gold pauldron tips
      drawMarineChest(g, 22, 'D', 'K', 'B');
      // Ornate Emperor's Children helm + screaming golden sonic-shriek grille!
      ellipse(g, 19.5, 15, 5.0, 5.8, 'M');
      spx(g, 17, 13, 'G');
      rect(g, 16, 16, 23, 20, 'B');
      ellipse(g, 19.5, 18, 2.0, 1.5, 'G'); // Screaming sonic amplifier!
      // Two-handed Auric Thunder Hammer on right
      vline(g, 35, 11, 41, 'B');
      rect(g, 31, 6, 38, 13, 'H');
      px(g, 34, 9, 'G');
    },
  },

  // 32. Kẻ Thay Hình Changeling — Hooded faceless Tzeentch trickster w/ floating theater masks
  boss_32_silver_dice_lord: {
    palette: LORE_PALETTES.tzeentch,
    draw(g) {
      // Flowing layered Tzeentch trickster robes
      for (let y = 14; y <= 41; y++) {
        const w = Math.min(14, 5 + Math.floor((y - 14) * 0.35));
        shline(g, 19 - w, 19, y, y % 4 === 0 ? 'S' : 'D');
      }
      // Deep hooded void cowl hiding faceless swirling mist & twin glowing eyes!
      ellipse(g, 19.5, 13, 6.2, 7.5, 'M');
      ellipse(g, 19.5, 14, 4.2, 5.5, 'O');
      px(g, 17, 13, 'G'); px(g, 22, 14, 'P');
      // Twin floating smiling/weeping comedy-tragedy theater masks on shoulders!
      ellipse(g, 7, 21, 3.0, 3.5, 'W'); px(g, 6, 20, 'K'); px(g, 8, 20, 'K'); hline(g, 6, 8, 22, 'F');
      ellipse(g, 32, 21, 3.0, 3.5, 'B'); px(g, 31, 20, 'K'); px(g, 33, 20, 'K'); hline(g, 31, 33, 22, 'A');
      // Trickster's Staff coiled with arcane flame
      vline(g, 35, 7, 40, 'H');
      px(g, 35, 5, 'G'); px(g, 34, 6, 'F'); px(g, 36, 6, 'F');
    },
  },

  // 33. Titan Phản Đồ Warlord Dies Irae — Colossal walking God-Machine w/ twin carapace cannons!
  boss_33_chain_weaver: {
    palette: LORE_PALETTES.ironWarriors,
    draw(g) {
      // Twin towering shoulder-carapace plasma-destructors rising behind!
      srect(g, 4, 4, 11, 22, 'D');
      shline(g, 5, 10, 5, 'H');
      spx(g, 7, 3, 'F');
      // Massive hunched armored Titan chassis & furnace chest
      for (let y = 14; y <= 38; y++) {
        const w = y < 22 ? 10 + (y - 14) * 0.6 : 15;
        shline(g, Math.round(19 - w), 19, y, y % 4 === 0 ? 'S' : 'M');
      }
      // Iconic armored skull-shaped Warlord Titan head recessed at chest level!
      ellipse(g, 19.5, 22, 5.2, 5.8, 'B');
      rect(g, 16, 21, 23, 23, 'K');
      sline(g, 16, 22, 18, 22, 'F', 1);
      spx(g, 17, 22, 'G');
      for (let x = 16; x <= 23; x += 2) vline(g, x, 25, 27, 'K');
      // Chaos Legio Mortis red void-banner & Volcano Cannon / Claw arms
      rect(g, 16, 30, 23, 40, 'A');
      drawChaosStar(g, 19, 35, 3, 'G', 'F');
      rect(g, 2, 24, 5, 40, 'S'); // Volcano cannon left
      line(g, 34, 24, 38, 36, 'B', 2); // Titan Power Claw right
    },
  },

  // 34. Đại Quỷ Rotigus — Bloated hooded Great Unclean One Rainfather w/ toothy belly-maw & Gnarlrod
  boss_34_orchard_mirror: {
    palette: LORE_PALETTES.nurgle,
    draw(g) {
      // Torn hooded monk cowl framing single glaring eye & curved antlers
      ellipse(g, 19.5, 13, 6.8, 7.2, 'D');
      ellipse(g, 19.5, 15, 4.5, 4.8, 'P');
      sline(g, 14, 9, 9, 3, 'S', 2);
      px(g, 19, 14, 'G'); px(g, 20, 14, 'G'); // Single huge cyclopean eye under hood!
      // Gargantuan corpulent bloated Nurgle torso
      ellipse(g, 19.5, 30, 13.0, 11.5, 'P');
      ellipse(g, 19.5, 30, 10.5, 9.0, 'M');
      // Gaping toothy belly-maw overflowing with oozing green blight & tentacles!
      ellipse(g, 19.5, 32, 6.8, 4.5, 'K');
      for (let x = 14; x <= 25; x += 2) {
        px(g, x, 28, 'W');
        px(g, x + 1, 36, 'W');
      }
      ellipse(g, 19.5, 32, 3.2, 2.0, 'F');
      // Gnarled twisted wood Gnarlrod staff on right
      vline(g, 35, 8, 41, 'A');
      px(g, 34, 7, 'F'); px(g, 36, 7, 'H');
    },
  },

  // 35. Tư Lệnh T’au Farsight — XV86 Supernova Battlesuit, V-antennae, shield & blazing Dawn Blade!
  boss_35_lemon_mirage: {
    palette: LORE_PALETTES.tauFarsight,
    draw(g) {
      // Sleek angular XV86 Crisis Battlesuit jetpack fins behind shoulders
      sline(g, 12, 21, 5, 10, 'M', 2);
      sline(g, 5, 10, 8, 22, 'D', 2);
      // Angular red-and-grey T'au Enclaves mecha shoulders & chestplate
      for (let dy = 0; dy <= 10; dy++) {
        shline(g, 5, 14, 21 + dy, dy < 3 ? 'L' : 'M');
      }
      // Crisp Vior'la grey/white Sept markings on right shoulder!
      vline(g, 8, 23, 29, 'B'); vline(g, 10, 23, 29, 'B');
      rect(g, 13, 21, 26, 39, 'D');
      ellipse(g, 19.5, 27, 3.0, 3.0, 'B'); // T'au Sept Chest Emblem
      hline(g, 17, 22, 27, 'K');
      // Sleek angular T'au Battlesuit sensor-head + tall twin V-antennae + single cyan optic!
      svline(g, 15, 4, 14, 'B');
      rect(g, 16, 11, 23, 19, 'L');
      ellipse(g, 19.5, 15, 2.2, 2.2, 'H');
      px(g, 19, 15, 'G'); px(g, 20, 15, 'G');
      // Left-arm circular energy shield + Right-hand blazing golden/cyan Dawn Blade katana!
      ellipse(g, 5, 31, 4.0, 5.5, 'H');
      ellipse(g, 5, 31, 2.2, 3.5, 'G');
      line(g, 33, 39, 37, 4, 'F', 2);
      px(g, 37, 3, 'G');
    },
  },

  // 36. Kẻ Săn Sọ Skulltaker — Elongated horned Bloodletter helm, Cloak of Skulls, Slayer Sword
  boss_36_hex_bounty_hunter: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Towering flowing Cloak of Skulls framing the entire silhouette!
      for (let y = 14; y <= 41; y++) {
        const w = Math.min(15, 6 + Math.floor((y - 14) * 0.35));
        shline(g, 19 - w, 19, y, 'D');
      }
      // Dozens of bleached skulls stitched onto the cloak!
      drawMiniSkull(g, 7, 24, 'B', 'K');
      drawMiniSkull(g, 32, 24, 'B', 'K');
      drawMiniSkull(g, 6, 33, 'B', 'K');
      drawMiniSkull(g, 33, 33, 'B', 'K');
      drawMiniSkull(g, 12, 37, 'B', 'K');
      drawMiniSkull(g, 27, 37, 'B', 'K');
      // Elongated horned Khorne Bloodletter skull-helm!
      sline(g, 16, 10, 12, 2, 'H', 2);
      ellipse(g, 19.5, 14, 4.5, 6.0, 'L');
      spx(g, 17, 13, 'G');
      for (let x = 17; x <= 22; x += 2) px(g, x, 18, 'W');
      // Blazing serrated Slayer Sword on right
      line(g, 35, 40, 36, 9, 'F', 2);
      px(g, 36, 8, 'G');
    },
  },

  // 37. Quái Thú Cơ Giới Maulerfiend — Quadrupedal horned Daemon-Engine + plasma furnace jaw + tendrils
  boss_37_pulse_automaton: {
    palette: LORE_PALETTES.maulerfiend,
    draw(g) {
      // Massive hunched brass-trimmed Daemon Engine carapace + side smoke stacks
      srect(g, 10, 7, 13, 17, 'S');
      spx(g, 11, 6, 'H');
      ellipse(g, 19.5, 22, 11.0, 9.5, 'D');
      ellipse(g, 19.5, 20, 8.5, 7.0, 'M');
      // Sweeping horned battering-ram mechanical daemon head!
      sline(g, 14, 15, 7, 7, 'B', 2);
      ellipse(g, 19.5, 18, 5.2, 5.0, 'S');
      spx(g, 16, 17, 'G');
      // Blazing Warp-plasma furnace jaw!
      ellipse(g, 19.5, 21, 3.0, 2.0, 'F');
      px(g, 19, 21, 'G'); px(g, 20, 21, 'G');
      // Whipping Lasher Tendrils & heavy Magma-Cutter forelimbs!
      sline(g, 8, 25, 2, 15, 'H', 1);
      sline(g, 8, 30, 3, 40, 'S', 2);
      spx(g, 3, 41, 'F');
    },
  },

  // 38. Imotekh Chúa Tể Bão Tố — Scarab Nemes crown, iron-scale cape, emerald Stormlord lightning
  boss_38_treasure_mirror: {
    palette: LORE_PALETTES.necronGold,
    draw(g) {
      // Crackling emerald Stormlord lightning arcs overhead!
      sline(g, 13, 9, 4, 4, 'G', 1);
      sline(g, 4, 4, 6, 12, 'Q', 1);
      // Tall wide Pharaoh Scarab-Nemes crown (gold & black-iron)
      for (let y = 4; y <= 18; y++) {
        const w = y < 10 ? 5 + (y - 4) : 11;
        shline(g, 19 - w, 19, y, y % 2 === 0 ? 'F' : 'K');
      }
      // Scarab crest at forehead
      ellipse(g, 19.5, 8, 2.2, 2.2, 'G');
      // Iron-scale cloak & gleaming silver Necron Phaeron death-mask
      for (let y = 20; y <= 41; y++) {
        const w = Math.min(14, 7 + Math.floor((y - 20) * 0.32));
        shline(g, 19 - w, 19, y, 'D');
        spx(g, 19 - w, y, 'F');
      }
      ellipse(g, 19.5, 14, 4.2, 5.2, 'B');
      spx(g, 17, 13, 'G');
      // Emerald Gauss ribcage & Staff of the Destroyer
      for (let y = 24; y <= 34; y += 3) shline(g, 15, 19, y, 'F');
      vline(g, 19, 23, 35, 'G');
      vline(g, 35, 7, 40, 'F');
      px(g, 35, 5, 'G');
    },
  },

  // 39. Tháp Đen Necron Obelisk — 4 levitating obsidian pyramid quarters around Tesseract prison core!
  boss_39_phantom_pillars: {
    palette: LORE_PALETTES.necronGold,
    draw(g) {
      // 4 separated floating obsidian monolith corners exposing blazing green C'tan prison inside!
      // Top-left & Top-right floating triangular obelisk quarters
      for (let y = 3; y <= 18; y++) {
        const w = Math.floor((y - 2) * 0.55);
        shline(g, Math.max(4, 17 - w), 17, y, 'D');
        spx(g, Math.max(4, 17 - w), y, 'S');
      }
      // Bottom-left & Bottom-right floating obelisk quarters
      for (let y = 25; y <= 40; y++) {
        const w = 13 - Math.floor((y - 25) * 0.3);
        shline(g, Math.max(4, 17 - w), 17, y, 'K');
        spx(g, Math.max(4, 17 - w), y, 'S');
      }
      // Glowing emerald-gold C'tan Tesseract Star suspended inside the split gap!
      drawChaosStar(g, 19, 21, 7, 'W', 'G');
      ellipse(g, 19.5, 21.5, 3.8, 3.8, 'G');
      px(g, 19, 21, 'W');
    },
  },

  // 40. Shalaxi Helbane Slaanesh — Regal Keeper of Secrets, asymmetric bull-horns, Soulpiercer spear
  boss_40_velvet_croupier: {
    palette: LORE_PALETTES.emperorsChildren,
    draw(g) {
      // Tall sweeping curved bull-horns & crescent crown of Slaanesh!
      sline(g, 16, 10, 9, 3, 'K', 2);
      sline(g, 9, 3, 13, 2, 'H', 1);
      // Crescent symbol of Slaanesh hovering above helm
      ellipse(g, 19.5, 5, 2.5, 2.5, 'H');
      // Pale lavender regal Daemon torso w/ ornate purple-gold breastplate
      ellipse(g, 19.5, 14, 4.4, 5.4, 'P');
      spx(g, 17, 13, 'F'); px(g, 17, 14, 'G'); px(g, 22, 14, 'G');
      drawPauldrons(g, 21, 'B', 'M', 'L', false);
      drawMarineChest(g, 21, 'M', 'D', 'B');
      // Asymmetrical giant pincer crab-claw on left + Soulpiercer long spear on right!
      line(g, 9, 26, 4, 34, 'F', 2);
      line(g, 4, 34, 8, 40, 'B', 1);
      line(g, 2, 33, 5, 40, 'B', 1);
      vline(g, 35, 3, 41, 'B');
      px(g, 35, 2, 'G');
    },
  },

  // 41. Chúa Tể Lửa Skarbrand — Half-burnt cyber skull, SHREDDED skeletal wings, Slaughter & Carnage axes
  boss_41_sacred_balancer: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Iconic SHREDDED ragged wing spars (Skarbrand's wings are torn to shreds!)
      sline(g, 14, 21, 3, 8, 'A', 2);
      sline(g, 3, 8, 4, 17, 'S', 1);
      sline(g, 9, 14, 6, 25, 'K', 1); // Torn holes in wing membrane!
      ellipse(g, 19.5, 29, 7.5, 9.5, 'M');
      // Twin massive Bloodthirster axes Slaughter & Carnage held symmetrically wide!
      svline(g, 3, 14, 40, 'S');
      srect(g, 1, 14, 6, 21, 'F');
      spx(g, 2, 15, 'G');
      // Half-daemon crimson face (left) / Half-burnt cyber-steel skull (right)!
      sline(g, 15, 11, 8, 3, 'K', 2);
      ellipse(g, 19.5, 14, 5.0, 5.8, 'L');
      rect(g, 20, 9, 24, 19, 'S');
      px(g, 17, 14, 'G'); px(g, 22, 14, 'H');
      // Furious roaring fangs
      for (let x = 16; x <= 23; x += 2) px(g, x, 18, 'W');
    },
  },

  // 42. Nguyên Thể Lorgar Aurelian — Golden aureole of burning Chaos Stars, crowned Daemon Primarch
  boss_42_scarlet_cantor: {
    palette: LORE_PALETTES.wordBearers,
    draw(g) {
      // Radiant golden Halo of Lorgar behind crowned head!
      for (let a = 0; a < 360; a += 20) {
        const rad = (a * Math.PI) / 180;
        px(g, Math.round(19.5 + Math.cos(rad) * 10), Math.round(13 + Math.sin(rad) * 9), a % 40 === 0 ? 'G' : 'H');
      }
      drawPauldrons(g, 22, 'H', 'D', 'M', true);
      drawMarineChest(g, 22, 'M', 'D', 'H');
      drawChaosStar(g, 19, 30, 4, 'G', 'H');
      // Ascended golden-horned Daemon Primarch visage!
      sline(g, 15, 11, 11, 4, 'H', 2);
      ellipse(g, 19.5, 14, 5.0, 5.8, 'P');
      hline(g, 16, 23, 10, 'H'); // Golden scripture crown
      spx(g, 17, 14, 'G');
      // Illuminarum Golden Crozius Mace on right
      vline(g, 35, 10, 41, 'H');
      drawChaosStar(g, 35, 9, 3, 'G', 'H');
    },
  },

  // 43. C’tan Nightbringer Tử Thần — Hooded Grim Reaper of 40K, spectral teal skull, crescent Death Scythe
  boss_43_chrono_resonator: {
    palette: LORE_PALETTES.nightbringer,
    draw(g) {
      // Swirling midnight shroud billowing wide!
      for (let y = 10; y <= 41; y++) {
        const w = y < 18 ? 4 + (y - 10) : Math.min(14, 10 + Math.floor((y - 18) * 0.25));
        shline(g, 19 - w, 19, y, y % 5 === 0 ? 'M' : 'K');
        spx(g, 19 - w, y, 'L');
      }
      // Deep hooded void + spectral glowing teal-cyan Reaper skull!
      ellipse(g, 19.5, 14, 4.2, 5.4, 'P');
      px(g, 17, 13, 'G'); px(g, 22, 13, 'G');
      for (let x = 18; x <= 21; x++) px(g, x, 17, 'K');
      // Reaching skeletal hand & glowing silver-teal Crescent Scythe of Death!
      vline(g, 33, 8, 41, 'B');
      line(g, 33, 8, 22, 2, 'W', 2);
      line(g, 22, 2, 17, 5, 'F', 1);
      px(g, 16, 6, 'G');
    },
  },

  // 44. Hạm Đội Quái Vật Hive Fleet Leviathan — Norn Emissary / Hive Ship towering horned brain-crest
  boss_44_cherry_alchemist: {
    palette: LORE_PALETTES.tyranidLeviathan,
    draw(g) {
      // Flanking smaller Kraken bio-ship tendrils
      sline(g, 10, 26, 3, 18, 'M', 2);
      sline(g, 9, 34, 4, 39, 'D', 2);
      // Towering Norn Emissary bone-white & royal-purple horned crest!
      sline(g, 16, 11, 8, 2, 'M', 2);
      ellipse(g, 19.5, 13, 6.2, 6.5, 'D');
      // Exposed pulsing psychic glowing magenta/gold Synapse Brain!
      ellipse(g, 19.5, 11, 3.8, 3.0, 'H');
      px(g, 19, 11, 'G'); px(g, 20, 11, 'G');
      // Bone-ivory Tyranid face & armored rib-thorax
      ellipse(g, 19.5, 19, 4.5, 4.2, 'P');
      spx(g, 17, 18, 'G');
      ellipse(g, 19.5, 30, 8.0, 9.0, 'P');
      for (let y = 24; y <= 36; y += 3) shline(g, 13, 19, y, 'F');
    },
  },

  // 45. Kẻ Thôn Tính Hành Tinh World Eater — Angron the Red Angel (Butcher's Nails dreadlocks, wings, Samni'arius)
  boss_45_obsidian_inquisitor: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Gigantic crimson Daemon Primarch bat-wings
      sline(g, 13, 21, 2, 6, 'D', 2);
      sline(g, 2, 6, 2, 28, 'K', 2);
      for (let x = 3; x <= 13; x++) {
        sline(g, x, 8 + Math.floor((x - 3) * 0.8), x, 29, 'D', 1);
      }
      drawPauldrons(g, 22, 'H', 'D', 'M', true);
      drawMarineChest(g, 22, 'M', 'D', 'H');
      // Iconic Butcher's Nails thick metallic dreadlock cables bursting around enraged Daemon skull!
      for (let i = 0; i < 4; i++) {
        sline(g, 15 - i, 10 + i * 2, 10 - i, 16 + i * 2, 'S', 1);
        spx(g, 11 - i, 14 + i * 2, 'G'); // Glowing orange pain-nails!
      }
      ellipse(g, 19.5, 15, 5.0, 5.8, 'L');
      spx(g, 17, 14, 'G');
      for (let x = 16; x <= 23; x += 2) px(g, x, 19, 'W');
      // Black Rune-blade Samni'arius left + Spinegrinder chainaxe right!
      line(g, 5, 40, 4, 15, 'K', 2);
      px(g, 4, 14, 'F');
      vline(g, 35, 14, 40, 'B');
      rect(g, 32, 10, 38, 16, 'H');
    },
  },

  // 46. Titan Hoàng Đế Bị Tha Hóa Imperator — Walking Gothic Cathedral Fortress w/ twin spires!
  boss_46_iron_cross_warden: {
    palette: LORE_PALETTES.ironWarriors,
    draw(g) {
      // Twin towering Gothic Cathedral Spires built onto shoulders!
      srect(g, 4, 6, 11, 22, 'M');
      svline(g, 7, 2, 8, 'B');
      spx(g, 7, 1, 'F');
      // Massive fortress battlement torso + Chaos 8-pointed banner
      for (let y = 16; y <= 40; y++) {
        const w = y < 22 ? 10 + (y - 16) * 0.7 : 14;
        shline(g, Math.round(19 - w), 19, y, y % 4 === 0 ? 'S' : 'D');
      }
      // Armored Imperator skull-head with blazing crimson cyclops Chaos eye
      ellipse(g, 19.5, 21, 5.0, 5.2, 'B');
      hline(g, 16, 23, 20, 'K');
      px(g, 19, 20, 'F'); px(g, 20, 20, 'G');
      // Giant Hellstorm Plasma Cannon on left & Chaos Star banner on chest!
      rect(g, 2, 24, 6, 39, 'S');
      vline(g, 4, 26, 36, 'G');
      drawChaosStar(g, 19, 32, 4, 'G', 'F');
    },
  },

  // 47. Kỵ Sĩ Hỗn Mang Chaos Knight Abominant — Sloped horned Knight carapace, Volkite & Electroscourge!
  boss_47_bloodmoon_knight: {
    palette: LORE_PALETTES.khorne,
    draw(g) {
      // Trophy chains & Chaos spikes atop broad sloped Knight hull!
      sline(g, 12, 13, 8, 5, 'S', 1);
      drawMiniSkull(g, 8, 4, 'W', 'K');
      for (let y = 11; y <= 36; y++) {
        const w = y < 18 ? 6 + (y - 11) : y > 30 ? 13 - (y - 30) : 13;
        shline(g, 19 - w, 19, y, y < 17 ? 'M' : 'D');
        spx(g, 19 - w, y, 'B');
      }
      // Iconic horned Knight skull-visor mask!
      sline(g, 15, 16, 10, 10, 'B', 2);
      ellipse(g, 19.5, 20, 4.4, 5.0, 'P');
      hline(g, 17, 22, 19, 'F');
      px(g, 17, 19, 'G'); px(g, 22, 19, 'G');
      // Volkite Combustor gun-arm left + crackling Electroscourge whip tentacles right!
      rect(g, 2, 22, 6, 37, 'S');
      px(g, 4, 24, 'F'); px(g, 4, 27, 'G');
      line(g, 33, 24, 37, 31, 'H', 1);
      line(g, 37, 31, 34, 40, 'F', 1);
      line(g, 33, 27, 38, 37, 'G', 1);
    },
  },

  // 48. Đại Quỷ Vương Ku’gath & Rotigus — Bloated Plaguefather on Nurglings palanquin + alchemy cauldron!
  boss_48_grand_arbiter: {
    palette: LORE_PALETTES.nurgle,
    draw(g) {
      // Wide Plaguefather Ku'gath antlers & hood
      sline(g, 15, 10, 8, 3, 'S', 2);
      ellipse(g, 19.5, 14, 5.5, 5.8, 'P');
      spx(g, 17, 13, 'G');
      hline(g, 17, 22, 17, 'K');
      // Gargantuan Corpulent Plaguefather body + bubbling lime Alchemy Cauldron!
      ellipse(g, 19.5, 26, 12.0, 9.0, 'M');
      ellipse(g, 19.5, 27, 6.0, 4.5, 'A');
      ellipse(g, 19.5, 26, 4.5, 2.5, 'F'); // Bubbling plague brew!
      px(g, 18, 24, 'H'); px(g, 21, 25, 'G');
      // Brass Palanquin platform carried by 3 grinning little Nurglings at bottom!
      hline(g, 4, 35, 35, 'A');
      hline(g, 5, 34, 36, 'H');
      for (const nx of [9, 19, 30]) {
        ellipse(g, nx, 39, 3.0, 2.8, 'P');
        px(g, nx - 1, 38, 'G'); px(g, nx + 1, 38, 'G');
      }
    },
  },

  // 49. Tứ Đại Thần Hỗn Mang Hợp Nhất — 8-Pointed Chaos Star uniting Khorne, Tzeentch, Nurgle & Slaanesh!
  boss_49_abyss_gambler: {
    palette: LORE_PALETTES.chaosUndivided,
    draw(g) {
      // Blazing cosmic 8-Pointed Star of Chaos Undivided spanning entire frame!
      drawChaosStar(g, 19, 21, 16, 'W', 'B');
      ellipse(g, 19.5, 21.5, 8.5, 8.5, 'K');
      ellipse(g, 19.5, 21.5, 5.0, 5.0, 'B');
      px(g, 19, 21, 'W'); px(g, 20, 21, 'W');
      // Top-Left Aspect: KHORNE (Blood-Red Horned Skull, F)
      sline(g, 9, 9, 4, 4, 'F', 2);
      ellipse(g, 9, 11, 3.2, 3.2, 'F');
      px(g, 8, 10, 'W'); px(g, 10, 10, 'W');
      // Top-Right Aspect: TZEENTCH (Arcane-Cyan Bird Eye & Crest, G/Q)
      ellipse(g, 30, 11, 3.5, 3.0, 'G');
      px(g, 30, 11, 'K');
      line(g, 30, 7, 34, 3, 'Q', 2);
      // Bottom-Left Aspect: NURGLE (Toxic-Green Triple Fly-Circles, H)
      ellipse(g, 8, 30, 2.0, 2.0, 'H');
      ellipse(g, 12, 30, 2.0, 2.0, 'H');
      ellipse(g, 10, 34, 2.0, 2.0, 'H');
      // Bottom-Right Aspect: SLAANESH (Velvet-Magenta Crescent & Claws, P)
      ellipse(g, 30, 32, 3.5, 3.5, 'P');
      ellipse(g, 28, 32, 2.2, 2.2, 'K');
      px(g, 33, 29, 'W');
    },
  },

  // 50. Chiến Soái Hủy Diệt · Hắc Tinh Tối Thượng — ABADDON THE DESPOILER!
  // Iconic high topknot, Chaos trophy-rack spikes, Crimson Eye of Horus chest, Talon of Horus & Drach'nyen!
  boss_50_abyss_emperor: {
    palette: LORE_PALETTES.abaddon,
    draw(g) {
      // Towering Chaos Trophy-Rack spikes & skulls behind Black Legion Terminator hood!
      sline(g, 12, 20, 6, 5, 'S', 1);
      sline(g, 14, 19, 10, 7, 'S', 1);
      drawMiniSkull(g, 6, 4, 'P', 'K');
      drawMiniSkull(g, 10, 6, 'P', 'K');
      // Huge Black Legion black-and-gold Terminator pauldrons
      drawPauldrons(g, 21, 'B', 'K', 'D', false);
      drawMarineChest(g, 21, 'D', 'K', 'B');
      // Iconic blazing crimson EYE OF HORUS on Abaddon's golden breastplate!
      ellipse(g, 19.5, 29, 4.2, 2.5, 'B');
      ellipse(g, 19.5, 29, 2.5, 2.0, 'F');
      vline(g, 19, 27, 31, 'O');
      px(g, 19, 29, 'G');
      // Iconic high spiky Abaddon Topknot surging above Terminator hood!
      shline(g, 13, 19, 11, 'B');
      svline(g, 13, 12, 20, 'M');
      vline(g, 19, 2, 10, 'K'); vline(g, 20, 2, 10, 'K');
      px(g, 18, 4, 'D'); px(g, 21, 5, 'D'); px(g, 19, 1, 'S');
      // Pale scarred Warmaster face glaring furiously
      ellipse(g, 19.5, 16, 4.4, 4.8, 'P');
      spx(g, 17, 15, 'F'); px(g, 17, 15, 'G'); px(g, 22, 15, 'G');
      hline(g, 17, 22, 19, 'Q');
      // LEFT SIDE: Massive golden Talon of Horus lightning claws!
      rect(g, 2, 29, 7, 36, 'B');
      vline(g, 2, 36, 42, 'G');
      vline(g, 4, 36, 42, 'G');
      vline(g, 6, 36, 42, 'G');
      // RIGHT SIDE: Screaming crimson-gold Daemon Sword DRACH'NYEN!
      line(g, 33, 39, 37, 6, 'F', 2);
      line(g, 34, 35, 37, 8, 'H', 1);
      px(g, 37, 5, 'G');
      hline(g, 31, 36, 35, 'B'); // Crossguard
    },
  },
};
