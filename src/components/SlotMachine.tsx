import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { SYMBOLS, SYMBOL_LIST } from '../data/symbols';
import { isLShapePattern, PATTERN_DISPLAY_LIST } from '../data/patterns';
import {
  BOSS_BY_DEADLINE,
  FINAL_CAMPAIGN_DEADLINE,
  TOTAL_BOSSES,
} from '../data/deadlines';
import { DEITIES } from '../data/deities';
import { DeathwatchSoftWarnings } from '../data/deathwatchQuests';
import {
  SIX_SIX_SIX_HP_DAMAGE,
  calculateUnpaidDebtHpLoss,
  formatMoney,
  getHpStatusMeta,
  getTidalReleaseMultiplier,
} from '../engine/slotEngine';
import { audioEngine } from '../engine/audio';
import {
  ActiveBeastSkillFx,
  ActiveChaosFx,
  ActiveKnightColossusFx,
  ActiveMultBurstFx,
  ActiveOrksFx,
  ActiveTyranidsCloneFx,
  ArmedTributeSpin,
  BeastState,
  BossDef,
  ChaosRunState,
  ColossusBlockState,
  ComputedStats,
  DeadlineConfig,
  FrozenCell,
  MatchedPattern,
  PatternCoord,
  SideHarvestChipFx,
  SpinFxStage,
  SpinResult,
  SpinTimelineStep,
  SymbolId,
  TraitId,
} from '../types/game';
import { SymbolSvg, CoinPhiIcon, PixelDiceIcon, PixelDieFaceSvg, KhorneRedSkullSvg, TributeChestIcon } from './SymbolIcons';
import { BossPixelAvatar } from './BossPixelAvatars';
import { DeityHandsOverlay } from './DeityHands';
import { HologramAnchor } from './HologramPopover';
import {
  CampaignVoxFrame,
  CogitatorCabinetFrame,
  ControlDeckFrame,
  MarqueeBezelFrame,
  ReelViewportFrame,
} from './PanelFrames';
import { IronChainBreakOverlay, IronChainLockOverlay } from './IronChainLockOverlay';
import {
  SpinFxCanvas,
  FxBurstEvent,
  FxBurstIntensity,
  FxBurstLayer,
  FxFloatingText,
} from './SpinFxCanvas';
import { TyranidsCloneOverlay } from './TyranidsCloneOverlay';
import { OrksFxOverlay } from './OrksFxOverlay';
import { ChaosFxOverlay } from './ChaosFxOverlay';
import { ChaosStarStrikeOverlay } from './ChaosStarStrikeOverlay';
import { KnightColossusOverlay } from './KnightColossusOverlay';
import {
  AmbushAeldariOverlay,
  BossChaosDieBadge,
  ExterminatusBeamOverlay,
  RedButtonIgnitionFxState,
  RedButtonIgnitionOverlay,
} from './ImperialVfxOverlays';
import {
  AstraArtilleryOverlay,
  CustodesRadianceOverlay,
  NecronGaussOverlay,
  UltramarinesOathOverlay,
} from './FactionMechanicsVfx';
import {
  BossAttackFxEvent,
  BossAttackFxOverlay,
  GrandJackpotClimaxOverlay,
  LeverPullSparksBurst,
} from './BossAndJackpotVfx';
import {
  Zap,
  FastForward,
  Sparkles,
  Flame,
  Grid3X3,
  Eye,
  Crown,
  Heart,
  HeartCrack,
  Shield,
  Snowflake,
  Waves,
} from 'lucide-react';

export interface RedButtonCharmDetail {
  uid: string;
  name: string;
  effectText: string;
  energy: number;
  maxEnergy: number;
}

export interface HpDamageFxInfo {
  seq: number;
  amount: number;
  shieldAbsorbed?: number;
  source: '666' | 'debt' | 'blood_pact';
  label: string;
  remainingHp: number;
  isLethal: boolean;
}

interface SlotMachineProps {
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  isSpinning: boolean;
  settledCols: number;
  lastResult: SpinResult | null;
  spinFxStage?: SpinFxStage;
  activePreEffectIndex?: number;
  highlightedMatchIndex: number;
  shakeMachine: boolean;
  stats: ComputedStats;
  coins: number;
  hp: number;
  maxHp: number;
  shield: number;
  hpDamageFx: HpDamageFxInfo | null;
  roundEarnedCoins: number;
  deadlineConfig: DeadlineConfig;
  roundsUsed: number;
  spinsLeft: number;
  roundInProgress: boolean;
  fastMode: boolean;
  spinSpeed?: 'normal' | 'fast' | 'turbo';
  onToggleFastMode: () => void;
  onStartRound: (baseSpins: 3 | 5 | 7, emergency?: boolean) => void;
  onSpin: () => void;
  onPayDebt: () => void;
  onResolveUnpaidDeadline: () => void;
  earlyPayoffTickets: number;
  redButtonReadyCount: number;
  redButtonTotalCount: number;
  redButtonUsedThisRound: boolean;
  redButtonDetails?: RedButtonCharmDetail[];
  onPressRedButton: () => void;
  activeBoss: BossDef | null;
  currentRound: number;
  drySpinStreak: number;
  sixShieldActive?: boolean;
  tickets?: number;
  onBuyEmergencySixWard?: () => void;
  onOpenPatterns: () => void;
  recentToast: string | null;
  recentToastSeq?: number;
  emergencyCreditUses?: number;
  featuredDeity?: TraitId | null;
  unlockedDeities?: TraitId[];
  deitySurgeSeq?: number;
  deityEmergeKey?: string;
  onSelectFeaturedDeity?: (id: TraitId) => void;
  onOpenDeitiesCodex?: () => void;
  beastState?: BeastState;
  frozenCells?: FrozenCell[];
  eatenCells?: PatternCoord[];
  beastSkillFx?: ActiveBeastSkillFx | null;
  tyranidsCloneFx?: ActiveTyranidsCloneFx | null;
  orksFx?: ActiveOrksFx | null;
  chaosFx?: ActiveChaosFx | null;
  nurgleSpreadFx?: ActiveChaosFx | null;
  isTurboMode?: boolean;
  chaosState?: ChaosRunState;
  effectiveCost3Spins?: number;
  effectiveCost7Spins?: number;
  onToggleWarpRearrange?: () => void;
  onTriggerOrksWaaagh?: () => void;
  redButtonIgnitionFx?: RedButtonIgnitionFxState | null;
  brokenLockedCells?: PatternCoord[];
  brokenLockedSeq?: number;
  activeTimelineStep?: SpinTimelineStep | null;
  multBurstFx?: ActiveMultBurstFx | null;
  exterminatusBeamFx?: { active: boolean; seq: number; isOmega: boolean };
  sideHarvestChipFx?: SideHarvestChipFx | null;
  khorneAxeJackpotActive?: boolean;
  khorneRedSkullValue?: number;
  nurglePoisonHealSeq?: number;
  nurglePoisonHealAmount?: number;
  knightColossusBlock?: ColossusBlockState | null;
  knightColossusFx?: ActiveKnightColossusFx | null;
  deathwatchWarnings?: DeathwatchSoftWarnings;
  armedTributeSpin?: ArmedTributeSpin | null;
  tributeChestCells?: PatternCoord[];
  tributeSpinTierIndex?: number;
  tributeSpinAccentHex?: string;
}

/** 60fps imperative DOM counter — prevents re-rendering the entire 3x5 slot grid on every RAF frame */
const AnimatedLedger: React.FC<{
  target: number;
  fastMode: boolean;
  is666Error: boolean;
  resetToZeroKey?: number;
  className: string;
}> = ({ target, fastMode, is666Error, resetToZeroKey = 0, className }) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef(target);
  const lastResetKeyRef = useRef(resetToZeroKey);

  useEffect(() => {
    if (is666Error) {
      currentRef.current = 0;
      if (spanRef.current) spanRef.current.textContent = '3★';
      return;
    }

    // Reset baseline to 0 cleanly when entering a fresh spin's scoring phase so counter always rolls UP
    if (resetToZeroKey !== lastResetKeyRef.current) {
      lastResetKeyRef.current = resetToZeroKey;
      currentRef.current = 0;
    }

    const startVal = currentRef.current;
    const endVal = target;
    if (startVal === endVal) {
      if (spanRef.current) spanRef.current.textContent = formatMoney(endVal);
      return;
    }

    const duration = fastMode ? 227 : 340;
    const startTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (endVal - startVal) * eased);
      currentRef.current = val;
      if (spanRef.current) {
        spanRef.current.textContent = formatMoney(val);
      }
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = endVal;
        if (spanRef.current) {
          spanRef.current.textContent = formatMoney(endVal);
        }
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, fastMode, is666Error, resetToZeroKey]);

  return (
    <span ref={spanRef} className={className}>
      {is666Error ? '3★' : formatMoney(currentRef.current)}
    </span>
  );
};

/**
 * 60fps Unified Debt Progress Bar — drives coin number, percentage, bar width (0.01% precision),
 * color shift at 100%, and leading-edge glint in ONE single RAF loop with zero stutter or layout fight.
 */
const AnimatedDebtBar: React.FC<{
  targetCoins: number;
  debt: number;
  deadline: number;
  fastMode: boolean;
  isPenalty: boolean;
  emergencyCreditUses: number;
  pulseSeq: number;
}> = ({
  targetCoins,
  debt,
  deadline,
  fastMode,
  isPenalty,
  emergencyCreditUses,
  pulseSeq,
}) => {
  const readoutWrapRef = useRef<HTMLSpanElement>(null);
  const coinsTextRef = useRef<HTMLSpanElement>(null);
  const pctTextRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const glintRef = useRef<HTMLSpanElement>(null);

  const safeDebt = Number.isFinite(debt) && debt > 0 ? debt : 0;
  const safeTargetCoins = Number.isFinite(targetCoins) ? Math.max(0, targetCoins) : 0;
  const computePct = (coinsVal: number): number => {
    if (safeDebt <= 0) return coinsVal > 0 ? 100 : 0;
    if (coinsVal >= safeDebt) return 100;
    return Math.min(99.99, Math.max(0, (coinsVal / safeDebt) * 100));
  };

  const initialPct = computePct(safeTargetCoins);
  const curCoinsRef = useRef(safeTargetCoins);
  const curPctRef = useRef(initialPct);
  const prevDeadlineRef = useRef(deadline);
  const lastPulseSeqRef = useRef(pulseSeq);

  const paint = (cVal: number, pctVal: number, penalty: boolean) => {
    const isComplete = safeDebt > 0 && cVal >= safeDebt;
    const clampedPct = isComplete
      ? 100
      : Math.min(99.99, Math.max(0, Number.isFinite(pctVal) ? pctVal : 0));
    const displayPct = isComplete ? 100 : Math.min(99, Math.round(clampedPct));

    if (coinsTextRef.current) {
      coinsTextRef.current.textContent = formatMoney(Math.round(Math.max(0, cVal)));
    }
    if (pctTextRef.current) {
      pctTextRef.current.textContent = `(${displayPct}%)`;
    }
    if (readoutWrapRef.current) {
      readoutWrapRef.current.style.color = penalty
        ? '#FB7185'
        : isComplete
          ? '#6EE7B7'
          : '#FCD34D';
    }
    if (barFillRef.current) {
      barFillRef.current.style.width = `${clampedPct.toFixed(2)}%`;
      barFillRef.current.style.minWidth = clampedPct > 0 ? '4px' : '0px';
      if (penalty) {
        barFillRef.current.style.background =
          'linear-gradient(90deg, #9F1239, #F43F5E, #FDA4AF)';
        barFillRef.current.style.boxShadow = '0 0 16px rgba(244,63,94,0.8)';
      } else if (isComplete) {
        barFillRef.current.style.background =
          'linear-gradient(90deg, #10B981, #34D399, #A7F3D0)';
        barFillRef.current.style.boxShadow = '0 0 16px rgba(52,211,153,0.75)';
      } else {
        barFillRef.current.style.background =
          'linear-gradient(90deg, #92400E, #D97706, #FDE047)';
        barFillRef.current.style.boxShadow = '0 0 12px rgba(245,158,11,0.55)';
      }
    }
    if (glintRef.current) {
      glintRef.current.style.opacity = clampedPct > 0.8 && !isComplete ? '1' : '0';
    }
  };

  useLayoutEffect(() => {
    const targetPct = computePct(safeTargetCoins);

    // Snap immediately before paint when entering a new deadline so bar never flashes across debt scales
    if (prevDeadlineRef.current !== deadline) {
      prevDeadlineRef.current = deadline;
      curCoinsRef.current = safeTargetCoins;
      curPctRef.current = targetPct;
      paint(safeTargetCoins, targetPct, isPenalty);
      return;
    }

    // Crisp non-remounting pulse on each scoring beat (Web Animations API)
    if (pulseSeq !== lastPulseSeqRef.current) {
      lastPulseSeqRef.current = pulseSeq;
      if (
        pulseSeq > 0 &&
        readoutWrapRef.current &&
        typeof readoutWrapRef.current.animate === 'function'
      ) {
        readoutWrapRef.current.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.09)' },
            { transform: 'scale(1)' },
          ],
          {
            duration: fastMode ? 160 : 240,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          },
        );
      }
    }

    const startCoins = curCoinsRef.current;
    const startPct = curPctRef.current;

    if (
      Math.abs(startCoins - safeTargetCoins) < 0.01 &&
      Math.abs(startPct - targetPct) < 0.005
    ) {
      curCoinsRef.current = safeTargetCoins;
      curPctRef.current = targetPct;
      paint(safeTargetCoins, targetPct, isPenalty);
      return;
    }

    // Exact same duration & cubic ease-out curve as AnimatedLedger for 1:1 lockstep glide
    const duration = fastMode ? 227 : 340;
    const startTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextCoins = startCoins + (safeTargetCoins - startCoins) * eased;
      const nextPct = startPct + (targetPct - startPct) * eased;
      curCoinsRef.current = nextCoins;
      curPctRef.current = nextPct;
      paint(nextCoins, nextPct, isPenalty);

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        curCoinsRef.current = safeTargetCoins;
        curPctRef.current = targetPct;
        paint(safeTargetCoins, targetPct, isPenalty);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [safeTargetCoins, safeDebt, deadline, fastMode, isPenalty, pulseSeq]);

  const renderComplete = safeDebt > 0 && curCoinsRef.current >= safeDebt;
  const renderClampedPct = renderComplete
    ? 100
    : Math.min(99.99, Math.max(0, Number.isFinite(curPctRef.current) ? curPctRef.current : 0));
  const renderDisplayPct = renderComplete ? 100 : Math.min(99, Math.round(renderClampedPct));

  return (
    <div className="flex-1">
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs sm:text-sm">
        <span className="text-stone-300 font-medium flex items-center gap-2">
          <span>Mục tiêu cống nạp:</span>
          <strong className="font-mono-num text-sm sm:text-base font-bold text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.35)]">
            {formatMoney(safeDebt)} Φ
          </strong>
          {emergencyCreditUses > 0 && (
            <span
              className="rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-amber-300"
              title="Đã dùng Quân Nhu Khẩn Cấp (+18% Cống nạp mỗi lần ứng)"
            >
              +{emergencyCreditUses * 18}% Quân Nhu
            </span>
          )}
        </span>
        <span
          ref={readoutWrapRef}
          className="inline-block origin-right font-mono-num text-sm sm:text-base font-bold drop-shadow-[0_0_8px_rgba(245,158,11,0.3)] will-change-transform"
          style={{
            color: isPenalty
              ? '#FB7185'
              : renderComplete
                ? '#6EE7B7'
                : '#FCD34D',
          }}
        >
          <span ref={coinsTextRef}>{formatMoney(Math.round(Math.max(0, curCoinsRef.current)))}</span>
          {' / '}
          {formatMoney(safeDebt)} Φ{' '}
          <span ref={pctTextRef}>({renderDisplayPct}%)</span>
        </span>
      </div>
      <div
        data-payoff-bar
        className="h-3 sm:h-3.5 w-full overflow-hidden rounded-full bg-[#0A0806] border border-amber-500/35 p-0.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]"
      >
        <div
          ref={barFillRef}
          className="relative h-full rounded-full will-change-[width]"
          style={{
            width: `${renderClampedPct.toFixed(2)}%`,
            minWidth: renderClampedPct > 0 ? '4px' : '0px',
            background: isPenalty
              ? 'linear-gradient(90deg, #9F1239, #E11D48, #FDA4AF)'
              : renderComplete
                ? 'linear-gradient(90deg, #10B981, #34D399, #A7F3D0)'
                : 'linear-gradient(90deg, #92400E, #D97706, #FDE047)',
            boxShadow: isPenalty
              ? '0 0 16px rgba(244,63,94,0.8)'
              : renderComplete
                ? '0 0 16px rgba(52,211,153,0.75)'
                : '0 0 12px rgba(245,158,11,0.55)',
          }}
        >
          <span
            ref={glintRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white/90 blur-[1px] transition-opacity duration-150"
            style={{
              opacity: renderClampedPct > 0.8 && !renderComplete ? 1 : 0,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Vital HP Gauge with delayed damage-drain trail, 30%/50% threshold ticks, debt forecast slice, and Shield bar
 */
/** 60fps Canvas living Nurgle plague-vial animation overlaid on the HP bar */
const PoisonedHpCanvas: React.FC<{
  fillPct: number;
  healSeq: number;
}> = React.memo(({ fillPct, healSeq }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fillPctRef = useRef(fillPct);
  const healBurstRef = useRef<{ t: number; active: boolean }>({ t: 0, active: false });
  const prevHealSeqRef = useRef(healSeq);

  fillPctRef.current = fillPct;
  if (healSeq !== prevHealSeqRef.current) {
    prevHealSeqRef.current = healSeq;
    if (healSeq > 0) {
      healBurstRef.current = { t: 0, active: true };
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(40, rect.width);
      height = Math.max(20, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);
    window.addEventListener('resize', syncSize);

    // Coordinates relative to the outer canvas which extends 10px above and 12px below the bar
    const PAD_TOP = 10;
    const PAD_BOT = 12;

    interface Bubble {
      u: number;
      yOff: number;
      r: number;
      vy: number;
      wobble: number;
      phase: number;
      life: number;
      maxLife: number;
    }
    interface Drip {
      u: number;
      y: number;
      len: number;
      vy: number;
      r: number;
      detached: boolean;
      grow: number;
    }
    interface Spore {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      life: number;
      maxLife: number;
      color: string;
    }

    const bubbles: Bubble[] = Array.from({ length: 16 }, (_, i) => ({
      u: Math.random(),
      yOff: Math.random(),
      r: 1.2 + Math.random() * 2.1,
      vy: 0.45 + Math.random() * 0.75,
      wobble: 1.2 + Math.random() * 2.2,
      phase: i * 1.13,
      life: Math.random() * 1.4,
      maxLife: 1.1 + Math.random() * 1.1,
    }));

    const drips: Drip[] = Array.from({ length: 4 }, (_, i) => ({
      u: 0.14 + i * 0.23 + Math.random() * 0.06,
      y: 0,
      len: 0,
      vy: 0,
      r: 1.8 + Math.random() * 1.1,
      detached: false,
      grow: Math.random() * 0.9,
    }));

    const spores: Spore[] = [];
    let lastTs = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;
      const barH = Math.max(8, height - PAD_TOP - PAD_BOT);
      const barTop = PAD_TOP;
      const barBot = PAD_TOP + barH;
      const barMid = barTop + barH * 0.5;
      const fillW = Math.max(0, Math.min(width - 4, ((width - 4) * fillPctRef.current) / 100));

      ctx.clearRect(0, 0, width, height);

      // 1. Heal burst wave & spore explosion when +5 HP regen fires!
      if (healBurstRef.current.active) {
        healBurstRef.current.t += dt;
        const bt = healBurstRef.current.t;
        if (bt <= dt * 1.5 && spores.length < 30) {
          for (let i = 0; i < 20; i++) {
            spores.push({
              x: 4 + Math.random() * Math.max(12, fillW),
              y: barMid + (Math.random() - 0.5) * barH,
              vx: (Math.random() - 0.5) * 48,
              vy: -(24 + Math.random() * 44),
              r: 1.5 + Math.random() * 2.2,
              life: 0,
              maxLife: 0.55 + Math.random() * 0.45,
              color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#BEF264' : '#4ADE80',
            });
          }
        }
        const wp = bt / 0.65;
        if (wp < 1) {
          const sweepX = wp * (width + 40) - 20;
          const grad = ctx.createLinearGradient(sweepX - 28, 0, sweepX + 28, 0);
          grad.addColorStop(0, 'rgba(190,242,100,0)');
          grad.addColorStop(0.5, `rgba(217,249,157,${(0.9 * (1 - wp)).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(74,222,128,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(2, barTop - 1, width - 4, barH + 2);
        } else {
          healBurstRef.current.active = false;
        }
      }

      if (fillW > 4) {
        // Clip inside active bar fill for internal toxic wave & bubbles
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(2, barTop + 1, fillW, barH - 2, barH * 0.5);
        ctx.clip();

        // 2. Flowing bioluminescent acid current ribbons
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(217, 249, 157, 0.48)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= fillW; x += 6) {
          const y = barMid + Math.sin(x * 0.095 - t * 4.2) * (barH * 0.24);
          if (x === 0) ctx.moveTo(2 + x, y);
          else ctx.lineTo(2 + x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(132, 204, 22, 0.42)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let x = 0; x <= fillW; x += 6) {
          const y = barMid + Math.cos(x * 0.075 - t * 3.1 + 1.8) * (barH * 0.28);
          if (x === 0) ctx.moveTo(2 + x, y);
          else ctx.lineTo(2 + x, y);
        }
        ctx.stroke();

        // Subtle creeping dark-bile sheen wave traveling along fill
        const sheenX = ((t * 62) % (fillW + 50)) - 25;
        const sg = ctx.createLinearGradient(sheenX - 24, 0, sheenX + 24, 0);
        sg.addColorStop(0, 'rgba(163,230,53,0)');
        sg.addColorStop(0.5, 'rgba(236,252,203,0.42)');
        sg.addColorStop(1, 'rgba(163,230,53,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, barTop, fillW + 4, barH);
        ctx.restore();

        // 3. Effervescent rising poison bubbles (can float slightly above top rim!)
        for (const b of bubbles) {
          b.life += dt;
          b.yOff += b.vy * dt * 0.9;
          if (b.life >= b.maxLife || b.yOff > 1.45) {
            b.u = Math.random();
            b.yOff = 0;
            b.life = 0;
            b.maxLife = 1.0 + Math.random() * 1.1;
            b.r = 1.2 + Math.random() * 2.1;
          }
          const bx = 4 + b.u * Math.max(4, fillW - 6) + Math.sin(t * 4.5 + b.phase) * b.wobble;
          const by = barBot - 1 - b.yOff * (barH + 4);
          const alpha =
            b.life < 0.15
              ? b.life / 0.15
              : Math.max(0, 1 - Math.max(0, b.yOff - 0.85) / 0.6);
          if (alpha <= 0.02) continue;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = 'rgba(217, 249, 157, 0.35)';
          ctx.strokeStyle = '#BEF264';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiny bright specular highlight
          ctx.fillStyle = '#ECFCCB';
          ctx.beginPath();
          ctx.arc(bx - b.r * 0.3, by - b.r * 0.3, Math.max(0.5, b.r * 0.32), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 4. Slow drifting pale-lime toxic miasma wisps curling above the bar
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.34 + i * 0.33) % 1;
          const wx = 8 + ((i * 0.31 + 0.12) % 0.88) * fillW + Math.sin(t * 2.2 + i * 2) * 5;
          const wy = barTop - p * 8.5;
          const wa = Math.sin(p * Math.PI) * 0.4;
          const rg = ctx.createRadialGradient(wx, wy, 0.5, wx, wy, 8 + p * 6);
          rg.addColorStop(0, `rgba(190, 242, 100, ${wa.toFixed(3)})`);
          rg.addColorStop(1, 'rgba(132, 204, 22, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(wx, wy, 8 + p * 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Thick viscous poison droplets hanging & dripping beneath the filled bar
        for (const d of drips) {
          if (d.u * width > fillW - 4) {
            d.detached = false;
            d.y = 0;
            d.grow = 0;
            continue;
          }
          const dx = 4 + d.u * width;
          if (!d.detached) {
            d.grow += dt * 0.36;
            const dropY = barBot + Math.min(4.2, d.grow * 4.6);
            ctx.fillStyle = '#84CC16';
            ctx.beginPath();
            ctx.moveTo(dx - d.r * 1.15, barBot - 0.5);
            ctx.quadraticCurveTo(dx, dropY + d.r * 1.5, dx + d.r * 1.15, barBot - 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#D9F99D';
            ctx.beginPath();
            ctx.arc(dx, dropY, d.r * 0.62, 0, Math.PI * 2);
            ctx.fill();
            if (d.grow >= 1.0) {
              d.detached = true;
              d.y = dropY;
              d.vy = 16;
            }
          } else {
            d.vy += 65 * dt;
            d.y += d.vy * dt;
            const da = Math.max(0, 1 - (d.y - barBot) / PAD_BOT);
            if (da <= 0.02) {
              d.detached = false;
              d.grow = 0;
              d.u = 0.08 + Math.random() * 0.84;
            } else {
              ctx.save();
              ctx.globalAlpha = da;
              ctx.fillStyle = '#A3E635';
              ctx.beginPath();
              ctx.ellipse(dx, d.y, d.r * 0.72, d.r * 1.05, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }

      // 6. Bursting green regen spores
      for (let i = spores.length - 1; i >= 0; i--) {
        const s = spores[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          spores.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 20 * dt;
        const a = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.shadowColor = '#84CC16';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.5 + 0.5 * a), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -top-2.5 -bottom-3 inset-x-0 z-[25] w-full h-[calc(100%+22px)]"
    />
  );
});
PoisonedHpCanvas.displayName = 'PoisonedHpCanvas';

const AnimatedHpBar: React.FC<{
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  hpDamageFx: HpDamageFxInfo | null;
  incomingPenalty?: {
    hpLoss: number;
    shieldAbsorbed: number;
    remainingHp: number;
    remainingShield: number;
  } | null;
  showDebtForecast?: boolean;
  bloodfuryActive?: boolean;
  poisonedHpActive?: boolean;
  poisonHealSeq?: number;
  poisonHealAmount?: number;
}> = ({
  hp,
  maxHp,
  shield,
  maxShield,
  hpDamageFx,
  incomingPenalty = null,
  showDebtForecast = false,
  bloodfuryActive = false,
  poisonedHpActive = false,
  poisonHealSeq = 0,
  poisonHealAmount = 5,
}) => {
  const [trailPct, setTrailPct] = useState(() =>
    maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0
  );
  const currentPct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
  const shieldPct =
    shield > 0 && maxShield > 0
      ? Math.max(4, Math.min(100, (shield / maxShield) * 100))
      : 0;
  const status = getHpStatusMeta(hp, maxHp);
  const isFullShieldBlock = Boolean(
    hpDamageFx && hpDamageFx.amount === 0 && (hpDamageFx.shieldAbsorbed ?? 0) > 0
  );

  const hasHpForecast = Boolean(
    showDebtForecast && incomingPenalty && incomingPenalty.hpLoss > 0 && maxHp > 0
  );
  const projectedHpPct = hasHpForecast && incomingPenalty
    ? Math.max(0, Math.min(currentPct, (incomingPenalty.remainingHp / maxHp) * 100))
    : currentPct;
  const forecastHpLossPct = Math.max(0, currentPct - projectedHpPct);

  const hasShieldForecast = Boolean(
    showDebtForecast &&
      incomingPenalty &&
      incomingPenalty.shieldAbsorbed > 0 &&
      shield > 0 &&
      maxShield > 0
  );
  const projectedShieldPct = hasShieldForecast && incomingPenalty
    ? Math.max(0, Math.min(shieldPct, (incomingPenalty.remainingShield / maxShield) * 100))
    : shieldPct;
  const forecastShieldLossPct = Math.max(0, shieldPct - projectedShieldPct);

  useEffect(() => {
    if (currentPct >= trailPct) {
      setTrailPct(currentPct);
      return;
    }
    const timer = window.setTimeout(() => {
      setTrailPct(currentPct);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [currentPct, trailPct]);

  const [showPoisonChip, setShowPoisonChip] = useState(false);
  const lastPoisonSeqRef = useRef(poisonHealSeq);

  useEffect(() => {
    if (poisonHealSeq !== lastPoisonSeqRef.current) {
      lastPoisonSeqRef.current = poisonHealSeq;
      if (poisonHealSeq > 0) {
        setShowPoisonChip(true);
        const timer = window.setTimeout(() => setShowPoisonChip(false), 1250);
        return () => window.clearTimeout(timer);
      }
    }
  }, [poisonHealSeq]);

  const fillStyle = poisonedHpActive
    ? status.tier === 'critical' || status.tier === 'dead'
      ? 'linear-gradient(90deg, #1A2E05 0%, #3F6212 35%, #65A30D 75%, #A3E635 100%)'
      : 'linear-gradient(90deg, #14532D 0%, #3F6212 32%, #84CC16 74%, #D9F99D 100%)'
    : status.tier === 'critical' || status.tier === 'dead'
      ? 'linear-gradient(90deg, #9F1239, #F43F5E, #FB7185)'
      : status.tier === 'caution'
        ? 'linear-gradient(90deg, #D97706, #F59E0B, #FDE047)'
        : 'linear-gradient(90deg, #E11D48, #FB7185, #FDA4AF)';

  const textCls = poisonedHpActive
    ? 'text-lime-300'
    : status.tier === 'critical' || status.tier === 'dead'
      ? 'text-rose-300'
      : status.tier === 'caution'
        ? 'text-amber-300'
        : 'text-rose-200';

  const statusTagCls = poisonedHpActive
    ? 'border-lime-400/70 bg-lime-950/85 text-lime-200 shadow-[0_0_8px_rgba(132,204,22,0.35)]'
    : status.tier === 'critical' || status.tier === 'dead'
      ? 'border-rose-400/60 bg-rose-950/80 text-rose-200'
      : status.tier === 'caution'
        ? 'border-amber-400/50 bg-amber-950/70 text-amber-200'
        : 'border-emerald-400/40 bg-emerald-950/55 text-emerald-200';

  return (
    <div
      key={hpDamageFx ? `hp-hit-${hpDamageFx.seq}` : 'hp-idle'}
      className={`w-full ${hpDamageFx ? 'animate-hp-bar-hit' : ''}`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-1.5 text-xs sm:text-sm">
        <div className="flex items-center gap-1.5 min-w-0">
          {poisonedHpActive ? (
            <Heart className="h-4 w-4 shrink-0 text-lime-400 fill-lime-500/45 drop-shadow-[0_0_6px_rgba(132,204,22,0.8)] animate-pulse" />
          ) : status.tier === 'critical' || status.tier === 'dead' ? (
            <HeartCrack className="h-4 w-4 shrink-0 text-rose-400 animate-pulse" />
          ) : (
            <Heart className="h-4 w-4 shrink-0 text-rose-400 fill-rose-500/45" />
          )}
          <span className={`font-medium truncate ${poisonedHpActive ? 'text-lime-200' : 'text-stone-300'}`}>
            Sinh Lực
          </span>
          <span
            className={`rounded border px-1.5 py-px font-mono-num text-[9px] font-bold tracking-wider shrink-0 ${statusTagCls}`}
          >
            {poisonedHpActive ? 'ĐỘC ≤70' : status.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 font-mono-num font-bold">
          {showPoisonChip && poisonedHpActive && (
            <span className="rounded bg-lime-600/95 border border-lime-200/80 px-1.5 py-px text-[10px] font-black text-lime-50 shadow-[0_0_12px_rgba(163,230,53,0.9)]">
              +{poisonHealAmount} SL
            </span>
          )}
          {hpDamageFx && (
            <span
              className={`rounded px-1.5 py-px text-[10px] font-black text-white ${
                isFullShieldBlock
                  ? 'bg-sky-600 shadow-[0_0_10px_rgba(56,189,248,0.85)]'
                  : 'bg-rose-600 shadow-[0_0_10px_rgba(244,63,94,0.85)]'
              }`}
            >
              {isFullShieldBlock
                ? `GIÁP ĐỠ ${hpDamageFx.shieldAbsorbed}`
                : `-${hpDamageFx.amount}`}
            </span>
          )}
          {!hpDamageFx && (hasHpForecast || hasShieldForecast) && incomingPenalty && (
            <span className="rounded border border-rose-400/65 bg-rose-950/90 px-1 py-px text-[9px] font-black text-rose-200 animate-debt-forecast-pulse">
              {incomingPenalty.hpLoss > 0
                ? incomingPenalty.remainingHp <= 0
                  ? `-${incomingPenalty.hpLoss} 💀`
                  : `-${incomingPenalty.hpLoss}`
                : `-${incomingPenalty.shieldAbsorbed} 🛡️`}
            </span>
          )}
          <span className={`text-sm sm:text-base tabular-nums ${textCls}`}>
            {hp}/{maxHp}
          </span>
          {shield > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded border border-sky-400/50 bg-sky-950/80 px-1.5 py-px text-[10px] font-bold text-sky-200 shadow-[0_0_8px_rgba(56,189,248,0.28)]">
              <Shield className="h-2.5 w-2.5 text-sky-300 fill-sky-400/35" />
              <span>+{shield}</span>
            </span>
          )}
        </div>
      </div>

      <div className="relative w-full">
        {poisonedHpActive && (
          <PoisonedHpCanvas fillPct={currentPct} healSeq={poisonHealSeq} />
        )}
        <div
          className={`relative h-3 sm:h-3.5 w-full overflow-hidden rounded-full bg-[#0A0806] border p-0.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)] ${
            hpDamageFx
              ? isFullShieldBlock
                ? 'border-sky-300 shadow-[0_0_14px_rgba(56,189,248,0.75)]'
                : poisonedHpActive
                  ? 'border-lime-300 shadow-[0_0_16px_rgba(163,230,53,0.9)]'
                  : 'border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.75)]'
              : hasHpForecast
                ? 'border-rose-400/80 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
                : poisonedHpActive
                  ? 'border-lime-400/75 shadow-[0_0_14px_rgba(132,204,22,0.45),inset_0_2px_8px_rgba(20,40,8,0.9)]'
                  : shield > 0
                    ? 'border-sky-400/55 shadow-[0_0_10px_rgba(56,189,248,0.25)]'
                    : status.tier === 'critical'
                      ? 'border-rose-500/70'
                      : 'border-rose-500/35'
          }`}
        >
          {/* Delayed white-amber (or toxic yellow-green) damage drain trail */}
          <div
            aria-hidden="true"
            className={`h-full rounded-full transition-[width] duration-500 ease-out ${
              poisonedHpActive ? 'bg-lime-200/80' : 'bg-amber-200/85'
            }`}
            style={{ width: `${trailPct.toFixed(2)}%` }}
          />
          {/* Live HP fill */}
          <div
            className="absolute inset-y-0.5 left-0.5 rounded-full transition-[width] duration-200 ease-out"
            style={{
              width: `calc(${currentPct.toFixed(2)}% - 4px)`,
              minWidth: currentPct > 0 ? '4px' : '0px',
              background: fillStyle,
              boxShadow: poisonedHpActive
                ? '0 0 14px rgba(132,204,22,0.82)'
                : status.tier === 'critical'
                  ? '0 0 14px rgba(244,63,94,0.85)'
                  : '0 0 10px rgba(244,63,94,0.45)',
            }}
          />
        {/* Debt Damage Forecast slice on HP bar */}
        {hasHpForecast && forecastHpLossPct > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0.5 z-10 rounded-r-full border-l border-amber-200/90 animate-debt-forecast-pulse"
            style={{
              left: `calc(${projectedHpPct.toFixed(2)}% + 1px)`,
              width: `calc(${forecastHpLossPct.toFixed(2)}% - 3px)`,
              minWidth: '4px',
              background:
                'repeating-linear-gradient(-45deg, rgba(254,240,138,0.92) 0px, rgba(254,240,138,0.92) 3px, rgba(225,29,72,0.95) 3px, rgba(225,29,72,0.95) 6px)',
              boxShadow: '0 0 10px rgba(251,191,36,0.75)',
            }}
          />
        )}
        {/* Steel-Blue Aegis Armor Top Overlay Band */}
        {shieldPct > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0.5 z-10 h-[4px] rounded-full transition-[width] duration-250 ease-out"
            style={{
              width: `calc(${shieldPct.toFixed(2)}% - 4px)`,
              background: 'linear-gradient(90deg, #0284C7, #38BDF8, #E0F2FE)',
              boxShadow: '0 0 10px rgba(56,189,248,0.85)',
            }}
          />
        )}
        {/* Shield shatter forecast slice when debt will break shield */}
        {hasShieldForecast && forecastShieldLossPct > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 z-20 h-[4px] rounded-r-full animate-debt-forecast-pulse"
            style={{
              left: `calc(${projectedShieldPct.toFixed(2)}% + 1px)`,
              width: `calc(${Math.max(2, forecastShieldLossPct).toFixed(2)}% - 3px)`,
              minWidth: '4px',
              background: 'linear-gradient(90deg, #FDE047, #FB7185)',
              boxShadow: '0 0 8px rgba(253,224,71,0.95)',
            }}
          />
        )}
        {/* Crisp 30% (Nguy Kịch) & 40% (Blood Angels) Threshold Ticks */}
        <span
          aria-hidden="true"
          title="Ngưỡng Nguy Kịch (30% SL)"
          className="pointer-events-none absolute inset-y-0 left-[30%] z-20 w-[1.5px] -translate-x-1/2 bg-rose-200/80 shadow-[0_0_4px_rgba(0,0,0,0.95)]"
        />
        <span
          aria-hidden="true"
          title="Ngưỡng Blood Angels (40% SL)"
          className={`pointer-events-none absolute inset-y-0 left-[40%] z-20 w-[1.5px] -translate-x-1/2 shadow-[0_0_4px_rgba(0,0,0,0.95)] ${
            bloodfuryActive ? 'bg-amber-300/95' : 'bg-white/55'
          }`}
        />
        </div>
      </div>
    </div>
  );
};

function coordKey(row: number, col: number): string {
  return `${row},${col}`;
}

/** Pixel 3x5 pattern matrix matching the retro-CRT PATTERNS reference */
const MiniPatternMatrix: React.FC<{
  cells: PatternCoord[];
  tone?: 'amber' | 'cyan' | 'jackpot' | 'crimson';
  size?: 'sm' | 'md';
}> = ({ cells, tone = 'amber', size = 'sm' }) => {
  const active = new Set(cells.map((c) => coordKey(c.row, c.col)));
  const cellCls = size === 'md' ? 'h-[7px] w-[7px]' : 'h-[5px] w-[5px]';
  const litCls =
    tone === 'jackpot'
      ? 'bg-[#FDE047] shadow-[0_0_5px_rgba(253,224,71,0.9)]'
      : tone === 'crimson'
        ? 'bg-[#FB7185] shadow-[0_0_5px_rgba(251,113,133,0.9)]'
        : tone === 'cyan'
          ? 'bg-[#F59E0B] shadow-[0_0_5px_rgba(245,158,11,0.9)]'
          : 'bg-[#FB923C] shadow-[0_0_4px_rgba(251,146,60,0.85)]';

  return (
    <div
      className={`grid grid-cols-5 ${
        size === 'md' ? 'gap-[2.5px] p-1.5 border-amber-400/40' : 'gap-[2px] p-1 border-amber-500/25'
      } rounded bg-[#0C0907] border shrink-0`}
    >
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) => {
          const on = active.has(coordKey(r, c));
          return (
            <span
              key={`${r}-${c}`}
              className={`block ${cellCls} rounded-[1px] ${on ? litCls : 'bg-[#292018]'}`}
            />
          );
        }),
      )}
    </div>
  );
};

interface DoomsdayDiceStageProps {
  rolls: number[];
  targetSymbol?: SymbolId;
  convertedCount: number;
  stage: 'pre_glow' | 'morphed';
  isAzathoth?: boolean;
}

const DoomsdayDiceStageOverlay: React.FC<DoomsdayDiceStageProps> = React.memo(({
  rolls,
  targetSymbol,
  convertedCount,
  stage,
  isAzathoth = false,
}) => {
  const isRolling = stage === 'pre_glow';
  const [tumbleFaces, setTumbleFaces] = useState<number[]>(() =>
    rolls.map((_, idx) => ((idx * 2 + 1) % 6) + 1),
  );

  useEffect(() => {
    if (!isRolling) return;
    const id = window.setInterval(() => {
      setTumbleFaces(
        rolls.map(() => Math.floor(Math.random() * 6) + 1),
      );
    }, 68);
    return () => window.clearInterval(id);
  }, [isRolling, rolls]);

  const shownFaces = isRolling ? tumbleFaces : rolls;
  const totalRolls = rolls.reduce((sum, n) => sum + n, 0);
  const hasBigRoll = !isRolling && totalRolls >= rolls.length * 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-2"
    >
      <div
        className={`animate-dice-tray-pop flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-3 sm:px-5 sm:py-3.5 ${
          isRolling
            ? 'border-indigo-300/85 bg-[#0A0821]/95 shadow-[0_14px_40px_rgba(0,0,0,0.88),0_0_32px_rgba(99,102,241,0.55)]'
            : hasBigRoll
              ? 'border-amber-300/90 bg-[#140B24]/95 shadow-[0_16px_44px_rgba(0,0,0,0.9),0_0_40px_rgba(251,191,36,0.55)]'
              : 'border-indigo-300/90 bg-[#09091F]/95 shadow-[0_16px_44px_rgba(0,0,0,0.9),0_0_38px_rgba(129,140,248,0.65)]'
        }`}
      >
        <div className="flex items-center gap-2 text-center">
          <span
            className={`font-pixel text-[10px] sm:text-[11px] uppercase tracking-wider ${
              isRolling
                ? 'text-indigo-200'
                : hasBigRoll
                  ? 'text-amber-300'
                  : 'text-amber-200'
            }`}
          >
            {isRolling
              ? isAzathoth
                ? 'TZEENTCH · ĐANG TUNG XÚC XẮC...'
                : 'ĐANG TUNG XÚC XẮC BIẾN ẢO...'
              : isAzathoth
                ? 'TZEENTCH · XÚC XẮC HỖN MANG!'
                : 'XÚC XẮC BIẾN ẢO!'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {shownFaces.map((faceVal, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <span className="font-mono-num text-base sm:text-lg font-extrabold text-indigo-300/75">
                  +
                </span>
              )}
              <div className="relative flex flex-col items-center">
                <div
                  key={isRolling ? `roll-${idx}` : `land-${idx}-${faceVal}`}
                  className={
                    isRolling
                      ? 'animate-doomsday-die-tumble'
                      : 'animate-doomsday-die-land'
                  }
                  style={
                    isRolling
                      ? { animationDelay: `${(idx % 4) * 55}ms` }
                      : { animationDelay: `${idx * 45}ms` }
                  }
                >
                  <PixelDieFaceSvg
                    face={faceVal}
                    isRolling={isRolling}
                    isMaxSix={!isRolling && faceVal === 6}
                    className="h-11 w-11 sm:h-14 sm:w-14"
                  />
                </div>
                {!isRolling && (
                  <span
                    className={`-mt-2 rounded-md border px-1.5 py-px font-mono-num text-[11px] font-black leading-none shadow-md ${
                      faceVal === 6
                        ? 'border-amber-200 bg-amber-500 text-[#1F0B00]'
                        : 'border-indigo-300/80 bg-[#1B1848] text-white'
                    }`}
                  >
                    {faceVal}
                  </span>
                )}
              </div>
            </React.Fragment>
          ))}

          {!isRolling && targetSymbol && (
            <>
              <span className="font-mono-num text-lg sm:text-xl font-black text-amber-300 ml-0.5">
                = {totalRolls}
              </span>
              <span className="font-pixel text-sm sm:text-base text-cyan-300">
                →
              </span>
              <div className="flex items-center gap-2 rounded-xl border border-cyan-300/60 bg-[#0D1A2B] px-2.5 py-1.5 shadow-[0_0_16px_rgba(34,211,238,0.28)]">
                <SymbolSvg
                  symbolId={targetSymbol}
                  className="h-9 w-9 sm:h-11 sm:w-11 shrink-0"
                />
                <div className="leading-tight">
                  <div className="font-display text-xs sm:text-sm font-extrabold text-white whitespace-nowrap">
                    {SYMBOLS[targetSymbol].shortName}
                  </div>
                  <div className="font-mono-num text-[10px] sm:text-[11px] font-bold text-indigo-200">
                    Đổi {convertedCount} ô
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
});
DoomsdayDiceStageOverlay.displayName = 'DoomsdayDiceStageOverlay';

interface SlotReelCellsProps {
  grid: SymbolId[][];
  isSpinning: boolean;
  settledCols: number;
  fastMode: boolean;
  isTurboMode: boolean;
  spinFxStage: SpinFxStage;
  activePreEffectIndex: number;
  deitySurgeSeq: number;
  isTransforming: boolean;
  isBeastSkill: boolean;
  is666Strike: boolean;
  isDoomsdayActiveNow: boolean;
  isDoomsdayBadgeRevealed: boolean;
  beastSkillFx: ActiveBeastSkillFx | null;
  tyranidsCloneFx: ActiveTyranidsCloneFx | null;
  isTyranidsCloning: boolean;
  tyranidsCloneMotherSet: Set<string>;
  tyranidsCloneTargetSet: Set<string>;
  lockedSet: Set<string>;
  lockedIndexMap: Map<string, number>;
  brokenLockedSet: Set<string>;
  brokenLockedSeq: number;
  highlightedCells: Set<string>;
  scoringStepSeq: number;
  isScoringPhase: boolean;
  isJackpotMatchNow: boolean;
  isSonicEncoreNow: boolean;
  doomsdayConvertedSet: Set<string>;
  beastSkillTargetSet: Set<string>;
  blazingSevenSet: Set<string>;
  frozenCellMap: Map<string, number>;
  waterMorphedSet: Set<string>;
  beastEatenSet: Set<string>;
  blightedCellMap: Map<string, number>;
  nurgleTier: number;
  orksDakkaMap: Map<string, number>;
  tyranidsClonedSet: Set<string>;
  chaosUndividedActive: boolean;
  deityCellFxMap: Map<string, { accentHex: string; deityName: string; animationStyle: string }>;
  persistentDeityBadgeMap: Map<string, string>;
  deadline: number;
  canChooseBlessedSymbol: boolean;
  blessedSymbol: SymbolId;
  symbolValues: ComputedStats['symbolValues'];
  khorneAxeJackpotActive: boolean;
  khorneRedSkullValue: number;
  tributeChestSet: Set<string>;
  tributeSpinTierIndex: number;
  tributeSpinAccentHex: string;
}

const SlotReelCells: React.FC<SlotReelCellsProps> = React.memo(({
  grid,
  isSpinning,
  settledCols,
  fastMode,
  isTurboMode,
  spinFxStage,
  activePreEffectIndex,
  deitySurgeSeq,
  isTransforming,
  isBeastSkill,
  is666Strike,
  isDoomsdayActiveNow,
  isDoomsdayBadgeRevealed,
  beastSkillFx,
  tyranidsCloneFx,
  isTyranidsCloning,
  tyranidsCloneMotherSet,
  tyranidsCloneTargetSet,
  lockedSet,
  lockedIndexMap,
  brokenLockedSet,
  brokenLockedSeq,
  highlightedCells,
  scoringStepSeq,
  isScoringPhase,
  isJackpotMatchNow,
  isSonicEncoreNow,
  doomsdayConvertedSet,
  beastSkillTargetSet,
  blazingSevenSet,
  frozenCellMap,
  waterMorphedSet,
  beastEatenSet,
  blightedCellMap,
  nurgleTier,
  orksDakkaMap,
  tyranidsClonedSet,
  chaosUndividedActive,
  deityCellFxMap,
  persistentDeityBadgeMap,
  deadline,
  canChooseBlessedSymbol,
  blessedSymbol,
  symbolValues,
  khorneAxeJackpotActive,
  khorneRedSkullValue,
  tributeChestSet,
  tributeSpinTierIndex,
  tributeSpinAccentHex,
}) => {
  // Localized unidirectional reel strip ticker: ONLY these 15 cells re-render while reels spin (zero parent re-renders!)
  const [shuffleTick, setShuffleTick] = useState(0);
  const shouldTickShuffle = isSpinning && settledCols < 5;
  const reelCycleMs = isTurboMode ? 54 : fastMode ? 72 : 108;

  useEffect(() => {
    if (!shouldTickShuffle) return;
    const id = window.setInterval(() => {
      setShuffleTick((t) => (t + 1) % 1024);
    }, reelCycleMs);
    return () => window.clearInterval(id);
  }, [shouldTickShuffle, reelCycleMs]);

  return (
    <>
      {grid.map((rowArr, r) =>
        rowArr.map((gridSymId, col) => {
          const key = coordKey(r, col);
          const isLocked = lockedSet.has(key);
          const frozenStacks = !isLocked ? (frozenCellMap.get(key) ?? 0) : 0;
          const isFrozenCell = frozenStacks > 0;
          const isColSpinning = isSpinning && col >= settledCols;
          const isJustSettled = isSpinning && col === settledCols - 1;
          const isActivelyRolling = isColSpinning && !isFrozenCell;
          const symCount = SYMBOL_LIST.length;
          const reelStripBase = shuffleTick + col * 5 + r * 3;
          const stripAboveSym = SYMBOL_LIST[(reelStripBase + 1) % symCount].id;
          const stripMidSym = SYMBOL_LIST[reelStripBase % symCount].id;
          const stripBelowSym =
            SYMBOL_LIST[(reelStripBase + symCount - 1) % symCount].id;
          const symId = isActivelyRolling ? stripMidSym : gridSymId;
          const isHighlighted = highlightedCells.has(key);
          const isDoomsdayConverted =
            doomsdayConvertedSet.has(key) && !isLocked && !isColSpinning;
          const deityCellFx =
            !isLocked && !isColSpinning ? deityCellFxMap.get(key) : undefined;
          const deityBadgeAccent =
            !isLocked && !isColSpinning
              ? (deityCellFx?.accentHex ?? persistentDeityBadgeMap.get(key))
              : undefined;
          const isTransformCellActive =
            isTransforming && Boolean(deityCellFx || (isDoomsdayActiveNow && isDoomsdayConverted));
          const isCenterSixZone = r === 1 && col >= 1 && col <= 3;
          const isSix = symId === 'six';
          const isBlazingSeven =
            blazingSevenSet.has(key) && !isLocked && !isColSpinning && symId === 'seven';
          const isWaterMorphed =
            waterMorphedSet.has(key) && !isLocked && !isColSpinning;
          const isBeastEaten =
            beastEatenSet.has(key) && !isLocked && !isColSpinning;
          const isBeastSkillCell =
            isBeastSkill &&
            Boolean(beastSkillFx) &&
            beastSkillTargetSet.has(key) &&
            !isLocked &&
            !isColSpinning;
          const isFireScorchCharge =
            isBeastSkillCell &&
            beastSkillFx?.kind === 'fire_scorch' &&
            beastSkillFx.phase === 'charge';
          const isBeastMorphResolving =
            spinFxStage === 'beast_skill_resolve' &&
            isBeastSkillCell &&
            (beastSkillFx?.kind === 'fire_scorch' || beastSkillFx?.kind === 'water_morph');
          const isMorphingCellNow =
            isBeastMorphResolving ||
            (spinFxStage === 'morphed' &&
              Boolean(
                deityCellFx || (isDoomsdayActiveNow && isDoomsdayConverted),
              ));
          const activeTransformAccent =
            deityCellFx?.accentHex ??
            (isDoomsdayActiveNow && isDoomsdayConverted ? '#818CF8' : undefined);

          const winPopClass =
            scoringStepSeq % 2 === 0 ? 'animate-win-pop-a' : 'animate-win-pop-b';
          const winSymbolHopClass =
            scoringStepSeq % 2 === 0 ? 'animate-win-symbol-hop-a' : 'animate-win-symbol-hop-b';
          const shouldPlayWinPop =
            isHighlighted && !isColSpinning && (isScoringPhase || scoringStepSeq > 0);
          const blightStacks = !isLocked ? (blightedCellMap.get(key) ?? 0) : 0;
          const isBlightedCell = blightStacks > 0;
          const dakkaStacks = !isLocked ? (orksDakkaMap.get(key) ?? 0) : 0;
          const isDakkaCell = dakkaStacks > 0;
          const isTyranidsCloned = !isLocked && tyranidsClonedSet.has(key);
          const isTributeChestCell =
            !isLocked && !isColSpinning && tributeChestSet.has(key);
          const isCloneMother =
            isTyranidsCloning &&
            Boolean(tyranidsCloneFx) &&
            tyranidsCloneMotherSet.has(key) &&
            !isLocked &&
            !isColSpinning;
          const isCloneTarget =
            isTyranidsCloning &&
            Boolean(tyranidsCloneFx) &&
            tyranidsCloneTargetSet.has(key) &&
            !isLocked &&
            !isColSpinning;
          const isCloneTargetCharge =
            isCloneTarget && tyranidsCloneFx?.phase === 'charge';
          const isCloneTargetResolve =
            isCloneTarget && tyranidsCloneFx?.phase === 'resolve';
          const highlightBorderClass = isSonicEncoreNow
            ? 'animate-slaanesh-sonic-cell border-pink-300 bg-gradient-to-b from-[#3D0B34] via-[#2B0825] to-[#1D061C] ring-2 ring-amber-200/90 shadow-[0_0_32px_rgba(236,72,153,0.95),inset_0_0_22px_rgba(244,114,182,0.5)]'
            : isBlazingSeven
              ? 'ring-2 ring-amber-300 shadow-[0_0_26px_rgba(251,113,133,0.92)]'
              : isJackpotMatchNow
                ? 'border-amber-300 bg-[#2B1F06] ring-2 ring-amber-300/95 shadow-[0_0_28px_rgba(251,191,36,0.85),inset_0_0_16px_rgba(251,191,36,0.34)]'
                : 'border-amber-400 bg-[#271C0B] ring-2 ring-amber-300/90 shadow-[0_0_24px_rgba(245,158,11,0.75),inset_0_0_14px_rgba(245,158,11,0.3)]';

          return (
            <div
              key={`${r}-${col}`}
              data-grid-cell={`${r}-${col}`}
              className={`relative flex min-h-0 min-w-0 h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 transition-[border-color,background-color] duration-150 ${
                isLocked
                  ? 'border-rose-800/80 bg-[#1B0E13]'
                  : isTributeChestCell
                    ? 'z-10'
                    : isCloneTargetResolve
                    ? 'border-lime-300 bg-[#320C3A] ring-2 ring-fuchsia-300 shadow-[0_0_32px_rgba(232,121,249,0.92),inset_0_0_20px_rgba(163,230,53,0.55)] z-20'
                    : isCloneTargetCharge
                      ? 'border-lime-300/85 bg-[#240B29] ring-2 ring-fuchsia-400/90 shadow-[0_0_24px_rgba(163,230,53,0.55),inset_0_0_22px_rgba(192,38,211,0.55)] z-20'
                      : isCloneMother
                        ? 'border-fuchsia-400 bg-[#2C0B32] ring-2 ring-lime-300/80 shadow-[0_0_24px_rgba(232,121,249,0.75)] z-20'
                        : isFireScorchCharge
                    ? 'beast-skill-fire-charge border-orange-400 bg-gradient-to-t from-[#4D1008] via-[#2F0B0B] to-[#1A0708] ring-2 ring-amber-300/90 shadow-[0_0_28px_rgba(249,115,22,0.9),inset_0_0_24px_rgba(239,68,68,0.65)] z-20'
                    : isBeastSkillCell
                      ? 'ring-2 ring-white/75 z-20'
                      : isSix && !isBeastEaten && !isColSpinning
                        ? is666Strike
                          ? spinFxStage === 'six_reverse'
                            ? 'border-emerald-300 bg-[#062B22] ring-2 ring-emerald-300 shadow-[0_0_28px_rgba(52,211,153,0.9)] animate-six-coin-pulse z-10'
                            : spinFxStage === 'six_coin'
                              ? 'border-amber-300 bg-[#261B06] ring-2 ring-amber-300 shadow-[0_0_26px_rgba(251,191,36,0.85)] animate-six-coin-pulse z-10'
                              : spinFxStage === 'six_damage'
                                ? 'border-red-400 bg-[#1B0209] ring-2 ring-rose-300 shadow-[0_0_38px_rgba(225,29,72,1),inset_0_0_24px_rgba(244,63,94,0.8)] animate-six-damage-cell z-20'
                                : spinFxStage === 'six_appear'
                                  ? 'border-rose-400 bg-[#27030E] ring-2 ring-rose-300 shadow-[0_0_34px_rgba(244,63,94,0.98),inset_0_0_22px_rgba(225,29,72,0.72)] animate-six-stamp z-20'
                                  : 'border-rose-500 bg-[#23050F] ring-2 ring-rose-500/95 shadow-[0_0_30px_rgba(225,29,72,0.9),inset_0_0_18px_rgba(190,18,60,0.6)] z-10'
                          : `border-rose-500/85 bg-[#1E060E] shadow-[0_0_16px_rgba(225,29,72,0.34),inset_0_0_20px_rgba(244,63,94,0.45)] animate-six-omen-pulse ${
                              isTransformCellActive ? 'ring-2 z-10' : ''
                            }`
                        : isBlazingSeven
                          ? `beast-cell-blazing border-rose-400 bg-gradient-to-b from-[#3A0C16] via-[#260910] to-[#1A080C] ${
                              isHighlighted
                                ? `${highlightBorderClass} ${shouldPlayWinPop ? winPopClass : ''} z-10`
                                : 'ring-1 ring-orange-400/70 z-[5]'
                            }`
                          : isHighlighted
                            ? `${highlightBorderClass} ${shouldPlayWinPop ? winPopClass : ''} z-10`
                            : isTransformCellActive
                              ? 'bg-[#21193A] ring-2 ring-white/55 z-10'
                              : isFrozenCell
                                ? 'beast-cell-frozen border-cyan-300 bg-gradient-to-b from-[#0E314A] via-[#0A2236] to-[#071829] ring-1 ring-cyan-200/75'
                                : isWaterMorphed
                                  ? 'border-sky-400/90 bg-gradient-to-b from-[#0C263B] via-[#0B1C2E] to-[#081322] shadow-[inset_0_0_20px_rgba(56,189,248,0.42),0_0_12px_rgba(14,165,233,0.35)]'
                                  : isBeastEaten
                                    ? 'border-lime-400/75 border-dashed bg-gradient-to-b from-[#0D1E13] to-[#08130C] shadow-[inset_0_0_18px_rgba(163,230,53,0.28)]'
                                    : isBlightedCell
                                      ? nurgleTier >= 3
                                        ? 'border-lime-400/90 border-dashed bg-gradient-to-b from-[#17280B] via-[#121D0B] to-[#1D0B24] shadow-[inset_0_0_24px_rgba(132,204,22,0.5),inset_0_0_14px_rgba(126,34,206,0.42)] animate-nurgle-fester'
                                        : 'border-lime-500/80 border-dashed bg-[#101F0C] shadow-[inset_0_0_18px_rgba(132,204,22,0.34)]'
                                      : isDakkaCell
                                        ? 'border-yellow-400/85 bg-gradient-to-b from-[#23220B] to-[#161709] shadow-[inset_0_0_18px_rgba(250,204,21,0.34)]'
                                        : isTyranidsCloned
                                          ? 'border-fuchsia-400/85 bg-gradient-to-b from-[#290F2D] to-[#17091B] shadow-[inset_0_0_20px_rgba(217,70,239,0.38)]'
                                          : isDoomsdayConverted && isDoomsdayBadgeRevealed
                                            ? 'border-indigo-400/80 bg-gradient-to-b from-[#1A1536] to-[#110E24] shadow-[inset_0_0_16px_rgba(129,140,248,0.36)]'
                                            : deityBadgeAccent
                                              ? 'border-amber-300/70 bg-[#1B1726] shadow-[inset_0_0_16px_rgba(251,191,36,0.22)]'
                                              : isCenterSixZone && deadline >= 10
                                                ? 'border-rose-500/30 bg-[#1B1210] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)]'
                                                : 'border-amber-900/50 bg-[#16110D] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)]'
              }`}
              style={
                isTributeChestCell
                  ? {
                      borderColor: tributeSpinAccentHex,
                      background: `radial-gradient(circle at 50% 42%, ${tributeSpinAccentHex}46 0%, #20150B 62%, #0D0906 100%)`,
                      boxShadow: `0 0 28px ${tributeSpinAccentHex}78, inset 0 0 22px ${tributeSpinAccentHex}3F`,
                    }
                  : isSix && is666Strike && spinFxStage === 'six_appear' && isCenterSixZone
                    ? { animationDelay: `${Math.max(0, col - 1) * 115}ms` }
                    : isBeastSkillCell && beastSkillFx && !isFireScorchCharge
                      ? {
                          borderColor: beastSkillFx.accentHex,
                          boxShadow: `0 0 30px ${beastSkillFx.accentHex}CC, inset 0 0 22px ${beastSkillFx.accentHex}70`,
                        }
                      : isTransformCellActive && activeTransformAccent && !isHighlighted
                        ? {
                            borderColor: activeTransformAccent,
                            boxShadow: `0 0 36px ${activeTransformAccent}C4, inset 0 0 26px ${activeTransformAccent}77`,
                          }
                        : undefined
              }
              title={
                isTributeChestCell
                  ? 'Hòm Thập Luân — không ghép đội hình, đại diện 1 lần nhận thưởng kho báu!'
                  : isBeastEaten
                  ? 'Ô đã bị Chiến Cơ hấp thụ để tích lũy XP.'
                  : symId === 'six'
                    ? 'Ngôi Sao Hỗn Mang — rơi đủ 3 Ngôi Sao ở 3 ô giữa kích hoạt lời nguyền Hỗn Mang.'
                    : `${SYMBOLS[symId].name} · Giá trị: ${symbolValues[symId]} Φ${
                        isFrozenCell
                          ? ` · Đóng Băng Stasis Tầng ${frozenStacks} (+${frozenStacks * 25}% Đội Hình, +15% ô kề, khóa sang lượt sau)`
                          : ''
                      }${isBlazingSeven ? ' · Aquila Rực Lửa (+24% Đội Hình)' : ''}${
                        isWaterMorphed ? ' · Đã thanh tẩy bởi Xung Plasma' : ''
                      }${isBlightedCell ? ` · Ô Dịch Hạch Nurgle Tầng ${blightStacks}/7` : ''}${
                        isDakkaCell ? ` · Dấu Đạn DAKKA Orks (×${dakkaStacks})` : ''
                      }${isTyranidsCloned ? ' · Ô Nhân Bản Bầy Đàn Tyranids' : ''}${
                        deityCellFx ? ` · Nguyên Thể ${deityCellFx.deityName} tác động` : ''
                      }${isDoomsdayConverted ? ' · Chuyển hóa bởi Xúc Xắc Biến Ảo' : ''}`
              }
            >
              {/* Pre-Scoring Deity & Doomsday Cell Transformation Overlays (before scoring!) */}
              {isTransformCellActive && activeTransformAccent && (
                <>
                  <span
                    key={`pre-glow-${deitySurgeSeq}-${activePreEffectIndex}-${spinFxStage}-${key}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-md animate-deity-cell-glow"
                    style={{
                      background: `radial-gradient(circle, rgba(255,255,255,0.42) 0%, ${activeTransformAccent}88 38%, ${activeTransformAccent}2A 76%, transparent 100%)`,
                    }}
                  />

                  {spinFxStage === 'morphed' && (
                    <span
                      key={`deity-burst-${deitySurgeSeq}-${activePreEffectIndex}-${key}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1 rounded-md border-2 animate-deity-cell-burst"
                      style={{
                        borderColor: '#FFFFFF',
                        boxShadow: `0 0 18px ${activeTransformAccent}`,
                      }}
                    />
                  )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'seraphiel_beam' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-9 w-9 animate-deity-heart-pop"
                        >
                          <path
                            d="M16 28C16 28 4 20.5 4 11.5C4 7.4 7.2 4.5 11 4.5C13.3 4.5 15.1 5.7 16 7.4C16.9 5.7 18.7 4.5 21 4.5C24.8 4.5 28 7.4 28 11.5C28 20.5 16 28 16 28Z"
                            fill="#F472B6"
                            stroke="#FEF08A"
                            strokeWidth="2"
                          />
                          <circle cx="11.5" cy="10.5" r="2" fill="#FFF1F2" />
                        </svg>
                        <svg
                          viewBox="0 0 24 24"
                          className="absolute h-4 w-4 animate-deity-heart-l"
                        >
                          <path
                            d="M12 21s-8-5.3-8-11.2C4 6.9 6.2 4.8 8.9 4.8c1.6 0 2.6.8 3.1 1.9.5-1.1 1.5-1.9 3.1-1.9 2.7 0 4.9 2.1 4.9 5C20 15.7 12 21 12 21z"
                            fill="#FEF08A"
                            stroke="#DB2777"
                            strokeWidth="1.5"
                          />
                        </svg>
                        <svg
                          viewBox="0 0 24 24"
                          className="absolute h-4 w-4 animate-deity-heart-r"
                        >
                          <path
                            d="M12 21s-8-5.3-8-11.2C4 6.9 6.2 4.8 8.9 4.8c1.6 0 2.6.8 3.1 1.9.5-1.1 1.5-1.9 3.1-1.9 2.7 0 4.9 2.1 4.9 5C20 15.7 12 21 12 21z"
                            fill="#FDA4AF"
                            stroke="#9D174D"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'vine_sprout' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-8 w-8 animate-deity-petal-pop"
                        >
                          <circle cx="12" cy="12" r="5" fill="#4ADE80" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="20" cy="12" r="5" fill="#4ADE80" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="12" cy="20" r="5" fill="#22C55E" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="20" cy="20" r="5" fill="#22C55E" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="16" cy="16" r="3" fill="#F472B6" />
                        </svg>
                      </div>
                    )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'michaelis_purge' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-10 w-10 animate-deity-cross-flash"
                        >
                          <path
                            d="M14 2h4v12h12v4H18v12h-4V18H2v-4h12z"
                            fill="#FEF08A"
                            stroke="#38BDF8"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'imperator_crown' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 24"
                          className="h-8 w-9 animate-deity-crown-drop"
                        >
                          <path
                            d="M3 20L2 6l7 6 7-9 7 9 7-6-1 14z"
                            fill="#FBBF24"
                            stroke="#78350F"
                            strokeWidth="1.8"
                          />
                          <circle cx="16" cy="14" r="2.2" fill="#22D3EE" />
                        </svg>
                      </div>
                    )}
                </>
              )}

              {isHighlighted && isSonicEncoreNow && !isColSpinning && (
                <div
                  key={`sonic-cell-${scoringStepSeq}-${key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl"
                >
                  {/* Twin expanding acoustic shock-rings inside echoed cell */}
                  <span
                    className="animate-slaanesh-cell-ring absolute inset-2 rounded-full border-2 border-pink-300/90"
                    style={{ boxShadow: '0 0 14px rgba(236,72,153,0.95)' }}
                  />
                  <span
                    className="animate-slaanesh-cell-ring absolute inset-3 rounded-full border border-amber-200/90"
                    style={{ animationDelay: '90ms', boxShadow: '0 0 10px rgba(253,224,71,0.85)' }}
                  />
                  {/* Micro 5-bar sonic equalizer pulsing along the bottom edge */}
                  <div className="absolute inset-x-1.5 bottom-0.5 flex h-3 items-end justify-between gap-0.5 opacity-85">
                    {[0, 1, 2, 3, 4].map((bi) => (
                      <span
                        key={bi}
                        className="animate-slaanesh-eq-bar flex-1 rounded-t-xs"
                        style={{
                          height: bi === 2 ? '11px' : bi === 1 || bi === 3 ? '9px' : '7px',
                          background:
                            bi === 2
                              ? 'linear-gradient(180deg, #FEF08A 0%, #EC4899 100%)'
                              : 'linear-gradient(180deg, #F9A8D4 0%, #A21CAF 100%)',
                          animationDelay: `${bi * 75}ms`,
                          animationDuration: `${380 + bi * 55}ms`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {isSix && !isBeastEaten && !isColSpinning && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-xl ${
                    is666Strike && (spinFxStage === 'six_appear' || spinFxStage === 'six_damage')
                      ? 'opacity-100'
                      : 'opacity-65'
                  }`}
                  style={{
                    background:
                      is666Strike && spinFxStage === 'six_damage'
                        ? 'radial-gradient(circle, rgba(255,228,230,0.52) 0%, rgba(225,29,72,0.58) 46%, rgba(15,1,6,0.72) 100%)'
                        : 'radial-gradient(circle, rgba(244,63,94,0.3) 0%, rgba(136,19,55,0.16) 58%, transparent 100%)',
                  }}
                />
              )}

              {isSix && is666Strike && isCenterSixZone && spinFxStage === 'six_reverse' && (
                <span
                  key={`six-purify-${key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-xl border-2 border-emerald-200 animate-six-purify"
                  style={{
                    background: 'radial-gradient(circle, rgba(167,243,208,0.65) 0%, rgba(16,185,129,0.28) 65%, transparent 100%)',
                  }}
                />
              )}

              {/* Sacred Deity Corner Filigree Frame (replaces lone tiny dot for unmistakable clarity) */}
              {deityBadgeAccent && !isLocked && !isColSpinning && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[5]"
                >
                  <path
                    d="M4 22 V6 H22 M78 6 H96 V22 M4 78 V94 H22 M78 94 H96 V78"
                    fill="none"
                    stroke={deityBadgeAccent}
                    strokeWidth="2.8"
                    strokeLinecap="square"
                    opacity="0.72"
                  />
                </svg>
              )}

              {isHighlighted && !isColSpinning && (
                <>
                  {shouldPlayWinPop && (
                    <span
                      key={`win-ring-${scoringStepSeq}-${key}`}
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0.5 rounded-lg border-2 animate-win-flash-ring z-10 ${
                        isBlazingSeven
                          ? 'border-amber-200 bg-rose-400/25'
                          : isJackpotMatchNow
                            ? 'border-yellow-200 bg-amber-300/28'
                            : 'border-cyan-100 bg-cyan-300/24'
                      }`}
                    />
                  )}
                  <span
                    className={`pointer-events-none absolute top-0.5 left-0.5 h-2.5 w-2.5 border-t-2 border-l-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute top-0.5 right-0.5 h-2.5 w-2.5 border-t-2 border-r-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute bottom-0.5 left-0.5 h-2.5 w-2.5 border-b-2 border-l-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute bottom-0.5 right-0.5 h-2.5 w-2.5 border-b-2 border-r-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                </>
              )}

              {isActivelyRolling ? (
                <div className="relative h-full w-full min-h-0 overflow-hidden">
                  {/* Continuous unidirectional downward-rolling 3-symbol mechanical reel strip */}
                  <div
                    className="absolute inset-x-0 top-0 flex h-[300%] w-full flex-col animate-reel-strip"
                    style={
                      {
                        '--reel-cycle-ms': `${reelCycleMs}ms`,
                        animationDelay: `-${col * 17}ms`,
                      } as React.CSSProperties
                    }
                  >
                    {[stripAboveSym, stripMidSym, stripBelowSym].map((stripSym, slotIdx) => (
                      <div
                        key={slotIdx}
                        className="flex h-1/3 w-full items-center justify-center"
                      >
                        <SymbolSvg
                          symbolId={stripSym}
                          className={`h-[74%] w-auto aspect-square max-h-[76px] max-w-[76px] scale-y-[1.11] scale-x-[0.94] opacity-90 ${
                            isLocked ? 'opacity-25 grayscale' : ''
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Subtle gilded vertical kinetic speed streaks */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-0 h-1/2 animate-reel-streak"
                    style={
                      {
                        '--reel-cycle-ms': `${reelCycleMs}ms`,
                        animationDelay: `-${col * 23 + r * 11}ms`,
                        background:
                          'linear-gradient(180deg, transparent 0%, rgba(251,191,36,0.22) 48%, rgba(254,243,199,0.08) 72%, transparent 100%)',
                      } as React.CSSProperties
                    }
                  />

                  {/* Curved mechanical drum depth vignette (top & bottom cylindrical shading) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(6,4,2,0.82) 0%, rgba(6,4,2,0.18) 24%, transparent 50%, rgba(6,4,2,0.18) 76%, rgba(6,4,2,0.84) 100%)',
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* Brief sanctified brass lock-in flash when reel column slams to a stop */}
                  {isJustSettled && !isFrozenCell && !isLocked && (
                    <span
                      key={`reel-lock-flash-${settledCols}-${r}-${col}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 rounded-xl border border-amber-300/80 animate-reel-lock-flash"
                      style={{
                        animationDelay: `${r * 16}ms`,
                        background:
                          'radial-gradient(circle at 50% 50%, rgba(254,243,199,0.24) 0%, rgba(245,158,11,0.14) 55%, transparent 100%)',
                      }}
                    />
                  )}
                  {/* 3D Reel Column Slam Impact Shockwave + 8 Forged Brass Sparks at column base */}
                  {isJustSettled && !isFrozenCell && !isLocked && r === 2 && (
                    <span
                      key={`reel-slam-${settledCols}-${col}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-1 z-20 flex h-3 items-end justify-center overflow-visible"
                    >
                      <span
                        className="absolute inset-x-0 bottom-0 h-1 rounded-full animate-reel-slam-wave"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent 0%, #FDE68A 25%, #FFFFFF 50%, #F59E0B 75%, transparent 100%)',
                          boxShadow: '0 0 12px rgba(251,191,36,0.9)',
                        }}
                      />
                      {[
                        { x0: -26, x1: -44, y1: -24, c: '#FEF08A', d: 0 },
                        { x0: -18, x1: -30, y1: -30, c: '#F59E0B', d: 14 },
                        { x0: -8, x1: -18, y1: -22, c: '#FFFFFF', d: 22 },
                        { x0: -2, x1: -8, y1: -34, c: '#FDE68A', d: 8 },
                        { x0: 6, x1: 12, y1: -32, c: '#FACC15', d: 18 },
                        { x0: 14, x1: 26, y1: -26, c: '#FB923C', d: 10 },
                        { x0: 22, x1: 38, y1: -28, c: '#FEF08A', d: 26 },
                        { x0: 28, x1: 48, y1: -20, c: '#FFFFFF', d: 16 },
                      ].map((sp, sIdx) => (
                        <span
                          key={sIdx}
                          className="absolute bottom-0 h-1.5 w-1.5 rounded-full animate-reel-slam-spark"
                          style={
                            {
                              '--rsx0': `${sp.x0}px`,
                              '--rsx1': `${sp.x1}px`,
                              '--rsy1': `${sp.y1}px`,
                              backgroundColor: sp.c,
                              boxShadow: `0 0 6px ${sp.c}`,
                              animationDelay: `${sp.d}ms`,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </span>
                  )}
                  <div
                    className={`flex h-full w-full min-h-0 items-center justify-center ${
                      isBeastEaten && !isBlazingSeven
                        ? 'opacity-0'
                        : `${
                            isJustSettled && !isFrozenCell
                              ? 'animate-reel-drop'
                              : isCloneTargetResolve
                                ? 'animate-tyranids-mitosis'
                                : isCloneTargetCharge
                                  ? 'animate-tyranids-cocoon'
                                  : isCloneMother
                                    ? 'animate-tyranids-mother'
                                    : isMorphingCellNow
                                      ? 'animate-cell-morph'
                                      : shouldPlayWinPop && isScoringPhase
                                        ? winSymbolHopClass
                                        : 'transition-opacity duration-200'
                          }`
                    }`}
                    style={
                      isJustSettled && !isFrozenCell
                        ? { animationDelay: `${r * 16}ms` }
                        : undefined
                    }
                  >
                    {isTributeChestCell ? (
                      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden animate-tribute-cell-land">
                        {/* Rotating sacred golden rays backdrop */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute h-[145%] w-[145%] rounded-full opacity-35 animate-tribute-orbit"
                          style={{
                            background: `repeating-conic-gradient(from 0deg, ${tributeSpinAccentHex}88 0deg 14deg, transparent 14deg 36deg)`,
                          }}
                        />
                        {/* Expanding golden landing shock ring */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute h-14 w-14 rounded-full border-2 animate-tribute-cell-ring"
                          style={{ borderColor: tributeSpinAccentHex }}
                        />
                        {/* 4-corner Imperial filigree ticks */}
                        <span
                          className="pointer-events-none absolute top-1 left-1 h-2.5 w-2.5 border-t-2 border-l-2 rounded-tl-sm opacity-95"
                          style={{ borderColor: tributeSpinAccentHex }}
                        />
                        <span
                          className="pointer-events-none absolute top-1 right-1 h-2.5 w-2.5 border-t-2 border-r-2 rounded-tr-sm opacity-95"
                          style={{ borderColor: tributeSpinAccentHex }}
                        />
                        <span
                          className="pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 border-b-2 border-l-2 rounded-bl-sm opacity-85"
                          style={{ borderColor: tributeSpinAccentHex }}
                        />
                        <span
                          className="pointer-events-none absolute bottom-1 right-1 h-2.5 w-2.5 border-b-2 border-r-2 rounded-br-sm opacity-85"
                          style={{ borderColor: tributeSpinAccentHex }}
                        />
                        <TributeChestIcon
                          tierIndex={tributeSpinTierIndex}
                          accentHex={tributeSpinAccentHex}
                          unlocked
                          className="relative z-10 h-[72%] w-auto aspect-square max-h-[78px] max-w-[78px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)]"
                        />
                        <span
                          className="relative z-10 mt-0.5 rounded border border-amber-100/70 px-1.5 py-px font-pixel text-[7.5px] font-bold uppercase tracking-wide text-[#140B03] shadow-[0_2px_8px_rgba(0,0,0,0.65)] leading-tight"
                          style={{
                            background: `linear-gradient(180deg, #FEF9C3 0%, ${tributeSpinAccentHex} 75%)`,
                          }}
                        >
                          HÒM ×1
                        </span>
                      </div>
                    ) : khorneAxeJackpotActive && !isColSpinning && !isLocked ? (
                      <KhorneRedSkullSvg className="h-[80%] w-auto aspect-square max-h-[82px] max-w-[82px] drop-shadow-[0_0_12px_rgba(239,68,68,0.95)]" />
                    ) : (
                      <SymbolSvg
                        symbolId={symId}
                        className={`h-[74%] w-auto aspect-square max-h-[76px] max-w-[76px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] ${
                          isLocked ? 'opacity-25 grayscale' : ''
                        }`}
                      />
                    )}
                  </div>
                </>
              )}

              {/* Divine Beast Active Skill Per-Cell Animations */}
              {isBeastSkillCell && beastSkillFx && (
                <div
                  key={`beast-skill-cell-${beastSkillFx.seq}-${beastSkillFx.phase}-${key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-xl"
                >
                  {/* ── VIÊM NGỤC LONG: Detailed Pixel-Art Infernal Flame Pillar & Blast Frame ── */}
                  {beastSkillFx.kind === 'fire_scorch' &&
                    beastSkillFx.phase === 'charge' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(69,10,10,0.38) 0%, rgba(185,28,28,0.52) 55%, rgba(249,115,22,0.72) 100%)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          preserveAspectRatio="none"
                          shapeRendering="crispEdges"
                          className="beast-skill-fire-flame absolute inset-0 h-full w-full"
                        >
                          {/* Magma floor base */}
                          <rect x="0" y="21" width="24" height="3" fill="#450A0A" />
                          <rect x="1" y="20" width="22" height="3" fill="#991B1B" />
                          <rect x="3" y="21" width="18" height="2" fill="#DC2626" />
                          {/* Outer crimson pixel flame silhouette */}
                          <g className="beast-skill-fire-flicker" style={{ transformOrigin: '12px 12px' }}>
                            <path
                              d="M2 22v-5h1v-3h1v-2h2v-2h1v3h1V8h1V6h1V4h2v2h1v3h1V6h1v3h1v3h1v-2h2v3h1v3h1v6z"
                              fill="#B91C1C"
                            />
                            <path
                              d="M4 22v-4h1v-3h2v-2h1v2h1v-5h1V7h1V5h1v2h1v4h1V8h1v3h1v2h1v2h1v3h1v4z"
                              fill="#EF4444"
                            />
                            {/* Mid magma orange tongue */}
                            <path
                              d="M6 22v-3h1v-3h1v-2h2v-3h1V9h1v2h1v2h1v-1h1v3h1v2h1v5z"
                              fill="#F97316"
                            />
                            {/* Inner solar gold fire */}
                            <path
                              d="M8 22v-2h1v-3h1v-2h1v-2h2v2h1v2h1v3h1v2z"
                              fill="#FACC15"
                            />
                            {/* White-hot core */}
                            <path
                              d="M10 22v-2h1v-3h2v3h1v2z"
                              fill="#FEF9C3"
                            />
                            <rect x="11" y="18" width="2" height="2" fill="#FFFFFF" />
                          </g>
                          {/* Corner magma sparks */}
                          <rect x="1" y="1" width="2" height="2" fill="#DC2626" />
                          <rect x="21" y="1" width="2" height="2" fill="#DC2626" />
                          <rect x="3" y="3" width="1" height="1" fill="#FDE047" />
                          <rect x="20" y="2" width="1" height="1" fill="#FB923C" />
                        </svg>
                        {/* Rising pixel ember blocks */}
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-pixel-ember absolute inset-0 h-full w-full"
                        >
                          <rect x="4" y="13" width="2" height="2" fill="#F97316" />
                          <rect x="4" y="13" width="1" height="1" fill="#FEF08A" />
                          <rect x="18" y="11" width="2" height="2" fill="#EF4444" />
                          <rect x="19" y="11" width="1" height="1" fill="#FDE047" />
                          <rect x="11" y="8" width="2" height="2" fill="#FFFFFF" />
                          <rect x="7" y="6" width="1" height="1" fill="#FDE047" />
                          <rect x="15" y="5" width="1" height="1" fill="#FDBA74" />
                        </svg>
                      </>
                    )}
                  {beastSkillFx.kind === 'fire_scorch' &&
                    beastSkillFx.phase === 'resolve' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background:
                              'rgba(249,115,22,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-fire-erupt absolute inset-0 h-full w-full"
                        >
                          {/* Stepped pixel explosion square frame */}
                          <path
                            d="M4 2h16v2h2v16h-2v2H4v-2H2V4h2V2zm1 3v14h14V5H5z"
                            fill="#F97316"
                          />
                          <path
                            d="M6 4h12v2h2v12h-2v2H6v-2H4V6h2V4zm1 2v12h10V6H7z"
                            fill="#FEF08A"
                          />
                          {/* Diagonal pixel scorch crossflash */}
                          <path
                            d="M11 1h2v5h-2zM11 18h2v5h-2zM1 11h5v2H1zM18 11h5v2h-5z"
                            fill="#FFFFFF"
                          />
                          <rect x="3" y="3" width="2" height="2" fill="#EF4444" />
                          <rect x="19" y="3" width="2" height="2" fill="#EF4444" />
                          <rect x="3" y="19" width="2" height="2" fill="#EF4444" />
                          <rect x="19" y="19" width="2" height="2" fill="#EF4444" />
                          <rect x="10" y="10" width="4" height="4" fill="#FEF9C3" />
                        </svg>
                      </>
                    )}

                  {/* ── HÀN BĂNG LONG: Detailed Pixel-Art Frost Crystal Lock & Ice Prism Seal ── */}
                  {beastSkillFx.kind === 'ice_freeze' &&
                    beastSkillFx.phase === 'charge' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(14,165,233,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-ice-corner absolute inset-0 h-full w-full"
                        >
                          {/* 4 pixel frost corner brackets locking inward */}
                          <path d="M1 1h6v2H3v4H1zM17 1h6v6h-2V3h-4zM1 17h2v4h4v2H1zM21 17h2v6h-6v-2h4z" fill="#E0F2FE" />
                          <path d="M3 3h2v2H3zM19 3h2v2h-2zM3 19h2v2H3zM19 19h2v2h-2z" fill="#38BDF8" />
                          {/* Top & bottom converging pixel icicles */}
                          <path d="M10 1h4v2h-1v2h-2V3h-1zM10 21h4v-2h-1v-2h-2v2h-1z" fill="#67E8F9" />
                          <path d="M1 10h2v4H1zM2 11h3v2H2zM21 10h2v4h-2zM19 11h3v2h-3z" fill="#67E8F9" />
                          {/* Center frost diamond target */}
                          <path d="M11 7h2v2h2v2h2v2h-2v2h-2v2h-2v-2H9v-2H7v-2h2V9h2z" fill="rgba(165,243,252,0.55)" />
                          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
                        </svg>
                      </>
                    )}
                  {beastSkillFx.kind === 'ice_freeze' &&
                    beastSkillFx.phase === 'resolve' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(103,232,249,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-ice-snap absolute inset-0 h-full w-full"
                        >
                          {/* Full pixel ice-prism rim & top icicles */}
                          <path d="M0 0h24v2H0zM0 22h24v2H0zM0 2h2v20H0zM22 2h2v20h-2z" fill="#38BDF8" />
                          <path d="M2 2h20v1H2zM2 21h20v1H2zM2 3h1v18H2zM21 3h1v18h-1z" fill="#E0F2FE" />
                          <path d="M4 2h3v3H6v2H5V5H4zM15 2h4v2h-1v3h-1V4h-2zM9 22h3v-3h-1v-2h-1v2H9z" fill="#BAE6FD" />
                          {/* Crisp 8-point pixel snowflake core */}
                          <path
                            d="M11 4h2v16h-2zM4 11h16v2H4zM6 6h2v2H6zM16 6h2v2h-2zM6 16h2v2H6zM16 16h2v2h-2zM8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2z"
                            fill="#0284C7"
                          />
                          <path
                            d="M11 5h2v14h-2zM5 11h14v2H5zM7 7h2v2H7zM15 7h2v2h-2zM7 15h2v2H7zM15 15h2v2h-2z"
                            fill="#E0F2FE"
                          />
                          <rect x="10" y="10" width="4" height="4" fill="#67E8F9" />
                          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
                        </svg>
                        {/* Pixel diagonal specular glint sweeping across frozen cell */}
                        <span
                          className="beast-skill-ice-glint absolute inset-y-0 left-0 w-3"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
                          }}
                        />
                      </>
                    )}

                  {/* ── THỦY LONG VƯƠNG: Detailed Pixel-Art Whirlpool Vortex & Splash Crown ── */}
                  {beastSkillFx.kind === 'water_morph' &&
                    beastSkillFx.phase === 'charge' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(14,165,233,0.32)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-water-vortex absolute inset-0 h-full w-full"
                        >
                          {/* Deep cobalt outer spiral arms */}
                          <path d="M6 2h12v2H6zM4 4h2v2H4zM18 4h2v2h-2zM2 6h2v12H2zM20 6h2v12h-2zM4 18h2v2H4zM18 18h2v2h-2zM6 20h12v2H6z" fill="#0369A1" />
                          {/* Bright sky swirling arms */}
                          <path d="M8 3h8v2h-6v2H8zM19 8v8h-2v-6h-2V8zM16 21H8v-2h6v-2h2zM5 16V8h2v6h2v2z" fill="#38BDF8" />
                          {/* Crisp white seafoam leading tips */}
                          <path d="M14 3h3v2h-3zM19 14h2v3h-2zM7 19h3v2H7zM3 7h2v3H3z" fill="#E0F2FE" />
                          {/* Inner vortex ring & eye */}
                          <path d="M9 8h6v2H9zM8 10h2v4H8zM14 10h2v4h-2zM9 14h6v2H9z" fill="#0EA5E9" />
                          <rect x="10" y="10" width="4" height="4" fill="#BAE6FD" />
                          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
                          {/* Orbiting pixel droplets */}
                          <rect x="1" y="3" width="2" height="2" fill="#BAE6FD" />
                          <rect x="21" y="19" width="2" height="2" fill="#BAE6FD" />
                        </svg>
                      </>
                    )}
                  {beastSkillFx.kind === 'water_morph' &&
                    beastSkillFx.phase === 'resolve' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(56,189,248,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-water-splash absolute inset-0 h-full w-full"
                        >
                          {/* Expanding pixel aqua ring */}
                          <path d="M5 3h14v2H5zM3 5h2v14H3zM19 5h2v14h-2zM5 19h14v2H5z" fill="#0EA5E9" />
                          <path d="M7 5h10v2H7zM5 7h2v10H5zM17 7h2v10h-2zM7 17h10v2H7z" fill="#BAE6FD" />
                          {/* Pixel splash crown spikes */}
                          <path d="M11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4z" fill="#E0F2FE" />
                          {/* Outward flying pixel droplets */}
                          <rect x="2" y="2" width="2" height="2" fill="#FFFFFF" />
                          <rect x="20" y="2" width="2" height="2" fill="#38BDF8" />
                          <rect x="2" y="20" width="2" height="2" fill="#38BDF8" />
                          <rect x="20" y="20" width="2" height="2" fill="#FFFFFF" />
                          <rect x="10" y="10" width="4" height="4" fill="#E0F2FE" />
                        </svg>
                      </>
                    )}

                  {beastSkillFx.kind === 'fire_ward' && (
                    <>
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(254,240,138,0.45) 0%, rgba(249,115,22,0.52) 55%, rgba(185,28,28,0.45) 100%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 48 48"
                        className="beast-skill-fire-erupt h-12 w-12"
                        fill="none"
                      >
                        <path
                          d="M24 4 L40 11 V23 C40 33 32 40 24 44 C16 40 8 33 8 23 V11 Z"
                          fill="rgba(249,115,22,0.35)"
                          stroke="#FEF08A"
                          strokeWidth="2.8"
                        />
                        <path
                          d="M24 12 L33 16 V23 C33 29 29 34 24 37 C19 34 15 29 15 23 V16 Z"
                          stroke="#FB7185"
                          strokeWidth="2"
                        />
                      </svg>
                    </>
                  )}

                  {beastSkillFx.kind === 'water_tidal_charge' && (
                    <>
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(224,242,254,0.5) 0%, rgba(56,189,248,0.42) 60%, transparent 100%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 48 48"
                        className="beast-skill-water-vortex h-12 w-12"
                        fill="none"
                      >
                        <circle cx="24" cy="24" r="15" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="8 5" />
                        <circle cx="24" cy="24" r="9" stroke="#E0F2FE" strokeWidth="2.2" />
                        <circle cx="24" cy="24" r="3.5" fill="#FFFFFF" />
                      </svg>
                    </>
                  )}

                  {beastSkillFx.kind === 'deer_blessing' && (
                    <>
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(167,243,208,0.52) 0%, rgba(16,185,129,0.44) 65%, transparent 100%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 48 48"
                        className="beast-skill-clover-float h-11 w-11"
                        fill="none"
                      >
                        <circle cx="18" cy="17" r="7" fill="#4ADE80" stroke="#052E16" strokeWidth="2" />
                        <circle cx="30" cy="17" r="7" fill="#34D399" stroke="#052E16" strokeWidth="2" />
                        <circle cx="18" cy="29" r="7" fill="#22C55E" stroke="#052E16" strokeWidth="2" />
                        <circle cx="30" cy="29" r="7" fill="#4ADE80" stroke="#052E16" strokeWidth="2" />
                        <circle cx="24" cy="23" r="3.5" fill="#FEF08A" />
                      </svg>
                    </>
                  )}

                  {beastSkillFx.kind === 'cat_fortune' && (
                    <>
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(254,240,138,0.58) 0%, rgba(250,204,21,0.44) 65%, transparent 100%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 48 48"
                        className="beast-skill-coin-pop h-11 w-11"
                        fill="none"
                      >
                        <circle cx="24" cy="24" r="15" fill="#FACC15" stroke="#78350F" strokeWidth="2.6" />
                        <circle cx="24" cy="24" r="11" stroke="#FEF08A" strokeWidth="1.8" />
                        <rect x="20" y="20" width="8" height="8" rx="1" fill="#78350F" />
                      </svg>
                    </>
                  )}
                </div>
              )}

              {/* ════════════ PERSISTENT HIGH-CLARITY CELL STATUS FRAME OVERLAYS ════════════ */}

              {/* 1) CRYO-GLACIER FROZEN STASIS FRAME (Cơ Long Hư Không) */}
              {isFrozenCell && !isBlazingSeven && (
                <>
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[7]"
                  >
                    {/* Translucent frosted ice bevel rim */}
                    <rect
                      x="1.5"
                      y="1.5"
                      width="97"
                      height="97"
                      rx="10"
                      fill="rgba(56, 189, 248, 0.14)"
                      stroke="rgba(186, 230, 253, 0.85)"
                      strokeWidth="2.8"
                    />
                    {/* Jagged hanging glacier icicles across top rim */}
                    <path
                      d="M2 2 H98 V11 L89 24 L82 12 L71 21 L63 11 L52 17 L44 10 L33 25 L24 12 L13 20 L6 11 L2 15 Z"
                      fill="rgba(186, 230, 253, 0.48)"
                    />
                    <path
                      d="M8 2 H92 V7 L85 16 L79 8 L38 8 L33 18 L27 8 L15 14 L10 7 Z"
                      fill="rgba(240, 249, 255, 0.62)"
                    />
                    {/* Bottom frost crystal clusters */}
                    <path
                      d="M2 98 L16 86 L24 93 L34 88 L46 98 Z M58 98 L72 87 L80 93 L90 83 L98 98 Z"
                      fill="rgba(125, 211, 252, 0.42)"
                    />
                    {/* Diagonal translucent ice-crystal fracture facets */}
                    <path
                      d="M6 34 L20 20 M80 22 L94 36 M8 74 L22 86 M78 86 L94 70"
                      stroke="rgba(224, 242, 254, 0.68)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  {/* Sweeping diagonal glacier specular ice shimmer */}
                  <span
                    aria-hidden="true"
                    className="animate-cell-ice-shimmer pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 z-[7]"
                    style={{
                      background:
                        'linear-gradient(105deg, transparent 15%, rgba(224,242,254,0.34) 48%, rgba(255,255,255,0.52) 52%, transparent 85%)',
                    }}
                  />
                </>
              )}

              {/* 2) BLAZING MELTA AQUILA FRAME (Cơ Long Hỏa Ngục) */}
              {isBlazingSeven && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="animate-cell-melta-glow pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[7]"
                >
                  <rect
                    x="1.5"
                    y="1.5"
                    width="97"
                    height="97"
                    rx="10"
                    fill="none"
                    stroke="rgba(251, 146, 60, 0.85)"
                    strokeWidth="2.4"
                  />
                  {/* Molten ember bed & rising magma cracks at bottom */}
                  <path
                    d="M0 100 H100 V85 L88 92 L78 82 L66 91 L52 80 L40 90 L26 81 L14 91 L0 84 Z"
                    fill="rgba(249, 115, 22, 0.42)"
                  />
                  <path
                    d="M6 100 L16 89 L26 95 L50 85 L68 95 L82 88 L94 100 Z"
                    fill="rgba(254, 240, 138, 0.46)"
                  />
                  {/* Glowing corner ember sparks */}
                  <circle cx="14" cy="24" r="1.8" fill="#FEF08A" />
                  <circle cx="88" cy="28" r="1.6" fill="#FB923C" />
                  <circle cx="84" cy="74" r="2" fill="#FEF08A" />
                </svg>
              )}

              {/* 3) IONIZED PLASMA CLEANSED FRAME (Cơ Long Plasma) */}
              {isWaterMorphed && !isFrozenCell && !isBlazingSeven && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="animate-cell-plasma-hum pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[6]"
                >
                  <rect
                    x="2"
                    y="2"
                    width="96"
                    height="96"
                    rx="10"
                    fill="rgba(14, 165, 233, 0.1)"
                    stroke="rgba(56, 189, 248, 0.78)"
                    strokeWidth="2.2"
                    strokeDasharray="16 6"
                  />
                  <path
                    d="M8 22 Q12 10 24 8 M92 22 Q88 10 76 8 M8 78 Q12 90 24 92 M92 78 Q88 90 76 92"
                    fill="none"
                    stroke="#BAE6FD"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* 4) NURGLE BLIGHTED SLIME RIM & PUSTULE BOILS */}
              {isBlightedCell && !isColSpinning && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[6]"
                >
                  <path
                    d={
                      nurgleTier >= 3
                        ? 'M0 0 H100 V9 C92 12 91 27 86 27 C81 27 82 11 73 10 C64 9 64 21 58 21 C52 21 53 10 42 11 C31 12 32 30 25 30 C18 30 20 12 11 11 C5 10 4 20 0 18 Z'
                        : 'M0 0 H100 V6 C88 8 87 18 82 18 C77 18 78 8 66 7 C52 6 52 15 47 15 C42 15 42 7 28 8 C18 9 18 20 13 20 C8 20 9 8 0 8 Z'
                    }
                    fill={nurgleTier >= 3 ? 'rgba(132, 204, 22, 0.56)' : 'rgba(132, 204, 22, 0.36)'}
                  />
                  {nurgleTier >= 3 && (
                    <>
                      <path
                        d="M0 100 H100 V88 C90 86 87 74 79 78 C71 82 68 92 56 91 C44 90 41 78 33 80 C25 82 22 93 12 90 C6 88 3 82 0 84 Z"
                        fill="rgba(88, 28, 135, 0.52)"
                      />
                      <g className="animate-nurgle-boil">
                        <circle cx="14" cy="86" r={blightStacks >= 4 ? '6.2' : '4.8'} fill="#3B0764" opacity="0.88" />
                        <circle cx="14" cy="86" r={blightStacks >= 4 ? '4.5' : '3.4'} fill="#BEF264" />
                        <circle cx="12.8" cy="84.8" r="1.4" fill="#FEFCE8" />
                        <circle cx="24" cy="91" r="3.2" fill="#FEF08A" stroke="#365314" strokeWidth="0.9" />
                        <circle cx="88" cy="88" r={blightStacks >= 5 ? '5.4' : '4'} fill="#4C1D95" opacity="0.85" />
                        <circle cx="88" cy="88" r={blightStacks >= 5 ? '3.8' : '2.7'} fill="#FEF08A" />
                        <circle cx="86.8" cy="86.8" r="1.1" fill="#FFFFFF" />
                      </g>
                      <ellipse cx="25" cy="31" rx="2.4" ry="3.4" fill="#FEF08A" opacity="0.9" />
                      <ellipse cx="86" cy="28" rx="2.1" ry="3" fill="#D9F99D" opacity="0.86" />
                    </>
                  )}
                </svg>
              )}

              {/* 5) ORKS DAKK BULLET-CRATER & SIGHT RETICLE OVERLAY */}
              {isDakkaCell && !isColSpinning && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[6]"
                >
                  {/* Bullet-impact dent & radial scorch cracks in corners */}
                  <g opacity="0.82">
                    <circle cx="86" cy="22" r="5" fill="#1C1917" stroke="#FACC15" strokeWidth="1.6" />
                    <path d="M86 13 V16 M86 28 V31 M77 22 H80 M92 22 H95" stroke="#FEF08A" strokeWidth="1.4" strokeLinecap="round" />
                    {dakkaStacks >= 2 && (
                      <>
                        <circle cx="16" cy="76" r="4.5" fill="#1C1917" stroke="#A3E635" strokeWidth="1.5" />
                        <path d="M16 68 V71 M16 81 V84 M8 76 H11 M21 76 H24" stroke="#D9F99D" strokeWidth="1.3" strokeLinecap="round" />
                      </>
                    )}
                    {/* Orks tactical sight ticks on mid-edges */}
                    <path d="M46 3 H54 M46 97 H54 M3 46 V54 M97 46 V54" stroke="#FACC15" strokeWidth="2.2" />
                  </g>
                </svg>
              )}

              {/* 6) TYRANIDS BIO-CHITIN TENDRIL OVERLAY */}
              {isTyranidsCloned && !isColSpinning && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[6]"
                >
                  <path
                    d="M0 32 C10 26 12 12 28 4 M100 32 C90 26 88 12 72 4 M0 68 C10 74 12 88 28 96 M100 68 C90 74 88 88 72 96"
                    fill="none"
                    stroke="rgba(232, 121, 249, 0.72)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="18" r="2.2" fill="#A3E635" opacity="0.88" />
                  <circle cx="88" cy="82" r="2.2" fill="#A3E635" opacity="0.88" />
                </svg>
              )}

              {/* 7) DOOMSDAY DICE WARP-RUNE CORNERS */}
              {isDoomsdayConverted && isDoomsdayBadgeRevealed && !isColSpinning && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-xl z-[5]"
                >
                  <rect
                    x="3"
                    y="3"
                    width="94"
                    height="94"
                    rx="9"
                    fill="none"
                    stroke="rgba(129, 140, 248, 0.65)"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                  <circle cx="10" cy="10" r="2" fill="#C7D2FE" />
                  <circle cx="90" cy="10" r="2" fill="#C7D2FE" />
                  <circle cx="90" cy="90" r="2" fill="#C7D2FE" />
                </svg>
              )}

              {/* 8) ABSORBED / EATEN CELL VORTEX MARKER (So consumed cells clearly read as absorbed, not blank!) */}
              {isBeastEaten && !isBlazingSeven && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[8] flex flex-col items-center justify-center gap-0.5"
                >
                  <svg
                    viewBox="0 0 64 64"
                    className="animate-cell-absorbed-spin h-10 w-10 opacity-75"
                    fill="none"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="22"
                      stroke="#A3E635"
                      strokeWidth="2"
                      strokeDasharray="7 5"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="12"
                      stroke="#BEF264"
                      strokeWidth="1.8"
                      strokeDasharray="4 4"
                    />
                    <path
                      d="M24 24 L40 40 M40 24 L24 40"
                      stroke="#84CC16"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}

              {/* Center 6 Zone Warning Watermark */}
              {isCenterSixZone &&
                deadline >= 10 &&
                !isLocked &&
                !isSix &&
                !isColSpinning && (
                  <span className="pointer-events-none absolute top-1 left-1.5 font-pixel text-[8px] text-rose-400/50">
                    6
                  </span>
                )}

              {/* ════════════ UNIFIED NON-OVERLAPPING TOP STATUS TRAY ════════════ */}
              {!isLocked && !isColSpinning && !isTributeChestCell && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0.5 left-0.5 right-0.5 z-10 flex items-start justify-between gap-0.5"
                >
                  {/* Top-Left Cluster */}
                  <div className="flex flex-wrap items-center gap-0.5 max-w-[78%]">
                    {isBlazingSeven && (
                      <span className="inline-flex items-center rounded bg-rose-700/95 border border-amber-300/90 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-amber-100 shadow-[0_0_8px_rgba(244,63,94,0.85)]">
                        RỰC LỬA
                      </span>
                    )}
                    {isFrozenCell && !isBlazingSeven && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-cyan-950/95 border border-cyan-200/95 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-cyan-100 shadow-[0_0_10px_rgba(34,211,238,0.85)]">
                        ❄{frozenStacks > 1 ? `BĂNG×${frozenStacks}` : 'BĂNG'}
                      </span>
                    )}
                    {isWaterMorphed && !isBlazingSeven && !isFrozenCell && (
                      <span className="inline-flex items-center rounded bg-sky-950/95 border border-sky-300/90 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-sky-100 shadow-[0_0_8px_rgba(56,189,248,0.8)]">
                        PLASMA
                      </span>
                    )}
                    {isDakkaCell && (
                      <span className="inline-flex items-center rounded bg-lime-950/95 border border-yellow-400/90 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-yellow-200 shadow-[0_0_8px_rgba(250,204,21,0.75)]">
                        {dakkaStacks > 1 ? `DAKKA×${dakkaStacks}` : 'DAKKA'}
                      </span>
                    )}
                    {deityBadgeAccent && (
                      <span
                        className="inline-flex items-center rounded px-1 py-px font-pixel text-[7.5px] font-bold leading-none text-[#06090F] shadow-sm"
                        style={{ backgroundColor: deityBadgeAccent }}
                      >
                        ✦THẦN
                      </span>
                    )}
                  </div>

                  {/* Top-Right Priority Slot: Nurgle Blight or Blessed Symbol */}
                  <div className="flex items-center gap-0.5 shrink-0">
                    {isBlightedCell ? (
                      <span
                        className={`inline-flex items-center rounded px-1 py-px text-[7.5px] font-mono-num font-bold leading-none ${
                          nurgleTier >= 3
                            ? 'bg-[#1D0B24]/95 border border-lime-300/95 text-yellow-200 shadow-[0_0_12px_rgba(163,230,53,0.9),inset_0_0_6px_rgba(132,204,22,0.5)]'
                            : 'bg-lime-950/95 border border-lime-400/85 text-lime-200 shadow-[0_0_8px_rgba(132,204,22,0.65)]'
                        }`}
                      >
                        ☢{blightStacks}
                      </span>
                    ) : canChooseBlessedSymbol && symId === blessedSymbol && !isBeastEaten ? (
                      <span className="inline-flex items-center rounded bg-fuchsia-950/90 border border-fuchsia-400/80 px-1 py-px text-[7.5px] font-bold leading-none text-fuchsia-200 shadow-[0_0_8px_rgba(232,121,249,0.65)]">
                        ★
                      </span>
                    ) : null}
                  </div>
                </div>
              )}

              {/* ════════════ UNIFIED NON-OVERLAPPING BOTTOM-LEFT STATUS TRAY ════════════ */}
              {!isLocked && !isColSpinning && !isTributeChestCell && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0.5 left-0.5 z-10 flex flex-wrap items-center gap-0.5 max-w-[68%]"
                >
                  {chaosUndividedActive && isCenterSixZone && isSix && (
                    <span className="rounded bg-amber-950/95 border border-amber-300/90 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.75)]">
                      WILD
                    </span>
                  )}
                  {isTyranidsCloned && (
                    <span className="inline-flex items-center rounded bg-fuchsia-950/95 border border-fuchsia-400/90 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-fuchsia-200 shadow-[0_0_8px_rgba(192,38,211,0.75)]">
                      BẦY
                    </span>
                  )}
                  {isDoomsdayConverted && isDoomsdayBadgeRevealed && (
                    <span className="inline-flex items-center rounded bg-indigo-950/95 border border-indigo-300/85 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-indigo-100 shadow-[0_0_8px_rgba(129,140,248,0.65)]">
                      D6
                    </span>
                  )}
                  {isBeastEaten && !isHighlighted && !isBlazingSeven && !isDoomsdayConverted && (
                    <span className="rounded bg-lime-950/95 border border-lime-400/85 px-1 py-px text-[7.5px] font-pixel font-bold leading-none text-lime-200">
                      ĐÃ NẠP
                    </span>
                  )}
                </div>
              )}

              {!isLocked && !isSix && !isBeastEaten && !isColSpinning && !isTributeChestCell && (
                <span
                  className={`pointer-events-none absolute bottom-0.5 right-1.5 z-10 font-mono-num text-[10px] font-bold ${
                    khorneAxeJackpotActive ? 'text-red-300 drop-shadow-[0_0_6px_rgba(239,68,68,0.95)]' : 'text-amber-200/85'
                  }`}
                >
                  {khorneAxeJackpotActive ? khorneRedSkullValue : symbolValues[symId]}
                </span>
              )}

              {isLocked && (
                <IronChainLockOverlay
                  lockIndex={lockedIndexMap.get(key) ?? 0}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />
              )}

              {!isLocked && brokenLockedSet.has(key) && brokenLockedSeq > 0 && (
                <IronChainBreakOverlay key={`chain-break-${brokenLockedSeq}-${key}`} />
              )}
            </div>
          );
        }),
      )}
    </>
  );
});
SlotReelCells.displayName = 'SlotReelCells';

export const SlotMachine: React.FC<SlotMachineProps> = React.memo(({
  grid,
  lockedCells,
  isSpinning,
  settledCols,
  lastResult,
  spinFxStage = 'settled',
  activePreEffectIndex = -1,
  highlightedMatchIndex,
  shakeMachine,
  stats,
  coins,
  hp,
  maxHp,
  shield,
  hpDamageFx,
  roundEarnedCoins,
  deadlineConfig,
  roundsUsed,
  spinsLeft,
  roundInProgress,
  fastMode,
  spinSpeed,
  onToggleFastMode,
  onStartRound,
  onSpin,
  onPayDebt,
  onResolveUnpaidDeadline,
  earlyPayoffTickets,
  redButtonReadyCount,
  redButtonTotalCount,
  redButtonUsedThisRound,
  redButtonDetails = [],
  onPressRedButton,
  activeBoss,
  currentRound,
  drySpinStreak,
  sixShieldActive = false,
  tickets = 0,
  onBuyEmergencySixWard,
  onOpenPatterns,
  recentToast,
  recentToastSeq = 0,
  emergencyCreditUses = 0,
  featuredDeity = null,
  unlockedDeities = [],
  deitySurgeSeq = 0,
  deityEmergeKey = 'none',
  onSelectFeaturedDeity,
  onOpenDeitiesCodex,
  beastState,
  frozenCells = [],
  eatenCells = [],
  beastSkillFx = null,
  tyranidsCloneFx = null,
  orksFx = null,
  chaosFx = null,
  nurgleSpreadFx = null,
  isTurboMode = false,
  chaosState,
  effectiveCost3Spins,
  effectiveCost7Spins,
  onToggleWarpRearrange,
  onTriggerOrksWaaagh,
  redButtonIgnitionFx = null,
  brokenLockedCells = [],
  brokenLockedSeq = 0,
  activeTimelineStep = null,
  multBurstFx = null,
  exterminatusBeamFx = { active: false, seq: 0, isOmega: false },
  sideHarvestChipFx = null,
  khorneAxeJackpotActive = false,
  khorneRedSkullValue = 0,
  nurglePoisonHealSeq = 0,
  nurglePoisonHealAmount = 4,
  knightColossusBlock = null,
  knightColossusFx = null,
  deathwatchWarnings,
  armedTributeSpin = null,
  tributeChestCells = [],
  tributeSpinTierIndex = 0,
  tributeSpinAccentHex = '#FACC15',
}) => {
  const featuredDeityDef = featuredDeity ? DEITIES[featuredDeity] : null;
  const nextBoss = BOSS_BY_DEADLINE[deadlineConfig.deadline + 1] ?? null;
  const lockedSet = useMemo(
    () => new Set(lockedCells.map((c) => coordKey(c.row, c.col))),
    [lockedCells],
  );
  const lockedIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    lockedCells.forEach((c, idx) => {
      map.set(coordKey(c.row, c.col), idx);
    });
    return map;
  }, [lockedCells]);
  const brokenLockedSet = useMemo(
    () => new Set(brokenLockedCells.map((c) => coordKey(c.row, c.col))),
    [brokenLockedCells],
  );
  const tributeChestSet = useMemo(
    () => new Set((tributeChestCells ?? []).map((c) => coordKey(c.row, c.col))),
    [tributeChestCells],
  );

  const isBeastEating = !isSpinning && spinFxStage === 'beast_eating';
  const isBeastSkill =
    !isSpinning &&
    (spinFxStage === 'beast_skill_charge' || spinFxStage === 'beast_skill_resolve');
  const isTransforming =
    !isSpinning && (spinFxStage === 'pre_glow' || spinFxStage === 'morphed');
  const isTyranidsCloning =
    !isSpinning &&
    (spinFxStage === 'tyranids_clone_charge' ||
      spinFxStage === 'tyranids_clone_resolve');
  const isOrksSpinFx =
    !isSpinning &&
    (spinFxStage === 'orks_dakka' || spinFxStage === 'orks_misfire');
  const isOrksOverlayActive =
    Boolean(orksFx) &&
    (orksFx?.kind === 'waaagh' || isOrksSpinFx);
  const isChaosFxActive = !isSpinning && Boolean(chaosFx);

  // Slaanesh Ecstasy (Hưng Phấn) live stack tracker -> drives Crescendo Surge VFX, Peak Aura & ascending chime
  const slaaneshEcstasy = chaosState?.slaaneshEcstasy ?? 0;
  const slaaneshMaxEcstasy = Math.max(6, stats.slaaneshMaxEcstasy || 6);
  const slaaneshIsPeak =
    stats.slaaneshTier > 0 &&
    (slaaneshEcstasy === 6 || slaaneshEcstasy >= 12 || slaaneshEcstasy >= slaaneshMaxEcstasy);
  const prevSlaaneshEcstasyRef = useRef<number>(slaaneshEcstasy);
  const prevSlaaneshTierRef = useRef<number>(stats.slaaneshTier);
  const slaaneshSurgeSeqRef = useRef<number>(0);
  const slaaneshTimersRef = useRef<number[]>([]);
  const [ecstasySurgeFx, setEcstasySurgeFx] = useState<{
    seq: number;
    delta: number;
    level: number;
    maxLevel: number;
    isPeak: boolean;
  } | null>(null);
  const [ecstasyDecayFx, setEcstasyDecayFx] = useState<{
    seq: number;
    delta: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      slaaneshTimersRef.current.forEach((id) => window.clearTimeout(id));
      slaaneshTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const prevVal = prevSlaaneshEcstasyRef.current;
    const prevTier = prevSlaaneshTierRef.current;
    prevSlaaneshEcstasyRef.current = slaaneshEcstasy;
    prevSlaaneshTierRef.current = stats.slaaneshTier;

    if (stats.slaaneshTier <= 0) return;
    // Ignore initial trait activation reset when previous tier was 0 and ecstasy is 0
    if (prevTier <= 0 && slaaneshEcstasy === 0) return;

    if (slaaneshEcstasy > prevVal) {
      const delta = slaaneshEcstasy - prevVal;
      const hitPeak =
        slaaneshEcstasy === 6 ||
        slaaneshEcstasy >= 12 ||
        slaaneshEcstasy >= slaaneshMaxEcstasy;
      const nextSeq = (slaaneshSurgeSeqRef.current += 1);
      setEcstasyDecayFx(null);
      setEcstasySurgeFx({
        seq: nextSeq,
        delta,
        level: slaaneshEcstasy,
        maxLevel: slaaneshMaxEcstasy,
        isPeak: hitPeak,
      });
      audioEngine.playSlaaneshEcstasyGain(slaaneshEcstasy, slaaneshMaxEcstasy);
      const dur = isTurboMode ? 520 : fastMode ? 800 : 1200;
      const tId = window.setTimeout(() => {
        setEcstasySurgeFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
      }, dur);
      slaaneshTimersRef.current.push(tId);
    } else if (slaaneshEcstasy < prevVal && prevTier > 0) {
      const delta = prevVal - slaaneshEcstasy;
      const nextSeq = (slaaneshSurgeSeqRef.current += 1);
      setEcstasyDecayFx({ seq: nextSeq, delta });
      const tId = window.setTimeout(() => {
        setEcstasyDecayFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
      }, 620);
      slaaneshTimersRef.current.push(tId);
    }
  }, [slaaneshEcstasy, slaaneshMaxEcstasy, stats.slaaneshTier, fastMode, isTurboMode]);

  const isMultBurst = !isSpinning && spinFxStage === 'mult_burst';
  const isSixSequence =
    !isSpinning &&
    (spinFxStage === 'six_appear' ||
      spinFxStage === 'six_reverse' ||
      spinFxStage === 'six_coin' ||
      spinFxStage === 'six_damage');
  const isKnightColossusDrop = !isSpinning && spinFxStage === 'knight_colossus_drop';
  const isAstraArtillery = !isSpinning && spinFxStage === 'astra_artillery';
  const isUltraOathStamp = !isSpinning && spinFxStage === 'ultra_oath_stamp';
  const isUltraOathReroll = !isSpinning && spinFxStage === 'ultra_oath_reroll';
  const isNecronGauss = !isSpinning && spinFxStage === 'necron_gauss';
  const isCustodesRadiance = !isSpinning && spinFxStage === 'custodes_radiance';
  const isScoringOrSettled =
    !isSpinning &&
    (spinFxStage === 'scoring' ||
      spinFxStage === 'necron_gauss' ||
      spinFxStage === 'custodes_radiance' ||
      spinFxStage === 'mult_burst' ||
      spinFxStage === 'settled');
  const isWaitingScore =
    !isSpinning &&
    (activeTimelineStep !== null ||
      spinFxStage === 'silver_bullet_snipe' ||
      spinFxStage === 'knight_colossus_drop' ||
      spinFxStage === 'astra_artillery' ||
      spinFxStage === 'ultra_oath_stamp' ||
      spinFxStage === 'beast_eating' ||
      spinFxStage === 'beast_skill_charge' ||
      spinFxStage === 'beast_skill_resolve' ||
      spinFxStage === 'pre_glow' ||
      spinFxStage === 'morphed' ||
      spinFxStage === 'tyranids_clone_charge' ||
      spinFxStage === 'tyranids_clone_resolve' ||
      spinFxStage === 'orks_dakka' ||
      spinFxStage === 'orks_misfire' ||
      spinFxStage === 'chaos_fx' ||
      spinFxStage === 'ultra_oath_reroll' ||
      spinFxStage === 'scoring' ||
      spinFxStage === 'necron_gauss' ||
      spinFxStage === 'custodes_radiance' ||
      spinFxStage === 'mult_burst' ||
      isSixSequence);
  const isSpinBusy = isSpinning || isWaitingScore;

  // Capture exact pre-spin coin & round balances synchronously while spinning (buttons are locked during spin)
  const startingCoinsRef = useRef(coins);
  const startingRoundCoinsRef = useRef(roundEarnedCoins);
  if (isSpinning) {
    startingCoinsRef.current = coins;
    startingRoundCoinsRef.current = roundEarnedCoins;
  }

  // Track unique scoring session ID & unique spin result ID for overlays
  const scoringResetKeyRef = useRef(0);
  const spinResultSeqRef = useRef(0);
  const prevLastResultRef = useRef<SpinResult | null>(null);
  if (lastResult && lastResult !== prevLastResultRef.current) {
    spinResultSeqRef.current += 1;
    prevLastResultRef.current = lastResult;
  }
  const scoringStepSeqRef = useRef(0);
  const prevFxStageRef = useRef<SpinFxStage>(spinFxStage);
  const didResetLedgerForSpinRef = useRef(0);
  if (
    !isSpinning &&
    activeTimelineStep &&
    activeTimelineStep.act >= 3 &&
    activeTimelineStep.ledgerAfter !== undefined &&
    activeTimelineStep.kind !== 'six_appear' &&
    activeTimelineStep.kind !== 'six_reverse' &&
    activeTimelineStep.kind !== 'six_coin' &&
    activeTimelineStep.kind !== 'six_damage' &&
    didResetLedgerForSpinRef.current !== spinResultSeqRef.current
  ) {
    didResetLedgerForSpinRef.current = spinResultSeqRef.current;
    scoringResetKeyRef.current += 1;
  } else if (spinFxStage === 'scoring' && prevFxStageRef.current !== 'scoring') {
    if (didResetLedgerForSpinRef.current !== spinResultSeqRef.current) {
      didResetLedgerForSpinRef.current = spinResultSeqRef.current;
      scoringResetKeyRef.current += 1;
    }
  }
  const enteredSettledFromScoring =
    spinFxStage === 'settled' &&
    (prevFxStageRef.current === 'scoring' ||
      prevFxStageRef.current === 'mult_burst' ||
      prevFxStageRef.current === 'necron_gauss' ||
      prevFxStageRef.current === 'custodes_radiance') &&
    Boolean(lastResult && lastResult.matches.length > 0);
  prevFxStageRef.current = spinFxStage;

  // Track step pulse counter for Top Debt Bar AND guaranteed cell pop-restart sequence on every beat
  const debtPulseSeqRef = useRef(0);
  const prevHighlightKeyRef = useRef<string>('idle');
  const prevDebtStepKeyRef = useRef<string>('idle');
  const currentHighlightKey =
    spinFxStage === 'scoring' && highlightedMatchIndex >= 0
      ? `s-${scoringResetKeyRef.current}-${highlightedMatchIndex}`
      : enteredSettledFromScoring
        ? `settled-${scoringResetKeyRef.current}`
        : 'idle';
  if (
    currentHighlightKey !== 'idle' &&
    currentHighlightKey !== prevHighlightKeyRef.current
  ) {
    scoringStepSeqRef.current += 1;
  }
  prevHighlightKeyRef.current = currentHighlightKey;

  const currentDebtStepKey =
    !isSpinning &&
    activeTimelineStep &&
    activeTimelineStep.act >= 3 &&
    activeTimelineStep.debtCoinsAfter !== undefined
      ? `${spinResultSeqRef.current}-${activeTimelineStep.id}`
      : 'idle';
  if (
    currentDebtStepKey !== 'idle' &&
    currentDebtStepKey !== prevDebtStepKeyRef.current
  ) {
    debtPulseSeqRef.current += 1;
  }
  prevDebtStepKeyRef.current = currentDebtStepKey;
  const scoringStepSeq = scoringStepSeqRef.current;

  // ── Zero-delay Settled Total Merge Flash (triggers on the EXACT frame all winning cells light up & "Chờ tính điểm..." ends) ──
  const settledFlashSeqRef = useRef(0);
  const lastFlashedResultRef = useRef<SpinResult | null>(null);
  const [clearedFlashSeq, setClearedFlashSeq] = useState(0);

  if (
    !isSpinning &&
    spinFxStage === 'settled' &&
    lastResult &&
    lastFlashedResultRef.current !== lastResult
  ) {
    lastFlashedResultRef.current = lastResult;
    const spinNetDelta =
      (lastResult.netPayout ?? 0) + (lastResult.sixSixSixCoinDelta ?? 0);
    if (
      spinNetDelta > 0 ||
      (lastResult.matches.length > 0 && !lastResult.triggered666)
    ) {
      settledFlashSeqRef.current += 1;
    }
  }
  const currentSettledFlashSeq = settledFlashSeqRef.current;

  useEffect(() => {
    if (currentSettledFlashSeq === 0) return;
    const timerId = window.setTimeout(() => {
      setClearedFlashSeq(currentSettledFlashSeq);
    }, 650);
    return () => window.clearTimeout(timerId);
  }, [currentSettledFlashSeq]);

  const ledgerFlash =
    !isSpinning &&
    !isTransforming &&
    spinFxStage === 'settled' &&
    currentSettledFlashSeq > clearedFlashSeq;

  const allDeityEffects = useMemo(
    () =>
      !isSpinning && !isBeastEating && !isBeastSkill && lastResult?.deityEffects
        ? lastResult.deityEffects
        : [],
    [isSpinning, isBeastEating, isBeastSkill, lastResult],
  );

  // During rhythmic 1s pre-scoring beats, isolate the currently spotlighted effect step
  const activeDeityEffects = useMemo(() => {
    if (allDeityEffects.length === 0) return [];
    if (isTransforming && activePreEffectIndex >= 0) {
      return activePreEffectIndex < allDeityEffects.length
        ? [allDeityEffects[activePreEffectIndex]]
        : [];
    }
    return isScoringOrSettled ? allDeityEffects : [];
  }, [allDeityEffects, isTransforming, isScoringOrSettled, activePreEffectIndex]);

  const azathothDeityIdx = useMemo(
    () => allDeityEffects.findIndex((e) => e.traitId === 'doomsday_dice'),
    [allDeityEffects],
  );
  const doomsdayStepIdx = azathothDeityIdx >= 0 ? azathothIdxOrLen(azathothDeityIdx, allDeityEffects.length) : allDeityEffects.length;
  function azathothIdxOrLen(idx: number, len: number) {
    return idx >= 0 ? idx : len;
  }

  const isDoomsdayActiveNow = useMemo(() => {
    if (
      isSpinning ||
      isBeastEating ||
      isBeastSkill ||
      !lastResult?.doomsdayConvertedCells?.length
    ) {
      return false;
    }
    if (isTransforming) {
      if (activePreEffectIndex < 0) return false;
      return activePreEffectIndex === doomsdayStepIdx;
    }
    return isScoringOrSettled;
  }, [
    isSpinning,
    isBeastEating,
    isBeastSkill,
    lastResult,
    isTransforming,
    isScoringOrSettled,
    activePreEffectIndex,
    doomsdayStepIdx,
  ]);

  const isDoomsdayBadgeRevealed = useMemo(() => {
    if (isSpinning || !lastResult?.doomsdayConvertedCells?.length) {
      return false;
    }
    const isWaitingForDoomsdayMorph =
      isTransforming &&
      activePreEffectIndex === doomsdayStepIdx &&
      spinFxStage === 'pre_glow';
    return !isWaitingForDoomsdayMorph;
  }, [
    isSpinning,
    lastResult,
    isTransforming,
    activePreEffectIndex,
    doomsdayStepIdx,
    spinFxStage,
  ]);

  const doomsdayConvertedSet = useMemo(
    () =>
      new Set(
        (isDoomsdayActiveNow || isDoomsdayBadgeRevealed) && lastResult?.doomsdayConvertedCells
          ? lastResult.doomsdayConvertedCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isDoomsdayActiveNow, isDoomsdayBadgeRevealed, lastResult],
  );

  const beastSkillTargetSet = useMemo(
    () =>
      new Set(
        isBeastSkill && beastSkillFx?.targetCells
          ? beastSkillFx.targetCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isBeastSkill, beastSkillFx],
  );

  const blazingSevenSet = useMemo(
    () =>
      new Set(
        !isSpinning &&
          !isBeastEating &&
          !(beastSkillFx?.kind === 'fire_scorch' && beastSkillFx.phase === 'charge') &&
          lastResult?.blazingSevenCells
          ? lastResult.blazingSevenCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isSpinning, isBeastEating, beastSkillFx, lastResult],
  );

  const frozenCellMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of frozenCells) {
      map.set(coordKey(c.row, c.col), Math.max(1, c.stacks ?? 1));
    }
    return map;
  }, [frozenCells]);

  const waterMorphedSet = useMemo(
    () =>
      new Set(
        !isSpinning &&
          !isBeastEating &&
          !(beastSkillFx?.kind === 'water_morph' && beastSkillFx.phase === 'charge') &&
          lastResult?.beastEvent?.waterMorphCells
          ? lastResult.beastEvent.waterMorphCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isSpinning, isBeastEating, beastSkillFx, lastResult],
  );
  const blightedCellMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const bc of chaosState?.blightedCells ?? []) {
      map.set(coordKey(bc.row, bc.col), bc.stacks);
    }
    return map;
  }, [chaosState?.blightedCells]);

  const orksDakkaMap = useMemo(() => {
    const map = new Map<string, number>();
    const revealDakka =
      spinFxStage === 'orks_dakka' ||
      spinFxStage === 'orks_misfire' ||
      spinFxStage === 'beast_eating' ||
      spinFxStage === 'beast_skill_charge' ||
      spinFxStage === 'beast_skill_resolve' ||
      spinFxStage === 'ultra_oath_reroll' ||
      activeTimelineStep?.kind === 'chaos_undivided' ||
      spinFxStage === 'scoring' ||
      spinFxStage === 'necron_gauss' ||
      spinFxStage === 'custodes_radiance' ||
      spinFxStage === 'mult_burst' ||
      spinFxStage === 'settled' ||
      isSixSequence;
    if (!isSpinning && revealDakka && lastResult?.orksDakkaCells) {
      for (const dc of lastResult.orksDakkaCells) {
        map.set(coordKey(dc.row, dc.col), dc.stacks);
      }
    }
    return map;
  }, [isSpinning, spinFxStage, activeTimelineStep?.kind, isSixSequence, lastResult?.orksDakkaCells]);

  const tyranidsClonedSet = useMemo(() => {
    const set = new Set<string>();
    const revealStage =
      spinFxStage === 'tyranids_clone_resolve' ||
      spinFxStage === 'orks_dakka' ||
      spinFxStage === 'orks_misfire' ||
      spinFxStage === 'beast_eating' ||
      spinFxStage === 'beast_skill_charge' ||
      spinFxStage === 'beast_skill_resolve' ||
      spinFxStage === 'ultra_oath_reroll' ||
      spinFxStage === 'chaos_fx' ||
      spinFxStage === 'scoring' ||
      spinFxStage === 'necron_gauss' ||
      spinFxStage === 'custodes_radiance' ||
      spinFxStage === 'mult_burst' ||
      spinFxStage === 'settled' ||
      isSixSequence;
    if (!isSpinning && revealStage && lastResult?.tyranidsClonedCells) {
      for (const tc of lastResult.tyranidsClonedCells) {
        set.add(coordKey(tc.row, tc.col));
      }
    }
    return set;
  }, [isSpinning, spinFxStage, isSixSequence, lastResult?.tyranidsClonedCells]);

  const tyranidsCloneMotherSet = useMemo(() => {
    const set = new Set<string>();
    if (isTyranidsCloning && tyranidsCloneFx) {
      for (const l of tyranidsCloneFx.links) {
        set.add(coordKey(l.fromRow, l.fromCol));
      }
    }
    return set;
  }, [isTyranidsCloning, tyranidsCloneFx]);

  const tyranidsCloneTargetSet = useMemo(() => {
    const set = new Set<string>();
    if (isTyranidsCloning && tyranidsCloneFx) {
      for (const l of tyranidsCloneFx.links) {
        set.add(coordKey(l.toRow, l.toCol));
      }
    }
    return set;
  }, [isTyranidsCloning, tyranidsCloneFx]);

  // Eaten cells stay intact during Act 1 & early Act 2 and reveal right on Act 2 beast_eat!
  const activeEatenCells = useMemo(
    () => (!isSpinning ? eatenCells : []),
    [isSpinning, eatenCells],
  );
  const beastEatenSet = useMemo(
    () => new Set(activeEatenCells.map((c) => coordKey(c.row, c.col))),
    [activeEatenCells],
  );

  const deityCellFxMap = useMemo(() => {
    const map = new Map<string, { accentHex: string; deityName: string; animationStyle: string }>();
    for (const eff of activeDeityEffects) {
      if (eff.affectedCells && eff.affectedCells.length > 0) {
        for (const c of eff.affectedCells) {
          map.set(coordKey(c.row, c.col), {
            accentHex: eff.accentHex,
            deityName: eff.deityName,
            animationStyle: eff.animationStyle,
          });
        }
      }
    }
    return map;
  }, [activeDeityEffects]);

  const persistentDeityBadgeMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!isTransforming && !isScoringOrSettled) return map;
    for (let idx = 0; idx < allDeityEffects.length; idx++) {
      if (isTransforming) {
        if (idx > activePreEffectIndex) continue;
        if (idx === activePreEffectIndex && spinFxStage !== 'morphed') continue;
      }
      const eff = allDeityEffects[idx];
      for (const c of eff.affectedCells ?? []) {
        map.set(coordKey(c.row, c.col), eff.accentHex);
      }
    }
    return map;
  }, [allDeityEffects, isTransforming, isScoringOrSettled, activePreEffectIndex, spinFxStage]);

  const { highlightedCells, activeMatch } = useMemo(() => {
    const cells = new Set<string>();
    let currentMatch: MatchedPattern | null = null;
    if (isScoringOrSettled && lastResult && lastResult.matches.length > 0) {
      if (
        highlightedMatchIndex >= 0 &&
        highlightedMatchIndex < lastResult.matches.length
      ) {
        currentMatch = lastResult.matches[highlightedMatchIndex];
        currentMatch.cells.forEach((c) => cells.add(coordKey(c.row, c.col)));
      } else if (spinFxStage === 'settled') {
        lastResult.matches.forEach((m) =>
          m.cells.forEach((c) => cells.add(coordKey(c.row, c.col))),
        );
      }
    }
    return { highlightedCells: cells, activeMatch: currentMatch };
  }, [isScoringOrSettled, lastResult, highlightedMatchIndex, spinFxStage]);

  // Keep post-spin notifications (e.g. Beast Skills / Evolution) visible for 4.2s even on winning spins!
  const toastSeqAtSpinStartRef = useRef(recentToastSeq);
  if (isSpinning) {
    toastSeqAtSpinStartRef.current = recentToastSeq;
  }
  const [activeSpinNotice, setActiveSpinNotice] = useState<{
    seq: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isSpinning) {
      setActiveSpinNotice(null);
      return;
    }
    if (
      spinFxStage === 'settled' &&
      recentToast &&
      recentToastSeq > toastSeqAtSpinStartRef.current
    ) {
      const capturedSeq = recentToastSeq;
      setActiveSpinNotice({ seq: capturedSeq, text: recentToast });
      const tid = window.setTimeout(() => {
        setActiveSpinNotice((cur) => (cur?.seq === capturedSeq ? null : cur));
      }, 4200);
      return () => window.clearTimeout(tid);
    }
  }, [isSpinning, spinFxStage, recentToast, recentToastSeq]);

  const displayCost3 = effectiveCost3Spins ?? deadlineConfig.cost3Spins;
  const displayCost7 = effectiveCost7Spins ?? deadlineConfig.cost7Spins;
  const hasEnoughToPay = coins >= deadlineConfig.debt;
  const canPayDebt = hasEnoughToPay && roundsUsed >= 1 && !isSpinBusy;
  const needsAtLeastOneRound = hasEnoughToPay && roundsUsed === 0 && !isSpinBusy;
  const canAfford3 = coins >= displayCost3;
  const canAfford7 = coins >= displayCost7;
  const canStartPack = !roundInProgress && !isSpinBusy;
  const isOutOfRounds = !roundInProgress && roundsUsed >= 3;
  const needsEmergencyCredit =
    !roundInProgress && roundsUsed < 3 && !canAfford3 && !canPayDebt;
  const canSpinNow = roundInProgress && !isSpinBusy && spinsLeft > 0;
  const is666Strike =
    (isSixSequence || (!isSpinning && spinFxStage === 'settled')) &&
    Boolean(lastResult?.triggered666);
  const isMortarion666 = (lastResult?.nurgleMortarion666Burst ?? 0) > 0;
  const isSafe666 = Boolean(lastResult?.reversed666 || isMortarion666);
  const unpaidPenalty = useMemo(
    () =>
      calculateUnpaidDebtHpLoss(
        coins,
        deadlineConfig.debt,
        hp,
        maxHp,
        shield,
        stats.hpDamageReduction,
      ),
    [coins, deadlineConfig.debt, hp, maxHp, shield, stats.hpDamageReduction],
  );
  const isFinalCampaignUnpaid =
    deadlineConfig.deadline === FINAL_CAMPAIGN_DEADLINE;
  const isJackpotAuraActive =
    isScoringOrSettled &&
    Boolean(
      lastResult?.jackpotTriggered ||
        activeMatch?.isJackpotBonus ||
        activeMatch?.patternId === 'jackpot',
    );

  // ── Near-Miss / Anticipation Column Tension (full visual intensity in all speed modes) ──
  const nearMissCols = useMemo(() => {
    const out = new Map<number, 'danger' | 'jackpot'>();
    if (!isSpinning || settledCols < 1 || settledCols >= 5) return out;

    // 1. Crimson Danger: 2+ Chaos Stars ('six') in center row (cols 1..2) -> next spinning col
    let centerSixCount = 0;
    for (let c = 1; c <= 3 && c < settledCols; c++) {
      if (grid[1]?.[c] === 'six') centerSixCount++;
    }
    if (centerSixCount >= 2 && settledCols <= 3) {
      out.set(settledCols, 'danger');
    }

    // 2. Golden Jackpot Anticipation: 2+ high-tier matches in same row OR 3+ identical across settled cols
    const highValueSet = new Set<SymbolId>(['seven', 'diamond', 'chest', 'bell']);
    let hasGoldenTension = false;
    for (let r = 0; r < 3 && !hasGoldenTension; r++) {
      const counts = new Map<SymbolId, number>();
      for (let c = 0; c < settledCols; c++) {
        const sym = grid[r]?.[c];
        if (!sym || sym === 'six') continue;
        const next = (counts.get(sym) ?? 0) + 1;
        counts.set(sym, next);
        if ((highValueSet.has(sym) && next >= 2) || next >= 3) {
          hasGoldenTension = true;
          break;
        }
      }
    }
    if (hasGoldenTension && settledCols >= 2) {
      if (!out.has(settledCols)) out.set(settledCols, 'jackpot');
      if (settledCols + 1 < 5 && !out.has(settledCols + 1)) {
        out.set(settledCols + 1, 'jackpot');
      }
    }

    return out;
  }, [isSpinning, settledCols, grid]);

  // ── Boss Attack / Interference VFX Trigger (fires once per spin when Boss actively disrupts) ──
  const [bossAttackFx, setBossAttackFx] = useState<BossAttackFxEvent | null>(null);
  const lastBossFxSpinSeqRef = useRef(0);
  useEffect(() => {
    if (isSpinning || !activeBoss || !lastResult) return;
    const seq = spinResultSeqRef.current;
    if (seq <= 0 || seq === lastBossFxSpinSeqRef.current) return;

    const lockedCount = lastResult.initialLockedCells?.length ?? 0;
    const hasChaosPenalty =
      activeBoss.modifierType === 'dice_chaos' &&
      lastResult.bossChaosMultiplier !== undefined &&
      lastResult.bossChaosMultiplier < 1;
    const hasSixStrike = Boolean(lastResult.triggered666);

    if (lockedCount === 0 && !hasChaosPenalty && !hasSixStrike) return;

    lastBossFxSpinSeqRef.current = seq;
    const accent = activeBoss.accentHex || '#F43F5E';

    if (lockedCount > 0) {
      setBossAttackFx({
        seq,
        accentHex: accent,
        label: `${activeBoss.name} · Xiềng Xích`,
        subLabel: `🔒 ${lockedCount} ô`,
        targetCells: lastResult.initialLockedCells,
        tone: 'crimson',
      });
    } else if (hasChaosPenalty && lastResult.bossChaosMultiplier !== undefined) {
      setBossAttackFx({
        seq,
        accentHex: accent,
        label: 'Xúc Xắc Trùm',
        subLabel: `×${lastResult.bossChaosMultiplier.toFixed(2)}`,
        tone: 'violet',
      });
    } else if (hasSixStrike) {
      setBossAttackFx({
        seq,
        accentHex: accent,
        label: `${activeBoss.name} · Trừng Phạt`,
        subLabel: lastResult.sixHpDamage ? `-${lastResult.sixHpDamage} HP` : '6-6-6',
        tone: 'crimson',
      });
    }
  }, [isSpinning, activeBoss, lastResult]);

  // Synced Vault Carryover preview (matches App.tsx early payoff +6% / +3% bonus)
  const earlyVaultBonus = roundsUsed === 1 ? 0.06 : roundsUsed === 2 ? 0.03 : 0;
  const effectiveVaultRatio = stats.vaultCarryoverRatio + earlyVaultBonus;

  // ── Visual Global Coins for Top Debt Progress Bar (100% driven by Timeline Step Queue — never jumps backward!) ──
  const visualTotalCoins = useMemo(() => {
    if (isSpinning) {
      return startingCoinsRef.current;
    }
    if (activeTimelineStep?.debtCoinsAfter !== undefined) {
      return activeTimelineStep.debtCoinsAfter;
    }
    if (isWaitingScore) {
      return startingCoinsRef.current;
    }
    // Settled or idle/shop/payoff -> show exact truth coins
    return coins;
  }, [isSpinning, isWaitingScore, activeTimelineStep, coins]);

  // ── 3D Mechanical Reliquary Lever State (click OR drag down with tactile ratchet) ──
  const [leverPull, setLeverPull] = useState(0); // 0 = upright, 1 = fully pulled down
  const [isDraggingLever, setIsDraggingLever] = useState(false);
  const [leverFlashSeq, setLeverFlashSeq] = useState(0);
  const [nudgePackButtons, setNudgePackButtons] = useState(false);
  const draggingLeverRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragTriggeredRef = useRef(false);
  const leverNotchRef = useRef(-1);
  const prevSpinningRef = useRef(false);

  // Sync lever animation when spin starts via Space / QUAY button (never gets stuck pulled down)
  useEffect(() => {
    if (isSpinning && !prevSpinningRef.current && !draggingLeverRef.current) {
      setLeverPull(1);
      setLeverFlashSeq((s) => s + 1);
      const t = window.setTimeout(() => setLeverPull(0), 280);
      prevSpinningRef.current = isSpinning;
      return () => window.clearTimeout(t);
    }
    if (!isSpinning && !draggingLeverRef.current) {
      setLeverPull(0);
    }
    prevSpinningRef.current = isSpinning;
  }, [isSpinning]);

  const triggerLeverAction = () => {
    if (isSpinBusy) return;
    if (canSpinNow) {
      setLeverFlashSeq((s) => s + 1);
      onSpin();
      return;
    }
    if (!roundInProgress && !isOutOfRounds) {
      setNudgePackButtons(true);
      window.setTimeout(() => setNudgePackButtons(false), 680);
    }
  };

  const handleLeverPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isSpinBusy) return;
    draggingLeverRef.current = true;
    setIsDraggingLever(true);
    dragStartYRef.current = e.clientY;
    dragTriggeredRef.current = false;
    leverNotchRef.current = -1;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
  };

  const handleLeverPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingLeverRef.current) return;
    const dy = Math.max(0, e.clientY - dragStartYRef.current);
    const ratio = Math.min(1, dy / 92);
    setLeverPull(ratio);

    // Tactile Mechanicus ratchet click-notches while dragging down
    if (!dragTriggeredRef.current && canSpinNow) {
      const notch = ratio >= 0.48 ? 2 : ratio >= 0.3 ? 1 : ratio >= 0.14 ? 0 : -1;
      if (notch > leverNotchRef.current) {
        leverNotchRef.current = notch;
        audioEngine.playLeverRatchet(notch);
      }
    }

    if (ratio >= 0.56 && !dragTriggeredRef.current) {
      dragTriggeredRef.current = true;
      triggerLeverAction();
    }
  };

  const handleLeverPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingLeverRef.current) return;
    draggingLeverRef.current = false;
    setIsDraggingLever(false);
    leverNotchRef.current = -1;
    const dy = Math.abs(e.clientY - dragStartYRef.current);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (!dragTriggeredRef.current && dy < 14) {
      // Simple click -> crisp snap pull
      setLeverPull(1);
      triggerLeverAction();
      window.setTimeout(() => setLeverPull(0), 260);
    } else {
      setLeverPull(0);
    }
  };

  // ── Target Center LED Payout Ticker (100% synchronized with activeTimelineStep -> merges cleanly at 'settled') ──
  const { targetLedger, displayLabel, displaySubtext } = useMemo(() => {
    if (isSpinning) {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'VẬN HÀNH',
        displaySubtext: `Đợt: +${formatMoney(startingRoundCoinsRef.current)} Φ`,
      };
    }

    if (activeTimelineStep) {
      return {
        targetLedger:
          activeTimelineStep.ledgerAfter !== undefined
            ? activeTimelineStep.ledgerAfter
            : startingRoundCoinsRef.current,
        displayLabel: activeTimelineStep.statusLabel ?? 'XỬ LÝ...',
        displaySubtext:
          activeTimelineStep.statusSubtext ??
          `Đợt: +${formatMoney(startingRoundCoinsRef.current)} Φ`,
      };
    }

    // Exact 'settled' beat (all winning symbols glow together & "Chờ tính điểm..." ends) -> immediately display total!
    return {
      targetLedger: roundEarnedCoins,
      displayLabel:
        is666Strike && !isSafe666
          ? 'PHẠT 3 NGÔI SAO'
          : roundInProgress
            ? 'TÍCH LŨY ĐỢT'
            : roundEarnedCoins > 0 && ledgerFlash
              ? 'TỔNG ĐỢT'
              : 'SẴN SÀNG',
      displaySubtext: `Đợt: +${formatMoney(roundEarnedCoins)} Φ`,
    };
  }, [
    isSpinning,
    activeTimelineStep,
    roundEarnedCoins,
    roundInProgress,
    is666Strike,
    isSafe666,
    ledgerFlash,
  ]);

  // ── Canvas Particle Burst & 60fps Floating Combat Text Synchronization ──
  const burstSeqRef = useRef(0);
  const [fxBurst, setFxBurst] = useState<FxBurstEvent | null>(null);
  const lastTransformBurstRef = useRef<{ result: SpinResult; stepIdx: number } | null>(null);
  const lastBeastBurstSeqRef = useRef<string>('');
  const lastMatchBurstKeyRef = useRef<string>('');
  const lastFiredResultRef = useRef<SpinResult | null>(null);
  const lastSettledFxResultRef = useRef<SpinResult | null>(null);

  useEffect(() => {
    if (isSpinning || !lastResult) return;

    const getCellsCentroid = (cells: PatternCoord[]) => {
      if (cells.length === 0) return { nx: 0.5, ny: 0.5 };
      let sumC = 0;
      let sumR = 0;
      for (const c of cells) {
        sumC += (c.col + 0.5) / 5;
        sumR += (c.row + 0.5) / 3;
      }
      return { nx: sumC / cells.length, ny: sumR / cells.length };
    };

    // Stage 1: Pre-Scoring Deity & Doomsday Dice Particle Explosion on symbol morph (per beat!)
    if (
      spinFxStage === 'morphed' &&
      (lastTransformBurstRef.current?.result !== lastResult ||
        lastTransformBurstRef.current?.stepIdx !== activePreEffectIndex)
    ) {
      lastTransformBurstRef.current = { result: lastResult, stepIdx: activePreEffectIndex };
      const layers: FxBurstLayer[] = [];

      if (activeDeityEffects.length > 0) {
        for (const eff of activeDeityEffects) {
          layers.push({
            cells:
              eff.affectedCells && eff.affectedCells.length > 0
                ? eff.affectedCells
                : [{ row: 1, col: 2 }],
            intensity: 'deity',
            deityStyle: eff.animationStyle,
            accentHex: eff.accentHex,
          });
        }
      }

      const hasAzathothLayer = activeDeityEffects.some(
        (e) => e.traitId === 'doomsday_dice',
      );
      if (
        !hasAzathothLayer &&
        isDoomsdayActiveNow &&
        lastResult.doomsdayConvertedCells &&
        lastResult.doomsdayConvertedCells.length > 0
      ) {
        layers.push({
          cells: lastResult.doomsdayConvertedCells,
          intensity: 'deity',
          deityStyle: 'doomsday_neutral',
          accentHex: '#818CF8',
        });
      }

      if (layers.length > 0) {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: layers[0].cells,
          intensity: 'deity',
          layers,
        });
      }
      return;
    }

    // Stage 1.5: Evolved Mech Skill Pixel Particle Bursts on resolve
    if (spinFxStage === 'beast_skill_resolve' && beastSkillFx) {
      const beastKey = `${beastSkillFx.seq}-${beastSkillFx.phase}`;
      if (lastBeastBurstSeqRef.current !== beastKey) {
        lastBeastBurstSeqRef.current = beastKey;
        const styleMap = {
          fire_scorch: 'dragon_fire',
          fire_ward: 'dragon_fire',
          ice_freeze: 'dragon_ice',
          water_morph: 'dragon_water',
          water_tidal_charge: 'dragon_water',
          water_tidal_release: 'dragon_tidal',
          deer_blessing: 'vine_sprout',
          cat_fortune: 'imperator_crown',
        } as const;
        const targetCells =
          beastSkillFx.kind === 'water_tidal_release'
            ? [
                { row: 0, col: 1 },
                { row: 1, col: 0 },
                { row: 1, col: 2 },
                { row: 1, col: 4 },
                { row: 2, col: 3 },
              ]
            : beastSkillFx.targetCells.length > 0
              ? beastSkillFx.targetCells
              : [{ row: 1, col: 2 }];
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: targetCells,
          intensity: 'deity',
          deityStyle: styleMap[beastSkillFx.kind],
          accentHex: beastSkillFx.accentHex,
        });
      }
      return;
    }

    // Stage 2A: Strict Sequential 6-6-6 bursts (ONE effect & ONE clean text per beat!)
    if (lastResult.triggered666 && isSixSequence) {
      const sixBurstKey = `${spinFxStage}-${lastResult.sixSixSixCoinDelta ?? 0}-${lastResult.sixHpDamage ?? 0}`;
      if (lastMatchBurstKeyRef.current === sixBurstKey && lastFiredResultRef.current === lastResult) {
        return;
      }
      lastFiredResultRef.current = lastResult;
      lastMatchBurstKeyRef.current = sixBurstKey;
      lastSettledFxResultRef.current = lastResult;

      const centerSixCells: PatternCoord[] = [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ];

      if (spinFxStage === 'six_appear') {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: centerSixCells,
          intensity: '666',
          floatingTexts: [
            {
              nx: 0.5,
              ny: 0.48,
              text: '⚠ 3 NGÔI SAO! ⚠',
              color: '#FFE4E6',
              strokeColor: '#3B0212',
              size: 'lg',
            },
          ],
        });
        return;
      }

      if (spinFxStage === 'six_reverse') {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: centerSixCells,
          intensity: 'reversed666',
          floatingTexts: [
            {
              nx: 0.5,
              ny: 0.46,
              text:
                lastResult.sixBonusTickets > 0
                  ? `THANH TẨY! +${lastResult.sixBonusTickets} LỆNH ẤN`
                  : 'THANH TẨY 3 NGÔI SAO!',
              color: '#34D399',
              strokeColor: '#022C22',
              size: 'lg',
            },
          ],
        });
        return;
      }

      if (spinFxStage === 'six_coin') {
        const delta = lastResult.sixSixSixCoinDelta ?? 0;
        if (delta !== 0) {
          burstSeqRef.current += 1;
          setFxBurst({
            seq: burstSeqRef.current,
            cells: centerSixCells,
            intensity: delta > 0 ? 'reversed666' : '666',
            floatingTexts: [
              {
                nx: 0.5,
                ny: 0.48,
                text:
                  delta > 0
                    ? `+${formatMoney(delta)} Φ`
                    : `-${formatMoney(Math.abs(delta))} Φ`,
                color: delta > 0 ? '#FDE047' : '#FCA5A5',
                strokeColor: delta > 0 ? '#422006' : '#4C0519',
                size: 'lg',
              },
            ],
          });
        }
        return;
      }

      // six_damage: let the top full-screen hpDamageFx banner own the text with zero overlap!
      if (spinFxStage === 'six_damage') {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: centerSixCells,
          intensity: '666',
        });
        return;
      }
    }

    if (!isScoringOrSettled) return;

    // Stage 2B: Sequential match pop-off coin/star fountains + 60fps floating payout text
    if (
      spinFxStage === 'scoring' &&
      highlightedMatchIndex >= 0 &&
      highlightedMatchIndex < lastResult.matches.length
    ) {
      const matchBurstKey = `${scoringResetKeyRef.current}-${highlightedMatchIndex}`;
      if (lastMatchBurstKeyRef.current === matchBurstKey) return;
      lastMatchBurstKeyRef.current = matchBurstKey;
      const m = lastResult.matches[highlightedMatchIndex];
      let intensity: FxBurstIntensity = 'normal';
      if (m.isJackpotBonus || m.patternId === 'jackpot' || lastResult.jackpotTriggered) {
        intensity = 'jackpot';
      } else if (
        m.patternId === 'frame' ||
        m.patternId === 'eye' ||
        m.patternId === 'wings' ||
        m.patternId === 'cross' ||
        m.payout >= deadlineConfig.debt * 0.25
      ) {
        intensity = 'big';
      }

      const { nx, ny } = getCellsCentroid(m.cells);
      const floatingTexts: FxFloatingText[] = [
        {
          nx,
          ny: Math.max(0.2, ny - 0.04),
          text: `+${formatMoney(m.payout)} Φ`,
          color:
            intensity === 'jackpot'
              ? '#FEF08A'
              : intensity === 'big'
                ? '#FBBF24'
                : '#67E8F9',
          strokeColor: '#070B12',
          size: intensity === 'jackpot' ? 'lg' : 'md',
        },
      ];

      if (
        highlightedMatchIndex === 0 &&
        lastResult.fortuneMultiplier &&
        lastResult.fortuneMultiplier > 1
      ) {
        floatingTexts.push({
          nx,
          ny: Math.min(0.84, ny + 0.14),
          text: `CRIT ×${lastResult.fortuneMultiplier.toFixed(1).replace(/\.0$/, '')}!`,
          color: '#F472B6',
          strokeColor: '#500724',
          size: 'md',
          delayMs: 95,
        });
      }

      burstSeqRef.current += 1;
      setFxBurst({
        seq: burstSeqRef.current,
        cells: m.cells,
        intensity,
        floatingTexts,
      });
      return;
    }

    // Stage 2C: Spin-settled Shield / HP Heal floating combat text
    if (spinFxStage === 'settled' && lastSettledFxResultRef.current !== lastResult) {
      lastSettledFxResultRef.current = lastResult;
      const settledFloats: FxFloatingText[] = [];
      const shieldGain = lastResult.shieldGained ?? 0;
      const healGain = lastResult.hpHealed ?? 0;

      if (shieldGain > 0) {
        settledFloats.push({
          nx: healGain > 0 ? 0.34 : 0.5,
          ny: 0.38,
          text: `+${shieldGain} GIÁP`,
          color: '#38BDF8',
          strokeColor: '#0C4A6E',
          size: 'md',
        });
      }
      if (healGain > 0) {
        settledFloats.push({
          nx: shieldGain > 0 ? 0.66 : 0.5,
          ny: 0.38,
          text: `+${healGain} SINH LỰC`,
          color: '#4ADE80',
          strokeColor: '#052E16',
          size: 'md',
          delayMs: shieldGain > 0 ? 110 : 0,
        });
      }

      if (settledFloats.length > 0) {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: [{ row: 1, col: 2 }],
          intensity: 'deity',
          deityStyle: shieldGain > 0 ? 'aegis_bulwark' : 'vine_sprout',
          floatingTexts: settledFloats,
        });
      }
    }
  }, [
    isSpinning,
    spinFxStage,
    activePreEffectIndex,
    activeDeityEffects,
    isDoomsdayActiveNow,
    isScoringOrSettled,
    isSixSequence,
    beastSkillFx,
    lastResult,
    highlightedMatchIndex,
    deadlineConfig.debt,
  ]);

  // ── Live Symbol Odds for the Retro-CRT SYMBOLS Hologram Board ──
  const symbolOddsList = useMemo(() => {
    const totalWeight = SYMBOL_LIST.reduce(
      (sum, sym) => sum + Math.max(0.1, stats.symbolWeights[sym.id] ?? sym.baseWeight),
      0,
    );
    return SYMBOL_LIST.map((sym) => {
      const w = Math.max(0.1, stats.symbolWeights[sym.id] ?? sym.baseWeight);
      return {
        def: sym,
        value: stats.symbolValues[sym.id],
        pct: totalWeight > 0 ? (w / totalWeight) * 100 : 0,
        isBlessed: stats.canChooseBlessedSymbol && stats.blessedSymbol === sym.id,
      };
    });
  }, [stats]);

  // ── Corner Pattern Summary Cells (for post-spin summary state) ──
  const summaryPatternCells = useMemo(() => {
    if (isSpinning || !lastResult) return [] as PatternCoord[];
    if (activeMatch) return activeMatch.cells;
    if (lastResult.triggered666) {
      return [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ];
    }
    if (lastResult.matches.length > 0) {
      return lastResult.matches[lastResult.matches.length - 1].cells;
    }
    return [] as PatternCoord[];
  }, [isSpinning, lastResult, activeMatch]);

  // ── Reusable Hologram Contents (memoized so hover portals don't reallocate trees every frame) ──
  const crtPatternsBoardHolo = useMemo(() => {
    const displayedPatterns = stats.fourHorsemenActive
      ? PATTERN_DISPLAY_LIST.filter((p) => isLShapePattern(p.id))
      : PATTERN_DISPLAY_LIST.filter((p) => !isLShapePattern(p.id));
    const bestPattern = displayedPatterns.reduce<(typeof displayedPatterns)[number] | null>(
      (best, p) => {
        if (!best) return p;
        const bestVal = stats.patternValues[best.id] ?? best.baseValue;
        const curVal = stats.patternValues[p.id] ?? p.baseValue;
        return curVal > bestVal ? p : best;
      },
      null,
    );
    const bestVal = bestPattern
      ? (stats.patternValues[bestPattern.id] ?? bestPattern.baseValue)
      : 1;
    const synergyHint = stats.fourHorsemenActive
      ? 'White Scars đang bật: ưu tiên Thánh Tích tăng ô & cụm chữ L.'
      : bestPattern
        ? `Ưu tiên đội hình ${bestPattern.code} (×${bestVal.toFixed(1)}) · nhấn P xem chi tiết.`
        : 'Nhấn P để mở Bách Khoa 14 đội hình.';

    return (
      <div className="crt-dither-board rounded-lg p-2.5 border border-amber-500/40">
        <div className="flex items-center justify-between text-[10px] font-pixel text-rose-400/90 border-b border-amber-500/25 pb-1 mb-1.5">
          <span>{stats.fourHorsemenActive ? 'L-ONLY' : `${displayedPatterns.length}★`}</span>
          <span className="text-amber-200 tracking-wider">
            {stats.fourHorsemenActive ? '- CHỮ L ĐẠI BÌNH -' : '- BẢN ĐỒ ĐỘI HÌNH -'}
          </span>
          <span>{stats.fourHorsemenActive ? 'L-ONLY' : `${displayedPatterns.length}★`}</span>
        </div>
        {stats.fourHorsemenActive && (
          <div className="mb-1.5 rounded border border-rose-500/40 bg-rose-950/40 px-2 py-1 text-[10px] font-semibold text-rose-200">
            White Scars đang kích hoạt: Chỉ tính 3 Đội Hình Chữ L (trừ EXTERMINATUS 15 ô).
          </div>
        )}
        <div
          className={
            stats.fourHorsemenActive
              ? 'space-y-1.5'
              : 'grid grid-cols-2 gap-x-3 gap-y-1'
          }
        >
          {displayedPatterns.map((p) => {
            const val = stats.patternValues[p.id] ?? p.baseValue;
            const isTop = bestPattern?.id === p.id;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-1.5 rounded px-1 py-0.5 text-[10.5px] ${
                  isTop ? 'bg-amber-500/15 ring-1 ring-amber-400/40' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <MiniPatternMatrix
                    cells={p.previewCells}
                    tone={p.id === 'jackpot' ? 'jackpot' : isTop ? 'cyan' : 'amber'}
                  />
                  <span className="font-mono-num font-bold text-stone-200 truncate">
                    {p.code}
                  </span>
                </div>
                <span className="inline-flex items-center gap-0.5 font-mono-num font-bold text-amber-300 shrink-0">
                  <CoinPhiIcon className="h-2.5 w-2.5" />
                  <span>×{val.toFixed(1)}</span>
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 rounded border border-amber-400/25 bg-[#120D08]/90 px-2 py-1 text-[10px] text-amber-200/95">
          <span className="font-bold text-amber-300">Gợi ý: </span>
          <span>{synergyHint}</span>
        </div>
        <div className="mt-1.5 pt-1.5 border-t border-amber-500/25 flex items-center justify-between text-[11px]">
          <span className="font-display font-bold text-amber-300 uppercase tracking-wider">
            Hệ Số Đội Hình
          </span>
          <span className="inline-flex items-center gap-1 font-pixel text-xs text-amber-300">
            <CoinPhiIcon className="h-3.5 w-3.5" />
            <span>×{stats.patternMult.toFixed(2)}</span>
          </span>
        </div>
      </div>
    );
  }, [stats.fourHorsemenActive, stats.patternValues, stats.patternMult]);

  const crtSymbolsBoardHolo = useMemo(
    () => (
      <div className="crt-dither-board rounded-lg p-2.5 border border-amber-500/40">
        <div className="flex items-center justify-between text-[10px] font-pixel text-rose-400/90 border-b border-amber-500/25 pb-1 mb-1.5">
          <span>3★</span>
          <span className="text-amber-200 tracking-wider">- BIỂU TƯỢNG -</span>
          <span>3★</span>
        </div>
        <div className="space-y-1.5">
          {symbolOddsList.map(({ def, value, pct, isBlessed }) => (
            <div key={def.id} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <SymbolSvg symbolId={def.id} className="h-5 w-5 shrink-0" />
                <span className={`font-medium truncate ${isBlessed ? 'text-fuchsia-300 font-bold' : 'text-stone-200'}`}>
                  {def.shortName}
                  {isBlessed ? ' ✦' : ''}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono-num shrink-0">
                <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                  <CoinPhiIcon className="h-3 w-3" />
                  {value}
                </span>
                <span className="inline-flex items-center gap-1 text-orange-300 w-[56px] justify-end">
                  <PixelDiceIcon className="h-3.5 w-3.5" />
                  {pct.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-1.5 border-t border-amber-500/25 flex items-center justify-between text-[11px]">
          <span className="font-display font-bold text-amber-300 uppercase tracking-wider">
            Hệ Số Biểu Tượng
          </span>
          <span className="inline-flex items-center gap-1 font-pixel text-xs text-amber-300">
            <CoinPhiIcon className="h-3.5 w-3.5" />
            <span>×{stats.symbolMult.toFixed(2)}</span>
          </span>
        </div>
      </div>
    ),
    [symbolOddsList, stats.symbolMult],
  );

  const pack3Hologram = useMemo(
    () => (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-amber-400/25 pb-1.5">
          <span className="font-display font-bold text-amber-200 uppercase tracking-wide">
            Đợt Xung Kích [3]
          </span>
          <span className="font-pixel text-[11px] text-emerald-300">+2 Ấn</span>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono-num">
          <div className="rounded bg-black/35 px-2 py-1.5 border border-amber-500/25">
            <div className="text-[10px] text-stone-400">Số lượt</div>
            <div className="text-sm font-bold text-white">
              {3 + stats.bonusSpinsPerRound} lượt
            </div>
            {stats.bonusSpinsPerRound > 0 && (
              <div className="text-[10px] text-amber-300">(3 + {stats.bonusSpinsPerRound} thưởng)</div>
            )}
          </div>
          <div className="rounded bg-black/35 px-2 py-1.5 border border-amber-500/25">
            <div className="text-[10px] text-stone-400">Phí xuất kích</div>
            <div className={`text-sm font-bold ${canAfford3 ? 'text-amber-300' : 'text-rose-400'}`}>
              {formatMoney(displayCost3)} Φ
            </div>
            {stats.slaaneshCostPenalty > 0 && (
              <div className="text-[9px] text-pink-300">
                (+{Math.round(stats.slaaneshCostPenalty * 100)}% Slaanesh)
              </div>
            )}
            {stats.tyranidsCostPenalty > 0 && (
              <div className="text-[9px] text-fuchsia-300">
                (+{Math.round(stats.tyranidsCostPenalty * 100)}% Tyranids)
              </div>
            )}
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-stone-300">
          Nhận ngay <strong className="text-emerald-300">+2 Lệnh Ấn</strong> khi khởi động đợt quay.
        </p>
        <div className="flex items-center justify-between text-[10px] text-amber-300/90 border-t border-amber-500/20 pt-1.5">
          <span>Đợt còn lại: {Math.max(0, 3 - roundsUsed)}/3</span>
          <span>
            {roundInProgress
              ? 'Đang trong đợt quay'
              : canAfford3
                ? 'Nhấn phím [3] để xuất kích'
                : 'Không đủ Throne'}
          </span>
        </div>
      </div>
    ),
    [stats.bonusSpinsPerRound, stats.slaaneshCostPenalty, stats.tyranidsCostPenalty, canAfford3, displayCost3, roundsUsed, roundInProgress],
  );

  const pack7Hologram = useMemo(
    () => (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-amber-400/25 pb-1.5">
          <span className="font-display font-bold text-amber-200 uppercase tracking-wide">
            Đợt Tổng Lực [7]
          </span>
          <span className="font-pixel text-[11px] text-emerald-300">+1 Ấn</span>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono-num">
          <div className="rounded bg-black/35 px-2 py-1.5 border border-amber-400/20">
            <div className="text-[10px] text-stone-400">Số lượt</div>
            <div className="text-sm font-bold text-amber-100">
              {7 + stats.bonusSpinsPerRound} lượt
            </div>
            {stats.bonusSpinsPerRound > 0 && (
              <div className="text-[10px] text-amber-300">(7 + {stats.bonusSpinsPerRound} thưởng)</div>
            )}
          </div>
          <div className="rounded bg-black/35 px-2 py-1.5 border border-amber-400/20">
            <div className="text-[10px] text-stone-400">Phí xuất kích</div>
            <div className={`text-sm font-bold ${canAfford7 ? 'text-amber-300' : 'text-rose-400'}`}>
              {formatMoney(displayCost7)} Φ
            </div>
            {stats.slaaneshCostPenalty > 0 && (
              <div className="text-[9px] text-pink-300">
                (+{Math.round(stats.slaaneshCostPenalty * 100)}% Slaanesh)
              </div>
            )}
            {stats.tyranidsCostPenalty > 0 && (
              <div className="text-[9px] text-fuchsia-300">
                (+{Math.round(stats.tyranidsCostPenalty * 100)}% Tyranids)
              </div>
            )}
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-stone-300">
          Nhận ngay <strong className="text-emerald-300">+1 Lệnh Ấn</strong> với nhiều lượt vận hành hơn trong đợt.
        </p>
        <div className="flex items-center justify-between text-[10px] text-amber-300/90 border-t border-amber-400/15 pt-1.5">
          <span>Đợt còn lại: {Math.max(0, 3 - roundsUsed)}/3</span>
          <span>
            {roundInProgress
              ? 'Đang trong đợt quay'
              : canAfford7
                ? 'Nhấn phím [7] để xuất kích'
                : 'Không đủ Throne'}
          </span>
        </div>
        {deathwatchWarnings?.warnPack7 && (
          <div className="rounded border border-rose-500/70 bg-rose-950/75 px-2 py-1 text-[10.5px] font-semibold text-rose-200">
            ⚠ {deathwatchWarnings.warnPack7}
          </div>
        )}
      </div>
    ),
    [stats.bonusSpinsPerRound, stats.slaaneshCostPenalty, stats.tyranidsCostPenalty, canAfford7, displayCost7, roundsUsed, roundInProgress, deathwatchWarnings?.warnPack7],
  );

  const redButtonHologram = useMemo(
    () => (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-rose-400/25 pb-1.5">
          <span className="font-display font-bold text-rose-200 uppercase tracking-wide">
            Nút Khai Hỏa (R)
          </span>
          <span className="font-mono-num text-[11px] font-bold text-rose-300">
            {redButtonReadyCount}/{redButtonTotalCount} sẵn sàng
          </span>
        </div>
        {stats.redButtonSealed ? (
          <p className="text-[11px] text-rose-300 font-semibold">
            Trùm đang phong ấn Nút Khai Hỏa trong toàn bộ Chiến Dịch này.
          </p>
        ) : redButtonDetails.length === 0 ? (
          <p className="text-[11px] text-stone-300">
            Chưa trang bị Thánh Tích có kỹ năng Nút Khai Hỏa.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
            {redButtonDetails.map((item) => {
              const ready = item.energy > 0;
              return (
                <div
                  key={item.uid}
                  className="rounded bg-black/40 px-2 py-1.5 border border-rose-400/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-rose-100 truncate">
                      {item.name}
                    </span>
                    <span
                      className={`font-mono-num text-[10px] font-bold shrink-0 ${
                        ready ? 'text-emerald-300' : 'text-stone-400'
                      }`}
                    >
                      {item.energy}/{item.maxEnergy}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] leading-snug text-stone-300">
                    {item.effectText}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        {stats.clockworkRedButtonBonus > 0 && (
          <div className="rounded bg-amber-950/55 border border-amber-400/40 px-2 py-1 text-[10px] font-mono-num text-amber-200">
            Cơ Giáo Mars: Mỗi lần bấm Nút Khai Hỏa cộng{' '}
            <strong className="text-amber-300">
              +{Math.round(stats.clockworkRedButtonBonus * 100)}%
            </strong>{' '}
            thưởng cuối phần còn lại của Đợt
            {stats.clockworkActiveRedButtonMult > 1 && (
              <span className="text-emerald-300 font-bold">
                {' '}· Đang kích ×{stats.clockworkActiveRedButtonMult.toFixed(2)}
              </span>
            )}
          </div>
        )}
        <div className="text-[10px] text-rose-300/85 border-t border-rose-400/15 pt-1">
          {redButtonUsedThisRound
            ? 'Đã khai hỏa trong đợt này — hồi lại ở đợt kế tiếp.'
            : !roundInProgress
              ? 'Chọn gói [3] hoặc [7] trước khi khai hỏa.'
              : 'Kích hoạt cùng lúc mọi Thánh Tích Nút Khai Hỏa còn năng lượng (1 lần/đợt).'}
        </div>
        {deathwatchWarnings?.warnRedButton && (
          <div className="rounded border border-rose-500/75 bg-rose-950/80 px-2 py-1 text-[10.5px] font-semibold text-rose-200">
            ⚠ {deathwatchWarnings.warnRedButton}
          </div>
        )}
      </div>
    ),
    [
      redButtonReadyCount,
      redButtonTotalCount,
      stats.redButtonSealed,
      stats.clockworkRedButtonBonus,
      stats.clockworkActiveRedButtonMult,
      redButtonDetails,
      redButtonUsedThisRound,
      roundInProgress,
      deathwatchWarnings?.warnRedButton,
    ],
  );

  const leverHologram = useMemo(
    () => (
      <div className="space-y-1.5 text-xs">
        <div className="font-display font-bold text-amber-200 uppercase">
          Cần Kéo Thánh Cơ
        </div>
        <p className="text-[11px] text-stone-300 leading-relaxed">
          {canSpinNow
            ? `Kéo cần xuống hoặc bấm trực tiếp để vận hành Thánh Cơ 3×5 (còn ${spinsLeft} lượt). Hỗ trợ phím Space.`
            : isSpinning
              ? 'Trục Thánh Cơ đang vận hành...'
              : isWaitingScore
                ? 'Đang tính toán chiến lợi phẩm...'
                : 'Chọn nút [3] hoặc [7] bên dưới để nạp đợt quay, sau đó gạt cần.'}
        </p>
      </div>
    ),
    [canSpinNow, spinsLeft, isSpinning, isWaitingScore],
  );

  // Lever swing geometry: swings cleanly from -32deg (upright) to +48deg (pulled down)
  const leverAngleDeg = -32 + leverPull * 80;

  const redButtonEnabled =
    roundInProgress &&
    !stats.redButtonSealed &&
    redButtonReadyCount > 0 &&
    !redButtonUsedThisRound &&
    !isSpinBusy;

  const isDebtBarPenalty =
    !isSpinning &&
    (spinFxStage === 'six_coin' ||
      spinFxStage === 'six_damage' ||
      spinFxStage === 'settled') &&
    Boolean(lastResult?.triggered666) &&
    !isSafe666 &&
    (lastResult?.sixSixSixCoinDelta ?? 0) < 0;

  return (
    <div className="flex h-full min-h-0 min-w-0 w-full flex-col justify-between gap-1.5 sm:gap-2">
      {/* ── Top Grimdark Campaign & Boss Header Bar ── */}
      <div
        className={`relative shrink-0 frame-campaign-vox px-3.5 sm:px-4 py-2 sm:py-2.5 transition-colors ${
          activeBoss ? 'frame-campaign-vox-boss' : ''
        }`}
      >
        <CampaignVoxFrame bossActive={Boolean(activeBoss)} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
            <span className="font-display text-base sm:text-xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] drop-shadow-[0_2px_12px_rgba(245,158,11,0.35)] whitespace-nowrap">
              Chiến Dịch {deadlineConfig.deadline}
            </span>
            <span className="rounded-lg border border-amber-500/40 bg-amber-950/55 px-2 py-0.5 text-[11px] sm:text-xs font-mono-num font-bold text-amber-200 shadow-sm whitespace-nowrap">
              Đợt {Math.min(3, roundsUsed)}/3
              <span className="text-amber-400/80 font-normal ml-1">
                {roundInProgress
                  ? '(Đang quay)'
                  : roundsUsed < 3
                    ? `(Còn ${3 - roundsUsed})`
                    : '(Hết đợt)'}
              </span>
            </span>

            {activeBoss && (
              <>
                <span className="text-stone-600 hidden sm:inline" aria-hidden="true">·</span>
                <HologramAnchor
                  placement="bottom"
                  tone="crimson"
                  widthClass="w-80"
                  content={
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2.5 border-b border-rose-400/25 pb-2">
                        <BossPixelAvatar
                          bossId={activeBoss.id}
                          accentHex={activeBoss.accentHex}
                          sizeClass="h-12 w-12"
                          framed
                          label={activeBoss.name}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-display font-bold text-rose-200 truncate">
                            Trùm {activeBoss.index}/{TOTAL_BOSSES}: {activeBoss.name}
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                            <span className="italic text-rose-300/90 truncate">{activeBoss.title}</span>
                            <span className="font-mono-num text-amber-300 shrink-0">
                              +{activeBoss.rewardTickets} Ấn · +{activeBoss.rewardXp}XP
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] leading-relaxed text-stone-200">
                        {activeBoss.mechanicSummary}
                      </p>
                    </div>
                  }
                >
                  <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-rose-500/50 bg-rose-950/60 px-2 py-0.5 text-[11px] font-bold text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.35)] animate-pulse cursor-help whitespace-nowrap">
                    <BossPixelAvatar
                      bossId={activeBoss.id}
                      accentHex={activeBoss.accentHex}
                      sizeClass="h-4 w-4"
                    />
                    <span>
                      Trùm {activeBoss.index}: {activeBoss.name}
                    </span>
                  </span>
                </HologramAnchor>
              </>
            )}

            {nextBoss && (
              <HologramAnchor
                placement="bottom"
                tone="amber"
                widthClass="w-80"
                content={
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2.5 border-b border-amber-400/25 pb-2">
                      <BossPixelAvatar
                        bossId={nextBoss.id}
                        accentHex={nextBoss.accentHex}
                        sizeClass="h-12 w-12"
                        framed
                        label={nextBoss.name}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-amber-200 truncate">
                          Kế tiếp · Trùm {nextBoss.index}/{TOTAL_BOSSES}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-amber-100 font-semibold truncate">{nextBoss.name}</span>
                          <span className="font-mono-num text-emerald-300 shrink-0">
                            CD {nextBoss.deadline}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] leading-relaxed text-stone-200">
                      {nextBoss.mechanicSummary}
                    </p>
                  </div>
                }
              >
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/45 px-2 py-0.5 text-[11px] font-semibold text-amber-200/90 cursor-help whitespace-nowrap">
                  <BossPixelAvatar
                    bossId={nextBoss.id}
                    accentHex={nextBoss.accentHex}
                    sizeClass="h-3.5 w-3.5"
                  />
                  <span className="hidden xl:inline text-amber-400/80">Sắp tới:</span>
                  <span className="truncate max-w-[130px] font-bold">{nextBoss.name}</span>
                </span>
              </HologramAnchor>
            )}
          </div>

          {/* Vox-Slate Hover Hologram Boards & Speed Toggle */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <HologramAnchor
              placement="bottom"
              tone="amber"
              widthClass={stats.fourHorsemenActive ? 'w-72' : 'w-[410px]'}
              content={crtPatternsBoardHolo}
            >
              <button
                type="button"
                onMouseEnter={() => audioEngine.playUiHover()}
                onClick={() => {
                  audioEngine.playUiClick();
                  onOpenPatterns();
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0 ${
                  stats.fourHorsemenActive
                    ? 'border-rose-400/65 bg-[#221018] text-rose-200 hover:border-rose-300 hover:bg-[#2F1420] hover:text-white'
                    : 'border-amber-500/40 bg-[#1B140C] text-amber-300 hover:border-amber-300 hover:bg-[#2A1F12] hover:text-amber-100'
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
                <span>{stats.fourHorsemenActive ? 'CHỮ L (P)' : 'ĐỘI HÌNH (P)'}</span>
              </button>
            </HologramAnchor>

            <HologramAnchor
              placement="bottom"
              tone="amber"
              widthClass="w-72"
              content={crtSymbolsBoardHolo}
            >
              <button
                type="button"
                onMouseEnter={() => audioEngine.playUiHover()}
                onClick={() => {
                  audioEngine.playUiClick();
                  onOpenPatterns();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-[#19130D] px-2 py-1 text-[11px] font-bold text-amber-200 hover:border-amber-300 hover:bg-[#281E14] hover:text-amber-100 transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>BIỂU TƯỢNG</span>
              </button>
            </HologramAnchor>

            <button
              type="button"
              onClick={onToggleFastMode}
              title="Đổi tốc độ vận hành: Thường (1×) → Nhanh (1.5×) → Siêu Tốc"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0 ${
                spinSpeed === 'turbo'
                  ? 'border-amber-300/80 bg-gradient-to-r from-amber-950/85 to-red-950/85 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                  : fastMode
                    ? 'border-emerald-400/60 bg-emerald-950/65 text-emerald-200'
                    : 'border-stone-700 bg-[#17120E] text-stone-300 hover:border-amber-500/50 hover:text-amber-100'
              }`}
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>
                {spinSpeed === 'turbo'
                  ? 'Siêu Tốc'
                  : fastMode
                    ? 'Nhanh 1.5×'
                    : 'Thường'}
              </span>
            </button>
          </div>
        </div>

        {/* Rebalanced Vital HP + Shield Gauge + 60fps Synchronized Debt Progress Bar */}
        <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
          <HologramAnchor
            placement="bottom"
            tone={shield > 0 ? 'cyan' : 'crimson'}
            widthClass="w-80"
            content={
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between border-b border-rose-400/25 pb-1">
                  <span className="font-display font-bold text-rose-200">
                    Sinh Lực: {hp}/{maxHp}
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-sky-300">
                    Giáp: {shield}/{stats.maxShield}
                  </span>
                </div>

                {(stats.shieldPerDeadline > 0 ||
                  stats.shieldPerRound > 0 ||
                  stats.healOnPayoff > 0 ||
                  stats.hpDamageReduction > 0) && (
                  <div className="rounded-lg border border-sky-400/30 bg-sky-950/35 px-2.5 py-1.5 text-[10px] font-mono-num text-sky-200 space-y-0.5">
                    {stats.shieldPerDeadline > 0 && (
                      <div>· Tạo +{stats.shieldPerDeadline} Giáp mỗi Chiến Dịch mới</div>
                    )}
                    {stats.shieldPerRound > 0 && (
                      <div>· Tạo +{stats.shieldPerRound} Giáp khi kết thúc Đợt</div>
                    )}
                    {stats.healOnPayoff > 0 && (
                      <div className="text-emerald-300">· Hồi +{stats.healOnPayoff} Sinh Lực mỗi lần cống nạp</div>
                    )}
                    {stats.hpDamageReduction > 0 && (
                      <div>· Giảm {Math.round(stats.hpDamageReduction * 100)}% sát thương 3 Ngôi Sao &amp; Phạt Thiếu Cống</div>
                    )}
                    {stats.nurglePoisonedHpActive && (
                      <div className="text-lime-300 font-bold">
                        · Máu Nhiễm Độc (Nurgle 4+): Tối đa 70 Sinh Lực · Bị thương hồi tối đa +{stats.nurglePoisonHealOnHit} Sinh Lực (không vượt sát thương)
                      </div>
                    )}
                  </div>
                )}

                {(stats.aegisCurrentHpBonusSym > 0 || stats.aegisCurrentHpBonusPat > 0) && (
                  <div className="rounded border border-sky-400/35 bg-[#0C1824] px-2 py-1 text-[10px] font-mono-num text-sky-200">
                    <strong>Imperial Fists</strong> (từ {hp} Sinh Lực):{' '}
                    <span className="text-emerald-300">
                      +{stats.aegisCurrentHpBonusSym.toFixed(2)}× Biểu Tượng · +{stats.aegisCurrentHpBonusPat.toFixed(2)}× Đội Hình
                    </span>
                    {maxHp > 0 && hp / maxHp <= 0.5 && (
                      <div className="text-amber-300 mt-0.5">
                        (Sinh Lực ≤ 50%: đã giảm 50% chống cộng dồn 2 đầu với Blood Angels)
                      </div>
                    )}
                  </div>
                )}

                {(stats.bloodfuryMissingHpBonusSym > 0 || stats.bloodfuryMissingHpBonusPat > 0) && (
                  <div className="rounded border border-rose-500/40 bg-[#220912] px-2 py-1 text-[10px] font-mono-num text-rose-200">
                    <strong>Blood Angels</strong> (mất {stats.missingHp} Sinh Lực):{' '}
                    <span className="text-amber-300">
                      +{stats.bloodfuryMissingHpBonusSym.toFixed(2)}× Biểu Tượng · +{stats.bloodfuryMissingHpBonusPat.toFixed(2)}× Đội Hình
                    </span>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-stone-200">
                  · <strong>Thiếu cống nạp cuối kỳ:</strong> Trừ % Sinh Lực theo % cống nạp còn thiếu.
                </p>
                <p className="text-[11px] leading-relaxed text-stone-200">
                  · <strong>3 Ngôi Sao:</strong> Mất <strong className="text-rose-300">{stats.sixSixSixHpDamage} Sinh Lực</strong>{' '}
                  <span className="text-stone-400">({SIX_SIX_SIX_HP_DAMAGE} + ⌊Chiến Dịch/4⌋{stats.hpDamageReduction > 0 ? `, đã giảm ${Math.round(stats.hpDamageReduction * 100)}%` : ''})</span>. <strong>Giáp</strong> hấp thụ sát thương trước.
                </p>
                {unpaidPenalty.missingDebt > 0 ? (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-2.5 py-1.5 font-mono-num text-[11px] text-rose-200">
                    Thiếu {formatMoney(unpaidPenalty.missingDebt)} Φ ({unpaidPenalty.missingPercentLabel} cống nạp) →{' '}
                    {unpaidPenalty.shieldAbsorbed > 0 && (
                      <span className="text-sky-300">Giáp đỡ {unpaidPenalty.shieldAbsorbed} · </span>
                    )}
                    <strong className="text-white">-{unpaidPenalty.hpLoss} SL</strong> (còn {unpaidPenalty.remainingHp}/{maxHp})
                  </div>
                ) : (
                  <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/50 px-2.5 py-1.5 font-mono-num text-[11px] text-emerald-200">
                    Đã đủ 100% Throne cống nạp Chiến Dịch này (0 sát thương Sinh Lực).
                  </div>
                )}
              </div>
            }
          >
            <div
              data-shield-bar
              className="w-full sm:w-[225px] xl:w-[248px] shrink-0 cursor-help"
            >
              <AnimatedHpBar
                hp={hp}
                maxHp={maxHp}
                shield={shield}
                maxShield={stats.maxShield}
                hpDamageFx={hpDamageFx}
                incomingPenalty={unpaidPenalty}
                showDebtForecast={isOutOfRounds && !canPayDebt}
                bloodfuryActive={stats.bloodfuryTier > 0}
                poisonedHpActive={stats.nurglePoisonedHpActive}
                poisonHealSeq={nurglePoisonHealSeq}
                poisonHealAmount={nurglePoisonHealAmount}
              />
            </div>
          </HologramAnchor>

          <div className="flex flex-1 min-w-0 items-center gap-3">
            <AnimatedDebtBar
              targetCoins={visualTotalCoins}
              debt={deadlineConfig.debt}
              deadline={deadlineConfig.deadline}
              fastMode={fastMode}
              isPenalty={isDebtBarPenalty}
              emergencyCreditUses={emergencyCreditUses}
              pulseSeq={debtPulseSeqRef.current}
            />

            {needsAtLeastOneRound && (
              <span
                className="rounded-lg border border-amber-400/40 bg-amber-950/60 px-3 py-1.5 text-xs font-semibold text-amber-200 whitespace-nowrap shrink-0 shadow-sm"
                title="Mỗi Chiến Dịch bắt buộc phải vận hành tối thiểu 1 đợt trước khi cống nạp."
              >
                Quay ít nhất 1 đợt để cống nạp
              </span>
            )}

            {canPayDebt && (
              <HologramAnchor
                placement="bottom"
                tone="emerald"
                widthClass="w-72"
                content={
                  <div className="space-y-1 text-xs">
                    <div className="font-display font-bold text-emerald-200">
                      Xác Nhận Cống Nạp Chiến Dịch {deadlineConfig.deadline}
                    </div>
                    <div className="font-mono-num text-[11px] text-stone-200">
                      Nộp Thập Phân: <strong className="text-rose-300">-{formatMoney(deadlineConfig.debt)} Φ</strong>
                    </div>
                    <div className="font-mono-num text-[11px] text-stone-200">
                      Còn lại: <strong className="text-amber-300">{formatMoney(coins - deadlineConfig.debt)} Φ</strong>
                    </div>
                    <div className="font-mono-num text-[11px] text-amber-300">
                      Trần Két mang sang kỳ sau:{' '}
                      <strong>{Math.round(effectiveVaultRatio * 100)}% Mục tiêu kế</strong>
                      {earlyVaultBonus > 0 && (
                        <span className="text-amber-200">
                          {' '}
                          (+{Math.round(earlyVaultBonus * 100)}% sớm)
                        </span>
                      )}
                    </div>
                    <div className="font-mono-num text-[11px] text-emerald-300 font-bold">
                      {earlyPayoffTickets > 0
                        ? `Thưởng hoàn thành sớm: +${earlyPayoffTickets} Lệnh Ấn`
                        : 'Hết 3 đợt: 0 Lệnh Ấn'}
                    </div>
                  </div>
                }
              >
                <button
                  type="button"
                  data-pay-debt-btn
                  onClick={onPayDebt}
                  className="rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-[#04140D] shadow-[0_0_20px_rgba(52,211,153,0.45)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  Cống Nạp (+{earlyPayoffTickets} Ấn)
                </button>
              </HologramAnchor>
            )}
          </div>
        </div>

        {/* Active Boss Mechanic Strip */}
        {activeBoss && (
          <div
            data-boss-strip
            className="mt-1.5 flex items-center gap-2 rounded-lg bg-rose-950/35 px-2.5 py-1 text-[11px] text-rose-200 border border-rose-500/30"
          >
            <BossPixelAvatar
              bossId={activeBoss.id}
              accentHex={activeBoss.accentHex}
              sizeClass="h-6 w-6"
              framed
              label={activeBoss.name}
            />
            <span className="min-w-0 leading-snug">
              <strong className="text-rose-300">{activeBoss.name}:</strong>{' '}
              {activeBoss.mechanicSummary}
              {(activeBoss.modifierType === 'rotating_sovereign' ||
                activeBoss.modifierType === 'eclipse_sovereign' ||
                activeBoss.modifierType === 'moving_chains' ||
                activeBoss.modifierType === 'overload_pulse') && (
                <span className="ml-1.5 text-amber-300 font-semibold">
                  (Đợt {Math.max(1, Math.min(3, currentRound))})
                </span>
              )}
              {activeBoss.modifierType === 'dice_chaos' &&
                lastResult?.bossChaosRoll !== undefined &&
                lastResult?.bossChaosMultiplier !== undefined && (
                  <span
                    className={`ml-1.5 font-mono-num font-bold ${
                      lastResult.bossChaosMultiplier > 1
                        ? 'text-emerald-300'
                        : lastResult.bossChaosMultiplier < 1
                          ? 'text-rose-300'
                          : 'text-amber-200'
                    }`}
                  >
                    [Xúc Xắc Trùm: {lastResult.bossChaosRoll} → ×{lastResult.bossChaosMultiplier.toFixed(2)}]
                  </span>
                )}
            </span>
          </div>
        )}

        {/* Active White Scars (four_horsemen) L-Only Mode Strip */}
        {stats.fourHorsemenActive && (
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-400/35 bg-[#1D1114]/90 px-2.5 py-1 text-[11px] text-stone-200">
            <span className="leading-snug">
              <strong className="text-amber-100">White Scars ({stats.fourHorsemenTier}/4):</strong>{' '}
              Chỉ tính điểm với <strong className="text-amber-300">3 Đội Hình Chữ L</strong> — toàn bộ 14 đội hình thường bị vô hiệu hóa (trừ EXTERMINATUS 15 ô).
            </span>
            <span className="font-mono-num text-[10px] font-bold text-amber-300 whitespace-nowrap">
              L-3 ×{stats.patternValues.l_corner.toFixed(1)} · L-4 ×{stats.patternValues.l_small.toFixed(1)} · L-5 ×{stats.patternValues.l_grand.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      {/* ── 3D CYBERPUNK SLOT MACHINE CABINET + RIGHT PULLABLE LEVER ── */}
      <div
        className={`slot-3d-stage relative min-h-0 min-w-0 w-full flex-1 flex items-stretch justify-center ${
          featuredDeityDef ? 'slot-stage-deity px-2 sm:px-8 xl:px-14 pt-2' : 'slot-stage-normal pr-0 sm:pr-14'
        }`}
      >
        <div
          className={`slot-3d-cabinet frame-cogitator-chassis relative min-h-0 min-w-0 max-w-full flex-1 flex flex-col justify-between rounded-2xl border-2 p-2.5 sm:p-3 transition-colors ${
            is666Strike && !isSafe666
              ? 'border-rose-500 shadow-[0_0_38px_rgba(244,63,94,0.45),0_26px_54px_rgba(0,0,0,0.85)]'
              : isJackpotAuraActive
                ? 'border-amber-300 shadow-[0_0_62px_rgba(250,204,21,0.75),0_0_110px_rgba(244,63,94,0.38),0_26px_54px_rgba(0,0,0,0.88)]'
                : featuredDeityDef
                  ? ''
                  : 'border-amber-500/45'
          } ${shakeMachine ? 'animate-machine-shake' : ''}`}
          style={
            featuredDeityDef &&
            !(is666Strike && !isSafe666) &&
            !isJackpotAuraActive
              ? {
                  borderColor: `${featuredDeityDef.accentHex}CC`,
                  boxShadow: `0 0 38px ${featuredDeityDef.accentHex}44, 0 26px 54px rgba(0,0,0,0.85)`,
                }
              : undefined
          }
        >
          <CogitatorCabinetFrame
            accentHex={
              is666Strike && !isSafe666
                ? '#F43F5E'
                : isJackpotAuraActive
                  ? '#FACC15'
                  : featuredDeityDef
                    ? featuredDeityDef.accentHex
                    : '#D99B26'
            }
            hasDeityCrest={Boolean(featuredDeityDef)}
          />
          {/* Red Button 350ms Crimson Cabinet Border Flash */}
          {redButtonIgnitionFx && (
            <div
              key={`rb-cab-${redButtonIgnitionFx.seq}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[25] rounded-2xl animate-ignition-cabinet-flash"
            />
          )}

          {/* Radiant Jackpot Aura Surrounding the Entire Slot Machine */}
          {isJackpotAuraActive && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3.5 sm:-inset-5 z-0 rounded-[26px] animate-jackpot-aura"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(250,204,21,0.42) 0%, rgba(244,63,94,0.26) 52%, rgba(34,211,238,0.14) 78%, transparent 100%)',
                  boxShadow:
                    '0 0 68px rgba(250,204,21,0.78), 0 0 112px rgba(244,63,94,0.46), inset 0 0 42px rgba(254,240,138,0.5)',
                  border: '2px solid rgba(253,224,71,0.85)',
                }}
              />
              <GrandJackpotClimaxOverlay active={isJackpotAuraActive} />
            </>
          )}

          {/* Near-Death (<30% HP) / Active Bloodfury (<=40% HP) Heartbeat Crimson Corner Vignette */}
          {hp > 0 &&
            maxHp > 0 &&
            (hp / maxHp <= 0.3 || (stats.bloodfuryTier > 0 && hp / maxHp <= 0.4)) && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-2xl animate-critical-heartbeat"
                style={{
                  background:
                    'radial-gradient(ellipse at center, transparent 58%, rgba(225,29,72,0.24) 84%, rgba(190,18,60,0.48) 100%)',
                  boxShadow: 'inset 0 0 28px rgba(244,63,94,0.45)',
                }}
              />
            )}

          {/* ── 60fps Articulated Vector Deity Hands embracing left & right cabinet flanks ── */}
          {featuredDeity && (
            <DeityHandsOverlay
              traitId={featuredDeity}
              surgeSeq={deitySurgeSeq}
              emergeKey={deityEmergeKey}
            />
          )}

          {/* ── Centered Divine Crest Switcher between the 2 gripping hands ── */}
          {featuredDeityDef && (
            <div className="pointer-events-auto absolute -top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 max-w-[66%]">
              <HologramAnchor
                placement="bottom"
                tone="amber"
                widthClass="w-80"
                content={
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-amber-400/25 pb-1">
                      <span
                        className="font-display font-bold"
                        style={{ color: featuredDeityDef.accentHex }}
                      >
                        {featuredDeityDef.name}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                        {(featuredDeityDef.traitBonus ?? 2) > 0
                          ? `+${featuredDeityDef.traitBonus ?? 2} mốc Binh Chủng`
                          : 'Phá trần QH.20'}
                      </span>
                    </div>
                    <div className="text-[11px] italic text-stone-300">
                      {featuredDeityDef.title}
                    </div>
                    <p className="text-[11px] leading-relaxed text-stone-200">
                      <strong className="text-amber-200">{featuredDeityDef.powerName}:</strong>{' '}
                      {featuredDeityDef.powerSummary}
                    </p>
                    <p className="text-[10px] text-amber-300 border-t border-white/10 pt-1">
                      {(featuredDeityDef.traitBonus ?? 2) > 0
                        ? `Nguyên Thể bảo hộ duy nhất của chiến dịch này — cộng +${featuredDeityDef.traitBonus ?? 2} mốc Binh Chủng và kích hoạt uy lực mỗi lượt quay.`
                        : 'Nguyên Thể bảo hộ duy nhất của chiến dịch này — phá trần cấp Chiến Hồn lên QH.20 và kích hoạt uy lực mỗi lượt quay.'}
                    </p>
                  </div>
                }
              >
                <button
                  type="button"
                  onClick={onOpenDeitiesCodex}
                  className="inline-flex items-center gap-1.5 rounded-md border bg-[#120D0A]/95 px-2.5 py-0.5 text-[11px] font-bold shadow-[0_4px_14px_rgba(0,0,0,0.85)] cursor-pointer whitespace-nowrap transition-transform hover:scale-[1.03]"
                  style={{
                    borderColor: `${featuredDeityDef.accentHex}AA`,
                    color: featuredDeityDef.accentHex,
                  }}
                >
                  <Crown className="h-3 w-3 shrink-0" />
                  <span className="font-display tracking-wide">{featuredDeityDef.name}</span>
                  <span className="font-mono-num text-[10px] text-amber-200/90">
                    {(featuredDeityDef.traitBonus ?? 2) > 0
                      ? `+${featuredDeityDef.traitBonus ?? 2}`
                      : 'QH20'}
                  </span>
                </button>
              </HologramAnchor>

              {unlockedDeities.length > 1 && onSelectFeaturedDeity && (
                <div className="hidden sm:flex items-center gap-1 rounded-md border border-amber-500/25 bg-[#120D0A]/92 px-1 py-0.5 shadow-md">
                  {unlockedDeities.map((tid) => {
                    const d = DEITIES[tid];
                    const selected = tid === featuredDeity;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onSelectFeaturedDeity(tid)}
                        title={`Hiển thị đôi tay ${d.name} (${d.title})`}
                        className={`h-4 px-1.5 rounded text-[9px] font-mono-num font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'text-[#0B0907]'
                            : 'text-stone-300 hover:text-white bg-white/5'
                        }`}
                        style={
                          selected
                            ? { backgroundColor: d.accentHex }
                            : undefined
                        }
                      >
                        {d.name.slice(0, 3).toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Cabinet Top Brass Accent Bevel & Digital LED Payout Marquee */}
          <div className="relative frame-marquee-housing mb-1.5 shrink-0 min-w-0 max-w-full flex flex-col gap-1 px-3 sm:px-3.5 py-1.5">
            <MarqueeBezelFrame />
            {/* Row 1: Fixed-height Coin Counter + Truncated Single-line Status + Pinned Spins Badge */}
            <div className="flex h-[40px] sm:h-[44px] items-center justify-between gap-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {/* Enhanced prominent Coin Counter Box — illuminates & merges total at exact final beat */}
                <div
                  className={`relative flex shrink-0 min-w-[128px] sm:min-w-[150px] items-center justify-end gap-1.5 rounded-xl border-2 px-2.5 sm:px-3.5 py-1 transition-colors duration-300 ${
                    ledgerFlash
                      ? 'border-amber-300 bg-amber-500/30 shadow-[0_0_28px_rgba(251,191,36,0.85),inset_0_0_14px_rgba(251,191,36,0.45)] animate-ledger-flash ring-2 ring-amber-300/75'
                      : is666Strike && !isSafe666
                        ? 'border-rose-500/80 bg-rose-950/60 shadow-[0_0_22px_rgba(244,63,94,0.7)]'
                        : activeMatch
                          ? 'border-amber-400/80 bg-[#161208] shadow-[0_0_20px_rgba(251,191,36,0.5)]'
                          : 'border-amber-500/45 bg-[#17110B] shadow-[inset_0_2px_8px_rgba(0,0,0,0.85),0_0_14px_rgba(245,158,11,0.22)]'
                  }`}
                >
                  {ledgerFlash && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400/25 via-white/40 to-amber-400/25 animate-pulse"
                    />
                  )}
                  <AnimatedLedger
                    target={targetLedger}
                    fastMode={fastMode}
                    resetToZeroKey={scoringResetKeyRef.current}
                    is666Error={false}
                    className={`font-pixel text-lg sm:text-2xl tracking-wider select-none whitespace-nowrap ${
                      is666Strike && !isSafe666
                        ? 'text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.9)]'
                        : activeMatch || ledgerFlash
                          ? 'text-amber-300 drop-shadow-[0_0_16px_rgba(251,191,36,0.85)]'
                          : 'text-amber-200 drop-shadow-[0_0_14px_rgba(245,158,11,0.55)]'
                    }`}
                  />
                  <CoinPhiIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />

                  {/* Act 5 Non-Blocking Floating Mini-Chips beside LED Box (-thuế, +SL, +Giáp, Giáp Đỡ) */}
                  {sideHarvestChipFx && (
                    <div
                      key={`led-side-${sideHarvestChipFx.seq}`}
                      className="pointer-events-none absolute -top-3.5 right-0 z-30 flex items-center gap-1 whitespace-nowrap animate-led-float-chip"
                    >
                      {(sideHarvestChipFx.hpHealed ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-md border border-emerald-400/70 bg-emerald-950/95 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.55)]">
                          +{sideHarvestChipFx.hpHealed} SL
                        </span>
                      )}
                      {(sideHarvestChipFx.shieldGained ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-md border border-sky-300/75 bg-[#0A2030]/95 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.55)]">
                          +{sideHarvestChipFx.shieldGained} Giáp
                        </span>
                      )}
                      {(sideHarvestChipFx.taxDeducted ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-400/60 bg-[#2A0B14]/95 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.5)]">
                          -{formatMoney(sideHarvestChipFx.taxDeducted!)} thuế
                        </span>
                      )}
                    </div>
                  )}
                  {hpDamageFx && (hpDamageFx.shieldAbsorbed ?? 0) > 0 && (
                    <span
                      key={`led-shield-${hpDamageFx.seq}`}
                      className="pointer-events-none absolute -bottom-3.5 right-0 z-30 inline-flex items-center gap-1 rounded-md border border-sky-300/75 bg-[#0A2030]/95 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.6)] whitespace-nowrap animate-led-float-chip"
                    >
                      <Shield className="h-2.5 w-2.5 text-sky-300 fill-sky-400/35" />
                      <span>GIÁP ĐỠ {hpDamageFx.shieldAbsorbed}</span>
                    </span>
                  )}
                </div>

                {/* Dynamic Label & Subtext locked to 2 crisp truncated lines */}
                <div className="flex min-w-0 flex-1 flex-col justify-center text-[11px] sm:text-xs leading-[1.25]">
                  <span
                    className={`truncate font-mono-num font-bold uppercase tracking-wider transition-colors duration-200 ${
                      ledgerFlash
                        ? 'text-amber-200'
                        : activeMatch
                          ? 'text-amber-300'
                          : is666Strike && !isSafe666
                            ? 'text-rose-400'
                            : 'text-amber-300/90'
                    }`}
                  >
                    {displayLabel}
                  </span>
                  <span
                    title={displaySubtext}
                    className={`truncate font-mono-num font-semibold transition-colors duration-200 ${
                      ledgerFlash
                        ? 'text-white'
                        : activeMatch
                          ? 'text-amber-100'
                          : 'text-stone-300'
                    }`}
                  >
                    {displaySubtext}
                  </span>
                </div>
              </div>

              <span className="shrink-0 whitespace-nowrap rounded-md border border-amber-400/40 bg-amber-500/12 px-2 py-0.5 font-pixel text-xs text-amber-300">
                {roundInProgress ? `${spinsLeft} LƯỢT` : 'CHỜ'}
              </span>
            </div>

            {/* Row 2: Fixed single-line Live Stats Readout (never wraps vertically) */}
            <div className="vault-scroll flex h-[26px] min-w-0 w-full max-w-full items-center gap-x-2 overflow-x-auto overflow-y-hidden whitespace-nowrap border-t border-amber-500/15 pt-1 pb-0.5 text-[11px] font-mono-num [&>*]:shrink-0">
              <span className="text-stone-300">
                Biểu tượng <strong className="text-amber-300">×{stats.symbolMult.toFixed(2)}</strong>
              </span>
              <span className="text-stone-600">·</span>
              <span className="text-stone-300">
                Đội hình <strong className="text-amber-200">×{stats.patternMult.toFixed(2)}</strong>
              </span>
              <span className="text-stone-600">·</span>
              <span className="text-stone-300">
                Phúc đức <strong className="text-emerald-300">{Math.round(stats.luck)}</strong>
              </span>
              {stats.endOfRoundInterestRate > 0 && (
                <>
                  <span className="text-stone-600">·</span>
                  <span
                    className="text-teal-300"
                    title={`Lãi suất cuối đợt trên Throne giữ lại (tối đa ${formatMoney(stats.endOfRoundInterestCap)} Φ)`}
                  >
                    Lãi <strong>{(stats.endOfRoundInterestRate * 100).toFixed(1).replace(/\.0$/, '')}%</strong>
                  </span>
                </>
              )}
              {deadlineConfig.deadline >= 10 && (
                <>
                  <span className="text-stone-600">·</span>
                  <span
                    className={`inline-flex items-center gap-0.5 font-bold ${
                      stats.reverse666 ? 'text-emerald-300' : 'text-rose-400'
                    }`}
                    title="Tỉ lệ xuất hiện 3 Ngôi Sao tại 3 ô giữa (Hàng 2, Cột 2-4 · Mở khóa từ Chiến Dịch 10)"
                  >
                    <Flame className="h-3 w-3" />
                    {stats.sixChancePercent.toFixed(1)}%
                  </span>
                </>
              )}
              {sixShieldActive && (
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300 border border-sky-400/35">
                  Chắn Sao
                </span>
              )}
              {stats.contrabandRoundOverdrive && (
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 border border-amber-400/40">
                  Quá Tải ×1.25
                </span>
              )}
              {stats.contrabandBossBreaker && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 border border-emerald-400/40">
                  Phá Trùm
                </span>
              )}
              {stats.contrabandSilverBullets && (
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 border border-sky-400/40">
                  Đạn Thánh
                </span>
              )}
              {stats.clockworkActiveRedButtonMult > 1.001 && (
                <span
                  className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 border border-amber-400/45"
                  title="Cơ Giáo Mars: Thưởng cuối tăng thêm cho phần còn lại của Đợt nhờ kích hoạt Nút Khai Hỏa."
                >
                  Cơ Giáo ×{stats.clockworkActiveRedButtonMult.toFixed(2)}
                </span>
              )}
              {drySpinStreak > 0 &&
                (stats.ambushBurstPerDry > 0 || stats.ambushLuckPerDry > 0) && (
                  <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-200 border border-blue-400/35">
                    Phục Kích ×{Math.min(stats.ambushBurstCap, 1 + Math.min(8, drySpinStreak) * stats.ambushBurstPerDry).toFixed(2)}
                  </span>
                )}
              {stats.ambushSuppressDiag && (
                <span
                  className="rounded bg-stone-700/60 px-1.5 py-0.5 text-[10px] font-bold text-blue-200 border border-blue-400/35"
                  title="Raven Guard (6)+: Đang tắt đội hình Chéo-3 để dễ tích chuỗi phục kích."
                >
                  Tắt Chéo-3
                </span>
              )}
              {stats.canChooseBlessedSymbol && (
                <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200 border border-fuchsia-400/35">
                  ✦ {SYMBOLS[stats.blessedSymbol].shortName}
                </span>
              )}
              {stats.doomsdayDiceTier > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200 border border-indigo-400/40"
                  title={`Xúc Xắc Biến Ảo: Tung ${stats.doomsdayDiceCount}d6 (mặt tối thiểu ${stats.doomsdayMinFace}${stats.doomsdayExtraCells > 0 ? `, +${stats.doomsdayExtraCells} ô` : ''}) chuyển ô ngoài đội hình thành ${SYMBOLS[stats.doomsdayTopSymbol].name}`}
                >
                  <PixelDiceIcon className="h-3 w-3 shrink-0" />
                  <span>
                    {SYMBOLS[stats.doomsdayTopSymbol].shortName}
                    {stats.doomsdayForceMaxRoll ? ' MAX 6' : ''}
                  </span>
                </span>
              )}
              {beastState?.dragonForm === 'water' && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 border border-sky-400/45"
                  title="Lò Tụ Plasma (Cơ Long Plasma): Miễn nhiễm 100% mất Throne từ 3 Ngôi Sao và thuế. Phóng thích kèm hệ số ở lượt quay cuối đợt."
                >
                  <Waves className="h-3 w-3 text-sky-300 shrink-0" />
                  <span>
                    {formatMoney(beastState.tidalPool)}Φ · {beastState.tidalStacks}T (×
                    {getTidalReleaseMultiplier(beastState.tidalStacks).toFixed(2)})
                  </span>
                </span>
              )}
              {frozenCells.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 border border-sky-300/45"
                  title="Cơ Long Hư Không: Các ô khóa trường Stasis sẽ giữ nguyên sang lượt quay kế tiếp."
                >
                  <Snowflake className="h-3 w-3 text-sky-300 shrink-0" />
                  <span>Stasis {frozenCells.length}</span>
                </span>
              )}
              {stats.beastOvercapLevels > 0 && beastState?.beastId && (
                <span
                  className="rounded bg-lime-500/20 px-1.5 py-0.5 text-[10px] font-bold text-lime-200 border border-lime-400/45"
                  title={`Vulkan Thợ Rèn Phá Trần: Chiến Hồn QH.${beastState.level} (+${stats.beastOvercapLevels} cấp vượt ngưỡng → ×${stats.beastOvercapFinalMult.toFixed(2)} thưởng cuối)`}
                >
                  Hồn QH.{beastState.level} ×{stats.beastOvercapFinalMult.toFixed(2)}
                </span>
              )}
              {stats.chaosUndividedActive && (
                <span
                  className="relative inline-flex items-center gap-1 overflow-hidden rounded bg-gradient-to-r from-amber-500/30 via-fuchsia-900/35 to-rose-700/35 px-1.5 py-0.5 text-[10px] font-bold text-amber-100 border border-amber-300/85 shadow-[0_0_12px_rgba(251,191,36,0.45)]"
                  title="Bắt tay tạm thời (Đủ 4 Thần hoặc Hắc Quân Đoàn + 3 Thần Chaos): Xóa toàn bộ xung khắc Đại Cuộc Chơi, giảm 20% cái giá Chaos (trần Dịch Hạch +135%, Sóng Âm 75% tối đa 3 đội hình), và Ngôi Sao Hỗn Mang ở 3 ô giữa biến thành Wildcard đa năng!"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/45 to-transparent animate-undivided-hud-sheen"
                  />
                  <span
                    aria-hidden="true"
                    className="inline-block animate-tzeentch-hud-orbit text-amber-300 leading-none"
                    style={{ animationDuration: '4.5s' }}
                  >
                    ✦
                  </span>
                  <span className="relative">BẮT TAY TẠM THỜI</span>
                </span>
              )}
              {!stats.chaosUndividedActive && stats.greatGameRivalries.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-rose-950/80 px-1.5 py-0.5 text-[10px] font-bold text-rose-200 border border-rose-500/60 shadow-[0_0_8px_rgba(244,63,94,0.28)]"
                  title="Đại Cuộc Chơi (The Great Game): Thần Hỗn Mang đối nghịch đang giảm 20% chỉ số Binh Chủng của nhau. Kích hoạt Ngôi Sao Hỗn Mang, Hắc Quân Đoàn hoặc đủ 4 Thần Chaos để hóa giải!"
                >
                  <span aria-hidden="true" className="inline-block animate-rivalry-hud-clash leading-none text-rose-300">
                    ⚔
                  </span>
                  <span>-20%</span>
                </span>
              )}
              {(stats.nurgleTier > 0 || (chaosState?.blightedCells.length ?? 0) > 0) && (() => {
                const blightCur = chaosState?.blightedCells.length ?? 0;
                const blightMax = Math.max(4, stats.nurgleMaxCells);
                const blightRatio = Math.min(1, blightCur / blightMax);
                const blightFull = blightCur >= blightMax;
                const pipCount = 4;
                const litPips = Math.round(blightRatio * pipCount);
                const spinDur = blightFull ? '2.4s' : blightCur > 0 ? '4.2s' : '7.5s';
                return (
                  <span
                    key={`nurgle-hud-${blightCur}`}
                    className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border transition-all ${
                      blightFull
                        ? 'bg-gradient-to-r from-lime-950/95 via-emerald-950/90 to-purple-950/85 text-lime-100 border-lime-300/90 shadow-[0_0_12px_rgba(163,230,53,0.6)]'
                        : blightCur > 0
                          ? 'bg-lime-950/80 text-lime-200 border-lime-400/65 shadow-[0_0_8px_rgba(132,204,22,0.3)]'
                          : 'bg-lime-950/65 text-lime-200/85 border-lime-500/45'
                    } ${blightCur > 0 ? 'animate-chaos-badge-pop' : ''}`}
                    title={`Nurgle Dịch Hạch: ${blightCur}/${blightMax} ô (+${(stats.nurglePerStackBonus * 100).toFixed(1).replace(/\.0$/, '')}%/tầng · Hồi +${stats.nurgleEndRoundHeal} Sinh Lực cuối Đợt)`}
                  >
                    {/* Rotating toxic biohazard sigil + 2 bubbling spore motes */}
                    <span className="relative inline-flex h-2.5 w-3.5 items-center justify-center" aria-hidden="true">
                      <span
                        className="inline-block animate-nurgle-hud-spin leading-none text-[10px] text-lime-300"
                        style={{ animationDuration: spinDur }}
                      >
                        ☢
                      </span>
                      {blightCur > 0 && (
                        <>
                          <span
                            className="animate-nurgle-hud-bubble absolute -right-0.5 -top-0.5 h-1 w-1 rounded-full bg-lime-300"
                            style={{ boxShadow: '0 0 4px #A3E635', animationDelay: '0ms' }}
                          />
                          <span
                            className="animate-nurgle-hud-bubble absolute -left-0.5 bottom-0 h-[3px] w-[3px] rounded-full bg-yellow-200"
                            style={{ boxShadow: '0 0 4px #FEF08A', animationDelay: '520ms' }}
                          />
                        </>
                      )}
                    </span>
                    <span>
                      {blightCur}/{blightMax}
                    </span>
                    <span className="inline-flex items-center gap-[2px]" aria-hidden="true">
                      {Array.from({ length: pipCount }).map((_, idx) => {
                        const lit = idx < litPips;
                        return (
                          <span
                            key={idx}
                            className="h-1.5 w-1.5 rounded-full transition-all duration-200"
                            style={{
                              backgroundColor: lit
                                ? blightFull
                                  ? '#FEF08A'
                                  : '#A3E635'
                                : 'rgba(163,230,53,0.18)',
                              boxShadow: lit
                                ? blightFull
                                  ? '0 0 6px #A3E635'
                                  : '0 0 4px #84CC16'
                                : 'none',
                            }}
                          />
                        );
                      })}
                    </span>
                  </span>
                );
              })()}
              {stats.slaaneshTier > 0 && (() => {
                const curEc = slaaneshEcstasy;
                const maxEc = slaaneshMaxEcstasy;
                const pipCount = 6;
                const overdriveCount = Math.max(0, curEc - 6);
                const eqSpeedMs = slaaneshIsPeak
                  ? 380
                  : curEc >= 4
                    ? 520
                    : curEc >= 1
                      ? 720
                      : 0;
                return (
                  <span
                    key={`slaanesh-hud-${ecstasySurgeFx?.seq ?? 0}-${ecstasyDecayFx?.seq ?? 0}`}
                    className={`relative inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border transition-all ${
                      slaaneshIsPeak
                        ? 'bg-gradient-to-r from-[#4A083E]/95 via-[#7A1154]/95 to-[#4A083E]/95 text-amber-100 border-amber-300/90 shadow-[0_0_16px_rgba(236,72,153,0.75),inset_0_0_8px_rgba(253,224,71,0.3)]'
                        : curEc >= 4
                          ? 'bg-pink-950/85 text-pink-100 border-pink-400/80 shadow-[0_0_10px_rgba(236,72,153,0.45)]'
                          : 'bg-pink-950/70 text-pink-200 border-pink-400/55'
                    } ${
                      ecstasySurgeFx
                        ? 'animate-slaanesh-ecstasy-pop'
                        : ecstasyDecayFx
                          ? 'animate-slaanesh-ecstasy-decay'
                          : ''
                    }`}
                    title={`Slaanesh Hưng Phấn: ${curEc}/${maxEc} (+${(curEc * 0.6).toFixed(1)}× Ký hiệu, +${curEc * 4} Phúc Đức · Sóng Âm ${Math.round(stats.slaaneshEncoreRatio * 100)}%)${slaaneshIsPeak ? ' · ★ ĐỈNH HOÀN MỸ!' : ''}`}
                  >
                    {/* Live 3-bar mini equalizer icon */}
                    <span className="inline-flex h-2.5 items-end gap-[1.5px]" aria-hidden="true">
                      {[0, 1, 2].map((b) => (
                        <span
                          key={b}
                          className={curEc > 0 ? 'animate-slaanesh-eq-bar w-[2px] rounded-full' : 'w-[2px] rounded-full opacity-45'}
                          style={{
                            height: curEc === 0 ? '4px' : b === 1 ? '10px' : '7px',
                            backgroundColor: slaaneshIsPeak
                              ? b === 1 ? '#FEF08A' : '#F472B6'
                              : '#F472B6',
                            animationDelay: `${b * 120}ms`,
                            animationDuration: eqSpeedMs ? `${eqSpeedMs + b * 60}ms` : undefined,
                          }}
                        />
                      ))}
                    </span>
                    <span>
                      {slaaneshIsPeak ? '★ ' : '♪ '}
                      {curEc}/{maxEc}
                    </span>
                    {/* 6 sacred harmonic pips (turn golden on 7..12 overdrive!) */}
                    <span className="inline-flex items-center gap-[2px]" aria-hidden="true">
                      {Array.from({ length: pipCount }).map((_, idx) => {
                        const isOverdrive = idx < overdriveCount;
                        const isLit = idx < curEc;
                        return (
                          <span
                            key={idx}
                            className="h-1.5 w-1.5 rounded-full transition-all duration-200"
                            style={{
                              backgroundColor: isOverdrive
                                ? '#FEF08A'
                                : isLit
                                  ? slaaneshIsPeak
                                    ? '#FDE047'
                                    : '#F472B6'
                                  : 'rgba(244,114,182,0.2)',
                              boxShadow: isOverdrive
                                ? '0 0 6px #F59E0B'
                                : isLit
                                  ? slaaneshIsPeak
                                    ? '0 0 5px #FDE047'
                                    : '0 0 5px #EC4899'
                                  : 'none',
                            }}
                          />
                        );
                      })}
                    </span>
                    {ecstasySurgeFx && (
                      <span
                        aria-hidden="true"
                        className="animate-xp-gain-float pointer-events-none absolute -top-4 right-0 whitespace-nowrap rounded border border-amber-300/80 bg-[#3B0733]/95 px-1 py-px text-[9px] font-black text-amber-200 shadow-[0_0_10px_rgba(236,72,153,0.85)]"
                      >
                        +{ecstasySurgeFx.delta}♪
                      </span>
                    )}
                    {ecstasyDecayFx && (
                      <span
                        aria-hidden="true"
                        className="animate-xp-gain-float pointer-events-none absolute -top-4 right-0 whitespace-nowrap rounded border border-fuchsia-400/50 bg-[#1B091D]/95 px-1 py-px text-[9px] font-bold text-fuchsia-300/90"
                      >
                        -{ecstasyDecayFx.delta}♪
                      </span>
                    )}
                  </span>
                );
              })()}
              {stats.khorneTier > 0 && (() => {
                const kStep = (chaosState?.khorneSpinCounter ?? 0) % 8;
                const nextLaugh = kStep === 6;
                const nextAxe = kStep === 7;
                const beatMs = nextAxe ? 480 : nextLaugh ? 680 : 1250;
                return (
                  <span
                    key={`khorne-hud-${kStep}`}
                    data-khorne-skull-badge
                    className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border transition-all ${
                      nextAxe
                        ? 'bg-gradient-to-r from-red-700/85 via-rose-600/85 to-amber-700/75 text-amber-100 border-amber-300/95 shadow-[0_0_14px_rgba(239,68,68,0.85)] animate-khorne-hud-slam'
                        : nextLaugh
                          ? 'bg-amber-900/75 text-amber-100 border-amber-400/85 shadow-[0_0_10px_rgba(245,158,11,0.55)] animate-khorne-hud-slam'
                          : 'bg-red-950/75 text-red-200 border-red-500/55 animate-chaos-badge-pop'
                    }`}
                    title={`Chu kỳ Khorne: ${kStep}/8 · Nội tại: Cấm Giáp, tối đa +2 Sinh Lực/lượt · Lượt 7: Cười (-10% Throne, +1 lượt) · Lượt 8: Rìu đập nát bàn → Jackpot Đầu Lâu Đỏ (${stats.khorneRedSkullBaseValue} Throne/ô, -8 Sinh Lực)`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block animate-khorne-hud-beat leading-none"
                      style={{
                        animationDuration: `${beatMs}ms`,
                        color: nextAxe ? '#FEF08A' : nextLaugh ? '#FDE68A' : '#FCA5A5',
                      }}
                    >
                      ☠
                    </span>
                    <span>
                      {kStep}/8{nextAxe ? ' RÌU!' : nextLaugh ? ' CƯỜI!' : ''}
                    </span>
                    {/* 8 compact blood-tally notch bars */}
                    <span className="inline-flex items-end gap-[1.5px]" aria-hidden="true">
                      {Array.from({ length: 8 }).map((_, idx) => {
                        const lit = idx < kStep;
                        const isLaughSlot = idx === 6;
                        const isAxeSlot = idx === 7;
                        return (
                          <span
                            key={idx}
                            className="w-[2px] rounded-[1px] transition-all duration-150"
                            style={{
                              height: isAxeSlot ? '10px' : isLaughSlot ? '8px' : '6px',
                              backgroundColor: lit
                                ? isAxeSlot
                                  ? '#FEF08A'
                                  : isLaughSlot
                                    ? '#FBBF24'
                                    : '#EF4444'
                                : isAxeSlot && nextAxe
                                  ? '#FDE047'
                                  : 'rgba(239,68,68,0.22)',
                              boxShadow:
                                lit || (isAxeSlot && nextAxe)
                                  ? isAxeSlot
                                    ? '0 0 6px #FACC15'
                                    : isLaughSlot
                                      ? '0 0 5px #F59E0B'
                                      : '0 0 4px #EF4444'
                                  : 'none',
                            }}
                          />
                        );
                      })}
                    </span>
                  </span>
                );
              })()}
              {stats.doomsdayDiceTier > 0 && (() => {
                const mutCur = chaosState?.tzeentchMutations ?? 0;
                const mutMax = 9;
                const mutReady = mutCur >= mutMax - 1;
                const pipCount = 5;
                const litPips = Math.round(Math.min(1, mutCur / mutMax) * pipCount);
                const orbitDur = mutReady ? '1.3s' : mutCur >= 5 ? '2.1s' : '3.2s';
                return (
                  <span
                    key={`tzeentch-hud-${mutCur}`}
                    className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border transition-all ${
                      mutReady
                        ? 'bg-gradient-to-r from-indigo-900/90 via-sky-900/80 to-fuchsia-950/85 text-sky-100 border-sky-300/90 shadow-[0_0_12px_rgba(56,189,248,0.6)]'
                        : 'bg-indigo-950/80 text-indigo-200 border-indigo-400/55 shadow-[0_0_8px_rgba(99,102,241,0.28)]'
                    } ${mutCur > 0 ? 'animate-chaos-badge-pop' : ''}`}
                    title={`Tzeentch Biến Hóa: ${mutCur}/${mutMax} (Đủ 9 kích Bão Tâm Linh nâng bậc 2–4 ô)`}
                  >
                    <span className="relative inline-flex h-2.5 w-3 items-center justify-center" aria-hidden="true">
                      <span
                        className="inline-block animate-tzeentch-hud-orbit leading-none text-[10px]"
                        style={{
                          animationDuration: orbitDur,
                          color: mutReady ? '#7DD3FC' : '#A5B4FC',
                        }}
                      >
                        ✦
                      </span>
                      <span
                        className="animate-tzeentch-hud-shimmer absolute h-1 w-1 rounded-full bg-fuchsia-300"
                        style={{ boxShadow: '0 0 4px #38BDF8' }}
                      />
                    </span>
                    <span>
                      {mutCur}/{mutMax}
                    </span>
                    <span className="inline-flex items-center gap-[2px]" aria-hidden="true">
                      {Array.from({ length: pipCount }).map((_, idx) => {
                        const lit = idx < litPips;
                        return (
                          <span
                            key={idx}
                            className="h-1.5 w-1.5 rotate-45 rounded-[1px] transition-all duration-200"
                            style={{
                              backgroundColor: lit
                                ? mutReady
                                  ? '#7DD3FC'
                                  : '#818CF8'
                                : 'rgba(129,140,248,0.2)',
                              boxShadow: lit
                                ? mutReady
                                  ? '0 0 6px #38BDF8'
                                  : '0 0 4px #6366F1'
                                : 'none',
                            }}
                          />
                        );
                      })}
                    </span>
                  </span>
                );
              })()}
              {stats.tzeentchCanRearrange && roundInProgress && !chaosState?.tzeentchRearrangeUsedThisRound && (
                <button
                  type="button"
                  onClick={onToggleWarpRearrange}
                  disabled={isSpinBusy}
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                    chaosState?.tzeentchRearrangeArmed
                      ? 'bg-indigo-500/45 text-white border-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.65)]'
                      : 'bg-indigo-950/70 text-indigo-200 border-indigo-400/55 hover:bg-indigo-900/60'
                  }`}
                  title="Hoán Đổi Warp (1/Đợt): Bật để tự động sắp xếp lại các ô lượt quay kế tiếp thành nhiều đội hình nhất có thể!"
                >
                  {chaosState?.tzeentchRearrangeArmed && (
                    <span aria-hidden="true" className="inline-block animate-tzeentch-hud-orbit text-sky-200 leading-none">
                      ★
                    </span>
                  )}
                  <span>{chaosState?.tzeentchRearrangeArmed ? 'WARP ĐÃ NẠP' : 'Hoán Đổi Warp'}</span>
                </button>
              )}
              {stats.orksTier > 0 && (
                (chaosState?.orksWaaaghTurnsLeft ?? 0) > 0 ? (
                  <span
                    className="rounded bg-lime-600/45 px-1.5 py-0.5 text-[10px] font-mono-num font-black text-yellow-100 border border-yellow-300/90 shadow-[0_0_12px_rgba(163,230,53,0.7)] animate-pulse"
                    title={`Cơn Bão WAAAGH! đang nổ (còn ${chaosState?.orksWaaaghTurnsLeft ?? 0} lượt): x2 Dakka (${stats.orksDakkaCount * 2} phát) · ×${stats.orksWaaaghMult.toFixed(2)} thưởng cuối · Miễn nhiễm Kẹt Nòng · Phá 100% Khóa Trùm!`}
                  >
                    ⚡ WAAAGH! ({chaosState?.orksWaaaghTurnsLeft ?? 0} lượt)
                  </span>
                ) : (chaosState?.orksWaaagh ?? 0) >= 12 && roundInProgress ? (
                  <button
                    type="button"
                    onClick={onTriggerOrksWaaagh}
                    disabled={isSpinBusy}
                    className="rounded bg-gradient-to-r from-lime-600 to-amber-500 px-2 py-0.5 text-[10px] font-black text-stone-950 border border-yellow-200 shadow-[0_0_14px_rgba(163,230,53,0.85)] animate-pulse hover:brightness-110 transition cursor-pointer"
                    title={`Bấm để nổ Cơn Bão WAAAGH!!! (${stats.orksWaaaghDuration} lượt · +${stats.orksTier >= 5 ? 2 : 1} lượt miễn phí · x2 Dakka · ×${stats.orksWaaaghMult.toFixed(2)} thưởng cuối · Miễn Kẹt Nòng)`}
                  >
                    ⚡ WAAAGH!!! 12/12
                  </button>
                ) : (
                  <span
                    className="rounded bg-lime-950/75 px-1.5 py-0.5 text-[10px] font-mono-num font-bold text-lime-200 border border-lime-500/55"
                    title={`Orks WAAAGH!: ${chaosState?.orksWaaagh ?? 0}/12 · ${stats.orksDakkaCount} phát Dakka (+${Math.round(stats.orksDakkaBonus * 100)}%/tầng) · Kẹt Nòng ${Math.round(stats.orksMisfireChance * 100)}%. Đủ 12 điểm bấm kích hoạt Bão WAAAGH!`}
                  >
                    ⚡ {chaosState?.orksWaaagh ?? 0}/12
                  </span>
                )
              )}
              {stats.tyranidsTier > 0 && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border ${
                    stats.tyranidsAdaptationLevel >= 4
                      ? 'bg-fuchsia-600/40 text-fuchsia-100 border-amber-300/80 shadow-[0_0_10px_rgba(192,38,211,0.65)]'
                      : 'bg-fuchsia-950/75 text-fuchsia-200 border-fuchsia-400/55'
                  }`}
                  title={`Bầy Đàn Tyranids — Sinh Khối: ${chaosState?.tyranidsBiomass ?? 0} (tốc độ ×${stats.tyranidsBiomassSpeedMult.toFixed(2)}) · Đột Biến ${stats.tyranidsAdaptationLevel}/4 | 80: Nhân Bản ${stats.tyranidsCloneCount} ô yếu (${Math.round(stats.tyranidsCloneChance * 100)}%) | 240: Bóng Tối Warp (-35% hiệu ứng Trùm, -15% Ngôi Sao Hỗn Mang) | 480: Hồi +4 Sinh Lực & +4 Giáp mỗi Chiến Dịch | 800: Tiến Hóa Đỉnh Cao (×${stats.tyranidsApexMult.toFixed(2)} thưởng cuối + cộng thêm hệ số mỗi 100 Sinh Khối vượt mốc). Bất lợi: -50% lãi suất & +10% phí gói lượt.`}
                >
                  🧬 {chaosState?.tyranidsBiomass ?? 0} Sinh Khối · Đột Biến {stats.tyranidsAdaptationLevel}/4
                </span>
              )}
              {stats.knightsTier > 0 && (
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border bg-amber-950/75 text-amber-200 border-amber-400/60"
                  title={`Kỵ Sĩ Đế Chế — Chu kỳ giáng lâm 2×2: ${
                    stats.knightsInterval <= 1
                      ? 'Mỗi lượt (100%)'
                      : `${(chaosState?.knightSpinCounter ?? 0) % stats.knightsInterval}/${stats.knightsInterval} lượt`
                  } · Cộng Hưởng Titan +${Math.round(stats.knightsPatternBonus * 100)}%${
                    stats.knightsCanCrush666 ? ' · Đè nát 3 Ngôi Sao' : ''
                  }${stats.knightsRelicOnly ? ' · Chỉ Thánh Vật' : ''}`}
                >
                  ⚔{' '}
                  {stats.knightsInterval <= 1
                    ? '2×2 100%'
                    : `${(chaosState?.knightSpinCounter ?? 0) % stats.knightsInterval}/${stats.knightsInterval}`}{' '}
                  · +{Math.round(stats.knightsPatternBonus * 100)}%
                </span>
              )}
              {stats.spinTaxRate > 0 && (
                <span className="text-rose-400 font-bold">
                  -{(stats.spinTaxRate * 100).toFixed(1).replace(/\.0$/, '')}%
                </span>
              )}
            </div>
          </div>

          {/* ── Recessed 3x5 Cogitator Reel Cavity + Canvas Particle FX + Center Popups ── */}
          <div
            className={`relative mx-auto my-auto min-h-0 w-full flex-1 flex items-stretch justify-center max-h-[450px] ${
              featuredDeityDef
                ? 'max-w-[660px] xl:max-w-[720px] 2xl:max-w-[820px]'
                : 'max-w-[740px] xl:max-w-[840px] 2xl:max-w-[920px]'
            }`}
          >
            <div
              className={`slot-reel-cavity crt-scanlines relative flex flex-col w-full flex-1 min-h-[260px] lg:min-h-0 rounded-xl border-2 p-2 sm:p-2.5 transition-colors duration-300 ${
                stats.fourHorsemenActive
                  ? 'border-rose-500/75 ring-1 ring-amber-200/35 bg-[#12090B] shadow-[inset_0_8px_32px_rgba(159,18,57,0.34),inset_0_0_18px_rgba(251,191,36,0.14),0_0_30px_rgba(225,29,72,0.28)]'
                  : 'border-amber-500/45 bg-[#0B0907] shadow-[inset_0_8px_32px_rgba(0,0,0,0.95),0_0_24px_rgba(217,119,6,0.14)]'
              }`}
            >
              <ReelViewportFrame crimson={stats.fourHorsemenActive} />
              {stats.fourHorsemenActive && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 right-2.5 z-20 flex items-center gap-1 rounded border border-rose-400/55 bg-[#190A12]/90 px-1.5 py-0.5 font-pixel text-[9px] tracking-widest text-slate-100 shadow-[0_0_10px_rgba(225,29,72,0.45)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <span>L-MODE</span>
                  <span className="text-rose-300/90">· CHỈ CHỮ L</span>
                </div>
              )}
              <div
                data-slot-grid
                className="relative grid flex-1 min-h-0 h-full grid-cols-5 grid-rows-3 gap-1.5 sm:gap-2.5"
              >
                <SlotReelCells
                  grid={grid}
                  isSpinning={isSpinning}
                  settledCols={settledCols}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                  spinFxStage={spinFxStage}
                  activePreEffectIndex={activePreEffectIndex}
                  deitySurgeSeq={deitySurgeSeq}
                  isTransforming={isTransforming}
                  isBeastSkill={isBeastSkill}
                  is666Strike={is666Strike}
                  isDoomsdayActiveNow={isDoomsdayActiveNow}
                  isDoomsdayBadgeRevealed={isDoomsdayBadgeRevealed}
                  beastSkillFx={beastSkillFx}
                  tyranidsCloneFx={tyranidsCloneFx}
                  isTyranidsCloning={isTyranidsCloning}
                  tyranidsCloneMotherSet={tyranidsCloneMotherSet}
                  tyranidsCloneTargetSet={tyranidsCloneTargetSet}
                  lockedSet={lockedSet}
                  lockedIndexMap={lockedIndexMap}
                  brokenLockedSet={brokenLockedSet}
                  brokenLockedSeq={brokenLockedSeq}
                  highlightedCells={highlightedCells}
                  scoringStepSeq={scoringStepSeq}
                  isScoringPhase={spinFxStage === 'scoring'}
                  isJackpotMatchNow={isJackpotAuraActive}
                  isSonicEncoreNow={Boolean(activeMatch?.isSonicEncore)}
                  doomsdayConvertedSet={doomsdayConvertedSet}
                  beastSkillTargetSet={beastSkillTargetSet}
                  blazingSevenSet={blazingSevenSet}
                  frozenCellMap={frozenCellMap}
                  waterMorphedSet={waterMorphedSet}
                  beastEatenSet={beastEatenSet}
                  blightedCellMap={blightedCellMap}
                  nurgleTier={stats.nurgleTier}
                  orksDakkaMap={orksDakkaMap}
                  tyranidsClonedSet={tyranidsClonedSet}
                  chaosUndividedActive={stats.chaosUndividedActive}
                  deityCellFxMap={deityCellFxMap}
                  persistentDeityBadgeMap={persistentDeityBadgeMap}
                  deadline={deadlineConfig.deadline}
                  canChooseBlessedSymbol={stats.canChooseBlessedSymbol}
                  blessedSymbol={stats.blessedSymbol}
                  symbolValues={stats.symbolValues}
                  khorneAxeJackpotActive={khorneAxeJackpotActive}
                  khorneRedSkullValue={khorneRedSkullValue > 0 ? khorneRedSkullValue : stats.khorneRedSkullBaseValue}
                  tributeChestSet={tributeChestSet}
                  tributeSpinTierIndex={tributeSpinTierIndex}
                  tributeSpinAccentHex={tributeSpinAccentHex}
                />

                {/* Near-Miss / Anticipation Vertical Tension Rails (100% intensity in all modes) */}
                {nearMissCols.size > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[15] overflow-hidden rounded-lg"
                  >
                    {Array.from(nearMissCols.entries()).map(([colIdx, mode]) => {
                      const isDanger = mode === 'danger';
                      const railColor = isDanger ? '#F43F5E' : '#FACC15';
                      return (
                        <div
                          key={`nm-col-${colIdx}-${mode}`}
                          className="absolute inset-y-0 overflow-hidden rounded-lg border-2 animate-near-miss-pulse"
                          style={{
                            left: `${(colIdx / 5) * 100}%`,
                            width: '20%',
                            borderColor: isDanger
                              ? 'rgba(244,63,94,0.88)'
                              : 'rgba(253,224,71,0.88)',
                            boxShadow: isDanger
                              ? 'inset 0 0 26px rgba(244,63,94,0.36), 0 0 20px rgba(244,63,94,0.52)'
                              : 'inset 0 0 26px rgba(250,204,21,0.32), 0 0 20px rgba(250,204,21,0.48)',
                            background: isDanger
                              ? 'linear-gradient(180deg, rgba(244,63,94,0.22) 0%, transparent 45%, rgba(244,63,94,0.22) 100%)'
                              : 'linear-gradient(180deg, rgba(250,204,21,0.2) 0%, transparent 45%, rgba(250,204,21,0.2) 100%)',
                          }}
                        >
                          {/* Scanning vertical energy bar */}
                          <div
                            className="absolute inset-x-0 h-16 animate-near-miss-scan"
                            style={{
                              background: `linear-gradient(180deg, transparent 0%, ${railColor}55 50%, transparent 100%)`,
                            }}
                          />
                          {/* Top & Bottom crisp chevron markers */}
                          <span
                            className="absolute top-1 left-1/2 -translate-x-1/2 h-1.5 w-6 rounded-full"
                            style={{
                              backgroundColor: railColor,
                              boxShadow: `0 0 10px ${railColor}`,
                            }}
                          />
                          <span
                            className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-6 rounded-full"
                            style={{
                              backgroundColor: railColor,
                              boxShadow: `0 0 10px ${railColor}`,
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pre-Scoring Board-Level Deity FX Overlays (render cleanly BEFORE scoring highlights!) */}
                {isTransforming &&
                  (activeDeityEffects.length > 0 || isDoomsdayActiveNow) && (
                    <div
                      key={`deity-board-fx-${deitySurgeSeq}-${activePreEffectIndex}-${spinFxStage === 'pre_glow' ? 'pre' : 'morph'}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-lg"
                    >
                      {activeDeityEffects.map((eff, idx) => {
                        if (eff.affectedCol !== undefined) {
                          return (
                            <div
                              key={`col-beam-${eff.traitId}-${idx}`}
                              className="absolute inset-y-0 animate-deity-beam rounded-md"
                              style={{
                                left: `${(eff.affectedCol / 5) * 100}%`,
                                width: '20%',
                                background: `linear-gradient(180deg, rgba(255,255,255,0.45) 0%, ${eff.accentHex}AA 25%, ${eff.accentHex}55 60%, ${eff.accentHex}99 100%)`,
                                borderLeft: `2px solid #FFFFFF`,
                                borderRight: `2px solid ${eff.accentHex}`,
                                boxShadow: `0 0 26px ${eff.accentHex}`,
                              }}
                            />
                          );
                        }
                        if (eff.animationStyle === 'nyx_slash' && eff.affectedRow !== undefined) {
                          return (
                            <div
                              key={`nyx-slash-${idx}`}
                              className="absolute inset-x-0 flex items-center animate-deity-katana"
                              style={{
                                top: `${(eff.affectedRow / 3) * 100}%`,
                                height: '33.333%',
                              }}
                            >
                              <svg
                                viewBox="0 0 400 44"
                                preserveAspectRatio="none"
                                className="h-10 w-full overflow-visible drop-shadow-[0_0_16px_rgba(56,189,248,0.9)]"
                              >
                                <path
                                  d="M 0 22 Q 195 6 400 22 Q 195 38 0 22 Z"
                                  fill="rgba(56,189,248,0.45)"
                                />
                                <path
                                  d="M 10 22 Q 200 12 394 22 Q 200 32 10 22 Z"
                                  fill="#67E8F9"
                                />
                                <path
                                  d="M 24 22 Q 200 17 386 22 Q 200 27 24 22 Z"
                                  fill="#FFFFFF"
                                />
                              </svg>
                            </div>
                          );
                        }
                        if (eff.affectedRow !== undefined) {
                          return (
                            <div
                              key={`row-slash-${eff.traitId}-${idx}`}
                              className="absolute inset-x-0 animate-deity-laser rounded-md"
                              style={{
                                top: `${(eff.affectedRow / 3) * 100}%`,
                                height: '33.333%',
                                background: `linear-gradient(90deg, transparent 0%, ${eff.accentHex}99 25%, #FFFFFFAA 50%, ${eff.accentHex}99 75%, transparent 100%)`,
                                borderTop: `2px solid #FFFFFF`,
                                borderBottom: `2px solid ${eff.accentHex}`,
                              }}
                            />
                          );
                        }
                        if (eff.animationStyle === 'euclid_mirror') {
                          return (
                            <div
                              key={`mirror-laser-${idx}`}
                              className="absolute inset-0 flex flex-col justify-around py-3 animate-deity-laser"
                            >
                              {[0, 1, 2].map((lineIdx) => (
                                <div
                                  key={lineIdx}
                                  className="h-[4px] w-full"
                                  style={{
                                    background: `linear-gradient(90deg, ${eff.accentHex} 0%, #FFFFFF 50%, ${eff.accentHex} 100%)`,
                                    boxShadow: `0 0 18px ${eff.accentHex}, 0 0 8px #FFFFFF`,
                                  }}
                                />
                              ))}
                            </div>
                          );
                        }
                        if (eff.animationStyle === 'seraphiel_beam') {
                          return eff.affectedCells.map((cell, cIdx) => (
                            <div
                              key={`seraph-shaft-${idx}-${cIdx}`}
                              className="absolute top-0 animate-deity-beam"
                              style={{
                                left: `${(cell.col / 5) * 100}%`,
                                width: '20%',
                                height: `${((cell.row + 1) / 3) * 100}%`,
                                background:
                                  'linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(254,240,138,0.62) 32%, rgba(244,114,182,0.45) 75%, transparent 100%)',
                              }}
                            />
                          ));
                        }
                        return null;
                      })}
                    </div>
                  )}

                {/* Large Centrepiece Tumbling & Slam-Landing Doomsday Dice Stage Overlay */}
                {isTransforming &&
                  isDoomsdayActiveNow &&
                  (spinFxStage === 'pre_glow' || spinFxStage === 'morphed') &&
                  lastResult?.doomsdayDiceRolls &&
                  lastResult.doomsdayDiceRolls.length > 0 && (
                    <DoomsdayDiceStageOverlay
                      rolls={lastResult.doomsdayDiceRolls}
                      targetSymbol={lastResult.doomsdayTargetSymbol}
                      convertedCount={lastResult.doomsdayConvertedCells?.length ?? 0}
                      stage={spinFxStage}
                      isAzathoth={activeDeityEffects.some(
                        (e) => e.traitId === 'doomsday_dice',
                      )}
                    />
                  )}

                {/* Floating High-Visibility Divine Beast Skill Banner over the 3x5 CRT Reels */}
                {isBeastSkill && beastSkillFx && (
                  <div
                    key={`beast-skill-banner-${beastSkillFx.seq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 w-max max-w-[94%]"
                  >
                    <div
                      className="animate-beast-skill-banner flex items-center gap-2.5 rounded-xl border-2 bg-[#080E19]/95 px-3.5 py-2"
                      style={{
                        borderColor: beastSkillFx.accentHex,
                        boxShadow: `0 10px 28px rgba(0,0,0,0.85), 0 0 24px ${beastSkillFx.accentHex}66`,
                      }}
                    >
                      <Sparkles
                        className="h-4 w-4 shrink-0"
                        style={{ color: beastSkillFx.accentHex }}
                      />
                      <div className="leading-tight min-w-0">
                        <div
                          className="font-display text-xs sm:text-sm font-black tracking-wide truncate"
                          style={{ color: beastSkillFx.accentHex }}
                        >
                          {beastSkillFx.beastName} · {beastSkillFx.headline}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-100 truncate">
                          {beastSkillFx.subline}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Board-wide Pixel-Art Tsunami Wave Overlay for Thủy Long Vương Tidal Release */}
                {isBeastSkill && beastSkillFx?.kind === 'water_tidal_release' && (
                  <div
                    key={`tidal-sweep-${beastSkillFx.seq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl"
                  >
                    <svg
                      viewBox="0 0 96 60"
                      preserveAspectRatio="none"
                      shapeRendering="crispEdges"
                      className="beast-skill-tidal-sweep absolute inset-y-0 left-0 h-full w-[88%]"
                    >
                      {/* Deep cobalt trailing base body */}
                      <path
                        d="M0 16h8v-4h10v-4h12v-3h14v-2h14v4h10v5h8v6h4v42H0z"
                        fill="rgba(3,105,161,0.72)"
                      />
                      {/* Mid azure rolling wave layer */}
                      <path
                        d="M6 20h10v-4h12v-4h12v-3h14v-2h10v4h8v6h4v43H6z"
                        fill="rgba(14,165,233,0.82)"
                      />
                      {/* Bright sky crest & curling pixel lip */}
                      <path
                        d="M24 16h12v-4h14v-4h14v-2h10v4h6v5h2v45H36v-6h6v-8h6v-8h4v-10h-4v-6h-10v-4h-14z"
                        fill="rgba(56,189,248,0.9)"
                      />
                      {/* Stepped pixel seafoam crest & spray blocks */}
                      <g className="beast-skill-tidal-bob">
                        <path
                          d="M46 4h18v3h8v4h6v5h4v4h-6v-3h-8v-3h-10v-3H46z"
                          fill="#E0F2FE"
                        />
                        <path
                          d="M52 2h14v2h8v3h4v3h-6V7h-8V5H52z"
                          fill="#FFFFFF"
                        />
                        {/* Leading white pixel spray droplets */}
                        <rect x="78" y="8" width="3" height="3" fill="#FFFFFF" />
                        <rect x="84" y="14" width="3" height="3" fill="#E0F2FE" />
                        <rect x="82" y="22" width="2" height="2" fill="#BAE6FD" />
                        <rect x="88" y="26" width="2" height="2" fill="#FFFFFF" />
                        <rect x="84" y="34" width="3" height="2" fill="#E0F2FE" />
                        <rect x="80" y="44" width="3" height="3" fill="#BAE6FD" />
                      </g>
                      {/* Pixel bubbles & foam bands inside the wave body */}
                      <rect x="16" y="28" width="8" height="2" fill="#7DD3FC" />
                      <rect x="28" y="38" width="12" height="2" fill="#BAE6FD" />
                      <rect x="44" y="26" width="10" height="2" fill="#E0F2FE" />
                      <rect x="52" y="46" width="10" height="2" fill="#7DD3FC" />
                      <rect x="20" y="46" width="4" height="4" fill="#FFFFFF" />
                      <rect x="36" y="18" width="3" height="3" fill="#FFFFFF" />
                      <rect x="64" y="30" width="4" height="4" fill="#E0F2FE" />
                      <rect x="70" y="42" width="3" height="3" fill="#FFFFFF" />
                      <rect x="42" y="52" width="6" height="2" fill="#E0F2FE" />
                      {/* Dark pixel underside depth */}
                      <rect x="0" y="56" width="80" height="4" fill="rgba(7,89,133,0.68)" />
                    </svg>
                  </div>
                )}

                {/* Pre-Scoring Tyranids Swarm Cloning Organic Bio-Tendril Overlay */}
                <TyranidsCloneOverlay
                  fx={isTyranidsCloning ? tyranidsCloneFx : null}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Pre-Scoring Orks DAKKA Barrage, Misfire Backfire & WAAAGH! Storm Overlay */}
                <OrksFxOverlay
                  fx={isOrksOverlayActive ? orksFx : null}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Parallel Act 1 Nurgle Blight Spread Layer (never overwritten by Act 2 Chaos steps) */}
                <ChaosFxOverlay
                  fx={!isSpinning ? nurgleSpreadFx : null}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Pre-Scoring Chaos Gods & Undivided Bespoke Effects Overlay */}
                <ChaosFxOverlay
                  fx={isChaosFxActive ? chaosFx : null}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Slaanesh Ambient Ecstasy Aura (intensifies 1→6→12 & breathes gold-magenta at Peak Perfection) */}
                {stats.slaaneshTier > 0 && slaaneshEcstasy > 0 && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-[12] rounded-xl transition-opacity duration-300 ${
                      slaaneshIsPeak ? 'animate-slaanesh-peak-border' : ''
                    }`}
                    style={{
                      opacity: slaaneshIsPeak
                        ? undefined
                        : Math.min(0.55, 0.14 + (slaaneshEcstasy / slaaneshMaxEcstasy) * 0.4),
                      boxShadow: slaaneshIsPeak
                        ? 'inset 0 0 38px rgba(236,72,153,0.62), inset 0 0 16px rgba(253,224,71,0.45)'
                        : `inset 0 0 ${14 + slaaneshEcstasy * 3}px rgba(236,72,153,0.42)`,
                      border: slaaneshIsPeak
                        ? '1.5px solid rgba(253,224,71,0.58)'
                        : '1px solid rgba(244,114,182,0.28)',
                    }}
                  />
                )}

                {/* Slaanesh Ecstasy Stack Gain Crescendo Wave + Floating Musical Notes + Crest */}
                {ecstasySurgeFx && (
                  <div
                    key={`ecstasy-surge-${ecstasySurgeFx.seq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[28] overflow-hidden rounded-xl select-none"
                  >
                    {/* Rising velvet-magenta & gilded-gold harmonic curtain */}
                    <div
                      className="animate-slaanesh-ecstasy-surge absolute inset-x-0 bottom-0 h-2/3"
                      style={{
                        background: ecstasySurgeFx.isPeak
                          ? 'linear-gradient(0deg, rgba(236,72,153,0.46) 0%, rgba(253,224,71,0.28) 45%, rgba(162,28,175,0) 100%)'
                          : 'linear-gradient(0deg, rgba(236,72,153,0.34) 0%, rgba(244,114,182,0.16) 50%, rgba(162,28,175,0) 100%)',
                        borderTop: ecstasySurgeFx.isPeak
                          ? '2px solid rgba(254,240,138,0.85)'
                          : '1.5px solid rgba(244,114,182,0.65)',
                      }}
                    />

                    {/* Rising glowing musical notes & stars */}
                    {[
                      { left: '12%', sym: '♪', nx: '-10px', delay: 0 },
                      { left: '24%', sym: '♫', nx: '12px', delay: 55 },
                      { left: '38%', sym: '✦', nx: '-8px', delay: 95 },
                      { left: '50%', sym: '♪', nx: '6px', delay: 30 },
                      { left: '63%', sym: '♫', nx: '-12px', delay: 75 },
                      { left: '76%', sym: '✦', nx: '10px', delay: 115 },
                      { left: '87%', sym: '♪', nx: '-8px', delay: 45 },
                    ].map((n, idx) => (
                      <span
                        key={idx}
                        className="animate-slaanesh-ecstasy-note absolute bottom-5 font-display text-base font-black"
                        style={
                          {
                            left: n.left,
                            color:
                              ecstasySurgeFx.isPeak || idx % 3 === 0
                                ? '#FEF08A'
                                : idx % 2 === 0
                                  ? '#F9A8D4'
                                  : '#E879F9',
                            textShadow: ecstasySurgeFx.isPeak
                              ? '0 0 12px rgba(253,224,71,0.95), 0 0 18px rgba(236,72,153,0.9)'
                              : '0 0 10px rgba(236,72,153,0.95)',
                            animationDelay: `${n.delay}ms`,
                            '--nx': n.nx,
                          } as React.CSSProperties
                        }
                      >
                        {n.sym}
                      </span>
                    ))}

                    {/* Bottom-center Crescendo Crest (zero overlap with top ChaosFxOverlay banner) */}
                    <div
                      className="animate-slaanesh-ecstasy-banner absolute bottom-2.5 left-1/2 inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1 backdrop-blur-xs"
                      style={{
                        borderColor: ecstasySurgeFx.isPeak ? '#FDE047' : '#F472B6',
                        background: ecstasySurgeFx.isPeak
                          ? 'linear-gradient(90deg, rgba(64,8,62,0.96) 0%, rgba(131,24,67,0.96) 50%, rgba(64,8,62,0.96) 100%)'
                          : 'linear-gradient(90deg, rgba(44,7,48,0.94) 0%, rgba(88,14,66,0.94) 50%, rgba(44,7,48,0.94) 100%)',
                        boxShadow: ecstasySurgeFx.isPeak
                          ? '0 4px 20px rgba(0,0,0,0.88), 0 0 26px rgba(253,224,71,0.75)'
                          : '0 4px 16px rgba(0,0,0,0.85), 0 0 18px rgba(236,72,153,0.72)',
                      }}
                    >
                      <span className="font-display text-[11px] font-black uppercase tracking-wider text-amber-100">
                        {ecstasySurgeFx.isPeak
                          ? ecstasySurgeFx.level >= 12
                            ? '★ CỰC LẠC TỐI THƯỢNG'
                            : '★ ĐỈNH HƯNG PHẤN'
                          : `♪ +${ecstasySurgeFx.delta} HƯNG PHẤN`}
                      </span>
                      <span className="h-3 w-px bg-pink-300/45" />
                      <span className="font-mono-num text-[11px] font-black text-pink-200">
                        {ecstasySurgeFx.level}/{ecstasySurgeFx.maxLevel}
                      </span>
                    </div>
                  </div>
                )}

                {/* Imperial Knights 2×2 Colossus Drop & Act 3 Titan Resonance Overlay */}
                <KnightColossusOverlay
                  block={!isSpinning ? knightColossusBlock : null}
                  fx={!isSpinning ? knightColossusFx : null}
                  spinFxStage={spinFxStage}
                  activeMatch={
                    spinFxStage === 'scoring' &&
                    lastResult &&
                    highlightedMatchIndex >= 0 &&
                    highlightedMatchIndex < lastResult.matches.length
                      ? lastResult.matches[highlightedMatchIndex]
                      : null
                  }
                  blightedCells={chaosState?.blightedCells}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Red Button Ignition Wave + Mechanicus Golden Cog Spark */}
                <RedButtonIgnitionOverlay
                  fx={redButtonIgnitionFx}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Boss dice_chaos Tumbling Die Corner Badge */}
                <BossChaosDieBadge
                  activeBoss={activeBoss}
                  isSpinning={isSpinning}
                  bossChaosRoll={lastResult?.bossChaosMultiplier}
                />

                {/* Act 4: Raven Guard Lightning Claw Ambush & Aeldari Divination CRIT / Crack (1 at a time!) */}
                <AmbushAeldariOverlay
                  ambushMult={multBurstFx?.kind === 'ambush' ? multBurstFx.ambushMult : 1}
                  ambushTier={multBurstFx?.kind === 'ambush' ? multBurstFx.ambushTier : 0}
                  fortuneMult={multBurstFx?.kind === 'aeldari' ? multBurstFx.fortuneMult : undefined}
                  seq={multBurstFx?.seq ?? 0}
                  show={Boolean(multBurstFx) && isMultBurst}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* Astra Militarum (4+ / ★15) Artillery Barrage Columns Overlay */}
                {!isSpinning &&
                  spinFxStage !== 'idle' &&
                  lastResult?.astraArtilleryCols &&
                  lastResult.astraArtilleryCols.length > 0 && (
                    <AstraArtilleryOverlay
                      cols={lastResult.astraArtilleryCols}
                      activeStrike={isAstraArtillery}
                      locksBroken={lastResult.astraLocksBroken}
                      brokenLockCells={lastResult.astraBrokenLockCells}
                      seq={spinResultSeqRef.current}
                      fastMode={fastMode}
                      isTurboMode={isTurboMode}
                    />
                  )}

                {/* Ultramarines (4+) Oath of Moment Ω Row Overlay */}
                {!isSpinning &&
                  (spinFxStage !== 'idle' || Boolean(activeTimelineStep)) &&
                  lastResult?.ultraOathRow !== undefined && (
                    <UltramarinesOathOverlay
                      row={lastResult.ultraOathRow}
                      isStamping={isUltraOathStamp}
                      isRerolling={isUltraOathReroll}
                      seq={spinResultSeqRef.current}
                      fastMode={fastMode}
                      isTurboMode={isTurboMode}
                    />
                  )}

                {/* Triều Đại Necron (4+) Post-Pattern Emerald Gauss Laser Sweep */}
                {isNecronGauss &&
                  lastResult &&
                  (lastResult.necronLaserPayout ?? 0) > 0 && (
                    <NecronGaussOverlay
                      emptyRows={lastResult.necronEmptyRows ?? []}
                      emptyCols={lastResult.necronEmptyCols ?? []}
                      destroyedCells={lastResult.necronDestroyedCells ?? []}
                      payout={lastResult.necronLaserPayout ?? 0}
                      seq={spinResultSeqRef.current}
                      fastMode={fastMode}
                      isTurboMode={isTurboMode}
                    />
                  )}

                {/* Adeptus Custodes (4+) Post-Pattern Pure Relic Golden Radiance */}
                {isCustodesRadiance &&
                  lastResult?.custodesRadianceTriggered &&
                  (lastResult.custodesRadianceBonus ?? 0) > 0 && (
                    <CustodesRadianceOverlay
                      cells={lastResult.custodesRadianceCells ?? []}
                      bonus={lastResult.custodesRadianceBonus ?? 0}
                      rate={lastResult.custodesRadianceRate ?? 0.35}
                      seq={spinResultSeqRef.current}
                      fastMode={fastMode}
                      isTurboMode={isTurboMode}
                    />
                  )}

                {/* 3 Chaos Stars (Ngôi Sao Hỗn Mang) Warp Appearance & Lethal HP-Drain Overlay */}
                {!isSpinning && (
                  <ChaosStarStrikeOverlay
                    stage={spinFxStage}
                    triggered666={Boolean(lastResult?.triggered666)}
                    isSafe={isSafe666}
                    damage={lastResult?.sixHpDamage ?? 0}
                    seq={spinResultSeqRef.current}
                    fastMode={fastMode}
                    isTurboMode={isTurboMode}
                  />
                )}

                {/* 15-Cell Orbital Exterminatus Beam */}
                <ExterminatusBeamOverlay
                  active={exterminatusBeamFx.active}
                  seq={exterminatusBeamFx.seq}
                  isOmega={exterminatusBeamFx.isOmega}
                  fastMode={fastMode}
                  isTurboMode={isTurboMode}
                />

                {/* 60fps Canvas 2D Pixel Particles (Bespoke Deity Hearts/Leaves/Ingots + Scoring Coins) */}
                <SpinFxCanvas burst={fxBurst} />
              </div>
            </div>
          </div>

          {/* Boss Attack / Interference Strike Overlay (viewport stage coordinates) */}
          <BossAttackFxOverlay
            fx={bossAttackFx}
            fastMode={fastMode}
            isTurboMode={isTurboMode}
          />

          {/* ── Bottom-Left Vox-Slate Pattern VFX Corner + Live Formula Bar ── */}
          <div
            className={`mt-1.5 shrink-0 min-h-[44px] flex flex-col justify-center rounded-lg px-3 py-1 border ${
              isBeastSkill && beastSkillFx
                ? 'border-amber-300/75 bg-gradient-to-r from-[#1D140E] via-[#17110C] to-[#1D140E]'
                : is666Strike
                  ? isSafe666
                    ? 'border-emerald-400/60 bg-emerald-950/45'
                    : 'border-rose-500/70 bg-rose-950/55'
                  : activeMatch
                    ? activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                      ? 'border-amber-400/70 bg-amber-950/30'
                      : 'border-amber-400/60 bg-[#1B130A]'
                    : 'border-amber-500/25 bg-[#0D0A08]'
            }`}
          >
            {isSpinning ? (
              <div className="flex items-center justify-between text-xs text-stone-300">
                <span>Đang vận hành Thánh Cơ 3×5...</span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {settledCols}/5 trục đã dừng
                </span>
              </div>
            ) : isMultBurst && activeTimelineStep ? (
              <div
                key={`act4-${activeTimelineStep.id}`}
                className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Zap className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-display font-bold text-amber-200 shrink-0">
                    {activeTimelineStep.statusLabel}
                  </span>
                  <span className="text-stone-100 truncate">
                    {activeTimelineStep.statusSubtext}
                  </span>
                </div>
                <span className="font-pixel text-[11px] text-amber-300 shrink-0">
                  +{formatMoney(activeTimelineStep.ledgerAfter ?? 0)} Φ
                </span>
              </div>
            ) : activeTimelineStep?.kind === 'khorne_lock_smash' ? (
              <div
                key={`act1-${activeTimelineStep.id}`}
                className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Flame className="h-4 w-4 shrink-0 text-rose-400" />
                  <span className="font-display font-bold text-rose-300 shrink-0">
                    {activeTimelineStep.statusLabel}
                  </span>
                  <span className="text-stone-200 truncate">
                    {activeTimelineStep.statusSubtext}
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-rose-300 shrink-0">
                  PHÁ XIỀNG!
                </span>
              </div>
            ) : isAstraArtillery &&
              lastResult?.astraArtilleryCols &&
              lastResult.astraArtilleryCols.length > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-display font-bold text-emerald-300 shrink-0">
                    Astra Militarum · Oanh Tạc Pháo Binh
                  </span>
                  <span className="text-stone-200 truncate">
                    Đạn pháo dội xuống Cột{' '}
                    {lastResult.astraArtilleryCols.map((c) => c + 1).join(' & ')}:{' '}
                    {(lastResult.astraLocksBroken ?? 0) > 0
                      ? `phá nát ${lastResult.astraLocksBroken} Ô Xiềng Xích Trùm & `
                      : ''}
                    ×1.5 giá trị mọi Quân Nhu trong 2 cột!
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-amber-300 shrink-0">
                  PHÁO BINH ×1.5!
                </span>
              </div>
            ) : isUltraOathStamp && lastResult?.ultraOathRow !== undefined ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-sky-300" />
                  <span className="font-display font-bold text-sky-300 shrink-0">
                    Ultramarines · Vòng Lam Ω
                  </span>
                  <span className="text-stone-200 truncate">
                    Đóng dấu ấn Vòng Lam lên Hàng {lastResult.ultraOathRow + 1}: miễn Xiềng Xích Trùm & ×1.35 đội hình đi qua!
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-amber-300 shrink-0">
                  ẤN VÒNG LAM Ω!
                </span>
              </div>
            ) : isUltraOathReroll && lastResult?.ultraOathRow !== undefined ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-sky-300" />
                  <span className="font-display font-bold text-sky-300 shrink-0">
                    Ultramarines · Vòng Lam Ω
                  </span>
                  <span className="text-stone-200 truncate">
                    Hàng {lastResult.ultraOathRow + 1} chưa tạo được đội hình — tự động Tái Quay miễn phí 1 lần!
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-sky-300 shrink-0">
                  OATH Ω RE-ROLL!
                </span>
              </div>
            ) : isNecronGauss && lastResult ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span className="font-display font-bold text-emerald-300 shrink-0">
                    Triều Đại Necron · Tia Gauss Hủy Diệt
                  </span>
                  <span className="text-stone-200 truncate">
                    Quét sạch {lastResult.necronDestroyedCells?.length ?? 0} biểu tượng ở các hàng/cột trống đội hình!
                  </span>
                </div>
                <span className="font-pixel text-xs text-emerald-300 shrink-0">
                  +{formatMoney(lastResult.necronLaserPayout ?? 0)} Φ
                </span>
              </div>
            ) : isCustodesRadiance && lastResult ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-yellow-300" />
                  <span className="font-display font-bold text-amber-200 shrink-0">
                    Adeptus Custodes · Thánh Vật Thuần Khiết
                  </span>
                  <span className="text-stone-200 truncate">
                    Toàn bộ đội hình đều là Thánh Vật — tỏa sáng hoàng kim (+{Math.round((lastResult.custodesRadianceRate ?? 0.35) * 100)}%)!
                  </span>
                </div>
                <span className="font-pixel text-xs text-yellow-300 shrink-0">
                  +{formatMoney(lastResult.custodesRadianceBonus ?? 0)} Φ
                </span>
              </div>
            ) : isBeastEating && lastResult?.beastEvent ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-lime-300" />
                  <span className="font-display font-bold text-lime-200 shrink-0">
                    {lastResult.beastEvent.beastDisplayName}
                  </span>
                  <span className="text-stone-200 truncate">
                    Đang hấp thụ {lastResult.beastEvent.eatenCount} biểu tượng lẻ (+{lastResult.beastEvent.xpGained} XP · +{formatMoney(lastResult.beastEvent.coinsSpit)} Φ) trước khi tính điểm...
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-lime-300 shrink-0">
                  CHIẾN HỒN HẤP THỤ...
                </span>
              </div>
            ) : isBeastSkill && beastSkillFx ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles
                    className="h-4 w-4 shrink-0"
                    style={{ color: beastSkillFx.accentHex }}
                  />
                  <span
                    className="font-display font-bold shrink-0"
                    style={{ color: beastSkillFx.accentHex }}
                  >
                    {beastSkillFx.beastName} · {beastSkillFx.headline}
                  </span>
                  <span className="text-stone-200 truncate">{beastSkillFx.subline}</span>
                </div>
                <span
                  className="font-pixel text-[10px] shrink-0"
                  style={{ color: beastSkillFx.accentHex }}
                >
                  KỸ NĂNG CHIẾN HỒN!
                </span>
              </div>
            ) : isChaosFxActive && chaosFx ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-display font-bold text-amber-200 shrink-0">
                    {chaosFx.kind === 'khorne_laugh'
                      ? 'Khorne · HA! HA! HA!'
                      : chaosFx.kind === 'khorne_axe_slam'
                        ? 'Khorne · Rìu Đầu Lâu Đỏ'
                        : chaosFx.kind === 'nurgle_sevenfold'
                          ? 'Nurgle · Thất Trùng Dịch Hạch'
                          : chaosFx.kind === 'nurgle_spread'
                            ? 'Nurgle · Bào Tử Lây Lan'
                            : chaosFx.kind === 'slaanesh_perfection'
                              ? 'Slaanesh · Hoàn Mỹ'
                              : chaosFx.kind === 'slaanesh_encore'
                                ? 'Slaanesh · Dư Âm Sóng Âm'
                                : chaosFx.kind === 'tzeentch_flux'
                                  ? 'Tzeentch · Biến Động Warp'
                                  : chaosFx.kind === 'tzeentch_rearrange'
                                    ? 'Tzeentch · Hoán Đổi Warp'
                                    : 'Chaos Undivided · Ấn Vạn Năng'}
                  </span>
                  <span className="text-stone-200 truncate">
                    {chaosFx.kind === 'khorne_laugh'
                      ? `Rút -10% Φ${(chaosFx.coinDrain ?? 0) > 0 ? ` (-${formatMoney(chaosFx.coinDrain!)})` : ''} · +1 lượt quay miễn phí!`
                      : chaosFx.kind === 'khorne_axe_slam'
                        ? `${(chaosFx.hpLost ?? 0) > 0 ? `-${chaosFx.hpLost} Sinh Lực · ` : ''}Đập nát bàn → Jackpot Đầu Lâu Đỏ (${chaosFx.redSkullValue ?? 6} Throne/ô)!`
                        : chaosFx.kind === 'nurgle_sevenfold'
                          ? `≥7 ô dịch kích hoạt · ×${(chaosFx.multiplier ?? 1.55).toFixed(2)} thưởng!`
                          : chaosFx.kind === 'nurgle_spread'
                            ? `Lây nhiễm ${chaosFx.cells?.length ?? 0} ô dịch hạch mới.`
                            : chaosFx.kind === 'slaanesh_perfection'
                              ? `Đỉnh cao Hưng Phấn · ×${(chaosFx.multiplier ?? 1.30).toFixed(2)} thưởng!`
                              : chaosFx.kind === 'slaanesh_encore'
                                ? `Vang vọng thêm ${chaosFx.count ?? 1} đội hình.`
                                : chaosFx.kind === 'tzeentch_flux'
                                  ? `Nâng cấp +1 bậc cho ${chaosFx.fluxLinks?.length ?? 0} ô · +10% thưởng lượt.`
                                  : chaosFx.kind === 'tzeentch_rearrange'
                                    ? 'Ma trận tái sắp xếp tối ưu đội hình.'
                                    : '3 Ngôi Sao giữa hóa biểu tượng vạn năng!'}
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-amber-300 shrink-0">
                  HỖN MANG!
                </span>
              </div>
            ) : isKnightColossusDrop && knightColossusBlock ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-display font-bold text-amber-200 shrink-0">
                    {knightColossusBlock.isCanisRex
                      ? 'Canis Rex · Kỵ Sĩ Giáng Lâm'
                      : 'Kỵ Sĩ Đế Chế · Ô Khổng Lồ 2×2'}
                  </span>
                  <span className="text-stone-200 truncate">
                    Đặt khối 2×2 {SYMBOLS[knightColossusBlock.symbolId]?.shortName ?? knightColossusBlock.symbolId} (+
                    {Math.round(knightColossusBlock.bonusMult * 100)}% Cộng Hưởng Titan)
                    {knightColossusBlock.brokenLockCells.length > 0
                      ? ` · Phá ${knightColossusBlock.brokenLockCells.length} Xiềng`
                      : ''}
                    {knightColossusBlock.crushedSixCells.length > 0
                      ? ` · Nghiền ${knightColossusBlock.crushedSixCells.length} Ngôi Sao`
                      : ''}
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-amber-300 shrink-0">
                  TITAN 2×2!
                </span>
              </div>
            ) : isOrksSpinFx && orksFx ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles
                    className={`h-4 w-4 shrink-0 ${
                      orksFx.kind === 'misfire' ? 'text-orange-400' : 'text-yellow-300'
                    }`}
                  />
                  <span
                    className={`font-display font-bold shrink-0 ${
                      orksFx.kind === 'misfire' ? 'text-orange-300' : 'text-lime-200'
                    }`}
                  >
                    {orksFx.kind === 'misfire'
                      ? 'Orks · KẸT NÒNG!'
                      : orksFx.isWaaaghActive
                        ? 'Orks · BÃO WAAAGH! ×2 DAKKA'
                        : 'Orks · Xả Đạn DAKKA'}
                  </span>
                  <span className="text-stone-200 truncate">
                    {orksFx.kind === 'misfire'
                      ? 'Nòng súng bốc khói nổ ngược (-25% thưởng lượt này, bù +1 WAAAGH! khi có thưởng)...'
                      : `Nã ${orksFx.shots?.length ?? 0} phát đạn khắp bảng${
                          (orksFx.locksBroken ?? 0) > 0
                            ? ` · bắn vỡ ${orksFx.locksBroken} Khóa Trùm!`
                            : ' để găm dấu DAKKA!'
                        }`}
                  </span>
                </div>
                <span
                  className={`font-pixel text-[10px] shrink-0 ${
                    orksFx.kind === 'misfire' ? 'text-orange-300' : 'text-yellow-300'
                  }`}
                >
                  {orksFx.kind === 'misfire' ? 'KẸT NÒNG!' : 'DAKKA!'}
                </span>
              </div>
            ) : isTyranidsCloning && tyranidsCloneFx ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-lime-300" />
                  <span className="font-display font-bold text-fuchsia-200 shrink-0">
                    Tyranids · Nhân Bản Bầy Đàn
                  </span>
                  <span className="text-stone-200 truncate">
                    {tyranidsCloneFx.phase === 'charge'
                      ? `Tua sinh học đang dẫn truyền gen sang ${tyranidsCloneFx.links.length} ô yếu nhất...`
                      : `Nở kén hoàn tất: ${tyranidsCloneFx.links.length} ô hóa ${
                          SYMBOLS[tyranidsCloneFx.targetSymbol]?.shortName ??
                          tyranidsCloneFx.targetSymbol
                        } trước khi tính đội hình!`}
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-lime-300 shrink-0">
                  {tyranidsCloneFx.phase === 'charge' ? 'DẪN TRUYỀN GEN...' : 'NỞ KÉN!'}
                </span>
              </div>
            ) : isTransforming && lastResult ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-display font-bold text-amber-200 shrink-0">
                    {activeDeityEffects.length > 0
                      ? activeDeityEffects[0].powerName
                      : 'Xúc Xắc Biến Ảo'}
                  </span>
                  <span className="text-stone-200 truncate">
                    {activeDeityEffects.length > 0
                      ? activeDeityEffects[0].summary
                      : lastResult.doomsdayDiceRolls &&
                          lastResult.doomsdayTargetSymbol
                        ? `Tung [${lastResult.doomsdayDiceRolls.join('+')}] → đổi ${
                            lastResult.doomsdayConvertedCells?.length ?? 0
                          } ô thành ${SYMBOLS[lastResult.doomsdayTargetSymbol].shortName}.`
                        : 'Đang cải biến ma trận Thánh Cơ...'}
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-amber-300 shrink-0">
                  BIẾN ĐỔI Ô...
                </span>
              </div>
            ) : is666Strike ? (
              <div
                key={`six-bar-${spinFxStage}`}
                className="flex flex-wrap items-center justify-between gap-2.5 text-xs animate-payout-punch"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniPatternMatrix
                    cells={summaryPatternCells}
                    tone={
                      spinFxStage === 'six_reverse' ||
                      (spinFxStage !== 'six_appear' &&
                        spinFxStage !== 'six_coin' &&
                        spinFxStage !== 'six_damage' &&
                        isSafe666)
                        ? 'cyan'
                        : 'crimson'
                    }
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Flame
                        className={`h-3.5 w-3.5 shrink-0 ${
                          spinFxStage === 'six_reverse' || isSafe666
                            ? 'text-emerald-300'
                            : 'text-rose-400'
                        }`}
                      />
                      <span
                        className={`font-pixel text-[11px] tracking-wider ${
                          spinFxStage === 'six_reverse' ||
                          (spinFxStage !== 'six_appear' && isSafe666)
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {spinFxStage === 'six_appear'
                          ? '3 NGÔI SAO'
                          : spinFxStage === 'six_reverse'
                            ? 'THANH TẨY'
                            : spinFxStage === 'six_coin'
                              ? (lastResult?.sixSixSixCoinDelta ?? 0) >= 0
                                ? 'THƯỞNG SAO'
                                : 'PHẠT SAO'
                              : spinFxStage === 'six_damage'
                                ? 'TRỪNG PHẠT'
                                : isMortarion666 && !lastResult?.reversed666
                                  ? 'MIỄN 3 SAO'
                                  : lastResult?.reversed666
                                    ? 'THANH TẨY'
                                    : '3 NGÔI SAO'}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] font-bold truncate ${
                        spinFxStage === 'six_reverse' ||
                        (spinFxStage !== 'six_appear' && isSafe666)
                          ? 'text-emerald-300'
                          : 'text-rose-200'
                      }`}
                    >
                      {spinFxStage === 'six_appear'
                        ? 'Ba Ngôi Sao thẳng hàng ở trung tâm ma trận!'
                        : spinFxStage === 'six_reverse'
                          ? `Thanh tẩy 3 Ngôi Sao dị giáo${
                              (lastResult?.sixBonusTickets ?? 0) > 0
                                ? ` · +${lastResult!.sixBonusTickets} Lệnh Ấn`
                                : ''
                            }`
                          : spinFxStage === 'six_coin'
                            ? (lastResult?.sixSixSixCoinDelta ?? 0) >= 0
                              ? `Thưởng thanh tẩy: +${formatMoney(Math.max(0, lastResult?.sixSixSixCoinDelta ?? 0))} Φ`
                              : `Tịch thu đợt quay: -${formatMoney(Math.abs(lastResult?.sixSixSixCoinDelta ?? 0))} Φ (${Math.round((lastResult?.sixLossPercent ?? 1) * 100)}%)`
                            : spinFxStage === 'six_damage'
                              ? `Trừng phạt dị giáo: -${lastResult?.sixHpDamage ?? 0} sát thương lên Giáp/Sinh Lực`
                              : isMortarion666 && !lastResult?.reversed666
                                ? `MORTARION MIỄN 3 NGÔI SAO · Miễn sát thương & nổ 3 Ô Dịch Hạch Tầng 7 · +${formatMoney(
                                    lastResult?.nurgleMortarion666Burst ?? 0,
                                  )} Φ`
                                : lastResult?.reversed666
                                  ? `THANH TẨY 3 NGÔI SAO · ${
                                      (lastResult.sixHpDamage ?? 0) > 0
                                        ? `Mất -${lastResult.sixHpDamage} Sinh Lực (đã giảm)`
                                        : `Miễn -${stats.sixSixSixHpDamage} Sinh Lực`
                                    } · +${formatMoney(
                                      Math.max(0, lastResult.sixSixSixCoinDelta ?? 0),
                                    )} Φ`
                                  : lastResult &&
                                      (lastResult.sixLossPercent === 0 ||
                                        (lastResult.sixSixSixCoinDelta ?? 0) === 0)
                                    ? `Mất -${lastResult.sixHpDamage || stats.sixSixSixHpDamage} Sinh Lực (Không mất Throne trong đợt này)`
                                    : `Mất -${lastResult?.sixHpDamage || stats.sixSixSixHpDamage} Sinh Lực & -${formatMoney(
                                        Math.abs(lastResult?.sixSixSixCoinDelta ?? 0),
                                      )} Φ (${Math.round(
                                        (lastResult?.sixLossPercent ?? 1) * 100,
                                      )}% Throne đợt)`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {spinFxStage === 'six_damage' && (lastResult?.sixHpDamage ?? 0) > 0 && (
                    <span className="rounded border border-rose-400/60 bg-rose-900/70 px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-rose-100">
                      -{lastResult!.sixHpDamage} Sinh Lực
                    </span>
                  )}
                  {spinFxStage === 'six_reverse' && (lastResult?.sixBonusTickets ?? 0) > 0 && (
                    <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                      +{lastResult!.sixBonusTickets} Ấn
                    </span>
                  )}
                  {spinFxStage === 'six_coin' && (lastResult?.sixSixSixCoinDelta ?? 0) !== 0 && (
                    <span
                      className={`font-mono-num font-bold shrink-0 ${
                        (lastResult?.sixSixSixCoinDelta ?? 0) > 0
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {(lastResult?.sixSixSixCoinDelta ?? 0) > 0 ? '+' : '-'}
                      {formatMoney(Math.abs(lastResult?.sixSixSixCoinDelta ?? 0))} Φ
                    </span>
                  )}
                  {!isSixSequence && (!isSafe666 || (lastResult?.sixHpDamage ?? 0) > 0) && (
                    <span className="rounded border border-rose-400/60 bg-rose-900/70 px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-rose-100">
                      -{isSafe666 ? lastResult?.sixHpDamage : (lastResult?.sixHpDamage || stats.sixSixSixHpDamage)} SL
                    </span>
                  )}
                  {!isSixSequence && isMortarion666 && !lastResult?.reversed666 && (
                    <span className="rounded border border-emerald-400/60 bg-emerald-900/65 px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-emerald-200">
                      +{formatMoney(lastResult?.nurgleMortarion666Burst ?? 0)} Φ
                    </span>
                  )}
                  {!isSixSequence && lastResult?.reversed666 && lastResult.sixBonusTickets > 0 && (
                    <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                      +{lastResult.sixBonusTickets} Ấn
                    </span>
                  )}
                </div>
              </div>
            ) : activeMatch ? (
              <div
                key={`corner-vfx-${scoringResetKeyRef.current}-${highlightedMatchIndex}-${activeMatch.patternId}-${activeMatch.symbolId}`}
                className="flex flex-wrap items-center justify-between gap-2.5 animate-payout-punch"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniPatternMatrix
                    cells={activeMatch.cells}
                    tone={
                      activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                        ? 'jackpot'
                        : 'cyan'
                    }
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`font-pixel text-[11px] tracking-wider ${
                          activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                            ? 'text-amber-300'
                            : 'text-amber-200'
                        }`}
                      >
                        {activeMatch.jackpotRankLabel ||
                          (activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                            ? 'EXTERMINATUS'
                            : activeMatch.patternCode)}
                      </span>
                      {activeMatch.isSonicEncore && (
                        <span className="rounded bg-pink-500/35 border border-pink-300/75 px-1.5 py-0.5 font-pixel text-[9px] text-pink-100 shadow-[0_0_10px_rgba(236,72,153,0.65)]">
                          SÓNG ÂM
                        </span>
                      )}
                      {highlightedMatchIndex > 0 && !activeMatch.isJackpotBonus && !activeMatch.isSonicEncore && (
                        <span className="rounded bg-fuchsia-500/25 border border-fuchsia-400/50 px-1.5 py-0.5 font-pixel text-[9px] text-fuchsia-200">
                          AGAIN
                        </span>
                      )}
                      <span className="text-xs font-bold text-amber-100 truncate">
                        {activeMatch.patternName}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        ({SYMBOLS[activeMatch.symbolId].shortName})
                      </span>
                    </div>
                    {!activeMatch.isJackpotBonus && (
                      <div className="font-mono-num text-[11px] text-amber-200/85 truncate">
                        {activeMatch.symbolValue} × {activeMatch.symbolMult} ×{' '}
                        {activeMatch.patternValue} × {activeMatch.patternMult}
                        {stats.finalPayoutMultiplier > 1.001 &&
                          ` × ${stats.finalPayoutMultiplier.toFixed(2)}`}
                        {lastResult &&
                          lastResult.ambushBurstMultiplier > 1.001 &&
                          ` × ${lastResult.ambushBurstMultiplier.toFixed(2)}`}
                        {lastResult?.fortuneMultiplier !== undefined &&
                          ` × ${lastResult.fortuneMultiplier.toFixed(2)} (Phúc)`}
                        {activeMatch.patternId === 'jackpot' &&
                          stats.doomsdayJackpotBonus > 0 &&
                          ` × ${(1 + stats.doomsdayJackpotBonus).toFixed(2)} (Biến Ảo)`}
                      </div>
                    )}
                  </div>
                </div>

                <span className="font-pixel text-sm text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.45)] shrink-0">
                  +{formatMoney(activeMatch.payout)} Φ
                </span>
              </div>
            ) : isScoringOrSettled &&
              lastResult &&
              (lastResult.matches.length > 0 ||
                lastResult.sixBonusPayout > 0 ||
                (lastResult.necronLaserPayout ?? 0) > 0) ? (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {summaryPatternCells.length > 0 && (
                    <MiniPatternMatrix
                      cells={summaryPatternCells}
                      tone={lastResult.jackpotTriggered ? 'jackpot' : 'amber'}
                      size="md"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-200 min-w-0">
                    <span className="font-semibold text-amber-300">
                      {lastResult.matches.length > 0
                        ? `Trúng ${lastResult.matches.length} đội hình:`
                        : (lastResult.necronLaserPayout ?? 0) > 0
                          ? 'Tia Gauss Necron:'
                          : 'Thưởng Ngôi Sao:'}
                    </span>
                    <span className="text-stone-300 truncate">
                      {lastResult.matches
                        .slice(0, 4)
                        .map((m) => m.patternName)
                        .join(' · ')}
                      {lastResult.matches.length > 4
                        ? ` +${lastResult.matches.length - 4}`
                        : ''}
                      {lastResult.sixBonusPayout > 0 &&
                        ` · +${formatMoney(lastResult.sixBonusPayout)} Φ từ ${lastResult.sixCount} Ngôi Sao`}
                      {(lastResult.necronLaserPayout ?? 0) > 0 &&
                        ` · Gauss +${formatMoney(lastResult.necronLaserPayout!)} Φ`}
                      {(lastResult.custodesRadianceBonus ?? 0) > 0 &&
                        ` · Thánh Vật +${formatMoney(lastResult.custodesRadianceBonus!)} Φ`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 font-mono-num text-xs sm:text-sm shrink-0">
                  <span className="font-bold text-emerald-300">
                    +{formatMoney(lastResult.netPayout)} Φ
                  </span>
                  {lastResult.fortuneMultiplier !== undefined && (
                    <span
                      className={`text-xs font-bold ${
                        lastResult.fortuneMultiplier >= 1
                          ? 'text-fuchsia-300'
                          : 'text-stone-400'
                      }`}
                    >
                      {lastResult.fortuneMultiplier >= 1 ? 'Chí Mạng' : 'Lệch Quỹ'} ×
                      {lastResult.fortuneMultiplier.toFixed(2)}
                    </span>
                  )}
                  {lastResult.taxDeducted > 0 && (
                    <span className="text-xs text-rose-400">
                      (-{formatMoney(lastResult.taxDeducted)} thuế)
                    </span>
                  )}
                  {lastResult.ambushBurstMultiplier > 1 && (
                    <span className="text-xs font-bold text-blue-300">
                      Phục Kích ×{lastResult.ambushBurstMultiplier.toFixed(2)}
                    </span>
                  )}
                  {(lastResult.necronLaserPayout ?? 0) > 0 && (
                    <span className="text-xs font-bold text-emerald-300">
                      Gauss +{formatMoney(lastResult.necronLaserPayout!)}
                    </span>
                  )}
                  {(lastResult.custodesRadianceBonus ?? 0) > 0 && (
                    <span className="text-xs font-bold text-yellow-300">
                      Thuần Khiết +{formatMoney(lastResult.custodesRadianceBonus!)}
                    </span>
                  )}
                  {lastResult.tributePointsGained > 0 && (
                    <span className="text-xs text-amber-300">
                      +{lastResult.tributePointsGained} Cống Phẩm
                    </span>
                  )}
                  {lastResult.blackCoinsGained > 0 && (
                    <span className="text-xs text-orange-300">
                      +{lastResult.blackCoinsGained} Lệnh Đen
                    </span>
                  )}
                  {lastResult.doomsdayDiceRolls && lastResult.doomsdayDiceRolls.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300">
                      <PixelDiceIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        [{lastResult.doomsdayDiceRolls.join('+')}] →{' '}
                        {lastResult.doomsdayConvertedCells?.length ?? 0} ô{' '}
                        {lastResult.doomsdayTargetSymbol
                          ? SYMBOLS[lastResult.doomsdayTargetSymbol].shortName
                          : ''}
                      </span>
                    </span>
                  )}
                  {lastResult.bonusTickets > 0 && (
                    <span className="text-xs font-bold text-emerald-300">
                      +{lastResult.bonusTickets} Ấn
                    </span>
                  )}
                  {(lastResult.orksDakkaShotsFired ?? 0) > 0 && (
                    <span className="text-xs font-bold text-lime-300">
                      {lastResult.orksWaaaghActive ? 'WAAAGH! ' : ''}DAKKA ×{lastResult.orksDakkaShotsFired}
                      {(lastResult.orksLocksBroken ?? 0) > 0 ? ` (Phá ${lastResult.orksLocksBroken} khóa)` : ''}
                    </span>
                  )}
                  {lastResult.orksMisfireTriggered && (
                    <span className="text-xs font-bold text-amber-300">
                      Kẹt Nòng (-25% thưởng)
                    </span>
                  )}
                  {(lastResult.tyranidsBiomassGained ?? 0) > 0 && (
                    <span className="text-xs font-bold text-fuchsia-300">
                      +{lastResult.tyranidsBiomassGained} Sinh Khối
                    </span>
                  )}
                  {(lastResult.tyranidsClonedCells?.length ?? 0) > 0 && (
                    <span className="text-xs font-bold text-fuchsia-200">
                      Nhân Bản {lastResult.tyranidsClonedCells!.length} ô
                    </span>
                  )}
                  {lastResult.colossusBlock && (
                    <span className="text-xs font-bold text-amber-300">
                      ⚔ 2×2 {SYMBOLS[lastResult.colossusBlock.symbolId]?.shortName ?? lastResult.colossusBlock.symbolId} (+
                      {Math.round(lastResult.colossusBlock.bonusMult * 100)}%)
                      {lastResult.colossusBlock.brokenLockCells.length > 0
                        ? ` · Phá ${lastResult.colossusBlock.brokenLockCells.length} Xiềng`
                        : ''}
                      {lastResult.colossusBlock.crushedSixCells.length > 0
                        ? ` · Nghiền ${lastResult.colossusBlock.crushedSixCells.length} Sao`
                        : ''}
                    </span>
                  )}
                  {lastResult.khorneAxeTriggered && (
                    <span className="text-xs font-bold text-red-400">
                      Rìu Khorne · Đầu Lâu Đỏ ({lastResult.khorneRedSkullValue ?? stats.khorneRedSkullBaseValue} Φ/ô)
                    </span>
                  )}
                  {lastResult.khorneLaughTriggered && (
                    <span className="text-xs font-bold text-amber-300">
                      Khorne Cười (-10% Φ · +1 Lượt)
                    </span>
                  )}
                  {(lastResult.nurgleSevenFoldMult ?? 1) > 1 && (
                    <span className="text-xs font-bold text-lime-300">
                      Nurgle ×{(lastResult.nurgleSevenFoldMult ?? 1).toFixed(2)}
                    </span>
                  )}
                  {(lastResult.slaaneshPerfectionMult ?? 1) > 1 && (
                    <span className="text-xs font-bold text-pink-300">
                      Hoàn Mỹ ×{(lastResult.slaaneshPerfectionMult ?? 1).toFixed(2)}
                    </span>
                  )}
                  {(lastResult.slaaneshEncoreCount ?? 0) > 0 && (
                    <span className="text-xs font-bold text-pink-200">
                      Sóng Âm ×{lastResult.slaaneshEncoreCount}
                    </span>
                  )}
                </div>
              </div>
            ) : recentToast ? (
              <div className="text-xs text-amber-300">{recentToast}</div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span>Kéo cần bên phải hoặc chọn đợt</span>
                  <kbd className="rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-amber-200">
                    3
                  </kbd>
                  <span>/</span>
                  <kbd className="rounded border border-amber-400/40 bg-amber-950/50 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-amber-200">
                    7
                  </kbd>
                  <span>để khai hỏa</span>
                </span>
                {isScoringOrSettled && lastResult && lastResult.matches.length === 0 && (
                  <span className="text-stone-300">
                    {lastResult.ambushFreeSpinRefunded
                      ? 'Trượt · Raven Guard hoàn +1 lượt quay.'
                      : lastResult.sixCount > 0
                        ? `Xuất hiện ${lastResult.sixCount} Ngôi Sao ở giữa`
                        : 'Không khớp đội hình nào'}
                    {lastResult.tributePointsGained > 0 &&
                      ` · +${lastResult.tributePointsGained} CP`}
                    {(lastResult.orksScrapCoins ?? 0) > 0 &&
                      ` · +${formatMoney(lastResult.orksScrapCoins!)} Φ Phế Liệu`}
                    {(lastResult.orksWaaaghGained ?? 0) > 0 &&
                      ` · +${lastResult.orksWaaaghGained} WAAAGH!`}
                    {(lastResult.tyranidsBiomassGained ?? 0) > 0 &&
                      ` · +${lastResult.tyranidsBiomassGained} Sinh Khối`}
                    {lastResult.doomsdayDiceRolls &&
                      lastResult.doomsdayDiceRolls.length > 0 &&
                      ` · Xúc Xắc [${lastResult.doomsdayDiceRolls.join('+')}] đổi ${lastResult.doomsdayConvertedCells?.length ?? 0} ô ${
                        lastResult.doomsdayTargetSymbol
                          ? SYMBOLS[lastResult.doomsdayTargetSymbol].shortName
                          : ''
                      }`}
                  </span>
                )}
              </div>
            )}

            {/* Post-spin Beast Skill / Evolution Notice Strip (never swallowed by winning match text) */}
            {activeSpinNotice &&
              isScoringOrSettled &&
              lastResult &&
              (lastResult.matches.length > 0 || lastResult.sixBonusPayout > 0) && (
                <div className="mt-1 pt-1 border-t border-lime-400/20 flex items-center gap-1.5 text-[11px] text-lime-200 animate-payout-punch">
                  <Sparkles className="h-3 w-3 shrink-0 text-lime-300" />
                  <span className="truncate font-semibold">{activeSpinNotice.text}</span>
                </div>
              )}

            {/* Compact Active Deity Trigger Strip */}
            {activeDeityEffects.length > 0 && (
              <div className="mt-1 pt-1 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                {activeDeityEffects.slice(0, 3).map((eff, i) => (
                  <span key={`${eff.traitId}-${i}`} className="inline-flex items-center gap-1 min-w-0">
                    <Sparkles
                      className="h-3 w-3 shrink-0"
                      style={{ color: eff.accentHex }}
                    />
                    <strong style={{ color: eff.accentHex }} className="shrink-0">
                      {eff.deityName}:
                    </strong>
                    <span className="text-stone-200 truncate">{eff.summary}</span>
                  </span>
                ))}
                {activeDeityEffects.length > 3 && (
                  <span className="text-[10px] font-mono-num text-amber-300">
                    +{activeDeityEffects.length - 3} Nguyên Thể khác
                  </span>
                )}
              </div>
            )}
          </div>

          {/* ── 3D SLOPED FRONT CONTROL DECK (RED + [3] + [7] + SPIN/PAYOFF) ── */}
          <div className="slot-3d-deck frame-forge-deck relative z-[10] mt-2 shrink-0 px-3 py-2">
            <ControlDeckFrame />
            <div className="relative z-[3] flex flex-wrap items-center justify-between gap-3">
              {/* Physical 3D Red Dome Button with Floating Hologram Above */}
              <HologramAnchor
                placement="top"
                tone="crimson"
                widthClass="w-72"
                content={redButtonHologram}
              >
                <button
                  type="button"
                  data-red-button
                  onClick={onPressRedButton}
                  disabled={!redButtonEnabled}
                  style={{ '--key-edge': redButtonEnabled ? '#7F1D1D' : '#292018' } as React.CSSProperties}
                  className={`relative arcade-key-3d group flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left whitespace-nowrap shrink-0 ${
                    redButtonEnabled
                      ? deathwatchWarnings?.warnRedButton
                        ? 'border-rose-400 bg-gradient-to-b from-red-600 via-red-700 to-rose-950 text-white ring-2 ring-rose-500/75 shadow-[0_0_20px_rgba(244,63,94,0.6)] hover:brightness-110 cursor-pointer'
                        : 'border-rose-300/70 bg-gradient-to-b from-red-600 via-red-700 to-rose-900 text-white shadow-[0_0_20px_rgba(220,38,38,0.45)] hover:brightness-110 cursor-pointer'
                      : 'border-stone-700 bg-[#17120E] text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {deathwatchWarnings?.warnRedButton && (
                    <span
                      title={deathwatchWarnings.warnRedButton}
                      className="pointer-events-none absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full border border-rose-200 bg-rose-600 font-mono-num text-[10px] font-black text-white shadow"
                    >
                      !
                    </span>
                  )}
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                      redButtonEnabled
                        ? 'border-amber-200/80 bg-red-400/25 shadow-[inset_0_2px_6px_rgba(255,255,255,0.4)]'
                        : 'border-stone-700 bg-black/30'
                    }`}
                  >
                    <Zap className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-display text-xs font-bold uppercase tracking-wide leading-tight">
                      Khai Hỏa (R)
                    </div>
                    <div className="font-mono-num text-[10px] opacity-85">
                      {stats.redButtonSealed
                        ? 'Phong ấn'
                        : redButtonTotalCount === 0
                          ? '0 Tích'
                          : redButtonUsedThisRound
                            ? 'Đã dùng'
                            : `${redButtonReadyCount}/${redButtonTotalCount} sẵn`}
                    </div>
                  </div>
                </button>
              </HologramAnchor>

              {/* Universal Tactical 6-6-6 Counterplay from Campaign 10+ */}
              {deadlineConfig.deadline >= 10 && onBuyEmergencySixWard && (
                <HologramAnchor
                  placement="top"
                  tone={sixShieldActive ? 'emerald' : 'amber'}
                  widthClass="w-72"
                  content={
                    <div className="space-y-1.5 text-xs">
                      <div className="font-display font-bold text-amber-200 flex items-center justify-between">
                        <span>Lá Chắn Thanh Tẩy · Khắc 3 Ngôi Sao</span>
                        <span className="font-mono-num text-emerald-300">6 Lệnh Ấn</span>
                      </div>
                      <p className="text-[11px] text-stone-200 leading-relaxed">
                        Nghi thức khẩn cấp có sẵn cho <strong>mọi binh chủng</strong> từ Chiến Dịch 10+.
                        Tiêu <strong>6 Lệnh Ấn</strong> để dựng Lá Chắn Thanh Tẩy chặn <strong>100% Ngôi Sao</strong> trong suốt Đợt hiện tại.
                      </p>
                      <div className="text-[10px] font-mono-num text-stone-400">
                        {sixShieldActive
                          ? 'Trạng thái: Đợt này đã được thanh tẩy 100% khỏi 3 Ngôi Sao.'
                          : !roundInProgress
                            ? 'Bắt đầu một Đợt để kích hoạt Lá Chắn Thanh Tẩy.'
                            : tickets < 6
                              ? `Cần thêm ${6 - tickets} Lệnh Ấn (hiện có ${tickets} Ấn).`
                              : 'Sẵn sàng kích hoạt ngay trong Đợt này.'}
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={onBuyEmergencySixWard}
                    disabled={sixShieldActive || !roundInProgress || isSpinBusy || tickets < 6}
                    style={{
                      '--key-edge': sixShieldActive
                        ? '#065F46'
                        : roundInProgress && !isSpinBusy && tickets >= 6
                          ? '#92400E'
                          : '#292018',
                    } as React.CSSProperties}
                    className={`arcade-key-3d flex items-center gap-2 rounded-xl border px-3 py-2 text-left whitespace-nowrap shrink-0 transition-all ${
                      sixShieldActive
                        ? 'border-emerald-300/75 bg-gradient-to-b from-emerald-600/35 to-emerald-950/75 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,0.3)] cursor-default'
                        : roundInProgress && !isSpinBusy && tickets >= 6
                          ? 'border-amber-300/75 bg-gradient-to-b from-amber-500/30 via-[#2B1F0E] to-[#1A1308] text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.28)] hover:border-amber-200 hover:brightness-110 cursor-pointer'
                          : 'border-stone-700/80 bg-[#17120E] text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <Shield
                      className={`h-4 w-4 shrink-0 ${
                        sixShieldActive
                          ? 'text-emerald-300 fill-emerald-400/30'
                          : roundInProgress && !isSpinBusy && tickets >= 6
                            ? 'text-amber-300'
                            : 'text-stone-600'
                      }`}
                    />
                    <div className="leading-tight">
                      <div className="font-display text-[11px] font-bold uppercase tracking-wide">
                        {sixShieldActive ? 'Chắn Sao' : 'Thanh Tẩy'}
                      </div>
                      <div className="font-mono-num text-[10px] opacity-90">
                        {sixShieldActive ? 'Đang bật' : '6 Ấn · 1 Đợt'}
                      </div>
                    </div>
                  </button>
                </HologramAnchor>
              )}

              {/* Physical 3D [3] and [7] Pack Buttons + Primary Spin/Debt Controls */}
              <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5">
                {/* Physical [3] Button — always mounted on the 3D deck with floating hologram above */}
                <HologramAnchor
                  placement="top"
                  tone="amber"
                  widthClass="w-68"
                  content={pack3Hologram}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (canStartPack && !isOutOfRounds && canAfford3) {
                        onStartRound(3);
                      }
                    }}
                    disabled={!canStartPack || isOutOfRounds || !canAfford3}
                    style={{
                      '--key-edge':
                        canStartPack && !isOutOfRounds && canAfford3
                          ? '#78350F'
                          : '#261E17',
                    } as React.CSSProperties}
                    className={`arcade-key-3d flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-all ${
                      canStartPack && !isOutOfRounds && canAfford3
                        ? `border-amber-400/85 bg-gradient-to-b from-amber-600/30 via-[#2B1F10] to-[#171109] text-amber-100 shadow-[0_0_18px_rgba(245,158,11,0.24)] hover:border-amber-200 hover:bg-amber-500/35 cursor-pointer ${
                            nudgePackButtons ? 'ring-2 ring-amber-300 scale-[1.04]' : ''
                          }`
                        : 'border-stone-700/70 bg-[#15110D] text-stone-500 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className="font-pixel text-2xl leading-none text-amber-200 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]">
                      3
                    </span>
                    <div className="text-left leading-tight">
                      <div className="font-mono-num text-[11px] font-bold text-emerald-300">
                        +2 Ấn
                      </div>
                      <div className="font-mono-num text-[10px] text-amber-200/90">
                        {formatMoney(displayCost3)} Φ
                      </div>
                    </div>
                  </button>
                </HologramAnchor>

                {/* Physical [7] Button — always mounted on the 3D deck with floating hologram above */}
                <HologramAnchor
                  placement="top"
                  tone="amber"
                  widthClass="w-68"
                  content={pack7Hologram}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (canStartPack && !isOutOfRounds && canAfford7) {
                        onStartRound(7);
                      }
                    }}
                    disabled={!canStartPack || isOutOfRounds || !canAfford7}
                    style={{
                      '--key-edge':
                        canStartPack && !isOutOfRounds && canAfford7
                          ? deathwatchWarnings?.warnPack7
                            ? '#9F1239'
                            : '#92400E'
                          : '#261E17',
                    } as React.CSSProperties}
                    className={`relative arcade-key-3d flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-all ${
                      canStartPack && !isOutOfRounds && canAfford7
                        ? deathwatchWarnings?.warnPack7
                          ? `border-rose-400 bg-gradient-to-b from-rose-900/60 via-[#2D1418] to-[#1A0D10] text-rose-100 ring-2 ring-rose-500/70 shadow-[0_0_18px_rgba(244,63,94,0.4)] hover:border-rose-300 cursor-pointer ${
                              nudgePackButtons ? 'scale-[1.04]' : ''
                            }`
                          : `border-amber-300/90 bg-gradient-to-b from-amber-500/35 via-[#30210D] to-[#1A1308] text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.28)] hover:border-amber-200 hover:bg-amber-500/40 cursor-pointer ${
                              nudgePackButtons ? 'ring-2 ring-amber-300 scale-[1.04]' : ''
                            }`
                        : 'border-stone-700/70 bg-[#15110D] text-stone-500 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {deathwatchWarnings?.warnPack7 && (
                      <span
                        title={deathwatchWarnings.warnPack7}
                        className="pointer-events-none absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full border border-rose-200 bg-rose-600 font-mono-num text-[10px] font-black text-white shadow"
                      >
                        !
                      </span>
                    )}
                    <span className="font-pixel text-2xl leading-none text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)]">
                      7
                    </span>
                    <div className="text-left leading-tight">
                      <div className="font-mono-num text-[11px] font-bold text-emerald-300">
                        +1 Ấn
                      </div>
                      <div className="font-mono-num text-[10px] text-amber-200/90">
                        {formatMoney(displayCost7)} Φ
                      </div>
                    </div>
                  </button>
                </HologramAnchor>

                {/* Primary Context Action Key (QUAY / LƯỢT QUAY THẬP LUÂN / CỐNG NẠP / QUÂN NHU / PHẠT) */}
                {roundInProgress ? (
                  armedTributeSpin ? (
                    <button
                      type="button"
                      onClick={onSpin}
                      disabled={!canSpinNow}
                      style={
                        {
                          '--key-edge': '#78350F',
                          borderColor: canSpinNow ? '#FEF08A' : armedTributeSpin.accentHex,
                          background: canSpinNow
                            ? `linear-gradient(135deg, #FEF08A 0%, ${armedTributeSpin.accentHex} 45%, #B45309 100%)`
                            : 'linear-gradient(135deg, #2B2012 0%, #1B1510 100%)',
                          boxShadow: canSpinNow
                            ? `0 0 32px ${armedTributeSpin.accentHex}AA, 0 0 14px rgba(254,240,138,0.65), inset 0 1px 0 rgba(255,255,255,0.7)`
                            : undefined,
                        } as React.CSSProperties
                      }
                      className={`arcade-key-3d relative min-w-[208px] overflow-visible rounded-xl border-2 px-4 py-2 text-xs sm:text-sm font-display font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                        canSpinNow
                          ? 'text-[#140B03] animate-tribute-btn-breathe hover:brightness-110 cursor-pointer'
                          : 'text-amber-200/60 cursor-not-allowed'
                      }`}
                    >
                      {/* Floating Kicker Crown Tag */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full border border-amber-100 bg-[#120C06] px-2 py-px font-mono-num text-[9px] font-black uppercase tracking-widest shadow-md whitespace-nowrap"
                        style={{ color: armedTributeSpin.accentHex }}
                      >
                        ✦ ĐÃ NẠP · {armedTributeSpin.tierLabel}
                      </span>
                      {/* Diagonal moving light sheen */}
                      {canSpinNow && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px]"
                        >
                          <span className="animate-tribute-btn-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
                        </span>
                      )}
                      <span className="relative z-10 inline-flex items-center justify-center gap-2">
                        <TributeChestIcon
                          tierIndex={armedTributeSpin.tierIndex}
                          accentHex={armedTributeSpin.accentHex}
                          unlocked
                          className="h-5 w-5 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
                        />
                        <span>
                          {isSpinning
                            ? 'Đang quay Hòm...'
                            : isWaitingScore
                              ? 'Chờ mở Hòm...'
                              : 'KHAI HỎA THẬP LUÂN · Space'}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onSpin}
                      disabled={!canSpinNow}
                      style={{ '--key-edge': canSpinNow ? '#7F1D1D' : '#292018' } as React.CSSProperties}
                      className={`arcade-key-3d min-w-[168px] rounded-xl border-2 px-5 py-2.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                        canSpinNow
                          ? 'border-amber-300/85 bg-gradient-to-b from-[#DC2626] via-[#B91C1C] to-[#7F1D1D] text-amber-50 shadow-[0_0_24px_rgba(220,38,38,0.45)] hover:brightness-110 cursor-pointer'
                          : 'border-stone-700 bg-[#1B1510] text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      {isSpinning
                        ? 'Đang vận hành...'
                        : isWaitingScore
                          ? 'Chờ tính điểm...'
                          : `KHAI HỎA (${spinsLeft}) · Space`}
                    </button>
                  )
                ) : isOutOfRounds ? (
                  canPayDebt ? (
                    <button
                      type="button"
                      onClick={onPayDebt}
                      disabled={isSpinBusy}
                      style={{ '--key-edge': '#065F46' } as React.CSSProperties}
                      className="arcade-key-3d rounded-xl border-2 border-emerald-300 bg-gradient-to-b from-emerald-400 to-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-display font-bold text-[#04140D] shadow-[0_0_22px_rgba(52,211,153,0.45)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cống Nạp (+{earlyPayoffTickets} Ấn)
                    </button>
                  ) : (
                    <HologramAnchor
                      placement="top"
                      tone={unpaidPenalty.hpLoss === 0 ? 'amber' : 'crimson'}
                      widthClass="w-80"
                      content={
                        <div className="space-y-1.5 text-xs">
                          <div className="font-display font-bold text-rose-200">
                            {unpaidPenalty.isLethal
                              ? `Thiếu Cống Nạp Chí Mạng (0/${maxHp} SL)`
                              : unpaidPenalty.hpLoss === 0
                                ? 'Giáp Chặn Toàn Bộ Phạt Thiếu Cống'
                                : 'Kết Chiến Dịch Chịu Phạt Thiếu Cống'}
                          </div>
                          <div className="font-mono-num text-[11px] text-stone-200 space-y-0.5">
                            <div>
                              Còn thiếu:{' '}
                              <strong className="text-amber-300">
                                {formatMoney(unpaidPenalty.missingDebt)} Φ ({unpaidPenalty.missingPercentLabel})
                              </strong>
                            </div>
                            {unpaidPenalty.shieldAbsorbed > 0 && (
                              <div>
                                Giáp đỡ:{' '}
                                <strong className="text-sky-300">
                                  -{unpaidPenalty.shieldAbsorbed} Giáp
                                </strong>{' '}
                                (còn {unpaidPenalty.remainingShield})
                              </div>
                            )}
                            <div>
                              Sinh Lực bị trừ:{' '}
                              <strong className={unpaidPenalty.hpLoss === 0 ? 'text-sky-300' : 'text-rose-300'}>
                                -{unpaidPenalty.hpLoss} SL
                              </strong>{' '}
                              → Còn{' '}
                              <strong className={unpaidPenalty.isLethal ? 'text-rose-400' : 'text-emerald-300'}>
                                {unpaidPenalty.remainingHp}/{maxHp} SL
                              </strong>
                            </div>
                          </div>
                          <p className="text-[11px] text-stone-300 leading-relaxed">
                            {unpaidPenalty.isLethal
                              ? 'Sinh lực sẽ giảm về 0 và kết thúc chiến dịch.'
                              : isFinalCampaignUnpaid
                                ? 'Toàn bộ Throne hiện có được thu để bù cống nạp. Giữ nguyên sinh lực còn lại và tái đấu Chiến Dịch 52 với 0 Φ.'
                                : `Toàn bộ Throne hiện có được thu để bù cống nạp, bước sang Chiến Dịch ${deadlineConfig.deadline + 1} với 0 Φ.`}
                          </p>
                        </div>
                      }
                    >
                      <button
                        type="button"
                        onClick={onResolveUnpaidDeadline}
                        disabled={isSpinBusy}
                        style={{
                          '--key-edge': unpaidPenalty.isLethal
                            ? '#4C0519'
                            : unpaidPenalty.hpLoss === 0
                              ? '#0C4A6E'
                              : '#9F1239',
                        } as React.CSSProperties}
                        className={`arcade-key-3d rounded-xl border-2 px-4 py-2.5 text-xs font-bold hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                          unpaidPenalty.isLethal
                            ? 'border-rose-400 bg-gradient-to-b from-rose-700 to-rose-950 text-rose-50 shadow-[0_0_20px_rgba(244,63,94,0.45)]'
                            : unpaidPenalty.hpLoss === 0
                              ? 'border-sky-300 bg-gradient-to-b from-sky-500 to-sky-700 text-stone-950 shadow-[0_0_18px_rgba(56,189,248,0.4)]'
                              : 'border-amber-400/80 bg-gradient-to-b from-rose-600 to-amber-800 text-amber-50 shadow-[0_0_18px_rgba(245,158,11,0.35)]'
                        }`}
                      >
                        {unpaidPenalty.isLethal
                          ? `Tử Trận (-${unpaidPenalty.hpLoss} SL)`
                          : unpaidPenalty.hpLoss === 0
                            ? `Giáp Đỡ (0 SL)`
                            : unpaidPenalty.shieldAbsorbed > 0
                              ? `Chịu Phạt (-${unpaidPenalty.hpLoss} SL · Đỡ ${unpaidPenalty.shieldAbsorbed})`
                              : `Chịu Phạt (-${unpaidPenalty.hpLoss} SL)`}
                      </button>
                    </HologramAnchor>
                  )
                ) : needsEmergencyCredit ? (
                  <HologramAnchor
                    placement="top"
                    tone="amber"
                    widthClass="w-60"
                    content={
                      <div className="space-y-1 text-xs">
                        <div className="font-display font-bold text-amber-200">
                          Quân Nhu Khẩn Cấp (+18% Cống)
                        </div>
                        <p className="text-[11px] text-stone-300">
                          Không đủ Throne xuất kích đợt [3]? Ứng 0 Φ để nhận{' '}
                          {5 + stats.bonusSpinsPerRound} lượt quay (0 Lệnh Ấn), nhưng Cống nạp Chiến Dịch này tăng thêm +18%.
                        </p>
                        {deathwatchWarnings?.warnEmergency && (
                          <div className="rounded border border-rose-500/70 bg-rose-950/75 px-2 py-1 text-[10.5px] font-semibold text-rose-200">
                            ⚠ {deathwatchWarnings.warnEmergency}
                          </div>
                        )}
                      </div>
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onStartRound(5, true)}
                      disabled={isSpinBusy}
                      style={{ '--key-edge': deathwatchWarnings?.warnEmergency ? '#9F1239' : '#78350F' } as React.CSSProperties}
                      className={`relative arcade-key-3d rounded-xl border-2 px-3.5 py-2 text-xs font-bold text-amber-50 hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                        deathwatchWarnings?.warnEmergency
                          ? 'border-rose-400 bg-gradient-to-b from-rose-700 to-rose-950 ring-2 ring-rose-500/70'
                          : 'border-amber-400/80 bg-gradient-to-b from-amber-600 to-amber-800'
                      }`}
                    >
                      {deathwatchWarnings?.warnEmergency && (
                        <span className="pointer-events-none absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full border border-rose-200 bg-rose-600 font-mono-num text-[10px] font-black text-white shadow">
                          !
                        </span>
                      )}
                      Quân Nhu (5 lượt · 0 Φ)
                    </button>
                  </HologramAnchor>
                ) : null}
              </div>
            </div>

            {isOutOfRounds && !canPayDebt && (
              <div className="mt-2 text-center text-[11px] text-rose-200 leading-snug">
                Hết 3 đợt · Còn thiếu{' '}
                <strong className="font-mono-num text-amber-300">
                  {formatMoney(unpaidPenalty.missingDebt)} Φ ({unpaidPenalty.missingPercentLabel} cống nạp)
                </strong>{' '}
                →{' '}
                {unpaidPenalty.shieldAbsorbed > 0 && (
                  <>
                    <strong className="font-mono-num text-sky-300">
                      Giáp đỡ {unpaidPenalty.shieldAbsorbed}
                    </strong>{' '}
                    ·{' '}
                  </>
                )}
                Trừ{' '}
                <strong className="font-mono-num text-rose-300">
                  -{unpaidPenalty.hpLoss} Sinh Lực
                </strong>{' '}
                (còn{' '}
                <strong className="font-mono-num text-white">
                  {unpaidPenalty.remainingHp}/{maxHp} SL
                </strong>
                ). Thanh lý Thánh Tích bên phải để bù cống hoặc xác nhận chịu phạt.
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT-SIDE 3D SCULPTED IMPERIAL BRASS LEVER ASSEMBLY ── */}
        <div
          className={`slot-lever-wrapper hidden sm:flex absolute right-0 z-20 flex-col items-center select-none transition-all duration-300 ${
            featuredDeityDef
              ? 'top-[75%] -translate-y-1/2 scale-[0.88] origin-left'
              : 'top-1/2 -translate-y-1/2'
          }`}
        >
          <HologramAnchor
            placement="left"
            tone={canSpinNow ? 'crimson' : 'amber'}
            widthClass="w-56"
            content={leverHologram}
          >
            <button
              type="button"
              aria-label="Kéo cần vận hành Thánh Cơ"
              onPointerEnter={() => audioEngine.playUiHover()}
              onPointerDown={handleLeverPointerDown}
              onPointerMove={handleLeverPointerMove}
              onPointerUp={handleLeverPointerUp}
              onPointerCancel={() => {
                draggingLeverRef.current = false;
                setIsDraggingLever(false);
                leverNotchRef.current = -1;
                setLeverPull(0);
              }}
              className={`group relative flex h-68 w-16 items-center justify-center focus:outline-none ${
                canSpinNow
                  ? 'cursor-grab active:cursor-grabbing'
                  : isSpinBusy
                    ? 'cursor-not-allowed'
                    : 'cursor-pointer'
              }`}
            >
              {/* 1. Cast-Brass Gothic Cathedral Mounting Housing (bolted flush to cabinet) */}
              <div
                aria-hidden="true"
                className="absolute left-0 top-1/2 -translate-y-1/2 h-36 w-7 rounded-r-xl border-y-2 border-r-2 border-amber-500/65 bg-gradient-to-b from-[#543E27] via-[#221810] to-[#0D0906] shadow-[6px_6px_18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(254,243,199,0.28),inset_-2px_0_4px_rgba(0,0,0,0.75)]"
              >
                {/* Gothic upper & lower brass finial caps */}
                <span className="absolute -top-1.5 left-0 right-1 h-1.5 rounded-tr-md border-t border-r border-amber-400/70 bg-gradient-to-r from-[#3D2B1A] to-[#8C6232]" />
                <span className="absolute -bottom-1.5 left-0 right-1 h-1.5 rounded-br-md border-b border-r border-amber-400/70 bg-gradient-to-r from-[#3D2B1A] to-[#8C6232]" />

                {/* 4 Forged Brass Corner Rivets */}
                <span className="absolute top-2 left-1.5 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-800 shadow-[0_1px_1px_rgba(0,0,0,0.95)]" />
                <span className="absolute top-2 right-1.5 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-800 shadow-[0_1px_1px_rgba(0,0,0,0.95)]" />
                <span className="absolute bottom-2 left-1.5 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-800 shadow-[0_1px_1px_rgba(0,0,0,0.95)]" />
                <span className="absolute bottom-2 right-1.5 h-1.5 w-1.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-800 shadow-[0_1px_1px_rgba(0,0,0,0.95)]" />

                {/* Recessed Mechanical Lever Travel Track */}
                <div className="absolute right-1.5 top-5 bottom-5 w-1.5 rounded-full bg-[#070504] border border-amber-800/80 shadow-[inset_0_2px_5px_rgba(0,0,0,1)]" />

                {/* 4-Pip Sanctity Tension Gauge (lights sequentially during drag or glows ready) */}
                <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5">
                  {[0, 1, 2, 3].map((pipIdx) => {
                    const dragLit = leverPull >= 0.14 + pipIdx * 0.14;
                    const readyLit = canSpinNow && (leverPull === 0 ? pipIdx <= 1 : dragLit);
                    const accentHex =
                      armedTributeSpin && canSpinNow
                        ? armedTributeSpin.accentHex
                        : dragLit
                          ? '#FBBF24'
                          : readyLit
                            ? '#EF4444'
                            : roundInProgress
                              ? '#B45309'
                              : '#44403C';
                    const isGlowing = dragLit || readyLit;
                    return (
                      <span
                        key={pipIdx}
                        className="h-1.5 w-1.5 rounded-full border border-black/80 transition-colors duration-100"
                        style={{
                          backgroundColor: accentHex,
                          boxShadow: isGlowing ? `0 0 7px ${accentHex}` : undefined,
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 2. Rotating Mechanicus 8-Tooth Brass Cogwheel Pivot Hub */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-12 w-12"
              >
                <svg
                  viewBox="0 0 48 48"
                  className="h-full w-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]"
                  style={{
                    transition: isDraggingLever
                      ? 'none'
                      : leverPull > 0.5
                        ? 'transform 130ms cubic-bezier(0.22, 1, 0.36, 1)'
                        : 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    transform: `rotate(${leverAngleDeg * 2.15}deg)`,
                  }}
                >
                  <defs>
                    <linearGradient id="leverCogBrass" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FDE68A" />
                      <stop offset="45%" stopColor="#B45309" />
                      <stop offset="100%" stopColor="#291D12" />
                    </linearGradient>
                  </defs>
                  {/* 8-tooth cogwheel */}
                  <path
                    d="M21 3h6l1 5.2a16.5 16.5 0 0 1 4.1 1.7l4.4-3 4.2 4.2-3 4.4a16.5 16.5 0 0 1 1.7 4.1L45 21v6l-5.2 1a16.5 16.5 0 0 1-1.7 4.1l3 4.4-4.2 4.2-4.4-3a16.5 16.5 0 0 1-4.1 1.7L27 45h-6l-1-5.2a16.5 16.5 0 0 1-4.1-1.7l-4.4 3-4.2-4.2 3-4.4a16.5 16.5 0 0 1-1.7-4.1L3 27v-6l5.2-1a16.5 16.5 0 0 1 1.7-4.1l-3-4.4 4.2-4.2 4.4 3a16.5 16.5 0 0 1 4.1-1.7z"
                    fill="url(#leverCogBrass)"
                    stroke="#1C140D"
                    strokeWidth="1.4"
                  />
                  {/* Inner recessed dark iron ring */}
                  <circle cx="24" cy="24" r="11.5" fill="#17110C" stroke="#D97706" strokeWidth="1.2" />
                  <circle cx="24" cy="24" r="6.5" fill="#3B2918" stroke="#F59E0B" strokeWidth="1" />
                  <circle cx="24" cy="24" r="2.2" fill="#FEF3C7" />
                </svg>
              </div>

              {/* Brushed Brass Axle Collar */}
              <div
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 h-9 w-5 rounded-r-full border border-amber-400/55 bg-gradient-to-b from-amber-200 via-amber-700 to-stone-950 shadow-[4px_4px_10px_rgba(0,0,0,0.9)]"
              >
                <div className="absolute right-1 top-1/2 -translate-y-1/2 h-4 w-2 rounded-full bg-gradient-to-b from-amber-100/90 to-stone-900 border border-amber-400/60" />
              </div>

              {/* Sweeping motion arc trail emitted when the 3D lever snaps down */}
              {leverFlashSeq > 0 && (
                <svg
                  key={`lever-arc-${leverFlashSeq}`}
                  aria-hidden="true"
                  viewBox="0 0 90 140"
                  className="pointer-events-none absolute left-[12px] top-1/2 -translate-y-1/2 h-[140px] w-[90px] overflow-visible animate-lever-arc-sweep"
                  style={{ transformOrigin: '20px 70px' }}
                >
                  <defs>
                    <linearGradient id="leverArcTrail" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={armedTributeSpin?.accentHex ?? '#FEF08A'} stopOpacity="0.95" />
                      <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M20 8 A 62 62 0 0 1 78 72"
                    fill="none"
                    stroke="url(#leverArcTrail)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* 3. Connected Fluted Steel & Brass Lever Arm + Purity Seal + Reliquary Orb */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[25px] top-1/2 origin-bottom"
                style={{
                  width: '14px',
                  height: '102px',
                  marginTop: '-102px',
                  willChange: 'transform',
                  transition: isDraggingLever
                    ? 'none'
                    : leverPull > 0.5
                      ? 'transform 130ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  transform: `rotate(${leverAngleDeg}deg)`,
                }}
              >
                {/* Fluted Burnished Steel Shaft */}
                <div
                  className="relative mx-auto h-full w-3 rounded-full border-x border-stone-950/90 shadow-[3px_4px_12px_rgba(0,0,0,0.85)]"
                  style={{
                    background:
                      'linear-gradient(90deg, #44403C 0%, #F5F5F4 32%, #A8A29E 64%, #1C1917 100%)',
                  }}
                >
                  {/* Subtle central engraved fluting groove */}
                  <span className="absolute inset-y-4 left-1/2 -translate-x-1/2 w-[1.5px] rounded-full bg-stone-900/45" />
                </div>

                {/* Lower Brass Knurled Reinforcement Ring */}
                <div
                  className="absolute left-1/2 bottom-3 -translate-x-1/2 h-2.5 w-4.5 rounded-sm border border-amber-300/60 shadow-sm"
                  style={{
                    background:
                      'linear-gradient(90deg, #5C2D0C 0%, #F59E0B 45%, #3B1A06 100%)',
                  }}
                />

                {/* Upper Ornate Brass Crown Ferrule */}
                <div
                  className="absolute left-1/2 -top-1.5 -translate-x-1/2 h-4 w-6 rounded-sm border border-amber-200/75 shadow-[0_3px_8px_rgba(0,0,0,0.8)]"
                  style={{
                    background:
                      'linear-gradient(90deg, #78350F 0%, #FDE68A 38%, #D97706 68%, #451A03 100%)',
                  }}
                >
                  <span className="absolute inset-x-0.5 top-1/2 -translate-y-1/2 h-px bg-amber-950/75" />
                </div>

                {/* Crimson Wax Purity Seal + Twin Fluttering Parchment Prayer Ribbons */}
                <div
                  className="absolute -right-2.5 top-4 h-12 w-7"
                  style={{
                    transform: `rotate(${-leverAngleDeg * 0.55}deg)`,
                    transformOrigin: '4px 4px',
                  }}
                >
                  <svg
                    viewBox="0 0 28 48"
                    className="h-full w-full overflow-visible drop-shadow-[0_3px_4px_rgba(0,0,0,0.75)] animate-lever-seal-sway"
                  >
                    {/* Back parchment prayer ribbon */}
                    <path
                      d="M12 10 L17 11 L22 39 L17.5 36 L14 41 Z"
                      fill="#D6C39A"
                      stroke="#573B1A"
                      strokeWidth="0.9"
                    />
                    {/* Front parchment prayer ribbon with tiny litany ink marks */}
                    <path
                      d="M8 10 L14 11 L15 44 L10.5 40.5 L6.5 45 Z"
                      fill="#EFE2BE"
                      stroke="#6E4B20"
                      strokeWidth="0.9"
                    />
                    <path
                      d="M9.5 18h3M9.3 22h3.2M9.2 26h2.8M9 30h3.1M9 34h2.5"
                      stroke="#5C3D1E"
                      strokeWidth="0.85"
                      strokeLinecap="round"
                    />
                    {/* Scalloped Crimson Wax Seal Stamp */}
                    <circle cx="11" cy="9" r="5.3" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1" />
                    <circle cx="11" cy="9" r="3.6" fill="#DC2626" stroke="#FCA5A5" strokeWidth="0.55" />
                    <path
                      d="M11 6.8v4.4M8.8 9h4.4"
                      stroke="#FEF2F2"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* 4. Sculpted Brass-Caged Sacred Reliquary Orb Grip */}
                <div
                  className="absolute left-1/2 -top-12 -translate-x-1/2 h-12 w-12"
                  style={{
                    transform: `rotate(${-leverAngleDeg}deg)`,
                  }}
                >
                  {/* Breathing Sanctuary Ember Halo when ready */}
                  {canSpinNow && (
                    <span
                      className="pointer-events-none absolute -inset-1.5 rounded-full animate-lever-orb-pulse"
                      style={{
                        background:
                          armedTributeSpin
                            ? `radial-gradient(circle, ${armedTributeSpin.accentHex}75 0%, ${armedTributeSpin.accentHex}22 55%, transparent 74%)`
                            : 'radial-gradient(circle, rgba(239,68,68,0.68) 0%, rgba(245,158,11,0.22) 55%, transparent 74%)',
                      }}
                    />
                  )}

                  {/* Expanding Sanctified Golden Release Shockwave Ring + 18 Forged Sparks on Lever Pull */}
                  {leverFlashSeq > 0 && (
                    <>
                      <span
                        key={`lever-snap-${leverFlashSeq}`}
                        className="pointer-events-none absolute inset-0 rounded-full border-2 animate-lever-snap-ring"
                        style={{
                          borderColor:
                            armedTributeSpin?.accentHex ?? '#FDE68A',
                          boxShadow: `0 0 14px ${armedTributeSpin?.accentHex ?? '#F59E0B'}`,
                        }}
                      />
                      <LeverPullSparksBurst
                        seq={leverFlashSeq}
                        accentHex={armedTributeSpin?.accentHex ?? '#F59E0B'}
                      />
                    </>
                  )}

                  {/* Main Faceted Ruby / Tribute-Gold Reliquary Core */}
                  <div
                    className={`relative h-full w-full rounded-full border-2 transition-all duration-150 group-hover:scale-105 ${
                      canSpinNow
                        ? 'border-amber-200/95 shadow-[0_0_24px_rgba(220,38,38,0.85),0_8px_16px_rgba(0,0,0,0.85)]'
                        : 'border-amber-500/65 shadow-[0_0_12px_rgba(217,119,6,0.32),0_8px_14px_rgba(0,0,0,0.85)]'
                    }`}
                    style={{
                      background:
                        armedTributeSpin && canSpinNow
                          ? `radial-gradient(circle at 34% 28%, #FFFBEB 0%, ${armedTributeSpin.accentHex} 34%, #78350F 74%, #1A1004 100%)`
                          : canSpinNow
                            ? 'radial-gradient(circle at 34% 28%, #FEF2F2 0%, #EF4444 26%, #991B1B 64%, #350606 100%)'
                            : 'radial-gradient(circle at 34% 28%, #FEF3C7 0%, #B45309 30%, #44403C 72%, #171412 100%)',
                      boxShadow:
                        armedTributeSpin && canSpinNow
                          ? `0 0 28px ${armedTributeSpin.accentHex}D4, 0 8px 16px rgba(0,0,0,0.85)`
                          : undefined,
                    }}
                  >
                    {/* Ornate Gothic Brass Filigree Cage & Central Imperial Star Sigil */}
                    <svg
                      viewBox="0 0 48 48"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <defs>
                        <linearGradient id="orbCageGold" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#FEF3C7" />
                          <stop offset="48%" stopColor="#D97706" />
                          <stop offset="100%" stopColor="#78350F" />
                        </linearGradient>
                      </defs>
                      {/* Curved meridian brass cage ribs */}
                      <ellipse
                        cx="24"
                        cy="24"
                        rx="10.5"
                        ry="21.5"
                        fill="none"
                        stroke="url(#orbCageGold)"
                        strokeWidth="1.5"
                        opacity="0.82"
                      />
                      {/* Equatorial gilded brass belt */}
                      <path
                        d="M3 24 Q24 29 45 24"
                        fill="none"
                        stroke="url(#orbCageGold)"
                        strokeWidth="1.8"
                        opacity="0.9"
                      />
                      {/* Top crown finial crest */}
                      <path
                        d="M19 4.5 L24 1.2 L29 4.5"
                        fill="none"
                        stroke="#FDE68A"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Specular crystal glint */}
                      <ellipse
                        cx="16.5"
                        cy="14.5"
                        rx="4.2"
                        ry="2.2"
                        transform="rotate(-28 16.5 14.5)"
                        fill="#FFFFFF"
                        opacity="0.58"
                      />
                      {/* Central Sanctified 8-Point Imperial Star Crest */}
                      <path
                        d="M24 16.5 L25.6 22.1 L31 24 L25.6 25.9 L24 31.5 L22.4 25.9 L17 24 L22.4 22.1 Z"
                        fill="#FEF3C7"
                        stroke="#78350F"
                        strokeWidth="0.7"
                        opacity={canSpinNow ? '0.96' : '0.68'}
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r="1.9"
                        fill={
                          armedTributeSpin && canSpinNow
                            ? armedTributeSpin.accentHex
                            : canSpinNow
                              ? '#DC2626'
                              : '#B45309'
                        }
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </button>
          </HologramAnchor>
        </div>
      </div>
    </div>
  );
});
SlotMachine.displayName = 'SlotMachine';
