import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AUGMENT_MAP, AUGMENT_TIER_META } from '../data/augments';
import { RARITY_META, TRIBUTE_TIERS } from '../data/charms';
import {
  getEffectiveXpBuyCost,
  getLevelConfig,
  getXpSurgeFreeClicks,
  getXpSurgeMultiplier,
  MAX_LEVEL,
} from '../data/deadlines';
import { DEITIES, evaluateDeityQuestStatus, maskDeityNamesInText } from '../data/deities';
import { SYMBOL_LIST, SYMBOLS } from '../data/symbols';
import { TRAITS } from '../data/traits';
import {
  ReadableBreakpointSummary,
  ReadableDescription,
  ReadableDetailChips,
  ReadableTagline,
} from './ReadableText';
import { audioEngine } from '../engine/audio';
import {
  BEAST_DEITY_MAX_LEVEL,
  BEAST_MAX_BASE_LEVEL,
  BEAST_XP_PER_LEVEL,
  formatMoney,
  getBeastDisplayName,
  getRequiredUniqueForCapstone,
  getTidalReleaseMultiplier,
} from '../engine/slotEngine';
import {
  ActiveTraitState,
  ArmedTributeSpin,
  BeastState,
  BiologisAugmentBonus,
  ChaosRunState,
  ComputedStats,
  CoreSymbolId,
  DeathwatchState,
  DeityProgress,
  Rarity,
  TraitId,
} from '../types/game';
import { DEATHWATCH_TIER_META, DeathwatchSoftWarnings } from '../data/deathwatchQuests';
import { AugmentCoreIcon, SymbolSvg } from './SymbolIcons';
import { TraitPixelAvatar } from './PixelAvatars';
import {
  MiniVaultFrame,
  RankPlaqueFrame,
  StcVaultFrame,
  TraitsCodexFrame,
} from './PanelFrames';
import { HologramAnchor } from './HologramPopover';
import { ArrowUpCircle, Gift, Anchor, BookOpen, Lock, Crown, Cpu, Layers, Pin, PinOff, Target, ScrollText, AlertTriangle } from 'lucide-react';

interface LeftRailProps {
  level: number;
  xp: number;
  maxSlots: number;
  usedSlots: number;
  coins: number;
  stats: ComputedStats;
  augmentIds: string[];
  biologisUpgradedAugments?: BiologisAugmentBonus[];
  tributePoints: number;
  tributeStreak: number;
  tributeClaimedThisDeadline: boolean;
  armedTributeSpin?: ArmedTributeSpin | null;
  khorneAxeNextSpin?: boolean;
  blackCoins: number;
  blessedSymbol: CoreSymbolId;
  onSelectBlessedSymbol: (sym: CoreSymbolId) => void;
  onBuyXp: () => void;
  onBuyXpBulk?: (clicks: number) => void;
  onBuyXpToNextLevel?: () => void;
  onOpenTribute: () => void;
  onOpenBlackMarket: () => void;
  onOpenTraitsCodex: () => void;
  onOpenDeitiesCodex: () => void;
  deityProgress: DeityProgress;
  unlockedDeities: TraitId[];
  awakenedDeityIds?: string[];
  pinnedDeityId?: TraitId | null;
  onTogglePinDeity?: (traitId: TraitId) => void;
  pinnedShopTraits?: TraitId[];
  onTogglePinShopTrait?: (traitId: TraitId) => void;
  pulsingTraits?: Partial<Record<TraitId, number>>;
  beastState?: BeastState;
  chaosState?: ChaosRunState;
  deathwatchState?: DeathwatchState;
  deathwatchWarnings?: DeathwatchSoftWarnings;
  onOpenDeathwatchModal?: () => void;
  roundsUsed?: number;
  roundInProgress?: boolean;
  ambushSuppressDiagToggle?: boolean;
  onToggleAmbushDiag?: () => void;
  disabled: boolean;
}

const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

const RARITY_UNLOCK_HINT: Record<Rarity, string> = {
  common: 'QH 1+',
  uncommon: 'QH 1+',
  rare: 'QH 2+',
  epic: 'QH 5+',
  legendary: 'QH 9+',
};

const ChaosEightStarIcon: React.FC<{
  active: boolean;
  sizeClass?: string;
}> = ({ active, sizeClass = 'h-7 w-7' }) => (
  <div
    className={`relative flex ${sizeClass} shrink-0 items-center justify-center rounded-md p-0.5 transition-all ${
      active
        ? 'border border-amber-300/90 bg-gradient-to-br from-[#2B0C10] via-[#1C0B12] to-[#291708] shadow-[0_0_12px_rgba(251,191,36,0.5),0_0_10px_rgba(225,29,72,0.45)]'
        : 'border border-stone-700/80 bg-[#100D0B] opacity-75 saturate-50'
    }`}
  >
    <svg viewBox="0 0 32 32" className="h-[92%] w-[92%]" aria-hidden="true">
      {/* 4 Cardinal Arrows: N=Khorne, E=Tzeentch, S=Nurgle, W=Slaanesh */}
      <polygon points="16,1.5 18.6,8 17,8 17,13.5 15,13.5 15,8 13.4,8" fill="#EF4444" stroke="#090707" strokeWidth="0.6" />
      <polygon points="30.5,16 24,18.6 24,17 18.5,17 18.5,15 24,15 24,13.4" fill="#818CF8" stroke="#090707" strokeWidth="0.6" />
      <polygon points="16,30.5 13.4,24 15,24 15,18.5 17,18.5 17,24 18.6,24" fill="#84CC16" stroke="#090707" strokeWidth="0.6" />
      <polygon points="1.5,16 8,13.4 8,15 13.5,15 13.5,17 8,17 8,18.6" fill="#EC4899" stroke="#090707" strokeWidth="0.6" />
      {/* 4 Diagonal Arrows: NE=Tzeentch, SE=Nurgle, SW=Slaanesh, NW=Khorne */}
      <polygon points="26.2,5.8 23.2,11.4 22.1,10.3 18.4,14 17.2,12.8 20.9,9.1 19.8,8" fill="#818CF8" stroke="#090707" strokeWidth="0.6" />
      <polygon points="26.2,26.2 20.6,23.2 21.7,22.1 18,18.4 19.2,17.2 22.9,20.9 24,19.8" fill="#84CC16" stroke="#090707" strokeWidth="0.6" />
      <polygon points="5.8,26.2 8.8,20.6 9.9,21.7 13.6,18 14.8,19.2 11.1,22.9 12.2,24" fill="#EC4899" stroke="#090707" strokeWidth="0.6" />
      <polygon points="5.8,5.8 11.4,8.8 10.3,9.9 14,13.6 12.8,14.8 9.1,11.1 8,12.2" fill="#EF4444" stroke="#090707" strokeWidth="0.6" />
      {/* Golden Center Ring */}
      <circle cx="16" cy="16" r="4.1" fill="#180D0B" stroke={active ? '#FBBF24' : '#78716C'} strokeWidth="1.5" />
      <circle cx="16" cy="16" r="1.7" fill={active ? '#FDE68A' : '#A8A29E'} />
    </svg>
  </div>
);

export const LeftRail: React.FC<LeftRailProps> = React.memo(({
  level,
  xp,
  maxSlots,
  usedSlots,
  coins,
  stats,
  augmentIds,
  biologisUpgradedAugments = [],
  tributePoints,
  tributeStreak,
  tributeClaimedThisDeadline,
  armedTributeSpin = null,
  khorneAxeNextSpin = false,
  blackCoins,
  blessedSymbol,
  onSelectBlessedSymbol,
  onBuyXp,
  onBuyXpBulk,
  onBuyXpToNextLevel,
  onOpenTribute,
  onOpenBlackMarket,
  onOpenTraitsCodex,
  onOpenDeitiesCodex,
  deityProgress,
  unlockedDeities,
  awakenedDeityIds = [],
  pinnedDeityId = null,
  onTogglePinDeity,
  pinnedShopTraits = [],
  onTogglePinShopTrait,
  pulsingTraits = {},
  beastState,
  chaosState,
  deathwatchState,
  deathwatchWarnings,
  onOpenDeathwatchModal,
  roundsUsed = 0,
  roundInProgress = false,
  ambushSuppressDiagToggle = false,
  onToggleAmbushDiag,
  disabled,
}) => {
  const awakenedDeitySet = useMemo(
    () => new Set([...awakenedDeityIds, ...unlockedDeities]),
    [awakenedDeityIds, unlockedDeities]
  );

  // XP gain charge + Every-Rank-Up plaque celebration + milestone rarity-unlock popup
  const prevLevelRef = useRef<number>(level);
  const prevXpRef = useRef<number>(xp);
  const prevMaxSlotsRef = useRef<number>(maxSlots);
  const rankUnlockSeqRef = useRef<number>(0);
  const xpFxSeqRef = useRef<number>(0);
  const fxTimersRef = useRef<number[]>([]);
  const [rankUnlockFx, setRankUnlockFx] = useState<{
    seq: number;
    label: string;
  } | null>(null);
  const [regularRankUpFx, setRegularRankUpFx] = useState<{
    seq: number;
    label: string;
  } | null>(null);
  const [rankUpPulseSeq, setRankUpPulseSeq] = useState<number>(0);
  const [xpGainFx, setXpGainFx] = useState<{
    seq: number;
    delta: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      fxTimersRef.current.forEach((id) => window.clearTimeout(id));
      fxTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const prevLv = prevLevelRef.current;
    const prevXp = prevXpRef.current;
    const prevSlots = prevMaxSlotsRef.current;
    prevLevelRef.current = level;
    prevXpRef.current = xp;
    prevMaxSlotsRef.current = maxSlots;

    // Ignore full run resets where level drops
    if (level < prevLv) return;

    let xpDelta = 0;
    if (level === prevLv) {
      xpDelta = Math.max(0, xp - prevXp);
    } else {
      let crossed = 0;
      for (let lv = prevLv; lv < level; lv += 1) {
        crossed += getLevelConfig(lv).xpToNext;
      }
      xpDelta = Math.max(0, crossed - prevXp + xp);
    }

    if (xpDelta > 0) {
      const nextXpSeq = (xpFxSeqRef.current += 1);
      setXpGainFx({ seq: nextXpSeq, delta: xpDelta });
      const xpTimer = window.setTimeout(() => {
        setXpGainFx((cur) => (cur && cur.seq === nextXpSeq ? null : cur));
      }, 720);
      fxTimersRef.current.push(xpTimer);
    }

    if (level <= prevLv) return;

    // Trigger golden plaque glow + diagonal sweep on EVERY Rank Up
    setRankUpPulseSeq((s) => s + 1);

    let unlockedLabel: string | null = null;
    if (prevLv < 17 && level >= 17) {
      unlockedLabel = '★ MỞ KHÓA QUÂN HÀM TỐI ĐA!';
    } else if (prevLv < 9 && level >= 9) {
      unlockedLabel = '★ MỞ KHÓA HOÀNG KIM!';
    } else if (prevLv < 5 && level >= 5) {
      unlockedLabel = '★ MỞ KHÓA THÁNH CHẾ!';
    } else if (prevLv < 2 && level >= 2) {
      unlockedLabel = '★ MỞ KHÓA CỔ VẬT!';
    }

    if (unlockedLabel) {
      audioEngine.playRankUnlockFanfare();
      const nextSeq = (rankUnlockSeqRef.current += 1);
      setRegularRankUpFx(null);
      setRankUnlockFx({
        seq: nextSeq,
        label: unlockedLabel,
      });
      const id = window.setTimeout(() => {
        setRankUnlockFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
      }, 2250);
      fxTimersRef.current.push(id);
    } else {
      const slotDelta = Math.max(0, maxSlots - prevSlots);
      const nextSeq = (rankUnlockSeqRef.current += 1);
      setRegularRankUpFx({
        seq: nextSeq,
        label:
          slotDelta > 0
            ? `★ QUÂN HÀM ${level} · +${slotDelta} Ô THÁNH TÍCH!`
            : `★ THĂNG QUÂN HÀM ${level}!`,
      });
      const id = window.setTimeout(() => {
        setRegularRankUpFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
      }, 1600);
      fxTimersRef.current.push(id);
    }
  }, [level, xp, maxSlots]);

  // Hidden faction "Bắt tay tạm thời" unlock SFX + micro-shake burst
  const prevChaosUndividedRef = useRef<boolean>(stats.chaosUndividedActive);
  const [chaosHandshakeUnlockPulse, setChaosHandshakeUnlockPulse] = useState(false);

  useEffect(() => {
    const prev = prevChaosUndividedRef.current;
    prevChaosUndividedRef.current = stats.chaosUndividedActive;
    if (!prev && stats.chaosUndividedActive) {
      audioEngine.playChaosFx('chaos_undivided');
      setChaosHandshakeUnlockPulse(true);
      const id = window.setTimeout(() => {
        setChaosHandshakeUnlockPulse(false);
      }, 1100);
      return () => window.clearTimeout(id);
    }
  }, [stats.chaosUndividedActive]);

  const levelCfg = getLevelConfig(level);
  const nextLevelCfg = level < MAX_LEVEL ? getLevelConfig(level + 1) : null;
  const isMaxLevel = level >= MAX_LEVEL;
  const xpBuysInDeadline = deathwatchState?.deadlineFlags.xpBuysInDeadline ?? 0;
  const xpSurgeFreeClicks = getXpSurgeFreeClicks(level);
  const xpSurgeMult = getXpSurgeMultiplier(xpBuysInDeadline, level);
  const effectiveXpCost = isMaxLevel
    ? 0
    : getEffectiveXpBuyCost(level, stats.xpCostDiscount, xpBuysInDeadline);
  const canBuyXp = !isMaxLevel && !disabled && coins >= effectiveXpCost;
  const clicksToNextLevel = isMaxLevel
    ? 0
    : Math.max(1, Math.ceil((levelCfg.xpToNext - xp) / 4));
  const costToNextLevel = useMemo(() => {
    if (isMaxLevel) return 0;
    let total = 0;
    for (let i = 0; i < clicksToNextLevel; i++) {
      total += getEffectiveXpBuyCost(level, stats.xpCostDiscount, xpBuysInDeadline + i);
    }
    return total;
  }, [isMaxLevel, clicksToNextLevel, level, stats.xpCostDiscount, xpBuysInDeadline]);
  const cost5Clicks = useMemo(() => {
    if (isMaxLevel) return 0;
    let total = 0;
    let simLv = level;
    let simXp = xp;
    for (let i = 0; i < 5 && simLv < MAX_LEVEL; i++) {
      total += getEffectiveXpBuyCost(simLv, stats.xpCostDiscount, xpBuysInDeadline + i);
      simXp += 4;
      while (simLv < MAX_LEVEL && simXp >= getLevelConfig(simLv).xpToNext) {
        simXp -= getLevelConfig(simLv).xpToNext;
        simLv += 1;
      }
    }
    return total;
  }, [isMaxLevel, level, xp, stats.xpCostDiscount, xpBuysInDeadline]);
  const canBuy5Xp = !isMaxLevel && !disabled && coins >= cost5Clicks && cost5Clicks > 0;
  const canBuyLevelUp =
    !isMaxLevel && !disabled && clicksToNextLevel > 1 && coins >= costToNextLevel;
  const xpPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.round((xp / levelCfg.xpToNext) * 100));

  const visibleTraits: ActiveTraitState[] = useMemo(
    () =>
      [...stats.activeTraits]
        .filter((t) => t.count > 0)
        .sort((a, b) => {
          const aUniqueActive = a.trait.unique && a.activeTierIndex >= 0 ? 1 : 0;
          const bUniqueActive = b.trait.unique && b.activeTierIndex >= 0 ? 1 : 0;
          if (bUniqueActive !== aUniqueActive) return bUniqueActive - aUniqueActive;
          const aActive = a.activeTierIndex >= 0 ? 1 : 0;
          const bActive = b.activeTierIndex >= 0 ? 1 : 0;
          if (bActive !== aActive) return bActive - aActive;
          if (b.activeTierIndex !== a.activeTierIndex) {
            return b.activeTierIndex - a.activeTierIndex;
          }
          if (b.count !== a.count) return b.count - a.count;
          return 0;
        }),
    [stats.activeTraits],
  );

  const activeTraitCount = useMemo(
    () => visibleTraits.filter((t) => t.activeTierIndex >= 0).length,
    [visibleTraits],
  );

  const chaosHandshakeMeta = useMemo(() => {
    const findTrait = (id: TraitId) => stats.activeTraits.find((t) => t.trait.id === id);
    const khorne = findTrait('cursed');
    const tzeentch = findTrait('doomsday_dice');
    const nurgle = findTrait('nurgle');
    const slaanesh = findTrait('slaanesh');
    const hex666 = findTrait('hex666');
    const archfiend = findTrait('archfiend');

    const khorneActive = Boolean(khorne && khorne.activeTierIndex >= 0);
    const tzeentchActive = Boolean(tzeentch && tzeentch.activeTierIndex >= 0);
    const nurgleActive = Boolean(nurgle && nurgle.activeTierIndex >= 0);
    const slaaneshActive = Boolean(slaanesh && slaanesh.activeTierIndex >= 0);
    const hex666Active = Boolean(
      (hex666 && hex666.activeTierIndex >= 0) || unlockedDeities.includes('hex666'),
    );
    const archfiendActive = Boolean(
      (archfiend && archfiend.activeTierIndex >= 0) || unlockedDeities.includes('archfiend'),
    );

    const active = stats.chaosUndividedActive;
    const teased =
      !active &&
      (stats.chaosGodsActiveCount >= 2 ||
        (stats.chaosGodsActiveCount >= 1 && (hex666Active || archfiendActive)));
    const visible = active || teased;
    const target = archfiendActive ? 3 : 4;
    const progress = Math.min(target, stats.chaosGodsActiveCount);
    const pct = Math.min(100, Math.round((progress / target) * 100));

    return {
      visible,
      active,
      target,
      progress,
      pct,
      hex666Active,
      archfiendActive,
      gods: [
        {
          id: 'cursed' as TraitId,
          god: 'Khorne',
          traitName: 'Huyết Thệ Cuồng Chiến',
          color: '#EF4444',
          active: khorneActive,
          count: khorne?.count ?? 0,
        },
        {
          id: 'doomsday_dice' as TraitId,
          god: 'Tzeentch',
          traitName: 'Xúc Xắc Biến Ảo',
          color: '#818CF8',
          active: tzeentchActive,
          count: tzeentch?.count ?? 0,
        },
        {
          id: 'nurgle' as TraitId,
          god: 'Nurgle',
          traitName: 'Vệ Binh Tử Thần',
          color: '#84CC16',
          active: nurgleActive,
          count: nurgle?.count ?? 0,
        },
        {
          id: 'slaanesh' as TraitId,
          god: 'Slaanesh',
          traitName: 'Con Của Hoàng Đế',
          color: '#EC4899',
          active: slaaneshActive,
          count: slaanesh?.count ?? 0,
        },
      ],
    };
  }, [stats.activeTraits, stats.chaosUndividedActive, stats.chaosGodsActiveCount, unlockedDeities]);

  const showTributeCard = stats.tributeTier > 0 || tributePoints > 0;
  const showContrabandCard = stats.contrabandTier > 0 || blackCoins > 0;
  const showBlessedCard = stats.canChooseBlessedSymbol;
  const showDeathwatchCard =
    stats.deathwatchTier > 0 ||
    (deathwatchState?.activeQuests.length ?? 0) > 0 ||
    (deathwatchState?.completedCount ?? 0) > 0;
  const dwCanPickInitial =
    Boolean(deathwatchState) &&
    (deathwatchState?.offeredQuests.length ?? 0) > 0 &&
    (deathwatchState?.activeQuests.length ?? 0) === 0 &&
    roundsUsed === 0 &&
    !roundInProgress;
  const dwCanPickSubQuest = Boolean(
    deathwatchState?.subQuestOffered && !deathwatchState?.subQuestClaimed,
  );
  const nextTributeGoal =
    TRIBUTE_TIERS.find((t) => tributePoints < t.points)?.points ??
    TRIBUTE_TIERS[TRIBUTE_TIERS.length - 1].points;
  const tributeTierReady = stats.tributeTier >= 1;
  const contrabandTierReady = stats.contrabandTier >= 1;
  const canClaimTribute = tributeTierReady && tributePoints >= TRIBUTE_TIERS[0].points;
  const totalSymWeight = useMemo(
    () =>
      SYMBOL_LIST.reduce(
        (sum, s) => sum + Math.max(1, stats.symbolWeights[s.id]),
        0,
      ),
    [stats.symbolWeights],
  );
  const blessedPct = (
    (Math.max(1, stats.symbolWeights[blessedSymbol]) / totalSymWeight) *
    100
  ).toFixed(1);

  const levelHologramContent = (
    <div className="space-y-2.5 text-xs">
      <div className="flex items-center justify-between border-b border-amber-500/25 pb-1.5">
        <span className="font-display font-bold text-amber-200 uppercase tracking-wide">
          Quân Hàm {level}/{MAX_LEVEL} · Kho Quân Nhu
        </span>
        <span className="font-mono-num text-[11px] text-amber-300 font-bold">
          {usedSlots}/{maxSlots} ô Thánh Tích
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
          Tỉ lệ xuất hiện Thánh Tích theo phẩm cấp
        </div>
        {RARITY_ORDER.map((r) => {
          const pct = levelCfg.odds[r];
          const nextPct = nextLevelCfg ? nextLevelCfg.odds[r] : pct;
          const diff = nextPct - pct;
          return (
            <div key={r} className="space-y-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-xs"
                    style={{ backgroundColor: RARITY_META[r].colorHex }}
                  />
                  <span style={{ color: RARITY_META[r].colorHex }} className="font-semibold">
                    {RARITY_META[r].label}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    ({RARITY_UNLOCK_HINT[r]})
                  </span>
                </span>
                <span className="font-mono-num font-bold text-slate-100">
                  {pct}%
                  {nextLevelCfg && diff !== 0 && (
                    <span
                      className={`ml-1 text-[10px] ${
                        diff > 0 ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      ({diff > 0 ? `+${diff}` : diff}%)
                    </span>
                  )}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-black/50 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: RARITY_META[r].colorHex,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-amber-500/20 pt-1.5 space-y-1 text-[11px] text-stone-300">
        <div className="flex items-center justify-between">
          {nextLevelCfg ? (
            <>
              <span>
                Quân Hàm {level + 1}: <strong className="text-emerald-300">{nextLevelCfg.slots + stats.extraCharmSlots} ô Thánh Tích</strong>
              </span>
              <span className="font-mono-num text-amber-300">Phím F: +4 XP</span>
            </>
          ) : (
            <span className="text-amber-300 font-semibold">Đã đạt Quân Hàm tối đa {MAX_LEVEL}/{MAX_LEVEL}</span>
          )}
        </div>
        {!isMaxLevel && (
          <div className="flex items-center justify-between text-[10.5px] text-stone-400">
            <span>Hạn mức giá chuẩn CD này:</span>
            <span className={`font-mono-num font-semibold ${xpSurgeMult > 1 ? 'text-amber-300' : 'text-stone-200'}`}>
              {xpBuysInDeadline}/{xpSurgeFreeClicks} lần
              {xpSurgeMult > 1 ? ` (×${xpSurgeMult >= 10 ? Math.round(xpSurgeMult) : xpSurgeMult.toFixed(1)} · Reset CD sau)` : ''}
            </span>
          </div>
        )}
      </div>
      {deathwatchWarnings?.warnXpBuy && (
        <div className="rounded border border-rose-500/65 bg-rose-950/70 px-2 py-1 text-[10.5px] font-semibold text-rose-200 flex items-center gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
          <span>{deathwatchWarnings.warnXpBuy}</span>
        </div>
      )}
    </div>
  );

  return (
    <aside className="flex h-full min-w-0 w-full flex-col gap-2.5 overflow-hidden">
      {/* ── Military Rank 1-17 & XP Module with Floating Dataslate ── */}
      <HologramAnchor
        placement="right"
        tone="amber"
        widthClass="w-80"
        content={levelHologramContent}
      >
        <section className="frame-rank-plaque relative p-3 transition-colors">
          <RankPlaqueFrame />
          {rankUpPulseSeq > 0 && (
            <>
              <div
                key={`rank-glow-${rankUpPulseSeq}`}
                aria-hidden="true"
                className="animate-rank-up-glow pointer-events-none absolute inset-0 z-[2] rounded-[inherit]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[3] overflow-hidden rounded-[inherit]"
              >
                <span
                  key={`rank-sweep-${rankUpPulseSeq}`}
                  className="animate-rank-up-sweep absolute inset-y-0 left-0 w-1/2"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.42) 48%, rgba(254,249,195,0.72) 62%, transparent 100%)',
                  }}
                />
              </div>
            </>
          )}
          {rankUnlockFx ? (
            <div
              key={rankUnlockFx.seq}
              aria-hidden="true"
              className="animate-rank-unlock-pop pointer-events-none absolute -top-2 left-1/2 z-30 whitespace-nowrap rounded-lg border border-amber-300 bg-gradient-to-r from-amber-950/95 via-amber-800/95 to-amber-950/95 px-2.5 py-1 font-pixel text-[10px] font-black tracking-wider text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.85)]"
            >
              {rankUnlockFx.label}
            </div>
          ) : regularRankUpFx ? (
            <div
              key={regularRankUpFx.seq}
              aria-hidden="true"
              className="animate-rank-up-pill pointer-events-none absolute -top-2.5 left-1/2 z-30 whitespace-nowrap rounded-md border border-amber-300/90 bg-gradient-to-r from-[#281608]/95 via-[#43230A]/95 to-[#281608]/95 px-2.5 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.75)]"
            >
              {regularRankUpFx.label}
            </div>
          ) : null}
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span
                  key={`rank-title-${rankUpPulseSeq}`}
                  className={`font-display text-base font-bold text-amber-100 ${
                    rankUpPulseSeq > 0 ? 'animate-win-pop text-amber-200' : ''
                  }`}
                >
                  Quân Hàm {level}/{MAX_LEVEL}
                </span>
                <span className="font-mono-num text-xs text-stone-400">
                  {isMaxLevel ? 'MAX' : `${xp}/${levelCfg.xpToNext} XP`}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-stone-400">
                <span>
                  Ô Thánh Tích:{' '}
                  <span className="font-mono-num font-semibold text-amber-200">
                    {usedSlots}/{maxSlots}
                  </span>
                  {stats.extraCharmSlots > 0 && (
                    <span className="text-emerald-300 font-mono-num">
                      {' '}
                      (+{stats.extraCharmSlots})
                    </span>
                  )}
                </span>
                {!isMaxLevel && xpSurgeMult > 1 && (
                  <span
                    title={`Đã mua ${xpBuysInDeadline}/${xpSurgeFreeClicks} lần giá chuẩn trong Chiến Dịch này — phụ phí tăng tốc ×${xpSurgeMult.toFixed(1)}, sẽ reset ở Chiến Dịch kế tiếp.`}
                    className="rounded border border-amber-500/45 bg-amber-950/60 px-1 py-0.2 font-mono-num text-[9.5px] font-bold text-amber-300"
                  >
                    ×{xpSurgeMult >= 10 ? Math.round(xpSurgeMult) : xpSurgeMult.toFixed(1)}
                  </span>
                )}
              </div>
            </div>

            {!isMaxLevel ? (
              <button
                type="button"
                data-xp-buy-btn="true"
                onClick={onBuyXp}
                disabled={!canBuyXp}
                title={deathwatchWarnings?.warnXpBuy ?? 'Mua +4 XP (Phím F)'}
                className={`relative inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                  canBuyXp
                    ? deathwatchWarnings?.warnXpBuy
                      ? 'border-rose-400/90 bg-gradient-to-b from-rose-900/55 to-amber-950/60 text-rose-100 ring-1 ring-rose-500/60 hover:border-rose-300 hover:brightness-110 active:scale-[0.97] cursor-pointer'
                      : 'border-amber-400/65 bg-gradient-to-b from-amber-500/30 to-amber-900/40 text-amber-200 hover:border-amber-300 hover:brightness-110 active:scale-[0.97] cursor-pointer'
                    : 'border-stone-700 bg-[#1B1512] text-stone-500 cursor-not-allowed'
                }`}
              >
                {deathwatchWarnings?.warnXpBuy ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                ) : (
                  <ArrowUpCircle className="h-3.5 w-3.5" />
                )}
                <span className="font-mono-num">+4 XP · {formatMoney(effectiveXpCost)} Φ</span>
              </button>
            ) : (
              <span
                data-xp-buy-btn="true"
                className="rounded-lg border border-amber-400/40 bg-amber-950/40 px-2.5 py-1 font-mono-num text-[11px] font-bold text-amber-200"
              >
                MAX
              </span>
            )}
          </div>

          <div className="relative mt-2">
            {xpGainFx && (
              <span
                key={`xp-float-${xpGainFx.seq}`}
                aria-hidden="true"
                className="animate-xp-gain-float pointer-events-none absolute -top-4 right-0 z-30 whitespace-nowrap rounded border border-amber-300/80 bg-[#231407]/95 px-1.5 py-0.5 font-mono-num text-[10px] font-black text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.65)]"
              >
                +{xpGainFx.delta} XP
              </span>
            )}
            <div
              className={`relative h-1.5 w-full overflow-hidden rounded-full bg-[#0A0806] border border-amber-500/25 ${
                rankUnlockFx || regularRankUpFx ? 'animate-xp-bar-gold-flash' : ''
              }`}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${xpPercent}%`,
                  background:
                    rankUnlockFx || regularRankUpFx
                      ? 'linear-gradient(90deg, #F59E0B, #FEF08A, #FACC15)'
                      : 'linear-gradient(90deg, #B91C1C, #F59E0B)',
                }}
              />
              {xpGainFx && (
                <span
                  key={`xp-sweep-${xpGainFx.seq}`}
                  aria-hidden="true"
                  className="animate-xp-charge-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.88) 55%, transparent 100%)',
                  }}
                />
              )}
            </div>
          </div>

          {!isMaxLevel && clicksToNextLevel > 1 && (onBuyXpBulk || onBuyXpToNextLevel) && (
            <div className="mt-2 grid min-w-0 grid-cols-2 gap-1.5">
              {onBuyXpBulk && (
                <button
                  type="button"
                  onClick={() => onBuyXpBulk(5)}
                  disabled={!canBuy5Xp}
                  title="Mua nhanh 5 lần (+20 XP)"
                  className={`flex min-w-0 items-center justify-between gap-1 rounded-md border px-2 py-1 text-[10px] font-bold transition-all whitespace-nowrap overflow-hidden ${
                    canBuy5Xp
                      ? 'border-amber-500/45 bg-amber-950/45 text-amber-100 hover:border-amber-300 hover:bg-amber-900/50 active:scale-[0.98] cursor-pointer'
                      : 'border-stone-800 bg-[#120E0B] text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <span className="truncate">×5 (+20 XP)</span>
                  <span className="shrink-0 font-mono-num text-amber-300/90">
                    {formatMoney(cost5Clicks)} Φ
                  </span>
                </button>
              )}
              {onBuyXpToNextLevel && (
                <button
                  type="button"
                  onClick={onBuyXpToNextLevel}
                  disabled={!canBuyLevelUp}
                  title={`Mua đủ ${clicksToNextLevel} lần để lên thẳng Quân Hàm ${level + 1}`}
                  className={`flex min-w-0 items-center justify-between gap-1 rounded-md border px-2 py-1 text-[10px] font-bold transition-all whitespace-nowrap overflow-hidden ${
                    canBuyLevelUp
                      ? 'border-red-500/55 bg-red-950/45 text-amber-100 hover:border-amber-300 hover:bg-red-900/50 active:scale-[0.98] cursor-pointer'
                      : 'border-stone-800 bg-[#120E0B] text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <span className="truncate">Thăng QH {level + 1}</span>
                  <span className="shrink-0 font-mono-num text-amber-300/90">
                    {formatMoney(costToNextLevel)} Φ
                  </span>
                </button>
              )}
            </div>
          )}

          <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[#060A11] border border-white/10">
            {RARITY_ORDER.map((r) => {
              const pct = levelCfg.odds[r];
              if (pct <= 0) return null;
              return (
                <div
                  key={r}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: RARITY_META[r].colorHex,
                  }}
                />
              );
            })}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono-num">
            {RARITY_ORDER.map((r) => (
              <div key={r} className="flex items-center gap-1">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-xs shrink-0"
                  style={{ backgroundColor: RARITY_META[r].colorHex }}
                />
                <span
                  className={
                    r === 'legendary' && levelCfg.odds[r] > 0
                      ? 'font-bold text-amber-300'
                      : r === 'epic' && levelCfg.odds[r] > 0
                        ? 'font-semibold text-purple-300'
                        : r === 'rare' && levelCfg.odds[r] > 0
                          ? 'text-sky-300'
                          : 'text-slate-400'
                  }
                >
                  {levelCfg.odds[r]}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </HologramAnchor>

      {/* ── Active Special Trait Vaults (Adepta Sororitas, Hòm Thập Phân, Kho Mật, Biệt Đội Tử Vệ & Raven Guard) ── */}
      {(showBlessedCard || showTributeCard || showContrabandCard || showDeathwatchCard || stats.ambushCanSuppressDiag) && (
        <section className="space-y-2">
          {showBlessedCard && (
            <HologramAnchor
              placement="right"
              tone="magenta"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-amber-200 uppercase">
                    Ban Phước · {SYMBOLS[blessedSymbol].name}
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Chọn 1 ký hiệu bất kỳ để dồn trọng số xuất hiện và gia tăng giá trị gốc theo mốc Adepta Sororitas đang kích hoạt.
                  </p>
                  <div className="font-mono-num text-[11px] text-amber-300">
                    Tỉ lệ hiện tại: <strong>{blessedPct}%</strong> · Giá trị:{' '}
                    <strong>{stats.symbolValues[blessedSymbol]} Φ</strong>
                  </div>
                </div>
              }
            >
              <div className="relative rounded-lg border border-amber-400/45 bg-[#1E1310]/95 p-2.5 shadow-[inset_0_1px_0_rgba(253,224,71,0.16)]">
                <MiniVaultFrame variant="sororitas" />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      key={pulsingTraits.blessed ? `blessed-card-${pulsingTraits.blessed}` : 'blessed-card'}
                      className={`rounded-lg ${pulsingTraits.blessed ? 'animate-trait-icon-jump ring-2 ring-amber-300/80' : ''}`}
                      style={
                        pulsingTraits.blessed
                          ? { boxShadow: '0 0 14px #F59E0B' }
                          : undefined
                      }
                    >
                      <TraitPixelAvatar
                        traitId="blessed"
                        active
                        accentHex="#F59E0B"
                        sizeClass="h-6 w-6"
                      />
                    </div>
                    <span className="truncate text-xs font-bold text-amber-100">
                      Ban Phước: {SYMBOLS[blessedSymbol].shortName}
                    </span>
                  </div>
                  <span className="font-mono-num text-[10px] font-bold text-amber-300 whitespace-nowrap shrink-0">
                    {blessedPct}% · {stats.symbolValues[blessedSymbol]} Φ
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1">
                  {SYMBOL_LIST.map((sym) => {
                    const selected = sym.id === blessedSymbol;
                    return (
                      <button
                        type="button"
                        key={sym.id}
                        onClick={() => onSelectBlessedSymbol(sym.id)}
                        disabled={disabled}
                        className={`flex flex-col items-center justify-center rounded-md border p-1 transition-all ${
                          selected
                            ? 'border-amber-400 bg-amber-900/50 ring-1 ring-amber-400/70'
                            : 'border-stone-700 bg-[#120E0B] hover:border-amber-400/55 hover:bg-amber-950/40'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        title={`Ban Phước cho ${sym.name}`}
                      >
                        <SymbolSvg symbolId={sym.id} className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </HologramAnchor>
          )}

          {showTributeCard && (
            <HologramAnchor
              placement="right"
              tone="amber"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-amber-200 uppercase">
                    Hòm Thập Luân ({tributePoints} điểm · Chuỗi {Math.min(5, tributeStreak)}/5)
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    {armedTributeSpin ? (
                      <>
                        Đã nạp <strong style={{ color: armedTributeSpin.accentHex }}>{armedTributeSpin.tierLabel}</strong> cho lượt quay kế tiếp! Quay ra 1–5 ký hiệu Hòm để mở kho báu lớn giữa màn hình.
                      </>
                    ) : khorneAxeNextSpin ? (
                      <>
                        <strong className="text-red-300">Khorne vừa cười (lượt 7/8)!</strong> Lượt tiếp theo chắc chắn bị Rìu Khorne đập nát bàn nên tạm khóa mua Hòm Thập Luân để tránh bị đè.
                      </>
                    ) : (
                      <>
                        Mua Hòm sẽ biến lượt quay tiếp theo thành <strong>Lượt Quay Thập Luân</strong> (1–5 ký hiệu Hòm, không ghép đội hình). Chỉ trừ đúng giá mốc chọn!
                      </>
                    )}
                  </p>
                  <div className="font-mono-num text-[11px] text-amber-300">
                    Hào Quang: +{stats.tributeHoardSymBonus.toFixed(2)}× Ký hiệu · +{stats.tributeHoardPatBonus.toFixed(2)}× Đội hình
                  </div>
                </div>
              }
            >
              <div
                className="relative rounded-lg border bg-[#1B150B]/95 p-2.5 transition-all"
                style={{
                  borderColor: armedTributeSpin
                    ? armedTributeSpin.accentHex
                    : khorneAxeNextSpin
                      ? 'rgba(239,68,68,0.65)'
                      : 'rgba(251,191,36,0.45)',
                  boxShadow: armedTributeSpin ? `0 0 18px ${armedTributeSpin.accentHex}44` : undefined,
                }}
              >
                <MiniVaultFrame variant="tribute" />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Gift
                      className="h-4 w-4 shrink-0"
                      style={{ color: armedTributeSpin ? armedTributeSpin.accentHex : '#FCD34D' }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-100">
                        <span>{armedTributeSpin ? 'Đã Nạp Hòm' : 'Hòm Thập Luân'}</span>
                        {tributeStreak > 0 && !armedTributeSpin && (
                          <span className="font-mono-num text-[10px] text-emerald-300">
                            🔥{Math.min(5, tributeStreak)}
                          </span>
                        )}
                      </div>
                      <div
                        className="font-mono-num text-[11px] truncate"
                        style={{ color: armedTributeSpin ? armedTributeSpin.accentHex : 'rgba(252,211,77,0.85)' }}
                      >
                        {armedTributeSpin ? armedTributeSpin.tierLabel : `${tributePoints} / ${nextTributeGoal} điểm`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenTribute}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      armedTributeSpin
                        ? 'text-[#140B03]'
                        : khorneAxeNextSpin
                          ? 'border border-red-500/60 bg-red-950/60 text-red-300 hover:bg-red-900/60'
                          : !tributeTierReady
                            ? 'border border-red-500/40 bg-red-950/50 text-red-300 hover:bg-red-900/50'
                            : canClaimTribute && !tributeClaimedThisDeadline
                              ? 'bg-amber-400 text-[#120E05] hover:bg-amber-300'
                              : 'border border-amber-400/40 bg-[#14110A] text-amber-300 hover:bg-amber-950/50'
                    }`}
                    style={
                      armedTributeSpin
                        ? {
                            backgroundColor: armedTributeSpin.accentHex,
                            boxShadow: `0 0 12px ${armedTributeSpin.accentHex}77`,
                          }
                        : undefined
                    }
                  >
                    {armedTributeSpin ? (
                      'Quay Hòm!'
                    ) : khorneAxeNextSpin ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Chờ Rìu</span>
                      </>
                    ) : !tributeTierReady ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Cần (2)</span>
                      </>
                    ) : tributeClaimedThisDeadline ? (
                      'Đã Nạp'
                    ) : canClaimTribute ? (
                      'Chọn Hòm'
                    ) : (
                      'Xem Hòm'
                    )}
                  </button>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-black/55">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: armedTributeSpin
                        ? '100%'
                        : `${Math.min(100, Math.round((tributePoints / nextTributeGoal) * 100))}%`,
                      backgroundColor: armedTributeSpin ? armedTributeSpin.accentHex : '#FBBF24',
                    }}
                  />
                </div>
              </div>
            </HologramAnchor>
          )}

          {showContrabandCard && (
            <HologramAnchor
              placement="right"
              tone="amber"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-orange-200 uppercase">
                    Kho Mật Tòa Dị Giáo ({blackCoins} Lệnh Đen)
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Nhận Lệnh Đen khi nộp thuế sớm hoặc hạ Trùm để nạp <strong>Vũ Khí Tác Chiến</strong> hoặc mua <strong>Hàng Cấm Vĩnh Viễn</strong>.
                  </p>
                  {(stats.contrabandRoundOverdrive ||
                    stats.contrabandBossBreaker ||
                    stats.contrabandSilverBullets) && (
                    <div className="font-mono-num text-[11px] text-emerald-300">
                      Đang nạp:{' '}
                      {[
                        stats.contrabandRoundOverdrive ? 'Melta ×1.25' : '',
                        stats.contrabandBossBreaker ? 'Hủy Xiềng' : '',
                        stats.contrabandSilverBullets ? 'Đạn Psycannon' : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              }
            >
              <div className="relative rounded-md border border-red-500/45 bg-[#1E110E]/95 p-2.5 shadow-[inset_0_1px_0_rgba(248,113,113,0.16)]">
                <MiniVaultFrame variant="contraband" />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Anchor className="h-4 w-4 shrink-0 text-red-400" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-100">Kho Mật Dị Giáo</div>
                      <div className="font-mono-num text-[11px] text-orange-300">
                        {blackCoins} Lệnh Đen
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBlackMarket}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      contrabandTierReady
                        ? 'bg-red-700 text-amber-100 hover:bg-red-600'
                        : 'border border-red-500/40 bg-red-950/50 text-red-300 hover:bg-red-900/50'
                    }`}
                  >
                    {contrabandTierReady ? (
                      'Kho Mật'
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Cần (2)</span>
                      </>
                    )}
                  </button>
                </div>
                {(stats.contrabandRoundOverdrive ||
                  stats.contrabandBossBreaker ||
                  stats.contrabandSilverBullets) && (
                  <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-mono-num">
                    {stats.contrabandRoundOverdrive && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200 border border-amber-400/35">
                        ×1.25 Đợt
                      </span>
                    )}
                    {stats.contrabandBossBreaker && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-200 border border-emerald-400/35">
                        Hủy Xiềng
                      </span>
                    )}
                    {stats.contrabandSilverBullets && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-200 border border-sky-400/35">
                        Psycannon
                      </span>
                    )}
                  </div>
                )}
              </div>
            </HologramAnchor>
          )}

          {showDeathwatchCard && deathwatchState && onOpenDeathwatchModal && (
            <HologramAnchor
              placement="right"
              tone="crimson"
              widthClass="w-80"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 font-display font-bold text-slate-100 uppercase">
                    <span>Hội Đồng Thánh Lệnh</span>
                    <span className="font-mono-num text-[10px] text-amber-300">
                      ×{stats.deathwatchPermMult.toFixed(2)} · {deathwatchState.completedCount} xong
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Chọn Thánh Lệnh đầu mỗi Chiến Dịch để tích lũy chỉ số vĩnh viễn. Thất bại bị trừ Sinh Lực qua Giáp (không bao giờ chí tử).
                  </p>
                  {deathwatchState.activeQuests.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-white/10">
                      {deathwatchState.activeQuests.map((q) => (
                        <div key={q.uid} className="rounded bg-black/45 px-2 py-1 text-[10.5px]">
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span style={{ color: DEATHWATCH_TIER_META[q.tier].accentHex }}>
                              [{DEATHWATCH_TIER_META[q.tier].roman}] {q.name}
                            </span>
                            <span
                              className={
                                q.status === 'completed'
                                  ? 'text-emerald-300'
                                  : q.status === 'failed'
                                    ? 'text-rose-400'
                                    : 'text-amber-200'
                              }
                            >
                              {q.status === 'completed'
                                ? '✓'
                                : q.status === 'failed'
                                  ? '✕'
                                  : `${q.progress}/${q.target}`}
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-400 leading-snug">{q.description}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              }
            >
              <div
                className={`relative rounded-md border p-2.5 transition-all ${
                  dwCanPickInitial || dwCanPickSubQuest
                    ? 'border-red-400/80 bg-gradient-to-b from-[#231215]/95 to-[#151114]/95 shadow-[0_0_16px_rgba(239,68,68,0.25)]'
                    : 'border-slate-400/45 bg-[#151418]/95'
                }`}
              >
                <MiniVaultFrame variant="deathwatch" />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ScrollText className="h-4 w-4 shrink-0 text-slate-200" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                        <span className="truncate">Hội Đồng Thánh Lệnh</span>
                      </div>
                      <div className="font-mono-num text-[10.5px] text-slate-300">
                        {deathwatchState.completedCount} xong · ×{stats.deathwatchPermMult.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenDeathwatchModal}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      dwCanPickInitial || dwCanPickSubQuest
                        ? 'bg-red-600 text-white hover:bg-red-500 animate-pulse'
                        : 'border border-slate-400/45 bg-[#1D1B21] text-slate-200 hover:bg-slate-800/70'
                    }`}
                  >
                    {dwCanPickInitial
                      ? `Chọn (${stats.deathwatchMaxActive}/4)`
                      : dwCanPickSubQuest
                        ? 'Nhận Phụ ★'
                        : 'Xem Lệnh'}
                  </button>
                </div>

                {deathwatchState.activeQuests.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {deathwatchState.activeQuests.map((q) => {
                      const tierMeta = DEATHWATCH_TIER_META[q.tier];
                      const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
                      return (
                        <div
                          key={q.uid}
                          onClick={onOpenDeathwatchModal}
                          className="rounded-md border border-white/10 bg-black/45 px-2 py-1 cursor-pointer hover:border-slate-400/50"
                        >
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="truncate font-semibold text-stone-200">
                              <strong style={{ color: tierMeta.accentHex }}>
                                [{tierMeta.roman}]
                              </strong>{' '}
                              {q.name}
                            </span>
                            <span
                              className={`font-mono-num font-bold shrink-0 ${
                                q.status === 'completed'
                                  ? 'text-emerald-300'
                                  : q.status === 'failed'
                                    ? 'text-rose-400'
                                    : 'text-amber-200'
                              }`}
                            >
                              {q.status === 'completed'
                                ? '✓'
                                : q.status === 'failed'
                                  ? '✕'
                                  : `${q.progress}/${q.target}`}
                            </span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-black/60">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${q.status === 'completed' ? 100 : pct}%`,
                                backgroundColor:
                                  q.status === 'completed'
                                    ? '#34D399'
                                    : q.status === 'failed'
                                      ? '#F43F5E'
                                      : tierMeta.accentHex,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </HologramAnchor>
          )}

          {stats.ambushCanSuppressDiag && onToggleAmbushDiag && (
            <HologramAnchor
              placement="right"
              tone="amber"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-amber-200 uppercase">
                    Raven Guard (6)+ · Tắt Mũi Chéo-3
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Khi <strong>BẬT</strong>, hệ thống bỏ qua thêm đội hình <strong>Mũi Chéo-3</strong> (bên cạnh Tuyến Ngang-3 / Trụ Dọc-3) để dễ dàng tích chuỗi lượt trượt cao hơn cho cú tập kích Raven Guard.
                  </p>
                </div>
              }
            >
              <div className="relative rounded-md border border-stone-500/45 bg-[#161311]/95 p-2.5">
                <MiniVaultFrame variant="ravenguard" />
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-100">
                      Raven Guard · Tắt Chéo-3
                    </div>
                    <div className="font-mono-num text-[10px] text-stone-400">
                      {ambushSuppressDiagToggle
                        ? 'Đang bỏ qua Mũi Chéo-3 để gom chuỗi'
                        : 'Đang giữ Mũi Chéo-3 bình thường'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={onToggleAmbushDiag}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      ambushSuppressDiagToggle
                        ? 'bg-amber-600 text-stone-950 hover:bg-amber-500'
                        : 'border border-stone-600 bg-[#100D0B] text-stone-300 hover:bg-stone-800/60'
                    }`}
                  >
                    {ambushSuppressDiagToggle ? 'BẬT' : 'TẮT'}
                  </button>
                </div>
              </div>
            </HologramAnchor>
          )}
        </section>
      )}

      {/* ── Traits Panel (Hologram on hover for every Faction!) ── */}
      <section className="frame-traits-codex relative flex min-h-0 flex-1 flex-col p-3">
        <TraitsCodexFrame />
        <div className="mb-1 flex items-center justify-between gap-1.5">
          <h2 className="font-display text-sm font-bold text-amber-100 tracking-wide truncate">
            Binh Chủng{' '}
            {activeTraitCount > 0 && (
              <span className="font-mono-num text-emerald-300">({activeTraitCount})</span>
            )}
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDeitiesCodex}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                unlockedDeities.length > 0
                  ? 'text-amber-300 hover:text-amber-100'
                  : 'text-amber-300/80 hover:text-amber-200'
              }`}
              title="Mỗi chiến dịch chỉ hiệu triệu tối đa 1 Nguyên Thể"
            >
              <Crown className="h-3 w-3" />
              <span>Nguyên Thể ({Math.min(1, unlockedDeities.length)}/1)</span>
            </button>
            <button
              type="button"
              onClick={onOpenTraitsCodex}
              className="inline-flex items-center gap-1 text-[11px] text-amber-300/90 hover:text-amber-100 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-3 w-3" />
              <span>Codex</span>
            </button>
          </div>
        </div>

        {/* Active Pinned Target Deity Banner */}
        {unlockedDeities.length === 0 && pinnedDeityId && (
          <div className="mb-1.5 flex items-center justify-between gap-2 rounded-md border border-amber-400/45 bg-amber-950/35 px-2 py-1 text-[10px]">
            <span className="truncate text-amber-200">
              <strong className="text-amber-300">Ghim Hiệu Triệu:</strong>{' '}
              {awakenedDeitySet.has(pinnedDeityId)
                ? DEITIES[pinnedDeityId].name
                : `??? (${TRAITS[pinnedDeityId].name})`}{' '}
              (chỉ triệu hồi vị này)
            </span>
            {onTogglePinDeity && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePinDeity(pinnedDeityId);
                }}
                className="inline-flex items-center gap-0.5 text-amber-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                title="Bỏ ghim mục tiêu hiệu triệu"
              >
                <PinOff className="h-3 w-3" />
                <span>Bỏ</span>
              </button>
            )}
          </div>
        )}

        <div className="vault-scroll flex-1 space-y-1.5 overflow-y-auto pt-5 pb-3 px-2 -mx-2">
          {visibleTraits.length === 0 && !chaosHandshakeMeta.visible ? (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-lg border border-dashed border-amber-500/20 bg-[#100C09] px-4 py-5 text-center">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/25 bg-[#1B140F] text-amber-400/75">
                <Layers className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-stone-300">
                Chưa có Binh Chủng nào trên kệ
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                Binh Chủng sẽ kích hoạt khi trang bị Thánh Tích.
              </p>
              <button
                type="button"
                onClick={onOpenTraitsCodex}
                className="mt-2.5 text-[11px] font-semibold text-amber-300 underline underline-offset-4 hover:text-amber-100 cursor-pointer"
              >
                Tra cứu {stats.activeTraits.length} Binh Chủng
              </button>
            </div>
          ) : (
            <>
              {(() => {
                const chaosHandshakeCard = chaosHandshakeMeta.visible ? (
                  <HologramAnchor
                    key="chaos-handshake-hidden-trait"
                    placement="right"
                    tone={chaosHandshakeMeta.active ? 'amber' : 'crimson'}
                    widthClass="w-[min(92vw,440px)]"
                    content={
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 border-b border-amber-400/30 pb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <ChaosEightStarIcon active={chaosHandshakeMeta.active} sizeClass="h-8 w-8" />
                            <div className="min-w-0">
                              <div className="font-display font-bold text-amber-200 truncate">
                                Bắt tay tạm thời
                              </div>
                              <div className="text-[10px] text-rose-200/90 font-mono-num">
                                Tộc hệ ẩn Hỗn Mang · Tiến độ: {chaosHandshakeMeta.progress}/{chaosHandshakeMeta.target} Thần
                              </div>
                            </div>
                          </div>
                          <span
                            className={`font-pixel text-[11px] shrink-0 ${
                              chaosHandshakeMeta.active ? 'text-amber-300' : 'text-stone-400'
                            }`}
                          >
                            {chaosHandshakeMeta.active ? 'ACTIVE ★' : `${chaosHandshakeMeta.progress}/${chaosHandshakeMeta.target}`}
                          </span>
                        </div>

                        {chaosHandshakeMeta.active && (
                          <div className="rounded border border-amber-400/45 bg-gradient-to-r from-amber-500/15 to-rose-950/55 px-2.5 py-1.5 text-[11px] text-amber-100 space-y-0.5">
                            <div className="font-bold text-amber-300">★ Hiệu lực đang kích hoạt:</div>
                            <div>• Xóa bỏ toàn bộ xung khắc Đại Cuộc Chơi (-20%)</div>
                            <div>• Giảm 20% mọi cái giá bất lợi của Tứ Thần Hỗn Mang (trần Dịch Hạch +135% · Sóng Âm 75% tối đa 3 đội hình)</div>
                            <div>• 3 Ngôi Sao Hỗn Mang hàng giữa biến thành ô Wildcard vạn năng</div>
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90">
                            3 Con Đường Mở Khóa &amp; Hóa Giải
                          </div>
                          <div className="space-y-1 text-[10.5px] font-mono-num">
                            <div
                              className={`rounded border px-2 py-1 ${
                                stats.chaosGodsActiveCount >= 4
                                  ? 'border-amber-400/65 bg-amber-500/15 text-amber-100'
                                  : 'border-stone-700/70 bg-black/35 text-stone-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-bold">
                                <span>1. Tứ Thần Hợp Nhất</span>
                                <span className={stats.chaosGodsActiveCount >= 4 ? 'text-emerald-300' : 'text-amber-300'}>
                                  {Math.min(4, stats.chaosGodsActiveCount)}/4
                                </span>
                              </div>
                              <div className="text-[10px] text-stone-400 font-sans">
                                Kích hoạt đồng thời cả 4 Thần Hỗn Mang để mở khóa toàn diện.
                              </div>
                            </div>
                            <div
                              className={`rounded border px-2 py-1 ${
                                chaosHandshakeMeta.archfiendActive && stats.chaosGodsActiveCount >= 3
                                  ? 'border-amber-400/65 bg-amber-500/15 text-amber-100'
                                  : 'border-stone-700/70 bg-black/35 text-stone-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-bold">
                                <span>2. Hắc Quân Đoàn + 3 Thần</span>
                                <span
                                  className={
                                    chaosHandshakeMeta.archfiendActive && stats.chaosGodsActiveCount >= 3
                                      ? 'text-emerald-300'
                                      : 'text-rose-300'
                                  }
                                >
                                  {chaosHandshakeMeta.archfiendActive
                                    ? `${Math.min(3, stats.chaosGodsActiveCount)}/3`
                                    : 'Thiếu Độc Nhất'}
                                </span>
                              </div>
                              <div className="text-[10px] text-stone-400 font-sans">
                                Sở hữu Hắc Quân Đoàn + ≥ 3 Thần Hỗn Mang để mở khóa.
                              </div>
                            </div>
                            <div
                              className={`rounded border px-2 py-1 ${
                                chaosHandshakeMeta.hex666Active || chaosHandshakeMeta.archfiendActive
                                  ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-100'
                                  : 'border-stone-700/70 bg-black/35 text-stone-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-bold">
                                <span>3. Ấn Thống Nhất (Hóa giải -20%)</span>
                                <span
                                  className={
                                    chaosHandshakeMeta.hex666Active || chaosHandshakeMeta.archfiendActive
                                      ? 'text-emerald-300'
                                      : 'text-stone-400'
                                  }
                                >
                                  {chaosHandshakeMeta.hex666Active || chaosHandshakeMeta.archfiendActive
                                    ? 'ĐÃ HÓA GIẢI'
                                    : 'Chưa có'}
                                </span>
                              </div>
                              <div className="text-[10px] text-stone-400 font-sans">
                                Kích hoạt Ngôi Sao Hỗn Mang hoặc Hắc Quân Đoàn để xóa -20% xung khắc.
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90">
                            Trạng Thái Từng Thần Hỗn Mang
                          </div>
                          <div className="grid grid-cols-2 gap-1 font-mono-num text-[10px]">
                            {chaosHandshakeMeta.gods.map((g) => (
                              <div
                                key={g.id}
                                className={`flex items-center justify-between gap-1 rounded border px-1.5 py-1 ${
                                  g.active
                                    ? 'border-amber-400/45 bg-black/50 text-stone-100'
                                    : 'border-stone-800 bg-black/30 text-stone-500'
                                }`}
                              >
                                <span className="flex items-center gap-1.5 min-w-0 truncate">
                                  <span
                                    className="inline-block h-2 w-2 rounded-full shrink-0"
                                    style={{
                                      backgroundColor: g.color,
                                      opacity: g.active ? 1 : 0.35,
                                    }}
                                  />
                                  <span className="truncate font-semibold">{g.god}</span>
                                </span>
                                <span className={g.active ? 'text-emerald-300 font-bold' : 'text-stone-500'}>
                                  {g.active ? '✓' : `${g.count}`}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-1 font-mono-num text-[9.5px] pt-0.5">
                            <div
                              className={`rounded border px-1.5 py-0.5 text-center ${
                                chaosHandshakeMeta.hex666Active
                                  ? 'border-rose-400/50 bg-rose-950/40 text-rose-200'
                                  : 'border-stone-800 bg-black/30 text-stone-500'
                              }`}
                            >
                              Ngôi Sao: {chaosHandshakeMeta.hex666Active ? '✓ Đã kích' : 'Chưa'}
                            </div>
                            <div
                              className={`rounded border px-1.5 py-0.5 text-center ${
                                chaosHandshakeMeta.archfiendActive
                                  ? 'border-rose-400/50 bg-rose-950/40 text-rose-200'
                                  : 'border-stone-800 bg-black/30 text-stone-500'
                              }`}
                            >
                              Hắc Quân Đoàn: {chaosHandshakeMeta.archfiendActive ? '✓ Đã kích' : 'Chưa'}
                            </div>
                          </div>
                        </div>
                      </div>
                    }
                  >
                    <div
                      className={`relative overflow-hidden rounded-lg border px-2.5 py-2 cursor-help transition-all duration-300 ${
                        chaosHandshakeMeta.active
                          ? `border-amber-400/90 bg-gradient-to-r from-amber-500/25 via-rose-950/80 to-[#22090D] shadow-[0_0_20px_rgba(251,191,36,0.42),0_0_16px_rgba(190,18,60,0.4)] animate-chaos-handshake-active ${
                              chaosHandshakeUnlockPulse ? 'animate-chaos-handshake-unlock z-20' : ''
                            }`
                          : 'border-dashed border-stone-700/80 bg-[#120E0B]/90 opacity-70 hover:opacity-100 hover:border-amber-500/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ChaosEightStarIcon active={chaosHandshakeMeta.active} sizeClass="h-7 w-7" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`truncate text-xs font-semibold ${
                                  chaosHandshakeMeta.active
                                    ? 'text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]'
                                    : 'text-stone-400'
                                }`}
                              >
                                Bắt tay tạm thời
                              </span>
                            </div>
                            <div className="font-mono-num text-[10px] text-stone-400 truncate">
                              {chaosHandshakeMeta.active ? (
                                <span className="text-rose-200/90">
                                  Xóa xung khắc · -50% cái giá · Sao Wildcard
                                </span>
                              ) : (
                                <span>
                                  Tộc hệ ẩn · Tiến độ {chaosHandshakeMeta.progress}/{chaosHandshakeMeta.target} Thần
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`font-mono-num text-[10px] font-bold shrink-0 ${
                            chaosHandshakeMeta.active
                              ? 'rounded border border-amber-300/80 bg-gradient-to-r from-amber-500/35 to-rose-700/45 px-1.5 py-0.5 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.35)]'
                              : 'text-stone-400'
                          }`}
                        >
                          {chaosHandshakeMeta.active
                            ? 'ACTIVE ★'
                            : `${chaosHandshakeMeta.progress}/${chaosHandshakeMeta.target}`}
                        </span>
                      </div>

                      {!chaosHandshakeMeta.active && (
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-black/60"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-pink-500 transition-[width] duration-300"
                            style={{ width: `${chaosHandshakeMeta.pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </HologramAnchor>
                ) : null;

                return (
                  <>
                    {chaosHandshakeMeta.active && chaosHandshakeCard}
                    {visibleTraits.map((item) => {
              const isActive = item.activeTierIndex >= 0;
              const isUnique = Boolean(item.trait.unique);
              const pulseSeq = pulsingTraits[item.trait.id];
              const isPulsing = Boolean(pulseSeq);
              const deity = DEITIES[item.trait.id];
              const deityUnlocked = unlockedDeities.includes(item.trait.id);
              const isDeityEverSummoned = deityUnlocked || awakenedDeitySet.has(item.trait.id);
              const displayDeityName = isDeityEverSummoned ? deity.name : '???';
              const deityQuest = evaluateDeityQuestStatus(item.trait.id, {
                progress: deityProgress,
                activeTraits: stats.activeTraits,
                level,
                augmentCount: augmentIds.length,
                tributePoints,
              });
              const deityPct = Math.min(
                100,
                Math.round((deityQuest.current / Math.max(1, deityQuest.target)) * 100),
              );

              const traitHologram = (
                <div className="space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/25 pb-1.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TraitPixelAvatar
                        traitId={item.trait.id}
                        active={isActive}
                        unique={isUnique}
                        accentHex={item.trait.accentHex}
                        sizeClass="h-8 w-8"
                      />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-white truncate">
                          {item.trait.name}
                        </div>
                        <div className="text-[10px] text-amber-200/85 font-mono-num">
                          Thánh Tích khác tên: {item.rawCount}/{getRequiredUniqueForCapstone(item.trait.id)}
                          {item.deityBonus > 0 ? ` + ${item.deityBonus} Nguyên Thể` : ''}
                          {!isUnique && item.count - item.rawCount - item.deityBonus > 0
                            ? ` + ${item.count - item.rawCount - item.deityBonus} STC/Ngai Vàng/Kho Mật`
                            : ''}
                        </div>
                      </div>
                    </div>
                    <span className="font-pixel text-xs text-amber-300 shrink-0">
                      {item.count}
                      {isUnique ? ' ★' : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start">
                    {/* Left column: Overview, Live Chaos/Faction Status, Signature Skills & Nguyên Thể */}
                    <div className="md:col-span-5 space-y-2 min-w-0">
                      <ReadableTagline text={item.trait.tagline} compact />

                      {(item.trait.id === 'nurgle' ||
                        item.trait.id === 'slaanesh' ||
                        item.trait.id === 'cursed' ||
                        item.trait.id === 'doomsday_dice') && (
                        <div className="rounded border border-fuchsia-400/35 bg-black/45 px-2.5 py-1.5 font-mono-num text-[10px] space-y-1">
                          {stats.chaosUndividedActive && (
                            <div className="text-amber-300 font-bold leading-snug">
                              ★ BẮT TAY TẠM THỜI:
                              <span className="block font-normal text-amber-200/95">
                                • Xóa xung khắc giữa các Thần Hỗn Mang
                                <br />• Giảm 20% cái giá bất lợi (trần Dịch Hạch +135%, Sóng Âm 75% tối đa 3 đội hình)
                                <br />• 3 Ngôi Sao Hỗn Mang giữa thành ô vạn năng
                              </span>
                            </div>
                          )}
                          {!stats.chaosUndividedActive &&
                            ((item.trait.id === 'cursed' || item.trait.id === 'doomsday_dice') &&
                              stats.greatGameRivalries.includes('khorne_tzeentch')) && (
                              <div className="text-rose-300 leading-snug">
                                ⚔ Xung khắc Khorne ↔ Tzeentch: -20% chỉ số Binh Chủng (hóa giải bằng Ngôi Sao Hỗn Mang, Hắc Quân Đoàn hoặc đủ 4 Thần Chaos)
                              </div>
                            )}
                          {!stats.chaosUndividedActive &&
                            ((item.trait.id === 'nurgle' || item.trait.id === 'slaanesh') &&
                              stats.greatGameRivalries.includes('nurgle_slaanesh')) && (
                              <div className="text-rose-300 leading-snug">
                                ⚔ Xung khắc Nurgle ↔ Slaanesh: -20% chỉ số Binh Chủng (hóa giải bằng Ngôi Sao Hỗn Mang, Hắc Quân Đoàn hoặc đủ 4 Thần Chaos)
                              </div>
                            )}
                          {item.trait.id === 'nurgle' && stats.nurgleTier > 0 && (
                            <div className="space-y-1">
                              <div className="grid grid-cols-3 gap-1 text-lime-200 text-center">
                                <div className="rounded bg-lime-950/50 px-1 py-0.5">
                                  Trần: <strong>{stats.nurgleMaxCells}</strong> ô
                                </div>
                                <div className="rounded bg-lime-950/50 px-1 py-0.5">
                                  <strong>+{(stats.nurglePerStackBonus * 100).toFixed(1).replace(/\.0$/, '')}%</strong>/tầng
                                </div>
                                <div className="rounded bg-lime-950/50 px-1 py-0.5">
                                  Hồi <strong>+{stats.nurgleEndRoundHeal}</strong> Sinh Lực
                                </div>
                              </div>
                              {stats.nurglePoisonedHpActive && (
                                <div className="rounded border border-lime-400/50 bg-lime-950/65 px-1.5 py-0.5 text-[9.5px] font-bold text-lime-200 text-center">
                                  ☠ Máu Nhiễm Độc: Tối đa 70 Sinh Lực · Bị thương hồi ≤+{stats.nurglePoisonHealOnHit} Sinh Lực
                                </div>
                              )}
                            </div>
                          )}
                          {item.trait.id === 'slaanesh' && stats.slaaneshTier > 0 && (() => {
                            const curEc = chaosState?.slaaneshEcstasy ?? 0;
                            const maxEc = Math.max(6, stats.slaaneshMaxEcstasy || 6);
                            const isPeak = curEc === 6 || curEc >= 12 || curEc >= maxEc;
                            const segCount = maxEc >= 12 ? 12 : 6;
                            return (
                              <div className="space-y-1">
                                <div className="grid grid-cols-3 gap-1 text-pink-200 text-center">
                                  <div
                                    key={`lr-slaanesh-ec-${curEc}`}
                                    className={`rounded px-1 py-0.5 transition-all ${
                                      isPeak
                                        ? 'bg-gradient-to-r from-pink-900/75 to-amber-900/60 text-amber-100 ring-1 ring-amber-300/70'
                                        : 'bg-pink-950/50'
                                    } ${curEc > 0 ? 'animate-slaanesh-ecstasy-pop' : ''}`}
                                  >
                                    {isPeak ? '★ ' : '♪ '}
                                    <strong>{curEc}/{maxEc}</strong>
                                  </div>
                                  <div className="rounded bg-pink-950/50 px-1 py-0.5">
                                    Sóng: <strong>{Math.round(stats.slaaneshEncoreRatio * 100)}%</strong>
                                  </div>
                                  <div className="rounded bg-pink-950/50 px-1 py-0.5">
                                    Đổi: <strong>{Math.min(3, chaosState?.slaaneshDeadlineRerolls ?? 0)}/3</strong>
                                  </div>
                                </div>
                                {/* Segmented 6 / 12 Ecstasy Crescendo crystal meter */}
                                <div
                                  className="flex items-center gap-[2px] rounded bg-black/45 p-[2px] border border-pink-500/25"
                                  title={`Thanh Hưng Phấn Slaanesh (${curEc}/${maxEc}) — đạt 6 hoặc 12 kích hoạt Hoàn Mỹ!`}
                                >
                                  {Array.from({ length: segCount }).map((_, idx) => {
                                    const filled = idx < curEc;
                                    const isSacredStep = idx === 5 || idx === 11;
                                    const isOverdrive = idx >= 6;
                                    return (
                                      <span
                                        key={idx}
                                        className="h-1.5 flex-1 rounded-[1.5px] transition-all duration-200"
                                        style={{
                                          background: filled
                                            ? isOverdrive || (isPeak && isSacredStep)
                                              ? 'linear-gradient(90deg, #F59E0B, #FEF08A)'
                                              : 'linear-gradient(90deg, #C026D3, #F472B6)'
                                            : isSacredStep
                                              ? 'rgba(253, 224, 71, 0.16)'
                                              : 'rgba(244, 114, 182, 0.12)',
                                          boxShadow: filled
                                            ? isOverdrive || isPeak
                                              ? '0 0 6px rgba(253,224,71,0.85)'
                                              : '0 0 5px rgba(236,72,153,0.8)'
                                            : 'none',
                                        }}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}
                          {item.trait.id === 'cursed' && stats.khorneTier > 0 && (() => {
                            const kStep = (chaosState?.khorneSpinCounter ?? 0) % 8;
                            return (
                              <div className="space-y-0.5 text-red-200 leading-snug">
                                <div className="flex items-center justify-between gap-2">
                                  <span>Chu kỳ Khorne: <strong>{kStep}/8</strong></span>
                                  {kStep === 6 && (
                                    <span className="font-bold text-amber-300">Kế: Cười (-10% Throne, +1 Lượt)</span>
                                  )}
                                  {kStep === 7 && (
                                    <span className="font-bold text-rose-300">Kế: Rìu Đầu Lâu Đỏ (-8 Sinh Lực)!</span>
                                  )}
                                </div>
                                <div className="text-[9.5px] text-rose-300/90">
                                  Cấm Giáp · tối đa +2 Sinh Lực/lượt · Đầu Lâu Đỏ: {stats.khorneRedSkullBaseValue} Throne/ô
                                </div>
                              </div>
                            );
                          })()}
                          {item.trait.id === 'doomsday_dice' && stats.doomsdayDiceTier > 0 && (
                            <div className="flex items-center justify-between gap-2 text-indigo-200">
                              <span>Biến Hóa: <strong>{chaosState?.tzeentchMutations ?? 0}/9</strong></span>
                              <span className="text-indigo-300">Hoán Đổi Warp (1/Đợt)</span>
                            </div>
                          )}
                        </div>
                      )}

                      {item.trait.id === 'orks' && stats.orksTier > 0 && (
                        <div className="rounded border border-lime-400/40 bg-lime-950/35 px-2 py-1.5 font-mono-num text-[10px] text-lime-100 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-yellow-200">
                              ⚡ WAAAGH!: {(chaosState?.orksWaaaghTurnsLeft ?? 0) > 0 ? `BÃO (${chaosState?.orksWaaaghTurnsLeft} lượt)` : `${chaosState?.orksWaaagh ?? 0}/12`}
                            </span>
                            <span className="text-lime-300">
                              DAKKA: {stats.orksDakkaCount} phát (+{Math.round(stats.orksDakkaBonus * 100)}%/tầng)
                            </span>
                          </div>
                          <div className="text-stone-300">
                            Phá Khóa Trùm: {Math.round(stats.orksLockBreakChance * 100)}% · Kẹt Nòng: {Math.round(stats.orksMisfireChance * 100)}% · Bão: ×{stats.orksWaaaghMult.toFixed(2)} ({stats.orksWaaaghDuration} lượt)
                          </div>
                        </div>
                      )}

                      {item.trait.id === 'tyranids' && stats.tyranidsTier > 0 && (
                        <div className="rounded border border-fuchsia-400/40 bg-fuchsia-950/35 px-2.5 py-1.5 font-mono-num text-[10px] text-fuchsia-100 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-fuchsia-200">
                              🧬 Sinh Khối: {chaosState?.tyranidsBiomass ?? 0} (tốc độ ×{stats.tyranidsBiomassSpeedMult.toFixed(2)})
                            </span>
                            <span className="text-amber-300 font-bold">
                              Đột Biến {stats.tyranidsAdaptationLevel}/4
                            </span>
                          </div>
                          <div className="space-y-0.5 text-[9.5px] leading-snug">
                            <div className={stats.tyranidsAdaptationLevel >= 1 ? 'text-emerald-300' : 'text-stone-400'}>
                              {stats.tyranidsAdaptationLevel >= 1 ? '✓' : '○'} <strong>80</strong> · Nhân Bản: chép biểu tượng nhiều nhất sang {stats.tyranidsCloneCount} ô yếu ({Math.round(stats.tyranidsCloneChance * 100)}%)
                            </div>
                            <div className={stats.tyranidsAdaptationLevel >= 2 ? 'text-emerald-300' : 'text-stone-400'}>
                              {stats.tyranidsAdaptationLevel >= 2 ? '✓' : '○'} <strong>240</strong> · Bóng Tối Warp: giảm 35% hiệu ứng Trùm &amp; -15% Ngôi Sao Hỗn Mang
                            </div>
                            <div className={stats.tyranidsAdaptationLevel >= 3 ? 'text-emerald-300' : 'text-stone-400'}>
                              {stats.tyranidsAdaptationLevel >= 3 ? '✓' : '○'} <strong>480</strong> · Giáp Vỏ Sống: hồi +4 Sinh Lực &amp; tạo +4 Giáp mỗi Chiến Dịch
                            </div>
                            <div className={stats.tyranidsAdaptationLevel >= 4 ? 'text-amber-300' : 'text-stone-400'}>
                              {stats.tyranidsAdaptationLevel >= 4 ? '✓' : '○'} <strong>800</strong> · Tiến Hóa Đỉnh Cao: ×{stats.tyranidsApexMult.toFixed(2)} thưởng cuối + cộng thêm hệ số mỗi 100 Sinh Khối vượt mốc
                            </div>
                          </div>
                        </div>
                      )}

                      {item.trait.id === 'knights' && stats.knightsTier > 0 && (
                        <div className="rounded border border-amber-400/45 bg-amber-950/40 px-2 py-1.5 font-mono-num text-[10px] text-amber-100 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-200">
                              ⚔ Chu kỳ giáng lâm:{' '}
                              {stats.knightsInterval <= 1
                                ? 'Mỗi lượt (100%)'
                                : `${(chaosState?.knightSpinCounter ?? 0) % stats.knightsInterval}/${stats.knightsInterval} lượt`}
                            </span>
                            <span className="font-bold text-sky-300">
                              Cộng Hưởng: +{Math.round(stats.knightsPatternBonus * 100)}%
                            </span>
                          </div>
                          <div className="text-[9px] text-stone-300 leading-snug">
                            {stats.knightsCanCrush666
                              ? '✓ Đè nát 3 Ngôi Sao'
                              : '○ Chưa đè 3 Ngôi Sao (mốc 6+ / Canis Rex)'}
                            {stats.knightsRelicOnly ? ' · Chỉ Thánh Vật' : ''}
                            {stats.knightsOddSpinChance > 0 && stats.knightsInterval > 1
                              ? ` · +${Math.round(stats.knightsOddSpinChance * 100)}% lượt lẻ`
                              : ''}
                            {stats.knightsImperatorAura ? ' · Hào Quang Kề Cạnh' : ''}
                          </div>
                        </div>
                      )}

                      {item.trait.id === 'deathwatch' && deathwatchState && (
                        <div className="rounded border border-slate-400/45 bg-slate-950/60 px-2 py-1.5 font-mono-num text-[10px] text-slate-100 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-200">
                              ⚔ Thánh Lệnh: {deathwatchState.completedCount} xong (III–IV: {deathwatchState.completedHighTierCount})
                            </span>
                            <span className="font-bold text-amber-300">
                              ×{stats.deathwatchPermMult.toFixed(2)}
                            </span>
                          </div>
                          <div className="text-[9.5px] text-amber-200 leading-snug">
                            Vĩnh viễn:{' '}
                            {(() => {
                              const p = deathwatchState.permBonuses;
                              const m = stats.deathwatchPermMult || 1;
                              const parts: string[] = [];
                              if (p.symMult > 0) parts.push(`+${(p.symMult * m).toFixed(2)}× Ký hiệu`);
                              if (p.patMult > 0) parts.push(`+${(p.patMult * m).toFixed(2)}× Đội hình`);
                              if (p.luck > 0) parts.push(`+${Math.round(p.luck * m)} Phúc Đức`);
                              if (p.finalMultBonus > 0) parts.push(`+${Math.round(p.finalMultBonus * m * 100)}% cuối`);
                              if (p.bigPatternFlat > 0) parts.push(`+${(p.bigPatternFlat * m).toFixed(1)} Đại Trận`);
                              if (p.maxHp > 0) parts.push(`+${p.maxHp} Sinh Lực`);
                              if (p.shieldPerDeadline > 0) parts.push(`+${p.shieldPerDeadline} Giáp/Chiến Dịch`);
                              if (p.extraSlots > 0) parts.push(`+${p.extraSlots} Ô`);
                              if (p.extraSpins > 0) parts.push(`+${p.extraSpins} Lượt`);
                              if (p.extraRedCharges > 0) parts.push(`+${p.extraRedCharges} Năng lượng Khai Hỏa`);
                              return parts.length > 0 ? parts.join(' · ') : 'Chưa tích lũy';
                            })()}
                          </div>
                          <div className="text-[9px] text-stone-300">
                            {stats.deathwatchPenaltyImmunity
                              ? '✓ Miễn 100% phạt thất bại'
                              : `Giảm phạt: -${stats.deathwatchPenaltyReduction} Sinh Lực`}
                            {stats.deathwatchTempFinalBonus > 0
                              ? ` · Thưởng tạm Chiến Dịch này: +${Math.round(stats.deathwatchTempFinalBonus * 100)}%`
                              : ''}
                          </div>
                        </div>
                      )}

                      {item.trait.id === 'aegis' && (
                        <div className="rounded border border-amber-400/35 bg-amber-950/35 px-2 py-1.5 font-mono-num text-[10px] text-amber-100 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span>Sinh Lực: {stats.effectiveHp}/{stats.maxHp}</span>
                            <span className="text-amber-300 font-bold">Giáp: {stats.currentShield}/{stats.maxShield}</span>
                          </div>
                          <div className="text-emerald-300">
                            Cộng từ Sinh Lực &amp; Giáp: +{stats.aegisCurrentHpBonusSym.toFixed(2)}× Ký hiệu · +{stats.aegisCurrentHpBonusPat.toFixed(2)}× Đội hình
                          </div>
                          {stats.maxHp > 0 && stats.effectiveHp / stats.maxHp <= 0.5 && (
                            <div className="text-amber-300">
                              Sinh Lực ≤ 50%: giảm 50% chỉ số (chống cộng dồn 2 đầu với Blood Angels)
                            </div>
                          )}
                          {(stats.shieldPerDeadline > 0 || stats.shieldPerRound > 0) && (
                            <div className="text-amber-200">
                              Tạo Giáp: +{stats.shieldPerDeadline}/Chiến Dịch · +{stats.shieldPerRound}/Đợt
                            </div>
                          )}
                        </div>
                      )}

                      {item.trait.id === 'bloodfury' && (
                        <div className="rounded border border-red-500/40 bg-red-950/45 px-2 py-1.5 font-mono-num text-[10px] text-red-100 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span>Sinh Lực đã mất: <strong className="text-red-300">{stats.missingHp} Sinh Lực</strong></span>
                            <span>({stats.effectiveHp}/{stats.maxHp})</span>
                          </div>
                          <div className="text-amber-300">
                            Blood Angels: +{stats.bloodfuryMissingHpBonusSym.toFixed(2)}× Ký hiệu · +{stats.bloodfuryMissingHpBonusPat.toFixed(2)}× Đội hình
                          </div>
                          {stats.hpCostDiscount > 0 && (
                            <div className="text-red-200">
                              Giảm giá Sinh Lực Kho Quân Nhu: -{Math.round(stats.hpCostDiscount * 100)}%
                            </div>
                          )}
                        </div>
                      )}

                      {item.trait.id === 'four_horsemen' && (
                        <div className="rounded border border-stone-400/40 bg-stone-900/70 px-2 py-1.5 font-mono-num text-[10px] text-stone-100 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-red-300">
                              {stats.fourHorsemenActive ? 'CHẾ ĐỘ KHÓA CHỮ L: BẬT' : 'CHƯA KÍCH HOẠT'}
                            </span>
                            <span className="text-stone-300">
                              Nguyên Thể +1 mốc
                            </span>
                          </div>
                          <div className="text-amber-300">
                            L-3: ×{stats.patternValues.l_corner.toFixed(1)} · L-4: ×{stats.patternValues.l_small.toFixed(1)} · L-5: ×{stats.patternValues.l_grand.toFixed(1)}
                          </div>
                          <div className="text-stone-300">
                            {stats.fourHorsemenActive
                              ? 'Chỉ tính tiền 3 đội hình Chữ L · 14 đội hình thường bị vô hiệu hóa'
                              : 'Kích (1) sẽ bật Chữ L và vô hiệu hóa toàn bộ đội hình thường'}
                          </div>
                        </div>
                      )}

                      {item.trait.id === 'clockwork' && stats.clockworkRedButtonBonus > 0 && (
                        <div className="rounded border border-amber-400/40 bg-amber-950/40 px-2 py-1.5 font-mono-num text-[10px] text-amber-100 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span>Nút Khai Hỏa Cơ Giáo:</span>
                            <span className="font-bold text-amber-300">
                              +{Math.round(stats.clockworkRedButtonBonus * 100)}%/lần bấm
                            </span>
                          </div>
                          {stats.clockworkActiveRedButtonMult > 1.001 && (
                            <div className="text-emerald-300 font-bold">
                              Đang kích hoạt Đợt này: ×{stats.clockworkActiveRedButtonMult.toFixed(2)} thưởng cuối
                            </div>
                          )}
                        </div>
                      )}

                      {item.trait.id === 'beast_tamer' && beastState?.beastId && (
                        <div className="rounded border border-emerald-500/45 bg-emerald-950/40 px-2 py-1.5 font-mono-num text-[10px] text-emerald-100 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-emerald-300">
                              {getBeastDisplayName(beastState)}
                            </span>
                            <span className="text-amber-300">
                              Cấp {beastState.level}/
                              {stats.beastDeityUncapped
                                ? BEAST_DEITY_MAX_LEVEL
                                : BEAST_MAX_BASE_LEVEL}
                            </span>
                          </div>
                          <div className="text-stone-200">
                            XP:{' '}
                            {beastState.level >= BEAST_DEITY_MAX_LEVEL
                              ? `MAX (Đỉnh Cấp ${BEAST_DEITY_MAX_LEVEL})`
                              : beastState.level >= BEAST_MAX_BASE_LEVEL && !stats.beastDeityUncapped
                                ? 'MAX (Triệu hồi Nguyên Thể để phá trần)'
                                : `${beastState.xp}/${BEAST_XP_PER_LEVEL}`}{' '}
                            · Đã nạp: {beastState.totalEaten} ô{' '}
                            <span className="text-stone-400">
                              (tích lũy {Math.min(stats.beastMaxEatStacks, beastState.eatStatStacks)}/{stats.beastMaxEatStacks})
                            </span>
                          </div>
                          <div className="text-emerald-200">
                            Đang cộng: <strong className="text-amber-300">+{stats.beastBonusSymMult.toFixed(2)}× Ký hiệu</strong> ·{' '}
                            <strong className="text-sky-300">+{stats.beastBonusPatMult.toFixed(2)}× Đội hình</strong> ·{' '}
                            <strong className="text-emerald-300">+{stats.beastBonusLuck} Phúc Đức</strong>
                          </div>
                          <div className="text-amber-200/95 text-[9.5px]">
                            Nhả Throne khi nạp: {Number((stats.beastSpitPercent * 100).toFixed(1))}% giá trị ô × {(stats.beastSpitLevelMult * stats.beastSpitCoinsMult).toFixed(2)}×
                          </div>
                          <div className="text-stone-300 text-[9.5px]">
                            Tăng trưởng: +{stats.beastPerEatSymScale.toFixed(3)}× Ký hiệu, +{stats.beastPerEatPatScale.toFixed(3)}× Đội hình/ô · +
                            {stats.beastPerLvSymScale.toFixed(2)}× Ký hiệu, +{stats.beastPerLvPatScale.toFixed(2)}× Đội hình, +
                            {stats.beastPerLvLuckScale} Phúc Đức/cấp
                          </div>
                          {beastState.permanentCloverBonus > 0 && (
                            <div className="text-emerald-300">
                              Seraphim: +{beastState.permanentCloverBonus} giá trị gốc Cơ Giáo
                            </div>
                          )}
                          {beastState.dragonForm === 'water' && (
                            <div className="text-sky-300">
                              Lò Tụ Plasma: {formatMoney(beastState.tidalPool)}Φ · {beastState.tidalStacks} tầng (×
                              {getTidalReleaseMultiplier(beastState.tidalStacks).toFixed(2)})
                            </div>
                          )}
                          {stats.beastOvercapLevels > 0 && (
                            <div className="text-amber-300">
                              Vulkan Phá Trần (+{stats.beastOvercapLevels} cấp): ×
                              {stats.beastOvercapFinalMult.toFixed(2)} thưởng cuối
                            </div>
                          )}
                        </div>
                      )}

                      {item.trait.signatureSkills && item.trait.signatureSkills.length > 0 && (
                        <div className="space-y-1.5">
                          {item.trait.signatureSkills.map((skill) => {
                            const unlocked = item.activeBreakpoint >= skill.unlockCount;
                            return (
                              <div
                                key={`${item.trait.id}-${skill.unlockCount}-${skill.name}`}
                                className={`rounded-md border px-2.5 py-1.5 space-y-1 ${
                                  unlocked
                                    ? 'border-amber-400/55 bg-amber-950/35 text-amber-50'
                                    : 'border-white/10 bg-black/25 text-slate-400'
                                }`}
                              >
                                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                  <span
                                    className={`font-mono-num text-[10px] font-bold uppercase ${
                                      unlocked ? 'text-amber-300' : 'text-slate-500'
                                    }`}
                                  >
                                    {unlocked
                                      ? `Đã mở · Mốc (${skill.unlockCount})+`
                                      : `Mở khóa từ mốc (${skill.unlockCount})+`}
                                  </span>
                                  <span className="text-slate-600">·</span>
                                  <span className={`text-[11px] font-bold ${unlocked ? 'text-amber-100' : 'text-slate-300'}`}>
                                    {skill.name}
                                  </span>
                                </div>
                                <ReadableDescription
                                  text={skill.description}
                                  compact
                                  className={unlocked ? 'text-stone-200' : 'text-slate-400'}
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Representative Deity & Ultra-Hard Quest Progress */}
                      <div
                        className={`rounded-lg border p-2 space-y-1 ${
                          deityUnlocked
                            ? 'border-amber-400/55 bg-amber-950/35'
                            : 'border-white/12 bg-black/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1 font-display text-[11px] font-bold"
                            style={{ color: deity.accentHex }}
                          >
                            <Crown className="h-3 w-3 shrink-0" />
                            <span>Nguyên Thể: {displayDeityName}</span>
                          </span>
                          <span
                            className={`font-mono-num text-[10px] font-bold shrink-0 ${
                              deityUnlocked
                                ? 'text-emerald-300'
                                : unlockedDeities.length >= 1
                                  ? 'text-stone-400'
                                  : 'text-amber-300'
                            }`}
                          >
                            {deityUnlocked
                              ? (deity.traitBonus ?? 2) > 0
                                ? `GIÁNG LÂM (+${deity.traitBonus ?? 2})`
                                : 'GIÁNG LÂM (PHÁ TRẦN)'
                              : unlockedDeities.length >= 1
                                ? 'ĐÃ KHÓA (1/1)'
                                : `${Math.min(deityQuest.current, deityQuest.target)}/${deityQuest.target}`}
                          </span>
                        </div>
                        {deityUnlocked ? (
                          <div className="space-y-0.5 text-[10.5px] leading-relaxed text-amber-100/95">
                            <div className="font-bold text-amber-200">{deity.powerName}:</div>
                            <ReadableDescription text={deity.powerSummary} compact className="text-[10.5px]" />
                          </div>
                        ) : unlockedDeities.length >= 1 ? (
                          <div className="space-y-0.5 text-[10px] leading-snug text-stone-400">
                            {!isDeityEverSummoned && (
                              <p className="text-stone-300">
                                Quyền năng: <strong className="font-mono-num text-amber-300">?</strong> (Chưa từng triệu hồi)
                              </p>
                            )}
                            <p>
                              Ván này đã triệu hồi {DEITIES[unlockedDeities[0]].name} (tối đa 1 vị/ván).
                            </p>
                          </div>
                        ) : (
                          <>
                            <ReadableDescription text={deity.questDescription} compact className="text-[10.5px] text-stone-300" />
                            {item.trait.id === 'deathwatch' && (
                              <div className="font-mono-num text-[10px] text-amber-200/90">
                                Tiến độ Bậc III/IV: <strong>{deityProgress.deathwatchHighTierDone}/3</strong>
                              </div>
                            )}
                            {!isDeityEverSummoned && (
                              <p className="text-[10px] italic text-stone-400">
                                Quyền năng: <strong className="not-italic font-mono-num text-amber-300">?</strong> (Triệu hồi lần đầu để mở khóa)
                              </p>
                            )}
                            <div className="h-1 w-full rounded-full bg-black/60 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${deityPct}%`,
                                  backgroundColor: deity.accentHex,
                                }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Right column: Breakpoints */}
                    <div className="md:col-span-7 space-y-1 min-w-0">
                      {item.trait.breakpoints.map((bp, idx) => {
                        const reached = item.activeTierIndex >= idx;
                        const currentTier = item.activeTierIndex === idx;
                        const isCapstone = Boolean(bp.capstone);
                        return (
                          <div
                            key={bp.count}
                            className={`rounded-md px-2 py-1 border ${
                              isCapstone
                                ? currentTier
                                  ? 'border-amber-300/75 bg-amber-950/55 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                                  : 'border-amber-400/25 bg-amber-950/15 text-amber-200/70'
                                : currentTier
                                  ? 'border-emerald-400/50 bg-emerald-950/45 text-emerald-100'
                                  : reached
                                    ? 'border-cyan-400/25 bg-black/35 text-slate-200'
                                    : 'border-white/5 bg-black/20 text-slate-400'
                            }`}
                          >
                            <div className="flex items-start gap-1.5">
                              <span
                                className={`tabular-nums text-[10.5px] font-bold shrink-0 leading-[1.32] ${
                                  isCapstone
                                    ? currentTier
                                      ? 'text-amber-300'
                                      : 'text-amber-400/80'
                                    : currentTier
                                      ? 'min-w-[20px] text-emerald-300'
                                      : reached
                                        ? 'min-w-[20px] text-amber-300'
                                        : 'min-w-[20px] text-slate-500'
                                }`}
                              >
                                {isCapstone ? `★(${bp.count})` : `(${bp.count})`}
                              </span>
                              <div className="min-w-0 flex-1">
                                <ReadableBreakpointSummary
                                  text={maskDeityNamesInText(bp.summary, awakenedDeitySet)}
                                  compact
                                  capstone={isCapstone}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );

              return (
                <HologramAnchor
                  key={item.trait.id}
                  placement="right"
                  tone={isUnique && isActive ? 'amber' : 'cyan'}
                  widthClass="w-[min(92vw,660px)]"
                  maxWidthClass="max-w-[min(94vw,680px)]"
                  interactive
                  content={traitHologram}
                >
                  <div
                    data-trait-id={item.trait.id}
                    data-trait-pulsing={isPulsing ? 'true' : 'false'}
                    style={
                      isPulsing
                        ? {
                            borderColor: item.trait.accentHex,
                            boxShadow: `0 0 26px ${item.trait.accentHex}AA, inset 0 0 16px ${item.trait.accentHex}44`,
                          }
                        : undefined
                    }
                    className={`relative overflow-hidden rounded-lg border transition-all duration-300 px-2.5 py-2 cursor-help ${
                      isPulsing ? 'animate-trait-card-activate z-20 ' : ''
                    }${
                      deityUnlocked
                        ? 'border-amber-400/75 bg-gradient-to-r from-amber-500/20 via-[#1E1610] to-[#17120E] shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                        : pinnedDeityId === item.trait.id && unlockedDeities.length === 0
                          ? 'border-amber-300/70 bg-gradient-to-r from-amber-500/12 to-[#1C1611]'
                          : isUnique && isActive
                            ? 'border-amber-400/65 bg-gradient-to-r from-amber-500/18 to-[#17120E]'
                            : isActive
                              ? 'border-amber-500/35 bg-[#1B1510] hover:border-amber-400/70'
                              : 'border-stone-800 bg-[#120E0B] opacity-80 hover:opacity-100 hover:border-stone-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          key={pulseSeq ?? 0}
                          className={`relative shrink-0 rounded-lg ${isPulsing ? 'animate-trait-icon-jump' : ''}`}
                          style={
                            isPulsing
                              ? {
                                  boxShadow: `0 0 16px ${item.trait.accentHex}`,
                                }
                              : undefined
                          }
                        >
                          {isPulsing && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1 rounded-lg opacity-65"
                              style={{ backgroundColor: item.trait.accentHex }}
                            />
                          )}
                          <div className="relative z-10">
                            <TraitPixelAvatar
                              traitId={item.trait.id}
                              active={isActive}
                              unique={isUnique}
                              accentHex={item.trait.accentHex}
                              sizeClass="h-7 w-7"
                            />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {deityUnlocked && (
                              <Crown
                                className="h-3 w-3 shrink-0"
                                style={{ color: deity.accentHex }}
                              />
                            )}
                            {!deityUnlocked &&
                              unlockedDeities.length === 0 &&
                              deityPct >= 80 && (
                                <span
                                  title={`Nghi thức Nguyên Thể ${isDeityEverSummoned ? deity.name : `??? (Binh Chủng ${item.trait.name})`} đã đạt ${deityPct}%`}
                                  className="inline-flex shrink-0 animate-pulse"
                                >
                                  <Crown className="h-3.5 w-3.5 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
                                </span>
                              )}
                            <span
                              className={`truncate text-xs font-semibold ${
                                deityUnlocked || (isUnique && isActive)
                                  ? 'text-amber-200'
                                  : isActive
                                    ? 'text-cyan-50'
                                    : 'text-slate-400'
                              }`}
                            >
                              {item.trait.name}
                            </span>
                            <span
                              className={`font-mono-num text-xs font-bold ${
                                isActive ? 'text-amber-300' : 'text-slate-500'
                              }`}
                            >
                              {item.count}
                            </span>
                            {item.deityBonus > 0 ? (
                              <span
                                className="font-mono-num text-[10px] font-bold"
                                style={{ color: deity.accentHex }}
                              >
                                (+{item.deityBonus} Nguyên Thể)
                              </span>
                            ) : (
                              !isUnique &&
                              item.count > item.rawCount && (
                                <span className="font-mono-num text-[10px] font-semibold text-cyan-300">
                                  (+{item.count - item.rawCount})
                                </span>
                              )
                            )}
                          </div>
                          <div className="font-mono-num text-[10px] text-slate-500 flex flex-wrap items-center">
                            {isUnique && (
                              <span className="text-amber-300 font-sans font-semibold mr-1.5">
                                Độc Nhất
                              </span>
                            )}
                            {item.trait.breakpoints.map((bp, idx) => (
                              <React.Fragment key={bp.count}>
                                {idx > 0 && <span className="mx-1">/</span>}
                                <span
                                  className={
                                    bp.capstone
                                      ? item.activeTierIndex === idx
                                        ? 'font-bold text-amber-300'
                                        : 'text-amber-400/60'
                                      : item.activeTierIndex === idx
                                        ? 'font-bold text-emerald-300'
                                        : ''
                                  }
                                >
                                  {bp.count}
                                  {bp.capstone ? '★' : ''}
                                </span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {onTogglePinShopTrait && (() => {
                          const isShopPinned = pinnedShopTraits.includes(item.trait.id);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePinShopTrait(item.trait.id);
                              }}
                              title={
                                isShopPinned
                                  ? `Bỏ đánh dấu ${item.trait.name} trong Kho Quân Nhu`
                                  : `Đánh dấu ${item.trait.name} để làm nổi bật Thánh Tích trong Kho Quân Nhu`
                              }
                              aria-label={`Đánh dấu ${item.trait.name} trong Kho Quân Nhu`}
                              className={`flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer ${
                                isShopPinned
                                  ? 'border-cyan-300/85 bg-cyan-500/25 text-cyan-200'
                                  : 'border-stone-700/70 bg-[#180C08] text-stone-500 hover:border-cyan-400/50 hover:text-cyan-300'
                              }`}
                            >
                              <Target className="h-2.5 w-2.5" />
                            </button>
                          );
                        })()}
                        {/* Target Deity Pin/Lock button to prevent accidentally summoning the wrong God */}
                        {unlockedDeities.length === 0 && onTogglePinDeity && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePinDeity(item.trait.id);
                            }}
                            title={
                              pinnedDeityId === item.trait.id
                                ? `Đang ghim Nguyên Thể ${isDeityEverSummoned ? deity.name : `??? (Binh Chủng ${item.trait.name})`} — Bấm để bỏ ghim`
                                : `Ghim Nguyên Thể ${isDeityEverSummoned ? deity.name : `??? (Binh Chủng ${item.trait.name})`} (chỉ hiệu triệu Nguyên Thể này)`
                            }
                            aria-label={`Ghim Nguyên Thể ${isDeityEverSummoned ? deity.name : `??? (${item.trait.name})`}`}
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer ${
                              pinnedDeityId === item.trait.id
                                ? 'border-amber-300/80 bg-amber-500/25 text-amber-200'
                                : 'border-stone-700/70 bg-[#180C08] text-stone-500 hover:border-amber-400/50 hover:text-amber-300'
                            }`}
                          >
                            <Pin className="h-2.5 w-2.5" />
                          </button>
                        )}
                        {(() => {
                          const isCapstoneActive =
                            item.activeTierIndex === item.trait.breakpoints.length - 1 &&
                            Boolean(item.trait.breakpoints[item.activeTierIndex]?.capstone);
                          return (
                            <span
                              className={`font-mono-num text-[10px] font-bold shrink-0 ${
                                isCapstoneActive
                                  ? 'text-amber-300'
                                  : isActive
                                    ? 'text-emerald-300'
                                    : 'text-slate-600'
                              }`}
                            >
                              {isCapstoneActive ? 'MAX ★' : isActive ? 'ACTIVE' : '—'}
                            </span>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Ultra-slim 2px Deity Quest Progress Bar along bottom edge */}
                    {!deityUnlocked &&
                      unlockedDeities.length === 0 &&
                      deityQuest.current > 0 && (
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-black/50"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full transition-[width] duration-300 ${
                              deityPct >= 80 ? 'animate-pulse' : ''
                            }`}
                            style={{
                              width: `${deityPct}%`,
                              backgroundColor:
                                deityPct >= 80 ? '#FBBF24' : deity.accentHex,
                            }}
                          />
                        </div>
                      )}
                  </div>
                </HologramAnchor>
              );
            })}
                    {!chaosHandshakeMeta.active && chaosHandshakeCard}
                  </>
                );
              })()}
            </>
          )}
        </div>
      </section>

      {/* ── Active Augments (STC Constructs) ── */}
      <section className="frame-stc-vault relative p-3">
        <StcVaultFrame />
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xs font-bold text-amber-100 tracking-wide">
            Cổ Vật STC ({augmentIds.length})
          </h2>
          <span className="font-mono-num text-[10px] text-stone-500">CD 2·5·8·12…</span>
        </div>

        {augmentIds.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-stone-700/80 bg-[#100C09] px-3 py-2 text-[11px] text-stone-400">
            <Cpu className="h-4 w-4 shrink-0 text-amber-500/70" />
            <span>Vượt Chiến Dịch 2 để khai quật Cổ Vật STC đầu tiên.</span>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[124px] overflow-y-auto vault-scroll pr-1">
            {augmentIds.map((id) => {
              const aug = AUGMENT_MAP[id];
              if (!aug) return null;
              const tierMeta = AUGMENT_TIER_META[aug.tier];
              const bioUpgrade = biologisUpgradedAugments.find((b) => b.augmentId === id);
              const holoTone =
                bioUpgrade
                  ? 'magenta'
                  : aug.tier === 'prismatic'
                    ? 'magenta'
                    : aug.tier === 'gold'
                      ? 'amber'
                      : 'cyan';

              return (
                <HologramAnchor
                  key={id}
                  placement="right"
                  tone={holoTone}
                  widthClass="w-72"
                  content={
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <AugmentCoreIcon tier={aug.tier} className="h-5 w-5 shrink-0" />
                          <span className="font-display font-bold text-white truncate">
                            {aug.name}
                          </span>
                        </div>
                        <span
                          className="text-[10px] font-bold uppercase shrink-0"
                          style={{ color: tierMeta.colorHex }}
                        >
                          {tierMeta.label}
                        </span>
                      </div>
                      <ReadableDescription text={aug.description} compact className="text-stone-200" />
                      <div className="rounded bg-black/40 px-2.5 py-1.5 text-[10px] font-mono-num text-amber-200 border border-white/10">
                        <ReadableDetailChips text={aug.detail} />
                      </div>
                      {bioUpgrade && (
                        <div className="rounded bg-purple-950/90 px-2 py-1 text-[10px] font-mono-num font-bold text-fuchsia-200 border border-fuchsia-400/60">
                          🧬 STC Nâng Cấp: {bioUpgrade.label}
                        </div>
                      )}
                    </div>
                  }
                >
                  <div
                    className={`rounded-lg border px-2.5 py-1.5 transition-colors hover:bg-[#241B14] cursor-help ${
                      bioUpgrade
                        ? 'border-fuchsia-400/70 bg-gradient-to-r from-[#24142B] to-[#1A1410]'
                        : `${tierMeta.borderClass} bg-[#1A1410]`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-xs font-semibold">
                      <div className="flex items-center gap-2 min-w-0">
                        <AugmentCoreIcon tier={aug.tier} className="h-4 w-4 shrink-0" />
                        <span className="truncate text-stone-100">{aug.name}</span>
                        {bioUpgrade && (
                          <span className="shrink-0 rounded bg-fuchsia-600/35 border border-fuchsia-300/70 px-1 py-px font-mono text-[8.5px] font-black text-amber-200">
                            ★NC
                          </span>
                        )}
                      </div>
                      <span
                        className="text-[9px] font-bold uppercase shrink-0"
                        style={{ color: tierMeta.colorHex }}
                      >
                        {tierMeta.label}
                      </span>
                    </div>
                  </div>
                </HologramAnchor>
              );
            })}
          </div>
        )}
      </section>
    </aside>
  );
});
LeftRail.displayName = 'LeftRail';
