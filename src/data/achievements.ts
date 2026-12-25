import { AUGMENTS } from './augments';
import { CHARMS } from './charms';
import { TOTAL_BOSSES } from './deadlines';
import { DEITIES, DEITY_LIST } from './deities';
import { TRAITS, TRAIT_LIST } from './traits';
import type { TraitId } from '../types/game';

export type AchievementDifficulty =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'very_hard'
  | 'nightmare';

export type AchievementCategory =
  | 'spins'
  | 'economy'
  | 'survival'
  | 'bosses'
  | 'traits'
  | 'deities'
  | 'pop_culture';

export interface AchievementCareerStats {
  // Cumulative lifetime counters
  totalRunsStarted: number;
  totalVictories: number;
  totalGameOvers: number;
  totalSpins: number;
  totalWinningSpins: number;
  totalDrySpins: number;
  totalPatternsHit: number;
  totalGrandPatternsHit: number;
  totalLPatternsHit: number;
  totalJackpotsHit: number;
  totalSevenJackpotsHit: number;
  totalChestPatternsHit: number;
  totalCoinsEarned: number;
  totalRerolls: number;
  totalCharmsBought: number;
  totalCharmsSold: number;
  totalHpCharmsBought: number;
  totalConsumablesBought: number;
  totalRedButtonPresses: number;
  totalEarlyPayoffs: number;
  totalRound1Payoffs: number;
  totalBossesDefeated: number;
  totalSixesSeen: number;
  totalSixesBlocked: number;
  total666Triggered: number;
  total666Reversed: number;
  totalHpLost: number;
  totalHpHealed: number;
  totalShieldBlockedFullHits: number;
  totalBlackCoinsSpent: number;
  totalContrabandWeaponsUsed: number;
  totalTributeCashouts: number;
  totalDeityTriggers: number;
  totalAugmentsPicked: number;
  totalXpBuys: number;

  // All-time single-event / peak records
  maxSingleSpinPayout: number;
  maxPatternsInOneSpin: number;
  maxLPatternsInOneSpin: number;
  maxDryStreak: number;
  maxDeadlineReached: number;
  maxLevelReached: number;
  maxTicketsHeld: number;
  maxShieldHeld: number;
  maxHpHeld: number;
  minMaxHpReached: number;
  maxActiveTraitsSimultaneous: number;
  maxCharmsOwnedSimultaneous: number;
  maxLuckReached: number;
  maxCombinedMultReached: number;
  maxTributeCashoutPoints: number;
  maxConsecutiveUnpaidPenalties: number;

  // Special feat flags
  survivedAtOneHp: boolean;
  survivedAtFiveHpOrLess: boolean;
  clearedDeadlineAtOneHp: boolean;
  exactZeroLeftoverPayoff: boolean;
  oneSpinBossKill: boolean;
  diedTo666: boolean;
  diedToUnpaidDebt: boolean;
  diedAtDeadline52: boolean;
  wonRunNoDamage: boolean;
  wonRunNoUnpaidDebt: boolean;
  wonRunWithFourHorsemen: boolean;
  wonRunAtOneHp: boolean;
  wonRunAtExact50Hp: boolean;
  hitJackpotAfterDryStreak4: boolean;
  ambushBurstAfterDry10: boolean;
  doomsdayTripleSixRoll: boolean;
  ownedAllThreeHorsemen: boolean;
  ownedUniqueCharm: boolean;
  reachedFourHorsemenCapstone: boolean;
  awakenedThanatos: boolean;

  // Unique collection sets (stored as deduplicated string arrays)
  discoveredCharmIds: string[];
  discoveredAugmentIds: string[];
  encounteredAugmentIds: string[];
  defeatedBossIds: string[];
  encounteredBossIds: string[];
  awakenedDeityIds: string[];
  capstoneTraitIds: string[];
  wonRunCapstoneTraitIds: string[];

  // Beast Tamer (Lò Rèn Salamanders) career stats
  totalBeastSymbolsEaten: number;
  totalBeastEvolutions: number;
  maxBeastLevelReached: number;
  maxBeastTidalPoolReleased: number;
  totalBeastBlazingSevensCreated: number;
  beastFormsEvolved: string[];

  // Orks Da Xanh & Bầy Đàn Tyranids career stats
  totalOrksWaaaghActivations: number;
  totalOrksDakkaShots: number;
  totalOrksMisfires: number;
  maxTyranidsBiomassReached: number;
  totalTyranidsClonedCells: number;

  // Tứ Thần Hỗn Mang & Bắt Tay Tạm Thời (Chaos Undivided) career stats
  activatedChaosUndivided: boolean;
  wonRunWithChaosUndivided: boolean;
  totalKhorneAxeSlams: number;
  totalKhorneLaughs: number;
  totalNurgleBlightedHits: number;
  totalNurgleSevenFoldTriggers: number;
  totalSlaaneshEncores: number;
  maxSlaaneshEcstasyReached: number;
  totalTzeentchWarpFluxes: number;
  totalTzeentchRearranges: number;

  // Kỵ Sĩ Đế Chế (Imperial Knights) career stats
  totalKnightColossusDrops: number;
  totalKnightColossusPatterns: number;
  totalKnightCrushedHazards: number;
  totalKnightRelicDrops: number;

  // Kỹ năng đặc trưng các Binh Chủng Đế Chế & Xenos career stats
  totalAstraArtilleryBarrages: number;
  totalCustodesRadiances: number;
  totalNecronGaussSweeps: number;
  totalFortuneCrits: number;
  totalUltraOathRerolls: number;
  totalTycoonCoinHeads: number;
  totalScholarBonusXpTriggers: number;
  totalBiologisUpgradedStcPicked: number;
}

export interface AchievementProgressInfo {
  current: number;
  target: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  quote: string;
  referenceTag?: string;
  spoilerDeityId?: TraitId;
  category: AchievementCategory;
  difficulty: AchievementDifficulty;
  isTrueVictory?: boolean;
  check: (s: AchievementCareerStats, unlockedNonMetaCount: number) => boolean;
  progress?: (
    s: AchievementCareerStats,
    unlockedNonMetaCount: number
  ) => AchievementProgressInfo;
}

export interface AchievementSaveState {
  version: number;
  stats: AchievementCareerStats;
  /** Map of achievementId -> Unix timestamp (ms) when unlocked */
  unlocked: Record<string, number>;
  trueVictoryCelebrated: boolean;
}

export const DIFFICULTY_META: Record<
  AchievementDifficulty,
  {
    label: string;
    accentHex: string;
    textClass: string;
    borderClass: string;
    squareBgClass: string;
    barClass: string;
  }
> = {
  easy: {
    label: 'Tân Binh',
    accentHex: '#34D399',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/35',
    squareBgClass: 'bg-emerald-950/55 border-emerald-500/55',
    barClass: 'bg-emerald-400',
  },
  medium: {
    label: 'Cựu Binh',
    accentHex: '#38BDF8',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-500/35',
    squareBgClass: 'bg-sky-950/55 border-sky-500/55',
    barClass: 'bg-sky-400',
  },
  hard: {
    label: 'Astartes',
    accentHex: '#FBBF24',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/45',
    squareBgClass: 'bg-amber-950/55 border-amber-500/60',
    barClass: 'bg-amber-400',
  },
  very_hard: {
    label: 'Custodes',
    accentHex: '#FB7185',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-500/45',
    squareBgClass: 'bg-rose-950/55 border-rose-500/65',
    barClass: 'bg-rose-400',
  },
  nightmare: {
    label: 'Exterminatus',
    accentHex: '#F59E0B',
    textClass: 'text-amber-200',
    borderClass: 'border-amber-400/60',
    squareBgClass: 'bg-red-950/65 border-amber-400/75',
    barClass: 'bg-gradient-to-r from-red-500 via-amber-400 to-yellow-200',
  },
};

export const ACHIEVEMENT_CATEGORY_META: Record<
  AchievementCategory,
  { label: string; shortLabel: string }
> = {
  spins: { label: 'Khai Hỏa & Đội Hình', shortLabel: 'Đội Hình' },
  economy: { label: 'Quân Nhu & Throne', shortLabel: 'Quân Nhu' },
  survival: { label: 'Sinh Lực, Giáp & Ngôi Sao', shortLabel: 'Sinh Lực' },
  bosses: { label: 'Chiến Dịch & Trùm', shortLabel: 'Chiến Dịch' },
  traits: { label: 'Binh Chủng & Thánh Tích', shortLabel: 'Binh Chủng' },
  deities: { label: 'Nguyên Thể & STC', shortLabel: 'Nguyên Thể' },
  pop_culture: { label: 'Huyền Thoại Thiên Niên Kỷ 41', shortLabel: 'Huyền Thoại' },
};

export function createEmptyCareerStats(): AchievementCareerStats {
  return {
    totalRunsStarted: 0,
    totalVictories: 0,
    totalGameOvers: 0,
    totalSpins: 0,
    totalWinningSpins: 0,
    totalDrySpins: 0,
    totalPatternsHit: 0,
    totalGrandPatternsHit: 0,
    totalLPatternsHit: 0,
    totalJackpotsHit: 0,
    totalSevenJackpotsHit: 0,
    totalChestPatternsHit: 0,
    totalCoinsEarned: 0,
    totalRerolls: 0,
    totalCharmsBought: 0,
    totalCharmsSold: 0,
    totalHpCharmsBought: 0,
    totalConsumablesBought: 0,
    totalRedButtonPresses: 0,
    totalEarlyPayoffs: 0,
    totalRound1Payoffs: 0,
    totalBossesDefeated: 0,
    totalSixesSeen: 0,
    totalSixesBlocked: 0,
    total666Triggered: 0,
    total666Reversed: 0,
    totalHpLost: 0,
    totalHpHealed: 0,
    totalShieldBlockedFullHits: 0,
    totalBlackCoinsSpent: 0,
    totalContrabandWeaponsUsed: 0,
    totalTributeCashouts: 0,
    totalDeityTriggers: 0,
    totalAugmentsPicked: 0,
    totalXpBuys: 0,

    maxSingleSpinPayout: 0,
    maxPatternsInOneSpin: 0,
    maxLPatternsInOneSpin: 0,
    maxDryStreak: 0,
    maxDeadlineReached: 0,
    maxLevelReached: 1,
    maxTicketsHeld: 0,
    maxShieldHeld: 0,
    maxHpHeld: 100,
    minMaxHpReached: 100,
    maxActiveTraitsSimultaneous: 0,
    maxCharmsOwnedSimultaneous: 0,
    maxLuckReached: 0,
    maxCombinedMultReached: 0,
    maxTributeCashoutPoints: 0,
    maxConsecutiveUnpaidPenalties: 0,

    survivedAtOneHp: false,
    survivedAtFiveHpOrLess: false,
    clearedDeadlineAtOneHp: false,
    exactZeroLeftoverPayoff: false,
    oneSpinBossKill: false,
    diedTo666: false,
    diedToUnpaidDebt: false,
    diedAtDeadline52: false,
    wonRunNoDamage: false,
    wonRunNoUnpaidDebt: false,
    wonRunWithFourHorsemen: false,
    wonRunAtOneHp: false,
    wonRunAtExact50Hp: false,
    hitJackpotAfterDryStreak4: false,
    ambushBurstAfterDry10: false,
    doomsdayTripleSixRoll: false,
    ownedAllThreeHorsemen: false,
    ownedUniqueCharm: false,
    reachedFourHorsemenCapstone: false,
    awakenedThanatos: false,

    discoveredCharmIds: [],
    discoveredAugmentIds: [],
    encounteredAugmentIds: [],
    defeatedBossIds: [],
    encounteredBossIds: [],
    awakenedDeityIds: [],
    capstoneTraitIds: [],
    wonRunCapstoneTraitIds: [],

    totalBeastSymbolsEaten: 0,
    totalBeastEvolutions: 0,
    maxBeastLevelReached: 0,
    maxBeastTidalPoolReleased: 0,
    totalBeastBlazingSevensCreated: 0,
    beastFormsEvolved: [],

    totalOrksWaaaghActivations: 0,
    totalOrksDakkaShots: 0,
    totalOrksMisfires: 0,
    maxTyranidsBiomassReached: 0,
    totalTyranidsClonedCells: 0,

    activatedChaosUndivided: false,
    wonRunWithChaosUndivided: false,
    totalKhorneAxeSlams: 0,
    totalKhorneLaughs: 0,
    totalNurgleBlightedHits: 0,
    totalNurgleSevenFoldTriggers: 0,
    totalSlaaneshEncores: 0,
    maxSlaaneshEcstasyReached: 0,
    totalTzeentchWarpFluxes: 0,
    totalTzeentchRearranges: 0,

    totalKnightColossusDrops: 0,
    totalKnightColossusPatterns: 0,
    totalKnightCrushedHazards: 0,
    totalKnightRelicDrops: 0,

    totalAstraArtilleryBarrages: 0,
    totalCustodesRadiances: 0,
    totalNecronGaussSweeps: 0,
    totalFortuneCrits: 0,
    totalUltraOathRerolls: 0,
    totalTycoonCoinHeads: 0,
    totalScholarBonusXpTriggers: 0,
    totalBiologisUpgradedStcPicked: 0,
  };
}

const TOTAL_CHARMS_TARGET = CHARMS.length;
const TOTAL_AUGMENTS_TARGET = AUGMENTS.length;
const TOTAL_DEITIES_TARGET = DEITY_LIST.length;
const TOTAL_TRAITS_TARGET = TRAIT_LIST.length;

const CHARM_IDS_BY_TRAIT: Record<TraitId, string[]> = (() => {
  const map = {} as Record<TraitId, string[]>;
  for (const t of TRAIT_LIST) {
    map[t.id] = [];
  }
  for (const c of CHARMS) {
    for (const tId of c.traits) {
      map[tId].push(c.id);
    }
  }
  return map;
})();

const UNIQUE_TRAIT_CHARM_IDS: string[] = [
  ...(CHARM_IDS_BY_TRAIT.exorcist ?? []),
  ...(CHARM_IDS_BY_TRAIT.archfiend ?? []),
  ...(CHARM_IDS_BY_TRAIT.sovereign ?? []),
];

const NON_META_ACHIEVEMENTS: AchievementDef[] = [
  // =========================================================================
  // 1. KHAI HỎA & ĐỘI HÌNH (SPINS & PATTERNS — 15)
  // =========================================================================
  {
    id: 'first_spin',
    title: 'Nghi Thức Khởi Động Thánh Cơ',
    description: 'Thực hiện tổng cộng 50 lượt quay trên Thánh Cơ 40K.',
    quote: '“Hãy bôi dầu thánh và tụng kinh Nhị Phân năm mươi lần trước khi bước ra chiến trường.”',
    category: 'spins',
    difficulty: 'easy',
    check: (s) => s.totalSpins >= 50,
    progress: (s) => ({ current: s.totalSpins, target: 50 }),
  },
  {
    id: 'first_win_spin',
    title: 'Loạt Đạn Bolter Đầu Tiên',
    description: 'Trúng tổng cộng 25 lượt có Đội Hình trên bảng 3×5.',
    quote: 'Tiếng đạn Bolter gầm vang hai mươi lăm lần — Linh Hồn Máy đã chấp nhận bạn.',
    category: 'spins',
    difficulty: 'easy',
    check: (s) => s.totalWinningSpins >= 25,
    progress: (s) => ({ current: s.totalWinningSpins, target: 25 }),
  },
  {
    id: 'spins_100',
    title: 'Chiến Sĩ Cadian',
    description: 'Thực hiện tổng cộng 1.500 lượt quay.',
    quote: 'Hành tinh có thể vỡ nát, nhưng cần gạt của Vệ Binh Đế Chế thì không bao giờ dừng.',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => s.totalSpins >= 1500,
    progress: (s) => ({ current: s.totalSpins, target: 1500 }),
  },
  {
    id: 'spins_1000',
    title: 'Cựu Binh Thập Tự Chinh',
    description: 'Thực hiện tổng cộng 15.000 lượt quay.',
    quote: 'Hàng vạn lần vận hành Thánh Cơ — Tech-Priest trên Mars gọi tên bạn trong kinh cầu.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.totalSpins >= 15000,
    progress: (s) => ({ current: s.totalSpins, target: 15000 }),
  },
  {
    id: 'spins_10000',
    title: 'Cỗ Máy Bất Tử Omnissiah',
    description: 'Thực hiện tổng cộng 120.000 lượt quay.',
    quote: 'Xác thịt yếu đuối, chỉ có Thánh Cơ và phím Space bằng thép là vĩnh cửu.',
    category: 'spins',
    difficulty: 'nightmare',
    check: (s) => s.totalSpins >= 120000,
    progress: (s) => ({ current: s.totalSpins, target: 120000 }),
  },
  {
    id: 'patterns_500',
    title: 'Sĩ Quan Chiến Thuật Codex',
    description: 'Trúng tổng cộng 6.000 Đội Hình các loại.',
    quote: 'Mọi tuyến hỏa lực 3×5 đều nằm gọn trong bản đồ chiến thuật của bạn.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.totalPatternsHit >= 6000,
    progress: (s) => ({ current: s.totalPatternsHit, target: 6000 }),
  },
  {
    id: 'patterns_10000',
    title: 'Kiến Trúc Sư Tinh Hệ',
    description: 'Trúng tổng cộng 200.000 Đội Hình các loại.',
    quote: 'Ngay cả các Cryptek cổ đại của Triều Đại Necron cũng phải kính phục ma trận này.',
    category: 'spins',
    difficulty: 'nightmare',
    check: (s) => s.totalPatternsHit >= 200000,
    progress: (s) => ({ current: s.totalPatternsHit, target: 200000 }),
  },
  {
    id: 'combo_4_patterns',
    title: 'Hỏa Lực Phối Hợp',
    description: 'Trúng đồng thời ít nhất 6 Đội Hình trong cùng 1 lượt quay.',
    quote: 'Sáu mũi giáp công khai hỏa cùng lúc — cả bảng Cogitator rực sáng ánh vàng.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.maxPatternsInOneSpin >= 6,
    progress: (s) => ({ current: s.maxPatternsInOneSpin, target: 6 }),
  },
  {
    id: 'combo_8_patterns',
    title: 'Bão Oanh Tạc Quỹ Đạo',
    description: 'Trúng đồng thời ít nhất 12 Đội Hình trong cùng 1 lượt quay (sát ngưỡng toàn bảng).',
    quote: 'Hạm đội quỹ đạo dội sạch hỏa lực lên 15 ô — màn hình đếm Throne quá tải.',
    category: 'spins',
    difficulty: 'nightmare',
    check: (s) => s.maxPatternsInOneSpin >= 12,
    progress: (s) => ({ current: s.maxPatternsInOneSpin, target: 12 }),
  },
  {
    id: 'grand_patterns_50',
    title: 'Chỉ Huy Đại Đội Hình',
    description: 'Trúng tổng cộng 2.000 Đại Đội Hình (Thập Tự Đế Chế, Đôi Cánh Aquila, Con Mắt Kinh Hoàng, Pháo Đài Khung, Đại Cánh L-5).',
    quote: 'Tuyến Ngang-3 chỉ dành cho tân binh; cựu binh chỉ đánh bằng Đại Đội Hình.',
    category: 'spins',
    difficulty: 'very_hard',
    check: (s) => s.totalGrandPatternsHit >= 2000,
    progress: (s) => ({ current: s.totalGrandPatternsHit, target: 2000 }),
  },
  {
    id: 'first_jackpot',
    title: 'Lệnh Exterminatus Đầu Đời',
    description: 'Trúng EXTERMINATUS toàn bảng 15 ô tổng cộng 5 lần.',
    quote: 'Năm lần còi thanh trừng rú vang — không một dị tộc nào còn nguyên vẹn.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.totalJackpotsHit >= 5,
    progress: (s) => ({ current: s.totalJackpotsHit, target: 5 }),
  },
  {
    id: 'jackpots_25',
    title: 'Sứ Giả Thanh Trừng',
    description: 'Trúng tổng cộng 250 lần EXTERMINATUS.',
    quote: 'Tòa Dị Giáo nghi ngờ bạn đã cấy thẳng máy tiên tri vào bảng quay.',
    category: 'spins',
    difficulty: 'very_hard',
    check: (s) => s.totalJackpotsHit >= 250,
    progress: (s) => ({ current: s.totalJackpotsHit, target: 250 }),
  },
  {
    id: 'jackpots_150',
    title: 'Kẻ Hủy Diệt Thiên Hà',
    description: 'Trúng tổng cộng 1.500 lần EXTERMINATUS trong sự nghiệp.',
    quote: 'Một nghìn năm trăm hành tinh bốc hơi trong biển lửa vàng của Đế Chế.',
    category: 'spins',
    difficulty: 'nightmare',
    check: (s) => s.totalJackpotsHit >= 1500,
    progress: (s) => ({ current: s.totalJackpotsHit, target: 1500 }),
  },
  {
    id: 'l_combo_10',
    title: 'Cơn Bão White Scars',
    description: 'Trúng ít nhất 18 Đội Hình Chữ L trong đúng 1 lượt quay bằng Binh Chủng White Scars.',
    quote: 'Mười tám mũi kỵ binh tốc chiến quét sạch chiến trường trong chớp mắt.',
    category: 'spins',
    difficulty: 'nightmare',
    check: (s) => s.maxLPatternsInOneSpin >= 18,
    progress: (s) => ({ current: s.maxLPatternsInOneSpin, target: 18 }),
  },
  {
    id: 'dry_streak_8',
    title: 'Bị Bỏ Rơi Giữa Biển Warp',
    description: 'Quay trượt 13 lượt liên tiếp mà không trúng đội hình nào.',
    quote: 'Mười ba phát trượt liên tiếp — ngay cả Thần Biến Hóa cũng phải ngả mũ trước vận xui này.',
    category: 'spins',
    difficulty: 'very_hard',
    check: (s) => s.maxDryStreak >= 13,
    progress: (s) => ({ current: s.maxDryStreak, target: 13 }),
  },

  // =========================================================================
  // 2. QUÂN NHU & THRONE (ECONOMY — 15)
  // =========================================================================
  {
    id: 'first_charm_buy',
    title: 'Trưng Dụng Thánh Tích',
    description: 'Mua tổng cộng 20 Thánh Tích trong Kho Quân Nhu.',
    quote: '“Chỉ lấy vài món cho đủ đội hình” — và kho Lệnh Ấn lập tức trống rỗng.',
    category: 'economy',
    difficulty: 'easy',
    check: (s) => s.totalCharmsBought >= 20,
    progress: (s) => ({ current: s.totalCharmsBought, target: 20 }),
  },
  {
    id: 'first_sell_charm',
    title: 'Thanh Lý Chiến Lợi Phẩm',
    description: 'Bán tổng cộng 30 Thánh Tích để xoay vòng Lệnh Ấn.',
    quote: 'Đừng tiếc quân nhu cũ — nhường chỗ cho Thánh Tích Hoàng Kim của Terra.',
    category: 'economy',
    difficulty: 'easy',
    check: (s) => s.totalCharmsSold >= 30,
    progress: (s) => ({ current: s.totalCharmsSold, target: 30 }),
  },
  {
    id: 'rerolls_50',
    title: 'Săn Tìm Cổ Vật',
    description: 'Đổi Kho Quân Nhu (Reroll) tổng cộng 600 lần.',
    quote: 'Đổi thêm đúng một lần nữa thôi, chắc chắn Thánh Tích Hoàng Kim sẽ hiện ra!',
    category: 'economy',
    difficulty: 'medium',
    check: (s) => s.totalRerolls >= 600,
    progress: (s) => ({ current: s.totalRerolls, target: 600 }),
  },
  {
    id: 'single_spin_10k',
    title: 'Cống Nạp Nửa Triệu Throne',
    description: 'Kiếm ít nhất 500.000 Φ trong một lượt quay duy nhất.',
    quote: 'Một lượt khai hỏa đủ nuôi cả trung đoàn Vệ Binh Đế Chế suốt một mùa chiến dịch.',
    category: 'economy',
    difficulty: 'medium',
    check: (s) => s.maxSingleSpinPayout >= 500_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 500_000 }),
  },
  {
    id: 'single_spin_100m',
    title: 'Tài Phiệt Thương Đoàn Rogue',
    description: 'Kiếm ít nhất 1.000.000.000 Φ (1 Tỷ) trong một lượt quay duy nhất.',
    quote: 'Máy đếm Throne của Administratum vừa bốc khói đen vì quá tải.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.maxSingleSpinPayout >= 1_000_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 1_000_000_000 }),
  },
  {
    id: 'single_spin_1t',
    title: 'Năm Tỷ Một Loạt Pháo',
    description: 'Kiếm ít nhất 5.000.000.000 Φ (5 Tỷ) trong một lượt quay duy nhất.',
    quote: 'Kinh tế cả Phân Khu Thiên Hà chao đảo chỉ vì bạn gạt cần một nhịp.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.maxSingleSpinPayout >= 5_000_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 5_000_000_000 }),
  },
  {
    id: 'single_spin_1qa',
    title: 'Ngân Khố Cấp Thiên Hà',
    description: 'Kiếm ít nhất 18.000.000.000 Φ (18 Tỷ) trong một lượt quay — một nhát gánh trọn Chiến Dịch 52.',
    quote: 'Một cú nổ xóa sổ thẳng cống nạp 18 Tỷ của Trùm Chung Kết trong đúng một lượt quay.',
    category: 'economy',
    difficulty: 'nightmare',
    check: (s) => s.maxSingleSpinPayout >= 18_000_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 18_000_000_000 }),
  },
  {
    id: 'tickets_60',
    title: 'Đại Gia Lệnh Ấn',
    description: 'Sở hữu đồng thời ít nhất 120 Lệnh Ấn trong một ván.',
    quote: 'Cầm cả hòm Lệnh Ấn mà Kho Quân Nhu vẫn toàn đưa đồ trái Binh Chủng.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.maxTicketsHeld >= 120,
    progress: (s) => ({ current: s.maxTicketsHeld, target: 120 }),
  },
  {
    id: 'tickets_250',
    title: 'Kho Lệnh Ấn Ngai Vàng',
    description: 'Sở hữu đồng thời ít nhất 400 Lệnh Ấn trong một ván.',
    quote: 'Bạn tính mua đứt cả Xưởng Rèn Mars lẫn toàn bộ Kho Quân Nhu à?',
    category: 'economy',
    difficulty: 'nightmare',
    check: (s) => s.maxTicketsHeld >= 400,
    progress: (s) => ({ current: s.maxTicketsHeld, target: 400 }),
  },
  {
    id: 'exact_zero_payoff',
    title: 'Chính Xác Từng Đồng Throne',
    description: 'Từ Chiến Dịch 10 trở đi, hoàn thành cống nạp với số Throne dư đúng bằng 0 Φ.',
    quote: 'Kế toán trưởng Administratum nhìn sổ sách dư đúng 0 đồng mà rưng rưng lệ.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.exactZeroLeftoverPayoff,
  },
  {
    id: 'early_payoffs_30',
    title: 'Công Dân Gương Mẫu Đế Chế',
    description: 'Nộp thuế sớm (trước khi hết 3 Đợt) tổng cộng 400 lần.',
    quote: 'Hoàng Cung Terra rất hài lòng với tinh thần đóng thuế thần tốc của bạn.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.totalEarlyPayoffs >= 400,
    progress: (s) => ({ current: s.totalEarlyPayoffs, target: 400 }),
  },
  {
    id: 'round1_payoffs_100',
    title: 'Đánh Nhanh Thắng Nhanh',
    description: 'Hoàn thành cống nạp ngay sau Đợt 1 tổng cộng 1.200 lần.',
    quote: 'Đợt 2 và Đợt 3 chỉ tồn tại làm nền cho sức công phá hủy diệt của bạn.',
    category: 'economy',
    difficulty: 'nightmare',
    check: (s) => s.totalRound1Payoffs >= 1200,
    progress: (s) => ({ current: s.totalRound1Payoffs, target: 1200 }),
  },
  {
    id: 'charms_bought_500',
    title: 'Người Thu Thập Trazyn',
    description: 'Mua tổng cộng 6.000 Thánh Tích trong lịch sử chơi.',
    quote: 'Trazyn Vô Tận vừa gửi thư đề nghị mua lại bảo tàng Thánh Tích của bạn.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.totalCharmsBought >= 6000,
    progress: (s) => ({ current: s.totalCharmsBought, target: 6000 }),
  },
  {
    id: 'xp_buys_250',
    title: 'Thăng Quân Hàm Không Ngừng',
    description: 'Mua XP tổng cộng 6.000 lần (tính theo từng gói 4 XP) trong lịch sử.',
    quote: 'Throne không mua được sự bình yên trong Thiên Niên Kỷ 41, nhưng mua được Quân Hàm 17 thì quá xứng đáng.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.totalXpBuys >= 6000,
    progress: (s) => ({ current: s.totalXpBuys, target: 6000 }),
  },
  {
    id: 'consumables_30',
    title: 'Dược Sĩ Apothecary Di Động',
    description: 'Mua và sử dụng tổng cộng 500 Vật Phẩm Tiêu Hao.',
    quote: 'Tiêm huyết thanh Medicae còn đều đặn hơn cả nghi thức bảo dưỡng Bolter.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.totalConsumablesBought >= 500,
    progress: (s) => ({ current: s.totalConsumablesBought, target: 500 }),
  },

  // =========================================================================
  // 3. SINH LỰC, GIÁP & 666 (SURVIVAL — 14)
  // =========================================================================
  {
    id: 'first_666',
    title: 'Vết Nứt Con Mắt Kinh Hoàng',
    description: 'Trúng lời nguyền 3 Ngôi Sao Hỗn Mang tổng cộng 10 lần.',
    quote: 'Mười lần ba Ngôi Sao Hỗn Mang thẳng hàng: cuốn trôi Throne đợt và xé toạc Sinh Lực.',
    category: 'survival',
    difficulty: 'easy',
    check: (s) => s.total666Triggered >= 10,
    progress: (s) => ({ current: s.total666Triggered, target: 10 }),
  },
  {
    id: 'died_to_666',
    title: 'Sa Ngã Trước Hỗn Mang',
    description: 'Thua cuộc vì cú kết liễu 3 Ngôi Sao và từng hứng ít nhất 10 lần 3 Ngôi Sao trong sự nghiệp.',
    quote: 'Các Thần Hỗn Mang không cần đánh nhiều, chỉ cần một vết nứt Warp kết liễu giọt Sinh Lực cuối.',
    category: 'survival',
    difficulty: 'medium',
    check: (s) => s.diedTo666 && s.total666Triggered >= 10,
  },
  {
    id: 'died_to_debt',
    title: 'Phán Quyết Thiếu Thuế Terra',
    description: 'Thua cuộc vì thiếu cống nạp cuối Chiến Dịch và có ít nhất 5 lần thất bại trong sự nghiệp.',
    quote: 'Không sao, một tân chỉ huy khác sẽ tiếp quản Thánh Cơ ở chiến dịch kế tiếp.',
    category: 'survival',
    difficulty: 'medium',
    check: (s) => s.diedToUnpaidDebt && s.totalGameOvers >= 5,
  },
  {
    id: 'survive_1_hp',
    title: 'Sống Sót Nhờ Ý Chí Đế Chế',
    description: 'Sống sót sau khi nhận sát thương hoặc hiến Sinh Lực với đúng 1 HP còn lại.',
    quote: 'Cơ thể chỉ còn 1 giọt Sinh Lực, nhưng lời thề trung thành vẫn giữ chặt cần gạt!',
    category: 'survival',
    difficulty: 'hard',
    check: (s) => s.survivedAtOneHp,
  },
  {
    id: 'clear_deadline_1_hp',
    title: 'Cựu Binh Trong Quan Tài Dreadnought',
    description: 'Hoàn thành cống nạp và vượt qua một Chiến Dịch từ Chiến Dịch 20 trở đi khi chỉ còn đúng 1 HP.',
    quote: '“Ngay cả trong cái chết, ta vẫn phụng sự!” — Vượt Chiến Dịch 20+ với đúng 1 HP.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.clearedDeadlineAtOneHp,
  },
  {
    id: 'shield_120',
    title: 'Pháo Đài Bất Khả Xâm Phạm',
    description: 'Tích lũy đồng thời ít nhất 90 Giáp trong một ván.',
    quote: 'Bão Warp 3 Ngôi Sao va vào tường thành Phalanx này chỉ như gió thoảng qua.',
    category: 'survival',
    difficulty: 'hard',
    check: (s) => s.maxShieldHeld >= 90,
    progress: (s) => ({ current: s.maxShieldHeld, target: 90 }),
  },
  {
    id: 'max_hp_180',
    title: 'Thể Chất Siêu Nhân Astartes',
    description: 'Nâng Sinh Lực Tối Đa lên ít nhất 280 HP trong một ván.',
    quote: 'Hai trái tim, ba lá phổi và thanh Sinh Lực dày như một Titan lớp Imperator.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.maxHpHeld >= 280,
    progress: (s) => ({ current: s.maxHpHeld, target: 280 }),
  },
  {
    id: 'low_max_hp_50',
    title: 'Hiến Xác Cho Cổ Vật',
    description: 'Giảm Sinh Lực Tối Đa xuống 55 HP trở xuống (kết hợp Khế Ước Thịnh Nộ Đen lẫn STC Cắt Hồn).',
    quote: 'Đánh đổi gần nửa sinh mệnh chỉ để mang thêm Thánh Tích Hoàng Kim — đúng chất liều chết.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.minMaxHpReached <= 55,
  },
  {
    id: 'block_sixes_150',
    title: 'Đại Thẩm Phán Ordo Malleus',
    description: 'Chặn hoặc thanh tẩy tổng cộng 3.500 ô Ngôi Sao Hỗn Mang.',
    quote: 'Không một dấu ấn Hỗn Mang nào dám bén mảng lại gần bảng Cogitator của bạn.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.totalSixesBlocked >= 3500,
    progress: (s) => ({ current: s.totalSixesBlocked, target: 3500 }),
  },
  {
    id: 'reverse_666_25',
    title: 'Chiến Tướng Hắc Quân Đoàn',
    description: 'Đảo ngược lời nguyền 3 Ngôi Sao thành công tổng cộng 300 lần.',
    quote: 'Ba trăm lần biến sức mạnh Warp thành vũ khí nuôi sống quân đoàn.',
    category: 'survival',
    difficulty: 'nightmare',
    check: (s) => s.total666Reversed >= 300,
    progress: (s) => ({ current: s.total666Reversed, target: 300 }),
  },
  {
    id: 'hp_lost_5000',
    title: 'Huyết Lệ Thập Tự Chinh',
    description: 'Mất tổng cộng 50.000 Sinh Lực trong toàn bộ lịch sử chơi.',
    quote: 'Máu của hàng vạn chiến sĩ đã đổ xuống để giữ vững ngọn đèn Astronomican.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.totalHpLost >= 50000,
    progress: (s) => ({ current: s.totalHpLost, target: 50000 }),
  },
  {
    id: 'hp_lost_25000',
    title: 'Biển Máu Cho Huyết Thần',
    description: 'Mất tổng cộng 250.000 Sinh Lực trong toàn bộ lịch sử chơi.',
    quote: 'Khorne không quan tâm máu chảy từ đâu — chỉ cần nó chảy mãi không ngừng.',
    category: 'survival',
    difficulty: 'nightmare',
    check: (s) => s.totalHpLost >= 250000,
    progress: (s) => ({ current: s.totalHpLost, target: 250000 }),
  },
  {
    id: 'shield_full_blocks_25',
    title: 'Giáp Ceramite Không Vết Xước',
    description: 'Dùng Giáp chặn sạch 100% sát thương 3 Ngôi Sao hoặc Phạt Thiếu Thuế (mất 0 HP) tổng cộng 350 lần.',
    quote: 'Ba trăm năm mươi đợt công kích vô hiệu — giáp Terminator quả không hổ danh.',
    category: 'survival',
    difficulty: 'nightmare',
    check: (s) => s.totalShieldBlockedFullHits >= 350,
    progress: (s) => ({ current: s.totalShieldBlockedFullHits, target: 350 }),
  },
  {
    id: 'survive_5_unpaid_streak',
    title: 'Bất Khuất Dưới Án Phạt',
    description: 'Sống sót qua 8 Chiến Dịch thiếu cống nạp liên tiếp trong cùng một ván.',
    quote: 'Thiếu thuế 8 chiến dịch liên tiếp mà vẫn đứng vững trước phán quyết — quá lì lợm.',
    category: 'survival',
    difficulty: 'nightmare',
    check: (s) => s.maxConsecutiveUnpaidPenalties >= 8,
    progress: (s) => ({ current: s.maxConsecutiveUnpaidPenalties, target: 8 }),
  },

  // =========================================================================
  // 4. CHIẾN DỊCH & TRÙM (DEADLINES & BOSSES — 14)
  // =========================================================================
  {
    id: 'first_boss',
    title: 'Kẻ Diệt Xenos Đầu Đời',
    description: 'Đánh bại tổng cộng 10 Trùm Chiến Dịch trong lịch sử chơi.',
    quote: 'Mười tên lãnh chúa đầu tiên mới chỉ là khúc dạo đầu của cuộc Thập Tự Chinh.',
    category: 'bosses',
    difficulty: 'easy',
    check: (s) => s.totalBossesDefeated >= 10,
    progress: (s) => ({ current: s.totalBossesDefeated, target: 10 }),
  },
  {
    id: 'deadline_10',
    title: 'Vượt Qua Cổng Cadia',
    description: 'Đặt chân tới Chiến Dịch 15 (vùng chiến sự nơi Ngôi Sao Hỗn Mang bắt đầu bùng phát).',
    quote: 'Từ đây trở đi, khe nứt Warp mở rộng — không còn chỗ cho sai lầm.',
    category: 'bosses',
    difficulty: 'medium',
    check: (s) => s.maxDeadlineReached >= 15,
    progress: (s) => ({ current: s.maxDeadlineReached, target: 15 }),
  },
  {
    id: 'deadline_30',
    title: 'Xâm Nhập Con Mắt Kinh Hoàng',
    description: 'Đặt chân tới Chiến Dịch 45 — tiền đồn tử địa trước Trùm Chung Kết.',
    quote: 'Chiến sự tầng 45 khốc liệt tột cùng, cống nạp đã vượt ngưỡng hàng tỷ Throne.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.maxDeadlineReached >= 45,
    progress: (s) => ({ current: s.maxDeadlineReached, target: 45 }),
  },
  {
    id: 'first_victory',
    title: 'Khải Hoàn Về Terra',
    description: 'Đánh bại Trùm Chung Kết Chiến Dịch 52 (18 Tỷ Throne) tổng cộng 3 lần.',
    quote: 'Ba lần toàn thắng Chiến Dịch 52 — tên bạn được khắc lên Tường Đài Vĩnh Hằng.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.totalVictories >= 3,
    progress: (s) => ({ current: s.totalVictories, target: 3 }),
  },
  {
    id: 'victories_10',
    title: 'Đại Nguyên Soái Đế Chế',
    description: 'Chiến thắng Chiến Dịch 52 tổng cộng 35 lần.',
    quote: 'Mỗi khi chiến hạm của bạn nhảy khỏi Warp, quân thù đã sẵn sàng đầu hàng.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.totalVictories >= 35,
    progress: (s) => ({ current: s.totalVictories, target: 35 }),
  },
  {
    id: 'victories_30',
    title: 'Chiến Chủ Bất Bại',
    description: 'Chiến thắng Chiến Dịch 52 tổng cộng 150 lần.',
    quote: 'Một trăm năm mươi cuộc Thập Tự Chinh toàn thắng — lịch sử Thiên Hà thuộc về bạn.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.totalVictories >= 150,
    progress: (s) => ({ current: s.totalVictories, target: 150 }),
  },
  {
    id: 'unique_bosses_25',
    title: 'Hồ Sơ Diệt Trùm Deathwatch',
    description: 'Đánh bại 35 Trùm khác nhau trong danh sách 50 Kẻ Thù Đế Chế.',
    quote: 'Quá nửa danh sách dị tộc và Ác Quỷ Hỗn Mang đã gục ngã dưới hỏa lực của bạn.',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.defeatedBossIds.length >= 35,
    progress: (s) => ({ current: s.defeatedBossIds.length, target: 35 }),
  },
  {
    id: 'unique_bosses_all',
    title: 'Thanh Trừng Toàn Bộ 50 Kẻ Thù',
    description: `Đánh bại đủ toàn bộ ${TOTAL_BOSSES} Trùm khác nhau trong chiến dịch.`,
    quote: 'Đủ 50 thủ lĩnh Xenos và Hỗn Mang bị xóa sổ — Đế Chế Nhân Loại trường tồn.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.defeatedBossIds.length >= TOTAL_BOSSES,
    progress: (s) => ({ current: s.defeatedBossIds.length, target: TOTAL_BOSSES }),
  },
  {
    id: 'total_bosses_250',
    title: 'Sát Thủ Lãnh Chúa',
    description: 'Đánh bại tổng cộng 1.500 Trùm trong lịch sử chơi.',
    quote: 'Một nghìn năm trăm đầu lâu kẻ thù — chiến công vang dội khắp Segmentum Solar.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.totalBossesDefeated >= 1500,
    progress: (s) => ({ current: s.totalBossesDefeated, target: 1500 }),
  },
  {
    id: 'deadline_20',
    title: 'Xuyên Thủng Vành Đai Đen',
    description: 'Đạt tới Chiến Dịch 30 trong hành trình chinh phục 52 Chiến Dịch.',
    quote: 'Cống nạp đã nhảy lên hàng trăm triệu Throne, nhưng ý chí chiến binh chưa hề nao núng.',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.maxDeadlineReached >= 30,
    progress: (s) => ({ current: s.maxDeadlineReached, target: 30 }),
  },
  {
    id: 'total_bosses_500',
    title: 'Nỗi Kinh Hoàng Của Dị Tộc',
    description: 'Đánh bại tổng cộng 6.000 Trùm tích lũy qua mọi ván chơi.',
    quote: 'Chỉ cần nghe danh hạm đội của bạn, cả 50 Trùm đều run sợ rút về Biển Warp.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.totalBossesDefeated >= 6000,
    progress: (s) => ({ current: s.totalBossesDefeated, target: 6000 }),
  },
  {
    id: 'win_no_unpaid',
    title: 'Thuế Thập Phân Hoàn Hảo',
    description: 'Chiến thắng Chiến Dịch 52 mà không bỏ lỡ bất kỳ kỳ cống nạp nào trong suốt ván.',
    quote: '52/52 chiến dịch đóng đủ từng đồng tới mốc 18 Tỷ — chuẩn mực tối cao của Terra.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.wonRunNoUnpaidDebt,
  },
  {
    id: 'win_four_horsemen',
    title: 'Bão Chữ L Toàn Thắng',
    description: 'Chiến thắng Chiến Dịch 52 trong trạng thái đang kích hoạt Binh Chủng White Scars (chỉ tính Chữ L).',
    quote: 'Bỏ toàn bộ 14 đội hình thường mà vẫn nghiền nát Trùm 18 Tỷ — tốc độ của Khan!',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.wonRunWithFourHorsemen,
  },
  {
    id: 'win_at_1_hp',
    title: 'Khải Hoàn Với 1 Giọt Sinh Lực',
    description: 'Chiến thắng Trùm Chung Kết Chiến Dịch 52 khi chỉ còn đúng 1 HP.',
    quote: 'Giáp nát, Sinh Lực còn 1, nhưng ngọn cờ Aquila vẫn cắm vững trên chiến trường.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.wonRunAtOneHp,
  },

  // =========================================================================
  // 5. BINH CHỦNG & THÁNH TÍCH (TRAITS & CHARMS — 19)
  // =========================================================================
  {
    id: 'first_red_button',
    title: 'Khai Hỏa Nút Chiến Thuật!',
    description: 'Kích hoạt Nút Khai Hỏa (R) tổng cộng 30 lần.',
    quote: 'Mỗi lần bấm phím R là một lần linh hồn Thánh Cơ bùng phát hỏa lực.',
    category: 'traits',
    difficulty: 'easy',
    check: (s) => s.totalRedButtonPresses >= 30,
    progress: (s) => ({ current: s.totalRedButtonPresses, target: 30 }),
  },
  {
    id: 'red_button_500',
    title: 'Pháo Thủ Cuồng Nhiệt',
    description: 'Kích hoạt Nút Khai Hỏa tổng cộng 6.000 lần.',
    quote: 'Nút Khai Hỏa bằng đồng thau đã mòn vẹt vì hàng nghìn đợt tập kích của bạn.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.totalRedButtonPresses >= 6000,
    progress: (s) => ({ current: s.totalRedButtonPresses, target: 6000 }),
  },
  {
    id: 'traits_6_active',
    title: 'Liên Quân Đế Chế',
    description: 'Kích hoạt đồng thời ít nhất 8 Binh Chủng khác nhau trong cùng một ván.',
    quote: 'Tám Quân Đoàn hiệp đồng tác chiến ăn khớp như sách giáo khoa Codex Astartes.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.maxActiveTraitsSimultaneous >= 8,
    progress: (s) => ({ current: s.maxActiveTraitsSimultaneous, target: 8 }),
  },
  {
    id: 'own_14_charms',
    title: 'Kho Thánh Tích Di Động',
    description: 'Sở hữu đồng thời ít nhất 22 Thánh Tích trong cùng một ván (Quân Hàm 17 + ô mở rộng).',
    quote: 'Hai mươi hai Thánh Tích treo đầy giáp — sức nặng đủ đè bẹp cả một tiểu đội Ork.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.maxCharmsOwnedSimultaneous >= 22,
    progress: (s) => ({ current: s.maxCharmsOwnedSimultaneous, target: 22 }),
  },
  {
    id: 'own_unique_charm',
    title: 'Tam Bảo Tối Thượng Thiên Hà',
    description: 'Từng sở hữu ĐỦ CẢ 3 Thánh Tích Độc Nhất (Grey Knights, Hắc Quân Đoàn và Ngai Vàng Terra).',
    quote: 'Hào quang vàng và lửa Warp của cả ba Thánh Tích độc bản đều quy tụ dưới tay bạn.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) =>
      UNIQUE_TRAIT_CHARM_IDS.length > 0 &&
      UNIQUE_TRAIT_CHARM_IDS.every((id) => s.discoveredCharmIds.includes(id)),
    progress: (s) => ({
      current: UNIQUE_TRAIT_CHARM_IDS.filter((id) =>
        s.discoveredCharmIds.includes(id)
      ).length,
      target: UNIQUE_TRAIT_CHARM_IDS.length,
    }),
  },
  {
    id: 'own_all_3_horsemen',
    title: 'Tam Chiến Xa White Scars',
    description: 'Sở hữu đồng thời đủ cả 3 Chiến Xa (Bão Bạch, Tia Chớp Đỏ, Hắc Phong Khan) trong cùng một ván.',
    quote: 'Cả ba Chiến Xa rồ ga lao đi giữa sấm sét Chogoris.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.ownedAllThreeHorsemen,
  },
  {
    id: 'first_capstone',
    title: 'Đỉnh Cao Quân Đoàn',
    description: 'Từng kích hoạt mốc Tối Thượng ★ của ít nhất 3 Binh Chủng khác nhau.',
    quote: 'Chạm đỉnh một Binh Chủng mới là khởi đầu — làm chủ ba Quân Đoàn mới thành Chiến Chủ.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.capstoneTraitIds.length >= 3,
    progress: (s) => ({ current: s.capstoneTraitIds.length, target: 3 }),
  },
  {
    id: 'capstones_8',
    title: 'Tổng Tư Lệnh Đa Binh Chủng',
    description: 'Từng kích hoạt mốc Tối Thượng ★ của 12 Binh Chủng khác nhau.',
    quote: 'Quá nửa các lực lượng Thiên Niên Kỷ 41 đều đã phát huy cực đại dưới trướng bạn.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.capstoneTraitIds.length >= 12,
    progress: (s) => ({ current: s.capstoneTraitIds.length, target: 12 }),
  },
  {
    id: 'capstones_all',
    title: `Đại Thống Soái ${TOTAL_TRAITS_TARGET} Binh Chủng`,
    description: `Từng kích hoạt mốc Tối Thượng ★ của toàn bộ ${TOTAL_TRAITS_TARGET} Binh Chủng.`,
    quote: 'Từ Ngai Vàng Terra đến Biển Warp — không chiến thuật nào ngoài tầm thông thạo của bạn.',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.capstoneTraitIds.length >= TOTAL_TRAITS_TARGET,
    progress: (s) => ({ current: s.capstoneTraitIds.length, target: TOTAL_TRAITS_TARGET }),
  },
  {
    id: 'discover_charms_60',
    title: 'Thủ Thư Kho Thánh Tích',
    description: 'Từng sở hữu 110 Thánh Tích khác nhau qua các ván chơi.',
    quote: 'Gần trọn cuốn Codex Thánh Tích giờ đã được bạn ghi chép đầy đủ.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.discoveredCharmIds.length >= 110,
    progress: (s) => ({ current: s.discoveredCharmIds.length, target: 110 }),
  },
  {
    id: 'black_coins_2000',
    title: 'Đại Thẩm Phán Kho Mật',
    description: 'Chi tiêu tổng cộng 35.000 Lệnh Đen tại Kho Mật Tòa Dị Giáo.',
    quote: 'Tất cả vũ khí tối mật của Ordo Hereticus đều đi qua chữ ký của bạn.',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.totalBlackCoinsSpent >= 35000,
    progress: (s) => ({ current: s.totalBlackCoinsSpent, target: 35000 }),
  },
  {
    id: 'doomsday_666_roll',
    title: 'Định Mệnh Tam Lục Tzeentch',
    description: 'Tung Xúc Xắc Biến Ảo ra 3 mặt 6 liên tiếp [6+6+6] trong một lượt quay.',
    quote: 'Ba khối lập phương Warp cùng dừng ở mặt 6 — thực tại rạn nứt tạo ra cơn mưa EXTERMINATUS.',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.doomsdayTripleSixRoll,
  },
  {
    id: 'beast_first_feed',
    title: 'Tiếp Liệu Lò Rèn',
    description: 'Cho Chiến Hồn hấp thụ tổng cộng 300 ký hiệu lẻ trên bảng quay.',
    quote: 'Không mảnh phế liệu hay Ngôi Sao nào bị lãng phí trước lò rèn của Salamanders!',
    category: 'traits',
    difficulty: 'easy',
    check: (s) => s.totalBeastSymbolsEaten >= 300,
    progress: (s) => ({ current: s.totalBeastSymbolsEaten, target: 300 }),
  },
  {
    id: 'beast_gourmand_300',
    title: 'Lò Nung Vô Đáy Nocturne',
    description: 'Cho Chiến Hồn hấp thụ tổng cộng 30.000 ký hiệu trong sự nghiệp.',
    quote: 'Mỗi lượt quay dừng lại là một nguồn tiếp liệu dồi dào cho Chiến Hồn đồng hành.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.totalBeastSymbolsEaten >= 30000,
    progress: (s) => ({ current: s.totalBeastSymbolsEaten, target: 30000 }),
  },
  {
    id: 'beast_first_evolve',
    title: 'Thăng Hoa Chiến Hồn',
    description: 'Nuôi Chiến Hồn đạt Cấp 10 và Thăng Hoa thành công tổng cộng 5 lần.',
    quote: 'Năm lần rèn lại trong lửa thánh — Chiến Hồn giờ mang sức mạnh sánh ngang Relic Cổ Đại.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.totalBeastEvolutions >= 5,
    progress: (s) => ({ current: s.totalBeastEvolutions, target: 5 }),
  },
  {
    id: 'beast_blazing_50',
    title: 'Lửa Melta Đúc Aquila',
    description: 'Tạo ra tổng cộng 1.200 ô Đại Bàng Aquila rực lửa từ kỹ năng của Cơ Long Hỏa Ngục.',
    quote: 'Ô yếu hay Ngôi Sao Hỗn Mang? Thiêu rụi hết bằng lửa Melta thành Đại Bàng Aquila vàng rực!',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.totalBeastBlazingSevensCreated >= 1200,
    progress: (s) => ({ current: s.totalBeastBlazingSevensCreated, target: 1200 }),
  },
  {
    id: 'beast_tidal_master',
    title: 'Giải Phóng Lò Plasma Tối Thượng',
    description: 'Phóng thích Lò Tụ Plasma của Cơ Long Plasma đạt từ 5.000.000.000 Φ (5 Tỷ) trở lên trong một lần.',
    quote: 'Tích trữ 30% cả Đợt, miễn nhiễm 3 Ngôi Sao, tới lượt cuối xả cơn đại hồng thủy Plasma 5 Tỷ!',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.maxBeastTidalPoolReleased >= 5_000_000_000,
    progress: (s) => ({ current: s.maxBeastTidalPoolReleased, target: 5_000_000_000 }),
  },
  {
    id: 'beast_overcap_13',
    title: 'Kiệt Tác Của Vulkan',
    description: 'Cùng Vulkan Thợ Rèn, rèn Chiến Hồn chạm đỉnh tuyệt đối Cấp 20 Tối Đa.',
    quote: 'Vượt qua trần Cấp 10 tới đỉnh Cấp 20 — kiệt tác bất diệt của Lò Rèn Salamanders.',
    spoilerDeityId: 'beast_tamer',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) => s.maxBeastLevelReached >= 20,
    progress: (s) => ({ current: s.maxBeastLevelReached, target: 20 }),
  },
  {
    id: 'beast_all_forms',
    title: 'Ngũ Linh Lò Rèn',
    description: 'Từng nâng cấp đủ cả 5 dạng Chiến Hồn: Thánh Dực Seraphim, Chiến Ngao Custodes, Cơ Long Plasma, Cơ Long Hư Không và Cơ Long Hỏa Ngục.',
    quote: 'Đủ mặt cả năm dạng Chiến Hồn thăng hoa — bảng thiết kế Salamanders hoàn mỹ.',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.beastFormsEvolved.length >= 5,
    progress: (s) => ({ current: s.beastFormsEvolved.length, target: 5 }),
  },

  // =========================================================================
  // 6. NGUYÊN THỂ & CỔ VẬT STC (DEITIES & AUGMENTS — 8)
  // =========================================================================
  {
    id: 'first_augment',
    title: 'Khai Quật Bản Thiết Kế STC',
    description: 'Chọn tổng cộng 15 Cổ Vật STC qua các ván chơi.',
    quote: 'Mười lăm mảnh STC được khôi phục — Adeptus Mechanicus reo hò trong kinh nhị phân.',
    category: 'deities',
    difficulty: 'easy',
    check: (s) => s.totalAugmentsPicked >= 15,
    progress: (s) => ({ current: s.totalAugmentsPicked, target: 15 }),
  },
  {
    id: 'discover_augments_25',
    title: 'Đại Kỹ Sư Archmagos',
    description: 'Từng chọn 45 Cổ Vật STC khác nhau qua các ván chơi.',
    quote: 'Gần như mọi bản thiết kế thất truyền từ Kỷ Nguyên Hắc Ám Công Nghệ đều đã qua tay bạn.',
    category: 'deities',
    difficulty: 'hard',
    check: (s) => s.discoveredAugmentIds.length >= 45,
    progress: (s) => ({ current: s.discoveredAugmentIds.length, target: 45 }),
  },
  {
    id: 'discover_augments_all',
    title: 'Kho Tàng STC Toàn Vẹn',
    description: `Từng sở hữu toàn bộ ${TOTAL_AUGMENTS_TARGET} Cổ Vật STC khác nhau trong game.`,
    quote: 'Một bộ STC nguyên vẹn — báu vật tối thượng mà Mars tìm kiếm suốt mười nghìn năm.',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) => s.discoveredAugmentIds.length >= TOTAL_AUGMENTS_TARGET,
    progress: (s) => ({
      current: s.discoveredAugmentIds.length,
      target: TOTAL_AUGMENTS_TARGET,
    }),
  },
  {
    id: 'first_deity',
    title: 'Hiệu Triệu Nguyên Thể',
    description: 'Hoàn thành nhiệm vụ và triệu hồi ít nhất 3 Nguyên Thể / Thần khác nhau.',
    quote: 'Mỗi chiến dịch chỉ hiệu triệu được 1 vị duy nhất — gọi được 3 vị là 3 trang sử hào hùng.',
    category: 'deities',
    difficulty: 'hard',
    check: (s) => s.awakenedDeityIds.length >= 3,
    progress: (s) => ({ current: s.awakenedDeityIds.length, target: 3 }),
  },
  {
    id: 'deities_7',
    title: 'Hội Đồng Thập Nguyên Thể',
    description: 'Từng triệu hồi 10 Nguyên Thể / Thần khác nhau.',
    quote: 'Mười huyền thoại vĩ đại nhất Thiên Niên Kỷ 41 đều từng đáp lời triệu tập của bạn.',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) => s.awakenedDeityIds.length >= 10,
    progress: (s) => ({ current: s.awakenedDeityIds.length, target: 10 }),
  },
  {
    id: 'deities_15',
    title: 'Điện Thờ Huyền Thoại 40K',
    description: 'Từng triệu hồi 18 Nguyên Thể / Thần khác nhau.',
    quote: 'Chỉ còn vài thế lực tối cao nữa là toàn bộ điện thờ Thiên Hà đều quy tụ.',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) => s.awakenedDeityIds.length >= 18,
    progress: (s) => ({ current: s.awakenedDeityIds.length, target: 18 }),
  },
  {
    id: 'deity_triggers_1000',
    title: 'Phép Màu Ngai Vàng',
    description: 'Kích hoạt quyền năng của Nguyên Thể / Thần tổng cộng 30.000 lần khi quay.',
    quote: 'Ba vạn lần thánh lực giáng xuống bảng 3×5 — đức tin biến thành hỏa lực thực thụ.',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) => s.totalDeityTriggers >= 30000,
    progress: (s) => ({ current: s.totalDeityTriggers, target: 30000 }),
  },
  {
    id: 'awaken_thanatos',
    title: 'Đại Hãn Của Bão Tố',
    description: 'Triệu hồi thành công Jaghatai Khan — Nguyên Thể White Scars (+1 mốc White Scars).',
    quote: 'Nhanh như gió Chogoris — chỉ cần +1 mốc chuẩn đội hình 4 Chiến Xa.',
    referenceTag: 'White Scars',
    spoilerDeityId: 'four_horsemen',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) => s.awakenedThanatos || s.awakenedDeityIds.includes('four_horsemen'),
  },

  // =========================================================================
  // 6B. TRIỆU HỒI TỪNG NGUYÊN THỂ / THẦN LẦN ĐẦU TIÊN (22 VỊ CÒN LẠI)
  // =========================================================================
  ...(
    [
      {
        traitId: 'orchard',
        title: 'Chiến Dịch Macharius',
        quote: 'Một nghìn thế giới quy phục dưới ngọn cờ Astra Militarum.',
        difficulty: 'hard',
      },
      {
        traitId: 'gilded',
        title: 'Lưỡi Thương Hoàng Kim',
        quote: 'Constantin Valdor giáng lâm — cả bảng quay sáng lóa giáp Auramite.',
        difficulty: 'hard',
      },
      {
        traitId: 'geometer',
        title: 'Ý Chí Vua Vô Ngôn',
        quote: 'Tia Gauss phản chiếu từ Cột 1 sang Cột 5, biến hình học cổ đại thành chiến thắng.',
        difficulty: 'hard',
      },
      {
        traitId: 'fortune',
        title: 'Tiên Tri Ulthwé',
        quote: 'Eldrad nhìn thấu dòng thời gian — tỷ lệ CRIT 56% đảo lộn mọi xác suất.',
        difficulty: 'hard',
      },
      {
        traitId: 'clockwork',
        title: 'Bánh Răng Omnissiah',
        quote: 'Belisarius Cawl tua ngược chu kỳ cơ giới mỗi khi lượt quay thất bại.',
        difficulty: 'hard',
      },
      {
        traitId: 'tycoon',
        title: 'Hiến Chương Thương Đoàn',
        quote: 'Cổ tức từ hạm đội Rogue Trader đổ về đều đặn sau mỗi lượt trúng.',
        difficulty: 'hard',
      },
      {
        traitId: 'cursed',
        title: 'Cơn Cuồng Nộ Huyết Thần',
        quote: 'Thuế cao mặc kệ — ngọn lửa Khorne đốt cháy mọi sắc thuế thành sức công phá.',
        difficulty: 'hard',
      },
      {
        traitId: 'hex666',
        title: 'Hắc Thập Tự Chinh Thứ 13',
        quote: 'Người khác khiếp sợ 3 Ngôi Sao, còn Abaddon biến chúng thành nguồn lực chinh phạt.',
        difficulty: 'hard',
      },
      {
        traitId: 'scholar',
        title: 'Thư Viện Ultramar',
        quote: 'Thủ Thư Trưởng Tigurius nhìn xuyên ma trận 3×5 và thăng hoa từng ô ký hiệu.',
        difficulty: 'hard',
      },
      {
        traitId: 'alchemist',
        title: 'Cơ Trận Archmagos Biologis',
        quote: 'Tái cấu trúc cả hàng ký hiệu bằng kỹ nghệ sinh học cơ giới tối mật.',
        difficulty: 'hard',
      },
      {
        traitId: 'ambush',
        title: 'Bóng Đêm Deliverance',
        quote: 'Corvus Corax ẩn mình giữa chuỗi trượt rồi tung cú tập kích kết liễu.',
        difficulty: 'hard',
      },
      {
        traitId: 'harmony',
        title: 'Chấp Chính Đế Chế',
        quote: 'Roboute Guilliman điều phối hàng loạt Binh Chủng cộng hưởng hoàn hảo.',
        difficulty: 'hard',
      },
      {
        traitId: 'tribute',
        title: 'Ấn Quan Của Terra',
        quote: 'Malcador mở kho Thuế Thập Phân — Điểm Cống Phẩm tuôn trào như thác.',
        difficulty: 'hard',
      },
      {
        traitId: 'contraband',
        title: 'Lệnh Tòa Dị Giáo',
        quote: 'Inquisitor Eisenhorn điều động hỏa lực Nova phá nát mọi xiềng xích của Trùm.',
        difficulty: 'hard',
      },
      {
        traitId: 'blessed',
        title: 'Thánh Nữ Giáng Lâm',
        quote: 'Cột thánh quang từ đôi cánh Thánh Celestine chiếu rọi xuống bảng quay.',
        difficulty: 'hard',
      },
      {
        traitId: 'doomsday_dice',
        title: 'Kiến Trúc Sư Định Mệnh',
        quote: 'Tzeentch tung ba khối lập phương biến ảo — toàn bảng bùng nổ EXTERMINATUS.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'aegis',
        title: 'Bức Tường Hoàng Cung',
        quote: 'Rogal Dorn dựng khiên Phalanx bất khả xuyên thủng trước mọi bão Warp.',
        difficulty: 'hard',
      },
      {
        traitId: 'bloodfury',
        title: 'Đôi Cánh Sanguinius',
        quote: 'Càng cận kề cửa tử, sức mạnh Thiên Sứ Baal càng bùng cháy mãnh liệt.',
        difficulty: 'hard',
      },
      {
        traitId: 'exorcist',
        title: 'Thánh Hỏa Titan',
        quote: 'Kaldor Draigo bước ra từ Biển Warp, thiêu cháy mọi Ngôi Sao Hỗn Mang thành Đại Bàng Aquila.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'archfiend',
        title: 'Phản Loạn Horus',
        quote: 'Chiến Chủ Hắc Quân Đoàn đảo ngược hoàn toàn lời nguyền 3 Ngôi Sao.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'sovereign',
        title: 'Ánh Sáng Ngai Vàng',
        quote: 'Hoàng Đế Nhân Loại ban chiếu chỉ — toàn bộ Binh Chủng đồng loạt thăng cấp.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'beast_tamer',
        title: 'Ngọn Lửa Nocturne',
        quote: 'Vulkan Thợ Rèn đập vỡ trần Cấp 10 — Chiến Hồn vươn tới sức mạnh bất diệt.',
        difficulty: 'hard',
      },
      {
        traitId: 'nurgle',
        title: 'Chúa Tể Dịch Hạch',
        quote: 'Mortarion vung lưỡi hái — dịch bệnh lan kín 15 ô và biến 3 Ngôi Sao thành đại dịch thịnh nộ.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'slaanesh',
        title: 'Phượng Hoàng Sa Đọa',
        quote: 'Fulgrim cất tiếng hát — chuỗi Hưng Phấn bất tận cùng Khúc Ca Sóng Âm vang vọng khắp Thánh Cơ.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'orks',
        title: 'Song Thần Da Xanh',
        quote: 'Gork đập tan tành một cột, Mork giở mánh lừa DAKK×2 — WAAAGH!!! không bao giờ tắt!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'tyranids',
        title: 'Chúa Tể Hạm Đội Tổ Ong',
        quote: 'Swarmlord thức tỉnh Ý Thức Tổ Ong — nuốt chửng mọi ô yếu và đẩy Sinh Khối lên đỉnh cao tuyệt đối.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'knights',
        title: 'Hiệp Sĩ Tự Do Canis Rex',
        quote: 'Sir Hekhtur điều khiển Canis Rex giáng xuống lưới 3×5, nghiền nát Xiềng Xích Trùm và cả Ngôi Sao Hỗn Mang!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'deathwatch',
        title: 'Chỉ Huy Watch Captain Artemis',
        quote: 'Hoàn tất 10 Thánh Lệnh Biệt Đội Tử Vệ — Watch Captain Artemis đích thân ban Sắc Lệnh Diệt Tuyệt!',
        difficulty: 'very_hard',
      },
    ] as Array<{
      traitId: TraitId;
      title: string;
      quote: string;
      difficulty: AchievementDifficulty;
    }>
  ).map((cfg): AchievementDef => {
    const deity = DEITIES[cfg.traitId];
    const trait = TRAITS[cfg.traitId];
    return {
      id: `summon_deity_${cfg.traitId}`,
      title: cfg.title,
      description: `Triệu hồi thành công ${deity.name} — Nguyên Thể/Thần đại diện ${trait.name} (chỉ triệu hồi 1 vị mỗi ván).`,
      quote: cfg.quote,
      spoilerDeityId: cfg.traitId,
      category: 'deities',
      difficulty:
        cfg.difficulty === 'very_hard' || cfg.difficulty === 'nightmare'
          ? 'nightmare'
          : 'very_hard',
      check: (s) => s.awakenedDeityIds.includes(cfg.traitId),
    };
  }),

  // =========================================================================
  // 6C. CHIẾN THẮNG CHIẾN DỊCH 52 VỚI MỐC TỐI THƯỢNG ★ CỦA TỪNG BINH CHỦNG (25)
  // =========================================================================
  ...(
    [
      {
        traitId: 'orchard',
        title: 'Búa Tạ Đế Chế',
        quote: 'Hàng triệu lưỡi lê và Đạn Bolter của Astra Militarum nghiền nát Chiến Dịch 52!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'gilded',
        title: 'Thập Vạn Hoàng Kim',
        quote: 'Adeptus Custodes toàn thắng — cả Thánh Cơ rực sáng ánh vàng Auramite.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'geometer',
        title: 'Đế Quốc Bất Tử Necron',
        quote: 'Sáu mươi triệu năm ngủ say chỉ để quét sạch Chiến Dịch 52 bằng hình học tối thượng.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'fortune',
        title: 'Định Mệnh Craftworld',
        quote: 'Tiên Tri Aeldari dệt nên con đường tất thắng tới tận Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'clockwork',
        title: 'Vinh Quang Lò Rèn Mars',
        quote: 'Adeptus Mechanicus xoay bánh răng nghiền nát Trùm Chung Kết.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'tycoon',
        title: 'Độc Quyền Thương Đoàn',
        quote: 'Tiền lãi Throne cuối Đợt lớn hơn cả ngân sách một hành tinh.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'cursed',
        title: 'Đỉnh Cao Huyết Thệ',
        quote: 'Bất chấp sắc thuế 35%, cơn cuồng nộ vẫn xé nát Trùm Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'hex666',
        title: 'Chủ Nhân Bát Giác',
        quote: 'Biến Ngôi Sao Hỗn Mang đáng sợ nhất game thành cỗ máy nghiền nát Trùm cuối.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'scholar',
        title: 'Đại Thủ Thư Astartes',
        quote: 'Sức mạnh tri thức Quân Hàm đè bẹp mọi kẻ thù ở Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'alchemist',
        title: 'Đỉnh Cao Biologis',
        quote: 'Cổ Vật STC kết hợp Biologis Magos biến mọi lượt quay thành phép màu.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'ambush',
        title: 'Nhất Kích Từ Bóng Tối',
        quote: 'Raven Guard nhẫn nhịn chờ thời rồi tung nhát chém kết liễu Trùm cuối.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'harmony',
        title: 'Vinh Quang Ultramar',
        quote: 'Hiệp đồng đa Binh Chủng theo chuẩn Codex Astartes lên thẳng ngôi vô địch.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'tribute',
        title: 'Đại Kho Thuế Thập Phân',
        quote: 'Một lần mở Đại Khố Ngai Vàng dư sức thanh toán mọi cống nạp cuối game.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'contraband',
        title: 'Quyền Uy Tòa Dị Giáo',
        quote: 'Mọi Trùm đều bị Đại Pháo Nova thanh trừng tới tận Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'blessed',
        title: 'Thập Tự Chinh Thánh Nữ',
        quote: 'Adepta Sororitas biến cả bảng 3×5 thành một biểu tượng Ban Phước duy nhất.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'doomsday_dice',
        title: 'Cơn Lốc Xúc Xắc Biến Ảo',
        quote: 'Ba khối xúc xắc Warp lăn tới đâu, EXTERMINATUS nổ tan xác Trùm tới đó.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'aegis',
        title: 'Thành Trì Imperial Fists',
        quote: 'Sinh Lực trâu, Giáp dày bất hoại — vững như Hoàng Cung Terra tới Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'bloodfury',
        title: 'Thiên Sứ Báo Thù Baal',
        quote: 'Càng đổ máu càng mạnh mẽ — Blood Angels đấm bay Trùm Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'four_horsemen',
        title: 'Đại Hãn Chogoris Toàn Thắng',
        quote: 'Chỉ dùng 3 Đội Hình Chữ L mà vẫn cán đích Chiến Dịch 52 ở mốc ★(4)!',
        difficulty: 'nightmare',
      },
      {
        traitId: 'exorcist',
        title: 'Đại Chưởng Ấn Grey Knights',
        quote: 'Thanh trừng hoàn toàn tà khí Hỗn Mang tới tận chiến thắng cuối cùng.',
        difficulty: 'nightmare',
      },
      {
        traitId: 'archfiend',
        title: 'Chiến Chủ Hắc Quân Đoàn',
        quote: 'Thống trị Ngôi Sao Hỗn Mang ở mốc tối thượng và chinh phục toàn bộ 52 Chiến Dịch.',
        difficulty: 'nightmare',
      },
      {
        traitId: 'sovereign',
        title: 'Vệ Sĩ Ngai Vàng Terra',
        quote: 'Sở hữu Ngai Vàng Terra mốc tối thượng — uy quyền tuyệt đối của Đế Chế.',
        difficulty: 'nightmare',
      },
      {
        traitId: 'beast_tamer',
        title: 'Bậc Thầy Lò Rèn Salamanders',
        quote: 'Rèn Chiến Hồn từ Cấp 1 tới khi Thăng Hoa và nghiền nát Trùm Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'nurgle',
        title: 'Vườn Dịch Hạch Toàn Thắng',
        quote: 'Cả 15 ô ủ bệnh Tầng 7 — Vệ Binh Tử Thần bất hoại nhấn chìm Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'slaanesh',
        title: 'Giao Hưởng Hoàn Mỹ',
        quote: 'Con Của Hoàng Đế đẩy Sóng Âm lên đỉnh cực lạc và hủy diệt Trùm Chiến Dịch 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'orks',
        title: 'Đế Chế WAAAGH!!!',
        quote: 'Mười hai phát đạn DAKKA mỗi lượt trong Cơn Bão WAAAGH! — cả Chiến Dịch 52 nổ tung thành phế liệu!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'tyranids',
        title: 'Hạm Đội Leviathan Toàn Thắng',
        quote: 'Bầy Đàn Tyranids tiêu hóa trọn vẹn 52 Chiến Dịch — cả thiên hà chỉ còn lại Sinh Khối!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'knights',
        title: 'Thánh Chiến Titanicus',
        quote: 'Ô Khổng Lồ 2×2 giáng xuống từng nhịp còi chiến — Kỵ Sĩ Đế Chế nghiền nát Trùm Chiến Dịch 52!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'deathwatch',
        title: 'Pháo Đài Watch Fortress Bất Diệt',
        quote: 'Chinh phục mọi Thánh Lệnh khắc nghiệt và nghiền nát Chiến Dịch 52 dưới ngọn cờ Biệt Đội Tử Vệ ★(7)!',
        difficulty: 'very_hard',
      },
    ] as Array<{
      traitId: TraitId;
      title: string;
      quote: string;
      difficulty: AchievementDifficulty;
    }>
  ).map((cfg): AchievementDef => {
    const trait = TRAITS[cfg.traitId];
    const capCount =
      trait.breakpoints[trait.breakpoints.length - 1]?.count ?? 1;
    return {
      id: `win_capstone_${cfg.traitId}`,
      title: cfg.title,
      description:
        cfg.traitId === 'beast_tamer'
          ? 'Chiến thắng Chiến Dịch 52 (18 Tỷ Throne) với Lò Rèn Salamanders (Chiến Hồn đạt Thăng Hoa Cấp 10+).'
          : `Chiến thắng Chiến Dịch 52 (18 Tỷ Throne) khi đạt mốc Tối Thượng ★(${capCount}) của ${trait.name}.`,
      quote: cfg.quote,
      category: 'traits',
      difficulty:
        cfg.difficulty === 'nightmare' ||
        cfg.traitId === 'hex666' ||
        cfg.traitId === 'harmony' ||
        cfg.traitId === 'bloodfury' ||
        cfg.traitId === 'clockwork' ||
        cfg.traitId === 'ambush' ||
        cfg.traitId === 'doomsday_dice' ||
        cfg.traitId === 'beast_tamer'
          ? 'nightmare'
          : 'very_hard',
      check: (s) => s.wonRunCapstoneTraitIds.includes(cfg.traitId),
    };
  }),

  // =========================================================================
  // 6b. SƯU TẦM TRỌN BỘ THÁNH TÍCH THEO BINH CHỦNG (23)
  // =========================================================================
  ...(
    [
      {
        traitId: 'orchard',
        title: 'Kho Quân Nhu Astra Militarum',
        quote: 'Đạn Bolter, Ấn Sáp và quân kỳ Cadian đều đã đầy đủ biên chế.',
      },
      {
        traitId: 'gilded',
        title: 'Kho Báu Adeptus Custodes',
        quote: 'Không sót một bảo vật Auramite nào chưa từng qua tay bạn.',
      },
      {
        traitId: 'geometer',
        title: 'Lăng Mộ Triều Đại Necron',
        quote: 'Đủ bộ tinh bàn, mảnh thạch anh và cổ vật hình học cổ đại.',
      },
      {
        traitId: 'fortune',
        title: 'Kho Linh Thạch Aeldari',
        quote: 'Toàn bộ cổ ngữ tiên tri đã quy tụ — vận mệnh đứng về phía bạn.',
      },
      {
        traitId: 'clockwork',
        title: 'Xưởng Thánh Adeptus Mechanicus',
        quote: 'Mọi bánh răng, đồng hồ Chrono và dầu thánh Mars đã vào đúng khớp.',
      },
      {
        traitId: 'tycoon',
        title: 'Hạm Đội Thương Đoàn Rogue',
        quote: 'Từ Hiến Chương đến Hòm Khố — khoang tàu chật kín Throne vàng.',
      },
      {
        traitId: 'cursed',
        title: 'Thánh Khố Huyết Thệ',
        quote: 'Mọi khế ước chiến trận đã ký tên, máu thì để chiến trường trả.',
      },
      {
        traitId: 'hex666',
        title: 'Bộ Ngôi Sao Hỗn Mang',
        quote: 'Sở hữu đủ toàn bộ thánh tích Hỗn Mang mà vẫn giữ vững lý trí.',
      },
      {
        traitId: 'scholar',
        title: 'Thư Viện Cổ Astartes',
        quote: 'Đọc thông mọi bản thảo cổ thư từ Prospero tới Terra.',
      },
      {
        traitId: 'alchemist',
        title: 'Phòng Thí Nghiệm Biologis',
        quote: 'Bình gen nào cũng đã tinh chế, STC nào cũng đã giải mã.',
      },
      {
        traitId: 'ambush',
        title: 'Kho Vũ Khí Raven Guard',
        quote: 'Im lặng thu thập đủ toàn bộ trang bị tàng hình chờ giờ tập kích.',
      },
      {
        traitId: 'harmony',
        title: 'Thư Viện Codex Ultramarines',
        quote: 'Đủ mọi huân chương và vương miện — chuẩn mực chiến thuật hoàn hảo.',
      },
      {
        traitId: 'tribute',
        title: 'Tổng Kho Thuế Thập Phân',
        quote: 'Bát nhang, đèn lồng, lư hương vàng — không thiếu một cống phẩm nào.',
      },
      {
        traitId: 'contraband',
        title: 'Kho Mật Tòa Dị Giáo Đầy Đủ',
        quote: 'Từ thẻ mật vụ đến Đại Pháo Nova — toàn bộ khí tài tuyệt mật đã quy tụ.',
      },
      {
        traitId: 'blessed',
        title: 'Thánh Đường Adepta Sororitas',
        quote: 'Đủ bộ lư trầm, dải lụa và chuông thánh — ánh sáng đức tin bất diệt.',
      },
      {
        traitId: 'doomsday_dice',
        title: 'Hộp Lập Phương Biến Ảo',
        quote: 'Tất cả những viên xúc xắc Warp nguy hiểm nhất đã nằm gọn trong tay.',
      },
      {
        traitId: 'aegis',
        title: 'Kho Giáp Imperial Fists',
        quote: 'Mọi tấm khiên bão và giáp Terminator đều đã qua thử lửa.',
      },
      {
        traitId: 'bloodfury',
        title: 'Kho Binh Khí Blood Angels',
        quote: 'Mọi lưỡi kiếm Encarmine và Thánh Chén Đỏ đều đã sẵn sàng xung trận.',
      },
      {
        traitId: 'four_horsemen',
        title: 'Đoàn Chiến Xa White Scars',
        quote: 'Cả ba Chiến Xa tia chớp đã cùng hội tụ dưới ngọn cờ của bạn.',
      },
      {
        traitId: 'beast_tamer',
        title: 'Sổ Thiết Kế Lò Rèn Salamanders',
        quote: 'Thiên Sứ Cherub, Chiến Ngao Arbites, Cơ Long Đúc Lò — đủ bộ Chiến Hồn!',
      },
      {
        traitId: 'exorcist',
        title: 'Người Giữ Kiếm Nemesis',
        quote: 'Thánh vật độc nhất của Grey Knights đã chọn bạn làm chủ nhân.',
      },
      {
        traitId: 'archfiend',
        title: 'Người Giữ Móng Vuốt Horus',
        quote: 'Vũ khí độc bản của Hắc Quân Đoàn đã khuất phục trước ý chí bạn.',
      },
      {
        traitId: 'sovereign',
        title: 'Chủ Nhân Vương Miện Terra',
        quote: 'Thánh vật tối thượng biểu trưng cho uy quyền của Ngai Vàng Terra.',
      },
      {
        traitId: 'nurgle',
        title: 'Kho Dịch Khí Vệ Binh Tử Thần',
        quote: 'Sở hữu trọn bộ 8 Thánh Tích mục rữa của Vườn Dịch Hạch Nurgle.',
      },
      {
        traitId: 'slaanesh',
        title: 'Báu Vật Cực Lạc Slaanesh',
        quote: 'Sở hữu trọn bộ 8 Thánh Tích mê hoặc của Con Của Hoàng Đế.',
      },
      {
        traitId: 'orks',
        title: 'Kho Phế Liệu Orks Da Xanh',
        quote: 'Từ Súng Shoota tới Cỗ Máy Stompa — đủ trọn bộ 8 Thánh Tích chế lậu đỉnh cao của Mekboy!',
      },
      {
        traitId: 'tyranids',
        title: 'Hố Gen Bầy Đàn Tyranids',
        quote: 'Thu thập trọn bộ 8 cơ quan sinh học tiến hóa tối thượng của Hạm Đội Leviathan.',
      },
      {
        traitId: 'knights',
        title: 'Xưởng Khung Giáp Kỵ Sĩ Đế Chế',
        quote: 'Từ Giáp Questoris tới Ấn Ký Imperator — trọn bộ 8 Thánh Tích Titanicus đã vào vị trí chiến đấu.',
      },
      {
        traitId: 'deathwatch',
        title: 'Kho Khí Tài Watch Fortress',
        quote: 'Từ Giáp Đen Corvus tới Ấn Chỉ Watch Fortress — trọn bộ 5 Thánh Tích Biệt Đội Tử Vệ đã quy tụ.',
      },
    ] as Array<{
      traitId: TraitId;
      title: string;
      quote: string;
    }>
  ).map((cfg): AchievementDef => {
    const trait = TRAITS[cfg.traitId];
    const reqIds = CHARM_IDS_BY_TRAIT[cfg.traitId] ?? [];
    const target = reqIds.length;
    const difficulty: AchievementDifficulty =
      target >= 9 || target === 1 ? 'very_hard' : 'hard';
    return {
      id: `collect_trait_${cfg.traitId}`,
      title: cfg.title,
      description:
        target === 1
          ? `Từng sở hữu Thánh Tích độc bản duy nhất của ${trait.name}.`
          : `Từng sở hữu toàn bộ ${target} Thánh Tích thuộc ${trait.name} qua các ván chơi.`,
      quote: cfg.quote,
      category: 'traits',
      difficulty,
      check: (s) =>
        target > 0 && reqIds.every((id) => s.discoveredCharmIds.includes(id)),
      progress: (s) => {
        let current = 0;
        for (let i = 0; i < reqIds.length; i++) {
          if (s.discoveredCharmIds.includes(reqIds[i])) current += 1;
        }
        return { current, target };
      },
    };
  }),

  // =========================================================================
  // 6D. CHIẾN CÔNG ĐẶC THÙ ORKS DA XANH & BẦY ĐÀN TYRANIDS (4)
  // =========================================================================
  {
    id: 'orks_waaagh_storm',
    title: 'WAAAGH!!! Bất Tận',
    description: 'Chủ động kích hoạt Cơn Bão WAAAGH! (đủ 12/12 năng lượng) tổng cộng 15 lần qua các ván chơi.',
    quote: '“WAAAGH!!! Càng ồn ào, càng nhiều đạn, càng đập vỡ mọi thứ!”',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalOrksWaaaghActivations ?? 0) >= 15,
    progress: (s) => ({ current: s.totalOrksWaaaghActivations ?? 0, target: 15 }),
  },
  {
    id: 'orks_dakka_rain',
    title: 'Không Bao Giờ Đủ DAKKA!',
    description: 'Xả tổng cộng 1.000 phát đạn DAKKA của Orks lên bảng 3×5 qua các ván chơi.',
    quote: '“Ở điểm mà đạn che kín bầu trời vẫn chỉ mới là khởi động thôi, thằng kia!”',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => (s.totalOrksDakkaShots ?? 0) >= 1000,
    progress: (s) => ({ current: s.totalOrksDakkaShots ?? 0, target: 1000 }),
  },
  {
    id: 'tyranids_apex_evolution',
    title: 'Đỉnh Cao Tiến Hóa',
    description: 'Tích lũy đạt mốc 700 Sinh Khối và mở khóa Đột Biến 4 (Đỉnh Cao Tiến Hóa) của Tyranids trong một chiến dịch.',
    quote: 'Mọi gen ưu tú nhất của thiên hà đã hòa tan trong Hố Sinh Khối bất tận.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.maxTyranidsBiomassReached ?? 0) >= 700,
    progress: (s) => ({ current: s.maxTyranidsBiomassReached ?? 0, target: 700 }),
  },
  {
    id: 'tyranids_endless_swarm',
    title: 'Cơn Thủy Triều Sinh Khối',
    description: 'Kích hoạt Nhân Bản Bầy Đàn Tyranids đè lên tổng cộng 250 ô qua các ván chơi.',
    quote: 'Một sinh vật ngã xuống, trăm bản sao khác tràn ra phủ kín bảng 3×5.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => (s.totalTyranidsClonedCells ?? 0) >= 250,
    progress: (s) => ({ current: s.totalTyranidsClonedCells ?? 0, target: 250 }),
  },
  {
    id: 'orks_misfire_chaos',
    title: 'Pháo Xịt Cũng Là Nghệ Thuật Ork',
    description: 'Gặp tình trạng Kẹt Nòng Orks tổng cộng 25 lần nhưng vẫn kiên trì nã đạn.',
    quote: '“Khẩu súng phát nổ ngay tay à? Vậy là nó vẫn còn nhiều thuốc súng lắm, bắn tiếp đi!”',
    referenceTag: 'Ork Mekboy',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => (s.totalOrksMisfires ?? 0) >= 25,
    progress: (s) => ({ current: s.totalOrksMisfires ?? 0, target: 25 }),
  },
  {
    id: 'tyranids_biomass_1000',
    title: 'Hạm Đội Nuốt Chửng Thiên Hà',
    description: 'Tích lũy đạt từ 1.200 Sinh Khối Tyranids trở lên trong một chiến dịch.',
    quote: 'Không còn hành tinh hay ngôi sao nào sót lại — mọi thứ đều hòa tan vào Hạm Đội Tổ Ong.',
    referenceTag: 'Great Devourer',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => (s.maxTyranidsBiomassReached ?? 0) >= 1200,
    progress: (s) => ({ current: s.maxTyranidsBiomassReached ?? 0, target: 1200 }),
  },

  // =========================================================================
  // 6E. TỨ THẦN HỖN MANG, BẮT TAY TẠM THỜI & KỴ SĨ ĐẾ CHẾ (14)
  // =========================================================================
  {
    id: 'chaos_undivided_pact',
    title: 'Bắt Tay Tạm Thời',
    description: 'Kích hoạt tộc hệ ẩn Bắt tay tạm thời (hợp nhất Tứ Thần Hỗn Mang, xóa bỏ xung khắc -20% và biến Ngôi Sao Hỗn Mang thành Ô Vạn Năng).',
    quote: 'Tứ Thần Hỗn Mang chỉ ngừng xâu xé nhau trong thoáng chốc khi có kẻ đủ uy quyền hiệu triệu cả Bốn.',
    referenceTag: 'Chaos Undivided',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => Boolean(s.activatedChaosUndivided),
  },
  {
    id: 'chaos_undivided_victory',
    title: 'Hắc Thập Tự Chinh Hợp Nhất',
    description: 'Chiến thắng Chiến Dịch 52 (18 Tỷ Throne) trong trạng thái đang kích hoạt tộc hệ ẩn Bắt tay tạm thời.',
    quote: 'Cả Khorne, Tzeentch, Nurgle lẫn Slaanesh cùng đổ hỏa lực dưới ngọn cờ Ngôi Sao Tám Cánh của bạn.',
    referenceTag: 'Warmaster of Chaos',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => Boolean(s.wonRunWithChaosUndivided),
  },
  {
    id: 'khorne_laughs_survived',
    title: 'Tiếng Cười Của Ngai Sọ',
    description: 'Hứng chịu Tiếng Cười Khorne ở lượt thứ 7 (rút Throne & tặng +1 lượt miễn phí) tổng cộng 40 lần.',
    quote: 'Khorne cười vang cướp bớt Throne chỉ để ép bạn xoay cần gạt thêm một nhịp trước khi Đại Phủ giáng xuống.',
    referenceTag: 'Khorne · Cycle 7',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => (s.totalKhorneLaughs ?? 0) >= 40,
    progress: (s) => ({ current: s.totalKhorneLaughs ?? 0, target: 40 }),
  },
  {
    id: 'khorne_axe_slams',
    title: 'Vũ Điệu Của Huyết Phủ',
    description: 'Kích hoạt cú đập Rìu Khorne lượt thứ 8 (Jackpot Đầu Lâu Đỏ toàn bàn) tổng cộng 30 lần.',
    quote: 'Mỗi nhịp thứ tám, Huyết Phủ chẻ đôi bảng Cogitator — mọi xiềng xích Trùm vỡ vụn thành đầu lâu đỏ rực!',
    referenceTag: 'Khorne · Cycle 8',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalKhorneAxeSlams ?? 0) >= 30,
    progress: (s) => ({ current: s.totalKhorneAxeSlams ?? 0, target: 30 }),
  },
  {
    id: 'nurgle_plague_garden',
    title: 'Khu Vườn Của Ông Nội Nurgle',
    description: 'Kích hoạt tổng cộng 500 Ô Dịch Hạch nằm trong các đội hình trúng qua các ván chơi.',
    quote: 'Nurgle luôn hào phóng ban phát quà tặng — từng bào tử xanh lặng lẽ nảy mầm khắp 15 ô bảng quay.',
    referenceTag: 'Garden of Nurgle',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalNurgleBlightedHits ?? 0) >= 500,
    progress: (s) => ({ current: s.totalNurgleBlightedHits ?? 0, target: 500 }),
  },
  {
    id: 'nurgle_sevenfold_blessing',
    title: 'Bảy Lần Chúc Phúc Dịch Hạch',
    description: 'Kích hoạt Bội Số Thất Trùng (≥ 7 Ô Dịch Hạch cùng trúng trong 1 lượt ở mốc ★10 Nurgle) tổng cộng 10 lần.',
    quote: 'Con số thiêng 7 ngân vang — dịch bệnh bảy tầng đồng loạt bùng phát khắp bàn cờ.',
    referenceTag: 'Sacred Number 7',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => (s.totalNurgleSevenFoldTriggers ?? 0) >= 10,
    progress: (s) => ({ current: s.totalNurgleSevenFoldTriggers ?? 0, target: 10 }),
  },
  {
    id: 'slaanesh_sonic_encore',
    title: 'Khúc Ca Noise Marines',
    description: 'Kích hoạt Sóng Âm Đánh Lặp (Sonic Encore) của Con Của Hoàng Đế tổng cộng 150 lần.',
    quote: 'Âm thanh chói tai xé toạc không gian — mỗi đội hình hoàn mỹ phải được tấu vang thêm lần nữa!',
    referenceTag: 'Noise Marines',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalSlaaneshEncores ?? 0) >= 150,
    progress: (s) => ({ current: s.totalSlaaneshEncores ?? 0, target: 150 }),
  },
  {
    id: 'slaanesh_ecstasy_peak',
    title: 'Cực Lạc Hoàn Mỹ Tầng 12',
    description: 'Tích lũy chạm đỉnh 12 tầng Hưng Phấn Slaanesh cùng lúc trong một ván chơi.',
    quote: 'Mười hai lượt nối tiếp không tì vết — Fulgrim mỉm cười trước khúc giao hưởng cực hạn.',
    referenceTag: 'Prince of Pleasure',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => (s.maxSlaaneshEcstasyReached ?? 0) >= 12,
    progress: (s) => ({ current: s.maxSlaaneshEcstasyReached ?? 0, target: 12 }),
  },
  {
    id: 'tzeentch_warp_flux',
    title: 'Bão Tâm Linh Chín Tầng',
    description: 'Tích đủ 9 Điểm Biến Hóa Tzeentch để kích nổ Bão Tâm Linh nâng bậc ô tổng cộng 40 lần.',
    quote: 'Mọi kế hoạch đều nằm trong một kế hoạch khác — chín tia chớp Warp tái cấu trúc thực tại.',
    referenceTag: 'Sacred Number 9',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalTzeentchWarpFluxes ?? 0) >= 40,
    progress: (s) => ({ current: s.totalTzeentchWarpFluxes ?? 0, target: 40 }),
  },
  {
    id: 'tzeentch_warp_rearrange',
    title: 'Kẻ Xoay Chuyển Định Mệnh',
    description: 'Chủ động sử dụng kỹ năng Hoán Đổi Warp (Tzeentch) để tráo ô trên bảng tổng cộng 25 lần.',
    quote: 'Chỉ cần dịch chuyển hai quân cờ trong mê cung pha lê, thất bại lập tức hóa thành kỳ tích.',
    referenceTag: 'Changer of Ways',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => (s.totalTzeentchRearranges ?? 0) >= 25,
    progress: (s) => ({ current: s.totalTzeentchRearranges ?? 0, target: 25 }),
  },
  {
    id: 'knights_colossus_drops',
    title: 'Bước Chân Thiết Giáp 2×2',
    description: 'Triệu hồi Ô Khổng Lồ 2×2 của Kỵ Sĩ Đế Chế giáng xuống bảng 3×5 tổng cộng 60 lần.',
    quote: 'Tiếng còi chiến Warhorn rền vang — khung giáp Questoris nặng hàng trăm tấn giẫm rung mặt đất.',
    referenceTag: 'Imperial Knights',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => (s.totalKnightColossusDrops ?? 0) >= 60,
    progress: (s) => ({ current: s.totalKnightColossusDrops ?? 0, target: 60 }),
  },
  {
    id: 'knights_titan_resonance',
    title: 'Cộng Hưởng Titanicus',
    description: 'Trúng tổng cộng 400 đội hình nhận thưởng Cộng Hưởng Titan từ Ô Khổng Lồ 2×2.',
    quote: 'Bộ binh Đế Chế tiến công sát bên gót chân Kỵ Sĩ — mọi đội hình chạm khối 2×2 đều bùng nổ uy lực.',
    referenceTag: 'Titan Resonance',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalKnightColossusPatterns ?? 0) >= 400,
    progress: (s) => ({ current: s.totalKnightColossusPatterns ?? 0, target: 400 }),
  },
  {
    id: 'knights_lock_crusher',
    title: 'Nghiền Nát Xiềng Xích Trùm',
    description: 'Dùng Ô Khổng Lồ 2×2 giẫm nát tổng cộng 45 Ô Khóa Trùm hoặc Ô Ngôi Sao Hỗn Mang.',
    quote: 'Xiềng sắt của Trùm hay Ngôi Sao Hỗn Mang? Tất cả đều tan thành bụi dưới gót chân Titan!',
    referenceTag: 'Chainbreaker',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalKnightCrushedHazards ?? 0) >= 45,
    progress: (s) => ({ current: s.totalKnightCrushedHazards ?? 0, target: 45 }),
  },
  {
    id: 'knights_castellan_drop',
    title: 'Sấm Sét Lò Phản Ứng Castellan',
    description: 'Giáng Ô Khổng Lồ 2×2 mang biểu tượng Đại Bàng Aquila hoặc Lõi Plasma tổng cộng 30 lần.',
    quote: 'Lò phản ứng Plasma quá tải đỏ rực — một khối 2×2 Thánh Vật đủ thắp sáng cả mặt trận.',
    referenceTag: 'Knight Castellan',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => (s.totalKnightRelicDrops ?? 0) >= 30,
    progress: (s) => ({ current: s.totalKnightRelicDrops ?? 0, target: 30 }),
  },

  // =========================================================================
  // 6F. KỸ NĂNG ĐẶC TRƯNG BINH CHỦNG ĐẾ CHẾ & XENOS (8)
  // =========================================================================
  {
    id: 'astra_artillery_barrage',
    title: 'Mưa Đạn Pháo Binh Basilisk',
    description: 'Kích hoạt Oanh Tạc Pháo Binh (Astra Militarum mốc 4+) dội xuống 2 cột tổng cộng 60 lần.',
    quote: '“Phá hủy tọa độ phía trước!” — Búa Tạ Đế Chế nghiền nát xiềng xích Trùm bằng hỏa lực pháo binh.',
    referenceTag: 'Basilisk Battery',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => (s.totalAstraArtilleryBarrages ?? 0) >= 60,
    progress: (s) => ({ current: s.totalAstraArtilleryBarrages ?? 0, target: 60 }),
  },
  {
    id: 'custodes_pure_radiance',
    title: 'Hào Quang Thuần Khiết Auramite',
    description: 'Kích hoạt Hào Quang Thuần Khiết (Adeptus Custodes mốc 4+ — toàn bộ đội hình trúng đều là Thánh Vật) tổng cộng 80 lần.',
    quote: 'Không một ký hiệu thường nào xen lẫn — chỉ có vàng Auramite thuần khiết của Thập Vạn Cấm Vệ.',
    referenceTag: 'Ten Thousand',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => (s.totalCustodesRadiances ?? 0) >= 80,
    progress: (s) => ({ current: s.totalCustodesRadiances ?? 0, target: 80 }),
  },
  {
    id: 'necron_gauss_sweep',
    title: 'Tia Hủy Diệt Gauss Pylon',
    description: 'Kích hoạt Tia Hủy Diệt Gauss (Triều Đại Necron mốc 4+) quét sạch hàng/cột trống tổng cộng 120 lần.',
    quote: 'Ngay cả những hàng không ghép nổi đội hình cũng bị phân rã nguyên tử thành Throne ròng.',
    referenceTag: 'Gauss Flayer',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => (s.totalNecronGaussSweeps ?? 0) >= 120,
    progress: (s) => ({ current: s.totalNecronGaussSweeps ?? 0, target: 120 }),
  },
  {
    id: 'aeldari_fate_crits',
    title: 'Dệt Lại Dòng Thời Gian',
    description: 'Kích hoạt Bạo Kích Quẻ Tiên Tri (Tiên Tri Aeldari) thành công tổng cộng 300 lần.',
    quote: 'Các Farseer của Craftworld nhìn thấy nghìn nhánh tương lai và chỉ chọn đúng nhánh chiến thắng.',
    referenceTag: 'Skeins of Fate',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => (s.totalFortuneCrits ?? 0) >= 300,
    progress: (s) => ({ current: s.totalFortuneCrits ?? 0, target: 300 }),
  },
  {
    id: 'ultra_oath_reroll',
    title: 'Lời Thề Khoảnh Khắc Ω',
    description: 'Kích hoạt Tái Quay miễn phí trên Hàng Vòng Lam Ω (Ultramarines mốc 4+) tổng cộng 50 lần.',
    quote: '“Chúng ta tiến bước vì Macragge!” — Hàng Vòng Lam Ω không chấp nhận một lượt quay vô nghĩa.',
    referenceTag: 'Oath of Moment',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => (s.totalUltraOathRerolls ?? 0) >= 50,
    progress: (s) => ({ current: s.totalUltraOathRerolls ?? 0, target: 50 }),
  },
  {
    id: 'tycoon_coin_heads',
    title: 'Đồng Xu Vàng Koronus',
    description: 'Tung Đồng Xu Thương Đoàn (Thương Đoàn Rogue mốc 4+) ra mặt Ngửa (+20% Throne) tổng cộng 15 lần.',
    quote: 'Trên biên thùy Koronus Expanse, một cú tung đồng xu may mắn có giá trị bằng cả hệ hành tinh.',
    referenceTag: 'Warrant of Trade',
    category: 'economy',
    difficulty: 'medium',
    check: (s) => (s.totalTycoonCoinHeads ?? 0) >= 15,
    progress: (s) => ({ current: s.totalTycoonCoinHeads ?? 0, target: 15 }),
  },
  {
    id: 'scholar_warp_steal',
    title: 'Học Giả Thám Hiểm Warp',
    description: 'Kích hoạt Sấm Sét Tri Thức hoặc Đọc Trộm Warp (+XP từ Thư Viện Astartes mốc 4+/6+) tổng cộng 40 lần.',
    quote: 'Thủ Thư Astartes rút tri thức ngay từ những cơn bão tâm linh nguy hiểm nhất.',
    referenceTag: 'Librarius',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => (s.totalScholarBonusXpTriggers ?? 0) >= 40,
    progress: (s) => ({ current: s.totalScholarBonusXpTriggers ?? 0, target: 40 }),
  },
  {
    id: 'biologis_stc_upgrade',
    title: 'Bản Thiết Kế Đã Tối Ưu Hóa',
    description: 'Chọn Cổ Vật STC Nâng Cấp Đặc Biệt từ kỹ năng Biologis Magos (mốc 6+) tổng cộng 10 lần.',
    quote: 'Kẻ dị giáo gọi là cải biến; Archmagos Biologis gọi đó là hoàn thiện ý chí Omnissiah.',
    referenceTag: 'Magos Biologis',
    category: 'deities',
    difficulty: 'medium',
    check: (s) => (s.totalBiologisUpgradedStcPicked ?? 0) >= 10,
    progress: (s) => ({ current: s.totalBiologisUpgradedStcPicked ?? 0, target: 10 }),
  },

  // =========================================================================
  // 6G. BIÊN NIÊN SỬ CHIẾN TRẬN & HUYỀN THOẠI LORE WARHAMMER 40,000 (18)
  // =========================================================================
  {
    id: 'lore_screw_erebus',
    title: 'Phán Quyết Dành Cho Erebus',
    description: 'Đánh bại Sứ Giả Hỗn Mang Erebus (Trùm 13 · Chiến Dịch 15) — kẻ châm ngòi cho Dị Giáo Horus.',
    quote: 'Cả thiên hà có thể chia rẽ vạn năm, nhưng mọi phe đều đồng lòng ở một điểm: trừng phạt Erebus!',
    referenceTag: 'Horus Heresy',
    category: 'bosses',
    difficulty: 'medium',
    check: (s) => s.defeatedBossIds.includes('boss_13_six_herald'),
  },
  {
    id: 'lore_infinite_divine',
    title: 'Kẻ Vô Tận Và Kẻ Tiên Tri',
    description: 'Đánh bại cả Trazyn Kẻ Sưu Tầm (Trùm 9) lẫn Pháp Sư Thời Không Orikan (Trùm 16).',
    quote: 'Cuộc đấu đá kéo dài hàng vạn năm giữa hai vị chúa tể Necron nay khép lại dưới hỏa lực của bạn.',
    referenceTag: 'The Infinite & The Divine',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) =>
      s.defeatedBossIds.includes('boss_09_gilded_auditor') &&
      s.defeatedBossIds.includes('boss_16_geometry_censor'),
    progress: (s) => ({
      current:
        (s.defeatedBossIds.includes('boss_09_gilded_auditor') ? 1 : 0) +
        (s.defeatedBossIds.includes('boss_16_geometry_censor') ? 1 : 0),
      target: 2,
    }),
  },
  {
    id: 'lore_iron_cage',
    title: 'Đập Tan Lồng Sắt Perturabo',
    description: 'Đánh bại Nguyên Thể Phản Đồ Perturabo (Trùm 26 · Chiến Dịch 28).',
    quote: '“Sắt bên trong, sắt bên ngoài” — nhưng trước hỏa lực Thánh Cơ, pháo đài Lồng Sắt vẫn sụp đổ.',
    referenceTag: 'The Iron Cage',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.defeatedBossIds.includes('boss_26_iron_fortress'),
  },
  {
    id: 'lore_armageddon_war',
    title: 'Huyết Chiến Armageddon',
    description: 'Đánh bại Chiến Vương Ork Ghazghkull Thraka (Trùm 30 · Chiến Dịch 32).',
    quote: 'Ngay cả Chính Ủy Yarrick cũng phải gật đầu tán thưởng khi bạn hạ gục Đại Chiến Vương Da Xanh.',
    referenceTag: 'War for Armageddon',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.defeatedBossIds.includes('boss_30_clover_sovereign'),
  },
  {
    id: 'lore_ka_bandha_baal',
    title: 'Cơn Giận Của Baal',
    description: 'Đánh bại Quỷ Vương Bloodthirster Ka’Bandha (Trùm 23 · Chiến Dịch 25).',
    quote: 'Kẻ thù truyền kiếp của Blood Angels một lần nữa bị trục xuất về Biển Warp trong biển lửa.',
    referenceTag: 'Devastation of Baal',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.defeatedBossIds.includes('boss_23_infernal_caller'),
  },
  {
    id: 'lore_dies_irae',
    title: 'Hạ Gục Titan Dies Irae',
    description: 'Đánh bại Titan Phản Đồ Warlord Dies Irae (Trùm 33 · Chiến Dịch 35) — cỗ máy từng húc vỡ Cổng Hoàng Cung Terra.',
    quote: 'Mười nghìn năm sau Cuộc Vây Hãm Terra, món nợ máu của cỗ máy chiến tranh Dies Irae đã được thanh toán.',
    referenceTag: 'Dies Irae',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.defeatedBossIds.includes('boss_33_chain_weaver'),
  },
  {
    id: 'lore_ctan_slayer',
    title: 'Kẻ Xiềng Xích Thần Sao C’tan',
    description: 'Đánh bại cả hai mảnh vỡ Thần Sao C’tan: Void Dragon (Trùm 14) và Nightbringer Tử Thần (Trùm 43).',
    quote: 'Những vị thần ăn sao từ thuở Chiến Tranh Trên Thiên Đàng cũng không thể khuất phục Thánh Cơ 40K.',
    referenceTag: 'War in Heaven',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) =>
      s.defeatedBossIds.includes('boss_14_symbol_suppressor') &&
      s.defeatedBossIds.includes('boss_43_chrono_resonator'),
    progress: (s) => ({
      current:
        (s.defeatedBossIds.includes('boss_14_symbol_suppressor') ? 1 : 0) +
        (s.defeatedBossIds.includes('boss_43_chrono_resonator') ? 1 : 0),
      target: 2,
    }),
  },
  {
    id: 'lore_chaos_champions',
    title: 'Tứ Đại Quán Quân Hỗn Mang',
    description: 'Đánh bại đủ cả 4 Quán Quân phàm trần của Tứ Thần: Ahriman (Trùm 18), Typhus (Trùm 21), Lucius (Trùm 22) và Khârn (Trùm 25).',
    quote: 'Bốn nhà vô địch khét tiếng nhất của Tứ Thần Hỗn Mang đều lần lượt phơi xác trước hỏa lực Đế Chế.',
    referenceTag: 'Champions of Chaos',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) =>
      ['boss_18_hex_taxman', 'boss_21_rot_harvest', 'boss_22_vault_embezzler', 'boss_25_tyrant_collector'].every(
        (id) => s.defeatedBossIds.includes(id)
      ),
    progress: (s) => ({
      current: ['boss_18_hex_taxman', 'boss_21_rot_harvest', 'boss_22_vault_embezzler', 'boss_25_tyrant_collector'].filter(
        (id) => s.defeatedBossIds.includes(id)
      ).length,
      target: 4,
    }),
  },
  {
    id: 'lore_greater_daemons',
    title: 'Thanh Trừng Tứ Đại Quỷ Vương',
    description: 'Đánh bại cả Kairos Fateweaver (Trùm 27), Rotigus (Trùm 34), Shalaxi Helbane (Trùm 40) và Skarbrand (Trùm 41).',
    quote: 'Bốn Đại Quỷ Vương hung bạo nhất Biển Warp đều bị Ordo Malleus đóng dấu trục xuất.',
    referenceTag: 'Ordo Malleus',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) =>
      ['boss_27_null_architect', 'boss_34_orchard_mirror', 'boss_40_velvet_croupier', 'boss_41_sacred_balancer'].every(
        (id) => s.defeatedBossIds.includes(id)
      ),
    progress: (s) => ({
      current: ['boss_27_null_architect', 'boss_34_orchard_mirror', 'boss_40_velvet_croupier', 'boss_41_sacred_balancer'].filter(
        (id) => s.defeatedBossIds.includes(id)
      ).length,
      target: 4,
    }),
  },
  {
    id: 'lore_god_engines',
    title: 'Kẻ Diệt Thần Máy Titan',
    description: 'Đánh bại cả Titan Dies Irae (Trùm 33), Titan Hoàng Đế Tha Hóa Imperator (Trùm 46) và Chaos Knight Abominant (Trùm 47).',
    quote: 'Những cỗ máy cao bằng cả thánh đường gầm rú lần cuối rồi đổ sập trước cơn mưa Throne.',
    referenceTag: 'Collegia Titanica',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) =>
      ['boss_33_chain_weaver', 'boss_46_iron_cross_warden', 'boss_47_bloodmoon_knight'].every(
        (id) => s.defeatedBossIds.includes(id)
      ),
    progress: (s) => ({
      current: ['boss_33_chain_weaver', 'boss_46_iron_cross_warden', 'boss_47_bloodmoon_knight'].filter(
        (id) => s.defeatedBossIds.includes(id)
      ).length,
      target: 3,
    }),
  },
  {
    id: 'lore_hive_mind_bane',
    title: 'Bức Tường Chống Hạm Đội Tổ Ong',
    description: 'Đánh bại đủ cả 4 Trùm Tyranids: Genestealer Patriarch (Trùm 4), Carnifex (Trùm 7), Hive Tyrant (Trùm 19) và Hive Fleet Leviathan (Trùm 44).',
    quote: 'Từ Macragge tới Baal, Hạm Đội Tổ Ong luôn gặp một bức tường thép không thể nuốt nổi.',
    referenceTag: 'Tyrannic Wars',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) =>
      ['boss_04_luck_leech', 'boss_07_pattern_devourer', 'boss_19_void_eater', 'boss_44_cherry_alchemist'].every(
        (id) => s.defeatedBossIds.includes(id)
      ),
    progress: (s) => ({
      current: ['boss_04_luck_leech', 'boss_07_pattern_devourer', 'boss_19_void_eater', 'boss_44_cherry_alchemist'].filter(
        (id) => s.defeatedBossIds.includes(id)
      ).length,
      target: 4,
    }),
  },
  {
    id: 'lore_black_crusade_ender',
    title: 'Chấm Dứt Vòng Xoáy Hỗn Mang',
    description: 'Đánh bại cả Hoàng Tử Quỷ Be’lakor (Trùm 29), Lorgar Aurelian (Trùm 42), Tứ Đại Thần Hợp Nhất (Trùm 49) và Trùm Chung Kết (Trùm 50).',
    quote: 'Bóng đêm dài đằng đẵng của Thiên Niên Kỷ 41 cuối cùng cũng phải khuất phục trước ngọn lửa nhân loại.',
    referenceTag: 'End of the Dark Millennium',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) =>
      ['boss_29_archon_of_six', 'boss_42_scarlet_cantor', 'boss_49_abyss_gambler', 'boss_50_abyss_emperor'].every(
        (id) => s.defeatedBossIds.includes(id)
      ),
    progress: (s) => ({
      current: ['boss_29_archon_of_six', 'boss_42_scarlet_cantor', 'boss_49_abyss_gambler', 'boss_50_abyss_emperor'].filter(
        (id) => s.defeatedBossIds.includes(id)
      ).length,
      target: 4,
    }),
  },
  {
    id: 'lore_horus_heresy_duel',
    title: 'Tử Chiến Trên Vengeful Spirit',
    description: 'Từng triệu hồi cả Hoàng Đế Nhân Loại (Ngai Vàng Terra), Sanguinius (Blood Angels) lẫn Đại Phản Đồ Horus Lupercal (Hắc Quân Đoàn).',
    quote: '“Ta đã ở đó vào ngày Horus sát hại Hoàng Đế...” — Ba huyền thoại của hồi kết Dị Giáo đều từng giáng lâm.',
    referenceTag: 'The End & The Death',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) =>
      ['sovereign', 'bloodfury', 'archfiend'].every((id) =>
        s.awakenedDeityIds.includes(id)
      ),
    progress: (s) => ({
      current: ['sovereign', 'bloodfury', 'archfiend'].filter((id) =>
        s.awakenedDeityIds.includes(id)
      ).length,
      target: 3,
    }),
  },
  {
    id: 'lore_loyalist_primarchs',
    title: 'Hội Đồng Nguyên Thể Trung Thành',
    description: 'Từng triệu hồi đủ cả 6 Nguyên Thể Trung Thành: Roboute Guilliman, Rogal Dorn, Sanguinius, Corvus Corax, Jaghatai Khan và Vulkan Thợ Rèn.',
    quote: 'Sáu người con trung thành vĩ đại của Hoàng Đế cùng tề tựu bảo hộ Thánh Cơ 40K.',
    referenceTag: 'Sons of the Emperor',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) =>
      ['harmony', 'aegis', 'bloodfury', 'ambush', 'four_horsemen', 'beast_tamer'].every(
        (id) => s.awakenedDeityIds.includes(id)
      ),
    progress: (s) => ({
      current: ['harmony', 'aegis', 'bloodfury', 'ambush', 'four_horsemen', 'beast_tamer'].filter(
        (id) => s.awakenedDeityIds.includes(id)
      ).length,
      target: 6,
    }),
  },
  {
    id: 'lore_dark_pantheon',
    title: 'Điện Thờ Tứ Thần Hỗn Mang',
    description: 'Từng triệu hồi đủ cả 4 đại diện Tứ Thần Hỗn Mang: Angron (Khorne), Tzeentch Biến Hóa, Mortarion (Nurgle) và Fulgrim (Slaanesh).',
    quote: 'Kẻ dám nhìn thẳng vào cả Bốn Quyền Năng Hủy Diệt hoặc sẽ hóa điên, hoặc sẽ thống trị Biển Warp.',
    referenceTag: 'The Ruinous Powers',
    category: 'deities',
    difficulty: 'nightmare',
    check: (s) =>
      ['cursed', 'doomsday_dice', 'nurgle', 'slaanesh'].every((id) =>
        s.awakenedDeityIds.includes(id)
      ),
    progress: (s) => ({
      current: ['cursed', 'doomsday_dice', 'nurgle', 'slaanesh'].filter((id) =>
        s.awakenedDeityIds.includes(id)
      ).length,
      target: 4,
    }),
  },
  {
    id: 'lore_xenos_coalition',
    title: 'Liên Minh Dị Tộc Xenos',
    description: 'Từng triệu hồi đủ cả 4 thế lực Xenos: Szarekh Vô Ngôn (Necron), Eldrad Ulthran (Aeldari), Gork & Mork (Orks) và Swarmlord (Tyranids).',
    quote: 'Thẩm Phán Ordo Xenos đang nhìn hồ sơ triệu hồi dị tộc của bạn với ánh mắt đầy nghi ngờ.',
    referenceTag: 'Xenos Pantheon',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) =>
      ['geometer', 'fortune', 'orks', 'tyranids'].every((id) =>
        s.awakenedDeityIds.includes(id)
      ),
    progress: (s) => ({
      current: ['geometer', 'fortune', 'orks', 'tyranids'].filter((id) =>
        s.awakenedDeityIds.includes(id)
      ).length,
      target: 4,
    }),
  },
  {
    id: 'lore_mars_trinity',
    title: 'Tam Vị Nhất Thể Sao Hỏa',
    description: 'Từng triệu hồi đủ cả 3 đại diện công nghệ Đế Chế: Belisarius Cawl (Mechanicus), Archmagos Biologis và Canis Rex (Kỵ Sĩ Đế Chế).',
    quote: 'Từ lò rèn đỏ của Mars tới bộ giáp Questoris khổng lồ — vinh quang thuộc về Omnissiah!',
    referenceTag: 'Forge World Mars',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) =>
      ['clockwork', 'alchemist', 'knights'].every((id) =>
        s.awakenedDeityIds.includes(id)
      ),
    progress: (s) => ({
      current: ['clockwork', 'alchemist', 'knights'].filter((id) =>
        s.awakenedDeityIds.includes(id)
      ).length,
      target: 3,
    }),
  },
  {
    id: 'lore_holy_ordos',
    title: 'Tam Giác Thánh Thẩm Phán',
    description: 'Từng triệu hồi đủ cả Inquisitor Eisenhorn (Tòa Dị Giáo Đen), Kaldor Draigo (Grey Knights) và Thánh Celestine (Adepta Sororitas).',
    quote: '“Ngây thơ không chứng minh vô tội.” — Lưỡi gươm đức tin và lửa thánh thanh tẩy mọi tà thuyết.',
    referenceTag: 'The Holy Ordos',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) =>
      ['contraband', 'exorcist', 'blessed'].every((id) =>
        s.awakenedDeityIds.includes(id)
      ),
    progress: (s) => ({
      current: ['contraband', 'exorcist', 'blessed'].filter((id) =>
        s.awakenedDeityIds.includes(id)
      ).length,
      target: 3,
    }),
  },

  // =========================================================================
  // 7. HUYỀN THOẠI THIÊN NIÊN KỶ 41 (POP CULTURE & 40K LORE — 22)
  // =========================================================================
  {
    id: 'ref_godfather',
    title: 'Sắc Lệnh Không Thể Kháng Cự',
    description: 'Hoàn thành cống nạp ngay trong Đợt 1 tổng cộng 15 lần.',
    quote: '“Ta sẽ ban cho chúng một sắc lệnh không thể chối từ.” — Mười lăm lần đóng đủ thuế ngay Đợt 1.',
    referenceTag: 'Imperial Edict',
    category: 'pop_culture',
    difficulty: 'medium',
    check: (s) => s.totalRound1Payoffs >= 15,
    progress: (s) => ({ current: s.totalRound1Payoffs, target: 15 }),
  },
  {
    id: 'ref_gandalf',
    title: 'Cadia Đứng Vững!',
    description: 'Dùng Giáp chặn hoàn toàn sát thương 3 Ngôi Sao hoặc Phạt Thiếu Thuế (mất 0 HP) tổng cộng 20 lần.',
    quote: '“Hành tinh vỡ trước khi Vệ Binh lùi bước!” — Hai mươi lần chặn sạch sát thương bằng Giáp.',
    referenceTag: 'Cadia Stands',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalShieldBlockedFullHits >= 20,
    progress: (s) => ({ current: s.totalShieldBlockedFullHits, target: 20 }),
  },
  {
    id: 'ref_monty_python',
    title: 'Chỉ Là Vết Xước Trên Ceramite!',
    description: 'Sống sót sau một đòn mất máu với còn lại từ 3 HP trở xuống.',
    quote: 'Còn đúng 1–3 giọt Sinh Lực mà vẫn đứng vững hô vang khẩu hiệu chiến đấu!',
    referenceTag: 'Astartes Grit',
    category: 'pop_culture',
    difficulty: 'medium',
    check: (s) => s.survivedAtFiveHpOrLess,
  },
  {
    id: 'ref_call_ambulance',
    title: 'Gọi Apothecary... Nhưng Cho Kẻ Thù!',
    description: 'Đảo ngược lời nguyền 3 Ngôi Sao thành công tổng cộng 15 lần.',
    quote: 'Mười lăm lần phản đòn Biển Warp, biến tai họa 3 Ngôi Sao thành mưa Throne.',
    referenceTag: 'Warp Reversal',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.total666Reversed >= 15,
    progress: (s) => ({ current: s.total666Reversed, target: 15 }),
  },
  {
    id: 'ref_jerry_maguire',
    title: 'Vì Vinh Quang Và Throne!',
    description: 'Kiếm ít nhất 25.000.000 Φ (25 Triệu) trong một lượt quay duy nhất.',
    quote: 'Một phát nổ 25 Triệu Throne làm vang vọng cả Thánh Đường Cogitator!',
    referenceTag: 'Rogue Trader',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.maxSingleSpinPayout >= 25_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 25_000_000 }),
  },
  {
    id: 'ref_this_is_fine',
    title: 'Bình Tĩnh Giữa Bão Warp',
    description: 'Sống sót qua 5 Chiến Dịch thiếu cống nạp liên tiếp trong cùng một ván.',
    quote: 'Bốn bề ngập lửa chiến tranh và án phạt 5 kỳ liền, nhưng chỉ huy vẫn bình thản rót trà recaf.',
    referenceTag: 'Grimdark Calm',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.maxConsecutiveUnpaidPenalties >= 5,
    progress: (s) => ({ current: s.maxConsecutiveUnpaidPenalties, target: 5 }),
  },
  {
    id: 'ref_terminator',
    title: 'Ta Sẽ Tái Khởi Động',
    description: 'Thất bại 250 lần nhưng vẫn tiếp tục phát động chiến dịch mới.',
    quote: 'Giao thức tái tạo của Necron không bao giờ tắt — gục ngã 250 lần vẫn đứng dậy.',
    referenceTag: 'Reanimation Protocol',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalGameOvers >= 250,
    progress: (s) => ({ current: s.totalGameOvers, target: 250 }),
  },
  {
    id: 'ref_greed_is_good',
    title: 'Thuế Thập Phân Tối Thượng',
    description: 'Mở Hòm Thập Phân toàn phần với từ 3.500 điểm Cống Phẩm trở lên trong một lần.',
    quote: 'Tích lũy vượt xa mốc Đại Khố Ngai Vàng chỉ để tận hưởng một cú giải ngân chấn động.',
    referenceTag: 'Imperial Tithe',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.maxTributeCashoutPoints >= 3500,
    progress: (s) => ({ current: s.maxTributeCashoutPoints, target: 3500 }),
  },
  {
    id: 'ref_lets_go_gambling',
    title: 'Cần Thêm Dakka!',
    description: 'Quay trượt tổng cộng 25.000 lượt trong sự nghiệp.',
    quote: 'Bắn trượt hai mươi lăm nghìn phát? Nghĩa là vẫn chưa đủ Dakka — tiếp tục khai hỏa!',
    referenceTag: 'Ork WAAAGH!',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalDrySpins >= 25000,
    progress: (s) => ({ current: s.totalDrySpins, target: 25000 }),
  },
  {
    id: 'ref_blood_for_blood_god',
    title: 'Blood for the Blood God!',
    description: 'Mua tổng cộng 600 Thánh Tích có trả bằng Sinh Lực trong lịch sử chơi.',
    quote: 'Skulls for the Skull Throne! Sợ gì mất máu, miễn hỏa lực áp đảo là chấp hết!',
    referenceTag: 'Warhammer 40,000',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalHpCharmsBought >= 600,
    progress: (s) => ({ current: s.totalHpCharmsBought, target: 600 }),
  },
  {
    id: 'ref_what_in_the_box',
    title: 'Bí Mật Hòm Thánh Tích',
    description: 'Trúng tổng cộng 6.000 Đội Hình bằng ký hiệu Hòm Thánh Tích.',
    quote: 'Sáu nghìn lần mở Hòm Thánh Tích — chỉ có vàng ròng và lời chúc của Đế Chế.',
    referenceTag: 'Reliquary Vault',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalChestPatternsHit >= 6000,
    progress: (s) => ({ current: s.totalChestPatternsHit, target: 6000 }),
  },
  {
    id: 'ref_the_matrix',
    title: 'Giải Mã Linh Hồn Máy',
    description: 'Đạt Quân Hàm 17 Tối Đa trong một ván chơi.',
    quote: 'Bạn đã thấu hiểu hoàn toàn kinh nhị phân của Thánh Cơ 3×5 ở đỉnh Quân Hàm 17.',
    referenceTag: 'Noosphere',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.maxLevelReached >= 17,
    progress: (s) => ({ current: s.maxLevelReached, target: 17 }),
  },
  {
    id: 'ref_hunger_games',
    title: 'Phúc Đức Ngai Vàng Soi Rọi',
    description: 'Đạt ít nhất 450 Phúc Đức trong cùng một ván.',
    quote: 'Xác suất không còn là ngẫu nhiên nữa — chính Hoàng Đế đang dẫn đường cho bạn.',
    referenceTag: 'Emperor Protects',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.maxLuckReached >= 450,
    progress: (s) => ({ current: s.maxLuckReached, target: 450 }),
  },
  {
    id: 'ref_over_9000',
    title: 'Công Suất Vượt Ngưỡng Titan!',
    description: 'Đạt tích hệ số (Hệ số Ký hiệu × Hệ số Đội hình) vượt quá 45.000×.',
    quote: 'Máy đo Auspex vừa nổ tung ngay trên tay Tech-Priest vì chỉ số vượt mọi giới hạn.',
    referenceTag: 'Auspex Overload',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.maxCombinedMultReached >= 45000,
    progress: (s) => ({
      current: Math.floor(s.maxCombinedMultReached),
      target: 45000,
    }),
  },
  {
    id: 'ref_scarface',
    title: 'Hãy Nếm Mùi Đại Pháo Nova!',
    description: 'Mua và kích hoạt Vũ Khí Tác Chiến Kho Mật Tòa Dị Giáo tổng cộng 400 lần.',
    quote: 'Không cần thương lượng với Xenos — cứ nã 400 loạt vũ khí Kho Mật là gọn chuyện.',
    referenceTag: 'Ordo Hereticus',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalContrabandWeaponsUsed >= 400,
    progress: (s) => ({ current: s.totalContrabandWeaponsUsed, target: 400 }),
  },
  {
    id: 'ref_omae_wa',
    title: 'Ngươi Đã Bị Thanh Trừng!',
    description: 'Đạt đủ cống nạp để hạ một Trùm từ Chiến Dịch 20 trở đi chỉ sau ĐÚNG 1 lượt quay.',
    quote: 'Trùm tầng sâu chưa kịp kích hoạt dị năng đã nhận án tử ngay loạt đạn đầu tiên.',
    referenceTag: 'One-Shot Purge',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.oneSpinBossKill,
  },
  {
    id: 'ref_gamblers_quit',
    title: 'Kiên Định Đến Giây Cuối',
    description: 'Trúng EXTERMINATUS ngay sau chuỗi từ 7 lượt quay trượt liên tiếp trở lên.',
    quote: 'Bảy lượt không trúng nhưng đức tin không lung lay — phát thứ tám lập tức nổ EXTERMINATUS!',
    referenceTag: 'Unbroken Faith',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.hitJackpotAfterDryStreak4,
  },
  {
    id: 'ref_seven_jackpot',
    title: 'Bảy Lần Aquila Toàn Bảng',
    description: 'Trúng EXTERMINATUS toàn bảng 15 ô bằng ký hiệu Đại Bàng Aquila tổng cộng 7 lần.',
    quote: 'Bảy lần mười lăm Đại Bàng Aquila rực vàng — kỳ tích tối thượng của Đế Chế.',
    referenceTag: 'Imperial Aquila',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalSevenJackpotsHit >= 7,
    progress: (s) => ({ current: s.totalSevenJackpotsHit, target: 7 }),
  },
  {
    id: 'ref_dark_knight_die52',
    title: 'Gục Ngã Trước Cổng Vĩnh Hằng',
    description: 'Thua cuộc ngay trước ngưỡng cửa khải hoàn tại Trùm Chung Kết Chiến Dịch 52.',
    quote: 'Vượt 51 chiến dịch đẫm máu, chỉ gục đúng ngưỡng 18 Tỷ cuối cùng. Vinh danh người ngã xuống.',
    referenceTag: 'Siege of Terra',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.diedAtDeadline52,
  },
  {
    id: 'ref_unlimited_power',
    title: 'Sức Mạnh Tâm Linh Vô Hạn!',
    description: 'Kích hoạt đồng thời ít nhất 13 Binh Chủng khác nhau trong cùng một ván.',
    quote: 'Mười ba Quân Đoàn đồng loạt bùng phát ánh sáng trên cột Binh Chủng bên trái.',
    referenceTag: 'Psyker Alpha+',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.maxActiveTraitsSimultaneous >= 13,
    progress: (s) => ({ current: s.maxActiveTraitsSimultaneous, target: 13 }),
  },
  {
    id: 'ref_why_so_serious',
    title: 'Bóng Ma Tĩnh Lặng',
    description: 'Tích chuỗi quay trượt ≥ 15 lượt rồi tung cú nổ Raven Guard thành công.',
    quote: 'Ẩn mình suốt 15 lượt không một tiếng động — rồi một cú tập kích quét sạch Chiến Dịch.',
    referenceTag: 'Deliverance Strike',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.ambushBurstAfterDry10,
  },
  {
    id: 'ref_highway_to_hell',
    title: 'Đại Lộ Vào Biển Warp',
    description: 'Kích hoạt lời nguyền 3 Ngôi Sao tổng cộng 166 lần trong sự nghiệp.',
    quote: 'Không cần Hoa Tiêu Navigator, bạn đi xuyên Biển Warp quen như đi dạo trên Terra.',
    referenceTag: 'Eye of Terror',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.total666Triggered >= 166,
    progress: (s) => ({ current: s.total666Triggered, target: 166 }),
  },

  // =========================================================================
  // 8. HUYỀN THOẠI CỰC HẠN (NIGHTMARE — 13)
  // =========================================================================
  {
    id: 'ref_astronaut_all_l',
    title: 'Mọi Đội Hình Đều Là Chữ L',
    description: 'Trúng tổng cộng 12.000 Đội Hình Chữ L bằng Binh Chủng White Scars.',
    quote: '“Khoan, toàn bộ là Chữ L sao?” — “Luôn luôn là như vậy trên thảo nguyên Chogoris.”',
    referenceTag: 'Chogoris Blitz',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalLPatternsHit >= 12000,
    progress: (s) => ({ current: s.totalLPatternsHit, target: 12000 }),
  },
  {
    id: 'ref_i_am_inevitable',
    title: 'Cơn Bão Không Thể Cản Phá',
    description: 'Đạt mốc Tối Thượng ★(4) White Scars (đủ 3 Chiến Xa + Jaghatai Khan).',
    quote: 'Bốn ngọn gió tốc chiến tề tựu — chỉ còn Đại Cánh L-5 thống trị bảng 3×5.',
    referenceTag: 'The Great Khan',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.reachedFourHorsemenCapstone,
  },
  {
    id: 'ref_winter_is_coming',
    title: 'Mùa Đông Fenris Đang Tới',
    description: 'Tích lũy đồng thời ít nhất 125 Giáp trong một ván.',
    quote: 'Pháo đài Fang trên Fenris dày còn chưa bằng thanh 125 Giáp của bạn.',
    referenceTag: 'Fenris Bastion',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.maxShieldHeld >= 125,
    progress: (s) => ({ current: s.maxShieldHeld, target: 125 }),
  },
  {
    id: 'ref_mad_max_heal',
    title: 'Bất Tử Như Perpetual',
    description: 'Hồi phục tổng cộng 35.000 Sinh Lực trong lịch sử chơi.',
    quote: 'Gục ngã, hồi sinh rồi lại lao vào chiến trường — dòng máu Perpetual không thể dập tắt!',
    referenceTag: 'Perpetual',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalHpHealed >= 35000,
    progress: (s) => ({ current: s.totalHpHealed, target: 35000 }),
  },
  {
    id: 'ref_dormammu',
    title: 'Vòng Lặp Thời Gian Của Orikan',
    description: 'Đổi Kho Quân Nhu (Reroll) tổng cộng 25.000 lần trong lịch sử chơi.',
    quote: 'Tua ngược thời gian hai mươi lăm nghìn lần cho đến khi Kho Quân Nhu nhả đúng Thánh Tích.',
    referenceTag: 'Orikan the Diviner',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalRerolls >= 25000,
    progress: (s) => ({ current: s.totalRerolls, target: 25000 }),
  },
  {
    id: 'ref_portal_cake',
    title: 'Chỉ Có Chiến Tranh',
    description: 'Bắt đầu tổng cộng 1.000 ván chơi trên Thánh Cơ 40K.',
    quote: 'Trong bóng tối nghiệt ngã của tương lai xa xăm, chỉ có chiến tranh — và 1.000 chiến dịch của bạn.',
    referenceTag: 'In The Grim Darkness',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalRunsStarted >= 1000,
    progress: (s) => ({ current: s.totalRunsStarted, target: 1000 }),
  },
  {
    id: 'ref_thanos_50',
    title: 'Cân Bằng Tuyệt Đối Của Thiên Hà',
    description: 'Mở khóa đúng một nửa bảng chiến công (125 Chiến Công).',
    quote: 'Đúng 50% bảng Chiến Công (125/250) — một nửa chặng đường tới vinh quang tuyệt đối.',
    referenceTag: 'Halfway Crusade',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (_s, unlockedNonMeta) => unlockedNonMeta >= 125,
    progress: (_s, unlockedNonMeta) => ({ current: unlockedNonMeta, target: 125 }),
  },
  {
    id: 'ref_wolf_clover_street',
    title: 'Sói Già Segmentum Solar',
    description: 'Kiếm tổng cộng 50.000.000.000.000 Φ (50 Nghìn Tỷ) tích lũy qua mọi ván chơi.',
    quote: 'Năm mươi nghìn tỷ Throne — ngân khố đủ đóng mới cả một Hạm Đội Thập Tự Chinh.',
    referenceTag: 'High Lord of Terra',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalCoinsEarned >= 50_000_000_000_000,
    progress: (s) => ({
      current: s.totalCoinsEarned,
      target: 50_000_000_000_000,
    }),
  },
  {
    id: 'ref_one_does_not_simply',
    title: 'Bất Hoại Tuyệt Đối',
    description: 'Chiến thắng Chiến Dịch 52 mà KHÔNG mất một giọt Sinh Lực nào xuyên suốt cả 52 Chiến Dịch.',
    quote: 'Không một vết xước xuyên suốt 52 Chiến Dịch — chiến công xứng tầm Thánh Sống.',
    referenceTag: 'Living Saint',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.wonRunNoDamage,
  },
  {
    id: 'ref_pokemon_all_charms',
    title: 'Bảo Tàng Solemnace Hoàn Mỹ',
    description: `Từng sở hữu toàn bộ ${TOTAL_CHARMS_TARGET} loại Thánh Tích khác nhau trong trò chơi.`,
    quote: 'Codex Thánh Tích đã kín trang — ngay cả Trazyn cũng phải ghen tị với bộ sưu tập này.',
    referenceTag: 'Solemnace Vault',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.discoveredCharmIds.length >= TOTAL_CHARMS_TARGET,
    progress: (s) => ({
      current: s.discoveredCharmIds.length,
      target: TOTAL_CHARMS_TARGET,
    }),
  },
  {
    id: 'ref_god_of_war',
    title: 'Chúa Tể Điện Thờ 40K',
    description: `Triệu hồi thành công toàn bộ ${TOTAL_DEITIES_TARGET} Nguyên Thể & Thần (bao gồm cả Jaghatai Khan và Vulkan Thợ Rèn).`,
    quote: `Cả ${TOTAL_DEITIES_TARGET} thế lực hùng mạnh nhất Thiên Hà đều từng đáp lời triệu gọi của bạn.`,
    referenceTag: 'Pantheon of 40K',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.awakenedDeityIds.length >= TOTAL_DEITIES_TARGET,
    progress: (s) => ({
      current: s.awakenedDeityIds.length,
      target: TOTAL_DEITIES_TARGET,
    }),
  },
  {
    id: 'ref_iron_maiden_666',
    title: 'Con Số Của Quỷ Thần Warp',
    description: 'Trúng lời nguyền 3 Ngôi Sao tổng cộng 1.666 lần trong toàn bộ lịch sử chơi.',
    quote: 'Một nghìn sáu trăm sáu mươi sáu lần đối mặt 3 Ngôi Sao mà vẫn đứng vững.',
    referenceTag: 'Chaos Undivided',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.total666Triggered >= 1666,
    progress: (s) => ({ current: s.total666Triggered, target: 1666 }),
  },
  {
    id: 'ref_just_one_more_turn',
    title: 'Chỉ Một Chiến Dịch Nữa Thôi...',
    description: 'Thực hiện tổng cộng 500.000 lượt quay trong sự nghiệp.',
    quote: '“Quay nốt lượt này rồi nghỉ” — và mười thiên niên kỷ đã trôi qua trên Ngai Vàng.',
    referenceTag: 'Eternal Crusade',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalSpins >= 500000,
    progress: (s) => ({ current: s.totalSpins, target: 500000 }),
  },
];

export const NON_META_ACHIEVEMENT_COUNT = NON_META_ACHIEVEMENTS.length;

// =========================================================================
// CHIẾN CÔNG CUỐI CÙNG — CHIẾN THẮNG ĐẾ CHẾ (TRUE VICTORY 100%)
// =========================================================================
const TRUE_VICTORY_ACHIEVEMENT: AchievementDef = {
  id: 'true_victory_100',
  title: 'Chiến Chủ Tối Thượng Của Thánh Cơ 40K',
  description: `Mở khóa toàn bộ ${NON_META_ACHIEVEMENT_COUNT} chiến công còn lại để đạt 100% và hoàn thành Chiến Thắng Đế Chế.`,
  quote: 'Bạn đã chinh phục điều bất khả thi giữa bóng tối Thiên Niên Kỷ 41. Hoàng Đế phù hộ bạn!',
  referenceTag: 'True Ending · 100%',
  category: 'pop_culture',
  difficulty: 'nightmare',
  isTrueVictory: true,
  check: (_s, unlockedNonMeta) => unlockedNonMeta >= NON_META_ACHIEVEMENT_COUNT,
  progress: (_s, unlockedNonMeta) => ({
    current: unlockedNonMeta,
    target: NON_META_ACHIEVEMENT_COUNT,
  }),
};

export const ACHIEVEMENTS: AchievementDef[] = [
  ...NON_META_ACHIEVEMENTS,
  TRUE_VICTORY_ACHIEVEMENT,
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
);

export const ACHIEVEMENTS_STORAGE_KEY = 'ham_co_bon_la_achievements_v1';
export const CURRENT_ACHIEVEMENTS_SAVE_VERSION = 2;

export function createEmptyAchievementSave(): AchievementSaveState {
  return {
    version: CURRENT_ACHIEVEMENTS_SAVE_VERSION,
    stats: createEmptyCareerStats(),
    unlocked: {},
    trueVictoryCelebrated: false,
  };
}

export function loadAchievementSave(): AchievementSaveState {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return createEmptyAchievementSave();
    const parsed = JSON.parse(raw) as Partial<AchievementSaveState>;
    const baseStats = createEmptyCareerStats();
    const discoveredAugmentIds = Array.isArray(parsed.stats?.discoveredAugmentIds)
      ? Array.from(new Set(parsed.stats.discoveredAugmentIds))
      : [];
    const defeatedBossIds = Array.isArray(parsed.stats?.defeatedBossIds)
      ? Array.from(new Set(parsed.stats.defeatedBossIds))
      : [];
    const encounteredAugmentIds = Array.from(
      new Set([
        ...(Array.isArray(parsed.stats?.encounteredAugmentIds)
          ? parsed.stats.encounteredAugmentIds
          : []),
        ...discoveredAugmentIds,
      ])
    );
    const encounteredBossIds = Array.from(
      new Set([
        ...(Array.isArray(parsed.stats?.encounteredBossIds)
          ? parsed.stats.encounteredBossIds
          : []),
        ...defeatedBossIds,
      ])
    );
    const mergedStats: AchievementCareerStats = {
      ...baseStats,
      ...(parsed.stats ?? {}),
      discoveredCharmIds: Array.isArray(parsed.stats?.discoveredCharmIds)
        ? Array.from(new Set(parsed.stats.discoveredCharmIds))
        : [],
      discoveredAugmentIds,
      encounteredAugmentIds,
      defeatedBossIds,
      encounteredBossIds,
      awakenedDeityIds: Array.isArray(parsed.stats?.awakenedDeityIds)
        ? Array.from(new Set(parsed.stats.awakenedDeityIds))
        : [],
      capstoneTraitIds: Array.isArray(parsed.stats?.capstoneTraitIds)
        ? Array.from(new Set(parsed.stats.capstoneTraitIds))
        : [],
      wonRunCapstoneTraitIds: Array.isArray(parsed.stats?.wonRunCapstoneTraitIds)
        ? Array.from(new Set(parsed.stats.wonRunCapstoneTraitIds))
        : [],
      beastFormsEvolved: Array.isArray(parsed.stats?.beastFormsEvolved)
        ? Array.from(new Set(parsed.stats.beastFormsEvolved))
        : [],
    };
    const rawUnlocked: Record<string, number> = {};
    if (parsed.unlocked && typeof parsed.unlocked === 'object') {
      for (const [k, v] of Object.entries(parsed.unlocked)) {
        if (ACHIEVEMENT_MAP[k] && typeof v === 'number') {
          rawUnlocked[k] = v;
        }
      }
    }

    const savedVersion = typeof parsed.version === 'number' ? parsed.version : 1;
    let unlocked = rawUnlocked;
    let trueVictoryCelebrated = Boolean(parsed.trueVictoryCelebrated);

    if (savedVersion < CURRENT_ACHIEVEMENTS_SAVE_VERSION) {
      const revalidated: Record<string, number> = {};
      for (let pass = 0; pass < 3; pass++) {
        let validNonMetaCount = 0;
        for (let i = 0; i < ACHIEVEMENTS.length; i++) {
          const a = ACHIEVEMENTS[i];
          if (!a.isTrueVictory && revalidated[a.id] !== undefined) {
            validNonMetaCount += 1;
          }
        }
        let added = 0;
        for (let i = 0; i < ACHIEVEMENTS.length; i++) {
          const a = ACHIEVEMENTS[i];
          if (revalidated[a.id] !== undefined) continue;
          const prevTs = rawUnlocked[a.id];
          if (prevTs !== undefined && a.check(mergedStats, validNonMetaCount)) {
            revalidated[a.id] = prevTs;
            added += 1;
            if (!a.isTrueVictory) validNonMetaCount += 1;
          }
        }
        if (added === 0) break;
      }
      unlocked = revalidated;
      if (unlocked.true_victory_100 === undefined) {
        trueVictoryCelebrated = false;
      }
      const migrated: AchievementSaveState = {
        version: CURRENT_ACHIEVEMENTS_SAVE_VERSION,
        stats: mergedStats,
        unlocked,
        trueVictoryCelebrated,
      };
      try {
        localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(migrated));
      } catch {
        // Ignore storage quota errors
      }
      return migrated;
    }

    const loaded: AchievementSaveState = {
      version: CURRENT_ACHIEVEMENTS_SAVE_VERSION,
      stats: mergedStats,
      unlocked,
      trueVictoryCelebrated,
    };
    const retro = evaluateAchievementUnlocks(loaded);
    if (retro.newlyUnlocked.length > 0) {
      try {
        localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(retro.nextSave));
      } catch {
        // Ignore storage quota errors
      }
      return retro.nextSave;
    }
    return loaded;
  } catch {
    return createEmptyAchievementSave();
  }
}

export function saveAchievementSave(state: AchievementSaveState) {
  try {
    localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAchievementSave(): AchievementSaveState {
  try {
    localStorage.removeItem(ACHIEVEMENTS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createEmptyAchievementSave();
}

export function evaluateAchievementUnlocks(
  save: AchievementSaveState,
  nowMs: number = Date.now()
): {
  nextSave: AchievementSaveState;
  newlyUnlocked: AchievementDef[];
  triggeredTrueVictory: boolean;
} {
  const unlocked = { ...save.unlocked };
  const newlyUnlocked: AchievementDef[] = [];

  for (let pass = 0; pass < 3; pass++) {
    let unlockedNonMetaCount = 0;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      if (!a.isTrueVictory && unlocked[a.id] !== undefined) {
        unlockedNonMetaCount += 1;
      }
    }

    let addedThisPass = 0;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      if (unlocked[a.id] !== undefined) continue;
      if (a.check(save.stats, unlockedNonMetaCount)) {
        unlocked[a.id] = nowMs;
        newlyUnlocked.push(a);
        addedThisPass += 1;
        if (!a.isTrueVictory) {
          unlockedNonMetaCount += 1;
        }
      }
    }
    if (addedThisPass === 0) break;
  }

  if (newlyUnlocked.length === 0) {
    return { nextSave: save, newlyUnlocked: [], triggeredTrueVictory: false };
  }

  const triggeredTrueVictory = newlyUnlocked.some((a) => a.isTrueVictory);
  return {
    nextSave: {
      ...save,
      unlocked,
    },
    newlyUnlocked,
    triggeredTrueVictory,
  };
}
