import React, { useEffect, useRef, useState } from 'react';
import { TOTAL_BOSSES } from '../data/deadlines';
import { formatMoney } from '../engine/slotEngine';
import { audioEngine } from '../engine/audio';
import { BestRunRecord, SavedRunSnapshot } from '../types/game';
import { CoinPhiIcon, SymbolSvg } from './SymbolIcons';
import {
  BookOpen,
  Crown,
  History,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import backdropUrl from '../assets/images/wh40k_cathedral_backdrop_1797942607800.jpg';
import { PWAInstallButton } from './PWAInstallButton';
import { TitleSpaceMarineCanvas } from './TitleSpaceMarineCanvas';

interface TitleScreenProps {
  onStart: () => void;
  onResume?: () => void;
  savedRun?: SavedRunSnapshot | null;
  onOpenEncyclopedia: () => void;
  onOpenAchievements: () => void;
  onOpenHistory?: () => void;
  runHistoryCount?: number;
  onRequestResetProgress?: () => void;
  achievementsUnlocked: number;
  achievementsTotal: number;
  isTrueVictory: boolean;
  bestRun: BestRunRecord;
  muted: boolean;
  bgmVolume: number;
  sfxVolume: number;
  onToggleMute: () => void;
  onBgmVolumeChange: (vol: number) => void;
  onSfxVolumeChange: (vol: number) => void;
  disableKeyboard?: boolean;
}

const TITLE_GOTHIC_WORDS = ['Thánh', 'Cơ'] as const;
const TITLE_MECH_CHARS = Array.from('40K');
const TITLE_LETTERS = Array.from('Thánh Cơ 40K');
const LETTER_BASE_DELAY_MS = 60;
const LETTER_STAGGER_MS = 75;
const LETTER_DROP_DURATION_MS = 340;
const LETTER_IMPACT_OFFSET_MS = 180;
const TITLE_INTRO_COMPLETE_MS =
  LETTER_BASE_DELAY_MS +
  (TITLE_LETTERS.length - 1) * LETTER_STAGGER_MS +
  LETTER_DROP_DURATION_MS +
  60;

const EMBER_MOTES: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  color: string;
  delay: string;
  duration: string;
}> = [
  { left: '12%', top: '78%', size: 4, color: '#F59E0B', delay: '0s', duration: '9.5s' },
  { left: '24%', top: '66%', size: 3, color: '#EF4444', delay: '2.1s', duration: '8.2s' },
  { left: '38%', top: '84%', size: 4, color: '#FDE047', delay: '4.0s', duration: '10.4s' },
  { left: '64%', top: '80%', size: 3, color: '#EA580C', delay: '1.2s', duration: '8.8s' },
  { left: '78%', top: '68%', size: 4, color: '#F59E0B', delay: '3.3s', duration: '9.2s' },
  { left: '88%', top: '82%', size: 3, color: '#DC2626', delay: '5.1s', duration: '10.0s' },
];

/** Generates a crisp trapezoidal involute-style gear path centered at (cx, cy). */
function buildGearPath(
  cx: number,
  cy: number,
  outerR: number,
  rootR: number,
  teeth: number,
  baseHalfFrac: number = 0.28,
  tipHalfFrac: number = 0.16
): string {
  const step = (Math.PI * 2) / teeth;
  const parts: string[] = [];
  const fmt = (n: number) => n.toFixed(2);
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    const a0 = a - step * baseHalfFrac;
    const a1 = a - step * tipHalfFrac;
    const a2 = a + step * tipHalfFrac;
    const a3 = a + step * baseHalfFrac;
    const p0x = cx + rootR * Math.cos(a0);
    const p0y = cy + rootR * Math.sin(a0);
    const p1x = cx + outerR * Math.cos(a1);
    const p1y = cy + outerR * Math.sin(a1);
    const p2x = cx + outerR * Math.cos(a2);
    const p2y = cy + outerR * Math.sin(a2);
    const p3x = cx + rootR * Math.cos(a3);
    const p3y = cy + rootR * Math.sin(a3);
    parts.push(`${i === 0 ? 'M' : 'L'}${fmt(p0x)} ${fmt(p0y)}`);
    parts.push(`L${fmt(p1x)} ${fmt(p1y)}`);
    parts.push(`L${fmt(p2x)} ${fmt(p2y)}`);
    parts.push(`L${fmt(p3x)} ${fmt(p3y)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

const MAIN_COG_CX = 380;
const MAIN_COG_CY = 112;
const MAIN_GEAR_PATH = buildGearPath(MAIN_COG_CX, MAIN_COG_CY, 101, 84, 16, 0.29, 0.17);
const MAIN_GEAR_BEVEL_PATH = buildGearPath(MAIN_COG_CX, MAIN_COG_CY, 97, 86.5, 16, 0.24, 0.14);
const INNER_GEAR_PATH = buildGearPath(MAIN_COG_CX, MAIN_COG_CY, 71, 61, 12, 0.28, 0.15);

const SPUR_GEARS = {
  ul: { cx: 282, cy: 56, path: buildGearPath(282, 56, 28, 21, 10, 0.29, 0.16), ratio: -1.6 },
  lr: { cx: 478, cy: 168, path: buildGearPath(478, 168, 28, 21, 10, 0.29, 0.16), ratio: -1.6 },
  ur: { cx: 476, cy: 57, path: buildGearPath(476, 57, 21, 15.5, 8, 0.3, 0.16), ratio: -2.0 },
  ll: { cx: 284, cy: 167, path: buildGearPath(284, 167, 21, 15.5, 8, 0.3, 0.16), ratio: -2.0 },
} as const;

export const TitleScreen: React.FC<TitleScreenProps> = React.memo(({
  onStart,
  onResume,
  savedRun = null,
  onOpenEncyclopedia,
  onOpenAchievements,
  onOpenHistory,
  runHistoryCount = 0,
  onRequestResetProgress,
  achievementsUnlocked,
  achievementsTotal,
  isTrueVictory,
  bestRun,
  muted,
  bgmVolume,
  sfxVolume,
  onToggleMute,
  onBgmVolumeChange,
  onSfxVolumeChange,
  disableKeyboard = false,
}) => {
  const [introComplete, setIntroComplete] = useState(false);
  const [sweepActive, setSweepActive] = useState(false);
  const [chaosCorrupted, setChaosCorrupted] = useState(false);
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const audioMenuRef = useRef<HTMLDivElement | null>(null);
  const corrupted40kRef = useRef<HTMLSpanElement | null>(null);
  const mainGearRef = useRef<SVGGElement | null>(null);
  const innerGearRef = useRef<SVGGElement | null>(null);
  const spurUlRef = useRef<SVGGElement | null>(null);
  const spurLrRef = useRef<SVGGElement | null>(null);
  const spurUrRef = useRef<SVGGElement | null>(null);
  const spurLlRef = useRef<SVGGElement | null>(null);
  const gearAngleRef = useRef(0);
  const gearDirRef = useRef<1 | -1>(1);
  const disableKeyboardRef = useRef(disableKeyboard);
  disableKeyboardRef.current = disableKeyboard;

  const achievementPct =
    achievementsTotal > 0
      ? ((achievementsUnlocked / achievementsTotal) * 100).toFixed(1)
      : '0.0';

  useEffect(() => {
    if (!showAudioMenu) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (audioMenuRef.current && !audioMenuRef.current.contains(e.target as Node)) {
        setShowAudioMenu(false);
      }
    };
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, [showAudioMenu]);

  useEffect(() => {
    setIntroComplete(false);
    setSweepActive(false);
    setChaosCorrupted(false);
    const timers: number[] = [];

    if (!audioEngine.isMuted()) {
      audioEngine.ensureBgmPlaying();
    }

    const handleGestureUnlock = () => {
      if (!audioEngine.isMuted()) {
        audioEngine.unlockAudio();
      }
    };
    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock, { passive: true });

    TITLE_LETTERS.forEach((ch, idx) => {
      if (ch === ' ') return;
      const impactAt =
        LETTER_BASE_DELAY_MS + idx * LETTER_STAGGER_MS + LETTER_IMPACT_OFFSET_MS;
      const t = window.setTimeout(() => {
        audioEngine.playTitleLetterDrop(idx);
      }, impactAt);
      timers.push(t);
    });

    // Phase 2: All letters slammed down -> ignite left-to-right Warhammer metallic light sweep
    const doneTimer = window.setTimeout(() => {
      setIntroComplete(true);
      setSweepActive(true);
      audioEngine.playTitleCompleteShimmer();
    }, TITLE_INTRO_COMPLETE_MS);
    timers.push(doneTimer);

    // Phase 3: The instant the golden sweep beam strikes "40K" -> Warp Chaos Corruption!
    const corruptTimer = window.setTimeout(() => {
      setChaosCorrupted(true);
      audioEngine.playTitleChaosCorrupt();
    }, TITLE_INTRO_COMPLETE_MS + 540);
    timers.push(corruptTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('pointerdown', handleGestureUnlock);
      window.removeEventListener('keydown', handleGestureUnlock);
    };
  }, [introReplayKey]);

  // Randomized heavy mechanical back-and-forth cogwheel rotation via native SVG transform (60fps rAF)
  useEffect(() => {
    let rafId: number | null = null;
    let timerId: number | null = null;
    let cancelled = false;

    const setGearAngles = (angle: number) => {
      mainGearRef.current?.setAttribute(
        'transform',
        `rotate(${angle.toFixed(2)} ${MAIN_COG_CX} ${MAIN_COG_CY})`
      );
      innerGearRef.current?.setAttribute(
        'transform',
        `rotate(${(-angle * 1.333).toFixed(2)} ${MAIN_COG_CX} ${MAIN_COG_CY})`
      );
      spurUlRef.current?.setAttribute(
        'transform',
        `rotate(${(angle * SPUR_GEARS.ul.ratio).toFixed(2)} ${SPUR_GEARS.ul.cx} ${SPUR_GEARS.ul.cy})`
      );
      spurLrRef.current?.setAttribute(
        'transform',
        `rotate(${(angle * SPUR_GEARS.lr.ratio).toFixed(2)} ${SPUR_GEARS.lr.cx} ${SPUR_GEARS.lr.cy})`
      );
      spurUrRef.current?.setAttribute(
        'transform',
        `rotate(${(angle * SPUR_GEARS.ur.ratio).toFixed(2)} ${SPUR_GEARS.ur.cx} ${SPUR_GEARS.ur.cy})`
      );
      spurLlRef.current?.setAttribute(
        'transform',
        `rotate(${(angle * SPUR_GEARS.ll.ratio).toFixed(2)} ${SPUR_GEARS.ll.cx} ${SPUR_GEARS.ll.cy})`
      );
    };

    // Initialize explicit SVG transforms so the gears are always ready from frame 0
    setGearAngles(gearAngleRef.current);

    // Mechanical ease-out with subtle pawl detent overshoot + settle
    const easeMechanicalDetent = (t: number): number => {
      const c1 = 1.15;
      const c3 = c1 + 1;
      const u = t - 1;
      return 1 + c3 * u * u * u + c1 * u * u;
    };

    const runTurn = (steps: number, dir: 1 | -1, durationMs: number, onDone: () => void) => {
      const startAngle = gearAngleRef.current;
      const targetAngle = startAngle + dir * steps * 22.5;
      const startTime = performance.now();

      if (!disableKeyboardRef.current) {
        audioEngine.playCogwheelTurn(steps, dir, durationMs);
      }

      const tick = (now: number) => {
        if (cancelled) return;
        const p = Math.min(1, (now - startTime) / durationMs);
        const eased = easeMechanicalDetent(p);
        setGearAngles(startAngle + (targetAngle - startAngle) * eased);
        if (p < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          gearAngleRef.current = targetAngle;
          setGearAngles(targetAngle);
          onDone();
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleNext = (delayMs: number) => {
      if (cancelled) return;
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        // Strongly bias toward reversing so the gears visibly swing back and forth
        const flip = Math.random() < 0.78;
        const dir: 1 | -1 = flip ? (gearDirRef.current === 1 ? -1 : 1) : gearDirRef.current;
        gearDirRef.current = dir;

        // Bold discrete tooth swings (2..6 teeth × 22.5° = 45°..135°)
        const roll = Math.random();
        const steps = roll < 0.2 ? 2 : roll < 0.5 ? 3 : roll < 0.76 ? 4 : roll < 0.92 ? 5 : 6;
        const durationMs = Math.round(420 + steps * 135 + Math.random() * 90);

        runTurn(steps, dir, durationMs, () => {
          const pauseMs = Math.round(850 + Math.random() * 1750);
          scheduleNext(pauseMs);
        });
      }, delayMs);
    };

    // Start moving promptly on the title screen so the user immediately sees it alive
    scheduleNext(introComplete ? 420 : 1650);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [introComplete]);

  useEffect(() => {
    if (disableKeyboard) return;
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStart, disableKeyboard]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0A0807] text-[#EDE3D2] select-none">
      {/* Grimdark Imperial Cathedral Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,#2A1A10_0%,#120C09_56%,#070504_100%)]">
        <img
          src={backdropUrl}
          alt="Thánh Cơ 40K — Thánh đường Cogitator Đế Chế Warhammer 40,000"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-55 saturate-110 scale-[1.02]"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      {/* Symmetrical radial contrast scrim + Gothic forge lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 64% at 50% 48%, rgba(12,9,7,0.78) 0%, rgba(14,10,8,0.72) 52%, rgba(7,5,4,0.95) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 crt-scanlines opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 50% 36% at 50% 42%, rgba(217,119,6,0.18), transparent 72%), radial-gradient(circle at 22% 30%, rgba(185,28,28,0.14), transparent 44%), radial-gradient(circle at 78% 72%, rgba(245,158,11,0.10), transparent 44%)',
        }}
      />

      {/* Floating forge embers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {EMBER_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="title-pixel-mote absolute"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              backgroundColor: m.color,
              boxShadow: `0 0 8px ${m.color}`,
              animationDelay: m.delay,
              animationDuration: m.duration,
            }}
          />
        ))}
      </div>

      {/* Periodic Pixel Ultramarine Space Marine Cameo shooting Bolter at corrupted "40K" */}
      <TitleSpaceMarineCanvas targetRef={corrupted40kRef} active={chaosCorrupted} />

      {/* Balanced Full-Height 3-Band Layout */}
      <div className="relative mx-auto flex h-full w-full max-w-[1360px] flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
        {/* Top Bar: Quiet Imperial Header */}
        <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-amber-300 tracking-wide">
              Warhammer 40,000 · Thánh Cơ 3×5
            </span>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <span>Chiến Thuật Binh Chủng</span>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <span>Thánh Tích &amp; Cổ Vật STC</span>
            {isTrueVictory && (
              <>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="inline-flex items-center gap-1 font-mono-num font-bold text-amber-300">
                  <Crown className="h-3.5 w-3.5" />
                  <span>100% CHIẾN THẮNG ĐẾ CHẾ</span>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {bestRun.highestDeadline > 0 && (
              <div className="hidden md:flex items-center gap-3 font-mono-num text-amber-300/95">
                <span>Kỷ lục Chiến Dịch {bestRun.highestDeadline}</span>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span>
                  Hạ {bestRun.highestBossDefeated}/{TOTAL_BOSSES} Trùm
                </span>
                <span aria-hidden="true" className="text-stone-600">·</span>
                <span className="inline-flex items-center gap-1">
                  <span>Đỉnh {formatMoney(bestRun.highestSingleSpin)}</span>
                  <CoinPhiIcon className="h-3.5 w-3.5" />
                </span>
              </div>
            )}

            {/* Grimdark Imperial Audio Controls */}
            <div
              ref={audioMenuRef}
              className="relative flex items-center gap-1.5"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={onToggleMute}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer backdrop-blur-sm ${
                  muted
                    ? 'border-red-500/60 bg-red-950/75 text-red-200 hover:border-red-400 hover:bg-red-900/70'
                    : 'border-amber-500/45 bg-[#18130F]/90 text-amber-200 hover:border-amber-400/80 hover:bg-[#231A13]'
                }`}
                aria-label={muted ? 'Bật nhạc & âm thanh' : 'Tắt nhạc & âm thanh'}
                title={muted ? 'Bật nhạc & âm thanh' : 'Tắt nhạc & âm thanh'}
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-red-400" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                )}
                <span>{muted ? 'Bật nhạc' : 'Tắt nhạc'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAudioMenu((v) => !v)}
                className={`rounded-lg border p-1.5 transition-colors cursor-pointer backdrop-blur-sm ${
                  showAudioMenu
                    ? 'border-amber-400/80 bg-amber-950/70 text-amber-200'
                    : 'border-stone-700/90 bg-[#18130F]/90 text-stone-300 hover:border-amber-400/50 hover:text-amber-100'
                }`}
                aria-label="Chỉnh âm lượng nhạc nền và hiệu ứng"
                title="Chỉnh âm lượng BGM / SFX"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>

              {showAudioMenu && (
                <div className="absolute right-0 top-full mt-2 z-50 w-56 rounded-xl border border-amber-500/45 bg-[#140F0C]/98 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.9)] backdrop-blur-sm space-y-3 text-left">
                  <div className="flex items-center justify-between border-b border-stone-800 pb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Âm Lượng Nhà Thờ
                    </span>
                    <button
                      type="button"
                      onClick={onToggleMute}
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
                      <span className="font-mono-num text-amber-300">
                        {Math.round(bgmVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={Math.round(bgmVolume * 100)}
                      onChange={(e) => onBgmVolumeChange(Number(e.target.value) / 100)}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-stone-200">
                      <span>Hiệu ứng (SFX)</span>
                      <span className="font-mono-num text-amber-300">
                        {Math.round(sfxVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={Math.round(sfxVolume * 100)}
                      onChange={(e) => onSfxVolumeChange(Number(e.target.value) / 100)}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Center Hero Focal Stage */}
        <main className="relative z-10 my-auto flex flex-col items-center justify-center text-center px-2">
          {/* Imperial Aquila & Cogitator Crest above Title */}
          <div className="mb-3 flex items-center justify-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1.5">
              <span className="h-[2px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-red-700/80 to-amber-400/90" />
              <span className="h-2 w-2 rotate-45 bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.9)]" />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5 px-2 py-1">
              <SymbolSvg
                symbolId="clover"
                className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_4px_10px_rgba(220,38,38,0.5)]"
              />
              <SymbolSvg
                symbolId="seven"
                className="h-9 w-9 sm:h-11 sm:w-11 drop-shadow-[0_4px_14px_rgba(245,158,11,0.75)]"
              />
              <SymbolSvg
                symbolId="diamond"
                className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_4px_10px_rgba(56,189,248,0.5)]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rotate-45 bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.9)]" />
              <span className="h-[2px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-red-700/80 to-amber-400/90" />
            </div>
          </div>

          {/* Warhammer 40K Sacred-Mechanical Emblem Title (Ecclesiarchy Blackletter × Mechanicus Cogitator) */}
          <div className="relative flex w-full max-w-[1040px] flex-col items-center justify-center py-2">
            {/* Warm forge-cathedral halo glow */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-x-8 -inset-y-6 rounded-full blur-2xl transition-opacity duration-500 ${
                introComplete ? 'opacity-90' : 'opacity-30'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse at 50% 52%, rgba(217,119,6,0.28) 0%, rgba(185,28,28,0.18) 46%, transparent 74%)',
              }}
            />

            {/* Mechanical Cogwheel Halo + Gothic Cathedral Reliquary Crest */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
            >
              <svg
                viewBox="0 0 760 220"
                className="w-[96%] max-w-[740px] h-auto opacity-85 drop-shadow-[0_10px_28px_rgba(0,0,0,0.9)]"
                fill="none"
              >
                <defs>
                  <linearGradient id="w40kIronBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B2B1E" stopOpacity="0.88" />
                    <stop offset="50%" stopColor="#16110D" stopOpacity="0.94" />
                    <stop offset="100%" stopColor="#261A11" stopOpacity="0.9" />
                  </linearGradient>
                  <linearGradient id="w40kBrassTrim" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#78350F" stopOpacity="0.2" />
                    <stop offset="22%" stopColor="#D97706" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.95" />
                    <stop offset="78%" stopColor="#D97706" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#78350F" stopOpacity="0.2" />
                  </linearGradient>
                  <radialGradient id="w40kCogGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#B91C1C" stopOpacity="0.38" />
                    <stop offset="56%" stopColor="#92400E" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#0A0807" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="w40kBrassBody" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.92" />
                    <stop offset="28%" stopColor="#D97706" stopOpacity="0.95" />
                    <stop offset="62%" stopColor="#78350F" stopOpacity="0.96" />
                    <stop offset="100%" stopColor="#451A03" stopOpacity="0.98" />
                  </linearGradient>
                  <linearGradient id="w40kBrassRim" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.88" />
                    <stop offset="45%" stopColor="#B45309" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#2E1305" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="w40kBronzeInner" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C5630" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#3B2514" stopOpacity="0.96" />
                    <stop offset="100%" stopColor="#1E120A" stopOpacity="0.98" />
                  </linearGradient>
                  <radialGradient id="w40kIronWell" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0F0906" stopOpacity="0.92" />
                    <stop offset="70%" stopColor="#1E130B" stopOpacity="0.82" />
                    <stop offset="100%" stopColor="#3B2310" stopOpacity="0.55" />
                  </radialGradient>
                </defs>

                {/* Central Mechanicus Multi-Gear Clockwork Assembly */}
                <circle cx="380" cy="112" r="106" fill="url(#w40kCogGlow)" />

                {/* Interlocking Companion Spur Gears (Upper-Left & Lower-Right) */}
                {(
                  [
                    { key: 'ul', ref: spurUlRef, cfg: SPUR_GEARS.ul, fill: 'url(#w40kBrassRim)' },
                    { key: 'lr', ref: spurLrRef, cfg: SPUR_GEARS.lr, fill: 'url(#w40kBrassRim)' },
                    { key: 'ur', ref: spurUrRef, cfg: SPUR_GEARS.ur, fill: 'url(#w40kBronzeInner)' },
                    { key: 'll', ref: spurLlRef, cfg: SPUR_GEARS.ll, fill: 'url(#w40kBronzeInner)' },
                  ] as const
                ).map(({ key, ref, cfg, fill }) => {
                  const isLarge = key === 'ul' || key === 'lr';
                  const innerR = isLarge ? 15.5 : 11;
                  const holeR = isLarge ? 6 : 4.2;
                  const spokes = isLarge ? 5 : 4;
                  return (
                    <g
                      key={key}
                      ref={ref}
                      opacity={isLarge ? 0.92 : 0.84}
                    >
                      <path
                        d={cfg.path}
                        fill={fill}
                        stroke="#F59E0B"
                        strokeWidth={isLarge ? 0.9 : 0.75}
                        strokeOpacity="0.72"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx={cfg.cx}
                        cy={cfg.cy}
                        r={innerR}
                        fill="#140D08"
                        stroke="#92400E"
                        strokeWidth="1.2"
                      />
                      {Array.from({ length: spokes }).map((_, si) => (
                        <line
                          key={si}
                          x1={cfg.cx}
                          y1={cfg.cy}
                          x2={cfg.cx}
                          y2={cfg.cy - innerR}
                          stroke="#B45309"
                          strokeWidth={isLarge ? 2.6 : 2}
                          transform={`rotate(${(si * 360) / spokes} ${cfg.cx} ${cfg.cy})`}
                        />
                      ))}
                      <circle
                        cx={cfg.cx}
                        cy={cfg.cy}
                        r={holeR}
                        fill="#78350F"
                        stroke="#FDE68A"
                        strokeWidth="0.9"
                        strokeOpacity="0.75"
                      />
                      <circle cx={cfg.cx} cy={cfg.cy} r={holeR * 0.45} fill="#0F0906" />
                    </g>
                  );
                })}

                {/* Great Outer 16-Tooth Mechanicus Brass Cogwheel */}
                <g
                  ref={mainGearRef}
                  opacity="0.96"
                >
                  {/* Main sculpted trapezoidal gear silhouette */}
                  <path
                    d={MAIN_GEAR_PATH}
                    fill="url(#w40kBrassBody)"
                    stroke="#1C0E05"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  {/* Recessed beveled face inside teeth */}
                  <path
                    d={MAIN_GEAR_BEVEL_PATH}
                    fill="none"
                    stroke="#FEF3C7"
                    strokeWidth="0.85"
                    strokeOpacity="0.48"
                    strokeLinejoin="round"
                  />
                  {/* Dark iron recessed ring well */}
                  <circle
                    cx="380"
                    cy="112"
                    r="80.5"
                    fill="url(#w40kIronWell)"
                    stroke="#2A1407"
                    strokeWidth="1.8"
                  />
                  {/* Outer machined brass flange ring */}
                  <circle
                    cx="380"
                    cy="112"
                    r="76"
                    fill="none"
                    stroke="url(#w40kBrassRim)"
                    strokeWidth="5.2"
                  />
                  <circle
                    cx="380"
                    cy="112"
                    r="79"
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="0.85"
                    strokeOpacity="0.62"
                  />
                  <circle
                    cx="380"
                    cy="112"
                    r="72.5"
                    fill="none"
                    stroke="#451A03"
                    strokeWidth="1.1"
                  />
                  {/* 8 Sculpted Gothic Radial Spokes & Crimson Enamel Accent Nodes */}
                  {Array.from({ length: 8 }).map((_, i) => (
                    <g key={i} transform={`rotate(${i * 45} 380 112)`}>
                      <path
                        d="M374.5 40 L385.5 40 L383 78 L377 78 Z"
                        fill="url(#w40kBrassRim)"
                        stroke="#2A1407"
                        strokeWidth="0.9"
                      />
                      <path
                        d="M378 46 L382 46 L380.8 70 L379.2 70 Z"
                        fill="#7F1D1D"
                        fillOpacity="0.72"
                        stroke="#F59E0B"
                        strokeWidth="0.45"
                        strokeOpacity="0.65"
                      />
                    </g>
                  ))}
                  {/* 16 Precision Brass Rivets + Degree Tick Marks */}
                  {Array.from({ length: 16 }).map((_, i) => (
                    <g key={i} transform={`rotate(${i * 22.5} 380 112)`}>
                      <circle
                        cx="380"
                        cy="36"
                        r="1.9"
                        fill="#FEF3C7"
                        stroke="#451A03"
                        strokeWidth="0.7"
                      />
                      <line
                        x1="380"
                        y1="26"
                        x2="380"
                        y2="30.5"
                        stroke="#FDE68A"
                        strokeWidth="0.9"
                        strokeOpacity="0.58"
                      />
                    </g>
                  ))}
                </g>

                {/* Counter-Rotating Inner 12-Tooth Bronze Planetary Gear */}
                <g
                  ref={innerGearRef}
                  opacity="0.9"
                >
                  <path
                    d={INNER_GEAR_PATH}
                    fill="url(#w40kBronzeInner)"
                    stroke="#D97706"
                    strokeWidth="0.85"
                    strokeOpacity="0.72"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="380"
                    cy="112"
                    r="56"
                    fill="#100A07"
                    fillOpacity="0.82"
                    stroke="#B45309"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx="380"
                    cy="112"
                    r="51.5"
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="0.7"
                    strokeDasharray="6 4"
                    strokeOpacity="0.52"
                  />
                  {Array.from({ length: 6 }).map((_, i) => (
                    <g key={i} transform={`rotate(${i * 60} 380 112)`}>
                      <rect
                        x="377"
                        y="60"
                        width="6"
                        height="26"
                        rx="1"
                        fill="#78350F"
                        stroke="#F59E0B"
                        strokeWidth="0.6"
                        strokeOpacity="0.65"
                      />
                      <circle cx="380" cy="64" r="1.4" fill="#FDE68A" opacity="0.8" />
                    </g>
                  ))}
                  <circle
                    cx="380"
                    cy="112"
                    r="28"
                    fill="#160E09"
                    stroke="#D97706"
                    strokeWidth="2"
                  />
                </g>

                {/* Sacred Gothic Pointed Cathedral Arch & Vertical Relic Pillar */}
                <path
                  d="M380 14 L424 58 L412 112 L424 166 L380 206 L336 166 L348 112 L336 58 Z"
                  fill="#120C08"
                  fillOpacity="0.56"
                  stroke="url(#w40kBrassTrim)"
                  strokeWidth="1.5"
                />
                <path
                  d="M380 24 L414 62 L404 112 L414 162 L380 196 L346 162 L356 112 L346 62 Z"
                  stroke="#991B1B"
                  strokeWidth="1.05"
                  strokeOpacity="0.75"
                />

                {/* Riveted Iron-and-Brass Industrial Reliquary Wing Chassis */}
                <path
                  d="M28 112 L64 76 L696 76 L732 112 L696 148 L64 148 Z"
                  fill="url(#w40kIronBar)"
                  stroke="url(#w40kBrassTrim)"
                  strokeWidth="1.6"
                />
                <path
                  d="M52 112 L74 86 L686 86 L708 112 L686 138 L74 138 Z"
                  stroke="#92400E"
                  strokeWidth="1"
                  strokeOpacity="0.55"
                />

                {/* Gothic Flank Spikes & Rivets */}
                <polygon points="8,112 32,102 26,112 32,122" fill="#D97706" opacity="0.85" />
                <polygon points="752,112 728,102 734,112 728,122" fill="#D97706" opacity="0.85" />
                {[66, 94, 666, 694].map((rx) => (
                  <g key={rx}>
                    <circle cx={rx} cy="86" r="2.6" fill="#F59E0B" opacity="0.8" />
                    <circle cx={rx} cy="138" r="2.6" fill="#F59E0B" opacity="0.8" />
                  </g>
                ))}
                {/* Crimson Mechanicus Wax Seal Nodes on Far Flanks */}
                <circle cx="48" cy="112" r="5" fill="#991B1B" stroke="#F59E0B" strokeWidth="1.2" />
                <circle cx="712" cy="112" r="5" fill="#991B1B" stroke="#F59E0B" strokeWidth="1.2" />
              </svg>
            </div>

            <div
              onClick={() => {
                if (!audioEngine.isMuted()) {
                  audioEngine.unlockAudio();
                }
                setIntroReplayKey((k) => k + 1);
              }}
              className="relative z-10 cursor-pointer px-3 sm:px-6"
            >
              <div className="mb-1.5 text-[10px] sm:text-xs font-mono-num font-bold uppercase tracking-[0.36em] text-red-400/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                IN THE GRIM DARKNESS OF THE 41ST MILLENNIUM
              </div>

              {/* Unified Rock-Solid Single-Line Lockup with Per-Glyph Clipped Light Sweep */}
              <div className="relative inline-block overflow-visible">

                <h1
                  key={introReplayKey}
                  className="flex flex-nowrap items-center justify-center whitespace-nowrap gap-x-2.5 sm:gap-x-4 leading-[1.08]"
                  style={{
                    filter:
                      'drop-shadow(0 3px 0 #260C03) drop-shadow(0 6px 0 #120602) drop-shadow(0 16px 26px rgba(0,0,0,0.96)) drop-shadow(0 0 22px rgba(217,119,6,0.34))',
                  }}
                >
                  {/* Religious Gothic Blackletter Title: "Thánh Cơ" */}
                  <span className="font-40k-title inline-flex items-baseline whitespace-nowrap gap-x-2.5 sm:gap-x-4 text-[clamp(2.85rem,7.2vw,6.2rem)] font-black tracking-[0.02em]">
                    {TITLE_GOTHIC_WORDS.map((word, wordIdx) => {
                      const baseIdx = wordIdx === 0 ? 0 : TITLE_GOTHIC_WORDS[0].length + 1;
                      return (
                        <span key={word} className="inline-flex items-baseline whitespace-nowrap">
                          {Array.from(word).map((ch, charIdx) => {
                            const globalIdx = baseIdx + charIdx;
                            return (
                              <span
                                key={globalIdx}
                                className={sweepActive ? 'w40k-letter-flare relative inline-block' : 'relative inline-block'}
                                style={
                                  sweepActive
                                    ? { animationDelay: `${globalIdx * 36}ms` }
                                    : undefined
                                }
                              >
                                <span
                                  className="pixel-letter-drop inline-block bg-gradient-to-b from-[#FFFDF2] via-[#FACC15] via-52% to-[#92400E] bg-clip-text text-transparent py-1"
                                  style={{
                                    animationDelay: `${LETTER_BASE_DELAY_MS + globalIdx * LETTER_STAGGER_MS}ms`,
                                    animationDuration: `${LETTER_DROP_DURATION_MS}ms`,
                                    WebkitTextStroke: '1.35px rgba(24, 9, 3, 0.94)',
                                  }}
                                >
                                  {ch}
                                </span>
                                {sweepActive && (
                                  <span
                                    aria-hidden="true"
                                    className="w40k-glyph-sheen pointer-events-none absolute inset-0 inline-block py-1"
                                    style={{ animationDelay: `${globalIdx * 36}ms` }}
                                  >
                                    {ch}
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </span>
                      );
                    })}
                  </span>

                  {/* Miniature Sacred-Mechanical Riveted Gear Divider (tainted on right edge when 40K corrupts) */}
                  <span
                    aria-hidden="true"
                    className={`inline-flex items-center justify-center shrink-0 mx-0.5 sm:mx-1 transition-all duration-500 ${
                      sweepActive ? 'w40k-letter-flare' : ''
                    }`}
                    style={sweepActive ? { animationDelay: '288ms' } : undefined}
                  >
                    <svg
                      viewBox="0 0 28 28"
                      className={`w-5 h-5 sm:w-7 sm:h-7 transition-all duration-500 ${
                        chaosCorrupted
                          ? 'drop-shadow-[0_0_10px_rgba(217,70,239,0.75)]'
                          : ''
                      }`}
                    >
                      <defs>
                        <clipPath id="w40kTitleGearClip">
                          <path d="M14 1 L16.5 5.5 L21.5 4 L21 9.2 L26 11 L23 15.2 L26 19.4 L21 21.2 L21.5 26.2 L16.5 24.5 L14 28 L11.5 24.5 L6.5 26.2 L7 21.2 L2 19.4 L5 15.2 L2 11 L7 9.2 L6.5 4 L11.5 5.5 Z" />
                        </clipPath>
                        <linearGradient id="w40kTitleGearSheen" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                          <stop offset="35%" stopColor="#FEF08A" stopOpacity="0.6" />
                          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
                          <stop offset="65%" stopColor="#FEF08A" stopOpacity="0.6" />
                          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M14 1 L16.5 5.5 L21.5 4 L21 9.2 L26 11 L23 15.2 L26 19.4 L21 21.2 L21.5 26.2 L16.5 24.5 L14 28 L11.5 24.5 L6.5 26.2 L7 21.2 L2 19.4 L5 15.2 L2 11 L7 9.2 L6.5 4 L11.5 5.5 Z"
                        fill={chaosCorrupted ? '#3B0764' : '#78350F'}
                        stroke={chaosCorrupted ? '#E879F9' : '#F59E0B'}
                        strokeWidth="1.2"
                      />
                      <circle
                        cx="14"
                        cy="14.5"
                        r="4.5"
                        fill={chaosCorrupted ? '#BE123C' : '#991B1B'}
                        stroke={chaosCorrupted ? '#F5D0FE' : '#FEF08A'}
                        strokeWidth="1.2"
                      />
                      <path d="M14 11.2 V17.8 M10.7 14.5 H17.3" stroke="#FEF3C7" strokeWidth="1.2" />
                      {sweepActive && !chaosCorrupted && (
                        <g clipPath="url(#w40kTitleGearClip)">
                          <rect
                            x="6"
                            y="-2"
                            width="16"
                            height="32"
                            fill="url(#w40kTitleGearSheen)"
                            className="w40k-gear-sheen"
                            style={{ animationDelay: '288ms' }}
                          />
                        </g>
                      )}
                    </svg>
                  </span>

                  {/* Frameless Mechanical Stencil "40K" -> Physically Torn Open by a Dimensional Warp Rift! */}
                  <span
                    ref={corrupted40kRef}
                    className={`relative inline-flex items-center justify-center whitespace-nowrap px-1.5 ${
                      chaosCorrupted ? 'w40k-chaos-plate-corrupted' : ''
                    }`}
                  >
                    {/* Organic Atmospheric Warp Nebula Bleed Behind "40K" */}
                    {chaosCorrupted && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-x-5 -inset-y-3 rounded-full blur-2xl opacity-85"
                          style={{
                            background:
                              'radial-gradient(ellipse 68% 58% at 50% 52%, rgba(192,38,211,0.52) 0%, rgba(159,18,57,0.34) 48%, rgba(59,7,100,0.18) 72%, transparent 86%)',
                          }}
                        />

                        {/* Subtle Warp Sparks Drifting out of the Dimensional Tear */}
                        <span
                          aria-hidden="true"
                          className="w40k-warp-wisp pointer-events-none absolute top-[18%] left-[22%] h-1 w-1 rounded-full bg-fuchsia-300 shadow-[0_0_8px_#F0ABFC]"
                          style={{ ['--wisp-x' as string]: '-7px', animationDelay: '0s' }}
                        />
                        <span
                          aria-hidden="true"
                          className="w40k-warp-wisp pointer-events-none absolute top-[26%] left-[52%] h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_10px_#FB7185]"
                          style={{ ['--wisp-x' as string]: '4px', animationDelay: '0.65s' }}
                        />
                        <span
                          aria-hidden="true"
                          className="w40k-warp-wisp pointer-events-none absolute top-[12%] left-[78%] h-1 w-1 rounded-full bg-violet-300 shadow-[0_0_8px_#C4B5FD]"
                          style={{ ['--wisp-x' as string]: '8px', animationDelay: '1.3s' }}
                        />
                      </>
                    )}

                    {/* Base / Fractured Stencil Numerals "40K" */}
                    <span
                      className={`font-40k-mech relative z-10 inline-grid place-items-center whitespace-nowrap text-[clamp(2.55rem,6.3vw,5.4rem)] leading-none tracking-[0.04em] ${
                        chaosCorrupted ? 'w40k-chaos-text-glitch' : ''
                      }`}
                    >
                      {!chaosCorrupted ? (
                        /* Intact Imperial Gold "40K" before the Warp Rift tears it open */
                        <span className="col-start-1 row-start-1 inline-flex items-center whitespace-nowrap">
                          {TITLE_MECH_CHARS.map((ch, idx) => {
                            const globalIdx = 9 + idx;
                            return (
                              <span
                                key={globalIdx}
                                className={sweepActive ? 'w40k-letter-flare relative inline-block' : 'relative inline-block'}
                                style={
                                  sweepActive
                                    ? { animationDelay: `${globalIdx * 36}ms` }
                                    : undefined
                                }
                              >
                                <span
                                  className="pixel-letter-drop inline-block bg-gradient-to-b from-[#FFFDF2] via-[#FACC15] via-52% to-[#92400E] bg-clip-text text-transparent"
                                  style={{
                                    animationDelay: `${LETTER_BASE_DELAY_MS + globalIdx * LETTER_STAGGER_MS}ms`,
                                    animationDuration: `${LETTER_DROP_DURATION_MS}ms`,
                                    WebkitTextStroke: '1.15px rgba(20, 6, 4, 0.92)',
                                  }}
                                >
                                  {ch}
                                </span>
                                {sweepActive && (
                                  <span
                                    aria-hidden="true"
                                    className="w40k-glyph-sheen pointer-events-none absolute inset-0 inline-block"
                                    style={{ animationDelay: `${globalIdx * 36}ms` }}
                                  >
                                    {ch}
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </span>
                      ) : (
                        /* Physically Sheared Upper-Left & Lower-Right Shards Split Along the Warp Rift! */
                        <>
                          <span
                            className="w40k-shard-upper col-start-1 row-start-1 inline-flex items-center whitespace-nowrap"
                            style={{
                              clipPath:
                                'polygon(0% 0%, 100% 0%, 100% 15%, 73% 37%, 49% 50%, 24% 68%, 0% 89%)',
                            }}
                          >
                            {TITLE_MECH_CHARS.map((ch, idx) => (
                              <span
                                key={`u-${idx}`}
                                className="inline-block bg-gradient-to-b from-[#FFF1F2] via-[#E879F9] via-48% to-[#9F1239] bg-clip-text text-transparent"
                                style={{
                                  WebkitTextStroke: '1.25px rgba(46, 7, 74, 0.96)',
                                }}
                              >
                                {ch}
                              </span>
                            ))}
                          </span>
                          <span
                            aria-hidden="true"
                            className="w40k-shard-lower col-start-1 row-start-1 inline-flex items-center whitespace-nowrap"
                            style={{
                              clipPath:
                                'polygon(100% 19%, 100% 100%, 0% 100%, 0% 93%, 26% 73%, 52% 55%, 76% 42%)',
                            }}
                          >
                            {TITLE_MECH_CHARS.map((ch, idx) => (
                              <span
                                key={`l-${idx}`}
                                className="inline-block bg-gradient-to-b from-[#F5D0FE] via-[#C026D3] via-52% to-[#881337] bg-clip-text text-transparent"
                                style={{
                                  WebkitTextStroke: '1.25px rgba(46, 7, 74, 0.96)',
                                }}
                              >
                                {ch}
                              </span>
                            ))}
                          </span>
                        </>
                      )}
                    </span>

                    {/* Living Dimensional Warp Rift (Cicatrix Maledictum Tear into the Immaterium) */}
                    {chaosCorrupted && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 220 96"
                        preserveAspectRatio="none"
                        className="w40k-rift-tear-open pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
                        fill="none"
                      >
                        <defs>
                          {/* Soft volumetric plasma bloom */}
                          <filter id="w40kWarpBloom" x="-30%" y="-40%" width="160%" height="180%">
                            <feGaussianBlur stdDeviation="3.2" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>

                          {/* Deep Immaterium cosmic nebula inside the open void tear */}
                          <linearGradient id="w40kRiftAbyss" x1="0%" y1="90%" x2="100%" y2="10%">
                            <stop offset="0%" stopColor="#160320" />
                            <stop offset="35%" stopColor="#05000B" />
                            <stop offset="68%" stopColor="#13021C" />
                            <stop offset="100%" stopColor="#220418" />
                          </linearGradient>

                          <radialGradient id="w40kNebulaCoreA" cx="46%" cy="52%" r="48%">
                            <stop offset="0%" stopColor="#F0ABFC" stopOpacity="0.9" />
                            <stop offset="32%" stopColor="#A21CAF" stopOpacity="0.65" />
                            <stop offset="72%" stopColor="#581C87" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#05000B" stopOpacity="0" />
                          </radialGradient>

                          <radialGradient id="w40kNebulaCoreB" cx="62%" cy="44%" r="42%">
                            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.85" />
                            <stop offset="40%" stopColor="#BE123C" stopOpacity="0.55" />
                            <stop offset="100%" stopColor="#05000B" stopOpacity="0" />
                          </radialGradient>

                          <linearGradient id="w40kRiftRimGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.35" />
                            <stop offset="28%" stopColor="#F0ABFC" stopOpacity="0.95" />
                            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="1" />
                            <stop offset="78%" stopColor="#FB7185" stopOpacity="0.95" />
                            <stop offset="100%" stopColor="#DC2626" stopOpacity="0.3" />
                          </linearGradient>

                          {/* Tapered organic dimensional tear aligned 1:1 with the 0%..100% clipPath split */}
                          <clipPath id="w40kWarpTearClip">
                            <path d="M0 86 C26 76, 48 67, 74 56 C98 46, 128 38, 160 32 C182 26, 200 20, 220 14 C202 24, 184 32, 166 40 C138 48, 114 54, 84 64 C56 73, 28 83, 0 90 Z" />
                          </clipPath>
                        </defs>

                        {/* 1. Outer Crimson-Violet Reality-Tear Glow Halo */}
                        <path
                          d="M0 86 C26 76, 48 67, 74 56 C98 46, 128 38, 160 32 C182 26, 200 20, 220 14 C202 24, 184 32, 166 40 C138 48, 114 54, 84 64 C56 73, 28 83, 0 90 Z"
                          fill="#D946EF"
                          fillOpacity="0.45"
                          filter="url(#w40kWarpBloom)"
                        />

                        {/* 2. The Open Dimensional Void Portal into the Warp (clipped strictly inside the tear) */}
                        <g clipPath="url(#w40kWarpTearClip)">
                          <rect x="0" y="0" width="220" height="96" fill="url(#w40kRiftAbyss)" />
                          {/* Swirling Warp Nebula Currents inside the Abyss */}
                          <g className="w40k-rift-nebula-drift">
                            <ellipse cx="98" cy="52" rx="58" ry="18" transform="rotate(-19 98 52)" fill="url(#w40kNebulaCoreA)" />
                            <ellipse cx="136" cy="40" rx="46" ry="13" transform="rotate(-18 136 40)" fill="url(#w40kNebulaCoreB)" />
                          </g>
                          {/* Distant Warp Stars & Immaterium Energy Motes shimmering inside the void */}
                          <circle cx="64" cy="64" r="1.1" fill="#FDF4FF" opacity="0.95" />
                          <circle cx="88" cy="56" r="0.8" fill="#F0ABFC" opacity="0.85" />
                          <circle cx="108" cy="49" r="1.35" fill="#FFFFFF" opacity="0.98" />
                          <circle cx="126" cy="44" r="0.9" fill="#FDA4AF" opacity="0.9" />
                          <circle cx="146" cy="36" r="1.1" fill="#E9D5FF" opacity="0.9" />
                          <circle cx="168" cy="29" r="0.85" fill="#FFFFFF" opacity="0.85" />
                          <circle cx="79" cy="60" r="0.7" fill="#F472B6" opacity="0.8" />
                        </g>

                        {/* 3. Subtle Plasma Reality Fractures radiating from the Warp Rift */}
                        <path
                          d="M84 52 L77 39 L71 33"
                          stroke="#E879F9"
                          strokeWidth="1.0"
                          strokeLinecap="round"
                          strokeOpacity="0.78"
                          filter="url(#w40kWarpBloom)"
                        />
                        <path
                          d="M140 43 L149 54 L156 60"
                          stroke="#FB7185"
                          strokeWidth="1.0"
                          strokeLinecap="round"
                          strokeOpacity="0.78"
                          filter="url(#w40kWarpBloom)"
                        />
                        <path
                          d="M54 66 L46 57 L40 53"
                          stroke="#C084FC"
                          strokeWidth="0.85"
                          strokeLinecap="round"
                          strokeOpacity="0.68"
                        />

                        {/* 4. Incandescent Plasma Edge Highlight Hugging the Torn Reality Rim */}
                        <path
                          d="M0 86 C26 76, 48 67, 74 56 C98 46, 128 38, 160 32 C182 26, 200 20, 220 14 C202 24, 184 32, 166 40 C138 48, 114 54, 84 64 C56 73, 28 83, 0 90 Z"
                          stroke="url(#w40kRiftRimGrad)"
                          strokeWidth="1.2"
                          filter="url(#w40kWarpBloom)"
                        />
                        <path
                          d="M22 79 C52 67, 86 54, 120 42 C152 32, 180 24, 204 18"
                          stroke="#FFFFFF"
                          strokeWidth="0.65"
                          strokeOpacity="0.85"
                        />
                      </svg>
                    )}
                  </span>
                </h1>
              </div>

              <div className="mt-2.5 flex items-center justify-center gap-3 text-[11px] sm:text-xs font-display font-bold uppercase tracking-[0.28em] text-amber-200/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                <span className="h-px w-10 bg-amber-500/55" />
                <span>IMPERIUM COGITATOR ROGUELIKE</span>
                <span className="h-px w-10 bg-amber-500/55" />
              </div>
            </div>
          </div>

          {/* Concise Warhammer 40K Story Hook */}
          <p className="mt-4 max-w-xl text-balance text-sm sm:text-[15px] leading-relaxed text-stone-300/95">
            Vận hành Thánh Cơ 3×5 giữa chiến hỏa Thiên Niên Kỷ 41. Thu thập Thánh Tích, hiệu triệu các Quân Đoàn &amp; Nguyên Thể và thanh trừng {TOTAL_BOSSES} Lãnh Chúa Xenos – Hỗn Mang trước khi cạn sinh lực.
          </p>

          {/* Balanced Action Dock */}
          <div className="mt-7 flex w-full max-w-2xl flex-col items-center gap-3.5">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {savedRun && onResume && (
                <button
                  type="button"
                  onClick={onResume}
                  style={{ ['--key-edge' as string]: '#7F1D1D' }}
                  className="arcade-key-3d group relative inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-lg border-2 border-red-300/80 bg-gradient-to-b from-[#DC2626] via-[#991B1B] to-[#7F1D1D] px-7 py-3.5 font-display text-base sm:text-[17px] font-bold uppercase tracking-[0.06em] text-[#FEF2F2] shadow-[0_0_28px_rgba(220,38,38,0.4)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-red-400 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4.5 w-4.5 transition-transform duration-150 group-hover:-rotate-12" />
                  <span>Tiếp Tục CD {savedRun.deadline}</span>
                  <span className="ml-0.5 border-l border-red-200/30 pl-2.5 font-mono-num text-xs font-bold opacity-90">
                    QH.{savedRun.level} · {savedRun.hp} HP
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onStart}
                style={{ ['--key-edge' as string]: '#78350F' }}
                className="arcade-key-3d group relative inline-flex min-h-[54px] min-w-[235px] sm:min-w-[265px] items-center justify-center gap-3 rounded-lg border-2 border-amber-200/90 bg-gradient-to-b from-[#FDE047] via-[#D97706] to-[#92400E] px-8 py-3.5 font-display text-base sm:text-[17px] font-bold uppercase tracking-[0.06em] text-[#1C0F04] shadow-[0_0_32px_rgba(217,119,6,0.45)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="h-4.5 w-4.5 fill-[#1C0F04] transition-transform duration-150 group-hover:translate-x-0.5" />
                <span>{savedRun ? 'Chiến Dịch Mới' : 'Phát Động Thập Tự Chinh'}</span>
                <span className="ml-1 border-l border-[#1C0F04]/30 pl-2.5 font-mono-num text-xs font-bold opacity-85">
                  Enter
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenEncyclopedia}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-[#17120E]/90 px-4.5 py-2.5 text-sm font-medium text-amber-100 transition-colors duration-150 hover:border-amber-300/85 hover:bg-[#241B14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-4 w-4 text-amber-400" />
                <span>Codex Đế Chế</span>
              </button>

              <button
                type="button"
                onClick={onOpenAchievements}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border px-4.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0 ${
                  isTrueVictory
                    ? 'border-amber-300/80 bg-amber-600/25 text-amber-100 hover:bg-amber-600/35'
                    : 'border-amber-500/35 bg-[#17120E]/90 text-amber-100 hover:border-amber-300/80 hover:bg-[#241B14]'
                }`}
              >
                <Trophy className="h-4 w-4 text-amber-400" />
                <span>Chiến Công</span>
                <span className="font-mono-num text-xs text-amber-300/95">
                  {achievementsUnlocked}/{achievementsTotal} ({achievementPct}%)
                </span>
              </button>

              {onOpenHistory && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-stone-500/45 bg-[#17120E]/90 px-4.5 py-2.5 text-sm font-medium text-stone-200 transition-colors duration-150 hover:border-amber-400/75 hover:bg-[#241B14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <History className="h-4 w-4 text-amber-300" />
                  <span>Biên Niên Sử</span>
                  {runHistoryCount > 0 && (
                    <span className="font-mono-num text-xs text-amber-300/95">
                      {runHistoryCount}
                    </span>
                  )}
                </button>
              )}

              <PWAInstallButton />

              {onRequestResetProgress && (
                <button
                  type="button"
                  onClick={onRequestResetProgress}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-red-600/35 bg-[#180C0B]/85 px-4 py-2.5 text-sm font-medium text-red-200/90 transition-colors duration-150 hover:border-red-400/80 hover:bg-red-950/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 cursor-pointer whitespace-nowrap shrink-0"
                  title="Xóa sạch toàn bộ chiến công, kỷ lục và dữ liệu mở khóa để chơi lại từ đầu"
                >
                  <Trash2 className="h-4 w-4 text-red-400" />
                  <span>Xóa Hồ Sơ</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Best Run summary */}
          {bestRun.highestDeadline > 0 && (
            <div className="mt-5 flex sm:hidden flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono-num text-[11px] text-amber-300/90">
              <span>Kỷ lục CD {bestRun.highestDeadline}</span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span>
                {bestRun.highestBossDefeated}/{TOTAL_BOSSES} Trùm
              </span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span className="inline-flex items-center gap-1">
                <span>Đỉnh {formatMoney(bestRun.highestSingleSpin)}</span>
                <CoinPhiIcon className="h-3 w-3" />
              </span>
            </div>
          )}
        </main>

        {/* Bottom Control Hint Bar */}
        <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-amber-500/20 pt-3.5 text-xs text-stone-400">
          <span>Space / Gạt cần: Khai hỏa</span>
          <span aria-hidden="true" className="text-stone-600">·</span>
          <span>R: Nút Khai Hỏa</span>
          <span aria-hidden="true" className="text-stone-600">·</span>
          <span>F: Mua XP</span>
          <span aria-hidden="true" className="text-stone-600">·</span>
          <span>D: Đổi Quân Nhu</span>
          <span aria-hidden="true" className="text-stone-600">·</span>
          <span>P: Đội hình</span>
          <span aria-hidden="true" className="text-stone-600">·</span>
          <span>E: Codex</span>
          <span aria-hidden="true" className="text-stone-600">·</span>
          <span>A: Chiến Công</span>
        </footer>
      </div>
    </div>
  );
});
TitleScreen.displayName = 'TitleScreen';
