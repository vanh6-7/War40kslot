import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AchievementToastQueue } from './components/AchievementToastQueue';
import {
  AchievementsModal,
  TrueVictoryModal,
} from './components/AchievementsModal';
import {
  EncyclopediaModal,
  EncyclopediaTab,
} from './components/EncyclopediaModal';
import { HologramAnchor } from './components/HologramPopover';
import { LeftRail } from './components/LeftRail';
import {
  AugmentModal,
  BossIntroModal,
  EndGameModal,
  ResetProgressModal,
  SixUnlockNoticeModal,
} from './components/Modals';
import { getSellRefund, RightRail } from './components/RightRail';
import { HpDamageFxInfo, SlotMachine } from './components/SlotMachine';
import { DeathwatchQuestModal } from './components/DeathwatchQuestModal';
import {
  BeastFeedFlightOverlay,
  BeastFlightEvent,
  getBeastEatTimings,
} from './components/BeastFeedFlightOverlay';
import { BeastSkillFxCanvas } from './components/BeastSkillFxCanvas';
import { SilverBulletFxCanvas } from './components/SilverBulletFxCanvas';
import {
  BlackMarketModal,
  buildTributeChestReveal,
  DragonEvolutionModal,
  TributeModal,
} from './components/SpecialTraitModals';
import { TributeChestRevealModal } from './components/TributeChestRevealModal';
import { CoinPhiIcon } from './components/SymbolIcons';
import { DeityPixelHandSvg } from './components/DeityHands';
import { TitleScreen } from './components/TitleScreen';
import {
  TraitActivationEvent,
  TraitActivationFxOverlay,
} from './components/TraitActivationFxOverlay';
import {
  HudDeltaFloat,
  PayoffTitheFxState,
  PayoffTitheStampOverlay,
  RedButtonRelicArcFxState,
  RedButtonRelicArcOverlay,
} from './components/HudAndIgnitionVfx';
import {
  ACHIEVEMENTS,
  AchievementCareerStats,
  AchievementDef,
  AchievementSaveState,
  clearAchievementSave,
  evaluateAchievementUnlocks,
  loadAchievementSave,
  saveAchievementSave,
} from './data/achievements';
import {
  buildBackupPayload,
  clearRunHistory,
  clearSavedRun,
  downloadBackupJson,
  loadPinnedTraits,
  loadRunHistory,
  loadSavedRun,
  MAX_RUN_HISTORY_ENTRIES,
  parseAndApplyBackupJson,
  saveActiveRun,
  savePinnedTraits,
  saveRunHistory,
} from './data/runStorage';
import { RunHistoryModal } from './components/RunHistoryModal';
import {
  BossKillSealFxState,
  BossKillSealOverlay,
  ForgeEmbersBackdrop,
  RedButtonIgnitionFxState,
  ShieldBreakFxState,
  ShieldBreakOverlay,
  TicketFlightFxState,
  TicketFlightOverlay,
} from './components/ImperialVfxOverlays';
import {
  RogueCoinFlipEvent,
  RogueCoinFlipOverlay,
  ScholarXpFxEvent,
  ScholarXpFxOverlay,
} from './components/FactionMechanicsVfx';
import { AUGMENT_MAP } from './data/augments';
import { BLACK_MARKET_ITEMS, CHARMS, CHARM_MAP, TRIBUTE_TIERS } from './data/charms';
import {
  FINAL_CAMPAIGN_DEADLINE,
  getDeadlineConfig,
  getEarlyPayoffTicketReward,
  getEffectiveXpBuyCost,
  getLevelConfig,
  MAX_LEVEL,
  TOTAL_BOSSES,
} from './data/deadlines';
import {
  DEITIES,
  DEITY_LIST,
  createEmptyDeityProgress,
  evaluateDeityQuestStatus,
} from './data/deities';
import {
  applyQuestReward,
  createEmptyDeathwatchDeadlineFlags,
  createEmptyDeathwatchState,
  evaluateDeathwatchDeadlineEnd,
  evaluateDeathwatchRestrictions,
  evaluateDeathwatchSpin,
  getDeathwatchActiveWarnings,
  getQuestPenaltyHp,
  normalizeDeathwatchState,
  resetDeathwatchInRoundCounters,
  rollDeathwatchOffers,
} from './data/deathwatchQuests';
import { isLShapePattern } from './data/patterns';
import { SYMBOLS } from './data/symbols';
import { TRAITS } from './data/traits';
import {
  audioEngine,
  getBeastIdleCryMeta,
  getEffectMusicCategory,
} from './engine/audio';
import {
  ActiveRoundBuffs,
  INITIAL_MAX_HP,
  SIX_SIX_SIX_HP_DAMAGE,
  applyDragonEvolution,
  calculateUnpaidDebtHpLoss,
  computeStats,
  createBeastStateForId,
  createBiologisAugmentBonus,
  createEmptyBeastState,
  createEmptyBlackMarketBuffs,
  createEmptyChaosState,
  createEmptyContrabandWeapons,
  createEmptyRoundBuffs,
  evaluateSpin,
  formatMoney,
  generateSpinGrid,
  getBeastDisplayName,
  getContrabandMapScale,
  getEffectiveHpCost,
  getHpStatusMeta,
  getMaxEnergyForCharm,
  isBeastCharmId,
  nextUid,
  rollAugmentChoices,
  rollShop,
  rollSingleReplacementAugment,
  rollTributeChestCells,
} from './engine/slotEngine';
import {
  ActiveBeastSkillFx,
  ActiveChaosFx,
  ActiveKnightColossusFx,
  ActiveMultBurstFx,
  ActiveOrksFx,
  ActiveSilverBulletFx,
  ActiveTyranidsCloneFx,
  ArmedTributeSpin,
  AugmentDef,
  BeastId,
  BeastSkillKind,
  BeastState,
  BestRunRecord,
  BiologisAugmentBonus,
  BlackMarketBuffs,
  ChaosRunState,
  ColossusBlockState,
  ContrabandWeaponState,
  CoreSymbolId,
  DeadlineRunStat,
  DeathwatchQuestInstance,
  DeathwatchState,
  DeityProgress,
  DragonEvolution,
  FrozenCell,
  GameOverDetails,
  GamePhase,
  OrksDakkaShot,
  OwnedCharm,
  PatternCoord,
  PendingTributeChestReveal,
  RunHistoryEntry,
  SavedRunSnapshot,
  ShopSlot,
  SideHarvestChipFx,
  SpinFxStage,
  SpinResult,
  SpinTimelineStep,
  SymbolId,
  TraitId,
  TyranidsCloneLink,
  TzeentchFluxLink,
} from './types/game';
import {
  Volume2,
  VolumeX,
  BookOpen,
  Grid3X3,
  Ticket,
  RotateCcw,
  Gift,
  Anchor,
  Crown,
  Heart,
  HeartCrack,
  Shield,
  Trophy,
  Trash2,
  History,
  Home,
  SlidersHorizontal,
} from 'lucide-react';

const BEST_RUN_STORAGE_KEY = 'ham_co_bon_la_best_run_v2';

function createEmptyBestRun(): BestRunRecord {
  return {
    highestDeadline: 0,
    highestBossDefeated: 0,
    highestSingleSpin: 0,
    victories: 0,
  };
}

function loadBestRun(): BestRunRecord {
  try {
    const raw = localStorage.getItem(BEST_RUN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BestRunRecord>;
      return {
        highestDeadline: Number(parsed.highestDeadline) || 0,
        highestBossDefeated: Number(parsed.highestBossDefeated) || 0,
        highestSingleSpin: Number(parsed.highestSingleSpin) || 0,
        victories: Number(parsed.victories) || 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return createEmptyBestRun();
}

function saveBestRun(record: BestRunRecord) {
  try {
    localStorage.setItem(BEST_RUN_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // ignore storage errors
  }
}

function clearBestRun(): BestRunRecord {
  try {
    localStorage.removeItem(BEST_RUN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return createEmptyBestRun();
}

function createInitialGrid(): SymbolId[][] {
  return [
    ['lemon', 'clover', 'seven', 'clover', 'lemon'],
    ['cherry', 'bell', 'diamond', 'bell', 'cherry'],
    ['clover', 'chest', 'seven', 'chest', 'clover'],
  ];
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [bestRun, setBestRun] = useState<BestRunRecord>(() => loadBestRun());

  // Core Run Economy & Progression
  const [coins, setCoins] = useState(28);
  const [tickets, setTickets] = useState(5);
  const [hp, setHp] = useState(INITIAL_MAX_HP);
  const [shield, setShield] = useState(0);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [deadline, setDeadline] = useState(1);
  const [bossesDefeatedCount, setBossesDefeatedCount] = useState(0);
  const [gameOverDetails, setGameOverDetails] = useState<GameOverDetails | null>(null);
  const [isResolvingFatalDamage, setIsResolvingFatalDamage] = useState(false);
  const [hpDamageFx, setHpDamageFx] = useState<HpDamageFxInfo | null>(null);

  // Round & Spin State
  const [roundsUsed, setRoundsUsed] = useState(0);
  const [roundInProgress, setRoundInProgress] = useState(false);
  const [spinsLeft, setSpinsLeft] = useState(0);
  const [roundEarnedCoins, setRoundEarnedCoins] = useState(0);
  const [grid, setGrid] = useState<SymbolId[][]>(() => createInitialGrid());
  const [lockedCells, setLockedCells] = useState<PatternCoord[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [settledCols, setSettledCols] = useState(5);
  const [lastResult, setLastResult] = useState<SpinResult | null>(null);
  const [spinFxStage, setSpinFxStage] = useState<SpinFxStage>('idle');
  const [activePreEffectIndex, setActivePreEffectIndex] = useState(-1);
  const [highlightedMatchIndex, setHighlightedMatchIndex] = useState(-1);
  const [shakeMachine, setShakeMachine] = useState(false);
  const [spinSpeed, setSpinSpeed] = useState<'normal' | 'fast' | 'turbo'>(() => {
    try {
      const saved = window.localStorage.getItem('clover_spin_speed_v1');
      if (saved === 'fast' || saved === 'turbo' || saved === 'normal') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'normal';
  });
  const fastMode = spinSpeed !== 'normal';
  const isTurboMode = spinSpeed === 'turbo';

  // Inventory, Shop & Augments
  const [ownedCharms, setOwnedCharms] = useState<OwnedCharm[]>([]);
  const [shopSlots, setShopSlots] = useState<ShopSlot[]>(() => rollShop(1, []));
  const [shopLocked, setShopLocked] = useState(false);
  const [rerollsThisDeadline, setRerollsThisDeadline] = useState(0);
  const [augmentIds, setAugmentIds] = useState<string[]>([]);
  const [augmentChoices, setAugmentChoices] = useState<AugmentDef[]>([]);
  const [augmentRerolled, setAugmentRerolled] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [augmentRerollsLeft, setAugmentRerollsLeft] = useState<number[]>([
    1,
    1,
    1,
  ]);
  const [biologisUpgradedAugments, setBiologisUpgradedAugments] = useState<
    BiologisAugmentBonus[]
  >([]);
  const [pendingUpgradedAugmentSlot, setPendingUpgradedAugmentSlot] = useState<
    number | null
  >(null);
  const [pendingUpgradedAugmentBonus, setPendingUpgradedAugmentBonus] =
    useState<BiologisAugmentBonus | null>(null);
  const [pendingNextDeadline, setPendingNextDeadline] = useState<number | null>(
    null
  );

  // Dynamic Buffs, 6-6-6 Counters & Run Stats
  const [roundBuffs, setRoundBuffs] = useState<ActiveRoundBuffs>(() =>
    createEmptyRoundBuffs()
  );
  const [redButtonUsedThisRound, setRedButtonUsedThisRound] = useState(false);
  const [emergencyCreditUses, setEmergencyCreditUses] = useState(0);
  const [lastDeadlineWasEarly, setLastDeadlineWasEarly] = useState(false);
  const [drySpinStreak, setDrySpinStreak] = useState(0);
  const [sixSeenTotal, setSixSeenTotal] = useState(0);
  const [sixBlockedTotal, setSixBlockedTotal] = useState(0);
  const [sixSixSixCount, setSixSixSixCount] = useState(0);
  const [totalSpins, setTotalSpins] = useState(0);
  const [highestSingleSpin, setHighestSingleSpin] = useState(0);
  const [jackpotsHit, setJackpotsHit] = useState(0);

  // Tribute (Hòm Phúc Lộc) & Contraband (Kho Ngoại Binh) State
  const [tributePoints, setTributePoints] = useState(0);
  const [tributeStreak, setTributeStreak] = useState(0);
  const [tributeBonusSymMult, setTributeBonusSymMult] = useState(0);
  const [tributeBonusPatMult, setTributeBonusPatMult] = useState(0);
  const [tributeBonusSlots, setTributeBonusSlots] = useState(0);
  const [tributeClaimedThisDeadline, setTributeClaimedThisDeadline] =
    useState(false);
  const [armedTributeSpin, setArmedTributeSpin] =
    useState<ArmedTributeSpin | null>(null);
  const [pendingTributeChestReveal, setPendingTributeChestReveal] =
    useState<PendingTributeChestReveal | null>(null);
  const [activeSpinTribute, setActiveSpinTribute] = useState<{
    cells: PatternCoord[];
    tierIndex: number;
    accentHex: string;
  } | null>(null);
  const tributeRevealTimerRef = useRef<number | null>(null);
  const pendingTributeRevealRef = useRef<PendingTributeChestReveal | null>(null);
  const [blackCoins, setBlackCoins] = useState(0);
  const [blackMarketBuffs, setBlackMarketBuffs] = useState<BlackMarketBuffs>(
    () => createEmptyBlackMarketBuffs()
  );
  const [contrabandWeapons, setContrabandWeapons] =
    useState<ContrabandWeaponState>(() => createEmptyContrabandWeapons());
  const [showTributeModal, setShowTributeModal] = useState(false);
  const [showBlackMarket, setShowBlackMarket] = useState(false);
  const [blessedSymbol, setBlessedSymbol] = useState<CoreSymbolId>('clover');
  const [showSixUnlockNotice, setShowSixUnlockNotice] = useState(false);

  // Deities (23 Representative Trait Gods) State
  const [deityProgress, setDeityProgress] = useState<DeityProgress>(() =>
    createEmptyDeityProgress()
  );
  const [unlockedDeities, setUnlockedDeities] = useState<TraitId[]>([]);
  const [featuredDeity, setFeaturedDeity] = useState<TraitId | null>(null);
  const [deitySurgeSeq, setDeitySurgeSeq] = useState(0);
  const [deityEmergeKey, setDeityEmergeKey] = useState('none');
  const [deityAwakenBanner, setDeityAwakenBanner] = useState<TraitId | null>(null);
  const [pinnedDeityId, setPinnedDeityId] = useState<TraitId | null>(null);
  const [ambushSuppressDiagToggle, setAmbushSuppressDiagToggle] = useState(false);

  // Beast Tamer (Luyện Thú) State
  const [beastState, setBeastState] = useState<BeastState>(() =>
    createEmptyBeastState()
  );
  // 4 Chaos Gods (Nurgle, Slaanesh, Khorne, Tzeentch) Run State
  const [chaosState, setChaosState] = useState<ChaosRunState>(() =>
    createEmptyChaosState()
  );
  // Deathwatch (Biệt Đội Tử Vệ) Quest State
  const [deathwatchState, setDeathwatchState] = useState<DeathwatchState>(() =>
    createEmptyDeathwatchState()
  );
  const deathwatchStateRef = useRef<DeathwatchState>(deathwatchState);
  deathwatchStateRef.current = deathwatchState;
  const [showDeathwatchModal, setShowDeathwatchModal] = useState(false);
  const roundsUsedRef = useRef<number>(roundsUsed);
  roundsUsedRef.current = roundsUsed;
  const dwMetaRef = useRef({
    deathwatchTier: 0,
    deathwatchCanTier4: false,
    deathwatchPenaltyReduction: 0,
    deathwatchPenaltyImmunity: false,
    deathwatchExtraTicketsByTier: [0, 0, 0, 0] as [number, number, number, number],
    deathwatchSubQuestAvailable: false,
    hasArtemis: false,
    hasKraken: false,
    hasSeal: false,
  });
  const khorneTierRef = useRef<number>(0);
  const khorneForbidShieldRef = useRef<boolean>(false);
  const nurglePoisonedHpRef = useRef<boolean>(false);
  const nurglePoisonHealOnHitRef = useRef<number>(4);
  const [nurglePoisonHealSeq, setNurglePoisonHealSeq] = useState<number>(0);
  const [nurglePoisonHealAmount, setNurglePoisonHealAmount] = useState<number>(4);
  const lastDeferredPoisonHealRef = useRef<number>(0);
  const tyranidsTierRef = useRef<number>(0);
  const tyranidsBiomassSpeedMultRef = useRef<number>(1);
  const tyranidsCountRef = useRef<number>(0);
  const hasTyranidsCarnifexRef = useRef<boolean>(false);
  const [frozenCells, setFrozenCells] = useState<FrozenCell[]>([]);
  const [eatenCellsDisplay, setEatenCellsDisplay] = useState<PatternCoord[]>([]);
  const [pendingDragonEvolution, setPendingDragonEvolution] = useState(false);
  const [beastChompFx, setBeastChompFx] = useState<{
    seq: number;
    xp: number;
    accentHex: string;
  }>({ seq: 0, xp: 0, accentHex: '#A3E635' });
  const [beastFlightFx, setBeastFlightFx] = useState<BeastFlightEvent | null>(null);
  const [beastSkillFx, setBeastSkillFx] = useState<ActiveBeastSkillFx | null>(null);
  const [silverBulletFx, setSilverBulletFx] = useState<ActiveSilverBulletFx | null>(null);
  const silverBulletSeqRef = useRef<number>(0);
  const [tyranidsCloneFx, setTyranidsCloneFx] =
    useState<ActiveTyranidsCloneFx | null>(null);
  const [orksFx, setOrksFx] = useState<ActiveOrksFx | null>(null);
  const orksFxSeqRef = useRef<number>(0);
  const [knightColossusBlock, setKnightColossusBlock] =
    useState<ColossusBlockState | null>(null);
  const [knightColossusFx, setKnightColossusFx] =
    useState<ActiveKnightColossusFx | null>(null);
  const knightColossusSeqRef = useRef<number>(0);
  const [chaosFx, setChaosFx] = useState<ActiveChaosFx | null>(null);
  const chaosFxSeqRef = useRef<number>(0);
  const [nurgleSpreadFx, setNurgleSpreadFx] = useState<ActiveChaosFx | null>(null);
  const [khorneAxeJackpotVisual, setKhorneAxeJackpotVisual] = useState<boolean>(false);
  const nurgleSpreadSeqRef = useRef<number>(0);
  const [bossKillSealFx, setBossKillSealFx] = useState<BossKillSealFxState | null>(null);
  const bossKillSealSeqRef = useRef<number>(0);
  const [ticketFlightFx, setTicketFlightFx] = useState<TicketFlightFxState | null>(null);
  const ticketFlightSeqRef = useRef<number>(0);
  const [redButtonIgnitionFx, setRedButtonIgnitionFx] =
    useState<RedButtonIgnitionFxState | null>(null);
  const redButtonIgnitionSeqRef = useRef<number>(0);
  const [redButtonArcFx, setRedButtonArcFx] =
    useState<RedButtonRelicArcFxState | null>(null);
  const redButtonArcSeqRef = useRef<number>(0);
  const [payoffTitheFx, setPayoffTitheFx] =
    useState<PayoffTitheFxState | null>(null);
  const payoffTitheSeqRef = useRef<number>(0);
  const [brokenLockedFx, setBrokenLockedFx] = useState<{
    seq: number;
    cells: PatternCoord[];
  }>({ seq: 0, cells: [] });
  const brokenLockedSeqRef = useRef<number>(0);
  const [shieldBreakFx, setShieldBreakFx] = useState<ShieldBreakFxState | null>(null);
  const shieldBreakSeqRef = useRef<number>(0);
  const [shopRollHighlight, setShopRollHighlight] = useState<{
    seq: number;
    uids: string[];
  }>({ seq: 0, uids: [] });
  const isPayoffAnimatingRef = useRef<boolean>(false);
  const [isPayoffAnimating, setIsPayoffAnimating] = useState(false);
  const [beastIdleCryFx, setBeastIdleCryFx] = useState<{
    seq: number;
    text: string;
    accentHex: string;
  } | null>(null);
  const lastUserActivityAtRef = useRef<number>(Date.now());
  const beastIdleCrySeqRef = useRef<number>(0);
  const tycoonTierRef = useRef<number>(0);
  const [rogueCoinFlipFx, setRogueCoinFlipFx] =
    useState<RogueCoinFlipEvent | null>(null);
  const rogueCoinFlipSeqRef = useRef<number>(0);
  const rogueCoinTimersRef = useRef<number[]>([]);
  const [scholarXpFx, setScholarXpFx] = useState<ScholarXpFxEvent | null>(null);
  const scholarXpSeqRef = useRef<number>(0);
  const [activeTimelineStep, setActiveTimelineStep] =
    useState<SpinTimelineStep | null>(null);
  const [multBurstFx, setMultBurstFx] = useState<ActiveMultBurstFx | null>(null);
  const multBurstSeqRef = useRef<number>(0);
  const [exterminatusBeamFx, setExterminatusBeamFx] = useState<{
    active: boolean;
    seq: number;
    isOmega: boolean;
  }>({ active: false, seq: 0, isOmega: false });
  const exterminatusBeamSeqRef = useRef<number>(0);
  const [sideHarvestChipFx, setSideHarvestChipFx] =
    useState<SideHarvestChipFx | null>(null);
  const sideHarvestChipSeqRef = useRef<number>(0);

  const isWaitingToScore =
    !isSpinning &&
    (activeTimelineStep !== null ||
      spinFxStage === 'silver_bullet_snipe' ||
      spinFxStage === 'knight_colossus_drop' ||
      spinFxStage === 'astra_artillery' ||
      spinFxStage === 'ultra_oath_stamp' ||
      spinFxStage === 'beast_eating' ||
      spinFxStage === 'beast_skill_charge' ||
      spinFxStage === 'beast_skill_resolve' ||
      spinFxStage === 'ultra_oath_reroll' ||
      spinFxStage === 'pre_glow' ||
      spinFxStage === 'morphed' ||
      spinFxStage === 'tyranids_clone_charge' ||
      spinFxStage === 'tyranids_clone_resolve' ||
      spinFxStage === 'orks_dakka' ||
      spinFxStage === 'orks_misfire' ||
      spinFxStage === 'chaos_fx' ||
      spinFxStage === 'six_appear' ||
      spinFxStage === 'six_reverse' ||
      spinFxStage === 'six_coin' ||
      spinFxStage === 'six_damage' ||
      spinFxStage === 'scoring' ||
      spinFxStage === 'necron_gauss' ||
      spinFxStage === 'custodes_radiance' ||
      spinFxStage === 'mult_burst');
  const isSpinBusy =
    isSpinning ||
    isWaitingToScore ||
    isResolvingFatalDamage ||
    pendingDragonEvolution ||
    isPayoffAnimating;

  // Refs for immediate accurate values during async spin resolution & pure state updates
  const roundEarnedRef = useRef(0);
  const sixReversalsThisRoundRef = useRef(0);
  const sixReversalCoinsThisRoundRef = useRef(0);
  const levelRef = useRef(level);
  levelRef.current = level;
  const xpRef = useRef(xp);
  xpRef.current = xp;
  const coinsRef = useRef(coins);
  coinsRef.current = coins;
  const hpRef = useRef(hp);
  hpRef.current = hp;
  const shieldRef = useRef(shield);
  shieldRef.current = shield;
  const maxHpRef = useRef(INITIAL_MAX_HP);
  const maxShieldRef = useRef(Math.max(20, Math.round(INITIAL_MAX_HP * 0.40)));
  const aegisCountRef = useRef(0);
  const bloodfuryCountRef = useRef(0);
  const bossesDefeatedRef = useRef(bossesDefeatedCount);
  bossesDefeatedRef.current = bossesDefeatedCount;
  const shopLockedRef = useRef(shopLocked);
  shopLockedRef.current = shopLocked;

  // UI Overlays & Feedback
  const [encyclopediaTab, setEncyclopediaTab] = useState<EncyclopediaTab | null>(
    null
  );
  const [showAchievements, setShowAchievements] = useState(false);
  const [showRunHistory, setShowRunHistory] = useState(false);
  const [showTrueVictory, setShowTrueVictory] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>(() =>
    loadRunHistory()
  );
  const [savedRun, setSavedRun] = useState<SavedRunSnapshot | null>(() =>
    loadSavedRun()
  );
  const [pinnedShopTraits, setPinnedShopTraits] = useState<TraitId[]>(() =>
    loadPinnedTraits()
  );
  const [lastFinishedRun, setLastFinishedRun] = useState<RunHistoryEntry | null>(
    null
  );
  const [achievementSave, setAchievementSave] = useState<AchievementSaveState>(() =>
    loadAchievementSave()
  );
  const [achievementToastQueue, setAchievementToastQueue] = useState<AchievementDef[]>(
    []
  );
  const achievementSaveRef = useRef<AchievementSaveState>(achievementSave);
  achievementSaveRef.current = achievementSave;
  const enqueuedAchievementIdsRef = useRef<Set<string>>(
    new Set(Object.keys(achievementSave.unlocked))
  );
  const runTookHpDamageRef = useRef(false);
  const runHadUnpaidDebtRef = useRef(false);
  const runConsecutiveUnpaidRef = useRef(0);
  const deadlineSpinsUsedRef = useRef(0);
  const deadlineCoinsEarnedRef = useRef(0);
  const deadlineStatsRef = useRef<DeadlineRunStat[]>([]);
  const runStartedAtRef = useRef<number>(Date.now());
  const runCoinsEarnedRef = useRef(0);
  const runWinningSpinsRef = useRef(0);
  const runDrySpinsRef = useRef(0);
  const runTributeCashoutsRef = useRef(0);
  const runBlackCoinsSpentRef = useRef(0);
  const runRecordedRef = useRef(false);
  const runStartBestDeadlineRef = useRef(bestRun.highestDeadline);
  const runStartBestSpinRef = useRef(bestRun.highestSingleSpin);

  const [muted, setMuted] = useState(() => audioEngine.isMuted());
  const [bgmVolume, setBgmVolume] = useState(() => audioEngine.getBgmVolume());
  const [sfxVolume, setSfxVolume] = useState(() => audioEngine.getSfxVolume());
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const audioMenuRef = useRef<HTMLDivElement | null>(null);
  const [recentToast, setRecentToast] = useState<string | null>(null);
  const [recentToastSeq, setRecentToastSeq] = useState(0);
  const [pulsingTraits, setPulsingTraits] = useState<Partial<Record<TraitId, number>>>({});
  const [traitFxEvents, setTraitFxEvents] = useState<TraitActivationEvent[]>([]);
  const [traitBanner, setTraitBanner] = useState<TraitActivationEvent | null>(null);

  const timersRef = useRef<number[]>([]);
  const prevTraitTiersRef = useRef<Partial<Record<TraitId, number>> | null>(null);
  const traitEventSeqRef = useRef(0);
  const hpDamageSeqRef = useRef(0);
  const hpDamageTimerRef = useRef<number | null>(null);
  const traitPulseTimersRef = useRef<Partial<Record<TraitId, number>>>({});
  const traitBannerTimerRef = useRef<number | null>(null);
  const deityBannerTimerRef = useRef<number | null>(null);
  const traitAudioTimersRef = useRef<number[]>([]);

  const clearTraitEffects = useCallback(() => {
    (Object.values(traitPulseTimersRef.current) as (number | undefined)[]).forEach(
      (id) => {
        if (id !== undefined) window.clearTimeout(id);
      }
    );
    traitPulseTimersRef.current = {};
    traitAudioTimersRef.current.forEach((id) => window.clearTimeout(id));
    traitAudioTimersRef.current = [];
    if (traitBannerTimerRef.current !== null) {
      window.clearTimeout(traitBannerTimerRef.current);
      traitBannerTimerRef.current = null;
    }
    if (deityBannerTimerRef.current !== null) {
      window.clearTimeout(deityBannerTimerRef.current);
      deityBannerTimerRef.current = null;
    }
    setPulsingTraits({});
    setTraitFxEvents([]);
    setTraitBanner(null);
    setDeityAwakenBanner(null);
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    audioEngine.stopReelSpinLoop();
  }, []);

  const clearTributeRevealTimer = useCallback(() => {
    if (tributeRevealTimerRef.current !== null) {
      window.clearTimeout(tributeRevealTimerRef.current);
      tributeRevealTimerRef.current = null;
    }
  }, []);

  const flushPendingTributeReveal = useCallback((): boolean => {
    const pending = pendingTributeRevealRef.current;
    if (!pending) return false;
    clearTributeRevealTimer();
    pendingTributeRevealRef.current = null;
    setPendingTributeChestReveal(pending);
    return true;
  }, [clearTributeRevealTimer]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      clearTributeRevealTimer();
      clearTraitEffects();
      rogueCoinTimersRef.current.forEach((id) => window.clearTimeout(id));
      rogueCoinTimersRef.current = [];
      if (hpDamageTimerRef.current !== null) {
        window.clearTimeout(hpDamageTimerRef.current);
      }
      audioEngine.stopJackpotSfx();
    };
  }, [clearAllTimers, clearTributeRevealTimer, clearTraitEffects]);

  // Attempt immediate BGM playback on entering the game, with seamless first-gesture unlock fallback
  useEffect(() => {
    if (!audioEngine.isMuted()) {
      audioEngine.ensureBgmPlaying();
    }
    const startBgmOnGesture = () => {
      if (!audioEngine.isMuted()) {
        audioEngine.ensureBgmPlaying();
      }
    };
    window.addEventListener('pointerdown', startBgmOnGesture, { passive: true });
    window.addEventListener('keydown', startBgmOnGesture, { passive: true });
    window.addEventListener('touchstart', startBgmOnGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', startBgmOnGesture);
      window.removeEventListener('keydown', startBgmOnGesture);
      window.removeEventListener('touchstart', startBgmOnGesture);
    };
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const recordCareerStats = useCallback(
    (updater: (prev: AchievementCareerStats) => AchievementCareerStats) => {
      const current = achievementSaveRef.current;
      const nextStats = updater(current.stats);
      const candidate: AchievementSaveState = {
        ...current,
        stats: nextStats,
      };
      const evaluated = evaluateAchievementUnlocks(candidate);
      let finalSave = evaluated.nextSave;

      const freshToEnqueue: AchievementDef[] = [];
      for (const ach of evaluated.newlyUnlocked) {
        if (!enqueuedAchievementIdsRef.current.has(ach.id)) {
          enqueuedAchievementIdsRef.current.add(ach.id);
          freshToEnqueue.push(ach);
        }
      }

      if (evaluated.triggeredTrueVictory && !finalSave.trueVictoryCelebrated) {
        finalSave = { ...finalSave, trueVictoryCelebrated: true };
        setShowTrueVictory(true);
      }

      achievementSaveRef.current = finalSave;
      saveAchievementSave(finalSave);
      setAchievementSave(finalSave);

      if (freshToEnqueue.length > 0) {
        setAchievementToastQueue((prev) => [...prev, ...freshToEnqueue]);
      }
    },
    []
  );

  const shiftAchievementToast = useCallback(() => {
    setAchievementToastQueue((prev) => (prev.length > 0 ? prev.slice(1) : prev));
  }, []);

  const triggerShieldBreakFx = useCallback((isKhorne: boolean, skullsGained?: number) => {
    audioEngine.playShieldShatter(isKhorne);
    const nextSeq = (shieldBreakSeqRef.current += 1);
    setShieldBreakFx({
      seq: nextSeq,
      isKhorne,
      skullsGained,
    });
    window.setTimeout(() => {
      setShieldBreakFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
    }, 760);
  }, []);

  const gainShield = useCallback((rawAmount: number, capOverride?: number): number => {
    const add = Math.max(0, Math.round(rawAmount));
    if (add <= 0) return 0;
    // Khorne Cấm Giáp: shatter incoming Shield immediately (no armor allowed)
    if (khorneForbidShieldRef.current) {
      triggerShieldBreakFx(true, 0);
      return 0;
    }
    const cap = capOverride ?? maxShieldRef.current;
    const prev = shieldRef.current;
    const next = Math.min(cap, prev + add);
    const actual = Math.max(0, next - prev);
    shieldRef.current = next;
    setShield(next);
    if (aegisCountRef.current >= 4) {
      setDeityProgress((p) => ({
        ...p,
        aegisShieldGained: p.aegisShieldGained + add,
      }));
    }
    if (actual > 0) {
      audioEngine.playShieldGain();
    }
    return actual;
  }, [triggerShieldBreakFx]);

  const healHp = useCallback(
    (rawAmount: number, capOverride?: number): number => {
      const add = Math.max(0, Math.round(rawAmount));
      if (add <= 0) return 0;
      const cap = capOverride ?? maxHpRef.current;
      const prev = hpRef.current;
      const next = Math.min(cap, prev + add);
      const actual = Math.max(0, next - prev);
      hpRef.current = next;
      setHp(next);
      if (actual > 0) {
        audioEngine.playHeal();
        recordCareerStats((s) => ({
          ...s,
          totalHpHealed: s.totalHpHealed + actual,
          maxHpHeld: Math.max(s.maxHpHeld, next),
        }));
      }
      return actual;
    },
    [recordCareerStats]
  );

  const spendHpDirect = useCallback(
    (
      rawAmount: number,
      label?: string,
      forceTrackBloodfury = false,
      deferVisuals = false,
      bypassPoisonHeal = false
    ): number => {
      const cost = Math.max(0, Math.round(rawAmount));
      if (deferVisuals) lastDeferredPoisonHealRef.current = 0;
      if (cost <= 0) return 0;
      const prev = hpRef.current;
      const next = Math.max(1, prev - cost);
      const actual = Math.max(0, prev - next);
      hpRef.current = next;
      setHp(next);
      if (actual > 0) {
        if (!bypassPoisonHeal && nurglePoisonedHpRef.current) {
          const healed = Math.max(0, Math.min(nurglePoisonHealOnHitRef.current, actual - 1, maxHpRef.current - next));
          if (healed > 0) {
            const regenHp = next + healed;
            hpRef.current = regenHp;
            setHp(regenHp);
            if (deferVisuals) {
              lastDeferredPoisonHealRef.current = healed;
            } else {
              setNurglePoisonHealAmount(healed);
              setNurglePoisonHealSeq((s) => s + 1);
              audioEngine.playNurglePoisonRegen();
            }
          }
        }
        const finalHp = hpRef.current;
        runTookHpDamageRef.current = true;
        recordCareerStats((s) => ({
          ...s,
          totalHpLost: s.totalHpLost + actual,
          survivedAtOneHp: s.survivedAtOneHp || finalHp === 1,
          survivedAtFiveHpOrLess: s.survivedAtFiveHpOrLess || (finalHp >= 1 && finalHp <= 3),
        }));
      }
      if (actual > 0 && (bloodfuryCountRef.current >= 4 || forceTrackBloodfury)) {
        setDeityProgress((p) => ({
          ...p,
          bloodfuryHpLost: p.bloodfuryHpLost + actual,
        }));
      }
      if (actual > 0 && deathwatchStateRef.current.activeQuests.length > 0) {
        const curDw = deathwatchStateRef.current;
        const nextFlags = {
          ...curDw.deadlineFlags,
          hpLostInDeadline: curDw.deadlineFlags.hpLostInDeadline + actual,
        };
        const restr = evaluateDeathwatchRestrictions(
          curDw.activeQuests,
          nextFlags,
          roundsUsedRef.current
        );
        const updatedDw: DeathwatchState = {
          ...curDw,
          deadlineFlags: nextFlags,
          activeQuests: restr.nextActive,
        };
        deathwatchStateRef.current = updatedDw;
        setDeathwatchState(updatedDw);
      }
      if (actual > 0 && !deferVisuals) {
        audioEngine.playBloodPact();
        if (label) {
          hpDamageSeqRef.current += 1;
          const seq = hpDamageSeqRef.current;
          setHpDamageFx({
            seq,
            amount: actual,
            shieldAbsorbed: 0,
            source: 'blood_pact',
            label,
            remainingHp: hpRef.current,
            isLethal: false,
          });
          if (hpDamageTimerRef.current !== null) {
            window.clearTimeout(hpDamageTimerRef.current);
          }
          hpDamageTimerRef.current = window.setTimeout(() => {
            setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
            hpDamageTimerRef.current = null;
          }, 1150);
        }
      }
      return actual;
    },
    [recordCareerStats]
  );

  const playDeferredHpBurnFx = useCallback((actualLoss: number, label: string, poisonHealAmt = 0) => {
    if (actualLoss <= 0) return;
    audioEngine.playBloodPact();
    if (poisonHealAmt > 0 && hpRef.current > 0) {
      setNurglePoisonHealAmount(poisonHealAmt);
      setNurglePoisonHealSeq((s) => s + 1);
      audioEngine.playNurglePoisonRegen();
    }
    hpDamageSeqRef.current += 1;
    const seq = hpDamageSeqRef.current;
    setHpDamageFx({
      seq,
      amount: actualLoss,
      shieldAbsorbed: 0,
      source: 'blood_pact',
      label,
      remainingHp: hpRef.current,
      isLethal: false,
    });
    if (hpDamageTimerRef.current !== null) {
      window.clearTimeout(hpDamageTimerRef.current);
    }
    hpDamageTimerRef.current = window.setTimeout(() => {
      setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
      hpDamageTimerRef.current = null;
    }, 1050);
  }, []);

  const triggerHpDamage = useCallback(
    (
      rawDamageAmount: number,
      source: '666' | 'debt',
      label: string
    ): {
      nextHp: number;
      nextShield: number;
      actualHpLoss: number;
      shieldAbsorbed: number;
      isLethal: boolean;
    } => {
      const safeRaw = Math.max(0, Math.round(rawDamageAmount));
      const prevShield = shieldRef.current;
      const shieldAbsorbed = Math.min(prevShield, safeRaw);
      const actualHpLoss = Math.max(0, safeRaw - shieldAbsorbed);
      const nextShield = prevShield - shieldAbsorbed;
      const prevHp = hpRef.current;
      const nextHp = Math.max(0, prevHp - actualHpLoss);
      const isLethal = nextHp <= 0;

      shieldRef.current = nextShield;
      setShield(nextShield);
      hpRef.current = nextHp;
      setHp(nextHp);
      if (prevShield > 0 && nextShield === 0 && shieldAbsorbed > 0) {
        triggerShieldBreakFx(false);
      }

      if (safeRaw > 0) {
        const fullBlock = actualHpLoss === 0 && shieldAbsorbed > 0;
        if (actualHpLoss > 0) {
          if (!isLethal && nurglePoisonedHpRef.current) {
            const healed = Math.max(0, Math.min(nurglePoisonHealOnHitRef.current, actualHpLoss - 1, maxHpRef.current - nextHp));
            if (healed > 0) {
              const regenHp = nextHp + healed;
              hpRef.current = regenHp;
              setHp(regenHp);
              setNurglePoisonHealAmount(healed);
              setNurglePoisonHealSeq((s) => s + 1);
              audioEngine.playNurglePoisonRegen();
            }
          }
          runTookHpDamageRef.current = true;
        }
        const finalHp = hpRef.current;
        recordCareerStats((s) => ({
          ...s,
          totalHpLost: s.totalHpLost + actualHpLoss,
          totalShieldBlockedFullHits:
            s.totalShieldBlockedFullHits + (fullBlock ? 1 : 0),
          survivedAtOneHp: s.survivedAtOneHp || (!isLethal && finalHp === 1),
          survivedAtFiveHpOrLess:
            s.survivedAtFiveHpOrLess || (!isLethal && finalHp >= 1 && finalHp <= 3),
        }));
      }

      if (actualHpLoss > 0 && bloodfuryCountRef.current >= 4) {
        setDeityProgress((p) => ({
          ...p,
          bloodfuryHpLost: p.bloodfuryHpLost + actualHpLoss,
        }));
      }
      if (actualHpLoss > 0 && deathwatchStateRef.current.activeQuests.length > 0) {
        const curDw = deathwatchStateRef.current;
        const nextFlags = {
          ...curDw.deadlineFlags,
          hpLostInDeadline: curDw.deadlineFlags.hpLostInDeadline + actualHpLoss,
        };
        const restr = evaluateDeathwatchRestrictions(
          curDw.activeQuests,
          nextFlags,
          roundsUsedRef.current
        );
        const updatedDw: DeathwatchState = {
          ...curDw,
          deadlineFlags: nextFlags,
          activeQuests: restr.nextActive,
        };
        deathwatchStateRef.current = updatedDw;
        setDeathwatchState(updatedDw);
      }

      if (shieldAbsorbed >= 2 && tyranidsTierRef.current > 0 && hasTyranidsCarnifexRef.current) {
        const carnifexBiomass = Math.max(
          1,
          Math.round(Math.floor(shieldAbsorbed / 2) * tyranidsBiomassSpeedMultRef.current)
        );
        setChaosState((prev) => ({
          ...prev,
          tyranidsBiomass: (prev.tyranidsBiomass ?? 0) + carnifexBiomass,
        }));
        if (tyranidsCountRef.current >= 4) {
          setDeityProgress((p) => ({
            ...p,
            tyranidsBiomassHarvested: (p.tyranidsBiomassHarvested ?? 0) + carnifexBiomass,
          }));
        }
      }

      if (safeRaw > 0) {
        hpDamageSeqRef.current += 1;
        const seq = hpDamageSeqRef.current;
        setHpDamageFx({
          seq,
          amount: actualHpLoss,
          shieldAbsorbed,
          source,
          label,
          remainingHp: hpRef.current,
          isLethal,
        });

        const isChaosStarSource = source === '666';

        if (actualHpLoss > 0) {
          setShakeMachine(true);
          scheduleTimer(
            () => setShakeMachine(false),
            isChaosStarSource ? (isLethal ? 760 : 620) : isLethal ? 560 : 420
          );
        }

        if (hpDamageTimerRef.current !== null) {
          window.clearTimeout(hpDamageTimerRef.current);
        }
        hpDamageTimerRef.current = window.setTimeout(() => {
          setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
          hpDamageTimerRef.current = null;
        }, isChaosStarSource ? (isLethal ? 2100 : 1750) : isLethal ? 1800 : 1500);

        if (actualHpLoss === 0 && shieldAbsorbed > 0) {
          audioEngine.playShieldBlock();
        } else if (isChaosStarSource) {
          audioEngine.playSixHpDamage(isLethal);
        } else {
          audioEngine.playHpDamage(isLethal);
        }
      }

      return { nextHp: hpRef.current, nextShield, actualHpLoss, shieldAbsorbed, isLethal };
    },
    [scheduleTimer, recordCareerStats, triggerShieldBreakFx]
  );

  const showToast = useCallback((msg: string) => {
    setRecentToast(msg);
    setRecentToastSeq((s) => s + 1);
  }, []);

  const baseDeadlineConfig = useMemo(() => getDeadlineConfig(deadline), [deadline]);
  const deadlineConfig = useMemo(
    () =>
      emergencyCreditUses > 0
        ? {
            ...baseDeadlineConfig,
            debt: Math.round(
              baseDeadlineConfig.debt * (1 + emergencyCreditUses * 0.18)
            ),
          }
        : baseDeadlineConfig,
    [baseDeadlineConfig, emergencyCreditUses]
  );
  const activeBoss = deadlineConfig.boss;
  const currentRoundNumber = roundInProgress
    ? Math.max(1, roundsUsed)
    : Math.min(3, roundsUsed + 1);

  const stats = useMemo(
    () =>
      computeStats({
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
        currentRound: currentRoundNumber,
        unlockedDeities,
        hp,
        shield,
        beastState,
        ambushSuppressDiagToggle,
        chaosState,
        biologisUpgradedAugments,
        deathwatchState,
      }),
    [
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
      currentRoundNumber,
      unlockedDeities,
      hp,
      shield,
      beastState,
      ambushSuppressDiagToggle,
      chaosState,
      biologisUpgradedAugments,
      deathwatchState,
    ]
  );

  // True right after Khorne laughs (spin 7/8): next spin is guaranteed Khorne Axe slam (8/8),
  // which overwrites all 15 cells — block arming a Tribute Spin so it cannot be overwritten.
  const isKhorneAxeNextSpin =
    stats.khorneTier > 0 && chaosState.khorneSpinCounter % 8 === 7;

  const deathwatchWarnings = useMemo(
    () => getDeathwatchActiveWarnings(deathwatchState),
    [deathwatchState]
  );

  dwMetaRef.current = {
    deathwatchTier: stats.deathwatchTier,
    deathwatchCanTier4: stats.deathwatchCanTier4,
    deathwatchPenaltyReduction: stats.deathwatchPenaltyReduction,
    deathwatchPenaltyImmunity: stats.deathwatchPenaltyImmunity,
    deathwatchExtraTicketsByTier: stats.deathwatchExtraTicketsByTier,
    deathwatchSubQuestAvailable: stats.deathwatchSubQuestAvailable,
    hasArtemis: unlockedDeities.includes('deathwatch'),
    hasKraken: ownedCharms.some((c) => c.charmId === 'deathwatch_kraken_rounds'),
    hasSeal: ownedCharms.some((c) => c.charmId === 'deathwatch_fortress_seal'),
  };

  const maxHp = stats.maxHp;
  maxHpRef.current = stats.maxHp;
  maxShieldRef.current = stats.maxShield;
  tycoonTierRef.current = stats.tycoonTier;
  khorneTierRef.current = stats.khorneTier;
  khorneForbidShieldRef.current = stats.khorneForbidShield;
  nurglePoisonedHpRef.current = stats.nurglePoisonedHpActive;
  nurglePoisonHealOnHitRef.current = stats.nurglePoisonHealOnHit;
  tyranidsTierRef.current = stats.tyranidsTier;
  tyranidsBiomassSpeedMultRef.current = stats.tyranidsBiomassSpeedMult;
  tyranidsCountRef.current =
    stats.activeTraits.find((t) => t.trait.id === 'tyranids')?.count ?? 0;
  hasTyranidsCarnifexRef.current = ownedCharms.some(
    (c) => c.charmId === 'tyranids_carnifex_carapace'
  );
  aegisCountRef.current =
    stats.activeTraits.find((t) => t.trait.id === 'aegis')?.count ?? 0;
  bloodfuryCountRef.current =
    stats.activeTraits.find((t) => t.trait.id === 'bloodfury')?.count ?? 0;

  // Clamp HP and Shield immediately if Max HP / Max Shield shrinks (e.g. equipping Khế Ước Khoét Hồn)
  // Also enforce Khorne Cấm Giáp: shatter any existing Shield immediately into Khorne Skulls!
  useEffect(() => {
    if (hpRef.current > stats.maxHp) {
      hpRef.current = stats.maxHp;
      setHp(stats.maxHp);
    }
    if (stats.khorneForbidShield && shieldRef.current > 0) {
      shieldRef.current = 0;
      setShield(0);
      triggerShieldBreakFx(true, 0);
    } else if (shieldRef.current > stats.maxShield) {
      shieldRef.current = stats.maxShield;
      setShield(stats.maxShield);
    }
  }, [stats.maxHp, stats.maxShield, stats.khorneForbidShield, shield, triggerShieldBreakFx]);

  const levelCfg = useMemo(() => getLevelConfig(level), [level]);
  const maxSlots = levelCfg.slots + stats.extraCharmSlots;

  const baseRerollSeed =
    deadline === 1
      ? 6
      : deadline === 2
        ? 14
        : deadline === 3
          ? 24
          : deadline === 4
            ? 42
            : deadline <= 10
              ? Math.max(55, Math.round(deadlineConfig.debt * 0.015))
              : deadline <= 35
                ? Math.round(deadlineConfig.debt * 0.022)
                : deadline <= 47
                  ? Math.round(deadlineConfig.debt * 0.026)
                  : Math.round(deadlineConfig.debt * 0.032);
  const rerollStepRate =
    deadline <= 10
      ? 0.22
      : deadline <= 35
        ? 0.28
        : deadline <= 47
          ? 0.32
          : 0.35;
  const baseRerollCost = Math.max(
    6,
    Math.round(baseRerollSeed * (1 + rerollsThisDeadline * rerollStepRate))
  );
  const rerollCost = Math.max(
    1,
    Math.round(
      baseRerollCost *
        (1 - stats.rerollDiscount) *
        (1 + stats.slaaneshCostPenalty)
    )
  );
  const effectiveCost3Spins = Math.ceil(
    deadlineConfig.cost3Spins * (1 + stats.slaaneshCostPenalty + stats.tyranidsCostPenalty)
  );
  const effectiveCost7Spins = Math.ceil(
    deadlineConfig.cost7Spins * (1 + stats.slaaneshCostPenalty + stats.tyranidsCostPenalty)
  );

  const earlyPayoffTickets = getEarlyPayoffTicketReward(
    roundsUsed,
    stats.extraEarlyPayoffTickets
  );

  const redButtonCharms = useMemo(
    () => ownedCharms.filter((c) => Boolean(CHARM_MAP[c.charmId]?.redButton)),
    [ownedCharms]
  );
  const redButtonReadyCount = useMemo(
    () => redButtonCharms.filter((c) => c.energy > 0).length,
    [redButtonCharms]
  );
  const redButtonDetails = useMemo(
    () =>
      redButtonCharms
        .filter((c) => Boolean(CHARM_MAP[c.charmId]?.redButton))
        .map((c) => {
          const def = CHARM_MAP[c.charmId]!;
          return {
            uid: c.uid,
            name: def.name,
            effectText: def.redButton!.effectText,
            energy: c.energy,
            maxEnergy: getMaxEnergyForCharm(
              c.charmId,
              stats.redButtonBonusCharges
            ),
          };
        }),
    [redButtonCharms, stats.redButtonBonusCharges]
  );

  const updateBestRun = useCallback((patch: Partial<BestRunRecord>) => {
    setBestRun((prev) => {
      const next: BestRunRecord = {
        highestDeadline: Math.max(
          prev.highestDeadline,
          patch.highestDeadline ?? 0
        ),
        highestBossDefeated: Math.max(
          prev.highestBossDefeated,
          patch.highestBossDefeated ?? 0
        ),
        highestSingleSpin: Math.max(
          prev.highestSingleSpin,
          patch.highestSingleSpin ?? 0
        ),
        victories: prev.victories + (patch.victories ?? 0),
      };
      saveBestRun(next);
      return next;
    });
  }, []);

  const addXpWithLevelUp = useCallback(
    (amount: number) => {
      const startLv = levelRef.current;
      if (amount <= 0 || startLv >= MAX_LEVEL) return startLv;
      let curLv = startLv;
      let nextXp = xpRef.current + amount;
      let leveledUp = false;

      while (curLv < MAX_LEVEL) {
        const need = getLevelConfig(curLv).xpToNext;
        if (nextXp >= need) {
          nextXp -= need;
          curLv += 1;
          leveledUp = true;
        } else {
          break;
        }
      }
      if (curLv >= MAX_LEVEL) nextXp = 0;

      levelRef.current = curLv;
      xpRef.current = nextXp;
      setLevel(curLv);
      setXp(nextXp);
      if (leveledUp) {
        audioEngine.playLevelUp();
        showToast(
          startLv < 9 && curLv >= 9
            ? 'Đạt Quân Hàm 9 · Mở khóa Thánh Tích Hoàng Kim (1%).'
            : startLv < 5 && curLv >= 5
              ? 'Đạt Quân Hàm 5 · Mở khóa Thánh Tích Thánh Chế (2%).'
              : startLv < 2 && curLv >= 2
                ? 'Đạt Quân Hàm 2 · Mở khóa Thánh Tích Cổ Vật (10%).'
                : `Đạt Quân Hàm ${curLv}/${MAX_LEVEL} · Thêm ô Thánh Tích & tăng tỉ lệ Thánh Tích hiếm.`
        );
      }
      return curLv;
    },
    [showToast]
  );

  const triggerScholarXpFx = useCallback(
    (kind: 'lightning_10' | 'warp_666') => {
      if (levelRef.current >= MAX_LEVEL) return;
      addXpWithLevelUp(1);
      if (kind === 'lightning_10') {
        audioEngine.playScholarLightning();
      } else {
        audioEngine.playScholarWarpSteal();
      }
      const seq = (scholarXpSeqRef.current += 1);
      setScholarXpFx({ seq, kind, xpGain: 1 });
      window.setTimeout(() => {
        setScholarXpFx((cur) => (cur && cur.seq === seq ? null : cur));
      }, 1300);
    },
    [addXpWithLevelUp]
  );

  const triggerRogueCoinFlip = useCallback(
    (nextDeadlineNum: number) => {
      if (tycoonTierRef.current < 2) return;
      rogueCoinTimersRef.current.forEach((id) => window.clearTimeout(id));
      rogueCoinTimersRef.current = [];

      const isHeads = Math.random() < 0.5;
      const coinsBefore = coinsRef.current;
      const bonusCoins =
        isHeads && coinsBefore > 0 ? Math.max(1, Math.round(coinsBefore * 0.2)) : 0;
      const seq = (rogueCoinFlipSeqRef.current += 1);

      audioEngine.playRogueCoinFlip();
      setRogueCoinFlipFx({
        seq,
        isHeads,
        bonusCoins,
        coinsBefore,
        nextDeadline: nextDeadlineNum,
      });

      const revealTimer = window.setTimeout(() => {
        audioEngine.playRogueCoinResult(isHeads);
        if (isHeads) {
          recordCareerStats((s) => ({
            ...s,
            totalTycoonCoinHeads: (s.totalTycoonCoinHeads ?? 0) + 1,
          }));
        }
        if (isHeads && bonusCoins > 0) {
          setCoins((c) => c + bonusCoins);
          coinsRef.current += bonusCoins;
          runCoinsEarnedRef.current += bonusCoins;
          showToast(
            `Thương Đoàn Rogue · Mặt NGỬA! Nhận ngay +20% ngân quỹ (+${formatMoney(bonusCoins)} Φ)!`
          );
        } else if (isHeads) {
          showToast('Thương Đoàn Rogue · Mặt NGỬA (+20% nhưng kho hiện có 0 Φ).');
        } else {
          showToast('Thương Đoàn Rogue · Mặt XẤP — không nhận thêm Throne đầu chiến dịch.');
        }
      }, 920);

      const hideTimer = window.setTimeout(() => {
        setRogueCoinFlipFx((cur) => (cur && cur.seq === seq ? null : cur));
      }, 2650);

      rogueCoinTimersRef.current = [revealTimer, hideTimer];
    },
    [showToast, recordCareerStats]
  );

  const completeDeathwatchQuests = useCallback(
    (
      completedQuests: DeathwatchQuestInstance[],
      baseState: DeathwatchState,
      completedInRound: number
    ): {
      nextState: DeathwatchState;
      toastText: string | null;
      shieldPerDeadlineGain: number;
    } => {
      if (completedQuests.length === 0) {
        return { nextState: baseState, toastText: null, shieldPerDeadlineGain: 0 };
      }
      const meta = dwMetaRef.current;
      let nextPerm = {
        ...baseState.permBonuses,
        symbolValueAdds: { ...baseState.permBonuses.symbolValueAdds },
      };
      let totalImmediateTickets = 0;
      let totalImmediateXp = 0;
      let totalImmediateMaxHp = 0;
      let tempFinalBonusAdd = 0;
      let highTierCompleted = 0;
      let highestTier: 1 | 2 | 3 | 4 = 1;
      const summaries: string[] = [];

      for (const q of completedQuests) {
        const scalable =
          q.reward.kind !== 'extra_slot' &&
          q.reward.kind !== 'extra_spin' &&
          q.reward.kind !== 'red_charge' &&
          q.reward.kind !== 'tickets_now';
        const artemisMult = meta.hasArtemis && q.tier >= 3 && scalable ? 2.0 : 1.0;
        const sealMult = meta.hasSeal && completedInRound === 1 && scalable ? 1.3 : 1.0;
        const rewardScale = artemisMult * sealMult;
        const applied = applyQuestReward(nextPerm, q.reward, rewardScale);
        nextPerm = applied.nextPermBonuses;
        totalImmediateTickets +=
          applied.immediateTickets + (meta.deathwatchExtraTicketsByTier[q.tier - 1] ?? 0);
        if (meta.hasKraken && (q.tier === 1 || q.tier === 2)) {
          totalImmediateTickets += 1;
          totalImmediateXp += 1;
        }
        totalImmediateMaxHp += applied.immediateMaxHpGain;
        if (meta.deathwatchTier >= 3) {
          tempFinalBonusAdd += 0.15;
          if (meta.deathwatchTier >= 5 && q.tier >= 3) {
            tempFinalBonusAdd += 0.10;
          }
        }
        if (q.tier >= 3) {
          highTierCompleted += 1;
        }
        if (q.tier > highestTier) highestTier = q.tier;
        summaries.push(`${q.name} (${applied.summary})`);
      }

      const shieldPerDeadlineGain = Math.max(
        0,
        nextPerm.shieldPerDeadline - baseState.permBonuses.shieldPerDeadline
      );

      let subQuestOffered = baseState.subQuestOffered;
      const activeIds = new Set(baseState.activeQuests.map((q) => q.questId));
      const hasRemainingOffer = baseState.offeredQuests.some((o) => !activeIds.has(o.questId));
      let newlyUnlockedSubQuest = false;
      if (
        meta.deathwatchSubQuestAvailable &&
        completedInRound === 1 &&
        !subQuestOffered &&
        baseState.activeQuests.length < 2 &&
        hasRemainingOffer
      ) {
        subQuestOffered = true;
        newlyUnlockedSubQuest = true;
      }

      const nextState: DeathwatchState = {
        ...baseState,
        permBonuses: nextPerm,
        completedCount: baseState.completedCount + completedQuests.length,
        completedHighTierCount: baseState.completedHighTierCount + highTierCompleted,
        tempFinalBonus: Math.round((baseState.tempFinalBonus + tempFinalBonusAdd) * 100) / 100,
        subQuestOffered,
      };
      deathwatchStateRef.current = nextState;
      setDeathwatchState(nextState);

      if (totalImmediateTickets > 0) {
        setTickets((t) => t + totalImmediateTickets);
      }
      if (totalImmediateXp > 0) {
        addXpWithLevelUp(totalImmediateXp);
      }
      if (totalImmediateMaxHp > 0) {
        const nextHp = Math.min(
          maxHpRef.current + totalImmediateMaxHp,
          hpRef.current + totalImmediateMaxHp
        );
        hpRef.current = nextHp;
        setHp(nextHp);
      }

      setDeityProgress((p) => ({
        ...p,
        deathwatchQuestsDone: (p.deathwatchQuestsDone ?? 0) + completedQuests.length,
        deathwatchHighTierDone: (p.deathwatchHighTierDone ?? 0) + highTierCompleted,
      }));

      audioEngine.playDeathwatchComplete(highestTier);
      const extras = [
        totalImmediateTickets > 0 ? `+${totalImmediateTickets} Lệnh Ấn` : null,
        totalImmediateXp > 0 ? `+${totalImmediateXp} XP` : null,
        tempFinalBonusAdd > 0 ? `+${Math.round(tempFinalBonusAdd * 100)}% cuối CD này` : null,
        newlyUnlockedSubQuest ? 'Mở khóa Nhiệm Vụ Phụ Đợt 1!' : null,
      ]
        .filter(Boolean)
        .join(' · ');
      const toastText = `★ HOÀN THÀNH THÁNH LỆNH: ${summaries.join('; ')}${extras ? ` · ${extras}` : ''}.`;
      return { nextState, toastText, shieldPerDeadlineGain };
    },
    [addXpWithLevelUp]
  );

  const applyDeathwatchFailurePenalties = useCallback(
    (
      failedQuests: DeathwatchQuestInstance[]
    ): { totalPenalty: number; shieldAbsorbed: number; actualHpLoss: number } => {
      if (failedQuests.length === 0) {
        return { totalPenalty: 0, shieldAbsorbed: 0, actualHpLoss: 0 };
      }
      const meta = dwMetaRef.current;
      let totalPenalty = 0;
      for (const q of failedQuests) {
        totalPenalty += getQuestPenaltyHp(
          q.tier,
          meta.deathwatchTier,
          meta.deathwatchPenaltyReduction,
          meta.deathwatchPenaltyImmunity
        );
      }
      if (totalPenalty <= 0) {
        return { totalPenalty: 0, shieldAbsorbed: 0, actualHpLoss: 0 };
      }

      const prevShield = shieldRef.current;
      const shieldAbsorbed = Math.min(prevShield, totalPenalty);
      const remainingAfterShield = Math.max(0, totalPenalty - shieldAbsorbed);
      const nextShield = prevShield - shieldAbsorbed;

      const prevHp = hpRef.current;
      // Non-lethal discipline penalty: ALWAYS clamped to min 1 HP!
      const nextHp = Math.max(1, prevHp - remainingAfterShield);
      const actualHpLoss = Math.max(0, prevHp - nextHp);

      shieldRef.current = nextShield;
      setShield(nextShield);
      hpRef.current = nextHp;
      setHp(nextHp);

      if (prevShield > 0 && nextShield === 0 && shieldAbsorbed > 0) {
        triggerShieldBreakFx(false);
      }

      if (actualHpLoss > 0) {
        runTookHpDamageRef.current = true;
        recordCareerStats((s) => ({
          ...s,
          totalHpLost: s.totalHpLost + actualHpLoss,
          survivedAtOneHp: s.survivedAtOneHp || nextHp === 1,
          survivedAtFiveHpOrLess: s.survivedAtFiveHpOrLess || (nextHp >= 1 && nextHp <= 3),
        }));
      }

      hpDamageSeqRef.current += 1;
      const seq = hpDamageSeqRef.current;
      setHpDamageFx({
        seq,
        amount: actualHpLoss,
        shieldAbsorbed,
        source: 'debt',
        label: `Phạt kỷ luật Biệt Đội Tử Vệ (-${totalPenalty} SL)`,
        remainingHp: nextHp,
        isLethal: false,
      });
      if (hpDamageTimerRef.current !== null) {
        window.clearTimeout(hpDamageTimerRef.current);
      }
      hpDamageTimerRef.current = window.setTimeout(() => {
        setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
        hpDamageTimerRef.current = null;
      }, 1450);

      audioEngine.playDeathwatchFail();
      return { totalPenalty, shieldAbsorbed, actualHpLoss };
    },
    [triggerShieldBreakFx, recordCareerStats]
  );

  const mutateDeathwatchFlags = useCallback(
    (
      updater: (flags: DeathwatchState['deadlineFlags']) => DeathwatchState['deadlineFlags'],
      overrideRoundsUsed?: number
    ) => {
      const cur = deathwatchStateRef.current;
      if (cur.activeQuests.length === 0) return;
      const nextFlags = updater(cur.deadlineFlags);
      const restr = evaluateDeathwatchRestrictions(
        cur.activeQuests,
        nextFlags,
        overrideRoundsUsed ?? roundsUsedRef.current
      );
      const nextState: DeathwatchState = {
        ...cur,
        deadlineFlags: nextFlags,
        activeQuests: restr.nextActive,
      };
      deathwatchStateRef.current = nextState;
      setDeathwatchState(nextState);
      if (restr.newlyFailed.length > 0) {
        audioEngine.playDeathwatchFail();
        showToast(
          `Vi phạm kỷ luật Thánh Lệnh: "${restr.newlyFailed[0].name}" thất bại (phạt trừ SL cuối Chiến Dịch).`
        );
      }
    },
    [showToast]
  );

  const handleSelectDeathwatchQuests = useCallback(
    (uids: string[]) => {
      const cur = deathwatchStateRef.current;
      const uidSet = new Set(uids);
      const chosen = cur.offeredQuests.filter((q) => uidSet.has(q.uid));
      if (chosen.length === 0) return;

      const isSubPick = cur.subQuestOffered && !cur.subQuestClaimed && cur.activeQuests.length > 0;
      const maxAllow = isSubPick ? 1 : Math.max(1, stats.deathwatchMaxActive);
      const trimmed = chosen.slice(0, maxAllow);

      const nextState: DeathwatchState = isSubPick
        ? {
            ...cur,
            activeQuests: [...cur.activeQuests, trimmed[0]],
            subQuestClaimed: true,
          }
        : {
            ...cur,
            activeQuests: trimmed,
          };
      deathwatchStateRef.current = nextState;
      setDeathwatchState(nextState);
      setShowDeathwatchModal(false);
      audioEngine.playBuy();
      showToast(
        isSubPick
          ? `Đã nhận Nhiệm Vụ Phụ: ${trimmed[0].name}.`
          : `Đã nhận Thánh Lệnh: ${trimmed.map((q) => q.name).join(' & ')}.`
      );
    },
    [stats.deathwatchMaxActive, showToast]
  );

  const handleRerollDeathwatchOffers = useCallback(() => {
    const cur = deathwatchStateRef.current;
    if (roundsUsed > 0 || roundInProgress || cur.activeQuests.length > 0) {
      return;
    }
    const edictCharm = ownedCharms.find(
      (c) => c.charmId === 'deathwatch_inquisitor_edict' && c.energy > 0
    );
    const useEdict = cur.rerollsLeft <= 0 && Boolean(edictCharm) && !stats.redButtonSealed;
    if (cur.rerollsLeft <= 0 && !useEdict) {
      return;
    }
    const rolled = rollDeathwatchOffers({
      deadline,
      roundsUsed: 0,
      fourHorsemenActive: stats.fourHorsemenActive,
      activeBoss,
      hasRedButtonCharm: ownedCharms.some((c) => Boolean(CHARM_MAP[c.charmId]?.redButton)),
      redButtonSealed: stats.redButtonSealed,
      sixShieldLocked: roundBuffs.blockAllSixesThisRound || contrabandWeapons.silverBulletsActive,
      contrabandBossBreaker: contrabandWeapons.bossBreakerActive,
      hp: hpRef.current,
      canTier4: stats.deathwatchCanTier4,
      permBonuses: cur.permBonuses,
      recentQuestIds: cur.recentQuestIds,
      excludeQuestIds: cur.offeredQuests.map((o) => o.questId),
    });
    if (useEdict && edictCharm) {
      setOwnedCharms((prev) =>
        prev.map((oc) =>
          oc.uid === edictCharm.uid ? { ...oc, energy: Math.max(0, oc.energy - 1) } : oc
        )
      );
    }
    const nextState: DeathwatchState = {
      ...cur,
      offeredQuests: rolled.offers,
      recentQuestIds: rolled.nextRecentIds,
      rerollsLeft: useEdict ? cur.rerollsLeft : Math.max(0, cur.rerollsLeft - 1),
      deadlineRolledFor: deadline,
    };
    deathwatchStateRef.current = nextState;
    setDeathwatchState(nextState);
    audioEngine.playBuy();
    showToast(
      useEdict
        ? 'Dụ Lệnh Thẩm Phán: Đã đổi lại miễn phí 4 Thánh Lệnh mới!'
        : 'Hội Đồng Thánh Lệnh: Đã đổi lại 4 Thánh Lệnh mới.'
    );
  }, [
    roundsUsed,
    roundInProgress,
    deadline,
    stats.fourHorsemenActive,
    stats.redButtonSealed,
    stats.deathwatchCanTier4,
    activeBoss,
    ownedCharms,
    roundBuffs.blockAllSixesThisRound,
    contrabandWeapons.silverBulletsActive,
    contrabandWeapons.bossBreakerActive,
    showToast,
  ]);

  // Auto-roll 4 Deathwatch quest offers at the start of any deadline (before Round 1) when Deathwatch (2)+ is active
  useEffect(() => {
    if (
      phase !== 'PLAYING' ||
      stats.deathwatchTier < 1 ||
      roundsUsed > 0 ||
      roundInProgress ||
      deathwatchState.deadlineRolledFor === deadline
    ) {
      return;
    }
    const cur = deathwatchStateRef.current;
    const rolled = rollDeathwatchOffers({
      deadline,
      roundsUsed: 0,
      fourHorsemenActive: stats.fourHorsemenActive,
      activeBoss,
      hasRedButtonCharm: ownedCharms.some((c) => Boolean(CHARM_MAP[c.charmId]?.redButton)),
      redButtonSealed: stats.redButtonSealed,
      sixShieldLocked: roundBuffs.blockAllSixesThisRound || contrabandWeapons.silverBulletsActive,
      contrabandBossBreaker: contrabandWeapons.bossBreakerActive,
      hp: hpRef.current,
      canTier4: stats.deathwatchCanTier4,
      permBonuses: cur.permBonuses,
      recentQuestIds: cur.recentQuestIds,
    });
    const nextState: DeathwatchState = {
      ...cur,
      offeredQuests: rolled.offers,
      recentQuestIds: rolled.nextRecentIds,
      rerollsLeft: stats.deathwatchTier >= 2 ? 1 : 0,
      deadlineRolledFor: deadline,
    };
    deathwatchStateRef.current = nextState;
    setDeathwatchState(nextState);
  }, [
    phase,
    stats.deathwatchTier,
    stats.deathwatchCanTier4,
    stats.fourHorsemenActive,
    stats.redButtonSealed,
    roundsUsed,
    roundInProgress,
    deadline,
    deathwatchState.deadlineRolledFor,
    activeBoss,
    ownedCharms,
    roundBuffs.blockAllSixesThisRound,
    contrabandWeapons.silverBulletsActive,
    contrabandWeapons.bossBreakerActive,
  ]);

  const resetRunStates = useCallback(() => {
    clearAllTimers();
    clearTraitEffects();
    if (hpDamageTimerRef.current !== null) {
      window.clearTimeout(hpDamageTimerRef.current);
      hpDamageTimerRef.current = null;
    }
    audioEngine.stopJackpotSfx();
    prevTraitTiersRef.current = null;
    setCoins(28);
    setTickets(5);
    setHp(INITIAL_MAX_HP);
    hpRef.current = INITIAL_MAX_HP;
    setShield(0);
    shieldRef.current = 0;
    setHpDamageFx(null);
    setIsResolvingFatalDamage(false);
    isPayoffAnimatingRef.current = false;
    setIsPayoffAnimating(false);
    setBossKillSealFx(null);
    setTicketFlightFx(null);
    setRedButtonIgnitionFx(null);
    setBrokenLockedFx({ seq: 0, cells: [] });
    setShieldBreakFx(null);
    setShopRollHighlight({ seq: 0, uids: [] });
    setGameOverDetails(null);
    setBossesDefeatedCount(0);
    bossesDefeatedRef.current = 0;
    levelRef.current = 1;
    xpRef.current = 0;
    setLevel(1);
    setXp(0);
    setDeadline(1);
    setRoundsUsed(0);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    setGrid(createInitialGrid());
    setLockedCells([]);
    setIsSpinning(false);
    setSettledCols(5);
    setLastResult(null);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);
    setOwnedCharms([]);
    setShopSlots(rollShop(1, []));
    setShopLocked(false);
    setRerollsThisDeadline(0);
    setAugmentIds([]);
    setAugmentChoices([]);
    setAugmentRerolled([false, false, false]);
    setAugmentRerollsLeft([1, 1, 1]);
    setBiologisUpgradedAugments([]);
    setPendingUpgradedAugmentSlot(null);
    setPendingUpgradedAugmentBonus(null);
    rogueCoinTimersRef.current.forEach((id) => window.clearTimeout(id));
    rogueCoinTimersRef.current = [];
    setRogueCoinFlipFx(null);
    setScholarXpFx(null);
    setPendingNextDeadline(null);
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setEmergencyCreditUses(0);
    setLastDeadlineWasEarly(false);
    setDrySpinStreak(0);
    setAmbushSuppressDiagToggle(false);
    setSixSeenTotal(0);
    setSixBlockedTotal(0);
    setSixSixSixCount(0);
    setTotalSpins(0);
    setHighestSingleSpin(0);
    setJackpotsHit(0);
    setTributePoints(0);
    setTributeStreak(0);
    setTributeBonusSymMult(0);
    setTributeBonusPatMult(0);
    setTributeBonusSlots(0);
    setTributeClaimedThisDeadline(false);
    setArmedTributeSpin(null);
    clearTributeRevealTimer();
    pendingTributeRevealRef.current = null;
    setPendingTributeChestReveal(null);
    setActiveSpinTribute(null);
    setBlackCoins(0);
    setBlackMarketBuffs(createEmptyBlackMarketBuffs());
    setContrabandWeapons(createEmptyContrabandWeapons());
    setShowTributeModal(false);
    setShowBlackMarket(false);
    setShowSixUnlockNotice(false);
    setBlessedSymbol('clover');
    setDeityProgress(createEmptyDeityProgress());
    setUnlockedDeities([]);
    setFeaturedDeity(null);
    setDeitySurgeSeq(0);
    setDeityEmergeKey('none');
    setDeityAwakenBanner(null);
    setPinnedDeityId(null);
    setBeastState(createEmptyBeastState());
    setChaosState(createEmptyChaosState());
    const emptyDw = createEmptyDeathwatchState();
    deathwatchStateRef.current = emptyDw;
    setDeathwatchState(emptyDw);
    setShowDeathwatchModal(false);
    setFrozenCells([]);
    setEatenCellsDisplay([]);
    setPendingDragonEvolution(false);
    setBeastChompFx({ seq: 0, xp: 0, accentHex: '#A3E635' });
    setBeastFlightFx(null);
    setBeastSkillFx(null);
    setSilverBulletFx(null);
    setTyranidsCloneFx(null);
    setOrksFx(null);
    setKnightColossusBlock(null);
    setKnightColossusFx(null);
    setChaosFx(null);
    setKhorneAxeJackpotVisual(false);
    setNurgleSpreadFx(null);
    setActiveTimelineStep(null);
    setMultBurstFx(null);
    setExterminatusBeamFx({ active: false, seq: 0, isOmega: false });
    setSideHarvestChipFx(null);
    setEncyclopediaTab(null);
    setShowAchievements(false);
    setShowRunHistory(false);
    setShowTrueVictory(false);
    setShowResetConfirm(false);
    setLastFinishedRun(null);
    runTookHpDamageRef.current = false;
    runHadUnpaidDebtRef.current = false;
    runConsecutiveUnpaidRef.current = 0;
    deadlineSpinsUsedRef.current = 0;
    deadlineCoinsEarnedRef.current = 0;
    deadlineStatsRef.current = [];
    runStartedAtRef.current = Date.now();
    runCoinsEarnedRef.current = 0;
    runWinningSpinsRef.current = 0;
    runDrySpinsRef.current = 0;
    runTributeCashoutsRef.current = 0;
    runBlackCoinsSpentRef.current = 0;
    runRecordedRef.current = false;
  }, [clearAllTimers, clearTributeRevealTimer, clearTraitEffects]);

  const startNewGame = useCallback(() => {
    clearSavedRun();
    setSavedRun(null);
    runStartBestDeadlineRef.current = bestRun.highestDeadline;
    runStartBestSpinRef.current = bestRun.highestSingleSpin;
    resetRunStates();
    recordCareerStats((s) => ({
      ...s,
      totalRunsStarted: s.totalRunsStarted + 1,
      maxDeadlineReached: Math.max(s.maxDeadlineReached, 1),
    }));
    setRecentToast(null);
    setPhase('PLAYING');
    audioEngine.ensureBgmPlaying();
    audioEngine.playBuy();
  }, [resetRunStates, recordCareerStats, bestRun.highestDeadline, bestRun.highestSingleSpin]);

  const resumeSavedRun = useCallback(() => {
    const snap = loadSavedRun();
    if (!snap) {
      setSavedRun(null);
      return;
    }
    clearAllTimers();
    clearTraitEffects();
    setCoins(snap.coins);
    coinsRef.current = snap.coins;
    setTickets(snap.tickets);
    setHp(snap.hp);
    hpRef.current = snap.hp;
    setShield(snap.shield);
    shieldRef.current = snap.shield;
    levelRef.current = snap.level;
    xpRef.current = snap.xp;
    setLevel(snap.level);
    setXp(snap.xp);
    setDeadline(snap.deadline);
    setBossesDefeatedCount(snap.bossesDefeatedCount);
    bossesDefeatedRef.current = snap.bossesDefeatedCount;
    setGameOverDetails(null);
    setIsResolvingFatalDamage(false);
    isPayoffAnimatingRef.current = false;
    setIsPayoffAnimating(false);
    setRoundsUsed(snap.roundsUsed);
    setRoundInProgress(snap.roundInProgress);
    setSpinsLeft(snap.spinsLeft);
    setRoundEarnedCoins(snap.roundEarnedCoins);
    roundEarnedRef.current = snap.roundEarnedCoins;
    setGrid(snap.grid);
    setLockedCells(snap.lockedCells ?? []);
    setIsSpinning(false);
    setSettledCols(5);
    setLastResult(null);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);
    setKhorneAxeJackpotVisual(false);
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    const validOwnedCharms = (snap.ownedCharms ?? []).filter((c) => Boolean(CHARM_MAP[c.charmId]));
    setOwnedCharms(validOwnedCharms);
    setShopSlots(snap.shopSlots ?? rollShop(snap.level, validOwnedCharms));
    setShopLocked(Boolean(snap.shopLocked));
    setRerollsThisDeadline(snap.rerollsThisDeadline ?? 0);
    setAugmentIds((snap.augmentIds ?? []).filter((id) => Boolean(AUGMENT_MAP[id])));
    setAugmentChoices((snap.augmentChoices ?? []).filter((c) => Boolean(AUGMENT_MAP[c.id])));
    setAugmentRerolled(snap.augmentRerolled ?? [false, false, false]);
    setAugmentRerollsLeft(
      snap.augmentRerollsLeft ??
        (snap.augmentRerolled ?? [false, false, false]).map((used) =>
          used ? 0 : 1
        )
    );
    setBiologisUpgradedAugments(snap.biologisUpgradedAugments ?? []);
    setPendingUpgradedAugmentSlot(snap.pendingUpgradedAugmentSlot ?? null);
    setPendingUpgradedAugmentBonus(snap.pendingUpgradedAugmentBonus ?? null);
    setPendingNextDeadline(snap.pendingNextDeadline ?? null);
    setRoundBuffs({
      ...createEmptyRoundBuffs(),
      ...(snap.roundBuffs ?? {}),
    });
    setRedButtonUsedThisRound(Boolean(snap.redButtonUsedThisRound));
    setEmergencyCreditUses(snap.emergencyCreditUses ?? 0);
    setLastDeadlineWasEarly(Boolean(snap.lastDeadlineWasEarly));
    setDrySpinStreak(snap.drySpinStreak ?? 0);
    setSixSeenTotal(snap.sixSeenTotal ?? 0);
    setSixBlockedTotal(snap.sixBlockedTotal ?? 0);
    setSixSixSixCount(snap.sixSixSixCount ?? 0);
    setTotalSpins(snap.totalSpins ?? 0);
    setHighestSingleSpin(snap.highestSingleSpin ?? 0);
    setJackpotsHit(snap.jackpotsHit ?? 0);
    setTributePoints(snap.tributePoints ?? 0);
    setTributeStreak(snap.tributeStreak ?? 0);
    setTributeBonusSymMult(snap.tributeBonusSymMult ?? 0);
    setTributeBonusPatMult(snap.tributeBonusPatMult ?? 0);
    setTributeBonusSlots(snap.tributeBonusSlots ?? 0);
    setTributeClaimedThisDeadline(Boolean(snap.tributeClaimedThisDeadline));
    setArmedTributeSpin(snap.armedTributeSpin ?? null);
    clearTributeRevealTimer();
    pendingTributeRevealRef.current = null;
    setPendingTributeChestReveal(snap.pendingTributeChestReveal ?? null);
    setActiveSpinTribute(
      snap.pendingTributeChestReveal
        ? {
            cells: snap.pendingTributeChestReveal.chestCells,
            tierIndex: snap.pendingTributeChestReveal.tierIndex,
            accentHex: snap.pendingTributeChestReveal.accentHex,
          }
        : null
    );
    setBlackCoins(snap.blackCoins ?? 0);
    setBlackMarketBuffs({
      ...createEmptyBlackMarketBuffs(),
      ...(snap.blackMarketBuffs ?? {}),
      traitBonusCounts: snap.blackMarketBuffs?.traitBonusCounts ?? {},
    });
    setContrabandWeapons({
      ...createEmptyContrabandWeapons(),
      ...(snap.contrabandWeapons ?? {}),
    });
    setBlessedSymbol(snap.blessedSymbol ?? 'clover');
    setDeityProgress({
      ...createEmptyDeityProgress(),
      ...(snap.deityProgress ?? {}),
    });
    setUnlockedDeities(snap.unlockedDeities ?? []);
    setFeaturedDeity(snap.featuredDeity ?? null);
    setPinnedDeityId(snap.pinnedDeityId ?? null);
    setAmbushSuppressDiagToggle(Boolean(snap.ambushSuppressDiagToggle));
    setBeastState({
      ...createEmptyBeastState(),
      ...(snap.beastState ?? {}),
    });
    setChaosState({
      ...createEmptyChaosState(),
      ...(snap.chaosState ?? {}),
    });
    const restoredDw = normalizeDeathwatchState(snap.deathwatchState);
    deathwatchStateRef.current = restoredDw;
    setDeathwatchState(restoredDw);
    setShowDeathwatchModal(false);
    setFrozenCells(snap.frozenCells ?? []);
    setEatenCellsDisplay([]);
    setPendingDragonEvolution(false);
    setBeastFlightFx(null);
    setBeastSkillFx(null);
    setSilverBulletFx(null);
    setTyranidsCloneFx(null);
    setOrksFx(null);
    setKnightColossusBlock(null);
    setKnightColossusFx(null);
    setChaosFx(null);
    setKhorneAxeJackpotVisual(false);
    setNurgleSpreadFx(null);
    setActiveTimelineStep(null);
    setMultBurstFx(null);
    setExterminatusBeamFx({ active: false, seq: 0, isOmega: false });
    setSideHarvestChipFx(null);
    setLastFinishedRun(null);

    runStartedAtRef.current = snap.runStartedAt || Date.now();
    runCoinsEarnedRef.current = snap.runCoinsEarned ?? 0;
    runWinningSpinsRef.current = snap.runWinningSpins ?? 0;
    runDrySpinsRef.current = snap.runDrySpins ?? 0;
    runTributeCashoutsRef.current = snap.runTributeCashouts ?? 0;
    runBlackCoinsSpentRef.current = snap.runBlackCoinsSpent ?? 0;
    runTookHpDamageRef.current = Boolean(snap.runTookHpDamage);
    runHadUnpaidDebtRef.current = Boolean(snap.runHadUnpaidDebt);
    runConsecutiveUnpaidRef.current = snap.runConsecutiveUnpaid ?? 0;
    deadlineSpinsUsedRef.current = snap.deadlineSpinsUsed ?? 0;
    deadlineCoinsEarnedRef.current = snap.deadlineCoinsEarned ?? 0;
    deadlineStatsRef.current = Array.isArray(snap.deadlineStats)
      ? snap.deadlineStats
      : [];
    runRecordedRef.current = false;
    runStartBestDeadlineRef.current = bestRun.highestDeadline;
    runStartBestSpinRef.current = bestRun.highestSingleSpin;

    setRecentToast(`Đã khôi phục chiến dịch tại Chiến Dịch ${snap.deadline} (QH.${snap.level}).`);
    setPhase(snap.phase);
    audioEngine.ensureBgmPlaying();
    audioEngine.playBuy();
  }, [clearAllTimers, clearTributeRevealTimer, clearTraitEffects, bestRun.highestDeadline, bestRun.highestSingleSpin]);

  const handleTogglePinShopTrait = useCallback((traitId: TraitId) => {
    setPinnedShopTraits((prev) => {
      const next = prev.includes(traitId)
        ? prev.filter((id) => id !== traitId)
        : [...prev, traitId];
      savePinnedTraits(next);
      return next;
    });
  }, []);

  const handleResetAllProgress = useCallback(() => {
    resetRunStates();
    clearSavedRun();
    setSavedRun(null);
    setRunHistory(clearRunHistory());
    setPinnedShopTraits([]);
    savePinnedTraits([]);
    const emptySave = clearAchievementSave();
    achievementSaveRef.current = emptySave;
    enqueuedAchievementIdsRef.current = new Set();
    setAchievementSave(emptySave);
    setAchievementToastQueue([]);
    setBestRun(clearBestRun());
    setRecentToast(null);
    setPhase('TITLE_MENU');
    audioEngine.playBuy();
  }, [resetRunStates]);

  const enterDeadline = useCallback(
    (
      nextDeadlineNum: number,
      currentOwned: OwnedCharm[],
      currentLv: number,
      deadlineShieldGrant = 0,
      shieldCapOverride?: number,
      triggerRogueCoinFlipOnEnter = false
    ) => {
      const nextCfg = getDeadlineConfig(nextDeadlineNum);
      setDeadline(nextDeadlineNum);
      setRoundsUsed(0);
      setRoundInProgress(false);
      setSpinsLeft(0);
      setRoundEarnedCoins(0);
      roundEarnedRef.current = 0;
      sixReversalsThisRoundRef.current = 0;
      sixReversalCoinsThisRoundRef.current = 0;
      setKhorneAxeJackpotVisual(false);
      setLockedCells([]);
      setLastResult(null);
      setActiveSpinTribute(null);
      setSpinFxStage('idle');
      setActivePreEffectIndex(-1);
      setHighlightedMatchIndex(-1);
      setRoundBuffs(createEmptyRoundBuffs());
      setRedButtonUsedThisRound(false);
      setContrabandWeapons(createEmptyContrabandWeapons());
      setEmergencyCreditUses(0);
      setRerollsThisDeadline(0);
      setTributeClaimedThisDeadline(false);
      setPendingNextDeadline(null);
      setFrozenCells([]);
      setEatenCellsDisplay([]);
      setBeastState((prev) =>
        prev.tidalPool !== 0 || prev.tidalStacks !== 0
          ? { ...prev, tidalPool: 0, tidalStacks: 0 }
          : prev
      );
      setChaosState((prev) => ({
        ...prev,
        blightedCells: [],
        roundSpinsCompleted: 0,
        slaaneshDeadlineRerolls: 0,
        tzeentchRearrangeUsedThisRound: false,
        tzeentchRearrangeArmed: false,
        orksDakkaCells: [],
        tyranidsLeviathanRoundBonus: 0,
        tyranidsNornExtraClones: 0,
      }));
      const prevDw = deathwatchStateRef.current;
      const resetDwForDeadline: DeathwatchState = {
        ...prevDw,
        offeredQuests: [],
        activeQuests: [],
        rerollsLeft: 0,
        tempFinalBonus: 0,
        subQuestOffered: false,
        subQuestClaimed: false,
        deadlineRolledFor: 0,
        deadlineFlags: createEmptyDeathwatchDeadlineFlags(),
      };
      deathwatchStateRef.current = resetDwForDeadline;
      setDeathwatchState(resetDwForDeadline);
      setShowDeathwatchModal(false);
      deadlineSpinsUsedRef.current = 0;
      deadlineCoinsEarnedRef.current = 0;

      // Carried-over Shield decays by 50% when entering a new Deadline BEFORE new deadline Shield is granted
      const nextShieldCap = shieldCapOverride ?? maxShieldRef.current;
      if (shieldRef.current > 0) {
        const decayedShield = Math.min(
          nextShieldCap,
          Math.floor(shieldRef.current * 0.5)
        );
        shieldRef.current = decayedShield;
        setShield(decayedShield);
      }
      if (deadlineShieldGrant > 0) {
        gainShield(deadlineShieldGrant, nextShieldCap);
      }

      if (!shopLockedRef.current) {
        setShopSlots(rollShop(currentLv, currentOwned));
      }
      setShopLocked(false);

      updateBestRun({ highestDeadline: nextDeadlineNum });
      const bossId = nextCfg.boss?.id;
      recordCareerStats((s) => ({
        ...s,
        maxDeadlineReached: Math.max(s.maxDeadlineReached, nextDeadlineNum),
        encounteredBossIds:
          bossId && !s.encounteredBossIds.includes(bossId)
            ? [...s.encounteredBossIds, bossId]
            : s.encounteredBossIds,
      }));

      if (nextDeadlineNum === 10) {
        setShowSixUnlockNotice(true);
      }

      if (nextCfg.boss) {
        audioEngine.playBossWarning();
        setPhase('BOSS_INTRO');
      } else {
        setPhase('PLAYING');
      }

      if (triggerRogueCoinFlipOnEnter && tycoonTierRef.current >= 2) {
        triggerRogueCoinFlip(nextDeadlineNum);
      }
    },
    [gainShield, updateBestRun, recordCareerStats, triggerRogueCoinFlip]
  );

  // Start a Round (3 spins +2T, 7 spins +1T, or Emergency Credit: 5 spins +0T)
  const handleStartRound = useCallback(
    (baseSpins: 3 | 5 | 7, emergency: boolean = false) => {
      if (isSpinBusy || roundInProgress || roundsUsed >= 3) return;
      if (flushPendingTributeReveal()) return;
      const effectiveBaseSpins = emergency ? 5 : baseSpins;
      const fee = emergency
        ? 0
        : effectiveBaseSpins === 3
          ? effectiveCost3Spins
          : effectiveCost7Spins;
      if (!emergency && coins < fee) return;

      const ticketGrant = emergency ? 0 : effectiveBaseSpins === 3 ? 2 : 1;
      const totalRoundSpins = effectiveBaseSpins + stats.bonusSpinsPerRound;

      setCoins((c) => c - fee);
      if (ticketGrant > 0) {
        setTickets((t) => t + ticketGrant);
      }
      setRoundsUsed((r) => r + 1);
      setSpinsLeft(totalRoundSpins);
      setRoundEarnedCoins(0);
      roundEarnedRef.current = 0;
      sixReversalsThisRoundRef.current = 0;
      sixReversalCoinsThisRoundRef.current = 0;
      setKhorneAxeJackpotVisual(false);
      setRoundInProgress(true);
      setRedButtonUsedThisRound(false);
      if (emergency) {
        setEmergencyCreditUses((n) => n + 1);
      }
      setLastResult(null);
      setSpinFxStage('idle');
      setActivePreEffectIndex(-1);
      setHighlightedMatchIndex(-1);
      setLockedCells([]);
      setFrozenCells([]);
      setEatenCellsDisplay([]);
      setBeastState((prev) =>
        prev.tidalPool !== 0 || prev.tidalStacks !== 0
          ? { ...prev, tidalPool: 0, tidalStacks: 0 }
          : prev
      );
      const hasMortarion = unlockedDeities.includes('nurgle');
      const hasNurgleCenser = ownedCharms.some((c) => c.charmId === 'nurgle_censer');
      const hasSonicAmp = ownedCharms.some((c) => c.charmId === 'slaanesh_sonic_amp');
      const initialBlighted = hasMortarion
        ? [
            { row: 1, col: 1, stacks: 3 },
            { row: 1, col: 2, stacks: hasNurgleCenser ? 4 : 3 },
            { row: 1, col: 3, stacks: 3 },
          ]
        : hasNurgleCenser
          ? [{ row: 1, col: 2, stacks: 2 }]
          : [];
      setChaosState((prev) => ({
        ...prev,
        blightedCells: initialBlighted,
        roundSpinsCompleted: 0,
        tzeentchRearrangeUsedThisRound: false,
        tzeentchRearrangeArmed: false,
        orksDakkaCells: [],
        tyranidsLeviathanRoundBonus: 0,
        tyranidsNornExtraClones: 0,
        slaaneshEcstasy: hasSonicAmp
          ? Math.max(prev.slaaneshEcstasy, 1)
          : prev.slaaneshEcstasy,
      }));
      audioEngine.playBuy();
      if (deathwatchStateRef.current.activeQuests.length > 0) {
        const nextRoundNum = roundsUsed + 1;
        const resetInRound = resetDeathwatchInRoundCounters(deathwatchStateRef.current);
        const nextFlags = {
          ...resetInRound.deadlineFlags,
          usedPack7:
            resetInRound.deadlineFlags.usedPack7 || (!emergency && effectiveBaseSpins === 7),
          usedEmergency: resetInRound.deadlineFlags.usedEmergency || emergency,
          enteredRound3BelowHalfDebt:
            resetInRound.deadlineFlags.enteredRound3BelowHalfDebt ||
            (nextRoundNum === 3 && coins < deadlineConfig.debt * 0.5),
        };
        const restr = evaluateDeathwatchRestrictions(
          resetInRound.activeQuests,
          nextFlags,
          nextRoundNum
        );
        const updatedDw: DeathwatchState = {
          ...resetInRound,
          deadlineFlags: nextFlags,
          activeQuests: restr.nextActive,
        };
        deathwatchStateRef.current = updatedDw;
        setDeathwatchState(updatedDw);
      }
      showToast(
        emergency
          ? `Quân Nhu Khẩn Cấp: ${totalRoundSpins} lượt (0 Lệnh Ấn · +18% Cống nạp Chiến Dịch này).`
          : `Bắt đầu Đợt ${roundsUsed + 1}/3: ${totalRoundSpins} lượt quay · +${ticketGrant} Lệnh Ấn.`
      );
    },
    [
      isSpinBusy,
      roundInProgress,
      roundsUsed,
      effectiveCost3Spins,
      effectiveCost7Spins,
      coins,
      deadlineConfig.debt,
      stats.bonusSpinsPerRound,
      unlockedDeities,
      ownedCharms,
      showToast,
      flushPendingTributeReveal,
    ]
  );

  const handleToggleWarpRearrange = useCallback(() => {
    if (
      isSpinBusy ||
      !roundInProgress ||
      !stats.tzeentchCanRearrange ||
      chaosState.tzeentchRearrangeUsedThisRound
    ) {
      return;
    }
    setChaosState((prev) => ({
      ...prev,
      tzeentchRearrangeArmed: !prev.tzeentchRearrangeArmed,
    }));
    audioEngine.playBuy();
  }, [
    isSpinBusy,
    roundInProgress,
    stats.tzeentchCanRearrange,
    chaosState.tzeentchRearrangeUsedThisRound,
  ]);

  const handleTriggerOrksWaaagh = useCallback(() => {
    if (
      isSpinBusy ||
      !roundInProgress ||
      stats.orksTier <= 0 ||
      (chaosState.orksWaaagh ?? 0) < 12
    ) {
      return;
    }
    const freeSpins = stats.orksTier >= 5 ? 2 : 1;
    const duration = Math.max(2, stats.orksWaaaghDuration);
    const hasFreebooterz = ownedCharms.some((c) => c.charmId === 'orks_freebooterz_teef');
    const hasStompa = ownedCharms.some((c) => c.charmId === 'orks_stompa');
    const orksCount = stats.activeTraits.find((t) => t.trait.id === 'orks')?.count ?? 0;

    setChaosState((prev) => ({
      ...prev,
      orksWaaagh: 0,
      orksWaaaghTurnsLeft: (prev.orksWaaaghTurnsLeft ?? 0) + duration,
      orksWaaaghActivations: (prev.orksWaaaghActivations ?? 0) + 1,
    }));
    setSpinsLeft((s) => s + freeSpins);
    if (hasFreebooterz) {
      setBlackCoins((b) => b + 1);
    }
    if (hasStompa) {
      healHp(6);
    }
    if (orksCount >= 4) {
      setDeityProgress((prev) => ({
        ...prev,
        orksWaaaghCount: (prev.orksWaaaghCount ?? 0) + 1,
      }));
    }
    recordCareerStats((s) => ({
      ...s,
      totalOrksWaaaghActivations: (s.totalOrksWaaaghActivations ?? 0) + 1,
    }));
    const waaaghSeq = (orksFxSeqRef.current += 1);
    setOrksFx({
      seq: waaaghSeq,
      kind: 'waaagh',
      waaaghDuration: duration,
      freeSpins,
    });
    setShakeMachine(true);
    audioEngine.playOrksWaaagh();
    scheduleTimer(() => {
      setShakeMachine(false);
    }, isTurboMode ? 180 : 480);
    scheduleTimer(() => {
      setOrksFx((prev) => (prev && prev.seq === waaaghSeq ? null : prev));
    }, isTurboMode ? 280 : fastMode ? 813 : 1220);
    const extras = [
      `+${freeSpins} lượt miễn phí`,
      `x2 DAKKA`,
      `×${stats.orksWaaaghMult.toFixed(2)} thưởng`,
      hasFreebooterz ? '+1 Lệnh Đen' : null,
      hasStompa ? '+6 SL Stompa' : null,
    ].filter(Boolean);
    showToast(`WAAAGH!!! Cơn Bão Orks (${duration} lượt): ${extras.join(' · ')}!`);
  }, [
    isSpinBusy,
    roundInProgress,
    stats.orksTier,
    stats.orksWaaaghDuration,
    stats.orksWaaaghMult,
    stats.activeTraits,
    chaosState.orksWaaagh,
    ownedCharms,
    healHp,
    fastMode,
    isTurboMode,
    scheduleTimer,
    recordCareerStats,
    showToast,
  ]);

  // Spin Execution
  const handleSpin = useCallback(() => {
    if (isSpinBusy || !roundInProgress || spinsLeft <= 0 || pendingDragonEvolution) return;
    if (flushPendingTributeReveal()) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setIsSpinning(true);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setSettledCols(0);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);
    setBeastFlightFx(null);
    setBeastSkillFx(null);
    setSilverBulletFx(null);
    setTyranidsCloneFx(null);
    setOrksFx(null);
    setKnightColossusBlock(null);
    setKnightColossusFx(null);
    setChaosFx(null);
    setNurgleSpreadFx(null);
    setKhorneAxeJackpotVisual(false);
    setActiveTimelineStep(null);
    setMultBurstFx(null);
    setExterminatusBeamFx((prev) => (prev.active ? { ...prev, active: false } : prev));

    const nextSpinsRemaining = spinsLeft - 1;
    setSpinsLeft(nextSpinsRemaining);
    setTotalSpins((n) => n + 1);
    deadlineSpinsUsedRef.current += 1;

    const activeFrozenMap = new Map<string, SymbolId>();
    for (const fc of frozenCells) {
      activeFrozenMap.set(`${fc.row}-${fc.col}`, fc.symbolId);
    }

    const activeTribute = isKhorneAxeNextSpin ? null : armedTributeSpin;
    if (activeTribute) {
      setArmedTributeSpin(null);
    }

    const {
      grid: finalGrid,
      lockedCells: finalLocks,
      sixesBlockedCount,
      purifiedSixCells,
      blockedSixCells,
    } = generateSpinGrid(
      stats,
      activeBoss,
      currentRoundNumber,
      frozenCells,
      Boolean(activeTribute)
    );

    const tributeCells = activeTribute
      ? rollTributeChestCells(stats.luck, finalLocks, frozenCells)
      : [];
    const tributeReveal = activeTribute
      ? buildTributeChestReveal(activeTribute, tributeCells, deadlineConfig.debt)
      : null;

    setActiveSpinTribute(
      activeTribute
        ? {
            cells: tributeCells,
            tierIndex: activeTribute.tierIndex,
            accentHex: activeTribute.accentHex,
          }
        : null
    );

    const result = evaluateSpin(
      finalGrid,
      finalLocks,
      sixesBlockedCount,
      stats,
      activeBoss,
      currentRoundNumber,
      jackpotsHit,
      drySpinStreak,
      coinsRef.current,
      deadlineConfig.debt,
      purifiedSixCells,
      beastState,
      nextSpinsRemaining,
      frozenCells,
      chaosState,
      ownedCharms.map((c) => c.charmId),
      roundBuffs.orksShokkPending,
      roundBuffs.knightForcedNextDrop,
      blockedSixCells,
      tributeCells,
      activeTribute?.tierIndex
    );
    const preGrid = result.preTransformGrid ?? result.grid;
    const settledGrid = result.grid;

    if (
      roundBuffs.nextSpinLuckBonus > 0 ||
      roundBuffs.orksShokkPending ||
      (roundBuffs.knightForcedNextDrop && !result.knightForcedPreserved)
    ) {
      setRoundBuffs((prev) => ({
        ...prev,
        nextSpinLuckBonus: 0,
        orksShokkPending: false,
        knightForcedNextDrop: result.knightForcedPreserved
          ? prev.knightForcedNextDrop
          : false,
      }));
    }

    audioEngine.playLeverPull();
    audioEngine.startReelSpinLoop(isTurboMode ? 'turbo' : fastMode ? 'fast' : 'normal');

    // Isolate 65ms symbol-blur shuffles inside SlotMachine's grid so only 5 column stops update App state!
    const colDelay = isTurboMode ? 22 : fastMode ? 110 : 165;
    const preSpinTime = isTurboMode ? 35 : fastMode ? 227 : 340;

    setGrid(
      preGrid.map((rowArr, r) =>
        rowArr.map((sym, cIdx) => activeFrozenMap.get(`${r}-${cIdx}`) ?? sym)
      )
    );
    setLockedCells([]);
    setEatenCellsDisplay([]);

    for (let col = 0; col < 5; col++) {
      scheduleTimer(() => {
        setSettledCols(col + 1);
        audioEngine.playReelStop(col);
        if (col < 4) {
          audioEngine.updateReelSpinRemaining(4 - col);
        } else {
          audioEngine.stopReelSpinLoop();
        }
      }, preSpinTime + col * colDelay);
    }

    const startCoinsBeforeSpin = coinsRef.current;
    const settleTotalMs =
      preSpinTime + 4 * colDelay + (isTurboMode ? 45 : fastMode ? 143 : colDelay + 50);
    scheduleTimer(() => {
      audioEngine.stopReelSpinLoop();
      setIsSpinning(false);
      // Initial Boss locks & lock-shatters are now driven sequentially in Act 1 of result.timeline!
      if (!result.initialLockedCells || result.initialLockedCells.length === 0) {
        setLockedCells(result.lockedCells);
      }

      // Update global 6 counters
      if (result.sixCount > 0) {
        setSixSeenTotal((s) => s + result.sixCount);
      }
      if (result.sixesBlockedCount > 0) {
        setSixBlockedTotal((b) => b + result.sixesBlockedCount);
      }

      // Apply round-persistent Deity buffs (Sylvanis fruit boost & Chronos rewind Pattern Mult)
      if (result.sylvanisFruitBoostTriggered || (result.chronosPatternMultGain ?? 0) > 0) {
        setRoundBuffs((prev) => ({
          ...prev,
          sylvanisFruitValueBonus:
            prev.sylvanisFruitValueBonus + (result.sylvanisFruitBoostTriggered ? 1 : 0),
          chronosPatternMultBonus:
            Math.round(
              (prev.chronosPatternMultBonus + (result.chronosPatternMultGain ?? 0)) * 100
            ) / 100,
        }));
      }

      // Track Ultra-Hard Deity Quest Progress for this spin
      const traitCountById = (tid: TraitId): number =>
        stats.activeTraits.find((t) => t.trait.id === tid)?.count ?? 0;
      const nonBonusMatches = result.matches.filter((m) => !m.isJackpotBonus);
      const fruitHits = nonBonusMatches.filter(
        (m) => m.symbolId === 'lemon' || m.symbolId === 'cherry' || m.symbolId === 'clover'
      ).length;
      const treasureHits = nonBonusMatches.filter(
        (m) =>
          m.symbolId === 'bell' ||
          m.symbolId === 'diamond' ||
          m.symbolId === 'chest' ||
          m.symbolId === 'seven'
      ).length;
      const grandHits = nonBonusMatches.filter(
        (m) =>
          m.patternId === 'cross' ||
          m.patternId === 'wings' ||
          m.patternId === 'eye' ||
          m.patternId === 'frame' ||
          m.patternId === 'jackpot'
      ).length;
      const blessedHits = nonBonusMatches.filter(
        (m) => m.symbolId === stats.blessedSymbol
      ).length;
      const fortuneCritHit =
        result.matches.length > 0 && (result.fortuneMultiplier ?? 0) > 1 ? 1 : 0;
      const clockworkSpinHit = traitCountById('clockwork') >= 4 ? 1 : 0;
      const cursedTaxedWinHit =
        traitCountById('cursed') >= 4 &&
        result.matches.length > 0 &&
        (result.taxDeducted > 0 || stats.spinTaxRate > 0)
          ? 1
          : 0;
      const hexSixesAdd = traitCountById('hex666') >= 4 ? result.sixCount : 0;
      const ambushStreakNow =
        traitCountById('ambush') >= 4 && result.matches.length > 0 ? drySpinStreak : 0;
      const ambushBurstAdd = ambushStreakNow;
      const activeTraitCountNow = stats.activeTraits.filter(
        (t) => t.activeTierIndex >= 0
      ).length;
      const harmonyWinAdd =
        traitCountById('harmony') >= 4 &&
        result.matches.length > 0 &&
        activeTraitCountNow >= 4
          ? 1
          : 0;
      const tributePtsAdd =
        traitCountById('tribute') >= 4 ? result.tributePointsGained : 0;
      const doomsdayConvAdd =
        traitCountById('doomsday_dice') >= 3
          ? (result.doomsdayConvertedCells?.length ?? 0)
          : 0;
      const exorcistPurgedAdd =
        traitCountById('exorcist') >= 1 ? result.sixesBlockedCount : 0;
      const archfiendReversedAdd =
        traitCountById('archfiend') >= 1 && result.triggered666 && result.reversed666
          ? 1
          : 0;
      const horsemenLHits = nonBonusMatches.filter((m) =>
        isLShapePattern(m.patternId)
      ).length;
      const horsemenLAdd =
        traitCountById('four_horsemen') >= 2 ? horsemenLHits : 0;
      const beastXpAdd =
        traitCountById('beast_tamer') >= 1
          ? (result.beastEvent?.xpGained ?? 0)
          : 0;
      const nurgleBlightedAdd =
        traitCountById('nurgle') >= 4
          ? (result.nurgleBlightedActivatedCount ?? 0)
          : 0;
      const slaaneshEcstasyAdd =
        traitCountById('slaanesh') >= 4
          ? (result.matches.length > 0 ? 1 : 0) + (result.slaaneshEncoreCount ?? 0)
          : 0;
      const orksDakkaAdd =
        traitCountById('orks') >= 4
          ? (result.orksDakkaShotsFired ?? 0)
          : 0;
      const tyranidsBiomassAdd =
        traitCountById('tyranids') >= 4
          ? (result.tyranidsBiomassGained ?? 0)
          : 0;
      const knightsColossusAdd =
        traitCountById('knights') >= 4
          ? (result.colossusPatternHits ?? 0)
          : 0;

      // Commit updated 4 Chaos Gods + Orks + Tyranids state from spin evaluation
      if (result.nextChaosState) {
        setChaosState(result.nextChaosState);
      }

      // Keep frozenCellsUsed visible through scoring; new/reinforced Ice Stasis reveals ONLY after Cơ Long Hư Không breathes ice!
      const beastEv = result.beastEvent;
      setFrozenCells(result.frozenCellsUsed ?? []);
      setEatenCellsDisplay([]);
      if (!(beastEv && beastEv.eatenCells.length > 0)) {
        if (result.nextBeastState) {
          setBeastState(result.nextBeastState);
        }
        if (beastEv?.justEvolved) {
          audioEngine.playBeastEvolve();
        }
      }

      if (
        (traitCountById('orchard') >= 4 && fruitHits > 0) ||
        (traitCountById('gilded') >= 4 && treasureHits > 0) ||
        (traitCountById('geometer') >= 4 && grandHits > 0) ||
        (traitCountById('fortune') >= 4 && fortuneCritHit > 0) ||
        clockworkSpinHit > 0 ||
        cursedTaxedWinHit > 0 ||
        hexSixesAdd > 0 ||
        ambushStreakNow > 0 ||
        harmonyWinAdd > 0 ||
        tributePtsAdd > 0 ||
        (traitCountById('blessed') >= 4 && blessedHits > 0) ||
        doomsdayConvAdd > 0 ||
        horsemenLAdd > 0 ||
        exorcistPurgedAdd > 0 ||
        archfiendReversedAdd > 0 ||
        beastXpAdd > 0 ||
        nurgleBlightedAdd > 0 ||
        slaaneshEcstasyAdd > 0 ||
        orksDakkaAdd > 0 ||
        tyranidsBiomassAdd > 0 ||
        knightsColossusAdd > 0
      ) {
        setDeityProgress((prev) => ({
          ...prev,
          fruitPatternsHit:
            prev.fruitPatternsHit + (traitCountById('orchard') >= 4 ? fruitHits : 0),
          treasurePatternsHit:
            prev.treasurePatternsHit + (traitCountById('gilded') >= 4 ? treasureHits : 0),
          grandPatternsHit:
            prev.grandPatternsHit + (traitCountById('geometer') >= 4 ? grandHits : 0),
          fortuneCritsHit:
            prev.fortuneCritsHit + (traitCountById('fortune') >= 4 ? fortuneCritHit : 0),
          clockworkSpins: prev.clockworkSpins + clockworkSpinHit,
          cursedTaxedWins: prev.cursedTaxedWins + cursedTaxedWinHit,
          hexSixesSeen: prev.hexSixesSeen + hexSixesAdd,
          maxAmbushBurstStreak: Math.max(prev.maxAmbushBurstStreak, ambushStreakNow),
          ambushDryBurstsConsumed: prev.ambushDryBurstsConsumed + ambushBurstAdd,
          harmonyWinningSpins: prev.harmonyWinningSpins + harmonyWinAdd,
          tributePointsEarned: prev.tributePointsEarned + tributePtsAdd,
          blessedPatternsHit:
            prev.blessedPatternsHit + (traitCountById('blessed') >= 4 ? blessedHits : 0),
          doomsdayCellsConverted: prev.doomsdayCellsConverted + doomsdayConvAdd,
          horsemenLPatternsHit: prev.horsemenLPatternsHit + horsemenLAdd,
          exorcistSixesPurged: prev.exorcistSixesPurged + exorcistPurgedAdd,
          archfiend666Reversed: prev.archfiend666Reversed + archfiendReversedAdd,
          beastXpGained: prev.beastXpGained + beastXpAdd,
          nurgleBlightedHits: (prev.nurgleBlightedHits ?? 0) + nurgleBlightedAdd,
          slaaneshEcstasyTotal: (prev.slaaneshEcstasyTotal ?? 0) + slaaneshEcstasyAdd,
          orksDakkaFired: (prev.orksDakkaFired ?? 0) + orksDakkaAdd,
          tyranidsBiomassHarvested: (prev.tyranidsBiomassHarvested ?? 0) + tyranidsBiomassAdd,
          knightsColossusHits: (prev.knightsColossusHits ?? 0) + knightsColossusAdd,
        }));
      }

      // Update dynamic stacking charms (Prism Shard, Harvest Scythe, Daemon Bell, Hex Pact Scroll, Sigil Amplifier)
      const hitFruit = fruitHits > 0;
      const hitMultiPattern = nonBonusMatches.length >= 2;
      if (hitFruit || hitMultiPattern || result.sixCount > 0 || result.triggered666) {
        setOwnedCharms((prev) =>
          prev.map((oc) => {
            if (oc.charmId === 'prism_shard' && hitMultiPattern) {
              return { ...oc, stacks: oc.stacks + 1 };
            }
            if (oc.charmId === 'harvest_scythe' && hitFruit) {
              return { ...oc, stacks: oc.stacks + 1 };
            }
            if (oc.charmId === 'daemon_bell' && result.sixCount > 0) {
              return { ...oc, stacks: oc.stacks + result.sixCount };
            }
            if (oc.charmId === 'sigil_amplifier' && result.sixCount > 0) {
              return { ...oc, stacks: oc.stacks + result.sixCount };
            }
            if (oc.charmId === 'hex_pact_scroll' && result.triggered666) {
              return { ...oc, stacks: oc.stacks + 1 };
            }
            return oc;
          })
        );
      }

      // First credit regular pattern + six bonus payout from this spin
      const roundEarnedBeforeSpin = roundEarnedRef.current;
      let spinNetDelta = result.netPayout;
      let updatedRoundEarned = roundEarnedBeforeSpin + result.netPayout;
      let sixSixSixCoinDelta: number | undefined;

      // Apply Deity / Beast / Spin Shield & Heal BEFORE evaluating 6-6-6 lethality
      if ((result.shieldGained ?? 0) > 0) {
        gainShield(result.shieldGained ?? 0);
      }
      if ((result.hpHealed ?? 0) > 0) {
        healHp(result.hpHealed ?? 0);
      }
      if ((result.khorneHpHealed ?? 0) > 0) {
        healHp(result.khorneHpHealed!);
      }
      // Viêm Ngục Long burns 2 HP per Số 6 eaten (non-lethal direct HP burn, visuals deferred to fire_scorch resolve!)
      let deferredFireBurnLoss = 0;
      let deferredFirePoisonHeal = 0;
      const deferredFireBurnLabel =
        (beastEv?.fireHpBurned ?? 0) > 0
          ? `Cơ Long Hỏa Ngục thiêu -${beastEv!.fireHpBurned} Sinh Lực (hấp thụ Ngôi Sao → Aquila)`
          : '';
      if ((beastEv?.fireHpBurned ?? 0) > 0) {
        deferredFireBurnLoss = spendHpDirect(
          beastEv!.fireHpBurned,
          deferredFireBurnLabel,
          false,
          true
        );
        deferredFirePoisonHeal = lastDeferredPoisonHealRef.current;
      }
      // Khorne Spin 7 coin drain (-10% currently owned Throne)
      if ((result.khorneCoinDrain ?? 0) > 0) {
        spinNetDelta -= result.khorneCoinDrain!;
      }
      // Khorne Spin 8 non-lethal Axe Slam HP cost (deferred FX to impact beat, bypasses Nurgle regen!)
      let deferredKhorneAxeLoss = 0;
      const deferredKhorneAxeLabel =
        (result.khorneHpLost ?? 0) > 0
          ? `Cơn Thịnh Nộ Khorne chém -${result.khorneHpLost} Sinh Lực!`
          : '';
      if ((result.khorneHpLost ?? 0) > 0) {
        deferredKhorneAxeLoss = spendHpDirect(
          result.khorneHpLost!,
          deferredKhorneAxeLabel,
          false,
          true,
          true
        );
      }

      // Handle 6-6-6 Strike economy & HP atomically (audio/shake/damage FX fire on scoring beat!)
      let sixSixSixToast: string | null = null;
      let sixSixSixWipeAmount = 0;
      const effective666Dmg = result.sixHpDamage ?? 0;
      const is666HpDamage = result.triggered666 && effective666Dmg > 0;
      const projected666HpLoss = Math.max(0, effective666Dmg - shieldRef.current);
      const willBeFatal666 =
        is666HpDamage && hpRef.current - projected666HpLoss <= 0;

      if (willBeFatal666) {
        setIsResolvingFatalDamage(true);
      }

      if (result.triggered666) {
        setSixSixSixCount((n) => n + 1);

        if (result.reversed666) {
          const hasArchfiend = stats.activeTraits.some(
            (t) => t.trait.id === 'archfiend' && t.activeTierIndex >= 0
          );
          const hasLuciferDeity = unlockedDeities.includes('archfiend');
          const hasFateReversal = augmentIds.includes('prismatic_fate_reversal');
          const bonusRate = hasLuciferDeity
            ? 1.15
            : hasFateReversal
              ? 0.95
              : hasArchfiend
                ? 0.80
                : 0.65;
          const reversalIdx = sixReversalsThisRoundRef.current;
          const diminishingFactor =
            reversalIdx === 0 ? 1.0 : reversalIdx === 1 ? 0.5 : 0.25;
          const nonReversalRoundEarned = Math.max(
            0,
            updatedRoundEarned - sixReversalCoinsThisRoundRef.current
          );
          const maxReversalCap = Math.round(
            deadlineConfig.debt * (hasLuciferDeity ? 0.16 : 0.12)
          );
          const minReversalFloor = Math.round(
            deadlineConfig.debt * (hasLuciferDeity ? 0.05 : 0.03)
          );
          const baseReversalGain = Math.min(
            maxReversalCap,
            Math.max(minReversalFloor, Math.round(nonReversalRoundEarned * bonusRate))
          );
          const reversalGain = Math.round(baseReversalGain * diminishingFactor);
          sixReversalsThisRoundRef.current = reversalIdx + 1;
          sixReversalCoinsThisRoundRef.current += reversalGain;
          sixSixSixCoinDelta = reversalGain;
          spinNetDelta += reversalGain;
          updatedRoundEarned += reversalGain;
          if (result.sixBonusTickets > 0) {
            setTickets((t) => t + result.sixBonusTickets);
          }
          const dimNote =
            diminishingFactor < 1
              ? ` (${Math.round(diminishingFactor * 100)}% lần ${reversalIdx + 1})`
              : '';
          const reducedPct = Math.round((stats.sixReversedDamageReduction || 0.5) * 100);
          const archfiendDmgNote =
            effective666Dmg > 0
              ? `Chịu ${effective666Dmg} sát thương (giảm ${reducedPct}%)`
              : 'Miễn sát thương Sinh Lực';
          sixSixSixToast = `${hasLuciferDeity ? 'HORUS LUPERCAL ' : ''}THANH TẨY 3 NGÔI SAO${dimNote} · ${archfiendDmgNote} & nhận ngay +${formatMoney(reversalGain)} Φ · +${result.sixBonusTickets} Lệnh Ấn.`;
        } else if ((result.nurgleMortarion666Burst ?? 0) > 0) {
          // Mortarion intercepts 6-6-6 -> converts 3 center cells to Stack-7 Blighted Cells & awards Plague Burst (zero wipe, zero HP damage!)
          const burst = result.nurgleMortarion666Burst!;
          sixSixSixCoinDelta = burst;
          spinNetDelta += burst;
          updatedRoundEarned += burst;
          sixSixSixToast = `MORTARION DỊCH HẠCH 3 NGÔI SAO! Chuyển 3 ô giữa thành Dịch Hạch Tầng 7 & bùng nổ +${formatMoney(burst)} Φ (miễn trừ mất Throne/SL).`;
        } else {
          // Plasma Drake's Tidal Pool release is 100% IMMUNE to 6-6-6 coin wipe!
          const immuneTidalRelease = beastEv?.tidalPoolReleased ?? 0;
          const wipeableRoundCoins = Math.max(
            0,
            updatedRoundEarned - immuneTidalRelease
          );
          const wipeAmount = Math.round(
            wipeableRoundCoins * result.sixLossPercent
          );
          sixSixSixWipeAmount = wipeAmount;
          sixSixSixCoinDelta = -wipeAmount;
          spinNetDelta -= wipeAmount;
          updatedRoundEarned = Math.max(0, updatedRoundEarned - wipeAmount);
          sixSixSixToast =
            wipeAmount > 0
              ? `3 Ngôi Sao! Mất ${effective666Dmg} sát thương & mất ${formatMoney(wipeAmount)} Φ vừa quay trong đợt này.`
              : `3 Ngôi Sao! Chịu ${effective666Dmg} sát thương (lá chắn đã giữ toàn bộ Throne đợt này).`;
        }
      }

      setLastResult(
        sixSixSixCoinDelta !== undefined
          ? { ...result, sixSixSixCoinDelta }
          : result
      );

      roundEarnedRef.current = updatedRoundEarned;
      setRoundEarnedCoins(updatedRoundEarned);

      // Evaluate Deathwatch active quests on spin result
      let dwSpinCompleteToast: string | null = null;
      if (deathwatchStateRef.current.activeQuests.length > 0) {
        const dwEval = evaluateDeathwatchSpin(deathwatchStateRef.current, {
          result,
          deadline,
          debt: deadlineConfig.debt,
          roundsUsed: currentRoundNumber,
          roundEarnedCoinsAfter: updatedRoundEarned,
          isBossDeadline: Boolean(activeBoss),
        });
        deathwatchStateRef.current = dwEval.nextState;
        setDeathwatchState(dwEval.nextState);
        if (dwEval.newlyCompleted.length > 0) {
          const completedRes = completeDeathwatchQuests(
            dwEval.newlyCompleted,
            dwEval.nextState,
            currentRoundNumber
          );
          dwSpinCompleteToast = completedRes.toastText;
        }
      }

      const projectedCoinsAfterSpin = Math.max(0, coinsRef.current + spinNetDelta);
      if (spinNetDelta !== 0) {
        setCoins((prev) => Math.max(0, prev + spinNetDelta));
      }

      if (result.bonusTickets > 0) {
        setTickets((prev) => prev + result.bonusTickets);
      }
      if (result.tributePointsGained > 0) {
        setTributePoints((prev) => prev + result.tributePointsGained);
      }
      if (result.blackCoinsGained > 0) {
        setBlackCoins((prev) => prev + result.blackCoinsGained);
      }
      const extraSpinRefunds =
        (result.ambushFreeSpinRefunded ? 1 : 0) +
        (result.deityFreeSpinRefunded ? 1 : 0) +
        (result.khorneFreeSpinRefunded ? 1 : 0);
      if (extraSpinRefunds > 0 && !willBeFatal666) {
        setSpinsLeft((s) => s + extraSpinRefunds);
      }

      if (spinNetDelta > highestSingleSpin) {
        setHighestSingleSpin(spinNetDelta);
        updateBestRun({ highestSingleSpin: spinNetDelta });
      }

      // Ambush dry-spin streak tracking (always updated, with optional streak retention after burst!)
      if (result.matches.length === 0 || result.ambushCountsAsDrySpin) {
        setDrySpinStreak((s) => s + 1);
      } else {
        if (stats.ambushKeepStreakRatio > 0) {
          setDrySpinStreak((s) => Math.floor(s * stats.ambushKeepStreakRatio));
        } else {
          setDrySpinStreak(0);
        }
      }

      // Precompute end-of-round rewards/interest outside startScoringPhase so 6-6-6 toast never gets clobbered
      const roundEnded =
        willBeFatal666 ||
        (nextSpinsRemaining <= 0 &&
          !result.ambushFreeSpinRefunded &&
          !result.deityFreeSpinRefunded &&
          !result.khorneFreeSpinRefunded);
      const endBlackTokens = roundEnded && !willBeFatal666 ? stats.contrabandEndRoundTokens : 0;
      const rawInterest =
        roundEnded && !willBeFatal666 && stats.endOfRoundInterestRate > 0
          ? Math.floor(projectedCoinsAfterSpin * stats.endOfRoundInterestRate)
          : 0;
      const interest = Math.min(stats.endOfRoundInterestCap, rawInterest);

      // Career stats & achievements update for this settled spin
      const chestHits = nonBonusMatches.filter((m) => m.symbolId === 'chest').length;
      const sevenJackpotHit =
        result.jackpotTriggered &&
        !result.khorneAxeTriggered &&
        result.matches.some(
          (m) => m.patternId === 'jackpot' && m.symbolId === 'seven' && !m.isKhorneRedSkull
        )
          ? 1
          : 0;
      const deityTriggerCount = result.deityEffects?.length ?? 0;
      const nextDryStreakValue =
        result.matches.length === 0 ? drySpinStreak + 1 : drySpinStreak;
      const isTripleSixDice = Boolean(
        result.doomsdayDiceRolls &&
          result.doomsdayDiceRolls.length >= 3 &&
          result.doomsdayDiceRolls.filter((r) => r === 6).length >= 3
      );
      const earnedThisSpin = Math.max(0, spinNetDelta) + Math.max(0, interest);
      const beastEatenAdd = beastEv?.eatenCount ?? 0;
      const beastJustEvolvedAdd = beastEv?.justEvolved ? 1 : 0;
      const beastBlazingAdd = beastEv?.fireBlazingCells?.length ?? 0;
      const beastTidalReleasedNow = beastEv?.tidalPoolReleased ?? 0;
      const beastLvNow = result.nextBeastState?.beastId ? result.nextBeastState.level : 0;
      const beastAutoEvolvedForm =
        beastEv?.justEvolved && result.nextBeastState
          ? result.nextBeastState.beastId === 'beast_deer'
            ? 'deer'
            : result.nextBeastState.beastId === 'beast_cat'
              ? 'cat'
              : null
          : null;

      runCoinsEarnedRef.current += earnedThisSpin;
      deadlineCoinsEarnedRef.current += earnedThisSpin;
      if (result.matches.length > 0) runWinningSpinsRef.current += 1;
      else runDrySpinsRef.current += 1;

      recordCareerStats((s) => ({
        ...s,
        totalSpins: s.totalSpins + 1,
        totalWinningSpins:
          s.totalWinningSpins + (result.matches.length > 0 ? 1 : 0),
        totalDrySpins: s.totalDrySpins + (result.matches.length === 0 ? 1 : 0),
        totalPatternsHit: s.totalPatternsHit + nonBonusMatches.length,
        totalGrandPatternsHit: s.totalGrandPatternsHit + grandHits,
        totalLPatternsHit: s.totalLPatternsHit + horsemenLHits,
        totalJackpotsHit: s.totalJackpotsHit + (result.jackpotTriggered ? 1 : 0),
        totalSevenJackpotsHit: s.totalSevenJackpotsHit + sevenJackpotHit,
        totalChestPatternsHit: s.totalChestPatternsHit + chestHits,
        totalCoinsEarned: s.totalCoinsEarned + earnedThisSpin,
        totalSixesSeen: s.totalSixesSeen + result.sixCount,
        totalSixesBlocked: s.totalSixesBlocked + result.sixesBlockedCount,
        total666Triggered: s.total666Triggered + (result.triggered666 ? 1 : 0),
        total666Reversed:
          s.total666Reversed +
          (result.triggered666 && result.reversed666 ? 1 : 0),
        totalDeityTriggers: s.totalDeityTriggers + deityTriggerCount,
        maxSingleSpinPayout: Math.max(s.maxSingleSpinPayout, spinNetDelta),
        maxPatternsInOneSpin: Math.max(
          s.maxPatternsInOneSpin,
          nonBonusMatches.length
        ),
        maxLPatternsInOneSpin: Math.max(s.maxLPatternsInOneSpin, horsemenLHits),
        maxDryStreak: Math.max(s.maxDryStreak, nextDryStreakValue),
        hitJackpotAfterDryStreak4:
          s.hitJackpotAfterDryStreak4 ||
          (result.jackpotTriggered && drySpinStreak >= 7),
        ambushBurstAfterDry10:
          s.ambushBurstAfterDry10 ||
          (result.matches.length > 0 &&
            drySpinStreak >= 15 &&
            result.ambushBurstMultiplier > 1),
        doomsdayTripleSixRoll: s.doomsdayTripleSixRoll || isTripleSixDice,
        totalBeastSymbolsEaten: s.totalBeastSymbolsEaten + beastEatenAdd,
        totalBeastEvolutions: s.totalBeastEvolutions + beastJustEvolvedAdd,
        maxBeastLevelReached: Math.max(s.maxBeastLevelReached, beastLvNow),
        maxBeastTidalPoolReleased: Math.max(
          s.maxBeastTidalPoolReleased,
          beastTidalReleasedNow
        ),
        totalBeastBlazingSevensCreated:
          s.totalBeastBlazingSevensCreated + beastBlazingAdd,
        beastFormsEvolved:
          beastAutoEvolvedForm && !s.beastFormsEvolved.includes(beastAutoEvolvedForm)
            ? [...s.beastFormsEvolved, beastAutoEvolvedForm]
            : s.beastFormsEvolved,
        totalOrksDakkaShots:
          (s.totalOrksDakkaShots ?? 0) + (result.orksDakkaShotsFired ?? 0),
        totalOrksMisfires:
          (s.totalOrksMisfires ?? 0) + (result.orksMisfireTriggered ? 1 : 0),
        totalTyranidsClonedCells:
          (s.totalTyranidsClonedCells ?? 0) + (result.tyranidsClonedCells?.length ?? 0),
        maxTyranidsBiomassReached: Math.max(
          s.maxTyranidsBiomassReached ?? 0,
          result.nextChaosState?.tyranidsBiomass ?? chaosState.tyranidsBiomass ?? 0
        ),
        totalKhorneAxeSlams:
          (s.totalKhorneAxeSlams ?? 0) + (result.khorneAxeTriggered ? 1 : 0),
        totalKhorneLaughs:
          (s.totalKhorneLaughs ?? 0) + (result.khorneLaughTriggered ? 1 : 0),
        totalNurgleBlightedHits:
          (s.totalNurgleBlightedHits ?? 0) + (result.nurgleBlightedActivatedCount ?? 0),
        totalNurgleSevenFoldTriggers:
          (s.totalNurgleSevenFoldTriggers ?? 0) +
          ((result.nurgleSevenFoldMult ?? 1) > 1 ? 1 : 0),
        totalSlaaneshEncores:
          (s.totalSlaaneshEncores ?? 0) + (result.slaaneshEncoreCount ?? 0),
        maxSlaaneshEcstasyReached: Math.max(
          s.maxSlaaneshEcstasyReached ?? 0,
          result.nextChaosState?.slaaneshEcstasy ?? chaosState.slaaneshEcstasy ?? 0
        ),
        totalTzeentchWarpFluxes:
          (s.totalTzeentchWarpFluxes ?? 0) +
          ((result.tzeentchWarpFluxCells?.length ?? 0) > 0 ? 1 : 0),
        totalTzeentchRearranges:
          (s.totalTzeentchRearranges ?? 0) + (result.tzeentchRearranged ? 1 : 0),
        totalKnightColossusDrops:
          (s.totalKnightColossusDrops ?? 0) + (result.colossusBlock ? 1 : 0),
        totalKnightColossusPatterns:
          (s.totalKnightColossusPatterns ?? 0) +
          nonBonusMatches.filter((m) => m.isColossusBoosted).length,
        totalKnightCrushedHazards:
          (s.totalKnightCrushedHazards ?? 0) +
          (result.colossusBlock?.brokenLockCells?.length ?? 0) +
          (result.colossusBlock?.crushedSixCells?.length ?? 0),
        totalKnightRelicDrops:
          (s.totalKnightRelicDrops ?? 0) +
          (result.colossusBlock &&
          (result.colossusBlock.symbolId === 'seven' ||
            result.colossusBlock.symbolId === 'diamond')
            ? 1
            : 0),
        totalAstraArtilleryBarrages:
          (s.totalAstraArtilleryBarrages ?? 0) +
          ((result.astraArtilleryCols?.length ?? 0) > 0 ? 1 : 0),
        totalCustodesRadiances:
          (s.totalCustodesRadiances ?? 0) + (result.custodesRadianceTriggered ? 1 : 0),
        totalNecronGaussSweeps:
          (s.totalNecronGaussSweeps ?? 0) +
          ((result.necronDestroyedCells?.length ?? 0) > 0 ? 1 : 0),
        totalFortuneCrits:
          (s.totalFortuneCrits ?? 0) + ((result.fortuneMultiplier ?? 1) > 1 ? 1 : 0),
        totalUltraOathRerolls:
          (s.totalUltraOathRerolls ?? 0) + (result.ultraOathRerollTriggered ? 1 : 0),
        totalScholarBonusXpTriggers:
          (s.totalScholarBonusXpTriggers ?? 0) +
          (result.scholarLightningXpTriggered ? 1 : 0) +
          (result.scholarWarpStealXpTriggered ? 1 : 0),
      }));

      const buildBeastSummaryToast = (): string | null => {
        if (!beastEv) return null;
        if (beastEv.justEvolved && result.nextBeastState) {
          return `THĂNG HOA CHIẾN HỒN! ${getBeastDisplayName(result.nextBeastState)} đã thức tỉnh kỹ năng tối thượng!`;
        }
        const notes: string[] = [];
        if (beastEv.tidalPoolReleased > 0) {
          notes.push(
            `Lò Tụ Plasma xả +${formatMoney(beastEv.tidalPoolReleased)} Φ (×${beastEv.tidalReleaseMultiplier.toFixed(2)})`
          );
        }
        if (beastEv.waterMorphCells.length > 0) {
          notes.push(`Thanh tẩy ${beastEv.waterMorphCells.length} ô Ngôi Sao`);
        }
        if (beastEv.tidalStacksGained > 0) {
          notes.push(`+${beastEv.tidalStacksGained} tầng Tụ Plasma`);
        }
        if (beastEv.deerHealedHp > 0) notes.push(`+${beastEv.deerHealedHp} Sinh Lực`);
        if (beastEv.deerShieldGained > 0) notes.push(`+${beastEv.deerShieldGained} Giáp`);
        if (beastEv.deerCloverBonusGained > 0)
          notes.push(`+${beastEv.deerCloverBonusGained} giá trị Cơ Giáo`);
        if (beastEv.catTicketsGained > 0) notes.push(`+${beastEv.catTicketsGained} Lệnh Ấn`);
        if (beastEv.catTributeGained > 0) notes.push(`+${beastEv.catTributeGained} Cống Phẩm`);
        if (beastEv.catBlackCoinsGained > 0)
          notes.push(`+${beastEv.catBlackCoinsGained} Lệnh Đen`);
        if (!roundEnded && beastEv.iceFrozenCells && beastEv.iceFrozenCells.length > 0) {
          notes.push(`Khóa Stasis ${beastEv.iceFrozenCells.length} ô sang lượt sau`);
        }
        if (beastEv.fireBlazingCells && beastEv.fireBlazingCells.length > 0) {
          notes.push(`Thiêu cháy ${beastEv.fireBlazingCells.length} ô → Aquila`);
        }
        if (notes.length === 0) return null;
        return `${beastEv.beastDisplayName}: ${notes.join(' · ')}.`;
      };

      const finalizeRoundEnd = (isFatal: boolean) => {
        if (beastEv?.needsDragonChoice && !isFatal) {
          audioEngine.playBeastEvolve();
          setPendingDragonEvolution(true);
        }
        if (!roundEnded) return;
        setRoundInProgress(false);
        sixReversalsThisRoundRef.current = 0;
        sixReversalCoinsThisRoundRef.current = 0;
        setRoundBuffs(createEmptyRoundBuffs());
        setFrozenCells([]);
        setBeastState((prev) =>
          prev.tidalPool !== 0 || prev.tidalStacks !== 0
            ? { ...prev, tidalPool: 0, tidalStacks: 0 }
            : prev
        );
        setContrabandWeapons((prev) =>
          prev.roundOverdriveActive ? { ...prev, roundOverdriveActive: false } : prev
        );
        setChaosState((prev) =>
          prev.tyranidsLeviathanRoundBonus !== 0 || prev.tyranidsNornExtraClones !== 0
            ? {
                ...prev,
                tyranidsLeviathanRoundBonus: 0,
                tyranidsNornExtraClones: 0,
              }
            : prev
        );

        if (!isFatal) {
          // Chronos-Prime Deity: recharge +1 Red Button energy after EVERY round!
          if (unlockedDeities.includes('clockwork')) {
            setOwnedCharms((prev) =>
              prev.map((oc) => {
                const maxE = getMaxEnergyForCharm(oc.charmId, stats.redButtonBonusCharges);
                if (maxE <= 0) return oc;
                return { ...oc, energy: Math.min(maxE, oc.energy + 1) };
              })
            );
          }

          if (endBlackTokens > 0) {
            setBlackCoins((b) => b + endBlackTokens);
          }

          if (stats.shieldPerRound > 0) {
            gainShield(stats.shieldPerRound);
          }

          if (stats.nurgleEndRoundHeal > 0) {
            healHp(stats.nurgleEndRoundHeal);
          }

          const nurgleHealSuffix =
            stats.nurgleEndRoundHeal > 0 ? ` · +${stats.nurgleEndRoundHeal} SL Nurgle` : '';

          if (interest > 0) {
            setCoins((c) => c + interest);
            if (!result.triggered666) {
              showToast(
                `Hết Đợt ${currentRoundNumber}: Nhận +${formatMoney(interest)} Φ lãi suất${
                  stats.shieldPerRound > 0 ? ` · +${stats.shieldPerRound} Giáp` : ''
                }${nurgleHealSuffix}${endBlackTokens > 0 ? ` & +${endBlackTokens} Lệnh Đen.` : '.'}`
              );
            }
          } else if (endBlackTokens > 0 && !result.triggered666) {
            showToast(
              `Hết Đợt ${currentRoundNumber}: Thu về +${endBlackTokens} Lệnh Đen${
                stats.shieldPerRound > 0 ? ` & +${stats.shieldPerRound} Giáp` : ''
              }${nurgleHealSuffix}.`
            );
          } else if (
            (stats.shieldPerRound > 0 || stats.nurgleEndRoundHeal > 0) &&
            !result.triggered666
          ) {
            showToast(
              `Hết Đợt ${currentRoundNumber}: ${
                stats.shieldPerRound > 0 ? `Imperial Fists tạo +${stats.shieldPerRound} Giáp` : ''
              }${stats.shieldPerRound > 0 && stats.nurgleEndRoundHeal > 0 ? ' · ' : ''}${
                stats.nurgleEndRoundHeal > 0 ? `Nurgle hồi +${stats.nurgleEndRoundHeal} Sinh Lực` : ''
              }.`
            );
          }
        }
      };

      // =========================================================================
      // 5-ACT TIMELINE STEP QUEUE PLAYER (Single sequential cursorMs scheduler)
      // =========================================================================
      const pickMs = (d: SpinTimelineStep['durationMs']) =>
        isTurboMode ? d.turbo : fastMode ? Math.round(d.normal / 1.5) : d.normal;

      // Normalize 6-6-6 coin delta & fatal truncation onto the engine-emitted timeline
      // (match_hit + Act 4 already ran before 6-6-6 so six_coin / six_damage land directly on startCoinsBeforeSpin + netPayout + sixDelta)
      const sixDelta = sixSixSixCoinDelta ?? 0;
      const preSixRoundTotal = roundEarnedBeforeSpin + result.netPayout;
      const postSixDebtCoins = Math.max(
        0,
        startCoinsBeforeSpin - (result.khorneCoinDrain ?? 0) + result.netPayout + sixDelta
      );
      const finalTimeline: SpinTimelineStep[] = [];
      for (const rawStep of result.timeline) {
        if (rawStep.kind === 'six_appear' || rawStep.kind === 'six_reverse') {
          finalTimeline.push({
            ...rawStep,
            ledgerAfter: preSixRoundTotal,
          });
          continue;
        }
        if (rawStep.kind === 'six_coin') {
          if (sixDelta === 0) continue;
          finalTimeline.push({
            ...rawStep,
            ledgerAfter: updatedRoundEarned,
            debtCoinsAfter: postSixDebtCoins,
            statusLabel:
              sixDelta > 0
                ? result.reversed666
                  ? 'THƯỞNG THANH TẨY 3 NGÔI SAO'
                  : 'MORTARION DỊCH HẠCH'
                : 'TỊCH THU ĐỢT 3 NGÔI SAO',
            statusSubtext:
              sixDelta > 0
                ? `+${formatMoney(sixDelta)} Φ`
                : `-${formatMoney(Math.abs(sixDelta))} Φ từ đợt này`,
          });
          continue;
        }
        if (rawStep.kind === 'six_damage') {
          finalTimeline.push({
            ...rawStep,
            ledgerAfter: updatedRoundEarned,
            debtCoinsAfter: postSixDebtCoins,
          });
          if (willBeFatal666) {
            break;
          }
          continue;
        }
        if (rawStep.kind === 'ice_stasis_lock' && roundEnded) {
          continue;
        }
        finalTimeline.push(rawStep);
      }

      const clearCenterOverlays = () => {
        setActivePreEffectIndex(-1);
        setHighlightedMatchIndex(-1);
        setBeastSkillFx(null);
        setSilverBulletFx(null);
        setTyranidsCloneFx(null);
        setOrksFx((prev) => (prev?.kind === 'waaagh' ? prev : null));
        setChaosFx(null);
        setMultBurstFx(null);
        setExterminatusBeamFx((prev) => (prev.active ? { ...prev, active: false } : prev));
      };

      let lastSixDmgRes: {
        nextHp: number;
        nextShield: number;
        actualHpLoss: number;
        shieldAbsorbed: number;
        isLethal: boolean;
      } | null = null;
      let beastCommitted = !(beastEv && beastEv.eatenCells.length > 0);
      let firstMatchShakeDone = false;

      const applyTimelineStep = (step: SpinTimelineStep) => {
        const payload = step.fxPayload ?? {};

        if (step.blocking) {
          clearCenterOverlays();
          setActiveTimelineStep(step);
          setSpinFxStage(step.stage);
        }

        switch (step.kind) {
          // --- ACT 1: Mở Màn & Phá Khóa Nền ---
          case 'boss_lock_slam': {
            if (step.gridAfter) setGrid(step.gridAfter);
            const slammedLocks = step.lockedCellsAfter ?? [];
            setLockedCells(slammedLocks);
            audioEngine.playChainLockSlam(slammedLocks.length, fastMode || isTurboMode);
            if (slammedLocks.length > 0 && !isTurboMode) {
              scheduleTimer(() => {
                setShakeMachine(true);
                scheduleTimer(() => setShakeMachine(false), fastMode ? 100 : 150);
              }, fastMode ? 63 : 95);
            }
            break;
          }
          case 'silver_bullet_snipe': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const targets = (payload.targets as PatternCoord[] | undefined) ?? [];
            const blackCoinsReward = Number(payload.blackCoinsGained ?? targets.length * 6);
            const isPurifiedToSeven = Boolean(payload.isPurifiedToSeven);
            const durMs = pickMs(step.durationMs);
            const resolveMs = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : isTurboMode ? 85 : fastMode ? 347 : 520;
            const staggerMs = isTurboMode ? 38 : fastMode ? 153 : 230;
            const seq = (silverBulletSeqRef.current += 1);
            setSilverBulletFx({
              seq,
              targets,
              blackCoinsGained: blackCoinsReward,
              durationMs: durMs,
              resolveDelayMs: resolveMs,
              isPurifiedToSeven,
            });
            audioEngine.playSilverBulletSnipe(
              targets.length,
              resolveMs / 1000,
              staggerMs / 1000
            );
            // Reveal each blasted cell right as its consecrated silver rail-shot hits!
            targets.forEach((cell, idx) => {
              const hitAt = resolveMs + idx * staggerMs;
              scheduleTimer(() => {
                if (step.gridAfter) {
                  const revealedSym = step.gridAfter[cell.row]?.[cell.col];
                  if (revealedSym !== undefined) {
                    setGrid((prev) =>
                      prev.map((rowArr, r) =>
                        r === cell.row
                          ? rowArr.map((s, c) => (c === cell.col ? revealedSym : s))
                          : rowArr
                      )
                    );
                  }
                }
                setShakeMachine(true);
                scheduleTimer(
                  () => setShakeMachine(false),
                  isTurboMode ? 65 : fastMode ? 123 : 185
                );
              }, hitAt);
            });
            // Ensure full gridAfter sync once all shots finish
            const finalSyncMs = resolveMs + Math.max(0, targets.length - 1) * staggerMs + 40;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
            }, finalSyncMs);
            break;
          }
          case 'khorne_lock_smash': {
            if (step.gridAfter) setGrid(step.gridAfter);
            setLockedCells(step.lockedCellsAfter ?? []);
            const broken = (payload.brokenCells as PatternCoord[] | undefined) ?? [];
            if (broken.length > 0) {
              audioEngine.playChainLockShatter();
              const nextSeq = (brokenLockedSeqRef.current += 1);
              setBrokenLockedFx({ seq: nextSeq, cells: broken });
              scheduleTimer(() => {
                setBrokenLockedFx((cur) => (cur.seq === nextSeq ? { ...cur, cells: [] } : cur));
              }, isTurboMode ? 320 : fastMode ? 720 : 1080);
              setShakeMachine(true);
              scheduleTimer(() => setShakeMachine(false), isTurboMode ? 80 : fastMode ? 253 : 380);
            }
            break;
          }
          case 'khorne_laugh': {
            if (step.gridAfter) setGrid(step.gridAfter);
            const coinDrain = Number(payload.coinDrain ?? 0);
            const seq = (chaosFxSeqRef.current += 1);
            setChaosFx({ seq, kind: 'khorne_laugh', coinDrain });
            audioEngine.playChaosFx('khorne_laugh');
            setShakeMachine(true);
            scheduleTimer(() => setShakeMachine(false), isTurboMode ? 90 : fastMode ? 320 : 480);
            break;
          }
          case 'khorne_axe_slam': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const hpLost = Number(payload.hpLost ?? 0);
            const redSkullValue = Number(payload.redSkullValue ?? 6);
            const broken = (payload.brokenCells as PatternCoord[] | undefined) ?? [];
            const seq = (chaosFxSeqRef.current += 1);
            setChaosFx({ seq, kind: 'khorne_axe_slam', hpLost, redSkullValue });
            audioEngine.playChaosFx('khorne_axe_slam');
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            const applyImpact = () => {
              if (step.gridAfter) setGrid(step.gridAfter);
              setLockedCells([]);
              setKhorneAxeJackpotVisual(true);
              if (broken.length > 0) {
                const nextSeq = (brokenLockedSeqRef.current += 1);
                setBrokenLockedFx({ seq: nextSeq, cells: broken });
                scheduleTimer(() => {
                  setBrokenLockedFx((cur) => (cur.seq === nextSeq ? { ...cur, cells: [] } : cur));
                }, isTurboMode ? 320 : fastMode ? 720 : 1080);
              }
              if (deferredKhorneAxeLoss > 0) {
                playDeferredHpBurnFx(deferredKhorneAxeLoss, deferredKhorneAxeLabel);
              }
              setShakeMachine(true);
              scheduleTimer(() => setShakeMachine(false), isTurboMode ? 100 : fastMode ? 413 : 620);
            };
            if (delay > 0) {
              scheduleTimer(applyImpact, delay);
            } else {
              applyImpact();
            }
            break;
          }
          case 'astra_artillery': {
            if (step.gridAfter) setGrid(step.gridAfter);
            const locksBroken = Number(payload.locksBroken ?? 0);
            audioEngine.playAstraArtillery(locksBroken > 0);
            setShakeMachine(true);
            scheduleTimer(() => setShakeMachine(false), isTurboMode ? 100 : 260);
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            if (delay > 0) {
              scheduleTimer(() => {
                if (step.lockedCellsAfter) setLockedCells(step.lockedCellsAfter);
              }, delay);
            } else if (step.lockedCellsAfter) {
              setLockedCells(step.lockedCellsAfter);
            }
            break;
          }
          case 'ultra_oath_stamp': {
            audioEngine.playUltramarinesOath();
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            const applyStampImpact = () => {
              if (step.lockedCellsAfter) setLockedCells(step.lockedCellsAfter);
              setShakeMachine(true);
              scheduleTimer(() => setShakeMachine(false), isTurboMode ? 75 : fastMode ? 140 : 210);
            };
            if (delay > 0) {
              scheduleTimer(applyStampImpact, delay);
            } else {
              applyStampImpact();
            }
            break;
          }
          case 'knight_colossus_drop': {
            const block = payload.colossusBlock as ColossusBlockState | undefined;
            if (step.gridBefore) setGrid(step.gridBefore);
            const durMs = pickMs(step.durationMs);
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            if (block) {
              const seq = (knightColossusSeqRef.current += 1);
              setKnightColossusBlock(block);
              setKnightColossusFx({
                seq,
                block,
                phase: 'dropping',
                durationMs: durMs,
              });
              audioEngine.playKnightColossusDrop(
                block.brokenLockCells.length > 0,
                block.crushedSixCells.length > 0,
                delay / 1000
              );
            }
            const resolveDrop = () => {
              if (step.gridAfter) setGrid(step.gridAfter);
              if (step.lockedCellsAfter) setLockedCells(step.lockedCellsAfter);
              setShakeMachine(true);
              scheduleTimer(
                () => setShakeMachine(false),
                isTurboMode ? 110 : fastMode ? 280 : 420
              );
              if (block) {
                if (block.brokenLockCells.length > 0) {
                  const bSeq = (brokenLockedSeqRef.current += 1);
                  setBrokenLockedFx({ seq: bSeq, cells: block.brokenLockCells });
                }
                if (block.shieldGained > 0) {
                  gainShield(block.shieldGained);
                }
                setKnightColossusFx((cur) => (cur ? { ...cur, phase: 'locked' } : null));
              }
            };
            if (delay > 0) {
              scheduleTimer(resolveDrop, delay);
            } else {
              resolveDrop();
            }
            break;
          }
          case 'nurgle_spread': {
            const cells = (payload.cells as PatternCoord[] | undefined) ?? [];
            const nurgleLinks =
              (payload.nurgleLinks as Array<{ from?: PatternCoord; to: PatternCoord }> | undefined) ??
              undefined;
            const nurgleTier = Number(payload.nurgleTier ?? 0);
            const suppressBanner = Boolean(payload.suppressBanner);
            const seq = (nurgleSpreadSeqRef.current += 1);
            setNurgleSpreadFx({
              seq,
              kind: 'nurgle_spread',
              cells,
              nurgleLinks,
              nurgleTier,
              count: cells.length,
              suppressBanner,
            });
            audioEngine.playChaosFx('nurgle_spread', nurgleTier);
            scheduleTimer(() => {
              setNurgleSpreadFx((cur) => (cur && cur.seq === seq ? null : cur));
            }, Math.max(150, pickMs(step.durationMs)));
            break;
          }

          // --- ACT 2: Cải Biến Ma Trận (Tuần tự theo đúng slotEngine.ts) ---
          case 'doomsday_dice': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const deityIdx = Number(payload.deityIndex ?? -1);
            const isDeity = Boolean(payload.isDeity);
            const preIdx = deityIdx >= 0 ? deityIdx : (result.deityEffects?.length ?? 0);
            setActivePreEffectIndex(preIdx);
            setSpinFxStage('pre_glow');
            audioEngine.playEffectCharge('doomsday', 0);
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
              setSpinFxStage('morphed');
              if (isDeity) setDeitySurgeSeq((s) => s + 1);
              audioEngine.playRhythmicEffect('doomsday', 0);
            }, delay);
            break;
          }
          case 'deity_transform': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const deityIdx = Number(payload.deityIndex ?? 0);
            const traitId = payload.traitId as TraitId;
            const category = getEffectMusicCategory(traitId);
            setActivePreEffectIndex(deityIdx);
            setSpinFxStage('pre_glow');
            audioEngine.playEffectCharge(category, deityIdx);
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
              if (step.lockedCellsAfter) setLockedCells(step.lockedCellsAfter);
              setSpinFxStage('morphed');
              setDeitySurgeSeq((s) => s + 1);
              audioEngine.playRhythmicEffect(category, deityIdx);
            }, delay);
            break;
          }
          case 'tzeentch_flux': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const fluxLinks = (payload.fluxLinks as TzeentchFluxLink[] | undefined) ?? [];
            const seq = (chaosFxSeqRef.current += 1);
            setChaosFx({
              seq,
              kind: 'tzeentch_flux',
              fluxLinks,
              count: fluxLinks.length,
            });
            audioEngine.playChaosFx('tzeentch_flux');
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
            }, delay);
            break;
          }
          case 'tzeentch_rearrange': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const seq = (chaosFxSeqRef.current += 1);
            setChaosFx({ seq, kind: 'tzeentch_rearrange' });
            audioEngine.playChaosFx('tzeentch_rearrange');
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
            }, delay);
            break;
          }
          case 'tyranids_clone': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const links = (payload.links as TyranidsCloneLink[] | undefined) ?? [];
            const targetSymbol = (payload.targetSymbol as CoreSymbolId | undefined) ?? 'seven';
            setTyranidsCloneFx((prev) => ({
              seq: (prev?.seq ?? 0) + 1,
              phase: 'charge',
              links,
              targetSymbol,
            }));
            audioEngine.playTyranidsClone('charge', links.length);
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
              setSpinFxStage('tyranids_clone_resolve');
              setTyranidsCloneFx((prev) => (prev ? { ...prev, phase: 'resolve' } : null));
              audioEngine.playTyranidsClone('resolve', links.length);
            }, delay);
            break;
          }
          case 'orks_dakka': {
            if (step.gridAfter) setGrid(step.gridAfter);
            const shots = (payload.shots as OrksDakkaShot[] | undefined) ?? [];
            const locksBroken = Number(payload.locksBroken ?? 0);
            const isWaaaghActive = Boolean(payload.isWaaaghActive);
            const stepDur = payload.shotStepMs as SpinTimelineStep['durationMs'] | undefined;
            const shotStepMs = stepDur ? pickMs(stepDur) : isTurboMode ? 18 : fastMode ? 47 : 70;
            const seq = (orksFxSeqRef.current += 1);
            setOrksFx({
              seq,
              kind: 'dakka',
              shots,
              locksBroken,
              isWaaaghActive,
            });
            const maxAudioTicks = Math.min(shots.length, isTurboMode ? 3 : 10);
            for (let i = 0; i < maxAudioTicks; i++) {
              const shotIdx = Math.floor((i * shots.length) / maxAudioTicks);
              const shot = shots[shotIdx];
              scheduleTimer(() => {
                audioEngine.playOrksDakkaShot(shot.isWaaagh, shot.brokeLock);
                if (shot.brokeLock || i === 0 || (shot.isWaaagh && i % 2 === 0)) {
                  setShakeMachine(true);
                  scheduleTimer(
                    () => setShakeMachine(false),
                    shot.brokeLock ? 175 : isTurboMode ? 70 : 120
                  );
                }
              }, shotIdx * shotStepMs + 30);
            }
            if (step.lockedCellsAfter) {
              scheduleTimer(() => {
                setLockedCells(step.lockedCellsAfter!);
              }, Math.min(220, Math.floor(pickMs(step.durationMs) * 0.45)));
            }
            break;
          }
          case 'beast_eat': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const eatenCells = (payload.eatenCells as PatternCoord[] | undefined) ?? [];
            const eatenSymbols = (payload.eatenSymbols as SymbolId[] | undefined) ?? [];
            const accentHex = String(payload.accentHex ?? '#A3E635');
            const xpGained = Number(payload.xpGained ?? 0);
            const beastId = (payload.beastId as BeastId | undefined) ?? beastState.beastId ?? 'beast_dragon';
            const justEvolved = Boolean(payload.justEvolved);
            const beastWasEvolved = Boolean(beastState.evolved);
            const srcGrid = step.gridBefore ?? settledGrid;
            const flightItems = eatenCells.map((cell, i) => ({
              row: cell.row,
              col: cell.col,
              symbolId: eatenSymbols[i] ?? srcGrid[cell.row][cell.col],
              accentHex,
            }));
            const timings = getBeastEatTimings(flightItems.length, fastMode, isTurboMode);

            setEatenCellsDisplay(eatenCells);
            setBeastFlightFx((prev) => ({
              seq: (prev?.seq ?? 0) + 1,
              items: flightItems,
            }));

            scheduleTimer(() => {
              audioEngine.playBeastBite(beastId, beastWasEvolved, beastState.dragonForm);
            }, timings.biteDelayMs);

            scheduleTimer(() => {
              beastCommitted = true;
              if (result.nextBeastState) setBeastState(result.nextBeastState);
              setBeastChompFx((prev) => ({
                seq: prev.seq + 1,
                xp: xpGained,
                accentHex,
              }));
              audioEngine.playBeastChomp(beastId, beastWasEvolved, beastState.dragonForm);
              if (justEvolved) audioEngine.playBeastEvolve();
            }, timings.arrivalMs);

            scheduleTimer(() => {
              setBeastFlightFx(null);
            }, Math.min(timings.totalPhaseMs, pickMs(step.durationMs)));
            break;
          }
          case 'beast_skill': {
            if (step.gridBefore) setGrid(step.gridBefore);
            const skillKind = payload.skillKind as BeastSkillKind;
            const beastName = String(payload.beastName ?? '');
            const headline = String(payload.headline ?? '');
            const subline = String(payload.subline ?? '');
            const accentHex = String(payload.accentHex ?? '#38BDF8');
            const targetCells = (payload.targetCells as PatternCoord[] | undefined) ?? [];
            const detailBadges = payload.detailBadges as string[] | undefined;
            const stepDurMs = pickMs(step.durationMs);
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;

            setBeastSkillFx((prev) => ({
              seq: (prev?.seq ?? 0) + 1,
              kind: skillKind,
              phase: 'charge',
              beastName,
              headline,
              subline,
              accentHex,
              targetCells,
              durationMs: stepDurMs,
              resolveDelayMs: delay,
              detailBadges,
            }));
            audioEngine.playBeastSkill(skillKind);
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
              if (skillKind === 'fire_scorch' && deferredFireBurnLoss > 0) {
                playDeferredHpBurnFx(deferredFireBurnLoss, deferredFireBurnLabel, deferredFirePoisonHeal);
              }
              setSpinFxStage('beast_skill_resolve');
              setBeastSkillFx((prev) => (prev ? { ...prev, phase: 'resolve' } : null));
            }, delay);
            break;
          }
          case 'chaos_undivided': {
            if (step.gridAfter) setGrid(step.gridAfter);
            const seq = (chaosFxSeqRef.current += 1);
            setChaosFx({ seq, kind: 'chaos_undivided' });
            audioEngine.playChaosFx('chaos_undivided');
            break;
          }
          case 'ultra_oath_reroll': {
            if (step.gridBefore) setGrid(step.gridBefore);
            audioEngine.playUltramarinesReroll();
            const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : 0;
            scheduleTimer(() => {
              if (step.gridAfter) setGrid(step.gridAfter);
            }, delay);
            break;
          }

          // --- ACT 3: Chấm Điểm & Hậu Chấm Điểm (Bảng đã đóng băng 100%) ---
          case 'six_appear': {
            if (hpDamageTimerRef.current !== null) {
              window.clearTimeout(hpDamageTimerRef.current);
              hpDamageTimerRef.current = null;
            }
            setHpDamageFx(null);
            setGrid(settledGrid);
            setLockedCells(result.lockedCells);
            setShakeMachine(true);
            scheduleTimer(() => setShakeMachine(false), isTurboMode ? 120 : 520);
            audioEngine.playSixSixSix();
            break;
          }
          case 'six_reverse': {
            setShakeMachine(true);
            scheduleTimer(() => setShakeMachine(false), isTurboMode ? 110 : 280);
            audioEngine.playSixReversed();
            break;
          }
          case 'six_coin': {
            if (sixDelta > 0) audioEngine.playCoinGain();
            else audioEngine.playDrySpin();
            break;
          }
          case 'six_damage': {
            const reducedPct = Math.round((stats.sixReversedDamageReduction || 0.5) * 100);
            const dmgRes = triggerHpDamage(
              effective666Dmg,
              '666',
              result.reversed666
                ? `Thanh tẩy 3 Ngôi Sao (giảm ${reducedPct}%: -${effective666Dmg} sát thương)`
                : `Lời nguyền 3 Ngôi Sao (-${effective666Dmg} sát thương)`
            );
            lastSixDmgRes = dmgRes;
            if (dmgRes.isLethal) {
              setRoundInProgress(false);
              setSpinsLeft(0);
              setGameOverDetails({
                reason: 'six_six_six',
                hpLoss: dmgRes.actualHpLoss,
              });
              showToast(
                result.reversed666
                  ? `3 NGÔI SAO CHÍ MẠNG! Dù đã giảm ${reducedPct}% sát thương vẫn mất ${dmgRes.actualHpLoss} Sinh Lực — Sinh lực chạm 0/${maxHp}!`
                  : `3 NGÔI SAO CHÍ MẠNG! Mất ${dmgRes.actualHpLoss} Sinh Lực — Sinh lực chạm 0/${maxHp}!`
              );
            }
            break;
          }
          case 'match_hit': {
            setGrid(settledGrid);
            setLockedCells(result.lockedCells);
            const matchIdx = Number(payload.matchIndex ?? 0);
            const isExterminatus = Boolean(payload.triggerExterminatus);
            const isOmega = Boolean(payload.isOmegaExterminatus);
            const isSonicEncore = Boolean(payload.isSonicEncore);
            const isBig = Boolean(payload.isBig);
            const symId = payload.symbolId as CoreSymbolId | undefined;
            setHighlightedMatchIndex(matchIdx);

            if (isExterminatus) {
              const nextSeq = (exterminatusBeamSeqRef.current += 1);
              setExterminatusBeamFx({ active: true, seq: nextSeq, isOmega });
              audioEngine.playExterminatusBeam(isOmega);
              audioEngine.playJackpot();
              setJackpotsHit((j) => j + 1);
              setShakeMachine(true);
            } else if (isSonicEncore) {
              const seq = (chaosFxSeqRef.current += 1);
              const encoreCells = result.matches[matchIdx]?.cells ?? [];
              const liveEcstasy =
                result.nextChaosState?.slaaneshEcstasy ?? chaosState.slaaneshEcstasy;
              setChaosFx({
                seq,
                kind: 'slaanesh_encore',
                count: result.slaaneshEncoreCount ?? 1,
                cells: encoreCells,
                ecstasy: liveEcstasy,
                maxEcstasy: stats.slaaneshMaxEcstasy || 6,
              });
              audioEngine.playChaosFx('slaanesh_encore');
              setShakeMachine(true);
              scheduleTimer(() => setShakeMachine(false), isTurboMode ? 90 : 210);
            } else {
              audioEngine.playPatternHit(matchIdx, isBig, symId);
              if (result.matches[matchIdx]?.isColossusBoosted) {
                audioEngine.playKnightHitChime();
              }
              if (
                !firstMatchShakeDone &&
                (result.matches.length >= 3 ||
                  result.ambushBurstMultiplier >= 2 ||
                  result.netPayout >= deadlineConfig.debt * 0.25)
              ) {
                firstMatchShakeDone = true;
                setShakeMachine(true);
                scheduleTimer(() => setShakeMachine(false), isTurboMode ? 120 : 320);
              }
            }
            break;
          }
          case 'necron_gauss': {
            setShakeMachine(false);
            audioEngine.playNecronGaussLaser();
            break;
          }
          case 'custodes_radiance': {
            setShakeMachine(false);
            audioEngine.playCustodesRadiance();
            break;
          }
          case 'tidal_release': {
            const beastName = String(payload.beastName ?? '');
            const headline = String(payload.headline ?? 'XẢ LÒ TỤ PLASMA');
            const subline = String(payload.subline ?? '');
            const accentHex = String(payload.accentHex ?? '#38BDF8');
            const stepDurMs = pickMs(step.durationMs);
            setBeastSkillFx((prev) => ({
              seq: (prev?.seq ?? 0) + 1,
              kind: 'water_tidal_release',
              phase: 'resolve',
              beastName,
              headline,
              subline,
              accentHex,
              targetCells: [],
              durationMs: stepDurMs,
              resolveDelayMs: Math.round(stepDurMs * 0.25),
            }));
            audioEngine.playBeastSkill('water_tidal_release');
            setShakeMachine(true);
            scheduleTimer(() => setShakeMachine(false), isTurboMode ? 120 : 320);
            break;
          }

          // --- ACT 4: Bùng Nổ Hệ Số Tổng (Nối đuôi siêu nhanh 160–240ms/nhát) ---
          case 'mult_ambush': {
            const mult = Number(payload.multiplier ?? 1);
            const ambushTier = Number(payload.ambushBreakpoint ?? 0);
            const isEliteAmbush = Boolean(payload.isEliteAmbush) || ambushTier >= 6;
            const seq = (multBurstSeqRef.current += 1);
            setMultBurstFx({ seq, kind: 'ambush', ambushMult: mult, ambushTier });
            audioEngine.playAmbushSlash(isEliteAmbush);
            setShakeMachine(true);
            if (isEliteAmbush && !isTurboMode) {
              scheduleTimer(() => setShakeMachine(false), fastMode ? 120 : 180);
              scheduleTimer(() => setShakeMachine(true), fastMode ? 173 : 260);
              scheduleTimer(() => setShakeMachine(false), fastMode ? 347 : 520);
            } else {
              scheduleTimer(() => setShakeMachine(false), isTurboMode ? 110 : 190);
            }
            break;
          }
          case 'mult_aeldari': {
            const mult = Number(payload.multiplier ?? 1);
            const isCrit = Boolean(payload.isCrit);
            const seq = (multBurstSeqRef.current += 1);
            setMultBurstFx({ seq, kind: 'aeldari', ambushMult: 1, fortuneMult: mult });
            audioEngine.playAeldariFortune(isCrit);
            break;
          }
          case 'mult_nurgle':
          case 'mult_slaanesh': {
            const chaosKind = payload.chaosKind as ActiveChaosFx['kind'];
            const multiplier = Number(payload.multiplier ?? 1);
            const nurgleTier =
              chaosKind === 'nurgle_sevenfold' ? Number(payload.nurgleTier ?? 5) : undefined;
            const seq = (chaosFxSeqRef.current += 1);
            const liveEcstasy =
              result.nextChaosState?.slaaneshEcstasy ?? chaosState.slaaneshEcstasy;
            setChaosFx({
              seq,
              kind: chaosKind,
              multiplier,
              nurgleTier,
              ecstasy: chaosKind === 'slaanesh_perfection' ? liveEcstasy : undefined,
              maxEcstasy:
                chaosKind === 'slaanesh_perfection' ? stats.slaaneshMaxEcstasy || 6 : undefined,
            });
            audioEngine.playChaosFx(chaosKind, nurgleTier);
            if (chaosKind === 'slaanesh_perfection') {
              setShakeMachine(true);
              scheduleTimer(() => setShakeMachine(false), isTurboMode ? 100 : 260);
            }
            break;
          }
          case 'mult_orks_misfire': {
            const seq = (orksFxSeqRef.current += 1);
            setOrksFx({
              seq,
              kind: 'misfire',
              hasPayout: payload.hasPayout !== undefined ? Boolean(payload.hasPayout) : true,
            });
            audioEngine.playOrksMisfire();
            setShakeMachine(true);
            scheduleTimer(() => setShakeMachine(false), isTurboMode ? 100 : 210);
            break;
          }

          // --- ACT 5: Thu Hoạch Phụ & Kết Lượt (Song song / Non-Blocking!) ---
          case 'scholar_xp': {
            const reason =
              payload.reason === 'warp_666' ? 'warp_666' : 'lightning_10';
            triggerScholarXpFx(reason);
            break;
          }
          case 'side_harvest_vfx': {
            const hpH = Number(payload.hpHealed ?? 0);
            const shG = Number(payload.shieldGained ?? 0);
            const txD = Number(payload.taxDeducted ?? 0);
            if (hpH > 0 || shG > 0 || txD > 0) {
              const seq = (sideHarvestChipSeqRef.current += 1);
              setSideHarvestChipFx({
                seq,
                hpHealed: hpH > 0 ? hpH : undefined,
                shieldGained: shG > 0 ? shG : undefined,
                taxDeducted: txD > 0 ? txD : undefined,
              });
              scheduleTimer(() => {
                setSideHarvestChipFx((cur) => (cur && cur.seq === seq ? null : cur));
              }, 1450);
            }
            break;
          }
          case 'ice_stasis_lock': {
            const fc = (payload.frozenCells as FrozenCell[] | undefined) ?? [];
            if (fc.length > 0 && !roundEnded) {
              const beastName = String(payload.beastName ?? 'Cơ Long Hư Không');
              const headline = String(payload.headline ?? 'THỔI BĂNG HƯ KHÔNG');
              const subline = String(payload.subline ?? '');
              const accentHex = String(payload.accentHex ?? '#67E8F9');
              const targetCells =
                (payload.targetCells as PatternCoord[] | undefined) ??
                fc.map(({ row, col }) => ({ row, col }));
              const detailBadges = payload.detailBadges as string[] | undefined;
              const stepDurMs = pickMs(step.durationMs);
              const delay = step.resolveDelayMs ? pickMs(step.resolveDelayMs) : Math.round(stepDurMs * 0.56);

              // Phase 1 (charge): Cơ Long Hư Không breathes ice onto target cells FIRST (frozen state NOT shown yet!)
              setBeastSkillFx((prev) => ({
                seq: (prev?.seq ?? 0) + 1,
                kind: 'ice_freeze',
                phase: 'charge',
                beastName,
                headline,
                subline,
                accentHex,
                targetCells,
                durationMs: stepDurMs,
                resolveDelayMs: delay,
                detailBadges,
              }));
              audioEngine.playBeastSkill('ice_freeze');

              // Phase 2 (resolve): Flash-freeze crystal snap & reveal persistent Frozen Glacier state!
              scheduleTimer(() => {
                setSpinFxStage('beast_skill_resolve');
                setBeastSkillFx((prev) => (prev ? { ...prev, phase: 'resolve' } : null));
                setFrozenCells(fc.slice(0, 2));
                audioEngine.playIceCrystalSnap();
              }, delay);
            }
            break;
          }
        }
      };

      const finishSpinSettled = () => {
        clearCenterOverlays();
        setBeastFlightFx(null);
        setShakeMachine(false);
        setActiveTimelineStep(null);
        setGrid(settledGrid);
        setLockedCells(result.lockedCells);
        if (!beastCommitted && result.nextBeastState) {
          setBeastState(result.nextBeastState);
        }
        if (!roundEnded && result.beastEvent?.iceFrozenCells?.length) {
          setFrozenCells(result.beastEvent.iceFrozenCells.slice(0, 2));
        } else {
          setFrozenCells([]);
        }

        if (willBeFatal666) {
          audioEngine.playGameOver();
          updateBestRun({
            highestDeadline: deadline,
            highestBossDefeated: bossesDefeatedRef.current,
          });
          recordCareerStats((s) => ({
            ...s,
            totalGameOvers: s.totalGameOvers + 1,
            diedTo666: true,
            diedAtDeadline52:
              s.diedAtDeadline52 || deadline === FINAL_CAMPAIGN_DEADLINE,
          }));
          setIsResolvingFatalDamage(false);
          setSpinFxStage('settled');
          setPhase('GAME_OVER');
          finalizeRoundEnd(true);
          return;
        }

        setSpinFxStage('settled');

        if (result.triggered666) {
          const dmgText = !lastSixDmgRes
            ? 'Miễn sát thương Sinh Lực'
            : lastSixDmgRes.actualHpLoss === 0 && lastSixDmgRes.shieldAbsorbed > 0
              ? `Giáp đỡ trọn ${lastSixDmgRes.shieldAbsorbed} sát thương (còn ${lastSixDmgRes.nextShield} Giáp)`
              : lastSixDmgRes.shieldAbsorbed > 0
                ? `Giáp đỡ ${lastSixDmgRes.shieldAbsorbed}, mất ${lastSixDmgRes.actualHpLoss} Sinh Lực (còn ${lastSixDmgRes.nextHp}/${maxHp} SL)`
                : `Mất ${lastSixDmgRes.actualHpLoss} Sinh Lực (còn ${lastSixDmgRes.nextHp}/${maxHp} SL)`;

          if (result.reversed666 || (result.nurgleMortarion666Burst ?? 0) > 0) {
            if (sixSixSixToast) {
              showToast(
                `${sixSixSixToast} · ${dmgText}${interest > 0 ? ` · Lãi đợt +${formatMoney(interest)} Φ` : ''}`
              );
            }
          } else {
            const wipeSuffix =
              sixSixSixWipeAmount > 0
                ? ` & mất ${formatMoney(sixSixSixWipeAmount)} Φ Throne đợt`
                : ' (lá chắn giữ toàn bộ Throne đợt)';
            const interestSuffix =
              interest > 0 ? ` · Lãi hết đợt +${formatMoney(interest)} Φ` : '';
            showToast(`3 Ngôi Sao! ${dmgText}${wipeSuffix}${interestSuffix}.`);
          }
          finalizeRoundEnd(false);
          return;
        }

        if (result.matches.length === 0) {
          if (
            (result.necronLaserPayout ?? 0) > 0 ||
            result.sixBonusPayout > 0 ||
            (beastEv?.coinsSpit ?? 0) > 0 ||
            (beastEv?.tidalPoolReleased ?? 0) > 0
          ) {
            audioEngine.playCoinGain();
          } else {
            audioEngine.playDrySpin();
          }
          const beastToast = buildBeastSummaryToast();
          if (result.deityFreeSpinRefunded) {
            showToast('Belisarius Cawl: Tái Khởi Cơ Giáo hoàn +1 lượt quay & +0.3× Đội Hình.');
          } else if (result.ambushFreeSpinRefunded) {
            showToast('Phụ trợ Raven Guard: Quay trượt nhưng được hoàn lại +1 lượt quay.');
          } else if (beastToast) {
            showToast(beastToast);
          }
        } else {
          if (result.netPayout > 0 && !result.jackpotTriggered) {
            audioEngine.playCoinGain();
          }
          const beastToast = buildBeastSummaryToast();
          if (beastToast && !roundEnded) {
            showToast(beastToast);
          }
        }

        if (dwSpinCompleteToast) {
          showToast(dwSpinCompleteToast);
        }

        if (tributeReveal && !willBeFatal666) {
          clearTributeRevealTimer();
          pendingTributeRevealRef.current = tributeReveal;
          tributeRevealTimerRef.current = window.setTimeout(
            () => {
              tributeRevealTimerRef.current = null;
              pendingTributeRevealRef.current = null;
              setPendingTributeChestReveal(tributeReveal);
            },
            isTurboMode ? 240 : fastMode ? 587 : 880
          );
        }

        finalizeRoundEnd(false);
      };

      // Single Timeline Player Loop: advance cursorMs ONLY on blocking steps; Act 5 fires non-blocking right at settled!
      let cursorMs = 0;
      for (const step of finalTimeline) {
        const runAt = cursorMs;
        if (runAt === 0) {
          applyTimelineStep(step);
        } else {
          scheduleTimer(() => applyTimelineStep(step), runAt);
        }
        if (step.blocking) {
          cursorMs += pickMs(step.durationMs);
        }
      }
      if (cursorMs === 0) {
        finishSpinSettled();
      } else {
        scheduleTimer(finishSpinSettled, cursorMs);
      }
    }, settleTotalMs);
  }, [
    isSpinBusy,
    roundInProgress,
    spinsLeft,
    clearAllTimers,
    stats,
    activeBoss,
    currentRoundNumber,
    jackpotsHit,
    drySpinStreak,
    roundBuffs.nextSpinLuckBonus,
    roundBuffs.orksShokkPending,
    fastMode,
    isTurboMode,
    scheduleTimer,
    deadlineConfig.debt,
    deadline,
    maxHp,
    highestSingleSpin,
    updateBestRun,
    showToast,
    triggerHpDamage,
    spendHpDirect,
    playDeferredHpBurnFx,
    gainShield,
    healHp,
    unlockedDeities,
    augmentIds,
    recordCareerStats,
    beastState,
    frozenCells,
    pendingDragonEvolution,
    chaosState,
    ownedCharms,
    triggerScholarXpFx,
    completeDeathwatchQuests,
    armedTributeSpin,
    isKhorneAxeNextSpin,
    clearTributeRevealTimer,
    flushPendingTributeReveal,
  ]);

  // Press Red Button (R) — compute all effects synchronously BEFORE setState (React 18/19 StrictMode safe)
  const handlePressRedButton = useCallback(() => {
    if (
      isSpinBusy ||
      !roundInProgress ||
      stats.redButtonSealed ||
      redButtonUsedThisRound ||
      redButtonReadyCount === 0
    ) {
      return;
    }

    const RED_BUTTON_HP_COSTS: Partial<Record<string, number>> = {
      crimson_fang: 6,
      hemorrhage_chalice: 10,
      heart_of_crimson_abyss: 12,
      crimson_warhorse: 8,
      obsidian_warhorse: 12,
      tyranids_norn_emissary: 6,
    };

    const activatedNames: string[] = [];
    const activatedUids: string[] = [];
    const skippedForHp: string[] = [];
    let remainingHpBudget = Math.max(0, hpRef.current - 1);
    let extraSpinsGranted = 0;
    let bonusXpGranted = 0;
    let dryStreakAdd = 0;
    let tributePointsAdd = 0;
    const weightAdds: Partial<Record<CoreSymbolId, number>> = {};
    let symMultAdd = 0;
    let patMultAdd = 0;
    let roundLuckAdd = 0;
    let nextSpinLuckAdd = 0;
    let blockSixes = false;
    let doomsdayExtraCellsAdd = 0;
    let doomsdayForceMax = false;
    let shieldToGain = 0;
    let hpToHeal = 0;
    let hpSacrifice = 0;
    let nurgleSeedCount = 0;
    let slaaneshEcstasyAdd = 0;
    let orksShokkTriggered = false;
    let orksWaaaghAdd = 0;
    let tyranidsNornTriggered = false;
    let knightCounterAdd = 0;
    let knightCastellanTriggered = false;
    let dwEdictTriggered = false;

    const nextOwnedCharms = ownedCharms.map((oc) => {
      const def = CHARM_MAP[oc.charmId];
      if (!def?.redButton || oc.energy <= 0) return oc;
      const sacrificeCost = RED_BUTTON_HP_COSTS[oc.charmId] ?? 0;
      if (sacrificeCost > 0) {
        if (remainingHpBudget < sacrificeCost) {
          skippedForHp.push(def.name);
          return oc;
        }
        remainingHpBudget -= sacrificeCost;
      }
      activatedNames.push(def.name);
      activatedUids.push(oc.uid);

      switch (oc.charmId) {
        case 'lemon_picture':
          weightAdds.lemon = (weightAdds.lemon || 0) + 16;
          break;
        case 'cherry_picture':
          weightAdds.cherry = (weightAdds.cherry || 0) + 16;
          break;
        case 'bell_picture':
          weightAdds.bell = (weightAdds.bell || 0) + 18;
          symMultAdd += 0.5;
          break;
        case 'loaded_dice':
          nextSpinLuckAdd += 32;
          break;
        case 'six_ward_amulet':
          blockSixes = true;
          symMultAdd += 0.60;
          break;
        case 'clockwork_pendulum':
          extraSpinsGranted += 3;
          break;
        case 'dean_monocle':
          bonusXpGranted += 8;
          break;
        case 'philosopher_clover':
          weightAdds.clover = (weightAdds.clover || 0) + 32;
          roundLuckAdd += 45;
          break;
        case 'coiled_spring':
          dryStreakAdd += 2;
          break;
        case 'eclipse_sniper':
          dryStreakAdd += 3;
          break;
        case 'gilded_censer':
          tributePointsAdd += 25;
          break;
        case 'blessed_bell':
          weightAdds[blessedSymbol] = (weightAdds[blessedSymbol] || 0) + 12;
          break;
        case 'blessed_halo':
          weightAdds[blessedSymbol] = (weightAdds[blessedSymbol] || 0) + 18;
          roundLuckAdd += 35;
          break;
        case 'obsidian_d6':
          doomsdayExtraCellsAdd += 1;
          roundLuckAdd += 14;
          patMultAdd += 0.60;
          break;
        case 'omega_doomsday_die':
          doomsdayForceMax = true;
          break;
        case 'bastion_plate':
          shieldToGain += 14;
          break;
        case 'aegis_prism':
          hpToHeal += 8;
          shieldToGain += 10;
          break;
        case 'celestial_bulwark':
          shieldToGain += 16;
          hpToHeal += 15;
          break;
        case 'crimson_fang':
          hpSacrifice += 6;
          symMultAdd += 1.05;
          roundLuckAdd += 13;
          break;
        case 'hemorrhage_chalice':
          hpSacrifice += 10;
          shieldToGain += 14;
          symMultAdd += 2.8;
          break;
        case 'heart_of_crimson_abyss':
          hpSacrifice += 12;
          extraSpinsGranted += 3;
          roundLuckAdd += 45;
          break;
        case 'crimson_warhorse':
          hpSacrifice += 8;
          patMultAdd += 1.8;
          roundLuckAdd += 25;
          break;
        case 'obsidian_warhorse':
          hpSacrifice += 12;
          extraSpinsGranted += 2;
          symMultAdd += 6.0;
          break;
        case 'nurgle_lantern_pestilence':
          nurgleSeedCount += 3;
          hpToHeal += 10;
          break;
        case 'slaanesh_phoenix_symphony':
          slaaneshEcstasyAdd += 3;
          roundLuckAdd += 35;
          break;
        case 'orks_shokk_attack_gun':
          orksShokkTriggered = true;
          orksWaaaghAdd += 6;
          break;
        case 'tyranids_norn_emissary':
          hpSacrifice += 6;
          tyranidsNornTriggered = true;
          break;
        case 'knights_sacristan_edict':
          knightCounterAdd += 1;
          break;
        case 'knights_castellan_core':
          knightCastellanTriggered = true;
          break;
        case 'deathwatch_inquisitor_edict':
          dwEdictTriggered = true;
          break;
      }
      return { ...oc, energy: oc.energy - 1 };
    });

    if (activatedNames.length === 0) {
      if (skippedForHp.length > 0) {
        showToast(
          `Không đủ Sinh Lực để hiến tế Nút Khai Hỏa (${skippedForHp.join(', ')}) — cần giữ tối thiểu 1 SL.`
        );
      }
      return;
    }

    setOwnedCharms(nextOwnedCharms);
    setRoundBuffs((prev) => {
      const mergedWeights = { ...prev.symbolWeightBoost };
      (Object.keys(weightAdds) as CoreSymbolId[]).forEach((sym) => {
        mergedWeights[sym] = (mergedWeights[sym] || 0) + (weightAdds[sym] || 0);
      });
      return {
        ...prev,
        symbolWeightBoost: mergedWeights,
        symbolMultBonus: prev.symbolMultBonus + symMultAdd,
        patternMultBonus: prev.patternMultBonus + patMultAdd,
        roundLuckBonus: prev.roundLuckBonus + roundLuckAdd,
        nextSpinLuckBonus: prev.nextSpinLuckBonus + nextSpinLuckAdd,
        blockAllSixesThisRound: prev.blockAllSixesThisRound || blockSixes,
        doomsdayExtraCellsBonus:
          prev.doomsdayExtraCellsBonus + doomsdayExtraCellsAdd,
        doomsdayForceMaxRoll: prev.doomsdayForceMaxRoll || doomsdayForceMax,
        redButtonActivationsThisRound: prev.redButtonActivationsThisRound + 1,
        orksShokkPending: prev.orksShokkPending || orksShokkTriggered,
        knightForcedNextDrop: prev.knightForcedNextDrop || knightCastellanTriggered,
      };
    });

    if (hpSacrifice > 0) {
      spendHpDirect(hpSacrifice, 'Hiến tế kỹ năng Nút Khai Hỏa');
    }
    if (hpToHeal > 0) {
      healHp(hpToHeal);
    }
    if (shieldToGain > 0) {
      gainShield(shieldToGain);
    }
    if (extraSpinsGranted > 0) {
      setSpinsLeft((s) => s + extraSpinsGranted);
    }
    if (bonusXpGranted > 0) {
      addXpWithLevelUp(bonusXpGranted);
    }
    if (dryStreakAdd > 0) {
      setDrySpinStreak((s) => s + dryStreakAdd);
    }
    if (tributePointsAdd > 0) {
      setTributePoints((p) => p + tributePointsAdd);
      const tributeCount =
        stats.activeTraits.find((t) => t.trait.id === 'tribute')?.count ?? 0;
      if (tributeCount >= 4) {
        setDeityProgress((prev) => ({
          ...prev,
          tributePointsEarned: prev.tributePointsEarned + tributePointsAdd,
        }));
      }
    }
    if (stats.orksTier > 0 && !orksShokkTriggered) {
      orksWaaaghAdd += 2;
    }
    const tyranidsNornBiomass = tyranidsNornTriggered
      ? Math.max(1, Math.round(35 * stats.tyranidsBiomassSpeedMult))
      : 0;
    if (
      nurgleSeedCount > 0 ||
      slaaneshEcstasyAdd > 0 ||
      orksWaaaghAdd > 0 ||
      tyranidsNornTriggered ||
      knightCounterAdd > 0
    ) {
      setChaosState((prev) => {
        const nextBlighted = prev.blightedCells.map((c) => ({ ...c }));
        if (nurgleSeedCount > 0) {
          const allCoords: PatternCoord[] = [];
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 5; c++) allCoords.push({ row: r, col: c });
          }
          // Prefer unblighted cells first, then lowest stacks
          const sorted = allCoords.sort((a, b) => {
            const sa = nextBlighted.find((x) => x.row === a.row && x.col === a.col)?.stacks ?? 0;
            const sb = nextBlighted.find((x) => x.row === b.row && x.col === b.col)?.stacks ?? 0;
            return sa - sb + (Math.random() - 0.5) * 0.4;
          });
          for (let i = 0; i < Math.min(nurgleSeedCount, sorted.length); i++) {
            const target = sorted[i];
            const existing = nextBlighted.find(
              (x) => x.row === target.row && x.col === target.col
            );
            if (existing) {
              existing.stacks = Math.min(7, existing.stacks + 3);
            } else {
              nextBlighted.push({ row: target.row, col: target.col, stacks: 4 });
            }
          }
        }
        const nextEcstasy =
          slaaneshEcstasyAdd > 0
            ? Math.min(
                Math.max(6, stats.slaaneshMaxEcstasy),
                prev.slaaneshEcstasy + slaaneshEcstasyAdd
              )
            : prev.slaaneshEcstasy;
        const nextWaaagh =
          orksWaaaghAdd > 0
            ? Math.min(12, (prev.orksWaaagh ?? 0) + orksWaaaghAdd)
            : (prev.orksWaaagh ?? 0);
        return {
          ...prev,
          blightedCells: nextBlighted,
          slaaneshEcstasy: nextEcstasy,
          orksWaaagh: nextWaaagh,
          tyranidsBiomass: (prev.tyranidsBiomass ?? 0) + tyranidsNornBiomass,
          tyranidsNornExtraClones:
            (prev.tyranidsNornExtraClones ?? 0) + (tyranidsNornTriggered ? 1 : 0),
          knightSpinCounter: (prev.knightSpinCounter ?? 0) + knightCounterAdd,
        };
      });
    }
    if (tyranidsNornBiomass > 0) {
      const tyranidsCount =
        stats.activeTraits.find((t) => t.trait.id === 'tyranids')?.count ?? 0;
      if (tyranidsCount >= 4) {
        setDeityProgress((prev) => ({
          ...prev,
          tyranidsBiomassHarvested: (prev.tyranidsBiomassHarvested ?? 0) + tyranidsNornBiomass,
        }));
      }
    }

    setRedButtonUsedThisRound(true);

    // Track Red Button use for Deathwatch restriction quests & handle deathwatch_inquisitor_edict +1 progress boost
    let dwEdictBoostNote = '';
    if (dwEdictTriggered && deathwatchStateRef.current.activeQuests.length > 0) {
      const curDw = deathwatchStateRef.current;
      const candidates = curDw.activeQuests
        .filter((q) => q.status === 'active' && q.canBoostProgress)
        .sort((a, b) => b.tier - a.tier);
      const targetQ = candidates[0];
      if (targetQ) {
        const nextProgress = Math.min(targetQ.target, targetQ.progress + 1);
        const nowDone = nextProgress >= targetQ.target;
        const boostedQ: DeathwatchQuestInstance = {
          ...targetQ,
          progress: nextProgress,
          status: nowDone ? 'completed' : 'active',
          completedInRound: nowDone ? Math.max(1, currentRoundNumber) : targetQ.completedInRound,
        };
        const nextDwState: DeathwatchState = {
          ...curDw,
          activeQuests: curDw.activeQuests.map((q) => (q.uid === targetQ.uid ? boostedQ : q)),
        };
        deathwatchStateRef.current = nextDwState;
        setDeathwatchState(nextDwState);
        if (nowDone) {
          const completedRes = completeDeathwatchQuests(
            [boostedQ],
            nextDwState,
            Math.max(1, currentRoundNumber)
          );
          dwEdictBoostNote = ` · Dụ Lệnh hoàn tất "${targetQ.name}"!`;
          if (completedRes.toastText) {
            showToast(completedRes.toastText);
          }
        } else {
          dwEdictBoostNote = ` · Dụ Lệnh +1 tiến độ "${targetQ.name}" (${nextProgress}/${targetQ.target})`;
        }
      }
    }
    mutateDeathwatchFlags((f) => ({
      ...f,
      redButtonUsesInDeadline: f.redButtonUsesInDeadline + 1,
    }));

    recordCareerStats((s) => ({
      ...s,
      totalRedButtonPresses: s.totalRedButtonPresses + 1,
      maxTyranidsBiomassReached: Math.max(
        s.maxTyranidsBiomassReached ?? 0,
        (chaosState.tyranidsBiomass ?? 0) + tyranidsNornBiomass
      ),
    }));
    audioEngine.playRedButton();
    const hasMechanicusRedBonus =
      stats.clockworkRedButtonBonus > 0 || stats.clockworkActiveRedButtonMult > 1.001;
    const nextRedSeq = (redButtonIgnitionSeqRef.current += 1);
    setRedButtonIgnitionFx({
      seq: nextRedSeq,
      isMechanicus: hasMechanicusRedBonus,
      mechanicusMult:
        stats.clockworkActiveRedButtonMult > 1.001
          ? stats.clockworkActiveRedButtonMult
          : 1 + stats.clockworkRedButtonBonus,
    });
    window.setTimeout(() => {
      setRedButtonIgnitionFx((cur) => (cur && cur.seq === nextRedSeq ? null : cur));
    }, 560);
    if (activatedUids.length > 0) {
      const nextArcSeq = (redButtonArcSeqRef.current += 1);
      setRedButtonArcFx({
        seq: nextArcSeq,
        activatedUids,
        isMechanicus: hasMechanicusRedBonus,
      });
      window.setTimeout(() => {
        setRedButtonArcFx((cur) => (cur && cur.seq === nextArcSeq ? null : cur));
      }, 820);
    }
    const clockworkNote =
      stats.clockworkRedButtonBonus > 0
        ? ` · Cơ Giáo Mars +${Math.round(stats.clockworkRedButtonBonus * 100)}% thưởng cuối cả Đợt`
        : '';
    const xenosNote = [
      orksWaaaghAdd > 0 ? `+${orksWaaaghAdd} WAAAGH!` : null,
      orksShokkTriggered ? 'Shokk Gun sẵn sàng lượt tới' : null,
      tyranidsNornBiomass > 0 ? `+${tyranidsNornBiomass} Sinh Khối & +1 Nhân Bản` : null,
    ]
      .filter(Boolean)
      .join(' · ');
    const xenosSuffix = xenosNote ? ` · ${xenosNote}` : '';
    showToast(
      skippedForHp.length > 0
        ? `Kích hoạt Nút Khai Hỏa: ${activatedNames.join(', ')}${clockworkNote}${xenosSuffix}${dwEdictBoostNote} (bỏ qua ${skippedForHp.join(', ')} do không đủ Sinh Lực).`
        : `Kích hoạt Nút Khai Hỏa: ${activatedNames.join(', ')}${clockworkNote}${xenosSuffix}${dwEdictBoostNote}.`
    );
  }, [
    isSpinBusy,
    roundInProgress,
    currentRoundNumber,
    stats.redButtonSealed,
    stats.activeTraits,
    stats.clockworkRedButtonBonus,
    stats.clockworkActiveRedButtonMult,
    stats.slaaneshMaxEcstasy,
    stats.orksTier,
    stats.tyranidsBiomassSpeedMult,
    chaosState.tyranidsBiomass,
    redButtonUsedThisRound,
    redButtonReadyCount,
    ownedCharms,
    blessedSymbol,
    addXpWithLevelUp,
    spendHpDirect,
    healHp,
    gainShield,
    showToast,
    recordCareerStats,
    completeDeathwatchQuests,
    mutateDeathwatchFlags,
  ]);

  // Universal 6-6-6 Tactical Counterplay: LÁ CHẮN THANH TẨY (6 Lệnh Ấn, Chiến Dịch >= 10, blocks 100% of Ấn 666 for current round)
  const handleBuyEmergencySixWard = useCallback(() => {
    const WARD_COST = 6;
    if (isSpinBusy || !roundInProgress || deadline < 10) return;
    if (roundBuffs.blockAllSixesThisRound || contrabandWeapons.silverBulletsActive) {
      showToast('Đợt này đã có Lá Chắn chặn 100% Ngôi Sao rồi.');
      return;
    }
    if (tickets < WARD_COST) {
      showToast(`Cần ${WARD_COST} Lệnh Ấn để kích hoạt Lá Chắn Thanh Tẩy trong đợt này.`);
      return;
    }
    setTickets((t) => t - WARD_COST);
    setRoundBuffs((prev) => ({ ...prev, blockAllSixesThisRound: true }));
    audioEngine.playBuy();
    showToast(
      `Lá Chắn Thanh Tẩy (-${WARD_COST} Ấn): Chặn 100% ô Ngôi Sao & lời nguyền 3 Ngôi Sao trong suốt đợt này!`
    );
  }, [
    isSpinBusy,
    roundInProgress,
    deadline,
    roundBuffs.blockAllSixesThisRound,
    contrabandWeapons.silverBulletsActive,
    tickets,
    showToast,
  ]);

  // Pay Debt (Requires >= 1 round played; applies Vault Carryover Cap, Tribute Streak & Contraband bounties)
  const handlePayDebt = useCallback(() => {
    if (isPayoffAnimatingRef.current) return;
    if (isSpinBusy || roundsUsed < 1 || coins < deadlineConfig.debt) return;
    if (flushPendingTributeReveal()) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setEatenCellsDisplay([]);
    setBeastFlightFx(null);
    setBeastSkillFx(null);
    setSilverBulletFx(null);
    setTyranidsCloneFx(null);
    setOrksFx(null);
    setKnightColossusBlock(null);
    setKnightColossusFx(null);
    setChaosFx(null);
    setKhorneAxeJackpotVisual(false);
    setNurgleSpreadFx(null);
    setActiveTimelineStep(null);
    setMultBurstFx(null);
    setExterminatusBeamFx((prev) => (prev.active ? { ...prev, active: false } : prev));
    setSideHarvestChipFx(null);
    const wasEarly = roundsUsed < 3;
    const ticketReward = getEarlyPayoffTicketReward(
      roundsUsed,
      stats.extraEarlyPayoffTickets
    );

    // Resolve remaining Deathwatch quests on payoff BEFORE entering next deadline
    let dwPayoffNote = '';
    let dwExtraShieldGrant = 0;
    if (deathwatchStateRef.current.activeQuests.length > 0) {
      const dwEnd = evaluateDeathwatchDeadlineEnd(deathwatchStateRef.current, {
        paidDebtSuccessfully: true,
        coinsBeforePayoff: coins,
        debt: deadlineConfig.debt,
        roundsUsed,
        hp: hpRef.current,
        maxHp,
        isBossDeadline: Boolean(deadlineConfig.boss),
      });
      deathwatchStateRef.current = dwEnd.nextState;
      setDeathwatchState(dwEnd.nextState);
      const dwParts: string[] = [];
      if (dwEnd.newlyCompleted.length > 0) {
        const comp = completeDeathwatchQuests(dwEnd.newlyCompleted, dwEnd.nextState, roundsUsed);
        dwExtraShieldGrant = comp.shieldPerDeadlineGain;
        dwParts.push(`Hoàn thành ${dwEnd.newlyCompleted.length} Thánh Lệnh`);
      }
      if (dwEnd.failedQuests.length > 0) {
        const pen = applyDeathwatchFailurePenalties(dwEnd.failedQuests);
        if (pen.totalPenalty > 0) {
          dwParts.push(
            pen.actualHpLoss > 0
              ? `Phạt Tử Vệ -${pen.actualHpLoss} SL`
              : `Giáp đỡ trọn phạt Tử Vệ (${pen.shieldAbsorbed})`
          );
        }
      }
      if (dwParts.length > 0) {
        dwPayoffNote = ` · ${dwParts.join(' · ')}`;
      }
    }

    // 1B. Ticket Flight Overlay for early payoff (Round 1 / Round 2)
    if (ticketReward > 0) {
      audioEngine.playTicketFlight(ticketReward + 1);
      const nextTicketSeq = (ticketFlightSeqRef.current += 1);
      setTicketFlightFx({
        seq: nextTicketSeq,
        ticketCount: ticketReward,
      });
      window.setTimeout(() => {
        setTicketFlightFx((cur) => (cur && cur.seq === nextTicketSeq ? null : cur));
      }, 880);
    }

    // 1A. Inquisitorial Red Wax Seal Stamp + Boss Pixel Avatar Shatter when clearing a Boss deadline
    const defeatedBossDef = deadlineConfig.boss ?? null;
    const bossTransitionDelayMs = defeatedBossDef
      ? isTurboMode
        ? 260
        : 560
      : 0;
    if (defeatedBossDef) {
      isPayoffAnimatingRef.current = true;
      setIsPayoffAnimating(true);
      audioEngine.playInquisitorialSeal();
      const nextSealSeq = (bossKillSealSeqRef.current += 1);
      setBossKillSealFx({
        seq: nextSealSeq,
        boss: defeatedBossDef,
        isFinalBoss: deadline === FINAL_CAMPAIGN_DEADLINE,
      });
      window.setTimeout(() => {
        setBossKillSealFx((cur) => (cur && cur.seq === nextSealSeq ? null : cur));
      }, 620);
    }

    // #7 Golden Throne stream draining into Tribute bar + Imperial Completion Stamp
    const nextTitheSeq = (payoffTitheSeqRef.current += 1);
    setPayoffTitheFx({
      seq: nextTitheSeq,
      deadline,
      debtAmount: deadlineConfig.debt,
      wasEarly,
      ticketReward: ticketReward + (deadlineConfig.boss?.rewardTickets ?? 0),
      hasBossSeal: Boolean(defeatedBossDef),
    });
    window.setTimeout(() => {
      setPayoffTitheFx((cur) => (cur && cur.seq === nextTitheSeq ? null : cur));
    }, isTurboMode ? 620 : 1120);

    const bossTickets = deadlineConfig.boss?.rewardTickets ?? 0;
    const bossXp = deadlineConfig.boss?.rewardXp ?? 0;
    const bossIndexDefeated = deadlineConfig.boss?.index ?? 0;

    // Vault Carryover Cap prevents infinite coin snowball across deadlines (expanded by Tycoon)
    const nextDeadlineNum = deadline + 1;
    const nextCfg = getDeadlineConfig(nextDeadlineNum);
    const remainingAfterDebt = Math.max(0, coins - deadlineConfig.debt);
    
    // ĐẶC QUYỀN TRẢ SỚM: Nới trần két vừa phải (+6% Hiệp 1 / +3% Hiệp 2)
    const earlyVaultBonus = roundsUsed === 1 ? 0.06 : (roundsUsed === 2 ? 0.03 : 0);
    const finalVaultRatio = stats.vaultCarryoverRatio + earlyVaultBonus;

    const maxCarryover = Math.max(
      nextCfg.cost7Spins * 2,
      Math.round(nextCfg.debt * finalVaultRatio)
    );
    const keptCoins = Math.min(remainingAfterDebt, maxCarryover);
    const sweptExcess = Math.max(0, remainingAfterDebt - keptCoins);

    setCoins(keptCoins);
    coinsRef.current = keptCoins;
    setTickets((t) => t + ticketReward + bossTickets);
    setLastDeadlineWasEarly(wasEarly);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setContrabandWeapons(createEmptyContrabandWeapons());
    setFrozenCells([]);
    setBeastState((prev) =>
      prev.tidalPool !== 0 || prev.tidalStacks !== 0
        ? { ...prev, tidalPool: 0, tidalStacks: 0 }
        : prev
    );

    // Tribute Hold Streak increments when passing a deadline WITHOUT cashing out
    if (stats.tributeTier > 0) {
      if (!tributeClaimedThisDeadline) {
        setTributeStreak((s) => Math.min(5, s + 1));
      }
    } else {
      setTributeStreak(0);
    }

    // Contraband aggressive bounties: Boss Kill + Early Payoff Black Tokens
    let contrabandBonusTokens = 0;
    if (deadlineConfig.boss && stats.contrabandBossKillTokens > 0) {
      contrabandBonusTokens += stats.contrabandBossKillTokens;
    }
    if (wasEarly && stats.contrabandEarlyPayoffTokens > 0) {
      contrabandBonusTokens += stats.contrabandEarlyPayoffTokens;
    }
    if (contrabandBonusTokens > 0) {
      setBlackCoins((b) => b + contrabandBonusTokens);
    }

    // Deity Quest Progress on Deadline Payoff (Plutus-Rex early payoff & Imperator-Ω deadline clear)
    const tycoonCount =
      stats.activeTraits.find((t) => t.trait.id === 'tycoon')?.count ?? 0;
    const sovereignCount =
      stats.activeTraits.find((t) => t.trait.id === 'sovereign')?.count ?? 0;
    if ((wasEarly && tycoonCount >= 4) || sovereignCount >= 1) {
      setDeityProgress((prev) => ({
        ...prev,
        tycoonEarlyPayoffs:
          prev.tycoonEarlyPayoffs + (wasEarly && tycoonCount >= 4 ? 1 : 0),
        sovereignDeadlinesCleared:
          prev.sovereignDeadlinesCleared + (sovereignCount >= 1 ? 1 : 0),
      }));
    }

    // Recharge Red Button charms
    const rechargeAmt = 1 + stats.redButtonBonusCharges;
    const updatedCharms = ownedCharms.map((oc) => {
      const maxE = getMaxEnergyForCharm(oc.charmId, stats.redButtonBonusCharges);
      if (maxE <= 0) return oc;
      return { ...oc, energy: Math.min(maxE, oc.energy + rechargeAmt) };
    });
    setOwnedCharms(updatedCharms);

    // XP gain: +2 base + Boss XP + Scholar/Charm deadline XP
    const xpGain = 2 + bossXp + stats.xpBonusPerDeadline;
    const projectedLevel = addXpWithLevelUp(xpGain);

    audioEngine.playDeadlineClear();

    const nextBossesDefeated = deadlineConfig.boss
      ? Math.min(TOTAL_BOSSES, bossesDefeatedRef.current + 1)
      : bossesDefeatedRef.current;
    if (deadlineConfig.boss) {
      setBossesDefeatedCount(nextBossesDefeated);
      bossesDefeatedRef.current = nextBossesDefeated;
    }

    updateBestRun({
      highestDeadline: deadline,
      highestBossDefeated: Math.max(bossIndexDefeated, nextBossesDefeated),
    });

    // Victory after defeating Boss #50 at Deadline 52!
    const wasExactZero = deadline >= 10 && remainingAfterDebt === 0;
    const wasAtOneHp = deadline >= 20 && hpRef.current === 1;
    const wasOneSpinBossKill =
      deadline >= 20 && Boolean(deadlineConfig.boss) && deadlineSpinsUsedRef.current === 1;
    const defeatedBossId = deadlineConfig.boss?.id;
    const hasFourHorsemenActive = stats.activeTraits.some(
      (t) => t.trait.id === 'four_horsemen' && t.activeTierIndex >= 0
    );
    runConsecutiveUnpaidRef.current = 0;

    deadlineStatsRef.current = [
      ...deadlineStatsRef.current,
      {
        deadline,
        coinsEarned: deadlineCoinsEarnedRef.current,
        spinsUsed: deadlineSpinsUsedRef.current,
        early: wasEarly,
        bossId: defeatedBossId,
      },
    ];

    if (deadline === FINAL_CAMPAIGN_DEADLINE) {
      const wonCapstones = stats.activeTraits
        .filter(
          (t) =>
            t.activeTierIndex >= 0 &&
            t.activeTierIndex === t.trait.breakpoints.length - 1 &&
            Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone)
        )
        .map((t) => t.trait.id);
      if (stats.beastTamerActive && beastState.evolved && !wonCapstones.includes('beast_tamer')) {
        wonCapstones.push('beast_tamer');
      }
      updateBestRun({
        highestDeadline: FINAL_CAMPAIGN_DEADLINE,
        highestBossDefeated: TOTAL_BOSSES,
        victories: 1,
      });
      recordCareerStats((s) => ({
        ...s,
        totalVictories: s.totalVictories + 1,
        totalEarlyPayoffs: s.totalEarlyPayoffs + (wasEarly ? 1 : 0),
        totalRound1Payoffs: s.totalRound1Payoffs + (roundsUsed === 1 ? 1 : 0),
        totalBossesDefeated: s.totalBossesDefeated + (defeatedBossId ? 1 : 0),
        defeatedBossIds:
          defeatedBossId && !s.defeatedBossIds.includes(defeatedBossId)
            ? [...s.defeatedBossIds, defeatedBossId]
            : s.defeatedBossIds,
        encounteredBossIds:
          defeatedBossId && !s.encounteredBossIds.includes(defeatedBossId)
            ? [...s.encounteredBossIds, defeatedBossId]
            : s.encounteredBossIds,
        wonRunCapstoneTraitIds:
          wonCapstones.length > 0
            ? Array.from(new Set([...s.wonRunCapstoneTraitIds, ...wonCapstones]))
            : s.wonRunCapstoneTraitIds,
        exactZeroLeftoverPayoff: s.exactZeroLeftoverPayoff || wasExactZero,
        clearedDeadlineAtOneHp: s.clearedDeadlineAtOneHp || wasAtOneHp,
        oneSpinBossKill: s.oneSpinBossKill || wasOneSpinBossKill,
        wonRunNoDamage: s.wonRunNoDamage || !runTookHpDamageRef.current,
        wonRunNoUnpaidDebt: s.wonRunNoUnpaidDebt || !runHadUnpaidDebtRef.current,
        wonRunWithFourHorsemen: s.wonRunWithFourHorsemen || hasFourHorsemenActive,
        wonRunWithChaosUndivided:
          Boolean(s.wonRunWithChaosUndivided) || Boolean(stats.chaosUndividedActive),
        wonRunAtOneHp: s.wonRunAtOneHp || hpRef.current === 1,
        wonRunAtExact50Hp: s.wonRunAtExact50Hp || hpRef.current === 50,
      }));
      if (bossTransitionDelayMs > 0) {
        scheduleTimer(() => {
          isPayoffAnimatingRef.current = false;
          setIsPayoffAnimating(false);
          setPhase('VICTORY');
        }, bossTransitionDelayMs);
      } else {
        setPhase('VICTORY');
      }
      return;
    }

    recordCareerStats((s) => ({
      ...s,
      totalEarlyPayoffs: s.totalEarlyPayoffs + (wasEarly ? 1 : 0),
      totalRound1Payoffs: s.totalRound1Payoffs + (roundsUsed === 1 ? 1 : 0),
      totalBossesDefeated: s.totalBossesDefeated + (defeatedBossId ? 1 : 0),
      defeatedBossIds:
        defeatedBossId && !s.defeatedBossIds.includes(defeatedBossId)
          ? [...s.defeatedBossIds, defeatedBossId]
          : s.defeatedBossIds,
      encounteredBossIds:
        defeatedBossId && !s.encounteredBossIds.includes(defeatedBossId)
          ? [...s.encounteredBossIds, defeatedBossId]
          : s.encounteredBossIds,
      exactZeroLeftoverPayoff: s.exactZeroLeftoverPayoff || wasExactZero,
      clearedDeadlineAtOneHp: s.clearedDeadlineAtOneHp || wasAtOneHp,
      oneSpinBossKill: s.oneSpinBossKill || wasOneSpinBossKill,
    }));

    const healedOnPayoff = stats.healOnPayoff > 0 ? healHp(stats.healOnPayoff) : 0;
    const healNote = healedOnPayoff > 0 ? ` · +${healedOnPayoff} SL` : '';
    const contrabandNote =
      contrabandBonusTokens > 0 ? ` · +${contrabandBonusTokens} LĐ` : '';
    const vaultNote =
      sweptExcess > 0
        ? ` · Kho giữ tối đa ${formatMoney(keptCoins)} Φ`
        : (wasEarly ? ` · Đặc quyền nới Trần kho +${roundsUsed === 1 ? '6%' : '3%'}` : '');

    if (deadlineConfig.grantAugmentAfter) {
      const choices = rollAugmentChoices(deadline, augmentIds);
      if (choices.length > 0) {
        const offeredIds = choices.map((c) => c.id);
        recordCareerStats((s) => {
          const missing = offeredIds.filter(
            (id) => !s.encounteredAugmentIds.includes(id)
          );
          return missing.length > 0
            ? {
                ...s,
                encounteredAugmentIds: [...s.encounteredAugmentIds, ...missing],
              }
            : s;
        });
        const maxAugmentRerolls = stats.alchemistTier >= 2 ? 2 : 1;
        setAugmentChoices(choices);
        setAugmentRerolled(choices.map(() => false));
        setAugmentRerollsLeft(choices.map(() => maxAugmentRerolls));
        if (stats.alchemistTier >= 3) {
          const upgradedIdx = Math.floor(Math.random() * choices.length);
          setPendingUpgradedAugmentSlot(upgradedIdx);
          setPendingUpgradedAugmentBonus(
            createBiologisAugmentBonus(choices[upgradedIdx])
          );
        } else {
          setPendingUpgradedAugmentSlot(null);
          setPendingUpgradedAugmentBonus(null);
        }
        setPendingNextDeadline(nextDeadlineNum);
        showToast(
          `Hoàn Thành Chiến Dịch ${deadline} · +${ticketReward + bossTickets} Lệnh Ấn${healNote}${contrabandNote} · Chọn Cổ Vật STC.`
        );
        if (bossTransitionDelayMs > 0) {
          scheduleTimer(() => {
            isPayoffAnimatingRef.current = false;
            setIsPayoffAnimating(false);
            setPhase('AUGMENT_PICK');
          }, bossTransitionDelayMs);
        } else {
          setPhase('AUGMENT_PICK');
        }
        return;
      }
    }

    showToast(
      `Hoàn Thành Chiến Dịch ${deadline} · +${ticketReward + bossTickets} Lệnh Ấn${
        wasEarly ? ' (Cống sớm)' : ''
      } · +${xpGain} XP${healNote}${contrabandNote}${vaultNote}${dwPayoffNote}.`
    );
    if (bossTransitionDelayMs > 0) {
      scheduleTimer(() => {
        isPayoffAnimatingRef.current = false;
        setIsPayoffAnimating(false);
        enterDeadline(
          nextDeadlineNum,
          updatedCharms,
          projectedLevel,
          stats.shieldPerDeadline + dwExtraShieldGrant,
          undefined,
          true
        );
      }, bossTransitionDelayMs);
    } else {
      enterDeadline(
        nextDeadlineNum,
        updatedCharms,
        projectedLevel,
        stats.shieldPerDeadline + dwExtraShieldGrant,
        undefined,
        true
      );
    }
  }, [
    isSpinBusy,
    roundsUsed,
    coins,
    deadlineConfig,
    maxHp,
    clearAllTimers,
    scheduleTimer,
    stats.activeTraits,
    stats.extraEarlyPayoffTickets,
    stats.vaultCarryoverRatio,
    stats.tributeTier,
    stats.contrabandBossKillTokens,
    stats.contrabandEarlyPayoffTokens,
    stats.redButtonBonusCharges,
    stats.xpBonusPerDeadline,
    stats.healOnPayoff,
    stats.shieldPerDeadline,
    stats.beastTamerActive,
    stats.chaosUndividedActive,
    stats.alchemistTier,
    beastState.evolved,
    tributeClaimedThisDeadline,
    flushPendingTributeReveal,
    ownedCharms,
    addXpWithLevelUp,
    healHp,
    deadline,
    augmentIds,
    updateBestRun,
    enterDeadline,
    showToast,
    recordCareerStats,
    isTurboMode,
    completeDeathwatchQuests,
    applyDeathwatchFailurePenalties,
  ]);

  // Select Augment
  const handleSelectAugment = useCallback(
    (aug: AugmentDef, slotIndex?: number) => {
      setAugmentIds((prev) => [...prev, aug.id]);
      const pickedUpgradedBonus =
        slotIndex !== undefined &&
        slotIndex === pendingUpgradedAugmentSlot &&
        pendingUpgradedAugmentBonus
          ? { ...pendingUpgradedAugmentBonus, augmentId: aug.id }
          : null;
      if (pickedUpgradedBonus) {
        setBiologisUpgradedAugments((prev) => [...prev, pickedUpgradedBonus]);
      }
      setPendingUpgradedAugmentSlot(null);
      setPendingUpgradedAugmentBonus(null);
      recordCareerStats((s) => ({
        ...s,
        totalAugmentsPicked: s.totalAugmentsPicked + 1,
        totalBiologisUpgradedStcPicked:
          (s.totalBiologisUpgradedStcPicked ?? 0) + (pickedUpgradedBonus ? 1 : 0),
        discoveredAugmentIds: s.discoveredAugmentIds.includes(aug.id)
          ? s.discoveredAugmentIds
          : [...s.discoveredAugmentIds, aug.id],
        encounteredAugmentIds: s.encounteredAugmentIds.includes(aug.id)
          ? s.encounteredAugmentIds
          : [...s.encounteredAugmentIds, aug.id],
      }));
      audioEngine.playLevelUp();

      let bonusXp = 0;
      let extraMaxHpDelta = 0;
      let extraDeadlineShield = 0;
      let instantShield = 0;
      let instantHeal = 0;
      let fullHeal = false;
      let addedRedCharges = 0;

      if (aug.id === 'silver_fast_learner') {
        bonusXp = 14;
      } else if (aug.id === 'gold_rogue_trade_charter') {
        setTickets((t) => t + 3);
        setCoins((c) => c + 450);
        coinsRef.current += 450;
      } else if (aug.id === 'silver_ticket_windfall') {
        setTickets((t) => t + 3);
      } else if (aug.id === 'silver_merchant_ledger') {
        setCoins((c) => c + 300);
        coinsRef.current += 300;
      } else if (aug.id === 'gold_compound_vault') {
        setCoins((c) => c + 500);
        coinsRef.current += 500;
      } else if (aug.id === 'gold_overclocked_lever') {
        setTickets((t) => t + 3);
      } else if (aug.id === 'gold_ticket_mint') {
        setTickets((t) => t + 5);
      } else if (aug.id === 'gold_academy_grant') {
        bonusXp = 24;
      } else if (aug.id === 'prismatic_golden_expansion') {
        setTickets((t) => t + 7);
        bonusXp = 45;
      } else if (aug.id === 'prismatic_level13_ascension') {
        bonusXp = 55;
      } else if (aug.id === 'prismatic_mythic_forge') {
        setTickets((t) => t + 6);
      } else if (aug.id === 'silver_smuggler_stash') {
        setBlackCoins((b) => b + 45);
      } else if (aug.id === 'prismatic_black_armada') {
        setBlackCoins((b) => b + 140);
      } else if (aug.id === 'prismatic_tribute_overflow') {
        setTributePoints((p) => p + 180);
        const tributeCount =
          stats.activeTraits.find((t) => t.trait.id === 'tribute')?.count ?? 0;
        if (tributeCount >= 4) {
          setDeityProgress((prev) => ({
            ...prev,
            tributePointsEarned: prev.tributePointsEarned + 180,
          }));
        }
      } else if (aug.id === 'silver_iron_ward') {
        extraMaxHpDelta = 15;
        instantShield = 12;
        extraDeadlineShield = 6;
      } else if (aug.id === 'silver_blood_dividend') {
        spendHpDirect(10, 'Huyết Lễ Blood Angels (-10 SL)');
        setTickets((t) => t + 4);
      } else if (aug.id === 'silver_vital_spring') {
        instantHeal = 25;
      } else if (aug.id === 'gold_aegis_fortress') {
        extraMaxHpDelta = 30;
        extraDeadlineShield = 10;
      } else if (aug.id === 'gold_sanguinary_rite') {
        extraMaxHpDelta = 20;
        instantHeal = 20;
        instantShield = 14;
      } else if (aug.id === 'prismatic_immortal_citadel') {
        extraMaxHpDelta = 45;
        fullHeal = true;
        instantShield = 20;
        extraDeadlineShield = 10;
      } else if (aug.id === 'prismatic_crimson_ascension') {
        const targetHp = Math.max(15, Math.round(maxHpRef.current * 0.35));
        if (hpRef.current > targetHp) {
          spendHpDirect(hpRef.current - targetHp, 'Cơn Cuồng Nộ Đỏ');
        }
        instantShield = 18;
      } else if (aug.id === 'prismatic_soul_forged_vault') {
        extraMaxHpDelta = -30;
        extraDeadlineShield = 6;
        setTickets((t) => t + 5);
      } else if (aug.id === 'silver_crimson_battery') {
        addedRedCharges = 1;
      } else if (aug.id === 'prismatic_red_overdrive') {
        addedRedCharges = 4;
      }

      const nextMaxHpCap = Math.max(25, maxHpRef.current + extraMaxHpDelta);
      const shieldCapRatio =
        stats.maxHp > 0 ? Math.max(0.40, stats.maxShield / stats.maxHp) : 0.40;
      const nextMaxShieldCap = Math.max(20, Math.round(nextMaxHpCap * shieldCapRatio));
      if (hpRef.current > nextMaxHpCap) {
        hpRef.current = nextMaxHpCap;
        setHp(nextMaxHpCap);
      }
      if (shieldRef.current > nextMaxShieldCap) {
        shieldRef.current = nextMaxShieldCap;
        setShield(nextMaxShieldCap);
      }
      if (fullHeal) {
        healHp(nextMaxHpCap, nextMaxHpCap);
      } else if (instantHeal > 0) {
        healHp(instantHeal, nextMaxHpCap);
      }

      let nextOwnedCharms = ownedCharms;
      if (addedRedCharges > 0) {
        nextOwnedCharms = ownedCharms.map((oc) => {
          const def = CHARM_MAP[oc.charmId];
          if (!def?.redButton) return oc;
          const maxE = getMaxEnergyForCharm(
            oc.charmId,
            stats.redButtonBonusCharges + addedRedCharges
          );
          return { ...oc, energy: maxE };
        });
        setOwnedCharms(nextOwnedCharms);
      }

      const nextLevel = bonusXp > 0 ? addXpWithLevelUp(bonusXp) : level;
      const nextD = pendingNextDeadline ?? deadline + 1;
      showToast(
        pickedUpgradedBonus
          ? `Đã kích hoạt STC Nâng Cấp: ${aug.name} (${pickedUpgradedBonus.label}).`
          : `Đã kích hoạt Cổ Vật STC: ${aug.name}.`
      );
      // Pass instantShield into enterDeadline so carried-over Shield decays 50% first, then new Shield + Augment Shield is granted cleanly
      enterDeadline(
        nextD,
        nextOwnedCharms,
        nextLevel,
        stats.shieldPerDeadline + extraDeadlineShield + instantShield,
        nextMaxShieldCap,
        true
      );
    },
    [
      addXpWithLevelUp,
      level,
      pendingNextDeadline,
      pendingUpgradedAugmentSlot,
      pendingUpgradedAugmentBonus,
      deadline,
      showToast,
      enterDeadline,
      ownedCharms,
      stats.redButtonBonusCharges,
      stats.shieldPerDeadline,
      stats.activeTraits,
      stats.maxHp,
      stats.maxShield,
      spendHpDirect,
      healHp,
      gainShield,
      recordCareerStats,
    ]
  );

  const handleRerollAugmentSlot = useCallback(
    (index: number) => {
      const remaining =
        augmentRerollsLeft[index] ?? (augmentRerolled[index] ? 0 : 1);
      if (remaining <= 0) return;
      const currentIds = augmentChoices.map((a) => a.id);
      const replacement = rollSingleReplacementAugment(
        deadline,
        augmentIds,
        currentIds
      );
      if (!replacement) return;
      recordCareerStats((s) =>
        s.encounteredAugmentIds.includes(replacement.id)
          ? s
          : {
              ...s,
              encounteredAugmentIds: [...s.encounteredAugmentIds, replacement.id],
            }
      );
      setAugmentChoices((prev) =>
        prev.map((item, idx) => (idx === index ? replacement : item))
      );
      const nextLeft = remaining - 1;
      setAugmentRerollsLeft((prev) => {
        const base =
          prev.length === augmentChoices.length
            ? [...prev]
            : augmentChoices.map((_, i) => (augmentRerolled[i] ? 0 : 1));
        base[index] = nextLeft;
        return base;
      });
      setAugmentRerolled((prev) =>
        prev.map((flag, idx) => (idx === index ? nextLeft <= 0 : flag))
      );
      if (index === pendingUpgradedAugmentSlot) {
        setPendingUpgradedAugmentBonus(createBiologisAugmentBonus(replacement));
      }
      audioEngine.playBuy();
    },
    [
      augmentRerollsLeft,
      augmentRerolled,
      augmentChoices,
      deadline,
      augmentIds,
      pendingUpgradedAugmentSlot,
      recordCareerStats,
    ]
  );

  // Shop Actions (5 slots)
  const handleBuyCharm = useCallback(
    (slotUid: string) => {
      if (isSpinBusy) return;
      const slot = shopSlots.find((s) => s.uid === slotUid && !s.sold);
      if (!slot) return;
      const def = CHARM_MAP[slot.charmId];
      if (!def) return;
      const effectiveHpCost = getEffectiveHpCost(def.hpCost, stats.hpCostDiscount);
      if (tickets < def.cost) return;
      if (effectiveHpCost > 0 && hpRef.current <= effectiveHpCost) {
        showToast(`Cần hơn ${effectiveHpCost} Sinh Lực để mua ${def.name} (không thể tự sát).`);
        return;
      }

      if (def.consumable) {
        if (def.cost > 0) {
          setTickets((t) => t - def.cost);
        }
        if (effectiveHpCost > 0) {
          spendHpDirect(effectiveHpCost, `Mua ${def.name}`);
        }
        setShopSlots((prev) =>
          prev.map((s) => (s.uid === slotUid ? { ...s, sold: true } : s))
        );
        if (def.id === 'clover_voucher') {
          setTickets((t) => t + 4);
          showToast('Dùng Thánh Lệnh Quỹ Đế Chế: Nhận ngay +4 Lệnh Ấn.');
        } else if (def.id === 'car_battery') {
          setOwnedCharms((prev) =>
            prev.map((oc) => {
              const maxE = getMaxEnergyForCharm(
                oc.charmId,
                stats.redButtonBonusCharges
              );
              return maxE > 0 ? { ...oc, energy: maxE } : oc;
            })
          );
          setRedButtonUsedThisRound(false);
          showToast('Dùng Lõi Nạp Plasma: Nạp đầy 100% năng lượng & mở khóa lại Nút Khai Hỏa đợt này.');
        } else if (def.id === 'xp_tome') {
          addXpWithLevelUp(8);
          showToast('Đọc Codex Cổ Đại: Nhận ngay +8 XP.');
        } else if (def.id === 'holy_water') {
          setRoundBuffs((prev) => ({
            ...prev,
            blockAllSixesThisRound: true,
            roundLuckBonus: prev.roundLuckBonus + 16,
          }));
          showToast('Dùng Dầu Thánh Omnissiah: Chặn 100% Ngôi Sao Hỗn Mang trong đợt & +16 Phúc Đức.');
        } else if (def.id === 'vital_elixir') {
          const healed = healHp(28);
          const shielded = gainShield(8);
          showToast(
            `Uống Bình Huyết Thánh: Hồi +${healed} Sinh Lực & tạo +${shielded} Giáp.`
          );
        } else if (def.id === 'crimson_transfusion') {
          const healed = healHp(50);
          const shielded = gainShield(18);
          setRoundBuffs((prev) => ({
            ...prev,
            roundLuckBonus: prev.roundLuckBonus + 12,
          }));
          showToast(
            `Truyền Huyết Tương Sanguinius: Hồi +${healed} Sinh Lực · +${shielded} Giáp · +12 Phúc Đức đợt này.`
          );
        }
        audioEngine.playCharmBuy(def.rarity, effectiveHpCost > 0);
        const isHealOrShieldConsumable =
          def.id === 'vital_elixir' || def.id === 'crimson_transfusion';
        mutateDeathwatchFlags((f) => ({
          ...f,
          boughtConsumable: true,
          boughtHealOrShield: f.boughtHealOrShield || isHealOrShieldConsumable,
        }));
        recordCareerStats((s) => ({
          ...s,
          totalConsumablesBought: s.totalConsumablesBought + 1,
          totalHpCharmsBought: s.totalHpCharmsBought + (effectiveHpCost > 0 ? 1 : 0),
          discoveredCharmIds: s.discoveredCharmIds.includes(def.id)
            ? s.discoveredCharmIds
            : [...s.discoveredCharmIds, def.id],
        }));
        return;
      }

      if (ownedCharms.length >= maxSlots) {
        showToast('Kho Thánh Tích đã đầy.');
        return;
      }

      if (ownedCharms.some((c) => c.charmId === def.id)) {
        showToast(`Bạn đã sở hữu ${def.name} — không thể trang bị trùng.`);
        return;
      }

      if (def.isBeast && ownedCharms.some((c) => isBeastCharmId(c.charmId))) {
        showToast('Bạn chỉ có thể triệu hồi tối đa 1 Chiến Hồn! Hãy giải trừ Chiến Hồn hiện tại trước.');
        return;
      }

      if (def.cost > 0) {
        setTickets((t) => t - def.cost);
      }
      if (effectiveHpCost > 0) {
        const pushesBloodfury =
          def.traits.includes('bloodfury') && bloodfuryCountRef.current >= 3;
        spendHpDirect(effectiveHpCost, `Hiến huyết mua ${def.name}`, pushesBloodfury);
      }
      setShopSlots((prev) =>
        prev.map((s) => (s.uid === slotUid ? { ...s, sold: true } : s))
      );

      const newCharm: OwnedCharm = {
        uid: nextUid('owned'),
        charmId: def.id,
        energy: getMaxEnergyForCharm(def.id, stats.redButtonBonusCharges),
        stacks: 0,
      };
      setOwnedCharms((prev) => [...prev, newCharm]);
      if (def.isBeast) {
        setBeastState(createBeastStateForId(def.id as BeastId));
        setFrozenCells([]);
        setPendingDragonEvolution(false);
      }
      recordCareerStats((s) => ({
        ...s,
        totalCharmsBought: s.totalCharmsBought + 1,
        totalHpCharmsBought: s.totalHpCharmsBought + (effectiveHpCost > 0 ? 1 : 0),
        discoveredCharmIds: s.discoveredCharmIds.includes(def.id)
          ? s.discoveredCharmIds
          : [...s.discoveredCharmIds, def.id],
      }));
      const isHealOrShieldCharm = Boolean(
        def.traits.includes('aegis') ||
          def.id === 'bastion_plate' ||
          def.id === 'aegis_prism' ||
          def.id === 'celestial_bulwark' ||
          def.id === 'nurgle_lantern_pestilence' ||
          def.id === 'knights_ion_shield' ||
          def.id === 'blood_chalice' ||
          /Hồi\s*\+\d+|tạo\s*\+\d+\s*Giáp|\+\d+\s*Giáp/i.test(def.description)
      );
      mutateDeathwatchFlags((f) => ({
        ...f,
        boughtNonConsumable: true,
        boughtHealOrShield: f.boughtHealOrShield || isHealOrShieldCharm,
      }));
      audioEngine.playCharmBuy(def.rarity, effectiveHpCost > 0);
      showToast(
        def.isBeast
          ? `Đã triển khai Chiến Hồn: ${def.name}! Các Chiến Hồn khác sẽ tạm ẩn khỏi Quân Nhu.`
          : effectiveHpCost > 0
            ? `Đã trang bị ${def.name} (hiến tế -${effectiveHpCost} Sinh Lực).`
            : `Đã trang bị ${def.name}.`
      );
    },
    [
      isSpinBusy,
      shopSlots,
      tickets,
      ownedCharms,
      maxSlots,
      stats.redButtonBonusCharges,
      stats.hpCostDiscount,
      addXpWithLevelUp,
      spendHpDirect,
      healHp,
      gainShield,
      showToast,
      recordCareerStats,
      mutateDeathwatchFlags,
    ]
  );

  const handleSellCharm = useCallback(
    (ownedUid: string) => {
      if (isSpinBusy) return;
      const target = ownedCharms.find((o) => o.uid === ownedUid);
      if (!target) return;
      const def = CHARM_MAP[target.charmId];
      const refund = getSellRefund(
        target.charmId,
        deadline,
        stats.sellRefundBonus
      );
      setOwnedCharms((prev) => prev.filter((o) => o.uid !== ownedUid));
      if (isBeastCharmId(target.charmId)) {
        setBeastState(createEmptyBeastState());
        setFrozenCells([]);
        setPendingDragonEvolution(false);
      }
      if (refund.tickets > 0) {
        setTickets((t) => t + refund.tickets);
      }
      setCoins((c) => c + refund.coins);

      const hasFreebooterz = ownedCharms.some((c) => c.charmId === 'orks_freebooterz_teef');
      const hasDigestionPool = ownedCharms.some((c) => c.charmId === 'tyranids_digestion_pool');
      const orksSellWaaagh = stats.orksTier > 0 ? 2 + (hasFreebooterz ? 2 : 0) : 0;
      const tyranidsSellBiomass =
        stats.tyranidsTier > 0
          ? Math.max(1, Math.round((hasDigestionPool ? 24 : 12) * stats.tyranidsBiomassSpeedMult))
          : 0;
      if (orksSellWaaagh > 0 || tyranidsSellBiomass > 0) {
        setChaosState((prev) => ({
          ...prev,
          orksWaaagh:
            orksSellWaaagh > 0
              ? Math.min(12, (prev.orksWaaagh ?? 0) + orksSellWaaagh)
              : (prev.orksWaaagh ?? 0),
          tyranidsBiomass: (prev.tyranidsBiomass ?? 0) + tyranidsSellBiomass,
        }));
        if (tyranidsSellBiomass > 0) {
          const tyranidsCount =
            stats.activeTraits.find((t) => t.trait.id === 'tyranids')?.count ?? 0;
          if (tyranidsCount >= 4) {
            setDeityProgress((p) => ({
              ...p,
              tyranidsBiomassHarvested: (p.tyranidsBiomassHarvested ?? 0) + tyranidsSellBiomass,
            }));
          }
        }
      }

      recordCareerStats((s) => ({
        ...s,
        totalCharmsSold: s.totalCharmsSold + 1,
        maxTyranidsBiomassReached: Math.max(
          s.maxTyranidsBiomassReached ?? 0,
          (chaosState.tyranidsBiomass ?? 0) + tyranidsSellBiomass
        ),
      }));
      mutateDeathwatchFlags((f) => ({
        ...f,
        soldCharm: true,
      }));
      audioEngine.playCharmSell(refund.tickets > 0);
      const sellBonusNote = [
        orksSellWaaagh > 0 ? `+${orksSellWaaagh} WAAAGH!` : null,
        tyranidsSellBiomass > 0 ? `+${tyranidsSellBiomass} Sinh Khối` : null,
      ]
        .filter(Boolean)
        .join(' · ');
      const sellBonusSuffix = sellBonusNote ? ` (${sellBonusNote})` : '';
      showToast(
        refund.tickets > 0
          ? `Đã thanh lý ${def?.name ?? 'Thánh Tích'}: +${refund.tickets} Lệnh Ấn & +${formatMoney(refund.coins)} Φ${sellBonusSuffix}.`
          : `Đã thanh lý ${def?.name ?? 'Thánh Tích'}: +${formatMoney(refund.coins)} Φ${sellBonusSuffix}.`
      );
    },
    [
      isSpinBusy,
      ownedCharms,
      deadline,
      stats.sellRefundBonus,
      stats.orksTier,
      stats.tyranidsTier,
      stats.tyranidsBiomassSpeedMult,
      stats.activeTraits,
      chaosState.tyranidsBiomass,
      showToast,
      recordCareerStats,
      mutateDeathwatchFlags,
    ]
  );

  const handleSelectDragonEvolution = useCallback(
    (form: DragonEvolution) => {
      const nextEvolved = applyDragonEvolution(beastState, form);
      setBeastState(nextEvolved);
      setPendingDragonEvolution(false);
      const formKey = `dragon_${form}`;
      recordCareerStats((s) => ({
        ...s,
        totalBeastEvolutions: s.totalBeastEvolutions + (!beastState.evolved ? 1 : 0),
        beastFormsEvolved: s.beastFormsEvolved.includes(formKey)
          ? s.beastFormsEvolved
          : [...s.beastFormsEvolved, formKey],
      }));
      showToast(
        `CƠ LONG THĂNG HOA! ${getBeastDisplayName(nextEvolved)} đã thức tỉnh toàn lực!`
      );
      audioEngine.playBeastEvolve();
    },
    [beastState, recordCareerStats, showToast]
  );

  const handleRerollShop = useCallback(() => {
    if (isSpinBusy || coins < rerollCost) return;
    setCoins((c) => c - rerollCost);
    setRerollsThisDeadline((n) => n + 1);
    const nextSlots = rollShop(level, ownedCharms);
    setShopSlots(nextSlots);
    setShopLocked(false);

    // 6A. Balatro/TFT "pack-opening" golden glint + subtle ting! when rolling Legendary, Epic, or Pinned Trait
    const pinnedSet = new Set(pinnedShopTraits);
    const highlightUids = nextSlots
      .filter((slot) => {
        const def = CHARM_MAP[slot.charmId];
        if (!def) return false;
        return (
          def.rarity === 'legendary' ||
          def.rarity === 'epic' ||
          def.traits.some((tId) => pinnedSet.has(tId))
        );
      })
      .map((slot) => slot.uid);
    if (highlightUids.length > 0) {
      setShopRollHighlight((prev) => ({
        seq: prev.seq + 1,
        uids: highlightUids,
      }));
      audioEngine.playShopGoldTing();
    } else {
      setShopRollHighlight((prev) => ({ ...prev, uids: [] }));
    }

    const gainedSlaaneshRerollEcstasy =
      stats.slaaneshTier >= 3 && chaosState.slaaneshDeadlineRerolls < 3;
    setChaosState((prev) => {
      const canGainEcstasy = stats.slaaneshTier >= 3 && prev.slaaneshDeadlineRerolls < 3;
      return {
        ...prev,
        slaaneshDeadlineRerolls: prev.slaaneshDeadlineRerolls + 1,
        slaaneshEcstasy: canGainEcstasy
          ? Math.min(stats.slaaneshMaxEcstasy, prev.slaaneshEcstasy + 1)
          : prev.slaaneshEcstasy,
      };
    });
    if (gainedSlaaneshRerollEcstasy) {
      const slaaneshCount =
        stats.activeTraits.find((t) => t.trait.id === 'slaanesh')?.count ?? 0;
      if (slaaneshCount >= 4) {
        setDeityProgress((p) => ({
          ...p,
          slaaneshEcstasyTotal: (p.slaaneshEcstasyTotal ?? 0) + 1,
        }));
      }
    }
    recordCareerStats((s) => ({
      ...s,
      totalRerolls: s.totalRerolls + 1,
    }));
    mutateDeathwatchFlags((f) => ({
      ...f,
      rerollsInDeadline: f.rerollsInDeadline + 1,
    }));
    audioEngine.playShopReroll();
  }, [
    isSpinBusy,
    coins,
    rerollCost,
    level,
    ownedCharms,
    pinnedShopTraits,
    chaosState.slaaneshDeadlineRerolls,
    stats.slaaneshTier,
    stats.slaaneshMaxEcstasy,
    stats.activeTraits,
    recordCareerStats,
    mutateDeathwatchFlags,
  ]);

  const handleBuyXpBulk = useCallback(
    (maxClicks: number) => {
      if (isSpinBusy || level >= MAX_LEVEL || maxClicks <= 0) return;
      let curLv = level;
      let curXp = xp;
      let remCoins = coins;
      let curBuysInDeadline =
        deathwatchStateRef.current.deadlineFlags.xpBuysInDeadline;
      let clicksDone = 0;
      let leveledUp = false;

      for (let i = 0; i < maxClicks && curLv < MAX_LEVEL; i++) {
        const clickCost = getEffectiveXpBuyCost(
          curLv,
          stats.xpCostDiscount,
          curBuysInDeadline
        );
        if (remCoins < clickCost) break;
        remCoins -= clickCost;
        curBuysInDeadline += 1;
        curXp += 4;
        clicksDone += 1;

        while (curLv < MAX_LEVEL) {
          const need = getLevelConfig(curLv).xpToNext;
          if (curXp >= need) {
            curXp -= need;
            curLv += 1;
            leveledUp = true;
          } else {
            break;
          }
        }
        if (curLv >= MAX_LEVEL) curXp = 0;
      }

      if (clicksDone === 0) return;

      coinsRef.current = remCoins;
      levelRef.current = curLv;
      xpRef.current = curXp;
      setCoins(remCoins);
      setLevel(curLv);
      setXp(curXp);
      recordCareerStats((s) => ({
        ...s,
        totalXpBuys: s.totalXpBuys + clicksDone,
      }));
      mutateDeathwatchFlags((f) => ({
        ...f,
        xpBuysInDeadline: f.xpBuysInDeadline + clicksDone,
      }));

      if (leveledUp) {
        audioEngine.playLevelUp();
        showToast(
          level < 9 && curLv >= 9
            ? 'Đạt Quân Hàm 9 · Mở khóa Thánh Tích Hoàng Kim!'
            : level < 5 && curLv >= 5
              ? 'Đạt Quân Hàm 5 · Mở khóa Thánh Tích Thánh Chế!'
              : level < 2 && curLv >= 2
                ? 'Đạt Quân Hàm 2 · Mở khóa Thánh Tích Cổ Vật!'
                : `Đạt Quân Hàm ${curLv}/${MAX_LEVEL} · Thêm ô Thánh Tích & tăng tỉ lệ Thánh Tích hiếm.`
        );
      } else {
        audioEngine.playXpGain(clicksDone);
      }
    },
    [isSpinBusy, level, xp, coins, stats.xpCostDiscount, recordCareerStats, showToast, mutateDeathwatchFlags]
  );

  const handleBuyXp = useCallback(() => {
    handleBuyXpBulk(1);
  }, [handleBuyXpBulk]);

  const handleBuyXpToNextLevel = useCallback(() => {
    if (isSpinBusy || level >= MAX_LEVEL) return;
    const clicksNeeded = Math.max(1, Math.ceil((levelCfg.xpToNext - xp) / 4));
    handleBuyXpBulk(clicksNeeded);
  }, [isSpinBusy, level, levelCfg.xpToNext, xp, handleBuyXpBulk]);

  // Tribute (Hòm Thập Luân) — Step 1: buy a tier to arm the next spin as a Lượt Quay Thập Luân
  const handleArmTributeSpin = useCallback(
    (tierIndex: number) => {
      if (isSpinBusy) return;
      if (stats.tributeTier < 1) {
        showToast('Cần kích hoạt mốc (2) Binh Chủng Thập Phân trở lên mới có thể mua Hòm Thập Luân.');
        return;
      }
      if (tributeClaimedThisDeadline) {
        showToast('Bạn đã nạp Hòm Thập Luân trong Chiến Dịch này rồi. Qua Chiến Dịch sau để tiếp tục.');
        return;
      }
      if (armedTributeSpin) {
        showToast('Đã có Hòm Thập Luân đang nạp sẵn — hãy bấm Khai Hỏa (Space) để quay!');
        return;
      }
      if (isKhorneAxeNextSpin) {
        showToast('Khorne vừa cười (lượt 7/8)! Hãy quay lượt Rìu Khorne trước rồi mới nạp Hòm Thập Luân.');
        return;
      }
      const tier = TRIBUTE_TIERS[tierIndex];
      if (!tier) return;
      if (tributePoints < tier.points) {
        showToast(`Chưa đủ điểm để nạp ${tier.label} (cần ${tier.points} điểm).`);
        return;
      }

      setTributePoints((p) => Math.max(0, p - tier.points));
      setTributeStreak(0);
      setTributeClaimedThisDeadline(true);
      setArmedTributeSpin({
        tierIndex,
        tierLabel: tier.label,
        tierPoints: tier.points,
        accentHex: tier.accentHex,
      });
      setShowTributeModal(false);
      audioEngine.playBuy();
      showToast(
        `Đã nạp ${tier.label}! Lượt quay tiếp theo sẽ thành Lượt Quay Thập Luân (1–5 ký hiệu Hòm).`
      );
    },
    [
      isSpinBusy,
      stats.tributeTier,
      tributeClaimedThisDeadline,
      armedTributeSpin,
      isKhorneAxeNextSpin,
      tributePoints,
      showToast,
    ]
  );

  // Tribute (Hòm Thập Luân) — Step 2: claim rewards after player clicks open the center-screen chest modal
  const handleClaimTributeReveal = useCallback(() => {
    const reveal = pendingTributeChestReveal;
    if (!reveal) return;

    clearTributeRevealTimer();
    pendingTributeRevealRef.current = null;
    setPendingTributeChestReveal(null);
    setCoins((c) => c + reveal.totalCoins);
    setTickets((t) => t + reveal.totalTickets);

    const nextLevel = addXpWithLevelUp(reveal.totalXp);
    let slotDelta = 0;
    if (reveal.grantsSlot && tributeBonusSlots < 1) {
      setTributeBonusSlots(1);
      slotDelta = 1;
    }
    if (reveal.totalPermSymMult > 0) {
      setTributeBonusSymMult(
        (v) => Math.round((v + reveal.totalPermSymMult) * 100) / 100
      );
    }
    if (reveal.totalPermPatMult > 0) {
      setTributeBonusPatMult(
        (v) => Math.round((v + reveal.totalPermPatMult) * 100) / 100
      );
    }

    const nextMaxSlots =
      getLevelConfig(nextLevel).slots + stats.extraCharmSlots + slotDelta;
    let extraCharmMsg = '';
    let grantedCharmId: string | null = null;
    if (reveal.grantsFreeRarity) {
      const ownedSet = new Set(ownedCharms.map((o) => o.charmId));
      const pool = CHARMS.filter(
        (c) =>
          c.rarity === reveal.grantsFreeRarity &&
          !c.consumable &&
          !c.exclusive &&
          !c.isBeast &&
          !ownedSet.has(c.id)
      );
      if (ownedCharms.length < nextMaxSlots && pool.length > 0) {
        const picked = pool[Math.floor(Math.random() * pool.length)];
        grantedCharmId = picked.id;
        setOwnedCharms((prev) => [
          ...prev,
          {
            uid: nextUid('owned'),
            charmId: picked.id,
            energy: getMaxEnergyForCharm(picked.id, stats.redButtonBonusCharges),
            stacks: 0,
          },
        ]);
        extraCharmMsg = ` · Tặng Thánh Tích: ${picked.name}.`;
      } else {
        const fallbackTickets = reveal.grantsFreeRarity === 'legendary' ? 5 : 3;
        setTickets((t) => t + fallbackTickets);
        extraCharmMsg = ` · Kho đầy nên đổi thành +${fallbackTickets} Lệnh Ấn.`;
      }
    }

    runTributeCashoutsRef.current += 1;
    if (reveal.totalCoins > 0) {
      runCoinsEarnedRef.current += reveal.totalCoins;
      deadlineCoinsEarnedRef.current += reveal.totalCoins;
    }
    recordCareerStats((s) => ({
      ...s,
      totalTributeCashouts: s.totalTributeCashouts + 1,
      maxTributeCashoutPoints: Math.max(s.maxTributeCashoutPoints, reveal.tierPoints),
      totalCoinsEarned: s.totalCoinsEarned + Math.max(0, reveal.totalCoins),
      discoveredCharmIds:
        grantedCharmId && !s.discoveredCharmIds.includes(grantedCharmId)
          ? [...s.discoveredCharmIds, grantedCharmId]
          : s.discoveredCharmIds,
    }));
    audioEngine.playLevelUp();
    showToast(
      `Khai mở ${reveal.tierLabel} (×${reveal.chestCount}): +${formatMoney(reveal.totalCoins)} Φ · +${reveal.totalTickets} Ấn · +${reveal.totalXp} XP${extraCharmMsg}`
    );
  }, [
    pendingTributeChestReveal,
    tributeBonusSlots,
    stats.extraCharmSlots,
    stats.redButtonBonusCharges,
    addXpWithLevelUp,
    ownedCharms,
    showToast,
    recordCareerStats,
    clearTributeRevealTimer,
  ]);

  // Contraband (Kho Mật Tòa Dị Giáo) Arms Dealer — 3 Tactical Boss-Counter Weapons & 4 High-Risk Smuggled Upgrades
  const handleBuyBlackMarketItem = useCallback(
    (itemId: string, selectedTraitId?: TraitId) => {
      if (isSpinBusy) return;
      if (stats.contrabandTier < 1) {
        showToast('Cần kích hoạt mốc (2) Tòa Dị Giáo trở lên mới có thể giao dịch tại Kho Mật.');
        return;
      }
      const item = BLACK_MARKET_ITEMS.find((i) => i.id === itemId);
      if (!item) return;

      const activeBreakpointNum =
        stats.contrabandTier >= 3
          ? 6
          : stats.contrabandTier === 2
            ? 4
            : stats.contrabandTier === 1
              ? 2
              : 0;
      if (activeBreakpointNum < item.requiredTier) return;

      const effectiveCost = Math.max(
        3,
        Math.round(item.cost * (1 - stats.contrabandDiscount))
      );
      if (blackCoins < effectiveCost) return;

      // Prevent duplicate tactical activations or exceeding smuggled limits
      if (item.id === 'bm_overdrive' && contrabandWeapons.roundOverdriveActive) return;
      if (item.id === 'bm_boss_breaker' && contrabandWeapons.bossBreakerActive) return;
      if (item.id === 'bm_silver_bullets' && contrabandWeapons.silverBulletsActive) return;
      if (item.id === 'bm_smuggled_map_symbol' && (blackMarketBuffs.smuggledMapSymbolPurchases ?? 0) >= 7) return;
      if (item.id === 'bm_smuggled_map_pattern' && (blackMarketBuffs.smuggledMapPatternPurchases ?? 0) >= 7) return;
      if (item.id === 'bm_smuggled_map_luck' && (blackMarketBuffs.smuggledMapLuckPurchases ?? 0) >= 7) return;
      if (item.id === 'bm_iron_anchor' && blackMarketBuffs.anchorPurchases >= 3) return;
      if (item.id === 'bm_admiral_pact' && blackMarketBuffs.vaultPurchases >= 2) return;
      const totalTraitEmblemsBought = Object.values(
        blackMarketBuffs.traitBonusCounts ?? {}
      ).reduce((sum, count) => sum + (count ?? 0), 0);
      if (
        item.id === 'bm_trait_emblem' &&
        (totalTraitEmblemsBought >= 1 ||
          !selectedTraitId ||
          !TRAITS[selectedTraitId] ||
          TRAITS[selectedTraitId].unique ||
          selectedTraitId === 'beast_tamer' ||
          (selectedTraitId === 'four_horsemen' &&
            (stats.activeTraits.find((t) => t.trait.id === 'four_horsemen')?.count ?? 0) < 1))
      ) {
        return;
      }

      if (item.charmGrantId) {
        if (ownedCharms.some((c) => c.charmId === item.charmGrantId)) return;
        if (ownedCharms.length >= maxSlots) {
          showToast('Kho Thánh Tích đã đầy.');
          return;
        }
      }

      setBlackCoins((b) => b - effectiveCost);
      const contrabandCount =
        stats.activeTraits.find((t) => t.trait.id === 'contraband')?.count ?? 0;
      if (contrabandCount >= 4) {
        setDeityProgress((prev) => ({
          ...prev,
          blackCoinsSpent: prev.blackCoinsSpent + effectiveCost,
        }));
      }

      switch (item.id) {
        case 'bm_overdrive':
          setContrabandWeapons((prev) => ({ ...prev, roundOverdriveActive: true }));
          break;
        case 'bm_boss_breaker':
          setContrabandWeapons((prev) => ({ ...prev, bossBreakerActive: true }));
          mutateDeathwatchFlags((f) => ({ ...f, usedBossBreaker: true }));
          break;
        case 'bm_silver_bullets':
          setContrabandWeapons((prev) => ({ ...prev, silverBulletsActive: true }));
          break;
        case 'bm_smuggled_map_symbol':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            symbolMultBonus: Math.round((prev.symbolMultBonus + 0.64) * 100) / 100,
            taxPenalty: Math.round((prev.taxPenalty + 0.01) * 1000) / 1000,
            smuggledMapSymbolPurchases: (prev.smuggledMapSymbolPurchases ?? 0) + 1,
          }));
          break;
        case 'bm_smuggled_map_pattern':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            patternMultBonus: Math.round((prev.patternMultBonus + 0.72) * 100) / 100,
            taxPenalty: Math.round((prev.taxPenalty + 0.01) * 1000) / 1000,
            smuggledMapPatternPurchases: (prev.smuggledMapPatternPurchases ?? 0) + 1,
          }));
          break;
        case 'bm_smuggled_map_luck':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            luckBonus: Math.round((prev.luckBonus + 4.8) * 10) / 10,
            taxPenalty: Math.round((prev.taxPenalty + 0.01) * 1000) / 1000,
            smuggledMapLuckPurchases: (prev.smuggledMapLuckPurchases ?? 0) + 1,
          }));
          break;
        case 'bm_iron_anchor':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            extraSpins: prev.extraSpins + 1,
            anchorPurchases: prev.anchorPurchases + 1,
          }));
          break;
        case 'bm_gilded_cannon':
          if (item.charmGrantId) {
            setOwnedCharms((prev) => [
              ...prev,
              {
                uid: nextUid('owned'),
                charmId: item.charmGrantId!,
                energy: getMaxEnergyForCharm(
                  item.charmGrantId!,
                  stats.redButtonBonusCharges
                ),
                stacks: 0,
              },
            ]);
          }
          break;
        case 'bm_admiral_pact':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            extraSlots: prev.extraSlots + 1,
            finalMultBonus: Math.round((prev.finalMultBonus + 0.18) * 100) / 100,
            sixRiskPenalty: Math.round((prev.sixRiskPenalty + 3.0) * 10) / 10,
            vaultPurchases: prev.vaultPurchases + 1,
          }));
          break;
        case 'bm_trait_emblem':
          if (selectedTraitId) {
            setBlackMarketBuffs((prev) => ({
              ...prev,
              traitBonusCounts: {
                ...(prev.traitBonusCounts ?? {}),
                [selectedTraitId]: (prev.traitBonusCounts?.[selectedTraitId] ?? 0) + 1,
              },
            }));
          }
          break;
      }

      runBlackCoinsSpentRef.current += effectiveCost;
      recordCareerStats((s) => ({
        ...s,
        totalBlackCoinsSpent: s.totalBlackCoinsSpent + effectiveCost,
        totalContrabandWeaponsUsed:
          s.totalContrabandWeaponsUsed + (item.category === 'tactical' ? 1 : 0),
        discoveredCharmIds:
          item.charmGrantId && !s.discoveredCharmIds.includes(item.charmGrantId)
            ? [...s.discoveredCharmIds, item.charmGrantId]
            : s.discoveredCharmIds,
      }));
      audioEngine.playBlackMarketPurchase(item.id);
      const mapScale = getContrabandMapScale(stats.contrabandTier);
      const mapPct = Math.round(mapScale * 100);
      showToast(
        item.id === 'bm_trait_emblem' && selectedTraitId
          ? `Ấn Ký Binh Chủng: +1 mốc ${TRAITS[selectedTraitId].name}.`
          : item.id === 'bm_smuggled_map_symbol'
            ? `Bản Đồ Ký Hiệu (${mapPct}%): +${(0.64 * mapScale).toFixed(2)}× KH${mapScale < 1 ? ' · Đạt Mốc 8+ để full +0.64×' : ' (FULL)'}.`
            : item.id === 'bm_smuggled_map_pattern'
              ? `Bản Đồ Chiến Thuật (${mapPct}%): +${(0.72 * mapScale).toFixed(2)}× ĐH${mapScale < 1 ? ' · Đạt Mốc 8+ để full +0.72×' : ' (FULL)'}.`
              : item.id === 'bm_smuggled_map_luck'
                ? `Bản Đồ Warp (${mapPct}%): +${(4.8 * mapScale).toFixed(1)} Phúc Đức${mapScale < 1 ? ' · Đạt Mốc 8+ để full +4.8' : ' (FULL)'}.`
                : item.category === 'tactical'
                  ? `Vũ Khí Tòa Dị Giáo đã nạp: ${item.name}.`
                  : `Vật Phẩm Kho Mật: Đã mua ${item.name}.`
      );
    },
    [
      isSpinBusy,
      stats.activeTraits,
      stats.contrabandTier,
      stats.contrabandDiscount,
      stats.redButtonBonusCharges,
      blackCoins,
      contrabandWeapons,
      blackMarketBuffs.smuggledMapSymbolPurchases,
      blackMarketBuffs.smuggledMapPatternPurchases,
      blackMarketBuffs.smuggledMapLuckPurchases,
      blackMarketBuffs.anchorPurchases,
      blackMarketBuffs.vaultPurchases,
      blackMarketBuffs.traitBonusCounts,
      ownedCharms,
      maxSlots,
      showToast,
      recordCareerStats,
      mutateDeathwatchFlags,
    ]
  );

  const handleSelectBlessedSymbol = useCallback(
    (sym: CoreSymbolId) => {
      if (isSpinBusy) return;
      setBlessedSymbol(sym);
      audioEngine.playBuy();
      showToast(
        `Ban Phước đã chọn: ${SYMBOLS[sym].name} (+tỉ lệ xuất hiện & giá trị gốc).`
      );
    },
    [isSpinBusy, showToast]
  );

  const handleResolveUnpaidDeadline = useCallback(() => {
    if (
      isSpinBusy ||
      roundInProgress ||
      roundsUsed < 3 ||
      coins >= deadlineConfig.debt
    ) {
      return;
    }
    if (flushPendingTributeReveal()) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setEatenCellsDisplay([]);
    setBeastFlightFx(null);
    setBeastSkillFx(null);
    setSilverBulletFx(null);
    setTyranidsCloneFx(null);
    setOrksFx(null);
    setKnightColossusBlock(null);
    setKnightColossusFx(null);
    setChaosFx(null);
    setKhorneAxeJackpotVisual(false);
    setNurgleSpreadFx(null);
    setActiveTimelineStep(null);
    setMultBurstFx(null);
    setExterminatusBeamFx((prev) => (prev.active ? { ...prev, active: false } : prev));
    setSideHarvestChipFx(null);

    const penalty = calculateUnpaidDebtHpLoss(
      coins,
      deadlineConfig.debt,
      hpRef.current,
      maxHp,
      shieldRef.current,
      stats.hpDamageReduction
    );

    // Collect remaining coins toward partial debt
    setCoins(0);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setContrabandWeapons(createEmptyContrabandWeapons());
    setFrozenCells([]);
    setBeastState((prev) =>
      prev.tidalPool !== 0 || prev.tidalStacks !== 0
        ? { ...prev, tidalPool: 0, tidalStacks: 0 }
        : prev
    );
    setLastDeadlineWasEarly(false);
    setTributeStreak(0);

    const dmgRes = triggerHpDamage(
      penalty.rawHpLoss,
      'debt',
      penalty.shieldAbsorbed > 0 && penalty.hpLoss === 0
        ? `Thiếu ${penalty.missingPercentLabel} cống nạp · Giáp đỡ toàn bộ (${penalty.shieldAbsorbed})`
        : `Thiếu ${penalty.missingPercentLabel} cống nạp (-${penalty.hpLoss} SL)`
    );

    runHadUnpaidDebtRef.current = true;

    if (dmgRes.isLethal) {
      setIsResolvingFatalDamage(true);
      setGameOverDetails({
        reason: 'unpaid_debt',
        hpLoss: dmgRes.actualHpLoss,
        missingDebt: penalty.missingDebt,
        missingPercentLabel: penalty.missingPercentLabel,
      });
      showToast(
        `Thiếu ${penalty.missingPercentLabel} cống nạp · Trừ ${dmgRes.actualHpLoss} Sinh Lực — Tử trận (0/${maxHp} SL)!`
      );
      scheduleTimer(() => {
        audioEngine.playGameOver();
        updateBestRun({
          highestDeadline: deadline,
          highestBossDefeated: bossesDefeatedRef.current,
        });
        recordCareerStats((s) => ({
          ...s,
          totalGameOvers: s.totalGameOvers + 1,
          diedToUnpaidDebt: true,
          diedAtDeadline52:
            s.diedAtDeadline52 || deadline === FINAL_CAMPAIGN_DEADLINE,
        }));
        setIsResolvingFatalDamage(false);
        setPhase('GAME_OVER');
      }, 800);
      return;
    }

    runConsecutiveUnpaidRef.current += 1;
    const streakNow = runConsecutiveUnpaidRef.current;
    recordCareerStats((s) => ({
      ...s,
      maxConsecutiveUnpaidPenalties: Math.max(
        s.maxConsecutiveUnpaidPenalties,
        streakNow
      ),
    }));

    // Apply non-lethal Deathwatch failure penalty for active/failed quests when unpaid deadline resolves
    if (deathwatchStateRef.current.activeQuests.length > 0) {
      const dwEnd = evaluateDeathwatchDeadlineEnd(deathwatchStateRef.current, {
        paidDebtSuccessfully: false,
        coinsBeforePayoff: coins,
        debt: deadlineConfig.debt,
        roundsUsed,
        hp: hpRef.current,
        maxHp,
        isBossDeadline: Boolean(deadlineConfig.boss),
      });
      deathwatchStateRef.current = dwEnd.nextState;
      setDeathwatchState(dwEnd.nextState);
      if (dwEnd.failedQuests.length > 0) {
        applyDeathwatchFailurePenalties(dwEnd.failedQuests);
      }
    }

    // Survived with HP > 0: recharge Red Button charms and proceed
    const rechargeAmt = 1 + stats.redButtonBonusCharges;
    const updatedCharms = ownedCharms.map((oc) => {
      const maxE = getMaxEnergyForCharm(oc.charmId, stats.redButtonBonusCharges);
      if (maxE <= 0) return oc;
      return { ...oc, energy: Math.min(maxE, oc.energy + rechargeAmt) };
    });
    setOwnedCharms(updatedCharms);

    const isFinalBossUnpaid = deadline === FINAL_CAMPAIGN_DEADLINE;
    const nextDeadlineNum = isFinalBossUnpaid ? deadline : deadline + 1;

    const dmgDesc =
      dmgRes.actualHpLoss === 0 && dmgRes.shieldAbsorbed > 0
        ? `Giáp đỡ trọn ${dmgRes.shieldAbsorbed} sát thương (còn ${dmgRes.nextShield} Giáp)`
        : dmgRes.shieldAbsorbed > 0
          ? `Giáp đỡ ${dmgRes.shieldAbsorbed}, mất ${dmgRes.actualHpLoss} Sinh Lực (còn ${dmgRes.nextHp}/${maxHp} SL)`
          : `Mất ${dmgRes.actualHpLoss} Sinh Lực (còn ${dmgRes.nextHp}/${maxHp} SL)`;

    showToast(
      isFinalBossUnpaid
        ? `Thiếu ${penalty.missingPercentLabel} cống nạp Trùm Chung Kết! ${dmgDesc} — Tái đấu Chiến Dịch ${deadline} với 0 Φ.`
        : `Chịu phạt thiếu ${penalty.missingPercentLabel} cống nạp · ${dmgDesc}. Bước sang Chiến Dịch ${nextDeadlineNum} với 0 Φ.`
    );
    deadlineStatsRef.current = [
      ...deadlineStatsRef.current,
      {
        deadline,
        coinsEarned: deadlineCoinsEarnedRef.current,
        spinsUsed: deadlineSpinsUsedRef.current,
        early: false,
        bossId: deadlineConfig.boss?.id,
      },
    ];
    enterDeadline(nextDeadlineNum, updatedCharms, level, stats.shieldPerDeadline);
  }, [
    isSpinBusy,
    roundInProgress,
    roundsUsed,
    coins,
    deadlineConfig.debt,
    deadlineConfig.boss,
    maxHp,
    stats.hpDamageReduction,
    stats.shieldPerDeadline,
    clearAllTimers,
    triggerHpDamage,
    scheduleTimer,
    updateBestRun,
    deadline,
    stats.redButtonBonusCharges,
    ownedCharms,
    enterDeadline,
    level,
    showToast,
    recordCareerStats,
    applyDeathwatchFailurePenalties,
    flushPendingTributeReveal,
  ]);

  const handleTogglePinDeity = useCallback(
    (traitId: TraitId) => {
      if (unlockedDeities.length >= 1) return;
      setPinnedDeityId((cur) => {
        const next = cur === traitId ? null : traitId;
        if (next) {
          const isKnownDeity =
            achievementSaveRef.current.stats.awakenedDeityIds.includes(next);
          const deityLabel = isKnownDeity
            ? DEITIES[next].name
            : `Nguyên Thể ??? (${TRAITS[next].name})`;
          showToast(
            `Đã ghim Nguyên Thể mục tiêu: ${deityLabel}. Các Nguyên Thể khác sẽ bị khóa triệu hồi cho tới khi bỏ ghim.`
          );
        } else {
          showToast('Đã bỏ ghim Nguyên Thể mục tiêu — mọi Nguyên Thể đạt nhiệm vụ đều có thể giáng lâm.');
        }
        return next;
      });
    },
    [unlockedDeities.length, showToast]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      if (!next) {
        audioEngine.ensureBgmPlaying();
      }
      return next;
    });
  }, []);

  const handleBgmVolumeChange = useCallback((nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setBgmVolume(clamped);
    audioEngine.setBgmVolume(clamped);
    if (clamped > 0 && muted) {
      setMuted(false);
      audioEngine.setMuted(false);
    }
    if (clamped > 0) {
      audioEngine.ensureBgmPlaying();
    }
  }, [muted]);

  const handleSfxVolumeChange = useCallback((nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setSfxVolume(clamped);
    audioEngine.setSfxVolume(clamped);
    if (clamped > 0 && muted) {
      setMuted(false);
      audioEngine.setMuted(false);
    }
  }, [muted]);

  useEffect(() => {
    if (!showAudioMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (audioMenuRef.current && !audioMenuRef.current.contains(e.target as Node)) {
        setShowAudioMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAudioMenu(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showAudioMenu]);

  // Detect Trait Breakpoint Activations / Upgrades -> Sound + Jump/Glow + Screen FX
  useEffect(() => {
    if (phase === 'TITLE_MENU') {
      prevTraitTiersRef.current = null;
      return;
    }

    const currMap: Partial<Record<TraitId, number>> = {};
    for (const item of stats.activeTraits) {
      currMap[item.trait.id] = item.activeTierIndex;
    }

    if (prevTraitTiersRef.current === null) {
      prevTraitTiersRef.current = currMap;
      return;
    }

    const prevMap = prevTraitTiersRef.current;
    const newlyActivated: TraitActivationEvent[] = [];

    for (const item of stats.activeTraits) {
      const prevTier = prevMap[item.trait.id] ?? -1;
      if (item.activeTierIndex > prevTier && item.activeTierIndex >= 0) {
        traitEventSeqRef.current += 1;
        const activeBpObj = item.trait.breakpoints[item.activeTierIndex];
        const isCapstone = Boolean(activeBpObj?.capstone);
        const kind = isCapstone ? 'capstone' : prevTier >= 0 ? 'upgrade' : 'activate';
        const prevTierCount = prevTier >= 0 ? item.trait.breakpoints[prevTier]?.count : undefined;
        newlyActivated.push({
          uid: traitEventSeqRef.current,
          traitId: item.trait.id,
          traitName: item.trait.name,
          tierCount: item.activeBreakpoint,
          prevTierCount,
          kind,
          isUnique: Boolean(item.trait.unique),
          accentHex: item.trait.accentHex,
          blessedSymbol,
        });
      }
    }

    prevTraitTiersRef.current = currMap;

    if (newlyActivated.length === 0) return;

    newlyActivated.forEach((ev, idx) => {
      const audioTimerId = window.setTimeout(() => {
        traitAudioTimersRef.current = traitAudioTimersRef.current.filter(
          (id) => id !== audioTimerId
        );
        audioEngine.playTraitActivate(ev.traitId, ev.kind ?? 'activate');
      }, 180 + idx * 320);
      traitAudioTimersRef.current.push(audioTimerId);

      const prevPulseTimer = traitPulseTimersRef.current[ev.traitId];
      if (prevPulseTimer !== undefined) {
        window.clearTimeout(prevPulseTimer);
      }
      setPulsingTraits((prev) => ({ ...prev, [ev.traitId]: ev.uid }));
      traitPulseTimersRef.current[ev.traitId] = window.setTimeout(() => {
        setPulsingTraits((prev) => {
          if (prev[ev.traitId] !== ev.uid) return prev;
          const next = { ...prev };
          delete next[ev.traitId];
          return next;
        });
        delete traitPulseTimersRef.current[ev.traitId];
      }, ev.kind === 'capstone' ? 3600 : 2500);
    });

    setTraitFxEvents((prev) => [...prev.slice(-16), ...newlyActivated]);

    // Prioritize capstone / upgrade when multiple traits activate simultaneously
    const featured =
      newlyActivated.find((e) => e.kind === 'capstone') ??
      newlyActivated[newlyActivated.length - 1];
    setTraitBanner(featured);
    if (traitBannerTimerRef.current !== null) {
      window.clearTimeout(traitBannerTimerRef.current);
    }
    const bannerMs =
      featured.kind === 'capstone' ? 3700 : featured.kind === 'upgrade' ? 2750 : 2550;
    traitBannerTimerRef.current = window.setTimeout(() => {
      setTraitBanner((cur) => (cur?.uid === featured.uid ? null : cur));
      traitBannerTimerRef.current = null;
    }, bannerMs);
  }, [phase, stats.activeTraits, blessedSymbol]);

  // Detect Deity Awakening when any Trait's Ultra-Hard Quest is fulfilled (MAX 1 Deity per run)
  useEffect(() => {
    if (phase === 'TITLE_MENU' || unlockedDeities.length >= 1) return;

    const newlyUnlocked: TraitId[] = [];
    for (const deity of DEITY_LIST) {
      if (unlockedDeities.includes(deity.traitId)) continue;
      if (pinnedDeityId !== null && deity.traitId !== pinnedDeityId) continue;
      const status = evaluateDeityQuestStatus(deity.traitId, {
        progress: deityProgress,
        activeTraits: stats.activeTraits,
        level,
        augmentCount: augmentIds.length,
        tributePoints,
      });
      if (status.readyToUnlock) {
        newlyUnlocked.push(deity.traitId);
        break;
      }
    }

    if (newlyUnlocked.length === 0) return;

    const chosen = newlyUnlocked[0];
    const chosenDef = DEITIES[chosen];
    setUnlockedDeities([chosen]);
    setPinnedDeityId(null);
    setFeaturedDeity(chosen);
    setDeityEmergeKey(`${chosen}-${Date.now()}`);
    setDeityAwakenBanner(chosen);
    setShakeMachine(true);
    scheduleTimer(() => setShakeMachine(false), 380);
    audioEngine.playDeityAwaken();
    recordCareerStats((s) => ({
      ...s,
      awakenedDeityIds: s.awakenedDeityIds.includes(chosen)
        ? s.awakenedDeityIds
        : [...s.awakenedDeityIds, chosen],
      awakenedThanatos: s.awakenedThanatos || chosen === 'four_horsemen',
    }));
    showToast(
      (chosenDef.traitBonus ?? 2) > 0
        ? `NGUYÊN THỂ GIÁNG LÂM. ${chosenDef.name} (${chosenDef.title}) là Nguyên Thể Bảo Hộ duy nhất của chiến dịch này (+${chosenDef.traitBonus ?? 2} mốc & ${chosenDef.powerName}).`
        : `NGUYÊN THỂ GIÁNG LÂM. ${chosenDef.name} (${chosenDef.title}) là Nguyên Thể Bảo Hộ duy nhất của chiến dịch này (Phá Trần QH.10+ & ${chosenDef.powerName}).`
    );

    if (deityBannerTimerRef.current !== null) {
      window.clearTimeout(deityBannerTimerRef.current);
    }
    deityBannerTimerRef.current = window.setTimeout(() => {
      setDeityAwakenBanner((cur) => (cur === chosen ? null : cur));
      deityBannerTimerRef.current = null;
    }, 3600);
  }, [
    phase,
    deityProgress,
    stats.activeTraits,
    level,
    augmentIds.length,
    tributePoints,
    unlockedDeities,
    pinnedDeityId,
    scheduleTimer,
    showToast,
    recordCareerStats,
  ]);

  // Reactive Career Peak & Collection Tracker (only writes when a record/collection actually advances)
  useEffect(() => {
    if (phase === 'TITLE_MENU') return;

    const prev = achievementSaveRef.current.stats;
    const activeTraitCount = stats.activeTraits.filter(
      (t) => t.activeTierIndex >= 0
    ).length;
    const combinedMult =
      Math.round(stats.symbolMult * stats.patternMult * 100) / 100;
    const ownedIds = ownedCharms.map((o) => o.charmId);
    const hasAllThreeHorsemen =
      ownedIds.includes('pale_warhorse') &&
      ownedIds.includes('crimson_warhorse') &&
      ownedIds.includes('obsidian_warhorse');
    const hasUniqueTrait = stats.activeTraits.some(
      (t) => Boolean(t.trait.unique) && t.count >= 1
    );
    const hasFourHorsemenMax = stats.activeTraits.some(
      (t) => t.trait.id === 'four_horsemen' && t.count >= 4
    );

    const missingCharms = ownedIds.filter(
      (id) => !prev.discoveredCharmIds.includes(id)
    );
    const newCapstoneTraits = stats.activeTraits
      .filter(
        (t) =>
          t.activeTierIndex >= 0 &&
          t.activeTierIndex === t.trait.breakpoints.length - 1 &&
          Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone) &&
          !prev.capstoneTraitIds.includes(t.trait.id)
      )
      .map((t) => t.trait.id);
    if (
      stats.beastTamerActive &&
      beastState.evolved &&
      !prev.capstoneTraitIds.includes('beast_tamer') &&
      !newCapstoneTraits.includes('beast_tamer')
    ) {
      newCapstoneTraits.push('beast_tamer');
    }

    const needsUpdate =
      level > prev.maxLevelReached ||
      tickets > prev.maxTicketsHeld ||
      shield > prev.maxShieldHeld ||
      hp > prev.maxHpHeld ||
      stats.maxHp < prev.minMaxHpReached ||
      activeTraitCount > prev.maxActiveTraitsSimultaneous ||
      ownedCharms.length > prev.maxCharmsOwnedSimultaneous ||
      stats.luck > prev.maxLuckReached ||
      combinedMult > prev.maxCombinedMultReached ||
      (hasAllThreeHorsemen && !prev.ownedAllThreeHorsemen) ||
      (hasUniqueTrait && !prev.ownedUniqueCharm) ||
      (hasFourHorsemenMax && !prev.reachedFourHorsemenCapstone) ||
      (Boolean(stats.chaosUndividedActive) && !prev.activatedChaosUndivided) ||
      missingCharms.length > 0 ||
      newCapstoneTraits.length > 0;

    if (!needsUpdate) return;

    recordCareerStats((s) => ({
      ...s,
      maxLevelReached: Math.max(s.maxLevelReached, level),
      maxTicketsHeld: Math.max(s.maxTicketsHeld, tickets),
      maxShieldHeld: Math.max(s.maxShieldHeld, shield),
      maxHpHeld: Math.max(s.maxHpHeld, hp),
      minMaxHpReached: Math.min(s.minMaxHpReached, stats.maxHp),
      maxActiveTraitsSimultaneous: Math.max(
        s.maxActiveTraitsSimultaneous,
        activeTraitCount
      ),
      maxCharmsOwnedSimultaneous: Math.max(
        s.maxCharmsOwnedSimultaneous,
        ownedCharms.length
      ),
      maxLuckReached: Math.max(s.maxLuckReached, stats.luck),
      maxCombinedMultReached: Math.max(s.maxCombinedMultReached, combinedMult),
      ownedAllThreeHorsemen: s.ownedAllThreeHorsemen || hasAllThreeHorsemen,
      ownedUniqueCharm: s.ownedUniqueCharm || hasUniqueTrait,
      reachedFourHorsemenCapstone:
        s.reachedFourHorsemenCapstone || hasFourHorsemenMax,
      activatedChaosUndivided:
        Boolean(s.activatedChaosUndivided) || Boolean(stats.chaosUndividedActive),
      discoveredCharmIds:
        missingCharms.length > 0
          ? Array.from(new Set([...s.discoveredCharmIds, ...missingCharms]))
          : s.discoveredCharmIds,
      capstoneTraitIds:
        newCapstoneTraits.length > 0
          ? Array.from(new Set([...s.capstoneTraitIds, ...newCapstoneTraits]))
          : s.capstoneTraitIds,
    }));
  }, [
    phase,
    level,
    tickets,
    shield,
    hp,
    stats.maxHp,
    stats.luck,
    stats.symbolMult,
    stats.patternMult,
    stats.activeTraits,
    stats.beastTamerActive,
    stats.chaosUndividedActive,
    beastState.evolved,
    ownedCharms,
    recordCareerStats,
  ]);

  const handleSelectFeaturedDeity = useCallback((id: TraitId) => {
    setFeaturedDeity(id);
    setDeityEmergeKey(`${id}-${Date.now()}`);
    audioEngine.playDeityTrigger();
  }, []);

  const handleOpenTribute = useCallback(() => setShowTributeModal(true), []);
  const handleOpenBlackMarket = useCallback(() => setShowBlackMarket(true), []);
  const handleOpenTraitsCodex = useCallback(() => setEncyclopediaTab('traits'), []);
  const handleOpenDeitiesCodex = useCallback(() => setEncyclopediaTab('deities'), []);
  const handleOpenPatternsCodex = useCallback(() => setEncyclopediaTab('patterns'), []);
  const handleToggleFastMode = useCallback(() => {
    setSpinSpeed((cur) => {
      const next: 'normal' | 'fast' | 'turbo' =
        cur === 'normal' ? 'fast' : cur === 'fast' ? 'turbo' : 'normal';
      try {
        window.localStorage.setItem('clover_spin_speed_v1', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const handleToggleLockShop = useCallback(() => setShopLocked((l) => !l), []);

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== 'PLAYING' && phase !== 'TITLE_MENU') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (phase === 'TITLE_MENU') {
        if (e.key === 'Escape') {
          if (showResetConfirm) {
            e.preventDefault();
            setShowResetConfirm(false);
            return;
          }
          if (showTrueVictory) {
            e.preventDefault();
            setShowTrueVictory(false);
            return;
          }
          if (showAchievements) {
            e.preventDefault();
            setShowAchievements(false);
            return;
          }
          if (showRunHistory) {
            e.preventDefault();
            setShowRunHistory(false);
            return;
          }
          if (encyclopediaTab !== null) {
            e.preventDefault();
            setEncyclopediaTab(null);
            return;
          }
          return;
        }
        if (
          (e.key === 'e' || e.key === 'E') &&
          !showAchievements &&
          !showRunHistory &&
          !showTrueVictory &&
          !showResetConfirm
        ) {
          e.preventDefault();
          setEncyclopediaTab((cur) => (cur ? null : 'rules'));
          return;
        }
        if (
          (e.key === 'a' || e.key === 'A') &&
          encyclopediaTab === null &&
          !showRunHistory &&
          !showTrueVictory &&
          !showResetConfirm
        ) {
          e.preventDefault();
          setShowAchievements((cur) => !cur);
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (pendingDragonEvolution) {
          return;
        }
        if (showResetConfirm) {
          setShowResetConfirm(false);
          return;
        }
        if (showSixUnlockNotice) {
          setShowSixUnlockNotice(false);
          return;
        }
        if (showTrueVictory) {
          setShowTrueVictory(false);
          return;
        }
        if (showAchievements) {
          setShowAchievements(false);
          return;
        }
        if (showRunHistory) {
          setShowRunHistory(false);
          return;
        }
        if (rogueCoinFlipFx !== null) {
          return;
        }
        if (showTributeModal) {
          setShowTributeModal(false);
          return;
        }
        if (pendingTributeChestReveal !== null) {
          return;
        }
        if (showBlackMarket) {
          setShowBlackMarket(false);
          return;
        }
        setEncyclopediaTab((cur) => (cur ? null : 'rules'));
        return;
      }

      if (
        rogueCoinFlipFx !== null ||
        pendingTributeChestReveal !== null ||
        encyclopediaTab !== null ||
        showAchievements ||
        showRunHistory ||
        showTrueVictory ||
        showTributeModal ||
        showBlackMarket ||
        showSixUnlockNotice ||
        showResetConfirm ||
        pendingDragonEvolution
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (roundInProgress && spinsLeft > 0 && !isSpinBusy) {
          handleSpin();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        handlePressRedButton();
      } else if (e.key === 'f' || e.key === 'F') {
        handleBuyXp();
      } else if (e.key === 'd' || e.key === 'D') {
        handleRerollShop();
      } else if (e.key === 'p' || e.key === 'P') {
        setEncyclopediaTab('patterns');
      } else if (e.key === 'e' || e.key === 'E') {
        setEncyclopediaTab('rules');
      } else if (e.key === 'g' || e.key === 'G') {
        setEncyclopediaTab('deities');
      } else if (e.key === 'a' || e.key === 'A') {
        setShowAchievements(true);
      } else if (e.key === '3') {
        handleStartRound(3);
      } else if (e.key === '7') {
        handleStartRound(7);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    phase,
    rogueCoinFlipFx,
    pendingTributeChestReveal,
    encyclopediaTab,
    showAchievements,
    showRunHistory,
    showTrueVictory,
    showTributeModal,
    showBlackMarket,
    showSixUnlockNotice,
    showResetConfirm,
    pendingDragonEvolution,
    roundInProgress,
    spinsLeft,
    isSpinBusy,
    handleStartRound,
    handleSpin,
    handlePressRedButton,
    handleBuyXp,
    handleRerollShop,
  ]);

  // Track last user interaction so Thần Thú only vocalizes during genuine quiet idle moments
  useEffect(() => {
    const markActivity = () => {
      lastUserActivityAtRef.current = Date.now();
    };
    window.addEventListener('pointerdown', markActivity, { passive: true });
    window.addEventListener('keydown', markActivity, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', markActivity);
      window.removeEventListener('keydown', markActivity);
    };
  }, []);

  useEffect(() => {
    lastUserActivityAtRef.current = Date.now();
    if (isSpinBusy || phase !== 'PLAYING' || !beastState.beastId) {
      setBeastIdleCryFx(null);
    }
  }, [isSpinBusy, phase, beastState.beastId]);

  // Ambient idle vocalizations for active Thần Thú (cat meows, dragon growls, deer calls)
  useEffect(() => {
    const isModalBlocking =
      Boolean(encyclopediaTab) ||
      showAchievements ||
      showRunHistory ||
      showTrueVictory ||
      showTributeModal ||
      pendingTributeChestReveal !== null ||
      showBlackMarket ||
      showResetConfirm ||
      pendingDragonEvolution ||
      showSixUnlockNotice;

    if (
      phase !== 'PLAYING' ||
      !beastState.beastId ||
      muted ||
      isSpinBusy ||
      isModalBlocking
    ) {
      return;
    }

    const activeBeastId = beastState.beastId;
    const isEvolved = beastState.evolved;
    const dragonForm = beastState.dragonForm;

    let cryTimer: ReturnType<typeof setTimeout> | null = null;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const MIN_IDLE_MS = 8500;

    const scheduleNextCry = (delayMs: number) => {
      if (cancelled) return;
      cryTimer = setTimeout(() => {
        if (cancelled) return;
        const idleElapsed = Date.now() - lastUserActivityAtRef.current;
        if (document.hidden || idleElapsed < MIN_IDLE_MS) {
          const waitRemaining = Math.max(3500, MIN_IDLE_MS - idleElapsed + 2000);
          scheduleNextCry(waitRemaining);
          return;
        }

        audioEngine.playBeastIdleCry(activeBeastId, isEvolved, dragonForm);
        const meta = getBeastIdleCryMeta(activeBeastId, isEvolved, dragonForm);
        beastIdleCrySeqRef.current += 1;
        const nextSeq = beastIdleCrySeqRef.current;
        setBeastIdleCryFx({
          seq: nextSeq,
          text: meta.text,
          accentHex: meta.accentHex,
        });

        if (hideTimer !== null) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
          setBeastIdleCryFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
        }, 1800);

        // Wait 14–23 seconds before next ambient idle vocalization
        scheduleNextCry(14000 + Math.floor(Math.random() * 9000));
      }, delayMs);
    };

    // First idle check after 10–15 seconds of quiet
    scheduleNextCry(10000 + Math.floor(Math.random() * 5000));

    return () => {
      cancelled = true;
      if (cryTimer !== null) clearTimeout(cryTimer);
      if (hideTimer !== null) clearTimeout(hideTimer);
    };
  }, [
    phase,
    beastState.beastId,
    beastState.evolved,
    beastState.dragonForm,
    muted,
    isSpinBusy,
    encyclopediaTab,
    showAchievements,
    showRunHistory,
    showTrueVictory,
    showTributeModal,
    pendingTributeChestReveal,
    showBlackMarket,
    showResetConfirm,
    pendingDragonEvolution,
    showSixUnlockNotice,
  ]);

  const unlockedAchievementCount = useMemo(
    () => Object.keys(achievementSave.unlocked).length,
    [achievementSave.unlocked]
  );
  const totalAchievementCount = ACHIEVEMENTS.length;
  const isTrueVictoryUnlocked = Boolean(achievementSave.unlocked['true_victory_100']);

  const ownedCharmIds = useMemo(
    () => ownedCharms.map((o) => o.charmId),
    [ownedCharms],
  );
  const hpStatusMeta = useMemo(() => getHpStatusMeta(hp, maxHp), [hp, maxHp]);
  const unpaidPreview = useMemo(
    () =>
      calculateUnpaidDebtHpLoss(
        coins,
        deadlineConfig.debt,
        hp,
        maxHp,
        shield,
        stats.hpDamageReduction
      ),
    [coins, deadlineConfig.debt, hp, maxHp, shield, stats.hpDamageReduction]
  );

  // Record completed run to Run History & clear mid-run auto-save once when reaching VICTORY / GAME_OVER
  useEffect(() => {
    if (phase !== 'VICTORY' && phase !== 'GAME_OVER') return;
    if (runRecordedRef.current) return;
    runRecordedRef.current = true;
    clearSavedRun();
    setSavedRun(null);

    const victory = phase === 'VICTORY';
    const dStats = [...deadlineStatsRef.current];
    if (!victory && (deadlineCoinsEarnedRef.current > 0 || deadlineSpinsUsedRef.current > 0)) {
      const alreadyHasCurrent = dStats.some((s) => s.deadline === deadline);
      if (!alreadyHasCurrent) {
        dStats.push({
          deadline,
          coinsEarned: deadlineCoinsEarnedRef.current,
          spinsUsed: deadlineSpinsUsedRef.current,
          early: false,
          bossId: deadlineConfig.boss?.id,
        });
      }
    }

    const activeTraitsSnap = stats.activeTraits
      .filter((t) => t.activeTierIndex >= 0)
      .sort((a, b) => b.count - a.count)
      .map((t) => ({
        traitId: t.trait.id,
        count: t.count,
        isCapstone:
          t.activeTierIndex === t.trait.breakpoints.length - 1 &&
          Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone),
      }));

    const entry: RunHistoryEntry = {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      endedAt: Date.now(),
      victory,
      deadlineReached: deadline,
      bossesDefeated: victory ? TOTAL_BOSSES : bossesDefeatedCount,
      level,
      finalHp: hp,
      maxHp,
      coinsEarned: runCoinsEarnedRef.current,
      totalSpins,
      winningSpins: runWinningSpinsRef.current,
      drySpins: runDrySpinsRef.current,
      highestSingleSpin,
      jackpotsHit,
      sixSixSixCount,
      sixBlockedCount: sixBlockedTotal,
      tributeCashouts: runTributeCashoutsRef.current,
      blackCoinsSpent: runBlackCoinsSpentRef.current,
      durationMs: Math.max(0, Date.now() - runStartedAtRef.current),
      defeatReason: victory ? undefined : gameOverDetails?.reason,
      missingPercentLabel: victory ? undefined : gameOverDetails?.missingPercentLabel,
      guardianDeityId: unlockedDeities[0],
      activeTraits: activeTraitsSnap,
      charms: ownedCharms.map((c) => ({ charmId: c.charmId, stacks: c.stacks })),
      augmentIds: [...augmentIds],
      deadlineStats: dStats,
      isNewDeadlineRecord:
        deadline > 1 && deadline > runStartBestDeadlineRef.current,
      isNewSpinRecord:
        highestSingleSpin > 0 && highestSingleSpin > runStartBestSpinRef.current,
    };

    setLastFinishedRun(entry);
    setRunHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX_RUN_HISTORY_ENTRIES);
      saveRunHistory(next);
      return next;
    });
  }, [
    phase,
    deadline,
    deadlineConfig.boss?.id,
    bossesDefeatedCount,
    level,
    hp,
    maxHp,
    totalSpins,
    highestSingleSpin,
    jackpotsHit,
    sixSixSixCount,
    sixBlockedTotal,
    gameOverDetails,
    unlockedDeities,
    stats.activeTraits,
    ownedCharms,
    augmentIds,
  ]);

  const buildCurrentRunSnapshot = useCallback(
    (snapshotPhase: 'PLAYING' | 'BOSS_INTRO' | 'AUGMENT_PICK'): SavedRunSnapshot => ({
      version: 1,
      savedAt: Date.now(),
      phase: snapshotPhase,
      coins,
      tickets,
      hp,
      shield,
      level,
      xp,
      deadline,
      bossesDefeatedCount,
      roundsUsed,
      roundInProgress,
      spinsLeft,
      roundEarnedCoins,
      grid,
      lockedCells,
      ownedCharms,
      shopSlots,
      shopLocked,
      rerollsThisDeadline,
      augmentIds,
      augmentChoices,
      augmentRerolled,
      augmentRerollsLeft,
      biologisUpgradedAugments,
      pendingUpgradedAugmentSlot,
      pendingUpgradedAugmentBonus,
      pendingNextDeadline,
      roundBuffs,
      redButtonUsedThisRound,
      emergencyCreditUses,
      lastDeadlineWasEarly,
      drySpinStreak,
      sixSeenTotal,
      sixBlockedTotal,
      sixSixSixCount,
      totalSpins,
      highestSingleSpin,
      jackpotsHit,
      tributePoints,
      tributeStreak,
      tributeBonusSymMult,
      tributeBonusPatMult,
      tributeBonusSlots,
      tributeClaimedThisDeadline,
      armedTributeSpin,
      pendingTributeChestReveal,
      blackCoins,
      blackMarketBuffs,
      contrabandWeapons,
      blessedSymbol,
      deityProgress,
      unlockedDeities,
      featuredDeity,
      pinnedDeityId,
      ambushSuppressDiagToggle,
      beastState,
      frozenCells,
      chaosState,
      deathwatchState,
      runStartedAt: runStartedAtRef.current,
      runCoinsEarned: runCoinsEarnedRef.current,
      runWinningSpins: runWinningSpinsRef.current,
      runDrySpins: runDrySpinsRef.current,
      runTributeCashouts: runTributeCashoutsRef.current,
      runBlackCoinsSpent: runBlackCoinsSpentRef.current,
      runTookHpDamage: runTookHpDamageRef.current,
      runHadUnpaidDebt: runHadUnpaidDebtRef.current,
      runConsecutiveUnpaid: runConsecutiveUnpaidRef.current,
      deadlineSpinsUsed: deadlineSpinsUsedRef.current,
      deadlineCoinsEarned: deadlineCoinsEarnedRef.current,
      deadlineStats: deadlineStatsRef.current,
    }),
    [
      coins,
      tickets,
      hp,
      shield,
      level,
      xp,
      deadline,
      bossesDefeatedCount,
      roundsUsed,
      roundInProgress,
      spinsLeft,
      roundEarnedCoins,
      grid,
      lockedCells,
      ownedCharms,
      shopSlots,
      shopLocked,
      rerollsThisDeadline,
      augmentIds,
      augmentChoices,
      augmentRerolled,
      augmentRerollsLeft,
      biologisUpgradedAugments,
      pendingUpgradedAugmentSlot,
      pendingUpgradedAugmentBonus,
      pendingNextDeadline,
      roundBuffs,
      redButtonUsedThisRound,
      emergencyCreditUses,
      lastDeadlineWasEarly,
      drySpinStreak,
      sixSeenTotal,
      sixBlockedTotal,
      sixSixSixCount,
      totalSpins,
      highestSingleSpin,
      jackpotsHit,
      tributePoints,
      tributeStreak,
      tributeBonusSymMult,
      tributeBonusPatMult,
      tributeBonusSlots,
      tributeClaimedThisDeadline,
      armedTributeSpin,
      pendingTributeChestReveal,
      blackCoins,
      blackMarketBuffs,
      contrabandWeapons,
      blessedSymbol,
      deityProgress,
      unlockedDeities,
      featuredDeity,
      pinnedDeityId,
      ambushSuppressDiagToggle,
      beastState,
      frozenCells,
      chaosState,
      deathwatchState,
    ]
  );

  // Debounced mid-run auto-save during safe phases
  useEffect(() => {
    if (
      (phase !== 'PLAYING' && phase !== 'BOSS_INTRO' && phase !== 'AUGMENT_PICK') ||
      isSpinBusy ||
      isResolvingFatalDamage
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      const baseSnap = buildCurrentRunSnapshot(phase);
      const snap =
        pendingTributeRevealRef.current && !baseSnap.pendingTributeChestReveal
          ? { ...baseSnap, pendingTributeChestReveal: pendingTributeRevealRef.current }
          : baseSnap;
      saveActiveRun(snap);
      setSavedRun(snap);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [phase, isSpinBusy, isResolvingFatalDamage, buildCurrentRunSnapshot]);

  const handleExitToTitle = useCallback(() => {
    if (
      (phase === 'PLAYING' || phase === 'BOSS_INTRO' || phase === 'AUGMENT_PICK') &&
      !isSpinBusy &&
      !isResolvingFatalDamage
    ) {
      const baseSnap = buildCurrentRunSnapshot(phase);
      const snap =
        pendingTributeRevealRef.current && !baseSnap.pendingTributeChestReveal
          ? { ...baseSnap, pendingTributeChestReveal: pendingTributeRevealRef.current }
          : baseSnap;
      saveActiveRun(snap);
      setSavedRun(snap);
    }
    clearAllTimers();
    clearTributeRevealTimer();
    pendingTributeRevealRef.current = null;
    setPendingTributeChestReveal(null);
    clearTraitEffects();
    isPayoffAnimatingRef.current = false;
    setIsPayoffAnimating(false);
    setKhorneAxeJackpotVisual(false);
    rogueCoinTimersRef.current.forEach((id) => window.clearTimeout(id));
    rogueCoinTimersRef.current = [];
    setRogueCoinFlipFx(null);
    setScholarXpFx(null);
    setEncyclopediaTab(null);
    setShowAchievements(false);
    setShowRunHistory(false);
    setShowTributeModal(false);
    setShowBlackMarket(false);
    setShowTrueVictory(false);
    setShowResetConfirm(false);
    setShowSixUnlockNotice(false);
    setPendingDragonEvolution(false);
    setRecentToast(null);
    setPhase('TITLE_MENU');
    audioEngine.playBuy();
  }, [
    phase,
    isSpinBusy,
    isResolvingFatalDamage,
    buildCurrentRunSnapshot,
    clearAllTimers,
    clearTributeRevealTimer,
    clearTraitEffects,
  ]);

  const handleExportBackup = useCallback(() => {
    const payload = buildBackupPayload(
      bestRun,
      achievementSaveRef.current,
      runHistory,
      loadSavedRun(),
      pinnedShopTraits
    );
    downloadBackupJson(payload);
    showToast('Đã xuất file sao lưu tiến độ (.json).');
  }, [bestRun, runHistory, pinnedShopTraits, showToast]);

  const handleImportBackup = useCallback(
    (rawText: string) => {
      const res = parseAndApplyBackupJson(rawText);
      if ('error' in res) {
        showToast(res.error);
        return;
      }
      saveBestRun(res.payload.bestRun);
      setBestRun(res.payload.bestRun);
      achievementSaveRef.current = res.payload.achievements;
      enqueuedAchievementIdsRef.current = new Set(
        Object.keys(res.payload.achievements.unlocked)
      );
      setAchievementSave(res.payload.achievements);
      setRunHistory(res.payload.runHistory);
      setSavedRun(res.payload.activeRun);
      setPinnedShopTraits(res.payload.pinnedTraits);
      audioEngine.playLevelUp();
      showToast('Đã khôi phục toàn bộ tiến độ, chiến công và chiến sử!');
    },
    [showToast]
  );

  const handleClearRunHistory = useCallback(() => {
    setRunHistory(clearRunHistory());
    showToast('Đã xóa chiến sử.');
  }, [showToast]);

  if (phase === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          onStart={startNewGame}
          onResume={resumeSavedRun}
          savedRun={savedRun}
          onOpenEncyclopedia={() => setEncyclopediaTab('rules')}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenHistory={() => setShowRunHistory(true)}
          runHistoryCount={runHistory.length}
          onRequestResetProgress={() => setShowResetConfirm(true)}
          achievementsUnlocked={unlockedAchievementCount}
          achievementsTotal={totalAchievementCount}
          isTrueVictory={isTrueVictoryUnlocked}
          bestRun={bestRun}
          muted={muted}
          bgmVolume={bgmVolume}
          sfxVolume={sfxVolume}
          onToggleMute={toggleMute}
          onBgmVolumeChange={handleBgmVolumeChange}
          onSfxVolumeChange={handleSfxVolumeChange}
          disableKeyboard={
            encyclopediaTab !== null ||
            showAchievements ||
            showRunHistory ||
            showTrueVictory ||
            showResetConfirm
          }
        />
        {encyclopediaTab && (
          <EncyclopediaModal
            initialTab={encyclopediaTab}
            discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
            discoveredBeastEvolutions={achievementSave.stats.beastFormsEvolved}
            encounteredAugmentIds={achievementSave.stats.encounteredAugmentIds}
            encounteredBossIds={achievementSave.stats.encounteredBossIds}
            awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
            onClose={() => setEncyclopediaTab(null)}
          />
        )}
        <AchievementsModal
          isOpen={showAchievements}
          onClose={() => setShowAchievements(false)}
          save={achievementSave}
          onOpenTrueVictory={() => setShowTrueVictory(true)}
          onOpenHistory={() => {
            setShowAchievements(false);
            setShowRunHistory(true);
          }}
          onRequestResetProgress={() => setShowResetConfirm(true)}
        />
        {showRunHistory && (
          <RunHistoryModal
            entries={runHistory}
            onClose={() => setShowRunHistory(false)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onClearHistory={handleClearRunHistory}
          />
        )}
        <TrueVictoryModal
          isOpen={showTrueVictory}
          onClose={() => setShowTrueVictory(false)}
          save={achievementSave}
        />
        <ResetProgressModal
          isOpen={showResetConfirm}
          unlockedAchievements={unlockedAchievementCount}
          totalAchievements={totalAchievementCount}
          onConfirm={handleResetAllProgress}
          onCancel={() => setShowResetConfirm(false)}
        />
        <AchievementToastQueue
          queue={achievementToastQueue}
          unlockedCount={unlockedAchievementCount}
          totalCount={totalAchievementCount}
          onShift={shiftAchievementToast}
          onOpenAchievements={() => setShowAchievements(true)}
        />
      </>
    );
  }

  const hasOpenModal =
    Boolean(encyclopediaTab) ||
    showAchievements ||
    showRunHistory ||
    showTrueVictory ||
    showTributeModal ||
    pendingTributeChestReveal !== null ||
    showBlackMarket ||
    showResetConfirm ||
    pendingDragonEvolution ||
    phase !== 'PLAYING' ||
    showSixUnlockNotice;

  const ambientTierClass =
    deadline <= 9
      ? 'ambient-tier-1'
      : deadline <= 31
        ? 'ambient-tier-2'
        : deadline <= 47
          ? 'ambient-tier-3'
          : 'ambient-tier-4';

  return (
    <div
      className={`felt-surface ${ambientTierClass} relative flex h-full w-full flex-col overflow-hidden text-stone-100 ${
        hasOpenModal ? 'modal-open-pause-bg' : ''
      }`}
    >
      {/* 7. Campaign Tier 4 (CD 48–52) Forge Embers along left/right edges */}
      <ForgeEmbersBackdrop active={deadline >= 48} />

      {/* Slim Top Imperial Cogitator HUD */}
      <header className="frame-top-hud flex shrink-0 items-center justify-between gap-3 px-4 py-2 xl:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-80"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(180,83,9,0.5) 18%, rgba(253,224,71,0.8) 50%, rgba(180,83,9,0.5) 82%, transparent 100%)',
          }}
        />
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <span className="inline-flex items-center gap-1.5 leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
            <span className="font-40k-title text-xl sm:text-2xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-[#FFFDF2] via-[#FACC15] to-[#B45309]">
              Thánh Cơ
            </span>
            <span className="font-40k-mech rounded border border-amber-400/65 bg-red-950/75 px-1.5 py-0.5 text-xs sm:text-sm tracking-wider text-amber-200">
              40K
            </span>
          </span>
          <span className="hidden xl:inline text-xs font-mono-num text-amber-300/80">
            Trùm {bossesDefeatedCount}/{TOTAL_BOSSES}
          </span>
        </div>

        {/* Center Resource Counters with Hover Holograms */}
        <div className="flex items-center gap-3.5 sm:gap-5">
          <HologramAnchor
            placement="bottom"
            tone="amber"
            widthClass="w-60"
            content={
              <div className="space-y-1 text-xs">
                <div className="font-display font-bold text-amber-200">
                  Ngân Quỹ Throne (Φ)
                </div>
                <p className="text-[11px] text-stone-300">
                  Dùng để mua gói quay [3]/[7], nộp cống nạp Chiến Dịch, mua XP (+4 XP) và đổi mới Kho Quân Nhu.
                </p>
              </div>
            }
          >
            <div data-header-coins className="relative flex items-center gap-1.5 cursor-help">
              <CoinPhiIcon className="h-4 w-4 shrink-0" />
              <span className="font-mono-num text-sm sm:text-base font-bold text-amber-200">
                {formatMoney(coins)}
              </span>
              <HudDeltaFloat
                value={coins}
                tone="amber"
                suffix=" Φ"
                format={formatMoney}
              />
            </div>
          </HologramAnchor>

          <span className="text-stone-700" aria-hidden="true">·</span>

          <HologramAnchor
            placement="bottom"
            tone="emerald"
            widthClass="w-60"
            content={
              <div className="space-y-1 text-xs">
                <div className="font-display font-bold text-emerald-200">
                  Lệnh Ấn ({tickets} Ấn)
                </div>
                <p className="text-[11px] text-stone-300">
                  Dùng để lĩnh Thánh Tích trong Kho Quân Nhu. Nhận thêm từ gói [3] (+2 Ấn), gói [7] (+1 Ấn) và cống nạp sớm.
                </p>
              </div>
            }
          >
            <div data-header-tickets className="relative flex items-center gap-1.5 cursor-help">
              <Ticket className="h-4 w-4 text-emerald-400" />
              <span className="font-mono-num text-sm sm:text-base font-bold text-emerald-300">
                {tickets}
              </span>
              <HudDeltaFloat value={tickets} tone="emerald" suffix=" Ấn" />
            </div>
          </HologramAnchor>

          <span className="text-stone-700" aria-hidden="true">·</span>

          <HologramAnchor
            placement="bottom"
            tone={shield > 0 ? 'cyan' : 'crimson'}
            widthClass="w-80"
            content={
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between border-b border-red-500/25 pb-1">
                  <span className="font-display font-bold text-red-200">
                    Sinh Lực: {hp}/{maxHp}
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-amber-300">
                    Giáp: {shield}/{stats.maxShield} · {hpStatusMeta.label}
                  </span>
                </div>
                {(stats.aegisCurrentHpBonusSym > 0 || stats.aegisCurrentHpBonusPat > 0) && (
                  <p className="rounded bg-amber-950/45 border border-amber-500/35 px-2 py-1 text-[10px] font-mono-num text-amber-200">
                    Imperial Fists: +{stats.aegisCurrentHpBonusSym.toFixed(2)}× BT · +{stats.aegisCurrentHpBonusPat.toFixed(2)}× ĐH
                  </p>
                )}
                {(stats.bloodfuryMissingHpBonusSym > 0 || stats.bloodfuryMissingHpBonusPat > 0) && (
                  <p className="rounded bg-red-950/55 border border-red-500/40 px-2 py-1 text-[10px] font-mono-num text-red-200">
                    Blood Angels (-{stats.missingHp} SL): +{stats.bloodfuryMissingHpBonusSym.toFixed(2)}× BT · +{stats.bloodfuryMissingHpBonusPat.toFixed(2)}× ĐH
                  </p>
                )}
                <p className="text-[11px] text-stone-200 leading-relaxed">
                  · <strong>Luật Giáp:</strong> Trần Giáp = <strong>40% Sinh Lực tối đa</strong>. Khi sang Chiến Dịch mới, Giáp cũ <strong>giảm 50%</strong> trước khi cộng Giáp đầu chiến dịch mới.
                </p>
                <p className="text-[11px] text-stone-200 leading-relaxed">
                  · <strong>Thiếu cống nạp cuối chiến dịch:</strong> Trừ % Sinh Lực theo % cống nạp còn thiếu.
                </p>
                <p className="text-[11px] text-stone-200 leading-relaxed">
                  · <strong>3 Ngôi Sao:</strong> Mất <strong>{stats.sixSixSixHpDamage} Sinh Lực</strong>{' '}
                  <span className="text-stone-400">({SIX_SIX_SIX_HP_DAMAGE} + ⌊Chiến Dịch/4⌋)</span>. <strong>Giáp</strong> hấp thụ sát thương trước.
                </p>
                {unpaidPreview.missingDebt > 0 && (
                  <p className="rounded bg-red-950/60 border border-red-500/35 px-2 py-1 text-[11px] font-mono-num text-red-200">
                    Thiếu {unpaidPreview.missingPercentLabel} cống nạp →{' '}
                    {unpaidPreview.shieldAbsorbed > 0 && (
                      <span className="text-amber-300">Đỡ {unpaidPreview.shieldAbsorbed} · </span>
                    )}
                    <strong>-{unpaidPreview.hpLoss} SL</strong>
                  </p>
                )}
              </div>
            }
          >
            <div
              className={`flex items-center gap-1.5 cursor-help ${
                hpDamageFx ? 'animate-hp-bar-hit' : ''
              }`}
            >
              <span className="relative inline-flex items-center gap-1.5">
                {hpStatusMeta.tier === 'critical' || hpStatusMeta.tier === 'dead' ? (
                  <HeartCrack className="h-4 w-4 text-red-400 animate-pulse shrink-0" />
                ) : (
                  <Heart
                    className={`h-4 w-4 shrink-0 ${
                      hpStatusMeta.tier === 'caution'
                        ? 'text-amber-400'
                        : 'text-red-400 fill-red-500/40'
                    }`}
                  />
                )}
                <span
                  className={`font-mono-num text-sm sm:text-base font-bold ${
                    hpStatusMeta.tier === 'critical' || hpStatusMeta.tier === 'dead'
                      ? 'text-red-300'
                      : hpStatusMeta.tier === 'caution'
                        ? 'text-amber-300'
                        : 'text-red-200'
                  }`}
                >
                  {hp}/{maxHp}
                </span>
                <HudDeltaFloat value={hp} tone="crimson" suffix=" SL" />
              </span>
              <span className="relative inline-flex items-center gap-1">
                {shield > 0 && (
                  <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/45 bg-amber-950/70 px-1.5 py-px font-mono-num text-[11px] font-bold text-amber-200">
                    <Shield className="h-3 w-3 text-amber-300 fill-amber-400/30" />
                    <span>+{shield}</span>
                  </span>
                )}
                <HudDeltaFloat value={shield} tone="sky" suffix=" Giáp" />
              </span>
            </div>
          </HologramAnchor>

          <span className="hidden md:inline text-stone-700" aria-hidden="true">·</span>

          <HologramAnchor
            placement="bottom"
            tone="amber"
            widthClass="w-64"
            content={
              <div className="space-y-1 text-xs">
                <div className="font-display font-bold text-amber-200">
                  Thưởng Cống Nạp Sớm
                </div>
                <p className="text-[11px] text-stone-300">
                  Mỗi chiến dịch cần quay ít nhất 1 đợt. Cống nạp sau Đợt 1 nhận{' '}
                  <strong className="text-emerald-300">+{7 + stats.extraEarlyPayoffTickets} Ấn & +6% Trần Kho cho chiến dịch sau</strong>, Đợt 2 nhận{' '}
                  <strong className="text-emerald-300">+{4 + stats.extraEarlyPayoffTickets} Ấn & +3% Trần Kho cho chiến dịch sau</strong>, Đợt 3 nhận 0 Ấn.
                </p>
              </div>
            }
          >
            <div className="hidden md:flex items-baseline gap-1.5 text-xs cursor-help">
              <span className="text-stone-400">Cống sớm:</span>
              <span className="font-mono-num font-bold text-emerald-300">
                {roundsUsed === 0 ? '≥1 đợt' : `+${earlyPayoffTickets} Ấn`}
              </span>
            </div>
          </HologramAnchor>

          {(stats.tributeTier > 0 || tributePoints > 0) && (
            <button
              type="button"
              onClick={() => setShowTributeModal(true)}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                armedTributeSpin
                  ? 'border-amber-300 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                  : isKhorneAxeNextSpin
                    ? 'border-red-500/55 bg-red-950/55 text-red-200 hover:bg-red-900/55'
                    : 'border-amber-400/45 bg-amber-950/45 text-amber-200 hover:bg-amber-900/50'
              }`}
              title={
                armedTributeSpin
                  ? `Hòm Thập Luân (${armedTributeSpin.tierLabel}) đã sẵn sàng cho lượt quay kế`
                  : isKhorneAxeNextSpin
                    ? 'Tạm khóa mua Hòm Thập Luân — Rìu Khorne sắp giáng lượt kế'
                    : 'Mở Hòm Thập Luân'
              }
            >
              <Gift
                className={`h-3.5 w-3.5 ${
                  isKhorneAxeNextSpin ? 'text-red-300' : 'text-amber-300'
                }`}
              />
              <span className="font-mono-num">{tributePoints} CP</span>
            </button>
          )}

          {(stats.contrabandTier > 0 || blackCoins > 0) && (
            <button
              type="button"
              onClick={() => setShowBlackMarket(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-orange-400/50 bg-orange-950/50 px-2.5 py-1 text-xs font-bold text-orange-200 hover:bg-orange-900/55 cursor-pointer whitespace-nowrap shrink-0"
              title="Mở Kho Mật Tòa Dị Giáo"
            >
              <Anchor className="h-3.5 w-3.5 text-orange-400" />
              <span className="font-mono-num">{blackCoins} LĐ</span>
            </button>
          )}
        </div>

        {/* Right Functional Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAchievements(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isTrueVictoryUnlocked
                ? 'border-amber-300/75 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                : 'border-amber-500/35 bg-[#18130F] text-amber-200 hover:border-amber-300 hover:text-amber-100'
            }`}
            title={`Bảng Chiến Công (${unlockedAchievementCount}/${totalAchievementCount} · ${((unlockedAchievementCount / totalAchievementCount) * 100).toFixed(1)}%) — Phím A`}
          >
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden md:inline">Chiến Công</span>
            <span className="font-mono-num text-[11px] text-amber-300">
              {unlockedAchievementCount}/{totalAchievementCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEncyclopediaTab('deities')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              unlockedDeities.length > 0
                ? 'border-amber-400/60 bg-amber-950/45 text-amber-200 hover:border-amber-300'
                : 'border-amber-500/35 bg-[#18130F] text-amber-300/90 hover:border-amber-300 hover:text-amber-100'
            }`}
            title="Điện Nguyên Thể — Triệu hồi tối đa 1 Nguyên Thể Bảo Hộ mỗi chiến dịch (Phím G)"
          >
            <Crown className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">
              {unlockedDeities.length > 0
                ? DEITIES[unlockedDeities[0]].name
                : 'Nguyên Thể'}
            </span>
            <span className="font-mono-num text-[11px]">
              ({Math.min(1, unlockedDeities.length)}/1)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEncyclopediaTab('rules')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/45 bg-[#1C140D] px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:border-amber-300 hover:bg-[#271C12] cursor-pointer whitespace-nowrap shrink-0"
            title="Mở Codex Đế Chế (Phím E)"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Codex (E)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRunHistory(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-[#18130F] px-2.5 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-emerald-400/60 hover:text-emerald-200 cursor-pointer whitespace-nowrap shrink-0"
            title="Chiến Sử & Sao Lưu"
          >
            <History className="h-3.5 w-3.5 text-emerald-300" />
            <span className="hidden lg:inline">Chiến Sử</span>
          </button>

          <button
            type="button"
            onClick={() => setEncyclopediaTab('patterns')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-[#18130F] px-2.5 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-amber-400/60 hover:text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
            title="Bảng Đội Hình (Phím P)"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Đội Hình</span>
          </button>

          <div ref={audioMenuRef} className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              className="rounded-lg border border-stone-700 bg-[#18130F] p-2 text-stone-300 transition-colors hover:border-amber-400/50 hover:text-amber-100 cursor-pointer"
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-red-400" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowAudioMenu((v) => !v)}
              className={`rounded-lg border p-2 transition-colors cursor-pointer ${
                showAudioMenu
                  ? 'border-amber-400/80 bg-amber-950/50 text-amber-200'
                  : 'border-stone-700 bg-[#18130F] text-stone-300 hover:border-amber-400/50 hover:text-amber-100'
              }`}
              aria-label="Chỉnh âm lượng nhạc nền và hiệu ứng"
              title="Chỉnh âm lượng BGM / SFX"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            {showAudioMenu && (
              <div className="absolute right-0 top-full mt-2 z-50 w-56 rounded-xl border border-amber-500/45 bg-[#140F0C]/98 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.85)] backdrop-blur-sm space-y-3">
                <div className="flex items-center justify-between border-b border-stone-800 pb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Âm Lượng Nhà Thờ
                  </span>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold border cursor-pointer ${
                      muted
                        ? 'border-red-500/60 bg-red-950/60 text-red-300'
                        : 'border-stone-700 bg-stone-900 text-stone-300 hover:border-amber-400/50'
                    }`}
                  >
                    {muted ? 'Đang tắt' : 'Đang bật'}
                  </button>
                </div>

                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-stone-200">
                    <span>Nhạc nền (Thánh Ca 40K)</span>
                    <span className="font-mono-num text-amber-300">{Math.round(bgmVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(bgmVolume * 100)}
                    onChange={(e) => handleBgmVolumeChange(Number(e.target.value) / 100)}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-stone-200">
                    <span>Hiệu ứng (SFX)</span>
                    <span className="font-mono-num text-amber-300">{Math.round(sfxVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(sfxVolume * 100)}
                    onChange={(e) => handleSfxVolumeChange(Number(e.target.value) / 100)}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </label>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={startNewGame}
            className="rounded-lg border border-stone-700 bg-[#18130F] p-2 text-stone-300 transition-colors hover:border-amber-400/60 hover:text-amber-200 cursor-pointer"
            aria-label="Khởi phát chiến dịch mới"
            title="Khởi phát chiến dịch mới"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleExitToTitle}
            disabled={isSpinBusy || isResolvingFatalDamage}
            className="rounded-lg border border-stone-700 bg-[#18130F] p-2 text-stone-300 transition-colors hover:border-amber-400/60 hover:text-amber-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Về Thánh Điện Chính"
            title="Lưu chiến dịch hiện tại & Về Thánh Điện Chính"
          >
            <Home className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="rounded-lg border border-red-500/35 bg-[#190B0B] p-2 text-red-300 transition-colors hover:border-red-400 hover:bg-red-950/60 hover:text-white cursor-pointer"
            aria-label="Xóa toàn bộ tiến trình chiến dịch"
            title="Xóa toàn bộ tiến trình chiến dịch"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main 3-Column Imperial Cogitator Workspace */}
      <main className="app-main-grid mx-auto grid min-h-0 w-full max-w-[1920px] 2xl:max-w-none flex-1 grid-cols-1 gap-3.5 2xl:gap-4 p-3 2xl:px-6 lg:grid-cols-[292px_minmax(0,1fr)_364px] xl:grid-cols-[308px_minmax(0,1fr)_384px] 2xl:grid-cols-[336px_minmax(0,1fr)_416px] lg:overflow-hidden">
        <div className="app-col-left min-h-0 min-w-0 order-2 lg:order-1">
          <LeftRail
            level={level}
            xp={xp}
            maxSlots={maxSlots}
            usedSlots={ownedCharms.length}
            coins={coins}
            stats={stats}
            augmentIds={augmentIds}
            biologisUpgradedAugments={biologisUpgradedAugments}
            tributePoints={tributePoints}
            tributeStreak={tributeStreak}
            tributeClaimedThisDeadline={tributeClaimedThisDeadline}
            armedTributeSpin={armedTributeSpin}
            khorneAxeNextSpin={isKhorneAxeNextSpin}
            blackCoins={blackCoins}
            blessedSymbol={blessedSymbol}
            onSelectBlessedSymbol={handleSelectBlessedSymbol}
            onBuyXp={handleBuyXp}
            onBuyXpBulk={handleBuyXpBulk}
            onBuyXpToNextLevel={handleBuyXpToNextLevel}
            onOpenTribute={handleOpenTribute}
            onOpenBlackMarket={handleOpenBlackMarket}
            onOpenTraitsCodex={handleOpenTraitsCodex}
            onOpenDeitiesCodex={handleOpenDeitiesCodex}
            deityProgress={deityProgress}
            unlockedDeities={unlockedDeities}
            awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
            pinnedDeityId={pinnedDeityId}
            onTogglePinDeity={handleTogglePinDeity}
            pinnedShopTraits={pinnedShopTraits}
            onTogglePinShopTrait={handleTogglePinShopTrait}
            pulsingTraits={pulsingTraits}
            beastState={beastState}
            chaosState={chaosState}
            deathwatchState={deathwatchState}
            deathwatchWarnings={deathwatchWarnings}
            onOpenDeathwatchModal={() => setShowDeathwatchModal(true)}
            roundsUsed={roundsUsed}
            roundInProgress={roundInProgress}
            ambushSuppressDiagToggle={ambushSuppressDiagToggle}
            onToggleAmbushDiag={() => setAmbushSuppressDiagToggle((v) => !v)}
            disabled={isSpinBusy}
          />
        </div>

        <div className="app-col-center min-h-0 min-w-0 order-1 lg:order-2">
          <SlotMachine
            grid={grid}
            lockedCells={lockedCells}
            isSpinning={isSpinning}
            settledCols={settledCols}
            lastResult={lastResult}
            spinFxStage={spinFxStage}
            activePreEffectIndex={activePreEffectIndex}
            highlightedMatchIndex={highlightedMatchIndex}
            shakeMachine={shakeMachine}
            stats={stats}
            coins={coins}
            hp={hp}
            maxHp={maxHp}
            shield={shield}
            hpDamageFx={hpDamageFx}
            roundEarnedCoins={roundEarnedCoins}
            deadlineConfig={deadlineConfig}
            roundsUsed={roundsUsed}
            spinsLeft={spinsLeft}
            roundInProgress={roundInProgress}
            fastMode={fastMode}
            spinSpeed={spinSpeed}
            onToggleFastMode={handleToggleFastMode}
            onStartRound={handleStartRound}
            onSpin={handleSpin}
            onPayDebt={handlePayDebt}
            onResolveUnpaidDeadline={handleResolveUnpaidDeadline}
            earlyPayoffTickets={earlyPayoffTickets}
            redButtonReadyCount={redButtonReadyCount}
            redButtonTotalCount={redButtonCharms.length}
            redButtonUsedThisRound={redButtonUsedThisRound}
            redButtonDetails={redButtonDetails}
            onPressRedButton={handlePressRedButton}
            activeBoss={activeBoss}
            currentRound={currentRoundNumber}
            drySpinStreak={drySpinStreak}
            sixShieldActive={
              roundBuffs.blockAllSixesThisRound || contrabandWeapons.silverBulletsActive
            }
            tickets={tickets}
            onBuyEmergencySixWard={handleBuyEmergencySixWard}
            onOpenPatterns={handleOpenPatternsCodex}
            recentToast={recentToast}
            recentToastSeq={recentToastSeq}
            emergencyCreditUses={emergencyCreditUses}
            featuredDeity={featuredDeity}
            unlockedDeities={unlockedDeities}
            deitySurgeSeq={deitySurgeSeq}
            deityEmergeKey={deityEmergeKey}
            onSelectFeaturedDeity={handleSelectFeaturedDeity}
            onOpenDeitiesCodex={handleOpenDeitiesCodex}
            beastState={beastState}
            frozenCells={frozenCells}
            eatenCells={eatenCellsDisplay}
            beastSkillFx={beastSkillFx}
            tyranidsCloneFx={tyranidsCloneFx}
            orksFx={orksFx}
            chaosFx={chaosFx}
            nurgleSpreadFx={nurgleSpreadFx}
            isTurboMode={isTurboMode}
            chaosState={chaosState}
            effectiveCost3Spins={effectiveCost3Spins}
            effectiveCost7Spins={effectiveCost7Spins}
            onToggleWarpRearrange={handleToggleWarpRearrange}
            onTriggerOrksWaaagh={handleTriggerOrksWaaagh}
            redButtonIgnitionFx={redButtonIgnitionFx}
            brokenLockedCells={brokenLockedFx.cells}
            brokenLockedSeq={brokenLockedFx.seq}
            activeTimelineStep={activeTimelineStep}
            multBurstFx={multBurstFx}
            exterminatusBeamFx={exterminatusBeamFx}
            sideHarvestChipFx={sideHarvestChipFx}
            khorneAxeJackpotActive={khorneAxeJackpotVisual}
            khorneRedSkullValue={lastResult?.khorneRedSkullValue ?? stats.khorneRedSkullBaseValue}
            nurglePoisonHealSeq={nurglePoisonHealSeq}
            nurglePoisonHealAmount={nurglePoisonHealAmount}
            knightColossusBlock={knightColossusBlock}
            knightColossusFx={knightColossusFx}
            deathwatchWarnings={deathwatchWarnings}
            armedTributeSpin={isKhorneAxeNextSpin ? null : armedTributeSpin}
            tributeChestCells={
              activeSpinTribute?.cells ?? lastResult?.tributeChestCells ?? []
            }
            tributeSpinTierIndex={
              activeSpinTribute?.tierIndex ??
              lastResult?.tributeSpinTierIndex ??
              0
            }
            tributeSpinAccentHex={
              activeSpinTribute?.accentHex ??
              (lastResult?.tributeSpinTierIndex !== undefined
                ? TRIBUTE_TIERS[lastResult.tributeSpinTierIndex]?.accentHex
                : undefined) ??
              '#FACC15'
            }
          />
        </div>

        <div className="app-col-right min-h-0 order-3">
          <RightRail
            ownedCharms={ownedCharms}
            maxSlots={maxSlots}
            shopSlots={shopSlots}
            shopLocked={shopLocked}
            tickets={tickets}
            coins={coins}
            hp={hp}
            rerollCost={rerollCost}
            deadline={deadline}
            stats={stats}
            discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
            awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
            pinnedShopTraits={pinnedShopTraits}
            disabled={isSpinBusy}
            onBuyCharm={handleBuyCharm}
            onSellCharm={handleSellCharm}
            onRerollShop={handleRerollShop}
            onToggleLockShop={handleToggleLockShop}
            beastState={beastState}
            chaosState={chaosState}
            beastChompSeq={beastChompFx.seq}
            beastChompXp={beastChompFx.xp}
            beastChompAccentHex={beastChompFx.accentHex}
            beastIdleCryFx={beastIdleCryFx}
            shopRollSeq={shopRollHighlight.seq}
            shopRollHighlightUids={shopRollHighlight.uids}
            redButtonPulseSeq={redButtonArcFx?.seq ?? 0}
            redButtonPulseUids={redButtonArcFx?.activatedUids}
            deathwatchWarnings={deathwatchWarnings}
          />
        </div>
      </main>

      {/* Fixed Imperial VFX Overlays (Boss Kill Wax Seal, Early Ticket Flight, Shield Break / Khorne Shatter, Red Button Arcs, Tithe Stamp) */}
      <BossKillSealOverlay fx={bossKillSealFx} />
      <TicketFlightOverlay fx={ticketFlightFx} />
      <ShieldBreakOverlay fx={shieldBreakFx} />
      <RedButtonRelicArcOverlay
        fx={redButtonArcFx}
        fastMode={fastMode}
        isTurboMode={isTurboMode}
      />
      <PayoffTitheStampOverlay fx={payoffTitheFx} isTurboMode={isTurboMode} />

      {/* Tribute (Hòm Thập Luân) Modal */}
      {showTributeModal && (
        <TributeModal
          tributePoints={tributePoints}
          tributeTier={stats.tributeTier}
          tributeStreak={tributeStreak}
          tributeStreakBonusRate={stats.tributeStreakBonusRate}
          tributeHoardSymBonus={stats.tributeHoardSymBonus}
          tributeHoardPatBonus={stats.tributeHoardPatBonus}
          tributeHoardMax={stats.tributeHoardMax}
          tributeHoardLuckBonus={stats.tributeHoardLuckBonus}
          deadlineDebt={deadlineConfig.debt}
          usedSlots={ownedCharms.length}
          maxSlots={maxSlots}
          claimedThisDeadline={tributeClaimedThisDeadline}
          armedTributeSpin={armedTributeSpin}
          khorneAxeNextSpin={isKhorneAxeNextSpin}
          disabled={isSpinBusy}
          onArmTributeSpin={handleArmTributeSpin}
          onClose={() => setShowTributeModal(false)}
        />
      )}

      {/* Center-Screen Interactive Tribute Chest Reveal Modal */}
      {pendingTributeChestReveal && (
        <TributeChestRevealModal
          reveal={pendingTributeChestReveal}
          onClaim={handleClaimTributeReveal}
        />
      )}

      {/* Contraband (Kho Ngoại Binh) Black Market Modal */}
      {showBlackMarket && (
        <BlackMarketModal
          blackCoins={blackCoins}
          contrabandTier={stats.contrabandTier}
          contrabandDiscount={stats.contrabandDiscount}
          buffs={blackMarketBuffs}
          weapons={contrabandWeapons}
          activeTraits={stats.activeTraits}
          hasCannon={ownedCharms.some((c) => c.charmId === 'contraband_cannon')}
          discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
          usedSlots={ownedCharms.length}
          maxSlots={maxSlots}
          disabled={isSpinBusy}
          onBuyItem={handleBuyBlackMarketItem}
          onClose={() => setShowBlackMarket(false)}
        />
      )}

      {/* Dragon Evolution Choice Modal (Rồng Con Lv.10) */}
      {pendingDragonEvolution && (
        <DragonEvolutionModal onSelect={handleSelectDragonEvolution} />
      )}

      {/* Deathwatch (Biệt Đội Tử Vệ) Hội Đồng Thánh Lệnh Modal */}
      {showDeathwatchModal && (
        <DeathwatchQuestModal
          state={deathwatchState}
          stats={stats}
          deadline={deadline}
          roundsUsed={roundsUsed}
          roundInProgress={roundInProgress}
          hasArtemis={unlockedDeities.includes('deathwatch')}
          hasSeal={ownedCharms.some((c) => c.charmId === 'deathwatch_fortress_seal')}
          edictFreeRerollReady={
            !stats.redButtonSealed &&
            ownedCharms.some(
              (c) => c.charmId === 'deathwatch_inquisitor_edict' && c.energy > 0
            )
          }
          onSelectQuests={handleSelectDeathwatchQuests}
          onRerollOffers={handleRerollDeathwatchOffers}
          onClose={() => setShowDeathwatchModal(false)}
        />
      )}

      {/* Comprehensive Encyclopedia Modal */}
      {encyclopediaTab && (
        <EncyclopediaModal
          initialTab={encyclopediaTab}
          stats={stats}
          currentDeadline={deadline}
          currentLevel={level}
          ownedCharmIds={ownedCharmIds}
          ownedAugmentIds={augmentIds}
          discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
          discoveredBeastEvolutions={achievementSave.stats.beastFormsEvolved}
          encounteredAugmentIds={achievementSave.stats.encounteredAugmentIds}
          encounteredBossIds={achievementSave.stats.encounteredBossIds}
          awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
          deityProgress={deityProgress}
          unlockedDeities={unlockedDeities}
          tributePoints={tributePoints}
          featuredDeity={featuredDeity}
          onSelectFeaturedDeity={handleSelectFeaturedDeity}
          onClose={() => setEncyclopediaTab(null)}
        />
      )}

      {phase === 'AUGMENT_PICK' && augmentChoices.length > 0 && (
        <AugmentModal
          choices={augmentChoices}
          rerolledIndices={augmentRerolled}
          rerollsLeft={augmentRerollsLeft}
          maxRerollsPerSlot={stats.alchemistTier >= 2 ? 2 : 1}
          upgradedSlotIndex={pendingUpgradedAugmentSlot}
          upgradedSlotBonus={pendingUpgradedAugmentBonus}
          deadlineCleared={deadline}
          onSelect={handleSelectAugment}
          onRerollSlot={handleRerollAugmentSlot}
        />
      )}

      {phase === 'BOSS_INTRO' && activeBoss && (
        <BossIntroModal
          boss={activeBoss}
          debt={deadlineConfig.debt}
          baseSixChance={deadlineConfig.baseSixChance}
          onContinue={() => {
            setPhase('PLAYING');
            showToast(
              `Đối đầu Trùm #${activeBoss.index}: ${activeBoss.name}.`
            );
          }}
        />
      )}

      {showSixUnlockNotice && (
        <SixUnlockNoticeModal onClose={() => setShowSixUnlockNotice(false)} />
      )}

      {(phase === 'VICTORY' || phase === 'GAME_OVER') && (
        <EndGameModal
          victory={phase === 'VICTORY'}
          deadlineReached={deadline}
          bossesDefeated={phase === 'VICTORY' ? TOTAL_BOSSES : bossesDefeatedCount}
          level={level}
          totalSpins={totalSpins}
          highestSingleSpin={highestSingleSpin}
          jackpotsHit={jackpotsHit}
          sixSixSixCount={sixSixSixCount}
          finalHp={hp}
          maxHp={maxHp}
          ownedCharms={ownedCharms}
          activeTraits={stats.activeTraits}
          augmentIds={augmentIds}
          unlockedDeities={unlockedDeities}
          gameOverDetails={gameOverDetails}
          runCoinsEarned={lastFinishedRun?.coinsEarned ?? runCoinsEarnedRef.current}
          winningSpins={lastFinishedRun?.winningSpins ?? runWinningSpinsRef.current}
          sixBlockedCount={lastFinishedRun?.sixBlockedCount ?? sixBlockedTotal}
          tributeCashouts={lastFinishedRun?.tributeCashouts ?? runTributeCashoutsRef.current}
          blackCoinsSpent={lastFinishedRun?.blackCoinsSpent ?? runBlackCoinsSpentRef.current}
          durationMs={lastFinishedRun?.durationMs ?? 0}
          deadlineStats={lastFinishedRun?.deadlineStats ?? deadlineStatsRef.current}
          isNewDeadlineRecord={lastFinishedRun?.isNewDeadlineRecord ?? false}
          isNewSpinRecord={lastFinishedRun?.isNewSpinRecord ?? false}
          onOpenHistory={() => setShowRunHistory(true)}
          onExitToTitle={handleExitToTitle}
          onRestart={startNewGame}
        />
      )}

      <TraitActivationFxOverlay events={traitFxEvents} banner={traitBanner} />
      <BeastFeedFlightOverlay
        flight={beastFlightFx}
        fastMode={fastMode}
        isTurboMode={isTurboMode}
      />
      <BeastSkillFxCanvas
        fx={beastSkillFx}
        fastMode={fastMode}
        isTurboMode={isTurboMode}
      />
      <SilverBulletFxCanvas
        fx={silverBulletFx}
        fastMode={fastMode}
        isTurboMode={isTurboMode}
      />
      <ScholarXpFxOverlay event={scholarXpFx} />
      <RogueCoinFlipOverlay
        event={rogueCoinFlipFx}
        onDismiss={() => {
          rogueCoinTimersRef.current.forEach((id) => window.clearTimeout(id));
          rogueCoinTimersRef.current = [];
          setRogueCoinFlipFx(null);
        }}
      />

      {/* Unmistakable Crimson Damage / Chaos Star Rift / Cyan Shield Block Vignette & Callout Overlay */}
      {hpDamageFx && (() => {
        const isFullShieldBlock =
          hpDamageFx.amount === 0 && (hpDamageFx.shieldAbsorbed ?? 0) > 0;
        const isBloodPact = hpDamageFx.source === 'blood_pact';
        const isChaosStarHit = hpDamageFx.source === '666' && !isFullShieldBlock;
        return (
          <div
            key={`hp-dmg-fx-${hpDamageFx.seq}`}
            aria-live="assertive"
            className="pointer-events-none fixed inset-0 z-[85] overflow-hidden"
          >
            {/* Edge flash vignette (GPU opacity only) */}
            <div
              className={`${
                isChaosStarHit ? 'animate-six-danger-vignette' : 'animate-hp-damage-vignette'
              } absolute inset-0`}
              style={{
                background: isFullShieldBlock
                  ? 'radial-gradient(ellipse at center, transparent 48%, rgba(6,182,212,0.28) 82%, rgba(8,145,178,0.62) 100%)'
                  : isChaosStarHit
                    ? hpDamageFx.isLethal
                      ? 'radial-gradient(ellipse at center, rgba(159,18,57,0.26) 18%, rgba(190,18,60,0.72) 66%, rgba(10,1,5,0.97) 100%)'
                      : 'radial-gradient(ellipse at center, rgba(136,19,55,0.12) 28%, rgba(225,29,72,0.58) 74%, rgba(15,1,7,0.94) 100%)'
                    : hpDamageFx.isLethal
                      ? 'radial-gradient(ellipse at center, rgba(127,29,29,0.12) 32%, rgba(225,29,72,0.58) 76%, rgba(136,19,55,0.92) 100%)'
                      : isBloodPact
                        ? 'radial-gradient(ellipse at center, transparent 54%, rgba(225,29,72,0.24) 84%, rgba(159,18,57,0.52) 100%)'
                        : 'radial-gradient(ellipse at center, transparent 44%, rgba(244,63,94,0.36) 80%, rgba(190,18,60,0.72) 100%)',
                boxShadow: isFullShieldBlock
                  ? 'inset 0 0 56px rgba(34,211,238,0.7)'
                  : isChaosStarHit
                    ? 'inset 0 0 110px rgba(225,29,72,0.96), inset 0 0 36px rgba(255,228,230,0.45)'
                    : 'inset 0 0 64px rgba(244,63,94,0.8)',
              }}
            />

            {/* Jagged Full-Screen Blood-Rift / Fractured-Glass Cracks when struck by 3 Chaos Stars */}
            {isChaosStarHit && (
              <svg
                viewBox="0 0 1200 800"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="animate-six-crack-flash absolute inset-0 h-full w-full"
              >
                <defs>
                  <filter id="six-crack-glow" x="-15%" y="-15%" width="130%" height="130%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <g
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="miter"
                  filter="url(#six-crack-glow)"
                >
                  {/* Top-Left Warp Fracture */}
                  <path
                    d="M 0 0 L 92 78 L 164 114 L 228 196 M 92 78 L 62 172 L 106 244 M 164 114 L 266 94 L 332 132"
                    stroke="#0A0105"
                    strokeWidth="9"
                  />
                  <path
                    d="M 0 0 L 92 78 L 164 114 L 228 196 M 92 78 L 62 172 L 106 244 M 164 114 L 266 94 L 332 132"
                    stroke="#F43F5E"
                    strokeWidth="3.6"
                  />
                  <path
                    d="M 0 0 L 92 78 L 164 114 L 228 196"
                    stroke="#FFF1F2"
                    strokeWidth="1.4"
                  />

                  {/* Top-Right Warp Fracture */}
                  <path
                    d="M 1200 0 L 1102 86 L 1024 122 L 952 204 M 1102 86 L 1138 184 L 1086 258 M 1024 122 L 928 96 L 866 138"
                    stroke="#0A0105"
                    strokeWidth="9"
                  />
                  <path
                    d="M 1200 0 L 1102 86 L 1024 122 L 952 204 M 1102 86 L 1138 184 L 1086 258 M 1024 122 L 928 96 L 866 138"
                    stroke="#F43F5E"
                    strokeWidth="3.6"
                  />
                  <path
                    d="M 1200 0 L 1102 86 L 1024 122 L 952 204"
                    stroke="#FFF1F2"
                    strokeWidth="1.4"
                  />

                  {/* Bottom-Left Blood-Rift Vein */}
                  <path
                    d="M 0 800 L 108 712 L 186 678 L 262 598 M 108 712 L 80 618 M 186 678 L 288 714"
                    stroke="#0A0105"
                    strokeWidth="8"
                  />
                  <path
                    d="M 0 800 L 108 712 L 186 678 L 262 598 M 108 712 L 80 618 M 186 678 L 288 714"
                    stroke="#E11D48"
                    strokeWidth="3.2"
                  />

                  {/* Bottom-Right Blood-Rift Vein */}
                  <path
                    d="M 1200 800 L 1094 708 L 1010 676 L 934 592 M 1094 708 L 1126 614 M 1010 676 L 912 718"
                    stroke="#0A0105"
                    strokeWidth="8"
                  />
                  <path
                    d="M 1200 800 L 1094 708 L 1010 676 L 934 592 M 1094 708 L 1126 614 M 1010 676 L 912 718"
                    stroke="#E11D48"
                    strokeWidth="3.2"
                  />
                </g>
              </svg>
            )}

            {/* Floating High-Contrast Callout */}
            <div className="absolute inset-x-0 top-14 flex justify-center px-4">
              <div
                className={`${
                  isChaosStarHit ? 'animate-six-danger-banner' : 'animate-hp-damage-banner'
                } relative flex items-center gap-3.5 overflow-hidden rounded-2xl border-2 px-5 py-3 shadow-[0_18px_44px_rgba(0,0,0,0.95)] ${
                  isFullShieldBlock
                    ? 'border-cyan-300 bg-[#061824]/96 shadow-[0_0_40px_rgba(34,211,238,0.65),0_18px_40px_rgba(0,0,0,0.9)]'
                    : isChaosStarHit
                      ? 'border-red-400 bg-[#140207]/98 shadow-[0_0_54px_rgba(225,29,72,0.95),inset_0_0_26px_rgba(190,18,60,0.55),0_20px_48px_rgba(0,0,0,0.96)]'
                      : 'border-rose-300 bg-[#1B060E]/96 shadow-[0_0_40px_rgba(244,63,94,0.75),0_18px_40px_rgba(0,0,0,0.9)]'
                }`}
              >
                {isChaosStarHit && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-200 to-transparent opacity-90"
                  />
                )}
                <div
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    isFullShieldBlock
                      ? 'border-cyan-400/60 bg-cyan-950/90 text-cyan-300'
                      : isChaosStarHit
                        ? 'border-red-400/80 bg-[#2C030F] text-rose-200 shadow-[0_0_18px_rgba(244,63,94,0.75)]'
                        : 'border-rose-400/60 bg-rose-950/90 text-rose-300'
                  }`}
                >
                  {isChaosStarHit && (
                    <svg
                      viewBox="0 0 40 40"
                      aria-hidden="true"
                      className="animate-six-star-spin pointer-events-none absolute -inset-1.5 h-14 w-14 opacity-55"
                    >
                      <polygon
                        points="20,1 23,13 33,7 27,17 39,20 27,23 33,33 23,27 20,39 17,27 7,33 13,23 1,20 13,17 7,7 17,13"
                        fill="rgba(225,29,72,0.35)"
                        stroke="#FB7185"
                        strokeWidth="1.2"
                      />
                    </svg>
                  )}
                  {isFullShieldBlock ? (
                    <Shield className="h-6 w-6" />
                  ) : (
                    <HeartCrack className="relative z-10 h-6 w-6 drop-shadow-[0_0_8px_rgba(244,63,94,0.95)]" />
                  )}
                </div>
                <div className="relative z-10">
                  {isChaosStarHit && (
                    <div className="mb-0.5 font-pixel text-[9px] font-black tracking-[0.16em] text-rose-400 uppercase drop-shadow-[0_0_6px_rgba(225,29,72,0.9)]">
                      {hpDamageFx.isLethal ? '☠ XỬ TRẢM 3 NGÔI SAO ☠' : '⚠ TRỪNG PHẠT 3 NGÔI SAO'}
                    </div>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-pixel font-black ${
                        isChaosStarHit ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                      } ${
                        isFullShieldBlock
                          ? 'text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.95)]'
                          : isChaosStarHit
                            ? 'text-rose-200 drop-shadow-[0_0_14px_rgba(244,63,94,1)]'
                            : 'text-red-300 drop-shadow-[0_0_10px_rgba(239,68,68,0.95)]'
                      }`}
                    >
                      {isFullShieldBlock
                        ? `GIÁP ĐỠ ${hpDamageFx.shieldAbsorbed}`
                        : `-${hpDamageFx.amount} SL`}
                    </span>
                    <span className="font-mono-num text-xs font-bold text-amber-200">
                      ({hpDamageFx.remainingHp}/{maxHp} SL)
                    </span>
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      isFullShieldBlock ? 'text-amber-100' : 'text-rose-100'
                    }`}
                  >
                    {hpDamageFx.label}
                    {!isFullShieldBlock && (hpDamageFx.shieldAbsorbed ?? 0) > 0
                      ? ` · Giáp đỡ ${hpDamageFx.shieldAbsorbed}`
                      : ''}
                    {hpDamageFx.isLethal ? ' · SINH LỰC CẠN KIỆT!' : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Dramatic Non-Blocking Primarch Awakening Overlay Banner */}
      {deityAwakenBanner && (
        <div
          key={`deity-awaken-${deityAwakenBanner}`}
          className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4"
        >
          <div
            className="animate-deity-awaken flex items-center gap-4 rounded-2xl border-2 bg-[#140F0C]/96 px-5 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.92)] max-w-xl"
            style={{
              borderColor: DEITIES[deityAwakenBanner].accentHex,
              boxShadow: `0 0 38px ${DEITIES[deityAwakenBanner].accentHex}55, 0 18px 50px rgba(0,0,0,0.92)`,
            }}
          >
            <DeityPixelHandSvg
              traitId={deityAwakenBanner}
              side="left"
              className="w-16 h-20 shrink-0"
            />
            <div className="min-w-0 text-center">
              <div className="font-pixel text-[10px] tracking-widest text-amber-300">
                {(DEITIES[deityAwakenBanner].traitBonus ?? 2) > 0
                  ? `NGUYÊN THỂ GIÁNG LÂM · +${DEITIES[deityAwakenBanner].traitBonus ?? 2} MỐC`
                  : 'NGUYÊN THỂ GIÁNG LÂM · PHÁ TRẦN QH.10+'}
              </div>
              <div
                className="font-display text-lg sm:text-xl font-bold tracking-wide"
                style={{ color: DEITIES[deityAwakenBanner].accentHex }}
              >
                {DEITIES[deityAwakenBanner].name}
              </div>
              <div className="text-[11px] font-medium text-stone-200">
                {DEITIES[deityAwakenBanner].title} ·{' '}
                <strong className="text-amber-200">
                  {DEITIES[deityAwakenBanner].powerName}
                </strong>
              </div>
            </div>
            <DeityPixelHandSvg
              traitId={deityAwakenBanner}
              side="right"
              className="w-16 h-20 shrink-0"
            />
          </div>
        </div>
      )}

      {/* Achievements Gallery, True Victory 100% Celebration & Top-Down FIFO Toast Queue */}
      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
        save={achievementSave}
        onOpenTrueVictory={() => setShowTrueVictory(true)}
        onOpenHistory={() => {
          setShowAchievements(false);
          setShowRunHistory(true);
        }}
        onRequestResetProgress={() => setShowResetConfirm(true)}
      />
      {showRunHistory && (
        <RunHistoryModal
          entries={runHistory}
          onClose={() => setShowRunHistory(false)}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onClearHistory={handleClearRunHistory}
        />
      )}
      <TrueVictoryModal
        isOpen={showTrueVictory}
        onClose={() => setShowTrueVictory(false)}
        save={achievementSave}
      />
      <ResetProgressModal
        isOpen={showResetConfirm}
        unlockedAchievements={unlockedAchievementCount}
        totalAchievements={totalAchievementCount}
        onConfirm={handleResetAllProgress}
        onCancel={() => setShowResetConfirm(false)}
      />
      <AchievementToastQueue
        queue={achievementToastQueue}
        unlockedCount={unlockedAchievementCount}
        totalCount={totalAchievementCount}
        paused={Boolean(deityAwakenBanner)}
        onShift={shiftAchievementToast}
        onOpenAchievements={() => setShowAchievements(true)}
      />
    </div>
  );
}
