import {
  BossDef,
  CoreSymbolId,
  DeathwatchDeadlineFlags,
  DeathwatchPermBonuses,
  DeathwatchQuestInstance,
  DeathwatchQuestKind,
  DeathwatchQuestTier,
  DeathwatchReward,
  DeathwatchState,
  PatternId,
  SpinResult,
} from '../types/game';
import { SYMBOLS } from './symbols';

export interface DeathwatchEligibilityContext {
  deadline: number;
  roundsUsed: number;
  fourHorsemenActive: boolean;
  activeBoss: BossDef | null;
  hasRedButtonCharm: boolean;
  redButtonSealed: boolean;
  sixShieldLocked: boolean;
  contrabandBossBreaker: boolean;
  hp: number;
}

export interface DeathwatchQuestDef {
  id: string;
  tier: DeathwatchQuestTier;
  name: string;
  kind: DeathwatchQuestKind;
  canBoostProgress: boolean;
  inRoundOnly?: boolean;
  getTarget: (phase: 0 | 1 | 2) => number;
  getDescription: (phase: 0 | 1 | 2) => string;
  isEligible: (ctx: DeathwatchEligibilityContext) => boolean;
  forbidsPack7?: boolean;
  forbidsRedButton?: boolean;
  maxRedButtonUses?: number;
  forbidsReroll?: boolean;
  maxRerolls?: number;
  forbidsXpBuy?: boolean;
  forbidsSellOrConsume?: boolean;
  forbidsHealOrShieldBuy?: boolean;
  forbidsBossBreaker?: boolean;
  forbidsEmergency?: boolean;
}

const FRUIT_IDS: CoreSymbolId[] = ['lemon', 'cherry', 'clover'];
const RELIC_IDS: CoreSymbolId[] = ['bell', 'diamond', 'chest', 'seven'];
const ADV_SHAPE_IDS: Set<PatternId> = new Set(['v_shape', 'inv_v', 'zig', 'zag', 'hor_xl']);
const GRAND_PATTERN_IDS: Set<PatternId> = new Set([
  'cross',
  'wings',
  'eye',
  'frame',
  'jackpot',
  'l_grand',
]);
const LOCK_DEFIANCE_IDS: Set<PatternId> = new Set(['hor_xl', 'cross', 'wings', 'eye']);
const BOSS_LOCK_MODIFIERS = new Set([
  'lock_cells',
  'row_lock',
  'col_lock',
  'moving_chains',
  'eclipse_sovereign',
]);

export function getDeathwatchPhase(deadline: number): 0 | 1 | 2 {
  if (deadline <= 9) return 0;
  if (deadline <= 25) return 1;
  return 2;
}

export function createEmptyDeathwatchDeadlineFlags(): DeathwatchDeadlineFlags {
  return {
    usedPack7: false,
    usedEmergency: false,
    redButtonUsesInDeadline: 0,
    rerollsInDeadline: 0,
    xpBuysInDeadline: 0,
    boughtNonConsumable: false,
    boughtConsumable: false,
    boughtHealOrShield: false,
    soldCharm: false,
    hpLostInDeadline: 0,
    maxWinStreakInDeadline: 0,
    currentWinStreak: 0,
    maxDryStreakInDeadline: 0,
    currentDryStreak: 0,
    doubleMatchStreak: 0,
    enteredRound3BelowHalfDebt: false,
    hitTriggered666InDeadline: false,
    hitBossLockDefiancePattern: false,
    usedBossBreaker: false,
    round1EarnRatio: 0,
    roundWins: 0,
    roundFruitMatches: 0,
    roundHor4Matches: 0,
    roundRelicMatches: 0,
    roundGrandMatches: 0,
    roundSixesSeen: 0,
    roundFortressHits: 0,
    roundTerrorHits: 0,
    deadlineFortressHits: 0,
    deadlineExterminatusHits: 0,
    deadlineRelicExterminatusHit: false,
  };
}

export function createEmptyDeathwatchPermBonuses(): DeathwatchPermBonuses {
  return {
    symMult: 0,
    patMult: 0,
    luck: 0,
    finalMultBonus: 0,
    bigPatternFlat: 0,
    symbolValueAdds: {},
    maxHp: 0,
    shieldPerDeadline: 0,
    extraSlots: 0,
    extraSpins: 0,
    extraRedCharges: 0,
  };
}

export function createEmptyDeathwatchState(): DeathwatchState {
  return {
    offeredQuests: [],
    activeQuests: [],
    recentQuestIds: [],
    rerollsLeft: 0,
    permBonuses: createEmptyDeathwatchPermBonuses(),
    completedCount: 0,
    completedHighTierCount: 0,
    tempFinalBonus: 0,
    subQuestOffered: false,
    subQuestClaimed: false,
    deadlineRolledFor: 0,
    deadlineFlags: createEmptyDeathwatchDeadlineFlags(),
  };
}

export function normalizeDeathwatchState(raw?: Partial<DeathwatchState> | null): DeathwatchState {
  const base = createEmptyDeathwatchState();
  if (!raw) return base;
  return {
    offeredQuests: Array.isArray(raw.offeredQuests) ? raw.offeredQuests : [],
    activeQuests: Array.isArray(raw.activeQuests) ? raw.activeQuests : [],
    recentQuestIds: Array.isArray(raw.recentQuestIds) ? raw.recentQuestIds.slice(-8) : [],
    rerollsLeft: typeof raw.rerollsLeft === 'number' ? raw.rerollsLeft : 0,
    permBonuses: {
      ...base.permBonuses,
      ...(raw.permBonuses ?? {}),
      symbolValueAdds: { ...(raw.permBonuses?.symbolValueAdds ?? {}) },
    },
    completedCount: typeof raw.completedCount === 'number' ? raw.completedCount : 0,
    completedHighTierCount:
      typeof raw.completedHighTierCount === 'number' ? raw.completedHighTierCount : 0,
    tempFinalBonus: typeof raw.tempFinalBonus === 'number' ? raw.tempFinalBonus : 0,
    subQuestOffered: Boolean(raw.subQuestOffered),
    subQuestClaimed: Boolean(raw.subQuestClaimed),
    deadlineRolledFor: typeof raw.deadlineRolledFor === 'number' ? raw.deadlineRolledFor : 0,
    deadlineFlags: {
      ...base.deadlineFlags,
      ...(raw.deadlineFlags ?? {}),
    },
  };
}

export function formatDeathwatchReward(reward: DeathwatchReward, scale = 1): string {
  const s = Math.max(1, scale);
  const r2 = (v: number) => Math.round(v * s * 100) / 100;
  const rInt = (v: number) => Math.max(1, Math.round(v * s));
  switch (reward.kind) {
    case 'sym_pat':
      return `+${r2(reward.symMult ?? 0).toFixed(2)}× KH · +${r2(reward.patMult ?? 0).toFixed(2)}× ĐH (vĩnh viễn)`;
    case 'luck':
      return `+${rInt(reward.luck ?? 0)} Phúc Đức (vĩnh viễn)`;
    case 'sym_val_fruit':
    case 'sym_val_relic': {
      const symName = reward.targetSym ? SYMBOLS[reward.targetSym].shortName : 'Biểu tượng';
      return `+${rInt(reward.add ?? 1)} giá trị gốc ${symName} (vĩnh viễn)`;
    }
    case 'shield_per_cd':
      return `+${rInt(reward.shieldPerDeadline ?? 0)} Giáp mỗi Chiến Dịch (vĩnh viễn)`;
    case 'max_hp':
      return `+${rInt(reward.maxHp ?? 0)} Sinh Lực tối đa (vĩnh viễn)`;
    case 'tickets_now':
      return `+${reward.tickets ?? 3} Lệnh Ấn ngay lập tức`;
    case 'final_mult':
      return `+${Math.round((reward.finalMultBonus ?? 0) * s * 100)}% thưởng cuối (vĩnh viễn)`;
    case 'big_pattern_flat':
      return `+${r2(reward.bigPatternFlat ?? 1).toFixed(1)} giá trị mọi Đại Trận ≥5 ô (vĩnh viễn)`;
    case 'red_charge':
      return `+${reward.extraRedCharges ?? 1} lượt sạc Nút Khai Hỏa R (vĩnh viễn)`;
    case 'sym_pat_final':
      return `+${r2(reward.symMult ?? 0).toFixed(2)}× KH · +${r2(reward.patMult ?? 0).toFixed(2)}× ĐH · +${Math.round((reward.finalMultBonus ?? 0) * s * 100)}% cuối`;
    case 'luck_hp':
      return `+${rInt(reward.luck ?? 0)} Phúc Đức · +${rInt(reward.maxHp ?? 0)} SL tối đa (vĩnh viễn)`;
    case 'extra_slot':
      return `+${reward.extraSlots ?? 1} Ô Thánh Tích (vĩnh viễn)`;
    case 'extra_spin':
      return `+${reward.extraSpins ?? 1} Lượt Quay mỗi Đợt (vĩnh viễn)`;
    default:
      return reward.label;
  }
}

export function rollRewardForTier(
  tier: DeathwatchQuestTier,
  permBonuses: DeathwatchPermBonuses,
): DeathwatchReward {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  if (tier === 1) {
    const fruitSym = pick(FRUIT_IDS);
    const pool: DeathwatchReward[] = [
      { kind: 'sym_pat', symMult: 0.30, patMult: 0.25, label: '' },
      { kind: 'luck', luck: 3, label: '' },
      { kind: 'sym_val_fruit', add: 1, targetSym: fruitSym, label: '' },
      { kind: 'shield_per_cd', shieldPerDeadline: 2, label: '' },
    ];
    const chosen = pick(pool);
    return { ...chosen, label: formatDeathwatchReward(chosen, 1) };
  }

  if (tier === 2) {
    const relicSym = pick(RELIC_IDS);
    const pool: DeathwatchReward[] = [
      { kind: 'sym_pat', symMult: 0.80, patMult: 0.65, label: '' },
      { kind: 'luck', luck: 6, label: '' },
      { kind: 'sym_val_relic', add: 2, targetSym: relicSym, label: '' },
      { kind: 'max_hp', maxHp: 10, label: '' },
      { kind: 'tickets_now', tickets: 3, label: '' },
    ];
    const chosen = pick(pool);
    return { ...chosen, label: formatDeathwatchReward(chosen, 1) };
  }

  if (tier === 3) {
    const pool: DeathwatchReward[] = [
      { kind: 'sym_pat', symMult: 2.00, patMult: 1.60, label: '' },
      { kind: 'luck', luck: 12, label: '' },
      { kind: 'final_mult', finalMultBonus: 0.06, label: '' },
      { kind: 'big_pattern_flat', bigPatternFlat: 1.0, label: '' },
    ];
    if (permBonuses.extraRedCharges < 2) {
      pool.push({ kind: 'red_charge', extraRedCharges: 1, label: '' });
    }
    const chosen = pick(pool);
    return { ...chosen, label: formatDeathwatchReward(chosen, 1) };
  }

  // Tier 4
  const pool: DeathwatchReward[] = [
    { kind: 'sym_pat_final', symMult: 4.50, patMult: 3.60, finalMultBonus: 0.18, label: '' },
    { kind: 'luck_hp', luck: 25, maxHp: 15, label: '' },
  ];
  if (permBonuses.extraSlots < 1) {
    pool.push({ kind: 'extra_slot', extraSlots: 1, label: '' });
  }
  if (permBonuses.extraSpins < 1) {
    pool.push({ kind: 'extra_spin', extraSpins: 1, label: '' });
  }
  const chosen = pick(pool);
  return { ...chosen, label: formatDeathwatchReward(chosen, 1) };
}

export function applyQuestReward(
  permBonuses: DeathwatchPermBonuses,
  reward: DeathwatchReward,
  rewardScale: number,
): {
  nextPermBonuses: DeathwatchPermBonuses;
  immediateTickets: number;
  immediateMaxHpGain: number;
  summary: string;
} {
  const s = Math.max(1, rewardScale);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const next: DeathwatchPermBonuses = {
    ...permBonuses,
    symbolValueAdds: { ...permBonuses.symbolValueAdds },
  };
  let immediateTickets = 0;
  let immediateMaxHpGain = 0;

  switch (reward.kind) {
    case 'sym_pat':
      next.symMult = r2(next.symMult + (reward.symMult ?? 0) * s);
      next.patMult = r2(next.patMult + (reward.patMult ?? 0) * s);
      break;
    case 'luck':
      next.luck += Math.max(1, Math.round((reward.luck ?? 0) * s));
      break;
    case 'sym_val_fruit':
    case 'sym_val_relic':
      if (reward.targetSym) {
        const gain = Math.max(1, Math.round((reward.add ?? 1) * s));
        next.symbolValueAdds[reward.targetSym] =
          (next.symbolValueAdds[reward.targetSym] ?? 0) + gain;
      }
      break;
    case 'shield_per_cd':
      next.shieldPerDeadline += Math.max(1, Math.round((reward.shieldPerDeadline ?? 0) * s));
      break;
    case 'max_hp': {
      const gain = Math.max(1, Math.round((reward.maxHp ?? 0) * s));
      next.maxHp += gain;
      immediateMaxHpGain = gain;
      break;
    }
    case 'tickets_now':
      immediateTickets = reward.tickets ?? 3;
      break;
    case 'final_mult':
      next.finalMultBonus = r2(next.finalMultBonus + (reward.finalMultBonus ?? 0) * s);
      break;
    case 'big_pattern_flat':
      next.bigPatternFlat = r2(next.bigPatternFlat + (reward.bigPatternFlat ?? 1) * s);
      break;
    case 'red_charge':
      // Never scaled by rewardScale
      next.extraRedCharges = Math.min(2, next.extraRedCharges + (reward.extraRedCharges ?? 1));
      break;
    case 'sym_pat_final':
      next.symMult = r2(next.symMult + (reward.symMult ?? 0) * s);
      next.patMult = r2(next.patMult + (reward.patMult ?? 0) * s);
      next.finalMultBonus = r2(next.finalMultBonus + (reward.finalMultBonus ?? 0) * s);
      break;
    case 'luck_hp': {
      next.luck += Math.max(1, Math.round((reward.luck ?? 0) * s));
      const gain = Math.max(1, Math.round((reward.maxHp ?? 0) * s));
      next.maxHp += gain;
      immediateMaxHpGain = gain;
      break;
    }
    case 'extra_slot':
      // Never scaled by rewardScale
      next.extraSlots = Math.min(1, next.extraSlots + (reward.extraSlots ?? 1));
      break;
    case 'extra_spin':
      // Never scaled by rewardScale
      next.extraSpins = Math.min(1, next.extraSpins + (reward.extraSpins ?? 1));
      break;
  }

  return {
    nextPermBonuses: next,
    immediateTickets,
    immediateMaxHpGain,
    summary: formatDeathwatchReward(reward, s),
  };
}

export function getQuestPenaltyHp(
  tier: DeathwatchQuestTier,
  deathwatchTier: number,
  penaltyReduction: number,
  penaltyImmunity: boolean,
): number {
  if (penaltyImmunity || deathwatchTier >= 4) return 0;
  // Tier 3 = mốc (4): 4 / 7 / 11 / 16
  // Tier 1-2 = mốc (2)-(3): 5 / 9 / 14 / 20
  const baseTable: Record<DeathwatchQuestTier, number> =
    deathwatchTier === 3
      ? { 1: 4, 2: 7, 3: 11, 4: 16 }
      : { 1: 5, 2: 9, 3: 14, 4: 20 };
  return Math.max(0, baseTable[tier] - Math.max(0, penaltyReduction));
}

export const DEATHWATCH_TIER_META: Record<
  DeathwatchQuestTier,
  {
    roman: string;
    label: string;
    accentHex: string;
    borderClass: string;
    badgeClass: string;
    bgClass: string;
  }
> = {
  1: {
    roman: 'I',
    label: 'Bậc I · Trinh Sát',
    accentHex: '#34D399',
    borderClass: 'border-emerald-400/70 hover:border-emerald-300',
    badgeClass: 'border-emerald-400/50 bg-emerald-950/70 text-emerald-200',
    bgClass: 'from-emerald-950/55 via-[#131715] to-[#0C0F0D]',
  },
  2: {
    roman: 'II',
    label: 'Bậc II · Đột Kích',
    accentHex: '#38BDF8',
    borderClass: 'border-sky-400/70 hover:border-sky-300',
    badgeClass: 'border-sky-400/50 bg-sky-950/70 text-sky-200',
    bgClass: 'from-sky-950/55 via-[#12161B] to-[#0B0E12]',
  },
  3: {
    roman: 'III',
    label: 'Bậc III · Thanh Trừng',
    accentHex: '#C084FC',
    borderClass: 'border-purple-400/75 hover:border-purple-300',
    badgeClass: 'border-purple-400/55 bg-purple-950/70 text-purple-200',
    bgClass: 'from-purple-950/55 via-[#18121E] to-[#0E0B12]',
  },
  4: {
    roman: 'IV',
    label: 'Bậc IV · Diệt Tuyệt',
    accentHex: '#FB7185',
    borderClass: 'border-rose-500/85 hover:border-rose-300',
    badgeClass: 'border-rose-400/65 bg-rose-950/80 text-rose-200',
    bgClass: 'from-rose-950/65 via-[#1F1013] to-[#120A0C]',
  },
};

export const DEATHWATCH_QUEST_DEFS: DeathwatchQuestDef[] = [
  // ===================== TIER I — TRINH SÁT (10) =====================
  {
    id: 'dw_t1_wins_in_round',
    tier: 1,
    name: 'Khai Hỏa Chuẩn Mực',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: true,
    getTarget: (p) => [6, 6, 7][p],
    getDescription: (p) => `Trúng ${[6, 6, 7][p]} lượt có đội hình trong cùng 1 Đợt.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t1_vert_diag',
    tier: 1,
    name: 'Xuyên Tuyến Hàng Dọc',
    kind: 'counter',
    canBoostProgress: true,
    getTarget: (p) => [3, 4, 5][p],
    getDescription: (p) => `Trúng ${[3, 4, 5][p]} lần đội hình VERT-3 hoặc DIAG-3 trong Chiến Dịch.`,
    isEligible: (ctx) =>
      !ctx.fourHorsemenActive && ctx.activeBoss?.modifierType !== 'disable_basic_patterns',
  },
  {
    id: 'dw_t1_no_red_btn',
    tier: 1,
    name: 'Kiềm Chế Hỏa Lực',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsRedButton: true,
    getTarget: () => 1,
    getDescription: () => 'Hoàn thành Chiến Dịch mà không bấm Nút Khai Hỏa (R).',
    isEligible: (ctx) => ctx.hasRedButtonCharm && !ctx.redButtonSealed,
  },
  {
    id: 'dw_t1_max_1_reroll',
    tier: 1,
    name: 'Kỷ Luật Ngân Sách',
    kind: 'restriction',
    canBoostProgress: false,
    maxRerolls: 1,
    getTarget: () => 1,
    getDescription: () => 'Hoàn thành Chiến Dịch với tối đa 1 lần Đổi Quân Nhu (D).',
    isEligible: () => true,
  },
  {
    id: 'dw_t1_pack3_only',
    tier: 1,
    name: 'Tác Chiến Tiết Kiệm',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsPack7: true,
    getTarget: () => 1,
    getDescription: () => 'Hoàn thành Chiến Dịch chỉ mua gói [3] (không mua gói [7]).',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t1_fruit_in_round',
    tier: 1,
    name: 'Chuyên Biệt Quân Nhu',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: true,
    getTarget: (p) => [6, 7, 9][p],
    getDescription: (p) => `Trúng ${[6, 7, 9][p]} đội hình Quân Nhu trong cùng 1 Đợt.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t1_win_streak',
    tier: 1,
    name: 'Nhịp Thắng Đều Đặn',
    kind: 'counter',
    canBoostProgress: true,
    getTarget: (p) => [3, 4, 5][p],
    getDescription: (p) => `Đạt chuỗi ${[3, 4, 5][p]} lượt quay trúng liên tiếp.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t1_no_sell_consume',
    tier: 1,
    name: 'Giữ Vững Đội Ngũ',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsSellOrConsume: true,
    getTarget: () => 1,
    getDescription: () => 'Hoàn thành Chiến Dịch không bán Thánh Tích và không mua vật phẩm tiêu hao.',
    isEligible: () => true,
  },
  {
    id: 'dw_t1_r1_45pct',
    tier: 1,
    name: 'Thưởng Nóng Đợt Đầu',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 45,
    getDescription: () => 'Đạt ≥ 45% mục tiêu cống nạp ngay trong Đợt 1.',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t1_hor4_in_round',
    tier: 1,
    name: 'Truy Quét Cận Chiến',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: true,
    getTarget: (p) => [4, 6, 9][p],
    getDescription: (p) => `Trúng ${[4, 6, 9][p]} đội hình ≥ 4 ô trong cùng 1 Đợt.`,
    isEligible: () => true,
  },

  // ===================== TIER II — ĐỘT KÍCH (10) =====================
  {
    id: 'dw_t2_multi_hit',
    tier: 2,
    name: 'Hỏa Lực Áp Đảo',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: (p) => [3, 3, 4][p],
    getDescription: (p) => `Có 1 lượt quay trúng đồng thời ≥ ${[3, 3, 4][p]} đội hình.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t2_early_low_r',
    tier: 2,
    name: 'Đột Kích Hai Đợt',
    kind: 'payoff',
    canBoostProgress: false,
    maxRedButtonUses: 1,
    getTarget: () => 1,
    getDescription: () => 'Nộp cống nạp xong ở Đợt 1–2 và dùng ≤ 1 lần Nút Khai Hỏa (R).',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t2_relic_burst',
    tier: 2,
    name: 'Săn Lùng Thánh Vật',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: true,
    getTarget: (p) => [5, 6, 8][p],
    getDescription: (p) =>
      p === 2
        ? 'Trúng 8 đội hình Thánh Vật ≥ 4 ô trong cùng 1 Đợt.'
        : `Trúng ${[5, 6, 8][p]} đội hình Thánh Vật trong cùng 1 Đợt.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t2_adv_shapes',
    tier: 2,
    name: 'Cận Vệ Chính Xác',
    kind: 'counter',
    canBoostProgress: true,
    getTarget: (p) => [2, 4, 6][p],
    getDescription: (p) =>
      `Trúng ${[2, 4, 6][p]} lần SPEAR-V / BASTION / ZIG / ZAG / HOR-5 trong Chiến Dịch.`,
    isEligible: (ctx) => !ctx.fourHorsemenActive,
  },
  {
    id: 'dw_t2_blood_no_heal',
    tier: 2,
    name: 'Máu Lạnh Thanh Trừng',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsHealOrShieldBuy: true,
    getTarget: () => 10,
    getDescription: () =>
      'Không mua hồi SL/Giáp trong Chiến Dịch và chịu mất/hiến ≥ 10 SL trước khi nộp cống.',
    isEligible: (ctx) => ctx.hp > 20,
  },
  {
    id: 'dw_t2_tight_payoff',
    tier: 2,
    name: 'Chính Xác Từng Đồng',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () => 'Nộp cống nạp sao cho lượng Throne dư ≤ 15% mục tiêu cống nạp.',
    isEligible: () => true,
  },
  {
    id: 'dw_t2_single_40pct',
    tier: 2,
    name: 'Khai Thác Lỗ Hổng',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: (p) => [40, 50, 55][p],
    getDescription: (p) => `1 lượt quay đơn lẻ đạt ≥ ${[40, 50, 55][p]}% mục tiêu cống nạp.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t2_dry_comeback',
    tier: 2,
    name: 'Nhẫn Nhịn Chờ Thời',
    kind: 'payoff',
    canBoostProgress: false,
    forbidsEmergency: true,
    getTarget: () => 3,
    getDescription: () =>
      'Dính chuỗi ≥ 3 lượt trượt liên tiếp rồi vẫn nộp đủ thuế (không dùng Quân Nhu Khẩn Cấp).',
    isEligible: () => true,
  },
  {
    id: 'dw_t2_double_streak',
    tier: 2,
    name: 'Đột Kích Liên Hoàn',
    kind: 'counter',
    canBoostProgress: true,
    getTarget: () => 2,
    getDescription: () => '2 lượt quay liên tiếp mỗi lượt trúng ≥ 2 đội hình.',
    isEligible: () => true,
  },
  {
    id: 'dw_t2_r3_comeback',
    tier: 2,
    name: 'Chiến Tích Đợt Cuối',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () => 'Bước vào Đợt 3 khi < 50% mục tiêu cống nạp và vẫn nộp đủ 100%.',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },

  // ===================== TIER III — THANH TRỪNG (10) =====================
  {
    id: 'dw_t3_grand_round',
    tier: 3,
    name: 'Mưa Đại Trận Pháp',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: true,
    getTarget: (p) => [3, 3, 5][p],
    getDescription: (p) =>
      `Trúng ${[3, 3, 5][p]} Đại Trận (CRUX / AQUILA / TERROR / FORTRESS / EXTERMINATUS / L-5) trong 1 Đợt.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t3_r1_pack3',
    tier: 3,
    name: 'Độc Tôn Đợt 1',
    kind: 'payoff',
    canBoostProgress: false,
    forbidsPack7: true,
    getTarget: () => 1,
    getDescription: () => 'Đạt 100% cống nạp ngay sau Đợt 1 và không mua gói [7].',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t3_aquila_grand',
    tier: 3,
    name: 'Thợ Săn Hoàng Kim',
    kind: 'counter',
    canBoostProgress: true,
    getTarget: (p) => [1, 2, 2][p],
    getDescription: (p) =>
      `Trúng ${[1, 2, 2][p]} Đại Trận (≥ 5 ô) bằng Đại Bàng Aquila hoặc Lõi Plasma.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t3_six_in_round',
    tier: 3,
    name: 'Sống Sót Hố Đen',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: true,
    getTarget: () => 3,
    getDescription: () => 'Chịu hoặc chặn ≥ 3 ô Ngôi Sao Hỗn Mang trong cùng 1 Đợt.',
    isEligible: (ctx) => ctx.deadline >= 10 && !ctx.sixShieldLocked,
  },
  {
    id: 'dw_t3_ascetic',
    tier: 3,
    name: 'Tĩnh Lặng Như Cái Chết',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsReroll: true,
    forbidsRedButton: true,
    forbidsXpBuy: true,
    getTarget: () => 1,
    getDescription: () => 'Hoàn thành Chiến Dịch không Đổi (D), không Nút R và không mua XP (F).',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t3_single_75pct',
    tier: 3,
    name: 'Cú Nổ Độc Nhất',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: () => 75,
    getDescription: () => '1 lượt quay duy nhất đạt ≥ 75% mục tiêu cống nạp.',
    isEligible: () => true,
  },
  {
    id: 'dw_t3_boss_r1',
    tier: 3,
    name: 'Sát Phạt Trùm',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () => 'Hạ Trùm Chiến Dịch ngay sau Đợt 1.',
    isEligible: (ctx) => Boolean(ctx.activeBoss) && ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t3_low_hp_clear',
    tier: 3,
    name: 'Chênh Lệch Sinh Tử',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () => 'Nộp cống nạp khi Sinh Lực hiện tại ≤ 40% tối đa.',
    isEligible: () => true,
  },
  {
    id: 'dw_t3_geo_combo',
    tier: 3,
    name: 'Bậc Thầy Hình Học',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: (p) => [4, 4, 6][p],
    getDescription: (p) =>
      `1 lượt quay trúng ít nhất 1 đội ≥ 5 ô VÀ tổng số đội trúng ≥ ${[4, 4, 6][p]}.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t3_lock_defiance',
    tier: 3,
    name: 'Thanh Tẩy Toàn Diện',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsBossBreaker: true,
    getTarget: () => 1,
    getDescription: () =>
      'Hạ Trùm khóa ô có trúng ≥ 1 HOR-5 / CRUX / AQUILA / TERROR mà không dùng Hủy Xiềng.',
    isEligible: (ctx) =>
      Boolean(ctx.activeBoss && BOSS_LOCK_MODIFIERS.has(ctx.activeBoss.modifierType)) &&
      !ctx.contrabandBossBreaker,
  },

  // ===================== TIER IV — DIỆT TUYỆT (10) =====================
  {
    id: 'dw_t4_exterminatus',
    tier: 4,
    name: 'Án Tử Exterminatus',
    kind: 'counter',
    canBoostProgress: false,
    getTarget: (p) => (p === 2 ? 2 : 1),
    getDescription: (p) =>
      p === 2
        ? 'Trúng 1 EXTERMINATUS bằng Thánh Vật HOẶC trúng 2 lần EXTERMINATUS trong CD.'
        : 'Trúng 1 lần EXTERMINATUS toàn bảng 15 ô.',
    isEligible: () => true,
  },
  {
    id: 'dw_t4_fortress_terror',
    tier: 4,
    name: 'Mắt Bão Kinh Hoàng',
    kind: 'counter',
    canBoostProgress: true,
    inRoundOnly: false,
    getTarget: () => 2,
    getDescription: (p) =>
      p === 2
        ? 'Trúng 2 lần FORTRESS trong suốt Chiến Dịch.'
        : 'Trúng 1 FORTRESS hoặc 2 TERROR trong cùng 1 Đợt.',
    isEligible: (ctx) => !ctx.fourHorsemenActive,
  },
  {
    id: 'dw_t4_one_spin_boss',
    tier: 4,
    name: 'Một Phát Định Giang Sơn',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: () => 100,
    getDescription: () => 'Đạt ≥ 100% cống nạp Trùm chỉ trong đúng 1 lượt quay duy nhất.',
    isEligible: (ctx) => Boolean(ctx.activeBoss),
  },
  {
    id: 'dw_t4_flawless_boss',
    tier: 4,
    name: 'Thánh Chiến Không Vết Xước',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () =>
      'Hạ Trùm (CD 10+) với 0 sát thương SL nhận vào (kể cả mua đồ SL/R) & nộp ở Đợt 1–2.',
    isEligible: (ctx) => Boolean(ctx.activeBoss) && ctx.deadline >= 10 && ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t4_survive_666_early',
    tier: 4,
    name: 'Khắc Chế 3 Ngôi Sao',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () => 'Đối mặt đủ lời nguyền 3 Ngôi Sao & vẫn nộp cống sớm ở Đợt 1–2.',
    isEligible: (ctx) => ctx.deadline >= 10 && ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t4_storm_hits',
    tier: 4,
    name: 'Cơn Bão Toàn Bảng',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: (p) => [6, 6, 8][p],
    getDescription: (p) => `1 lượt quay trúng đồng thời ≥ ${[6, 6, 8][p]} đội hình.`,
    isEligible: () => true,
  },
  {
    id: 'dw_t4_brink_death',
    tier: 4,
    name: 'Tử Thần Một Giọt',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 1,
    getDescription: () => 'Nộp cống nạp (CD 10+) khi Sinh Lực hiện tại ≤ 20% tối đa (hoặc ≤ 15 SL).',
    isEligible: (ctx) => ctx.deadline >= 10,
  },
  {
    id: 'dw_t4_minimalist_hell',
    tier: 4,
    name: 'Lệnh Trừng Phạt Tối Giản',
    kind: 'restriction',
    canBoostProgress: false,
    forbidsPack7: true,
    forbidsRedButton: true,
    forbidsReroll: true,
    getTarget: () => 1,
    getDescription: () => 'Chỉ gói [3], không Nút R, không Đổi (D) và nộp xong ở Đợt 1–2.',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
  {
    id: 'dw_t4_triple_grand',
    tier: 4,
    name: 'Ba Lượt Đại Bàng',
    kind: 'single_spin',
    canBoostProgress: false,
    getTarget: (p) => [2, 3, 3][p],
    getDescription: (p) =>
      `1 lượt nổ EXTERMINATUS bằng Aquila HOẶC trúng ≥ ${[2, 3, 3][p]} Đại Trận (≥ 5 ô).`,
    isEligible: () => true,
  },
  {
    id: 'dw_t4_double_debt_r1',
    tier: 4,
    name: 'Chiến Tích Vượt Trần',
    kind: 'payoff',
    canBoostProgress: false,
    getTarget: () => 200,
    getDescription: () => 'Kiếm ≥ 200% mục tiêu cống nạp ngay trong Đợt 1.',
    isEligible: (ctx) => ctx.roundsUsed === 0,
  },
];

export const DEATHWATCH_QUEST_MAP: Record<string, DeathwatchQuestDef> = Object.fromEntries(
  DEATHWATCH_QUEST_DEFS.map((q) => [q.id, q]),
);

export function isQuestEligible(
  def: DeathwatchQuestDef,
  ctx: DeathwatchEligibilityContext,
): boolean {
  return def.isEligible(ctx);
}

let dwUidCounter = 1;

function instantiateQuest(
  def: DeathwatchQuestDef,
  phase: 0 | 1 | 2,
  permBonuses: DeathwatchPermBonuses,
): DeathwatchQuestInstance {
  const inRoundOnly =
    def.id === 'dw_t4_fortress_terror' ? phase < 2 : Boolean(def.inRoundOnly);
  return {
    uid: `dwq_${Date.now()}_${dwUidCounter++}`,
    questId: def.id,
    tier: def.tier,
    name: def.name,
    description: def.getDescription(phase),
    kind: def.kind,
    target: def.getTarget(phase),
    progress: 0,
    status: 'active',
    canBoostProgress: def.canBoostProgress,
    inRoundOnly,
    reward: rollRewardForTier(def.tier, permBonuses),
    forbidsPack7: def.forbidsPack7,
    forbidsRedButton: def.forbidsRedButton,
    maxRedButtonUses: def.maxRedButtonUses,
    forbidsReroll: def.forbidsReroll,
    maxRerolls: def.maxRerolls,
    forbidsXpBuy: def.forbidsXpBuy,
    forbidsSellOrConsume: def.forbidsSellOrConsume,
    forbidsHealOrShieldBuy: def.forbidsHealOrShieldBuy,
    forbidsBossBreaker: def.forbidsBossBreaker,
    forbidsEmergency: def.forbidsEmergency,
  };
}

export interface DeathwatchRollContext extends DeathwatchEligibilityContext {
  canTier4: boolean;
  permBonuses: DeathwatchPermBonuses;
  recentQuestIds: string[];
  excludeQuestIds?: string[];
}

export function rollDeathwatchOffers(ctx: DeathwatchRollContext): {
  offers: DeathwatchQuestInstance[];
  nextRecentIds: string[];
} {
  const phase = getDeathwatchPhase(ctx.deadline);
  const slotTiers: DeathwatchQuestTier[] = ctx.canTier4 ? [1, 2, 3, 4] : [1, 2, 2, 3];
  const pickedIds = new Set<string>(ctx.excludeQuestIds ?? []);
  const recentSet = new Set(ctx.recentQuestIds);
  const offers: DeathwatchQuestInstance[] = [];

  for (const tier of slotTiers) {
    const eligibleAll = DEATHWATCH_QUEST_DEFS.filter(
      (q) => q.tier === tier && isQuestEligible(q, ctx) && !pickedIds.has(q.id),
    );
    const freshPool = eligibleAll.filter((q) => !recentSet.has(q.id));
    const pool = freshPool.length > 0 ? freshPool : eligibleAll;
    const fallback =
      pool.length > 0
        ? pool
        : DEATHWATCH_QUEST_DEFS.filter((q) => q.tier === tier && !pickedIds.has(q.id));
    if (fallback.length === 0) continue;
    const chosen = fallback[Math.floor(Math.random() * fallback.length)];
    pickedIds.add(chosen.id);
    offers.push(instantiateQuest(chosen, phase, ctx.permBonuses));
  }

  const nextRecentIds = [...ctx.recentQuestIds, ...offers.map((o) => o.questId)].slice(-8);
  return { offers, nextRecentIds };
}

export function resetDeathwatchInRoundCounters(state: DeathwatchState): DeathwatchState {
  const flags: DeathwatchDeadlineFlags = {
    ...state.deadlineFlags,
    roundWins: 0,
    roundFruitMatches: 0,
    roundHor4Matches: 0,
    roundRelicMatches: 0,
    roundGrandMatches: 0,
    roundSixesSeen: 0,
    roundFortressHits: 0,
    roundTerrorHits: 0,
  };
  const activeQuests = state.activeQuests.map((q) =>
    q.status === 'active' && q.inRoundOnly ? { ...q, progress: 0 } : q,
  );
  return {
    ...state,
    deadlineFlags: flags,
    activeQuests,
  };
}

/**
 * Checks whether any active quest has already violated a strict restriction mid-deadline.
 * Violated quests are marked 'failed' immediately so the player sees clear feedback,
 * while HP penalty is applied once at deadline resolution (payoff / unpaid).
 */
export function evaluateDeathwatchRestrictions(
  activeQuests: DeathwatchQuestInstance[],
  flags: DeathwatchDeadlineFlags,
  roundsUsed: number,
): {
  nextActive: DeathwatchQuestInstance[];
  newlyFailed: DeathwatchQuestInstance[];
} {
  const newlyFailed: DeathwatchQuestInstance[] = [];
  const nextActive = activeQuests.map((q) => {
    if (q.status !== 'active') return q;
    let violated = false;
    switch (q.questId) {
      case 'dw_t1_no_red_btn':
        violated = flags.redButtonUsesInDeadline > 0;
        break;
      case 'dw_t1_max_1_reroll':
        violated = flags.rerollsInDeadline > 1;
        break;
      case 'dw_t1_pack3_only':
        violated = flags.usedPack7;
        break;
      case 'dw_t1_no_sell_consume':
        violated = flags.soldCharm || flags.boughtConsumable;
        break;
      case 'dw_t2_early_low_r':
        violated = flags.redButtonUsesInDeadline > 1 || roundsUsed > 2;
        break;
      case 'dw_t2_blood_no_heal':
        violated = flags.boughtHealOrShield;
        break;
      case 'dw_t2_dry_comeback':
        violated = flags.usedEmergency;
        break;
      case 'dw_t3_r1_pack3':
        violated = flags.usedPack7 || roundsUsed > 1;
        break;
      case 'dw_t3_ascetic':
        violated =
          flags.rerollsInDeadline > 0 ||
          flags.redButtonUsesInDeadline > 0 ||
          flags.xpBuysInDeadline > 0;
        break;
      case 'dw_t3_boss_r1':
        violated = roundsUsed > 1;
        break;
      case 'dw_t3_lock_defiance':
        violated = flags.usedBossBreaker;
        break;
      case 'dw_t4_flawless_boss':
        violated = flags.hpLostInDeadline > 0 || roundsUsed > 2;
        break;
      case 'dw_t4_survive_666_early':
        violated = roundsUsed > 2;
        break;
      case 'dw_t4_minimalist_hell':
        violated =
          flags.usedPack7 ||
          flags.redButtonUsesInDeadline > 0 ||
          flags.rerollsInDeadline > 0 ||
          roundsUsed > 2;
        break;
      case 'dw_t4_double_debt_r1':
      case 'dw_t1_r1_45pct':
        violated = roundsUsed > 1;
        break;
      default:
        break;
    }
    if (violated) {
      const failedQ: DeathwatchQuestInstance = { ...q, status: 'failed' };
      newlyFailed.push(failedQ);
      return failedQ;
    }
    return q;
  });
  return { nextActive, newlyFailed };
}

export interface DeathwatchSpinEvalInput {
  result: SpinResult;
  deadline: number;
  debt: number;
  roundsUsed: number;
  roundEarnedCoinsAfter: number;
  isBossDeadline: boolean;
}

export function evaluateDeathwatchSpin(
  state: DeathwatchState,
  input: DeathwatchSpinEvalInput,
): {
  nextState: DeathwatchState;
  newlyCompleted: DeathwatchQuestInstance[];
} {
  const { result, deadline, debt, roundsUsed, roundEarnedCoinsAfter, isBossDeadline } = input;
  const phase = getDeathwatchPhase(deadline);
  const matches = result.matches ?? [];
  const hasMatch = matches.length > 0;

  const flags: DeathwatchDeadlineFlags = { ...state.deadlineFlags };

  if (hasMatch) {
    flags.roundWins += 1;
    flags.currentWinStreak += 1;
    flags.maxWinStreakInDeadline = Math.max(flags.maxWinStreakInDeadline, flags.currentWinStreak);
    flags.currentDryStreak = 0;
  } else {
    flags.currentWinStreak = 0;
    flags.currentDryStreak += 1;
    flags.maxDryStreakInDeadline = Math.max(flags.maxDryStreakInDeadline, flags.currentDryStreak);
  }

  if (matches.length >= 2) {
    flags.doubleMatchStreak += 1;
  } else {
    flags.doubleMatchStreak = 0;
  }

  if (result.triggered666) {
    flags.hitTriggered666InDeadline = true;
  }
  const sixCountThisSpin = (result.sixCount ?? 0) + (result.sixesBlockedCount ?? 0);
  flags.roundSixesSeen += sixCountThisSpin;

  let vertDiagThisSpin = 0;
  let fruitThisSpin = 0;
  let hor4PlusThisSpin = 0;
  let relicThisSpin = 0;
  let advShapesThisSpin = 0;
  let grandThisSpin = 0;
  let aquilaPlasmaGrandThisSpin = 0;
  let fortressThisSpin = 0;
  let terrorThisSpin = 0;
  let has5PlusThisSpin = false;
  let grand5PlusCountThisSpin = 0;
  let aquilaExterminatusThisSpin = false;

  for (const m of matches) {
    const cellLen = m.cells.length;
    const isFruit = FRUIT_IDS.includes(m.symbolId);
    const isRelic = RELIC_IDS.includes(m.symbolId);

    if (m.patternId === 'vert' || m.patternId === 'diag') vertDiagThisSpin += 1;
    if (isFruit) fruitThisSpin += 1;
    if (cellLen >= 4) hor4PlusThisSpin += 1;
    if (isRelic && (phase < 2 || cellLen >= 4)) relicThisSpin += 1;
    if (ADV_SHAPE_IDS.has(m.patternId)) advShapesThisSpin += 1;
    if (GRAND_PATTERN_IDS.has(m.patternId)) grandThisSpin += 1;
    if (cellLen >= 5) {
      has5PlusThisSpin = true;
      if (GRAND_PATTERN_IDS.has(m.patternId)) {
        grand5PlusCountThisSpin += 1;
        if (m.symbolId === 'seven' || m.symbolId === 'diamond') {
          aquilaPlasmaGrandThisSpin += 1;
        }
      }
    }
    if (LOCK_DEFIANCE_IDS.has(m.patternId)) {
      flags.hitBossLockDefiancePattern = true;
    }
    if (m.patternId === 'frame') fortressThisSpin += 1;
    if (m.patternId === 'eye') terrorThisSpin += 1;
    if (m.patternId === 'jackpot') {
      flags.deadlineExterminatusHits += 1;
      if (isRelic) flags.deadlineRelicExterminatusHit = true;
      if (m.symbolId === 'seven') aquilaExterminatusThisSpin = true;
    }
  }

  flags.roundFruitMatches += fruitThisSpin;
  flags.roundHor4Matches += hor4PlusThisSpin;
  flags.roundRelicMatches += relicThisSpin;
  flags.roundGrandMatches += grandThisSpin;
  flags.roundFortressHits += fortressThisSpin;
  flags.roundTerrorHits += terrorThisSpin;
  flags.deadlineFortressHits += fortressThisSpin;

  if (roundsUsed === 1 && debt > 0) {
    flags.round1EarnRatio = Math.max(flags.round1EarnRatio, roundEarnedCoinsAfter / debt);
  }

  const spinPayoutPct = debt > 0 ? Math.floor((result.netPayout / debt) * 100) : 0;

  const newlyCompleted: DeathwatchQuestInstance[] = [];

  const nextActive = state.activeQuests.map((q) => {
    if (q.status !== 'active') return q;
    let progress = q.progress;
    let done = false;

    switch (q.questId) {
      case 'dw_t1_wins_in_round':
        progress = Math.min(q.target, hasMatch ? q.progress + 1 : q.progress);
        done = progress >= q.target;
        break;
      case 'dw_t1_vert_diag':
        progress = Math.min(q.target, q.progress + vertDiagThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t1_fruit_in_round':
        progress = Math.min(q.target, q.progress + fruitThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t1_win_streak':
        progress = Math.min(q.target, Math.max(q.progress, flags.currentWinStreak));
        done = progress >= q.target;
        break;
      case 'dw_t1_r1_45pct':
        if (roundsUsed === 1 && debt > 0) {
          progress = Math.min(q.target, Math.floor((roundEarnedCoinsAfter / debt) * 100));
          done = roundEarnedCoinsAfter >= debt * 0.45;
        }
        break;
      case 'dw_t1_hor4_in_round':
        progress = Math.min(q.target, q.progress + hor4PlusThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t2_multi_hit':
        progress = Math.min(q.target, Math.max(q.progress, matches.length));
        done = matches.length >= q.target;
        break;
      case 'dw_t2_relic_burst':
        progress = Math.min(q.target, q.progress + relicThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t2_adv_shapes':
        progress = Math.min(q.target, q.progress + advShapesThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t2_blood_no_heal':
        progress = Math.min(q.target, flags.hpLostInDeadline);
        break;
      case 'dw_t2_single_40pct':
        progress = Math.min(q.target, Math.max(q.progress, spinPayoutPct));
        done = debt > 0 && result.netPayout >= debt * (q.target / 100);
        break;
      case 'dw_t2_dry_comeback':
        progress = Math.min(q.target, Math.max(q.progress, flags.maxDryStreakInDeadline));
        break;
      case 'dw_t2_double_streak':
        progress = Math.min(q.target, Math.max(q.progress, flags.doubleMatchStreak));
        done = progress >= q.target;
        break;
      case 'dw_t3_grand_round':
        progress = Math.min(q.target, q.progress + grandThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t3_aquila_grand':
        progress = Math.min(q.target, q.progress + aquilaPlasmaGrandThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t3_six_in_round':
        progress = Math.min(q.target, q.progress + sixCountThisSpin);
        done = progress >= q.target;
        break;
      case 'dw_t3_single_75pct':
        progress = Math.min(q.target, Math.max(q.progress, spinPayoutPct));
        done = debt > 0 && result.netPayout >= debt * 0.75;
        break;
      case 'dw_t3_geo_combo':
        if (has5PlusThisSpin) {
          progress = Math.min(q.target, Math.max(q.progress, matches.length));
          done = matches.length >= q.target;
        }
        break;
      case 'dw_t3_lock_defiance':
        if (flags.hitBossLockDefiancePattern) {
          progress = 1;
        }
        break;
      case 'dw_t4_exterminatus':
        if (phase === 2) {
          if (flags.deadlineRelicExterminatusHit) {
            progress = q.target;
            done = true;
          } else {
            progress = Math.min(q.target, flags.deadlineExterminatusHits);
            done = flags.deadlineExterminatusHits >= 2;
          }
        } else {
          progress = Math.min(q.target, flags.deadlineExterminatusHits);
          done = flags.deadlineExterminatusHits >= 1;
        }
        break;
      case 'dw_t4_fortress_terror':
        if (phase === 2) {
          progress = Math.min(q.target, q.progress + fortressThisSpin);
          done = progress >= q.target;
        } else {
          // 1 FORTRESS counts as +2 (instant complete), 1 TERROR counts as +1 (need 2 in same round)
          const add = fortressThisSpin * 2 + terrorThisSpin;
          progress = Math.min(q.target, q.progress + add);
          done = progress >= q.target;
        }
        break;
      case 'dw_t4_one_spin_boss':
        if (isBossDeadline && debt > 0) {
          progress = Math.min(q.target, Math.max(q.progress, spinPayoutPct));
          done = result.netPayout >= debt;
        }
        break;
      case 'dw_t4_storm_hits':
        progress = Math.min(q.target, Math.max(q.progress, matches.length));
        done = matches.length >= q.target;
        break;
      case 'dw_t4_triple_grand':
        if (aquilaExterminatusThisSpin) {
          progress = q.target;
          done = true;
        } else {
          progress = Math.min(q.target, Math.max(q.progress, grand5PlusCountThisSpin));
          done = grand5PlusCountThisSpin >= q.target;
        }
        break;
      case 'dw_t4_double_debt_r1':
        if (roundsUsed === 1 && debt > 0) {
          progress = Math.min(q.target, Math.floor((roundEarnedCoinsAfter / debt) * 100));
          done = roundEarnedCoinsAfter >= debt * 2;
        }
        break;
      default:
        break;
    }

    if (done) {
      const completedQ: DeathwatchQuestInstance = {
        ...q,
        progress: q.target,
        status: 'completed',
        completedInRound: Math.max(1, roundsUsed),
      };
      newlyCompleted.push(completedQ);
      return completedQ;
    }
    return progress !== q.progress ? { ...q, progress } : q;
  });

  return {
    nextState: {
      ...state,
      deadlineFlags: flags,
      activeQuests: nextActive,
    },
    newlyCompleted,
  };
}

export interface DeathwatchPayoffEvalInput {
  paidDebtSuccessfully: boolean;
  coinsBeforePayoff: number;
  debt: number;
  roundsUsed: number;
  hp: number;
  maxHp: number;
  isBossDeadline: boolean;
}

/**
 * Evaluates all remaining 'active' quests at deadline resolution (payoff or unpaid).
 * Always checks 'payoff' & 'restriction' quests FIRST before marking remaining active quests failed.
 */
export function evaluateDeathwatchDeadlineEnd(
  state: DeathwatchState,
  input: DeathwatchPayoffEvalInput,
): {
  nextState: DeathwatchState;
  newlyCompleted: DeathwatchQuestInstance[];
  failedQuests: DeathwatchQuestInstance[];
} {
  const { paidDebtSuccessfully, coinsBeforePayoff, debt, roundsUsed, hp, maxHp, isBossDeadline } =
    input;
  const flags = state.deadlineFlags;
  const newlyCompleted: DeathwatchQuestInstance[] = [];
  const failedQuests: DeathwatchQuestInstance[] = [];

  const nextActive = state.activeQuests.map((q) => {
    if (q.status === 'completed') return q;
    if (q.status === 'failed') {
      failedQuests.push(q);
      return q;
    }

    let passed = false;

    if (paidDebtSuccessfully) {
      switch (q.questId) {
        case 'dw_t1_no_red_btn':
          passed = flags.redButtonUsesInDeadline === 0;
          break;
        case 'dw_t1_max_1_reroll':
          passed = flags.rerollsInDeadline <= 1;
          break;
        case 'dw_t1_pack3_only':
          passed = !flags.usedPack7;
          break;
        case 'dw_t1_no_sell_consume':
          passed = !flags.soldCharm && !flags.boughtConsumable;
          break;
        case 'dw_t1_r1_45pct':
          passed = flags.round1EarnRatio >= 0.45;
          break;
        case 'dw_t2_early_low_r':
          passed = roundsUsed <= 2 && flags.redButtonUsesInDeadline <= 1;
          break;
        case 'dw_t2_blood_no_heal':
          passed = !flags.boughtHealOrShield && flags.hpLostInDeadline >= 10;
          break;
        case 'dw_t2_tight_payoff': {
          const surplus = Math.max(0, coinsBeforePayoff - debt);
          passed = debt > 0 && surplus <= debt * 0.15;
          break;
        }
        case 'dw_t2_dry_comeback':
          passed = flags.maxDryStreakInDeadline >= 3 && !flags.usedEmergency;
          break;
        case 'dw_t2_r3_comeback':
          passed = flags.enteredRound3BelowHalfDebt;
          break;
        case 'dw_t3_r1_pack3':
          passed = roundsUsed === 1 && !flags.usedPack7;
          break;
        case 'dw_t3_ascetic':
          passed =
            flags.rerollsInDeadline === 0 &&
            flags.redButtonUsesInDeadline === 0 &&
            flags.xpBuysInDeadline === 0;
          break;
        case 'dw_t3_boss_r1':
          passed = isBossDeadline && roundsUsed === 1;
          break;
        case 'dw_t3_low_hp_clear':
          passed = maxHp > 0 && hp / maxHp <= 0.4;
          break;
        case 'dw_t3_lock_defiance':
          passed = isBossDeadline && flags.hitBossLockDefiancePattern && !flags.usedBossBreaker;
          break;
        case 'dw_t4_flawless_boss':
          passed = isBossDeadline && flags.hpLostInDeadline === 0 && roundsUsed <= 2;
          break;
        case 'dw_t4_survive_666_early':
          passed = flags.hitTriggered666InDeadline && roundsUsed <= 2;
          break;
        case 'dw_t4_brink_death':
          passed = (maxHp > 0 && hp / maxHp <= 0.2) || hp <= 15;
          break;
        case 'dw_t4_minimalist_hell':
          passed =
            !flags.usedPack7 &&
            flags.redButtonUsesInDeadline === 0 &&
            flags.rerollsInDeadline === 0 &&
            roundsUsed <= 2;
          break;
        case 'dw_t4_double_debt_r1':
          passed = flags.round1EarnRatio >= 2.0;
          break;
        default:
          passed = false;
          break;
      }
    }

    if (passed) {
      const completedQ: DeathwatchQuestInstance = {
        ...q,
        progress: q.target,
        status: 'completed',
        completedInRound: Math.max(1, roundsUsed),
      };
      newlyCompleted.push(completedQ);
      return completedQ;
    }

    const failedQ: DeathwatchQuestInstance = { ...q, status: 'failed' };
    failedQuests.push(failedQ);
    return failedQ;
  });

  return {
    nextState: {
      ...state,
      activeQuests: nextActive,
    },
    newlyCompleted,
    failedQuests,
  };
}

export interface DeathwatchSoftWarnings {
  warnPack7: string | null;
  warnRedButton: string | null;
  warnReroll: string | null;
  warnXpBuy: string | null;
  warnSell: string | null;
  warnConsume: string | null;
  warnHealOrShield: string | null;
  warnEmergency: string | null;
}

export function getDeathwatchActiveWarnings(
  state: DeathwatchState,
): DeathwatchSoftWarnings {
  const w: DeathwatchSoftWarnings = {
    warnPack7: null,
    warnRedButton: null,
    warnReroll: null,
    warnXpBuy: null,
    warnSell: null,
    warnConsume: null,
    warnHealOrShield: null,
    warnEmergency: null,
  };
  const flags = state.deadlineFlags;

  for (const q of state.activeQuests) {
    if (q.status !== 'active') continue;
    if (q.forbidsPack7 && !w.warnPack7) {
      w.warnPack7 = `Thánh Lệnh "${q.name}" cấm mua gói [7]!`;
    }
    if (q.forbidsRedButton && !w.warnRedButton) {
      w.warnRedButton = `Thánh Lệnh "${q.name}" cấm bấm Nút Khai Hỏa (R)!`;
    } else if (
      typeof q.maxRedButtonUses === 'number' &&
      flags.redButtonUsesInDeadline >= q.maxRedButtonUses &&
      !w.warnRedButton
    ) {
      w.warnRedButton = `Thánh Lệnh "${q.name}" chỉ cho dùng ≤ ${q.maxRedButtonUses} lần Nút R!`;
    }
    if (q.forbidsReroll && !w.warnReroll) {
      w.warnReroll = `Thánh Lệnh "${q.name}" cấm Đổi Quân Nhu (D)!`;
    } else if (
      typeof q.maxRerolls === 'number' &&
      flags.rerollsInDeadline >= q.maxRerolls &&
      !w.warnReroll
    ) {
      w.warnReroll = `Thánh Lệnh "${q.name}" chỉ cho Đổi (D) tối đa ${q.maxRerolls} lần!`;
    }
    if (q.forbidsXpBuy && !w.warnXpBuy) {
      w.warnXpBuy = `Thánh Lệnh "${q.name}" cấm mua XP (F)!`;
    }
    if (q.forbidsSellOrConsume) {
      if (!w.warnSell) w.warnSell = `Thánh Lệnh "${q.name}" cấm bán Thánh Tích!`;
      if (!w.warnConsume) w.warnConsume = `Thánh Lệnh "${q.name}" cấm mua vật phẩm tiêu hao!`;
    }
    if (q.forbidsHealOrShieldBuy && !w.warnHealOrShield) {
      w.warnHealOrShield = `Thánh Lệnh "${q.name}" cấm mua hồi SL/Giáp!`;
    }
    if (q.forbidsEmergency && !w.warnEmergency) {
      w.warnEmergency = `Thánh Lệnh "${q.name}" cấm dùng Quân Nhu Khẩn Cấp!`;
    }
  }

  return w;
}
