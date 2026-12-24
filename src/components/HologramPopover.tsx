import React, { useState, useRef, useLayoutEffect, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

export type HologramPlacement = 'top' | 'right' | 'left' | 'bottom';
export type HologramTone = 'cyan' | 'amber' | 'crimson' | 'emerald' | 'magenta';

interface HologramAnchorProps {
  content: React.ReactNode;
  children: React.ReactNode;
  placement?: HologramPlacement;
  tone?: HologramTone;
  widthClass?: string;
  maxWidthClass?: string;
  className?: string;
  disabled?: boolean;
  offset?: number;
  interactive?: boolean;
}

const TONE_STYLES: Record<
  HologramTone,
  {
    panel: string;
    corner: string;
    beamFrom: string;
    dot: string;
  }
> = {
  cyan: {
    panel: 'hologram-panel',
    corner: 'border-amber-400',
    beamFrom: 'rgba(201, 154, 59, 0.36)',
    dot: 'bg-amber-300 shadow-[0_0_8px_#D9A947]',
  },
  amber: {
    panel: 'hologram-panel-amber',
    corner: 'border-amber-300',
    beamFrom: 'rgba(251, 191, 36, 0.36)',
    dot: 'bg-amber-300 shadow-[0_0_8px_#fbbf24]',
  },
  crimson: {
    panel: 'hologram-panel-crimson',
    corner: 'border-red-400',
    beamFrom: 'rgba(220, 38, 38, 0.42)',
    dot: 'bg-red-400 shadow-[0_0_8px_#ef4444]',
  },
  emerald: {
    panel: 'hologram-panel',
    corner: 'border-emerald-400',
    beamFrom: 'rgba(34, 197, 94, 0.32)',
    dot: 'bg-emerald-300 shadow-[0_0_8px_#22c55e]',
  },
  magenta: {
    panel: 'hologram-panel-crimson',
    corner: 'border-fuchsia-400',
    beamFrom: 'rgba(192, 38, 211, 0.36)',
    dot: 'bg-fuchsia-300 shadow-[0_0_8px_#e879f9]',
  },
};

export const HologramAnchor: React.FC<HologramAnchorProps> = ({
  content,
  children,
  placement = 'top',
  tone = 'cyan',
  widthClass = 'w-72',
  maxWidthClass = 'max-w-[min(92vw,420px)]',
  className = '',
  disabled = false,
  offset = 14,
  interactive = false,
}) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    left: number;
    top: number;
    resolvedPlacement: HologramPlacement;
    anchorX: number;
    anchorY: number;
  } | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleOpen = useCallback(() => {
    clearCloseTimer();
    if (!disabled) setOpen(true);
  }, [clearCloseTimer, disabled]);

  const handleClose = useCallback(() => {
    clearCloseTimer();
    if (interactive) {
      closeTimerRef.current = window.setTimeout(() => {
        setOpen(false);
        closeTimerRef.current = null;
      }, 110);
    } else {
      setOpen(false);
    }
  }, [clearCloseTimer, interactive]);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const popEl = popoverRef.current;
    if (!triggerEl || !popEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const popRect = popEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;

    let resolved: HologramPlacement = placement;

    if (placement === 'top' && rect.top - popRect.height - offset < margin) {
      if (rect.bottom + popRect.height + offset <= vh - margin) {
        resolved = 'bottom';
      }
    } else if (placement === 'bottom' && rect.bottom + popRect.height + offset > vh - margin) {
      if (rect.top - popRect.height - offset >= margin) {
        resolved = 'top';
      }
    } else if (placement === 'right' && rect.right + popRect.width + offset > vw - margin) {
      if (rect.left - popRect.width - offset >= margin) {
        resolved = 'left';
      }
    } else if (placement === 'left' && rect.left - popRect.width - offset < margin) {
      if (rect.right + popRect.width + offset <= vw - margin) {
        resolved = 'right';
      }
    }

    let left = 0;
    let top = 0;
    const anchorX = rect.left + rect.width / 2;
    const anchorY = rect.top + rect.height / 2;

    if (resolved === 'top') {
      left = anchorX - popRect.width / 2;
      top = rect.top - popRect.height - offset;
    } else if (resolved === 'bottom') {
      left = anchorX - popRect.width / 2;
      top = rect.bottom + offset;
    } else if (resolved === 'right') {
      left = rect.right + offset;
      top = anchorY - popRect.height / 2;
    } else {
      left = rect.left - popRect.width - offset;
      top = anchorY - popRect.height / 2;
    }

    const maxLeft = Math.max(margin, vw - popRect.width - margin);
    const maxTop = Math.max(margin, vh - popRect.height - margin);
    left = Math.max(margin, Math.min(maxLeft, left));
    top = Math.max(margin, Math.min(maxTop, top));

    setCoords({ left, top, resolvedPlacement: resolved, anchorX, anchorY });
  }, [offset, placement]);

  useLayoutEffect(() => {
    if (!open || disabled) return;
    updatePosition();
    const raf = window.requestAnimationFrame(updatePosition);
    return () => window.cancelAnimationFrame(raf);
  }, [open, disabled, content, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handleResize = () => updatePosition();
    const handleScroll = (e: Event) => {
      if (e.target && popoverRef.current?.contains(e.target as Node)) return;
      updatePosition();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && popoverRef.current) {
      ro = new ResizeObserver(() => updatePosition());
      ro.observe(popoverRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
      ro?.disconnect();
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (disabled && open) {
      clearCloseTimer();
      setOpen(false);
    }
  }, [disabled, open, clearCloseTimer]);

  const toneStyle = TONE_STYLES[tone];

  const renderBeam = () => {
    if (!coords) return null;
    if (coords.resolvedPlacement === 'top') {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center"
        >
          <div
            className="h-3.5 w-24"
            style={{
              background: `linear-gradient(to bottom, ${toneStyle.beamFrom}, transparent)`,
              clipPath: 'polygon(6% 0%, 94% 0%, 62% 100%, 38% 100%)',
            }}
          />
          <span className={`w-1.5 h-1.5 rounded-full -mt-0.5 ${toneStyle.dot}`} />
        </div>
      );
    }
    if (coords.resolvedPlacement === 'bottom') {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center"
        >
          <span className={`w-1.5 h-1.5 rounded-full -mb-0.5 ${toneStyle.dot}`} />
          <div
            className="h-3.5 w-24"
            style={{
              background: `linear-gradient(to top, ${toneStyle.beamFrom}, transparent)`,
              clipPath: 'polygon(38% 0%, 62% 0%, 94% 100%, 6% 100%)',
            }}
          />
        </div>
      );
    }
    if (coords.resolvedPlacement === 'right') {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -left-3.5 -translate-y-1/2 flex items-center"
        >
          <span className={`w-1.5 h-1.5 rounded-full -mr-0.5 ${toneStyle.dot}`} />
          <div
            className="w-3.5 h-16"
            style={{
              background: `linear-gradient(to left, ${toneStyle.beamFrom}, transparent)`,
              clipPath: 'polygon(0% 38%, 100% 6%, 100% 94%, 0% 62%)',
            }}
          />
        </div>
      );
    }
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-3.5 -translate-y-1/2 flex items-center"
      >
        <div
          className="w-3.5 h-16"
          style={{
            background: `linear-gradient(to right, ${toneStyle.beamFrom}, transparent)`,
            clipPath: 'polygon(0% 6%, 100% 38%, 100% 62%, 0% 94%)',
          }}
        />
        <span className={`w-1.5 h-1.5 rounded-full -ml-0.5 ${toneStyle.dot}`} />
      </div>
    );
  };

  return (
    <>
      <div
        ref={triggerRef}
        className={className}
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
        onFocus={handleOpen}
        onBlur={handleClose}
      >
        {children}
      </div>

      {open &&
        !disabled &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="tooltip"
            onMouseEnter={interactive ? handleOpen : undefined}
            onMouseLeave={interactive ? handleClose : undefined}
            className={`fixed z-[75] ${
              interactive ? 'pointer-events-auto' : 'pointer-events-none'
            } ${widthClass} ${maxWidthClass} animate-holo-appear`}
            style={{
              left: coords ? `${coords.left}px` : '-9999px',
              top: coords ? `${coords.top}px` : '-9999px',
              opacity: coords ? 1 : 0,
            }}
          >
            <div
              className={`relative flex max-h-[calc(100dvh-24px)] flex-col overflow-hidden rounded-xl px-3.5 py-3 ${toneStyle.panel}`}
            >
              {/* Holographic scan sweep */}
              <div className="hologram-scanline-sweep" />

              {/* Cyber corner brackets */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1.5 left-1.5 z-20 w-2.5 h-2.5 border-t-2 border-l-2 ${toneStyle.corner}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1.5 right-1.5 z-20 w-2.5 h-2.5 border-t-2 border-r-2 ${toneStyle.corner}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1.5 left-1.5 z-20 w-2.5 h-2.5 border-b-2 border-l-2 ${toneStyle.corner}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1.5 right-1.5 z-20 w-2.5 h-2.5 border-b-2 border-r-2 ${toneStyle.corner}`}
              />

              <div className="vault-scroll relative z-10 min-h-0 flex-1 overflow-y-auto pr-0.5">
                {content}
              </div>
            </div>
            {renderBeam()}
          </div>,
          document.body,
        )}
    </>
  );
};
