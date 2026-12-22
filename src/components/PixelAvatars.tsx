import React, { useMemo, useState } from 'react';
import { Rarity, TraitId } from '../types/game';
import { TRAIT_SPRITES, type PixelSpriteSpec } from '../data/traitSprites';
import { CHARM_SPRITES_A } from '../data/charmSpritesA';
import { CHARM_SPRITES_B } from '../data/charmSpritesB';
import cherubServitorImg from '../assets/images/wh40k_cherub_servitor_1797942606725.jpg';
import cyberMastiffImg from '../assets/images/wh40k_cyber_mastiff_1797942606793.jpg';
import servoDrakeImg from '../assets/images/wh40k_servo_drake_1797942608098.jpg';
import plasmaDrakeImg from '../assets/images/wh40k_drake_plasma_1797942609467.jpg';
import meltaDrakeImg from '../assets/images/wh40k_drake_melta_1797942610173.jpg';

interface BeastPortraitSpec {
  src: string;
  borderClass: string;
  bgClass: string;
  auraGradient: string;
  sheenColor: string;
  sparkTopClass: string;
  sparkBottomClass: string;
  cropScaleClass?: string;
  filterStyle?: string;
}

const BEAST_PORTRAIT_MEDIA: Record<string, BeastPortraitSpec> = {
  beast_deer: {
    src: cherubServitorImg,
    borderClass:
      'border-2 border-emerald-400/90 shadow-[0_0_14px_rgba(52,211,153,0.45)]',
    bgClass: 'bg-[#0C1410]',
    auraGradient:
      'radial-gradient(circle at 52% 72%, rgba(52,211,153,0.24), transparent 68%)',
    sheenColor: 'rgba(167,243,208,0.34)',
    sparkTopClass: 'bg-emerald-300',
    sparkBottomClass: 'bg-amber-300',
    cropScaleClass: 'scale-[1.05]',
  },
  beast_deer_evo: {
    src: cherubServitorImg,
    borderClass:
      'border-2 border-amber-300/95 shadow-[0_0_18px_rgba(251,191,36,0.68)]',
    bgClass: 'bg-[#1B1306]',
    auraGradient:
      'radial-gradient(circle at 50% 62%, rgba(251,191,36,0.42), transparent 68%)',
    sheenColor: 'rgba(254,240,138,0.52)',
    sparkTopClass: 'bg-amber-200',
    sparkBottomClass: 'bg-emerald-300',
    cropScaleClass: 'scale-[1.09]',
    filterStyle: 'brightness(1.12) saturate(1.22) contrast(1.06)',
  },
  beast_cat: {
    src: cyberMastiffImg,
    borderClass:
      'border-2 border-amber-400/90 shadow-[0_0_14px_rgba(217,119,6,0.5)]',
    bgClass: 'bg-[#17110B]',
    auraGradient:
      'radial-gradient(circle at 50% 75%, rgba(217,119,6,0.26), transparent 68%)',
    sheenColor: 'rgba(253,224,71,0.34)',
    sparkTopClass: 'bg-amber-300',
    sparkBottomClass: 'bg-red-500',
    cropScaleClass: 'scale-[1.06]',
  },
  beast_cat_evo: {
    src: cyberMastiffImg,
    borderClass:
      'border-2 border-amber-200/95 shadow-[0_0_20px_rgba(250,204,21,0.75)]',
    bgClass: 'bg-[#221406]',
    auraGradient:
      'radial-gradient(circle at 50% 70%, rgba(250,204,21,0.42), transparent 68%)',
    sheenColor: 'rgba(254,249,195,0.54)',
    sparkTopClass: 'bg-amber-200',
    sparkBottomClass: 'bg-red-400',
    cropScaleClass: 'scale-[1.1]',
    filterStyle: 'sepia(0.24) brightness(1.12) saturate(1.35) contrast(1.08)',
  },
  beast_dragon: {
    src: servoDrakeImg,
    borderClass:
      'border-2 border-amber-500/95 shadow-[0_0_14px_rgba(234,88,12,0.55)]',
    bgClass: 'bg-[#180D07]',
    auraGradient:
      'radial-gradient(circle at 55% 78%, rgba(234,88,12,0.28), transparent 68%)',
    sheenColor: 'rgba(253,186,116,0.36)',
    sparkTopClass: 'bg-amber-300',
    sparkBottomClass: 'bg-orange-500',
    cropScaleClass: 'scale-[1.06]',
  },
  beast_dragon_water: {
    src: plasmaDrakeImg,
    borderClass:
      'border-2 border-sky-400/95 shadow-[0_0_18px_rgba(56,189,248,0.65)]',
    bgClass: 'bg-[#071522]',
    auraGradient:
      'radial-gradient(circle at 50% 75%, rgba(56,189,248,0.34), transparent 68%)',
    sheenColor: 'rgba(125,211,252,0.44)',
    sparkTopClass: 'bg-sky-300',
    sparkBottomClass: 'bg-amber-300',
    cropScaleClass: 'scale-[1.04]',
  },
  beast_dragon_ice: {
    src: plasmaDrakeImg,
    borderClass:
      'border-2 border-sky-200/95 shadow-[0_0_18px_rgba(186,230,253,0.72)]',
    bgClass: 'bg-[#081624]',
    auraGradient:
      'radial-gradient(circle at 50% 62%, rgba(224,242,254,0.38), transparent 68%)',
    sheenColor: 'rgba(240,249,255,0.5)',
    sparkTopClass: 'bg-white',
    sparkBottomClass: 'bg-sky-300',
    cropScaleClass: 'scale-[1.09]',
    filterStyle: 'hue-rotate(16deg) brightness(1.18) saturate(0.85) contrast(1.12)',
  },
  beast_dragon_fire: {
    src: meltaDrakeImg,
    borderClass:
      'border-2 border-red-500/95 shadow-[0_0_18px_rgba(220,38,38,0.75)]',
    bgClass: 'bg-[#1E0706]',
    auraGradient:
      'radial-gradient(circle at 48% 76%, rgba(239,68,68,0.38), transparent 68%)',
    sheenColor: 'rgba(253,186,116,0.46)',
    sparkTopClass: 'bg-amber-300',
    sparkBottomClass: 'bg-red-500',
    cropScaleClass: 'scale-[1.04]',
  },
};

interface CompiledSpritePath {
  fill: string;
  d: string;
}

const SPRITE_PATH_CACHE = new Map<string, CompiledSpritePath[]>();

function compileSprite(id: string, spec: PixelSpriteSpec): CompiledSpritePath[] {
  const cached = SPRITE_PATH_CACHE.get(id);
  if (cached) return cached;

  const byFill = new Map<string, string[]>();
  for (let y = 0; y < spec.grid.length; y++) {
    const row = spec.grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = spec.palette[ch];
      if (ch === '.' || !fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end++;
      }
      const w = end - x;
      let parts = byFill.get(fill);
      if (!parts) {
        parts = [];
        byFill.set(fill, parts);
      }
      parts.push(`M${x} ${y}h${w}v1h-${w}z`);
      x = end;
    }
  }

  const paths: CompiledSpritePath[] = [];
  byFill.forEach((parts, fill) => {
    paths.push({ fill, d: parts.join('') });
  });
  SPRITE_PATH_CACHE.set(id, paths);
  return paths;
}

const PixelMatrixSvg: React.FC<{
  cacheKey: string;
  spec: PixelSpriteSpec;
  className?: string;
  label?: string;
}> = React.memo(({ cacheKey, spec, className = 'w-7 h-7', label }) => {
  const paths = useMemo(() => compileSprite(cacheKey, spec), [cacheKey, spec]);
  const rows = spec.grid.length || 12;
  const cols = spec.grid[0]?.length || rows;
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      className={className}
      shapeRendering="crispEdges"
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
});
PixelMatrixSvg.displayName = 'PixelMatrixSvg';

/* ============================================================================
 * 117 REDESIGNED 16x16 CHARM SPRITES + 8 UNTOUCHED THẦN THÚ PIXEL SPRITES
 * (23 redesigned 16x16 trait emblems imported from ../data/traitSprites)
 * ========================================================================== */
const CHARM_SPRITES: Record<string, PixelSpriteSpec> = {
  ...CHARM_SPRITES_A,
  ...CHARM_SPRITES_B,
  // --- THẦN THÚ (BEAST TAMER — 16x16 ANIMATED PIXEL SPRITES FRAME A) ---
  beast_deer: {
    palette: {
      o: '#3B1D0A',
      b: '#EA8B28',
      d: '#B45309',
      l: '#FDE68A',
      w: '#FFFDF0',
      e: '#0F172A',
      a: '#FCD34D',
      n: '#1C0D04',
    },
    grid: [
      '.........a..a...',
      '........oaooao..',
      '.......olbbbbbo.',
      '.......obbbbbbo.',
      '........obwebbn.',
      '........obbbbbo.',
      '........obllbo..',
      '..w...ooobbbbo..',
      '.owboobwbbwbbbo.',
      '..oobbbbwbwbbbo.',
      '...obbbbbbbbbdo.',
      '...olllllllllbo.',
      '...obbdo..obbdo.',
      '...obdo....obdo.',
      '...ob.d....ob.d.',
      '...on.n....on.n.',
    ],
  },
  beast_deer_evo: {
    palette: {
      o: '#064E3B',
      w: '#F8FAFC',
      s: '#CBD5E1',
      l: '#ECFDF5',
      g: '#FACC15',
      y: '#FEF08A',
      c: '#34D399',
      e: '#06B6D4',
      n: '#022C22',
    },
    grid: [
      '......g.y..y.g..',
      '.......gyoogy...',
      '......oswwwwso..',
      '.......wwwewwn..',
      '.......wwwwcwo..',
      '.......owwccwo..',
      '..l..ooowwwwwo..',
      '.lsoowwwccwwwwo.',
      '..oowwwwwccwwwo.',
      '...owwwwwwwwwso.',
      '...osssssssssso.',
      '...owwso..owwso.',
      '...owso....owso.',
      '...ow.s....ow.s.',
      '...og.g....og.g.',
      '................',
    ],
  },
  beast_cat: {
    palette: {
      o: '#0F172A',
      s: '#94A3B8',
      l: '#E2E8F0',
      d: '#475569',
      c: '#22D3EE',
      w: '#E0F2FE',
      y: '#FACC15',
      r: '#F43F5E',
    },
    grid: [
      '.......oo.......',
      '......oyco......',
      '..oo...oo...oo..',
      '.oslo..oo..olso.',
      '.osrsoooooosrso.',
      '.osllllllllllso.',
      '.osssssssssssso.',
      '.osoocwoowcooso.',
      '.osooccssccooso.',
      '.osssssrrssssso.',
      '..osssllllssso..',
      '..osssyyyyssso..',
      '..oosddddddsoo..',
      '...osdo..osdo...',
      '...ooo....ooo...',
      '................',
    ],
  },
  beast_cat_evo: {
    palette: { o: '#451A03', w: '#FFFBEB', g: '#FACC15', l: '#FEF08A', r: '#EF4444', e: '#0F172A', c: '#34D399' },
    grid: [
      '..oo........oo..',
      '.oroo......ooro.',
      '.owwroooooowwro.',
      '.owwwwwwwwwwwwo.',
      '.owwwewllwewwwo.',
      '.owwwwwrrwwwwwo.',
      '..orrrrrrrrrro..',
      '..oggggggggggo..',
      'ooowwggllggwwwo.',
      'ogwwgglgglggwwo.',
      '.oowwggggggwwo..',
      '...owggccggwo...',
      '...owwwwwwwwo...',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  // 24x24 Western Baby Drake (Rồng Con) - Frame A
  beast_dragon: {
    palette: {
      o: '#2A0B04',
      r: '#F97316',
      d: '#C2410C',
      l: '#FDBA74',
      m: '#9A3412',
      g: '#34D399',
      y: '#FDE047',
      w: '#FFFBEB',
    },
    grid: [
      '........................',
      '..ooo......oo...oo......',
      '.ommoo....oyyo.oyyo.....',
      '.ommmmo...ooyoooyoo.....',
      '.omdmmmo.oorrrrrrroo....',
      '.ommddmmooorlrrrrlrro...',
      '..omdmmmooorrrwyorrrroo.',
      '..oommmmooorrrwyorrlrrro',
      '...oommmooorrrrrrrrrrrro',
      '....oommooorrryyroorwyoo',
      '.....ooo.oorrryyyoo.ooo.',
      '....ogoo.oorrryyyyo.....',
      '...oggo.oorrrryyyyo.....',
      '...ogo.oorrrrrryyyoo....',
      '..oogo.orrrrrdryyyoo....',
      '.ooro..orrrrddryyyo.....',
      'oorlo.oorrrrddryyro.....',
      'orlloooorrrdddroooy.....',
      '.oooo.oorrrddro...o.....',
      '.......oordddoo.........',
      '.......orrrrorro........',
      '.......oyyoooyyo........',
      '........ooo..ooo........',
      '........................',
    ],
  },
  // 24x24 Eastern Azure Sea Dragon / Oriental Lung (Thủy Long Vương) - Frame A
  beast_dragon_water: {
    palette: {
      o: '#041C32',
      b: '#0284C7',
      c: '#38BDF8',
      d: '#0369A1',
      l: '#BAE6FD',
      t: '#2DD4BF',
      y: '#FDE047',
      w: '#F0F9FF',
    },
    grid: [
      '........................',
      '..oo...oo...............',
      '.oyoo.ooyo....oooo......',
      '..oyoooyoo..oottttoo....',
      '..oottttoo.ooccccccoo...',
      '.ooccccccooocbllllbcoo..',
      '.occywccbbcoobccccbbco..',
      'oocccccbbbcoocbllcbbcoo.',
      'ocllcccbbbcooobccbbccco.',
      'oolo.oocbbco..oocbbccco.',
      '.ol...oocbboo...oocbbco.',
      '..l....ocbbcoo.oyyocbco.',
      '.......oocbbcooywyocbco.',
      '....ooo.oocbbo.oyyocbco.',
      '...ottttoocbbcoo.oocbco.',
      '..otlltttocbllcooocbbco.',
      '..oottttoocblllcccbboo..',
      '...oocccoocbbllllbboo...',
      '....ooccccbbccccbboo....',
      '.....oocbbbbbbbbboo.....',
      '......ooocccccccoo......',
      '........ooooooooo.......',
      '........................',
      '........................',
    ],
  },
  // 24x24 Crystalline Frost Wyvern (Hàn Băng Long) - Frame A
  beast_dragon_ice: {
    palette: {
      o: '#082F49',
      b: '#0284C7',
      i: '#67E8F9',
      c: '#22D3EE',
      l: '#CFFAFE',
      w: '#FFFFFF',
      d: '#0369A1',
    },
    grid: [
      '.o....................o.',
      'owo.....oo....oo.....owo',
      'olwo...olio..oilo...owlo',
      'oliwo..ollloolllo..owilo',
      'olbiwo.oibbbbbbio.owiblo',
      '.olbiwooibwbbwbioowiblo.',
      '.olbbiwoibccbbcioowibblo',
      '..olbbiwoiibllbioowiblo.',
      '..oolbbio.oillio.oibloo.',
      '...oolbio.oibbio.oiboo..',
      '....ooliooibllbiooiloo..',
      '.....ooooiblwlbiooooo...',
      '........oibllbio........',
      '.......oibbbbbbio.......',
      '......oibbo..obbio......',
      '.....oiboo.oo.oobio.....',
      '....owwo..oibio..owwo...',
      '....ooo...oiblio..ooo...',
      '.........oibllio........',
      '.......ooibllio.........',
      '......owllwwio..........',
      '......oowwwoo...........',
      '........oooo............',
      '........................',
    ],
  },
  // 24x24 Infernal Obsidian-Magma Great Dragon (Viêm Ngục Long) - Frame A
  beast_dragon_fire: {
    palette: {
      o: '#1C0404',
      k: '#450A0A',
      d: '#991B1B',
      r: '#EF4444',
      f: '#F97316',
      y: '#FACC15',
      w: '#FEF9C3',
    },
    grid: [
      '.....oo..........oo.....',
      '....oyko........okyo....',
      '.oo.okko..o..o..okko.oo.',
      'okrookkkoorkkrookkkoorko',
      'okfrokdkoorddrookdkorfko',
      'okfrokkoorrrrrrookkorfko',
      'okdfrooorryrryrrooorfdko',
      'okdfrooordrrrrdrooorfdko',
      '.okdrooorwryyrwrooordko.',
      '.okddro.orwyywro.orddko.',
      '..okddo.orwffwro.oddko..',
      '..ookdo.oorrrroo.odkoo..',
      '...ooko.okryyrko.okoo...',
      '....oo.okkffrkkko.oo....',
      '......okkkfffrkkko......',
      '.....okkrkkyykkkrko.....',
      '.....okrkkryyrkkrko.....',
      '....okro.okddko.orko....',
      '....okyo.okrrko.oyko....',
      '...oyyyo.okddko.oyyyo...',
      '...oooo.okroorko.oooo...',
      '........oykooyko........',
      '........ooo..ooo........',
      '........................',
    ],
  },
};

/* Second animation frame for the 8 animated 16x16 Thần Thú pixel sprites */
const BEAST_FRAME_B_SPRITES: Record<string, PixelSpriteSpec> = {
  beast_deer: {
    palette: {
      o: '#3B1D0A',
      b: '#EA8B28',
      d: '#B45309',
      l: '#FDE68A',
      w: '#FFFDF0',
      e: '#0F172A',
      a: '#FCD34D',
      n: '#1C0D04',
    },
    grid: [
      '................',
      '.........a..a...',
      '........oaooao..',
      '.......olbbbbbo.',
      '.......obbbbbbo.',
      '........obwebbn.',
      '........obbbbbo.',
      '...w..ooobllbo..',
      '.owboobwbbwbbbo.',
      '..oobbbbwbwbbbo.',
      '...obbbbbbbbbdo.',
      '...olllllllllbo.',
      '...obbdooobbdo..',
      '...obdo...obdo..',
      '...ob.d....obd..',
      '...on.n....o.n..',
    ],
  },
  beast_deer_evo: {
    palette: {
      o: '#064E3B',
      w: '#F8FAFC',
      s: '#CBD5E1',
      l: '#ECFDF5',
      g: '#FACC15',
      y: '#FEF08A',
      c: '#34D399',
      e: '#06B6D4',
      n: '#022C22',
    },
    grid: [
      '......y.g..g.y..',
      '.......ygoogy...',
      '......oswwwwso..',
      '.......wwwewwn..',
      '.......wwwwcwo..',
      '...l...owwccwo..',
      '.ls..ooowwwwwo..',
      '.lsoowwwccwwwwo.',
      '..oowwwwwccwwwo.',
      '...owwwwwwwwwso.',
      '...osssssssssso.',
      '...owwsooowwso..',
      '...owso...owso..',
      '...ow.s....ows..',
      '...og.g....o.g..',
      '................',
    ],
  },
  beast_cat: {
    palette: {
      o: '#0F172A',
      s: '#94A3B8',
      l: '#E2E8F0',
      d: '#475569',
      c: '#22D3EE',
      w: '#E0F2FE',
      y: '#FACC15',
      r: '#F43F5E',
    },
    grid: [
      '......ooy.......',
      '......occo......',
      '..oo...oo...oo..',
      '.oslo..oo..olso.',
      '.osrsoooooosrso.',
      '.osllllllllllso.',
      '.osssssssssssso.',
      '.osoowcoocwooso.',
      '.osooccssccooso.',
      '.osssssyyssssso.',
      '..osssllllssso..',
      '.oosssyyyyssso..',
      '.olssddddddsoo..',
      '..oosdo..osdo...',
      '....oo....ooo...',
      '................',
    ],
  },
  beast_cat_evo: {
    palette: { o: '#451A03', w: '#FFFBEB', g: '#FACC15', l: '#FEF08A', r: '#EF4444', e: '#0F172A', c: '#34D399' },
    grid: [
      '..oo........oo..',
      '.oroo......ooro.',
      '.owwroooooowwro.',
      '.owwwwwwwwwwwwo.',
      'oowwwewllwewwwo.',
      'ogwwwwwrrwwwwwo.',
      '.oorrrrrrrrrro..',
      '..oggggggggggo..',
      '...owggllggwwwo.',
      '...owgglgglgwwo.',
      '...owggggggwwo..',
      '...owggccggwo...',
      '...owwwwwwwwo...',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  // 24x24 Western Baby Drake (Rồng Con) - Frame B (wing beat up + tiny ember puff)
  beast_dragon: {
    palette: {
      o: '#2A0B04',
      r: '#F97316',
      d: '#C2410C',
      l: '#FDBA74',
      m: '#9A3412',
      g: '#34D399',
      y: '#FDE047',
      w: '#FFFBEB',
    },
    grid: [
      '.oooo...................',
      'ommmmo.....oo...oo......',
      'omdmmmo...oyyo.oyyo.....',
      '.ommddmo..ooyoooyoo.....',
      '..omdmmmooorrrrrrroo....',
      '..oommmmooorlrrrrlrro...',
      '...oommmooorrrwyorrrroo.',
      '....oommooorrrwyorrlrrro',
      '.....ooo.oorrrrrrrrrrryo',
      '.........oorrryyroor.wyw',
      '....ogoo.oorrryyyoo..ryr',
      '...oggo.oorrrryyyyo...y.',
      '...ogo.oorrrrrryyyoo....',
      '..oogo.orrrrrdryyyoo....',
      'oorlo..orrrrddryyyo.....',
      'orllo.oorrrrddryyro.....',
      '.oooo.oorrrdddroooy.....',
      '......oorrrddro...o.....',
      '.......oordddoo.........',
      '.......orrrrorro........',
      '.......oyyoooyyo........',
      '........ooo..ooo........',
      '........................',
      '........................',
    ],
  },
  // 24x24 Eastern Azure Sea Dragon / Oriental Lung (Thủy Long Vương) - Frame B (whisker wave + glowing pearl)
  beast_dragon_water: {
    palette: {
      o: '#041C32',
      b: '#0284C7',
      c: '#38BDF8',
      d: '#0369A1',
      l: '#BAE6FD',
      t: '#2DD4BF',
      y: '#FDE047',
      w: '#F0F9FF',
    },
    grid: [
      '.............w..........',
      '..oo...oo...............',
      '.oyoo.ooyo....oooo......',
      '..oyoooyoo..ootlltoo....',
      '..ootlltoo.ooccccccoo...',
      '.ooccccccooocbllllbcoo..',
      '.occywccbbcoobccccbbco..',
      'oocccccbbbcoocbllcbbcoo.',
      'ocllcccbbbcooobccbbccco.',
      '.olo.oocbbco..oocbbccco.',
      'ol....oocbboo..woocbbco.',
      'l......ocbbcoo.oywocbco.',
      '.l.....oocbbcooywwocbco.',
      '....ooo.oocbbo.oywocbco.',
      '...ottttoocbbcoo.oocbco.',
      '..otlltttocbllcooocbbco.',
      '..oottttoocblllcccbboo..',
      '...oocccoocbbllllbboo.w.',
      '....ooccccbbccccbboo....',
      '.....oocbbbbbbbbboo.....',
      '......ooocccccccoo......',
      '........ooooooooo.......',
      '........................',
      '........................',
    ],
  },
  // 24x24 Crystalline Frost Wyvern (Hàn Băng Long) - Frame B (wings shimmer + ice shards)
  beast_dragon_ice: {
    palette: {
      o: '#082F49',
      b: '#0284C7',
      i: '#67E8F9',
      c: '#22D3EE',
      l: '#CFFAFE',
      w: '#FFFFFF',
      d: '#0369A1',
    },
    grid: [
      'ow....................wo',
      'olwo....oo....oo....owlo',
      'oliwo..olio..oilo..owilo',
      'olbiwo.ollloolllo.owiblo',
      '.olbiwooibbbbbbioowiblo.',
      '.olbbiwoibwbbwbioowibblo',
      '..olbbiwoibccbbcioowiblo',
      '..oolbbioiibllbiooibloo.',
      '...oolbio.oillio.oiboo..',
      '....oolio.oibbio.oiloo..',
      '.w...ooooiibllbiioooo.w.',
      '........oibwwlbio.......',
      '........oibllbio........',
      '.......oibbbbbbio.......',
      '......oibbo..obbio......',
      '.....oiboo.oo.oobio.....',
      '....owwo..oibio..owwo...',
      '....ooo...oiblio..ooo...',
      '.........oibllio.....l..',
      '.......ooibllio.........',
      '......owllwwio..........',
      '......oowwwoo...........',
      '....w...oooo............',
      '........................',
    ],
  },
  // 24x24 Infernal Obsidian-Magma Great Dragon (Viêm Ngục Long) - Frame B (roaring flames + rising embers)
  beast_dragon_fire: {
    palette: {
      o: '#1C0404',
      k: '#450A0A',
      d: '#991B1B',
      r: '#EF4444',
      f: '#F97316',
      y: '#FACC15',
      w: '#FEF9C3',
    },
    grid: [
      '.y...oo....fy....oo...y.',
      '....oyko...wf...okyo....',
      '.oo.okko..oyyo..okko.oo.',
      'okrookkkoorkkrookkkoorko',
      'okfrokdkoorddrookdkorfko',
      'okfrokkoorrrrrrookkorfko',
      'okdfrooorryrryrrooorfdko',
      'okdfrooordrrrrdrooorfdko',
      '.okdrooorwryyrwrooordko.',
      '.okddro.orwywwro.orddko.',
      '..okddo.orwyywro.oddko..',
      '..ookdo.oorffroo.odkoo..',
      '...ooko.okryyrko.okoo...',
      '....oo.okkffrkkko.oo....',
      '......okkkwywrkkko......',
      '.....okkrkkyykkkrko.....',
      '.....okrkkryyrkkrko.....',
      '....okro.okddko.orko....',
      '....okyo.okrrko.oyko....',
      '...oyyyo.okddko.oyyyo...',
      '...oooo.okroorko.oooo...',
      '....f...oykooyko...f....',
      '........ooo..ooo........',
      '........................',
    ],
  },
};

const RARITY_FRAME_STYLE: Record<
  Rarity,
  {
    outerClass: string;
    innerBg: string;
    corners?: string;
    topCrest?: boolean;
  }
> = {
  common: {
    outerClass: 'border border-stone-600/80 bg-[#14110E]',
    innerBg: 'bg-[#1A1512]',
  },
  uncommon: {
    outerClass:
      'border border-emerald-500/75 bg-[#0D1A13] shadow-[0_0_8px_rgba(34,197,94,0.22)]',
    innerBg: 'bg-[#112118]',
    corners: 'border-emerald-300/75',
  },
  rare: {
    outerClass:
      'border-2 border-sky-400/85 bg-[#0D1924] shadow-[0_0_12px_rgba(14,165,233,0.32)]',
    innerBg: 'bg-[#112232]',
    corners: 'border-sky-200',
  },
  epic: {
    outerClass:
      'border-2 border-purple-400 bg-gradient-to-br from-[#2B103A] via-[#190B24] to-[#2B103A] shadow-[0_0_15px_rgba(168,85,247,0.45)]',
    innerBg: 'bg-[#1E0C2E]',
    corners: 'border-fuchsia-300',
  },
  legendary: {
    outerClass:
      'border-2 border-amber-300 bg-gradient-to-br from-[#452106] via-[#240B0B] to-[#3B1B05] shadow-[0_0_18px_rgba(251,191,36,0.58),inset_0_0_10px_rgba(251,191,36,0.24)]',
    innerBg: 'bg-[#291308]',
    corners: 'border-amber-200',
    topCrest: true,
  },
};

export const CharmPixelAvatar: React.FC<{
  iconKey: string;
  rarity: Rarity;
  sizeClass?: string;
  label?: string;
  /** Incremented whenever this Thần Thú eats on a spin — triggers scale(1.18) + glow flash */
  chompSeq?: number;
  /** Border flash accent color matching the eaten food */
  chompAccentHex?: string;
  /** Floating +XP badge shown at the corner when chomp triggers */
  chompXp?: number;
  /** Subtle idle vocalization bubble trigger for active Thần Thú */
  idleCrySeq?: number;
  idleCryText?: string;
  idleCryAccentHex?: string;
}> = React.memo(
  ({
    iconKey,
    rarity,
    sizeClass = 'h-9 w-9',
    label,
    chompSeq = 0,
    chompAccentHex,
    chompXp,
    idleCrySeq = 0,
    idleCryText,
    idleCryAccentHex,
  }) => {
    const [failedIconKey, setFailedIconKey] = useState<string | null>(null);
    const portraitFailed = failedIconKey === iconKey;
    const spec = CHARM_SPRITES[iconKey] ?? CHARM_SPRITES.coin;
    const frameBSpec = BEAST_FRAME_B_SPRITES[iconKey];
    const portraitMedia = !portraitFailed ? BEAST_PORTRAIT_MEDIA[iconKey] : undefined;
    const isAnimatedBeast = Boolean(frameBSpec || portraitMedia);
    const frame = RARITY_FRAME_STYLE[rarity];
    const isChomping = isAnimatedBeast && chompSeq > 0;

    return (
      <div
        key={isChomping ? `chomp-${chompSeq}` : undefined}
        className={`relative flex ${sizeClass} shrink-0 items-center justify-center rounded-lg ${
          portraitMedia
            ? `p-0.5 ${portraitMedia.borderClass} ${portraitMedia.bgClass}`
            : isAnimatedBeast
              ? 'p-1 border-2 border-lime-400/80 bg-[#0B1B0F] shadow-[0_0_10px_rgba(163,230,53,0.32)]'
              : `p-1 ${frame.outerClass}`
        } ${isChomping ? 'animate-beast-chomp' : ''}`}
        style={
          isChomping && chompAccentHex
            ? {
                borderColor: chompAccentHex,
                boxShadow: `0 0 18px ${chompAccentHex}CC, inset 0 0 8px ${chompAccentHex}66`,
              }
            : undefined
        }
      >
        {/* Higher rarity corner pixel prongs */}
        {!isAnimatedBeast && frame.corners && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 left-0.5 h-1.5 w-1.5 border-t border-l ${frame.corners}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 right-0.5 h-1.5 w-1.5 border-t border-r ${frame.corners}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 left-0.5 h-1.5 w-1.5 border-b border-l ${frame.corners}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 right-0.5 h-1.5 w-1.5 border-b border-r ${frame.corners}`}
            />
          </>
        )}

        {/* Animated Beast corner sparks */}
        {isAnimatedBeast && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 left-0.5 z-10 h-1 w-1 ${
                portraitMedia ? portraitMedia.sparkTopClass : 'bg-lime-300'
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 right-0.5 z-10 h-1 w-1 ${
                portraitMedia ? portraitMedia.sparkBottomClass : 'bg-amber-300'
              }`}
            />
          </>
        )}

        {/* Legendary pixel crown glint */}
        {!isAnimatedBeast && frame.topCrest && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-3 bg-amber-300 shadow-[0_0_8px_#FDE047]"
            style={{ clipPath: 'polygon(0% 100%, 20% 0%, 50% 60%, 80% 0%, 100% 100%)' }}
          />
        )}

        {/* Epic & Legendary corner sparkle pixel */}
        {!isAnimatedBeast && (rarity === 'epic' || rarity === 'legendary') && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 ${
              rarity === 'legendary'
                ? 'bg-cyan-300 shadow-[0_0_6px_#22D3EE]'
                : 'bg-fuchsia-300 shadow-[0_0_5px_#F0ABFC]'
            }`}
          />
        )}

        {portraitMedia ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px]">
            <img
              src={portraitMedia.src}
              alt={label ?? ''}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setFailedIconKey(iconKey)}
              className={`h-full w-full object-cover beast-portrait-breathe ${
                portraitMedia.cropScaleClass ?? ''
              }`}
              style={
                portraitMedia.filterStyle
                  ? { filter: portraitMedia.filterStyle }
                  : undefined
              }
            />
            {/* Living elemental pulsing glow */}
            <span
              aria-hidden="true"
              className="beast-portrait-aura pointer-events-none absolute inset-0"
              style={{ background: portraitMedia.auraGradient }}
            />
            {/* Subtle diagonal metallic/elemental shimmer */}
            <span
              aria-hidden="true"
              className="beast-portrait-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
              style={{
                background: `linear-gradient(90deg, transparent, ${portraitMedia.sheenColor}, transparent)`,
              }}
            />
          </div>
        ) : (
          <div
            className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded ${
              isAnimatedBeast ? 'bg-[#0D1E13] beast-idle-bob' : frame.innerBg
            }`}
          >
            {isAnimatedBeast && frameBSpec ? (
              <>
                <PixelMatrixSvg
                  cacheKey={`charm-${iconKey}-a`}
                  spec={spec}
                  className="beast-sprite-frame-a absolute inset-0 z-[1] m-auto h-[94%] w-[94%]"
                  label={label}
                />
                <PixelMatrixSvg
                  cacheKey={`charm-${iconKey}-b`}
                  spec={frameBSpec}
                  className="beast-sprite-frame-b absolute inset-0 z-[1] m-auto h-[94%] w-[94%]"
                  label={label}
                />
              </>
            ) : (
              <PixelMatrixSvg
                cacheKey={`charm-${iconKey}`}
                spec={spec}
                className="h-[88%] w-[88%]"
                label={label}
              />
            )}
          </div>
        )}

        {/* Floating +XP badge at card corner when beast just chomped */}
        {isChomping && chompXp && chompXp > 0 && (
          <span
            key={`xp-${chompSeq}`}
            className="animate-beast-xp-pop pointer-events-none absolute -top-2.5 -right-2.5 z-20 rounded border border-lime-300/80 bg-[#07190E]/95 px-1 py-0.5 font-mono text-[9px] font-extrabold leading-none text-lime-200 shadow-[0_0_8px_rgba(163,230,53,0.75)]"
          >
            +{chompXp}XP
          </span>
        )}

        {/* Subtle ambient idle vocalization bubble */}
        {isAnimatedBeast && idleCrySeq > 0 && idleCryText && (
          <span
            key={`cry-${idleCrySeq}`}
            className="animate-beast-cry-pop pointer-events-none absolute -top-5 left-1/2 z-30 whitespace-nowrap rounded-md border bg-[#070E18]/95 px-1.5 py-0.5 text-[9px] font-bold leading-none shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            style={{
              borderColor: `${idleCryAccentHex ?? '#A3E635'}AA`,
              color: idleCryAccentHex ?? '#D9F99D',
              boxShadow: `0 0 10px ${idleCryAccentHex ?? '#A3E635'}55`,
            }}
          >
            {idleCryText}
          </span>
        )}
      </div>
    );
  }
);
CharmPixelAvatar.displayName = 'CharmPixelAvatar';

export const TraitPixelAvatar: React.FC<{
  traitId: TraitId;
  active?: boolean;
  unique?: boolean;
  accentHex?: string;
  sizeClass?: string;
}> = React.memo(({
  traitId,
  active = true,
  unique = false,
  accentHex = '#D9A947',
  sizeClass = 'h-7 w-7',
}) => {
  const spec = TRAIT_SPRITES[traitId];

  return (
    <div
      className={`relative flex ${sizeClass} shrink-0 items-center justify-center rounded-md p-0.5 transition-all ${
        unique && active
          ? 'border-2 border-amber-300 bg-[#271506] shadow-[0_0_12px_rgba(251,191,36,0.45)]'
          : active
            ? 'border bg-[#19130E]'
            : 'border border-stone-700/70 bg-[#100D0B] opacity-65 grayscale-[35%]'
      }`}
      style={
        active && !unique
          ? {
              borderColor: accentHex,
              boxShadow: `0 0 10px ${accentHex}38`,
            }
          : undefined
      }
    >
      {unique && active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 h-1 w-2.5 bg-amber-300"
        />
      )}
      <PixelMatrixSvg
        cacheKey={`trait-${traitId}`}
        spec={spec}
        className="h-[88%] w-[88%]"
      />
    </div>
  );
});
TraitPixelAvatar.displayName = 'TraitPixelAvatar';
