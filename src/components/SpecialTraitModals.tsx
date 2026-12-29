import React, { useEffect, useRef, useState } from 'react';
import { BLACK_MARKET_ITEMS, TRIBUTE_TIERS } from '../data/charms';
import { TRAIT_LIST, TRAITS } from '../data/traits';
import { formatMoney, getContrabandMapScale } from '../engine/slotEngine';
import {
  ActiveTraitState,
  ArmedTributeSpin,
  BlackMarketBuffs,
  ContrabandWeaponState,
  DragonEvolution,
  PatternCoord,
  PendingTributeChestReveal,
  TraitId,
  TributeChestDrawItem,
} from '../types/game';
import {
  BlackMarketPurchaseEvent,
  BlackMarketPurchaseFx,
} from './BlackMarketPurchaseFx';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { TributeChestIcon } from './SymbolIcons';
import {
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

export interface TributePerChestPreview {
  tierIndex: number;
  tierLabel: string;
  tierPoints: number;
  accentHex: string;
  coins: number;
  tickets: number;
  xp: number;
  permSymMult: number;
  permPatMult: number;
  grantsSlot: boolean;
  grantsFreeRarity: 'epic' | 'legendary' | null;
  extraNote: string;
}

// Balanced to 0.55x old single-chest payout. Expected chest count E[N] = 1.96 (base) → EV ≈ 1.08x (max ~1.22x high Luck).
const TRIBUTE_DRAW_COIN_PCTS = [0.028, 0.039, 0.050, 0.061, 0.072, 0.083, 0.094, 0.110];
const TRIBUTE_DRAW_TICKETS = [1, 1, 1, 2, 2, 2, 3, 4];
const TRIBUTE_DRAW_XP = [1, 2, 3, 4, 6, 8, 11, 14];
const TRIBUTE_DRAW_PERM_SYM = [0, 0, 0.03, 0.04, 0.07, 0.10, 0.13, 0.18];
const TRIBUTE_DRAW_PERM_PAT = [0, 0, 0, 0.03, 0.06, 0.08, 0.10, 0.14];

export function getHighestUnlockedTributeIndex(tributePoints: number): number {
  let idx = -1;
  for (let i = 0; i < TRIBUTE_TIERS.length; i++) {
    if (tributePoints >= TRIBUTE_TIERS[i].points) idx = i;
  }
  return idx;
}

export function getTributePerChestPreview(
  tierIndex: number,
  deadlineDebt: number
): TributePerChestPreview | null {
  if (tierIndex < 0 || tierIndex >= TRIBUTE_TIERS.length) return null;
  const tier = TRIBUTE_TIERS[tierIndex];
  const coins = Math.max(5, Math.round(deadlineDebt * TRIBUTE_DRAW_COIN_PCTS[tierIndex]));
  const tickets = TRIBUTE_DRAW_TICKETS[tierIndex];
  const xp = TRIBUTE_DRAW_XP[tierIndex];
  const permSymMult = TRIBUTE_DRAW_PERM_SYM[tierIndex];
  const permPatMult = TRIBUTE_DRAW_PERM_PAT[tierIndex];
  const grantsSlot = tierIndex === 7;
  const grantsFreeRarity =
    tierIndex === 7 ? 'legendary' : tierIndex === 5 ? 'epic' : null;

  const parts: string[] = [];
  if (permSymMult > 0) parts.push(`+${permSymMult.toFixed(2)}× Ký hiệu/Hòm`);
  if (permPatMult > 0) parts.push(`+${permPatMult.toFixed(2)}× Đội hình/Hòm`);
  if (grantsSlot) parts.push('+1 Ô Thánh Tích (1 lần/Hòm)');
  if (grantsFreeRarity === 'epic') parts.push('Tặng 1 Thánh Tích Thánh Chế');
  if (grantsFreeRarity === 'legendary') parts.push('Tặng 1 Thánh Tích Hoàng Kim');

  return {
    tierIndex,
    tierLabel: tier.label,
    tierPoints: tier.points,
    accentHex: tier.accentHex,
    coins,
    tickets,
    xp,
    permSymMult,
    permPatMult,
    grantsSlot,
    grantsFreeRarity,
    extraNote: parts.length > 0 ? parts.join(' · ') : 'Quỹ Throne + Lệnh Ấn + XP mỗi Hòm',
  };
}

export function buildTributeChestReveal(
  armed: ArmedTributeSpin,
  chestCells: PatternCoord[],
  deadlineDebt: number
): PendingTributeChestReveal {
  const idx = Math.max(0, Math.min(TRIBUTE_TIERS.length - 1, armed.tierIndex));
  const baseCoins = Math.max(5, Math.round(deadlineDebt * TRIBUTE_DRAW_COIN_PCTS[idx]));
  const baseTickets = TRIBUTE_DRAW_TICKETS[idx];
  const baseXp = TRIBUTE_DRAW_XP[idx];
  const permSymMult = TRIBUTE_DRAW_PERM_SYM[idx];
  const permPatMult = TRIBUTE_DRAW_PERM_PAT[idx];
  const chestCount = Math.max(1, chestCells.length);

  const draws: TributeChestDrawItem[] = [];
  let totalCoins = 0;
  let totalTickets = 0;
  let totalXp = 0;
  let totalPermSymMult = 0;
  let totalPermPatMult = 0;

  for (let i = 0; i < chestCount; i++) {
    // Subtle ±8% coin variance per chest for juicy reveal without breaking EV
    const variance = 0.92 + Math.random() * 0.16;
    const coins = Math.max(5, Math.round(baseCoins * variance));
    draws.push({
      drawIndex: i + 1,
      coins,
      tickets: baseTickets,
      xp: baseXp,
      permSymMult,
      permPatMult,
    });
    totalCoins += coins;
    totalTickets += baseTickets;
    totalXp += baseXp;
    totalPermSymMult += permSymMult;
    totalPermPatMult += permPatMult;
  }

  return {
    tierIndex: idx,
    tierLabel: armed.tierLabel,
    tierPoints: armed.tierPoints,
    accentHex: armed.accentHex,
    chestCells,
    chestCount,
    draws,
    totalCoins,
    totalTickets,
    totalXp,
    totalPermSymMult: Math.round(totalPermSymMult * 100) / 100,
    totalPermPatMult: Math.round(totalPermPatMult * 100) / 100,
    grantsSlot: idx === 7,
    grantsFreeRarity: idx === 7 ? 'legendary' : idx === 5 ? 'epic' : null,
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
  armedTributeSpin: ArmedTributeSpin | null;
  khorneAxeNextSpin?: boolean;
  disabled: boolean;
  onArmTributeSpin: (tierIndex: number) => void;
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
  armedTributeSpin,
  khorneAxeNextSpin = false,
  disabled,
  onArmTributeSpin,
  onClose,
}) => {
  const highestIdx = getHighestUnlockedTributeIndex(tributePoints);
  const [selectedTierIdx, setSelectedTierIdx] = useState<number>(() =>
    Math.max(0, highestIdx)
  );

  useEffect(() => {
    setSelectedTierIdx((cur) => {
      if (highestIdx < 0) return 0;
      if (cur > highestIdx) return highestIdx;
      return cur;
    });
  }, [highestIdx]);

  const tierLocked = tributeTier < 1;
  const selectedTier = TRIBUTE_TIERS[selectedTierIdx] ?? TRIBUTE_TIERS[0];
  const selectedUnlocked = tributePoints >= selectedTier.points;
  const selectedPreview = getTributePerChestPreview(selectedTierIdx, deadlineDebt)!;
  const remainingAfterBuy = Math.max(0, tributePoints - selectedTier.points);
  const canArmSelected =
    !tierLocked &&
    !claimedThisDeadline &&
    !armedTributeSpin &&
    !khorneAxeNextSpin &&
    !disabled &&
    selectedUnlocked;

  const cappedStreak = Math.min(5, tributeStreak);
  const streakPct = Math.round(cappedStreak * tributeStreakBonusRate * 100);
  const hoardStacks = Math.min(
    tributeHoardMax,
    Math.floor(Math.max(0, tributePoints) / 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060504]/92 p-4">
      <div className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-500/50 bg-[#15110E] shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 bg-[#1C1611] px-5 py-4">
          <div className="flex items-center gap-3">
            <Gift className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-100">
                Hòm Thập Luân Đế Chế
              </h2>
              <p className="text-xs text-stone-400">
                Mua một Hòm để biến <strong>lượt quay tiếp theo</strong> thành{' '}
                <strong className="text-amber-300">Lượt Quay Thập Luân</strong> — xuất hiện <strong>1–5 ký hiệu Hòm</strong> (không ghép đội hình). Quay xong sẽ mở Hòm lớn giữa màn hình!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-700 p-2 text-stone-300 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Đóng Hòm Thập Luân"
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
              Ô Thánh Tích: {usedSlots}/{maxSlots} · Mua Hòm chỉ trừ đúng giá mốc chọn
            </div>
          </div>
        </div>

        {/* Selected Chest Arm CTA Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 px-5 py-3.5"
          style={{
            background: armedTributeSpin
              ? `linear-gradient(90deg, ${armedTributeSpin.accentHex}2A 0%, #1B140E 55%, #16120E 100%)`
              : `linear-gradient(90deg, ${selectedTier.accentHex}1F 0%, #1B140E 55%, #16120E 100%)`,
          }}
        >
          {armedTributeSpin ? (
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 bg-[#0B0908]"
                style={{
                  borderColor: armedTributeSpin.accentHex,
                  boxShadow: `0 0 18px ${armedTributeSpin.accentHex}55`,
                }}
              >
                <TributeChestIcon
                  accentHex={armedTributeSpin.accentHex}
                  tierIndex={armedTributeSpin.tierIndex}
                  unlocked
                  className="h-8 w-8"
                />
              </div>
              <div className="space-y-0.5">
                <div
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: armedTributeSpin.accentHex }}
                >
                  Đã Nạp {armedTributeSpin.tierLabel} Cho Lượt Quay Kế Tiếp!
                </div>
                <div className="text-xs text-stone-200">
                  Đóng bảng và bấm nút <strong>KHAI HỎA THẬP LUÂN (Space)</strong> để quay ra 1–5 ký hiệu Hòm và khai mở kho báu.
                </div>
              </div>
            </div>
          ) : highestIdx >= 0 ? (
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-[#0B0908]"
                style={{
                  borderColor: `${selectedTier.accentHex}88`,
                  boxShadow: selectedUnlocked ? `0 0 16px ${selectedTier.accentHex}44` : undefined,
                }}
              >
                <TributeChestIcon
                  accentHex={selectedTier.accentHex}
                  tierIndex={selectedTierIdx}
                  unlocked={selectedUnlocked}
                  className="h-8 w-8"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <span className="font-bold" style={{ color: selectedTier.accentHex }}>
                    Đang chọn: {selectedTier.label} ({selectedTier.points} điểm)
                  </span>
                  <span className="font-mono-num text-[11px] text-stone-400">
                    Còn dư sau khi nạp: <strong className="text-amber-200">{remainingAfterBuy} điểm</strong>
                  </span>
                </div>
                <div className="font-mono-num text-xs text-stone-200">
                  Mỗi Hòm (×1):{' '}
                  <strong className="text-amber-300">+{formatMoney(selectedPreview.coins)} Φ</strong> ·{' '}
                  <strong className="text-emerald-300">+{selectedPreview.tickets} Ấn</strong> ·{' '}
                  <strong className="text-amber-200">+{selectedPreview.xp} XP</strong> ·{' '}
                  <span className="text-stone-300">{selectedPreview.extraNote}</span>
                </div>
                <div className="text-[11px] text-stone-400">
                  Kỳ vọng ~2 Hòm/lượt (tối đa 5 Hòm · Phúc Đức tăng nhẹ tỉ lệ). Nạp Hòm đặt lại Chuỗi về 0.
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-stone-300">
              Cần tối thiểu <strong className="font-mono-num text-amber-300">{TRIBUTE_TIERS[0].points} điểm</strong> để mua {TRIBUTE_TIERS[0].label}.
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (armedTributeSpin) {
                onClose();
                return;
              }
              if (canArmSelected) onArmTributeSpin(selectedTierIdx);
            }}
            disabled={!armedTributeSpin && !canArmSelected}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              armedTributeSpin
                ? 'border border-amber-300 bg-amber-400/20 text-amber-100 hover:bg-amber-400/30 cursor-pointer'
                : canArmSelected
                  ? 'border border-amber-200 text-[#140B03] shadow-lg hover:brightness-110 active:scale-[0.98] cursor-pointer'
                  : 'bg-[#221B16] text-stone-500 cursor-not-allowed'
            }`}
            style={
              !armedTributeSpin && canArmSelected
                ? {
                    background: `linear-gradient(180deg, #FEF08A 0%, ${selectedTier.accentHex} 60%, #92400E 100%)`,
                    boxShadow: `0 0 22px ${selectedTier.accentHex}66`,
                  }
                : undefined
            }
          >
            {armedTributeSpin ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ra Quay Ngay!</span>
              </>
            ) : tierLocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span>Cần kích Thuế Thập Phân (2)</span>
              </>
            ) : khorneAxeNextSpin ? (
              <>
                <Lock className="h-3.5 w-3.5 text-red-400" />
                <span className="text-red-300">Khorne sắp giáng rìu · Quay trước!</span>
              </>
            ) : claimedThisDeadline ? (
              <span>Đã Nạp Hòm trong Chiến Dịch này</span>
            ) : selectedUnlocked ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Nạp {selectedTier.label}</span>
              </>
            ) : (
              <span>Thiếu {selectedTier.points - tributePoints} điểm</span>
            )}
          </button>
        </div>

        {/* 8 Selectable Chest Tiers */}
        <div className="vault-scroll grid flex-1 grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto p-5">
          {TRIBUTE_TIERS.map((tier, idx) => {
            const unlocked = tributePoints >= tier.points;
            const isSelected = idx === selectedTierIdx;
            const pct = Math.min(100, Math.round((tributePoints / tier.points) * 100));
            const preview = getTributePerChestPreview(idx, deadlineDebt)!;
            return (
              <button
                key={tier.points}
                type="button"
                onClick={() => setSelectedTierIdx(idx)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-500/18 to-[#1B1610]'
                    : unlocked
                      ? 'border-emerald-500/35 bg-[#131C15] hover:border-amber-400/60'
                      : 'border-stone-800 bg-[#17120E] opacity-80 hover:opacity-100'
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: tier.accentHex,
                        boxShadow: `0 0 22px ${tier.accentHex}38`,
                      }
                    : undefined
                }
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-[#0B0908]"
                        style={{
                          borderColor: `${tier.accentHex}70`,
                          boxShadow: unlocked ? `0 0 12px ${tier.accentHex}28` : undefined,
                        }}
                      >
                        <TributeChestIcon
                          accentHex={tier.accentHex}
                          tierIndex={idx}
                          unlocked={unlocked}
                          className="h-7 w-7"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="font-display text-sm font-bold"
                          style={{ color: tier.accentHex }}
                        >
                          {tier.label}
                        </span>
                        {isSelected && unlocked && (
                          <span
                            className="rounded border px-1.5 py-0.5 text-[10px] font-bold text-[#140B03]"
                            style={{
                              borderColor: tier.accentHex,
                              backgroundColor: tier.accentHex,
                            }}
                          >
                            ĐÃ CHỌN
                          </span>
                        )}
                        {!isSelected && unlocked && (
                          <span className="text-[10px] font-semibold text-emerald-400">
                            Đủ điểm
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
                        backgroundColor: isSelected
                          ? tier.accentHex
                          : unlocked
                            ? '#4ADE80'
                            : tier.accentHex,
                      }}
                    />
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-stone-300">
                      <span>Mỗi Hòm (×1–5):</span>
                      <strong className="font-mono-num text-amber-200">
                        +{formatMoney(preview.coins)} Φ · +{preview.tickets} Ấn · +{preview.xp} XP
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-400">
                      <span>Kỳ vọng ~2 Hòm:</span>
                      <span className="font-mono-num text-emerald-300/90">
                        ~+{formatMoney(preview.coins * 2)} Φ · ~+{preview.tickets * 2} Ấn · ~+{preview.xp * 2} XP
                      </span>
                    </div>
                    <div className="pt-0.5 text-[11px] leading-snug text-stone-400">
                      <Sparkles className="mr-1 inline h-3 w-3" style={{ color: tier.accentHex }} />
                      {preview.extraNote}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface BlackMarketModalProps {
  blackCoins: number;
  contrabandTier: number; // 0 = inactive, 1 = (2), 2 = (4), 3 = (6), 4 = (8), 5 = (10)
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

const BlackMarketItemEmblem: React.FC<{
  itemId: string;
  isHidden?: boolean;
  active?: boolean;
}> = ({ itemId, isHidden = false, active = false }) => {
  if (isHidden) {
    return (
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
        <rect x="4" y="6" width="28" height="24" rx="4" fill="#1C1210" stroke="#991B1B" strokeWidth="1.5" />
        <path d="M4 13H32" stroke="#7F1D1D" strokeWidth="1.4" />
        <circle cx="18" cy="19" r="5" fill="#991B1B" stroke="#FCA5A5" strokeWidth="1.2" />
        <text x="18" y="22.5" textAnchor="middle" fill="#FEF2F2" fontSize="9.5" fontWeight="800" fontFamily="monospace">?</text>
      </svg>
    );
  }

  switch (itemId) {
    case 'bm_overdrive':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <rect x="11" y="5" width="14" height="26" rx="3.5" fill="#2A1408" stroke={active ? '#34D399' : '#F97316'} strokeWidth="1.6" />
          <rect x="14" y="9" width="8" height="18" rx="2" fill="#F97316" fillOpacity="0.32" />
          <path d="M18 11C21 15 22 18 18 24C14 18 15 15 18 11Z" fill="#FDE047" />
          <path d="M8 12H11M8 24H11M25 12H28M25 24H28" stroke="#FB923C" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bm_boss_breaker':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <path d="M7 25L14 18M22 18L29 11" stroke="#A8A29E" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="4 3" />
          <path d="M15 12L17 16M21 20L23 24M12 20L15 19M21 17L24 16" stroke="#FBBF24" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="18" cy="18" r="5.5" fill="#991B1B" stroke="#FDE68A" strokeWidth="1.5" />
          <path d="M18 14.5V21.5M16 15.5H20M16 20.5H20" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'bm_silver_bullets':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <circle cx="18" cy="18" r="14" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M13 8C15.5 11.5 15.5 15 15.5 26H10.5C10.5 15 10.5 11.5 13 8Z" fill="#E2E8F0" stroke="#38BDF8" strokeWidth="1.2" />
          <path d="M23 8C25.5 11.5 25.5 15 25.5 26H20.5C20.5 15 20.5 11.5 23 8Z" fill="#F8FAFC" stroke="#7DD3FC" strokeWidth="1.2" />
          <rect x="10.5" y="19" width="5" height="2.2" fill="#38BDF8" />
          <rect x="20.5" y="19" width="5" height="2.2" fill="#38BDF8" />
          <path d="M18 4V9M18 27V32M4 18H8M28 18H32" stroke="#7DD3FC" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'bm_smuggled_map_symbol':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <rect x="5" y="7" width="26" height="22" rx="3" fill="#23190B" stroke="#F59E0B" strokeWidth="1.4" />
          <path d="M10 22L15 14L21 19L26 12" stroke="#FCD34D" strokeWidth="1.4" />
          <circle cx="10" cy="22" r="2" fill="#FEF08A" />
          <circle cx="15" cy="14" r="2" fill="#FBBF24" />
          <circle cx="21" cy="19" r="2" fill="#FBBF24" />
          <circle cx="26" cy="12" r="2.2" fill="#FEF08A" />
        </svg>
      );
    case 'bm_smuggled_map_pattern':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <rect x="5" y="7" width="26" height="22" rx="3" fill="#241013" stroke="#FB7185" strokeWidth="1.4" />
          <path d="M10 12H26M10 18H26M10 24H26M14 10V26M22 10V26" stroke="#FDA4AF" strokeOpacity="0.45" strokeWidth="1" />
          <path d="M10 12L18 18L26 12M10 24L18 18L26 24" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="2.2" fill="#FFE4E6" />
        </svg>
      );
    case 'bm_smuggled_map_luck':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <circle cx="18" cy="18" r="12.5" fill="#0B1E17" stroke="#34D399" strokeWidth="1.4" />
          <circle cx="18" cy="18" r="7.5" stroke="#6EE7B7" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 2" />
          <path d="M18 6.5L20.6 15.4L29.5 18L20.6 20.6L18 29.5L15.4 20.6L6.5 18L15.4 15.4L18 6.5Z" fill="#34D399" fillOpacity="0.85" />
          <circle cx="18" cy="18" r="2.2" fill="#ECFDF5" />
        </svg>
      );
    case 'bm_iron_anchor':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <circle cx="18" cy="9" r="3" stroke="#FBBF24" strokeWidth="1.8" />
          <path d="M18 12V28M12 16H24M9 22C11 28 25 28 27 22" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7.5 22.5L9.5 20.5L11.5 23M24.5 23L26.5 20.5L28.5 22.5" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bm_gilded_cannon':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <path d="M6 22L23 11L27 17L10 28L6 22Z" fill="#451A03" stroke="#FBBF24" strokeWidth="1.6" />
          <circle cx="26" cy="13" r="4.5" fill="#FEF08A" fillOpacity="0.88" stroke="#F59E0B" strokeWidth="1.3" />
          <path d="M26 6V8M32 13H30M30.5 8.5L29 10" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="11" cy="26" r="3.5" fill="#78350F" stroke="#F59E0B" strokeWidth="1.4" />
        </svg>
      );
    case 'bm_admiral_pact':
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <path d="M9 6H27V30L18 26.5L9 30V6Z" fill="#2A0C12" stroke="#EF4444" strokeWidth="1.5" />
          <path d="M13 11H23M13 15H21" stroke="#FCA5A5" strokeOpacity="0.65" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="18" cy="21" r="4.2" fill="#DC2626" stroke="#FDE68A" strokeWidth="1.2" />
          <path d="M18 18.6V23.4" stroke="#FEF2F2" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    default:
      // bm_trait_emblem: Grand Inquisitorial Rosette (=I=)
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" fill="none">
          <circle cx="18" cy="18" r="13" fill="#290D0E" stroke="#F59E0B" strokeWidth="1.6" />
          <path d="M18 7V29M12.5 9.5H23.5M12.5 26.5H23.5M11 18H25" stroke="#FDE68A" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="18" cy="18" r="3.6" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.3" />
        </svg>
      );
  }
};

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
  const [purchaseFx, setPurchaseFx] = useState<BlackMarketPurchaseEvent | null>(null);
  const [pulsingCardId, setPulsingCardId] = useState<string | null>(null);
  const [spendFloat, setSpendFloat] = useState<{ seq: number; cost: number } | null>(null);
  const [vaultShaking, setVaultShaking] = useState(false);
  const purchaseSeqRef = useRef(0);
  const fxTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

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
    contrabandTier >= 5
      ? 10
      : contrabandTier === 4
        ? 8
        : contrabandTier === 3
          ? 6
          : contrabandTier === 2
            ? 4
            : contrabandTier === 1
              ? 2
              : 0;

  const mapScale = getContrabandMapScale(contrabandTier);
  const mapPct = Math.round(mapScale * 100);
  const isMapFull = mapScale >= 1;

  const effectiveSymBonus = Math.round(buffs.symbolMultBonus * mapScale * 100) / 100;
  const effectivePatBonus = Math.round(buffs.patternMultBonus * mapScale * 100) / 100;
  const effectiveLuckBonus = Math.round(buffs.luckBonus * mapScale * 10) / 10;

  const tacticalItems = BLACK_MARKET_ITEMS.filter((i) => i.category === 'tactical');
  const mapItems = BLACK_MARKET_ITEMS.filter((i) => i.id.startsWith('bm_smuggled_map_'));
  const relicItems = BLACK_MARKET_ITEMS.filter(
    (i) => i.category === 'smuggled' && !i.id.startsWith('bm_smuggled_map_')
  );

  const triggerPurchaseFeedback = (
    item: (typeof BLACK_MARKET_ITEMS)[number],
    effectiveCost: number,
    traitId?: TraitId
  ) => {
    const seq = (purchaseSeqRef.current += 1);
    let headline = 'ĐÃ TRƯNG DỤNG CẤM VẬT';
    let subline = item.name;
    let accentHex = '#F59E0B';
    let heavyShake = false;

    switch (item.id) {
      case 'bm_overdrive':
        headline = 'MELTA QUÁ TẢI · ĐÃ NẠP';
        subline = '×1.25 Tổng Thưởng Cuối trọn Đợt';
        accentHex = '#FB923C';
        heavyShake = true;
        break;
      case 'bm_boss_breaker':
        headline = 'SẮC LỆNH HỦY XIỀNG · ĐÃ BAN';
        subline = 'Phá 100% Xiềng Xích & Miễn Thuế Trùm';
        accentHex = '#FBBF24';
        heavyShake = true;
        break;
      case 'bm_silver_bullets':
        headline = 'ĐẠN BẠC PSYCANNON · ĐÃ LÊN NÒNG';
        subline = 'Bắn hạ 100% Ngôi Sao · Thưởng +6 LĐ / Ngôi Sao';
        accentHex = '#7DD3FC';
        break;
      case 'bm_smuggled_map_symbol':
        headline = `BẢN ĐỒ TINH TÚ (${mapPct}%)`;
        subline = `+${(0.64 * mapScale).toFixed(2)}× Ký Hiệu · +1% Thuế quay`;
        accentHex = '#FBBF24';
        break;
      case 'bm_smuggled_map_pattern':
        headline = `BẢN ĐỒ CHIẾN THUẬT (${mapPct}%)`;
        subline = `+${(0.72 * mapScale).toFixed(2)}× Đội Hình · +1% Thuế quay`;
        accentHex = '#FB7185';
        break;
      case 'bm_smuggled_map_luck':
        headline = `BẢN ĐỒ WARP (${mapPct}%)`;
        subline = `+${(4.8 * mapScale).toFixed(1)} Phúc Đức · +1% Thuế quay`;
        accentHex = '#34D399';
        break;
      case 'bm_iron_anchor':
        headline = 'MỎ NEO QUÁ TẢI · ĐÃ THẢ';
        subline = '+1 Lượt Quay Vĩnh Viễn mỗi Đợt';
        accentHex = '#F59E0B';
        heavyShake = true;
        break;
      case 'bm_gilded_cannon':
        headline = 'GIẢI ẤN: ĐẠI PHÁO NOVA';
        subline = 'Thánh Tích Hoàng Kim đã vào Bàn Thờ!';
        accentHex = '#FDE047';
        heavyShake = true;
        break;
      case 'bm_admiral_pact':
        headline = 'HIỆP ƯỚC THẨM PHÁN · ĐÃ KÝ';
        subline = '+1 Ô Thánh Tích · +18% Thưởng Cuối';
        accentHex = '#F87171';
        heavyShake = true;
        break;
      case 'bm_trait_emblem':
        headline = 'HOA HỒNG ẤN TÒA DỊ GIÁO';
        subline = traitId
          ? `+1 Mốc Vĩnh Viễn: ${TRAITS[traitId].name}`
          : '+1 Mốc Binh Chủng Vĩnh Viễn';
        accentHex = '#FDE68A';
        heavyShake = true;
        break;
    }

    setPurchaseFx({
      seq,
      itemId: item.id,
      itemName: item.name,
      cost: effectiveCost,
      headline,
      subline,
      accentHex,
      selectedTraitName: traitId ? TRAITS[traitId]?.name : undefined,
    });
    setPulsingCardId(item.id);
    setSpendFloat({ seq, cost: effectiveCost });

    if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
    fxTimerRef.current = window.setTimeout(() => {
      setPurchaseFx((cur) => (cur && cur.seq === seq ? null : cur));
    }, 1300);

    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsingCardId(null);
    }, 560);

    if (heavyShake) {
      setVaultShaking(true);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setVaultShaking(false), 280);
    }
  };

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
    const isSmuggledMap = item.id.startsWith('bm_smuggled_map_');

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

    const isPulsing = pulsingCardId === item.id;

    // Map live scaled per-purchase preview
    const mapMeta =
      item.id === 'bm_smuggled_map_symbol'
        ? {
            currentText: `+${(0.64 * mapScale).toFixed(2)}×`,
            fullText: '+0.64×',
            unit: 'Ký hiệu / tấm',
            accent: 'text-amber-300',
            barColor: 'bg-amber-400',
          }
        : item.id === 'bm_smuggled_map_pattern'
          ? {
              currentText: `+${(0.72 * mapScale).toFixed(2)}×`,
              fullText: '+0.72×',
              unit: 'Đội hình / tấm',
              accent: 'text-rose-300',
              barColor: 'bg-rose-400',
            }
          : item.id === 'bm_smuggled_map_luck'
            ? {
                currentText: `+${(4.8 * mapScale).toFixed(1)}`,
                fullText: '+4.8',
                unit: 'Phúc Đức / tấm',
                accent: 'text-emerald-300',
                barColor: 'bg-emerald-400',
              }
            : null;

    const isSilverCard = item.id === 'bm_silver_bullets';

    return (
      <div
        key={item.id}
        className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all duration-150 ${
          isTraitEmblem ? 'md:col-span-2 ' : ''
        }${isPulsing ? 'animate-bm-card-pulse ring-2 ring-amber-300/80 ' : ''}${
          isTacticalActive
            ? isSilverCard
              ? 'border-sky-300/75 bg-gradient-to-b from-[#0E1E2B]/90 via-[#101822] to-[#0C1016] shadow-[0_0_24px_rgba(56,189,248,0.16)]'
              : 'border-emerald-400/70 bg-gradient-to-b from-emerald-950/60 to-[#0F1712] shadow-[0_0_20px_rgba(52,211,153,0.14)]'
            : item.category === 'tactical'
              ? isSilverCard
                ? 'border-sky-400/35 bg-gradient-to-b from-[#131922] to-[#110F10] hover:border-sky-300/60'
                : 'border-amber-500/35 bg-gradient-to-b from-[#1E1610] to-[#140F0C] hover:border-amber-400/60'
              : isSmuggledMap
                ? 'border-amber-600/30 bg-gradient-to-b from-[#1B1410] to-[#120D0B] hover:border-amber-400/55'
                : item.requiredTier === 6
                  ? 'border-red-500/45 bg-gradient-to-b from-[#251011] to-[#130C0C] hover:border-red-400/70'
                  : 'border-orange-500/35 bg-gradient-to-b from-[#1F140E] to-[#130D0B] hover:border-orange-400/60'
        } ${tierLocked ? 'opacity-60' : ''}`}
      >
        <div>
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="mt-0.5 rounded-lg border border-white/10 bg-[#0B0807]/85 p-1 shrink-0 shadow-inner">
                <BlackMarketItemEmblem
                  itemId={item.id}
                  isHidden={isHiddenCharm}
                  active={isTacticalActive}
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display font-bold text-sm leading-snug text-[#FFF4E4]">
                    {displayName}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-stone-400">
                  <span className={tierLocked ? 'text-red-400 font-semibold' : 'text-amber-200/80'}>
                    Mốc ({item.requiredTier})
                  </span>
                  {isTacticalActive && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className={isSilverCard ? 'font-bold text-sky-300' : 'font-bold text-emerald-300'}>
                        Đang nạp
                      </span>
                    </>
                  )}
                  {maxedOut && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 font-bold text-emerald-400">
                        <Check className="h-3 w-3" /> Đã tối đa
                      </span>
                    </>
                  )}
                  {!maxedOut && item.maxPurchases !== undefined && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-stone-300">
                        {boughtCount}/{item.maxPurchases}
                      </span>
                    </>
                  )}
                </div>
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

          {/* Dedicated Live Scaling Readout for the 3 Smuggled Maps */}
          {mapMeta ? (
            <div className="mt-3 space-y-2">
              <div className="flex items-baseline justify-between gap-2 border-y border-stone-800/90 py-2">
                <div>
                  <span className={`font-mono-num text-base font-extrabold ${mapMeta.accent}`}>
                    {mapMeta.currentText}
                  </span>
                  <span className="ml-1.5 text-[11px] text-stone-400">
                    {mapMeta.unit}
                  </span>
                </div>
                <div className="font-mono-num text-[11px] text-right">
                  {isMapFull ? (
                    <span className="font-bold text-emerald-300">FULL 100%</span>
                  ) : (
                    <span className="text-stone-400">
                      Mốc 8+: <strong className="text-amber-200">{mapMeta.fullText}</strong>
                    </span>
                  )}
                </div>
              </div>

              {/* Clean 4-breakpoint scaling ladder (Mốc 2 -> 4 -> 6 -> 8+) */}
              <div className="grid grid-cols-4 gap-1 font-mono-num text-[10px]">
                {[
                  { tier: 1, label: 'M2', pct: '35%' },
                  { tier: 2, label: 'M4', pct: '55%' },
                  { tier: 3, label: 'M6', pct: '75%' },
                  { tier: 4, label: 'M8+', pct: '100%' },
                ].map((step) => {
                  const isCurrent =
                    (step.tier < 4 && contrabandTier === step.tier) ||
                    (step.tier === 4 && contrabandTier >= 4);
                  const reached = contrabandTier >= step.tier;
                  return (
                    <div
                      key={step.label}
                      className={`rounded px-1.5 py-1 text-center transition-colors ${
                        isCurrent
                          ? 'bg-amber-400/20 text-amber-200 font-bold ring-1 ring-amber-400/60'
                          : reached
                            ? 'bg-stone-800/70 text-stone-300'
                            : 'bg-stone-900/60 text-stone-500'
                      }`}
                    >
                      {step.label} {step.pct}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-400">
                <span>Đổi lại: <strong className="text-red-300">+1%</strong> thuế quay</span>
                <div className="flex items-center gap-1" aria-label={`Đã mua ${boughtCount} trên 7`}>
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-2.5 rounded-sm transition-colors ${
                        i < boughtCount ? mapMeta.barColor : 'bg-stone-800'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-2.5 text-xs leading-relaxed text-stone-300">
              {displayDesc}
            </p>
          )}

          {isTraitEmblem && showTraitPicker && !tierLocked && (
            <div className="mt-3 rounded-lg border border-amber-500/35 bg-[#0C0907] p-3">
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
              triggerPurchaseFeedback(item, effectiveCost, selectedTraitId);
              setShowTraitPicker(false);
              setSelectedTraitId(null);
            }}
            disabled={!canBuy || !selectedTraitId}
            className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 px-4 text-xs font-bold transition-all whitespace-nowrap ${
              canBuy && selectedTraitId
                ? 'bg-amber-400 text-[#120E05] hover:bg-amber-300 active:scale-[0.98] cursor-pointer shadow-[0_4px_16px_rgba(251,191,36,0.28)]'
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
              if (!canBuy) return;
              onBuyItem(item.id);
              triggerPurchaseFeedback(item, effectiveCost);
            }}
            disabled={!canBuy}
            className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 px-4 text-xs font-bold transition-all whitespace-nowrap ${
              canBuy
                ? item.category === 'tactical'
                  ? isSilverCard
                    ? 'bg-gradient-to-r from-sky-300 to-slate-100 text-[#0A1320] hover:brightness-110 active:scale-[0.98] cursor-pointer shadow-[0_4px_18px_rgba(56,189,248,0.28)]'
                    : 'bg-gradient-to-r from-amber-500 to-amber-400 text-[#160B02] hover:brightness-110 active:scale-[0.98] cursor-pointer shadow-[0_4px_16px_rgba(245,158,11,0.25)]'
                  : 'bg-gradient-to-r from-[#B91C1C] to-[#DC2626] text-amber-50 hover:brightness-110 active:scale-[0.98] cursor-pointer shadow-[0_4px_16px_rgba(220,38,38,0.28)]'
                : 'bg-[#201915] text-stone-500 cursor-not-allowed'
            }`}
          >
            {tierLocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span>Cần Tòa Dị Giáo Đen ({item.requiredTier})</span>
              </>
            ) : isTacticalActive ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Đã nạp sẵn sàng</span>
              </>
            ) : maxedOut ? (
              <span>Đã đạt giới hạn mua</span>
            ) : needsOpenSlot ? (
              <span>Bàn Thờ đã đầy ({usedSlots}/{maxSlots})</span>
            ) : blackCoins < effectiveCost ? (
              <span>Thiếu {effectiveCost - blackCoins} Lệnh Đen</span>
            ) : item.category === 'tactical' ? (
              <span>Nạp Quân Giới · {effectiveCost} LĐ</span>
            ) : isTraitEmblem ? (
              <span>Chọn Binh Chủng · {effectiveCost} LĐ</span>
            ) : (
              <span>Mua Vật Phẩm · {effectiveCost} LĐ</span>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050403]/92 p-3 sm:p-5 backdrop-blur-sm">
      <div
        className={`relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-500/35 bg-[#0F0B09] shadow-[0_28px_80px_rgba(0,0,0,0.95),0_0_50px_rgba(153,27,27,0.22)] ${
          vaultShaking ? 'animate-bm-vault-shake' : ''
        }`}
      >
        {/* Subtle Gothic Crimson-Gold Ambient Illumination & Corner Brass Filigree */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 68% 36% at 50% 0%, rgba(185, 28, 28, 0.22), transparent 68%), radial-gradient(circle at 85% 95%, rgba(217, 119, 6, 0.10), transparent 46%)',
          }}
          aria-hidden="true"
        />
        <svg className="pointer-events-none absolute left-2 top-2 h-5 w-5 text-amber-500/55" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M1 12V1H12" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 8V4H8" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg className="pointer-events-none absolute right-2 top-2 h-5 w-5 text-amber-500/55" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M19 12V1H8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 8V4H12" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Item-Specific 60fps Purchase FX Overlay */}
        <BlackMarketPurchaseFx event={purchaseFx} />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-b border-amber-500/20 bg-gradient-to-r from-[#1A0D0C] via-[#150E0B] to-[#1A0E0B] px-5 py-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Inquisitorial Rosette (=I=) Seal */}
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/45 bg-gradient-to-b from-[#330E0E] to-[#160808] shadow-[0_0_20px_rgba(220,38,38,0.3)]">
              <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none">
                <circle cx="18" cy="18" r="14" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 2" />
                <path d="M18 6V30M12 8.5H24M12 27.5H24M11 18H25" stroke="#FDE68A" strokeWidth="2.1" strokeLinecap="round" />
                <circle cx="18" cy="18" r="3.4" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-amber-100">
                Kho Mật Tòa Dị Giáo
              </h2>
              <p className="text-xs text-stone-400 truncate">
                Quân giới đặc chủng &amp; cấm vật thẩm quyền cao — giao dịch bằng Lệnh Đen.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Live Lệnh Đen Vault Counter with Spend Flyout */}
            <div className="relative flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#0A0706]/90 px-3.5 py-2">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none">
                <circle cx="12" cy="12" r="9.5" fill="#7F1D1D" stroke="#F59E0B" strokeWidth="1.5" />
                <path d="M12 6.5V17.5M9 8H15M9 16H15" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <div className="leading-tight">
                <div className="text-[10px] text-stone-400">Lệnh Đen hiện có</div>
                <div className="font-mono-num text-base font-extrabold text-[#FB923C]">
                  {blackCoins} LĐ
                </div>
              </div>
              {spendFloat && (
                <span
                  key={`spend-${spendFloat.seq}`}
                  className="animate-bm-spend-float pointer-events-none absolute -top-3 right-2 font-mono-num text-xs font-extrabold text-red-400 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                >
                  −{spendFloat.cost} LĐ
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-700/80 bg-stone-900/70 p-2.5 text-stone-300 hover:border-amber-400/50 hover:bg-white/5 hover:text-white cursor-pointer transition-colors"
              aria-label="Đóng Kho Mật Tòa Dị Giáo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Inquisitorial Authority Ladder & Active Buffs Ledger */}
        <div className="relative z-10 border-b border-stone-800/90 bg-[#0B0807] px-5 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-stone-400">Thẩm quyền Tòa Dị Giáo:</span>
              {contrabandTier < 1 ? (
                <span className="inline-flex items-center gap-1 font-semibold text-red-400">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Chưa kích mốc (2)</span>
                </span>
              ) : (
                <span className="font-mono-num font-bold text-amber-200">
                  Mốc ({activeBreakpointNum})
                </span>
              )}
              <span className="text-stone-600" aria-hidden="true">·</span>
              <span className="font-mono-num text-stone-300">
                Hiệu lực Bản Đồ:{' '}
                <strong className={isMapFull ? 'text-emerald-300' : 'text-amber-300'}>
                  {mapPct}%{isMapFull ? ' (FULL)' : ''}
                </strong>
              </span>
              {contrabandDiscount > 0 && (
                <>
                  <span className="text-stone-600" aria-hidden="true">·</span>
                  <span className="font-mono-num font-bold text-emerald-400">
                    Giảm -{Math.round(contrabandDiscount * 100)}% giá
                  </span>
                </>
              )}
            </div>

            {/* Clean 5-tier authority indicator */}
            <div className="flex items-center gap-1 font-mono-num text-[10px]">
              {[
                { bp: 2, tier: 1, tag: 'M2 · 35%' },
                { bp: 4, tier: 2, tag: 'M4 · 55%' },
                { bp: 6, tier: 3, tag: 'M6 · 75%' },
                { bp: 8, tier: 4, tag: 'M8+ · 100%' },
              ].map((step) => {
                const isCur =
                  (step.tier < 4 && contrabandTier === step.tier) ||
                  (step.tier === 4 && contrabandTier >= 4);
                const unlocked = contrabandTier >= step.tier;
                return (
                  <span
                    key={step.bp}
                    className={`rounded px-2 py-0.5 transition-colors ${
                      isCur
                        ? 'bg-amber-500/20 text-amber-200 font-bold ring-1 ring-amber-400/60'
                        : unlocked
                          ? 'text-stone-300 bg-stone-800/60'
                          : 'text-stone-600 bg-stone-900/60'
                    }`}
                  >
                    {step.tag}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Effective Vault Bonuses Readout */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-stone-800/70 pt-2 font-mono-num text-[11px] text-stone-300">
            <span className="text-stone-500 font-sans">Đang hưởng:</span>
            <span className="text-amber-300">+{effectiveSymBonus.toFixed(2)}× Ký hiệu</span>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <span className="text-rose-200">+{effectivePatBonus.toFixed(2)}× Đội hình</span>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <span className="text-emerald-300">+{effectiveLuckBonus.toFixed(1)} Phúc Đức</span>
            {buffs.extraSpins > 0 && (
              <>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="text-yellow-300">+{buffs.extraSpins} Lượt</span>
              </>
            )}
            {buffs.extraSlots > 0 && (
              <>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="text-orange-300">+{buffs.extraSlots} Ô</span>
              </>
            )}
            {buffs.finalMultBonus > 0 && (
              <>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="text-fuchsia-300">+{Math.round(buffs.finalMultBonus * 100)}% Cuối</span>
              </>
            )}
            {buffs.taxPenalty > 0 && (
              <>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="text-red-400">
                  +{(buffs.taxPenalty * 100).toFixed(1).replace(/\.0$/, '')}% Thuế
                </span>
              </>
            )}
            {buffs.sixRiskPenalty > 0 && (
              <>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="text-red-400">+{buffs.sixRiskPenalty.toFixed(1)}% Ngôi Sao</span>
              </>
            )}
            {traitEmblemEntries.map(([tId, n]) => (
              <React.Fragment key={tId}>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="text-amber-200">+{n} {TRAITS[tId].name}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Vault Inventory Sections */}
        <div className="relative z-10 vault-scroll flex-1 space-y-6 overflow-y-auto p-5">
          {/* Section 1: Tactical Boss-Counter Ordnance */}
          <section>
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crosshair className="h-4 w-4 text-amber-400 shrink-0" />
                <h3 className="font-display text-sm font-bold tracking-wide text-amber-200">
                  Quân Giới Tác Chiến
                </h3>
              </div>
              <span className="text-[11px] text-stone-400">
                Tái nạp mỗi Đợt / Chiến Dịch
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {tacticalItems.map(renderCard)}
            </div>
          </section>

          {/* Section 2: Smuggled Star-Charts (Scale with Breakpoints -> Full at 8+) */}
          <section>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
                <h3 className="font-display text-sm font-bold tracking-wide text-amber-100">
                  Hải Đồ Cấm Vĩnh Viễn
                </h3>
              </div>
              <span className="text-[11px] text-stone-400">
                Chỉ số tự tăng theo mốc Tòa Dị Giáo · Đạt{' '}
                <strong className="text-emerald-300">Mốc 8+</strong> mở khóa 100% sức mạnh
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {mapItems.map(renderCard)}
            </div>
          </section>

          {/* Section 3: High-Clearance Forbidden Relics */}
          <section>
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Skull className="h-4 w-4 text-red-400 shrink-0" />
                <h3 className="font-display text-sm font-bold tracking-wide text-red-200">
                  Cấm Vật Thẩm Quyền Cao
                </h3>
              </div>
              <span className="text-[11px] text-stone-400">
                Bền vững suốt toàn Chiến Dịch
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {relicItems.map(renderCard)}
            </div>
          </section>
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
