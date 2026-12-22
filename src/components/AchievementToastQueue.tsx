import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AchievementDef,
  DIFFICULTY_META,
} from '../data/achievements';
import { audioEngine } from '../engine/audio';
import { AchievementPixelIcon } from './AchievementPixelIcons';
import { X } from 'lucide-react';

interface AchievementToastQueueProps {
  queue: AchievementDef[];
  unlockedCount: number;
  totalCount: number;
  paused?: boolean;
  onShift: () => void;
  onOpenAchievements: () => void;
}

type ToastPhase = 'idle' | 'entering' | 'visible' | 'exiting';

const EXIT_DURATION_MS = 240;

export const AchievementToastQueue: React.FC<AchievementToastQueueProps> = ({
  queue,
  unlockedCount,
  totalCount,
  paused = false,
  onShift,
  onOpenAchievements,
}) => {
  const current = queue[0] ?? null;
  const remainingCount = Math.max(0, queue.length - 1);

  const [phase, setPhase] = useState<ToastPhase>('idle');
  const [displayedItem, setDisplayedItem] = useState<AchievementDef | null>(null);

  const holdTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastSoundIdRef = useRef<string | null>(null);
  const shiftingRef = useRef<boolean>(false);

  const clearAllTimers = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerExit = useCallback(() => {
    if (shiftingRef.current) return;
    shiftingRef.current = true;
    clearAllTimers();
    setPhase('exiting');
    exitTimerRef.current = window.setTimeout(() => {
      setDisplayedItem(null);
      setPhase('idle');
      shiftingRef.current = false;
      onShift();
    }, EXIT_DURATION_MS);
  }, [clearAllTimers, onShift]);

  useEffect(() => {
    // Pause neatly if a higher-priority top banner (e.g. Primarch Awaken) is active
    if (paused) {
      if (phase === 'idle') return;
      return;
    }

    if (!current) {
      if (displayedItem && !shiftingRef.current) {
        setDisplayedItem(null);
        setPhase('idle');
      }
      return;
    }

    if (shiftingRef.current) return;

    if (!displayedItem || displayedItem.id !== current.id) {
      clearAllTimers();
      setDisplayedItem(current);
      setPhase('entering');

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          setPhase('visible');
        });
      });

      if (lastSoundIdRef.current !== current.id) {
        lastSoundIdRef.current = current.id;
        audioEngine.playAchievementUnlock(
          current.difficulty,
          Boolean(current.isTrueVictory)
        );
      }

      const baseHold =
        queue.length >= 5
          ? 1900
          : queue.length >= 3
          ? 2450
          : queue.length === 2
          ? 3000
          : 3800;
      const holdMs = current.isTrueVictory ? baseHold + 1400 : baseHold;

      holdTimerRef.current = window.setTimeout(() => {
        triggerExit();
      }, holdMs);
    }
  }, [current, displayedItem, paused, phase, queue.length, clearAllTimers, triggerExit]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  if (!displayedItem || phase === 'idle') return null;

  const meta = DIFFICULTY_META[displayedItem.difficulty];
  const pct =
    totalCount > 0 ? ((unlockedCount / totalCount) * 100).toFixed(1) : '0.0';
  const isVisible = phase === 'visible';
  const isTrueVictory = Boolean(displayedItem.isTrueVictory);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-[78] flex justify-center px-3"
    >
      <div
        className={`pointer-events-auto relative w-full max-w-[470px] overflow-hidden rounded-lg border bg-[#16110D]/96 shadow-[0_14px_38px_rgba(0,0,0,0.75)] transition-[transform,opacity] duration-250 ease-out will-change-transform ${
          isTrueVictory
            ? 'border-amber-300/80 shadow-[0_14px_44px_rgba(251,191,36,0.3)]'
            : meta.borderClass
        }`}
        style={{
          transform: isVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, -135%, 0)',
          opacity: isVisible ? 1 : 0,
        }}
      >
        {/* Top subtle accent hairline */}
        <div
          className={`h-[2px] w-full ${
            isTrueVictory
              ? 'bg-gradient-to-r from-amber-300 via-red-400 to-amber-300'
              : meta.barClass
          }`}
        />

        <div className="flex items-start gap-3.5 px-3.5 py-3">
          {/* 16x16 Handcrafted Pixel Art Badge */}
          <div
            className={`relative mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-md border ${
              isTrueVictory
                ? 'border-amber-300/85 bg-gradient-to-br from-amber-500/25 via-red-500/15 to-amber-300/20'
                : meta.squareBgClass
            }`}
            style={{
              boxShadow: `inset 0 0 12px ${meta.accentHex}26`,
            }}
          >
            <AchievementPixelIcon
              achievementId={displayedItem.id}
              unlocked
              sizeClass="h-10 w-10"
              label={displayedItem.title}
            />
          </div>

          {/* Text body — click to jump straight to Achievements gallery */}
          <button
            type="button"
            onClick={() => {
              onOpenAchievements();
              triggerExit();
            }}
            className="min-w-0 flex-1 text-left focus:outline-none cursor-pointer"
          >
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono-num text-[10px] uppercase tracking-wider text-stone-400">
              <span
                className={
                  isTrueVictory
                    ? 'font-bold text-amber-300'
                    : `font-bold ${meta.textClass}`
                }
              >
                {isTrueVictory ? 'CHIẾN THẮNG ĐẾ CHẾ' : 'CHIẾN CÔNG ĐẠT ĐƯỢC'}
              </span>
              <span aria-hidden="true" className="text-stone-600">
                ·
              </span>
              <span className={meta.textClass}>{meta.label}</span>
              <span aria-hidden="true" className="text-stone-600">
                ·
              </span>
              <span className="text-stone-300">
                {unlockedCount}/{totalCount} ({pct}%)
              </span>
              {remainingCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-stone-600">
                    ·
                  </span>
                  <span className="font-semibold text-amber-300">
                    +{remainingCount} chờ
                  </span>
                </>
              )}
            </div>

            <div className="mt-0.5 truncate font-display text-[15px] font-bold leading-snug text-amber-50">
              {displayedItem.title}
            </div>

            <p className="mt-0.5 line-clamp-2 text-[11px] italic leading-relaxed text-stone-300/95">
              “{displayedItem.quote}”
            </p>
          </button>

          {/* Dismiss / Skip to next queued achievement */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerExit();
            }}
            aria-label={remainingCount > 0 ? 'Xem chiến công tiếp theo' : 'Đóng thông báo chiến công'}
            title={remainingCount > 0 ? `Bỏ qua (+${remainingCount} đang chờ)` : 'Đóng'}
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-stone-700/70 bg-[#1E1712] text-stone-400 transition-colors hover:border-stone-500 hover:text-stone-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
