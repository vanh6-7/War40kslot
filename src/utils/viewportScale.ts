/**
 * Pure deterministic viewport resize scale used by ViewportScaler and full-screen VFX overlays.
 * Equals 1 whenever the browser window is at least MIN_DESIGN_WIDTH x MIN_DESIGN_HEIGHT,
 * and smoothly scales down below 1 on smaller laptops or resized/zoomed windows.
 */
export const MIN_DESIGN_WIDTH = 1480;
export const MIN_DESIGN_HEIGHT = 820;

export function getViewportScale(): number {
  if (typeof window === 'undefined') return 1;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rawScale = Math.min(1, vw / MIN_DESIGN_WIDTH, vh / MIN_DESIGN_HEIGHT);
  return rawScale >= 0.995 ? 1 : Math.max(0.35, rawScale);
}

export function getStageDimensions(): { width: number; height: number; scale: number } {
  const vw = typeof window !== 'undefined' ? window.innerWidth : MIN_DESIGN_WIDTH;
  const vh = typeof window !== 'undefined' ? window.innerHeight : MIN_DESIGN_HEIGHT;
  const scale = getViewportScale();
  if (scale >= 1) {
    return { width: vw, height: vh, scale: 1 };
  }
  return {
    width: Math.ceil(vw / scale),
    height: Math.ceil(vh / scale),
    scale,
  };
}

/**
 * Convert a viewport DOMRect (from getBoundingClientRect) into logical stage coordinates
 * for elements positioned inside the scaled viewport stage.
 */
export function toStageRect(rect: DOMRect): {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
} {
  const s = getViewportScale();
  if (s === 1) {
    return {
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    };
  }
  return {
    left: rect.left / s,
    top: rect.top / s,
    right: rect.right / s,
    bottom: rect.bottom / s,
    width: rect.width / s,
    height: rect.height / s,
  };
}
