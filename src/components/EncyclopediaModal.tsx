import React, {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { AUGMENTS, AUGMENT_TIER_META } from '../data/augments';
import {
  BLACK_MARKET_ITEMS,
  CHARMS,
  RARITY_META,
  TRIBUTE_TIERS,
} from '../data/charms';
import {
  BOSS_LIST,
  FINAL_CAMPAIGN_DEADLINE,
  getDeadlineConfig,
  LEVEL_CONFIGS,
  MAX_LEVEL,
  TOTAL_BOSSES,
} from '../data/deadlines';
import {
  ReadableBreakpointSummary,
  ReadableDescription,
  ReadableDetailChips,
  ReadableTagline,
} from './ReadableText';
import { isLShapePattern, PATTERN_DISPLAY_LIST } from '../data/patterns';
import { SYMBOL_LIST } from '../data/symbols';
import { TRAITS, TRAIT_LIST } from '../data/traits';
import { DEITY_LIST, evaluateDeityQuestStatus, maskDeityNamesInText } from '../data/deities';
import { formatMoney } from '../engine/slotEngine';
import {
  AugmentDef,
  AugmentTier,
  BeastId,
  BossDef,
  CharmDef,
  ComputedStats,
  DeityDef,
  DeityProgress,
  PatternCoord,
  PatternDef,
  Rarity,
  TraitDef,
  TraitId,
} from '../types/game';
import { AugmentCoreIcon, SymbolSvg, TributeChestIcon } from './SymbolIcons';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { BossPixelAvatar } from './BossPixelAvatars';
import { DeityHandsPairPreview } from './DeityHands';
import {
  BookOpen,
  Search,
  X,
  Zap,
  Crown,
  Check,
  AlertTriangle,
  Sparkles,
  Grid3X3,
  Cpu,
  Skull,
  Flame,
  RotateCcw,
  Heart,
} from 'lucide-react';

export type EncyclopediaTab =
  | 'rules'
  | 'patterns'
  | 'charms'
  | 'traits'
  | 'deities'
  | 'augments'
  | 'bosses';

interface EncyclopediaModalProps {
  initialTab?: EncyclopediaTab;
  stats?: ComputedStats;
  currentDeadline?: number;
  currentLevel?: number;
  ownedCharmIds?: string[];
  ownedAugmentIds?: string[];
  discoveredCharmIds?: string[];
  discoveredBeastEvolutions?: string[];
  encounteredAugmentIds?: string[];
  encounteredBossIds?: string[];
  awakenedDeityIds?: string[];
  deityProgress?: DeityProgress;
  unlockedDeities?: TraitId[];
  tributePoints?: number;
  featuredDeity?: TraitId | null;
  onSelectFeaturedDeity?: (id: TraitId) => void;
  onClose: () => void;
}

const ALL_GRID_COORDS = [0, 1, 2].flatMap((r) =>
  [0, 1, 2, 3, 4].map((col) => ({ r, col, key: `${r},${col}` })),
);

const MiniGrid: React.FC<{ cells: PatternCoord[]; accent?: 'gold' | 'crimson' }> = memo(
  ({ cells, accent = 'gold' }) => {
    const active = useMemo(() => new Set(cells.map((c) => `${c.row},${c.col}`)), [cells]);
    return (
      <div className="grid grid-cols-5 gap-1 rounded-md bg-[#0B0908] p-1.5 border border-amber-500/20 shrink-0">
        {ALL_GRID_COORDS.map(({ r, col, key }) => {
          const hit = active.has(key);
          return (
            <div
              key={`${r}-${col}`}
              className={`h-2.5 w-2.5 rounded-[2px] ${
                hit
                  ? accent === 'crimson'
                    ? 'bg-[#EF4444]'
                    : 'bg-[#E5B959]'
                  : 'bg-[#251D17]'
              }`}
            />
          );
        })}
      </div>
    );
  },
);
MiniGrid.displayName = 'MiniGrid';

const TABS: { id: EncyclopediaTab; label: string; icon: React.ReactNode }[] = [
  { id: 'rules', label: 'Chiến Luật', icon: <Flame className="h-3.5 w-3.5" /> },
  { id: 'patterns', label: `Đội Hình (${PATTERN_DISPLAY_LIST.length})`, icon: <Grid3X3 className="h-3.5 w-3.5" /> },
  { id: 'charms', label: `Thánh Tích (${CHARMS.length})`, icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'traits', label: `Binh Chủng (${TRAIT_LIST.length})`, icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'deities', label: `Nguyên Thể (${DEITY_LIST.length})`, icon: <Crown className="h-3.5 w-3.5" /> },
  { id: 'augments', label: `STC (${AUGMENTS.length})`, icon: <Cpu className="h-3.5 w-3.5" /> },
  {
    id: 'bosses',
    label: `${TOTAL_BOSSES} Trùm & QH ${MAX_LEVEL}`,
    icon: <Skull className="h-3.5 w-3.5" />,
  },
];

const SIX_CENTER_CELLS: PatternCoord[] = [
  { row: 1, col: 1 },
  { row: 1, col: 2 },
  { row: 1, col: 3 },
];

const PATTERN_TIER_STYLE: Record<
  PatternDef['tier'],
  { label: string; border: string; bg: string; labelColor: string }
> = {
  basic: {
    label: 'Cơ Bản',
    border: 'border-stone-700/80',
    bg: 'bg-[#18130F]',
    labelColor: 'text-stone-400',
  },
  advanced: {
    label: 'Chiến Thuật',
    border: 'border-amber-500/35',
    bg: 'bg-[#1D1610]',
    labelColor: 'text-amber-300',
  },
  grand: {
    label: 'Đại Trận',
    border: 'border-purple-400/40',
    bg: 'bg-[#1C1322]',
    labelColor: 'text-purple-300',
  },
  jackpot: {
    label: 'EXTERMINATUS',
    border: 'border-amber-400/65',
    bg: 'bg-gradient-to-br from-[#2B1F0C] to-[#17120E]',
    labelColor: 'text-amber-300',
  },
};

/* Precomputed static lookups so tab mounts perform zero repeated array filtering */
const CHARMS_BY_TRAIT: Record<TraitId, CharmDef[]> = (() => {
  const map = {} as Record<TraitId, CharmDef[]>;
  for (const t of TRAIT_LIST) {
    map[t.id] = CHARMS.filter((c) => c.traits.includes(t.id) && !c.consumable);
  }
  return map;
})();

const MULTI_TIER_TRAITS = TRAIT_LIST.filter((t) => !t.unique);
const UNIQUE_TRAITS = TRAIT_LIST.filter((t) => t.unique);

const CHARM_SEARCH_HAYSTACK = new Map<string, string>(
  CHARMS.map((c) => [
    c.id,
    `${c.name} ${c.description} ${c.traits.map((t) => TRAITS[t].name).join(' ')}`.toLowerCase(),
  ]),
);

const AUGMENT_SEARCH_HAYSTACK = new Map<string, string>(
  AUGMENTS.map((a) => [a.id, `${a.name} ${a.description} ${a.detail}`.toLowerCase()]),
);

interface BeastEvolutionCodexEntry {
  formKey: string;
  iconKey: string;
  name: string;
  badge: string;
  subtitle: string;
  accentHex: string;
  borderClass: string;
  bgClass: string;
  bullets: string[];
}

const BEAST_EVOLUTION_CODEX: Record<BeastId, BeastEvolutionCodexEntry[]> = {
  beast_deer: [
    {
      formKey: 'deer',
      iconKey: 'beast_deer_evo',
      name: 'Thánh Dực Seraphim',
      badge: 'NÂNG CẤP CẤP 10 · CỨU TẾ',
      subtitle: 'Hồi Sinh Lực · Tạo Giáp · Tăng Giá Trị Bánh Răng Cơ Giáo Vĩnh Viễn',
      accentHex: '#34D399',
      borderClass: 'border-emerald-400/65',
      bgClass: 'from-emerald-950/75 via-[#101C15] to-[#0B110D]',
      bullets: [
        'Mỗi 3 ô Quân Nhu lẻ thu nạp được (Đạn Bolter / Ấn Thanh Tẩy / Bánh Răng Cơ Giáo) lập tức kích hoạt Thánh Quang Ban Phúc.',
        'Nếu chưa đầy Sinh Lực: hồi +1 Sinh Lực trực tiếp ngay trong lượt quay.',
        'Nếu đã đầy Sinh Lực: ngẫu nhiên ban +1 Giáp bảo vệ HOẶC tăng +1 Giá Trị Gốc vĩnh viễn cho Bánh Răng Cơ Giáo suốt chiến dịch.',
        'Nhân thêm hệ số nhả Throne theo cấp độ nâng cấp khi thu nạp biểu tượng lẻ.',
      ],
    },
  ],
  beast_cat: [
    {
      formKey: 'cat',
      iconKey: 'beast_cat_evo',
      name: 'Chiến Ngao Custodes',
      badge: 'NÂNG CẤP CẤP 10 · QUÂN NHU',
      subtitle: 'Thu Hoạch Lệnh Ấn · Cống Phẩm · Lệnh Đen',
      accentHex: '#FACC15',
      borderClass: 'border-amber-400/70',
      bgClass: 'from-amber-950/75 via-[#1F160A] to-[#120D07]',
      bullets: [
        'Mỗi 4 ô Thánh Vật lẻ thu nạp được (Sọ Cơ Giới / Hòm Thánh Tích / Lõi Plasma) lập tức kích hoạt Quân Nhu Hoàng Kim.',
        'Mặc định thưởng +1 Lệnh Ấn; nếu đang kích Binh Chủng Thuế Thập Phân hoặc Tòa Dị Giáo Đen, sẽ ưu tiên tặng +30 điểm Cống Phẩm hoặc +5 Lệnh Đen tùy theo mốc Binh Chủng nào cao hơn.',
        'Nhân thêm hệ số nhả Throne theo cấp độ nâng cấp khi thu nạp Thánh Vật lẻ.',
      ],
    },
  ],
  beast_dragon: [
    {
      formKey: 'dragon_water',
      iconKey: 'beast_dragon_water',
      name: 'Cơ Long Plasma',
      badge: 'LÒ PLASMA · BỂ TÍCH NĂNG',
      subtitle: 'Tích Lò Miễn Thuế & Ngôi Sao Hỗn Mang · Thanh Tẩy Hỗn Mang',
      accentHex: '#38BDF8',
      borderClass: 'border-sky-400/70',
      bgClass: 'from-sky-950/80 via-[#0E1922] to-[#0A1016]',
      bullets: [
        'Hấp thụ Ngôi Sao Hỗn Mang: biến ô đó thành biểu tượng giống hệt ô bên trái hoặc bên phải trước khi tính thưởng.',
        'Hấp thụ Đại Bàng Aquila: tích +1 tầng Plasma cho Đợt hiện tại.',
        'Lượt thường giải phóng 70% Throne, cất 30% vào Lò Tụ Plasma (miễn nhiễm 100% mất Throne từ 3 Ngôi Sao Hỗn Mang và thuế).',
        'Lượt quay cuối của Đợt: xả toàn bộ Lò Tụ kèm hệ số nhân (0 tầng ×0.65 · 1 tầng ×0.85 · 2 tầng ×1.00 · 3 tầng ×1.12 · +0.055× mỗi tầng thêm, tối đa ×1.40).',
      ],
    },
    {
      formKey: 'dragon_ice',
      iconKey: 'beast_dragon_ice',
      name: 'Cơ Long Hư Không',
      badge: 'TRƯỜNG STASIS · KHÓA TRỌNG SỐ',
      subtitle: 'Khóa Stasis Biểu Tượng Chủ Lực (+15% Giá Trị/Ô Đóng Băng)',
      accentHex: '#67E8F9',
      borderClass: 'border-cyan-300/70',
      bgClass: 'from-cyan-950/80 via-[#0E1A1E] to-[#0A1113]',
      bullets: [
        'Sau khi hấp thụ Aquila hoặc Ngôi Sao Hỗn Mang ở lượt này, Cơ Long Hư Không khóa Stasis tối đa 1 ô mới của biểu tượng có trọng số cao nhất trên bảng (trần tối đa 2 ô cùng lúc, duy trì đến hết Đợt).',
        'Các ô bị khóa Stasis đứng yên nguyên vị trí sang lượt quay kế tiếp, không bị cuộn quay hay Ngôi Sao Hỗn Mang ghi đè, đồng thời cộng +15% giá trị Đội hình cho mỗi ô góp mặt.',
        'Phối hợp cực mạnh với Adepta Sororitas, Astra Militarum hoặc Adeptus Custodes để dễ ghép Đại Trận & EXTERMINATUS.',
      ],
    },
    {
      formKey: 'dragon_fire',
      iconKey: 'beast_dragon_fire',
      name: 'Cơ Long Hỏa Ngục',
      badge: 'MELTA HỎA NGỤC · AQUILA RỰC LỬA',
      subtitle: 'Thiêu Cháy Ô Hóa Aquila Rực Lửa (+24% Giá Trị/Ô)',
      accentHex: '#FB7185',
      borderClass: 'border-red-500/75',
      bgClass: 'from-red-950/80 via-[#250C0C] to-[#130808]',
      bullets: [
        'Hấp thụ Ngôi Sao Hỗn Mang: nung chảy ô đó thành Aquila Rực Lửa ngay trước khi tính thưởng và đốt 2 Sinh Lực.',
        'Hấp thụ Aquila: thiêu cháy 1 ô giá trị thấp nhất trên bảng thành Aquila Rực Lửa.',
        'Aquila Rực Lửa ghép Đội hình chung với Đại Bàng Aquila thường và cộng thêm +24% giá trị Đội hình cho mỗi ô Aquila Rực Lửa góp mặt.',
        'Giảm 75% lượng Throne mất khi rơi 3 Ngôi Sao Hỗn Mang (chỉ mất 25% và chịu sát thương Sinh Lực cố định).',
      ],
    },
  ],
};

function isBeastCodexId(id: string): id is BeastId {
  return id === 'beast_deer' || id === 'beast_cat' || id === 'beast_dragon';
}

/* ============== MEMOIZED CARD SUBCOMPONENTS ============== */

const CharmCard = memo(
  ({
    charm,
    isOwned,
    isDiscovered,
    discoveredBeastEvoSet,
    onInspectBeastEvo,
  }: {
    charm: CharmDef;
    isOwned: boolean;
    isDiscovered: boolean;
    discoveredBeastEvoSet: ReadonlySet<string>;
    onInspectBeastEvo: (beastId: BeastId) => void;
  }) => {
    if (!isDiscovered) {
      return (
        <div className="cv-card-charm rounded-xl border border-stone-800/90 bg-[#14100C] p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-700/80 bg-[#0B0908] font-mono-num text-lg font-bold text-stone-400">
                  ?
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-stone-300">???</div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    Thánh Tích chưa từng sở hữu
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-stone-500 shrink-0">
                ?
              </span>
            </div>
            <p className="mt-2.5 text-xs italic leading-relaxed text-stone-500">
              Trưng dụng Thánh Tích này trong Kho Quân Nhu để giải mật hồ sơ trong Codex Đế Chế.
            </p>
          </div>
        </div>
      );
    }

    const rMeta = RARITY_META[charm.rarity];
    return (
      <div
        className={`cv-card-charm rounded-xl border ${rMeta.borderClass} bg-[#18130F] p-3.5 flex flex-col justify-between transition-colors hover:bg-[#201913]`}
      >
        <div>
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <CharmPixelAvatar iconKey={charm.iconKey} rarity={charm.rarity} sizeClass="h-10 w-10" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-sm text-[#F5EFE2]">{charm.name}</span>
                  {isOwned && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#4ADE80]">
                      <Check className="h-3 w-3" /> Đang trang bị
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px]">
                  <span style={{ color: rMeta.colorHex }} className="font-semibold">
                    {rMeta.label}
                  </span>
                  {charm.consumable && (
                    <>
                      <span className="text-stone-600">·</span>
                      <span className="text-amber-300">Tiêu hao (0 ô)</span>
                    </>
                  )}
                  {charm.exclusive && (
                    <>
                      <span className="text-stone-600">·</span>
                      <span className="text-orange-400 font-semibold">Kho Mật</span>
                    </>
                  )}
                  {charm.traits.map((tid) => (
                    <React.Fragment key={tid}>
                      <span className="text-stone-600">·</span>
                      <span style={{ color: TRAITS[tid].accentHex }}>
                        {TRAITS[tid].name}
                        {TRAITS[tid].unique ? ' ★' : ''}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 font-mono-num text-xs font-bold shrink-0">
              {charm.cost > 0 && <span className="text-[#4ADE80]">{charm.cost} Ấn</span>}
              {charm.cost > 0 && (charm.hpCost ?? 0) > 0 && (
                <span className="text-stone-500">+</span>
              )}
              {(charm.hpCost ?? 0) > 0 && (
                <span className="inline-flex items-center gap-0.5 text-red-300">
                  <Heart className="h-3 w-3 fill-red-400/50" />
                  {charm.hpCost} Sinh Lực
                </span>
              )}
            </div>
          </div>

          <div className="mt-2.5">
            <ReadableDescription text={charm.description} className="text-stone-300" />
          </div>
        </div>

        {charm.redButton && (
          <div className="mt-2.5 space-y-1 border-t border-stone-800 pt-2 text-[11px] text-red-300">
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3 w-3 shrink-0" />
                Nút Khai Hỏa
              </span>
              <span className="font-mono-num font-bold text-amber-300 shrink-0">
                {charm.redButton.maxEnergy} Năng lượng
              </span>
            </div>
            <ReadableDescription text={charm.redButton.effectText} compact className="text-red-200/95" />
          </div>
        )}

        {isBeastCodexId(charm.id) && (() => {
          const allEvos = BEAST_EVOLUTION_CODEX[charm.id];
          const foundCount = allEvos.filter((e) => discoveredBeastEvoSet.has(e.formKey)).length;
          return (
            <div className="mt-2.5 flex items-center justify-between border-t border-stone-800 pt-2">
              <span className="text-[10px] font-mono-num text-stone-400">
                Hình thái đã giải mật:{' '}
                <strong className={foundCount > 0 ? 'text-amber-300' : 'text-stone-400'}>
                  {foundCount}/{allEvos.length}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onInspectBeastEvo(charm.id as BeastId)}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  foundCount > 0
                    ? 'border-amber-400/55 bg-amber-950/55 text-amber-200 hover:bg-amber-900/70'
                    : 'border-stone-600/70 bg-[#1B1511] text-stone-300 hover:border-amber-400/50 hover:text-white'
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Xem hình thái</span>
              </button>
            </div>
          );
        })()}
      </div>
    );
  },
);
CharmCard.displayName = 'CharmCard';

const TraitCard = memo(
  ({
    trait,
    members,
    discoveredCharmSet,
    awakenedDeitySet,
    onJump,
  }: {
    trait: TraitDef;
    members: CharmDef[];
    discoveredCharmSet: ReadonlySet<string>;
    awakenedDeitySet: ReadonlySet<string>;
    onJump: (id: TraitId) => void;
  }) => {
    const maskMember = (m?: CharmDef) =>
      m && discoveredCharmSet.has(m.id) ? m.name : '???';
    if (trait.unique) {
      return (
        <div className="cv-card-trait rounded-xl border border-amber-400/45 bg-gradient-to-b from-amber-500/12 to-[#18130F] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <TraitPixelAvatar
                traitId={trait.id}
                active
                unique
                accentHex={trait.accentHex}
                sizeClass="h-9 w-9"
              />
              <div>
                <div className="font-bold text-sm text-[#FEF3C7]">{trait.name}</div>
                <div className="text-[11px] text-[#D9A441]">Binh Chủng Độc Nhất (1 / 3★)</div>
              </div>
            </div>
            <div className="mt-2 space-y-1">
              {trait.breakpoints.map((bp) => (
                <div
                  key={bp.count}
                  className={
                    bp.capstone
                      ? 'rounded-lg border border-amber-400/40 bg-amber-950/35 px-2.5 py-1 text-[#FEF3C7]'
                      : 'rounded-lg border border-stone-800/80 bg-black/25 px-2.5 py-1 text-[#E5DFD0]'
                  }
                >
                  <div className="flex items-start gap-1.5">
                    <span
                      className={`tabular-nums text-[11.5px] font-bold shrink-0 leading-[1.32] ${
                        bp.capstone ? 'text-[#FBBF24]' : 'min-w-[20px] text-[#F5CE73]'
                      }`}
                    >
                      {bp.capstone ? `★(${bp.count})` : `(${bp.count})`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <ReadableBreakpointSummary
                        text={maskDeityNamesInText(bp.summary, awakenedDeitySet)}
                        capstone={Boolean(bp.capstone)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-stone-800 pt-2.5 text-[11px]">
            <span className="text-stone-400">
              Thánh Tích: <strong className="text-amber-300">{maskMember(members[0])}</strong>
            </span>
            <button
              type="button"
              onClick={() => onJump(trait.id)}
              className="text-amber-300 hover:underline cursor-pointer"
            >
              Xem chi tiết →
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="cv-card-trait rounded-xl border border-stone-800 bg-[#18130F] p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <TraitPixelAvatar
                traitId={trait.id}
                active
                unique={trait.unique}
                accentHex={trait.accentHex}
                sizeClass="h-9 w-9"
              />
              <div>
                <div className="font-bold text-sm text-[#F5EFE2]">{trait.name}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJump(trait.id)}
              className="text-[11px] font-semibold text-amber-300 hover:underline shrink-0 cursor-pointer"
            >
              {members.length} Thánh Tích →
            </button>
          </div>

          <div className="mt-2.5">
            <ReadableTagline text={trait.tagline} />
          </div>

          <div className="mt-2 space-y-1">
            {trait.breakpoints.map((bp) => (
              <div
                key={bp.count}
                className={
                  bp.capstone
                    ? 'rounded-lg border border-amber-400/40 bg-amber-950/30 px-2.5 py-1 text-[#FEF3C7]'
                    : 'rounded-lg border border-stone-800/80 bg-black/20 px-2.5 py-1 text-stone-300'
                }
              >
                <div className="flex items-start gap-1.5">
                  <span
                    className={`tabular-nums text-[11.5px] font-bold shrink-0 leading-[1.32] ${
                      bp.capstone ? 'text-[#FBBF24]' : 'min-w-[20px] text-[#F5CE73]'
                    }`}
                  >
                    {bp.capstone ? `★(${bp.count})` : `(${bp.count})`}
                  </span>
                  <div className="min-w-0 flex-1">
                    <ReadableBreakpointSummary
                      text={maskDeityNamesInText(bp.summary, awakenedDeitySet)}
                      capstone={Boolean(bp.capstone)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {trait.signatureSkills && trait.signatureSkills.length > 0 && (
            <div className="mt-3 space-y-2">
              {trait.signatureSkills.map((skill) => (
                <div
                  key={`${trait.id}-${skill.unlockCount}-${skill.name}`}
                  className="rounded-lg border px-3 py-2.5 space-y-1"
                  style={{
                    borderColor: `${trait.accentHex}55`,
                    backgroundColor: `${trait.accentHex}12`,
                  }}
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className="font-mono-num text-[11px] font-bold uppercase tracking-wide"
                      style={{ color: trait.accentHex }}
                    >
                      Mở khóa từ mốc ({skill.unlockCount})+
                    </span>
                    <span className="text-stone-600">·</span>
                    <span className="text-xs font-bold text-[#FEF3C7]">{skill.name}</span>
                  </div>
                  <ReadableDescription text={skill.description} className="text-stone-200/95" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3 border-t border-stone-800 pt-2 text-[11px] text-stone-400">
          Thánh Tích thuộc Binh Chủng:{' '}
          <span className="text-stone-300">{members.map((m) => maskMember(m)).join(' · ')}</span>
        </div>
      </div>
    );
  },
);
TraitCard.displayName = 'TraitCard';

const DeityCard = memo(
  ({
    deity,
    isUnlocked,
    everSummoned,
    anyUnlocked,
    isFeatured,
    qStatus,
    onSelectFeaturedDeity,
  }: {
    deity: DeityDef;
    isUnlocked: boolean;
    everSummoned: boolean;
    anyUnlocked: boolean;
    isFeatured: boolean;
    qStatus: { current: number; target: number } | null;
    onSelectFeaturedDeity?: (id: TraitId) => void;
  }) => {
    const trait = TRAITS[deity.traitId];
    const revealed = isUnlocked || everSummoned;
    const pct = qStatus
      ? Math.min(100, Math.round((qStatus.current / Math.max(1, qStatus.target)) * 100))
      : 0;

    return (
      <div
        className={`cv-card-deity rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
          isUnlocked
            ? 'bg-gradient-to-b from-[#231A0F] to-[#15110E]'
            : 'border-stone-800 bg-[#18130F]'
        }`}
        style={
          isUnlocked
            ? {
                borderColor: `${deity.accentHex}88`,
                boxShadow: `0 0 18px ${deity.accentHex}1A`,
              }
            : undefined
        }
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <DeityHandsPairPreview traitId={deity.traitId} unlocked={revealed} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4
                    className="font-display text-base font-bold"
                    style={{ color: revealed ? deity.accentHex : '#D6D3D1' }}
                  >
                    {revealed ? deity.name : '???'}
                  </h4>
                  <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                    {(deity.traitBonus ?? 2) > 0
                      ? `+${deity.traitBonus ?? 2} ${trait.name}`
                      : '0 mốc · Phá Trần Cấp 10+'}
                  </span>
                </div>
                <div className="text-xs text-stone-300 font-medium">
                  {revealed ? deity.title : `Nguyên Thể Binh Chủng ${trait.name} (Chưa triệu hồi)`}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-400">
                  <TraitPixelAvatar
                    traitId={deity.traitId}
                    active={isUnlocked}
                    unique={trait.unique}
                    accentHex={trait.accentHex}
                    sizeClass="h-4 w-4"
                  />
                  <span>Đại diện {trait.name}</span>
                </div>
              </div>
            </div>

            <span
              className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-bold shrink-0 border ${
                isUnlocked
                  ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-300'
                  : anyUnlocked
                    ? 'border-stone-700 bg-black/50 text-stone-500'
                    : 'border-stone-700 bg-black/40 text-stone-400'
              }`}
            >
              {isUnlocked ? 'ĐANG HỘ MỆNH' : anyUnlocked ? 'ĐÃ KHÓA Ô NGUYÊN THỂ' : 'CHƯA MỞ'}
            </span>
          </div>

          <div className="rounded-lg border border-stone-800 bg-black/35 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-amber-200">Thánh Lệnh: {deity.questTitle}</span>
              {qStatus ? (
                <span className="font-mono-num font-bold text-amber-300 shrink-0">
                  {isUnlocked
                    ? 'Hoàn tất ✓'
                    : `${Math.min(qStatus.current, qStatus.target)} / ${qStatus.target} ${deity.questUnit}`}
                </span>
              ) : (
                <span className="font-mono-num text-stone-400 shrink-0">
                  Mục tiêu: {deity.questTarget} {deity.questUnit}
                </span>
              )}
            </div>
            <ReadableDescription text={deity.questDescription} compact className="text-stone-300" />
            {qStatus && (
              <div className="h-1.5 w-full rounded-full bg-[#0B0908] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${isUnlocked ? 100 : pct}%`,
                    backgroundColor: isUnlocked ? '#34D399' : deity.accentHex,
                  }}
                />
              </div>
            )}
          </div>

          <div className="rounded-lg border border-stone-800 bg-[#120E0B] p-2.5 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: deity.accentHex }} />
              <span>Quyền năng · {revealed ? deity.powerName : '???'}</span>
            </div>
            {revealed ? (
              <ReadableDescription text={deity.powerSummary} compact className="text-stone-200" />
            ) : (
              <p className="text-[11px] leading-relaxed text-stone-400">
                ? — Hoàn thành Thánh Lệnh và triệu hồi Nguyên Thể này lần đầu để giải mật quyền năng.
              </p>
            )}
          </div>
        </div>

        {isUnlocked && onSelectFeaturedDeity && (
          <div className="flex items-center justify-end border-t border-stone-800 pt-2">
            <button
              type="button"
              onClick={() => onSelectFeaturedDeity(deity.traitId)}
              disabled={isFeatured}
              className={`rounded-md px-3 py-1 text-[11px] font-bold transition-colors ${
                isFeatured
                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-400/40 cursor-default'
                  : 'bg-amber-400 text-[#120D04] hover:bg-amber-300 cursor-pointer'
              }`}
            >
              {isFeatured ? 'Đang hộ mệnh trên Thánh Cơ ✓' : 'Hiện Nguyên Thể này trên Thánh Cơ'}
            </button>
          </div>
        )}
      </div>
    );
  },
);
DeityCard.displayName = 'DeityCard';

const AugmentCard = memo(
  ({
    aug,
    owned,
    discovered,
  }: {
    aug: AugmentDef;
    owned: boolean;
    discovered: boolean;
  }) => {
    if (!discovered) {
      return (
        <div className="cv-card-aug rounded-xl border border-stone-800/90 bg-[#14100C] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-700/80 bg-[#0B0908] font-mono-num text-lg font-bold text-stone-400">
                  ?
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
                    Cổ Vật STC chưa từng gặp
                  </div>
                  <h4 className="font-display text-sm font-bold text-stone-300 truncate">
                    ???
                  </h4>
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-xs italic leading-relaxed text-stone-500">
              Bắt gặp Cổ Vật STC này khi vượt Chiến Dịch để giải mật bản vẽ trong Codex Đế Chế.
            </p>
          </div>

          <div className="mt-3 rounded-md border border-stone-800 bg-[#0D0A08] px-2.5 py-1.5 font-mono-num text-[11px] font-semibold text-stone-500">
            ?
          </div>
        </div>
      );
    }

    const tMeta = AUGMENT_TIER_META[aug.tier];
    return (
      <div
        className={`cv-card-aug rounded-xl border ${tMeta.borderClass} bg-gradient-to-b ${tMeta.bgGlow} bg-[#18130F] p-4 flex flex-col justify-between`}
      >
        <div>
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-500/20 bg-[#0B0908]">
                <AugmentCoreIcon tier={aug.tier} className="h-7 w-7" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                  <span style={{ color: tMeta.colorHex }}>{tMeta.label}</span>
                  {owned && <span className="text-emerald-400">· Đang cài đặt</span>}
                </div>
                <h4 className="font-display text-sm font-bold text-[#F5EFE2] truncate">
                  {aug.name}
                </h4>
              </div>
            </div>
          </div>
          <div className="mt-2.5">
            <ReadableDescription text={aug.description} className="text-stone-300" />
          </div>
        </div>

        <div className="mt-3 rounded-md border border-stone-800 bg-[#0E0B09] px-2.5 py-2 font-mono-num text-[11px] font-semibold text-amber-300">
          <ReadableDetailChips text={aug.detail} />
        </div>
      </div>
    );
  },
);
AugmentCard.displayName = 'AugmentCard';

const BossCard = memo(
  ({
    boss,
    defeated,
    isCurrent,
    encountered,
  }: {
    boss: BossDef;
    defeated: boolean;
    isCurrent: boolean;
    encountered: boolean;
  }) => {
    if (!encountered) {
      return (
        <div className="cv-card-boss rounded-xl border border-stone-800/90 bg-[#14100C] p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-stone-700/80 bg-[#0B0908] font-mono-num text-2xl font-bold text-stone-500">
                ?
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-mono-num font-bold text-stone-400">
                    Trùm #{boss.index} · Chiến Dịch {boss.deadline}
                  </span>
                </div>
                <h4 className="mt-0.5 font-display text-sm font-bold text-stone-300 truncate">
                  ???
                </h4>
                <p className="mt-1 text-xs italic leading-snug text-stone-500">
                  Chạm trán Trùm này tại Chiến Dịch {boss.deadline} để giải mật hồ sơ trong Codex Đế Chế.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num text-[11px] shrink-0">
              <div className="font-bold text-stone-500">Cống: ?</div>
              <div className="text-stone-600">Ngôi Sao Hỗn Mang: ?</div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-stone-800 pt-2 font-mono-num text-[11px] text-stone-500">
            <span>Phí xuất kích: ?</span>
            <span>Thưởng hạ: ?</span>
          </div>
        </div>
      );
    }

    const cfg = getDeadlineConfig(boss.deadline);
    return (
      <div
        className={`cv-card-boss rounded-xl border p-3.5 ${
          isCurrent
            ? 'border-red-500 bg-[#241010]'
            : defeated
              ? 'border-[#22C55E]/35 bg-[#121D15]'
              : 'border-stone-800 bg-[#18130F]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <BossPixelAvatar
              bossId={boss.id}
              accentHex={boss.accentHex}
              sizeClass="h-16 w-16"
              framed
              label={boss.name}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-mono-num font-bold" style={{ color: boss.accentHex }}>
                  Trùm #{boss.index} · Chiến Dịch {boss.deadline}
                </span>
                {defeated && <span className="font-bold text-[#4ADE80]">· Đã thanh trừng</span>}
                {isCurrent && <span className="font-bold text-[#F87171]">· Đang giao chiến</span>}
              </div>
              <h4 className="mt-0.5 font-display text-sm font-bold text-[#F6EFE0] truncate">
                {boss.name}
              </h4>
              <div className="mt-1">
                <ReadableDescription text={boss.mechanicSummary} compact className="text-stone-300" />
              </div>
            </div>
          </div>
          <div className="text-right font-mono-num text-[11px] shrink-0">
            <div className="font-bold text-amber-300">Cống: {formatMoney(cfg.debt)} Φ</div>
            <div className="text-red-400">Ngôi Sao Hỗn Mang gốc: {cfg.baseSixChance}%</div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-stone-800 pt-2 font-mono-num text-[11px] text-stone-400">
          <span>
            Phí xuất kích: {formatMoney(cfg.cost3Spins)} / {formatMoney(cfg.cost7Spins)} Φ
          </span>
          <span className="text-[#4ADE80]">
            Thưởng hạ: +{boss.rewardTickets} Lệnh Ấn · +{boss.rewardXp} XP
          </span>
        </div>
      </div>
    );
  },
);
BossCard.displayName = 'BossCard';

/* ============== MAIN MODAL ============== */

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({
  initialTab = 'rules',
  stats,
  currentDeadline = 0,
  currentLevel = 1,
  ownedCharmIds = [],
  ownedAugmentIds = [],
  discoveredCharmIds = [],
  discoveredBeastEvolutions = [],
  encounteredAugmentIds = [],
  encounteredBossIds = [],
  awakenedDeityIds = [],
  deityProgress,
  unlockedDeities = [],
  tributePoints = 0,
  featuredDeity = null,
  onSelectFeaturedDeity,
  onClose,
}) => {
  const [displayTab, setDisplayTab] = useState<EncyclopediaTab>(initialTab);
  const [activeTab, setActiveTab] = useState<EncyclopediaTab>(initialTab);
  const [, startTransition] = useTransition();

  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [traitFilter, setTraitFilter] = useState<TraitId | 'all'>('all');
  const [augTierFilter, setAugTierFilter] = useState<AugmentTier | 'all'>('all');
  const [bossSubView, setBossSubView] = useState<'bosses' | 'levels'>('bosses');
  const [deityFilter, setDeityFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [inspectedBeastEvoId, setInspectedBeastEvoId] = useState<BeastId | null>(null);

  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const deferredSearch = useDeferredValue(search);
  const deferredRarity = useDeferredValue(rarityFilter);
  const deferredTrait = useDeferredValue(traitFilter);
  const deferredAugTier = useDeferredValue(augTierFilter);
  const deferredDeityFilter = useDeferredValue(deityFilter);

  const switchTab = useCallback((nextTab: EncyclopediaTab) => {
    setDisplayTab(nextTab);
    setSearch('');
    scrollBodyRef.current?.scrollTo({ top: 0 });
    startTransition(() => {
      setActiveTab(nextTab);
    });
  }, []);

  useEffect(() => {
    setDisplayTab(initialTab);
    setActiveTab(initialTab);
    scrollBodyRef.current?.scrollTo({ top: 0 });
  }, [initialTab]);

  const unlockedDeitySet = useMemo(() => new Set(unlockedDeities), [unlockedDeities]);
  const awakenedDeitySet = useMemo(
    () => new Set([...awakenedDeityIds, ...unlockedDeities]),
    [awakenedDeityIds, unlockedDeities],
  );
  const ownedCharmSet = useMemo(() => new Set(ownedCharmIds), [ownedCharmIds]);
  const discoveredCharmSet = useMemo(
    () => new Set([...discoveredCharmIds, ...ownedCharmIds]),
    [discoveredCharmIds, ownedCharmIds],
  );
  const discoveredBeastEvoSet = useMemo(
    () => new Set(discoveredBeastEvolutions),
    [discoveredBeastEvolutions],
  );
  const ownedAugmentSet = useMemo(() => new Set(ownedAugmentIds), [ownedAugmentIds]);
  const discoveredAugmentSet = useMemo(
    () => new Set([...encounteredAugmentIds, ...ownedAugmentIds]),
    [encounteredAugmentIds, ownedAugmentIds],
  );
  const encounteredBossSet = useMemo(() => new Set(encounteredBossIds), [encounteredBossIds]);

  const filteredCharms = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const hasFilterOrSearch =
      q.length > 0 || deferredRarity !== 'all' || deferredTrait !== 'all';
    return CHARMS.filter((c) => {
      const isDiscovered = discoveredCharmSet.has(c.id);
      if (!isDiscovered) {
        return !hasFilterOrSearch;
      }
      if (deferredRarity !== 'all' && c.rarity !== deferredRarity) return false;
      if (deferredTrait !== 'all' && !c.traits.includes(deferredTrait)) return false;
      if (q && !(CHARM_SEARCH_HAYSTACK.get(c.id) ?? '').includes(q)) return false;
      return true;
    });
  }, [deferredSearch, deferredRarity, deferredTrait, discoveredCharmSet]);

  const filteredAugments = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const hasFilterOrSearch = q.length > 0 || deferredAugTier !== 'all';
    return AUGMENTS.filter((a) => {
      const isDiscovered = discoveredAugmentSet.has(a.id);
      if (!isDiscovered) {
        return !hasFilterOrSearch;
      }
      if (deferredAugTier !== 'all' && a.tier !== deferredAugTier) return false;
      if (q && !(AUGMENT_SEARCH_HAYSTACK.get(a.id) ?? '').includes(q)) return false;
      return true;
    });
  }, [deferredSearch, deferredAugTier, discoveredAugmentSet]);

  const filteredDeities = useMemo(() => {
    return DEITY_LIST.filter((d) => {
      const unlocked = unlockedDeitySet.has(d.traitId);
      if (deferredDeityFilter === 'unlocked') return unlocked;
      if (deferredDeityFilter === 'locked') return !unlocked;
      return true;
    });
  }, [deferredDeityFilter, unlockedDeitySet]);

  const jumpToTraitCharms = useCallback((traitId: TraitId) => {
    setTraitFilter(traitId);
    setRarityFilter('all');
    setSearch('');
    setDisplayTab('charms');
    scrollBodyRef.current?.scrollTo({ top: 0 });
    startTransition(() => {
      setActiveTab('charms');
    });
  }, []);

  const totalSymbolWeight = useMemo(() => {
    return SYMBOL_LIST.reduce(
      (sum, s) => sum + (stats ? Math.max(1, stats.symbolWeights[s.id]) : s.baseWeight),
      0,
    );
  }, [stats]);

  const maxSymbolWeight = useMemo(() => {
    return Math.max(
      1,
      ...SYMBOL_LIST.map((s) => (stats ? Math.max(1, stats.symbolWeights[s.id]) : s.baseWeight)),
    );
  }, [stats]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060504]/92 p-3 sm:p-5">
      <div className="relative flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-amber-500/40 bg-[#120E0B] shadow-[0_24px_70px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 bg-gradient-to-r from-[#211810] via-[#17120D] to-[#1E150F] px-5 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/12 text-amber-300 shadow-[inset_0_0_14px_rgba(245,158,11,0.2)]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
                Codex Đế Chế · Thánh Cơ 40K
              </h2>
              <p className="text-xs text-stone-400">
                {currentDeadline > 0
                  ? `Đang ở Chiến Dịch ${currentDeadline} · Quân Hàm ${currentLevel} · Trang bị ${ownedCharmIds.length} Thánh Tích · ${ownedAugmentIds.length} Cổ Vật STC`
                  : `Tra cứu toàn bộ Chiến Luật · ${PATTERN_DISPLAY_LIST.length} Đội Hình · ${CHARMS.length} Thánh Tích · ${TRAIT_LIST.length} Binh Chủng · ${DEITY_LIST.length} Nguyên Thể · ${AUGMENTS.length} STC · ${TOTAL_BOSSES} Trùm`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-[#1B1510] px-2.5 py-1.5 text-xs font-semibold text-stone-300 hover:border-amber-400/50 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Đóng Codex Đế Chế"
          >
            <span className="hidden sm:inline font-mono-num text-[10px] text-stone-400">Esc</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Segmented Tab Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-amber-500/15 bg-[#0C0908] px-5 py-2.5">
          {TABS.map((t) => {
            const active = displayTab === t.id;
            return (
              <button
                type="button"
                key={t.id}
                onClick={() => switchTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-[#140B03] shadow-[0_0_14px_rgba(245,158,11,0.3)]'
                    : 'border border-transparent text-stone-400 hover:border-amber-500/20 hover:bg-white/5 hover:text-amber-100'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div ref={scrollBodyRef} className="vault-scroll flex-1 overflow-y-auto p-5 sm:p-6">
          {/* ============== TAB 1: RULES / MECHANICS ============== */}
          {activeTab === 'rules' && (
            <div className="space-y-6">
              {/* 1. 7 Core Symbols */}
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#F5E7C6]">
                    7 Biểu Tượng Cơ Bản
                  </h3>
                  <span className="font-mono-num text-xs text-stone-400">
                    Tổng trọng số hiện tại:{' '}
                    <strong className="text-amber-300">{totalSymbolWeight}</strong>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {SYMBOL_LIST.map((sym) => {
                    const liveVal = stats ? stats.symbolValues[sym.id] : sym.baseValue;
                    const deltaVal = liveVal - sym.baseValue;
                    const weight = stats ? Math.max(1, stats.symbolWeights[sym.id]) : sym.baseWeight;
                    const pct = ((weight / totalSymbolWeight) * 100).toFixed(1);
                    const barPct = Math.round((weight / maxSymbolWeight) * 100);
                    return (
                      <div
                        key={sym.id}
                        className="flex flex-col justify-between rounded-xl border border-stone-800 bg-[#18130F] p-3"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="flex h-13 w-13 items-center justify-center rounded-xl border border-amber-500/20 bg-[#0D0A08]">
                            <SymbolSvg symbolId={sym.id} className="h-10 w-10" />
                          </div>
                          <span className="mt-2 text-xs font-bold text-[#F4EFE4]">{sym.name}</span>
                          <span
                            className={`mt-0.5 text-[10px] font-semibold ${
                              sym.category === 'fruit' ? 'text-emerald-400/90' : 'text-amber-300/90'
                            }`}
                          >
                            {sym.category === 'fruit' ? 'Quân Nhu' : 'Thánh Vật'}
                          </span>
                        </div>

                        <div className="mt-2.5 space-y-1.5 border-t border-stone-800 pt-2 text-[11px] font-mono-num">
                          <div className="flex items-center justify-between">
                            <span className="text-stone-400">Giá trị</span>
                            <span className="font-bold text-[#F5CE73]">
                              {liveVal} Φ
                              {deltaVal > 0 && (
                                <span className="ml-0.5 text-[10px] text-emerald-300">
                                  (+{deltaVal})
                                </span>
                              )}
                              {deltaVal < 0 && (
                                <span className="ml-0.5 text-[10px] text-red-400">
                                  ({deltaVal})
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-stone-400">Tỉ lệ</span>
                            <span className="font-semibold text-amber-200">
                              {weight} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B0908]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(8, barPct)}%`,
                                backgroundColor: sym.accentHex,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. 6-6-6 Dedicated Feature Guide */}
              <div className="rounded-xl border border-red-500/40 bg-[#1F1010] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <SymbolSvg symbolId="six" className="h-14 w-14 shrink-0" />
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-bold text-red-400">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Xuất Hiện Từ Chiến Dịch 10</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-red-100">
                        Ngôi Sao Hỗn Mang &amp; Lời Nguyền 3 Ngôi Sao
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#E4CDD2]">
                        <li>
                          · <strong>Vị trí xuất hiện:</strong> Biểu tượng Ngôi Sao Hỗn Mang chỉ rơi tại{' '}
                          <strong>3 ô giữa</strong> (Hàng 2 · Cột 2, 3, 4), không xuất hiện ở 12 ô
                          viền ngoài.
                        </li>
                        <li>
                          · <strong>Tỉ lệ theo chiến dịch:</strong> Chiến Dịch 1–9 là{' '}
                          <strong className="font-mono-num">0%</strong>. Từ Chiến Dịch 10 bắt đầu ở{' '}
                          <strong className="font-mono-num text-red-400">1.0%</strong> mỗi ô giữa và tăng{' '}
                          <strong className="font-mono-num">+0.55%</strong> mỗi chiến dịch (tối đa{' '}
                          <strong className="font-mono-num">16.0%</strong> gốc).
                        </li>
                        <li>
                          · <strong>Khi rơi 3 Ngôi Sao Hỗn Mang:</strong> Khi cả 3 ô giữa cùng hiện Ngôi Sao Hỗn Mang, bạn mất{' '}
                          <strong className="text-red-400">10 + ⌊Chiến Dịch / 4⌋ Sinh Lực</strong>{' '}
                          <span className="text-stone-400">(12 ở CD 10 → 23 ở CD 52)</span> và mất{' '}
                          <strong>số Throne vừa kiếm được trong đợt hiện tại</strong> (giữ nguyên số Throne đã tích
                          từ trước đợt). Nếu Sinh Lực còn &gt; 0, bạn tiếp tục các lượt quay còn lại trong đợt.
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <MiniGrid cells={SIX_CENTER_CELLS} accent="crimson" />
                    <span className="text-[11px] text-red-300">3 ô giữa của bảng 3×5</span>
                  </div>
                </div>
              </div>

              {/* 3. Deadlines, Vault Cap & Early Payoff */}
              <div className="rounded-xl border border-amber-500/35 bg-[#18130F] p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Nhịp Độ Chiến Dịch
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#F5CE73]">
                      Chiến Dịch, Trần Kho &amp; Nộp Cống Sớm
                    </h4>
                  </div>
                  <div className="rounded-lg border border-amber-500/35 bg-[#0E0B09] px-3 py-1.5 font-mono-num text-xs font-bold text-amber-200">
                    Mỗi Chiến Dịch: 3 Đợt · Tối thiểu 1 Đợt để nộp cống
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed text-stone-300">
                  <div className="rounded-lg border border-stone-800 bg-[#120E0B] p-3.5 space-y-1.5">
                    <p>
                      · Đầu mỗi đợt chọn gói <strong>3 lượt quay (+2 Lệnh Ấn)</strong> hoặc{' '}
                      <strong>7 lượt quay (+1 Lệnh Ấn)</strong>.
                    </p>
                    <p>
                      · Khi cạn Throne, có thể dùng <strong>Quân Nhu Khẩn Cấp (0 Φ)</strong> để nhận{' '}
                      <strong>5 lượt quay</strong> (0 Lệnh Ấn) với mức tăng cống nạp{' '}
                      <strong className="font-mono-num text-red-300">+18%</strong> mỗi lần trưng dụng.
                    </p>
                  </div>
                  <div className="rounded-lg border border-stone-800 bg-[#120E0B] p-3.5 space-y-1.5">
                    <p>
                      · Cuối mỗi đợt nhận <strong className="text-emerald-300">1.5% lãi suất cơ bản</strong>{' '}
                      trên Throne dự trữ (tối đa 3% Cống nạp).
                    </p>
                    <p>
                      · Hoàn thành cống nạp từ <strong>Đợt 1</strong> hoặc <strong>Đợt 2</strong> sẽ được
                      thưởng thêm <strong>Lệnh Ấn</strong> và nới rộng <strong>Trần Kho</strong> cho
                      chiến dịch tiếp theo.
                    </p>
                  </div>
                </div>

                {/* Clear Vault Cap Explanation */}
                <div className="rounded-lg border border-amber-500/25 bg-[#120E0B] p-3.5 text-xs leading-relaxed text-stone-300 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-300">
                      Trần Kho là gì? (Giới hạn Throne mang sang chiến dịch sau)
                    </span>
                    <span className="font-mono-num text-[11px] text-amber-200/90">
                      Mặc định: 20% Cống nạp kỳ sau (tối thiểu 2× phí gói 7 lượt)
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300">
                    Sau khi nộp đủ cống nạp hiện tại, số Throne dư chỉ được mang sang chiến dịch mới
                    tối đa bằng mức <strong className="text-amber-200">Trần Kho</strong> (phần dư
                    vượt mức bị Hành Chính Bộ thu hồi). Ví dụ: nếu Cống nạp kỳ sau là{' '}
                    <strong className="font-mono-num text-stone-100">1.000 Φ</strong> với Trần Kho{' '}
                    <strong className="font-mono-num text-amber-200">20%</strong>, bạn giữ được tối
                    đa <strong className="font-mono-num text-emerald-300">200 Φ</strong>; nếu nộp
                    sớm sau Đợt 1 (<strong className="font-mono-num text-amber-300">+6% Kho</strong>{' '}
                    → tổng <strong className="font-mono-num">26%</strong>), bạn mang sang được tới{' '}
                    <strong className="font-mono-num text-emerald-300">260 Φ</strong>.{' '}
                    <span className="text-amber-300 font-semibold">
                      (Binh Chủng Thương Đoàn Rogue giúp nới Trần Kho gốc lên tới 20% / 26% / 36% / 46% / 48% / 50%!)
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-0.5 font-mono-num text-[11px] text-center">
                  <div className="rounded-lg bg-[#0E0B09] border border-stone-800 p-2.5">
                    <div className="text-stone-400">Sau Đợt 1/3</div>
                    <div className="font-bold text-[#4ADE80]">+7 Lệnh Ấn</div>
                    <div className="font-bold text-[#FBBF24]">+6% Kho</div>
                  </div>
                  <div className="rounded-lg bg-[#0E0B09] border border-stone-800 p-2.5">
                    <div className="text-stone-400">Sau Đợt 2/3</div>
                    <div className="font-bold text-[#86EFAC]">+4 Lệnh Ấn</div>
                    <div className="font-bold text-[#FBBF24]">+3% Kho</div>
                  </div>
                  <div className="rounded-lg bg-[#0E0B09] border border-stone-800 p-2.5">
                    <div className="text-stone-400">Hết Đợt 3/3</div>
                    <div className="font-bold text-[#F87171]">0 Lệnh Ấn</div>
                    <div className="text-stone-500">+0% Kho</div>
                  </div>
                </div>
              </div>

              {/* 4. Survival, HP, Shield & Debt Penalty */}
              <div className="rounded-xl border border-red-500/45 bg-gradient-to-br from-[#200E0E] to-[#15110E] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                      Sinh Lực &amp; Giáp
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-red-50">
                      Sinh Lực, Giáp &amp; Phạt Thiếu Cống Nạp
                    </h3>
                  </div>
                  <div className="rounded-lg border border-red-400/40 bg-[#170A0A] px-3 py-1.5 font-mono-num text-xs font-bold text-red-200">
                    Khởi đầu: 100 / 100 Sinh Lực · Thất trận khi về 0
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-stone-200">
                  <div className="rounded-lg border border-stone-800 bg-[#120D0B] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">1. Phạt Thiếu Cống Cuối Kỳ</div>
                    <p className="text-[11px] text-stone-300">
                      Hết 3 đợt mà chưa đủ Throne nộp cống sẽ trừ{' '}
                      <strong className="text-red-300">% Sinh Lực tương ứng với % cống còn thiếu</strong>{' '}
                      (làm tròn gần nhất, tối thiểu 1 Sinh Lực). Toàn bộ Throne hiện có bị thu hồi và
                      bước sang Chiến Dịch kế tiếp với{' '}
                      <strong className="font-mono-num text-amber-200">0 Φ</strong>. Riêng Chiến Dịch 52
                      nếu thiếu cống sẽ giữ nguyên Sinh Lực còn lại và tái đấu Chiến Dịch 52.
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#120D0B] p-3.5 space-y-1">
                    <div className="font-bold text-red-300">2. Sát Thương 3 Ngôi Sao Hỗn Mang</div>
                    <p className="text-[11px] text-stone-300">
                      Mỗi lần 3 ô giữa rơi đúng <strong className="text-red-300">3 Ngôi Sao Hỗn Mang</strong>,
                      bạn mất <strong className="font-mono-num text-red-200">10 + ⌊Chiến Dịch / 4⌋ Sinh Lực</strong>{' '}
                      <span className="text-stone-400">(12 ở CD 10 → 23 ở CD 52)</span> và
                      mất số Throne vừa thu được trong đợt hiện tại. Hiệu ứng{' '}
                      <strong className="text-emerald-300">Đảo Ngược Lời Nguyền</strong> giảm 45–55% sát
                      thương Sinh Lực này (miễn 100% ở ★12 hoặc khi có Abaddon).
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#120D0B] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">3. Giáp &amp; Huyết Tế</div>
                    <p className="text-[11px] text-stone-300">
                      <strong className="text-amber-200">Giáp</strong> (trần{' '}
                      <strong className="font-mono-num text-amber-200">40% Sinh Lực tối đa</strong>,
                      nâng lên <strong className="font-mono-num text-amber-200">60%/75%/100%</strong> với Imperial Fists mốc 6/9/★12;
                      giảm <strong className="font-mono-num text-amber-200">50%</strong> khi sang
                      Chiến Dịch mới) hấp thụ sát thương từ <strong>3 Ngôi Sao Hỗn Mang</strong> và{' '}
                      <strong>Phạt Thiếu Cống</strong> trước khi trừ vào Sinh Lực. Thánh Tích mua bằng{' '}
                      <strong>Sinh Lực</strong> bỏ qua Giáp và luôn giữ tối thiểu{' '}
                      <strong className="font-mono-num">1 Sinh Lực</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* 5. Reward Formula */}
              <div className="rounded-xl border border-amber-500/30 bg-[#18130F] p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Tính Chiến Lợi
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#F5CE73]">
                      Công Thức Throne
                    </h4>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-500/25 bg-[#0E0B09] px-3.5 py-2.5 font-mono-num text-xs text-amber-200">
                  Thưởng = Giá trị Biểu tượng × Hệ số Biểu tượng × Đội Hình × Hệ số Đội Hình × Thưởng Cuối
                  × Bùng Nổ (− Thuế lượt quay)
                </div>
              </div>

              {/* 6. Dedicated Luck Mechanics Guide */}
              <div className="rounded-xl border border-[#4ADE80]/30 bg-[#121A14] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#4ADE80]">
                      Chỉ Số Phúc Đức
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#ECFDF5]">
                      Cơ Chế Hoạt Động Của Phúc Đức
                    </h4>
                  </div>
                  {stats && (
                    <div className="rounded-lg border border-[#4ADE80]/35 bg-[#0C140E] px-3 py-1.5 font-mono-num text-xs text-[#86EFAC]">
                      Hiện tại: <strong>{Math.round(stats.luck)} Phúc Đức</strong> · Tỉ lệ gieo Đội hình:{' '}
                      <strong>
                        {stats.drySpinStreak >= 5
                          ? '100.0% (Bảo hộ ≥5 trượt)'
                          : `${Math.min(95, 22 + Math.max(0, stats.luck) * 0.68 * 1.1).toFixed(1)}%`}
                      </strong>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#C4D4CA]">
                  Khởi đầu với <strong className="font-mono-num text-[#ECFDF5]">12 Phúc Đức</strong>{' '}
                  (tối thiểu 0). Điểm Phúc Đức quy đổi qua hệ số{' '}
                  <strong className="font-mono-num text-[#86EFAC]">×0.68</strong> và tác động lên 3
                  lớp xác suất ở mỗi lượt quay:
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#C4D4CA]">
                  <div className="rounded-lg border border-stone-800 bg-[#0D140F] p-3.5 space-y-1">
                    <div className="font-bold text-[#86EFAC]">1. Tỉ Lệ Gieo Cụm Đội Hình</div>
                    <p className="font-mono-num text-[11px] text-amber-200">
                      22% + (Phúc Đức × 0.748%) · Tối đa 95%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Sau khi quay ngẫu nhiên 15 ô, Thánh Cơ kiểm tra tỉ lệ này để gieo trực tiếp một cụm
                      Đội Hình đồng nhất lên bảng. Từ <strong>5 lượt trượt liên tiếp</strong> trở
                      lên sẽ đảm bảo <strong>100%</strong> gieo cụm.
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#0D140F] p-3.5 space-y-1">
                    <div className="font-bold text-[#F5CE73]">
                      2. Hạng Đội Hình &amp; EXTERMINATUS
                    </div>
                    <p className="font-mono-num text-[11px] text-[#FDE68A]">
                      Chiến Thuật: ≤45% · Đại Trận: ≤32% · EXTERMINATUS: ≤12%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Phúc Đức cao tăng tỉ lệ xuất hiện các Đội hình <strong>Chiến Thuật</strong>,{' '}
                      <strong>Đại Trận</strong> và <strong>EXTERMINATUS 15 ô</strong> (khởi điểm 0.1%,
                      tối đa 12%).
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#0D140F] p-3.5 space-y-1">
                    <div className="font-bold text-[#C084FC]">
                      3. Nổ Kép (Đội Hình Thứ 2)
                    </div>
                    <p className="font-mono-num text-[11px] text-[#E9D5FF]">
                      Từ 53 Phúc Đức · Tối đa 62%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Từ <strong>53 Phúc Đức</strong> trở lên (khởi điểm ~10%), mỗi lần gieo cụm
                      thành công có thêm xác suất gieo Đội Hình thứ 2 trên cùng bảng (+0.68% mỗi
                      điểm Phúc Đức thêm).
                    </p>
                  </div>
                </div>
              </div>

              {/* 7. Appearance Weight Reference */}
              <div className="rounded-xl border border-amber-500/30 bg-[#18140F] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Xác Suất Biểu Tượng
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-amber-50">
                      Trọng Số Xuất Hiện (Weight)
                    </h4>
                  </div>
                  <div className="rounded-lg border border-amber-500/35 bg-[#0E0B09] px-3 py-1.5 font-mono-num text-xs text-amber-200">
                    Tỉ lệ (%) = Trọng số ÷ Tổng trọng số ({totalSymbolWeight}) × 100%
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-stone-300">
                  Mỗi biểu tượng có một điểm <strong className="text-amber-200">Trọng Số</strong> (khởi
                  điểm tổng bằng <strong className="font-mono-num text-amber-200">100</strong>:
                  Đạn Bolter 22, Ấn Thanh Tẩy 22, Bánh Răng Cơ Giáo 16, Sọ Cơ Giới 14, Lõi Plasma 11, Hòm Thánh Tích 10, Đại Bàng Aquila là 5).
                  Khi tăng trọng số một biểu tượng, tổng trọng số tăng theo nên tỉ lệ các biểu tượng còn
                  lại tự động chia lại theo tỉ lệ mới.
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-stone-300">
                  <div className="rounded-lg border border-stone-800 bg-[#120E0B] p-3.5 space-y-1">
                    <div className="font-bold text-fuchsia-300">1. Sinh Ô &amp; Cụm Đội Hình</div>
                    <p className="text-[11px] text-stone-400">
                      Trọng số được dùng ở cả hai bước: quay ngẫu nhiên 15 ô trên bảng và chọn biểu
                      tượng cho cụm Đội Hình khi <em>Phúc Đức</em> kích hoạt.
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#120E0B] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">2. Thay Đổi Trọng Số</div>
                    <p className="text-[11px] text-stone-400">
                      Trọng số có thể thay đổi cố định từ Thánh Tích, Binh Chủng (như <strong>Adepta Sororitas</strong>),
                      Cổ Vật STC hoặc tăng tạm thời trong đợt khi kích hoạt <strong>Nút Khai Hỏa</strong>.
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#120E0B] p-3.5 space-y-1">
                    <div className="font-bold text-red-300">3. Phân Biệt Chỉ Số</div>
                    <p className="text-[11px] text-stone-400">
                      <strong>Trọng số</strong> quyết định biểu tượng nào xuất hiện;{' '}
                      <strong>Phúc Đức</strong> quyết định xác suất và hạng cụm Đội Hình;{' '}
                      <strong>Ngôi Sao Hỗn Mang</strong> tính theo tỉ lệ % riêng tại 3 ô giữa (mọi biểu tượng luôn
                      giữ trọng số ≥ 1).
                    </p>
                  </div>
                </div>
              </div>

              {/* 8. Burst Index & Dry-Spin Streak Mechanics */}
              <div className="rounded-xl border border-[#FB923C]/35 bg-[#1B130E] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#FB923C]">
                      Tích Lũy &amp; Phục Kích
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#FFF1E6]">
                      Chỉ Số Bùng Nổ &amp; Chuỗi Quay Trượt
                    </h4>
                  </div>
                  {stats && (
                    <div className="rounded-lg border border-[#FB923C]/35 bg-[#120C08] px-3 py-1.5 font-mono-num text-xs text-[#FDBA74]">
                      Chuỗi trượt: <strong>{stats.drySpinStreak}</strong>
                      {stats.ambushBurstPerDry > 0 && (
                        <>
                          {' '}
                          · Bùng nổ: <strong>+{stats.ambushBurstPerDry.toFixed(2)}×/trượt</strong>
                          {stats.drySpinStreak > 0 && (
                            <>
                              {' '}
                              (Chờ{' '}
                              <strong className="text-amber-300">
                                ×{(1 + stats.drySpinStreak * stats.ambushBurstPerDry).toFixed(2)}
                              </strong>
                              )
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#E2CFC2]">
                  Mỗi lượt quay không trúng bất kỳ Đội Hình nào sẽ cộng{' '}
                  <strong className="font-mono-num text-[#FDBA74]">+1</strong> vào{' '}
                  <strong>Chuỗi quay trượt</strong>. Khi sở hữu Thánh Tích hoặc hiệu ứng có{' '}
                  <strong className="text-[#FB923C]">Chỉ Số Bùng Nổ</strong>, chuỗi trượt này tích
                  lũy thành hệ số nhân trực tiếp cho lần nổ thưởng tiếp theo:
                </p>

                <div className="mt-2.5 rounded-lg border border-[#FB923C]/25 bg-[#110B07] px-3.5 py-2 font-mono-num text-xs text-[#FDBA74]">
                  Hệ số Bùng Nổ = 1 + (Số lượt trượt tích lũy × Chỉ số Bùng Nổ mỗi trượt)
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#E2CFC2]">
                  <div className="rounded-lg border border-stone-800 bg-[#120C08] p-3.5 space-y-1">
                    <div className="font-bold text-[#FDBA74]">1. Tích Lũy Khi Quay Trượt</div>
                    <p className="text-[11px] text-[#C7B3A5]">
                      Mỗi lượt trượt cộng dồn <strong>Chỉ số Bùng Nổ</strong> (và có thể cộng thêm{' '}
                      <strong>Phúc Đức tạm thời</strong> nếu có hiệu ứng cộng Phúc Đức theo lượt trượt),
                      tạo hệ số nhân chờ sẵn trên Thánh Cơ.
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#120C08] p-3.5 space-y-1">
                    <div className="font-bold text-[#FDE68A]">2. Kích Nổ &amp; Hoàn Lượt</div>
                    <p className="text-[11px] text-[#C7B3A5]">
                      Ngay khi có lượt quay trúng Đội Hình, toàn bộ Throne lượt đó được nhân
                      với <strong>Hệ số Bùng Nổ</strong>. Một số hiệu ứng còn có tỉ lệ{' '}
                      <strong>hoàn +1 lượt quay</strong> mỗi khi trượt (tối đa{' '}
                      <strong className="font-mono-num">85%</strong>).
                    </p>
                  </div>

                  <div className="rounded-lg border border-stone-800 bg-[#120C08] p-3.5 space-y-1">
                    <div className="font-bold text-[#FCA5A5]">3. Giữ Chuỗi &amp; Né Đội Hình Nhỏ</div>
                    <p className="text-[11px] text-[#C7B3A5]">
                      Sau khi nổ thưởng, chuỗi trượt mặc định trở về <strong className="font-mono-num">0</strong>.
                      Hiệu ứng <strong>giữ chuỗi</strong> giữ lại{' '}
                      <strong className="font-mono-num">⌊Chuỗi × % giữ⌋</strong> lượt để tiếp tục
                      nuôi chuỗi, còn hiệu ứng <strong>bỏ qua đội hình nhỏ</strong> (Ngang-3 / Dọc-3)
                      tránh làm đứt chuỗi sớm.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============== TAB 2: PATTERNS (14 STANDARD + 3 WHITE SCARS L-SHAPE) ============== */}
          {activeTab === 'patterns' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-stone-400">
                <span>
                  14 Đội hình chuẩn + 3 Đội Hình Chữ L độc quyền Binh Chủng White Scars trên bảng 3×5. Đội hình con
                  nằm gọn bên trong đội hình lớn cùng biểu tượng sẽ không bị tính trùng.
                </span>
                {stats && (
                  <span className="font-mono-num text-amber-300">
                    Hệ số Đội hình hiện tại: ×{stats.patternMult.toFixed(2)}
                  </span>
                )}
              </div>

              {stats?.fourHorsemenActive && (
                <div className="rounded-xl border border-red-500/45 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-100">
                  <strong className="text-red-300">Chế Độ White Scars Đang Kích Hoạt:</strong> Chỉ 3 Đội
                  Hình Chữ L (L-3, L-4, L-5) được tính thưởng — toàn bộ 14 đội hình thông thường tạm
                  thời bị vô hiệu hóa.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {PATTERN_DISPLAY_LIST.map((p) => {
                  const liveVal = stats ? stats.patternValues[p.id] : p.baseValue;
                  const tStyle = PATTERN_TIER_STYLE[p.tier];
                  const isL = isLShapePattern(p.id);
                  const disabledByHorsemen = Boolean(stats?.fourHorsemenActive && !isL);
                  const lockedUntilHorsemen = Boolean(isL && stats && !stats.fourHorsemenActive);
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3.5 rounded-xl border p-3.5 transition-opacity ${
                        isL
                          ? 'border-stone-400/45 bg-[#1B1714]'
                          : `${tStyle.border} ${tStyle.bg}`
                      } ${disabledByHorsemen ? 'opacity-45 grayscale-[35%]' : lockedUntilHorsemen ? 'opacity-70' : ''}`}
                    >
                      <MiniGrid cells={p.previewCells} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider">
                          <span className={isL ? 'text-stone-200' : tStyle.labelColor}>
                            {isL ? 'Độc quyền White Scars' : tStyle.label}
                          </span>
                          <span className="font-mono-num text-stone-400">
                            {disabledByHorsemen
                              ? 'BỊ KHÓA'
                              : `${p.previewCells.length} ô`}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-baseline justify-between gap-2">
                          <span className="text-sm font-bold text-[#F5EFE2] truncate">
                            {p.name}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                            ×{liveVal.toFixed(1)}
                            {liveVal > p.baseValue && (
                              <span className="ml-1 text-[10px] text-[#4ADE80]">
                                (gốc ×{p.baseValue})
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-stone-400">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============== TAB 3: RELICS (CHARMS) ============== */}
          {activeTab === 'charms' && (
            <div className="space-y-4">
              {/* Filter Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm tên Thánh Tích, công dụng, Ngôi Sao Hỗn Mang, Nút Khai Hỏa..."
                    className="w-full rounded-lg border border-stone-700/80 bg-[#18130F] py-2 pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-500 focus:border-amber-400/60 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#18130F] p-1 border border-stone-800">
                  {(['all', 'common', 'uncommon', 'rare', 'epic', 'legendary'] as const).map(
                    (r) => (
                      <button
                        type="button"
                        key={r}
                        onClick={() => setRarityFilter(r)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          rarityFilter === r
                            ? 'bg-amber-400 text-[#141008]'
                            : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        {r === 'all' ? 'Tất cả' : RARITY_META[r].label}
                      </button>
                    ),
                  )}
                </div>

                <select
                  value={traitFilter}
                  onChange={(e) => setTraitFilter(e.target.value as TraitId | 'all')}
                  className="rounded-lg border border-stone-700/80 bg-[#18130F] px-3 py-2 text-xs text-stone-100 focus:border-amber-400/60 focus:outline-none cursor-pointer"
                >
                  <option value="all">Mọi Binh Chủng</option>
                  {TRAIT_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.unique ? '(Độc Nhất)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-400">
                <span>
                  Hiển thị{' '}
                  <strong className="font-mono-num text-stone-100">{filteredCharms.length}</strong> /{' '}
                  {CHARMS.length} Thánh Tích Đế Chế
                </span>
                {(search || rarityFilter !== 'all' || traitFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setRarityFilter('all');
                      setTraitFilter('all');
                    }}
                    className="inline-flex items-center gap-1 text-amber-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Đặt lại lọc</span>
                  </button>
                )}
              </div>

              {filteredCharms.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-700 bg-[#15110E] py-12 text-center">
                  <Search className="h-6 w-6 text-stone-500" />
                  <p className="mt-2 text-sm font-semibold text-stone-200">
                    Không tìm thấy Thánh Tích phù hợp
                  </p>
                  <p className="mt-1 text-xs text-stone-400">
                    Thử đổi từ khóa hoặc xóa bộ lọc cấp bậc / Binh Chủng.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredCharms.map((c) => (
                    <CharmCard
                      key={c.id}
                      charm={c}
                      isOwned={ownedCharmSet.has(c.id)}
                      isDiscovered={discoveredCharmSet.has(c.id)}
                      discoveredBeastEvoSet={discoveredBeastEvoSet}
                      onInspectBeastEvo={setInspectedBeastEvoId}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============== TAB 4: TRAITS ============== */}
          {activeTab === 'traits' && (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Crown className="h-4 w-4 text-[#FBBF24]" />
                  <h3 className="font-display text-base font-bold text-[#FDE68A]">
                    {UNIQUE_TRAITS.length} Binh Chủng Độc Nhất (Kích hoạt ngay với 1 Thánh Tích Hoàng Kim · Mốc
                    3★ cần triệu hồi Nguyên Thể)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {UNIQUE_TRAITS.map((trait) => (
                    <TraitCard
                      key={trait.id}
                      trait={trait}
                      members={CHARMS_BY_TRAIT[trait.id]}
                      discoveredCharmSet={discoveredCharmSet}
                      awakenedDeitySet={awakenedDeitySet}
                      onJump={jumpToTraitCharms}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-base font-bold text-[#F5E7C6]">
                  {MULTI_TIER_TRAITS.length} Binh Chủng Tiêu Chuẩn &amp; Đa Mốc
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {MULTI_TIER_TRAITS.map((trait) => (
                    <TraitCard
                      key={trait.id}
                      trait={trait}
                      members={CHARMS_BY_TRAIT[trait.id]}
                      discoveredCharmSet={discoveredCharmSet}
                      awakenedDeitySet={awakenedDeitySet}
                      onJump={jumpToTraitCharms}
                    />
                  ))}
                </div>
              </div>

              {/* Dedicated Guides for Tribute Chests & Contraband Black Market */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#FACC15]/35 bg-[#1A1610] p-4 space-y-3">
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#FEF08A]">
                      {TRIBUTE_TIERS.length} Mốc Hòm Thập Luân
                    </h4>
                    <p className="mt-0.5 text-[11px] text-stone-400">
                      Điểm Cống Phẩm tăng thêm ở <strong>Đợt 2 (+35%)</strong> và{' '}
                      <strong>Đợt 3 (+80%)</strong>. Khi mua một Hòm (chỉ trừ đúng giá mốc chọn, đặt lại Chuỗi về 0), lượt quay kế tiếp hóa thành{' '}
                      <strong>Lượt Quay Thập Luân</strong> — sinh ra <strong>1–5 ký hiệu Hòm</strong> (không ghép đội hình, không bị biến đổi và không nổ 3 Ngôi Sao). Quay xong bấm mở chiếc Hòm lớn giữa màn hình để rút thưởng!
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-amber-500/25 bg-[#120E0B] px-2.5 py-1.5 font-mono-num text-[10.5px] text-amber-200">
                      <span className="font-bold text-amber-300">Tỉ lệ gốc:</span>
                      <span>1 Hòm: <strong>42%</strong></span>
                      <span className="text-stone-600">·</span>
                      <span>2 Hòm: <strong>33%</strong></span>
                      <span className="text-stone-600">·</span>
                      <span>3 Hòm: <strong>15%</strong></span>
                      <span className="text-stone-600">·</span>
                      <span>4 Hòm: <strong>7%</strong></span>
                      <span className="text-stone-600">·</span>
                      <span>5 Hòm: <strong>3%</strong></span>
                      <span className="text-stone-400">(Phúc Đức tăng nhẹ · TB ~1.96 Hòm)</span>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    {TRIBUTE_TIERS.map((tier, idx) => (
                      <div
                        key={tier.points}
                        className="flex items-center gap-3 rounded-lg border border-stone-800 bg-[#120E0B] px-3 py-2"
                      >
                        <TributeChestIcon
                          accentHex={tier.accentHex}
                          tierIndex={idx}
                          className="h-6 w-6 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between font-bold">
                            <span style={{ color: tier.accentHex }}>{tier.label}</span>
                            <span className="font-mono-num text-[#F5CE73]">{tier.points} điểm</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-stone-300">{tier.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-red-500/35 bg-[#1B1211] p-4 space-y-3">
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#FFEDD5]">
                      {BLACK_MARKET_ITEMS.length} Quân Giới &amp; Cấm Vật Kho Mật
                    </h4>
                    <p className="mt-0.5 text-[11px] text-stone-400">
                      Nhận <strong>Lệnh Đen (LĐ)</strong> khi nộp cống sớm hoặc hạ Trùm. Dùng Lệnh Đen
                      nạp <strong>Quân Giới Tác Chiến</strong> (hiệu lực tạm thời) hoặc trưng dụng{' '}
                      <strong>Cấm Vật Vĩnh Viễn</strong> kèm tác dụng phụ.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs">
                    {BLACK_MARKET_ITEMS.map((item) => {
                      const isHiddenCharm = Boolean(
                        item.charmGrantId && !discoveredCharmSet.has(item.charmGrantId),
                      );
                      return (
                        <div
                          key={item.id}
                          className="rounded-lg border border-stone-800 bg-[#130D0C] px-3 py-2"
                        >
                          <div className="flex items-center justify-between gap-2 font-bold">
                            <span className="text-[#FFF2E2]">
                              {isHiddenCharm ? 'Cấm Vật Niêm Phong: ???' : item.name}{' '}
                              <span className="font-normal text-[10px] text-[#FB923C]">
                                ({item.category === 'tactical' ? 'Quân Giới' : 'Cấm Vật'} · Mốc{' '}
                                {item.requiredTier})
                              </span>
                            </span>
                            <span className="font-mono-num text-[#FB923C] shrink-0">
                              {item.cost} LĐ
                            </span>
                          </div>
                          <div className="mt-1">
                            {isHiddenCharm ? (
                              <p className="text-[11px] text-stone-400">
                                ? — Chưa từng sở hữu; giải ấn tại Kho Mật Tòa Dị Giáo để xem chi tiết.
                              </p>
                            ) : (
                              <ReadableDescription text={item.description} compact className="text-stone-300" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============== TAB 5: 23 PRIMARCHS & DEITIES ============== */}
          {activeTab === 'deities' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-500/35 bg-gradient-to-r from-[#23190D] via-[#19140E] to-[#15110E] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Crown className="h-4 w-4" />
                    <span>
                      Điện Nguyên Thể · Tối Đa 1 Nguyên Thể / Chiến Dịch ({DEITY_LIST.length} Nguyên Thể &amp; Thần)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-stone-300">
                    Mỗi Binh Chủng có một <strong className="text-amber-200">Nguyên Thể / Thần Đại Diện</strong>{' '}
                    giáng lâm khi hoàn thành Thánh Lệnh. Mỗi chiến dịch chỉ triệu hồi tối đa{' '}
                    <strong className="text-amber-300">1 Nguyên Thể</strong>, cộng{' '}
                    <strong className="text-emerald-300">+2 mốc Binh Chủng</strong> (Nguyên Thể White Scars{' '}
                    <strong className="text-stone-100">
                      {maskDeityNamesInText('Jaghatai Khan', awakenedDeitySet)}
                    </strong>{' '}
                    cộng <strong className="text-amber-300">+1 mốc</strong>; Nguyên Thể Salamanders{' '}
                    <strong className="text-amber-200">
                      {maskDeityNamesInText('Vulkan Thợ Rèn', awakenedDeitySet)}
                    </strong>{' '}
                    phá trần Chiến Hồn lên <strong className="text-amber-300">Cấp 20</strong>) và kích
                    hoạt quyền năng riêng trên Thánh Cơ.
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#0D0A08] p-1 border border-stone-800 shrink-0">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${DEITY_LIST.length})` },
                      {
                        id: 'unlocked',
                        label: `Đang hộ mệnh (${Math.min(1, unlockedDeities.length)}/1)`,
                      },
                      {
                        id: 'locked',
                        label: `Chưa chọn (${DEITY_LIST.length - unlockedDeities.length})`,
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setDeityFilter(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        deityFilter === opt.id
                          ? 'bg-amber-400 text-[#120D04]'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {filteredDeities.map((deity) => {
                  const isUnlocked = unlockedDeitySet.has(deity.traitId);
                  const isFeatured = featuredDeity === deity.traitId;
                  const qStatus =
                    stats && deityProgress
                      ? evaluateDeityQuestStatus(deity.traitId, {
                          progress: deityProgress,
                          activeTraits: stats.activeTraits,
                          level: currentLevel,
                          augmentCount: ownedAugmentIds.length,
                          tributePoints,
                        })
                      : null;

                  return (
                    <DeityCard
                      key={deity.traitId}
                      deity={deity}
                      isUnlocked={isUnlocked}
                      everSummoned={awakenedDeitySet.has(deity.traitId)}
                      anyUnlocked={unlockedDeities.length >= 1}
                      isFeatured={isFeatured}
                      qStatus={qStatus}
                      onSelectFeaturedDeity={onSelectFeaturedDeity}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* ============== TAB 6: STC CONSTRUCTS (AUGMENTS) ============== */}
          {activeTab === 'augments' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm Cổ Vật STC (Ngôi Sao, XP, Ô Thánh Tích, Đội Hình...)"
                    className="w-full rounded-lg border border-stone-700/80 bg-[#18130F] py-2 pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-500 focus:border-amber-400/60 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#18130F] p-1 border border-stone-800">
                  {(['all', 'silver', 'gold', 'prismatic'] as const).map((tier) => (
                    <button
                      type="button"
                      key={tier}
                      onClick={() => setAugTierFilter(tier)}
                      className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        augTierFilter === tier
                          ? 'bg-amber-400 text-[#141008]'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      {tier === 'all' ? 'Tất cả' : AUGMENT_TIER_META[tier].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs text-stone-400">
                Lịch khai quật Cổ Vật STC:{' '}
                <strong className="font-mono-num text-[#CBD5E1]">Chiến Dịch 2 · 5 · 8 (STC Bạc)</strong>{' '}
                ·{' '}
                <strong className="font-mono-num text-[#F59E0B]">
                  Chiến Dịch 12 · 16 · 20 (STC Vàng)
                </strong>{' '}
                ·{' '}
                <strong className="font-mono-num text-[#FDE047]">
                  Chiến Dịch 24 · 28 · 32 · 36 · 40 · 44 · 48 (STC Hoàng Kim)
                </strong>
                .
              </div>

              {filteredAugments.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-700 bg-[#15110E] py-12 text-center">
                  <Cpu className="h-6 w-6 text-stone-500" />
                  <p className="mt-2 text-sm font-semibold text-stone-200">
                    Không tìm thấy Cổ Vật STC phù hợp
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setAugTierFilter('all');
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-amber-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Đặt lại lọc</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredAugments.map((aug) => (
                    <AugmentCard
                      key={aug.id}
                      aug={aug}
                      owned={ownedAugmentSet.has(aug.id)}
                      discovered={discoveredAugmentSet.has(aug.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============== TAB 7: 50 BOSSES & RANK 1-16 ============== */}
          {activeTab === 'bosses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg bg-[#18130F] p-1 border border-stone-800">
                  <button
                    type="button"
                    onClick={() => setBossSubView('bosses')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      bossSubView === 'bosses'
                        ? 'bg-[#B91C1C] text-white'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Danh Sách {TOTAL_BOSSES} Trùm (Chiến Dịch 3–{FINAL_CAMPAIGN_DEADLINE})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBossSubView('levels')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      bossSubView === 'levels'
                        ? 'bg-amber-400 text-[#141008]'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Bảng Quân Hàm 1–{MAX_LEVEL} &amp; Tỉ Lệ Kho Quân Nhu
                  </button>
                </div>

                <span className="text-xs text-stone-400">
                  Thanh trừng Trùm {TOTAL_BOSSES} tại Chiến Dịch {FINAL_CAMPAIGN_DEADLINE} để đại thắng
                  toàn chiến dịch.
                </span>
              </div>

              {bossSubView === 'bosses' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {BOSS_LIST.map((boss) => {
                    const defeated = currentDeadline > boss.deadline;
                    const isCurrent = currentDeadline === boss.deadline;
                    const encountered =
                      defeated || isCurrent || encounteredBossSet.has(boss.id);
                    return (
                      <BossCard
                        key={boss.id}
                        boss={boss}
                        defeated={defeated}
                        isCurrent={isCurrent}
                        encountered={encountered}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="rounded-xl border border-amber-500/25 bg-[#1B140E] px-3.5 py-2 text-xs text-stone-300">
                    Thánh Tích <strong className="text-amber-300">Hoàng Kim</strong> chỉ bắt đầu xuất hiện từ{' '}
                    <strong className="text-amber-200">Quân Hàm 9 (1%)</strong>. Mỗi Chiến Dịch có hạn mức mua XP giá chuẩn (4/6/8/9 lần theo bậc Quân Hàm), vượt hạn mức sẽ tính phụ phí tăng tốc ×2.5 mỗi lần và tự reset ở Chiến Dịch kế tiếp.
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-stone-800 bg-[#18130F]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-800 bg-[#110D0A] text-stone-400">
                        <th className="px-4 py-3 font-semibold">Quân Hàm</th>
                        <th className="px-4 py-3 font-semibold">Ô Thánh Tích</th>
                        <th className="px-4 py-3 font-semibold">XP Thăng Hàm</th>
                        <th className="px-4 py-3 font-semibold">Phí +4 XP</th>
                        <th className="px-4 py-3 font-semibold text-stone-300">Quân Nhu</th>
                        <th className="px-4 py-3 font-semibold text-emerald-400">Tinh Xảo</th>
                        <th className="px-4 py-3 font-semibold text-sky-300">Cổ Vật</th>
                        <th className="px-4 py-3 font-semibold text-purple-300">Thánh Chế</th>
                        <th className="px-4 py-3 font-semibold text-amber-300">Hoàng Kim</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/70 font-mono-num">
                      {LEVEL_CONFIGS.map((lv) => {
                        const isCur = currentLevel === lv.level;
                        return (
                          <tr
                            key={lv.level}
                            className={isCur ? 'bg-amber-500/12' : 'hover:bg-white/3'}
                          >
                            <td className="px-4 py-2.5 font-bold text-[#F5EFE2]">
                              QH.{lv.level}
                              {isCur && (
                                <span className="ml-1.5 font-sans text-[10px] text-[#F5CE73]">
                                  (Hiện tại)
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-stone-200">{lv.slots} ô</td>
                            <td className="px-4 py-2.5 text-stone-300">
                              {lv.xpToNext > 0 ? `${lv.xpToNext} XP` : 'Tối đa'}
                            </td>
                            <td className="px-4 py-2.5 text-[#F5CE73]">
                              {lv.xpBuyCost > 0 ? `${formatMoney(lv.xpBuyCost)} Φ` : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-stone-300">{lv.odds.common}%</td>
                            <td className="px-4 py-2.5 text-emerald-400">{lv.odds.uncommon}%</td>
                            <td
                              className={`px-4 py-2.5 font-semibold ${
                                lv.odds.rare > 0 ? 'text-sky-300' : 'text-stone-600'
                              }`}
                            >
                              {lv.odds.rare}%
                            </td>
                            <td
                              className={`px-4 py-2.5 font-bold ${
                                lv.odds.epic > 0 ? 'text-purple-300' : 'text-stone-600'
                              }`}
                            >
                              {lv.odds.epic}%
                            </td>
                            <td
                              className={`px-4 py-2.5 font-bold ${
                                lv.odds.legendary > 0 ? 'text-amber-300' : 'text-stone-600'
                              }`}
                            >
                              {lv.odds.legendary}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Discovered War-Familiar Evolutions Viewer Sub-Modal */}
        {inspectedBeastEvoId && (() => {
          const baseCharm = CHARMS.find((c) => c.id === inspectedBeastEvoId);
          const allForms = BEAST_EVOLUTION_CODEX[inspectedBeastEvoId];
          const discoveredForms = allForms.filter((f) => discoveredBeastEvoSet.has(f.formKey));
          const hiddenCount = allForms.length - discoveredForms.length;
          return (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              onClick={() => setInspectedBeastEvoId(null)}
            >
              <div
                className="relative flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-amber-500/55 bg-[#15110E] shadow-[0_0_45px_rgba(0,0,0,0.92)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-3 border-b border-stone-800 bg-gradient-to-r from-[#24180C] via-[#1A140F] to-[#21150D] px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    {baseCharm && (
                      <CharmPixelAvatar
                        iconKey={baseCharm.iconKey}
                        rarity={baseCharm.rarity}
                        sizeClass="h-11 w-11"
                        label={baseCharm.name}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                        Codex Nâng Cấp Chiến Hồn
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-amber-50 truncate">
                        {baseCharm?.name ?? 'Chiến Hồn'} · Đã giải mật {discoveredForms.length}/
                        {allForms.length} hình thái
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedBeastEvoId(null)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-700 bg-black/40 text-stone-300 transition-colors hover:border-amber-400/50 hover:text-white cursor-pointer"
                    aria-label="Đóng bảng nâng cấp Chiến Hồn"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="vault-scroll flex-1 overflow-y-auto p-5 space-y-4">
                  {discoveredForms.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-700/90 bg-[#0E0B09] px-6 py-10 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-stone-700 bg-[#18130F] font-mono-num text-2xl font-bold text-stone-500">
                        ?
                      </div>
                      <div className="mt-3 font-display text-base font-bold text-stone-200">
                        Chưa giải mật hình thái nâng cấp nào
                      </div>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-stone-400">
                        Hãy trang bị <strong className="text-amber-200">{baseCharm?.name}</strong> và
                        rèn luyện đạt <strong className="text-amber-300">Cấp 10</strong> trong chiến dịch để
                        nâng cấp và giải mật hồ sơ tại đây.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`grid grid-cols-1 gap-4 ${
                          discoveredForms.length >= 2 ? 'md:grid-cols-2' : ''
                        }`}
                      >
                        {discoveredForms.map((evo) => (
                          <div
                            key={evo.formKey}
                            className={`rounded-xl border-2 bg-gradient-to-b p-4 ${evo.borderClass} ${evo.bgClass}`}
                          >
                            <div className="flex items-center gap-3.5">
                              <CharmPixelAvatar
                                iconKey={evo.iconKey}
                                rarity="epic"
                                sizeClass="h-20 w-20"
                                label={evo.name}
                              />
                              <div className="min-w-0">
                                <div
                                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider"
                                  style={{
                                    backgroundColor: `${evo.accentHex}22`,
                                    color: evo.accentHex,
                                    border: `1px solid ${evo.accentHex}55`,
                                  }}
                                >
                                  <Sparkles className="h-3 w-3 shrink-0" />
                                  <span>{evo.badge}</span>
                                </div>
                                <div className="mt-1 font-display text-lg font-extrabold text-amber-50">
                                  {evo.name}
                                </div>
                                <div className="text-[11px] text-stone-300">{evo.subtitle}</div>
                              </div>
                            </div>

                            <ul className="mt-3.5 space-y-2 border-t border-stone-800 pt-3 text-xs leading-relaxed text-stone-200">
                              {evo.bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: evo.accentHex }}
                                  />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {hiddenCount > 0 && (
                        <div className="rounded-lg border border-stone-700/80 bg-[#0E0B09] px-3.5 py-2.5 text-center text-xs text-stone-400">
                          Còn{' '}
                          <strong className="font-mono-num text-amber-300">
                            {hiddenCount} hình thái bí mật
                          </strong>{' '}
                          chưa giải mật — hãy chọn nhánh nâng cấp khác khi đạt Cấp 10 trong chiến dịch để
                          mở khóa thêm.
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
