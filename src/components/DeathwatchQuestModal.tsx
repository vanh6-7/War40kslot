import React, { useMemo, useState } from 'react';
import {
  DEATHWATCH_TIER_META,
  formatDeathwatchReward,
  getQuestPenaltyHp,
} from '../data/deathwatchQuests';
import { SYMBOLS } from '../data/symbols';
import {
  ComputedStats,
  CoreSymbolId,
  DeathwatchQuestInstance,
  DeathwatchQuestKind,
  DeathwatchState,
} from '../types/game';
import { TraitPixelAvatar } from './PixelAvatars';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Crown,
  Flame,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';

interface DeathwatchQuestModalProps {
  state: DeathwatchState;
  stats: ComputedStats;
  deadline: number;
  roundsUsed: number;
  roundInProgress: boolean;
  hasArtemis: boolean;
  hasSeal: boolean;
  edictFreeRerollReady?: boolean;
  onSelectQuests: (uids: string[]) => void;
  onRerollOffers: () => void;
  onClose: () => void;
}

const KIND_LABEL: Record<DeathwatchQuestKind, string> = {
  counter: 'Tích Lũy',
  single_spin: 'Đỉnh 1 Lượt',
  restriction: 'Kỷ Luật Nghiêm',
  payoff: 'Nộp Cống',
};

function isRewardScalableByArtemis(kind: DeathwatchQuestInstance['reward']['kind']): boolean {
  return (
    kind !== 'extra_slot' &&
    kind !== 'extra_spin' &&
    kind !== 'red_charge' &&
    kind !== 'tickets_now'
  );
}

export const DeathwatchQuestModal: React.FC<DeathwatchQuestModalProps> = ({
  state,
  stats,
  deadline,
  roundsUsed,
  roundInProgress,
  hasArtemis,
  hasSeal,
  edictFreeRerollReady = false,
  onSelectQuests,
  onRerollOffers,
  onClose,
}) => {
  const [selectedUids, setSelectedUids] = useState<string[]>([]);

  const activeUidSet = useMemo(
    () => new Set(state.activeQuests.map((q) => q.uid)),
    [state.activeQuests],
  );
  const activeQuestIdSet = useMemo(
    () => new Set(state.activeQuests.map((q) => q.questId)),
    [state.activeQuests],
  );

  const remainingOffers = useMemo(
    () =>
      state.offeredQuests.filter(
        (q) => !activeUidSet.has(q.uid) && !activeQuestIdSet.has(q.questId),
      ),
    [state.offeredQuests, activeUidSet, activeQuestIdSet],
  );

  const isInitialPickMode =
    roundsUsed === 0 &&
    !roundInProgress &&
    state.activeQuests.length === 0 &&
    state.offeredQuests.length > 0;

  const isSubQuestPickMode =
    !isInitialPickMode &&
    state.subQuestOffered &&
    !state.subQuestClaimed &&
    remainingOffers.length > 0;

  const maxPick = isSubQuestPickMode ? 1 : Math.max(1, stats.deathwatchMaxActive);
  const canReroll = isInitialPickMode && (state.rerollsLeft > 0 || edictFreeRerollReady);

  const toggleSelect = (uid: string) => {
    if (maxPick === 1) {
      onSelectQuests([uid]);
      return;
    }
    setSelectedUids((prev) => {
      if (prev.includes(uid)) {
        return prev.filter((id) => id !== uid);
      }
      if (prev.length >= maxPick) {
        return [...prev.slice(1), uid];
      }
      return [...prev, uid];
    });
  };

  const permSummaryChips = useMemo(() => {
    const p = state.permBonuses;
    const m = stats.deathwatchPermMult || 1;
    const chips: string[] = [];
    if (p.symMult > 0) chips.push(`+${(p.symMult * m).toFixed(2)}× Ký hiệu`);
    if (p.patMult > 0) chips.push(`+${(p.patMult * m).toFixed(2)}× Đội hình`);
    if (p.luck > 0) chips.push(`+${Math.round(p.luck * m)} Phúc Đức`);
    if (p.finalMultBonus > 0) chips.push(`+${Math.round(p.finalMultBonus * m * 100)}% Thưởng cuối`);
    if (p.bigPatternFlat > 0) chips.push(`+${(p.bigPatternFlat * m).toFixed(1)} Đại Trận ≥5 ô`);
    for (const [symId, val] of Object.entries(p.symbolValueAdds)) {
      if (val && val > 0) {
        const symName = SYMBOLS[symId as CoreSymbolId]?.shortName ?? symId;
        chips.push(`+${Math.round(val * m)} gốc ${symName}`);
      }
    }
    if (p.maxHp > 0) chips.push(`+${p.maxHp} Sinh Lực tối đa`);
    if (p.shieldPerDeadline > 0) chips.push(`+${p.shieldPerDeadline} Giáp/Chiến Dịch`);
    if (p.extraSlots > 0) chips.push(`+${p.extraSlots} Ô Thánh Tích`);
    if (p.extraSpins > 0) chips.push(`+${p.extraSpins} Lượt/Đợt`);
    if (p.extraRedCharges > 0) chips.push(`+${p.extraRedCharges} Năng lượng Khai Hỏa`);
    return chips;
  }, [state.permBonuses, stats.deathwatchPermMult]);

  const cardsToDisplay: DeathwatchQuestInstance[] = isInitialPickMode
    ? state.offeredQuests
    : isSubQuestPickMode
      ? remainingOffers
      : state.activeQuests;

  const renderQuestCard = (q: DeathwatchQuestInstance, selectable: boolean) => {
    const tierMeta = DEATHWATCH_TIER_META[q.tier];
    const isPicked = selectedUids.includes(q.uid);
    const penaltyHp = getQuestPenaltyHp(
      q.tier,
      stats.deathwatchTier,
      stats.deathwatchPenaltyReduction,
      stats.deathwatchPenaltyImmunity,
    );
    const extraTickets = stats.deathwatchExtraTicketsByTier[q.tier - 1] ?? 0;
    const artemisScale = hasArtemis && q.tier >= 3 && isRewardScalableByArtemis(q.reward.kind) ? 2 : 1;
    const rewardDisplay = formatDeathwatchReward(q.reward, artemisScale);
    const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));

    return (
      <div
        key={q.uid}
        onClick={selectable && maxPick > 1 ? () => toggleSelect(q.uid) : undefined}
        className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all bg-gradient-to-b ${tierMeta.bgClass} ${
          isPicked
            ? 'border-amber-300 ring-2 ring-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.35)]'
            : q.status === 'completed'
              ? 'border-emerald-400/80 shadow-[0_0_18px_rgba(52,211,153,0.22)]'
              : q.status === 'failed'
                ? 'border-rose-500/70 opacity-80'
                : `${tierMeta.borderClass}`
        } ${selectable && maxPick > 1 ? 'cursor-pointer hover:brightness-110' : ''}`}
      >
        <div>
          {/* Top badges */}
          <div className="flex items-center justify-between gap-1.5">
            <span
              className={`rounded border px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider ${tierMeta.badgeClass}`}
            >
              {tierMeta.label}
            </span>
            <span className="rounded border border-white/10 bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold text-stone-300">
              {KIND_LABEL[q.kind]}
            </span>
          </div>

          {/* Title & Condition */}
          <h3 className="mt-3 font-display text-base font-bold text-stone-100 leading-snug">
            {q.name}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
            {q.description}
          </p>

          {/* Progress bar when active / completed / failed */}
          {!selectable && (
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="text-stone-400">Tiến độ</span>
                <span
                  className={
                    q.status === 'completed'
                      ? 'font-bold text-emerald-300'
                      : q.status === 'failed'
                        ? 'font-bold text-rose-400'
                        : 'font-bold text-amber-200'
                  }
                >
                  {q.status === 'completed'
                    ? 'HOÀN THÀNH ✓'
                    : q.status === 'failed'
                      ? 'THẤT BẠI ✕'
                      : `${q.progress}/${q.target}${q.kind === 'single_spin' || q.questId === 'dw_t1_r1_45pct' || q.questId === 'dw_t4_double_debt_r1' ? (q.target >= 40 ? '%' : '') : ''}`}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/60 border border-white/10">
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
          )}

          {/* Reward block */}
          <div className="mt-3 rounded-lg border border-amber-400/25 bg-black/50 p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                Phần Thưởng Vĩnh Viễn
              </span>
              {artemisScale > 1 && (
                <span className="rounded bg-amber-500/25 px-1 py-0.5 font-mono-num text-[9px] text-amber-200">
                  Artemis ×2
                </span>
              )}
            </div>
            <div className="font-mono-num text-[11.5px] font-bold text-amber-100 leading-snug">
              {rewardDisplay}
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5 font-mono-num text-[10px]">
              {extraTickets > 0 && (
                <span className="rounded border border-emerald-400/35 bg-emerald-950/50 px-1.5 py-0.5 text-emerald-200">
                  +{extraTickets} Lệnh Ấn
                </span>
              )}
              {stats.deathwatchTier >= 3 && (
                <span className="rounded border border-sky-400/35 bg-sky-950/50 px-1.5 py-0.5 text-sky-200">
                  +{stats.deathwatchTier >= 5 && q.tier >= 3 ? '25%' : '15%'} thưởng cuối Chiến Dịch này
                </span>
              )}
              {hasSeal && (
                <span className="rounded border border-amber-400/35 bg-amber-950/50 px-1.5 py-0.5 text-amber-200">
                  Xong Đợt 1: ×1.3
                </span>
              )}
            </div>
          </div>

          {/* Discipline Penalty block */}
          <div
            className={`mt-2 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-mono-num ${
              penaltyHp === 0
                ? 'border-emerald-400/30 bg-emerald-950/35 text-emerald-200'
                : 'border-rose-500/35 bg-rose-950/35 text-rose-200'
            }`}
          >
            <span className="inline-flex items-center gap-1 font-semibold">
              {penaltyHp === 0 ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                  <span>Miễn phạt kỷ luật</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                  <span>Phạt nếu trượt</span>
                </>
              )}
            </span>
            <span className="font-bold shrink-0">
              {penaltyHp === 0 ? '0 Sinh Lực' : `-${penaltyHp} Sinh Lực`}
            </span>
          </div>

          {q.canBoostProgress && (
            <div className="mt-1.5 text-[10px] text-slate-400">
              ✦ Dụ Lệnh Thẩm Phán (R) có thể cộng +1 tiến độ nhiệm vụ này.
            </div>
          )}
        </div>

        {/* Action footer on card */}
        {selectable && (
          <div className="mt-4 pt-2 border-t border-white/10">
            {maxPick === 1 ? (
              <button
                type="button"
                onClick={() => onSelectQuests([q.uid])}
                className="w-full rounded-lg border border-slate-300/60 bg-gradient-to-b from-slate-200/20 to-red-950/60 py-2 text-xs font-bold uppercase tracking-wider text-white transition-all hover:border-amber-300 hover:brightness-115 active:scale-[0.98] cursor-pointer"
              >
                {isSubQuestPickMode ? 'Nhận Nhiệm Vụ Phụ' : 'Nhận Thánh Lệnh Này'}
              </button>
            ) : (
              <div
                className={`flex w-full items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                  isPicked
                    ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                    : 'border-white/15 bg-black/40 text-stone-300'
                }`}
              >
                {isPicked ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-amber-300" />
                    <span>Đã Chọn ({selectedUids.indexOf(q.uid) + 1}/{maxPick})</span>
                  </>
                ) : (
                  <span>Chọn Nhiệm Vụ ({selectedUids.length}/{maxPick})</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060504]/92 p-3 sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-6xl overflow-y-auto vault-scroll rounded-2xl border border-slate-400/45 bg-[#121114] p-5 sm:p-7 shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/45 bg-[#0A0A0D] shadow-[0_0_16px_rgba(239,68,68,0.28)]">
              <TraitPixelAvatar
                traitId="deathwatch"
                active
                accentHex="#CBD5E1"
                sizeClass="h-9 w-9"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                <span className="text-slate-300">Chiến Dịch {deadline}</span>
                <span className="text-stone-600">·</span>
                <span className="text-red-400">Hội Đồng Thánh Lệnh · Biệt Đội Tử Vệ</span>
                {hasArtemis && (
                  <span className="inline-flex items-center gap-1 rounded border border-amber-400/50 bg-amber-950/60 px-1.5 py-0.5 font-mono-num text-[10px] text-amber-200">
                    <Crown className="h-3 w-3" />
                    Watch Captain Artemis (×2 Bậc III–IV)
                  </span>
                )}
              </div>
              <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-slate-100">
                {isInitialPickMode
                  ? maxPick >= 2
                    ? `Chọn Tối Đa ${maxPick}/4 Thánh Lệnh Chiến Dịch`
                    : 'Chọn 1/4 Thánh Lệnh Chiến Dịch'
                  : isSubQuestPickMode
                    ? 'Thưởng Mốc (5) · Chọn Thêm 1 Nhiệm Vụ Phụ!'
                    : 'Trạng Thái Thánh Lệnh Chiến Dịch'}
              </h2>
              <p className="mt-0.5 text-xs text-stone-400">
                {isInitialPickMode
                  ? 'Hoàn thành nhiệm vụ để nhận thưởng chỉ số vĩnh viễn suốt trận. Thất bại chịu phạt Sinh Lực đi qua Giáp (không bao giờ chí tử, tối thiểu còn 1 Sinh Lực).'
                  : isSubQuestPickMode
                    ? 'Bạn đã hoàn thành Thánh Lệnh ngay trong Đợt 1 — chọn thêm 1 nhiệm vụ từ danh sách còn lại của Chiến Dịch này!'
                    : 'Thánh Lệnh sẽ được quyết toán ngay khi hoàn tất điều kiện hoặc khi nộp cống nạp cuối Chiến Dịch.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-700 bg-[#1B181C] text-stone-300 hover:border-slate-400 hover:text-white cursor-pointer shrink-0"
            title="Đóng bảng Thánh Lệnh"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Completed R1 banner in Sub-quest pick mode */}
        {isSubQuestPickMode && state.activeQuests.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/45 bg-emerald-950/35 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>
                Đã hoàn thành Đợt 1:{' '}
                <strong className="text-white">
                  {state.activeQuests.map((q) => q.name).join(', ')}
                </strong>
              </span>
            </div>
            <span className="font-mono-num text-[11px] font-bold text-amber-300">
              Chọn 1 nhiệm vụ phụ bên dưới ↓
            </span>
          </div>
        )}

        {/* Cards Grid */}
        {cardsToDisplay.length > 0 ? (
          <div
            className={`mt-5 grid gap-3.5 ${
              cardsToDisplay.length === 1
                ? 'grid-cols-1 max-w-md mx-auto'
                : cardsToDisplay.length === 2
                  ? 'grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto'
                  : cardsToDisplay.length === 3
                    ? 'grid-cols-1 md:grid-cols-3'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {cardsToDisplay.map((q) =>
              renderQuestCard(q, isInitialPickMode || isSubQuestPickMode),
            )}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-stone-700 bg-black/35 p-8 text-center">
            <p className="text-sm font-semibold text-stone-300">
              Chưa có Thánh Lệnh nào đang hiệu lực trong Chiến Dịch này.
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Bảng 4 Thánh Lệnh mới sẽ mở vào đầu Chiến Dịch tiếp theo (trước khi bấm xuất kích Đợt 1).
            </p>
          </div>
        )}

        {/* Action Bar for Initial Pick / Multi-Pick / Reroll */}
        {(isInitialPickMode || isSubQuestPickMode) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-400/20 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {canReroll && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUids([]);
                    onRerollOffers();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-950/60 px-3.5 py-2 text-xs font-bold text-sky-200 hover:border-sky-300 hover:bg-sky-900/60 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>
                    {state.rerollsLeft > 0
                      ? `Đổi Lại Bảng (${state.rerollsLeft} lần)`
                      : 'Dụ Lệnh Thẩm Phán · Đổi Miễn Phí (1/1)'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-700 bg-[#1B181C] px-3.5 py-2 text-xs font-semibold text-stone-300 hover:border-stone-500 hover:text-white cursor-pointer"
              >
                Để Sau (Bỏ Qua Chiến Dịch Này)
              </button>
            </div>

            {isInitialPickMode && maxPick >= 2 && (
              <button
                type="button"
                disabled={selectedUids.length === 0}
                onClick={() => {
                  if (selectedUids.length > 0) {
                    onSelectQuests(selectedUids);
                  }
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedUids.length > 0
                    ? 'border-amber-300 bg-gradient-to-r from-red-700 via-red-600 to-amber-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.45)] hover:brightness-110 cursor-pointer'
                    : 'border-stone-700 bg-stone-900 text-stone-500 cursor-not-allowed'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>
                  Xác Nhận {selectedUids.length}/{maxPick} Thánh Lệnh
                </span>
              </button>
            )}
          </div>
        )}

        {/* Accumulated Permanent Bonuses Summary */}
        <div className="mt-5 rounded-xl border border-slate-500/25 bg-[#0C0B0E]/90 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-display font-bold text-slate-200">
              <span>Chiến Tích Vĩnh Viễn Tích Lũy</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-num text-[10px] text-amber-300">
                Đã xong: {state.completedCount} (Bậc III–IV: {state.completedHighTierCount})
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono-num text-[11px]">
              <span className="text-sky-300 font-bold">
                Khuếch đại chỉ số: ×{stats.deathwatchPermMult.toFixed(2)}
              </span>
              {stats.deathwatchTempFinalBonus > 0 && (
                <span className="text-emerald-300 font-bold">
                  · Thưởng tạm CD này: +{Math.round(stats.deathwatchTempFinalBonus * 100)}%
                </span>
              )}
            </div>
          </div>

          {permSummaryChips.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5 font-mono-num text-[11px]">
              {permSummaryChips.map((chip, idx) => (
                <span
                  key={`${chip}_${idx}`}
                  className="rounded-md border border-slate-600/40 bg-slate-900/75 px-2 py-0.5 text-amber-200"
                >
                  {chip}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-stone-500">
              Chưa có phần thưởng vĩnh viễn nào. Hoàn thành Thánh Lệnh để tích lũy sức mạnh xuyên suốt trận!
            </p>
          )}

          {!isInitialPickMode && !isSubQuestPickMode && state.activeQuests.some((q) => q.status === 'failed') && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-rose-300">
              <XCircle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Nhiệm vụ đã vi phạm kỷ luật sẽ bị trừ Sinh Lực phạt khi kết thúc Chiến Dịch (trừ qua Giáp trước, không bao giờ chí tử).
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
