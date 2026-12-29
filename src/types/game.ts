import type { ActiveRoundBuffs } from '../engine/slotEngine';

export type SymbolId =
  | 'lemon'
  | 'cherry'
  | 'clover'
  | 'bell'
  | 'diamond'
  | 'chest'
  | 'seven'
  | 'six';

export type CoreSymbolId = Exclude<SymbolId, 'six'>;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type TraitId =
  | 'orchard'
  | 'gilded'
  | 'geometer'
  | 'fortune'
  | 'clockwork'
  | 'tycoon'
  | 'cursed'
  | 'hex666'
  | 'scholar'
  | 'alchemist'
  | 'ambush'
  | 'harmony'
  | 'tribute'
  | 'contraband'
  | 'blessed'
  | 'doomsday_dice'
  | 'aegis'
  | 'bloodfury'
  | 'four_horsemen'
  | 'beast_tamer'
  | 'exorcist'
  | 'archfiend'
  | 'sovereign'
  | 'nurgle'
  | 'slaanesh'
  | 'orks'
  | 'tyranids'
  | 'knights'
  | 'deathwatch';

export interface BlightedCell {
  row: number;
  col: number;
  stacks: number; // 1..7
}

export interface DakkaCell {
  row: number;
  col: number;
  stacks: number; // 1..2 (up to 3 in WAAAGH! with Stompa)
}

export interface ChaosRunState {
  blightedCells: BlightedCell[];
  roundSpinsCompleted: number;
  slaaneshEcstasy: number;
  slaaneshDeadlineRerolls: number;
  khorneSkulls: number;
  khorneBloodlustReady: boolean;
  khorneSpinCounter: number;
  tzeentchMutations: number;
  tzeentchRearrangeUsedThisRound: boolean;
  tzeentchRearrangeArmed: boolean;
  // Orks — WAAAGH! & DAKKA
  orksWaaagh: number;
  orksWaaaghTurnsLeft: number;
  orksGorkMorkToggle: number;
  orksDakkaCells: DakkaCell[];
  orksWaaaghActivations: number;
  // Tyranids — Biomass & Adaptations
  tyranidsBiomass: number;
  tyranidsLeviathanRoundBonus: number;
  tyranidsNornExtraClones: number;
  // Astra Militarum (4+) & Thư Viện Astartes (4+) spin counters
  astraSpinCounter?: number;
  scholarSpinCounter?: number;
  // Kỵ Sĩ Đế Chế (Imperial Knights) drop cycle counter
  knightSpinCounter?: number;
}

export type DeathwatchQuestTier = 1 | 2 | 3 | 4;

export type DeathwatchQuestKind = 'counter' | 'single_spin' | 'restriction' | 'payoff';

export type DeathwatchRewardKind =
  | 'sym_pat'
  | 'luck'
  | 'sym_val_fruit'
  | 'shield_per_cd'
  | 'sym_val_relic'
  | 'max_hp'
  | 'tickets_now'
  | 'final_mult'
  | 'big_pattern_flat'
  | 'red_charge'
  | 'sym_pat_final'
  | 'luck_hp'
  | 'extra_slot'
  | 'extra_spin';

export interface DeathwatchReward {
  kind: DeathwatchRewardKind;
  symMult?: number;
  patMult?: number;
  luck?: number;
  add?: number;
  targetSym?: CoreSymbolId;
  shieldPerDeadline?: number;
  maxHp?: number;
  tickets?: number;
  finalMultBonus?: number;
  bigPatternFlat?: number;
  extraRedCharges?: number;
  extraSlots?: number;
  extraSpins?: number;
  label: string;
}

export interface DeathwatchPermBonuses {
  symMult: number;
  patMult: number;
  luck: number;
  finalMultBonus: number;
  bigPatternFlat: number;
  symbolValueAdds: Partial<Record<CoreSymbolId, number>>;
  maxHp: number;
  shieldPerDeadline: number;
  extraSlots: number;
  extraSpins: number;
  extraRedCharges: number;
}

export type DeathwatchQuestStatus = 'active' | 'completed' | 'failed';

export interface DeathwatchQuestInstance {
  uid: string;
  questId: string;
  tier: DeathwatchQuestTier;
  name: string;
  description: string;
  kind: DeathwatchQuestKind;
  target: number;
  progress: number;
  status: DeathwatchQuestStatus;
  canBoostProgress: boolean;
  inRoundOnly?: boolean;
  reward: DeathwatchReward;
  completedInRound?: number;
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

export interface DeathwatchDeadlineFlags {
  usedPack7: boolean;
  usedEmergency: boolean;
  redButtonUsesInDeadline: number;
  rerollsInDeadline: number;
  xpBuysInDeadline: number;
  boughtNonConsumable: boolean;
  boughtConsumable: boolean;
  boughtHealOrShield: boolean;
  soldCharm: boolean;
  hpLostInDeadline: number;
  maxWinStreakInDeadline: number;
  currentWinStreak: number;
  maxDryStreakInDeadline: number;
  currentDryStreak: number;
  doubleMatchStreak: number;
  enteredRound3BelowHalfDebt: boolean;
  hitTriggered666InDeadline: boolean;
  hitBossLockDefiancePattern: boolean;
  usedBossBreaker: boolean;
  round1EarnRatio: number;
  roundWins: number;
  roundFruitMatches: number;
  roundHor4Matches: number;
  roundRelicMatches: number;
  roundGrandMatches: number;
  roundSixesSeen: number;
  roundFortressHits: number;
  roundTerrorHits: number;
  deadlineFortressHits: number;
  deadlineExterminatusHits: number;
  deadlineRelicExterminatusHit: boolean;
}

export interface DeathwatchState {
  offeredQuests: DeathwatchQuestInstance[];
  activeQuests: DeathwatchQuestInstance[];
  recentQuestIds: string[];
  rerollsLeft: number;
  permBonuses: DeathwatchPermBonuses;
  completedCount: number;
  completedHighTierCount: number;
  tempFinalBonus: number;
  subQuestOffered: boolean;
  subQuestClaimed: boolean;
  deadlineRolledFor: number;
  deadlineFlags: DeathwatchDeadlineFlags;
}

export interface BiologisAugmentBonus {
  augmentId: string;
  symMult: number;
  patMult: number;
  luck: number;
  label: string;
}

export type BeastId = 'beast_deer' | 'beast_cat' | 'beast_dragon';

export type DragonEvolution = 'water' | 'ice' | 'fire';

export interface FrozenCell {
  row: number;
  col: number;
  symbolId: CoreSymbolId;
  stacks?: number;
}

export interface BeastState {
  beastId: BeastId | null;
  level: number;
  xp: number;
  totalEaten: number;
  /** Counter for evolved triggers (every 3 fruits for Deer, every 4 treasures for Cat) */
  evoCounter: number;
  evolved: boolean;
  dragonForm: DragonEvolution | null;
  /** Permanent +1 base value stacks for Clover granted by Bạch Lộc Trường Sinh */
  permanentCloverBonus: number;
  /** Permanent stat growth accrued from eating (number of eaten cells) */
  eatStatStacks: number;
  /** Thủy Long Vương round-scoped tidal pool (immune to tax & 6-6-6) */
  tidalPool: number;
  /** Thủy Long Vương round-scoped tidal stacks from eating 7s */
  tidalStacks: number;
}

export interface BeastSpinEvent {
  beastId: BeastId;
  beastDisplayName: string;
  eatenCells: PatternCoord[];
  eatenSymbols?: SymbolId[];
  eatenCount: number;
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  justEvolved: boolean;
  needsDragonChoice: boolean;
  coinsSpit: number;
  accentHex: string;
  /** Summary log entries for evolved/feeding effects */
  summary: string;
  /** Bạch Lộc Trường Sinh rewards */
  deerHealedHp: number;
  deerShieldGained: number;
  deerCloverBonusGained: number;
  /** Mèo Thần Tài rewards */
  catTicketsGained: number;
  catTributeGained: number;
  catBlackCoinsGained: number;
  /** Thủy Long Vương effects */
  waterMorphCells: PatternCoord[];
  waterMorphSymbols?: SymbolId[];
  tidalStacksGained: number;
  tidalPoolAdded: number;
  tidalPoolReleased: number;
  tidalReleaseMultiplier: number;
  /** Hàn Băng Long effects */
  iceFrozenCells: FrozenCell[];
  iceTargetSymbol?: CoreSymbolId;
  /** Viêm Ngục Long effects */
  fireBlazingCells: PatternCoord[];
  fireHpBurned: number;
}

export type PatternId =
  | 'hor_s'
  | 'hor_l'
  | 'hor_xl'
  | 'vert'
  | 'diag'
  | 'v_shape'
  | 'inv_v'
  | 'zig'
  | 'zag'
  | 'cross'
  | 'wings'
  | 'eye'
  | 'frame'
  | 'jackpot'
  | 'l_corner'
  | 'l_small'
  | 'l_grand';

export type AugmentTier = 'silver' | 'gold' | 'prismatic';

export type BossModifierType =
  | 'tax'
  | 'lock_cells'
  | 'disable_basic_patterns'
  | 'six_surge'
  | 'fruit_nerf'
  | 'treasure_nerf'
  | 'luck_drain'
  | 'pattern_mult_cap'
  | 'symbol_mult_nerf'
  | 'red_button_seal'
  | 'interest_freeze'
  | 'row_lock'
  | 'col_lock'
  | 'six_tax_combo'
  | 'rotating_sovereign'
  | 'golden_gambit'
  | 'mirror_tax'
  | 'moving_chains'
  | 'phantom_reel'
  | 'crimson_bounty'
  | 'overload_pulse'
  | 'dice_chaos'
  | 'eclipse_sovereign';

export type GamePhase =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'AUGMENT_PICK'
  | 'BOSS_INTRO'
  | 'VICTORY'
  | 'GAME_OVER';

export interface SymbolDef {
  id: CoreSymbolId;
  name: string;
  shortName: string;
  baseValue: number;
  baseWeight: number;
  accentHex: string;
  category: 'fruit' | 'treasure';
}

export interface PatternCoord {
  row: number;
  col: number;
}

export interface PatternDef {
  id: PatternId;
  name: string;
  code: string;
  description: string;
  baseValue: number;
  tier: 'basic' | 'advanced' | 'grand' | 'jackpot';
  /** If set, this pattern is exclusive to the given trait (e.g. L-shape patterns for four_horsemen) */
  exclusiveTrait?: TraitId;
  previewCells: PatternCoord[];
  instances: PatternCoord[][];
}

export interface TraitBreakpoint {
  count: number;
  summary: string;
  capstone?: boolean;
}

export interface TraitSignatureSkill {
  unlockCount: number;
  name: string;
  description: string;
}

export interface TraitDef {
  id: TraitId;
  name: string;
  tagline: string;
  accentHex: string;
  unique?: boolean;
  breakpoints: TraitBreakpoint[];
  signatureSkills?: TraitSignatureSkill[];
}

export interface CharmDef {
  id: string;
  name: string;
  rarity: Rarity;
  cost: number; // Ticket cost
  /** Optional direct HP cost to purchase (can be pure HP when cost=0, or hybrid Ticket + HP) */
  hpCost?: number;
  traits: TraitId[];
  description: string;
  consumable?: boolean;
  /** Exclusive items only obtainable via Contraband Black Market or Tribute Cashout */
  exclusive?: boolean;
  redButton?: {
    maxEnergy: number;
    effectText: string;
  };
  /** True for Thần Thú charms (Luyện Thú — shop exclusive to 1 owned beast) */
  isBeast?: boolean;
  iconKey: string;
}

export interface OwnedCharm {
  uid: string;
  charmId: string;
  energy: number;
  stacks: number;
}

export interface ShopSlot {
  uid: string;
  charmId: string;
  sold: boolean;
}

export interface AugmentDef {
  id: string;
  name: string;
  tier: AugmentTier;
  description: string;
  detail: string;
  iconKey: string;
}

export interface BossDef {
  index: number;
  id: string;
  name: string;
  title: string;
  deadline: number;
  modifierType: BossModifierType;
  modifierPower: number;
  mechanicSummary: string;
  rewardTickets: number;
  rewardXp: number;
  accentHex: string;
}

export interface DeadlineConfig {
  deadline: number;
  debt: number;
  cost3Spins: number;
  cost7Spins: number;
  boss: BossDef | null;
  grantAugmentAfter: boolean;
  baseSixChance: number;
}

export interface LevelConfig {
  level: number;
  slots: number;
  xpToNext: number;
  xpBuyCost: number;
  odds: Record<Rarity, number>;
}

export interface MatchedPattern {
  patternId: PatternId;
  patternName: string;
  patternCode: string;
  symbolId: CoreSymbolId;
  cells: PatternCoord[];
  symbolValue: number;
  symbolMult: number;
  patternValue: number;
  patternMult: number;
  payout: number;
  isJackpotBonus?: boolean;
  jackpotRankLabel?: string;
  /** Number of Blazing Red 7 cells contributing to this pattern (Viêm Ngục Long) */
  blazingSevenCount?: number;
  /** True when this match is a Slaanesh Sonic Encore retrigger */
  isSonicEncore?: boolean;
  /** Number of Nurgle Blighted Cells contributing to this pattern */
  blightedCellCount?: number;
  /** True when this match is Khorne's 8th-spin full-board Red Skull Jackpot */
  isKhorneRedSkull?: boolean;
  /** True when this pattern received Kỵ Sĩ Đế Chế Titan Resonance from the 2×2 Colossus block */
  isColossusBoosted?: boolean;
}

export type DeityHandMotion =
  | 'float'
  | 'grip'
  | 'clockwork'
  | 'eldritch'
  | 'flame'
  | 'harmonic';

export interface DeityDef {
  traitId: TraitId;
  name: string;
  title: string;
  accentHex: string;
  secondaryHex: string;
  handMotion: DeityHandMotion;
  questTitle: string;
  questDescription: string;
  questTarget: number;
  questUnit: string;
  /** Trait breakpoint bonus granted when awakened (defaults to 2; Thanatos-IV grants 1; Feralis-Ω grants 0) */
  traitBonus?: number;
  powerName: string;
  powerSummary: string;
  animationStyle:
    | 'vine_sprout'
    | 'midas_column'
    | 'euclid_mirror'
    | 'tyche_lightning'
    | 'chronos_rewind'
    | 'plutus_dividend'
    | 'baal_bloodfire'
    | 'abaddon_hex'
    | 'thoth_ascend'
    | 'hermes_transmute'
    | 'nyx_slash'
    | 'orpheus_encore'
    | 'caishen_shower'
    | 'kraken_cannon'
    | 'seraphiel_beam'
    | 'azathoth_dice'
    | 'aegis_bulwark'
    | 'vaelor_bloodrage'
    | 'horsemen_charge'
    | 'beast_roar'
    | 'michaelis_purge'
    | 'lucifer_inferno'
    | 'imperator_crown'
    | 'nurgle_blight'
    | 'slaanesh_encore'
    | 'orks_waaagh'
    | 'tyranids_swarm'
    | 'knight_drop'
    | 'deathwatch_edict';
}

export interface DeityProgress {
  fruitPatternsHit: number; // orchard (560)
  treasurePatternsHit: number; // gilded (380)
  grandPatternsHit: number; // geometer (125)
  fortuneCritsHit: number; // fortune (210)
  clockworkSpins: number; // clockwork (560)
  tycoonEarlyPayoffs: number; // tycoon (23)
  cursedTaxedWins: number; // cursed (310)
  hexSixesSeen: number; // hex666 (140)
  maxAmbushBurstStreak: number; // peak single ambush streak record
  ambushDryBurstsConsumed: number; // ambush (175 cumulative dry spins burst while Ambush >= 4)
  harmonyWinningSpins: number; // harmony (280 winning spins while Harmony >= 4 & >= 6 active traits)
  tributePointsEarned: number; // tribute (4800 cumulative Tribute points earned while Tribute >= 4)
  blackCoinsSpent: number; // contraband (1050)
  blessedPatternsHit: number; // blessed (450)
  doomsdayCellsConverted: number; // doomsday_dice (1150)
  aegisShieldGained: number; // aegis (1200)
  bloodfuryHpLost: number; // bloodfury (450)
  horsemenLPatternsHit: number; // four_horsemen (450)
  beastXpGained: number; // beast_tamer (8000)
  exorcistSixesPurged: number; // exorcist (165)
  archfiend666Reversed: number; // archfiend (14)
  sovereignDeadlinesCleared: number; // sovereign (27)
  nurgleBlightedHits: number; // nurgle (777)
  slaaneshEcstasyTotal: number; // slaanesh (666)
  orksDakkaFired: number; // orks (600 Dakka OR 25 WAAAGH!)
  orksWaaaghCount: number; // orks alt quest (25 WAAAGH!)
  tyranidsBiomassHarvested: number; // tyranids (750 Biomass)
  knightsColossusHits: number; // knights (120 colossus-boosted patterns)
  deathwatchQuestsDone: number; // deathwatch (10 quests total)
  deathwatchHighTierDone: number; // deathwatch (3 Tier III/IV quests)
}

export interface DeitySpinEffect {
  traitId: TraitId;
  deityName: string;
  powerName: string;
  accentHex: string;
  animationStyle: DeityDef['animationStyle'];
  summary: string;
  affectedCells: PatternCoord[];
  affectedCol?: number;
  affectedRow?: number;
  bonusCoins?: number;
  bonusTickets?: number;
  freeSpinRefunded?: boolean;
}

export type SpinFxStage =
  | 'idle'
  | 'silver_bullet_snipe'
  | 'astra_artillery'
  | 'ultra_oath_stamp'
  | 'knight_colossus_drop'
  | 'beast_eating'
  | 'beast_skill_charge'
  | 'beast_skill_resolve'
  | 'pre_glow'
  | 'morphed'
  | 'tyranids_clone_charge'
  | 'tyranids_clone_resolve'
  | 'orks_dakka'
  | 'orks_misfire'
  | 'chaos_fx'
  | 'ultra_oath_reroll'
  | 'scoring'
  | 'necron_gauss'
  | 'custodes_radiance'
  | 'mult_burst'
  | 'six_appear'
  | 'six_reverse'
  | 'six_coin'
  | 'six_damage'
  | 'settled';

export interface TyranidsCloneLink {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  symbolId: CoreSymbolId;
  prevSymbolId: SymbolId;
}

export interface ActiveTyranidsCloneFx {
  seq: number;
  phase: 'charge' | 'resolve';
  links: TyranidsCloneLink[];
  targetSymbol: CoreSymbolId;
}

export interface OrksDakkaShot {
  row: number;
  col: number;
  brokeLock: boolean;
  addedStack: boolean;
  isWaaagh: boolean;
}

export interface ActiveOrksFx {
  seq: number;
  kind: 'dakka' | 'misfire' | 'waaagh';
  shots?: OrksDakkaShot[];
  locksBroken?: number;
  isWaaaghActive?: boolean;
  waaaghDuration?: number;
  freeSpins?: number;
  hasDrySpinScrap?: boolean;
  hasPayout?: boolean;
}

export interface ColossusBlockState {
  row: number;
  col: number;
  symbolId: CoreSymbolId;
  bonusMult: number;
  brokenLockCells: PatternCoord[];
  crushedSixCells: PatternCoord[];
  thermalConvertedCell?: PatternCoord;
  shieldGained?: number;
  isCanisRex?: boolean;
}

export interface ActiveKnightColossusFx {
  seq: number;
  phase: 'dropping' | 'locked';
  block: ColossusBlockState;
  durationMs: number;
}

export type ChaosFxKind =
  | 'tzeentch_rearrange'
  | 'tzeentch_flux'
  | 'nurgle_spread'
  | 'nurgle_sevenfold'
  | 'khorne_laugh'
  | 'khorne_axe_slam'
  | 'slaanesh_encore'
  | 'slaanesh_perfection'
  | 'chaos_undivided';

export interface TzeentchFluxLink {
  row: number;
  col: number;
  prevSymbolId: SymbolId;
  newSymbolId: CoreSymbolId;
}

export interface NurgleSpreadLink {
  from?: PatternCoord;
  to: PatternCoord;
}

export interface ActiveChaosFx {
  seq: number;
  kind: ChaosFxKind;
  phase?: 'charge' | 'resolve';
  cells?: PatternCoord[];
  fluxLinks?: TzeentchFluxLink[];
  nurgleLinks?: NurgleSpreadLink[];
  nurgleTier?: number;
  multiplier?: number;
  count?: number;
  coinDrain?: number;
  hpLost?: number;
  redSkullValue?: number;
  ecstasy?: number;
  maxEcstasy?: number;
  /** When true (e.g. Act 1 parallel Nurgle spore spread), render board particles without a competing center banner */
  suppressBanner?: boolean;
}

export interface SpinTimelineDuration {
  normal: number;
  fast: number;
  turbo: number;
}

export type SpinTimelineStepKind =
  | 'boss_lock_slam'
  | 'silver_bullet_snipe'
  | 'khorne_lock_smash'
  | 'astra_artillery'
  | 'ultra_oath_stamp'
  | 'knight_colossus_drop'
  | 'nurgle_spread'
  | 'doomsday_dice'
  | 'deity_transform'
  | 'tzeentch_flux'
  | 'tzeentch_rearrange'
  | 'tyranids_clone'
  | 'orks_dakka'
  | 'chaos_undivided'
  | 'beast_eat'
  | 'beast_skill'
  | 'ultra_oath_reroll'
  | 'six_appear'
  | 'six_reverse'
  | 'six_coin'
  | 'six_damage'
  | 'match_hit'
  | 'necron_gauss'
  | 'custodes_radiance'
  | 'tidal_release'
  | 'mult_ambush'
  | 'mult_aeldari'
  | 'khorne_laugh'
  | 'khorne_axe_slam'
  | 'mult_nurgle'
  | 'mult_slaanesh'
  | 'mult_orks_misfire'
  | 'scholar_xp'
  | 'side_harvest_vfx'
  | 'ice_stasis_lock';

export interface SpinTimelineStep {
  id: string;
  act: 1 | 2 | 3 | 4 | 5;
  kind: SpinTimelineStepKind;
  stage: SpinFxStage;
  /** Snapshot bảng 3x5 đúng tại bước này (đảm bảo KHÔNG BAO GIỜ nhảy ngược ô!) */
  gridAfter?: SymbolId[][];
  /** Snapshot bảng 3x5 trước pha resolve đối với bước 2 nhịp (charge -> resolve) */
  gridBefore?: SymbolId[][];
  /** Snapshot các ô Xiềng Xích còn lại sau bước này */
  lockedCellsAfter?: PatternCoord[];
  /** Tổng Throne hiển thị trên Thanh Cống Nạp tại bước này (luôn đồng bộ mượt 1 chiều!) */
  debtCoinsAfter?: number;
  /** Số tiền hiển thị trên đồng hồ LED tại bước này */
  ledgerAfter?: number;
  /** Thời lượng chuẩn (ms) theo 3 tốc độ Thường / Nhanh / Siêu Tốc */
  durationMs: SpinTimelineDuration;
  /** Độ trễ nội bộ chuyển nhịp charge -> resolve (nếu bước có 2 pha) */
  resolveDelayMs?: SpinTimelineDuration;
  /** true = chờ xong mới sang bước sau; false = bắn song song không chặn */
  blocking: boolean;
  /** Thứ bậc ưu tiên banner: 5=Exterminatus/666, 4=Nguyên Thể, 3=Hồi 2, 2=Hồi 4, 1=Toast nhỏ */
  bannerPriority?: 1 | 2 | 3 | 4 | 5;
  /** Nhãn ngắn hiển thị trên LED & thanh trạng thái dưới lưới */
  statusLabel?: string;
  /** Mô tả chi tiết bước hiện tại trên thanh trạng thái dưới lưới */
  statusSubtext?: string;
  /** Dữ liệu trigger overlay (dakka, clone, chaos, matchIdx, beast, mult...) */
  fxPayload?: Record<string, unknown>;
}

export interface ActiveMultBurstFx {
  seq: number;
  kind: 'ambush' | 'aeldari';
  ambushMult: number;
  ambushTier?: number;
  fortuneMult?: number;
}

export interface SideHarvestChipFx {
  seq: number;
  hpHealed?: number;
  shieldGained?: number;
  taxDeducted?: number;
}

export interface ActiveSilverBulletFx {
  seq: number;
  targets: PatternCoord[];
  blackCoinsGained: number;
  durationMs: number;
  resolveDelayMs: number;
  isPurifiedToSeven?: boolean;
}

export type BeastSkillKind =
  | 'fire_scorch'
  | 'fire_ward'
  | 'ice_freeze'
  | 'water_morph'
  | 'water_tidal_charge'
  | 'water_tidal_release'
  | 'deer_blessing'
  | 'cat_fortune';

export interface ActiveBeastSkillFx {
  seq: number;
  kind: BeastSkillKind;
  phase: 'charge' | 'resolve';
  beastName: string;
  headline: string;
  subline: string;
  accentHex: string;
  targetCells: PatternCoord[];
  /** Optional extra metadata for rich canvas VFX (e.g. stacks, reward tags, duration) */
  durationMs?: number;
  resolveDelayMs?: number;
  detailBadges?: string[];
}

export interface SpinResult {
  grid: SymbolId[][];
  /** Grid snapshot immediately after reel stop, BEFORE Deity & Doomsday cell conversions */
  preTransformGrid?: SymbolId[][];
  /** Grid snapshot right before Beast Eating & Beast Skills (when Beast skills morph cells) */
  preBeastGrid?: SymbolId[][];
  /** Exact center cells purified from cursed 6 -> 7 by Michaelis Deity */
  purifiedSixCells?: PatternCoord[];
  lockedCells: PatternCoord[];
  matches: MatchedPattern[];
  grossPayout: number;
  taxDeducted: number;
  netPayout: number;
  bonusTickets: number;
  jackpotTriggered: boolean;
  sixCount: number;
  sixesBlockedCount: number;
  triggered666: boolean;
  reversed666: boolean;
  sixLossPercent: number;
  sixBonusPayout: number;
  sixBonusTickets: number;
  /** Ambush (Chờ Thời) metadata */
  ambushBurstMultiplier: number;
  ambushFreeSpinRefunded: boolean;
  /** True when Raven Guard Stealth (ambushSuppressDiag ON) preserves/builds dry-spin streak because no >=5-cell pattern hit */
  ambushCountsAsDrySpin?: boolean;
  /** Tribute points gained on this spin */
  tributePointsGained: number;
  /** Hòm Thập Luân symbols landed during a Tribute Spin (excluded from all patterns) */
  tributeChestCells?: PatternCoord[];
  /** Tier index of the Tribute Spin if this spin was a Lượt Quay Thập Luân */
  tributeSpinTierIndex?: number;
  /** Black Market tokens gained on this spin */
  blackCoinsGained: number;
  /** Exact coin gain (positive) or loss (negative) from 6-6-6 trigger */
  sixSixSixCoinDelta?: number;
  /** HP lost on this spin when non-reversed 6-6-6 triggers */
  sixHpDamage?: number;
  /** Fortune RNG roll multiplier applied on winning spins (1 if inactive) */
  fortuneMultiplier?: number;
  /** Doomsday Dice (Xúc Xắc Tận Thế) roll & converted non-pattern cells metadata */
  doomsdayDiceRolls?: number[];
  doomsdayTargetSymbol?: CoreSymbolId;
  doomsdayConvertedCells?: PatternCoord[];
  /** Triggered Deity effects on this spin */
  deityEffects?: DeitySpinEffect[];
  /** Extra flat dividend coins granted by Plutus or similar deities */
  deityDividendCoins?: number;
  /** Free spin refunded by Chronos deity */
  deityFreeSpinRefunded?: boolean;
  /** Chronos round pattern mult boost triggered */
  chronosPatternMultGain?: number;
  /** Sylvanis fruit value boost triggered */
  sylvanisFruitBoostTriggered?: boolean;
  /** Boss Chaos Die roll (1-6) & payout multiplier when fighting dice_chaos bosses */
  bossChaosRoll?: number;
  bossChaosMultiplier?: number;
  /** Shield gained during this spin (e.g. from Aegis-Prime deity or charms) */
  shieldGained?: number;
  /** HP healed during this spin (e.g. from Vaelor bloodfury deity or Bạch Lộc Trường Sinh) */
  hpHealed?: number;
  /** Beast Tamer (Luyện Thú) feeding & evolution outcome on this spin */
  beastEvent?: BeastSpinEvent;
  /** Coordinates of Blazing Red 7 cells created by Viêm Ngục Long on this spin */
  blazingSevenCells?: PatternCoord[];
  /** Cells that were frozen from Hàn Băng Long into THIS spin */
  frozenCellsUsed?: FrozenCell[];
  /** Updated BeastState snapshot produced by this spin */
  nextBeastState?: BeastState;
  /** Updated Chaos Gods run state after this spin */
  nextChaosState?: ChaosRunState;
  /** Blighted cells active on this spin */
  blightedCellsUsed?: BlightedCell[];
  /** Newly seeded/spread Nurgle blighted cells on this spin */
  nurgleSpreadCells?: PatternCoord[];
  /** Number of Nurgle blighted cells activated in winning patterns on this spin */
  nurgleBlightedActivatedCount?: number;
  /** Nurgle capstone 7-cell multiplier triggered on this spin */
  nurgleSevenFoldMult?: number;
  /** Mortarion 6-6-6 plague burst coins */
  nurgleMortarion666Burst?: number;
  /** Slaanesh Sonic Encore retriggers fired on this spin */
  slaaneshEncoreCount?: number;
  /** Slaanesh Perfection x1.50 multiplier at 6/12 Ecstasy */
  slaaneshPerfectionMult?: number;
  /** Khorne 8-spin cycle outcomes (passive heal, spin 7 laugh, spin 8 axe slam Red Skull Jackpot) */
  khorneHpHealed?: number;
  khorneLaughTriggered?: boolean;
  khorneCoinDrain?: number;
  khorneFreeSpinRefunded?: boolean;
  khorneAxeTriggered?: boolean;
  khorneHpLost?: number;
  khorneRedSkullValue?: number;
  /** Tzeentch Warp Flux upgraded cells on this spin */
  tzeentchWarpFluxCells?: PatternCoord[];
  /** Detailed before/after symbol links for Tzeentch Warp Flux animation */
  tzeentchWarpFluxLinks?: TzeentchFluxLink[];
  /** Tzeentch Warp Rearrange executed on this spin */
  tzeentchRearranged?: boolean;
  /** True when Mark of Chaos Undivided made center sixes act as wildcards */
  chaosUndividedWildcardActive?: boolean;
  /** Orks DAKKA & WAAAGH! spin feedback */
  orksDakkaCells?: DakkaCell[];
  orksDakkaShots?: OrksDakkaShot[];
  orksDakkaShotsFired?: number;
  orksScrapCoins?: number;
  orksLocksBroken?: number;
  orksMisfireTriggered?: boolean;
  orksWaaaghActive?: boolean;
  orksWaaaghGained?: number;
  /** Tyranids Biomass & Swarm Cloning spin feedback */
  tyranidsBiomassGained?: number;
  tyranidsClonedCells?: PatternCoord[];
  tyranidsCloneLinks?: TyranidsCloneLink[];
  /** Astra Militarum (4+) Artillery Barrage columns (2 random columns) */
  astraArtilleryCols?: number[];
  astraLocksBroken?: number;
  astraBrokenLockCells?: PatternCoord[];
  astraBoostedMatchCount?: number;
  /** Ultramarines (4+) Oath of Moment Ω row & free single reroll */
  ultraOathRow?: number;
  ultraOathRerollTriggered?: boolean;
  preOathRerollGrid?: SymbolId[][];
  /** Triều Đại Necron (4+) Gauss Laser Sweep on patternless rows/cols */
  necronEmptyRows?: number[];
  necronEmptyCols?: number[];
  necronDestroyedCells?: PatternCoord[];
  necronLaserPayout?: number;
  /** Adeptus Custodes (4+) Pure Relic Radiance bonus */
  custodesRadianceTriggered?: boolean;
  custodesRadianceCells?: PatternCoord[];
  custodesRadianceBonus?: number;
  custodesRadianceRate?: number;
  /** Thư Viện Astartes (4+ / 6+) XP triggers */
  scholarLightningXpTriggered?: boolean;
  scholarWarpStealXpTriggered?: boolean;
  /** Initial Boss locked cells immediately on reel stop before Act 1/2 lock-shatters */
  initialLockedCells?: PatternCoord[];
  /** Kỵ Sĩ Đế Chế (Imperial Knights) 2×2 Colossus block on this spin */
  colossusBlock?: ColossusBlockState;
  colossusPatternHits?: number;
  knightForcedPreserved?: boolean;
  /** Structured 5-Act Cause-and-Effect Timeline emitted directly by slotEngine.ts */
  timeline: SpinTimelineStep[];
}

export interface ActiveTraitState {
  trait: TraitDef;
  count: number;
  rawCount: number;
  deityBonus: number;
  activeTierIndex: number;
  activeBreakpoint: number;
}

export interface BlackMarketBuffs {
  symbolMultBonus: number;
  patternMultBonus: number;
  luckBonus: number;
  extraSpins: number;
  extraSlots: number;
  finalMultBonus: number;
  taxPenalty: number;
  sixRiskPenalty: number;
  smuggledMapPurchases: number;
  smuggledMapSymbolPurchases?: number;
  smuggledMapPatternPurchases?: number;
  smuggledMapLuckPurchases?: number;
  anchorPurchases: number;
  vaultPurchases: number;
  traitBonusCounts?: Partial<Record<TraitId, number>>;
}

export interface ContrabandWeaponState {
  roundOverdriveActive: boolean;
  bossBreakerActive: boolean;
  silverBulletsActive: boolean;
}

export interface BlackMarketItemDef {
  id: string;
  name: string;
  cost: number; // Base cost in Black Tokens (Huy Hiệu Đen)
  requiredTier: 2 | 4 | 6;
  category: 'tactical' | 'smuggled';
  description: string;
  maxPurchases?: number;
  charmGrantId?: string;
}

export interface TributeRewardTier {
  points: number;
  label: string;
  summary: string;
  accentHex: string;
}

export interface ComputedStats {
  symbolValues: Record<CoreSymbolId, number>;
  symbolWeights: Record<CoreSymbolId, number>;
  symbolMult: number;
  patternValues: Record<PatternId, number>;
  patternMult: number;
  luck: number;
  bonusSpinsPerRound: number;
  xpCostDiscount: number;
  rerollDiscount: number;
  endOfRoundInterestRate: number;
  endOfRoundInterestCap: number;
  vaultCarryoverRatio: number; // Max % of next deadline's debt kept after paying current debt
  spinTaxRate: number;
  extraTicketOnBigPatternChance: number;
  extraEarlyPayoffTickets: number;
  extraCharmSlots: number;
  sellRefundBonus: number;
  redButtonBonusCharges: number;
  redButtonSealed: boolean;
  sixChancePercent: number;
  sixBlockChance: number;
  sixWipeLossRate: number;
  reverse666: boolean;
  full666DamageImmunity: boolean;
  sixReversedDamageReduction: number;
  sixPayoutPerSymbol: number;
  xpBonusPerDeadline: number;
  finalPayoutMultiplier: number;
  // Fortune RNG Risk-Reward tier
  fortuneTier: number;
  fortuneCritChanceBonus: number;
  // Ambush (Phục Kích)
  ambushLuckPerDry: number;
  ambushBurstPerDry: number;
  ambushSuppressHorS: boolean;
  ambushCanSuppressDiag: boolean;
  ambushSuppressDiag: boolean;
  ambushDryFreeSpinChance: number;
  ambushKeepStreakRatio: number;
  ambushBurstCap: number;
  drySpinStreak: number;
  // Clockwork (Cơ Giới — Red Button Round Synergy)
  clockworkRedButtonBonus: number;
  clockworkActiveRedButtonMult: number;
  // Tribute (Hòm Phúc Lộc — Streak Cashout + Hoard Aura)
  tributeTier: number;
  tributePointMultiplier: number;
  tributeFlatPerSpin: number;
  tributeStreakBonusRate: number;
  tributeHoardMax: number;
  tributeHoardSymBonus: number;
  tributeHoardPatBonus: number;
  tributeHoardLuckBonus: number;
  // Contraband (Ngoại Binh — Tactical Black Market Arms Dealer)
  contrabandTier: number;
  contrabandDiscount: number;
  contrabandPerWinTokens: number;
  contrabandPerBigPatternTokens: number;
  contrabandEndRoundTokens: number;
  contrabandBossKillTokens: number;
  contrabandEarlyPayoffTokens: number;
  contrabandBossBreaker: boolean;
  contrabandSilverBullets: boolean;
  contrabandRoundOverdrive: boolean;
  // Blessed (Ban Phước)
  blessedTier: number;
  blessedSymbol: CoreSymbolId;
  canChooseBlessedSymbol: boolean;
  // Doomsday Dice (Xúc Xắc Tận Thế)
  doomsdayDiceTier: number;
  doomsdayDiceCount: number;
  doomsdayMinFace: number;
  doomsdayExtraCells: number;
  doomsdayForceMaxRoll: boolean;
  doomsdayJackpotBonus: number;
  doomsdayTopSymbol: CoreSymbolId;
  multiTraitBoost: number; // +N count added to every multi-tier trait with >=3 unique charms
  // HP & Shield mechanics (Thánh Giáp & Cuồng Huyết)
  maxHp: number;
  maxShield: number;
  effectiveHp: number;
  missingHp: number;
  currentShield: number;
  shieldPerDeadline: number;
  shieldPerRound: number;
  healOnPayoff: number;
  hpCostDiscount: number; // 0..0.75 discount on HP-cost charm purchases
  hpDamageReduction: number; // 0..0.75 reduction on HP damage from 6-6-6 & unpaid debt
  sixSixSixHpDamage: number; // Deadline-scaled 6-6-6 HP damage (after hpDamageReduction)
  aegisTier: number;
  bloodfuryTier: number;
  aegisCurrentHpBonusSym: number;
  aegisCurrentHpBonusPat: number;
  bloodfuryMissingHpBonusSym: number;
  bloodfuryMissingHpBonusPat: number;
  // Four Horsemen (Tứ Mã — L-shape exclusive mode)
  fourHorsemenTier: number;
  fourHorsemenActive: boolean;
  hasObsidianWarhorse: boolean;
  // Beast Tamer (Luyện Thú)
  beastTamerActive: boolean;
  beastDeityUncapped: boolean;
  beastOvercapLevels: number;
  beastOvercapFinalMult: number;
  beastMaxEatStacks: number;
  beastBonusSymMult: number;
  beastBonusPatMult: number;
  beastBonusLuck: number;
  beastXpBonusFlat: number;
  beastXpMult: number;
  beastSpitCoinsMult: number;
  beastSpitPercent: number;
  beastSpitLevelMult: number;
  beastPerEatSymScale: number;
  beastPerEatPatScale: number;
  beastPerLvSymScale: number;
  beastPerLvPatScale: number;
  beastPerLvLuckScale: number;
  // 4 Chaos Gods + Great Game + Chaos Undivided
  nurgleTier: number;
  nurgleMaxCells: number;
  nurglePerStackBonus: number;
  nurgleBlightCap: number;
  nurgleSpreadCount: number;
  nurgleEndRoundHeal: number;
  nurgleSlowStartPenalty: number;
  nurglePoisonedHpActive: boolean;
  nurglePoisonHealOnHit: number;
  slaaneshTier: number;
  slaaneshMaxEcstasy: number;
  slaaneshEncoreRatio: number;
  slaaneshEncoreMaxMatches: number;
  slaaneshCostPenalty: number;
  slaaneshRerollBonus: number;
  khorneTier: number;
  khorneForbidShield: boolean;
  khorneRedSkullBaseValue: number;
  tzeentchCanRearrange: boolean;
  greatGameRivalries: Array<'khorne_tzeentch' | 'nurgle_slaanesh'>;
  chaosUndividedActive: boolean;
  chaosGodsActiveCount: number;
  // Orks — WAAAGH! & DAKKA
  orksTier: number;
  orksDakkaCount: number;
  orksDakkaBonus: number;
  orksLockBreakChance: number;
  orksWaaaghDuration: number;
  orksWaaaghMult: number;
  orksMisfireChance: number;
  // Tyranids — Biomass & Adaptations
  tyranidsTier: number;
  tyranidsBiomass: number;
  tyranidsBiomassSpeedMult: number;
  tyranidsCloneCount: number;
  tyranidsCloneChance: number;
  tyranidsAdaptationLevel: number;
  tyranidsShadowWarpActive: boolean;
  tyranidsApexMult: number;
  tyranidsCostPenalty: number;
  // Kỵ Sĩ Đế Chế (Imperial Knights — 2×2 Colossus Tile)
  knightsTier: number;
  knightsInterval: number;
  knightsOddSpinChance: number;
  knightsPatternBonus: number;
  knightsRelicOnly: boolean;
  knightsCanCrush666: boolean;
  knightsSmallPatternPenalty: number;
  knightsAuspexBonus: number;
  knightsImperatorAura: boolean;
  // Biệt Đội Tử Vệ (Deathwatch — Thánh Lệnh & Nhiệm Vụ)
  deathwatchTier: number;
  deathwatchPermMult: number;
  deathwatchTempFinalBonus: number;
  deathwatchCanTier4: boolean;
  deathwatchMaxActive: number;
  deathwatchPenaltyReduction: number;
  deathwatchPenaltyImmunity: boolean;
  deathwatchExtraTicketsByTier: [number, number, number, number];
  deathwatchSubQuestAvailable: boolean;
  // Core 7 Faction active tiers (0 = inactive, 1 = (2), 2 = (4), 3 = (6), ..., 7 = capstone)
  orchardTier: number;
  gildedTier: number;
  geometerTier: number;
  tycoonTier: number;
  scholarTier: number;
  alchemistTier: number;
  harmonyTier: number;
  unlockedDeities: TraitId[];
  activeTraits: ActiveTraitState[];
}

export interface BestRunRecord {
  highestDeadline: number;
  highestBossDefeated: number;
  highestSingleSpin: number;
  victories: number;
}

export interface UnpaidDebtPenalty {
  missingDebt: number;
  missingRatio: number;
  missingPercentExact: number;
  missingPercentLabel: string;
  /** Raw HP damage after damage reduction, before shield absorption */
  rawHpLoss: number;
  /** Damage absorbed by current Shield */
  shieldAbsorbed: number;
  /** Remaining Shield after absorption */
  remainingShield: number;
  /** Actual HP lost after Shield absorption */
  hpLoss: number;
  remainingHp: number;
  isLethal: boolean;
}

export interface GameOverDetails {
  reason: 'six_six_six' | 'unpaid_debt';
  hpLoss: number;
  missingDebt?: number;
  missingPercentLabel?: string;
}

export interface DeadlineRunStat {
  deadline: number;
  coinsEarned: number;
  spinsUsed: number;
  early: boolean;
  bossId?: string;
}

export interface RunHistoryTraitSnap {
  traitId: TraitId;
  count: number;
  isCapstone: boolean;
}

export interface RunHistoryCharmSnap {
  charmId: string;
  stacks: number;
}

export interface RunHistoryEntry {
  id: string;
  endedAt: number;
  victory: boolean;
  deadlineReached: number;
  bossesDefeated: number;
  level: number;
  finalHp: number;
  maxHp: number;
  coinsEarned: number;
  totalSpins: number;
  winningSpins: number;
  drySpins: number;
  highestSingleSpin: number;
  jackpotsHit: number;
  sixSixSixCount: number;
  sixBlockedCount: number;
  tributeCashouts: number;
  blackCoinsSpent: number;
  durationMs: number;
  defeatReason?: 'six_six_six' | 'unpaid_debt';
  missingPercentLabel?: string;
  guardianDeityId?: TraitId;
  activeTraits: RunHistoryTraitSnap[];
  charms: RunHistoryCharmSnap[];
  augmentIds: string[];
  deadlineStats: DeadlineRunStat[];
  isNewDeadlineRecord?: boolean;
  isNewSpinRecord?: boolean;
}

export interface SavedRunSnapshot {
  version: number;
  savedAt: number;
  phase: 'PLAYING' | 'BOSS_INTRO' | 'AUGMENT_PICK';
  coins: number;
  tickets: number;
  hp: number;
  shield: number;
  level: number;
  xp: number;
  deadline: number;
  bossesDefeatedCount: number;
  roundsUsed: number;
  roundInProgress: boolean;
  spinsLeft: number;
  roundEarnedCoins: number;
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  ownedCharms: OwnedCharm[];
  shopSlots: ShopSlot[];
  shopLocked: boolean;
  rerollsThisDeadline: number;
  augmentIds: string[];
  augmentChoices: AugmentDef[];
  augmentRerolled: boolean[];
  augmentRerollsLeft?: number[];
  biologisUpgradedAugments?: BiologisAugmentBonus[];
  pendingUpgradedAugmentSlot?: number | null;
  pendingUpgradedAugmentBonus?: BiologisAugmentBonus | null;
  pendingNextDeadline: number | null;
  roundBuffs: ActiveRoundBuffs;
  redButtonUsedThisRound: boolean;
  emergencyCreditUses: number;
  lastDeadlineWasEarly: boolean;
  drySpinStreak: number;
  sixSeenTotal: number;
  sixBlockedTotal: number;
  sixSixSixCount: number;
  totalSpins: number;
  highestSingleSpin: number;
  jackpotsHit: number;
  tributePoints: number;
  tributeStreak: number;
  tributeBonusSymMult: number;
  tributeBonusPatMult: number;
  tributeBonusSlots: number;
  tributeClaimedThisDeadline: boolean;
  armedTributeSpin?: ArmedTributeSpin | null;
  pendingTributeChestReveal?: PendingTributeChestReveal | null;
  blackCoins: number;
  blackMarketBuffs: BlackMarketBuffs;
  contrabandWeapons: ContrabandWeaponState;
  blessedSymbol: CoreSymbolId;
  deityProgress: DeityProgress;
  unlockedDeities: TraitId[];
  featuredDeity: TraitId | null;
  pinnedDeityId: TraitId | null;
  ambushSuppressDiagToggle: boolean;
  beastState: BeastState;
  frozenCells: FrozenCell[];
  chaosState?: ChaosRunState;
  deathwatchState?: DeathwatchState;
  runStartedAt: number;
  runCoinsEarned: number;
  runWinningSpins: number;
  runDrySpins: number;
  runTributeCashouts: number;
  runBlackCoinsSpent: number;
  runTookHpDamage: boolean;
  runHadUnpaidDebt: boolean;
  runConsecutiveUnpaid: number;
  deadlineSpinsUsed: number;
  deadlineCoinsEarned: number;
  deadlineStats: DeadlineRunStat[];
}

export interface ArmedTributeSpin {
  tierIndex: number;
  tierLabel: string;
  tierPoints: number;
  accentHex: string;
}

export interface TributeChestDrawItem {
  drawIndex: number;
  coins: number;
  tickets: number;
  xp: number;
  permSymMult: number;
  permPatMult: number;
}

export interface PendingTributeChestReveal {
  tierIndex: number;
  tierLabel: string;
  tierPoints: number;
  accentHex: string;
  chestCells: PatternCoord[];
  chestCount: number;
  draws: TributeChestDrawItem[];
  totalCoins: number;
  totalTickets: number;
  totalXp: number;
  totalPermSymMult: number;
  totalPermPatMult: number;
  grantsSlot: boolean;
  grantsFreeRarity: 'epic' | 'legendary' | null;
}
