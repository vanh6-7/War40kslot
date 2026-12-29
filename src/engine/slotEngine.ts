import { AUGMENTS } from '../data/augments';
import { CHARMS, CHARM_MAP } from '../data/charms';
import { DEITIES } from '../data/deities';
import {
  getAugmentTierForDeadline,
  getBaseSixChance,
  getDeadlineConfig,
  getLevelConfig,
} from '../data/deadlines';
import { isLShapePattern, PATTERNS, PATTERN_EVAL_ORDER } from '../data/patterns';
import { SYMBOL_LIST, SYMBOLS } from '../data/symbols';
import { TRAIT_LIST } from '../data/traits';
import {
  ActiveTraitState,
  AugmentDef,
  AugmentTier,
  BlackMarketBuffs,
  BossDef,
  CharmDef,
  ComputedStats,
  ContrabandWeaponState,
  CoreSymbolId,
  DeitySpinEffect,
  MatchedPattern,
  OwnedCharm,
  PatternCoord,
  PatternId,
  Rarity,
  ShopSlot,
  SpinResult,
  SpinTimelineStep,
  SymbolId,
  TraitId,
  BeastState,
  BeastId,
  BeastSpinEvent,
  DragonEvolution,
  FrozenCell,
  BlightedCell,
  ChaosRunState,
  DakkaCell,
  TyranidsCloneLink,
  OrksDakkaShot,
  TzeentchFluxLink,
  BiologisAugmentBonus,
  ColossusBlockState,
  DeathwatchState,
} from '../types/game';

export interface ActiveRoundBuffs {
  symbolWeightBoost: Partial<Record<CoreSymbolId, number>>;
  symbolMultBonus: number;
  patternMultBonus: number;
  roundLuckBonus: number;
  nextSpinLuckBonus: number;
  blockAllSixesThisRound: boolean;
  doomsdayExtraCellsBonus: number;
  doomsdayForceMaxRoll: boolean;
  chronosPatternMultBonus: number;
  sylvanisFruitValueBonus: number;
  redButtonActivationsThisRound: number;
  orksShokkPending: boolean;
  knightForcedNextDrop: boolean;
}

export interface StatsContext {
  ownedCharms: OwnedCharm[];
  augmentIds: string[];
  tickets: number;
  level: number;
  deadline: number;
  lastDeadlineWasEarly: boolean;
  drySpinStreak: number;
  sixSeenTotal: number;
  sixBlockedTotal: number;
  roundBuffs: ActiveRoundBuffs;
  blackMarketBuffs: BlackMarketBuffs;
  contrabandWeapons: ContrabandWeaponState;
  tributePoints: number;
  tributeStreak: number;
  tributeBonusSymMult: number;
  tributeBonusPatMult: number;
  tributeBonusSlots: number;
  blessedSymbol: CoreSymbolId;
  activeBoss: BossDef | null;
  currentRound: number;
  unlockedDeities?: TraitId[];
  hp: number;
  shield: number;
  beastState?: BeastState;
  ambushSuppressDiagToggle?: boolean;
  chaosState?: ChaosRunState;
  biologisUpgradedAugments?: BiologisAugmentBonus[];
  deathwatchState?: DeathwatchState;
}

export function createBiologisAugmentBonus(augment: AugmentDef): BiologisAugmentBonus {
  if (augment.tier === 'prismatic') {
    return {
      augmentId: augment.id,
      symMult: 7.5,
      patMult: 6.0,
      luck: 36,
      label: '+7.50× KH · +6.00× ĐH · +36 PĐ',
    };
  }
  if (augment.tier === 'gold') {
    return {
      augmentId: augment.id,
      symMult: 3.2,
      patMult: 2.5,
      luck: 20,
      label: '+3.20× KH · +2.50× ĐH · +20 PĐ',
    };
  }
  return {
    augmentId: augment.id,
    symMult: 1.6,
    patMult: 1.25,
    luck: 12,
    label: '+1.60× KH · +1.25× ĐH · +12 PĐ',
  };
}

export const INITIAL_MAX_HP = 100;
export const SIX_SIX_SIX_HP_DAMAGE = 10;

export function getSixSixSixHpDamage(
  deadline: number,
  hpDamageReduction = 0
): number {
  const sixHpDmg = SIX_SIX_SIX_HP_DAMAGE + Math.floor(deadline / 4);
  if (hpDamageReduction > 0) {
    return Math.max(
      1,
      Math.round(sixHpDmg * (1 - Math.min(0.75, hpDamageReduction)))
    );
  }
  return sixHpDmg;
}

export const BEAST_MAX_BASE_LEVEL = 10;
export const BEAST_DEITY_MAX_LEVEL = 20;
export const BEAST_XP_PER_LEVEL = 250;

export function createEmptyRoundBuffs(): ActiveRoundBuffs {
  return {
    symbolWeightBoost: {},
    symbolMultBonus: 0,
    patternMultBonus: 0,
    roundLuckBonus: 0,
    nextSpinLuckBonus: 0,
    blockAllSixesThisRound: false,
    doomsdayExtraCellsBonus: 0,
    doomsdayForceMaxRoll: false,
    chronosPatternMultBonus: 0,
    sylvanisFruitValueBonus: 0,
    redButtonActivationsThisRound: 0,
    orksShokkPending: false,
    knightForcedNextDrop: false,
  };
}

export function createEmptyBlackMarketBuffs(): BlackMarketBuffs {
  return {
    symbolMultBonus: 0,
    patternMultBonus: 0,
    luckBonus: 0,
    extraSpins: 0,
    extraSlots: 0,
    finalMultBonus: 0,
    taxPenalty: 0,
    sixRiskPenalty: 0,
    smuggledMapPurchases: 0,
    smuggledMapSymbolPurchases: 0,
    smuggledMapPatternPurchases: 0,
    smuggledMapLuckPurchases: 0,
    anchorPurchases: 0,
    vaultPurchases: 0,
    traitBonusCounts: {},
  };
}

export function createEmptyContrabandWeapons(): ContrabandWeaponState {
  return {
    roundOverdriveActive: false,
    bossBreakerActive: false,
    silverBulletsActive: false,
  };
}

/**
 * Tỉ lệ hiệu lực của 3 Bản Đồ Kho Mật Tòa Dị Giáo Đen theo mốc kích hoạt hiện tại:
 * - Chưa kích mốc (0): 25%
 * - Mốc 2 (tier 1): 35%
 * - Mốc 4 (tier 2): 55%
 * - Mốc 6 (tier 3): 75%
 * - Mốc 8+ & Mốc 10 Tối Thượng (tier >= 4): 100% (Full chỉ số)
 */
export function getContrabandMapScale(contrabandTier: number): number {
  if (contrabandTier >= 4) return 1.0;
  if (contrabandTier === 3) return 0.75;
  if (contrabandTier === 2) return 0.55;
  if (contrabandTier === 1) return 0.35;
  return 0.25;
}

export function createEmptyBeastState(): BeastState {
  return {
    beastId: null,
    level: 1,
    xp: 0,
    totalEaten: 0,
    evoCounter: 0,
    evolved: false,
    dragonForm: null,
    permanentCloverBonus: 0,
    eatStatStacks: 0,
    tidalPool: 0,
    tidalStacks: 0,
  };
}

export function createEmptyChaosState(): ChaosRunState {
  return {
    blightedCells: [],
    roundSpinsCompleted: 0,
    slaaneshEcstasy: 0,
    slaaneshDeadlineRerolls: 0,
    khorneSkulls: 0,
    khorneBloodlustReady: false,
    khorneSpinCounter: 0,
    tzeentchMutations: 0,
    tzeentchRearrangeUsedThisRound: false,
    tzeentchRearrangeArmed: false,
    orksWaaagh: 0,
    orksWaaaghTurnsLeft: 0,
    orksGorkMorkToggle: 0,
    orksDakkaCells: [],
    orksWaaaghActivations: 0,
    tyranidsBiomass: 0,
    tyranidsLeviathanRoundBonus: 0,
    tyranidsNornExtraClones: 0,
    astraSpinCounter: 0,
    scholarSpinCounter: 0,
    knightSpinCounter: 0,
  };
}

export function getRequiredUniqueForCapstone(traitId: TraitId): number {
  const trait = TRAIT_LIST.find((t) => t.id === traitId);
  if (!trait) return 1;
  const lastBp = trait.breakpoints[trait.breakpoints.length - 1];
  if (!lastBp?.capstone) return lastBp?.count ?? 1;
  const deityBonus = DEITIES[traitId]?.traitBonus ?? 2;
  return Math.max(1, lastBp.count - deityBonus);
}

export function createBeastStateForId(id: BeastId): BeastState {
  return { ...createEmptyBeastState(), beastId: id };
}

export function isBeastCharmId(id: string): boolean {
  return id === 'beast_deer' || id === 'beast_cat' || id === 'beast_dragon';
}

export function getBeastDisplayName(state?: BeastState, fallbackId?: BeastId): string {
  const id = state?.beastId ?? fallbackId;
  if (!id) return 'Chiến Hồn';
  if (!state?.evolved) {
    return id === 'beast_deer'
      ? 'Thiên Sứ Cherub'
      : id === 'beast_cat'
        ? 'Chiến Ngao Arbites'
        : 'Cơ Long Đúc Lò';
  }
  if (id === 'beast_deer') return 'Thánh Dực Seraphim';
  if (id === 'beast_cat') return 'Chiến Ngao Custodes';
  if (id === 'beast_dragon') {
    return state.dragonForm === 'water'
      ? 'Cơ Long Plasma'
      : state.dragonForm === 'ice'
        ? 'Cơ Long Hư Không'
        : 'Cơ Long Hỏa Ngục';
  }
  return 'Chiến Hồn';
}

export function getBeastIconKey(state?: BeastState, fallbackId?: BeastId): string {
  const id = state?.beastId ?? fallbackId;
  if (!id) return 'beast_deer';
  if (!state?.evolved) {
    return id;
  }
  if (id === 'beast_deer') return 'beast_deer_evo';
  if (id === 'beast_cat') return 'beast_cat_evo';
  if (id === 'beast_dragon') {
    return state.dragonForm === 'water'
      ? 'beast_dragon_water'
      : state.dragonForm === 'ice'
        ? 'beast_dragon_ice'
        : 'beast_dragon_fire';
  }
  return id;
}

export function applyDragonEvolution(state: BeastState, form: DragonEvolution): BeastState {
  return {
    ...state,
    evolved: true,
    dragonForm: form,
  };
}

export function getTidalReleaseMultiplier(stacks: number): number {
  if (stacks <= 0) return 0.65;
  if (stacks === 1) return 0.85;
  if (stacks === 2) return 1.00;
  if (stacks === 3) return 1.12;
  return Math.min(1.40, Math.round((1.12 + (stacks - 3) * 0.055) * 100) / 100);
}

const MULTI_TIER_TRAITS: TraitId[] = [
  'orchard',
  'gilded',
  'geometer',
  'fortune',
  'clockwork',
  'tycoon',
  'cursed',
  'hex666',
  'scholar',
  'alchemist',
  'ambush',
  'harmony',
  'tribute',
  'contraband',
  'blessed',
  'doomsday_dice',
  'aegis',
  'bloodfury',
  'four_horsemen',
  'nurgle',
  'slaanesh',
  'orks',
  'tyranids',
  'knights',
  'deathwatch',
];

export function computeStats(ctx: StatsContext): ComputedStats {
  const {
    ownedCharms,
    augmentIds,
    tickets,
    level,
    deadline,
    lastDeadlineWasEarly,
    drySpinStreak,
    sixSeenTotal,
    sixBlockedTotal,
    roundBuffs,
    blackMarketBuffs,
    contrabandWeapons,
    tributePoints,
    tributeStreak,
    tributeBonusSymMult,
    tributeBonusPatMult,
    tributeBonusSlots,
    blessedSymbol,
    activeBoss,
    currentRound,
    unlockedDeities = [],
    hp,
    shield,
    beastState,
    ambushSuppressDiagToggle = false,
    chaosState,
    biologisUpgradedAugments = [],
    deathwatchState,
  } = ctx;

  const unlockedDeitySet = new Set<TraitId>(unlockedDeities.slice(0, 1));

  // 1. Count unique charms per trait (TFT rule: duplicates don't double-count traits)
  const rawTraitCounts: Record<TraitId, number> = {
    orchard: 0, gilded: 0, geometer: 0, fortune: 0, clockwork: 0, tycoon: 0, cursed: 0,
    hex666: 0, scholar: 0, alchemist: 0, ambush: 0, harmony: 0, tribute: 0, contraband: 0,
    blessed: 0, doomsday_dice: 0, aegis: 0, bloodfury: 0, four_horsemen: 0, beast_tamer: 0,
    exorcist: 0, archfiend: 0, sovereign: 0, nurgle: 0, slaanesh: 0, orks: 0, tyranids: 0, knights: 0, deathwatch: 0,
  };

  for (let i = 0; i < ownedCharms.length; i++) {
    const cid = ownedCharms[i].charmId;
    let isDup = false;
    for (let j = 0; j < i; j++) {
      if (ownedCharms[j].charmId === cid) {
        isDup = true;
        break;
      }
    }
    if (isDup) continue;
    const def = CHARM_MAP[cid];
    if (!def) continue;
    const tr = def.traits;
    for (let k = 0; k < tr.length; k++) {
      rawTraitCounts[tr[k]] += 1;
    }
  }

  const traitCounts: Record<TraitId, number> = { ...rawTraitCounts };

  // Augment + Unique Sovereign bonus
  let hasGoldTraitCrown = false;
  let hasPrismaticOmni = false;
  let hasBlessedAugment = false;
  for (let i = 0; i < augmentIds.length; i++) {
    const aid = augmentIds[i];
    if (aid === 'gold_trait_crown') hasGoldTraitCrown = true;
    else if (aid === 'prismatic_omni_synergy') hasPrismaticOmni = true;
    else if (
      aid === 'silver_blessed_omen' ||
      aid === 'gold_divine_favor' ||
      aid === 'prismatic_celestial_blessing'
    ) {
      hasBlessedAugment = true;
    }
  }
  const multiTraitBoost = Math.min(
    1,
    (hasGoldTraitCrown ? 1 : 0) +
      (hasPrismaticOmni ? 1 : 0) +
      (traitCounts.sovereign >= 1 ? 1 : 0)
  );

  if (multiTraitBoost > 0) {
    for (let i = 0; i < MULTI_TIER_TRAITS.length; i++) {
      const t = MULTI_TIER_TRAITS[i];
      if (rawTraitCounts[t] >= 3) {
        traitCounts[t] = rawTraitCounts[t] + multiTraitBoost;
      }
    }
  }

  // Imperator-Ω (Sovereign Deity) applies strictly +1 to multi-tier traits with >= 4 unique charms
  if (unlockedDeitySet.has('sovereign')) {
    for (let i = 0; i < MULTI_TIER_TRAITS.length; i++) {
      const t = MULTI_TIER_TRAITS[i];
      if (rawTraitCounts[t] >= 4) {
        traitCounts[t] += 1;
      }
    }
  }

  // Each unlocked Deity grants +2 count (except Thanatos-IV grants +1, Feralis-Ω grants 0)
  for (const dId of unlockedDeitySet) {
    const dDef = DEITIES[dId];
    traitCounts[dId] = (traitCounts[dId] ?? 0) + (dDef.traitBonus ?? 2);
  }

  // Contraband Black Market permanent trait emblem (+1 count per purchase)
  if (blackMarketBuffs.traitBonusCounts) {
    for (const [tKey, bonus] of Object.entries(blackMarketBuffs.traitBonusCounts)) {
      if (bonus && bonus > 0) {
        const tId = tKey as TraitId;
        traitCounts[tId] = (traitCounts[tId] ?? 0) + bonus;
      }
    }
  }

  // Capstone Lock: decoupled from total pool size so dual-trait expansions never break capstones
  for (let i = 0; i < TRAIT_LIST.length; i++) {
    const trait = TRAIT_LIST[i];
    const lastBp = trait.breakpoints[trait.breakpoints.length - 1];
    if (!lastBp?.capstone) continue;
    const deityBonus = DEITIES[trait.id]?.traitBonus ?? 2;
    const requiredUniqueForCapstone = Math.max(1, lastBp.count - deityBonus);
    const hasFullSetAndDeity =
      rawTraitCounts[trait.id] >= requiredUniqueForCapstone &&
      unlockedDeitySet.has(trait.id);
    if (!hasFullSetAndDeity && traitCounts[trait.id] >= lastBp.count) {
      traitCounts[trait.id] = lastBp.count - 1;
    }
  }

  const tierById = {} as Record<TraitId, number>;
  let activeTraitCount = 0;
  const traitLen = TRAIT_LIST.length;
  const activeTraits: ActiveTraitState[] = new Array(traitLen);
  for (let i = 0; i < traitLen; i++) {
    const trait = TRAIT_LIST[i];
    const count = traitCounts[trait.id];
    const rawCount = rawTraitCounts[trait.id];
    const deityBonus = unlockedDeitySet.has(trait.id) ? (DEITIES[trait.id].traitBonus ?? 2) : 0;
    let activeTierIndex = -1;
    let activeBreakpoint = 0;
    const bps = trait.breakpoints;
    for (let idx = 0; idx < bps.length; idx++) {
      if (count >= bps[idx].count) {
        activeTierIndex = idx;
        activeBreakpoint = bps[idx].count;
      }
    }
    tierById[trait.id] = activeTierIndex;
    if (activeTierIndex >= 0) activeTraitCount += 1;
    activeTraits[i] = {
      trait,
      count,
      rawCount,
      deityBonus,
      activeTierIndex,
      activeBreakpoint,
    };
  }

  const getTraitTier = (id: TraitId) => tierById[id] ?? -1;

  // 2. Initialize base values
  const symbolValues = {} as Record<CoreSymbolId, number>;
  const symbolWeights = {} as Record<CoreSymbolId, number>;
  for (let i = 0; i < SYMBOL_LIST.length; i++) {
    const sym = SYMBOL_LIST[i];
    symbolValues[sym.id] = sym.baseValue;
    symbolWeights[sym.id] = sym.baseWeight;
  }

  const patternValues: Record<PatternId, number> = {
    hor_s: PATTERNS.hor_s.baseValue,
    hor_l: PATTERNS.hor_l.baseValue,
    hor_xl: PATTERNS.hor_xl.baseValue,
    vert: PATTERNS.vert.baseValue,
    diag: PATTERNS.diag.baseValue,
    v_shape: PATTERNS.v_shape.baseValue,
    inv_v: PATTERNS.inv_v.baseValue,
    zig: PATTERNS.zig.baseValue,
    zag: PATTERNS.zag.baseValue,
    cross: PATTERNS.cross.baseValue,
    wings: PATTERNS.wings.baseValue,
    eye: PATTERNS.eye.baseValue,
    frame: PATTERNS.frame.baseValue,
    jackpot: PATTERNS.jackpot.baseValue,
    l_corner: PATTERNS.l_corner.baseValue,
    l_small: PATTERNS.l_small.baseValue,
    l_grand: PATTERNS.l_grand.baseValue,
  };

  const deadlineDebt = getDeadlineConfig(deadline).debt;
  let symbolMult = 1.0 + tributeBonusSymMult;
  let patternMult = 1.0 + tributeBonusPatMult;
  let luck = 12;
  let bonusSpinsPerRound = blackMarketBuffs.extraSpins;
  let xpCostDiscount = 0;
  let rerollDiscount = 0;
  
  let endOfRoundInterestRate = 0.015; // 1.5%
  let endOfRoundInterestCap = Math.max(10, Math.round(deadlineDebt * 0.03));
  let vaultCarryoverRatio = 0.20; // 20%
  
  let spinTaxRate = blackMarketBuffs.taxPenalty;
  let extraTicketOnBigPatternChance = 0;
  let extraEarlyPayoffTickets = 0;
  let extraCharmSlots = blackMarketBuffs.extraSlots + tributeBonusSlots;
  let sellRefundBonus = 0;
  let redButtonBonusCharges = 0;
  let redButtonSealed = false;
  let sixChancePercent =
    getBaseSixChance(deadline) + (deadline >= 10 ? blackMarketBuffs.sixRiskPenalty : 0);
  let sixNonBlockProb = 1.0;
  let sixWipeReduction = 0;
  let reverse666 = false;
  let full666DamageImmunity = false;
  let sixReversedDamageReduction = 0;
  let sixPayoutPerSymbol = 0;
  let xpBonusPerDeadline = 0;
  let traitFinalBonus = blackMarketBuffs.finalMultBonus;
  let externalFinalMult = 1.0;
  let fortuneTier = 0;
  let fortuneCritChanceBonus = 0;
  let hasVoidBreakerAugment = false;

  let ambushLuckPerDry = 0;
  let ambushBurstPerDry = 0;
  let ambushSuppressHorS = false;
  let ambushCanSuppressDiag = false;
  let ambushSuppressDiag = false;
  let ambushDryFreeSpinChance = 0;
  let ambushKeepStreakRatio = 0;
  let ambushBurstCap = 1;
  let clockworkRedButtonBonus = 0;
  let clockworkActiveRedButtonMult = 1.0;

  let tributeTier = 0;
  let tributePointMultiplier = 1.0;
  let tributeFlatPerSpin = 0;
  let tributeStreakBonusRate = 0;
  let tributeHoardSymBonus = 0;
  let tributeHoardPatBonus = 0;

  let contrabandTier = 0;
  let contrabandDiscount = 0;
  let contrabandPerWinTokens = 0;
  let contrabandPerBigPatternTokens = 0;
  let contrabandEndRoundTokens = 0;
  let contrabandBossKillTokens = 0;
  let contrabandEarlyPayoffTokens = 0;
  const contrabandBossBreaker = contrabandWeapons.bossBreakerActive;
  const contrabandSilverBullets = contrabandWeapons.silverBulletsActive;
  const contrabandRoundOverdrive = contrabandWeapons.roundOverdriveActive;

  let blessedTier = 0;
  const canChooseBlessedSymbol = traitCounts.blessed > 0 || hasBlessedAugment;

  let doomsdayDiceTier = 0;
  let doomsdayDiceCount = 0;
  let doomsdayMinFace = 1;
  let doomsdayExtraCells = roundBuffs.doomsdayExtraCellsBonus;
  const doomsdayForceMaxRoll = roundBuffs.doomsdayForceMaxRoll;
  let doomsdayJackpotBonus = 0;

  // New Mechanics (HP & Shield — maxShield is locked to 40% of maxHp after finalization)
  let maxHp = INITIAL_MAX_HP;
  let shieldPerDeadline = 0;
  let shieldPerRound = 0;
  let healOnPayoff = 0;
  let hpCostDiscount = 0;
  let hpDamageReduction = 0;

  let aegisTier = 0;
  let bloodfuryTier = 0;
  let aegisCurrentHpBonusSym = 0;
  let aegisCurrentHpBonusPat = 0;
  let bloodfuryMissingHpBonusSym = 0;
  let bloodfuryMissingHpBonusPat = 0;

  let fourHorsemenTier = 0;
  let fourHorsemenActive = false;
  let hasObsidianWarhorse = false;

  // Beast Tamer Stats
  let beastTamerActive = false;
  let beastDeityUncapped = false;
  let beastBonusSymMult = 0;
  let beastBonusPatMult = 0;
  let beastBonusLuck = 0;
  let beastXpBonusFlat = 0;
  let beastXpMult = 1.0;
  let beastSpitCoinsMult = 1.0;
  let beastSpitPercent = 0.025;
  let beastSpitLevelMult = 1.0;
  let beastPerEatSymScale = 0;
  let beastPerEatPatScale = 0;
  let beastPerLvSymScale = 0;
  let beastPerLvPatScale = 0;
  let beastPerLvLuckScale = 0;
  let beastOvercapLevels = 0;
  let beastOvercapFinalMult = 1.0;
  const beastMaxEatStacks = beastState?.beastId === 'beast_dragon' ? 170 : 800;

  // 4 Chaos Gods + Great Game + Mark of Chaos Undivided
  const khorneActive = getTraitTier('cursed') >= 0;
  const tzeentchActive = getTraitTier('doomsday_dice') >= 0;
  const nurgleActive = getTraitTier('nurgle') >= 0;
  const slaaneshActive = getTraitTier('slaanesh') >= 0;
  const chaosGodsActiveCount =
    (khorneActive ? 1 : 0) +
    (tzeentchActive ? 1 : 0) +
    (nurgleActive ? 1 : 0) +
    (slaaneshActive ? 1 : 0);
  const hasChaosUnifier =
    getTraitTier('hex666') >= 0 ||
    getTraitTier('archfiend') >= 0 ||
    unlockedDeitySet.has('hex666') ||
    unlockedDeitySet.has('archfiend');
  const chaosUndividedActive =
    chaosGodsActiveCount === 4 ||
    ((getTraitTier('archfiend') >= 0 || unlockedDeitySet.has('archfiend')) &&
      chaosGodsActiveCount >= 3);
  const greatGameRivalries: Array<'khorne_tzeentch' | 'nurgle_slaanesh'> = [];
  if (!chaosUndividedActive && !hasChaosUnifier) {
    if (khorneActive && tzeentchActive) greatGameRivalries.push('khorne_tzeentch');
    if (nurgleActive && slaaneshActive) greatGameRivalries.push('nurgle_slaanesh');
  }
  const chaosTradeoffFactor = chaosUndividedActive ? 0.8 : 1.0;
  const ktRivalryMult = greatGameRivalries.includes('khorne_tzeentch') ? 0.80 : 1.0;
  const nsRivalryMult = greatGameRivalries.includes('nurgle_slaanesh') ? 0.80 : 1.0;
  if (greatGameRivalries.length > 0) {
    externalFinalMult *= Math.pow(0.80, greatGameRivalries.length);
  }

  let nurgleTier = 0;
  let nurgleMaxCells = 0;
  let nurglePerStackBonus = 0;
  let nurgleBlightCap = 0;
  let nurgleSpreadCount = 0;
  let nurgleEndRoundHeal = 0;
  let nurgleSlowStartPenalty = 0;
  let nurglePoisonedHpActive = false;
  let nurglePoisonHealOnHit = 0;

  let slaaneshTier = 0;
  let slaaneshMaxEcstasy = 0;
  let slaaneshEncoreRatio = 0;
  let slaaneshEncoreMaxMatches = 0;
  let slaaneshCostPenalty = 0;
  let slaaneshRerollBonus = 0;

  let khorneTier = 0;
  const khorneForbidShield = khorneActive;
  let khorneRedSkullBaseValue = 0;
  const tzeentchCanRearrange = tzeentchActive;

  // Orks Da Xanh & Bầy Đàn Tyranids
  let orksTier = 0;
  let orksDakkaCount = 0;
  let orksDakkaBonus = 0;
  let orksLockBreakChance = 0;
  let orksWaaaghDuration = 0;
  let orksWaaaghMult = 1.0;
  let orksMisfireChance = 0;
  let orksMisfireHalved = false;
  let orksHasEvilSunz = false;
  let orksHasKommandos = false;
  let orksMekboyBonusDakka = 0;

  let tyranidsTier = 0;
  const tyranidsBiomass = Math.max(0, chaosState?.tyranidsBiomass ?? 0);
  let tyranidsBiomassSpeedMult = 1.0;
  let tyranidsCloneCount = 0;
  let tyranidsCloneChance = 0;
  let tyranidsAdaptationLevel = 0;
  let tyranidsShadowWarpActive = false;
  let tyranidsApexMult = 1.0;
  let tyranidsBiomassCap = 0;
  let tyranidsSymPer25 = 0;
  let tyranidsPatPer25 = 0;

  let knightsTier = 0;
  let knightsInterval = 0;
  let knightsOddSpinChance = 0;
  let knightsPatternBonus = 0;
  let knightsRelicOnly = false;
  let knightsCanCrush666 = false;
  let knightsSmallPatternPenalty = 0;
  let knightsAuspexBonus = 0;
  let knightsImperatorAura = false;

  let deathwatchTier = 0;
  let deathwatchPermMult = 1.0;
  let deathwatchTempFinalBonus = 0;
  let deathwatchCanTier4 = false;
  let deathwatchMaxActive = 0;
  let deathwatchPenaltyReduction = 0;
  let deathwatchPenaltyImmunity = false;
  let deathwatchExtraTicketsByTier: [number, number, number, number] = [0, 0, 0, 0];
  let deathwatchSubQuestAvailable = false;

  // 3. Apply Active Trait Synergies (Perfectly synced with traits.ts text)
  
  const orchardTier = getTraitTier('orchard');
  if (orchardTier === 0) {
    symbolValues.lemon += 3.0; symbolValues.cherry += 3.0; symbolValues.clover += 3.0;
    symbolWeights.lemon += 3.2; symbolWeights.cherry += 3.2; symbolWeights.clover += 3.2;
    symbolMult += 3.0; patternMult += 2.4; luck += 10;
  } else if (orchardTier === 1) {
    symbolValues.lemon += 3.8; symbolValues.cherry += 3.8; symbolValues.clover += 3.8;
    symbolWeights.lemon += 4.6; symbolWeights.cherry += 4.6; symbolWeights.clover += 4.6;
    symbolMult += 3.6; patternMult += 2.9; luck += 14;
  } else if (orchardTier === 2) {
    symbolValues.lemon += 7; symbolValues.cherry += 7; symbolValues.clover += 7;
    symbolWeights.lemon += 7; symbolWeights.cherry += 7; symbolWeights.clover += 7;
    symbolMult += 9.5; patternMult += 7.6; luck += 26; traitFinalBonus += 1.05;
  } else if (orchardTier === 3) {
    symbolValues.lemon += 8.5; symbolValues.cherry += 8.5; symbolValues.clover += 8.5;
    symbolWeights.lemon += 8.5; symbolWeights.cherry += 8.5; symbolWeights.clover += 8.5;
    symbolMult += 12.0; patternMult += 9.6; luck += 32; traitFinalBonus += 1.35;
  } else if (orchardTier === 4) {
    symbolValues.lemon += 12.5; symbolValues.cherry += 12.5; symbolValues.clover += 12.5;
    symbolWeights.lemon += 11.5; symbolWeights.cherry += 11.5; symbolWeights.clover += 11.5;
    symbolMult += 22.5; patternMult += 18.0; luck += 44; traitFinalBonus += 2.75;
  } else if (orchardTier === 5) {
    symbolValues.lemon += 13.5; symbolValues.cherry += 13.5; symbolValues.clover += 13.5;
    symbolWeights.lemon += 14; symbolWeights.cherry += 14; symbolWeights.clover += 14;
    symbolMult += 23.5; patternMult += 18.8; luck += 48; traitFinalBonus += 2.95;
  } else if (orchardTier >= 6) {
    symbolValues.lemon += 24; symbolValues.cherry += 24; symbolValues.clover += 24;
    symbolWeights.lemon += 18; symbolWeights.cherry += 18; symbolWeights.clover += 18;
    symbolMult += 53.5; patternMult += 42.8; luck += 70; traitFinalBonus += 8.0;
    externalFinalMult *= 1.18;
  }

  const gildedTier = getTraitTier('gilded');
  if (gildedTier === 0) {
    symbolValues.bell += 2.5; symbolValues.diamond += 2.5; symbolValues.chest += 2.5; symbolValues.seven += 2.5;
    symbolWeights.bell += 3; symbolWeights.diamond += 3; symbolWeights.chest += 3; symbolWeights.seven += 3;
    symbolMult += 1.0; patternMult += 0.8;
  } else if (gildedTier === 1) {
    symbolValues.bell += 6; symbolValues.diamond += 6; symbolValues.chest += 6; symbolValues.seven += 6;
    symbolWeights.bell += 5; symbolWeights.diamond += 5; symbolWeights.chest += 5; symbolWeights.seven += 5;
    symbolMult += 5.2; patternMult += 4.2; luck += 17;
  } else if (gildedTier === 2) {
    symbolValues.bell += 8; symbolValues.diamond += 8; symbolValues.chest += 8; symbolValues.seven += 8;
    symbolWeights.bell += 6; symbolWeights.diamond += 7; symbolWeights.chest += 8; symbolWeights.seven += 10;
    symbolMult += 8.8; patternMult += 7.0; luck += 24; traitFinalBonus += 0.9;
  } else if (gildedTier === 3) {
    symbolValues.bell += 10.5; symbolValues.diamond += 10.5; symbolValues.chest += 10.5; symbolValues.seven += 10.5;
    symbolWeights.bell += 7; symbolWeights.diamond += 8; symbolWeights.chest += 10; symbolWeights.seven += 12;
    symbolMult += 11.2; patternMult += 9.0; luck += 31; traitFinalBonus += 1.20;
  } else if (gildedTier === 4) {
    symbolValues.bell += 11.5; symbolValues.diamond += 11.5; symbolValues.chest += 11.5; symbolValues.seven += 11.5;
    symbolWeights.bell += 9; symbolWeights.diamond += 10; symbolWeights.chest += 12; symbolWeights.seven += 14;
    symbolMult += 12.5; patternMult += 10.0; luck += 36; traitFinalBonus += 1.40;
  } else if (gildedTier === 5) {
    symbolValues.bell += 13; symbolValues.diamond += 13; symbolValues.chest += 13; symbolValues.seven += 13;
    symbolWeights.bell += 11; symbolWeights.diamond += 12; symbolWeights.chest += 14; symbolWeights.seven += 16;
    symbolMult += 14.0; patternMult += 11.2; luck += 41; traitFinalBonus += 1.60;
  } else if (gildedTier >= 6) {
    symbolValues.bell += 27; symbolValues.diamond += 27; symbolValues.chest += 27; symbolValues.seven += 27;
    symbolWeights.bell += 16; symbolWeights.diamond += 18; symbolWeights.chest += 21; symbolWeights.seven += 24;
    symbolMult += 46.0; patternMult += 36.8; luck += 76; traitFinalBonus += 7.60;
  }

  const geometerTier = getTraitTier('geometer');
  const addAllBigPatterns = (delta: number) => {
    patternValues.hor_l += delta;
    patternValues.hor_xl += delta;
    patternValues.v_shape += delta;
    patternValues.inv_v += delta;
    patternValues.zig += delta;
    patternValues.zag += delta;
    patternValues.cross += delta;
    patternValues.wings += delta;
    patternValues.eye += delta;
    patternValues.frame += delta;
    patternValues.jackpot += delta;
  };
  if (geometerTier === 0) {
    symbolMult += 3.8; patternMult += 4.8; luck += 15;
    patternValues.hor_s += 0.9; patternValues.diag += 1.4; patternValues.vert += 1.4;
  } else if (geometerTier === 1) {
    symbolMult += 4.1; patternMult += 5.2; luck += 17; addAllBigPatterns(2.8);
  } else if (geometerTier === 2) {
    symbolMult += 13.0; patternMult += 16.5; luck += 35; addAllBigPatterns(7.8); traitFinalBonus += 1.80;
  } else if (geometerTier === 3) {
    symbolMult += 14.0; patternMult += 17.5; luck += 39; addAllBigPatterns(8.5); traitFinalBonus += 1.90;
  } else if (geometerTier === 4) {
    symbolMult += 15.0; patternMult += 18.8; luck += 43; addAllBigPatterns(9.2); traitFinalBonus += 2.00;
  } else if (geometerTier === 5) {
    symbolMult += 15.8; patternMult += 19.8; luck += 46; addAllBigPatterns(9.6); traitFinalBonus += 2.08;
  } else if (geometerTier >= 6) {
    symbolMult += 26.0; patternMult += 32.0; luck += 58; addAllBigPatterns(13.2); traitFinalBonus += 4.25;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 2; }
  }

  const fortuneTierIdx = getTraitTier('fortune');
  if (fortuneTierIdx === 0) {
    fortuneTier = 1; luck += 16; symbolMult += 2.0; patternMult += 1.6; extraTicketOnBigPatternChance += 0.06;
  } else if (fortuneTierIdx === 1) {
    fortuneTier = 2; luck += 20; symbolMult += 2.6; patternMult += 2.1; extraTicketOnBigPatternChance += 0.12;
  } else if (fortuneTierIdx === 2) {
    fortuneTier = 3; luck += 34; symbolMult += 7.5; patternMult += 6.0;
    symbolWeights.clover += 2; symbolWeights.diamond += 2; symbolWeights.seven += 3;
    extraTicketOnBigPatternChance += 0.20; traitFinalBonus += 0.85;
  } else if (fortuneTierIdx === 3) {
    fortuneTier = 4; luck += 50; symbolMult += 15.5; patternMult += 12.4;
    symbolValues.bell += 4; symbolValues.diamond += 4; symbolValues.chest += 4; symbolValues.seven += 4;
    symbolWeights.clover += 3; symbolWeights.diamond += 3; symbolWeights.seven += 4;
    extraTicketOnBigPatternChance += 0.28; traitFinalBonus += 1.75;
  } else if (fortuneTierIdx === 4) {
    fortuneTier = 5; luck += 68; symbolMult += 26.5; patternMult += 21.2;
    symbolValues.bell += 7; symbolValues.diamond += 7; symbolValues.chest += 7; symbolValues.seven += 7;
    symbolWeights.clover += 5; symbolWeights.diamond += 5; symbolWeights.seven += 6;
    extraTicketOnBigPatternChance += 0.36; traitFinalBonus += 3.05;
  } else if (fortuneTierIdx === 5) {
    fortuneTier = 6; luck += 78; symbolMult += 30.0; patternMult += 24.0;
    symbolValues.bell += 9; symbolValues.diamond += 9; symbolValues.chest += 9; symbolValues.seven += 9;
    symbolWeights.clover += 6; symbolWeights.diamond += 6; symbolWeights.seven += 8;
    extraTicketOnBigPatternChance += 0.42; traitFinalBonus += 3.55;
  } else if (fortuneTierIdx >= 6) {
    fortuneTier = 7; luck += 104; symbolMult += 48.0; patternMult += 38.4;
    symbolValues.bell += 16; symbolValues.diamond += 16; symbolValues.chest += 16; symbolValues.seven += 16;
    symbolWeights.clover += 8; symbolWeights.diamond += 8; symbolWeights.seven += 10;
    extraTicketOnBigPatternChance += 0.45; traitFinalBonus += 7.8;
    externalFinalMult *= 1.24;
  }

  const clockworkTier = getTraitTier('clockwork');
  if (clockworkTier === 0) {
    bonusSpinsPerRound += 1; redButtonBonusCharges += 1; symbolMult += 1.50; patternMult += 1.20;
  } else if (clockworkTier === 1) {
    bonusSpinsPerRound += 2; redButtonBonusCharges += 2; clockworkRedButtonBonus = 0.12; symbolMult += 3.60; patternMult += 2.88; luck += 15;
    shieldPerDeadline += 5;
  } else if (clockworkTier === 2) {
    bonusSpinsPerRound += 3; redButtonBonusCharges += 2; clockworkRedButtonBonus = 0.14; symbolMult += 7.50; patternMult += 6.00; luck += 22; traitFinalBonus += 0.95;
    shieldPerDeadline += 8; hpDamageReduction += 0.10;
  } else if (clockworkTier === 3) {
    bonusSpinsPerRound += 3; redButtonBonusCharges += 3; clockworkRedButtonBonus = 0.15; symbolMult += 8.00; patternMult += 6.40; luck += 25; traitFinalBonus += 1.00;
    shieldPerDeadline += 12; hpDamageReduction += 0.15;
  } else if (clockworkTier === 4) {
    bonusSpinsPerRound += 4; redButtonBonusCharges += 4; clockworkRedButtonBonus = 0.16; symbolMult += 8.60; patternMult += 6.88; luck += 28; traitFinalBonus += 1.08;
    shieldPerDeadline += 16; hpDamageReduction += 0.20;
  } else if (clockworkTier >= 5) {
    bonusSpinsPerRound += 5; redButtonBonusCharges += 5; clockworkRedButtonBonus = 0.30; symbolMult += 19.5; patternMult += 15.6; luck += 50; traitFinalBonus += 3.10;
    shieldPerDeadline += 22; hpDamageReduction += 0.25;
  }
  if (clockworkRedButtonBonus > 0 && roundBuffs.redButtonActivationsThisRound > 0) {
    const rbCap =
      clockworkTier >= 5
        ? 1.90
        : clockworkTier === 4
          ? 1.42
          : clockworkTier === 3
            ? 1.38
            : clockworkTier === 2
              ? 1.36
              : 1.30;
    clockworkActiveRedButtonMult = Math.min(
      rbCap,
      Math.round((1 + clockworkRedButtonBonus * roundBuffs.redButtonActivationsThisRound) * 100) / 100
    );
    externalFinalMult *= clockworkActiveRedButtonMult;
    if (clockworkTier >= 3) {
      const rbValPerPress = clockworkTier >= 5 ? 2 : clockworkTier === 4 ? 1 : 0.5;
      const rbValMaxPresses = clockworkTier >= 5 ? 5 : 3;
      const rbValAdd = Math.min(rbValMaxPresses, roundBuffs.redButtonActivationsThisRound) * rbValPerPress;
      for (let i = 0; i < SYMBOL_LIST.length; i++) {
        symbolValues[SYMBOL_LIST[i].id] += rbValAdd;
      }
    }
  }

  const tycoonTier = getTraitTier('tycoon');
  if (tycoonTier === 0) {
    endOfRoundInterestRate += 0.025;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 400, Math.round(deadlineDebt * 0.02));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.20);
    rerollDiscount += 0.06;
    symbolMult += 0.70;
    patternMult += 0.56;
  } else if (tycoonTier === 1) {
    endOfRoundInterestRate += 0.045;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 1400, Math.round(deadlineDebt * 0.032));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.26);
    xpCostDiscount += 0.12;
    rerollDiscount += 0.12;
    extraEarlyPayoffTickets += 1;
    symbolMult += 4.8;
    patternMult += 3.8;
    luck += 14;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 1;
    }
  } else if (tycoonTier === 2) {
    endOfRoundInterestRate += 0.07;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 5000, Math.round(deadlineDebt * 0.045));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.36);
    xpCostDiscount += 0.18;
    rerollDiscount += 0.18;
    extraEarlyPayoffTickets += 2;
    symbolMult += 16.0;
    patternMult += 12.8;
    luck += 28;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 4;
    }
    traitFinalBonus += 1.4;
  } else if (tycoonTier === 3) {
    endOfRoundInterestRate += 0.10;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 16000, Math.round(deadlineDebt * 0.06));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.46);
    xpCostDiscount += 0.24;
    rerollDiscount += 0.24;
    extraEarlyPayoffTickets += 3;
    symbolMult += 26.0;
    patternMult += 20.8;
    luck += 44;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 6;
    }
    traitFinalBonus += 2.6;
  } else if (tycoonTier === 4) {
    endOfRoundInterestRate += 0.13;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 48000, Math.round(deadlineDebt * 0.075));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.48);
    xpCostDiscount += 0.30;
    rerollDiscount += 0.30;
    extraEarlyPayoffTickets += 3;
    symbolMult += 48.0;
    patternMult += 38.4;
    luck += 62;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 9;
    }
    traitFinalBonus += 5.2;
  } else if (tycoonTier >= 5) {
    endOfRoundInterestRate += 0.16;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 120000, Math.round(deadlineDebt * 0.09));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.50);
    xpCostDiscount += 0.35;
    rerollDiscount += 0.35;
    extraEarlyPayoffTickets += 4;
    symbolMult += 78.0;
    patternMult += 62.4;
    luck += 80;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 12;
    }
    traitFinalBonus += 9.0;
  }

  const cursedTier = getTraitTier('cursed');
  if (cursedTier >= 0) {
    khorneTier = cursedTier + 1;
    const redSkullTable = [2, 5, 8, 13, 17, 22];
    khorneRedSkullBaseValue = redSkullTable[Math.min(redSkullTable.length - 1, cursedTier)];
  }
  if (cursedTier === 0) {
    symbolMult += 1.05 * ktRivalryMult; patternMult += 0.84 * ktRivalryMult; spinTaxRate += 0.07 * chaosTradeoffFactor;
  } else if (cursedTier === 1) {
    symbolMult += 4.40 * ktRivalryMult; patternMult += 3.52 * ktRivalryMult; luck += Math.round(18 * ktRivalryMult); spinTaxRate += 0.10 * chaosTradeoffFactor; traitFinalBonus += 0.35 * ktRivalryMult;
  } else if (cursedTier === 2) {
    symbolMult += 16.0 * ktRivalryMult; patternMult += 12.8 * ktRivalryMult; luck += Math.round(35 * ktRivalryMult); spinTaxRate += 0.13 * chaosTradeoffFactor; hpDamageReduction += 0.10; traitFinalBonus += 1.80 * ktRivalryMult;
  } else if (cursedTier === 3) {
    symbolMult += 36.0 * ktRivalryMult; patternMult += 28.8 * ktRivalryMult; luck += Math.round(58 * ktRivalryMult); spinTaxRate += 0.15 * chaosTradeoffFactor; hpDamageReduction += 0.16; traitFinalBonus += 4.00 * ktRivalryMult;
    symbolValues.bell += 4; symbolValues.diamond += 4; symbolValues.chest += 4; symbolValues.seven += 4;
  } else if (cursedTier === 4) {
    symbolMult += 68.0 * ktRivalryMult; patternMult += 54.4 * ktRivalryMult; luck += Math.round(86 * ktRivalryMult); spinTaxRate += 0.17 * chaosTradeoffFactor; hpDamageReduction += 0.24; traitFinalBonus += 8.00 * ktRivalryMult;
    symbolValues.bell += 8; symbolValues.diamond += 8; symbolValues.chest += 8; symbolValues.seven += 8;
    if (!greatGameRivalries.includes('khorne_tzeentch')) externalFinalMult *= 1.20;
  } else if (cursedTier >= 5) {
    symbolMult += 96.0 * ktRivalryMult; patternMult += 76.8 * ktRivalryMult; luck += Math.round(118 * ktRivalryMult); spinTaxRate += 0.20 * chaosTradeoffFactor; hpDamageReduction += 0.30; traitFinalBonus += 11.6 * ktRivalryMult;
    symbolValues.bell += 12; symbolValues.diamond += 12; symbolValues.chest += 12; symbolValues.seven += 12;
    if (!greatGameRivalries.includes('khorne_tzeentch')) externalFinalMult *= 1.32;
  }

  const hex666Tier = getTraitTier('hex666');
  if (hex666Tier === 0) {
    symbolMult += 1.50 + Math.min(50, sixSeenTotal) * 0.06;
    patternMult += 1.20;
    luck += 9;
    sixWipeReduction += 0.35;
    sixPayoutPerSymbol += Math.max(20, Math.round(deadlineDebt * 0.0015));
  } else if (hex666Tier === 1) {
    if (deadline >= 10) sixChancePercent += 1.8;
    symbolMult += 5.40 + Math.min(50, sixSeenTotal) * 0.14;
    patternMult += 4.32 + Math.min(50, sixSeenTotal) * 0.11;
    luck += 20;
    sixWipeReduction += 0.62;
    sixPayoutPerSymbol += Math.max(54, Math.round(deadlineDebt * 0.0040));
    traitFinalBonus += 0.65;
  } else if (hex666Tier === 2) {
    if (deadline >= 10) sixChancePercent += 3.2;
    symbolMult += 16.5 + Math.min(50, sixSeenTotal) * 0.23;
    patternMult += 13.2 + Math.min(50, sixSeenTotal) * 0.18;
    luck += 36;
    reverse666 = true;
    sixReversedDamageReduction = Math.max(sixReversedDamageReduction, 0.45);
    sixPayoutPerSymbol += Math.max(140, Math.round(deadlineDebt * 0.0095));
    traitFinalBonus += 1.95;
  } else if (hex666Tier === 3) {
    if (deadline >= 10) sixChancePercent += 4.5;
    symbolMult += 30.0 + Math.min(50, sixSeenTotal) * 0.30;
    patternMult += 24.0 + Math.min(50, sixSeenTotal) * 0.24;
    luck += 50;
    reverse666 = true;
    sixReversedDamageReduction = Math.max(sixReversedDamageReduction, 0.50);
    sixPayoutPerSymbol += Math.max(280, Math.round(deadlineDebt * 0.015));
    traitFinalBonus += 3.60;
  } else if (hex666Tier === 4) {
    if (deadline >= 10) sixChancePercent += 5.8;
    symbolMult += 43.0 + Math.min(50, sixSeenTotal) * 0.36;
    patternMult += 34.4 + Math.min(50, sixSeenTotal) * 0.28;
    luck += 62;
    reverse666 = true;
    sixReversedDamageReduction = Math.max(sixReversedDamageReduction, 0.55);
    sixPayoutPerSymbol += Math.max(500, Math.round(deadlineDebt * 0.019));
    traitFinalBonus += 5.00;
  } else if (hex666Tier >= 5) {
    if (deadline >= 10) sixChancePercent += 7.5;
    symbolMult += 62.0 + Math.min(50, sixSeenTotal) * 0.42;
    patternMult += 49.6 + Math.min(50, sixSeenTotal) * 0.34;
    luck += 78;
    reverse666 = true;
    full666DamageImmunity = true;
    sixPayoutPerSymbol += Math.max(850, Math.round(deadlineDebt * 0.025));
    traitFinalBonus += 7.80;
  }

  const scholarTier = getTraitTier('scholar');
  if (scholarTier === 0) {
    xpCostDiscount += 0.08; xpBonusPerDeadline += 1;
    symbolMult += 1.45 + level * 0.20; patternMult += 1.16 + level * 0.16; luck += 6;
  } else if (scholarTier === 1) {
    xpCostDiscount += 0.14; xpBonusPerDeadline += 2;
    symbolMult += 5.10 + level * 0.50; patternMult += 4.08 + level * 0.40; luck += 9 + level * 1.6; traitFinalBonus += 0.35;
  } else if (scholarTier === 2) {
    xpCostDiscount += 0.20; xpBonusPerDeadline += 4;
    symbolMult += 15.5 + level * 1.12; patternMult += 12.4 + level * 0.90; luck += 13 + level * 2.8; traitFinalBonus += 2.20 + Math.max(0, level - 8) * 0.26;
  } else if (scholarTier === 3) {
    xpCostDiscount += 0.26; xpBonusPerDeadline += 6;
    symbolMult += 26.0 + level * 1.62; patternMult += 20.8 + level * 1.30; luck += 14 + level * 3.6; traitFinalBonus += 4.50 + Math.max(0, level - 8) * 0.42;
    const schVal = Math.round(level * 0.6);
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += schVal; }
  } else if (scholarTier >= 4) {
    xpCostDiscount += 0.32; xpBonusPerDeadline += 8;
    symbolMult += 47.0 + level * 1.92; patternMult += 37.6 + level * 1.54; luck += 16 + level * 5.4; traitFinalBonus += 9.80 + Math.max(0, level - 8) * 0.38;
    const schVal = Math.round(level * 1.05);
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += schVal; }
  }

  const alchemistTier = getTraitTier('alchemist');
  if (alchemistTier === 0) {
    symbolMult += 1.30 + augmentIds.length * 0.40; patternMult += 1.04 + augmentIds.length * 0.32; luck += 5;
  } else if (alchemistTier === 1) {
    symbolMult += 4.40 + augmentIds.length * 0.96; patternMult += 3.52 + augmentIds.length * 0.77; luck += 11 + augmentIds.length * 2.2; traitFinalBonus += 0.32;
  } else if (alchemistTier === 2) {
    symbolMult += 11.4 + augmentIds.length * 1.60; patternMult += 9.12 + augmentIds.length * 1.28; luck += 19 + augmentIds.length * 3.0;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 3; }
    traitFinalBonus += 1.68;
  } else if (alchemistTier === 3) {
    symbolMult += 19.8 + augmentIds.length * 2.25; patternMult += 15.84 + augmentIds.length * 1.80; luck += 27 + augmentIds.length * 3.6;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 6; }
    traitFinalBonus += 3.30;
  } else if (alchemistTier === 4) {
    symbolMult += 28.5 + augmentIds.length * 3.00; patternMult += 22.8 + augmentIds.length * 2.40; luck += 35 + augmentIds.length * 3.9;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 10; }
    traitFinalBonus += 5.10;
  } else if (alchemistTier >= 5) {
    symbolMult += 37.0 + augmentIds.length * 3.55; patternMult += 29.6 + augmentIds.length * 2.84; luck += 45 + augmentIds.length * 4.1;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 14; }
    traitFinalBonus += 8.30;
  }

  const ambushTier = getTraitTier('ambush');
  if (ambushTier === 0) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 10;
    ambushBurstPerDry += 0.50;
    ambushBurstCap = 4.8;
    symbolMult += 1.05;
    patternMult += 0.84;
  } else if (ambushTier === 1) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 16;
    ambushBurstPerDry += 0.95;
    ambushBurstCap = 6.2;
    ambushDryFreeSpinChance += 0.25;
    symbolMult += 4.80;
    patternMult += 3.84;
    traitFinalBonus += 0.30;
  } else if (ambushTier === 2) {
    ambushSuppressHorS = true;
    ambushCanSuppressDiag = true;
    ambushSuppressDiag = ambushSuppressDiagToggle;
    ambushLuckPerDry += 24;
    ambushBurstPerDry += 1.85;
    ambushBurstCap = 8.8;
    ambushDryFreeSpinChance += 0.33;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.30);
    symbolMult += 14.8;
    patternMult += 11.84;
    traitFinalBonus += 2.20;
  } else if (ambushTier === 3) {
    ambushSuppressHorS = true;
    ambushCanSuppressDiag = true;
    ambushSuppressDiag = ambushSuppressDiagToggle;
    ambushLuckPerDry += 32;
    ambushBurstPerDry += 2.40;
    ambushBurstCap = 10.8;
    ambushDryFreeSpinChance += 0.42;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.35);
    symbolMult += 34.0;
    patternMult += 27.2;
    traitFinalBonus += 6.20;
  } else if (ambushTier >= 4) {
    ambushSuppressHorS = true;
    ambushCanSuppressDiag = true;
    ambushSuppressDiag = ambushSuppressDiagToggle;
    ambushLuckPerDry += 42;
    ambushBurstPerDry += 3.00;
    ambushBurstCap = 12.6;
    ambushDryFreeSpinChance += 0.50;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.40);
    symbolMult += 54.0;
    patternMult += 43.2;
    traitFinalBonus += 11.4;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 6; }
  }

  const harmonyTier = getTraitTier('harmony');
  const harmonyCappedTraits = Math.min(9, activeTraitCount);
  if (harmonyTier === 0) {
    symbolMult += 0.70 + harmonyCappedTraits * 0.35;
    patternMult += 0.56 + harmonyCappedTraits * 0.28;
    luck += harmonyCappedTraits * 2.0;
  } else if (harmonyTier === 1) {
    symbolMult += 1.50 + harmonyCappedTraits * 0.50;
    patternMult += 1.20 + harmonyCappedTraits * 0.40;
    luck += 6 + harmonyCappedTraits * 2.5;
    shieldPerDeadline += 4;
  } else if (harmonyTier === 2) {
    symbolMult += 7.80 + harmonyCappedTraits * 1.80;
    patternMult += 6.24 + harmonyCappedTraits * 1.44;
    luck += 15 + harmonyCappedTraits * 4.2;
    shieldPerDeadline += 8;
    traitFinalBonus += 0.75 + harmonyCappedTraits * 0.14;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 2; }
  } else if (harmonyTier === 3) {
    symbolMult += 15.0 + harmonyCappedTraits * 2.60;
    patternMult += 12.0 + harmonyCappedTraits * 2.08;
    luck += 21 + harmonyCappedTraits * 5.2;
    shieldPerDeadline += 12; hpDamageReduction += 0.10;
    traitFinalBonus += 1.65 + harmonyCappedTraits * 0.20;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 3; }
  } else if (harmonyTier === 4) {
    symbolMult += 16.5 + harmonyCappedTraits * 2.75;
    patternMult += 13.2 + harmonyCappedTraits * 2.20;
    luck += 24 + harmonyCappedTraits * 5.5;
    shieldPerDeadline += 16; hpDamageReduction += 0.12;
    traitFinalBonus += 2.05 + harmonyCappedTraits * 0.22;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 4; }
  } else if (harmonyTier >= 5) {
    symbolMult += 37.0 + harmonyCappedTraits * 5.35;
    patternMult += 29.6 + harmonyCappedTraits * 4.28;
    luck += 28 + harmonyCappedTraits * 7.0;
    shieldPerDeadline += 22; hpDamageReduction += 0.15;
    traitFinalBonus += 6.30 + harmonyCappedTraits * 0.54;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 8; }
    if (activeTraitCount >= 5) externalFinalMult *= 1.20;
  }

  const tributeTierIdx = getTraitTier('tribute');
  // At Capstone or with Caishen-Vault deity, the aura limit expands to 14 stacks, otherwise 6
  const tributeHoardMax =
    tributeTierIdx >= 4 || unlockedDeitySet.has('tribute') ? 14 : 6;
  const hoardStacks = Math.min(
    tributeHoardMax,
    Math.floor(Math.max(0, tributePoints) / 100)
  );
  let tributeHoardLuckBonus = 0;
  if (tributeTierIdx === 0) {
    tributeTier = 1; tributePointMultiplier = 1.08; tributeStreakBonusRate = 0.08;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.10 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.08 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks;
    symbolMult += 0.4 + tributeHoardSymBonus; patternMult += 0.32 + tributeHoardPatBonus; luck += tributeHoardLuckBonus;
  } else if (tributeTierIdx === 1) {
    tributeTier = 2; tributePointMultiplier = 1.37; tributeStreakBonusRate = 0.10;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.22 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.18 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks;
    symbolMult += 2.6 + tributeHoardSymBonus; patternMult += 2.08 + tributeHoardPatBonus; luck += 10 + tributeHoardLuckBonus;
  } else if (tributeTierIdx === 2) {
    tributeTier = 3; tributePointMultiplier = 1.77; tributeStreakBonusRate = 0.13;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.40 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.32 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks * 2;
    symbolMult += 9.5 + tributeHoardSymBonus; patternMult += 7.6 + tributeHoardPatBonus; luck += 22 + tributeHoardLuckBonus;
    traitFinalBonus += 0.85;
    if (tributePoints >= 450) traitFinalBonus += 1.15;
  } else if (tributeTierIdx === 3) {
    tributeTier = 4; tributePointMultiplier = 2.29; tributeStreakBonusRate = 0.16;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.80 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.64 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks * 3;
    symbolMult += 32.0 + tributeHoardSymBonus; patternMult += 25.6 + tributeHoardPatBonus; luck += 44 + tributeHoardLuckBonus;
    traitFinalBonus += 4.4;
  } else if (tributeTierIdx >= 4) {
    tributeTier = 5; tributePointMultiplier = 3.00; tributeStreakBonusRate = 0.20;
    tributeHoardSymBonus = Math.round(hoardStacks * 1.25 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 1.00 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks * 4;
    symbolMult += 76.0 + tributeHoardSymBonus; patternMult += 60.8 + tributeHoardPatBonus; luck += 76 + tributeHoardLuckBonus;
    traitFinalBonus += 11.2;
  }
  if (tributeTierIdx >= 2 && tributePoints >= 15) {
    const hoardFinalCap = tributeTierIdx >= 4 ? 0.65 : tributeTierIdx === 3 ? 0.45 : 0.30;
    externalFinalMult *= 1 + Math.min(hoardFinalCap, Math.floor(tributePoints / 15) * 0.01);
  }
  if (tributeTier > 0 && tributeStreak > 0) {
    const cappedStreak = Math.min(5, tributeStreak);
    tributePointMultiplier += cappedStreak * tributeStreakBonusRate;
  }

  const contrabandTierIdx = getTraitTier('contraband');
  if (contrabandTierIdx === 0) {
    contrabandTier = 1; symbolMult += 1.30; patternMult += 1.04;
    contrabandPerWinTokens += 1; contrabandPerBigPatternTokens += 1; contrabandEndRoundTokens += 3;
    contrabandBossKillTokens += 8; contrabandEarlyPayoffTokens += 6;
  } else if (contrabandTierIdx === 1) {
    contrabandTier = 2; contrabandDiscount += 0.16; symbolMult += 5.40; patternMult += 4.32; luck += 15; traitFinalBonus += 0.45;
    contrabandPerWinTokens += 2; contrabandPerBigPatternTokens += 2; contrabandEndRoundTokens += 5;
    contrabandBossKillTokens += 14; contrabandEarlyPayoffTokens += 12;
  } else if (contrabandTierIdx === 2) {
    contrabandTier = 3; contrabandDiscount += 0.24; symbolMult += 16.0; patternMult += 12.8; luck += 28; traitFinalBonus += 2.00;
    contrabandPerWinTokens += 3; contrabandPerBigPatternTokens += 4; contrabandEndRoundTokens += 8;
    contrabandBossKillTokens += 22; contrabandEarlyPayoffTokens += 20;
  } else if (contrabandTierIdx === 3) {
    contrabandTier = 4; contrabandDiscount += 0.28; symbolMult += 29.0; patternMult += 23.2; luck += 40; traitFinalBonus += 4.00;
    contrabandPerWinTokens += 5; contrabandPerBigPatternTokens += 6; contrabandEndRoundTokens += 14;
    contrabandBossKillTokens += 34; contrabandEarlyPayoffTokens += 30;
  } else if (contrabandTierIdx >= 4) {
    contrabandTier = 5; contrabandDiscount += 0.36; symbolMult += 68.0; patternMult += 54.4; luck += 66; traitFinalBonus += 9.00;
    contrabandPerWinTokens += 7; contrabandPerBigPatternTokens += 9; contrabandEndRoundTokens += 20;
    contrabandBossKillTokens += 48; contrabandEarlyPayoffTokens += 40;
  }

  // Apply Black Market Smuggled Map bonuses scaled by active Tòa Dị Giáo Đen breakpoint (full 100% at tier 8+)
  const contrabandMapScale = getContrabandMapScale(contrabandTier);
  symbolMult += Math.round(blackMarketBuffs.symbolMultBonus * contrabandMapScale * 100) / 100;
  patternMult += Math.round(blackMarketBuffs.patternMultBonus * contrabandMapScale * 100) / 100;
  luck += Math.round(blackMarketBuffs.luckBonus * contrabandMapScale * 10) / 10;

  const blessedTierIdx = getTraitTier('blessed');
  if (blessedTierIdx === 0) {
    blessedTier = 1; symbolWeights[blessedSymbol] += 3; symbolValues[blessedSymbol] += 1; symbolMult += 0.35; patternMult += 0.28;
  } else if (blessedTierIdx === 1) {
    blessedTier = 2; symbolWeights[blessedSymbol] += 4; symbolValues[blessedSymbol] += 2; symbolMult += 1.30; patternMult += 1.04;
  } else if (blessedTierIdx === 2) {
    blessedTier = 3; symbolWeights[blessedSymbol] += 6; symbolValues[blessedSymbol] += 3; symbolMult += 2.00; patternMult += 1.60; luck += 10;
  } else if (blessedTierIdx === 3) {
    blessedTier = 4; symbolWeights[blessedSymbol] += 7; symbolValues[blessedSymbol] += 4; symbolMult += 3.80; patternMult += 3.04; luck += 18; traitFinalBonus += 0.35;
  } else if (blessedTierIdx === 4) {
    blessedTier = 5; symbolWeights[blessedSymbol] += 10; symbolValues[blessedSymbol] += 6; symbolMult += 7.50; patternMult += 6.00; luck += 26; traitFinalBonus += 0.85;
  } else if (blessedTierIdx === 5) {
    blessedTier = 6; symbolWeights[blessedSymbol] += 11; symbolValues[blessedSymbol] += 7; symbolMult += 13.5; patternMult += 10.8; luck += 34; traitFinalBonus += 1.55;
  } else if (blessedTierIdx === 6) {
    blessedTier = 7; symbolWeights[blessedSymbol] += 12; symbolValues[blessedSymbol] += 8; symbolMult += 25.5; patternMult += 20.4; luck += 44; traitFinalBonus += 3.0;
  } else if (blessedTierIdx === 7) {
    blessedTier = 8; symbolWeights[blessedSymbol] += 14; symbolValues[blessedSymbol] += 9; symbolMult += 38.0; patternMult += 30.4; luck += 52; traitFinalBonus += 4.5;
  } else if (blessedTierIdx >= 8) {
    blessedTier = 9; symbolWeights[blessedSymbol] += 18; symbolValues[blessedSymbol] += 12; symbolMult += 74.0; patternMult += 59.2; luck += 75; traitFinalBonus += 8.4;
  }

  const doomsdayTierIdx = getTraitTier('doomsday_dice');
  if (doomsdayTierIdx === 0) {
    doomsdayDiceTier = 1; doomsdayDiceCount = 1; symbolMult += 2.40 * ktRivalryMult; patternMult += 1.92 * ktRivalryMult; luck += Math.round(14 * ktRivalryMult); patternValues.jackpot += 3.0;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 1; }
  } else if (doomsdayTierIdx === 1) {
    doomsdayDiceTier = 2; doomsdayDiceCount = 1; doomsdayExtraCells += 1; symbolMult += 3.60 * ktRivalryMult; patternMult += 2.88 * ktRivalryMult; luck += Math.round(16 * ktRivalryMult); traitFinalBonus += 0.55 * ktRivalryMult; patternValues.jackpot += 5.0; doomsdayJackpotBonus += 0.06;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 1; }
  } else if (doomsdayTierIdx === 2) {
    doomsdayDiceTier = 3; doomsdayDiceCount = 2; symbolMult += 9.80 * ktRivalryMult; patternMult += 7.84 * ktRivalryMult; luck += Math.round(24 * ktRivalryMult); traitFinalBonus += 1.90 * ktRivalryMult; patternValues.jackpot += 8.0; doomsdayJackpotBonus += 0.08;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 2; }
  } else if (doomsdayTierIdx >= 3) {
    doomsdayDiceTier = 4; doomsdayDiceCount = 2; doomsdayMinFace = Math.max(doomsdayMinFace, 2); symbolMult += 20.5 * ktRivalryMult; patternMult += 16.4 * ktRivalryMult; luck += Math.round(40 * ktRivalryMult); traitFinalBonus += 4.60 * ktRivalryMult; patternValues.jackpot += 11.0; doomsdayJackpotBonus += 0.12;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 5; }
  }

  const nurgleTierIdx = getTraitTier('nurgle');
  if (nurgleTierIdx >= 0) {
    nurgleTier = nurgleTierIdx + 1;
    nurgleSlowStartPenalty = 0.15 * chaosTradeoffFactor;
    if (nurgleTierIdx === 0) {
      nurgleMaxCells = 4; nurglePerStackBonus = 0.035; nurgleBlightCap = 0.65; nurgleSpreadCount = 0; nurgleEndRoundHeal = 0; hpDamageReduction += 0.12;
      symbolMult += 1.00 * nsRivalryMult; patternMult += 0.80 * nsRivalryMult;
    } else if (nurgleTierIdx === 1) {
      nurgleMaxCells = 7; nurglePerStackBonus = 0.050; nurgleBlightCap = 0.95; nurgleSpreadCount = 1; nurgleEndRoundHeal = 3; hpDamageReduction += 0.15;
      nurglePoisonedHpActive = true; nurglePoisonHealOnHit = 4;
      symbolMult += 2.80 * nsRivalryMult; patternMult += 2.24 * nsRivalryMult; luck += 6;
    } else if (nurgleTierIdx === 2) {
      nurgleMaxCells = 11; nurglePerStackBonus = 0.065; nurgleBlightCap = 1.25; nurgleSpreadCount = 1; nurgleEndRoundHeal = 5; hpDamageReduction += 0.19;
      nurglePoisonedHpActive = true; nurglePoisonHealOnHit = 4;
      symbolMult += 8.50 * nsRivalryMult; patternMult += 6.80 * nsRivalryMult; luck += 16; traitFinalBonus += 1.80 * nsRivalryMult;
    } else if (nurgleTierIdx === 3) {
      nurgleMaxCells = 13; nurglePerStackBonus = 0.075; nurgleBlightCap = 1.50; nurgleSpreadCount = 2; nurgleEndRoundHeal = 6; hpDamageReduction += 0.23;
      nurglePoisonedHpActive = true; nurglePoisonHealOnHit = 4;
      symbolMult += 21.0 * nsRivalryMult; patternMult += 16.8 * nsRivalryMult; luck += 30; traitFinalBonus += 4.80 * nsRivalryMult;
    } else {
      nurgleMaxCells = 15; nurglePerStackBonus = 0.085; nurgleBlightCap = 1.70; nurgleSpreadCount = 2; nurgleEndRoundHeal = 8; hpDamageReduction += 0.27;
      nurglePoisonedHpActive = true; nurglePoisonHealOnHit = 4;
      symbolMult += 29.0 * nsRivalryMult; patternMult += 23.2 * nsRivalryMult; luck += 44; traitFinalBonus += 6.80 * nsRivalryMult;
    }
    if (chaosUndividedActive) {
      nurgleBlightCap = Math.min(nurgleBlightCap, 1.35);
    }
  }

  const slaaneshTierIdx = getTraitTier('slaanesh');
  if (slaaneshTierIdx >= 0) {
    slaaneshTier = slaaneshTierIdx + 1;
    slaaneshCostPenalty = (slaaneshTierIdx >= 2 ? 0.20 : 0.15) * chaosTradeoffFactor;
    if (slaaneshTierIdx === 0) {
      slaaneshMaxEcstasy = 6; slaaneshEncoreRatio = 0; slaaneshEncoreMaxMatches = 0;
      symbolMult += 1.80 * nsRivalryMult; patternMult += 1.40 * nsRivalryMult;
    } else if (slaaneshTierIdx === 1) {
      slaaneshMaxEcstasy = 6; slaaneshEncoreRatio = 0.40; slaaneshEncoreMaxMatches = 1;
      symbolMult += 1.70 * nsRivalryMult; patternMult += 1.35 * nsRivalryMult;
    } else if (slaaneshTierIdx === 2) {
      slaaneshMaxEcstasy = 9; slaaneshEncoreRatio = 0.65; slaaneshEncoreMaxMatches = 1;
      symbolMult += 2.90 * nsRivalryMult; patternMult += 2.30 * nsRivalryMult; traitFinalBonus += 1.40 * nsRivalryMult;
    } else if (slaaneshTierIdx === 3) {
      slaaneshMaxEcstasy = 12; slaaneshEncoreRatio = 0.85; slaaneshEncoreMaxMatches = 2;
      symbolMult += 7.20 * nsRivalryMult; patternMult += 5.80 * nsRivalryMult; luck += Math.round(8 * nsRivalryMult); traitFinalBonus += 4.40 * nsRivalryMult;
    } else {
      slaaneshMaxEcstasy = 12; slaaneshEncoreRatio = 1.20; slaaneshEncoreMaxMatches = 99;
      symbolMult += 46.5 * nsRivalryMult; patternMult += 37.2 * nsRivalryMult; luck += Math.round(16 * nsRivalryMult); traitFinalBonus += 13.2 * nsRivalryMult;
      symbolValues.bell += 8; symbolValues.diamond += 8; symbolValues.chest += 8; symbolValues.seven += 8;
    }
  }

  const orksTierIdx = getTraitTier('orks');
  if (orksTierIdx >= 0) {
    orksTier = orksTierIdx + 1;
    if (orksTierIdx === 0) {
      orksDakkaCount = 2; orksDakkaBonus = 0.14; orksLockBreakChance = 0.65;
      orksWaaaghDuration = 2; orksWaaaghMult = 1.14; orksMisfireChance = 0.14;
      symbolMult += 1.05; patternMult += 0.84;
    } else if (orksTierIdx === 1) {
      orksDakkaCount = 3; orksDakkaBonus = 0.16; orksLockBreakChance = 0.65;
      orksWaaaghDuration = 2; orksWaaaghMult = 1.18; orksMisfireChance = 0.14;
      symbolMult += 3.10; patternMult += 2.48; luck += 14; maxHp += 10; traitFinalBonus += 0.20;
    } else if (orksTierIdx === 2) {
      orksDakkaCount = 4; orksDakkaBonus = 0.18; orksLockBreakChance = 1.00;
      orksWaaaghDuration = 2; orksWaaaghMult = 1.38; orksMisfireChance = 0.08;
      symbolMult += 13.0; patternMult += 10.4; luck += 26; maxHp += 18; traitFinalBonus += 2.25;
    } else if (orksTierIdx === 3) {
      orksDakkaCount = 5; orksDakkaBonus = 0.20; orksLockBreakChance = 1.00;
      orksWaaaghDuration = 2; orksWaaaghMult = 1.48; orksMisfireChance = 0.08;
      symbolMult += 31.0; patternMult += 24.8; luck += 40; maxHp += 28; traitFinalBonus += 5.40;
    } else {
      orksDakkaCount = 6; orksDakkaBonus = 0.22; orksLockBreakChance = 1.00;
      orksWaaaghDuration = 3; orksWaaaghMult = 1.62; orksMisfireChance = 0.08;
      symbolMult += 55.0; patternMult += 44.0; luck += 56; maxHp += 40; traitFinalBonus += 9.80;
    }
  }

  const tyranidsTierIdx = getTraitTier('tyranids');
  if (tyranidsTierIdx >= 0) {
    tyranidsTier = tyranidsTierIdx + 1;
    if (tyranidsTierIdx === 0) {
      tyranidsBiomassSpeedMult = 1.0; tyranidsCloneCount = 0; tyranidsCloneChance = 0;
      tyranidsBiomassCap = 16; tyranidsSymPer25 = 0.13; tyranidsPatPer25 = 0.10;
      symbolMult += 3.00; patternMult += 2.40; luck += 9;
    } else if (tyranidsTierIdx === 1) {
      tyranidsBiomassSpeedMult = 1.30; tyranidsCloneCount = 1; tyranidsCloneChance = 0.60;
      tyranidsBiomassCap = 22; tyranidsSymPer25 = 0.18; tyranidsPatPer25 = 0.14;
      symbolMult += 4.90; patternMult += 3.92; luck += 15; traitFinalBonus += 0.40;
    } else if (tyranidsTierIdx === 2) {
      tyranidsBiomassSpeedMult = 1.65; tyranidsCloneCount = 2; tyranidsCloneChance = 0.68;
      tyranidsBiomassCap = 28; tyranidsSymPer25 = 0.24; tyranidsPatPer25 = 0.19;
      symbolMult += 9.80; patternMult += 7.84; luck += 22; traitFinalBonus += 1.60;
    } else if (tyranidsTierIdx === 3) {
      tyranidsBiomassSpeedMult = 2.00; tyranidsCloneCount = 2; tyranidsCloneChance = 0.75;
      tyranidsBiomassCap = 32; tyranidsSymPer25 = 0.27; tyranidsPatPer25 = 0.21;
      symbolMult += 12.4; patternMult += 9.92; luck += 28; traitFinalBonus += 2.05;
    } else {
      tyranidsBiomassSpeedMult = 2.60; tyranidsCloneCount = 3; tyranidsCloneChance = 0.90;
      tyranidsBiomassCap = 44; tyranidsSymPer25 = 0.44; tyranidsPatPer25 = 0.35;
      symbolMult += 30.5; patternMult += 24.4; luck += 50; traitFinalBonus += 8.00;
    }
    const skStacks = Math.min(tyranidsBiomassCap, Math.floor(tyranidsBiomass / 25));
    if (skStacks > 0) {
      symbolMult += skStacks * tyranidsSymPer25;
      patternMult += skStacks * tyranidsPatPer25;
    }
  }
  const tyranidsCostPenalty = tyranidsTier > 0 ? 0.10 : 0;

  const knightsTierIdx = getTraitTier('knights');
  if (knightsTierIdx >= 0) {
    knightsTier = knightsTierIdx + 1;
    knightsSmallPatternPenalty = 0.10;
    if (knightsTierIdx === 0) {
      knightsInterval = 3;
      knightsOddSpinChance = 0;
      knightsPatternBonus = 0.35;
      symbolMult += 4.50;
      patternMult += 3.60;
      luck += 12;
    } else if (knightsTierIdx === 1) {
      knightsInterval = 2;
      knightsOddSpinChance = 0;
      knightsPatternBonus = 0.45;
      symbolMult += 5.00;
      patternMult += 4.00;
      luck += 15;
      shieldPerDeadline += 8;
      traitFinalBonus += 0.38;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 2; }
    } else if (knightsTierIdx === 2) {
      knightsInterval = 2;
      knightsOddSpinChance = 0.30;
      knightsPatternBonus = 0.60;
      knightsCanCrush666 = true;
      symbolMult += 12.0;
      patternMult += 9.60;
      luck += 24;
      shieldPerDeadline += 10;
      traitFinalBonus += 1.65;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 3; }
    } else if (knightsTierIdx === 3) {
      knightsInterval = 2;
      knightsOddSpinChance = 0.60;
      knightsPatternBonus = 0.65;
      knightsRelicOnly = false;
      knightsCanCrush666 = true;
      symbolMult += 12.8;
      patternMult += 10.24;
      luck += 26;
      shieldPerDeadline += 14;
      traitFinalBonus += 1.75;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 3; }
    } else {
      knightsInterval = 1;
      knightsOddSpinChance = 1.0;
      knightsPatternBonus = 1.15;
      knightsRelicOnly = true;
      knightsCanCrush666 = true;
      symbolMult += 41.0;
      patternMult += 32.8;
      luck += 58;
      shieldPerDeadline += 20;
      traitFinalBonus += 8.20;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 8; }
    }
  }

  const deathwatchTierIdx = getTraitTier('deathwatch');
  if (deathwatchTierIdx >= 0) {
    deathwatchTier = deathwatchTierIdx + 1;
    if (deathwatchTierIdx === 0) {
      deathwatchPermMult = 1.0;
      deathwatchMaxActive = 1;
      symbolMult += 3.30;
      patternMult += 2.64;
      luck += 10;
    } else if (deathwatchTierIdx === 1) {
      deathwatchPermMult = 1.2;
      deathwatchCanTier4 = true;
      deathwatchMaxActive = 1;
      symbolMult += 3.50;
      patternMult += 2.80;
      luck += 11;
    } else if (deathwatchTierIdx === 2) {
      deathwatchPermMult = 1.40;
      deathwatchCanTier4 = true;
      deathwatchMaxActive = 1;
      deathwatchExtraTicketsByTier = [1, 2, 2, 3];
      symbolMult += 5.20;
      patternMult += 4.16;
      luck += 16;
      traitFinalBonus += 0.50;
    } else if (deathwatchTierIdx === 3) {
      deathwatchPermMult = 1.65;
      deathwatchCanTier4 = true;
      deathwatchMaxActive = 1;
      deathwatchPenaltyImmunity = true;
      deathwatchExtraTicketsByTier = [1, 2, 2, 3];
      deathwatchSubQuestAvailable = true;
      symbolMult += 15.0;
      patternMult += 12.0;
      luck += 32;
      traitFinalBonus += 2.90;
    } else {
      deathwatchPermMult = 1.85;
      deathwatchCanTier4 = true;
      deathwatchMaxActive = 2;
      deathwatchPenaltyImmunity = true;
      deathwatchExtraTicketsByTier = [1, 2, 3, 4];
      symbolMult += 28.0;
      patternMult += 22.4;
      luck += 50;
      traitFinalBonus += 6.20;
    }
  }

  // Deferred per-10-HP scaling accumulators (resolved AFTER all maxHp modifiers finish)
  let aegisCharmSymPer10 = 0;
  let aegisCharmPatPer10 = 0;
  let bfCharmSymPer10 = 0;
  let bfCharmPatPer10 = 0;
  let bfAugLuckPer10 = 0;
  let hasMartyrDice = false;
  let hasHeartOfCrimsonAbyss = false;
  let hasGoldBerserkerPact = false;
  let hasPrismaticCrimsonAscension = false;

  const aegisTierIdx = getTraitTier('aegis');
  if (aegisTierIdx >= 0) {
    aegisTier = aegisTierIdx + 1;
    let baseMaxHp = 0;
    if (aegisTierIdx === 0) {
      shieldPerDeadline += 5; shieldPerRound += 1; luck += 6;
    } else if (aegisTierIdx === 1) {
      baseMaxHp += 10; shieldPerDeadline += 9; shieldPerRound += 2; traitFinalBonus += 0.28;
    } else if (aegisTierIdx === 2) {
      baseMaxHp += 20; shieldPerDeadline += 14; shieldPerRound += 3; traitFinalBonus += 1.55;
    } else if (aegisTierIdx === 3) {
      baseMaxHp += 32; shieldPerDeadline += 20; shieldPerRound += 4; traitFinalBonus += 5.20;
    } else {
      baseMaxHp += 50; shieldPerDeadline += 28; shieldPerRound += 6; hpDamageReduction += 0.15; traitFinalBonus += 10.0;
    }
    maxHp += baseMaxHp;
  }

  const bloodfuryTierIdx = getTraitTier('bloodfury');
  if (bloodfuryTierIdx >= 0) {
    bloodfuryTier = bloodfuryTierIdx + 1;
    if (bloodfuryTierIdx === 0) {
      maxHp += 16;
      symbolMult += 0.60; patternMult += 0.48;
    } else if (bloodfuryTierIdx === 1) {
      maxHp += 26;
      symbolMult += 2.30; patternMult += 1.84; luck += 10;
    } else if (bloodfuryTierIdx === 2) {
      maxHp += 40;
      symbolMult += 7.50; patternMult += 6.00; luck += 20;
      traitFinalBonus += 1.20;
    } else if (bloodfuryTierIdx === 3) {
      maxHp += 56;
      symbolMult += 18.5; patternMult += 14.8; luck += 34;
      traitFinalBonus += 3.60;
    } else if (bloodfuryTierIdx >= 4) {
      maxHp += 76;
      symbolMult += 36.0; patternMult += 28.8; luck += 52;
      traitFinalBonus += 7.60;
    }
  }

  const horsemenTier = getTraitTier('four_horsemen');
  if (horsemenTier >= 0) {
    fourHorsemenTier = horsemenTier + 1;
    fourHorsemenActive = true;
    if (horsemenTier === 0) {
      patternValues.l_corner += 0.3; patternValues.l_small += 0.6; patternValues.l_grand += 1.2;
      symbolMult += 1.00; patternMult += 1.20; luck += 8;
    } else if (horsemenTier === 1) {
      patternValues.l_corner += 0.7; patternValues.l_small += 1.4; patternValues.l_grand += 2.5;
      symbolMult += 4.2; patternMult += 4.6; luck += 16; bonusSpinsPerRound += 1;
    } else if (horsemenTier === 2) {
      patternValues.l_corner += 1.2; patternValues.l_small += 2.4; patternValues.l_grand += 4.5;
      symbolMult += 13.0; patternMult += 12.5; luck += 26; bonusSpinsPerRound += 1; traitFinalBonus += 2.0;
    } else {
      patternValues.l_corner += 2.0; patternValues.l_small += 4.0; patternValues.l_grand += 7.5;
      symbolMult += 32.0; patternMult += 28.0; luck += 42; bonusSpinsPerRound += 2; traitFinalBonus += 4.8;
    }
  }

  if (getTraitTier('beast_tamer') >= 0) {
    beastTamerActive = true;
    if (beastState?.beastId === 'beast_dragon') {
      beastPerEatSymScale += 0.036;
      beastPerEatPatScale += 0.029;
      beastPerLvSymScale += 0.32;
      beastPerLvPatScale += 0.25;
      beastPerLvLuckScale += 2.2;
      hpDamageReduction += beastState.evolved ? 0.28 : 0.20;
      shieldPerDeadline += beastState.evolved ? 12 : 6;
    } else {
      beastPerEatSymScale += 0.011;
      beastPerEatPatScale += 0.009;
      beastPerLvSymScale += 0.38;
      beastPerLvPatScale += 0.30;
      beastPerLvLuckScale += 2.5;
    }
  }

  const exorcistTier = getTraitTier('exorcist');
  if (exorcistTier === 0) {
    sixNonBlockProb *= 1 - 0.25;
    symbolMult += Math.min(60, sixBlockedTotal) * 0.04;
  } else if (exorcistTier >= 1) {
    sixNonBlockProb *= 1 - 0.50;
    symbolMult += 36.0 + Math.min(60, sixBlockedTotal) * 0.14;
    patternMult += 28.8 + Math.min(60, sixBlockedTotal) * 0.11;
    luck += 38;
    traitFinalBonus += 4.6;
  }

  const archfiendTier = getTraitTier('archfiend');
  if (archfiendTier === 0) {
    reverse666 = true;
    sixReversedDamageReduction = Math.max(sixReversedDamageReduction, 0.50);
  } else if (archfiendTier >= 1) {
    reverse666 = true;
    full666DamageImmunity = true;
    if (deadline >= 10) sixChancePercent += 5.0;
    symbolMult += 54.0;
    patternMult += 43.2;
    luck += 56;
    traitFinalBonus += 6.8;
  }

  const sovereignTier = getTraitTier('sovereign');
  if (sovereignTier === 0) {
    externalFinalMult *= 1.02;
  } else if (sovereignTier >= 1) {
    externalFinalMult *= 1.35;
    symbolMult += 34.0;
    patternMult += 27.2;
    luck += 38;
    traitFinalBonus += 4.8;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 8; }
  }

  // 4. Apply Individual Equipped Charms
  for (const owned of ownedCharms) {
    switch (owned.charmId) {
      case 'lemon_picture':
        symbolWeights.lemon += 6;
        symbolMult += 0.30;
        patternMult += 0.15;
        luck += 3;
        break;
      case 'cherry_picture':
        symbolWeights.cherry += 6;
        symbolMult += 0.30;
        patternMult += 0.15;
        break;
      case 'green_pepper':
        symbolMult += 0.25;
        luck += 6;
        ambushLuckPerDry += 6;
        break;
      case 'wooden_ruler':
        patternMult += 0.35;
        symbolMult += 0.20;
        patternValues.hor_s += 0.3;
        patternValues.vert += 0.3;
        patternValues.diag += 0.3;
        break;
      case 'piggy_bank':
        endOfRoundInterestRate += 0.03;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 200);
        symbolMult += 0.35;
        patternMult += 0.25;
        tributeFlatPerSpin += 2;
        break;
      case 'lucky_penny':
        symbolMult += 0.30;
        patternMult += 0.20;
        luck += 6;
        break;
      case 'clover_pin':
        symbolValues.clover += 2;
        symbolWeights.clover += 6;
        break;
      case 'ink_quill':
        xpCostDiscount += 0.10;
        xpBonusPerDeadline += 2;
        patternMult += 0.30;
        symbolMult += 0.20;
        break;
      case 'copper_alembic':
        symbolMult += 0.25 + augmentIds.length * 0.20;
        break;
      case 'wooden_rosary':
        symbolMult += 0.40;
        patternMult += 0.25;
        luck += 4;
        sixWipeReduction += 0.15;
        sixNonBlockProb *= 1 - 0.10;
        break;
      case 'red_candle':
        symbolMult += 0.45;
        patternMult += 0.25;
        sixPayoutPerSymbol += Math.max(20, Math.round(deadlineDebt * 0.0008));
        break;
      case 'chalk_slate':
        patternMult += 0.20 + level * 0.08;
        break;
      case 'coiled_spring':
        symbolMult += 0.25;
        patternMult += 0.25;
        break; // Active skill handled in App.tsx
      case 'tuning_fork':
        symbolMult += 0.5 + activeTraitCount * 0.12;
        break;
      case 'offering_bowl':
        symbolMult += 0.35;
        patternMult += 0.25;
        luck += 3;
        tributeFlatPerSpin += 3;
        break;
      case 'smuggler_coin':
        symbolMult += 0.6;
        luck += 2;
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 3;
        break;
      case 'blessed_ribbon':
        symbolMult += 0.35;
        patternMult += 0.25;
        symbolWeights[blessedSymbol] += 2;
        break;
      case 'cat_food':
        bonusSpinsPerRound += 1;
        symbolMult += 0.45;
        luck += 5;
        break;
      case 'cloverpet':
        symbolMult += 0.35 + Math.min(4.0, Math.floor(tickets / 4) * 0.20);
        break;
      case 'bell_picture':
        symbolValues.bell += 3;
        luck += 6;
        break;
      case 'compass_brass':
        symbolMult += 0.35;
        patternMult += 0.55;
        patternValues.diag += 1.0;
        patternValues.v_shape += 1.0;
        patternValues.inv_v += 1.0;
        break;
      case 'loaded_dice':
        symbolMult += 0.45;
        patternMult += 0.45;
        luck += 14;
        break;
      case 'golden_horseshoe':
        symbolMult += 0.50;
        patternMult += 0.30;
        luck += 10;
        symbolWeights.bell += 6;
        symbolWeights.diamond += 6;
        break;
      case 'merchant_ledger':
        xpCostDiscount += 0.10;
        rerollDiscount += 0.10;
        extraEarlyPayoffTickets += 1;
        symbolMult += 0.55;
        patternMult += 0.40;
        break;
      case 'blood_chalice':
        symbolMult += 1.15;
        patternMult += 0.55;
        spinTaxRate += 0.03;
        break;
      case 'prism_shard':
        patternMult += 0.40 + Math.min(8.0, (owned.stacks || 0) * 0.08);
        break;
      case 'six_ward_amulet':
        symbolMult += 0.40;
        patternMult += 0.55;
        luck += 5;
        sixWipeReduction += 0.2;
        break;
      case 'daemon_bell':
        if (deadline >= 10) sixChancePercent += 0.8;
        symbolMult += 0.45 + Math.min(6.0, (owned.stacks || 0) * 0.05);
        patternMult += 0.30;
        break;
      case 'alchemist_flask':
        symbolMult += 0.35;
        patternMult += 0.35 + augmentIds.length * 0.25;
        luck += 8;
        break;
      case 'hourglass_brass':
        bonusSpinsPerRound += 1;
        patternMult += 0.35;
        xpBonusPerDeadline += 2;
        break;
      case 'hunter_blindfold':
        ambushSuppressHorS = true;
        ambushBurstPerDry += 0.35;
        patternMult += 0.45;
        break;
      case 'ambush_pocketwatch':
        ambushDryFreeSpinChance += 0.25;
        ambushBurstPerDry += 0.25;
        symbolMult += 0.45;
        patternMult += 0.45;
        break;
      case 'harmony_medallion':
        patternMult += activeTraitCount * 0.15;
        rerollDiscount += 0.08;
        break;
      case 'jade_abacus_tribute':
        symbolMult += 0.45;
        patternMult += 0.35;
        tributePointMultiplier += 0.20;
        luck += 6;
        break;
      case 'corsair_compass':
        contrabandPerWinTokens += 1;
        symbolMult += 0.48;
        patternMult += 0.54;
        luck += 6;
        contrabandDiscount += 0.12;
        break;
      case 'tribute_lantern':
        symbolMult += 0.45;
        patternMult += 0.30;
        tributeFlatPerSpin += 2;
        xpBonusPerDeadline += 2;
        break;
      case 'contraband_map':
        bonusSpinsPerRound += 2;
        symbolMult += 0.3;
        luck += 5;
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 2;
        break;
      case 'blessed_incense':
        luck += 5;
        symbolMult += 0.45;
        patternMult += 0.30;
        symbolWeights[blessedSymbol] += 2;
        symbolValues[blessedSymbol] += 1;
        break;
      case 'blessed_bell':
        symbolMult += 0.30;
        symbolWeights[blessedSymbol] += 3;
        break;
      case 'blessed_prism':
        patternMult += 0.35;
        symbolWeights[blessedSymbol] += 2;
        symbolValues[blessedSymbol] += 1;
        break;
      case 'emerald_orchard_crest':
        symbolValues.lemon += 3;
        symbolValues.cherry += 3;
        symbolValues.clover += 3;
        symbolMult += 0.4;
        patternMult += activeTraitCount * 0.08;
        break;
      case 'gilded_scales':
        symbolValues.bell += 3;
        symbolValues.diamond += 3;
        symbolValues.chest += 3;
        symbolValues.seven += 3;
        symbolMult += 0.45;
        rerollDiscount += 0.10;
        break;
      case 'geometer_astrolabe':
        bonusSpinsPerRound += 1;
        patternMult += 0.65;
        patternValues.hor_l += 1.0;
        patternValues.hor_xl += 1.0;
        patternValues.cross += 1.0;
        break;
      case 'fortune_mirror':
        luck += 14;
        patternMult += augmentIds.length * 0.25;
        extraTicketOnBigPatternChance += 0.08;
        break;
      case 'crimson_hourglass':
        bonusSpinsPerRound += 1;
        symbolMult += 0.70;
        patternMult += 0.55;
        if (deadline >= 10) sixChancePercent += 1.0;
        sixWipeReduction += 0.20;
        sixPayoutPerSymbol += Math.max(30, Math.round(deadlineDebt * 0.0012));
        break;
      case 'blood_compass':
        symbolMult += 0.85;
        ambushBurstPerDry += 0.45;
        spinTaxRate += 0.02;
        break;
      case 'scholar_compass':
        xpCostDiscount += 0.10;
        xpBonusPerDeadline += 1;
        symbolMult += level * 0.10;
        break;
      case 'tribute_chalice':
        tributePointMultiplier += 0.15;
        symbolMult += 0.45;
        endOfRoundInterestRate += 0.04;
        break;
      case 'smuggler_spyglass':
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 4;
        ambushDryFreeSpinChance += 0.16;
        patternMult += 0.5;
        break;
      case 'harmony_bell':
        symbolMult += activeTraitCount * 0.10;
        patternMult += activeTraitCount * 0.08;
        luck += 8;
        break;
      case 'golden_pepper':
        luck += 15;
        symbolMult += 1.0 + (lastDeadlineWasEarly ? 0.8 : 0);
        break;
      case 'diamond_lens':
        symbolValues.diamond += 7;
        symbolWeights.diamond += 10;
        patternMult += 1.0;
        symbolMult += 0.5;
        break;
      case 'clockwork_pendulum':
        bonusSpinsPerRound += 1;
        patternMult += 1.0;
        break;
      case 'tarot_wheel':
        extraTicketOnBigPatternChance += 0.12;
        patternMult += 0.9;
        symbolMult += 0.6;
        luck += 10;
        break;
      case 'cursed_mirror':
        patternMult += 1.6;
        symbolMult += 0.8;
        patternValues.zig += 2.5;
        patternValues.zag += 2.5;
        patternValues.cross += 2.5;
        spinTaxRate += 0.02;
        break;
      case 'treasure_magnet':
        symbolValues.chest += 9;
        symbolWeights.chest += 10;
        symbolMult += 0.8;
        endOfRoundInterestRate += 0.06;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 5000);
        break;
      case 'harvest_scythe':
        symbolMult += 0.6 + Math.min(6.0, (owned.stacks || 0) * 0.04);
        break;
      case 'vault_key':
        extraCharmSlots += 1;
        symbolMult += 1.8;
        patternMult += 1.4;
        break;
      case 'hex_pact_scroll':
        if (deadline >= 10) sixChancePercent += 1.2;
        symbolMult += 1.2 + Math.min(12, owned.stacks || 0) * 0.55;
        patternMult += 0.9;
        break;
      case 'sigil_amplifier':
        patternMult += 0.7 + Math.min(6.0, (owned.stacks || 0) * 0.06);
        sixPayoutPerSymbol += Math.max(40, Math.round(deadlineDebt * 0.0014));
        break;
      case 'grand_lexicon':
        symbolMult += level * 0.16;
        patternMult += level * 0.12;
        xpCostDiscount += 0.10;
        break;
      case 'transmutation_stone':
        symbolMult += augmentIds.length * 0.6;
        patternMult += augmentIds.length * 0.45;
        break;
      case 'dean_monocle':
        luck += level * 3;
        symbolMult += level * 0.12;
        break;
      case 'crimson_abacus':
        sixWipeReduction += 0.25;
        symbolMult += 1.8;
        patternMult += 1.4;
        endOfRoundInterestRate += 0.08;
        break;
      case 'patient_blade':
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.25);
        symbolMult += 1.2;
        ambushBurstPerDry += 0.55;
        break;
      case 'choir_prism':
        symbolMult += activeTraitCount * 0.14;
        patternMult += activeTraitCount * 0.11;
        luck += 1;
        break;
      case 'gilded_censer':
        tributePointMultiplier += 0.2;
        symbolMult += 0.9;
        patternMult += 0.5;
        break;
      case 'black_flag_ledger':
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 8;
        symbolMult += 1.0;
        patternMult += 0.65;
        break;
      case 'blessed_altar':
        symbolMult += 0.8;
        patternMult += 0.5;
        symbolWeights[blessedSymbol] += 3;
        symbolValues[blessedSymbol] += 1;
        tributePointMultiplier += 0.12;
        break;
      case 'eye_of_providence':
        patternMult += 2.8;
        luck += 22;
        patternValues.eye = Math.round(patternValues.eye * 1.35 * 10) / 10;
        patternValues.frame = Math.round(patternValues.frame * 1.35 * 10) / 10;
        patternValues.jackpot = Math.round(patternValues.jackpot * 1.35 * 10) / 10;
        break;
      case 'crimson_seven_crown':
        symbolValues.seven += 12;
        symbolWeights.seven += 15;
        symbolMult += 2.5;
        patternMult += 1.2;
        break;
      case 'philosopher_clover':
        symbolMult += 2.2;
        patternMult += 1.8;
        luck += 20;
        break;
      case 'grand_chronometer':
        bonusSpinsPerRound += 2;
        symbolMult += 1.8;
        patternMult += 1.2;
        endOfRoundInterestRate += 0.12;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 40000);
        break;
      case 'abyssal_contract':
        symbolMult += 3.8;
        patternMult += 2.6;
        spinTaxRate += 0.04;
        if (deadline >= 10) sixChancePercent += 1.0;
        break;
      case 'celestial_astrolabe':
        symbolMult += level * 0.28;
        patternMult += level * 0.24;
        extraCharmSlots += 1;
        break;
      case 'eclipse_sniper':
        ambushBurstPerDry += 1.10;
        ambushDryFreeSpinChance += 0.25;
        symbolMult += 2.4;
        patternMult += 1.8;
        break;
      case 'symphony_crown':
        symbolMult += activeTraitCount * 0.24;
        patternMult += activeTraitCount * 0.20;
        tributePointMultiplier += 0.50;
        break;
      case 'contraband_admiral':
        contrabandPerWinTokens += 2;
        contrabandPerBigPatternTokens += 2;
        contrabandBossKillTokens += 8;
        contrabandDiscount += 0.12;
        symbolMult += 2.2;
        patternMult += 1.5;
        break;
      case 'contraband_cannon':
        symbolMult += 2.5;
        patternMult += 1.8;
        luck += 12;
        contrabandPerBigPatternTokens += 3;
        contrabandBossKillTokens += 10;
        break;
      case 'blessed_halo':
        symbolMult += 1.8;
        patternMult += 1.4;
        symbolWeights[blessedSymbol] += 5;
        symbolValues[blessedSymbol] += 3;
        break;
      case 'exorcist_cross':
        symbolMult += 0.40;
        patternMult += 0.35;
        break;
      case 'lucifer_mask':
        if (deadline >= 10) sixChancePercent += 2.0;
        symbolMult += 2.5;
        patternMult += 1.5;
        break;
      case 'sovereign_diadem':
        symbolMult += 1.2;
        patternMult += 1.0;
        break;
      case 'cracked_bone_die':
        symbolMult += 0.35;
        patternMult += 0.25;
        luck += 8;
        patternValues.frame += 1.0;
        patternValues.jackpot += 1.0;
        break;
      case 'obsidian_d6':
        symbolMult += 0.45;
        patternMult += 0.55;
        luck += 6;
        patternValues.jackpot += 3.0;
        break;
      case 'apocalypse_shaker':
        bonusSpinsPerRound += 1;
        symbolMult += 0.55;
        patternMult += 0.35;
        luck += 5;
        patternValues.jackpot += 3.0;
        break;
      case 'fated_ivory_die':
        symbolMult += 0.80;
        patternMult += 0.65;
        luck += 6;
        symbolWeights[blessedSymbol] += 3;
        patternValues.jackpot += 5.0;
        doomsdayMinFace += 1;
        break;
      case 'hellfire_cube':
        symbolMult += 1.40;
        patternMult += 1.10;
        doomsdayExtraCells += 1;
        patternValues.jackpot += 5.0;
        doomsdayJackpotBonus += 0.06;
        spinTaxRate += 0.02;
        break;
      case 'cataclysm_prism_die':
        symbolMult += activeTraitCount * 0.18;
        patternMult += activeTraitCount * 0.15;
        patternValues.jackpot += activeTraitCount * 1.0;
        doomsdayMinFace += 1;
        break;
      case 'omega_doomsday_die':
        symbolMult += 3.20;
        patternMult += 2.60;
        luck += 20;
        doomsdayExtraCells += 1;
        patternValues.jackpot += 10.0;
        doomsdayJackpotBonus += 0.10;
        break;
      case 'iron_buckler':
        shieldPerDeadline += 5;
        aegisCharmSymPer10 += 0.05;
        symbolWeights.clover += 2;
        break;
      case 'vital_talisman':
        maxHp += 10;
        shieldPerDeadline += 4;
        aegisCharmPatPer10 += 0.04;
        patternMult += 0.20;
        break;
      case 'bastion_plate':
        shieldPerDeadline += 8;
        shieldPerRound += 3;
        aegisCharmPatPer10 += 0.09;
        break;
      case 'gilded_aegis_coin':
        maxHp += 12;
        shieldPerDeadline += 6;
        aegisCharmSymPer10 += 0.08;
        endOfRoundInterestRate += 0.03;
        break;
      case 'sanctuary_bell':
        maxHp += 15;
        shieldPerDeadline += 6;
        shieldPerRound += 2;
        aegisCharmSymPer10 += 0.16;
        symbolWeights[blessedSymbol] += 3;
        break;
      case 'aegis_prism':
        shieldPerDeadline += 6;
        aegisCharmPatPer10 += 0.16;
        symbolMult += augmentIds.length * 0.28;
        break;
      case 'fortress_heart':
        maxHp += 25;
        shieldPerDeadline += 9;
        shieldPerRound += 3;
        aegisCharmSymPer10 += 0.26;
        aegisCharmPatPer10 += 0.20;
        symbolValues.diamond += 5;
        symbolValues.seven += 5;
        break;
      case 'eternal_citadel_sigil':
        maxHp += 20;
        shieldPerDeadline += 9 + activeTraitCount;
        symbolMult += activeTraitCount * 0.16;
        aegisCharmPatPer10 += 0.22;
        break;
      case 'celestial_bulwark':
        maxHp += 35;
        shieldPerDeadline += 12;
        shieldPerRound += 3;
        aegisCharmSymPer10 += 0.42;
        aegisCharmPatPer10 += 0.34;
        symbolMult += Math.min(200, shield) * 0.06;
        break;
      case 'thorn_band':
        symbolMult += 0.25;
        bfCharmSymPer10 += 0.15;
        bfCharmPatPer10 += 0.12;
        luck += 5;
        break;
      case 'blood_shard':
        symbolMult += 0.25;
        bfCharmSymPer10 += 0.14;
        patternMult += 0.30;
        luck += 6;
        break;
      case 'crimson_fang':
        bfCharmSymPer10 += 0.20;
        bfCharmPatPer10 += 0.16;
        sixWipeReduction += 0.18;
        break;
      case 'scarlet_quill':
        bfCharmPatPer10 += 0.18;
        symbolMult += level * 0.10;
        xpBonusPerDeadline += 2;
        break;
      case 'martyr_dice':
        bfCharmSymPer10 += 0.32;
        bfCharmPatPer10 += 0.25;
        hasMartyrDice = true;
        break;
      case 'crimson_corsair_blade':
        bfCharmSymPer10 += 0.30;
        bfCharmPatPer10 += 0.24;
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 6;
        break;
      case 'soul_socket_pact':
        maxHp -= 25;
        symbolMult += 1.80;
        patternMult += 1.40;
        bfCharmSymPer10 += 0.42;
        extraCharmSlots += 1;
        break;
      case 'hemorrhage_chalice':
        shieldPerDeadline += 8;
        bfCharmSymPer10 += 0.38;
        aegisCharmPatPer10 += 0.22;
        break;
      case 'heart_of_crimson_abyss':
        symbolMult += 2.60;
        patternMult += 2.10;
        bfCharmSymPer10 += 0.72;
        bfCharmPatPer10 += 0.58;
        hasHeartOfCrimsonAbyss = true;
        break;
      case 'pale_warhorse':
        symbolMult += 0.15;
        patternMult += 0.20;
        patternValues.l_corner += 0.10;
        patternValues.l_small += 0.20;
        break;
      case 'crimson_warhorse':
        symbolMult += 2.20;
        patternMult += 2.50;
        patternValues.l_small += 2.4;
        patternValues.l_grand += 5.0;
        bonusSpinsPerRound += 1;
        break;
      case 'obsidian_warhorse':
        symbolMult += 4.80;
        patternMult += 5.40;
        patternValues.l_small += 5.0;
        patternValues.l_grand += 11.0;
        hasObsidianWarhorse = true;
        break;
      case 'beast_deer':
      case 'beast_cat':
      case 'beast_dragon':
        beastTamerActive = true;
        break;
      // Nurgle 8 Relics
      case 'nurgle_censer':
        symbolMult += 0.45;
        patternMult += 0.36;
        maxHp += 6;
        break;
      case 'nurgle_plague_plate':
        symbolMult += 0.35;
        patternMult += 0.28;
        shieldPerDeadline += 4;
        maxHp += 8;
        hpDamageReduction += 0.04;
        break;
      case 'nurgle_blight_vial':
        symbolMult += 0.75 + augmentIds.length * 0.25;
        patternMult += 0.60;
        luck += 10;
        if (nurgleTierIdx >= 0) nurglePerStackBonus += 0.03;
        break;
      case 'nurgle_rot_bell':
        symbolMult += 0.95;
        patternMult += 0.76;
        sixWipeReduction += 0.15;
        break;
      case 'nurgle_plague_cleaver':
        symbolMult += 2.20;
        patternMult += 1.75;
        luck += 14;
        traitFinalBonus += 0.15;
        break;
      case 'nurgle_tithe_cauldron':
        symbolMult += 2.40;
        patternMult += 1.92;
        luck += 16;
        tributePointMultiplier += 0.20;
        if (nurgleTierIdx >= 0) nurgleEndRoundHeal += 2;
        break;
      case 'nurgle_warp_spore':
        symbolMult += 3.60;
        patternMult += 2.90;
        luck += 22;
        traitFinalBonus += 0.45;
        break;
      case 'nurgle_lantern_pestilence':
        symbolMult += 6.80;
        patternMult += 5.40;
        luck += 34;
        traitFinalBonus += 1.20;
        maxHp += 20;
        if (nurgleMaxCells > 0) nurgleMaxCells = Math.min(15, nurgleMaxCells + 2);
        break;
      // Slaanesh 8 Relics
      case 'slaanesh_sonic_amp':
        symbolMult += 0.50;
        patternMult += 0.40;
        luck += 8;
        break;
      case 'slaanesh_gilded_mirror':
        symbolMult += 0.40;
        patternMult += 0.32;
        luck += 6;
        symbolValues[blessedSymbol] += 1;
        symbolWeights[blessedSymbol] += 2;
        break;
      case 'slaanesh_velvet_ledger':
        symbolMult += 0.80;
        patternMult += 0.65;
        luck += 10;
        rerollDiscount += 0.05;
        break;
      case 'slaanesh_hex_chalice':
        symbolMult += 1.00 + (chaosState?.slaaneshEcstasy ?? 0) * 0.25;
        patternMult += 0.80;
        luck += 12;
        sixWipeReduction += 0.15;
        break;
      case 'slaanesh_prism_chord':
        symbolMult += 2.30;
        patternMult += 1.85;
        luck += 18;
        if (slaaneshEncoreRatio > 0) slaaneshEncoreRatio += 0.12;
        break;
      case 'slaanesh_ecstasy_whip':
        symbolMult += 2.60;
        patternMult += 2.10;
        maxHp += 24;
        bfCharmSymPer10 += 0.45;
        bfAugLuckPer10 += 3;
        break;
      case 'slaanesh_screaming_saber':
        symbolMult += 4.00;
        patternMult += 3.20;
        luck += 24;
        traitFinalBonus += 0.55;
        break;
      case 'slaanesh_phoenix_symphony':
        symbolMult += 7.20;
        patternMult += 5.80;
        luck += 38;
        traitFinalBonus += 1.35;
        if (slaaneshEncoreRatio > 0) slaaneshEncoreRatio += 0.20;
        if (slaaneshMaxEcstasy > 0) slaaneshMaxEcstasy += 2;
        break;
      // Orks Da Xanh 8 Relics
      case 'orks_shoota':
        symbolMult += 0.45;
        patternMult += 0.36;
        symbolWeights.lemon += 6;
        break;
      case 'orks_freebooterz_teef':
        symbolMult += 0.40;
        patternMult += 0.32;
        sellRefundBonus += 0.20;
        break;
      case 'orks_kommandos_paint':
        symbolMult += 0.80;
        patternMult += 0.65;
        luck += 10;
        sixWipeReduction += 0.20;
        orksHasKommandos = true;
        break;
      case 'orks_evil_sunz_banner':
        bonusSpinsPerRound += 1;
        symbolMult += 0.90;
        patternMult += 0.72;
        orksHasEvilSunz = true;
        break;
      case 'orks_bad_moons_chest':
        symbolMult += 2.20;
        patternMult += 1.75;
        symbolValues.lemon += 5;
        symbolValues.bell += 5;
        symbolValues.chest += 5;
        symbolValues.seven += 5;
        break;
      case 'orks_mekboy_wrench':
        symbolMult += 2.40 + augmentIds.length * 0.35;
        patternMult += 1.90;
        orksMekboyBonusDakka += Math.floor(augmentIds.length / 3);
        orksMisfireHalved = true;
        break;
      case 'orks_shokk_attack_gun':
        symbolMult += 4.00;
        patternMult += 3.20;
        luck += 22;
        traitFinalBonus += 0.50;
        break;
      case 'orks_stompa':
        symbolMult += 7.60;
        patternMult += 6.00;
        luck += 36;
        traitFinalBonus += 1.50;
        maxHp += 20;
        break;
      // Bầy Đàn Tyranids 8 Relics
      case 'tyranids_termagant_claws':
        symbolMult += 0.45;
        patternMult += 0.36;
        break;
      case 'tyranids_biovore_gland':
        symbolMult += 0.40;
        patternMult += 0.32;
        maxHp += 8;
        break;
      case 'tyranids_lictor_senses':
        symbolMult += 0.75;
        patternMult += 0.60;
        luck += 10;
        break;
      case 'tyranids_carnifex_carapace':
        symbolMult += 0.85;
        patternMult += 0.70;
        shieldPerDeadline += 6;
        maxHp += 12;
        break;
      case 'tyranids_zoanthrope_node':
        symbolMult += 1.90 + level * 0.10;
        patternMult += 1.55;
        luck += 16;
        tyranidsBiomassSpeedMult += 0.15;
        xpCostDiscount += 0.10;
        break;
      case 'tyranids_digestion_pool':
        symbolMult += 2.20 + augmentIds.length * 0.20;
        patternMult += 1.80;
        sellRefundBonus += 0.15;
        break;
      case 'tyranids_norn_emissary':
        symbolMult += 3.80;
        patternMult += 3.00;
        luck += 24;
        traitFinalBonus += 0.50;
        break;
      case 'tyranids_leviathan_heart':
        symbolMult += 5.80;
        patternMult += 4.65;
        luck += 34;
        traitFinalBonus += 1.00;
        maxHp += 24;
        sixNonBlockProb *= 1 - 0.30;
        break;
      // Kỵ Sĩ Đế Chế 8 Relics
      case 'knights_questoris_plate':
        symbolMult += 0.40;
        patternMult += 0.32;
        maxHp += 6;
        break;
      case 'knights_sacristan_edict':
        symbolMult += 0.35;
        patternMult += 0.28;
        break;
      case 'knights_ion_shield':
        symbolMult += 0.70;
        patternMult += 0.56;
        shieldPerDeadline += 4;
        break;
      case 'knights_reaper_chainsword':
        symbolMult += 0.95;
        patternMult += 0.76;
        luck += 10;
        break;
      case 'knights_thermal_cannon':
        symbolMult += 2.00;
        patternMult += 1.60;
        luck += 14;
        break;
      case 'knights_auspex_relay':
        symbolMult += 2.20;
        patternMult += 1.75;
        luck += 16;
        knightsAuspexBonus += 1.2;
        break;
      case 'knights_castellan_core':
        symbolMult += 3.80;
        patternMult += 3.00;
        luck += 22;
        traitFinalBonus += 0.45;
        break;
      case 'knights_imperator_seal':
        symbolMult += 5.40;
        patternMult += 4.30;
        luck += 30;
        traitFinalBonus += 0.90;
        maxHp += 20;
        knightsImperatorAura = true;
        knightsPatternBonus += 0.10;
        break;
      // Biệt Đội Tử Vệ (Deathwatch) 5 Relics
      case 'deathwatch_corvus_plate':
        symbolMult += 0.40;
        patternMult += 0.32;
        maxHp += 6;
        deathwatchPenaltyReduction += 2;
        break;
      case 'deathwatch_kraken_rounds':
        symbolMult += 0.75;
        patternMult += 0.60;
        symbolWeights.lemon += 4;
        break;
      case 'deathwatch_xenophase_blade': {
        const dwStacks = Math.min(20, Math.max(0, deathwatchState?.completedCount ?? 0));
        symbolMult += 2.10 + dwStacks * 0.28;
        patternMult += 1.70 + dwStacks * 0.22;
        luck += 14;
        break;
      }
      case 'deathwatch_inquisitor_edict':
        symbolMult += 3.80;
        patternMult += 3.00;
        luck += 22;
        traitFinalBonus += 0.40;
        break;
      case 'deathwatch_fortress_seal':
        symbolMult += 6.20;
        patternMult += 4.95;
        luck += 34;
        traitFinalBonus += 1.10;
        maxHp += 20;
        deathwatchPenaltyImmunity = true;
        break;
      default:
        break;
    }
  }

  // Apply active Slaanesh Ecstasy & Deadline Reroll scaling (after charm cap bonuses)
  if (slaaneshTier > 0) {
    const activeEcstasy = Math.min(
      slaaneshMaxEcstasy,
      Math.max(0, chaosState?.slaaneshEcstasy ?? 0)
    );
    if (activeEcstasy > 0) {
      symbolMult += activeEcstasy * 0.60 * nsRivalryMult;
      luck += Math.round(activeEcstasy * 4 * nsRivalryMult);
    }
    if (slaaneshTier >= 3) {
      const rerolls = Math.min(3, Math.max(0, chaosState?.slaaneshDeadlineRerolls ?? 0));
      slaaneshRerollBonus = Math.round(rerolls * 0.06 * 100) / 100;
      traitFinalBonus += slaaneshRerollBonus * nsRivalryMult;
    }
  }

  // 5. Apply Augments
  for (const augId of augmentIds) {
    switch (augId) {
      case 'silver_auspex_scanner':
        symbolMult += 0.55;
        patternMult += 0.45;
        luck += 8;
        rerollDiscount += 0.10;
        patternValues.hor_s += 0.6;
        patternValues.vert += 0.6;
        break;
      case 'silver_fast_learner':
        xpCostDiscount += 0.15;
        break;
      case 'silver_ticket_windfall':
        extraEarlyPayoffTickets += 1;
        symbolMult += 0.35;
        break;
      case 'silver_pattern_polish':
        patternMult += 0.55;
        symbolMult += 0.35;
        patternValues.hor_l += 0.5;
        patternValues.diag += 0.5;
        break;
      case 'silver_lucky_charm_core':
        luck += 10;
        symbolMult += 0.50;
        patternMult += 0.40;
        break;
      case 'silver_spare_gears':
        bonusSpinsPerRound += 1;
        redButtonBonusCharges += 1;
        break;
      case 'silver_six_ward':
        sixNonBlockProb *= 1 - 0.25;
        sixWipeReduction += 0.30;
        symbolMult += 0.45;
        luck += 6;
        break;
      case 'silver_six_tribute':
        symbolMult += 0.55;
        patternMult += 0.45;
        sixPayoutPerSymbol += Math.max(35, Math.round(deadlineDebt * 0.0015));
        break;
      case 'silver_art_of_waiting':
        ambushBurstPerDry += 0.35;
        ambushDryFreeSpinChance += 0.20;
        symbolMult += 0.45;
        patternMult += 0.35;
        break;
      case 'silver_smuggler_stash':
        tributePointMultiplier += 0.20;
        symbolMult += 0.40;
        break;
      case 'silver_blessed_omen':
        symbolWeights[blessedSymbol] += 7;
        symbolValues[blessedSymbol] += 2;
        symbolMult += 0.40;
        break;
      case 'gold_compound_vault':
        endOfRoundInterestRate += 0.05;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 8000, Math.round(deadlineDebt * 0.05));
        symbolMult += 1.40;
        patternMult += 1.10;
        break;
      case 'gold_kaleidoscope':
        patternMult += 1.80;
        symbolMult += 1.20;
        patternValues.v_shape += 1.5;
        patternValues.inv_v += 1.5;
        patternValues.zig += 1.5;
        patternValues.zag += 1.5;
        patternValues.cross += 1.5;
        break;
      case 'gold_seven_reactor':
        symbolValues.seven += 6;
        symbolValues.diamond += 6;
        symbolWeights.seven += 6;
        symbolWeights.diamond += 6;
        symbolMult += 1.50;
        patternMult += 1.20;
        break;
      case 'gold_overclocked_lever':
        bonusSpinsPerRound += 2;
        luck += 14;
        symbolMult += 1.00;
        break;
      case 'gold_rogue_trade_charter':
        rerollDiscount += 0.35;
        sellRefundBonus += 0.45;
        symbolMult += 1.45;
        patternMult += 1.15;
        break;
      case 'gold_altar_of_six':
        if (deadline >= 10) sixChancePercent += 2.5;
        symbolMult += 2.20;
        patternMult += 1.80;
        sixWipeReduction += 0.40;
        break;
      case 'gold_holy_exorcism':
        sixNonBlockProb *= 1 - 0.40;
        symbolMult += 1.70;
        patternMult += 1.35;
        luck += 16;
        break;
      case 'gold_academy_grant':
        xpCostDiscount += 0.22;
        symbolMult += level * 0.22;
        patternMult += level * 0.18;
        break;
      case 'gold_storm_coiler':
        ambushSuppressHorS = true;
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.30);
        ambushBurstPerDry += 0.65;
        symbolMult += 1.40;
        patternMult += 1.10;
        break;
      case 'gold_grand_harmony':
        symbolMult += activeTraitCount * 0.60;
        patternMult += activeTraitCount * 0.48;
        tributePointMultiplier += activeTraitCount * 0.05;
        break;
      case 'gold_divine_favor':
        symbolWeights[blessedSymbol] += 14;
        symbolValues[blessedSymbol] += 5;
        symbolMult += 1.50;
        patternMult += 1.20;
        break;
      case 'prismatic_clover_singularity':
        symbolMult += 6.20;
        patternMult += 5.00;
        luck += 36;
        externalFinalMult *= 1.10;
        break;
      case 'prismatic_golden_expansion':
        extraCharmSlots += 1;
        symbolMult += 2.50;
        patternMult += 2.00;
        break;
      case 'prismatic_grand_architect':
        patternMult += 5.50;
        symbolMult += 4.00;
        patternValues.eye += 4.5;
        patternValues.wings += 4.5;
        patternValues.frame += 4.5;
        patternValues.jackpot += 4.5;
        break;
      case 'prismatic_devils_bargain':
        symbolMult += 10.0;
        patternMult += 8.0;
        externalFinalMult *= 1.28;
        spinTaxRate += 0.20;
        break;
      case 'prismatic_infinite_wheel':
        bonusSpinsPerRound += 3;
        luck += 26;
        symbolMult += 4.20;
        patternMult += 3.40;
        break;
      case 'prismatic_omni_synergy':
        symbolMult += 3.40;
        patternMult += 2.70;
        break;
      case 'prismatic_fate_reversal':
        if (deadline >= 10) sixChancePercent += 3.5;
        symbolMult += 4.60;
        patternMult += 3.60;
        reverse666 = true;
        full666DamageImmunity = true;
        break;
      case 'prismatic_demon_lord_seal':
        if (deadline >= 10) sixChancePercent += 4.5;
        externalFinalMult *= 1.18;
        sixWipeReduction += 0.65;
        break;
      case 'prismatic_level13_ascension':
        symbolMult += level * 0.60;
        patternMult += level * 0.48;
        break;
      case 'prismatic_black_armada':
        contrabandDiscount += 0.35;
        contrabandPerWinTokens += 6;
        symbolMult += 3.80;
        patternMult += 3.00;
        break;
      case 'prismatic_tribute_overflow':
        tributePointMultiplier *= 1.65;
        symbolMult += 4.20;
        patternMult += 4.20;
        break;
      case 'silver_merchant_ledger':
        vaultCarryoverRatio += 0.10;
        rerollDiscount += 0.16;
        symbolMult += 0.40;
        break;
      case 'silver_fruit_fertilizer':
        symbolValues.lemon += 2;
        symbolValues.cherry += 2;
        symbolValues.clover += 2;
        symbolWeights.clover += 6;
        symbolMult += 0.50;
        patternMult += 0.40;
        break;
      case 'silver_doom_die_shard':
        patternValues.frame += 5.0;
        patternValues.jackpot += 5.0;
        patternMult += 0.65;
        symbolMult += 0.45;
        doomsdayMinFace += 1;
        break;
      case 'silver_crimson_battery':
        redButtonBonusCharges += 1;
        symbolMult += 0.60;
        patternMult += 0.48;
        break;
      case 'gold_vault_monopoly':
        vaultCarryoverRatio += 0.16;
        endOfRoundInterestRate += 0.06;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 8000, Math.round(deadlineDebt * 0.04));
        symbolMult += 1.60;
        patternMult += 1.30;
        break;
      case 'gold_chaos_dice_forge':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayExtraCells += 1;
        patternValues.jackpot += 6.0;
        patternMult += 1.80;
        symbolMult += 1.40;
        break;
      case 'gold_ticket_mint':
        extraEarlyPayoffTickets += 2;
        extraTicketOnBigPatternChance += 0.14;
        symbolMult += 1.10;
        patternMult += 0.90;
        break;
      case 'gold_treasure_vault':
        symbolValues.bell += 6;
        symbolValues.diamond += 6;
        symbolValues.chest += 6;
        symbolValues.seven += 6;
        symbolMult += 1.60;
        patternMult += 1.25;
        luck += 12;
        break;
      case 'gold_chronos_sprint':
        bonusSpinsPerRound += 2;
        patternMult += 1.70;
        symbolMult += 1.35;
        sellRefundBonus += 0.25;
        break;
      case 'prismatic_deity_herald':
        externalFinalMult *= unlockedDeitySet.size > 0 ? 1.15 : 1.0;
        luck += 24;
        extraCharmSlots += 1;
        break;
      case 'prismatic_miracle_clover':
        symbolValues.clover += 14;
        symbolWeights.clover += 24;
        symbolMult += 5.40;
        patternMult += 4.40;
        luck += 34;
        break;
      case 'prismatic_apocalypse_engine':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayMinFace = Math.max(doomsdayMinFace, 4);
        doomsdayExtraCells += 1;
        doomsdayJackpotBonus += 0.12;
        patternValues.jackpot += 10.0;
        patternMult += 4.50;
        symbolMult += 4.50;
        break;
      case 'prismatic_eternal_treasury':
        vaultCarryoverRatio += 0.20;
        endOfRoundInterestRate += 0.12;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 60000, Math.round(deadlineDebt * 0.065));
        rerollDiscount += 0.30;
        symbolMult += 4.50;
        patternMult += 3.60;
        break;
      case 'prismatic_skyfall_patterns':
        for (const pid of [
          'hor_l', 'hor_xl', 'v_shape', 'inv_v', 'zig', 'zag', 'cross', 'wings', 'eye', 'frame', 'jackpot',
        ] as PatternId[]) {
          patternValues[pid] = Math.round(patternValues[pid] * 1.20 * 10) / 10;
        }
        patternMult += 4.50;
        break;
      case 'prismatic_mythic_forge': {
        extraCharmSlots += 1;
        let legendaryCount = 0;
        for (let i = 0; i < ownedCharms.length; i++) {
          const def = CHARM_MAP[ownedCharms[i].charmId];
          if (def?.rarity === 'legendary') legendaryCount += 1;
        }
        symbolMult += legendaryCount * 2.20;
        patternMult += legendaryCount * 1.75;
        break;
      }
      case 'prismatic_golden_harvest':
        for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
          const sid = CORE_SYMBOL_IDS[i];
          symbolValues[sid] = Math.round(symbolValues[sid] * 1.20);
        }
        symbolMult += 4.20;
        luck += 22;
        break;
      case 'prismatic_void_breaker':
        hasVoidBreakerAugment = true;
        externalFinalMult *= 1.14;
        bonusSpinsPerRound += 2;
        symbolMult += 2.50;
        luck += 22;
        break;
      case 'prismatic_lucky_resonance':
        luck += 55;
        fortuneCritChanceBonus += 0.12;
        patternMult += 4.80;
        symbolMult += 4.20;
        break;
      case 'prismatic_red_overdrive':
        redButtonBonusCharges += 4;
        symbolMult += 4.80;
        patternMult += 3.80;
        bonusSpinsPerRound += 3;
        break;
      case 'prismatic_celestial_blessing':
        symbolWeights[blessedSymbol] += 24;
        symbolValues[blessedSymbol] += 10;
        externalFinalMult *= 1.16;
        symbolMult += 3.60;
        break;
      case 'prismatic_chaos_crown':
        symbolMult += 3.40;
        patternMult += 3.40;
        luck += 24;
        extraCharmSlots += 1;
        bonusSpinsPerRound += 1;
        spinTaxRate += 0.08;
        break;
      case 'silver_iron_ward':
        maxHp += 15;
        shieldPerDeadline += 6;
        symbolMult += 0.40;
        patternMult += 0.32;
        break;
      case 'silver_blood_dividend':
        bfCharmSymPer10 += 0.35;
        break;
      case 'silver_vital_spring':
        healOnPayoff += 5;
        aegisCharmPatPer10 += 0.20;
        symbolMult += 0.35;
        break;
      case 'silver_beast_treat':
        beastSpitCoinsMult *= 1.15;
        beastXpBonusFlat += 1;
        beastPerEatSymScale += 0.003;
        beastPerEatPatScale += 0.002;
        symbolMult += 0.50;
        break;
      case 'gold_aegis_fortress':
        maxHp += 30;
        shieldPerDeadline += 10;
        shieldPerRound += 2;
        aegisCharmSymPer10 += 0.45;
        aegisCharmPatPer10 += 0.36;
        break;
      case 'gold_berserker_pact':
        bfCharmSymPer10 += 0.85;
        bfCharmPatPer10 += 0.68;
        bfAugLuckPer10 += 4;
        hasGoldBerserkerPact = true;
        break;
      case 'gold_sanguinary_rite':
        hpCostDiscount += 0.40;
        maxHp += 20;
        hpDamageReduction += 0.10;
        symbolMult += 1.65;
        patternMult += 1.30;
        break;
      case 'gold_beast_symbiosis':
        beastXpMult += 0.30;
        beastSpitCoinsMult *= 1.25;
        beastPerLvSymScale += 0.45;
        beastPerLvPatScale += 0.36;
        beastPerLvLuckScale += 2;
        break;
      case 'prismatic_immortal_citadel':
        maxHp += 45;
        hpDamageReduction += 0.18;
        shieldPerDeadline += 10;
        aegisCharmSymPer10 += 0.55;
        aegisCharmPatPer10 += 0.44;
        break;
      case 'prismatic_crimson_ascension':
        bfCharmSymPer10 += 1.15;
        bfCharmPatPer10 += 0.92;
        bfAugLuckPer10 += 8;
        hasPrismaticCrimsonAscension = true;
        break;
      case 'prismatic_soul_forged_vault':
        maxHp -= 30;
        spinTaxRate += 0.10;
        healOnPayoff += 6;
        shieldPerDeadline += 6;
        symbolMult += 3.60;
        patternMult += 2.90;
        extraCharmSlots += 2;
        break;
      case 'prismatic_beast_overlord':
        bonusSpinsPerRound += 2;
        beastXpMult += 0.40;
        beastSpitCoinsMult *= 1.40;
        beastPerLvSymScale += 0.75;
        beastPerLvPatScale += 0.60;
        beastPerLvLuckScale += 4;
        if (beastState?.evolved) externalFinalMult *= 1.16;
        break;
      default:
        break;
    }
  }

  // Strictly gate Raven Guard trait mechanics so stray charms/augments never activate Ambush without breakpoint (2)
  if (ambushTier < 0) {
    ambushSuppressHorS = false;
    ambushCanSuppressDiag = false;
    ambushSuppressDiag = false;
    ambushLuckPerDry = 0;
    ambushBurstPerDry = 0;
    ambushDryFreeSpinChance = 0;
    ambushKeepStreakRatio = 0;
    ambushBurstCap = 1;
  }

  // Biologis Magos (6+): Apply permanent stat stamps from Upgraded STCs
  if (biologisUpgradedAugments.length > 0) {
    let activeUpgradedCount = 0;
    for (let i = 0; i < biologisUpgradedAugments.length; i++) {
      const b = biologisUpgradedAugments[i];
      if (augmentIds.includes(b.augmentId)) {
        symbolMult += b.symMult;
        patternMult += b.patMult;
        luck += b.luck;
        activeUpgradedCount += 1;
      }
    }
    if (alchemistTier >= 5 && activeUpgradedCount > 0) {
      const bioValAdd = activeUpgradedCount * 2;
      for (let i = 0; i < SYMBOL_LIST.length; i++) {
        symbolValues[SYMBOL_LIST[i].id] += bioValAdd;
      }
      externalFinalMult *= 1 + Math.min(0.48, activeUpgradedCount * 0.08);
    }
  }

  // Apply Ambush accumulated dry-spin Luck!
  if (drySpinStreak > 0 && ambushLuckPerDry > 0) {
    luck += drySpinStreak * ambushLuckPerDry;
  }

  // Combine Beast Tamer passive stats (separate scaling curves for Dragon vs Deer/Cat)
  if (beastTamerActive && beastState && beastState.beastId) {
    const isDragon = beastState.beastId === 'beast_dragon';
    const cappedEatStacks = Math.min(beastMaxEatStacks, beastState.eatStatStacks);
    const baseSym = isDragon
      ? beastState.evolved ? 2.8 : 0.90
      : beastState.evolved ? 2.9 : 0.95;
    const basePat = isDragon
      ? beastState.evolved ? 2.2 : 0.72
      : beastState.evolved ? 2.3 : 0.75;
    const baseLuck = isDragon
      ? beastState.evolved ? 14 : 5
      : beastState.evolved ? 14 : 5;

    beastBonusSymMult =
      Math.round(
        (baseSym +
          cappedEatStacks * beastPerEatSymScale +
          (beastState.level - 1) * beastPerLvSymScale) *
          100
      ) / 100;
    beastBonusPatMult =
      Math.round(
        (basePat +
          cappedEatStacks * beastPerEatPatScale +
          (beastState.level - 1) * beastPerLvPatScale) *
          100
      ) / 100;
    beastBonusLuck = baseLuck + (beastState.level - 1) * beastPerLvLuckScale;

    symbolMult += beastBonusSymMult;
    patternMult += beastBonusPatMult;
    luck += beastBonusLuck;
    if (beastState.evolved) {
      traitFinalBonus += isDragon ? 0.55 : 0.65;
    }

    if (beastState.permanentCloverBonus > 0) {
      symbolValues.clover += beastState.permanentCloverBonus;
    }

    beastSpitLevelMult = 1.0 + (beastState.level - 1) * 0.05;
    if (beastState.evolved) {
      beastSpitPercent = 0.04;
    }
  }

  // 6. Apply Red Button & Consumable round buffs
  const wb = roundBuffs.symbolWeightBoost;
  for (const symId in wb) {
    const add = wb[symId as CoreSymbolId];
    if (add) symbolWeights[symId as CoreSymbolId] += add;
  }
  symbolMult += roundBuffs.symbolMultBonus;
  patternMult += roundBuffs.chronosPatternMultBonus;
  patternMult += roundBuffs.patternMultBonus;
  if (roundBuffs.sylvanisFruitValueBonus > 0) {
    symbolValues.lemon += roundBuffs.sylvanisFruitValueBonus;
    symbolValues.cherry += roundBuffs.sylvanisFruitValueBonus;
    symbolValues.clover += roundBuffs.sylvanisFruitValueBonus;
  }
  luck += roundBuffs.roundLuckBonus + roundBuffs.nextSpinLuckBonus;

  // 6.5. Apply Unlocked Deity Passive Powers
  if (unlockedDeitySet.has('gilded')) {
    symbolValues.bell = Math.round(symbolValues.bell * 1.12);
    symbolValues.diamond = Math.round(symbolValues.diamond * 1.12);
    symbolValues.chest = Math.round(symbolValues.chest * 1.12);
    symbolValues.seven = Math.round(symbolValues.seven * 1.12);
  }
  if (unlockedDeitySet.has('clockwork')) {
    bonusSpinsPerRound += 1;
  }
  if (unlockedDeitySet.has('tycoon')) {
    vaultCarryoverRatio += 0.10;
    rerollDiscount += 0.15;
  }
  if (unlockedDeitySet.has('cursed')) {
    externalFinalMult *= 1.21;
    hpDamageReduction += 0.15;
  }
  if (unlockedDeitySet.has('hex666')) {
    reverse666 = true;
    full666DamageImmunity = true;
    if (deadline >= 10) sixChancePercent += 2.0;
  }
  if (unlockedDeitySet.has('scholar')) {
    symbolMult += level * 0.40;
    patternMult += level * 0.32;
  }
  if (unlockedDeitySet.has('alchemist') && augmentIds.length > 0) {
    externalFinalMult *= 1 + Math.min(13, augmentIds.length) * 0.025;
  }
  if (unlockedDeitySet.has('ambush')) {
    ambushBurstPerDry *= 1.15;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.35);
  }
  if (unlockedDeitySet.has('harmony') && activeTraitCount > 0) {
    externalFinalMult *= 1 + Math.min(9, activeTraitCount) * 0.025;
  }
  if (unlockedDeitySet.has('tribute')) {
    tributePointMultiplier *= 1.4;
    symbolWeights.chest = Math.round(symbolWeights.chest * 1.20);
    const caishenSym = Math.round(hoardStacks * 0.35 * 100) / 100;
    const caishenPat = Math.round(hoardStacks * 0.28 * 100) / 100;
    tributeHoardSymBonus = Math.round((tributeHoardSymBonus + caishenSym) * 100) / 100;
    tributeHoardPatBonus = Math.round((tributeHoardPatBonus + caishenPat) * 100) / 100;
    symbolMult += caishenSym;
    patternMult += caishenPat;
  }
  const effectiveContrabandBossBreaker =
    contrabandBossBreaker || unlockedDeitySet.has('contraband');
  if (unlockedDeitySet.has('contraband')) {
    contrabandPerWinTokens += 2;
    if (activeBoss) externalFinalMult *= 1.18;
  }
  if (unlockedDeitySet.has('blessed')) {
    symbolValues[blessedSymbol] += 3;
  }
  if (unlockedDeitySet.has('doomsday_dice')) {
    doomsdayDiceCount = Math.max(1, doomsdayDiceCount) + 1;
    doomsdayMinFace = Math.max(doomsdayMinFace, 2);
  }
  if (unlockedDeitySet.has('aegis')) {
    maxHp += 20;
    symbolMult += Math.min(200, shield) * 0.25;
  }
  if (unlockedDeitySet.has('bloodfury')) {
    externalFinalMult *= 1.22;
  }
  if (unlockedDeitySet.has('exorcist')) {
    sixNonBlockProb *= 1 - 0.40;
    symbolMult += Math.min(60, sixBlockedTotal) * 0.08;
    externalFinalMult *= 1.15;
  }
  if (unlockedDeitySet.has('archfiend')) {
    reverse666 = true;
    full666DamageImmunity = true;
    if (deadline >= 10) sixChancePercent += 3.0;
  }
  if (unlockedDeitySet.has('beast_tamer')) {
    beastDeityUncapped = true;
    symbolMult += 15.0;
    patternMult += 12.0;
    luck += 28;
    beastXpMult *= 2.0;
    beastSpitCoinsMult *= 1.15;
    if (beastState && beastState.level > BEAST_MAX_BASE_LEVEL) {
      beastOvercapLevels = Math.min(
        BEAST_DEITY_MAX_LEVEL - BEAST_MAX_BASE_LEVEL,
        beastState.level - BEAST_MAX_BASE_LEVEL
      );
      symbolMult += beastOvercapLevels * 1.5;
      patternMult += beastOvercapLevels * 1.2;
      beastOvercapFinalMult = 1 + beastOvercapLevels * 0.07;
      externalFinalMult *= beastOvercapFinalMult;
    }
  }

  // 6.6. Apply Biệt Đội Tử Vệ (Deathwatch) Permanent Quest Bonuses & Artemis Boss Aura
  if (deathwatchState) {
    const pb = deathwatchState.permBonuses;
    if (pb) {
      // deathwatchPermMult ONLY scales numeric stat bonuses (NOT maxHp/shieldPerDeadline/extraSlots/extraSpins/extraRedCharges)
      if (pb.symMult > 0) symbolMult += pb.symMult * deathwatchPermMult;
      if (pb.patMult > 0) patternMult += pb.patMult * deathwatchPermMult;
      if (pb.luck > 0) luck += Math.round(pb.luck * deathwatchPermMult);
      if (pb.finalMultBonus > 0) traitFinalBonus += pb.finalMultBonus * deathwatchPermMult;
      if (pb.bigPatternFlat > 0) {
        const flatAdd = Math.round(pb.bigPatternFlat * deathwatchPermMult * 100) / 100;
        const bigIds: PatternId[] = [
          'hor_xl',
          'v_shape',
          'inv_v',
          'zig',
          'zag',
          'cross',
          'wings',
          'eye',
          'frame',
          'jackpot',
          'l_grand',
        ];
        for (let i = 0; i < bigIds.length; i++) {
          patternValues[bigIds[i]] =
            Math.round((patternValues[bigIds[i]] + flatAdd) * 100) / 100;
        }
      }
      if (pb.symbolValueAdds) {
        for (const [sKey, addVal] of Object.entries(pb.symbolValueAdds)) {
          if (addVal && addVal > 0) {
            const symId = sKey as CoreSymbolId;
            symbolValues[symId] =
              Math.round((symbolValues[symId] + addVal * deathwatchPermMult) * 100) / 100;
          }
        }
      }
      if (pb.maxHp > 0) maxHp += pb.maxHp;
      if (pb.shieldPerDeadline > 0) shieldPerDeadline += pb.shieldPerDeadline;
      if (pb.extraSlots > 0) extraCharmSlots += pb.extraSlots;
      if (pb.extraSpins > 0) bonusSpinsPerRound += pb.extraSpins;
      if (pb.extraRedCharges > 0) redButtonBonusCharges += pb.extraRedCharges;
    }
    if (deathwatchState.tempFinalBonus > 0) {
      deathwatchTempFinalBonus += deathwatchState.tempFinalBonus;
    }
  }
  if (unlockedDeitySet.has('deathwatch') && activeBoss) {
    const activeList = deathwatchState?.activeQuests ?? [];
    const finishedAllChosen =
      activeList.length > 0 &&
      activeList.some((q) => q.status === 'completed') &&
      !activeList.some((q) => q.status === 'active');
    if (!finishedAllChosen) {
      deathwatchTempFinalBonus += 0.20;
    }
  }
  if (deathwatchTempFinalBonus > 0) {
    traitFinalBonus += deathwatchTempFinalBonus;
  }

  // 6.75. Finalize Max HP / Shield Cap (40% Max HP) / Effective HP / Missing HP and resolve ALL Aegis & Bloodfury HP-scaling bonuses ONCE
  maxHp = Math.max(25, maxHp);
  if (nurglePoisonedHpActive) {
    maxHp = Math.min(70, maxHp);
  }
  const aegisMaxShieldRatio =
    aegisTierIdx >= 4 ? 1.0 : aegisTierIdx === 3 ? 0.75 : aegisTierIdx === 2 ? 0.60 : 0.40;
  const maxShield = Math.max(20, Math.round(maxHp * aegisMaxShieldRatio));
  const effectiveHp = Math.min(maxHp, Math.max(0, hp));
  const missingHp = Math.max(0, maxHp - effectiveHp);
  const hpRatio = effectiveHp / maxHp;
  const currentHpTens = Math.floor(effectiveHp / 10);
  const missingHpTens = Math.floor(missingHp / 10);

  const aegisHpCap = aegisTierIdx >= 3 ? 32 : 20;
  const aegisHpStacks = Math.min(aegisHpCap, currentHpTens);
  if (aegisTierIdx === 0) {
    aegisCurrentHpBonusSym += aegisHpStacks * 0.18;
    aegisCurrentHpBonusPat += aegisHpStacks * 0.14;
  } else if (aegisTierIdx === 1) {
    aegisCurrentHpBonusSym += aegisHpStacks * 0.54;
    aegisCurrentHpBonusPat += aegisHpStacks * 0.43;
    luck += aegisHpStacks * 1.5;
  } else if (aegisTierIdx === 2) {
    aegisCurrentHpBonusSym += aegisHpStacks * 1.35;
    aegisCurrentHpBonusPat += aegisHpStacks * 1.08;
    luck += aegisHpStacks * 2.4;
  } else if (aegisTierIdx === 3) {
    aegisCurrentHpBonusSym += aegisHpStacks * 3.25;
    aegisCurrentHpBonusPat += aegisHpStacks * 2.60;
    luck += aegisHpStacks * 3.7;
  } else if (aegisTierIdx >= 4) {
    aegisCurrentHpBonusSym += aegisHpStacks * 5.10;
    aegisCurrentHpBonusPat += aegisHpStacks * 4.08;
    luck += aegisHpStacks * 5.2;
  }
  if (aegisTierIdx >= 0) {
    aegisCurrentHpBonusSym += aegisCharmSymPer10 * aegisHpStacks;
    aegisCurrentHpBonusPat += aegisCharmPatPer10 * aegisHpStacks;
    // Reward maintaining thick Shield after the HP cap (disabled under Khorne since shield is forbidden)
    const effectiveShield = khorneForbidShield ? 0 : Math.min(maxShield, shield);
    const aegisShieldCap = aegisTierIdx >= 3 ? 25 : 15;
    const aegisShieldStacks = Math.min(aegisShieldCap, Math.floor(effectiveShield / 10));
    if (aegisShieldStacks > 0) {
      const shieldSymTable = [0.12, 0.30, 0.68, 1.40, 2.25];
      const sPer10 = shieldSymTable[Math.min(shieldSymTable.length - 1, aegisTierIdx)];
      aegisCurrentHpBonusSym += aegisShieldStacks * sPer10;
      aegisCurrentHpBonusPat += aegisShieldStacks * sPer10 * 0.8;
    }
    if (aegisTierIdx >= 3 && effectiveShield >= 20) {
      const shieldValBonus = Math.min(12, Math.floor(effectiveShield / 20));
      for (let i = 0; i < SYMBOL_LIST.length; i++) {
        symbolValues[SYMBOL_LIST[i].id] += shieldValBonus;
      }
    }
    if (aegisTierIdx >= 4 && effectiveShield >= 100) {
      externalFinalMult *= 1.36;
    }
  }
  // Anti-double-dip: Aegis HP scaling drops to 50% effectiveness when HP <= 50%
  if (hpRatio <= 0.50) {
    aegisCurrentHpBonusSym *= 0.5;
    aegisCurrentHpBonusPat *= 0.5;
  }

  const bfTraitStacks = Math.min(14, missingHpTens);
  if (bloodfuryTierIdx === 0) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 0.26;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 0.21;
    luck += bfTraitStacks * 1.4;
  } else if (bloodfuryTierIdx === 1) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 0.78;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 0.62;
    luck += bfTraitStacks * 2.6;
    if (hpRatio <= 0.65) {
      bonusSpinsPerRound += 1;
      hpDamageReduction += 0.10;
    }
  } else if (bloodfuryTierIdx === 2) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 1.90;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 1.52;
    luck += bfTraitStacks * 5.0;
    if (hpRatio <= 0.50) {
      externalFinalMult *= 1.15;
      hpDamageReduction += 0.15;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 4; }
    }
  } else if (bloodfuryTierIdx === 3) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 4.20;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 3.36;
    luck += bfTraitStacks * 8.8;
    if (hpRatio <= 0.50) {
      externalFinalMult *= 1.26;
      hpDamageReduction += 0.20;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 8; }
    }
  } else if (bloodfuryTierIdx >= 4) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 6.50;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 5.20;
    luck += bfTraitStacks * 13.0;
    if (hpRatio <= 0.50) {
      externalFinalMult *= 1.48;
      hpDamageReduction += 0.26;
      for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 14; }
    }
  }
  const bfCharmStacks = Math.min(10, missingHpTens);
  if (bloodfuryTierIdx >= 0) {
    bloodfuryMissingHpBonusSym += bfCharmSymPer10 * bfCharmStacks;
    bloodfuryMissingHpBonusPat += bfCharmPatPer10 * bfCharmStacks;
    luck += bfAugLuckPer10 * bfCharmStacks;
  }

  if (unlockedDeitySet.has('bloodfury')) {
    bloodfuryMissingHpBonusSym *= 1.15;
    bloodfuryMissingHpBonusPat *= 1.15;
  }

  if (hasMartyrDice && hpRatio <= 0.65) {
    patternValues.jackpot += 6.0;
    doomsdayExtraCells += 1;
  }
  if (hasHeartOfCrimsonAbyss && hpRatio <= 0.4) {
    externalFinalMult *= 1.14;
  }
  if (hasGoldBerserkerPact && hpRatio <= 0.4) {
    bonusSpinsPerRound += 1;
  }
  if (hasPrismaticCrimsonAscension && hpRatio <= 0.4) {
    externalFinalMult *= 1.16;
  }

  aegisCurrentHpBonusSym = Math.round(aegisCurrentHpBonusSym * 100) / 100;
  aegisCurrentHpBonusPat = Math.round(aegisCurrentHpBonusPat * 100) / 100;
  bloodfuryMissingHpBonusSym = Math.round(bloodfuryMissingHpBonusSym * 100) / 100;
  bloodfuryMissingHpBonusPat = Math.round(bloodfuryMissingHpBonusPat * 100) / 100;

  symbolMult += aegisCurrentHpBonusSym + bloodfuryMissingHpBonusSym;
  patternMult += aegisCurrentHpBonusPat + bloodfuryMissingHpBonusPat;

  // Finalize Orks & Tyranids Adaptations (after HP ratio, augments, and deities are resolved)
  if (orksTier > 0) {
    orksDakkaCount += orksMekboyBonusDakka;
    if (orksHasEvilSunz && hpRatio <= 0.60) {
      orksDakkaCount += 1;
    }
    if (orksMisfireHalved) {
      orksMisfireChance = Math.round(orksMisfireChance * 0.5 * 1000) / 1000;
    }
    if (unlockedDeitySet.has('orks')) {
      orksMisfireChance = 0;
    }
  }

  if (tyranidsTier > 0) {
    const hasSwarmlord = unlockedDeitySet.has('tyranids');
    const adapt1 = hasSwarmlord || tyranidsBiomass >= 80;
    const adapt2 = hasSwarmlord || tyranidsBiomass >= 240;
    const adapt3 = tyranidsBiomass >= 480;
    const adapt4 = tyranidsBiomass >= 800;
    tyranidsAdaptationLevel = adapt4 ? 4 : adapt3 ? 3 : adapt2 ? 2 : adapt1 ? 1 : 0;

    if (adapt1) {
      if (tyranidsCloneCount === 0) {
        tyranidsCloneCount = 1;
        tyranidsCloneChance = 0.50;
      }
      tyranidsCloneCount += Math.max(0, chaosState?.tyranidsNornExtraClones ?? 0);
    } else {
      tyranidsCloneCount = 0;
      tyranidsCloneChance = 0;
    }

    if (adapt2) {
      tyranidsShadowWarpActive = true;
      sixNonBlockProb *= 1 - 0.15;
    }

    if (adapt3) {
      healOnPayoff += 4;
      shieldPerDeadline += 4;
    }

    if (adapt4) {
      tyranidsApexMult = hasSwarmlord ? 1.18 : 1.08;
      externalFinalMult *= tyranidsApexMult;
      const over800Stacks = Math.min(10, Math.floor((tyranidsBiomass - 800) / 100));
      if (over800Stacks > 0) {
        symbolMult += over800Stacks * 0.8;
        patternMult += over800Stacks * 0.64;
      }
    }

    if ((chaosState?.tyranidsLeviathanRoundBonus ?? 0) > 0) {
      traitFinalBonus += chaosState!.tyranidsLeviathanRoundBonus;
    }
  }

  // Finalize Imperial Knights Deity (Canis Rex)
  if (unlockedDeitySet.has('knights')) {
    knightsInterval = 1;
    knightsOddSpinChance = 1.0;
    knightsCanCrush666 = true;
    knightsPatternBonus += 0.10;
  }

  let sixBlockChance =
    roundBuffs.blockAllSixesThisRound || contrabandSilverBullets
      ? 1.0
      : 1 - sixNonBlockProb;

  // 7. Apply Active Boss Modifiers (Tyranids Adaptation 2: Shadow in the Warp cuts boss stat nerfs & luck drain by 35%)
  if (activeBoss) {
    const bossNerfScale = tyranidsShadowWarpActive ? 0.65 : 1.0;
    switch (activeBoss.modifierType) {
      case 'tax':
        if (!effectiveContrabandBossBreaker) {
          spinTaxRate += activeBoss.modifierPower * bossNerfScale;
        }
        break;
      case 'six_surge':
        sixChancePercent += activeBoss.modifierPower * bossNerfScale;
        break;
      case 'fruit_nerf': {
        const mult = 1 - activeBoss.modifierPower * bossNerfScale;
        symbolValues.lemon = Math.max(1, Math.round(symbolValues.lemon * mult));
        symbolValues.cherry = Math.max(1, Math.round(symbolValues.cherry * mult));
        symbolValues.clover = Math.max(1, Math.round(symbolValues.clover * mult));
        break;
      }
      case 'treasure_nerf': {
        const mult = 1 - activeBoss.modifierPower * bossNerfScale;
        symbolValues.bell = Math.max(1, Math.round(symbolValues.bell * mult));
        symbolValues.diamond = Math.max(1, Math.round(symbolValues.diamond * mult));
        symbolValues.chest = Math.max(1, Math.round(symbolValues.chest * mult));
        symbolValues.seven = Math.max(1, Math.round(symbolValues.seven * mult));
        break;
      }
      case 'luck_drain':
        luck = Math.max(0, luck - Math.round(activeBoss.modifierPower * bossNerfScale));
        break;
      case 'symbol_mult_nerf':
        symbolMult = Math.max(0.5, symbolMult * (1 - activeBoss.modifierPower * bossNerfScale));
        break;
      case 'pattern_mult_cap':
        patternMult = Math.max(0.5, patternMult * (1 - activeBoss.modifierPower * bossNerfScale));
        break;
      case 'red_button_seal':
        redButtonSealed = true;
        if (activeBoss.modifierPower >= 2) {
          endOfRoundInterestRate = 0;
        }
        break;
      case 'interest_freeze':
        endOfRoundInterestRate = 0;
        break;
      case 'six_tax_combo':
        if (activeBoss.modifierPower === 1) {
          sixChancePercent += 3.5 * bossNerfScale;
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.16 * bossNerfScale;
        } else {
          sixChancePercent += 8.5 * bossNerfScale;
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.22 * bossNerfScale;
        }
        break;
      case 'rotating_sovereign':
        if (currentRound === 1) {
          sixChancePercent += 5.0 * bossNerfScale;
        } else if (currentRound === 2) {
          symbolMult = Math.max(0.5, symbolMult * (1 - 0.25 * bossNerfScale));
        } else if (currentRound === 3) {
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.25 * bossNerfScale;
        }
        break;
      case 'golden_gambit':
        // Evaluated during payout phase
        break;
      case 'mirror_tax':
        if (activeBoss.modifierPower === 1) {
          const nerfMult = 1 - 0.18 * bossNerfScale;
          symbolValues.lemon = Math.max(1, Math.round(symbolValues.lemon * nerfMult));
          symbolValues.cherry = Math.max(1, Math.round(symbolValues.cherry * nerfMult));
          symbolValues.clover = Math.max(1, Math.round(symbolValues.clover * nerfMult));
          symbolValues.bell = Math.max(1, Math.round(symbolValues.bell * 1.25));
          symbolValues.diamond = Math.max(1, Math.round(symbolValues.diamond * 1.25));
          symbolValues.chest = Math.max(1, Math.round(symbolValues.chest * 1.25));
          symbolValues.seven = Math.max(1, Math.round(symbolValues.seven * 1.25));
        } else {
          const nerfMult = 1 - 0.18 * bossNerfScale;
          symbolValues.bell = Math.max(1, Math.round(symbolValues.bell * nerfMult));
          symbolValues.diamond = Math.max(1, Math.round(symbolValues.diamond * nerfMult));
          symbolValues.chest = Math.max(1, Math.round(symbolValues.chest * nerfMult));
          symbolValues.seven = Math.max(1, Math.round(symbolValues.seven * nerfMult));
          symbolValues.lemon = Math.max(1, Math.round(symbolValues.lemon * 1.25));
          symbolValues.cherry = Math.max(1, Math.round(symbolValues.cherry * 1.25));
          symbolValues.clover = Math.max(1, Math.round(symbolValues.clover * 1.25));
        }
        break;
      case 'phantom_reel':
        if (activeBoss.modifierPower === 1) {
          symbolWeights.lemon += 25;
        } else {
          symbolWeights.cherry += 30;
        }
        break;
      case 'crimson_bounty':
        if (activeBoss.modifierPower === 1) sixChancePercent += 4.0 * bossNerfScale;
        else if (activeBoss.modifierPower === 2) sixChancePercent += 5.5 * bossNerfScale;
        else sixChancePercent += 6.5 * bossNerfScale;
        break;
      case 'overload_pulse':
        if (activeBoss.modifierPower === 1) {
          if (currentRound === 1) symbolMult = Math.max(0.5, symbolMult * (1 - 0.15 * bossNerfScale));
          else if (currentRound === 2) luck += 12;
          else if (currentRound === 3) {
            patternMult *= 1.4;
            if (!effectiveContrabandBossBreaker) spinTaxRate += 0.15 * bossNerfScale;
          }
        } else {
          if (currentRound === 1) patternMult = Math.max(0.5, patternMult * (1 - 0.2 * bossNerfScale));
          else if (currentRound === 2) luck += 16;
          else if (currentRound === 3) {
            symbolMult *= 1.5;
            if (!effectiveContrabandBossBreaker) spinTaxRate += 0.18 * bossNerfScale;
          }
        }
        break;
      case 'eclipse_sovereign':
        if (currentRound === 1) {
          sixChancePercent += 4.0 * bossNerfScale;
        } else if (currentRound === 2) {
          symbolMult = Math.max(0.5, symbolMult * (1 - 0.2 * bossNerfScale));
          patternMult = Math.max(0.5, patternMult * (1 - 0.2 * bossNerfScale));
          luck += 20;
        } else if (currentRound === 3) {
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.2 * bossNerfScale;
        }
        break;
      default:
        break;
    }
  }

  // Tyranids Tradeoff: -50% end-of-round Throne interest rate
  if (tyranidsTier > 0 && endOfRoundInterestRate > 0) {
    endOfRoundInterestRate = Math.round(endOfRoundInterestRate * 0.5 * 10000) / 10000;
  }

  // Vaelor-Huyết Đế: +5% absolute appearance rate for Seven
  if (unlockedDeitySet.has('bloodfury')) {
    let totalWeight = 0;
    for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
      totalWeight += Math.max(1, symbolWeights[CORE_SYMBOL_IDS[i]]);
    }
    const curSevenW = Math.max(1, symbolWeights.seven);
    const curSevenRate = curSevenW / totalWeight;
    const targetSevenRate = Math.min(0.95, curSevenRate + 0.05);
    if (targetSevenRate > curSevenRate) {
      const otherWeight = Math.max(1, totalWeight - curSevenW);
      symbolWeights.seven =
        Math.round(((targetSevenRate * otherWeight) / (1 - targetSevenRate)) * 100) / 100;
    }
  }

  // Combine additive trait final bonus pool + external multipliers + Contraband Overdrive
  if (contrabandRoundOverdrive) {
    externalFinalMult *= 1.25;
  }
  const finalPayoutMultiplier =
    Math.round((1 + traitFinalBonus) * externalFinalMult * 100) / 100;

  // Clamp caps cleanly
  if (hasVoidBreakerAugment) {
    spinTaxRate *= 0.55;
  }
  xpCostDiscount = Math.max(-0.50, Math.min(0.35, xpCostDiscount));
  rerollDiscount = Math.max(-0.50, Math.min(0.75, rerollDiscount));
  hpCostDiscount = Math.min(0.75, hpCostDiscount);
  hpDamageReduction = Math.min(0.75, hpDamageReduction);
  contrabandDiscount = Math.min(0.75, contrabandDiscount);
  ambushDryFreeSpinChance = Math.min(0.85, ambushDryFreeSpinChance);
  ambushKeepStreakRatio = Math.min(0.45, ambushKeepStreakRatio);
  spinTaxRate = Math.min(0.55, spinTaxRate);
  sixBlockChance = Math.min(1.0, Math.max(0, sixBlockChance));
  const sixWipeLossRate = reverse666 ? 0 : Math.max(0.2, 1 - Math.min(0.8, sixWipeReduction));
  sixChancePercent = deadline < 10 ? 0 : Math.max(0, Math.min(24, sixChancePercent));

  symbolMult = Math.round(symbolMult * 100) / 100;
  patternMult = Math.round(patternMult * 100) / 100;
  sixChancePercent = Math.round(sixChancePercent * 100) / 100;

  doomsdayMinFace = Math.min(6, Math.max(1, doomsdayMinFace));
  doomsdayJackpotBonus = Math.round(doomsdayJackpotBonus * 100) / 100;

  let doomsdayTopSymbol: CoreSymbolId = 'lemon';
  let topWeight = -1;
  for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
    const symId = CORE_SYMBOL_IDS[i];
    const w = Math.max(1, symbolWeights[symId]);
    if (
      w > topWeight ||
      (w === topWeight &&
        ((canChooseBlessedSymbol && symId === blessedSymbol) ||
          symbolValues[symId] > symbolValues[doomsdayTopSymbol]))
    ) {
      topWeight = w;
      doomsdayTopSymbol = symId;
    }
  }

  maxHp = Math.max(25, maxHp);
  if (nurglePoisonedHpActive) {
    maxHp = Math.min(70, maxHp);
  }

  return {
    symbolValues,
    symbolWeights,
    symbolMult,
    patternValues,
    patternMult,
    luck,
    bonusSpinsPerRound,
    xpCostDiscount,
    rerollDiscount,
    endOfRoundInterestRate,
    endOfRoundInterestCap,
    vaultCarryoverRatio,
    spinTaxRate,
    extraTicketOnBigPatternChance: Math.min(1.0, extraTicketOnBigPatternChance),
    extraEarlyPayoffTickets,
    extraCharmSlots,
    sellRefundBonus,
    redButtonBonusCharges,
    redButtonSealed,
    sixChancePercent,
    sixBlockChance,
    sixWipeLossRate,
    reverse666,
    full666DamageImmunity,
    sixReversedDamageReduction: full666DamageImmunity ? 0 : Math.min(1, sixReversedDamageReduction),
    sixPayoutPerSymbol,
    xpBonusPerDeadline,
    finalPayoutMultiplier,
    ambushLuckPerDry,
    ambushBurstPerDry,
    ambushSuppressHorS,
    ambushCanSuppressDiag,
    ambushSuppressDiag,
    ambushDryFreeSpinChance,
    ambushKeepStreakRatio,
    ambushBurstCap,
    clockworkRedButtonBonus,
    clockworkActiveRedButtonMult,
    tributeTier,
    tributePointMultiplier,
    tributeFlatPerSpin,
    tributeStreakBonusRate,
    tributeHoardMax,
    tributeHoardSymBonus,
    tributeHoardPatBonus,
    tributeHoardLuckBonus,
    contrabandTier,
    contrabandDiscount,
    contrabandPerWinTokens,
    contrabandPerBigPatternTokens,
    contrabandEndRoundTokens,
    contrabandBossKillTokens,
    contrabandEarlyPayoffTokens,
    contrabandBossBreaker: effectiveContrabandBossBreaker,
    contrabandSilverBullets,
    contrabandRoundOverdrive,
    fortuneTier,
    fortuneCritChanceBonus: Math.round(fortuneCritChanceBonus * 100) / 100,
    blessedTier,
    blessedSymbol,
    canChooseBlessedSymbol,
    doomsdayDiceTier,
    doomsdayDiceCount,
    doomsdayMinFace,
    doomsdayExtraCells,
    doomsdayForceMaxRoll,
    doomsdayJackpotBonus,
    doomsdayTopSymbol,
    multiTraitBoost,
    maxHp,
    maxShield,
    effectiveHp,
    missingHp,
    currentShield: khorneForbidShield ? 0 : Math.min(maxShield, shield),
    shieldPerDeadline,
    shieldPerRound,
    healOnPayoff,
    hpCostDiscount,
    hpDamageReduction,
    sixSixSixHpDamage: orksHasKommandos
      ? Math.max(1, Math.round(getSixSixSixHpDamage(deadline, hpDamageReduction) * 0.8))
      : getSixSixSixHpDamage(deadline, hpDamageReduction),
    aegisTier,
    bloodfuryTier,
    aegisCurrentHpBonusSym,
    aegisCurrentHpBonusPat,
    bloodfuryMissingHpBonusSym,
    bloodfuryMissingHpBonusPat,
    fourHorsemenTier,
    fourHorsemenActive,
    hasObsidianWarhorse,
    beastTamerActive,
    beastDeityUncapped,
    beastOvercapLevels,
    beastOvercapFinalMult,
    beastMaxEatStacks,
    beastBonusSymMult,
    beastBonusPatMult,
    beastBonusLuck,
    beastXpBonusFlat,
    beastXpMult,
    beastSpitCoinsMult,
    beastSpitPercent,
    beastSpitLevelMult,
    beastPerEatSymScale,
    beastPerEatPatScale,
    beastPerLvSymScale,
    beastPerLvPatScale,
    beastPerLvLuckScale,
    nurgleTier,
    nurgleMaxCells,
    nurglePerStackBonus: Math.round(nurglePerStackBonus * 1000) / 1000,
    nurgleBlightCap,
    nurgleSpreadCount,
    nurgleEndRoundHeal,
    nurgleSlowStartPenalty: Math.round(nurgleSlowStartPenalty * 1000) / 1000,
    nurglePoisonedHpActive,
    nurglePoisonHealOnHit,
    slaaneshTier,
    slaaneshMaxEcstasy,
    slaaneshEncoreRatio: Math.min(1.6, Math.round(slaaneshEncoreRatio * 100) / 100),
    slaaneshEncoreMaxMatches,
    slaaneshCostPenalty: Math.round(slaaneshCostPenalty * 1000) / 1000,
    slaaneshRerollBonus,
    khorneTier,
    khorneForbidShield,
    khorneRedSkullBaseValue,
    tzeentchCanRearrange,
    greatGameRivalries,
    chaosUndividedActive,
    chaosGodsActiveCount,
    orksTier,
    orksDakkaCount,
    orksDakkaBonus: Math.round(orksDakkaBonus * 1000) / 1000,
    orksLockBreakChance,
    orksWaaaghDuration,
    orksWaaaghMult,
    orksMisfireChance,
    tyranidsTier,
    tyranidsBiomass,
    tyranidsBiomassSpeedMult: Math.round(tyranidsBiomassSpeedMult * 100) / 100,
    tyranidsCloneCount,
    tyranidsCloneChance,
    tyranidsAdaptationLevel,
    tyranidsShadowWarpActive,
    tyranidsApexMult,
    tyranidsCostPenalty,
    knightsTier,
    knightsInterval,
    knightsOddSpinChance,
    knightsPatternBonus: Math.round(knightsPatternBonus * 1000) / 1000,
    knightsRelicOnly,
    knightsCanCrush666,
    knightsSmallPatternPenalty,
    knightsAuspexBonus,
    knightsImperatorAura,
    deathwatchTier,
    deathwatchPermMult,
    deathwatchTempFinalBonus: Math.round(deathwatchTempFinalBonus * 100) / 100,
    deathwatchCanTier4,
    deathwatchMaxActive,
    deathwatchPenaltyReduction,
    deathwatchPenaltyImmunity,
    deathwatchExtraTicketsByTier,
    deathwatchSubQuestAvailable,
    orchardTier: orchardTier + 1,
    gildedTier: gildedTier + 1,
    geometerTier: geometerTier + 1,
    tycoonTier: tycoonTier + 1,
    scholarTier: scholarTier + 1,
    alchemistTier: alchemistTier + 1,
    harmonyTier: harmonyTier + 1,
    unlockedDeities: Array.from(unlockedDeitySet),
    activeTraits,
    drySpinStreak,
  };
}

export function getEffectiveHpCost(baseCost: number | undefined, discount: number): number {
  if (!baseCost || baseCost <= 0) return 0;
  return Math.max(1, Math.round(baseCost * (1 - discount)));
}

export function getHpStatusMeta(hp: number, maxHp: number): {
  tier: 'healthy' | 'caution' | 'critical' | 'dead';
  label: string;
} {
  if (hp <= 0) return { tier: 'dead', label: 'KIỆT SỨC' };
  const pct = hp / maxHp;
  if (pct <= 0.3) return { tier: 'critical', label: 'NGUY KỊCH' };
  if (pct <= 0.5) return { tier: 'caution', label: 'BÁO ĐỘNG' };
  return { tier: 'healthy', label: 'ỔN ĐỊNH' };
}

export function calculateUnpaidDebtHpLoss(
  coins: number,
  debt: number,
  hp: number,
  maxHp: number,
  shield: number,
  hpDamageReduction: number
): import('../types/game').UnpaidDebtPenalty {
  const missing = Math.max(0, debt - coins);
  if (missing <= 0) {
    return {
      missingDebt: 0,
      missingRatio: 0,
      missingPercentExact: 0,
      missingPercentLabel: '0%',
      rawHpLoss: 0,
      shieldAbsorbed: 0,
      remainingShield: shield,
      hpLoss: 0,
      remainingHp: hp,
      isLethal: false,
    };
  }

  const missingRatio = missing / debt;
  const missingPct = missingRatio * 100;
  const label = missingPct % 1 === 0 ? `${missingPct}%` : `${missingPct.toFixed(1)}%`;
  
  const baseHpDamage = Math.max(1, Math.round(maxHp * missingRatio));
  const rawHpLoss = Math.max(1, Math.round(baseHpDamage * (1 - hpDamageReduction)));
  const shieldAbsorbed = Math.min(shield, rawHpLoss);
  const hpLoss = Math.max(0, rawHpLoss - shieldAbsorbed);
  const remainingShield = shield - shieldAbsorbed;
  const remainingHp = Math.max(0, hp - hpLoss);
  
  return {
    missingDebt: missing,
    missingRatio,
    missingPercentExact: missingPct,
    missingPercentLabel: label,
    rawHpLoss,
    shieldAbsorbed,
    remainingShield,
    hpLoss,
    remainingHp,
    isLethal: remainingHp <= 0,
  };
}

const CORE_SYMBOL_IDS: CoreSymbolId[] = [
  'lemon',
  'cherry',
  'clover',
  'bell',
  'diamond',
  'chest',
  'seven',
];

const CORE_SYMBOL_INDEX: Record<SymbolId, number> = {
  lemon: 0,
  cherry: 1,
  clover: 2,
  bell: 3,
  diamond: 4,
  chest: 5,
  seven: 6,
  six: 7,
};

function buildWeightCDF(weights: Record<CoreSymbolId, number>, out: number[]): number {
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const w = weights[CORE_SYMBOL_IDS[i]];
    total += w > 1 ? w : 1;
    out[i] = total;
  }
  return total;
}

function pickFromCDF(cdf: number[], total: number): CoreSymbolId {
  const roll = Math.random() * total;
  if (roll <= cdf[0]) return 'lemon';
  if (roll <= cdf[1]) return 'cherry';
  if (roll <= cdf[2]) return 'clover';
  if (roll <= cdf[3]) return 'bell';
  if (roll <= cdf[4]) return 'diamond';
  if (roll <= cdf[5]) return 'chest';
  return 'seven';
}

const CENTER_THREE_COLS = [1, 2, 3];
const GRAND_POOL: PatternId[] = ['cross', 'wings', 'eye', 'frame'];
const ADV_POOL: PatternId[] = ['hor_l', 'hor_xl', 'v_shape', 'inv_v', 'zig', 'zag'];
const BASIC_POOL: PatternId[] = ['hor_s', 'vert', 'diag'];
const SECOND_POOL: PatternId[] = ['hor_s', 'vert', 'diag', 'hor_l'];

interface CompiledPatternInstance {
  cells: PatternCoord[];
  mask: number;
  c0: number;
  length: number;
}
interface CompiledPatternEntry {
  patternId: PatternId;
  patternName: string;
  patternCode: string;
  instances: CompiledPatternInstance[];
  isL?: boolean;
}
const COMPILED_PATTERNS: CompiledPatternEntry[] = PATTERN_EVAL_ORDER.map((patternId) => {
  const def = PATTERNS[patternId];
  return {
    patternId,
    patternName: def.name,
    patternCode: def.code,
    isL: isLShapePattern(patternId),
    instances: def.instances.map((cells) => {
      let mask = 0;
      for (let i = 0; i < cells.length; i++) {
        mask |= 1 << (cells[i].row * 5 + cells[i].col);
      }
      return { cells, mask, c0: cells[0].row * 5 + cells[0].col, length: cells.length };
    }),
  };
});

const _cdfScratch = [0, 0, 0, 0, 0, 0, 0];

/**
 * Roll 1..5 Hòm Thập Luân cells on the 3×5 grid for a Lượt Quay Thập Luân.
 * Balanced distribution (base E[N] = 1.96, capped with gentle Luck scaling ≤ 2.22):
 *   1 Hòm: 42% · 2 Hòm: 33% · 3 Hòm: 15% · 4 Hòm: 7% · 5 Hòm: 3%
 */
export function rollTributeChestCells(
  luck: number,
  lockedCells: PatternCoord[],
  frozenCells: FrozenCell[]
): PatternCoord[] {
  const luckShift = Math.min(0.14, Math.max(0, luck) * 0.0007);
  // Shift weight slightly from 1 -> 2/3/4/5 with Luck while keeping EV tightly balanced
  const w1 = Math.max(0.28, 0.42 - luckShift);
  const w2 = 0.33 + luckShift * 0.25;
  const w3 = 0.15 + luckShift * 0.42;
  const w4 = 0.07 + luckShift * 0.23;
  const w5 = 0.03 + luckShift * 0.10;
  const roll = Math.random() * (w1 + w2 + w3 + w4 + w5);
  let count = 1;
  if (roll < w1) count = 1;
  else if (roll < w1 + w2) count = 2;
  else if (roll < w1 + w2 + w3) count = 3;
  else if (roll < w1 + w2 + w3 + w4) count = 4;
  else count = 5;

  const blocked = new Set<string>();
  for (const lc of lockedCells) blocked.add(`${lc.row}-${lc.col}`);
  for (const fc of frozenCells) blocked.add(`${fc.row}-${fc.col}`);

  const available: PatternCoord[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      if (!blocked.has(`${r}-${c}`)) {
        available.push({ row: r, col: c });
      }
    }
  }
  // Fallback if somehow almost everything is locked/frozen
  if (available.length < count) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (!available.some((a) => a.row === r && a.col === c)) {
          available.push({ row: r, col: c });
        }
      }
    }
  }

  // Prefer distinct columns so chests spread visually across the reels
  const shuffled = [...available];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const picked: PatternCoord[] = [];
  const usedCols = new Set<number>();
  for (const cell of shuffled) {
    if (picked.length >= count) break;
    if (!usedCols.has(cell.col)) {
      picked.push(cell);
      usedCols.add(cell.col);
    }
  }
  for (const cell of shuffled) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.row === cell.row && p.col === cell.col)) {
      picked.push(cell);
    }
  }
  return picked.sort((a, b) => a.col - b.col || a.row - b.row);
}

export function generateSpinGrid(
  stats: ComputedStats,
  activeBoss: BossDef | null,
  currentRound: number,
  frozenCells: FrozenCell[],
  isTributeSpin: boolean = false
): {
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  sixesBlockedCount: number;
  purifiedSixCells: PatternCoord[];
  blockedSixCells: PatternCoord[];
} {
  const totalW = buildWeightCDF(stats.symbolWeights, _cdfScratch);
  
  const grid: SymbolId[][] = [
    [
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
    [
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
    [
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
  ];

  for (const fc of frozenCells) {
    if (grid[fc.row] && grid[fc.row][fc.col] !== undefined) {
      grid[fc.row][fc.col] = fc.symbolId;
    }
  }

  const effectiveLuck = stats.luck > 0 ? stats.luck : 0;
  const luckPower = effectiveLuck * 0.68;
  
  // PITY SYSTEM
  let clusterTriggerChance = Math.min(0.95, 0.22 + luckPower * 0.011);
  if (stats.drySpinStreak >= 5) {
    clusterTriggerChance = 1.0; 
  }

  if (Math.random() < clusterTriggerChance) {
    const chosenSym = pickFromCDF(_cdfScratch, totalW);
    const tierRoll = Math.random() * 100;

    const jackpotChance = Math.min(12, Math.max(0.1, (luckPower - 40) * 0.075));
    const grandChance = Math.min(32, Math.max(2, luckPower * 0.2));
    const advChance = Math.min(45, Math.max(9, 7 + luckPower * 0.46));

    let seedPatternId: PatternId = 'hor_s';
    
    if (stats.fourHorsemenActive) {
      if (tierRoll < jackpotChance + grandChance) {
        seedPatternId = 'l_grand';
      } else if (tierRoll < jackpotChance + grandChance + advChance) {
        seedPatternId = 'l_small';
      } else {
        seedPatternId = 'l_corner';
      }
    } else {
      const ambushBiasChance =
        stats.ambushBurstPerDry > 0 && stats.drySpinStreak > 0
          ? Math.min(0.90, stats.drySpinStreak * (stats.ambushCanSuppressDiag ? 0.40 : 0.25))
          : 0;
      if (ambushBiasChance > 0 && Math.random() < ambushBiasChance) {
        const ambushPool: PatternId[] = stats.ambushSuppressDiag
          ? ['l_corner', 'l_small']
          : ['l_corner', 'l_small', 'diag'];
        seedPatternId = ambushPool[(Math.random() * ambushPool.length) | 0];
      } else if (tierRoll < jackpotChance) {
        seedPatternId = 'jackpot';
      } else if (tierRoll < jackpotChance + grandChance) {
        seedPatternId = GRAND_POOL[(Math.random() * 4) | 0];
      } else if (tierRoll < jackpotChance + grandChance + advChance) {
        seedPatternId = ADV_POOL[(Math.random() * 6) | 0];
      } else {
        seedPatternId = BASIC_POOL[(Math.random() * 3) | 0];
      }
    }

    const instances = PATTERNS[seedPatternId].instances;
    const picked = instances[(Math.random() * instances.length) | 0];

    for (let i = 0; i < picked.length; i++) {
      const isFrozen = frozenCells.some((fc) => fc.row === picked[i].row && fc.col === picked[i].col);
      if (!isFrozen) {
        grid[picked[i].row][picked[i].col] = chosenSym;
      }
    }

    if (luckPower >= 53 && Math.random() < Math.min(0.62, (luckPower - 53) * 0.0068)) {
      const secondSym = Math.random() < 0.55 ? chosenSym : pickFromCDF(_cdfScratch, totalW);
      let pid: PatternId;
      if (stats.fourHorsemenActive) {
        pid = 'l_corner';
      } else {
        pid = SECOND_POOL[(Math.random() * 4) | 0];
      }
      const inst = PATTERNS[pid].instances;
      const cells = inst[(Math.random() * inst.length) | 0];
      for (let i = 0; i < cells.length; i++) {
        const isFrozen = frozenCells.some((fc) => fc.row === cells[i].row && fc.col === cells[i].col);
        if (!isFrozen) {
          grid[cells[i].row][cells[i].col] = secondSym;
        }
      }
    }
  }

  const lockedCells: PatternCoord[] = [];
  let lockedMask = 0;
  if (activeBoss && !stats.contrabandBossBreaker) {
    if (activeBoss.modifierType === 'lock_cells') {
      const lockCount = Math.min(5, Math.round(activeBoss.modifierPower));
      if (lockCount >= 4) {
        lockedCells.push(
          { row: 0, col: 0 }, { row: 0, col: 4 }, { row: 2, col: 0 }, { row: 2, col: 4 }
        );
        lockedMask = (1 << 0) | (1 << 4) | (1 << 10) | (1 << 14);
      } else {
        for (let i = 0; i < lockCount; i++) {
          let cellIdx = (Math.random() * 15) | 0;
          while ((lockedMask & (1 << cellIdx)) !== 0) {
            cellIdx = (cellIdx + 1) % 15;
          }
          lockedMask |= 1 << cellIdx;
          lockedCells.push({ row: (cellIdx / 5) | 0, col: cellIdx % 5 });
        }
      }
    } else if (activeBoss.modifierType === 'col_lock') {
      lockedCells.push({ row: 0, col: 2 }, { row: 2, col: 2 });
      lockedMask = (1 << 2) | (1 << 12);
    } else if (activeBoss.modifierType === 'row_lock') {
      if (Math.random() < 0.5) {
        lockedCells.push({ row: 0, col: 0 }, { row: 2, col: 4 });
        lockedMask = (1 << 0) | (1 << 14);
      } else {
        lockedCells.push({ row: 0, col: 4 }, { row: 2, col: 0 });
        lockedMask = (1 << 4) | (1 << 10);
      }
    } else if (activeBoss.modifierType === 'rotating_sovereign' && currentRound === 1) {
      lockedCells.push({ row: 0, col: 1 }, { row: 2, col: 3 });
      lockedMask = (1 << 1) | (1 << 13);
    } else if (activeBoss.modifierType === 'moving_chains') {
      if (activeBoss.modifierPower === 1) {
        if (currentRound === 1) {
          lockedCells.push({ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 });
          lockedMask = (1 << 0) | (1 << 5) | (1 << 10);
        } else if (currentRound === 2) {
          lockedCells.push({ row: 0, col: 4 }, { row: 1, col: 4 }, { row: 2, col: 4 });
          lockedMask = (1 << 4) | (1 << 9) | (1 << 14);
        } else {
          lockedCells.push({ row: 0, col: 2 }, { row: 2, col: 2 });
          lockedMask = (1 << 2) | (1 << 12);
        }
      } else {
        if (currentRound === 1) {
          lockedCells.push({ row: 0, col: 1 }, { row: 1, col: 1 }, { row: 2, col: 1 });
          lockedMask = (1 << 1) | (1 << 6) | (1 << 11);
        } else if (currentRound === 2) {
          lockedCells.push({ row: 0, col: 3 }, { row: 1, col: 3 }, { row: 2, col: 3 });
          lockedMask = (1 << 3) | (1 << 8) | (1 << 13);
        } else {
          lockedCells.push({ row: 0, col: 0 }, { row: 2, col: 4 });
          lockedMask = (1 << 0) | (1 << 14);
        }
      }
    } else if (activeBoss.modifierType === 'eclipse_sovereign' && currentRound === 1) {
      lockedCells.push({ row: 0, col: 0 }, { row: 2, col: 4 });
      lockedMask = (1 << 0) | (1 << 14);
    }
  }

  let sixesBlockedCount = 0;
  const purifiedSixCells: PatternCoord[] = [];
  const blockedSixCells: PatternCoord[] = [];
  const hasMichaelisDeity = stats.unlockedDeities.includes('exorcist');
  if (!isTributeSpin && stats.sixChancePercent > 0) {
    const direct666Roll = Math.random() * 100 < stats.sixChancePercent;

    if (direct666Roll) {
      for (let i = 0; i < 3; i++) {
        const col = CENTER_THREE_COLS[i];
        if ((lockedMask & (1 << (5 + col))) !== 0) continue;
        if (frozenCells.some((fc) => fc.row === 1 && fc.col === col)) continue;
        
        if (stats.sixBlockChance > 0 && Math.random() < stats.sixBlockChance) {
          sixesBlockedCount += 1;
          blockedSixCells.push({ row: 1, col });
          if (hasMichaelisDeity) {
            grid[1][col] = 'seven';
            purifiedSixCells.push({ row: 1, col });
          }
        } else {
          grid[1][col] = 'six';
        }
      }
    } else {
      const perCellSixChance = Math.min(20, stats.sixChancePercent * 1.45);
      for (let i = 0; i < 3; i++) {
        const col = CENTER_THREE_COLS[i];
        if ((lockedMask & (1 << (5 + col))) !== 0) continue;
        if (frozenCells.some((fc) => fc.row === 1 && fc.col === col)) continue;
        
        if (Math.random() * 100 < perCellSixChance) {
          if (stats.sixBlockChance > 0 && Math.random() < stats.sixBlockChance) {
            sixesBlockedCount += 1;
            blockedSixCells.push({ row: 1, col });
            if (hasMichaelisDeity) {
              grid[1][col] = 'seven';
              purifiedSixCells.push({ row: 1, col });
            }
          } else {
            grid[1][col] = 'six';
          }
        }
      }
    }
  }

  return { grid, lockedCells, sixesBlockedCount, purifiedSixCells, blockedSixCells };
}

const JACKPOT_RANK_LABELS = [
  'EXTERMINATUS',
  'SUPER EXTERMINATUS',
  'MEGA EXTERMINATUS',
  'ULTRA EXTERMINATUS',
  'OMEGA EXTERMINATUS',
];

const _flatSymScratch = new Int8Array(15);
const _symMaskScratch = new Int32Array(8);
const _matchedMasksFlat = new Int32Array(7 * 96);
const _matchedMaskCounts = new Int8Array(7);

export function evaluateSpin(
  grid: SymbolId[][],
  lockedCells: PatternCoord[],
  sixesBlockedCount: number,
  stats: ComputedStats,
  activeBoss: BossDef | null,
  currentRound: number,
  priorJackpotsCount: number,
  drySpinStreak: number,
  currentCoins: number = 0,
  deadlineDebt: number = 0,
  purifiedSixCells: PatternCoord[] = [],
  beastState: BeastState | undefined,
  nextSpinsRemaining: number,
  frozenCells: FrozenCell[] = [],
  chaosState?: ChaosRunState,
  ownedCharmIds: string[] = [],
  orksShokkPending: boolean = false,
  knightForcedNextDrop: boolean = false,
  blockedSixCells: PatternCoord[] = [],
  tributeChestCells: PatternCoord[] = [],
  tributeSpinTierIndex?: number
): SpinResult {
  const hasDeity = (id: TraitId) => stats.unlockedDeities.includes(id);
  const ownedCharmSet = ownedCharmIds.length > 0 ? new Set(ownedCharmIds) : null;
  const hasCharm = (id: string) => (ownedCharmSet ? ownedCharmSet.has(id) : false);
  const deityEffects: DeitySpinEffect[] = [];

  const baseChaos = createEmptyChaosState();
  const nextChaosState: ChaosRunState = chaosState
    ? {
        ...baseChaos,
        ...chaosState,
        blightedCells: (chaosState.blightedCells ?? []).map((bc) => ({ ...bc })),
        orksDakkaCells: [],
      }
    : baseChaos;

  const cloneGrid = (g: SymbolId[][]): SymbolId[][] => g.map((row) => [...row]);
  const cloneLocks = (l: PatternCoord[]): PatternCoord[] =>
    l.map((c) => ({ row: c.row, col: c.col }));
  const timeline: SpinTimelineStep[] = [];
  let timelineSeq = 0;
  const nextStepId = (tag: string) => `${tag}_${++timelineSeq}`;

  const postSilverGrid: SymbolId[][] = cloneGrid(grid);
  const silverBulletTargets: PatternCoord[] =
    stats.contrabandSilverBullets && blockedSixCells.length > 0
      ? blockedSixCells.map((c) => ({ row: c.row, col: c.col }))
      : [];

  const preTransformGrid: SymbolId[][] = cloneGrid(grid);
  for (let i = 0; i < purifiedSixCells.length; i++) {
    const cell = purifiedSixCells[i];
    if (preTransformGrid[cell.row] && preTransformGrid[cell.row][cell.col] !== undefined) {
      preTransformGrid[cell.row][cell.col] = 'six';
    }
  }
  for (let i = 0; i < silverBulletTargets.length; i++) {
    const cell = silverBulletTargets[i];
    if (preTransformGrid[cell.row] && preTransformGrid[cell.row][cell.col] !== undefined) {
      preTransformGrid[cell.row][cell.col] = 'six';
    }
  }
  const act1BaseGrid: SymbolId[][] =
    silverBulletTargets.length > 0 ? cloneGrid(postSilverGrid) : cloneGrid(preTransformGrid);
  let lastBoardSnapshot: SymbolId[][] = cloneGrid(act1BaseGrid);
  let baseCoinsAfterKhorne = currentCoins;

  const pushDeityBoardEffect = (
    eff: DeitySpinEffect,
    locksAfter?: PatternCoord[]
  ) => {
    const deityIdx = deityEffects.length;
    deityEffects.push(eff);
    const nextSnap = cloneGrid(grid);
    timeline.push({
      id: nextStepId(`deity_${eff.traitId}`),
      act: 2,
      kind: 'deity_transform',
      stage: 'pre_glow',
      gridBefore: lastBoardSnapshot,
      gridAfter: nextSnap,
      lockedCellsAfter: locksAfter,
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1200, fast: 400, turbo: 95 },
      resolveDelayMs: { normal: 420, fast: 90, turbo: 30 },
      blocking: true,
      bannerPriority: 4,
      statusLabel: eff.powerName,
      statusSubtext: eff.summary,
      fxPayload: { deityIndex: deityIdx, traitId: eff.traitId },
    });
    lastBoardSnapshot = nextSnap;
  };

  const initialLockedCells = cloneLocks(lockedCells);
  let activeLockedCells = lockedCells;
  let lockedMask = 0;
  for (let i = 0; i < activeLockedCells.length; i++) {
    lockedMask |= 1 << (activeLockedCells[i].row * 5 + activeLockedCells[i].col);
  }

  let mutationsThisSpin = 0;

  const syncScratchFromGrid = () => {
    _symMaskScratch.fill(0);
    let cellCounter = 0;
    for (let r = 0; r < 3; r++) {
      const rowArr = grid[r];
      for (let c = 0; c < 5; c++) {
        if ((lockedMask & (1 << cellCounter)) !== 0) {
          _flatSymScratch[cellCounter] = 8;
        } else {
          const sIdx = CORE_SYMBOL_INDEX[rowArr[c]];
          _flatSymScratch[cellCounter] = sIdx;
          _symMaskScratch[sIdx] |= 1 << cellCounter;
        }
        cellCounter += 1;
      }
    }
  };

  const setCellSym = (r: number, c: number, newSym: SymbolId) => {
    const cellIdx = r * 5 + c;
    const bit = 1 << cellIdx;
    if (grid[r][c] !== newSym) {
      mutationsThisSpin += 1;
    }
    const oldIdx = _flatSymScratch[cellIdx];
    if (oldIdx <= 6) {
      _symMaskScratch[oldIdx] &= ~bit;
    }
    const nextIdx = CORE_SYMBOL_INDEX[newSym];
    if (nextIdx <= 6) {
      _symMaskScratch[nextIdx] |= bit;
    }
    _flatSymScratch[cellIdx] = nextIdx;
    grid[r][c] = newSym;
  };

  // --- KHORNE 8-SPIN CYCLE PRE-PHASE ---
  // Passive: Forbid Shield, extra tax, heal +1 HP per winning pattern (applied after scoring).
  // Spin 7/8: Khorne laughs, drains 10% of current Throne, grants +1 free spin.
  // Spin 8/8: Khorne rages (-8 HP non-lethal), slams Greataxe smashing ALL 15 cells (including Boss locks & 6-6-6),
  //           replaces the entire board with 15 Red Skulls scored as a single full-board Jackpot with its own Throne value.
  let khorneLaughTriggered = false;
  let khorneCoinDrain = 0;
  let khorneFreeSpinRefunded = false;
  let khorneAxeTriggered = false;
  let khorneHpLost = 0;
  let khorneRedSkullValue = 0;
  let khorneHpHealed = 0;
  let khorneBrokenLockCells: PatternCoord[] = [];

  if (stats.khorneTier > 0) {
    nextChaosState.khorneSpinCounter += 1;
    const khorneCycleStep = ((nextChaosState.khorneSpinCounter - 1) % 8) + 1;
    if (khorneCycleStep === 7) {
      khorneLaughTriggered = true;
      // Cap Spin-7 drain at 10% of Campaign Tax so accidental Khorne splashes cannot collapse huge savings banks
      const rawBankDrain = Math.floor(Math.max(0, currentCoins) * 0.10);
      const debtDrainCap = Math.max(50, Math.round(Math.max(0, deadlineDebt) * 0.10));
      khorneCoinDrain = deadlineDebt > 0 ? Math.min(rawBankDrain, debtDrainCap) : rawBankDrain;
      baseCoinsAfterKhorne = Math.max(0, currentCoins - khorneCoinDrain);
      khorneFreeSpinRefunded = true;
    } else if (khorneCycleStep === 8) {
      khorneAxeTriggered = true;
      khorneHpLost = Math.max(0, Math.min(8, Math.floor(stats.effectiveHp - 1)));
      const angronMult = hasDeity('cursed') ? 1.35 : 1.0;
      khorneRedSkullValue = Math.round(stats.khorneRedSkullBaseValue * angronMult * 100) / 100;
      if (activeLockedCells.length > 0) {
        khorneBrokenLockCells = cloneLocks(activeLockedCells);
        activeLockedCells = [];
        lockedMask = 0;
      }
      // Overwrite all 15 board cells with Red Skull ('seven' internally + khorneAxeJackpotActive visual flag)
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          setCellSym(r, c, 'seven');
        }
      }
    }
  }
  const postKhorneLocks = cloneLocks(activeLockedCells);

  // --- ASTRA MILITARUM (4+ / ★15) ARTILLERY BARRAGE PRE-PHASE ---
  // Every 3 spins at (4+), or EVERY spin at Capstone ★(15), bombard 2 distinct random vertical columns:
  // shatters all Boss lockedCells in those columns & multiplies (x1.5) Quân Nhu values in those columns this spin.
  let astraArtilleryCols: number[] = [];
  let astraLocksBroken = 0;
  const astraBrokenLockCells: PatternCoord[] = [];
  if (stats.orchardTier >= 2) {
    nextChaosState.astraSpinCounter = (nextChaosState.astraSpinCounter ?? 0) + 1;
    const triggerArtillery =
      stats.orchardTier >= 7 || nextChaosState.astraSpinCounter % 3 === 0;
    if (triggerArtillery && !khorneAxeTriggered) {
      const firstCol = (Math.random() * 5) | 0;
      const secondPool = [0, 1, 2, 3, 4].filter((c) => c !== firstCol);
      const secondCol = secondPool[(Math.random() * secondPool.length) | 0];
      astraArtilleryCols = [firstCol, secondCol].sort((a, b) => a - b);
      if (activeLockedCells.length > 0) {
        const remainingLocks: PatternCoord[] = [];
        let rebuiltMask = 0;
        for (let i = 0; i < activeLockedCells.length; i++) {
          const lc = activeLockedCells[i];
          if (astraArtilleryCols.includes(lc.col)) {
            astraLocksBroken += 1;
            astraBrokenLockCells.push({ row: lc.row, col: lc.col });
          } else {
            remainingLocks.push(lc);
            rebuiltMask |= 1 << (lc.row * 5 + lc.col);
          }
        }
        activeLockedCells = remainingLocks;
        lockedMask = rebuiltMask;
      }
    }
  }
  const postAstraLocks = cloneLocks(activeLockedCells);

  // --- THƯ VIỆN ASTARTES (4+): Track 10-spin lightning XP counter ---
  let scholarLightningXpTriggered = false;
  if (stats.scholarTier >= 2) {
    nextChaosState.scholarSpinCounter = (nextChaosState.scholarSpinCounter ?? 0) + 1;
    if (nextChaosState.scholarSpinCounter % 10 === 0) {
      scholarLightningXpTriggered = true;
    }
  }

  // --- ULTRAMARINES (4+): Stamp Oath of Moment Ω Ring onto 1 horizontal row at spin start (immune to Boss locks!) ---
  const ultraOathRow: number | undefined =
    stats.harmonyTier >= 2 ? ((Math.random() * 3) | 0) : undefined;
  if (ultraOathRow !== undefined && activeLockedCells.length > 0) {
    const remainingLocks: PatternCoord[] = [];
    let rebuiltMask = 0;
    for (let i = 0; i < activeLockedCells.length; i++) {
      const lc = activeLockedCells[i];
      if (lc.row !== ultraOathRow) {
        remainingLocks.push(lc);
        rebuiltMask |= 1 << (lc.row * 5 + lc.col);
      }
    }
    activeLockedCells = remainingLocks;
    lockedMask = rebuiltMask;
  }
  const postUltraLocks = cloneLocks(activeLockedCells);

  let frozenMask = 0;
  for (let i = 0; i < frozenCells.length; i++) {
    frozenMask |= 1 << (frozenCells[i].row * 5 + frozenCells[i].col);
  }
  let tributeMask = 0;
  for (let i = 0; i < tributeChestCells.length; i++) {
    const tc = tributeChestCells[i];
    if (tc.row >= 0 && tc.row < 3 && tc.col >= 0 && tc.col < 5) {
      tributeMask |= 1 << (tc.row * 5 + tc.col);
    }
  }
  // Treat Hòm Thập Luân cells identically to frozen cells for morph/eat/colossus protection
  frozenMask |= tributeMask;

  _matchedMaskCounts.fill(0);
  syncScratchFromGrid();

  const matches: MatchedPattern[] = [];

  // --- KỴ SĨ ĐẾ CHẾ (IMPERIAL KNIGHTS) 2×2 COLOSSUS DROP PHASE (ACT 1) ---
  // Evaluated BEFORE Nurgle spread & Act 2, AFTER Boss Lock / Khorne / Astra / Ultra Oath.
  // Check rawTriggered666 BEFORE dropping 2×2: at (2)/(4) without Canis Rex, full 6-6-6 blocks drop & preserves Castellan flag.
  const rawTriggered666 =
    !khorneAxeTriggered &&
    tributeMask === 0 &&
    grid[1][1] === 'six' &&
    grid[1][2] === 'six' &&
    grid[1][3] === 'six';

  let colossusBlock: ColossusBlockState | undefined;
  let colossusMask = 0;
  let colossusAdjacentMask = 0;
  let colossusPatternHits = 0;
  let knightForcedPreserved = false;
  let preColossusGrid: SymbolId[][] | undefined;
  let postColossusGrid: SymbolId[][] | undefined;
  let postColossusLocks: PatternCoord[] | undefined;

  const isCanisRex = hasDeity('knights');
  if (stats.knightsTier > 0 || isCanisRex) {
    nextChaosState.knightSpinCounter = (nextChaosState.knightSpinCounter ?? 0) + 1;
  }

  if (khorneAxeTriggered) {
    if (knightForcedNextDrop) {
      knightForcedPreserved = true;
    }
  } else if (stats.knightsTier > 0 || isCanisRex || knightForcedNextDrop) {
    if (rawTriggered666 && !stats.knightsCanCrush666) {
      // Mốc (2)/(4) chưa có Canis Rex: 6-6-6 cản Kỵ Sĩ giáng lâm và giữ nguyên cờ Castellan cho lượt kế
      knightForcedPreserved = Boolean(knightForcedNextDrop);
    } else {
      const interval = stats.knightsInterval > 0 ? stats.knightsInterval : 0;
      const counter = nextChaosState.knightSpinCounter ?? 0;
      const shouldDropColossus =
        knightForcedNextDrop ||
        interval === 1 ||
        (interval > 1 && counter % interval === 0) ||
        (stats.knightsOddSpinChance > 0 && Math.random() < stats.knightsOddSpinChance);

      if (shouldDropColossus) {
        const validColossusCands: Array<{ r: number; c: number; candMask: number }> = [];
        for (let r = 0; r <= 1; r++) {
          for (let c = 0; c <= 3; c++) {
            const candMask =
              (1 << (r * 5 + c)) |
              (1 << (r * 5 + c + 1)) |
              (1 << ((r + 1) * 5 + c)) |
              (1 << ((r + 1) * 5 + c + 1));
            if (tributeMask !== 0 && (candMask & tributeMask) !== 0) continue;
            validColossusCands.push({ r, c, candMask });
          }
        }

        if (validColossusCands.length === 0) {
          knightForcedPreserved = Boolean(knightForcedNextDrop);
        } else {
        preColossusGrid = cloneGrid(grid);

        // 1. Choose optimal (r, c) among valid candidates avoiding tributeMask
        let bestR = validColossusCands[0].r;
        let bestC = validColossusCands[0].c;
        if (isCanisRex) {
          let bestScore = -1;
          const tied: Array<{ r: number; c: number }> = [];
          for (let ci = 0; ci < validColossusCands.length; ci++) {
            const { r, c, candMask } = validColossusCands[ci];
            let score = 0;

            for (let dr = 0; dr <= 1; dr++) {
              for (let dc = 0; dc <= 1; dc++) {
                const rr = r + dr;
                const cc = c + dc;
                const bit = 1 << (rr * 5 + cc);
                if ((lockedMask & bit) !== 0) score += 10;
                if (grid[rr][cc] === 'six') score += 6;
              }
            }

            // +4 per matching pair of symbols standing orthogonally adjacent to the 2x2 border
            const borderCounts: Partial<Record<CoreSymbolId, number>> = {};
            for (let rr = 0; rr < 3; rr++) {
              for (let cc = 0; cc < 5; cc++) {
                const bit = 1 << (rr * 5 + cc);
                if ((candMask & bit) !== 0) continue;
                const nearBlock =
                  (rr >= r && rr <= r + 1 && (cc === c - 1 || cc === c + 2)) ||
                  (cc >= c && cc <= c + 1 && (rr === r - 1 || rr === r + 2));
                if (!nearBlock) continue;
                const sym = grid[rr][cc];
                if (sym !== 'six') {
                  borderCounts[sym] = (borderCounts[sym] ?? 0) + 1;
                }
              }
            }
            for (const symKey of Object.keys(borderCounts) as CoreSymbolId[]) {
              const cnt = borderCounts[symKey] ?? 0;
              if (cnt >= 2) {
                score += ((cnt * (cnt - 1)) / 2) * 4;
              }
            }

            if (score > bestScore) {
              bestScore = score;
              tied.length = 0;
              tied.push({ r, c });
            } else if (score === bestScore) {
              tied.push({ r, c });
            }
          }
          const picked = tied[(Math.random() * tied.length) | 0];
          bestR = picked.r;
          bestC = picked.c;
        } else if (stats.knightsTier >= 3 && activeLockedCells.length > 0) {
          let maxLocks = 0;
          const tied: Array<{ r: number; c: number }> = [];
          for (let ci = 0; ci < validColossusCands.length; ci++) {
            const { r, c } = validColossusCands[ci];
            let lockCnt = 0;
            for (let dr = 0; dr <= 1; dr++) {
              for (let dc = 0; dc <= 1; dc++) {
                if ((lockedMask & (1 << ((r + dr) * 5 + (c + dc)))) !== 0) {
                  lockCnt += 1;
                }
              }
            }
            if (lockCnt > maxLocks) {
              maxLocks = lockCnt;
              tied.length = 0;
              tied.push({ r, c });
            } else if (lockCnt === maxLocks && maxLocks > 0) {
              tied.push({ r, c });
            }
          }
          if (tied.length > 0) {
            const picked = tied[(Math.random() * tied.length) | 0];
            bestR = picked.r;
            bestC = picked.c;
          } else {
            const picked = validColossusCands[(Math.random() * validColossusCands.length) | 0];
            bestR = picked.r;
            bestC = picked.c;
          }
        } else {
          const picked = validColossusCands[(Math.random() * validColossusCands.length) | 0];
          bestR = picked.r;
          bestC = picked.c;
        }

        // 2. Pick colossus symbolId
        let colossusSym: CoreSymbolId;
        if (knightForcedNextDrop) {
          colossusSym = Math.random() < 0.5 ? 'seven' : 'diamond';
        } else if (stats.knightsRelicOnly) {
          const relicPool: CoreSymbolId[] = ['bell', 'diamond', 'chest', 'seven'];
          let relicTotal = 0;
          for (let i = 0; i < relicPool.length; i++) {
            relicTotal += Math.max(1, stats.symbolWeights[relicPool[i]]);
          }
          let roll = Math.random() * relicTotal;
          colossusSym = relicPool[relicPool.length - 1];
          for (let i = 0; i < relicPool.length; i++) {
            roll -= Math.max(1, stats.symbolWeights[relicPool[i]]);
            if (roll <= 0) {
              colossusSym = relicPool[i];
              break;
            }
          }
        } else {
          const totalW = buildWeightCDF(stats.symbolWeights, _cdfScratch);
          colossusSym = pickFromCDF(_cdfScratch, totalW);
        }

        // 3. Build 2x2 mask & orthogonal adjacent mask
        colossusMask =
          (1 << (bestR * 5 + bestC)) |
          (1 << (bestR * 5 + bestC + 1)) |
          (1 << ((bestR + 1) * 5 + bestC)) |
          (1 << ((bestR + 1) * 5 + bestC + 1));

        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 5; c++) {
            const bit = 1 << (r * 5 + c);
            if ((colossusMask & bit) !== 0) continue;
            const isAdj =
              (r >= bestR && r <= bestR + 1 && (c === bestC - 1 || c === bestC + 2)) ||
              (c >= bestC && c <= bestC + 1 && (r === bestR - 1 || r === bestR + 2));
            if (isAdj) {
              colossusAdjacentMask |= bit;
            }
          }
        }

        // 4. Smash Boss Locks inside 2x2
        const brokenLockCells: PatternCoord[] = [];
        if (activeLockedCells.length > 0) {
          const remainingLocks: PatternCoord[] = [];
          let rebuiltMask = 0;
          for (let i = 0; i < activeLockedCells.length; i++) {
            const lc = activeLockedCells[i];
            const bit = 1 << (lc.row * 5 + lc.col);
            if ((colossusMask & bit) !== 0) {
              brokenLockCells.push({ row: lc.row, col: lc.col });
            } else {
              remainingLocks.push(lc);
              rebuiltMask |= bit;
            }
          }
          activeLockedCells = remainingLocks;
          lockedMask = rebuiltMask;
        }

        // 5. knights_reaper_chainsword: break 1 additional remaining Boss Lock adjacent (Manhattan distance 1)
        if (hasCharm('knights_reaper_chainsword') && activeLockedCells.length > 0) {
          const adjLockIdx = activeLockedCells.findIndex(
            (lc) => (colossusAdjacentMask & (1 << (lc.row * 5 + lc.col))) !== 0
          );
          if (adjLockIdx >= 0) {
            const smashed = activeLockedCells[adjLockIdx];
            brokenLockCells.push({ row: smashed.row, col: smashed.col });
            activeLockedCells = activeLockedCells.filter((_, idx) => idx !== adjLockIdx);
            lockedMask &= ~(1 << (smashed.row * 5 + smashed.col));
          }
        }

        // 6. Record crushed 'six' cells and overwrite 4 cells of 2x2
        const crushedSixCells: PatternCoord[] = [];
        for (let dr = 0; dr <= 1; dr++) {
          for (let dc = 0; dc <= 1; dc++) {
            const rr = bestR + dr;
            const cc = bestC + dc;
            if (grid[rr][cc] === 'six') {
              crushedSixCells.push({ row: rr, col: cc });
            }
            if (grid[rr][cc] !== colossusSym) {
              mutationsThisSpin += 1;
            }
            grid[rr][cc] = colossusSym;
          }
        }

        // 7. knights_thermal_cannon: convert 1 lowest-value normal adjacent cell into colossusSym
        let thermalConvertedCell: PatternCoord | undefined;
        if (hasCharm('knights_thermal_cannon')) {
          const thermalBlocked = lockedMask | frozenMask | colossusMask;
          let lowestVal = Infinity;
          const candidates: PatternCoord[] = [];
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 5; c++) {
              const bit = 1 << (r * 5 + c);
              if ((colossusAdjacentMask & bit) === 0) continue;
              if ((thermalBlocked & bit) !== 0) continue;
              const sym = grid[r][c];
              if (sym === 'six' || sym === colossusSym) continue;
              const val = stats.symbolValues[sym];
              if (val < lowestVal) {
                lowestVal = val;
                candidates.length = 0;
                candidates.push({ row: r, col: c });
              } else if (val === lowestVal) {
                candidates.push({ row: r, col: c });
              }
            }
          }
          if (candidates.length > 0) {
            const target = candidates[(Math.random() * candidates.length) | 0];
            grid[target.row][target.col] = colossusSym;
            mutationsThisSpin += 1;
            thermalConvertedCell = target;
          }
        }

        // Resync scratch masks after unlocking & overwriting
        syncScratchFromGrid();

        const rawKnightShield =
          (hasCharm('knights_ion_shield') ? 5 : 0) +
          (isCanisRex ? (brokenLockCells.length + crushedSixCells.length) * 4 : 0);
        const colossusShieldGained = stats.khorneForbidShield ? 0 : rawKnightShield;

        postColossusGrid = cloneGrid(grid);
        postColossusLocks = cloneLocks(activeLockedCells);
        colossusBlock = {
          row: bestR,
          col: bestC,
          symbolId: colossusSym,
          bonusMult: stats.knightsPatternBonus,
          brokenLockCells,
          crushedSixCells,
          thermalConvertedCell,
          shieldGained: colossusShieldGained,
          isCanisRex,
        };
        }
      }
    }
  }

  let sixCount = 0;
  if (!khorneAxeTriggered) {
    if (grid[1][1] === 'six' && (tributeMask & (1 << 6)) === 0) sixCount += 1;
    if (grid[1][2] === 'six' && (tributeMask & (1 << 7)) === 0) sixCount += 1;
    if (grid[1][3] === 'six' && (tributeMask & (1 << 8)) === 0) sixCount += 1;
  }
  const triggered666 = !khorneAxeTriggered && tributeMask === 0 && sixCount === 3;
  const reversed666 = triggered666 && stats.reverse666;
  const scholarWarpStealXpTriggered = triggered666 && stats.scholarTier >= 3;

  // --- NURGLE BLIGHTED CELLS EVOLUTION PHASE (Grow + Seed + Spread) ---
  let nurgleSpreadNewCount = 0;
  const nurgleSpreadCells: PatternCoord[] = [];
  const nurgleSpreadLinks: Array<{ from?: PatternCoord; to: PatternCoord }> = [];
  if (stats.nurgleTier > 0 || nextChaosState.blightedCells.length > 0) {
    const blightGrid = new Int8Array(15);
    for (let i = 0; i < nextChaosState.blightedCells.length; i++) {
      const bc = nextChaosState.blightedCells[i];
      if (bc.row >= 0 && bc.row < 3 && bc.col >= 0 && bc.col < 5) {
        blightGrid[bc.row * 5 + bc.col] = Math.min(7, Math.max(1, bc.stacks));
      }
    }
    // Grow existing blighted cells (+1 stack/spin, cap 7)
    let currentBlightCount = 0;
    const existingIndices: number[] = [];
    for (let idx = 0; idx < 15; idx++) {
      if (blightGrid[idx] > 0) {
        blightGrid[idx] = Math.min(7, blightGrid[idx] + 1);
        currentBlightCount += 1;
        existingIndices.push(idx);
      }
    }

    const findSpreadOrigin = (targetIdx: number): PatternCoord | undefined => {
      if (existingIndices.length === 0) return undefined;
      const tr = (targetIdx / 5) | 0;
      const tc = targetIdx % 5;
      let bestIdx = existingIndices[0];
      let bestDist = 999;
      for (let i = 0; i < existingIndices.length; i++) {
        const srcIdx = existingIndices[i];
        const sr = (srcIdx / 5) | 0;
        const sc = srcIdx % 5;
        const dist = Math.abs(tr - sr) + Math.abs(tc - sc);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = srcIdx;
        }
      }
      return { row: (bestIdx / 5) | 0, col: bestIdx % 5 };
    };

    const maxCells = Math.max(currentBlightCount, stats.nurgleMaxCells);
    if (stats.nurgleTier > 0) {
      // Seed 1 new random unblighted cell per spin
      if (currentBlightCount < maxCells) {
        const unblighted: number[] = [];
        for (let idx = 0; idx < 15; idx++) {
          if (blightGrid[idx] === 0) unblighted.push(idx);
        }
        if (unblighted.length > 0) {
          const pick = unblighted[(Math.random() * unblighted.length) | 0];
          blightGrid[pick] = 1;
          currentBlightCount += 1;
          const targetCoord = { row: (pick / 5) | 0, col: pick % 5 };
          nurgleSpreadCells.push(targetCoord);
          nurgleSpreadLinks.push({ from: findSpreadOrigin(pick), to: targetCoord });
        }
      }

      // Spread to adjacent orthogonal cells
      if (stats.nurgleSpreadCount > 0 && existingIndices.length > 0 && currentBlightCount < maxCells) {
        const neighborSet = new Set<number>();
        for (let i = 0; i < existingIndices.length; i++) {
          const idx = existingIndices[i];
          const r = (idx / 5) | 0;
          const c = idx % 5;
          if (r > 0 && blightGrid[(r - 1) * 5 + c] === 0) neighborSet.add((r - 1) * 5 + c);
          if (r < 2 && blightGrid[(r + 1) * 5 + c] === 0) neighborSet.add((r + 1) * 5 + c);
          if (c > 0 && blightGrid[r * 5 + (c - 1)] === 0) neighborSet.add(r * 5 + (c - 1));
          if (c < 4 && blightGrid[r * 5 + (c + 1)] === 0) neighborSet.add(r * 5 + (c + 1));
        }
        const neighbors = Array.from(neighborSet);
        for (let s = 0; s < stats.nurgleSpreadCount && neighbors.length > 0 && currentBlightCount < maxCells; s++) {
          const nIdx = (Math.random() * neighbors.length) | 0;
          const pick = neighbors.splice(nIdx, 1)[0];
          blightGrid[pick] = 1;
          currentBlightCount += 1;
          nurgleSpreadNewCount += 1;
          const targetCoord = { row: (pick / 5) | 0, col: pick % 5 };
          nurgleSpreadCells.push(targetCoord);
          nurgleSpreadLinks.push({ from: findSpreadOrigin(pick), to: targetCoord });
        }
      }

      // Chuông Tử Khí: seed +1 random blighted cell when any Chaos Star appears
      if (hasCharm('nurgle_rot_bell') && sixCount > 0 && currentBlightCount < maxCells) {
        const unblighted: number[] = [];
        for (let idx = 0; idx < 15; idx++) {
          if (blightGrid[idx] === 0) unblighted.push(idx);
        }
        if (unblighted.length > 0) {
          const pick = unblighted[(Math.random() * unblighted.length) | 0];
          blightGrid[pick] = 1;
          currentBlightCount += 1;
          const targetCoord = { row: (pick / 5) | 0, col: pick % 5 };
          nurgleSpreadCells.push(targetCoord);
          nurgleSpreadLinks.push({ from: findSpreadOrigin(pick), to: targetCoord });
        }
      }
    }

    const rebuilt: BlightedCell[] = [];
    for (let idx = 0; idx < 15; idx++) {
      if (blightGrid[idx] > 0) {
        rebuilt.push({ row: (idx / 5) | 0, col: idx % 5, stacks: blightGrid[idx] });
      }
    }
    nextChaosState.blightedCells = rebuilt;
  }

  // --- ACT 1 TIMELINE: Mở Màn & Phá Khóa Nền (150–450ms fast opening!) ---
  if (initialLockedCells.length > 0) {
    timeline.push({
      id: nextStepId('boss_lock_slam'),
      act: 1,
      kind: 'boss_lock_slam',
      stage: 'idle',
      gridAfter: cloneGrid(preTransformGrid),
      lockedCellsAfter: initialLockedCells,
      debtCoinsAfter: currentCoins,
      durationMs: { normal: 420, fast: 220, turbo: 95 },
      blocking:
        silverBulletTargets.length > 0 ||
        khorneBrokenLockCells.length > 0 ||
        astraLocksBroken > 0 ||
        (colossusBlock?.brokenLockCells.length ?? 0) > 0,
      fxPayload: { lockedCells: initialLockedCells },
    });
  }
  if (silverBulletTargets.length > 0) {
    const targetCount = silverBulletTargets.length;
    const blackCoinsReward = targetCount * 6;
    timeline.push({
      id: nextStepId('silver_bullet_snipe'),
      act: 1,
      kind: 'silver_bullet_snipe',
      stage: 'silver_bullet_snipe',
      gridBefore: cloneGrid(preTransformGrid),
      gridAfter: cloneGrid(postSilverGrid),
      lockedCellsAfter: initialLockedCells,
      debtCoinsAfter: currentCoins,
      durationMs: {
        normal: 1380 + (targetCount - 1) * 260,
        fast: 540 + (targetCount - 1) * 95,
        turbo: 230 + (targetCount - 1) * 40,
      },
      resolveDelayMs: {
        normal: 520,
        fast: 205,
        turbo: 85,
      },
      blocking: true,
      bannerPriority: 4,
      statusLabel: 'ĐẠN BẠC PSYCANNON · HÀNH QUYẾT',
      statusSubtext: `Bắn hạ ${targetCount} Ngôi Sao Hỗn Mang · Thưởng ngược +${blackCoinsReward} Lệnh Đen`,
      fxPayload: {
        targets: silverBulletTargets,
        blackCoinsGained: blackCoinsReward,
        isPurifiedToSeven: hasDeity('exorcist'),
      },
    });
    lastBoardSnapshot = cloneGrid(postSilverGrid);
  }
  if (khorneLaughTriggered) {
    timeline.push({
      id: nextStepId('khorne_laugh'),
      act: 1,
      kind: 'khorne_laugh',
      stage: 'chaos_fx',
      gridAfter: cloneGrid(act1BaseGrid),
      lockedCellsAfter: postKhorneLocks,
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1250, fast: 420, turbo: 160 },
      blocking: true,
      bannerPriority: 4,
      statusLabel: 'KHORNE CƯỜI · -10% Φ',
      statusSubtext: `Khorne cười vang! Rút -${khorneCoinDrain.toLocaleString('vi-VN')} Φ và tặng +1 lượt quay miễn phí!`,
      fxPayload: { chaosKind: 'khorne_laugh', coinDrain: khorneCoinDrain },
    });
  }
  if (khorneAxeTriggered) {
    const allRedSkullsGrid = cloneGrid(grid);
    timeline.push({
      id: nextStepId('khorne_axe_slam'),
      act: 1,
      kind: 'khorne_axe_slam',
      stage: 'chaos_fx',
      gridBefore: cloneGrid(act1BaseGrid),
      gridAfter: allRedSkullsGrid,
      lockedCellsAfter: [],
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1400, fast: 520, turbo: 190 },
      resolveDelayMs: { normal: 680, fast: 250, turbo: 90 },
      blocking: true,
      bannerPriority: 5,
      statusLabel: 'THỊNH NỘ KHORNE · ĐẦU LÂU ĐỎ',
      statusSubtext: `${khorneHpLost > 0 ? `-${khorneHpLost} SL · ` : ''}Rìu đập nát bàn → Jackpot Đầu Lâu Đỏ (${khorneRedSkullValue} Φ/ô)!`,
      fxPayload: {
        chaosKind: 'khorne_axe_slam',
        hpLost: khorneHpLost,
        redSkullValue: khorneRedSkullValue,
        brokenCells: khorneBrokenLockCells,
      },
    });
    lastBoardSnapshot = allRedSkullsGrid;
  }
  if (astraArtilleryCols.length > 0) {
    timeline.push({
      id: nextStepId('astra_artillery'),
      act: 1,
      kind: 'astra_artillery',
      stage: 'astra_artillery',
      gridAfter: cloneGrid(act1BaseGrid),
      lockedCellsAfter: postAstraLocks,
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1200, fast: 300, turbo: 150 },
      resolveDelayMs: { normal: 580, fast: 110, turbo: 55 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'OANH TẠC PHÁO BINH',
      statusSubtext: `Cột ${astraArtilleryCols.map((c) => c + 1).join(' & ')} · Quân Nhu ×1.5${
        astraLocksBroken > 0 ? ` · Phá ${astraLocksBroken} Xiềng` : ''
      }`,
      fxPayload: {
        cols: astraArtilleryCols,
        locksBroken: astraLocksBroken,
        brokenLockCells: astraBrokenLockCells,
      },
    });
  }
  if (ultraOathRow !== undefined) {
    timeline.push({
      id: nextStepId('ultra_oath_stamp'),
      act: 1,
      kind: 'ultra_oath_stamp',
      stage: 'ultra_oath_stamp',
      lockedCellsAfter: postUltraLocks,
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 780, fast: 380, turbo: 165 },
      resolveDelayMs: { normal: 290, fast: 140, turbo: 65 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'ULTRAMARINES · VÒNG LAM Ω',
      statusSubtext: `Đóng dấu Vòng Lam Ω lên Hàng ${ultraOathRow + 1} · Miễn Xiềng Trùm · ×1.35 đội hình đi qua`,
      fxPayload: { row: ultraOathRow },
    });
  }
  if (colossusBlock && preColossusGrid && postColossusGrid && postColossusLocks) {
    const colossusSym = colossusBlock.symbolId;
    const colossusBonusMult = colossusBlock.bonusMult;
    const brokenLockCells = colossusBlock.brokenLockCells;
    const crushedSixCells = colossusBlock.crushedSixCells;
    timeline.push({
      id: nextStepId('knight_colossus_drop'),
      act: 1,
      kind: 'knight_colossus_drop',
      stage: 'knight_colossus_drop',
      gridBefore: preColossusGrid,
      gridAfter: postColossusGrid,
      lockedCellsAfter: postColossusLocks,
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1100, fast: 420, turbo: 155 },
      resolveDelayMs: { normal: 420, fast: 160, turbo: 65 },
      blocking: true,
      bannerPriority: 4,
      statusLabel: 'KỴ SĨ GIÁNG LÂM',
      statusSubtext: `Ô 2×2 ${SYMBOLS[colossusSym].shortName} (+${Math.round(colossusBonusMult * 100)}%)${
        brokenLockCells.length > 0 ? ` · Phá ${brokenLockCells.length} Xiềng` : ''
      }${crushedSixCells.length > 0 ? ` · Nghiền ${crushedSixCells.length} Ngôi Sao` : ''}`,
      fxPayload: { colossusBlock },
    });
    lastBoardSnapshot = postColossusGrid;
  }
  if (nurgleSpreadCells.length > 0) {
    const isGrossTier6 = stats.nurgleTier >= 3;
    timeline.push({
      id: nextStepId('nurgle_spread'),
      act: 1,
      kind: 'nurgle_spread',
      stage: 'idle',
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: isGrossTier6
        ? { normal: 1480, fast: 460, turbo: 160 }
        : { normal: 1220, fast: 340, turbo: 120 },
      blocking: false,
      fxPayload: {
        cells: nurgleSpreadCells,
        nurgleLinks: nurgleSpreadLinks,
        nurgleTier: stats.nurgleTier,
        count: nurgleSpreadCells.length,
        suppressBanner: true,
      },
    });
  }

  // Mortarion (Nurgle Deity): on non-reversed 6-6-6, convert center 3 cells into stack-7 Blighted Cells & Plague Burst!
  let nurgleMortarion666Burst = 0;
  if (triggered666 && !reversed666 && hasDeity('nurgle')) {
    const mapByIdx = new Map<number, BlightedCell>();
    for (const bc of nextChaosState.blightedCells) {
      mapByIdx.set(bc.row * 5 + bc.col, bc);
    }
    for (let c = 1; c <= 3; c++) {
      mapByIdx.set(5 + c, { row: 1, col: c, stacks: 7 });
    }
    nextChaosState.blightedCells = Array.from(mapByIdx.values());
    nurgleMortarion666Burst = Math.max(150, Math.round((deadlineDebt || 500) * 0.04));
    const d = DEITIES.nurgle;
    deityEffects.push({
      traitId: 'nurgle',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Mortarion hóa 3 Ngôi Sao thành 3 Ô Dịch Hạch Tầng 7 & nổ +${formatMoney(nurgleMortarion666Burst)} Φ!`,
      affectedCells: [{ row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 }],
      affectedRow: 1,
      bonusCoins: nurgleMortarion666Burst,
    });
  }

  const bossModType = activeBoss?.modifierType;
  const bossModPow = activeBoss?.modifierPower ?? 0;

  // --- DOOMSDAY DICE PHASE (Runs BEFORE Beast eating & skills so converted cells participate cleanly) ---
  const ambushTierForSpin =
    stats.activeTraits.find((t) => t.trait.id === 'ambush')?.activeTierIndex ?? -1;

  const baseBlockedMorphMask = lockedMask | frozenMask | colossusMask;

  let doomsdayDiceRolls: number[] | undefined;
  let doomsdayTargetSymbol: CoreSymbolId | undefined;
  let doomsdayConvertedCells: PatternCoord[] | undefined;

  if (!khorneAxeTriggered && stats.doomsdayDiceTier > 0 && stats.doomsdayDiceCount > 0) {
    let existingPatternMask = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;

      if (stats.fourHorsemenActive) {
        if (!entry.isL && patternId !== 'jackpot') continue;
      } else {
        if (entry.isL) continue;
      }

      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForSpin >= 1 && patternId === 'vert') continue;
      if (stats.ambushSuppressDiag && patternId === 'diag') continue;

      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
      }
      if (bossModType === 'rotating_sovereign' && currentRound === 2 && (patternId === 'hor_s' || patternId === 'vert')) {
        continue;
      }
      const instances = entry.instances;
      for (let instIdx = 0; instIdx < instances.length; instIdx++) {
        const inst = instances[instIdx];
        const sIdx = _flatSymScratch[inst.c0];
        if (sIdx <= 6 && (_symMaskScratch[sIdx] & inst.mask) === inst.mask) {
          existingPatternMask |= inst.mask;
        }
      }
    }

    const rolls: number[] = [];
    let rollSum = 0;
    const minFace = stats.doomsdayMinFace;
    const faceSpan = 6 - minFace + 1;
    for (let d = 0; d < stats.doomsdayDiceCount; d++) {
      const face = stats.doomsdayForceMaxRoll
        ? 6
        : minFace + Math.floor(Math.random() * faceSpan);
      rolls.push(face);
      rollSum += face;
    }

    const targetSym = stats.doomsdayTopSymbol;
    const targetSymIdx = CORE_SYMBOL_INDEX[targetSym];
    const convertBudget = rollSum + stats.doomsdayExtraCells;

    const eligibleIndices: number[] = [];
    for (let cellIdx = 0; cellIdx < 15; cellIdx++) {
      const bit = 1 << cellIdx;
      if ((baseBlockedMorphMask & bit) !== 0) continue;
      if ((existingPatternMask & bit) !== 0) continue;
      const sIdx = _flatSymScratch[cellIdx];
      if (sIdx > 6) continue;
      if (sIdx === targetSymIdx) continue;
      eligibleIndices.push(cellIdx);
    }

    for (let i = eligibleIndices.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = eligibleIndices[i];
      eligibleIndices[i] = eligibleIndices[j];
      eligibleIndices[j] = tmp;
    }

    const doomsdayTierMaxCells =
      stats.doomsdayDiceTier >= 4 ? 6 : stats.doomsdayDiceTier === 3 ? 5 : stats.doomsdayDiceTier === 2 ? 4 : 3;
    const toConvert = Math.min(doomsdayTierMaxCells, convertBudget, eligibleIndices.length);
    const converted: PatternCoord[] = [];
    for (let i = 0; i < toConvert; i++) {
      const cellIdx = eligibleIndices[i];
      const r = (cellIdx / 5) | 0;
      const c = cellIdx % 5;
      setCellSym(r, c, targetSym);
      converted.push({ row: r, col: c });
    }

    doomsdayDiceRolls = rolls;
    doomsdayTargetSymbol = targetSym;
    doomsdayConvertedCells = converted;

    let azathothIdx = -1;
    if (hasDeity('doomsday_dice')) {
      const d = DEITIES.doomsday_dice;
      azathothIdx = deityEffects.length;
      deityEffects.push({
        traitId: 'doomsday_dice',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Tung ${rolls.length}d6 [${rolls.join('+')}] → đổi ${converted.length} ô ${SYMBOLS[targetSym].shortName}!`,
        affectedCells: converted,
      });
    }
    if (converted.length > 0 || azathothIdx >= 0) {
      const postDoomSnap = cloneGrid(grid);
      timeline.push({
        id: nextStepId('doomsday_dice'),
        act: 2,
        kind: 'doomsday_dice',
        stage: 'pre_glow',
        gridBefore: lastBoardSnapshot,
        gridAfter: postDoomSnap,
        debtCoinsAfter: baseCoinsAfterKhorne,
        durationMs: { normal: 1200, fast: 760, turbo: 185 },
        resolveDelayMs: { normal: 720, fast: 310, turbo: 85 },
        blocking: true,
        bannerPriority: azathothIdx >= 0 ? 4 : 3,
        statusLabel: 'XÚC XẮC BIẾN ẢO',
        statusSubtext: `Tung [${rolls.join('+')}] → đổi ${converted.length} ô thành ${SYMBOLS[targetSym].shortName}`,
        fxPayload: {
          deityIndex: azathothIdx,
          isDeity: azathothIdx >= 0,
          rolls,
          targetSymbol: targetSym,
          convertedCount: converted.length,
        },
      });
      lastBoardSnapshot = postDoomSnap;
    }
  }

  // Beast Eating & Skill state is populated LAST (after all Deity / Tzeentch / Tyranids / Orks board effects)
  let finalBeastEv: BeastSpinEvent | undefined = undefined;
  let nextBeastState = beastState ? { ...beastState } : undefined;
  const blazingSevenCells: PatternCoord[] = [];
  let eatenMask = 0;

  let jackpotTriggered = false;
  let sylvanisFruitBoostTriggered = false;
  let deityBonusTickets = 0;

  const topTreasureSym: CoreSymbolId =
    stats.symbolValues.seven >= stats.symbolValues.diamond ? 'seven' : 'diamond';

  const blockedMorphMask = lockedMask | frozenMask | colossusMask;

  if (!khorneAxeTriggered && hasDeity('orchard')) {
    const candidates: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === 'lemon' || sym === 'cherry' || sym === 'clover') continue;
        candidates.push({ row: r, col: c });
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }
    const sprouted = candidates.slice(0, 1);
    for (const cell of sprouted) {
      setCellSym(cell.row, cell.col, 'clover');
    }
    if (Math.random() < 0.15) {
      sylvanisFruitBoostTriggered = true;
    }
    if (sprouted.length > 0 || sylvanisFruitBoostTriggered) {
      const d = DEITIES.orchard;
      pushDeityBoardEffect({
        traitId: 'orchard',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Triệu hồi ${sprouted.length} ô Cơ Giáo${sylvanisFruitBoostTriggered ? ' · +1 giá trị Quân Nhu!' : ''}`,
        affectedCells: sprouted,
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('gilded')) {
    const col = (Math.random() * 5) | 0;
    const gildedCells: PatternCoord[] = [];
    for (let r = 0; r < 2; r++) {
      const bit = 1 << (r * 5 + col);
      if ((blockedMorphMask & bit) !== 0) continue;
      if (grid[r][col] === 'six') continue;
      setCellSym(r, col, topTreasureSym);
      gildedCells.push({ row: r, col });
    }
    if (gildedCells.length > 0) {
      const d = DEITIES.gilded;
      pushDeityBoardEffect({
        traitId: 'gilded',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Hoàng kim hóa 2 ô Cột ${col + 1} thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: gildedCells,
        affectedCol: col,
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('geometer')) {
    const mirroredCells: PatternCoord[] = [];
    for (let r = 0; r < 2; r++) {
      const bit0 = 1 << (r * 5 + 0);
      const bit4 = 1 << (r * 5 + 4);
      if (((lockedMask | eatenMask) & bit0) !== 0 || (blockedMorphMask & bit4) !== 0) continue;
      const src = grid[r][0];
      if (src === 'six' || grid[r][4] === 'six') continue;
      setCellSym(r, 4, src);
      mirroredCells.push({ row: r, col: 0 }, { row: r, col: 4 });
    }
    if (mirroredCells.length > 0) {
      const d = DEITIES.geometer;
      pushDeityBoardEffect({
        traitId: 'geometer',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: 'Phản chiếu Gauss Cột 1 → Cột 5 · ×1.25 Đội hình 4 ô · ×1.45 Đại Trận ≥5 ô!',
        affectedCells: mirroredCells,
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('scholar')) {
    const upgradable: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        upgradable.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    upgradable.sort((a, b) => a.val - b.val);
    const chosen = upgradable.slice(0, 1);
    const cells: PatternCoord[] = [];
    for (const item of chosen) {
      setCellSym(item.row, item.col, topTreasureSym);
      cells.push({ row: item.row, col: item.col });
    }
    if (cells.length > 0) {
      const d = DEITIES.scholar;
      pushDeityBoardEffect({
        traitId: 'scholar',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Thăng hoa ${cells.length} ô thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: cells,
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('alchemist')) {
    let bestRow = -1;
    let bestSym: CoreSymbolId = topTreasureSym;
    let bestScore = -1;
    for (let r = 0; r < 3; r++) {
      const counts: Partial<Record<CoreSymbolId, number>> = {};
      for (let c = 0; c < 5; c++) {
        if (((lockedMask | eatenMask) & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six') continue;
        counts[sym] = (counts[sym] ?? 0) + 1;
      }
      for (const sKey in counts) {
        const sym = sKey as CoreSymbolId;
        const cnt = counts[sym] ?? 0;
        if (cnt >= 2 && cnt < 3) {
          const score = cnt * 100 + stats.symbolValues[sym];
          if (score > bestScore) {
            bestScore = score;
            bestRow = r;
            bestSym = sym;
          }
        }
      }
    }
    if (bestRow >= 0) {
      let existing = 0;
      for (let c = 0; c < 5; c++) {
        if (((lockedMask | eatenMask) & (1 << (bestRow * 5 + c))) !== 0) continue;
        if (grid[bestRow][c] === bestSym) existing += 1;
      }
      const changed: PatternCoord[] = [];
      for (let c = 0; c < 5 && existing < 3; c++) {
        if ((blockedMorphMask & (1 << (bestRow * 5 + c))) !== 0) continue;
        const sym = grid[bestRow][c];
        if (sym === 'six' || sym === bestSym) continue;
        setCellSym(bestRow, c, bestSym);
        changed.push({ row: bestRow, col: c });
        existing += 1;
      }
      if (changed.length > 0) {
        const d = DEITIES.alchemist;
        pushDeityBoardEffect({
          traitId: 'alchemist',
          deityName: d.name,
          powerName: d.powerName,
          accentHex: d.accentHex,
          animationStyle: d.animationStyle,
          summary: `Luyện gen Hàng ${bestRow + 1} thành 3 ô ${SYMBOLS[bestSym].shortName}!`,
          affectedCells: changed,
          affectedRow: bestRow,
        });
      }
    }
  }

  if (!khorneAxeTriggered && hasDeity('ambush') && drySpinStreak >= 3) {
    const slashed: PatternCoord[] = [];
    for (let c = 1; c <= 3; c++) {
      if ((blockedMorphMask & (1 << (5 + c))) !== 0) continue;
      if (grid[1][c] === 'six') continue;
      setCellSym(1, c, topTreasureSym);
      slashed.push({ row: 1, col: c });
    }
    if (slashed.length > 0) {
      const d = DEITIES.ambush;
      pushDeityBoardEffect({
        traitId: 'ambush',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Tập Kích 3 ô giữa Hàng 2 thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: slashed,
        affectedRow: 1,
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('contraband')) {
    const targets: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        targets.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    targets.sort((a, b) => a.val - b.val);
    const blasted: PatternCoord[] = [];
    for (const t of targets.slice(0, 1)) {
      setCellSym(t.row, t.col, topTreasureSym);
      blasted.push({ row: t.row, col: t.col });
    }
    if (blasted.length > 0) {
      const d = DEITIES.contraband;
      pushDeityBoardEffect({
        traitId: 'contraband',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Đại pháo Nova bắn ${blasted.length} ô thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: blasted,
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('blessed')) {
    const pool: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === stats.blessedSymbol) continue;
        pool.push({ row: r, col: c });
      }
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const beamed = pool.slice(0, 1);
    for (const cell of beamed) {
      setCellSym(cell.row, cell.col, stats.blessedSymbol);
    }
    if (beamed.length > 0) {
      const d = DEITIES.blessed;
      pushDeityBoardEffect({
        traitId: 'blessed',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Thánh Quang hóa ${beamed.length} ô thành ${SYMBOLS[stats.blessedSymbol].shortName} (×1.20)!`,
        affectedCells: beamed,
      });
    }
  }

  // Aegis-Prime active spin power: when Shield >= 25, morph 1 weakest cell into Diamond/Seven
  if (!khorneAxeTriggered && hasDeity('aegis') && stats.currentShield >= 25) {
    const targets: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        targets.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    targets.sort((a, b) => a.val - b.val);
    if (targets.length > 0) {
      const t = targets[0];
      setCellSym(t.row, t.col, topTreasureSym);
      const d = DEITIES.aegis;
      pushDeityBoardEffect({
        traitId: 'aegis',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Pháo Đài Phalanx (≥25 Giáp) hóa 1 ô thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: [{ row: t.row, col: t.col }],
      });
    }
  }

  if (!khorneAxeTriggered && hasDeity('sovereign') && (blockedMorphMask & (1 << 7)) === 0 && grid[1][2] !== 'six' && Math.random() < 0.30) {
    const freq: Partial<Record<CoreSymbolId, number>> = {};
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 1 && c === 2) continue;
        if (((lockedMask | eatenMask) & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six') continue;
        freq[sym] = (freq[sym] ?? 0) + 1;
      }
    }
    let bestSym: CoreSymbolId = topTreasureSym;
    let bestScore = -1;
    for (const k in freq) {
      const sym = k as CoreSymbolId;
      const score = (freq[sym] ?? 0) * 100 + stats.symbolValues[sym];
      if (score > bestScore) {
        bestScore = score;
        bestSym = sym;
      }
    }
    setCellSym(1, 2, bestSym);
    const d = DEITIES.sovereign;
    pushDeityBoardEffect({
      traitId: 'sovereign',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Chiếu Chỉ Ngai Vàng đặt ${SYMBOLS[bestSym].shortName} tại Ô Tâm!`,
      affectedCells: [{ row: 1, col: 2 }],
    });
  }

  if (hasDeity('exorcist') && sixesBlockedCount > 0) {
    const d = DEITIES.exorcist;
    const purgedCells =
      purifiedSixCells.length > 0
        ? purifiedSixCells
        : [{ row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 }];
    pushDeityBoardEffect({
      traitId: 'exorcist',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Thánh Hỏa Nemesis hóa ${sixesBlockedCount} Ngôi Sao thành Aquila!`,
      affectedCells: purgedCells,
    });
  }

  // Thanatos-IV: carve a genuine 4-cell L-4 pattern from PATTERNS.l_small.instances
  if (!khorneAxeTriggered && hasDeity('four_horsemen')) {
    const validL4: PatternCoord[][] = [];
    for (const inst of PATTERNS.l_small.instances) {
      let ok = true;
      for (const cell of inst) {
        const bit = 1 << (cell.row * 5 + cell.col);
        if ((blockedMorphMask & bit) !== 0 || grid[cell.row][cell.col] === 'six') {
          ok = false;
          break;
        }
      }
      if (ok) validL4.push(inst);
    }
    if (validL4.length > 0) {
      const chosenL4 = validL4[Math.floor(Math.random() * validL4.length)];
      for (const cell of chosenL4) {
        setCellSym(cell.row, cell.col, topTreasureSym);
      }
      const d = DEITIES.four_horsemen;
      pushDeityBoardEffect({
        traitId: 'four_horsemen',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Bão Cánh L-4 khắc thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: chosenL4,
      });
    }
  }

  // --- ANGRON (KHORNE DEITY): x1.35 Red Skull Jackpot value on every 8th spin ---
  if (hasDeity('cursed') && khorneAxeTriggered) {
    const d = DEITIES.cursed;
    deityEffects.push({
      traitId: 'cursed',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Angron cường hóa Đầu Lâu Đỏ ×1.35 → ${khorneRedSkullValue} Φ/ô!`,
      affectedCells: [],
    });
  }

  // --- TZEENTCH BIẾN HÓA DEITY: Test pairwise swaps and apply best swap if it improves pattern score ---
  const quickScoreBoard = () => {
    let score = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;
      if (stats.fourHorsemenActive) {
        if (!entry.isL && patternId !== 'jackpot') continue;
      } else {
        if (entry.isL) continue;
      }
      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForSpin >= 1 && patternId === 'vert') continue;
      if (stats.ambushSuppressDiag && patternId === 'diag') continue;
      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
      }
      if (
        bossModType === 'rotating_sovereign' &&
        currentRound === 2 &&
        (patternId === 'hor_s' || patternId === 'vert')
      ) {
        continue;
      }
      const baseV = stats.patternValues[patternId];
      for (let instIdx = 0; instIdx < entry.instances.length; instIdx++) {
        const inst = entry.instances[instIdx];
        const sIdx = _flatSymScratch[inst.c0];
        if (sIdx <= 6 && (_symMaskScratch[sIdx] & inst.mask) === inst.mask) {
          score += baseV * stats.symbolValues[CORE_SYMBOL_IDS[sIdx]] * (patternId === 'jackpot' ? 20 : 1);
        }
      }
    }
    return score;
  };

  if (!khorneAxeTriggered && hasDeity('doomsday_dice')) {
    const baseScore = quickScoreBoard();
    let bestScore = baseScore;
    let bestPair: [number, number] | null = null;
    const swappable: number[] = [];
    for (let idx = 0; idx < 15; idx++) {
      if ((blockedMorphMask & (1 << idx)) !== 0) continue;
      if (_flatSymScratch[idx] > 6) continue;
      swappable.push(idx);
    }
    for (let i = 0; i < swappable.length; i++) {
      const a = swappable[i];
      const symA = grid[(a / 5) | 0][a % 5];
      for (let j = i + 1; j < swappable.length; j++) {
        const b = swappable[j];
        const symB = grid[(b / 5) | 0][b % 5];
        if (symA === symB) continue;
        // Temporarily swap
        grid[(a / 5) | 0][a % 5] = symB;
        grid[(b / 5) | 0][b % 5] = symA;
        syncScratchFromGrid();
        const sc = quickScoreBoard();
        if (sc > bestScore) {
          bestScore = sc;
          bestPair = [a, b];
        }
        // Revert
        grid[(a / 5) | 0][a % 5] = symA;
        grid[(b / 5) | 0][b % 5] = symB;
      }
    }
    if (bestPair) {
      const [a, b] = bestPair;
      const ra = (a / 5) | 0;
      const ca = a % 5;
      const rb = (b / 5) | 0;
      const cb = b % 5;
      const symA = grid[ra][ca];
      const symB = grid[rb][cb];
      setCellSym(ra, ca, symB);
      setCellSym(rb, cb, symA);
      syncScratchFromGrid();
      const d = DEITIES.doomsday_dice;
      pushDeityBoardEffect({
        traitId: 'doomsday_dice',
        deityName: d.name,
        powerName: 'Mê Cung Hoán Vị',
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: 'Tzeentch hoán đổi 2 ô tối ưu hóa Đội hình!',
        affectedCells: [{ row: ra, col: ca }, { row: rb, col: cb }],
      });
    } else {
      syncScratchFromGrid();
    }
  }

  // --- TZEENTCH WARP FLUX (Sacred Number 9: every 9 mutations upgrade 2-4 cells by +1 rank) ---
  let tzeentchWarpFluxCells: PatternCoord[] = [];
  let tzeentchWarpOverflowStacks = 0;
  const tzeentchWarpFluxLinks: TzeentchFluxLink[] = [];
  if (stats.doomsdayDiceTier > 0) {
    const extraSporeMut = hasCharm('nurgle_warp_spore') ? nurgleSpreadNewCount : 0;
    nextChaosState.tzeentchMutations += mutationsThisSpin + extraSporeMut;
    const fluxUpgradeCount =
      stats.doomsdayDiceTier >= 4 ? 4 : stats.doomsdayDiceTier >= 2 ? 3 : 2;
    while (nextChaosState.tzeentchMutations >= 9) {
      nextChaosState.tzeentchMutations -= 9;
      const upgradable: number[] = [];
      for (let idx = 0; idx < 15; idx++) {
        if ((blockedMorphMask & (1 << idx)) !== 0) continue;
        const sIdx = _flatSymScratch[idx];
        if (sIdx >= 0 && sIdx < 6) upgradable.push(idx); // lemon..chest -> +1 rank up to seven
      }
      for (let i = upgradable.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        const tmp = upgradable[i];
        upgradable[i] = upgradable[j];
        upgradable[j] = tmp;
      }
      const picks = upgradable.slice(0, fluxUpgradeCount);
      tzeentchWarpOverflowStacks += Math.max(0, fluxUpgradeCount - picks.length);
      for (const idx of picks) {
        const r = (idx / 5) | 0;
        const c = idx % 5;
        const curIdx = _flatSymScratch[idx];
        const prevSymbolId = grid[r][c];
        const nextSym = CORE_SYMBOL_IDS[Math.min(6, curIdx + 1)];
        // Upgrade directly without recursively adding infinite mutation loop
        grid[r][c] = nextSym;
        tzeentchWarpFluxCells.push({ row: r, col: c });
        tzeentchWarpFluxLinks.push({ row: r, col: c, prevSymbolId, newSymbolId: nextSym });
      }
      if (picks.length > 0) syncScratchFromGrid();
    }
    if (tzeentchWarpFluxLinks.length > 0) {
      const postFluxSnap = cloneGrid(grid);
      timeline.push({
        id: nextStepId('tzeentch_flux'),
        act: 2,
        kind: 'tzeentch_flux',
        stage: 'chaos_fx',
        gridBefore: lastBoardSnapshot,
        gridAfter: postFluxSnap,
        debtCoinsAfter: baseCoinsAfterKhorne,
        durationMs: { normal: 1200, fast: 420, turbo: 140 },
        resolveDelayMs: { normal: 680, fast: 190, turbo: 65 },
        blocking: true,
        bannerPriority: 3,
        statusLabel: 'BIẾN ĐỘNG WARP',
        statusSubtext: `Nâng cấp +1 bậc cho ${tzeentchWarpFluxLinks.length} ô · +10% thưởng lượt`,
        fxPayload: {
          chaosKind: 'tzeentch_flux',
          fluxLinks: tzeentchWarpFluxLinks,
          count: tzeentchWarpFluxLinks.length,
        },
      });
      lastBoardSnapshot = postFluxSnap;
    }
  }

  // --- TZEENTCH WARP REARRANGE (1/Round tactical button: sort mutable cells to maximize patterns) ---
  let tzeentchRearranged = false;
  if (
    !khorneAxeTriggered &&
    stats.tzeentchCanRearrange &&
    nextChaosState.tzeentchRearrangeArmed &&
    !nextChaosState.tzeentchRearrangeUsedThisRound
  ) {
    nextChaosState.tzeentchRearrangeArmed = false;
    nextChaosState.tzeentchRearrangeUsedThisRound = true;
    tzeentchRearranged = true;
    const mutableCoords: PatternCoord[] = [];
    const mutableSyms: CoreSymbolId[] = [];
    const freq: Partial<Record<CoreSymbolId, number>> = {};
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six') continue;
        mutableCoords.push({ row: r, col: c });
        mutableSyms.push(sym);
        freq[sym] = (freq[sym] ?? 0) + 1;
      }
    }
    mutableSyms.sort((a, b) => {
      const df = (freq[b] ?? 0) - (freq[a] ?? 0);
      if (df !== 0) return df;
      return stats.symbolValues[b] - stats.symbolValues[a];
    });
    for (let i = 0; i < mutableCoords.length; i++) {
      const { row, col } = mutableCoords[i];
      grid[row][col] = mutableSyms[i];
    }
    syncScratchFromGrid();
    const postRearrangeSnap = cloneGrid(grid);
    timeline.push({
      id: nextStepId('tzeentch_rearrange'),
      act: 2,
      kind: 'tzeentch_rearrange',
      stage: 'chaos_fx',
      gridBefore: lastBoardSnapshot,
      gridAfter: postRearrangeSnap,
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1200, fast: 350, turbo: 110 },
      resolveDelayMs: { normal: 600, fast: 130, turbo: 45 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'HOÁN ĐỔI WARP',
      statusSubtext: 'Ma trận tái sắp xếp tối ưu đội hình!',
      fxPayload: { chaosKind: 'tzeentch_rearrange' },
    });
    lastBoardSnapshot = postRearrangeSnap;
  }

  // --- FULGRIM (SLAANESH DEITY): 35% chance to upgrade a 3-cell horizontal pattern to 4 cells before scoring ---
  if (!khorneAxeTriggered && hasDeity('slaanesh') && Math.random() < 0.35) {
    let upgraded = false;
    for (let r = 0; r < 3 && !upgraded; r++) {
      for (let c = 0; c <= 2 && !upgraded; c++) {
        const s0 = grid[r][c];
        if (s0 === 'six') continue;
        if (grid[r][c + 1] === s0 && grid[r][c + 2] === s0) {
          const candidates = [c + 3, c - 1].filter((nc) => nc >= 0 && nc < 5);
          for (const nc of candidates) {
            const bit = 1 << (r * 5 + nc);
            if ((blockedMorphMask & bit) !== 0) continue;
            if (grid[r][nc] === 'six' || grid[r][nc] === s0) continue;
            setCellSym(r, nc, s0);
            upgraded = true;
            const d = DEITIES.slaanesh;
            pushDeityBoardEffect({
              traitId: 'slaanesh',
              deityName: d.name,
              powerName: d.powerName,
              accentHex: d.accentHex,
              animationStyle: d.animationStyle,
              summary: `Fulgrim mở rộng Đội hình Hàng ${r + 1} lên 4 ô ${SYMBOLS[s0].shortName}!`,
              affectedCells: [{ row: r, col: nc }],
              affectedRow: r,
            });
            break;
          }
        }
      }
    }
    if (upgraded) syncScratchFromGrid();
  }

  // --- ORKS SHOKK ATTACK GUN RED BUTTON: Morph 2 random cells into strongest symbol on board ---
  if (!khorneAxeTriggered && orksShokkPending) {
    let bestSym: CoreSymbolId = 'seven';
    let bestVal = -1;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const s = grid[r][c];
        if (s !== 'six' && stats.symbolValues[s] > bestVal) {
          bestVal = stats.symbolValues[s];
          bestSym = s;
        }
      }
    }
    const candidates: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        if (grid[r][c] === 'six' || grid[r][c] === bestSym) continue;
        candidates.push({ row: r, col: c });
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }
    for (const cell of candidates.slice(0, 2)) {
      setCellSym(cell.row, cell.col, bestSym);
    }
    if (candidates.length > 0) {
      syncScratchFromGrid();
      lastBoardSnapshot = cloneGrid(grid);
    }
  }

  // --- SWARMLORD (TYRANIDS DEITY): Devour 1 weakest cell -> highest-value symbol on board + 15 base Biomass ---
  let swarmlordBiomassBonus = 0;
  if (!khorneAxeTriggered && hasDeity('tyranids')) {
    let highestSym: CoreSymbolId = 'seven';
    let highestVal = -1;
    const weakestList: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const s = grid[r][c];
        if (s !== 'six' && stats.symbolValues[s] > highestVal) {
          highestVal = stats.symbolValues[s];
          highestSym = s;
        }
      }
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        const s = grid[r][c];
        if (s === 'six' || s === highestSym) continue;
        weakestList.push({ row: r, col: c, val: stats.symbolValues[s] });
      }
    }
    weakestList.sort((a, b) => a.val - b.val);
    swarmlordBiomassBonus = 15;
    const target = weakestList[0];
    if (target) {
      setCellSym(target.row, target.col, highestSym);
      syncScratchFromGrid();
    }
    const d = DEITIES.tyranids;
    pushDeityBoardEffect({
      traitId: 'tyranids',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: target
        ? `Swarmlord nuốt 1 ô yếu hóa ${SYMBOLS[highestSym].shortName} & +15 SK!`
        : `Swarmlord thu hoạch +15 Sinh Khối từ Bầy Đàn!`,
      affectedCells: target ? [{ row: target.row, col: target.col }] : [],
    });
  }

  // --- TYRANIDS SWARM CLONING (Adaptation 1+): Clone most frequent symbol onto 1..3+ weakest neighbor cells ---
  const tyranidsClonedCells: PatternCoord[] = [];
  const tyranidsCloneLinks: TyranidsCloneLink[] = [];
  if (
    !khorneAxeTriggered &&
    stats.tyranidsTier > 0 &&
    stats.tyranidsCloneCount > 0 &&
    Math.random() < stats.tyranidsCloneChance
  ) {
    const freq: Partial<Record<CoreSymbolId, number>> = {};
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if (((lockedMask | eatenMask) & bit) !== 0) continue;
        const s = grid[r][c];
        if (s === 'six') continue;
        freq[s] = (freq[s] ?? 0) + 1;
      }
    }
    let dominantSym: CoreSymbolId | null = null;
    let bestScore = -1;
    for (const k in freq) {
      const sym = k as CoreSymbolId;
      const sc = (freq[sym] ?? 0) * 1000 + stats.symbolValues[sym];
      if (sc > bestScore) {
        bestScore = sc;
        dominantSym = sym;
      }
    }
    if (dominantSym) {
      const motherCells: PatternCoord[] = [];
      const adjTargets: { row: number; col: number; val: number }[] = [];
      const fallbackTargets: { row: number; col: number; val: number }[] = [];
      const seenAdj = new Set<number>();
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          if (grid[r][c] !== dominantSym) continue;
          motherCells.push({ row: r, col: c });
          const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr > 2 || nc < 0 || nc > 4) continue;
            const idx = nr * 5 + nc;
            if (seenAdj.has(idx)) continue;
            if ((blockedMorphMask & (1 << idx)) !== 0) continue;
            const ns = grid[nr][nc];
            if (ns === 'six' || ns === dominantSym) continue;
            seenAdj.add(idx);
            adjTargets.push({ row: nr, col: nc, val: stats.symbolValues[ns] });
          }
        }
      }
      adjTargets.sort((a, b) => a.val - b.val);
      if (adjTargets.length < stats.tyranidsCloneCount) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 5; c++) {
            const idx = r * 5 + c;
            if (seenAdj.has(idx)) continue;
            if ((blockedMorphMask & (1 << idx)) !== 0) continue;
            const ns = grid[r][c];
            if (ns === 'six' || ns === dominantSym) continue;
            fallbackTargets.push({ row: r, col: c, val: stats.symbolValues[ns] });
          }
        }
        fallbackTargets.sort((a, b) => a.val - b.val);
      }
      const combined = [...adjTargets, ...fallbackTargets].slice(0, stats.tyranidsCloneCount);
      for (const cell of combined) {
        const prevSymbolId = grid[cell.row][cell.col];
        let bestMother = motherCells[0] ?? { row: cell.row, col: cell.col };
        let bestDist = Infinity;
        for (const m of motherCells) {
          const dist = Math.abs(m.row - cell.row) + Math.abs(m.col - cell.col);
          if (dist < bestDist) {
            bestDist = dist;
            bestMother = m;
          }
        }
        setCellSym(cell.row, cell.col, dominantSym);
        tyranidsClonedCells.push({ row: cell.row, col: cell.col });
        tyranidsCloneLinks.push({
          fromRow: bestMother.row,
          fromCol: bestMother.col,
          toRow: cell.row,
          toCol: cell.col,
          symbolId: dominantSym,
          prevSymbolId,
        });
      }
      if (combined.length > 0) {
        syncScratchFromGrid();
        const postCloneSnap = cloneGrid(grid);
        timeline.push({
          id: nextStepId('tyranids_clone'),
          act: 2,
          kind: 'tyranids_clone',
          stage: 'tyranids_clone_charge',
          gridBefore: lastBoardSnapshot,
          gridAfter: postCloneSnap,
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: 1200, fast: 760, turbo: 190 },
          resolveDelayMs: { normal: 740, fast: 340, turbo: 85 },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'NHÂN BẢN BẦY ĐÀN',
          statusSubtext: `${tyranidsCloneLinks.length} ô → ${SYMBOLS[dominantSym].shortName}`,
          fxPayload: {
            links: tyranidsCloneLinks,
            targetSymbol: dominantSym,
          },
        });
        lastBoardSnapshot = postCloneSnap;
      }
    }
  }

  // --- ORKS WAAAGH! STORM & DAKKA BARRAGE + GORK SMASH ---
  const orksWaaaghActive = stats.orksTier > 0 && nextChaosState.orksWaaaghTurnsLeft > 0;
  if (orksWaaaghActive) {
    nextChaosState.orksWaaaghTurnsLeft = Math.max(0, nextChaosState.orksWaaaghTurnsLeft - 1);
  }
  const orksIsGorkTurn = hasDeity('orks') && nextChaosState.orksGorkMorkToggle % 2 === 0;
  const orksIsMorkTurn = hasDeity('orks') && nextChaosState.orksGorkMorkToggle % 2 === 1;
  if (hasDeity('orks')) {
    nextChaosState.orksGorkMorkToggle = (nextChaosState.orksGorkMorkToggle + 1) % 2;
  }

  const maxDakkaStacks = orksWaaaghActive && hasCharm('orks_stompa') ? 3 : 2;
  const dakkaStacksByIdx = new Int8Array(15);
  let orksLocksBroken = 0;
  let orksShootaWaaaghBonus = 0;
  let orksDakkaShotsFired = 0;
  const orksDakkaShots: OrksDakkaShot[] = [];

  // Gork's Smash (Deity alternating turn A): smash 1 random column into its highest-value symbol (or Bolter) + attach DAKK
  if (!khorneAxeTriggered && orksIsGorkTurn) {
    const col = (Math.random() * 5) | 0;
    let colBestSym: CoreSymbolId = 'lemon';
    let colBestVal = -1;
    for (let r = 0; r < 3; r++) {
      const s = grid[r][col];
      if (s !== 'six' && stats.symbolValues[s] > colBestVal) {
        colBestVal = stats.symbolValues[s];
        colBestSym = s;
      }
    }
    const smashed: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      const idx = r * 5 + col;
      const bit = 1 << idx;
      if (triggered666 && r === 1 && col >= 1 && col <= 3) continue;
      if ((lockedMask & bit) !== 0) {
        lockedMask &= ~bit;
        activeLockedCells = activeLockedCells.filter((lc) => !(lc.row === r && lc.col === col));
        orksLocksBroken += 1;
      }
      if ((frozenMask & bit) === 0 && (eatenMask & bit) === 0) {
        setCellSym(r, col, colBestSym);
      }
      dakkaStacksByIdx[idx] = Math.min(maxDakkaStacks, dakkaStacksByIdx[idx] + 1);
      smashed.push({ row: r, col });
    }
    if (smashed.length > 0) {
      syncScratchFromGrid();
      const d = DEITIES.orks;
      pushDeityBoardEffect(
        {
          traitId: 'orks',
          deityName: 'Gork & Mork',
          powerName: 'Cú Đấm Gork',
          accentHex: d.accentHex,
          animationStyle: d.animationStyle,
          summary: `Gork đập bẹp Cột ${col + 1} thành ${SYMBOLS[colBestSym].shortName} + gắn DAKK!`,
          affectedCells: smashed,
          affectedCol: col,
        },
        cloneLocks(activeLockedCells)
      );
    }
  }

  // Orks DAKKA Shots (fires after reel stop & transforms, before pattern scoring!)
  if (stats.orksTier > 0 || orksShokkPending) {
    const baseDakka = stats.orksDakkaCount + (orksShokkPending ? 4 : 0);
    const totalDakka = orksWaaaghActive ? baseDakka * 2 : baseDakka;
    orksDakkaShotsFired = totalDakka;
    const lockBreakProb = orksWaaaghActive ? 1.0 : stats.orksLockBreakChance;
    let lockedBrokenByDakka = false;

    for (let shot = 0; shot < totalDakka; shot++) {
      // Pick from locked cells + cells under maxDakkaStacks so DAKKA stays juicy
      const eligible: number[] = [];
      for (let idx = 0; idx < 15; idx++) {
        if ((lockedMask & (1 << idx)) !== 0 || dakkaStacksByIdx[idx] < maxDakkaStacks) {
          eligible.push(idx);
        }
      }
      const targetIdx =
        eligible.length > 0
          ? eligible[(Math.random() * eligible.length) | 0]
          : (Math.random() * 15) | 0;
      const r = (targetIdx / 5) | 0;
      const c = targetIdx % 5;
      const bit = 1 << targetIdx;

      if ((lockedMask & bit) !== 0) {
        let broke = false;
        if (Math.random() < lockBreakProb) {
          lockedMask &= ~bit;
          activeLockedCells = activeLockedCells.filter((lc) => !(lc.row === r && lc.col === c));
          orksLocksBroken += 1;
          lockedBrokenByDakka = true;
          broke = true;
        }
        orksDakkaShots.push({ row: r, col: c, brokeLock: broke, addedStack: false, isWaaagh: orksWaaaghActive });
      } else {
        const before = dakkaStacksByIdx[targetIdx];
        dakkaStacksByIdx[targetIdx] = Math.min(maxDakkaStacks, before + 1);
        orksDakkaShots.push({
          row: r,
          col: c,
          brokeLock: false,
          addedStack: dakkaStacksByIdx[targetIdx] > before,
          isWaaagh: orksWaaaghActive,
        });
        if (hasCharm('orks_shoota') && grid[r][c] === 'lemon' && orksShootaWaaaghBonus < 2) {
          orksShootaWaaaghBonus += 1;
        }
      }
    }
    if (lockedBrokenByDakka) {
      syncScratchFromGrid();
    }
    if (orksDakkaShots.length > 0) {
      const nShots = orksDakkaShots.length;
      const stepNormal = Math.max(68, Math.floor(580 / nShots));
      const stepFast = Math.max(42, Math.floor(340 / nShots));
      const stepTurbo = Math.max(14, Math.floor(85 / nShots));
      timeline.push({
        id: nextStepId('orks_dakka'),
        act: 2,
        kind: 'orks_dakka',
        stage: 'orks_dakka',
        gridAfter: cloneGrid(grid),
        lockedCellsAfter: cloneLocks(activeLockedCells),
        debtCoinsAfter: baseCoinsAfterKhorne,
        durationMs: {
          normal: Math.max(1200, nShots * stepNormal + 400),
          fast: nShots * stepFast + 220,
          turbo: nShots * stepTurbo + 95,
        },
        blocking: true,
        bannerPriority: 3,
        statusLabel: orksWaaaghActive ? 'WAAAGH! ×2 DAKKA' : 'XẢ ĐẠN DAKKA',
        statusSubtext: `Nã ${nShots} phát đạn${orksLocksBroken > 0 ? ` · Phá ${orksLocksBroken} Khóa` : ' gắn dấu DAKK'}`,
        fxPayload: {
          shots: orksDakkaShots,
          locksBroken: orksLocksBroken,
          isWaaaghActive: orksWaaaghActive,
          shotStepMs: { normal: stepNormal, fast: stepFast, turbo: stepTurbo },
        },
      });
    }
  }

  // --- BEAST TAMER EATING & SKILL PHASE (Runs LAST after ALL other board-affecting effects, right before final scoring!) ---
  syncScratchFromGrid();
  const boardBeforeBeastSnapshot: SymbolId[][] = grid.map((rowArr) => [...rowArr]);

  if (stats.beastTamerActive && nextBeastState && nextBeastState.beastId) {
    // Build pre-Beast Nurgle blight mask & Chaos Undivided wildcard mask so Beast never eats a cell already in a winning pattern
    let preBeastBlightMask = 0;
    for (let i = 0; i < nextChaosState.blightedCells.length; i++) {
      const bc = nextChaosState.blightedCells[i];
      const idx = bc.row * 5 + bc.col;
      if (idx >= 0 && idx < 15) preBeastBlightMask |= 1 << idx;
    }
    const preBeastSymMasks = new Int32Array(7);
    for (let s = 0; s < 7; s++) preBeastSymMasks[s] = _symMaskScratch[s];
    if (stats.nurgleTier >= 3 && lockedMask !== 0 && preBeastBlightMask !== 0) {
      for (let idx = 0; idx < 15; idx++) {
        const bit = 1 << idx;
        if ((lockedMask & bit) !== 0 && (preBeastBlightMask & bit) !== 0) {
          const sIdx = CORE_SYMBOL_INDEX[grid[(idx / 5) | 0][idx % 5]];
          if (sIdx <= 6) preBeastSymMasks[sIdx] |= bit;
        }
      }
    }
    let preBeastWildcardMask = 0;
    if (stats.chaosUndividedActive) {
      for (let c = 1; c <= 3; c++) {
        const bit = 1 << (5 + c);
        if (grid[1][c] === 'six' && (lockedMask & bit) === 0) {
          preBeastWildcardMask |= bit;
        }
      }
    }

    let existingPatternMask = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;

      if (stats.fourHorsemenActive) {
        if (!entry.isL && patternId !== 'jackpot') continue;
      } else {
        if (entry.isL) continue;
      }

      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForSpin >= 1 && patternId === 'vert') continue;
      if (stats.ambushSuppressDiag && patternId === 'diag') continue;

      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
      }
      if (bossModType === 'rotating_sovereign' && currentRound === 2 && (patternId === 'hor_s' || patternId === 'vert')) {
        continue;
      }
      const instances = entry.instances;
      for (let instIdx = 0; instIdx < instances.length; instIdx++) {
        const inst = instances[instIdx];
        const sIdx = _flatSymScratch[inst.c0];
        if (sIdx <= 6 && ((preBeastSymMasks[sIdx] | preBeastWildcardMask) & inst.mask) === inst.mask) {
          existingPatternMask |= inst.mask;
        } else if (preBeastWildcardMask !== 0 && (preBeastWildcardMask & inst.mask) !== 0) {
          for (let s = 0; s < 7; s++) {
            if (((preBeastSymMasks[s] | preBeastWildcardMask) & inst.mask) === inst.mask) {
              existingPatternMask |= inst.mask;
              break;
            }
          }
        }
      }
    }

    const bId = nextBeastState.beastId;
    let allowedSyms: SymbolId[] = [];
    let xpPerEat = 0;
    const baseSpitMult = stats.beastSpitPercent * stats.beastSpitLevelMult * stats.beastSpitCoinsMult;
    const effectiveSpitScale = stats.symbolMult * stats.patternMult;
    let accentHex = '#A3E635';

    if (bId === 'beast_deer') {
      allowedSyms = ['lemon', 'cherry', 'clover'];
      xpPerEat = 2 + stats.beastXpBonusFlat;
      accentHex = '#4ADE80';
    } else if (bId === 'beast_cat') {
      allowedSyms = ['bell', 'chest', 'diamond'];
      xpPerEat = 4 + stats.beastXpBonusFlat;
      accentHex = '#FACC15';
    } else if (bId === 'beast_dragon') {
      allowedSyms = ['seven', 'six'];
      xpPerEat = 11 + stats.beastXpBonusFlat;
      accentHex = '#F97316';
    }

    const eatenCells: PatternCoord[] = [];
    const eatenSymbols: SymbolId[] = [];
    let actualFedCount = 0;
    let totalXpGained = 0;
    let totalSpitCoins = 0;

    let deerHealedHp = 0;
    let deerShieldGained = 0;
    let deerCloverBonusGained = 0;

    let catTicketsGained = 0;
    let catTributeGained = 0;
    let catBlackCoinsGained = 0;

    const waterMorphCells: PatternCoord[] = [];
    const waterMorphSymbols: SymbolId[] = [];
    let tidalStacksGained = 0;

    const iceFrozenCells: FrozenCell[] = [];
    let iceTargetSymbol: CoreSymbolId | undefined = undefined;
    let iceTriggered = false;

    let fireHpBurned = 0;
    let blazingSevenMask = 0;

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((lockedMask & bit) !== 0) continue;
        if ((frozenMask & bit) !== 0) continue;
        if ((colossusMask & bit) !== 0) continue;
        if ((existingPatternMask & bit) !== 0) continue;
        // Never chain-re-eat cells just scorched into Blazing Red 7s in this same loop
        if ((blazingSevenMask & bit) !== 0) continue;

        const sym = grid[r][c];
        if (sym === 'six' && bId === 'beast_dragon' && r === 1 && c >= 1 && c <= 3) {
          // Dragon eats 6s, but CANNOT eat a 6 if it's part of a 6-6-6 trigger
          if (triggered666) continue;
        }

        if (allowedSyms.includes(sym)) {
          actualFedCount += 1;
          eatenCells.push({ row: r, col: c });
          eatenSymbols.push(sym);
          const sVal = sym === 'six' ? 0 : stats.symbolValues[sym as CoreSymbolId] || 0;
          totalSpitCoins += sVal * baseSpitMult * effectiveSpitScale;

          if (nextBeastState.evolved) {
            nextBeastState.evoCounter += 1;

            if (bId === 'beast_deer' && nextBeastState.evoCounter >= 3) {
              nextBeastState.evoCounter = 0;
              deerHealedHp += 1; // +1 HP base
            }
            if (bId === 'beast_cat' && nextBeastState.evoCounter >= 4) {
              nextBeastState.evoCounter = 0;
              // Smart resolve for cat fortune
              if (stats.tributeTier > 0 && stats.tributeTier >= stats.contrabandTier) {
                catTributeGained += 30;
              } else if (stats.contrabandTier > 0 && stats.contrabandTier >= stats.tributeTier) {
                catBlackCoinsGained += 5;
              } else {
                catTicketsGained += 1;
              }
            }
            if (bId === 'beast_dragon') {
              if (nextBeastState.dragonForm === 'water') {
                if (sym === 'six') {
                  // Morph 6 to non-six horizontal neighbor (prefer unlocked left/right, fallback to any non-six neighbor)
                  let targetNeighborSym: CoreSymbolId | null = null;
                  const leftBit = c > 0 ? 1 << (r * 5 + (c - 1)) : 0;
                  const rightBit = c < 4 ? 1 << (r * 5 + (c + 1)) : 0;
                  if (c > 0 && (lockedMask & leftBit) === 0 && grid[r][c - 1] !== 'six') {
                    targetNeighborSym = grid[r][c - 1] as CoreSymbolId;
                  } else if (c < 4 && (lockedMask & rightBit) === 0 && grid[r][c + 1] !== 'six') {
                    targetNeighborSym = grid[r][c + 1] as CoreSymbolId;
                  } else if (c > 0 && grid[r][c - 1] !== 'six') {
                    targetNeighborSym = grid[r][c - 1] as CoreSymbolId;
                  } else if (c < 4 && grid[r][c + 1] !== 'six') {
                    targetNeighborSym = grid[r][c + 1] as CoreSymbolId;
                  }
                  if (targetNeighborSym) {
                    setCellSym(r, c, targetNeighborSym);
                    waterMorphCells.push({ row: r, col: c });
                    waterMorphSymbols.push(targetNeighborSym);
                    eatenCells.pop();
                    eatenSymbols.pop();
                  }
                } else if (sym === 'seven') {
                  // Thủy Long Vương thực sự ăn Số 7 lẻ và tích +1 tầng Thủy Triều
                  tidalStacksGained += 1;
                }
              } else if (nextBeastState.dragonForm === 'ice') {
                // Hàn Băng Long thực sự ăn Số 6/Số 7 lẻ chưa đóng băng, rồi đóng băng các ô chủ lực còn lại
                iceTriggered = true;
              } else if (nextBeastState.dragonForm === 'fire') {
                if (sym === 'six') {
                  setCellSym(r, c, 'seven');
                  fireHpBurned += 2;
                  blazingSevenMask |= bit;
                  blazingSevenCells.push({ row: r, col: c });
                  eatenCells.pop();
                  eatenSymbols.pop();
                } else if (sym === 'seven') {
                  // Viêm Ngục Long thực sự ăn Số 7 lẻ, đồng thời thiêu cháy 1 ô thấp nhất thành Số 7 Đỏ
                  // Ưu tiên chọn các ô lẻ ngoài đội hình sẵn có (existingPatternMask); chỉ fallback khi không còn ô lẻ nào.
                  const looseCandidates: { r: number; c: number; val: number }[] = [];
                  const patternCandidates: { r: number; c: number; val: number }[] = [];
                  for (let fr = 0; fr < 3; fr++) {
                    for (let fc = 0; fc < 5; fc++) {
                      const b = 1 << (fr * 5 + fc);
                      if ((lockedMask & b) !== 0) continue;
                      if ((frozenMask & b) !== 0) continue;
                      if ((blazingSevenMask & b) !== 0) continue;
                      if (eatenCells.some((ec) => ec.row === fr && ec.col === fc)) continue;
                      const s2 = grid[fr][fc];
                      if (s2 === 'six' || s2 === 'seven') continue;
                      const cand = { r: fr, c: fc, val: stats.symbolValues[s2 as CoreSymbolId] || 0 };
                      if ((existingPatternMask & b) === 0) {
                        looseCandidates.push(cand);
                      } else {
                        patternCandidates.push(cand);
                      }
                    }
                  }
                  const candidates = looseCandidates.length > 0 ? looseCandidates : patternCandidates;
                  candidates.sort((a, b) => a.val - b.val);
                  const burnCount = Math.min(1, candidates.length);
                  for (let i = 0; i < burnCount; i++) {
                    const tar = candidates[i];
                    const tb = 1 << (tar.r * 5 + tar.c);
                    setCellSym(tar.r, tar.c, 'seven');
                    blazingSevenMask |= tb;
                    blazingSevenCells.push({ row: tar.r, col: tar.c });
                  }
                }
              }
            }
          }

          totalXpGained += xpPerEat * stats.beastXpMult;
        }
      }
    }

    // Resolve Deer Overheal to Shield (+1) or Clover Bonus (+1)
    if (deerHealedHp > 0) {
      const missing = Math.max(0, stats.maxHp - stats.effectiveHp);
      if (deerHealedHp > missing) {
        const excess = deerHealedHp - missing;
        deerHealedHp = missing;
        if (Math.random() < 0.5) {
          deerShieldGained = excess;
        } else {
          deerCloverBonusGained = excess;
          nextBeastState.permanentCloverBonus += excess;
        }
      }
    }

    // Populate eatenMask BEFORE Ice Dragon freezes remaining cells so eaten cells are never frozen or scored
    if (eatenCells.length > 0) {
      for (const cell of eatenCells) {
        const cellIdx = cell.row * 5 + cell.col;
        const bit = 1 << cellIdx;
        eatenMask |= bit;
        const oldIdx = _flatSymScratch[cellIdx];
        if (oldIdx <= 6) {
          _symMaskScratch[oldIdx] &= ~bit;
        }
        _flatSymScratch[cellIdx] = 8;
      }
    }

    // Ice Dragon persists up to 2 frozen cells within the round and freezes up to 1 new cell on trigger
    if (nextBeastState.dragonForm === 'ice' && (iceTriggered || frozenCells.length > 0)) {
      let maxW = -1;
      let target: CoreSymbolId = 'seven';
      for (const s of CORE_SYMBOL_IDS) {
        const w = stats.symbolWeights[s] || 0;
        if (w > maxW) {
          maxW = w;
          target = s;
        }
      }
      iceTargetSymbol = target;

      const carriedFrozen: FrozenCell[] = [];
      let carriedMask = 0;
      for (const fc of frozenCells) {
        const b = 1 << (fc.row * 5 + fc.col);
        if (
          carriedFrozen.length < 2 &&
          (lockedMask & b) === 0 &&
          (eatenMask & b) === 0 &&
          grid[fc.row][fc.col] === fc.symbolId
        ) {
          carriedFrozen.push({
            row: fc.row,
            col: fc.col,
            symbolId: fc.symbolId,
            stacks: Math.min(5, (fc.stacks ?? 1) + 1),
          });
          carriedMask |= b;
        }
      }

      if (iceTriggered && carriedFrozen.length < 2) {
        const newCandidates: FrozenCell[] = [];
        for (let fr = 0; fr < 3; fr++) {
          for (let fc = 0; fc < 5; fc++) {
            const b = 1 << (fr * 5 + fc);
            if (
              (lockedMask & b) === 0 &&
              (eatenMask & b) === 0 &&
              (carriedMask & b) === 0 &&
              grid[fr][fc] === target
            ) {
              newCandidates.push({ row: fr, col: fc, symbolId: target, stacks: 1 });
            }
          }
        }

        for (let i = newCandidates.length - 1; i > 0; i--) {
          const j = (Math.random() * (i + 1)) | 0;
          const tmp = newCandidates[i];
          newCandidates[i] = newCandidates[j];
          newCandidates[j] = tmp;
        }

        const maxNewAllowed = Math.min(1, Math.max(0, 2 - carriedFrozen.length));
        iceFrozenCells.push(...carriedFrozen, ...newCandidates.slice(0, maxNewAllowed));
      } else {
        iceFrozenCells.push(...carriedFrozen);
      }
    }

    // Update Water Dragon tidal stacks earned on this spin
    if (tidalStacksGained > 0) {
      nextBeastState.tidalStacks += tidalStacksGained;
    }

    let leveledUp = false;
    let justEvolved = false;
    let needsDragonChoice = false;

    if (actualFedCount > 0) {
      const maxEatCap = bId === 'beast_dragon' ? 170 : 800;
      nextBeastState.totalEaten += actualFedCount;
      nextBeastState.eatStatStacks = Math.min(
        maxEatCap,
        nextBeastState.eatStatStacks + actualFedCount
      );
    }

    if (totalXpGained > 0) {
      const maxLv = stats.beastDeityUncapped
        ? BEAST_DEITY_MAX_LEVEL
        : BEAST_MAX_BASE_LEVEL;
      if (nextBeastState.level < maxLv) {
        nextBeastState.xp += totalXpGained;
        while (nextBeastState.xp >= BEAST_XP_PER_LEVEL && nextBeastState.level < maxLv) {
          nextBeastState.xp -= BEAST_XP_PER_LEVEL;
          nextBeastState.level += 1;
          leveledUp = true;
        }
        if (nextBeastState.level >= maxLv) {
          nextBeastState.xp = 0;
        }
      } else {
        nextBeastState.xp = 0;
      }

      if (nextBeastState.level >= BEAST_MAX_BASE_LEVEL && !nextBeastState.evolved) {
        if (bId === 'beast_dragon') {
          needsDragonChoice = true;
          // Evolve is deferred until modal choice
        } else {
          nextBeastState.evolved = true;
          justEvolved = true;
        }
      }
    }

    if (
      actualFedCount > 0 ||
      iceFrozenCells.length > 0 ||
      blazingSevenCells.length > 0 ||
      waterMorphCells.length > 0
    ) {
      finalBeastEv = {
        beastId: bId,
        beastDisplayName: getBeastDisplayName(nextBeastState),
        eatenCells,
        eatenSymbols,
        eatenCount: actualFedCount,
        xpGained: Math.round(totalXpGained),
        levelBefore: beastState.level,
        levelAfter: nextBeastState.level,
        leveledUp,
        justEvolved,
        needsDragonChoice,
        coinsSpit: Math.round(totalSpitCoins),
        accentHex,
        summary: `Chiến Hồn hấp thụ ${actualFedCount} ô lẻ.`,
        deerHealedHp,
        deerShieldGained,
        deerCloverBonusGained,
        catTicketsGained,
        catTributeGained,
        catBlackCoinsGained,
        waterMorphCells,
        waterMorphSymbols,
        tidalStacksGained,
        tidalPoolAdded: 0, // calculated during payout
        tidalPoolReleased: 0, // calculated after tax & free-spin refund check
        tidalReleaseMultiplier: 1.0,
        iceFrozenCells,
        iceTargetSymbol,
        fireBlazingCells: blazingSevenCells,
        fireHpBurned,
      };
    }

    // --- ACT 2.6 TIMELINE: Salamanders Chiến Hồn Hấp Thụ → Kỹ Năng Chiến Hồn (trên bảng) ---
    if (finalBeastEv) {
      if (finalBeastEv.eatenCells.length > 0) {
        const count = Math.max(1, finalBeastEv.eatenCells.length);
        const normalStagger = Math.min(68, Math.floor(260 / count));
        const fastStagger = Math.min(36, Math.floor(140 / count));
        const turboStagger = Math.min(8, Math.floor(20 / count));
        const normalTotal = Math.max(1200, 1040 + Math.max(0, count - 1) * normalStagger + 140);
        const fastTotal = 760 + Math.max(0, count - 1) * fastStagger + 80;
        const turboTotal = 115 + Math.max(0, count - 1) * turboStagger + 25;
        timeline.push({
          id: nextStepId('beast_eat'),
          act: 2,
          kind: 'beast_eat',
          stage: 'beast_eating',
          gridBefore: boardBeforeBeastSnapshot,
          gridAfter: boardBeforeBeastSnapshot,
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: normalTotal, fast: fastTotal, turbo: turboTotal },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'CHIẾN HỒN HẤP THỤ',
          statusSubtext: `${finalBeastEv.beastDisplayName} hấp thụ ${finalBeastEv.eatenCount} ô lẻ (+${finalBeastEv.xpGained} XP)`,
          fxPayload: {
            eatenCells: finalBeastEv.eatenCells,
            eatenSymbols: finalBeastEv.eatenSymbols,
            accentHex: finalBeastEv.accentHex,
            xpGained: finalBeastEv.xpGained,
            beastId: finalBeastEv.beastId,
            beastDisplayName: finalBeastEv.beastDisplayName,
            justEvolved: finalBeastEv.justEvolved,
          },
        });
      }

      // Progressive board snapshots for board-modifying Beast Skills (Hỏa Ngục / Plasma Thanh Tẩy / Bạch Lộc / Arbites)
      let beastWorkGrid = cloneGrid(boardBeforeBeastSnapshot);
      if (finalBeastEv.fireBlazingCells.length > 0) {
        const prevG = cloneGrid(beastWorkGrid);
        for (const fc of finalBeastEv.fireBlazingCells) {
          beastWorkGrid[fc.row][fc.col] = 'seven';
        }
        const nextG = cloneGrid(beastWorkGrid);
        const sub = `Thiêu cháy ${finalBeastEv.fireBlazingCells.length} ô hóa Aquila (+24%/ô)${
          finalBeastEv.fireHpBurned > 0 ? ` · -${finalBeastEv.fireHpBurned} SL` : ''
        }`;
        timeline.push({
          id: nextStepId('beast_fire'),
          act: 2,
          kind: 'beast_skill',
          stage: 'beast_skill_charge',
          gridBefore: prevG,
          gridAfter: nextG,
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: 1200, fast: 720, turbo: 185 },
          resolveDelayMs: { normal: 720, fast: 300, turbo: 80 },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'HỎA NGỤC THIÊU ĐỐT',
          statusSubtext: sub,
          fxPayload: {
            skillKind: 'fire_scorch',
            beastName: finalBeastEv.beastDisplayName,
            headline: 'HỎA NGỤC THIÊU ĐỐT',
            subline: sub,
            accentHex: '#FB7185',
            targetCells: finalBeastEv.fireBlazingCells,
          },
        });
      }
      if (finalBeastEv.waterMorphCells.length > 0) {
        const prevG = cloneGrid(beastWorkGrid);
        finalBeastEv.waterMorphCells.forEach((cell, idx) => {
          beastWorkGrid[cell.row][cell.col] =
            finalBeastEv!.waterMorphSymbols?.[idx] ?? grid[cell.row][cell.col];
        });
        const nextG = cloneGrid(beastWorkGrid);
        const sub = `Thanh tẩy ${finalBeastEv.waterMorphCells.length} ô Ngôi Sao thành biểu tượng kế bên`;
        timeline.push({
          id: nextStepId('beast_water_morph'),
          act: 2,
          kind: 'beast_skill',
          stage: 'beast_skill_charge',
          gridBefore: prevG,
          gridAfter: nextG,
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: 1200, fast: 680, turbo: 180 },
          resolveDelayMs: { normal: 700, fast: 290, turbo: 75 },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'XUNG PLASMA THANH TẨY',
          statusSubtext: sub,
          fxPayload: {
            skillKind: 'water_morph',
            beastName: finalBeastEv.beastDisplayName,
            headline: 'XUNG PLASMA THANH TẨY',
            subline: sub,
            accentHex: '#38BDF8',
            targetCells: finalBeastEv.waterMorphCells,
          },
        });
      }
      if (
        finalBeastEv.deerHealedHp > 0 ||
        finalBeastEv.deerShieldGained > 0 ||
        finalBeastEv.deerCloverBonusGained > 0
      ) {
        const parts: string[] = [];
        if (finalBeastEv.deerHealedHp > 0) parts.push(`+${finalBeastEv.deerHealedHp} SL`);
        if (finalBeastEv.deerShieldGained > 0) parts.push(`+${finalBeastEv.deerShieldGained} Giáp`);
        if (finalBeastEv.deerCloverBonusGained > 0)
          parts.push(`+${finalBeastEv.deerCloverBonusGained} Giá trị Cơ Giáo`);
        const sub = parts.join(' · ');
        timeline.push({
          id: nextStepId('beast_deer'),
          act: 2,
          kind: 'beast_skill',
          stage: 'beast_skill_charge',
          gridAfter: cloneGrid(beastWorkGrid),
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: 1200, fast: 540, turbo: 155 },
          resolveDelayMs: { normal: 680, fast: 220, turbo: 65 },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'THÁNH DỰC BAN PHƯỚC',
          statusSubtext: sub,
          fxPayload: {
            skillKind: 'deer_blessing',
            beastName: finalBeastEv.beastDisplayName,
            headline: 'THÁNH DỰC BAN PHƯỚC',
            subline: sub,
            accentHex: '#34D399',
            targetCells:
              finalBeastEv.eatenCells.length > 0
                ? finalBeastEv.eatenCells
                : [{ row: 1, col: 2 }],
            detailBadges: parts,
          },
        });
      }
      if (
        finalBeastEv.catTicketsGained > 0 ||
        finalBeastEv.catTributeGained > 0 ||
        finalBeastEv.catBlackCoinsGained > 0
      ) {
        const parts: string[] = [];
        if (finalBeastEv.catTicketsGained > 0) parts.push(`+${finalBeastEv.catTicketsGained} Ấn`);
        if (finalBeastEv.catTributeGained > 0) parts.push(`+${finalBeastEv.catTributeGained} Cống Phẩm`);
        if (finalBeastEv.catBlackCoinsGained > 0) parts.push(`+${finalBeastEv.catBlackCoinsGained} LĐ`);
        const sub = parts.join(' · ');
        timeline.push({
          id: nextStepId('beast_cat'),
          act: 2,
          kind: 'beast_skill',
          stage: 'beast_skill_charge',
          gridAfter: cloneGrid(beastWorkGrid),
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: 1200, fast: 540, turbo: 155 },
          resolveDelayMs: { normal: 680, fast: 220, turbo: 65 },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'QUÂN NHU HOÀNG KIM',
          statusSubtext: sub,
          fxPayload: {
            skillKind: 'cat_fortune',
            beastName: finalBeastEv.beastDisplayName,
            headline: 'QUÂN NHU HOÀNG KIM',
            subline: sub,
            accentHex: '#FACC15',
            targetCells:
              finalBeastEv.eatenCells.length > 0
                ? finalBeastEv.eatenCells
                : [{ row: 1, col: 2 }],
            detailBadges: parts,
          },
        });
      }
      lastBoardSnapshot = cloneGrid(grid);
    }
  }

  // Build Nurgle blight lookup & Chaos Undivided 666 Wildcard mask right before scoring
  const blightedStacksByIdx = new Int8Array(15);
  let blightedMask = 0;
  for (let i = 0; i < nextChaosState.blightedCells.length; i++) {
    const bc = nextChaosState.blightedCells[i];
    const idx = bc.row * 5 + bc.col;
    if (idx >= 0 && idx < 15) {
      blightedStacksByIdx[idx] = bc.stacks;
      blightedMask |= 1 << idx;
    }
  }
  const popcount15 = (m: number) => {
    let x = m;
    let cnt = 0;
    while (x) {
      x &= x - 1;
      cnt += 1;
    }
    return cnt;
  };
  // Nurgle Tier 3+: patterns with >= 3 blighted cells bypass Boss lockedCells on those blighted cells
  const symMaskWithNurgleBypass = new Int32Array(7);
  for (let s = 0; s < 7; s++) {
    symMaskWithNurgleBypass[s] = _symMaskScratch[s];
  }
  if (stats.nurgleTier >= 3 && lockedMask !== 0 && blightedMask !== 0) {
    for (let idx = 0; idx < 15; idx++) {
      const bit = 1 << idx;
      if ((lockedMask & bit) !== 0 && (blightedMask & bit) !== 0 && (eatenMask & bit) === 0) {
        const sym = grid[(idx / 5) | 0][idx % 5];
        const sIdx = CORE_SYMBOL_INDEX[sym];
        if (sIdx <= 6) {
          symMaskWithNurgleBypass[sIdx] |= bit;
        }
      }
    }
  }
  // Mark of Chaos Undivided: center 666 cells act as wildcards for all core symbols
  let wildcardMask = 0;
  if (stats.chaosUndividedActive) {
    for (let c = 1; c <= 3; c++) {
      const idx = 5 + c;
      const bit = 1 << idx;
      if (grid[1][c] === 'six' && (lockedMask & bit) === 0 && (eatenMask & bit) === 0) {
        wildcardMask |= bit;
      }
    }
  }
  const chaosUndividedWildcardActive = wildcardMask !== 0;
  if (chaosUndividedWildcardActive) {
    timeline.push({
      id: nextStepId('chaos_undivided'),
      act: 2,
      kind: 'chaos_undivided',
      stage: 'chaos_fx',
      gridAfter: cloneGrid(grid),
      debtCoinsAfter: baseCoinsAfterKhorne,
      durationMs: { normal: 1200, fast: 300, turbo: 100 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'BẮT TAY TẠM THỜI',
      statusSubtext: '3 Ngôi Sao giữa hóa biểu tượng vạn năng!',
      fxPayload: { chaosKind: 'chaos_undivided' },
    });
  }

  // --- ULTRAMARINES (4+): OATH OF MOMENT (Ω ROW FREE RE-ROLL) ---
  // Runs AFTER all board-transforming effects (Doomsday, Deities, Tzeentch, Tyranids, Orks, Beast).
  // If NO winning pattern includes any cell in ultraOathRow, re-roll ONLY ultraOathRow once for free!
  let ultraOathRerollTriggered = false;
  let preOathRerollGrid: SymbolId[][] | undefined;
  if (!triggered666 && ultraOathRow !== undefined) {
    const rowBitMask = 0b11111 << (ultraOathRow * 5);
    let oathRowHasPattern = false;

    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length && !oathRowHasPattern; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;
      if (stats.fourHorsemenActive) {
        if (!entry.isL && patternId !== 'jackpot') continue;
      } else {
        if (entry.isL) continue;
      }
      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForSpin >= 1 && patternId === 'vert') continue;
      if (stats.ambushSuppressDiag && patternId === 'diag') continue;
      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
      }
      if (
        bossModType === 'rotating_sovereign' &&
        currentRound === 2 &&
        (patternId === 'hor_s' || patternId === 'vert')
      ) {
        continue;
      }

      const instances = entry.instances;
      for (let instIdx = 0; instIdx < instances.length; instIdx++) {
        const inst = instances[instIdx];
        if (tributeMask !== 0 && (inst.mask & tributeMask) !== 0) {
          continue;
        }
        if (
          colossusMask !== 0 &&
          patternId === 'l_corner' &&
          (inst.mask & colossusMask) === inst.mask
        ) {
          continue;
        }
        if ((inst.mask & rowBitMask) === 0) continue;
        const allowNurgleBypass =
          stats.nurgleTier >= 3 &&
          lockedMask !== 0 &&
          popcount15(inst.mask & blightedMask) >= 3;

        if (wildcardMask !== 0 && (inst.mask & wildcardMask) !== 0) {
          if ((inst.mask & wildcardMask) === inst.mask) {
            oathRowHasPattern = true;
            break;
          }
          for (let cand = 0; cand < 7; cand++) {
            const baseMask = allowNurgleBypass
              ? symMaskWithNurgleBypass[cand]
              : _symMaskScratch[cand];
            if (((baseMask | wildcardMask) & inst.mask) === inst.mask) {
              oathRowHasPattern = true;
              break;
            }
          }
          if (oathRowHasPattern) break;
        } else {
          const rawSym = grid[(inst.c0 / 5) | 0][inst.c0 % 5];
          const sIdx = allowNurgleBypass
            ? CORE_SYMBOL_INDEX[rawSym]
            : _flatSymScratch[inst.c0];
          if (sIdx <= 6) {
            const baseMask = allowNurgleBypass
              ? symMaskWithNurgleBypass[sIdx]
              : _symMaskScratch[sIdx];
            if ((baseMask & inst.mask) === inst.mask) {
              oathRowHasPattern = true;
              break;
            }
          }
        }
      }
    }

    if (!oathRowHasPattern) {
      let frozenMask = 0;
      for (let i = 0; i < frozenCells.length; i++) {
        frozenMask |= 1 << (frozenCells[i].row * 5 + frozenCells[i].col);
      }
      const rerollableCols: number[] = [];
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (ultraOathRow * 5 + c);
        if (
          (lockedMask & bit) === 0 &&
          (eatenMask & bit) === 0 &&
          (frozenMask & bit) === 0 &&
          (tributeMask & bit) === 0 &&
          (colossusMask & bit) === 0 &&
          grid[ultraOathRow][c] !== 'six' &&
          !blazingSevenCells.some((bc) => bc.row === ultraOathRow && bc.col === c)
        ) {
          rerollableCols.push(c);
        }
      }

      if (rerollableCols.length > 0) {
        preOathRerollGrid = grid.map((row) => [...row]);
        ultraOathRerollTriggered = true;

        // Weighted core symbol roll with tactical Oath cohesion scaled by Luck
        let totalWeight = 0;
        const cumWeights: number[] = [];
        for (let s = 0; s < CORE_SYMBOL_IDS.length; s++) {
          totalWeight += Math.max(1, stats.symbolWeights[CORE_SYMBOL_IDS[s]]);
          cumWeights.push(totalWeight);
        }
        const pickWeightedSym = (): CoreSymbolId => {
          const r = Math.random() * totalWeight;
          for (let s = 0; s < cumWeights.length; s++) {
            if (r < cumWeights[s]) return CORE_SYMBOL_IDS[s];
          }
          return CORE_SYMBOL_IDS[CORE_SYMBOL_IDS.length - 1];
        };

        const anchorSym = pickWeightedSym();
        const cohereChance = Math.min(0.45, 0.16 + Math.max(0, stats.luck) / 260);
        for (let i = 0; i < rerollableCols.length; i++) {
          const c = rerollableCols[i];
          const chosen: CoreSymbolId =
            i === 0
              ? anchorSym
              : Math.random() < cohereChance
                ? anchorSym
                : pickWeightedSym();
          setCellSym(ultraOathRow, c, chosen);
        }

        // Refresh Nurgle bypass mask after Ω row re-roll
        for (let s = 0; s < 7; s++) {
          symMaskWithNurgleBypass[s] = _symMaskScratch[s];
        }
        if (stats.nurgleTier >= 3 && lockedMask !== 0 && blightedMask !== 0) {
          for (let idx = 0; idx < 15; idx++) {
            const bit = 1 << idx;
            if ((lockedMask & bit) !== 0 && (blightedMask & bit) !== 0 && (eatenMask & bit) === 0) {
              const sym = grid[(idx / 5) | 0][idx % 5];
              const sIdx = CORE_SYMBOL_INDEX[sym];
              if (sIdx <= 6) {
                symMaskWithNurgleBypass[sIdx] |= bit;
              }
            }
          }
        }

        const postOathSnap = cloneGrid(grid);
        timeline.push({
          id: nextStepId('ultra_oath_reroll'),
          act: 2,
          kind: 'ultra_oath_reroll',
          stage: 'ultra_oath_reroll',
          gridBefore: preOathRerollGrid,
          gridAfter: postOathSnap,
          debtCoinsAfter: baseCoinsAfterKhorne,
          durationMs: { normal: 1200, fast: 460, turbo: 170 },
          resolveDelayMs: { normal: 720, fast: 210, turbo: 75 },
          blocking: true,
          bannerPriority: 3,
          statusLabel: 'OATH OF MOMENT Ω',
          statusSubtext: `Hàng ${ultraOathRow + 1} chưa có đội hình → Tái quay miễn phí!`,
          fxPayload: { row: ultraOathRow },
        });
        lastBoardSnapshot = postOathSnap;
      }
    }
  }

  let topCoreSymIdx = 6;
  let topCoreVal = -1;
  for (let s = 0; s < 7; s++) {
    const v = stats.symbolValues[CORE_SYMBOL_IDS[s]];
    if (v > topCoreVal) {
      topCoreVal = v;
      topCoreSymIdx = s;
    }
  }
  let nurgleBlightedActivatedCount = 0;
  let nurgleMaxStackBlightHits = 0;
  let astraBoostedMatchCount = 0;

  const ambushStreakCap = 8;
  const cappedAmbushDryStreak = Math.min(ambushStreakCap, drySpinStreak);
  const rawAmbushBurst =
    cappedAmbushDryStreak > 0 && stats.ambushBurstPerDry > 0
      ? Math.round((1 + cappedAmbushDryStreak * stats.ambushBurstPerDry) * 100) / 100
      : 1;
  const ambushBurstMultiplier = Math.min(stats.ambushBurstCap, rawAmbushBurst);

  let fortuneRoll: number | undefined;
  let tycheCritTriggered = false;
  if (stats.fortuneTier > 0) {
    const hasTyche = hasDeity('fortune');
    const critChance = Math.min(0.95, (hasTyche ? 0.56 : 0.5) + stats.fortuneCritChanceBonus);
    const isCrit = Math.random() < critChance;
    const tycheBonus = hasTyche ? 0.25 : 0;
    if (stats.fortuneTier === 1) fortuneRoll = isCrit ? 1.85 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 2) fortuneRoll = isCrit ? 2.10 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 3) fortuneRoll = isCrit ? 2.55 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 4) fortuneRoll = isCrit ? 3.10 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 5) fortuneRoll = isCrit ? 3.70 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 6) fortuneRoll = isCrit ? 3.85 + tycheBonus : 0.75;
    else fortuneRoll = isCrit ? 4.60 + tycheBonus : 0.75;
    if (hasTyche && isCrit) {
      tycheCritTriggered = true;
    }
  }

  const multCommonNoAmbush =
    stats.symbolMult *
    stats.patternMult *
    stats.finalPayoutMultiplier *
    (fortuneRoll ?? 1);
  const multCommon = stats.ambushSuppressDiag
    ? multCommonNoAmbush
    : multCommonNoAmbush * ambushBurstMultiplier;

  const hasSylvanis = hasDeity('orchard');
  const hasEuclidon = hasDeity('geometer');
  const hasSeraphiel = hasDeity('blessed');
  const hasAzathoth = hasDeity('doomsday_dice');
  const hasOrpheus = hasDeity('harmony');
  const hasThanatos = hasDeity('four_horsemen');

  if (khorneAxeTriggered) {
    const allCells: PatternCoord[] = [];
    let blightedCellCount = 0;
    let blightedStackSum = 0;
    let dakkaStackSum = 0;
    let badMoonsDakkaHits = 0;
    const hasBadMoons = hasCharm('orks_bad_moons_chest');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        allCells.push({ row: r, col: c });
        const idx = r * 5 + c;
        const bStacks = blightedStacksByIdx[idx];
        if (bStacks > 0) {
          blightedCellCount += 1;
          blightedStackSum += bStacks;
          if (bStacks >= 7) nurgleMaxStackBlightHits += 1;
        }
        const dStacks = dakkaStacksByIdx[idx];
        if (dStacks > 0) {
          dakkaStackSum += dStacks;
          if (hasBadMoons) badMoonsDakkaHits += dStacks;
        }
      }
    }
    nurgleBlightedActivatedCount += blightedCellCount;
    let patVal = stats.patternValues.jackpot;
    if (bossModType === 'rotating_sovereign' && currentRound === 3) {
      patVal = Math.round(patVal * 1.5 * 100) / 100;
    } else if (bossModType === 'golden_gambit') {
      const bigMult = bossModPow === 1 ? 1.35 : bossModPow === 2 ? 1.45 : 1.55;
      patVal = Math.round(patVal * bigMult * 100) / 100;
    } else if (bossModType === 'eclipse_sovereign') {
      if (currentRound === 1) patVal = Math.round(patVal * 1.25 * 100) / 100;
      else if (currentRound === 3) patVal = Math.round(patVal * 1.6 * 100) / 100;
    }
    const blightCap = stats.nurgleBlightCap;
    const blightBonus =
      blightedStackSum > 0 && stats.nurglePerStackBonus > 0
        ? Math.min(blightCap, blightedStackSum * stats.nurglePerStackBonus)
        : 0;
    const dakkaBonus =
      dakkaStackSum > 0 && stats.orksDakkaBonus > 0
        ? Math.min(0.85, dakkaStackSum * stats.orksDakkaBonus + badMoonsDakkaHits * 0.15)
        : 0;
    if (blightBonus > 0 || dakkaBonus > 0) {
      patVal = Math.round(patVal * (1 + (blightBonus + dakkaBonus) * 0.6) * 100) / 100;
    }
    let deityMatchMult = 1;
    if (hasEuclidon) deityMatchMult *= 1.45;
    if (stats.doomsdayJackpotBonus > 0) deityMatchMult *= 1 + stats.doomsdayJackpotBonus;
    if (hasAzathoth) deityMatchMult *= 1.10;
    const khorneAxeTierScale = [0.22, 0.38, 0.60, 0.82, 0.98, 1.10];
    const axeScale = khorneAxeTierScale[Math.min(khorneAxeTierScale.length - 1, Math.max(0, stats.khorneTier - 1))];
    const rawPayout =
      khorneRedSkullValue *
      patVal *
      multCommonNoAmbush *
      ambushBurstMultiplier *
      deityMatchMult *
      axeScale;
    const payout = rawPayout >= 1 ? Math.round(rawPayout) : 1;
    matches.push({
      patternId: 'jackpot',
      patternName: 'JACKPOT ĐẦU LÂU ĐỎ',
      patternCode: 'KHORNE',
      symbolId: 'seven',
      cells: allCells,
      symbolValue: khorneRedSkullValue,
      symbolMult: stats.symbolMult,
      patternValue: patVal,
      patternMult: stats.patternMult,
      payout,
      blightedCellCount: blightedCellCount > 0 ? blightedCellCount : undefined,
      isKhorneRedSkull: true,
    });
    jackpotTriggered = true;
  }

  let lShapeMatchedCount = 0;
  for (let pIdx = 0; !khorneAxeTriggered && pIdx < COMPILED_PATTERNS.length; pIdx++) {
    const entry = COMPILED_PATTERNS[pIdx];
    const patternId = entry.patternId;

    if (stats.fourHorsemenActive) {
      if (!entry.isL && patternId !== 'jackpot') continue;
    } else {
      if (entry.isL) continue;
    }

    if (stats.ambushSuppressHorS && patternId === 'hor_s') {
      continue;
    }

    if (ambushTierForSpin >= 1 && patternId === 'vert') {
      continue;
    }
    if (stats.ambushSuppressDiag && patternId === 'diag') {
      continue;
    }

    if (bossModType === 'disable_basic_patterns') {
      if (patternId === 'hor_s' || patternId === 'vert') continue;
      if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
    }
    if (
      bossModType === 'rotating_sovereign' &&
      currentRound === 2 &&
      (patternId === 'hor_s' || patternId === 'vert')
    ) {
      continue;
    }

    const instances = entry.instances;
    const basePatVal = stats.patternValues[patternId];

    for (let instIdx = 0; instIdx < instances.length; instIdx++) {
      const inst = instances[instIdx];
      if (tributeMask !== 0 && (inst.mask & tributeMask) !== 0) {
        continue; // Ký hiệu Hòm Thập Luân không thể ghép thành bất kỳ đội hình nào
      }
      if (
        colossusMask !== 0 &&
        patternId === 'l_corner' &&
        (inst.mask & colossusMask) === inst.mask
      ) {
        continue; // Bỏ qua L-3 nằm trọn 3 ô trong khối 2×2; phải nối >=1 ô bên ngoài mới được tính!
      }
      const allowNurgleBypass =
        stats.nurgleTier >= 3 &&
        lockedMask !== 0 &&
        popcount15(inst.mask & blightedMask) >= 3;

      const matchedSymIndices: number[] = [];
      if (wildcardMask !== 0 && (inst.mask & wildcardMask) !== 0) {
        const allWildcard = (inst.mask & wildcardMask) === inst.mask;
        if (allWildcard) {
          matchedSymIndices.push(topCoreSymIdx);
        } else {
          for (let cand = 0; cand < 7; cand++) {
            const baseMask = allowNurgleBypass
              ? symMaskWithNurgleBypass[cand]
              : _symMaskScratch[cand];
            if (((baseMask | wildcardMask) & inst.mask) === inst.mask) {
              matchedSymIndices.push(cand);
            }
          }
        }
      } else {
        const rawSym = grid[(inst.c0 / 5) | 0][inst.c0 % 5];
        const sIdx = allowNurgleBypass
          ? CORE_SYMBOL_INDEX[rawSym]
          : _flatSymScratch[inst.c0];
        if (sIdx <= 6) {
          const baseMask = allowNurgleBypass
            ? symMaskWithNurgleBypass[sIdx]
            : _symMaskScratch[sIdx];
          if ((baseMask & inst.mask) === inst.mask) {
            matchedSymIndices.push(sIdx);
          }
        }
      }

      for (let mIdx = 0; mIdx < matchedSymIndices.length; mIdx++) {
        const sIdx = matchedSymIndices[mIdx];

        const baseOffset = sIdx * 96;
        const existingCount = _matchedMaskCounts[sIdx];
        let isSubset = false;
        for (let e = 0; e < existingCount; e++) {
          if ((_matchedMasksFlat[baseOffset + e] & inst.mask) === inst.mask) {
            isSubset = true;
            break;
          }
        }
        if (isSubset) continue;

        if (existingCount < 96) {
          _matchedMasksFlat[baseOffset + existingCount] = inst.mask;
          _matchedMaskCounts[sIdx] = existingCount + 1;
        }

        const firstSym = CORE_SYMBOL_IDS[sIdx];
        const symVal = stats.symbolValues[firstSym];
        let patVal = basePatVal;
        if (entry.isL) {
          lShapeMatchedCount += 1;
          if (lShapeMatchedCount === 3) {
            patVal = Math.round(patVal * 0.50 * 100) / 100;
          } else if (lShapeMatchedCount >= 4) {
            patVal = Math.round(patVal * 0.25 * 100) / 100;
          }
        }

        let blazingSevensInMatch = 0;
        let blightedCellCount = 0;
        let blightedStackSum = 0;
        for (const c of inst.cells) {
          if (
            grid[c.row][c.col] === 'seven' &&
            blazingSevenCells.some(bc => bc.row === c.row && bc.col === c.col)
          ) {
            blazingSevensInMatch += 1;
          }
          const bStacks = blightedStacksByIdx[c.row * 5 + c.col];
          if (bStacks > 0) {
            blightedCellCount += 1;
            blightedStackSum += bStacks;
            if (bStacks >= 7) nurgleMaxStackBlightHits += 1;
          }
        }
        nurgleBlightedActivatedCount += blightedCellCount;

        if (
          bossModType === 'rotating_sovereign' &&
          currentRound === 3 &&
          inst.length >= 4
        ) {
          patVal = Math.round(patVal * 1.5 * 100) / 100;
        } else if (bossModType === 'golden_gambit') {
          const smallMult = bossModPow === 1 ? 0.65 : bossModPow === 2 ? 0.6 : 0.55;
          const bigMult = bossModPow === 1 ? 1.35 : bossModPow === 2 ? 1.45 : 1.55;
          patVal = Math.round(patVal * (inst.length >= 4 ? bigMult : smallMult) * 100) / 100;
        } else if (bossModType === 'eclipse_sovereign' && inst.length >= 4) {
          if (currentRound === 1) {
            patVal = Math.round(patVal * 1.25 * 100) / 100;
          } else if (currentRound === 3) {
            patVal = Math.round(patVal * 1.6 * 100) / 100;
          }
        }

        let frozenBonusMult = 0;
        if (frozenCells.length > 0 && nextBeastState?.dragonForm === 'ice') {
          for (const c of inst.cells) {
            const matchFc = frozenCells.find((fc) => fc.row === c.row && fc.col === c.col);
            if (matchFc) {
              frozenBonusMult += 0.25 * (matchFc.stacks ?? 1);
            } else if (
              frozenCells.some(
                (fc) => Math.abs(fc.row - c.row) + Math.abs(fc.col - c.col) === 1
              )
            ) {
              // Adjacent shatter resonance from nearby frozen cell
              frozenBonusMult += 0.15;
            }
          }
        }

        let dakkaStackSum = 0;
        let badMoonsDakkaHits = 0;
        const hasBadMoons = hasCharm('orks_bad_moons_chest');
        for (const c of inst.cells) {
          const dStacks = dakkaStacksByIdx[c.row * 5 + c.col];
          if (dStacks > 0) {
            dakkaStackSum += dStacks;
            if (
              hasBadMoons &&
              (firstSym === 'lemon' || firstSym === 'bell' || firstSym === 'chest' || firstSym === 'seven')
            ) {
              badMoonsDakkaHits += dStacks;
            }
          }
        }

        if (blazingSevensInMatch > 0) {
          patVal = Math.round(patVal * (1 + 0.24 * blazingSevensInMatch) * 100) / 100;
        }
        if (frozenBonusMult > 0) {
          patVal = Math.round(patVal * (1 + frozenBonusMult) * 100) / 100;
        }
        // Ultramarines Oath of Moment Ω Row: x1.35 for any pattern passing through ultraOathRow
        if (
          ultraOathRow !== undefined &&
          inst.cells.some((c) => c.row === ultraOathRow)
        ) {
          patVal = Math.round(patVal * 1.35 * 100) / 100;
        }
        const blightCap = stats.nurgleBlightCap;
        const blightBonus =
          blightedStackSum > 0 && stats.nurglePerStackBonus > 0
            ? Math.min(blightCap, blightedStackSum * stats.nurglePerStackBonus)
            : 0;
        const dakkaBonus =
          dakkaStackSum > 0 && stats.orksDakkaBonus > 0
            ? Math.min(0.55, dakkaStackSum * stats.orksDakkaBonus + badMoonsDakkaHits * 0.15)
            : 0;
        if (blightBonus > 0 || dakkaBonus > 0) {
          patVal = Math.round(patVal * (1 + blightBonus + dakkaBonus) * 100) / 100;
        }

        // Kỵ Sĩ Đế Chế: Cộng Hưởng Titan cho đội hình chạm 2×2 (hoặc kề cạnh nếu có Ấn Hoàng Đế) & Cái giá -15% cho đội 3 ô lẻ
        const touchesColossus =
          colossusMask !== 0 &&
          (stats.knightsImperatorAura
            ? (inst.mask & (colossusMask | colossusAdjacentMask)) !== 0
            : (inst.mask & colossusMask) !== 0);
        if (touchesColossus) {
          const colossusBonusMult = colossusBlock?.bonusMult ?? stats.knightsPatternBonus;
          patVal = Math.round(patVal * (1 + colossusBonusMult) * 100) / 100;
          if (inst.length >= 4 && stats.knightsAuspexBonus > 0) {
            patVal = Math.round((patVal + stats.knightsAuspexBonus) * 100) / 100;
          }
          colossusPatternHits += 1;
        } else if (inst.length === 3 && stats.knightsSmallPatternPenalty > 0) {
          patVal = Math.round(patVal * (1 - stats.knightsSmallPatternPenalty) * 100) / 100;
        }

        let deityMatchMult = 1;
        if (
          hasSylvanis &&
          (firstSym === 'lemon' || firstSym === 'cherry' || firstSym === 'clover')
        ) {
          deityMatchMult *= 1.18;
        }
        if (hasEuclidon && inst.length >= 5) {
          deityMatchMult *= 1.45;
        } else if (hasEuclidon && inst.length === 4) {
          deityMatchMult *= 1.25;
        }
        if (hasSeraphiel && firstSym === stats.blessedSymbol) {
          deityMatchMult *= 1.20;
        }
        if (hasThanatos && entry.isL) {
          deityMatchMult *= 1.35;
        }
        if (patternId === 'jackpot') {
          if (stats.doomsdayJackpotBonus > 0) {
            deityMatchMult *= 1 + stats.doomsdayJackpotBonus;
          }
          if (hasAzathoth) {
            deityMatchMult *= 1.10;
          }
        }

        // Astra Militarum (4+) Artillery Zone: every Quân Nhu (fruit) symbol standing in astraArtilleryCols has x1.5 value
        let effectiveSymVal = symVal;
        if (
          astraArtilleryCols.length > 0 &&
          (firstSym === 'lemon' || firstSym === 'cherry' || firstSym === 'clover')
        ) {
          let cellsInArtillery = 0;
          for (const c of inst.cells) {
            if (astraArtilleryCols.includes(c.col)) cellsInArtillery += 1;
          }
          if (cellsInArtillery > 0) {
            effectiveSymVal =
              Math.round(symVal * ((inst.cells.length + cellsInArtillery * 0.5) / inst.cells.length) * 100) / 100;
            astraBoostedMatchCount += 1;
          }
        }

        const matchAmbushMult =
          stats.ambushSuppressDiag && inst.length >= 5 ? ambushBurstMultiplier : 1;
        const rawPayout = effectiveSymVal * patVal * multCommon * matchAmbushMult * deityMatchMult;
        const payout = rawPayout >= 1 ? Math.round(rawPayout) : 1;

        matches.push({
          patternId,
          patternName: entry.patternName,
          patternCode: entry.patternCode,
          symbolId: firstSym,
          cells: inst.cells,
          symbolValue: effectiveSymVal,
          symbolMult: stats.symbolMult,
          patternValue: patVal,
          patternMult: stats.patternMult,
          payout,
          blazingSevenCount: blazingSevensInMatch,
          blightedCellCount: blightedCellCount > 0 ? blightedCellCount : undefined,
          isColossusBoosted: touchesColossus || undefined,
        });

        if (patternId === 'jackpot') {
          jackpotTriggered = true;
        }
      }
    }
  }

  // Mork's Cunning Trick (Deity alternating turn B): attach DAKK x2 to all cells of the largest winning pattern + refund +3 WAAAGH!
  let orksMorkWaaaghRefund = 0;
  if (orksIsMorkTurn) {
    orksMorkWaaaghRefund = 3;
    const primaryMatches = matches.filter((m) => !m.isJackpotBonus && !m.isSonicEncore);
    let morkCells: PatternCoord[] = [];
    if (primaryMatches.length > 0) {
      primaryMatches.sort((a, b) => b.cells.length - a.cells.length || b.payout - a.payout);
      const targetMatch = primaryMatches[0];
      morkCells = targetMatch.cells;
      let addedStacks = 0;
      let addedBadMoons = 0;
      const isBadMoonSym =
        hasCharm('orks_bad_moons_chest') &&
        (targetMatch.symbolId === 'lemon' ||
          targetMatch.symbolId === 'bell' ||
          targetMatch.symbolId === 'chest' ||
          targetMatch.symbolId === 'seven');
      for (const cell of targetMatch.cells) {
        const idx = cell.row * 5 + cell.col;
        const prev = dakkaStacksByIdx[idx];
        const next = Math.min(Math.max(2, maxDakkaStacks), prev + 2);
        const delta = Math.max(0, next - prev);
        dakkaStacksByIdx[idx] = next;
        addedStacks += delta;
        if (isBadMoonSym) addedBadMoons += delta;
      }
      if (addedStacks > 0 && stats.orksDakkaBonus > 0) {
        const extraMult = Math.min(
          1.40,
          1 + (addedStacks * stats.orksDakkaBonus + addedBadMoons * 0.15) * 0.25
        );
        targetMatch.payout = Math.round(targetMatch.payout * extraMult);
      }
    }
    const d = DEITIES.orks;
    deityEffects.push({
      traitId: 'orks',
      deityName: 'Gork & Mork',
      powerName: 'Mưu Mẹo Mork',
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary:
        morkCells.length > 0
          ? `Mork gắn DAKK×2 lên đội hình lớn nhất & hoàn +3 WAAAGH!`
          : `Mork cười khẩy hoàn ngay +3 điểm WAAAGH!`,
      affectedCells: morkCells,
    });
  }

  // Persist DAKKA cells for SlotMachine cell overlays
  const builtDakkaCells: DakkaCell[] = [];
  for (let idx = 0; idx < 15; idx++) {
    if (dakkaStacksByIdx[idx] > 0) {
      builtDakkaCells.push({
        row: (idx / 5) | 0,
        col: idx % 5,
        stacks: dakkaStacksByIdx[idx],
      });
    }
  }
  nextChaosState.orksDakkaCells = builtDakkaCells;

  if (hasOrpheus && matches.length >= 2) {
    for (let i = 1; i < matches.length; i++) {
      matches[i].payout = Math.round(matches[i].payout * 1.18);
    }
    const d = DEITIES.harmony;
    deityEffects.push({
      traitId: 'harmony',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Codex Cộng Hưởng ×1.18 cho ${matches.length - 1} đội hình phụ!`,
      affectedCells: matches[1].cells,
    });
  }

  const isNaturalJackpot = jackpotTriggered && !khorneAxeTriggered;
  if (isNaturalJackpot) {
    const rankIdx = Math.min(JACKPOT_RANK_LABELS.length - 1, priorJackpotsCount);
    const rankLabel = JACKPOT_RANK_LABELS[rankIdx];
    const baseJp = matches.find((m) => m.patternId === 'jackpot') ?? matches[0];
    const bonusMult = 0.5 + rankIdx * 0.35;
    const bonusPayout = Math.round(baseJp.payout * bonusMult);
    matches.push({
      ...baseJp,
      patternName: rankLabel,
      patternCode: 'BONUS',
      payout: bonusPayout,
      isJackpotBonus: true,
      jackpotRankLabel: rankLabel,
    });
    if (hasAzathoth) {
      deityBonusTickets += 1;
    }
  }

  // Recount sixCount after beast eat/morph and deity transformations so consumed/morphed sixes never phantom-score
  if (!triggered666 && !khorneAxeTriggered) {
    sixCount =
      (grid[1][1] === 'six' ? 1 : 0) +
      (grid[1][2] === 'six' ? 1 : 0) +
      (grid[1][3] === 'six' ? 1 : 0);
  }

  const sixBonusPayout =
    sixCount > 0 && stats.sixPayoutPerSymbol > 0
      ? Math.round(sixCount * stats.sixPayoutPerSymbol)
      : 0;

  // Obsidian Warhorse passive: when hitting >= 2 L-shape patterns in one spin, x1.12 payout
  if (stats.hasObsidianWarhorse) {
    let lMatchCount = 0;
    for (let i = 0; i < matches.length; i++) {
      if (!matches[i].isJackpotBonus && isLShapePattern(matches[i].patternId)) {
        lMatchCount += 1;
      }
    }
    if (lMatchCount >= 2) {
      for (let i = 0; i < matches.length; i++) {
        if (!matches[i].isJackpotBonus) {
          matches[i].payout = Math.round(matches[i].payout * 1.12);
        }
      }
    }
  }

  // --- SLAANESH ECSTASY & SONIC ENCORE RETRIGGER ---
  let slaaneshEncoreCount = 0;
  let slaaneshPerfectionMult = 1.0;
  const primaryMatchCount = matches.filter((m) => !m.isJackpotBonus).length;

  if (stats.slaaneshTier > 0) {
    if (primaryMatchCount > 0) {
      nextChaosState.slaaneshEcstasy = Math.min(
        stats.slaaneshMaxEcstasy || 6,
        nextChaosState.slaaneshEcstasy + 1
      );
    } else {
      nextChaosState.slaaneshEcstasy = hasDeity('slaanesh')
        ? Math.max(0, nextChaosState.slaaneshEcstasy - 1)
        : Math.floor(nextChaosState.slaaneshEcstasy * 0.5);
    }

    if (stats.slaaneshEncoreRatio > 0 && primaryMatchCount > 0) {
      const eligible = matches
        .filter((m) => !m.isJackpotBonus && !m.isSonicEncore)
        .sort((a, b) => b.payout - a.payout);
      const canTriggerEncore =
        stats.slaaneshTier >= 5 ||
        primaryMatchCount >= 2 ||
        nextChaosState.slaaneshEcstasy >= 6;
      if (canTriggerEncore && eligible.length > 0) {
        let targets: MatchedPattern[] = [];
        if (stats.slaaneshTier >= 5) {
          const bigMatches = eligible.filter((m) => m.cells.length >= 4);
          const rawTargets =
            bigMatches.length > 0
              ? bigMatches
              : primaryMatchCount >= 2 || nextChaosState.slaaneshEcstasy >= 6
                ? eligible.slice(0, 2)
                : [];
          targets = stats.chaosUndividedActive ? rawTargets.slice(0, 3) : rawTargets;
        } else {
          targets = eligible.slice(0, stats.slaaneshEncoreMaxMatches);
        }
        const encoreTierCap =
          stats.chaosUndividedActive
            ? 0.75
            : stats.slaaneshTier >= 5
              ? 1.60
              : stats.slaaneshTier === 4
                ? 1.50
                : stats.slaaneshTier === 3
                  ? 1.30
                  : 0.70;
        const encoreEcstasyBonus =
          stats.slaaneshTier >= 3
            ? Math.min(1.2, nextChaosState.slaaneshEcstasy * 0.10)
            : Math.min(0.30, nextChaosState.slaaneshEcstasy * 0.05);
        const effectiveEncoreRatio = Math.min(
          encoreTierCap,
          stats.slaaneshEncoreRatio + encoreEcstasyBonus
        );
        for (const m of targets) {
          const khorneEncoreScale = m.isKhorneRedSkull ? 0.45 : 1.0;
          const encorePayout = Math.max(
            1,
            Math.round(m.payout * effectiveEncoreRatio * khorneEncoreScale)
          );
          const encoreMatch: MatchedPattern = {
            ...m,
            patternName: `${m.patternName} [SÓNG ÂM]`,
            patternCode: 'ENCORE',
            payout: encorePayout,
            isSonicEncore: true,
          };
          const parentIdx = matches.indexOf(m);
          if (parentIdx >= 0) {
            matches.splice(parentIdx + 1, 0, encoreMatch);
          } else {
            matches.push(encoreMatch);
          }
          slaaneshEncoreCount += 1;
        }
      }
    }
  }

  let grossPayout = sixBonusPayout;
  if (finalBeastEv && finalBeastEv.coinsSpit > 0) {
    grossPayout += finalBeastEv.coinsSpit;
  }
  let bigPatternCount = 0;
  let hasLemonMatch = false;
  let hasCherryMatch = false;
  for (let i = 0; i < matches.length; i++) {
    grossPayout += matches[i].payout;
    if (matches[i].symbolId === 'lemon') hasLemonMatch = true;
    if (matches[i].symbolId === 'cherry') hasCherryMatch = true;
    if (matches[i].cells.length >= 4 && !matches[i].isJackpotBonus && !matches[i].isSonicEncore) {
      bigPatternCount += 1;
    }
  }

  // Tzeentch Warp Flux (Bão Tâm Linh every 9 Mutations): +10% spin payout bonus + +6%/overflow max-rank cell (cap +24%)
  if ((tzeentchWarpFluxLinks.length > 0 || tzeentchWarpOverflowStacks > 0) && grossPayout > 0) {
    const fluxMult = 1.10 + Math.min(0.24, tzeentchWarpOverflowStacks * 0.06);
    grossPayout = Math.round(grossPayout * fluxMult);
  }

  // Nurgle Slow-Start Trade-off (first 2 spins of each round)
  if (stats.nurgleSlowStartPenalty > 0 && nextChaosState.roundSpinsCompleted < 2 && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * (1 - stats.nurgleSlowStartPenalty));
  }

  // Đèn Lồng Tử Thần: +4% final payout per stack-7 blighted cell activated (capped at 6 cells = +24%)
  if (hasCharm('nurgle_lantern_pestilence') && nurgleMaxStackBlightHits > 0 && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * (1 + Math.min(6, nurgleMaxStackBlightHits) * 0.04));
  }

  // Nurgle Capstone ★(10): >=7 blighted cells activated in matches multiplies payout by x1.18 (1 fold)
  let nurgleSevenFoldMult = 1.0;
  if (stats.nurgleTier >= 5 && nurgleBlightedActivatedCount >= 7 && grossPayout > 0) {
    nurgleSevenFoldMult = 1.18;
    grossPayout = Math.round(grossPayout * nurgleSevenFoldMult);
  }

  // Slaanesh Capstone ★(10): At 6 or >= 12 Ecstasy, multiply payout by x1.30
  if (
    stats.slaaneshTier >= 5 &&
    (nextChaosState.slaaneshEcstasy === 6 || nextChaosState.slaaneshEcstasy >= 12) &&
    grossPayout > 0
  ) {
    slaaneshPerfectionMult = 1.30;
    grossPayout = Math.round(grossPayout * slaaneshPerfectionMult);
  }

  // Khorne passive: heal up to +2 HP per spin when hitting winning matches
  if (stats.khorneTier > 0 && primaryMatchCount > 0) {
    khorneHpHealed = Math.min(2, primaryMatchCount);
  }

  // Orks Scrap Coins on dry spin + WAAAGH! Storm multiplier + Misfire tradeoff
  let orksScrapCoins = 0;
  let orksMisfireTriggered = false;
  let orksMisfireLostPayout = false;
  if (stats.orksTier > 0 && primaryMatchCount === 0 && orksDakkaShotsFired > 0) {
    const scrapPerShot = Math.max(2, Math.round((deadlineDebt || 100) * 0.0035 * (0.7 + stats.orksTier * 0.25)));
    orksScrapCoins = Math.max(4, orksDakkaShotsFired * scrapPerShot);
    grossPayout += orksScrapCoins;
  }
  if (orksWaaaghActive && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * stats.orksWaaaghMult);
  }
  if (
    stats.orksTier > 0 &&
    !orksWaaaghActive &&
    stats.orksMisfireChance > 0 &&
    Math.random() < stats.orksMisfireChance
  ) {
    orksMisfireTriggered = true;
    if (grossPayout > 0) {
      orksMisfireLostPayout = true;
      grossPayout = Math.round(grossPayout * 0.75);
    }
  }

  if (bossModType === 'phantom_reel' && grossPayout > 0) {
    if (bossModPow === 1 && hasLemonMatch) {
      grossPayout = Math.round(grossPayout * 1.3);
    } else if (bossModPow >= 2 && hasCherryMatch) {
      grossPayout = Math.round(grossPayout * 1.4);
    }
  }

  if (bossModType === 'crimson_bounty' && grossPayout > 0) {
    const bountySixes = (triggered666 ? 0 : sixCount) + sixesBlockedCount;
    if (bountySixes > 0) {
      const perSix = bossModPow === 1 ? 0.25 : bossModPow === 2 ? 0.35 : 0.45;
      grossPayout = Math.round(grossPayout * (1 + bountySixes * perSix));
    }
  }

  let bossChaosRoll: number | undefined;
  let bossChaosMultiplier: number | undefined;
  if (bossModType === 'dice_chaos') {
    bossChaosRoll = 1 + Math.floor(Math.random() * 6);
    if (bossModPow === 1) {
      bossChaosMultiplier = bossChaosRoll <= 2 ? 0.85 : bossChaosRoll <= 4 ? 1.0 : 1.35;
    } else if (bossModPow === 2) {
      bossChaosMultiplier = bossChaosRoll <= 2 ? 0.8 : bossChaosRoll <= 4 ? 1.0 : 1.5;
    } else {
      bossChaosMultiplier = bossChaosRoll <= 2 ? 0.78 : bossChaosRoll <= 4 ? 1.05 : 1.65;
    }
    if (grossPayout > 0) {
      grossPayout = Math.round(grossPayout * bossChaosMultiplier);
    }
  }

  if (hasDeity('hex666') && sixCount > 0 && grossPayout > 0) {
    const mult = Math.pow(1.07, sixCount);
    grossPayout = Math.round(grossPayout * mult);
    const d = DEITIES.hex666;
    deityEffects.push({
      traitId: 'hex666',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Hỗn Mang ×${mult.toFixed(2)} từ ${sixCount} Ngôi Sao!`,
      affectedCells: [
        { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
      ],
    });
  }

  if (hasDeity('archfiend') && sixCount > 0 && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * 1.16);
    const d = DEITIES.archfiend;
    deityEffects.push({
      traitId: 'archfiend',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Móng Vuốt Horus ×1.16 thưởng!',
      affectedCells: [
        { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
      ],
    });
  }

  let taxDeducted =
    stats.spinTaxRate > 0 ? Math.floor(grossPayout * stats.spinTaxRate) : 0;

  if (hasDeity('cursed') && matches.length > 0 && taxDeducted > 0 && Math.random() < 0.25) {
    taxDeducted = 0;
    grossPayout = Math.round(grossPayout * 1.15);
    const d = DEITIES.cursed;
    deityEffects.push({
      traitId: 'cursed',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Angron đốt 100% Huyết Thuế thành ×1.15 thưởng!',
      affectedCells: matches[0].cells,
    });
  }

  let netPayout = Math.max(0, grossPayout - taxDeducted);

  // --- TRIỀU ĐẠI NECRON (4+): GAUSS LASER SWEEP ON PATTERNLESS ROWS & COLUMNS ---
  // Evaluated after all primary pattern scoring; destroys symbols in any row/col containing NO pattern and grants their symbol coin value.
  const necronEmptyRows: number[] = [];
  const necronEmptyCols: number[] = [];
  const necronDestroyedCells: PatternCoord[] = [];
  let necronLaserPayout = 0;
  if (!triggered666 && stats.geometerTier >= 2) {
    let primaryCellMask = 0;
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      if (m.isJackpotBonus || m.isSonicEncore) continue;
      for (let j = 0; j < m.cells.length; j++) {
        primaryCellMask |= 1 << (m.cells[j].row * 5 + m.cells[j].col);
      }
    }
    for (let r = 0; r < 3; r++) {
      const rMask = 0b11111 << (r * 5);
      if ((primaryCellMask & rMask) === 0) {
        necronEmptyRows.push(r);
      }
    }
    for (let c = 0; c < 5; c++) {
      const cMask = (1 << c) | (1 << (5 + c)) | (1 << (10 + c));
      if ((primaryCellMask & cMask) === 0) {
        necronEmptyCols.push(c);
      }
    }
    if (necronEmptyRows.length > 0 || necronEmptyCols.length > 0) {
      const seenCell = new Set<number>();
      const addNecronCell = (r: number, c: number) => {
        const idx = r * 5 + c;
        if (seenCell.has(idx)) return;
        seenCell.add(idx);
        const bit = 1 << idx;
        if ((lockedMask & bit) !== 0 || (eatenMask & bit) !== 0) return;
        const sym = grid[r][c];
        if (sym === 'six') return;
        necronDestroyedCells.push({ row: r, col: c });
        const symCoin = Math.max(
          1,
          Math.round(stats.symbolValues[sym] * stats.symbolMult * stats.finalPayoutMultiplier)
        );
        necronLaserPayout += symCoin;
      };
      for (let i = 0; i < necronEmptyRows.length; i++) {
        const r = necronEmptyRows[i];
        for (let c = 0; c < 5; c++) addNecronCell(r, c);
      }
      for (let i = 0; i < necronEmptyCols.length; i++) {
        const c = necronEmptyCols[i];
        for (let r = 0; r < 3; r++) addNecronCell(r, c);
      }
      if (necronLaserPayout > 0) {
        grossPayout += necronLaserPayout;
        netPayout += necronLaserPayout;
      }
    }
  }

  // --- ADEPTUS CUSTODES (4+): PURE RELIC RADIANCE ---
  // If ALL winning primary patterns on this spin consist strictly of Relic (Thánh Vật) symbols, they radiate gold & grant bonus reward.
  let custodesRadianceTriggered = false;
  const custodesRadianceCells: PatternCoord[] = [];
  let custodesRadianceBonus = 0;
  let custodesRadianceRate = 0;
  if (!triggered666 && stats.gildedTier >= 2) {
    const primaryMatches = matches.filter((m) => !m.isJackpotBonus && !m.isSonicEncore);
    const isRelicSym = (s: CoreSymbolId) =>
      s === 'bell' || s === 'diamond' || s === 'chest' || s === 'seven';
    if (primaryMatches.length > 0 && primaryMatches.every((m) => isRelicSym(m.symbolId))) {
      custodesRadianceTriggered = true;
      custodesRadianceRate = Math.round((0.35 + (stats.gildedTier - 2) * 0.10) * 100) / 100;
      const seenCust = new Set<number>();
      let primaryTotal = 0;
      for (let i = 0; i < primaryMatches.length; i++) {
        primaryTotal += primaryMatches[i].payout;
        for (let j = 0; j < primaryMatches[i].cells.length; j++) {
          const cell = primaryMatches[i].cells[j];
          const idx = cell.row * 5 + cell.col;
          if (!seenCust.has(idx)) {
            seenCust.add(idx);
            custodesRadianceCells.push(cell);
          }
        }
      }
      custodesRadianceBonus = Math.max(1, Math.round(primaryTotal * custodesRadianceRate));
      grossPayout += custodesRadianceBonus;
      netPayout += custodesRadianceBonus;
    }
  }

  let deityDividendCoins = 0;
  if (hasDeity('tycoon') && matches.length > 0 && currentCoins > 0) {
    const cap = Math.max(100, Math.round((deadlineDebt || 500) * 0.09));
    deityDividendCoins = Math.min(cap, Math.round(currentCoins * 0.045));
    if (deityDividendCoins > 0) {
      netPayout += deityDividendCoins;
      const d = DEITIES.tycoon;
      deityEffects.push({
        traitId: 'tycoon',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Cổ Tức Thương Đoàn +${formatMoney(deityDividendCoins)} Φ!`,
        affectedCells: [],
        bonusCoins: deityDividendCoins,
      });
    }
  }

  if (tycheCritTriggered && matches.length > 0) {
    let extraT = 0;
    if (Math.random() < 0.2) {
      deityBonusTickets += 1;
      extraT = 1;
    }
    const d = DEITIES.fortune;
    deityEffects.push({
      traitId: 'fortune',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Tiên Tri CRIT ×${(fortuneRoll ?? 1).toFixed(2)}${extraT > 0 ? ' · +1 Ấn!' : '!'}`,
      affectedCells: matches[0].cells,
      bonusTickets: extraT,
    });
  }

  let bonusTickets = deityBonusTickets;
  if (bigPatternCount > 0 && stats.extraTicketOnBigPatternChance > 0) {
    if (Math.random() < stats.extraTicketOnBigPatternChance) {
      bonusTickets += 1;
    }
  }
  if (isNaturalJackpot) {
    bonusTickets += 1;
  }
  if (finalBeastEv && finalBeastEv.catTicketsGained > 0) {
    bonusTickets += finalBeastEv.catTicketsGained;
  }

  let sixBonusTickets = 0;
  if (reversed666) {
    sixBonusTickets = 1;
  }

  const isDrySpin = matches.length === 0;
  const ambushFreeSpinRefunded =
    isDrySpin &&
    stats.ambushDryFreeSpinChance > 0 &&
    Math.random() < stats.ambushDryFreeSpinChance;

  let deityFreeSpinRefunded = false;
  let chronosPatternMultGain = 0;
  if (hasDeity('clockwork') && isDrySpin && !ambushFreeSpinRefunded && Math.random() < 0.25) {
    deityFreeSpinRefunded = true;
    chronosPatternMultGain = 0.3;
    const d = DEITIES.clockwork;
    deityEffects.push({
      traitId: 'clockwork',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Chrono-Cawl: +1 lượt quay & +0.3× Đội hình!',
      affectedCells: [],
      freeSpinRefunded: true,
    });
  }

  let tributePointsGained = 0;
  if (stats.tributeTier > 0 || stats.tributeFlatPerSpin > 0) {
    const basePts =
      stats.tributeTier > 0
        ? isDrySpin
          ? 2
          : 2 + matches.length * 1 + bigPatternCount * 2 + (isNaturalJackpot ? 15 : 0)
        : 0;
    const roundGreedMult =
      currentRound >= 3 ? 1.8 : currentRound === 2 ? 1.35 : 1.0;
    tributePointsGained = Math.round(
      (basePts + stats.tributeFlatPerSpin) * stats.tributePointMultiplier * roundGreedMult
    );
  }
  
  if (finalBeastEv && finalBeastEv.catTributeGained > 0) {
    tributePointsGained += finalBeastEv.catTributeGained;
  }

  if (hasDeity('tribute') && tributePointsGained > 0) {
    const chestCells: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (grid[r][c] === 'chest') chestCells.push({ row: r, col: c });
      }
    }
    const d = DEITIES.tribute;
    deityEffects.push({
      traitId: 'tribute',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Thuế Thập Phân Terra: +${tributePointsGained} điểm Cống Phẩm!`,
      affectedCells: chestCells,
    });
  }

  let blackCoinsGained = 0;
  if (!isDrySpin && stats.contrabandPerWinTokens > 0) {
    blackCoinsGained += stats.contrabandPerWinTokens;
  }
  if (bigPatternCount > 0 && stats.contrabandPerBigPatternTokens > 0) {
    blackCoinsGained += bigPatternCount * stats.contrabandPerBigPatternTokens;
  }
  if (sixesBlockedCount > 0 && stats.contrabandSilverBullets) {
    blackCoinsGained += sixesBlockedCount * 6;
  }
  if (finalBeastEv && finalBeastEv.catBlackCoinsGained > 0) {
    blackCoinsGained += finalBeastEv.catBlackCoinsGained;
  }
  if (slaaneshEncoreCount > 0) {
    if (hasCharm('slaanesh_velvet_ledger')) {
      blackCoinsGained += slaaneshEncoreCount;
    }
    if (hasCharm('slaanesh_prism_chord') && stats.doomsdayDiceTier > 0) {
      nextChaosState.tzeentchMutations += slaaneshEncoreCount;
    }
  }

  // Orks WAAAGH! energy gain (cap 12; paused while WAAAGH! is already active to prevent infinite free-spin loops)
  let orksWaaaghGained = 0;
  if (stats.orksTier > 0 && !orksWaaaghActive) {
    orksWaaaghGained += primaryMatchCount > 0 ? 2 : 1;
    orksWaaaghGained += orksLocksBroken * 2;
    if (orksMisfireLostPayout) orksWaaaghGained += 1;
    orksWaaaghGained += orksShootaWaaaghBonus;
    if (primaryMatchCount === 0 && hasCharm('orks_kommandos_paint')) orksWaaaghGained += 1;
    if (hasCharm('orks_evil_sunz_banner') && stats.effectiveHp <= stats.maxHp * 0.60) {
      orksWaaaghGained += 1;
    }
    orksWaaaghGained += orksMorkWaaaghRefund;
    nextChaosState.orksWaaagh = Math.min(12, nextChaosState.orksWaaagh + orksWaaaghGained);
  }

  // Tyranids Biomass harvesting
  let tyranidsBiomassGained = 0;
  if (stats.tyranidsTier > 0) {
    let rawBiomass = swarmlordBiomassBonus;
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      if (m.isJackpotBonus || m.isSonicEncore) continue;
      rawBiomass += m.cells.length >= 4 ? 6 : 2;
    }
    rawBiomass += (sixCount + sixesBlockedCount) * 5;
    if (hasCharm('tyranids_termagant_claws')) rawBiomass += 3;
    if (hasCharm('tyranids_biovore_gland') && nurgleBlightedActivatedCount > 0) {
      rawBiomass += nurgleBlightedActivatedCount;
    }
    if (hasCharm('tyranids_lictor_senses') && primaryMatchCount > 0 && drySpinStreak > 0 && stats.ambushBurstPerDry > 0) {
      rawBiomass += 4 * Math.min(8, drySpinStreak);
    }
    if (hasCharm('tyranids_leviathan_heart') && sixesBlockedCount > 0) {
      rawBiomass += sixesBlockedCount * 10;
      nextChaosState.tyranidsLeviathanRoundBonus = Math.min(
        0.80,
        Math.round((nextChaosState.tyranidsLeviathanRoundBonus + sixesBlockedCount * 0.10) * 100) / 100
      );
    }
    if (rawBiomass > 0) {
      tyranidsBiomassGained = Math.max(1, Math.round(rawBiomass * stats.tyranidsBiomassSpeedMult));
      nextChaosState.tyranidsBiomass += tyranidsBiomassGained;
    }
  }

  nextChaosState.roundSpinsCompleted += 1;
  
  // Hàn Băng Long: don't trigger a misleading freeze-for-next-spin on the true final spin of a round
  const isFinalSpinOfRoundGlobal =
    nextSpinsRemaining <= 0 &&
    !deityFreeSpinRefunded &&
    !ambushFreeSpinRefunded &&
    !khorneFreeSpinRefunded;
  if (finalBeastEv && finalBeastEv.iceFrozenCells.length > 0) {
    if (isFinalSpinOfRoundGlobal) {
      finalBeastEv.iceFrozenCells = [];
      finalBeastEv.iceTargetSymbol = undefined;
    } else {
      finalBeastEv.iceFrozenCells = finalBeastEv.iceFrozenCells
        .filter((fc) => {
          const b = 1 << (fc.row * 5 + fc.col);
          return (lockedMask & b) === 0 && (eatenMask & b) === 0 && grid[fc.row][fc.col] === fc.symbolId;
        })
        .slice(0, 2);
      if (finalBeastEv.iceFrozenCells.length === 0) {
        finalBeastEv.iceTargetSymbol = undefined;
      }
    }
  }

  // Filter Blazing Red 7s in case an edge-case transform ever changed a cell away from 'seven'
  const verifiedBlazingCells = blazingSevenCells.filter(
    (bc) => grid[bc.row][bc.col] === 'seven'
  );
  if (finalBeastEv) {
    finalBeastEv.fireBlazingCells = verifiedBlazingCells;
  }

  // Thủy Long Vương (Water Dragon) Tidal Pool:
  // - Non-final spins (not 6-6-6): siphon 30% of netPayout into immune Tidal Pool (even if no 6/7 was eaten).
  // - True final spin of the round (nextSpinsRemaining <= 0 and no free-spin refund): release ENTIRE Tidal Pool
  //   with multiplier AFTER tax so it is 100% immune to spin tax & 6-6-6 wipe!
  if (
    stats.beastTamerActive &&
    nextBeastState &&
    nextBeastState.beastId === 'beast_dragon' &&
    nextBeastState.evolved &&
    nextBeastState.dragonForm === 'water'
  ) {
    const isFinalSpinOfRound = isFinalSpinOfRoundGlobal;

    const ensureWaterBeastEv = (): BeastSpinEvent => {
      if (!finalBeastEv) {
        finalBeastEv = {
          beastId: 'beast_dragon',
          beastDisplayName: getBeastDisplayName(nextBeastState),
          eatenCells: [],
          eatenSymbols: [],
          eatenCount: 0,
          xpGained: 0,
          levelBefore: beastState?.level ?? nextBeastState.level,
          levelAfter: nextBeastState.level,
          leveledUp: false,
          justEvolved: false,
          needsDragonChoice: false,
          coinsSpit: 0,
          accentHex: '#38BDF8',
          summary: 'Lò Tụ Plasma vận hành.',
          deerHealedHp: 0,
          deerShieldGained: 0,
          deerCloverBonusGained: 0,
          catTicketsGained: 0,
          catTributeGained: 0,
          catBlackCoinsGained: 0,
          waterMorphCells: [],
          tidalStacksGained: 0,
          tidalPoolAdded: 0,
          tidalPoolReleased: 0,
          tidalReleaseMultiplier: 1.0,
          iceFrozenCells: [],
          fireBlazingCells: [],
          fireHpBurned: 0,
        };
      }
      return finalBeastEv;
    };

    if (!isFinalSpinOfRound) {
      if (!triggered666 && netPayout > 0) {
        const toPool = Math.round(netPayout * 0.30);
        if (toPool > 0) {
          netPayout -= toPool;
          nextBeastState.tidalPool += toPool;
          const ev = ensureWaterBeastEv();
          ev.tidalPoolAdded = toPool;
        }
      }
    } else if (nextBeastState.tidalPool > 0) {
      const releaseMult = getTidalReleaseMultiplier(nextBeastState.tidalStacks);
      const releasedTotal = Math.round(nextBeastState.tidalPool * releaseMult);
      nextBeastState.tidalPool = 0;
      nextBeastState.tidalStacks = 0;
      if (releasedTotal > 0) {
        netPayout += releasedTotal;
        const ev = ensureWaterBeastEv();
        ev.tidalPoolReleased = releasedTotal;
        ev.tidalReleaseMultiplier = releaseMult;
      }
    }
  }

  let hpHealed = 0;
  let shieldGained = 0;
  if (hasDeity('aegis')) {
    shieldGained += 2;
  }
  if (hasDeity('bloodfury') && matches.length > 0 && stats.effectiveHp <= 40) {
    hpHealed += 1;
  }
  if (finalBeastEv && finalBeastEv.deerHealedHp > 0) {
    hpHealed += finalBeastEv.deerHealedHp;
  }
  if (finalBeastEv && finalBeastEv.deerShieldGained > 0) {
    shieldGained += finalBeastEv.deerShieldGained;
  }

  const computedSixHpDamage = triggered666
    ? !reversed666 && nurgleMortarion666Burst === 0
      ? stats.sixSixSixHpDamage
      : stats.full666DamageImmunity || nurgleMortarion666Burst > 0
        ? 0
        : Math.max(1, Math.round(stats.sixSixSixHpDamage * (1 - (stats.sixReversedDamageReduction || 0.5))))
    : 0;

  // --- ACT 3 TIMELINE: Chấm Điểm & Hậu Chấm Điểm (Bảng 3×5 đóng băng 100%) ---
  const finalFrozenGrid = cloneGrid(grid);
  const finalLocksSnap = cloneLocks(activeLockedCells);

  // Pre-collect Act 4 multiplier burst items so Act 3 shows base pattern sum & Act 4 visibly multiplies it!
  type Act4Item = {
    kind:
      | 'mult_ambush'
      | 'mult_aeldari'
      | 'mult_nurgle'
      | 'mult_slaanesh'
      | 'mult_orks_misfire';
    factor: number;
    label: string;
    subtext: string;
    durationMs: { normal: number; fast: number; turbo: number };
    fxPayload: Record<string, unknown>;
  };
  const act4Items: Act4Item[] = [];
  if (!triggered666 || matches.length > 0) {
    if (matches.length > 0 && ambushBurstMultiplier > 1.001) {
      const ambushBreakpoint =
        stats.activeTraits.find((t) => t.trait.id === 'ambush')?.activeBreakpoint ??
        (stats.ambushCanSuppressDiag ? 6 : 2);
      const isEliteAmbush = ambushBreakpoint >= 6 || stats.ambushCanSuppressDiag;
      const multText = ambushBurstMultiplier.toFixed(2).replace(/\.00$/, '');
      act4Items.push({
        kind: 'mult_ambush',
        factor: ambushBurstMultiplier,
        label: isEliteAmbush ? `ẨN SÁT PHỤC KÍCH ×${multText}` : `PHỤC KÍCH ×${multText}`,
        subtext: isEliteAmbush
          ? `Raven Guard (Mốc ${Math.max(6, ambushBreakpoint)}) tung Song Trảo Ẩn Sát nhân ×${ambushBurstMultiplier.toFixed(2)}!`
          : `Raven Guard tung đòn phục kích nhân ×${ambushBurstMultiplier.toFixed(2)}!`,
        durationMs: isEliteAmbush
          ? { normal: 1440, fast: 520, turbo: 200 }
          : { normal: 1200, fast: 380, turbo: 160 },
        fxPayload: {
          multiplier: ambushBurstMultiplier,
          ambushBreakpoint,
          isEliteAmbush,
        },
      });
    }
    if (matches.length > 0 && fortuneRoll !== undefined && Math.abs(fortuneRoll - 1) > 0.001) {
      const isCrit = fortuneRoll > 1;
      act4Items.push({
        kind: 'mult_aeldari',
        factor: fortuneRoll,
        label: isCrit
          ? `TIÊN TRI CRIT ×${fortuneRoll.toFixed(2).replace(/\.00$/, '')}`
          : `QUẺ TRƯỢT ×${fortuneRoll.toFixed(2)}`,
        subtext: isCrit
          ? `Aeldari bói trúng đại cát ×${fortuneRoll.toFixed(2)}!`
          : `Quẻ Tiên Tri trượt ×${fortuneRoll.toFixed(2)}!`,
        durationMs: { normal: 1200, fast: 380, turbo: 160 },
        fxPayload: { multiplier: fortuneRoll, isCrit },
      });
    }
    if (nurgleSevenFoldMult > 1.001 && grossPayout > 0) {
      act4Items.push({
        kind: 'mult_nurgle',
        factor: nurgleSevenFoldMult,
        label: `THẤT TRÙNG ×${nurgleSevenFoldMult.toFixed(2)}`,
        subtext: `Nurgle ≥7 ô dịch hạch nhân ×${nurgleSevenFoldMult.toFixed(2)}!`,
        durationMs: { normal: 1250, fast: 400, turbo: 165 },
        fxPayload: {
          chaosKind: 'nurgle_sevenfold',
          multiplier: nurgleSevenFoldMult,
          nurgleTier: stats.nurgleTier,
        },
      });
    }
    if (slaaneshPerfectionMult > 1.001 && grossPayout > 0) {
      act4Items.push({
        kind: 'mult_slaanesh',
        factor: slaaneshPerfectionMult,
        label: `HOÀN MỸ ×${slaaneshPerfectionMult.toFixed(2)}`,
        subtext: `Slaanesh đạt đỉnh Hưng Phấn nhân ×${slaaneshPerfectionMult.toFixed(2)}!`,
        durationMs: { normal: 1200, fast: 380, turbo: 160 },
        fxPayload: { chaosKind: 'slaanesh_perfection', multiplier: slaaneshPerfectionMult },
      });
    }
  }
  if (orksMisfireTriggered) {
    act4Items.push({
      kind: 'mult_orks_misfire',
      factor: orksMisfireLostPayout ? 0.75 : 1,
      label: 'ORKS KẸT NÒNG!',
      subtext:
        orksMisfireLostPayout
          ? 'Súng nổ ngược -25% thưởng vừa tính · bù +1 WAAAGH!'
          : 'Súng kẹt nòng bốc khói · không nhận bù WAAAGH!',
      durationMs: { normal: 1200, fast: 520, turbo: 185 },
      fxPayload: { multiplier: 0.75, hasPayout: orksMisfireLostPayout },
    });
  }

  // 3.1: Pattern Hit Beats (match[0]..match[N], with Slaanesh Sonic Encore immediately after parent & Exterminatus on 15-cell beat)
  const postScoringAddons =
    necronLaserPayout +
    custodesRadianceBonus +
    (finalBeastEv?.tidalPoolReleased ?? 0) +
    deityDividendCoins;
  const patternNetFinal = Math.max(0, netPayout - postScoringAddons);
  const totalAct4Factor = act4Items.reduce((acc, it) => acc * it.factor, 1);
  const preAct4PatternBase =
    act4Items.length > 0 && totalAct4Factor > 0
      ? Math.round(patternNetFinal / totalAct4Factor)
      : patternNetFinal;

  let runningPattern = 0;
  let runningAddons = 0;

  if (matches.length > 0) {
    // Showcase up to 4 primary patterns + any immediate Slaanesh Encore / Jackpot bonus attached (cap 6 beats)
    const showcaseIndices: number[] = [];
    let primaryShown = 0;
    for (let i = 0; i < matches.length && showcaseIndices.length < 6; i++) {
      const m = matches[i];
      if (m.isSonicEncore || m.isJackpotBonus) {
        showcaseIndices.push(i);
      } else if (primaryShown < 4) {
        showcaseIndices.push(i);
        primaryShown += 1;
      }
    }
    const totalRawMatchSum = matches.reduce((s, m) => s + m.payout, 0);
    let cumRaw = 0;
    for (let sIdx = 0; sIdx < showcaseIndices.length; sIdx++) {
      const mIdx = showcaseIndices[sIdx];
      const m = matches[mIdx];
      const isLastBeat = sIdx === showcaseIndices.length - 1;
      if (isLastBeat) {
        cumRaw = totalRawMatchSum;
        runningPattern = preAct4PatternBase;
      } else {
        cumRaw += m.payout;
        runningPattern =
          totalRawMatchSum > 0
            ? Math.round(preAct4PatternBase * (cumRaw / totalRawMatchSum))
            : 0;
      }
      const isExterminatusBeat = m.patternId === 'jackpot' && !m.isJackpotBonus;
      const isEncoreBeat = Boolean(m.isSonicEncore);
      timeline.push({
        id: nextStepId(`match_${mIdx}`),
        act: 3,
        kind: 'match_hit',
        stage: 'scoring',
        gridAfter: finalFrozenGrid,
        lockedCellsAfter: finalLocksSnap,
        ledgerAfter: runningPattern,
        debtCoinsAfter: Math.max(0, baseCoinsAfterKhorne + runningPattern),
        durationMs: isExterminatusBeat
          ? { normal: 1200, fast: 420, turbo: 160 }
          : isEncoreBeat
            ? { normal: 1050, fast: 280, turbo: 85 }
            : { normal: 1150, fast: 320, turbo: 85 },
        blocking: true,
        bannerPriority: isExterminatusBeat ? 5 : 3,
        statusLabel: isExterminatusBeat
          ? 'EXTERMINATUS 15 Ô!'
          : isEncoreBeat
            ? 'SLAANESH SÓNG ÂM'
            : 'CHIẾN LỢI PHẨM',
        statusSubtext: `${m.patternName} · +${formatMoney(runningPattern)} Φ`,
        fxPayload: {
          matchIndex: mIdx,
          isSonicEncore: isEncoreBeat,
          triggerExterminatus: isExterminatusBeat,
          isOmegaExterminatus: m.symbolId === 'seven',
          isBig: m.cells.length >= 4 || Boolean(m.isJackpotBonus),
          symbolId: m.symbolId,
        },
      });
    }
  } else {
    // Dry spin base (e.g. Orks scrap coins / Beast spit / sixBonusPayout)
    runningPattern = preAct4PatternBase;
  }

  // 3.2: Post-Scoring Additions (Necron Gauss -> Custodes Radiance -> Plasma Drake Tidal Release)
  if (
    !triggered666 &&
    necronLaserPayout > 0 &&
    (necronEmptyRows.length > 0 || necronEmptyCols.length > 0)
  ) {
    runningAddons += necronLaserPayout;
    const ledgerNow = runningPattern + runningAddons;
    timeline.push({
      id: nextStepId('necron_gauss'),
      act: 3,
      kind: 'necron_gauss',
      stage: 'necron_gauss',
      gridAfter: finalFrozenGrid,
      lockedCellsAfter: finalLocksSnap,
      ledgerAfter: ledgerNow,
      debtCoinsAfter: Math.max(0, baseCoinsAfterKhorne + ledgerNow),
      durationMs: { normal: 1200, fast: 480, turbo: 220 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'TIA GAUSS NECRON',
      statusSubtext: `Quét ${necronDestroyedCells.length} ô hàng/cột trống · +${formatMoney(necronLaserPayout)} Φ`,
    });
  }
  if (!triggered666 && custodesRadianceTriggered && custodesRadianceBonus > 0) {
    runningAddons += custodesRadianceBonus;
    const ledgerNow = runningPattern + runningAddons;
    timeline.push({
      id: nextStepId('custodes_radiance'),
      act: 3,
      kind: 'custodes_radiance',
      stage: 'custodes_radiance',
      gridAfter: finalFrozenGrid,
      lockedCellsAfter: finalLocksSnap,
      ledgerAfter: ledgerNow,
      debtCoinsAfter: Math.max(0, baseCoinsAfterKhorne + ledgerNow),
      durationMs: { normal: 1200, fast: 480, turbo: 220 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'THÁNH VẬT THUẦN KHIẾT',
      statusSubtext: `Toàn bộ đội hình Thánh Vật (+${Math.round(custodesRadianceRate * 100)}%) · +${formatMoney(custodesRadianceBonus)} Φ`,
    });
  }
  if (finalBeastEv && finalBeastEv.tidalPoolReleased > 0) {
    runningAddons += finalBeastEv.tidalPoolReleased;
    const ledgerNow = runningPattern + runningAddons;
    const sub = `Nhân ×${finalBeastEv.tidalReleaseMultiplier.toFixed(2)} → +${formatMoney(
      finalBeastEv.tidalPoolReleased
    )} Φ`;
    timeline.push({
      id: nextStepId('tidal_release'),
      act: 3,
      kind: 'tidal_release',
      stage: 'beast_skill_resolve',
      gridAfter: finalFrozenGrid,
      lockedCellsAfter: finalLocksSnap,
      ledgerAfter: ledgerNow,
      debtCoinsAfter: Math.max(0, baseCoinsAfterKhorne + ledgerNow),
      durationMs: { normal: 1200, fast: 520, turbo: 220 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'XẢ LÒ TỤ PLASMA',
      statusSubtext: sub,
      fxPayload: {
        skillKind: 'water_tidal_release',
        beastName: finalBeastEv.beastDisplayName,
        headline: 'XẢ LÒ TỤ PLASMA',
        subline: sub,
        accentHex: '#38BDF8',
        released: finalBeastEv.tidalPoolReleased,
      },
    });
  } else if (
    finalBeastEv &&
    nextBeastState?.beastId === 'beast_dragon' &&
    nextBeastState.evolved &&
    nextBeastState.dragonForm === 'water' &&
    (finalBeastEv.tidalStacksGained > 0 || finalBeastEv.tidalPoolAdded > 0)
  ) {
    const parts: string[] = [];
    if (finalBeastEv.tidalStacksGained > 0) {
      parts.push(`+${finalBeastEv.tidalStacksGained} Tầng Plasma`);
    }
    if (finalBeastEv.tidalPoolAdded > 0) {
      parts.push(`Tụ +${formatMoney(finalBeastEv.tidalPoolAdded)} Φ (30% miễn thuế)`);
    }
    const sub = parts.join(' · ');
    const ledgerNow = runningPattern + runningAddons;
    timeline.push({
      id: nextStepId('tidal_charge'),
      act: 3,
      kind: 'beast_skill',
      stage: 'beast_skill_charge',
      gridAfter: finalFrozenGrid,
      lockedCellsAfter: finalLocksSnap,
      ledgerAfter: ledgerNow,
      debtCoinsAfter: Math.max(0, baseCoinsAfterKhorne + ledgerNow),
      durationMs: { normal: 960, fast: 480, turbo: 160 },
      resolveDelayMs: { normal: 520, fast: 240, turbo: 80 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'TÍCH NĂNG LÒ TỤ PLASMA',
      statusSubtext: sub,
      fxPayload: {
        skillKind: 'water_tidal_charge',
        beastName: finalBeastEv.beastDisplayName,
        headline: 'TÍCH NĂNG LÒ TỤ PLASMA',
        subline: sub,
        accentHex: '#38BDF8',
        targetCells:
          finalBeastEv.eatenCells.length > 0
            ? finalBeastEv.eatenCells
            : [{ row: 1, col: 2 }],
        detailBadges: parts,
      },
    });
  }

  // --- ACT 4 TIMELINE: Bùng Nổ Hệ Số Tổng ---
  if (act4Items.length > 0) {
    for (let idx = 0; idx < act4Items.length; idx++) {
      const it = act4Items[idx];
      const isLastAct4 = idx === act4Items.length - 1;
      runningPattern = isLastAct4
        ? patternNetFinal
        : Math.round(runningPattern * it.factor);
      const ledgerNow = isLastAct4 ? netPayout : runningPattern + runningAddons;
      timeline.push({
        id: nextStepId(it.kind),
        act: 4,
        kind: it.kind,
        stage: it.kind === 'mult_orks_misfire' ? 'orks_misfire' : 'mult_burst',
        gridAfter: finalFrozenGrid,
        lockedCellsAfter: finalLocksSnap,
        ledgerAfter: ledgerNow,
        debtCoinsAfter: Math.max(0, baseCoinsAfterKhorne + ledgerNow),
        durationMs: it.durationMs,
        blocking: true,
        bannerPriority: 2,
        statusLabel: it.label,
        statusSubtext: `${it.subtext} → +${formatMoney(ledgerNow)} Φ`,
        fxPayload: it.fxPayload,
      });
    }
  }

  // 3.3 / 4.2: 6-6-6 Strike Sequence AFTER pattern scoring & multipliers so LED & Top Debt Bar climb smoothly then apply 6-6-6 wipe/bonus!
  if (triggered666) {
    const preSixDebtCoins = Math.max(0, baseCoinsAfterKhorne + netPayout);
    const preSixLedger = matches.length > 0 || netPayout > 0 ? netPayout : undefined;
    timeline.push({
      id: nextStepId('six_appear'),
      act: 3,
      kind: 'six_appear',
      stage: 'six_appear',
      gridAfter: finalFrozenGrid,
      lockedCellsAfter: finalLocksSnap,
      ledgerAfter: preSixLedger,
      debtCoinsAfter: preSixDebtCoins,
      durationMs: { normal: 640, fast: 290, turbo: 95 },
      blocking: true,
      bannerPriority: 5,
      statusLabel: 'BÁO ĐỘNG 3 NGÔI SAO',
      statusSubtext: 'Vết nứt Warp khai mở — 3 Ngôi Sao Hỗn Mang thẳng hàng!',
    });
    if (reversed666 || nurgleMortarion666Burst > 0) {
      timeline.push({
        id: nextStepId('six_reverse'),
        act: 3,
        kind: 'six_reverse',
        stage: 'six_reverse',
        ledgerAfter: preSixLedger,
        debtCoinsAfter: preSixDebtCoins,
        durationMs: { normal: 480, fast: 200, turbo: 65 },
        blocking: true,
        bannerPriority: 5,
        statusLabel: reversed666 ? 'THANH TẨY 3 NGÔI SAO' : 'MORTARION MIỄN 3 NGÔI SAO',
        statusSubtext: reversed666
          ? `Thanh tẩy 3 Ngôi Sao dị giáo${sixBonusTickets > 0 ? ` · +${sixBonusTickets} Lệnh Ấn` : ''}`
          : 'Mortarion chuyển 3 Ngôi Sao thành 3 Ô Dịch Hạch Tầng 7!',
        fxPayload: { isMortarion: !reversed666 && nurgleMortarion666Burst > 0 },
      });
    } else if (
      nextBeastState?.beastId === 'beast_dragon' &&
      nextBeastState.evolved &&
      nextBeastState.dragonForm === 'fire'
    ) {
      const fireName = getBeastDisplayName(nextBeastState);
      const wardSub = 'Lá chắn Hỏa Ngục đốt cháy 75% lực tịch thu Throne của 3 Ngôi Sao!';
      timeline.push({
        id: nextStepId('beast_fire_ward'),
        act: 3,
        kind: 'beast_skill',
        stage: 'beast_skill_charge',
        gridAfter: finalFrozenGrid,
        lockedCellsAfter: finalLocksSnap,
        ledgerAfter: preSixLedger,
        debtCoinsAfter: preSixDebtCoins,
        durationMs: { normal: 960, fast: 460, turbo: 150 },
        resolveDelayMs: { normal: 520, fast: 230, turbo: 75 },
        blocking: true,
        bannerPriority: 4,
        statusLabel: 'GIÁP HỎA NGỤC KHÁNG 3 NGÔI SAO',
        statusSubtext: wardSub,
        fxPayload: {
          skillKind: 'fire_ward',
          beastName: fireName,
          headline: 'GIÁP HỎA NGỤC',
          subline: wardSub,
          accentHex: '#FB7185',
          targetCells: [
            { row: 1, col: 1 },
            { row: 1, col: 2 },
            { row: 1, col: 3 },
          ],
          detailBadges: ['GIẢM 75% MẤT THRONE'],
        },
      });
    }
    timeline.push({
      id: nextStepId('six_coin'),
      act: 3,
      kind: 'six_coin',
      stage: 'six_coin',
      debtCoinsAfter: preSixDebtCoins,
      durationMs: { normal: 320, fast: 170, turbo: 60 },
      blocking: true,
      bannerPriority: 5,
      statusLabel: 'BIẾN ĐỘNG 3 NGÔI SAO',
      statusSubtext: 'Đang tổng kết Throne 3 Ngôi Sao...',
    });
    if (computedSixHpDamage > 0) {
      timeline.push({
        id: nextStepId('six_damage'),
        act: 3,
        kind: 'six_damage',
        stage: 'six_damage',
        durationMs: { normal: 1020, fast: 440, turbo: 150 },
        blocking: true,
        bannerPriority: 5,
        statusLabel: reversed666 ? 'SÁT THƯƠNG GIẢM' : 'TRỪNG PHẠT 3 NGÔI SAO',
        statusSubtext: `-${computedSixHpDamage} ST lên Giáp/Sinh Lực`,
        fxPayload: { damage: computedSixHpDamage },
      });
    }
  }

  // --- ACT 5 TIMELINE: Thu Hoạch Phụ & Kết Lượt (SONG SONG / Non-Blocking!) ---
  if (scholarLightningXpTriggered) {
    timeline.push({
      id: nextStepId('scholar_xp_10'),
      act: 5,
      kind: 'scholar_xp',
      stage: 'settled',
      durationMs: { normal: 0, fast: 0, turbo: 0 },
      blocking: false,
      bannerPriority: 1,
      fxPayload: { reason: 'lightning_10' },
    });
  }
  if (scholarWarpStealXpTriggered) {
    timeline.push({
      id: nextStepId('scholar_xp_666'),
      act: 5,
      kind: 'scholar_xp',
      stage: 'settled',
      durationMs: { normal: 0, fast: 0, turbo: 0 },
      blocking: false,
      bannerPriority: 1,
      fxPayload: { reason: 'warp_666' },
    });
  }
  if (hpHealed > 0 || shieldGained > 0 || taxDeducted > 0) {
    timeline.push({
      id: nextStepId('side_harvest_vfx'),
      act: 5,
      kind: 'side_harvest_vfx',
      stage: 'settled',
      durationMs: { normal: 0, fast: 0, turbo: 0 },
      blocking: false,
      bannerPriority: 1,
      fxPayload: { hpHealed, shieldGained, taxDeducted },
    });
  }
  if (!isFinalSpinOfRoundGlobal && finalBeastEv && finalBeastEv.iceFrozenCells.length > 0) {
    const frozenList = finalBeastEv.iceFrozenCells.slice(0, 2);
    const targetSymName = finalBeastEv.iceTargetSymbol
      ? SYMBOLS[finalBeastEv.iceTargetSymbol]?.shortName ?? finalBeastEv.iceTargetSymbol
      : 'Chủ Lực';
    const maxStacks = frozenList.reduce((acc, fc) => Math.max(acc, fc.stacks ?? 1), 1);
    const iceSub = `Thổi băng khóa Stasis ${frozenList.length} ô ${targetSymName} (Tầng ${maxStacks} · +${
      maxStacks * 25
    }% Đội Hình)`;
    timeline.push({
      id: nextStepId('ice_stasis_lock'),
      act: 5,
      kind: 'ice_stasis_lock',
      stage: 'beast_skill_charge',
      gridAfter: finalFrozenGrid,
      lockedCellsAfter: finalLocksSnap,
      durationMs: { normal: 1380, fast: 680, turbo: 220 },
      resolveDelayMs: { normal: 780, fast: 340, turbo: 110 },
      blocking: true,
      bannerPriority: 3,
      statusLabel: 'THỔI BĂNG HƯ KHÔNG',
      statusSubtext: iceSub,
      fxPayload: {
        skillKind: 'ice_freeze',
        beastName: finalBeastEv.beastDisplayName,
        headline: 'THỔI BĂNG HƯ KHÔNG',
        subline: iceSub,
        accentHex: '#67E8F9',
        frozenCells: frozenList,
        targetSymbol: finalBeastEv.iceTargetSymbol,
        targetCells: frozenList.map(({ row, col }) => ({ row, col })),
        detailBadges: frozenList.map((fc) => `❄ Tầng ${fc.stacks ?? 1}`),
      },
    });
  }

  return {
    grid,
    preTransformGrid,
    preBeastGrid:
      finalBeastEv &&
      (finalBeastEv.fireBlazingCells.length > 0 || finalBeastEv.waterMorphCells.length > 0)
        ? boardBeforeBeastSnapshot
        : undefined,
    purifiedSixCells: purifiedSixCells.length > 0 ? purifiedSixCells : undefined,
    lockedCells: activeLockedCells,
    initialLockedCells: initialLockedCells.length > 0 ? initialLockedCells : undefined,
    matches,
    grossPayout,
    taxDeducted,
    netPayout,
    bonusTickets,
    jackpotTriggered,
    sixCount,
    sixesBlockedCount,
    triggered666,
    reversed666,
    sixLossPercent:
      triggered666 && nurgleMortarion666Burst === 0
        ? nextBeastState?.beastId === 'beast_dragon' &&
          nextBeastState.evolved &&
          nextBeastState.dragonForm === 'fire'
          ? Math.round(stats.sixWipeLossRate * 0.25 * 1000) / 1000
          : stats.sixWipeLossRate
        : 0,
    sixHpDamage: computedSixHpDamage,
    sixBonusPayout,
    sixBonusTickets,
    ambushBurstMultiplier:
      matches.length > 0 &&
      !(
        stats.ambushSuppressDiag &&
        !matches.some((m) => !m.isJackpotBonus && !m.isSonicEncore && m.cells.length >= 5)
      )
        ? ambushBurstMultiplier
        : 1,
    ambushFreeSpinRefunded,
    ambushCountsAsDrySpin:
      stats.ambushSuppressDiag &&
      !matches.some((m) => !m.isJackpotBonus && !m.isSonicEncore && m.cells.length >= 5)
        ? true
        : undefined,
    fortuneMultiplier: matches.length > 0 ? fortuneRoll : undefined,
    doomsdayDiceRolls,
    doomsdayTargetSymbol,
    doomsdayConvertedCells,
    tributePointsGained,
    tributeChestCells: tributeChestCells.length > 0 ? tributeChestCells : undefined,
    tributeSpinTierIndex: tributeChestCells.length > 0 ? tributeSpinTierIndex : undefined,
    blackCoinsGained,
    deityEffects: deityEffects.length > 0 ? deityEffects : undefined,
    deityDividendCoins: deityDividendCoins > 0 ? deityDividendCoins : undefined,
    deityFreeSpinRefunded,
    chronosPatternMultGain: chronosPatternMultGain > 0 ? chronosPatternMultGain : undefined,
    sylvanisFruitBoostTriggered,
    bossChaosRoll,
    bossChaosMultiplier,
    shieldGained: shieldGained > 0 ? shieldGained : undefined,
    hpHealed: hpHealed > 0 ? hpHealed : undefined,
    beastEvent: finalBeastEv,
    blazingSevenCells: verifiedBlazingCells.length > 0 ? verifiedBlazingCells : undefined,
    frozenCellsUsed: frozenCells.length > 0 ? frozenCells : undefined,
    nextBeastState,
    nextChaosState,
    blightedCellsUsed: nextChaosState.blightedCells.length > 0 ? nextChaosState.blightedCells : undefined,
    nurgleSpreadCells: nurgleSpreadCells.length > 0 ? nurgleSpreadCells : undefined,
    nurgleBlightedActivatedCount: nurgleBlightedActivatedCount > 0 ? nurgleBlightedActivatedCount : undefined,
    nurgleSevenFoldMult: nurgleSevenFoldMult > 1 ? nurgleSevenFoldMult : undefined,
    nurgleMortarion666Burst: nurgleMortarion666Burst > 0 ? nurgleMortarion666Burst : undefined,
    slaaneshEncoreCount: slaaneshEncoreCount > 0 ? slaaneshEncoreCount : undefined,
    slaaneshPerfectionMult: slaaneshPerfectionMult > 1 ? slaaneshPerfectionMult : undefined,
    khorneHpHealed: khorneHpHealed > 0 ? khorneHpHealed : undefined,
    khorneLaughTriggered: khorneLaughTriggered || undefined,
    khorneCoinDrain: khorneCoinDrain > 0 ? khorneCoinDrain : undefined,
    khorneFreeSpinRefunded: khorneFreeSpinRefunded || undefined,
    khorneAxeTriggered: khorneAxeTriggered || undefined,
    khorneHpLost: khorneHpLost > 0 ? khorneHpLost : undefined,
    khorneRedSkullValue: khorneAxeTriggered ? khorneRedSkullValue : undefined,
    tzeentchWarpFluxCells: tzeentchWarpFluxCells.length > 0 ? tzeentchWarpFluxCells : undefined,
    tzeentchWarpFluxLinks: tzeentchWarpFluxLinks.length > 0 ? tzeentchWarpFluxLinks : undefined,
    tzeentchRearranged: tzeentchRearranged || undefined,
    chaosUndividedWildcardActive: chaosUndividedWildcardActive || undefined,
    orksWaaaghActive: orksWaaaghActive || undefined,
    orksWaaaghGained: orksWaaaghGained > 0 ? orksWaaaghGained : undefined,
    orksDakkaCells: builtDakkaCells.length > 0 ? builtDakkaCells : undefined,
    orksDakkaShots: orksDakkaShots.length > 0 ? orksDakkaShots : undefined,
    orksDakkaShotsFired: orksDakkaShotsFired > 0 ? orksDakkaShotsFired : undefined,
    orksLocksBroken: orksLocksBroken > 0 ? orksLocksBroken : undefined,
    orksMisfireTriggered: orksMisfireTriggered || undefined,
    orksScrapCoins: orksScrapCoins > 0 ? orksScrapCoins : undefined,
    tyranidsBiomassGained: tyranidsBiomassGained > 0 ? tyranidsBiomassGained : undefined,
    tyranidsClonedCells: tyranidsClonedCells.length > 0 ? tyranidsClonedCells : undefined,
    tyranidsCloneLinks: tyranidsCloneLinks.length > 0 ? tyranidsCloneLinks : undefined,
    astraArtilleryCols: astraArtilleryCols.length > 0 ? astraArtilleryCols : undefined,
    astraLocksBroken: astraLocksBroken > 0 ? astraLocksBroken : undefined,
    astraBrokenLockCells: astraBrokenLockCells.length > 0 ? astraBrokenLockCells : undefined,
    astraBoostedMatchCount: astraBoostedMatchCount > 0 ? astraBoostedMatchCount : undefined,
    ultraOathRow,
    ultraOathRerollTriggered: ultraOathRerollTriggered || undefined,
    preOathRerollGrid,
    necronEmptyRows: necronEmptyRows.length > 0 ? necronEmptyRows : undefined,
    necronEmptyCols: necronEmptyCols.length > 0 ? necronEmptyCols : undefined,
    necronDestroyedCells: necronDestroyedCells.length > 0 ? necronDestroyedCells : undefined,
    necronLaserPayout: necronLaserPayout > 0 ? necronLaserPayout : undefined,
    custodesRadianceTriggered: custodesRadianceTriggered || undefined,
    custodesRadianceCells: custodesRadianceCells.length > 0 ? custodesRadianceCells : undefined,
    custodesRadianceBonus: custodesRadianceBonus > 0 ? custodesRadianceBonus : undefined,
    custodesRadianceRate: custodesRadianceRate > 0 ? custodesRadianceRate : undefined,
    scholarLightningXpTriggered: scholarLightningXpTriggered || undefined,
    scholarWarpStealXpTriggered: scholarWarpStealXpTriggered || undefined,
    colossusBlock,
    colossusPatternHits: colossusPatternHits > 0 ? colossusPatternHits : undefined,
    knightForcedPreserved: knightForcedPreserved || undefined,
    timeline,
  };
}

let uidCounter = 1;
export function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

const _shopPoolScratch: CharmDef[] = [];
const _shopOwnedSet = new Set<string>();
const _shopPickedSet = new Set<string>();
const _shopByRarityAll: Record<Rarity, CharmDef[]> = {
  common: CHARMS.filter((c) => c.rarity === 'common' && !c.exclusive),
  uncommon: CHARMS.filter((c) => c.rarity === 'uncommon' && !c.exclusive),
  rare: CHARMS.filter((c) => c.rarity === 'rare' && !c.exclusive),
  epic: CHARMS.filter((c) => c.rarity === 'epic' && !c.exclusive),
  legendary: CHARMS.filter((c) => c.rarity === 'legendary' && !c.exclusive),
};
const _shopByRarityNoBeast: Record<Rarity, CharmDef[]> = {
  common: _shopByRarityAll.common.filter((c) => !c.isBeast),
  uncommon: _shopByRarityAll.uncommon.filter((c) => !c.isBeast),
  rare: _shopByRarityAll.rare.filter((c) => !c.isBeast),
  epic: _shopByRarityAll.epic.filter((c) => !c.isBeast),
  legendary: _shopByRarityAll.legendary.filter((c) => !c.isBeast),
};

export function rollShop(level: number, ownedCharms: OwnedCharm[]): ShopSlot[] {
  const cfg = getLevelConfig(level);
  _shopOwnedSet.clear();
  let ownsBeast = false;
  for (let i = 0; i < ownedCharms.length; i++) {
    const cid = ownedCharms[i].charmId;
    _shopOwnedSet.add(cid);
    if (CHARM_MAP[cid]?.isBeast) ownsBeast = true;
  }

  _shopPickedSet.clear();
  let pickedBeastInRoll = false;
  const slots: ShopSlot[] = [];

  const legCut = cfg.odds.legendary;
  const epicCut = legCut + cfg.odds.epic;
  const rareCut = epicCut + cfg.odds.rare;
  const uncomCut = rareCut + cfg.odds.uncommon;

  for (let i = 0; i < 8; i++) {
    const rRoll = Math.random() * 100;
    let targetRarity: Rarity = 'common';

    if (cfg.odds.legendary > 0 && rRoll < legCut) {
      targetRarity = 'legendary';
    } else if (cfg.odds.epic > 0 && rRoll < epicCut) {
      targetRarity = 'epic';
    } else if (cfg.odds.rare > 0 && rRoll < rareCut) {
      targetRarity = 'rare';
    } else if (rRoll < uncomCut) {
      targetRarity = 'uncommon';
    } else {
      targetRarity = 'common';
    }

    const canOfferBeast = !ownsBeast && !pickedBeastInRoll;
    const baseRarityPool = canOfferBeast
      ? _shopByRarityAll[targetRarity]
      : _shopByRarityNoBeast[targetRarity];
    let chosen: CharmDef | undefined;

    // Strict no-duplicate sampling: NEVER offer already-owned non-consumable charms or duplicate slots
    const poolLen = baseRarityPool.length;
    if (poolLen > 0) {
      for (let tries = 0; tries < 8; tries++) {
        const c = baseRarityPool[Math.floor(Math.random() * poolLen)];
        if (_shopPickedSet.has(c.id)) continue;
        if (!c.consumable && _shopOwnedSet.has(c.id)) continue;
        chosen = c;
        break;
      }
    }

    if (!chosen) {
      _shopPoolScratch.length = 0;
      for (let j = 0; j < poolLen; j++) {
        const c = baseRarityPool[j];
        if (!_shopPickedSet.has(c.id) && (c.consumable || !_shopOwnedSet.has(c.id))) {
          _shopPoolScratch.push(c);
        }
      }
      if (_shopPoolScratch.length === 0) {
        for (let j = 0; j < CHARMS.length; j++) {
          const c = CHARMS[j];
          if (
            !c.exclusive &&
            (canOfferBeast || !c.isBeast) &&
            !_shopPickedSet.has(c.id) &&
            (c.consumable || !_shopOwnedSet.has(c.id)) &&
            (cfg.odds.legendary > 0 || c.rarity !== 'legendary') &&
            (cfg.odds.epic > 0 || c.rarity !== 'epic') &&
            (cfg.odds.rare > 0 || c.rarity !== 'rare')
          ) {
            _shopPoolScratch.push(c);
          }
        }
      }

      if (_shopPoolScratch.length === 0) {
        // No more unique unowned charms remain in allowed rarities — stop gracefully without duplicates
        break;
      }
      chosen = _shopPoolScratch[Math.floor(Math.random() * _shopPoolScratch.length)];
    }

    _shopPickedSet.add(chosen.id);
    if (chosen.isBeast) pickedBeastInRoll = true;

    slots.push({
      uid: nextUid('shop'),
      charmId: chosen.id,
      sold: false,
    });
  }

  return slots;
}

export function rollAugmentChoices(
  deadlineCleared: number,
  ownedAugmentIds: string[]
): AugmentDef[] {
  const ownedSet = new Set(ownedAugmentIds);
  const targetTier: AugmentTier = getAugmentTierForDeadline(deadlineCleared);

  const primaryPool = AUGMENTS.filter(
    (a) => a.tier === targetTier && !ownedSet.has(a.id)
  );
  const secondaryPool = AUGMENTS.filter(
    (a) => a.tier !== targetTier && !ownedSet.has(a.id)
  );

  const chosen: AugmentDef[] = [];
  for (let i = 0; i < 3 && primaryPool.length > 0; i++) {
    const idx = Math.floor(Math.random() * primaryPool.length);
    chosen.push(primaryPool.splice(idx, 1)[0]);
  }
  while (chosen.length < 3 && secondaryPool.length > 0) {
    const idx = Math.floor(Math.random() * secondaryPool.length);
    chosen.push(secondaryPool.splice(idx, 1)[0]);
  }
  return chosen;
}

export function rollSingleReplacementAugment(
  deadlineCleared: number,
  ownedAugmentIds: string[],
  currentChoiceIds: string[]
): AugmentDef | null {
  const excluded = new Set([...ownedAugmentIds, ...currentChoiceIds]);
  const targetTier: AugmentTier = getAugmentTierForDeadline(deadlineCleared);

  const preferred = AUGMENTS.filter(
    (a) => a.tier === targetTier && !excluded.has(a.id)
  );
  const pool =
    preferred.length > 0
      ? preferred
      : AUGMENTS.filter((a) => !excluded.has(a.id));

  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function formatMoney(n: number): string {
  const rounded = Math.round(n);
  const abs = Math.abs(rounded);
  if (abs >= 1_000_000_000_000_000) {
    return `${(rounded / 1_000_000_000_000_000).toFixed(2)}Qa`;
  }
  if (abs >= 1_000_000_000_000) {
    return `${(rounded / 1_000_000_000_000).toFixed(2)}T`;
  }
  if (abs >= 1_000_000_000) {
    return `${(rounded / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 10_000_000) {
    return `${(rounded / 1_000_000).toFixed(2)}M`;
  }
  return rounded.toLocaleString('vi-VN');
}

export function getMaxEnergyForCharm(charmId: string, bonusCharges: number): number {
  const def = CHARM_MAP[charmId];
  if (!def?.redButton) return 0;
  return def.redButton.maxEnergy + bonusCharges;
}
