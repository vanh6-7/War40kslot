import React, { useEffect, useRef, useState } from 'react';
import { BLACK_MARKET_ITEMS, TRIBUTE_TIERS } from '../data/charms';
import { TRAIT_LIST, TRAITS } from '../data/traits';
import { audioEngine } from '../engine/audio';
import { formatMoney } from '../engine/slotEngine';
import {
  ActiveTraitState,
  BlackMarketBuffs,
  ContrabandWeaponState,
  DragonEvolution,
  TraitId,
} from '../types/game';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { TributeChestIcon } from './SymbolIcons';
import {
  Anchor,
  Gift,
  Lock,
  Sparkles,
  X,
  Check,
  Flame,
  Crosshair,
  Skull,
  ShieldCheck,
  Waves,
  Snowflake,
} from 'lucide-react';

export interface TributeCashoutPreview {
  tierIndex: number;
  tierLabel: string;
  tierPoints: number;
  coins: number;
  tickets: number;
  surplusTickets: number;
  xp: number;
  permSymMult: number;
  permPatMult: number;
  grantsSlot: boolean;
  grantsFreeRarity: 'epic' | 'legendary' | null;
  extraNote: string;
}

const TRIBUTE_COIN_PCTS = [0.05, 0.07, 0.09, 0.11, 0.13, 0.15, 0.17, 0.2];
const TRIBUTE_BASE_TICKETS = [1, 2, 2, 3, 3, 4, 5, 7];
const TRIBUTE_XP_REWARDS = [2, 3, 5, 8, 11, 15, 20, 26];
const TRIBUTE_PERM_SYM = [0, 0, 0.05, 0.08, 0.12, 0.18, 0.24, 0.32];
const TRIBUTE_PERM_PAT = [0, 0, 0, 0.06, 0.1, 0.14, 0.18, 0.26];

export function getHighestUnlockedTributeIndex(tributePoints: number): number {
  let idx = -1;
  for (let i = 0; i < TRIBUTE_TIERS.length; i++) {
    if (tributePoints >= TRIBUTE_TIERS[i].points) idx = i;
  }
  return idx;
}

export function getTributeAllInPreview(
  tributePoints: number,
  deadlineDebt: number,
  overrideTierIdx?: number
): TributeCashoutPreview | null {
  const tierIndex =
    overrideTierIdx !== undefined
      ? overrideTierIdx
      : getHighestUnlockedTributeIndex(tributePoints);
  if (tierIndex < 0 || tierIndex >= TRIBUTE_TIERS.length) return null;

  const tier = TRIBUTE_TIERS[tierIndex];
  const surplusPts = Math.max(0, tributePoints - tier.points);
  const surplusTickets =
    overrideTierIdx !== undefined ? 0 : Math.min(4, Math.floor(surplusPts / 50));
  const coins = Math.max(8, Math.round(deadlineDebt * TRIBUTE_COIN_PCTS[tierIndex]));
  const tickets = TRIBUTE_BASE_TICKETS[tierIndex] + surplusTickets;
  const xp = TRIBUTE_XP_REWARDS[tierIndex];
  const permSymMult = TRIBUTE_PERM_SYM[tierIndex];
  const permPatMult = TRIBUTE_PERM_PAT[tierIndex];
  const grantsSlot = tierIndex === 7;
  const grantsFreeRarity =
    tierIndex === 7 ? 'legendary' : tierIndex === 5 ? 'epic' : null;

  const parts: string[] = [];
  if (permSymMult > 0) parts.push(`+${permSymMult.toFixed(2)}× Biểu tượng`);
  if (permPatMult > 0) parts.push(`+${permPatMult.toFixed(2)}× Đội hình`);
  if (grantsSlot) parts.push('+1 Ô Thánh Tích (tối đa +1)');
  if (grantsFreeRarity === 'epic') parts.push('Tặng 1 Thánh Tích Thánh Chế');
  if (grantsFreeRarity === 'legendary') parts.push('Tặng 1 Thánh Tích Hoàng Kim');

  return {
    tierIndex,
    tierLabel: tier.label,
    tierPoints: tier.points,
    coins,
    tickets,
    surplusTickets,
    xp,
    permSymMult,
    permPatMult,
    grantsSlot,
    grantsFreeRarity,
    extraNote: parts.length > 0 ? parts.join(' · ') : 'Quỹ quân nhu Throne + Lệnh Ấn + XP',
  };
}

interface TributeModalProps {
  tributePoints: number;
  tributeTier: number; // 0, 1 (2), 2 (4), 3 (6)
  tributeStreak: number;
  tributeStreakBonusRate: number;
  tributeHoardSymBonus: number;
  tributeHoardPatBonus: number;
  tributeHoardMax: number;
  tributeHoardLuckBonus: number;
  deadlineDebt: number;
  usedSlots: number;
  maxSlots: number;
  claimedThisDeadline: boolean;
  disabled: boolean;
  onCashoutAllIn: () => void;
  onOpeningChange?: (opening: boolean) => void;
  onClose: () => void;
}

export const TributeModal: React.FC<TributeModalProps> = ({
  tributePoints,
  tributeTier,
  tributeStreak,
  tributeStreakBonusRate,
  tributeHoardSymBonus,
  tributeHoardPatBonus,
  tributeHoardMax,
  tributeHoardLuckBonus,
  deadlineDebt,
  usedSlots,
  maxSlots,
  claimedThisDeadline,
  disabled,
  onCashoutAllIn,
  onOpeningChange,
  onClose,
}) => {
  const [openingStage, setOpeningStage] = useState<'idle' | 'rattle' | 'burst'>('idle');
  const openTimersRef = useRef<number[]>([]);

  useEffect(() => {
    onOpeningChange?.(openingStage !== 'idle');
  }, [openingStage, onOpeningChange]);

  useEffect(() => {
    return () => {
      onOpeningChange?.(false);
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
    };
  }, [onOpeningChange]);

  const tierLocked = tributeTier < 1;
  const highestIdx = getHighestUnlockedTributeIndex(tributePoints);
  const allInPreview = getTributeAllInPreview(tributePoints, deadlineDebt);
  const canCashout =
    !tierLocked &&
    !claimedThisDeadline &&
    !disabled &&
    allInPreview !== null &&
    openingStage === 'idle';
  const cappedStreak = Math.min(5, tributeStreak);
  const streakPct = Math.round(cappedStreak * tributeStreakBonusRate * 100);
  const hoardStacks = Math.min(
    tributeHoardMax,
    Math.floor(Math.max(0, tributePoints) / 100)
  );

  const handleOpenChestAnimated = () => {
    if (!canCashout) return;
    setOpeningStage('rattle');
    audioEngine.playTributeChestBurst();
    const t1 = window.setTimeout(() => {
      setOpeningStage('burst');
    }, 250);
    const t2 = window.setTimeout(() => {
      setOpeningStage('idle');
      onCashoutAllIn();
    }, 640);
    openTimersRef.current.push(t1, t2);
  };

  const CHEST_COINS = [
    { cx: '-82px', cy: '-54px', delay: '0ms' },
    { cx: '-52px', cy: '-72px', delay: '35ms' },
    { cx: '-22px', cy: '-84px', delay: '60ms' },
    { cx: '18px', cy: '-80px', delay: '25ms' },
    { cx: '54px', cy: '-68px', delay: '50ms' },
    { cx: '86px', cy: '-48px', delay: '75ms' },
    { cx: '-68px', cy: '-32px', delay: '90ms' },
    { cx: '72px', cy: '-28px', delay: '105ms' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060504]/92 p-4">
      <div className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-500/50 bg-[#15110E] shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
        {/* Chest Opening Ceremony Overlay (250ms rattle -> golden rays + coin shower) */}
        {openingStage !== 'idle' && allInPreview && (
          <div className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/70 backdrop-blur-[2px]">
            <div className="relative flex flex-col items-center justify-center">
              {openingStage === 'burst' && (
                <>
                  {/* Radiant Golden Starburst */}
                  <div
                    className="animate-chest-ray-burst absolute h-64 w-64 rounded-full"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.55) 0deg 14deg, transparent 14deg 30deg)',
                      filter: 'blur(2px)',
                    }}
                  />
                  {/* Golden Coin Shower */}
                  {CHEST_COINS.map((c, idx) => (
                    <span
                      key={idx}
                      className="animate-chest-coin absolute flex h-6 w-6 items-center justify-center rounded-full border-2 border-amber-200 bg-gradient-to-b from-yellow-300 to-amber-500 font-pixel text-[10px] font-black text-amber-950 shadow-[0_0_12px_rgba(250,204,21,0.95)]"
                      style={
                        {
                          '--cx': c.cx,
                          '--cy': c.cy,
                          animationDelay: c.delay,
                        } as React.CSSProperties
                      }
                    >
                      Φ
                    </span>
                  ))}
                </>
              )}

              <div
                className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-900/90 to-[#1A120A] shadow-[0_0_40px_rgba(251,191,36,0.85)] ${
                  openingStage === 'rattle' ? 'animate-chest-rattle' : 'scale-110 transition-transform duration-200'
                }`}
              >
                <TributeChestIcon
                  accentHex={TRIBUTE_TIERS[Math.max(0, highestIdx)]?.accentHex ?? '#FACC15'}
                  tierIndex={Math.max(0, highestIdx)}
                  unlocked
                  className="h-16 w-16"
                />
              </div>

              <div className="relative z-10 mt-3 rounded-lg border border-amber-300/80 bg-black/85 px-4 py-1.5 text-center shadow-[0_0_24px_rgba(250,204,21,0.65)]">
                <div className="font-pixel text-xs sm:text-sm font-black tracking-wider text-amber-200">
                  {openingStage === 'rattle'
                    ? `ĐANG MỞ ${allInPreview.tierLabel.toUpperCase()}...`
                    : `✦ BUNG KHO BÁU ${allInPreview.tierLabel.toUpperCase()}!`}
                </div>
                {openingStage === 'burst' && (
                  <div className="mt-0.5 font-mono-num text-xs font-bold text-emerald-300">
                    +{formatMoney(allInPreview.coins)} Φ · +{allInPreview.tickets} Lệnh Ấn · +{allInPreview.xp} XP
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 bg-[#1C1611] px-5 py-4">
          <div className="flex items-center gap-3">
            <Gift className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-100">
                Hòm Thập Phân Đế Chế
              </h2>
              <p className="text-xs text-stone-400">
                Điểm tăng thêm ở <strong>Đợt 2 (+35%)</strong> và <strong>Đợt 3 (+80%)</strong>. Giữ điểm tích <strong>Chuỗi &amp; Hào Quang Thập Phân</strong>; Mở Hòm tiêu thụ toàn bộ điểm hiện có.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (openingStage === 'idle') onClose();
            }}
            disabled={openingStage !== 'idle'}
            className="rounded-lg border border-stone-700 p-2 text-stone-300 hover:bg-white/5 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Đóng Hòm Thập Phân"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hoard Aura & Streak Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-b border-stone-800/80 bg-[#0D0A08] px-5 py-3 text-xs">
          <div className="rounded-lg border border-amber-500/25 bg-[#18130E] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-stone-400">
              Điểm Cống Phẩm Đang Giữ
            </div>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="font-mono-num text-lg font-bold text-[#FACC15]">
                {tributePoints} điểm
              </span>
              <span className="font-mono-num text-[11px] text-amber-300/80">
                Hào Quang: {hoardStacks}/{tributeHoardMax} tầng
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-emerald-500/25 bg-[#101813] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-stone-400">
              Chuỗi Tích Cống
            </div>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="inline-flex items-center gap-1 font-mono-num text-base font-bold text-emerald-300">
                <Flame className="h-4 w-4 text-amber-400" />
                {cappedStreak}/5 chiến dịch
              </span>
              <span className="font-mono-num text-[11px] text-emerald-300/90">
                +{streakPct}% tốc độ điểm
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-amber-400/25 bg-[#17120D] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-stone-400">
              Hào Quang Tích Trữ (Đang Bật)
            </div>
            <div className="mt-0.5 font-mono-num text-[11px] font-bold text-amber-200">
              +{tributeHoardSymBonus.toFixed(2)}× Biểu tượng · +{tributeHoardPatBonus.toFixed(2)}× Đội hình · +{tributeHoardLuckBonus} Phúc Đức
            </div>
            <div className="text-[10px] text-stone-400">
              Ô Thánh Tích: {usedSlots}/{maxSlots} · Mất Hào Quang khi Mở Hòm
            </div>
          </div>
        </div>

        {/* All-In Cashout CTA Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 bg-gradient-to-r from-[#241B0D] via-[#1B140E] to-[#16120E] px-5 py-3.5">
          {allInPreview ? (
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-amber-300">
                  Mốc cao nhất đã mở: {allInPreview.tierLabel} ({allInPreview.tierPoints} điểm)
                </span>
                {allInPreview.surplusTickets > 0 && (
                  <span className="font-mono-num text-[11px] font-semibold text-emerald-300">
                    (Điểm dư +{allInPreview.surplusTickets} Lệnh Ấn)
                  </span>
                )}
              </div>
              <div className="font-mono-num text-xs text-stone-200">
                Nhận ngay:{' '}
                <strong className="text-amber-300">+{formatMoney(allInPreview.coins)} Φ</strong> ·{' '}
                <strong className="text-emerald-300">+{allInPreview.tickets} Lệnh Ấn</strong> ·{' '}
                <strong className="text-amber-200">+{allInPreview.xp} XP</strong> ·{' '}
                <span className="text-amber-100">{allInPreview.extraNote}</span>
              </div>
              <div className="text-[11px] text-red-300/90">
                Lưu ý Mở Toàn Phần: Tiêu thụ toàn bộ {tributePoints} điểm về 0 và đặt lại Chuỗi về 0.
              </div>
            </div>
          ) : (
            <div className="text-xs text-stone-300">
              Cần tối thiểu <strong className="font-mono-num text-amber-300">{TRIBUTE_TIERS[0].points} điểm</strong> để mở khóa {TRIBUTE_TIERS[0].label}.
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenChestAnimated}
            disabled={!canCashout}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              canCashout
                ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-[#140B03] shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:brightness-110 active:scale-[0.98] cursor-pointer'
                : 'bg-[#221B16] text-stone-500 cursor-not-allowed'
            }`}
          >
            {tierLocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span>Cần kích Thuế Thập Phân (2)</span>
              </>
            ) : claimedThisDeadline ? (
              <span>Đã Mở Hòm trong Chiến Dịch này</span>
            ) : allInPreview ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Mở {allInPreview.tierLabel} Toàn Phần</span>
              </>
            ) : (
              <span>Thiếu {TRIBUTE_TIERS[0].points - tributePoints} điểm</span>
            )}
          </button>
        </div>

        {/* 8 Chest Roadmap */}
        <div className="vault-scroll grid flex-1 grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto p-5">
          {TRIBUTE_TIERS.map((tier, idx) => {
            const unlocked = tributePoints >= tier.points;
            const isTarget = idx === highestIdx;
            const pct = Math.min(100, Math.round((tributePoints / tier.points) * 100));
            const preview = getTributeAllInPreview(tier.points, deadlineDebt, idx)!;
            return (
              <div
                key={tier.points}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                  isTarget
                    ? 'border-amber-400 bg-gradient-to-b from-amber-500/18 to-[#1B1610] shadow-[0_0_20px_rgba(250,204,21,0.2)]'
                    : unlocked
                      ? 'border-emerald-500/35 bg-[#131C15]'
                      : 'border-stone-800 bg-[#17120E]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-[#0B0908]"
                        style={{ borderColor: `${tier.accentHex}55` }}
                      >
                        <TributeChestIcon
                          accentHex={tier.accentHex}
                          tierIndex={idx}
                          unlocked={unlocked}
                          className="h-5 w-5"
                        />
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="font-display text-sm font-bold"
                          style={{ color: tier.accentHex }}
                        >
                          {tier.label}
                        </span>
                        {isTarget && (
                          <span className="rounded bg-amber-400/20 border border-amber-400/50 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            MỤC TIÊU MỞ
                          </span>
                        )}
                        {!isTarget && unlocked && (
                          <span className="text-[10px] font-semibold text-emerald-400">
                            Đã vượt
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-[#F5CE73] shrink-0">
                      {tier.points} điểm
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0908]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isTarget
                          ? '#FACC15'
                          : unlocked
                            ? '#4ADE80'
                            : tier.accentHex,
                      }}
                    />
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-stone-300">
                      <span>Throne · Lệnh Ấn · XP:</span>
                      <strong className="font-mono-num text-amber-200">
                        +{formatMoney(preview.coins)} Φ · +{preview.tickets} Ấn · +{preview.xp} XP
                      </strong>
                    </div>
                    <div className="pt-0.5 text-[11px] leading-snug text-stone-400">
                      <Sparkles className="mr-1 inline h-3 w-3 text-[#FACC15]" />
                      {preview.extraNote}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface BlackMarketModalProps {
  blackCoins: number;
  contrabandTier: number; // 0 = inactive, 1 = (2), 2 = (4), 3 = (6)
  contrabandDiscount: number;
  buffs: BlackMarketBuffs;
  weapons: ContrabandWeaponState;
  activeTraits?: ActiveTraitState[];
  hasCannon: boolean;
  usedSlots: number;
  maxSlots: number;
  discoveredCharmIds?: string[];
  disabled: boolean;
  onBuyItem: (itemId: string, selectedTraitId?: TraitId) => void;
  onClose: () => void;
}

export const BlackMarketModal: React.FC<BlackMarketModalProps> = ({
  blackCoins,
  contrabandTier,
  contrabandDiscount,
  buffs,
  weapons,
  activeTraits = [],
  hasCannon,
  usedSlots,
  maxSlots,
  discoveredCharmIds = [],
  disabled,
  onBuyItem,
  onClose,
}) => {
  const [showTraitPicker, setShowTraitPicker] = useState(false);
  const [selectedTraitId, setSelectedTraitId] = useState<TraitId | null>(null);

  const traitStateMap = React.useMemo(() => {
    const m = new Map<TraitId, ActiveTraitState>();
    for (const item of activeTraits) m.set(item.trait.id, item);
    return m;
  }, [activeTraits]);

  const traitEmblemEntries = React.useMemo(() => {
    const map = buffs.traitBonusCounts ?? {};
    return (Object.entries(map) as [TraitId, number][]).filter(
      ([tId, n]) => Boolean(n && n > 0 && TRAITS[tId])
    );
  }, [buffs.traitBonusCounts]);

  const totalTraitEmblemPurchases = React.useMemo(
    () => traitEmblemEntries.reduce((sum, [, n]) => sum + n, 0),
    [traitEmblemEntries]
  );

  const discoveredCharmSet = React.useMemo(
    () =>
      new Set(
        hasCannon ? [...discoveredCharmIds, 'contraband_cannon'] : discoveredCharmIds
      ),
    [discoveredCharmIds, hasCannon]
  );
  const activeBreakpointNum =
    contrabandTier >= 3 ? 6 : contrabandTier === 2 ? 4 : contrabandTier === 1 ? 2 : 0;

  const tacticalItems = BLACK_MARKET_ITEMS.filter((i) => i.category === 'tactical');
  const smuggledItems = BLACK_MARKET_ITEMS.filter((i) => i.category === 'smuggled');

  const renderCard = (item: (typeof BLACK_MARKET_ITEMS)[number]) => {
    const effectiveCost = Math.max(
      3,
      Math.round(item.cost * (1 - contrabandDiscount))
    );
    const tierLocked = activeBreakpointNum < item.requiredTier;

    const isTacticalActive =
      (item.id === 'bm_overdrive' && weapons.roundOverdriveActive) ||
      (item.id === 'bm_boss_breaker' && weapons.bossBreakerActive) ||
      (item.id === 'bm_silver_bullets' && weapons.silverBulletsActive);

    const isTraitEmblem = item.id === 'bm_trait_emblem';

    let boughtCount = 0;
    if (item.id === 'bm_smuggled_map_symbol') boughtCount = buffs.smuggledMapSymbolPurchases ?? 0;
    if (item.id === 'bm_smuggled_map_pattern') boughtCount = buffs.smuggledMapPatternPurchases ?? 0;
    if (item.id === 'bm_smuggled_map_luck') boughtCount = buffs.smuggledMapLuckPurchases ?? 0;
    if (item.id === 'bm_iron_anchor') boughtCount = buffs.anchorPurchases;
    if (item.id === 'bm_admiral_pact') boughtCount = buffs.vaultPurchases;
    if (item.id === 'bm_gilded_cannon' && hasCannon) boughtCount = 1;
    if (isTraitEmblem) boughtCount = totalTraitEmblemPurchases;

    const maxedOut =
      item.maxPurchases !== undefined && boughtCount >= item.maxPurchases;
    const needsOpenSlot =
      Boolean(item.charmGrantId) && usedSlots >= maxSlots;
    const isHiddenCharm = Boolean(
      item.charmGrantId && !discoveredCharmSet.has(item.charmGrantId)
    );
    const displayName = isHiddenCharm ? 'Cấm Vật Niêm Phong: ???' : item.name;
    const displayDesc = isHiddenCharm
      ? '? — Chưa từng sở hữu Thánh Tích này. Dùng Lệnh Đen tại Kho Mật Tòa Dị Giáo để giải ấn.'
      : item.description;
    const canBuy =
      !disabled &&
      !tierLocked &&
      !isTacticalActive &&
      !maxedOut &&
      !needsOpenSlot &&
      blackCoins >= effectiveCost;

    return (
      <div
        key={item.id}
        className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
          isTraitEmblem ? 'md:col-span-2 ' : ''
        }${
          isTacticalActive
            ? 'border-emerald-400/70 bg-gradient-to-b from-emerald-950/55 to-[#121A14]'
            : item.category === 'tactical'
              ? 'border-amber-500/35 bg-[#1B1510]'
              : item.requiredTier === 6
                ? 'border-red-500/50 bg-gradient-to-b from-[#2A1313] to-[#171110]'
                : 'border-orange-500/30 bg-[#1B1410]'
        } ${tierLocked ? 'opacity-65' : ''}`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-sm text-[#FFF2E2]">
                  {displayName}
                </span>
                {isTacticalActive && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" /> ĐÃ NẠP
                  </span>
                )}
                {maxedOut && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#4ADE80]">
                    <Check className="h-3 w-3" /> Đã tối đa
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-stone-400">
                <span className={tierLocked ? 'text-red-400' : 'text-orange-300'}>
                  Yêu cầu Tòa Dị Giáo Đen ({item.requiredTier})
                </span>
                {item.maxPurchases !== undefined ? (
                  <>
                    <span>·</span>
                    <span className="font-mono-num">
                      {boughtCount}/{item.maxPurchases} lần
                    </span>
                  </>
                ) : isTraitEmblem && boughtCount > 0 ? (
                  <>
                    <span>·</span>
                    <span className="font-mono-num text-emerald-300">
                      Đã mua {boughtCount} lần
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            <div className="text-right font-mono-num shrink-0">
              <div className="text-sm font-bold text-[#FB923C]">
                {effectiveCost} LĐ
              </div>
              {effectiveCost < item.cost && (
                <div className="text-[10px] text-stone-500 line-through">
                  {item.cost} LĐ
                </div>
              )}
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-stone-300">
            {displayDesc}
          </p>

          {isTraitEmblem && showTraitPicker && !tierLocked && (
            <div className="mt-3 rounded-lg border border-amber-500/35 bg-[#0D0A08] p-2.5">
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-amber-200">
                  Chọn 1 Binh Chủng để cộng +1 mốc vĩnh viễn:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowTraitPicker(false);
                    setSelectedTraitId(null);
                  }}
                  className="text-stone-400 hover:text-white cursor-pointer"
                >
                  Hủy
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-52 overflow-y-auto vault-scroll pr-1">
                {TRAIT_LIST.filter((trait) => {
                  if (trait.unique || trait.id === 'beast_tamer') return false;
                  if (
                    trait.id === 'four_horsemen' &&
                    (traitStateMap.get('four_horsemen')?.count ?? 0) < 1
                  ) {
                    return false;
                  }
                  return true;
                }).map((trait) => {
                  const st = traitStateMap.get(trait.id);
                  const cur = st?.count ?? 0;
                  const next = cur + 1;
                  const hitsNextBp = trait.breakpoints.some(
                    (bp) => !bp.capstone && cur < bp.count && next >= bp.count
                  );
                  const isSelected = selectedTraitId === trait.id;
                  return (
                    <button
                      key={trait.id}
                      type="button"
                      onClick={() => setSelectedTraitId(trait.id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                          : hitsNextBp
                            ? 'border-emerald-400/45 bg-emerald-950/30 text-stone-200 hover:border-emerald-300'
                            : 'border-stone-800 bg-[#18130F] text-stone-300 hover:border-amber-500/40'
                      }`}
                    >
                      <TraitPixelAvatar
                        traitId={trait.id}
                        active={cur > 0 || isSelected}
                        accentHex={trait.accentHex}
                        sizeClass="h-6 w-6"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-bold leading-tight">
                          {trait.name}
                        </div>
                        <div className="font-mono-num text-[10px] leading-tight text-stone-400">
                          {cur} →{' '}
                          <span className={hitsNextBp ? 'font-bold text-emerald-300' : 'text-amber-300'}>
                            {next}
                          </span>
                          {hitsNextBp ? ' ▲' : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {isTraitEmblem && showTraitPicker && !tierLocked ? (
          <button
            type="button"
            onClick={() => {
              if (!selectedTraitId || !canBuy) return;
              onBuyItem(item.id, selectedTraitId);
              setShowTraitPicker(false);
              setSelectedTraitId(null);
            }}
            disabled={!canBuy || !selectedTraitId}
            className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all whitespace-nowrap ${
              canBuy && selectedTraitId
                ? 'bg-amber-400 text-[#120E05] hover:bg-amber-300 active:scale-[0.98] cursor-pointer'
                : 'bg-[#221B16] text-stone-500 cursor-not-allowed'
            }`}
          >
            <span>
              {selectedTraitId
                ? `Xác nhận +1 mốc ${TRAITS[selectedTraitId].name} · ${effectiveCost} LĐ`
                : 'Chọn 1 Binh Chủng ở trên'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (isTraitEmblem) {
                if (canBuy) setShowTraitPicker(true);
                return;
              }
              onBuyItem(item.id);
            }}
            disabled={!canBuy}
            className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all whitespace-nowrap ${
              canBuy
                ? item.category === 'tactical'
                  ? 'bg-amber-500 text-[#140B03] hover:bg-amber-400 active:scale-[0.98] cursor-pointer'
                  : 'bg-[#B91C1C] text-amber-50 hover:bg-[#DC2626] active:scale-[0.98] cursor-pointer'
                : 'bg-[#221B16] text-stone-500 cursor-not-allowed'
            }`}
          >
            {tierLocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span>Cần kích Tòa Dị Giáo Đen ({item.requiredTier})</span>
              </>
            ) : isTacticalActive ? (
              <span>Đang kích hoạt</span>
            ) : maxedOut ? (
              <span>Đã đạt giới hạn mua</span>
            ) : needsOpenSlot ? (
              <span>Bàn Thờ đã đầy ({usedSlots}/{maxSlots})</span>
            ) : blackCoins < effectiveCost ? (
              <span>Thiếu {effectiveCost - blackCoins} Lệnh Đen</span>
            ) : item.category === 'tactical' ? (
              <span>Nạp Quân Giới · {effectiveCost} LĐ</span>
            ) : isTraitEmblem ? (
              <span>Chọn Binh Chủng &amp; Mua · {effectiveCost} LĐ</span>
            ) : (
              <span>Trưng Dụng Cấm Vật · {effectiveCost} LĐ</span>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060504]/92 p-4">
      <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-red-600/50 bg-[#15110E] shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-600/25 bg-[#1D1210] px-5 py-4">
          <div className="flex items-center gap-3">
            <Anchor className="h-5 w-5 text-red-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-100">
                Kho Mật Tòa Dị Giáo
              </h2>
              <p className="text-xs text-stone-400">
                Dùng <strong>Lệnh Đen (LĐ)</strong> từ nộp cống sớm và hạ Trùm để nạp <strong>Quân Giới Tác Chiến</strong> hoặc trưng dụng <strong>Cấm Vật Vĩnh Viễn</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-700 p-2 text-stone-300 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Đóng Kho Mật Tòa Dị Giáo"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Currency & Active Buffs Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-[#0D0A08] px-5 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-stone-400">Lệnh Đen:</span>
            <span className="font-mono-num text-base font-bold text-[#FB923C]">
              {blackCoins} LĐ
            </span>
            {contrabandTier < 1 && (
              <span className="inline-flex items-center gap-1 font-semibold text-red-400">
                <Lock className="h-3.5 w-3.5" />
                <span>Chưa kích mốc (2)</span>
              </span>
            )}
            {contrabandDiscount > 0 && (
              <span className="font-mono-num font-bold text-emerald-400">
                (Giảm -{Math.round(contrabandDiscount * 100)}%)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-num text-[11px] text-stone-300">
            <span className="text-amber-300">+{buffs.symbolMultBonus.toFixed(2)}× Biểu tượng</span>
            <span>·</span>
            <span className="text-amber-200">+{buffs.patternMultBonus.toFixed(2)}× Đội hình</span>
            <span>·</span>
            <span className="text-emerald-300">+{buffs.luckBonus} Phúc Đức</span>
            {buffs.extraSpins > 0 && (
              <>
                <span>·</span>
                <span className="text-yellow-300">+{buffs.extraSpins} Lượt</span>
              </>
            )}
            {buffs.extraSlots > 0 && (
              <>
                <span>·</span>
                <span className="text-orange-300">+{buffs.extraSlots} Ô</span>
              </>
            )}
            {buffs.finalMultBonus > 0 && (
              <>
                <span>·</span>
                <span className="text-fuchsia-300">+{Math.round(buffs.finalMultBonus * 100)}% Cuối</span>
              </>
            )}
            {buffs.taxPenalty > 0 && (
              <>
                <span>·</span>
                <span className="text-red-400">
                  +{(buffs.taxPenalty * 100).toFixed(1).replace(/\.0$/, '')}% Thuế
                </span>
              </>
            )}
            {buffs.sixRiskPenalty > 0 && (
              <>
                <span>·</span>
                <span className="text-red-400">+{buffs.sixRiskPenalty.toFixed(1)}% Ngôi Sao</span>
              </>
            )}
            {traitEmblemEntries.map(([tId, n]) => (
              <React.Fragment key={tId}>
                <span>·</span>
                <span className="text-amber-200">+{n} {TRAITS[tId].name}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Two Distinct Sections */}
        <div className="vault-scroll flex-1 space-y-5 overflow-y-auto p-5">
          {/* Section 1: Tactical Boss-Counter Weapons */}
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <Crosshair className="h-4 w-4 text-amber-400" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-amber-200">
                Quân Giới Tác Chiến (Tái Nạp Mọi Chiến Dịch)
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {tacticalItems.map(renderCard)}
            </div>
          </div>

          {/* Section 2: High-Risk Smuggled Upgrades */}
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <Skull className="h-4 w-4 text-red-400" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-red-200">
                Cấm Vật Vĩnh Viễn
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {smuggledItems.map(renderCard)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface DragonEvolutionModalProps {
  onSelect: (form: DragonEvolution) => void;
}

export const DragonEvolutionModal: React.FC<DragonEvolutionModalProps> = ({ onSelect }) => {
  const options: Array<{
    form: DragonEvolution;
    name: string;
    subtitle: string;
    iconKey: string;
    accentHex: string;
    borderClass: string;
    bgClass: string;
    badgeText: string;
    bullets: string[];
    icon: React.ReactNode;
  }> = [
    {
      form: 'water',
      name: 'Cơ Long Plasma',
      subtitle: 'Lò Tụ Plasma · Miễn Thuế & Ngôi Sao',
      iconKey: 'beast_dragon_water',
      accentHex: '#38BDF8',
      borderClass: 'border-sky-400/70 hover:border-sky-300',
      bgClass: 'from-sky-950/85 via-[#0F1922] to-[#0B1016]',
      badgeText: 'LÒ PLASMA · BỂ TÍCH NĂNG',
      icon: <Waves className="h-4 w-4 text-sky-300" />,
      bullets: [
        'Hấp thụ Ngôi Sao: biến ô Ngôi Sao thành biểu tượng giống hệt ô bên trái hoặc bên phải nó trước khi tính thưởng.',
        'Hấp thụ Aquila: tích +1 tầng Plasma cho Đợt hiện tại.',
        'Lượt thường giải phóng 70% Throne, 30% còn lại cất vào Lò Tụ Plasma (miễn nhiễm 100% mất Throne từ 3 Ngôi Sao và thuế!).',
        'Lượt quay cuối của Đợt: xả toàn bộ Lò Tụ kèm hệ số nhân (0 tầng ×0.65 · 1 tầng ×0.85 · 2 tầng ×1.00 · 3 tầng ×1.12 · +0.055× mỗi tầng thêm, tối đa ×1.40).',
      ],
    },
    {
      form: 'ice',
      name: 'Cơ Long Hư Không',
      subtitle: 'Trường Stasis · +15% Giá Trị/Ô Đóng Băng',
      iconKey: 'beast_dragon_ice',
      accentHex: '#67E8F9',
      borderClass: 'border-cyan-300/70 hover:border-cyan-200',
      bgClass: 'from-cyan-950/85 via-[#0E1A1E] to-[#0B1113]',
      badgeText: 'TRƯỜNG STASIS · KHÓA Ô',
      icon: <Snowflake className="h-4 w-4 text-cyan-200" />,
      bullets: [
        'Sau khi hấp thụ Aquila hoặc Ngôi Sao ở lượt này, Cơ Long Hư Không đóng băng Stasis tối đa 1 ô mới của biểu tượng có trọng số cao nhất trên bảng (tối đa 2 ô cùng lúc, duy trì đến hết Đợt).',
        'Các ô bị khóa Stasis đứng yên nguyên vị trí sang lượt quay kế tiếp và cộng thêm +15% giá trị Đội hình cho mỗi ô góp mặt.',
        'Phối hợp cực mạnh với Adepta Sororitas, Astra Militarum hoặc Adeptus Custodes để đẩy trọng số biểu tượng chủ lực lên đỉnh.',
      ],
    },
    {
      form: 'fire',
      name: 'Cơ Long Hỏa Ngục',
      subtitle: 'Aquila Rực Lửa · Đốt Sinh Lực Đổi Bùng Nổ',
      iconKey: 'beast_dragon_fire',
      accentHex: '#FB7185',
      borderClass: 'border-red-500/75 hover:border-amber-400',
      bgClass: 'from-red-950/85 via-[#250C0C] to-[#130808]',
      badgeText: 'MELTA HỎA NGỤC · AQUILA ĐỎ',
      icon: <Flame className="h-4 w-4 text-orange-300" />,
      bullets: [
        'Hấp thụ Ngôi Sao: nung chảy ô Ngôi Sao thành Aquila Rực Lửa ngay trước khi tính thưởng và đốt 2 Sinh Lực người chơi.',
        'Hấp thụ Aquila: thiêu cháy 1 ô có giá trị thấp nhất trên bảng thành Aquila Rực Lửa.',
        'Aquila Rực Lửa ghép Đội hình chung với Đại Bàng Aquila thường, đồng thời cộng thêm +24% giá trị Đội hình cho mỗi ô Aquila Rực Lửa góp mặt!',
        'Giảm 75% lượng Throne mất khi rơi 3 Ngôi Sao Hỗn Mang (chỉ mất 25% và chịu sát thương Sinh Lực cố định).',
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-amber-500/60 bg-[#14100C] shadow-[0_0_50px_rgba(245,158,11,0.28)]">
        <div className="flex items-center justify-between border-b border-amber-500/25 bg-gradient-to-r from-[#24160A] via-[#1B130E] to-[#26100C] px-5 py-4">
          <div className="flex items-center gap-3">
            <CharmPixelAvatar iconKey="beast_dragon" rarity="common" sizeClass="h-12 w-12" />
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  Cơ Long Đúc Lò Đạt Cấp 10 · Nâng Cấp Tối Thượng
                </span>
              </div>
              <h2 className="font-display text-xl font-extrabold tracking-wide text-amber-50">
                CHỌN HÌNH THÁI CƠ GIỚI CHO CƠ LONG
              </h2>
            </div>
          </div>
          <span className="rounded-lg border border-amber-400/40 bg-amber-950/60 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-200">
            Vĩnh viễn trong chiến dịch
          </span>
        </div>

        <div className="vault-scroll grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-3">
          {options.map((opt) => (
            <button
              key={opt.form}
              type="button"
              onClick={() => onSelect(opt.form)}
              className={`group flex flex-col rounded-xl border-2 bg-gradient-to-b p-4 text-left transition-all duration-150 hover:-translate-y-1 hover:shadow-xl cursor-pointer ${opt.borderClass} ${opt.bgClass}`}
            >
              <div className="mb-3 flex items-center gap-3.5">
                <CharmPixelAvatar
                  iconKey={opt.iconKey}
                  rarity="epic"
                  sizeClass="h-20 w-20"
                  label={opt.name}
                />
                <div className="min-w-0">
                  <div
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${opt.accentHex}20`,
                      color: opt.accentHex,
                      border: `1px solid ${opt.accentHex}55`,
                    }}
                  >
                    {opt.icon}
                    <span>{opt.badgeText}</span>
                  </div>
                  <div className="mt-1 font-display text-lg font-extrabold text-amber-50">
                    {opt.name}
                  </div>
                  <div className="text-[11px] text-stone-300">{opt.subtitle}</div>
                </div>
              </div>

              <ul className="mb-4 flex-1 space-y-2 text-xs leading-relaxed text-stone-200">
                {opt.bullets.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: opt.accentHex }}
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div
                className="mt-auto flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-xs font-extrabold uppercase tracking-wider text-stone-950 transition-transform group-hover:scale-[1.02]"
                style={{ backgroundColor: opt.accentHex }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Chọn {opt.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
