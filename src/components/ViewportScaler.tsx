import React, { useEffect, useState } from 'react';
import { getStageDimensions } from '../utils/viewportScale';

interface ViewportMetrics {
  scale: number;
  stageW: number;
  stageH: number;
}

function computeMetrics(): ViewportMetrics {
  const { width, height, scale } = getStageDimensions();
  return {
    scale,
    stageW: width,
    stageH: height,
  };
}

/**
 * Keeps the exact original desktop UI layout untouched and proportionally scales the entire
 * stage to fit the browser window cleanly whenever resized smaller than 1480x820 (e.g. laptops
 * or browser zoom). At >=1480x820, renders at native 1:1 with zero CSS transform.
 */
export const ViewportScaler: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [metrics, setMetrics] = useState<ViewportMetrics>(() => computeMetrics());

  useEffect(() => {
    const sync = () => {
      setMetrics(computeMetrics());
    };
    sync();
    window.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('resize', sync);
    };
  }, []);

  if (metrics.scale >= 1) {
    return <div className="h-dvh w-full overflow-hidden">{children}</div>;
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0B0908]">
      <div
        className="viewport-scaled relative overflow-hidden"
        style={{
          width: `${metrics.stageW}px`,
          height: `${metrics.stageH}px`,
          transform: `scale(${metrics.scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
};
