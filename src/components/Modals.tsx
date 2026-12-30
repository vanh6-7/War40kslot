import React, { useEffect, useState } from 'react';
import { AUGMENT_MAP, AUGMENT_TIER_META } from '../data/augments';
import { CHARM_MAP } from '../data/charms';
import {
  FINAL_CAMPAIGN_DEADLINE,
  TOTAL_BOSSES,
  getAugmentTierForDeadline,
} from '../data/deadlines';
import { DEITIES } from '../data/deities';
import { audioEngine } from '../engine/audio';
import { INITIAL_MAX_HP, SIX_SIX_SIX_HP_DAMAGE, getSixSixSixHpDamage, formatMoney } from '../engine/slotEngine';
import {
  ActiveTraitState,
  AugmentDef,
  BiologisAugmentBonus,
  BossDef,
  DeadlineRunStat,
  GameOverDetails,
  OwnedCharm,
  TraitId,
} from '../types/game';
import { formatRunDuration } from '../data/runStorage';
import { ReadableDescription, ReadableDetailChips } from './ReadableText';
import {
  AugmentCeremonyCanvas,
  DefeatCeremonyCanvas,
  VictoryCeremonyCanvas,
} from './ModalCeremonyVfx';
import {
  RefreshCw,
  ShieldAlert,
  Trophy,
  Skull,
  X,
  AlertOctagon,
  Heart,
  Crown,
  Trash2,
  Clock,
  History,
  Home,
} from 'lucide-react';
import { AugmentCoreIcon, SymbolSvg } from './SymbolIcons';
import { BossPixelAvatar } from './BossPixelAvatars';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { DeadlinePayoutChart } from './RunHistoryModal';

/* ===================== AUGMENT PICK MODAL (STC CONSTRUCT) ===================== */
interface AugmentModalProps {
  choices: AugmentDef[];
  rerolledIndices: boolean[];
  rerollsLeft?: number[];
  maxRerollsPerSlot?: number;
  upgradedSlotIndex?: number | null;
  upgradedSlotBonus?: BiologisAugmentBonus | null;
  deadlineCleared: number;
  onSelect: (aug: AugmentDef, slotIndex: number) => void;
  onRerollSlot: (index: number) => void;
}

export const AugmentModal: React.FC<AugmentModalProps> = ({
  choices,
  rerolledIndices,
  rerollsLeft,
  maxRerollsPerSlot = 1,
  upgradedSlotIndex = null,
  upgradedSlotBonus = null,
  deadlineCleared,
  onSelect,
  onRerollSlot,
}) => {
  const scheduledTierMeta = AUGMENT_TIER_META[getAugmentTierForDeadline(deadlineCleared)];
  const [burstSeq, setBurstSeq] = useState(0);
  const upgradedAugId =
    upgradedSlotIndex !== null && choices[upgradedSlotIndex]
      ? choices[upgradedSlotIndex].id
      : null;

  useEffect(() => {
    audioEngine.playAugmentOpen();
  }, []);

  useEffect(() => {
    if (upgradedSlotIndex !== null && upgradedSlotBonus && upgradedAugId) {
      const id = window.setTimeout(() => {
        audioEngine.playBiologisStcUpgrade();
      }, 140);
      return () => window.clearTimeout(id);
    }
  }, [upgradedSlotIndex, upgradedAugId, upgradedSlotBonus]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at center, ${scheduledTierMeta.colorHex}20 0%, rgba(12,9,6,0.92) 52%, rgba(4,3,2,0.97) 100%)`,
      }}
    >
      <AugmentCeremonyCanvas
        tierColorHex={scheduledTierMeta.colorHex}
        burstSeq={burstSeq}
      />

      <div
        className="relative z-10 max-h-[92dvh] w-full max-w-4xl overflow-y-auto vault-scroll rounded-2xl border-2 bg-[#14100C]/94 p-6 sm:p-8 animate-boss-intro-slam backdrop-blur-sm"
        style={{
          borderColor: `${scheduledTierMeta.colorHex}85`,
          boxShadow: `0 0 64px ${scheduledTierMeta.colorHex}33, 0 28px 72px rgba(0,0,0,0.94), inset 0 1px 0 rgba(255,245,215,0.22)`,
        }}
      >
        {/* Top glowing accent hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-[2px] rounded-full opacity-90"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${scheduledTierMeta.colorHex} 50%, transparent 100%)`,
            boxShadow: `0 0 14px ${scheduledTierMeta.colorHex}`,
          }}
        />

        <div className="flex flex-col items-center text-center">
          {/* Radiant Core Icon with rotating cogitator halo & expanding shockwave */}
          <div className="relative mb-2 flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 animate-boss-shock-ring"
              style={{
                borderColor: scheduledTierMeta.colorHex,
                boxShadow: `0 0 20px ${scheduledTierMeta.colorHex}`,
              }}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="pointer-events-none absolute inset-0 h-full w-full animate-boss-halo-spin opacity-80"
            >
              <circle
                cx="32"
                cy="32"
                r="29"
                fill="none"
                stroke={scheduledTierMeta.colorHex}
                strokeWidth="1.2"
                strokeDasharray="6 6"
              />
              <path
                d="M32 1 L32 8 M32 56 L32 63 M1 32 L8 32 M56 32 L63 32"
                stroke="#FEF3C7"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <div
              className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border bg-[#0B0908]"
              style={{
                borderColor: `${scheduledTierMeta.colorHex}75`,
                boxShadow: `0 0 20px ${scheduledTierMeta.colorHex}44`,
              }}
            >
              <AugmentCoreIcon
                tier={getAugmentTierForDeadline(deadlineCleared)}
                className="h-8 w-8"
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <span className="text-amber-300">Chiến Lợi Phẩm Chiến Dịch {deadlineCleared}</span>
            <span className="text-stone-500">·</span>
            <span
              className="font-bold"
              style={{
                color: scheduledTierMeta.colorHex,
                textShadow: `0 0 12px ${scheduledTierMeta.colorHex}66`,
              }}
            >
              {scheduledTierMeta.label}
            </span>
          </div>
          <h2
            className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-amber-50"
            style={{ textShadow: `0 0 24px ${scheduledTierMeta.colorHex}55` }}
          >
            Chọn 1 Cổ Vật STC
          </h2>
          <p className="mt-1.5 text-sm text-stone-300/90">
            Bản vẽ STC cổ đại ban phúc vĩnh viễn suốt chiến dịch. Mỗi ô được phép Đổi Lại{' '}
            <strong className="text-amber-200">{maxRerollsPerSlot} lần</strong> miễn phí.
          </p>
          {(maxRerollsPerSlot >= 2 || upgradedSlotIndex !== null) && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              {maxRerollsPerSlot >= 2 && (
                <span className="rounded border border-purple-400/70 bg-purple-950/75 px-2.5 py-0.5 font-mono text-[11px] font-bold text-purple-200 shadow-[0_0_12px_rgba(192,132,252,0.35)]">
                  ✦ BIOLOGIS MAGOS (4+): +1 Đổi Lại / Ô ({maxRerollsPerSlot}/{maxRerollsPerSlot})
                </span>
              )}
              {upgradedSlotIndex !== null && upgradedSlotBonus && (
                <span className="rounded border border-fuchsia-300/80 bg-gradient-to-r from-purple-950/90 via-fuchsia-950/90 to-amber-950/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-200 shadow-[0_0_16px_rgba(217,70,239,0.5)]">
                  🧬 BIOLOGIS MAGOS (6+): 1 STC ĐƯỢC NÂNG CẤP CHỈ SỐ!
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {choices.map((aug, idx) => {
            const tierMeta = AUGMENT_TIER_META[aug.tier];
            const remainingRerolls =
              rerollsLeft && rerollsLeft[idx] !== undefined
                ? rerollsLeft[idx]
                : rerolledIndices[idx]
                  ? 0
                  : 1;
            const outOfRerolls = remainingRerolls <= 0;
            const isUpgraded = upgradedSlotIndex === idx && Boolean(upgradedSlotBonus);

            return (
              <div
                key={`${aug.id}_${idx}`}
                onMouseEnter={() => audioEngine.playUiHover()}
                className={`group relative overflow-hidden flex flex-col justify-between rounded-xl border-2 p-5 transition-all duration-200 hover:-translate-y-1 hover:brightness-110 opacity-0 animate-modal-card-stagger ${
                  isUpgraded
                    ? 'border-fuchsia-400/90 bg-gradient-to-b from-purple-950/88 via-[#22142B] to-[#1A1312] shadow-[0_0_32px_rgba(192,132,252,0.5),inset_0_0_20px_rgba(232,121,249,0.24)]'
                    : `${tierMeta.borderClass} bg-gradient-to-b ${tierMeta.bgGlow} bg-[#1C1612]`
                }`}
                style={{
                  animationDelay: `${110 + idx * 95}ms`,
                  boxShadow: isUpgraded
                    ? undefined
                    : `0 10px 30px rgba(0,0,0,0.65), 0 0 24px ${tierMeta.colorHex}26`,
                }}
              >
                {/* Continuous subtle diagonal sacred sheen across each STC card */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-card-sheen"
                  style={{ animationDelay: `${idx * 0.7}s` }}
                />

                {/* Animated Biologis Magos Genetic-Forge Sweep Beam */}
                {isUpgraded && (
                  <div
                    key={`forge_${aug.id}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-biologis-forge-sweep z-10"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(192,132,252,0.45) 45%, rgba(253,224,71,0.65) 55%, transparent 100%)',
                    }}
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-[#0B0908] transition-transform duration-200 group-hover:scale-105 ${
                          isUpgraded
                            ? 'border-fuchsia-400/80 shadow-[0_0_14px_rgba(217,70,239,0.65)]'
                            : 'border-amber-500/25'
                        }`}
                        style={{
                          boxShadow: isUpgraded
                            ? undefined
                            : `0 0 12px ${tierMeta.colorHex}33`,
                        }}
                      >
                        <AugmentCoreIcon tier={aug.tier} className="h-7 w-7" />
                      </div>
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: tierMeta.colorHex }}
                      >
                        {tierMeta.label}
                      </span>
                    </div>
                    {isUpgraded && (
                      <span
                        key={`stamp_top_${aug.id}`}
                        className="animate-biologis-badge-slam rounded border border-amber-300/90 bg-gradient-to-r from-fuchsia-700 to-purple-800 px-2 py-0.5 font-mono text-[9.5px] font-black uppercase tracking-wider text-amber-100 shadow-[0_0_14px_rgba(217,70,239,0.75)]"
                      >
                        ★ NÂNG CẤP
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3.5 font-display text-lg font-bold text-amber-50">
                    {aug.name}
                  </h3>
                  <div className="mt-2">
                    <ReadableDescription text={aug.description} className="text-stone-200/90" />
                  </div>
                  <div className="mt-3 rounded-lg border border-amber-500/25 bg-[#0B0908]/90 px-2.5 py-2 font-mono-num text-[11px] font-semibold text-amber-300">
                    <ReadableDetailChips text={aug.detail} />
                  </div>
                  {isUpgraded && upgradedSlotBonus && (
                    <div
                      key={`stamp_stat_${aug.id}`}
                      className="mt-2.5 animate-biologis-badge-slam rounded-lg border border-fuchsia-400/80 bg-gradient-to-r from-purple-950/95 via-fuchsia-950/90 to-amber-950/85 px-2.5 py-2 shadow-[0_0_16px_rgba(192,132,252,0.45)]"
                    >
                      <div className="font-mono text-[9.5px] font-black uppercase tracking-[0.14em] text-fuchsia-200">
                        🧬 NHÃN CẢI TẠO BIOLOGIS MAGOS
                      </div>
                      <div className="mt-0.5 font-mono-num text-[11.5px] font-extrabold text-amber-200">
                        {upgradedSlotBonus.label}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative z-10 mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onMouseEnter={() => audioEngine.playUiHover()}
                    onClick={() => {
                      setBurstSeq((s) => s + 1);
                      audioEngine.playAugmentSelect(aug.tier);
                      onSelect(aug, idx);
                    }}
                    className={`w-full rounded-lg py-2.5 text-xs font-extrabold uppercase tracking-wide transition-all hover:brightness-115 active:scale-[0.98] cursor-pointer ${
                      isUpgraded
                        ? 'bg-gradient-to-r from-fuchsia-400 via-amber-300 to-amber-500 text-[#140717] shadow-[0_0_22px_rgba(232,121,249,0.55)]'
                        : 'bg-gradient-to-b from-amber-300 to-amber-600 text-[#140B03] shadow-[0_4px_16px_rgba(245,158,11,0.38)]'
                    }`}
                  >
                    {isUpgraded ? '★ Cài Đặt STC Nâng Cấp' : 'Cài Đặt STC Này'}
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => {
                      if (!outOfRerolls) audioEngine.playUiHover();
                    }}
                    onClick={() => {
                      setBurstSeq((s) => s + 1);
                      audioEngine.playShopReroll();
                      onRerollSlot(idx);
                    }}
                    disabled={outOfRerolls}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition-colors ${
                      outOfRerolls
                        ? 'border-stone-800 text-stone-600 cursor-not-allowed'
                        : 'border-amber-500/30 bg-[#0E0B09] text-stone-200 hover:border-amber-300 hover:text-amber-100 cursor-pointer'
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>
                      {outOfRerolls
                        ? 'Đã dùng hết lượt đổi'
                        : `Đổi Lại (${remainingRerolls}/${maxRerollsPerSlot})`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ===================== BOSS INTRO MODAL ===================== */
interface BossIntroModalProps {
  boss: BossDef;
  debt: number;
  baseSixChance: number;
  onContinue: () => void;
}

export const BossIntroModal: React.FC<BossIntroModalProps> = ({
  boss,
  debt,
  baseSixChance,
  onContinue,
}) => {
  const accent = boss.accentHex || '#EF4444';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at center, ${accent}24 0%, rgba(16,6,6,0.92) 48%, rgba(4,3,3,0.97) 100%)`,
      }}
    >
      {/* Subtle tactical scanline sheen behind the Boss card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(0,0,0,0.45) 3px, rgba(0,0,0,0.45) 4px)',
        }}
      />

      <div
        className="relative max-h-[92dvh] w-full max-w-lg overflow-hidden rounded-2xl border-2 bg-[#14090A] animate-boss-intro-slam"
        style={{
          borderColor: `${accent}B3`,
          boxShadow: `0 0 60px ${accent}44, 0 28px 70px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,245,220,0.2)`,
        }}
      >
        {/* Top scrolling warning hazard stripe */}
        <div
          aria-hidden="true"
          className="relative h-2 w-full overflow-hidden border-b border-black/60"
        >
          <div
            className="h-full w-[calc(100%+48px)] animate-boss-hazard-scroll"
            style={{
              backgroundImage: `repeating-linear-gradient(-45deg, ${accent} 0px, ${accent} 12px, #120708 12px, #120708 24px)`,
            }}
          />
        </div>

        {/* Inner scrollable body */}
        <div className="max-h-[calc(92dvh-16px)] overflow-y-auto vault-scroll px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-col items-center text-center">
            {/* Warning stamp header */}
            <div
              className="mb-4 inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-display text-[10px] font-black uppercase tracking-[0.2em]"
              style={{
                borderColor: `${accent}80`,
                backgroundColor: `${accent}1E`,
                color: '#FEF2F2',
                boxShadow: `0 0 14px ${accent}33`,
              }}
            >
              <ShieldAlert className="h-3.5 w-3.5" style={{ color: accent }} />
              <span>Cảnh Báo Trùm · #{boss.index}</span>
            </div>

            {/* Boss avatar with expanding shockwave rings & rotating tactical halo */}
            <div className="relative flex h-40 w-40 items-center justify-center">
              {/* Outer expanding shockwave ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-1 rounded-full border-2 animate-boss-shock-ring"
                style={{
                  borderColor: accent,
                  boxShadow: `0 0 26px ${accent}`,
                }}
              />
              {/* Delayed secondary shockwave ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full border animate-boss-shock-ring"
                style={{
                  borderColor: '#FEF3C7',
                  animationDelay: '160ms',
                }}
              />
              {/* Rotating cogitator crosshair halo */}
              <svg
                aria-hidden="true"
                viewBox="0 0 160 160"
                className="pointer-events-none absolute inset-0 h-full w-full animate-boss-halo-spin opacity-80"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke={accent}
                  strokeWidth="1.2"
                  strokeDasharray="10 8"
                  opacity="0.7"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="62"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="0.9"
                  strokeDasharray="3 9"
                  opacity="0.55"
                />
                <path
                  d="M80 2 L80 18 M80 142 L80 158 M2 80 L18 80 M142 80 L158 80"
                  stroke={accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M25 25 L34 34 M135 25 L126 34 M25 135 L34 126 M135 135 L126 126"
                  stroke="#FDE68A"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.75"
                />
              </svg>

              {/* Soft inner halo glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-5 rounded-full blur-xl opacity-45"
                style={{ backgroundColor: accent }}
              />

              <div className="relative z-10">
                <BossPixelAvatar
                  bossId={boss.id}
                  accentHex={boss.accentHex}
                  sizeClass="h-32 w-32"
                  framed
                  animated
                  glow
                  label={boss.name}
                />
              </div>
            </div>

            <div
              className="mt-3 text-xs font-bold uppercase tracking-wider"
              style={{ color: accent }}
            >
              {boss.title}
            </div>

            <h2
              className="mt-1 font-display text-2xl sm:text-3xl font-black text-amber-50"
              style={{ textShadow: `0 0 22px ${accent}66` }}
            >
              {boss.name}
            </h2>

            <div
              className="mt-4 w-full rounded-xl border bg-[#1F0D0E]/90 p-4 text-left space-y-2.5 text-xs opacity-0 animate-boss-card-in"
              style={{
                borderColor: `${accent}55`,
                animationDelay: '140ms',
              }}
            >
              <div>
                <span className="font-semibold text-red-300">Cơ chế Trùm: </span>
                <span className="text-stone-100 leading-relaxed">{boss.mechanicSummary}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
                <div>
                  <span className="font-semibold text-amber-300">Mục tiêu cống nạp: </span>
                  <span className="font-mono-num font-bold text-amber-200">
                    {formatMoney(debt)} Φ
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-red-400">Ngôi Sao gốc: </span>
                  <span className="font-mono-num font-bold text-red-200">
                    {baseSixChance}%
                  </span>
                </div>
              </div>
              <div>
                <span className="font-semibold text-emerald-300">Phần thưởng thanh trừng: </span>
                <span className="font-mono-num text-emerald-100">
                  +{boss.rewardTickets} Lệnh Ấn · +{boss.rewardXp} XP
                </span>
              </div>
            </div>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playUiHover()}
              onClick={() => {
                audioEngine.playUiClick();
                onContinue();
              }}
              className="mt-6 w-full rounded-xl border py-3 text-sm font-display font-extrabold uppercase tracking-wider text-amber-50 transition-all hover:brightness-115 active:scale-[0.99] cursor-pointer opacity-0 animate-boss-card-in"
              style={{
                borderColor: '#FCA5A5AA',
                background: `linear-gradient(180deg, ${accent} 0%, #7F1D1D 100%)`,
                boxShadow: `0 6px 26px ${accent}66, inset 0 1px 0 rgba(255,255,255,0.28)`,
                animationDelay: '220ms',
              }}
            >
              Nghênh Chiến Trùm #{boss.index}
            </button>
          </div>
        </div>

        {/* Bottom scrolling warning hazard stripe */}
        <div
          aria-hidden="true"
          className="relative h-2 w-full overflow-hidden border-t border-black/60"
        >
          <div
            className="h-full w-[calc(100%+48px)] animate-boss-hazard-scroll"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, ${accent} 0px, ${accent} 12px, #120708 12px, #120708 24px)`,
              animationDirection: 'reverse',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* ===================== VICTORY / GAME OVER MODAL ===================== */
interface EndGameModalProps {
  victory: boolean;
  deadlineReached: number;
  bossesDefeated: number;
  totalSpins: number;
  highestSingleSpin: number;
  jackpotsHit: number;
  sixSixSixCount: number;
  finalHp?: number;
  maxHp?: number;
  level?: number;
  ownedCharms?: OwnedCharm[];
  activeTraits?: ActiveTraitState[];
  augmentIds?: string[];
  unlockedDeities?: TraitId[];
  gameOverDetails?: GameOverDetails | null;
  runCoinsEarned?: number;
  winningSpins?: number;
  sixBlockedCount?: number;
  tributeCashouts?: number;
  blackCoinsSpent?: number;
  durationMs?: number;
  deadlineStats?: DeadlineRunStat[];
  isNewDeadlineRecord?: boolean;
  isNewSpinRecord?: boolean;
  onOpenHistory?: () => void;
  onExitToTitle?: () => void;
  onRestart: () => void;
}

export const EndGameModal: React.FC<EndGameModalProps> = ({
  victory,
  deadlineReached,
  bossesDefeated,
  totalSpins,
  highestSingleSpin,
  jackpotsHit,
  sixSixSixCount,
  finalHp = INITIAL_MAX_HP,
  maxHp = INITIAL_MAX_HP,
  level = 1,
  ownedCharms = [],
  activeTraits = [],
  augmentIds = [],
  unlockedDeities = [],
  gameOverDetails = null,
  runCoinsEarned = 0,
  winningSpins = 0,
  sixBlockedCount = 0,
  tributeCashouts = 0,
  blackCoinsSpent = 0,
  durationMs = 0,
  deadlineStats = [],
  isNewDeadlineRecord = false,
  isNewSpinRecord = false,
  onOpenHistory,
  onExitToTitle,
  onRestart,
}) => {
  const hitRate = totalSpins > 0 ? Math.round((winningSpins / totalSpins) * 100) : 0;
  const defeatTitle =
    gameOverDetails?.reason === 'six_six_six'
      ? 'Bị Nuốt Chửng Bởi 3 Ngôi Sao'
      : 'Sụp Đổ Trước Cống Nạp Đế Chế';

  const defeatSubtitle =
    gameOverDetails?.reason === 'six_six_six'
      ? `Ô uế 3 Ngôi Sao Hỗn Mang (-${gameOverDetails.hpLoss} Sinh Lực) đã kết liễu bạn tại Chiến Dịch ${deadlineReached}.`
      : gameOverDetails?.missingPercentLabel
        ? `Thiếu ${gameOverDetails.missingPercentLabel} cống nạp và mất ${gameOverDetails.hpLoss} Sinh Lực, đưa Sinh Lực về 0/${maxHp} tại Chiến Dịch ${deadlineReached}.`
        : `Sinh Lực đã giảm về 0/${maxHp} tại Chiến Dịch ${deadlineReached}.`;

  const activatedTraits = activeTraits
    .filter((t) => t.activeTierIndex >= 0)
    .sort((a, b) => {
      const aMax = a.activeTierIndex === a.trait.breakpoints.length - 1 ? 1 : 0;
      const bMax = b.activeTierIndex === b.trait.breakpoints.length - 1 ? 1 : 0;
      if (bMax !== aMax) return bMax - aMax;
      return b.count - a.count;
    });
  const guardianDeity = unlockedDeities.length > 0 ? DEITIES[unlockedDeities[0]] : null;

  useEffect(() => {
    if (victory) {
      audioEngine.playVictoryFanfare();
    }
  }, [victory]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden"
      style={{
        background: victory
          ? 'radial-gradient(ellipse at center, rgba(250,204,21,0.22) 0%, rgba(28,19,8,0.92) 50%, rgba(5,4,3,0.97) 100%)'
          : 'radial-gradient(ellipse at center, rgba(190,18,60,0.24) 0%, rgba(22,7,8,0.92) 50%, rgba(5,3,3,0.97) 100%)',
      }}
    >
      {victory ? <VictoryCeremonyCanvas /> : <DefeatCeremonyCanvas />}

      <div
        className={`relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-y-auto vault-scroll rounded-2xl border-2 p-5 sm:p-7 text-center animate-boss-intro-slam backdrop-blur-sm ${
          victory
            ? 'border-amber-300/75 bg-gradient-to-b from-[#231A0B]/95 to-[#120E0A]/96 shadow-[0_0_80px_rgba(250,204,21,0.32),0_28px_72px_rgba(0,0,0,0.92)]'
            : 'border-red-500/70 bg-gradient-to-b from-[#240D0E]/95 to-[#110809]/96 shadow-[0_0_72px_rgba(220,38,38,0.34),0_28px_72px_rgba(0,0,0,0.94)]'
        }`}
      >
        {/* Top radiant hairline accent */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-[2px] rounded-full"
          style={{
            background: victory
              ? 'linear-gradient(90deg, transparent 0%, #FEF08A 50%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, #F43F5E 50%, transparent 100%)',
            boxShadow: victory
              ? '0 0 18px rgba(254,240,138,0.9)'
              : '0 0 18px rgba(244,63,94,0.85)',
          }}
        />

        {/* Hero Trophy / Skull Emblem with rotating halo & dual shockwave rings */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full border-2 animate-boss-shock-ring"
            style={{
              borderColor: victory ? '#FEF08A' : '#F43F5E',
              boxShadow: victory ? '0 0 28px #FACC15' : '0 0 26px #E11D48',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full border animate-boss-shock-ring"
            style={{
              borderColor: victory ? '#F59E0B' : '#FCA5A5',
              animationDelay: '220ms',
            }}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 96 96"
            className="pointer-events-none absolute inset-0 h-full w-full animate-boss-halo-spin opacity-85"
          >
            <circle
              cx="48"
              cy="48"
              r="42"
              fill="none"
              stroke={victory ? '#FACC15' : '#EF4444'}
              strokeWidth="1.5"
              strokeDasharray={victory ? '10 6' : '6 10'}
            />
            <circle
              cx="48"
              cy="48"
              r="36"
              fill="none"
              stroke={victory ? '#FEF3C7' : '#FB7185'}
              strokeWidth="1"
              strokeDasharray="3 8"
              opacity="0.6"
            />
            <path
              d="M48 2 L48 11 M48 85 L48 94 M2 48 L11 48 M85 48 L94 48"
              stroke={victory ? '#FEF08A' : '#F43F5E'}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div
            className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border-2 animate-endgame-crest-pop ${
              victory
                ? 'border-amber-200 bg-gradient-to-b from-amber-500/35 to-amber-950/90 text-amber-200 shadow-[0_0_32px_rgba(251,191,36,0.65)]'
                : 'border-red-400/80 bg-gradient-to-b from-red-600/35 to-red-950/90 text-red-300 shadow-[0_0_32px_rgba(220,38,38,0.6)]'
            }`}
          >
            {victory ? <Trophy className="h-8 w-8" /> : <Skull className="h-8 w-8" />}
          </div>
        </div>

        <h2
          className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-amber-50"
          style={{
            textShadow: victory
              ? '0 0 26px rgba(250,204,21,0.6)'
              : '0 0 26px rgba(244,63,94,0.55)',
          }}
        >
          {victory ? `Thanh Trừng Toàn Bộ ${TOTAL_BOSSES} Trùm` : defeatTitle}
        </h2>
        <p className="mt-1 text-xs text-stone-200/90 leading-relaxed">
          {victory
            ? `Bạn đã hạ gục Đế Vương Hư Không tại Chiến Dịch ${FINAL_CAMPAIGN_DEADLINE} và đăng quang chủ nhân Thánh Cơ 40K.`
            : defeatSubtitle}
        </p>

        {(isNewDeadlineRecord || isNewSpinRecord || durationMs > 0) && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px]">
            {durationMs > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md border border-stone-700 bg-[#0E0B09] px-2 py-0.5 font-mono-num text-stone-300">
                <Clock className="h-3 w-3 text-amber-300" />
                {formatRunDuration(durationMs)}
              </span>
            )}
            {isNewDeadlineRecord && (
              <span className="rounded-md border border-amber-400/50 bg-amber-950/50 px-2 py-0.5 font-bold text-amber-200">
                Kỷ lục Chiến Dịch mới
              </span>
            )}
            {isNewSpinRecord && (
              <span className="rounded-md border border-emerald-400/50 bg-emerald-950/50 px-2 py-0.5 font-bold text-emerald-200">
                Kỷ lục Chiến Lợi mới
              </span>
            )}
          </div>
        )}

        {/* Core Run KPIs */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 text-left text-xs">
          <div className="rounded-xl border border-amber-500/25 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">Chiến Dịch · Quân Hàm</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-amber-300">
              CD {deadlineReached} · QH.{level}
            </div>
          </div>
          <div className="rounded-xl border border-red-500/25 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">Trùm đã thanh trừng</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-red-400">
              {bossesDefeated} / {TOTAL_BOSSES}
            </div>
          </div>
          <div className="rounded-xl border border-red-500/25 bg-[#0E0B09] p-2.5 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-stone-400 flex items-center gap-1">
              <Heart className="h-3 w-3 text-red-400" />
              <span>Sinh Lực cuối trận</span>
            </div>
            <div className={`mt-0.5 font-mono-num text-sm font-bold ${finalHp > 0 ? 'text-emerald-300' : 'text-red-400'}`}>
              {finalHp} / {maxHp}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">Thưởng lượt cao nhất</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-emerald-300 truncate">
              {formatMoney(highestSingleSpin)} Φ
            </div>
          </div>
          <div className="rounded-xl border border-stone-700/70 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">Tổng lượt / Exterminatus</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-amber-300">
              {totalSpins} · {jackpotsHit} EXT
            </div>
          </div>
          <div className="rounded-xl border border-stone-700/70 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">3 Ngôi Sao · Chặn Ngôi Sao</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-red-300">
              {sixSixSixCount} · {sixBlockedCount}
            </div>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">Tổng Throne thu được</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-amber-300 truncate">
              {formatMoney(runCoinsEarned)} Φ
            </div>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-[#0E0B09] p-2.5">
            <div className="text-[10px] text-stone-400">Tỉ lệ trúng</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-amber-200">
              {hitRate}% ({winningSpins}/{totalSpins})
            </div>
          </div>
          <div className="rounded-xl border border-orange-500/20 bg-[#0E0B09] p-2.5 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-stone-400">Mở Hòm · LĐ tiêu</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-orange-300">
              {tributeCashouts} · {blackCoinsSpent}
            </div>
          </div>
        </div>

        {deadlineStats.length > 0 && (
          <div className="mt-4 text-left">
            <DeadlinePayoutChart stats={deadlineStats} compact />
          </div>
        )}

        {/* Run Summary Build Card (Screenshot-friendly Showcase) */}
        <div className="mt-4 rounded-xl border border-amber-500/25 bg-[#0C0907]/95 p-3.5 text-left space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-2">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-amber-200">
              Tổng Kết Quân Đoàn Chiến Dịch Này
            </span>
            {guardianDeity ? (
              <span
                className="inline-flex items-center gap-1 font-display text-xs font-bold"
                style={{ color: guardianDeity.accentHex }}
              >
                <Crown className="h-3.5 w-3.5" />
                <span>Nguyên Thể Hộ Mệnh: {guardianDeity.name}</span>
              </span>
            ) : (
              <span className="text-[11px] text-stone-500">Chưa triệu hồi Nguyên Thể</span>
            )}
          </div>

          {/* Active & Capstone Traits */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
              Binh Chủng Đã Kích ({activatedTraits.length})
            </div>
            {activatedTraits.length === 0 ? (
              <p className="text-[11px] text-stone-500">Chưa kích hoạt mốc Binh Chủng nào.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {activatedTraits.map((t) => {
                  const isMax =
                    t.activeTierIndex === t.trait.breakpoints.length - 1 &&
                    Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone);
                  return (
                    <div
                      key={t.trait.id}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] ${
                        isMax
                          ? 'border-amber-300/70 bg-amber-950/45 text-amber-100'
                          : 'border-amber-500/25 bg-[#191410] text-stone-200'
                      }`}
                    >
                      <TraitPixelAvatar
                        traitId={t.trait.id}
                        active
                        unique={Boolean(t.trait.unique)}
                        accentHex={t.trait.accentHex}
                        sizeClass="h-4 w-4"
                      />
                      <span className="font-semibold" style={{ color: t.trait.accentHex }}>
                        {t.trait.name}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold text-amber-50">
                        ({t.count}{isMax ? '★' : ''})
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Equipped Relics Strip */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
              Thánh Tích Trang Bị ({ownedCharms.length})
            </div>
            {ownedCharms.length === 0 ? (
              <p className="text-[11px] text-stone-500">Không có Thánh Tích nào trên bàn thờ.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {ownedCharms.map((oc) => {
                  const def = CHARM_MAP[oc.charmId];
                  if (!def) return null;
                  return (
                    <div
                      key={oc.uid}
                      title={`${def.name}${oc.stacks > 0 ? ` (+${oc.stacks})` : ''}`}
                      className="relative"
                    >
                      <CharmPixelAvatar
                        iconKey={def.iconKey}
                        rarity={def.rarity}
                        sizeClass="h-9 w-9"
                      />
                      {oc.stacks > 0 && (
                        <span className="pointer-events-none absolute -top-1 -right-1 rounded bg-emerald-950 border border-emerald-400/60 px-1 font-mono-num text-[8px] font-bold text-emerald-300">
                          +{oc.stacks}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* STC Constructs Strip */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
              Cổ Vật STC ({augmentIds.length})
            </div>
            {augmentIds.length === 0 ? (
              <p className="text-[11px] text-stone-500">Chưa sở hữu Cổ Vật STC nào.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {augmentIds.map((augId) => {
                  const aug = AUGMENT_MAP[augId];
                  if (!aug) return null;
                  const meta = AUGMENT_TIER_META[aug.tier];
                  return (
                    <div
                      key={augId}
                      className={`inline-flex items-center gap-1.5 rounded-md border ${meta.borderClass} bg-[#18130F] px-2 py-1 text-[11px]`}
                    >
                      <AugmentCoreIcon tier={aug.tier} className="h-3.5 w-3.5 shrink-0" />
                      <span className="font-semibold" style={{ color: meta.colorHex }}>
                        {aug.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          {onExitToTitle && (
            <button
              type="button"
              onMouseEnter={() => audioEngine.playUiHover()}
              onClick={() => {
                audioEngine.playUiClick();
                onExitToTitle();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-600/80 bg-[#17120E] px-5 py-3 text-sm font-display font-bold text-stone-200 hover:border-amber-300/70 hover:bg-[#231B14] hover:text-amber-100 cursor-pointer whitespace-nowrap transition-all"
            >
              <Home className="h-4 w-4 text-amber-300" />
              <span>Về Điện Chính</span>
            </button>
          )}
          {onOpenHistory && (
            <button
              type="button"
              onMouseEnter={() => audioEngine.playUiHover()}
              onClick={() => {
                audioEngine.playUiClick();
                onOpenHistory();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-[#17120E] px-5 py-3 text-sm font-display font-bold text-amber-100 hover:border-amber-300 hover:bg-[#241B12] cursor-pointer whitespace-nowrap transition-all"
            >
              <History className="h-4 w-4 text-amber-300" />
              <span>Xem Chiến Sử</span>
            </button>
          )}
          <button
            type="button"
            onMouseEnter={() => audioEngine.playUiHover()}
            onClick={() => {
              audioEngine.playUiClick();
              onRestart();
            }}
            className="flex-1 rounded-xl bg-gradient-to-b from-amber-300 to-amber-600 py-3 text-sm font-display font-extrabold text-[#140B03] shadow-[0_6px_22px_rgba(245,158,11,0.38)] hover:brightness-110 active:scale-[0.99] cursor-pointer transition-all"
          >
            Khởi Động Chiến Dịch Mới
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== SIX UNLOCK NOTICE MODAL (DEADLINE 10) ===================== */
interface SixUnlockNoticeModalProps {
  onClose: () => void;
}

export const SixUnlockNoticeModal: React.FC<SixUnlockNoticeModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060504]/92 p-4 animate-in fade-in duration-200">
      <div className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto vault-scroll rounded-2xl border-2 border-red-600/80 bg-[#160A0A] p-6 sm:p-7 shadow-[0_0_60px_rgba(220,38,38,0.38)]">
        {/* Glow ambient background */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-red-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-amber-600/20 blur-3xl" />

        {/* Top-right X button to close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cảnh báo"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/40 bg-red-950/60 text-red-300 hover:bg-red-900/80 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative z-1 flex flex-col items-center text-center">
          {/* Animated 666 Badge */}
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-red-500/90 bg-gradient-to-b from-red-950 to-[#230709] shadow-[0_0_35px_rgba(220,38,38,0.6)] animate-pulse">
            <SymbolSvg symbolId="six" className="h-16 w-16 drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]" />
            <div className="absolute -bottom-2 -right-2 rounded-full border border-red-400 bg-red-600 px-2 py-0.5 text-[10px] font-black uppercase text-white shadow">
              CD10+
            </div>
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-950/50 px-3 py-1 text-xs font-bold text-red-300 tracking-wider uppercase">
            <AlertOctagon className="h-4 w-4 text-red-400" />
            <span>Báo Động Warp · Chiến Dịch 10</span>
          </div>

          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-amber-50 tracking-wide">
            NGÔI SAO HỖN MANG ĐÃ XUẤT HIỆN
          </h2>

          <p className="mt-2 text-xs sm:text-sm text-red-200/90 leading-relaxed font-sans">
            Từ <strong>Chiến Dịch 10</strong>, <strong>Ngôi Sao Hỗn Mang</strong> bắt đầu xâm thực 3 ô trung tâm của Thánh Cơ.
          </p>

          {/* Details list */}
          <div className="mt-4 w-full rounded-xl border border-red-500/35 bg-[#200C0D]/90 p-4 text-left space-y-2.5 text-xs text-stone-200">
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-red-400 shrink-0">✦ Vị trí:</span>
              <span>Chỉ xuất hiện ở <strong>3 ô giữa</strong> (Hàng 2 · Cột 2, 3, 4).</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-red-400 shrink-0">✦ Tỉ lệ:</span>
              <span>Khởi điểm <strong>1.0%</strong> ở Chiến Dịch 10, tăng <strong>+0.55%</strong> mỗi chiến dịch.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-red-400 shrink-0">✦ 3 Ngôi Sao:</span>
              <span>Cả 3 ô giữa cùng ra Ngôi Sao sẽ mất <strong className="text-red-300">{getSixSixSixHpDamage(10)} Sinh Lực</strong> tại Chiến Dịch 10 <span className="text-red-200/80">({SIX_SIX_SIX_HP_DAMAGE} + ⌊Chiến Dịch / 4⌋, tăng dần mỗi 4 chiến dịch)</span> và <strong>mất toàn bộ Throne thu được trong đợt hiện tại</strong>.</span>
            </div>
          </div>

          {/* Action button */}
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-amber-600 py-3 text-sm font-display font-bold text-amber-50 shadow-[0_6px_25px_rgba(220,38,38,0.45)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
          >
            Tuân Lệnh · Tiếp Tục Thanh Trừng
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== FULL PROGRESS RESET CONFIRMATION MODAL ===================== */
interface ResetProgressModalProps {
  isOpen: boolean;
  unlockedAchievements: number;
  totalAchievements: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetProgressModal: React.FC<ResetProgressModalProps> = ({
  isOpen,
  unlockedAchievements,
  totalAchievements,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xác nhận xóa toàn bộ hồ sơ chiến dịch"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4"
      onClick={onCancel}
    >
      <div
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto vault-scroll rounded-2xl border-2 border-red-600/75 bg-[#160A0A] p-6 text-stone-100 shadow-[0_24px_70px_rgba(220,38,38,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-400/55 bg-red-950/75 text-red-300">
              <Trash2 className="h-5 w-5" />
            </div>
            <div>
              <div className="font-pixel text-[10px] uppercase tracking-wider text-red-400">
                Lệnh Exterminatus Dữ Liệu
              </div>
              <h2 className="font-display text-lg font-bold text-amber-50">
                Xóa Toàn Bộ Hồ Sơ Chiến Dịch?
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng"
            className="rounded-lg border border-stone-700/80 bg-[#1B1410] p-1.5 text-stone-300 hover:border-stone-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-stone-300">
          Toàn bộ dữ liệu lưu trên thiết bị sẽ bị thanh trừng sạch sẽ và đưa Thánh Cơ 40K về trạng thái nguyên bản:
        </p>

        <ul className="mt-3 space-y-1.5 rounded-xl border border-red-500/30 bg-[#200C0D] p-3.5 text-xs text-red-100/90">
          <li>
            · Chiến Công đã mở (<strong className="font-mono-num text-amber-300">{unlockedAchievements}/{totalAchievements}</strong>) &amp; huân chương Chiến Thắng Đế Chế
          </li>
          <li>· Hồ sơ khám phá toàn bộ Thánh Tích &amp; Nguyên Thể (sẽ ẩn lại thành ?)</li>
          <li>· Kỷ lục Chiến Dịch cao nhất, số Trùm đã hạ &amp; chiến sử tích lũy</li>
          <li>· Chiến dịch đang dở (quay về Điện Chính)</li>
        </ul>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-stone-700 bg-[#15110E] px-4 py-2.5 text-xs font-semibold text-stone-200 hover:border-stone-500 hover:text-white cursor-pointer transition-colors"
          >
            Hủy Lệnh
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-red-600 to-red-800 px-4 py-2.5 text-xs font-bold text-amber-50 shadow-[0_0_22px_rgba(220,38,38,0.45)] hover:brightness-110 active:scale-[0.98] cursor-pointer transition-all"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xác Nhận Thanh Trừng</span>
          </button>
        </div>
      </div>
    </div>
  );
};
