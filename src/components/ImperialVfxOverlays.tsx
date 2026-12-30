import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BossDef } from '../types/game';
import { BossPixelAvatar } from './BossPixelAvatars';
import { AeldariFxCanvas } from './AeldariFxCanvas';
import { RavenGuardFxCanvas } from './RavenGuardFxCanvas';
import { getStageDimensions, toStageRect } from '../utils/viewportScale';

export interface BossKillSealFxState {
  seq: number;
  boss: BossDef;
  isFinalBoss?: boolean;
}

export interface TicketFlightFxState {
  seq: number;
  ticketCount: number;
}

export interface RedButtonIgnitionFxState {
  seq: number;
  isMechanicus: boolean;
  mechanicusMult?: number;
}

export interface ShieldBreakFxState {
  seq: number;
  isKhorne: boolean;
  skullsGained?: number;
}

const BOSS_SHARDS = [
  { sx: '-92px', sy: '-68px', sr: '-160deg', color: '#F43F5E', size: 10 },
  { sx: '88px', sy: '-74px', sr: '145deg', color: '#FB7185', size: 9 },
  { sx: '-110px', sy: '-14px', sr: '-210deg', color: '#F59E0B', size: 11 },
  { sx: '108px', sy: '-18px', sr: '195deg', color: '#DC2626', size: 10 },
  { sx: '-84px', sy: '56px', sr: '-140deg', color: '#FDE047', size: 8 },
  { sx: '92px', sy: '62px', sr: '165deg', color: '#E11D48', size: 9 },
  { sx: '-42px', sy: '-95px', sr: '-110deg', color: '#FCA5A5', size: 8 },
  { sx: '46px', sy: '-92px', sr: '125deg', color: '#FBBF24', size: 9 },
  { sx: '-52px', sy: '86px', sr: '-180deg', color: '#991B1B', size: 10 },
  { sx: '54px', sy: '82px', sr: '175deg', color: '#B91C1C', size: 10 },
  { sx: '-18px', sy: '-78px', sr: '-90deg', color: '#FDE68A', size: 7 },
  { sx: '24px', sy: '90px', sr: '210deg', color: '#EF4444', size: 8 },
  { sx: '-72px', sy: '-36px', sr: '-130deg', color: '#F97316', size: 9 },
  { sx: '76px', sy: '34px', sr: '140deg', color: '#FB923C', size: 8 },
];

/**
 * 1A. Inquisitorial Red Wax Seal Stamp ("ĐÃ THANH TRỪNG") + Boss Pixel Avatar Shatter
 */
export const BossKillSealOverlay: React.FC<{ fx: BossKillSealFxState | null }> = ({ fx }) => {
  if (!fx) return null;
  const accent = fx.boss.accentHex || '#EF4444';
  return (
    <div
      key={fx.seq}
      className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center"
      aria-hidden="true"
    >
      {/* Subtle crimson vignette flash */}
      <div
        className="absolute inset-0 animate-seal-stamp-slam"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(185, 28, 28, 0.28) 0%, rgba(12, 8, 8, 0.42) 55%, transparent 100%)',
        }}
      />

      <div className="relative flex flex-col items-center justify-center">
        {/* Shattering Boss Avatar + Pixel Shards */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="animate-boss-shard-fly opacity-90" style={{ '--sx': '0px', '--sy': '18px', '--sr': '-12deg' } as React.CSSProperties}>
            <BossPixelAvatar
              bossId={fx.boss.id}
              accentHex={accent}
              sizeClass="h-16 w-16"
            />
          </div>
          {BOSS_SHARDS.map((shard, i) => (
            <span
              key={i}
              className="animate-boss-shard-fly absolute rounded-[1px] shadow-[0_0_8px_rgba(244,63,94,0.8)]"
              style={
                {
                  width: `${shard.size}px`,
                  height: `${shard.size}px`,
                  backgroundColor: i % 3 === 0 ? accent : shard.color,
                  border: '1px solid rgba(254, 240, 138, 0.5)',
                  '--sx': shard.sx,
                  '--sy': shard.sy,
                  '--sr': shard.sr,
                  animationDelay: `${(i % 4) * 18}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Crimson Inquisitorial Wax Seal Stamp */}
        <div className="animate-seal-stamp-slam -mt-14 flex flex-col items-center">
          <div
            className="relative flex items-center gap-2.5 rounded-xl border-[3px] border-amber-300/90 px-5 py-2.5 shadow-[0_0_38px_rgba(220,38,38,0.85),inset_0_0_18px_rgba(254,202,202,0.3)]"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #DC2626 0%, #991B1B 58%, #5F1111 100%)',
            }}
          >
            {/* Wax Rosette Medallion */}
            <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]" fill="none">
              <circle cx="18" cy="18" r="15" fill="#7F1D1D" stroke="#FDE047" strokeWidth="2" strokeDasharray="3 2" />
              <circle cx="18" cy="18" r="11" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
              {/* Inquisitorial "I" + Skull */}
              <path d="M18 7V29M13 10H23M13 26H23" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="square" />
              <circle cx="18" cy="18" r="3.4" fill="#FEF08A" />
              <circle cx="16.8" cy="17.6" r="0.8" fill="#7F1D1D" />
              <circle cx="19.2" cy="17.6" r="0.8" fill="#7F1D1D" />
            </svg>
            <div className="flex flex-col">
              <span className="font-pixel text-[10px] tracking-[0.22em] text-amber-200/90 uppercase">
                {fx.isFinalBoss ? 'CHUNG KẾT IMPERIUM' : 'INQUISITION DECREE'}
              </span>
              <span className="font-pixel text-lg sm:text-xl font-black tracking-[0.14em] text-amber-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                ĐÃ THANH TRỪNG
              </span>
              <span className="text-[11px] font-bold text-rose-100/90 truncate max-w-[240px]">
                {fx.boss.name}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 1B. Ticket Flight Overlay: 3–5 emerald light beams flying from Pay Debt button to Header Ticket counter
 */
export const TicketFlightOverlay: React.FC<{ fx: TicketFlightFxState | null }> = ({ fx }) => {
  const [coords, setCoords] = useState<{
    startX: number;
    startY: number;
    dx: number;
    dy: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!fx) {
      setCoords(null);
      return;
    }
    const stage = getStageDimensions();
    const fromEl = document.querySelector('[data-pay-debt-btn]');
    const toEl = document.querySelector('[data-header-tickets]');
    if (!fromEl || !toEl) {
      // Fallback approximate screen trajectory (center-top to header-right)
      setCoords({
        startX: stage.width * 0.5,
        startY: stage.height * 0.28,
        dx: stage.width * 0.12,
        dy: -stage.height * 0.22,
      });
      return;
    }
    const fromRect = toStageRect(fromEl.getBoundingClientRect());
    const toRect = toStageRect(toEl.getBoundingClientRect());
    const startX = fromRect.left + fromRect.width / 2;
    const startY = fromRect.top + fromRect.height / 2;
    const endX = toRect.left + toRect.width / 2;
    const endY = toRect.top + toRect.height / 2;
    setCoords({
      startX,
      startY,
      dx: endX - startX,
      dy: endY - startY,
    });
  }, [fx]);

  if (!fx || !coords) return null;

  const beamCount = Math.max(3, Math.min(5, fx.ticketCount + 2));

  return (
    <div
      key={fx.seq}
      className="pointer-events-none fixed inset-0 z-[94] overflow-hidden"
      aria-hidden="true"
    >
      {Array.from({ length: beamCount }).map((_, idx) => {
        const curveSpread = (idx - (beamCount - 1) / 2) * 34;
        return (
          <div
            key={idx}
            className="animate-ticket-beam-fly fixed flex items-center justify-center"
            style={
              {
                left: `${coords.startX}px`,
                top: `${coords.startY}px`,
                '--tx': `${coords.dx}px`,
                '--ty': `${coords.dy}px`,
                '--cx': `${curveSpread}px`,
                animationDelay: `${idx * 68}ms`,
              } as React.CSSProperties
            }
          >
            <div className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute h-6 w-6 rounded-full bg-emerald-400/45 blur-[4px]" />
              <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] border border-emerald-100 bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.95)]" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 2. Orbital Exterminatus Beam (15-Cell Jackpot) — 60fps Canvas Orbital Lance Bombardment
 */
export const ExterminatusBeamOverlay: React.FC<{
  active: boolean;
  seq: number;
  isOmega?: boolean;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({ active, seq, isOmega = false, fastMode = false, isTurboMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(240, rect.width);
      height = Math.max(140, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(width * dpr);
      const th = Math.round(height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const durationMs = isTurboMode ? 380 : fastMode ? 853 : 1280;
    const emberCount = isTurboMode ? 24 : 56;
    const embers = Array.from({ length: emberCount }, (_, i) => {
      const a = (Math.PI * 2 * i) / emberCount + (Math.random() - 0.5) * 0.25;
      const spd = 95 + Math.random() * 240;
      return {
        x: width * 0.5 + (Math.random() - 0.5) * 28,
        y: height * 0.52 + (Math.random() - 0.5) * 18,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.65 - 35,
        r: 1.5 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.36 + Math.random() * 0.44,
        delay: 0.16 + Math.random() * 0.16,
        color: isOmega
          ? i % 3 === 0
            ? '#FFFFFF'
            : i % 2 === 0
              ? '#FEF08A'
              : '#F59E0B'
          : i % 3 === 0
            ? '#FEF08A'
            : i % 2 === 0
              ? '#FB923C'
              : '#EF4444',
      };
    });

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = Math.min(1, Math.max(0, elapsed / durationMs));
      const cx = width * 0.5;
      const cy = height * 0.52;

      ctx.clearRect(0, 0, width, height);

      // Thermal vignette + perimeter flare
      const vigAlpha = p < 0.15 ? (p / 0.15) * 0.45 : (1 - (p - 0.15) / 0.85) * 0.45;
      if (vigAlpha > 0.01) {
        const vg = ctx.createRadialGradient(cx, cy, width * 0.15, cx, cy, width * 0.72);
        vg.addColorStop(0, isOmega ? `rgba(250,204,21,${(vigAlpha * 0.38).toFixed(3)})` : `rgba(234,88,12,${(vigAlpha * 0.38).toFixed(3)})`);
        vg.addColorStop(1, `rgba(12,4,4,${(vigAlpha * 0.85).toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Phase 1 (0..0.24): Orbital target lock laser + rotating Imperial reticle
      if (p < 0.28) {
        const lp = Math.min(1, p / 0.18);
        const lockAlpha = p > 0.18 ? 1 - (p - 0.18) / 0.1 : lp;
        const retR = 44 - lp * 16;
        ctx.save();
        ctx.globalAlpha = lockAlpha * 0.88;
        ctx.strokeStyle = isOmega ? '#FEF08A' : '#FB923C';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();

        ctx.translate(cx, cy);
        ctx.rotate(p * 7.5);
        ctx.beginPath();
        ctx.arc(0, 0, retR, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 4; k++) {
          const ang = (Math.PI / 2) * k;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (retR - 8), Math.sin(ang) * (retR - 8));
          ctx.lineTo(Math.cos(ang) * (retR + 10), Math.sin(ang) * (retR + 10));
          ctx.stroke();
        }
        ctx.restore();
      }

      // Phase 2 (0.14..0.84): Multi-layered Orbital Lance Column
      if (p >= 0.14 && p <= 0.88) {
        const bp = (p - 0.14) / 0.74;
        const slam = Math.min(1, bp / 0.14);
        const decay = bp > 0.45 ? Math.max(0, 1 - (bp - 0.45) / 0.55) : 1;
        const pulse = 1 + Math.sin(elapsed * 0.045) * 0.08;
        const outerHalfW = (width * 0.15 + (1 - decay) * 14) * slam * decay * pulse;
        const coreHalfW = Math.max(3, outerHalfW * 0.28);

        // Outer ionization column
        const beamGrad = ctx.createLinearGradient(cx - outerHalfW, 0, cx + outerHalfW, 0);
        if (isOmega) {
          beamGrad.addColorStop(0, 'rgba(245,158,11,0)');
          beamGrad.addColorStop(0.22, `rgba(250,204,21,${(0.42 * decay).toFixed(3)})`);
          beamGrad.addColorStop(0.44, `rgba(254,249,195,${(0.92 * decay).toFixed(3)})`);
          beamGrad.addColorStop(0.5, `rgba(255,255,255,${decay.toFixed(3)})`);
          beamGrad.addColorStop(0.56, `rgba(254,249,195,${(0.92 * decay).toFixed(3)})`);
          beamGrad.addColorStop(0.78, `rgba(250,204,21,${(0.42 * decay).toFixed(3)})`);
          beamGrad.addColorStop(1, 'rgba(245,158,11,0)');
        } else {
          beamGrad.addColorStop(0, 'rgba(220,38,38,0)');
          beamGrad.addColorStop(0.22, `rgba(239,68,68,${(0.48 * decay).toFixed(3)})`);
          beamGrad.addColorStop(0.44, `rgba(254,215,170,${(0.94 * decay).toFixed(3)})`);
          beamGrad.addColorStop(0.5, `rgba(255,255,255,${decay.toFixed(3)})`);
          beamGrad.addColorStop(0.56, `rgba(254,215,170,${(0.94 * decay).toFixed(3)})`);
          beamGrad.addColorStop(0.78, `rgba(239,68,68,${(0.48 * decay).toFixed(3)})`);
          beamGrad.addColorStop(1, 'rgba(220,38,38,0)');
        }
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cx - outerHalfW, 0, outerHalfW * 2, height);

        // White-hot needle core
        ctx.fillStyle = `rgba(255,255,255,${(decay * 0.95).toFixed(3)})`;
        ctx.fillRect(cx - coreHalfW, 0, coreHalfW * 2, height);

        // Descending plasma compression collars
        for (let r = 0; r < 3; r++) {
          const ry = ((elapsed * 0.62 + r * (height / 3)) % (height + 40)) - 20;
          ctx.save();
          ctx.globalAlpha = decay * 0.72;
          ctx.strokeStyle = isOmega ? '#FEF08A' : '#FDBA74';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(cx, ry, outerHalfW * 0.72, 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Ground impact flare
        const flareR = outerHalfW * 1.9;
        const fg = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.max(8, flareR));
        fg.addColorStop(0, `rgba(255,255,255,${(decay * 0.95).toFixed(3)})`);
        fg.addColorStop(0.35, isOmega ? `rgba(253,224,71,${(decay * 0.72).toFixed(3)})` : `rgba(251,146,60,${(decay * 0.72).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(8, flareR), 0, Math.PI * 2);
        ctx.fill();
      }

      // Phase 3: Three staggered expanding planetary shockwave rings
      for (let k = 0; k < 3; k++) {
        const rp = (p - (0.16 + k * 0.08)) / 0.62;
        if (rp <= 0 || rp >= 1) continue;
        const ease = 1 - Math.pow(1 - rp, 3);
        const rx = 18 + ease * width * 0.56;
        const ry = 12 + ease * height * 0.48;
        ctx.save();
        ctx.globalAlpha = (1 - rp) * (k === 0 ? 0.9 : 0.6);
        ctx.strokeStyle = isOmega ? '#FEF08A' : k === 0 ? '#FDBA74' : '#EF4444';
        ctx.lineWidth = (4.5 - k) * (1 - rp * 0.65);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Molten planetary sparks & rising debris
      for (const e of embers) {
        if (p < e.delay) continue;
        e.life += dt;
        if (e.life >= e.maxLife) continue;
        const ep = e.life / e.maxLife;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vy += 90 * dt;
        e.vx *= Math.pow(0.45, dt);
        ctx.save();
        ctx.globalAlpha = (1 - ep) * 0.95;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * (1 - ep * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      // Drive Gothic EXTERMINATUS decree title via rAF
      if (titleRef.current) {
        const enter = Math.min(1, Math.max(0, (p - 0.14) / 0.14));
        const easeIn = 1 - Math.pow(1 - enter, 3);
        const exit = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
        const alpha = easeIn * exit;
        const scale = 1.24 - easeIn * 0.24;
        titleRef.current.style.opacity = alpha.toFixed(3);
        titleRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [active, seq, isOmega, fastMode, isTurboMode]);

  if (!active) return null;

  return (
    <div
      key={seq}
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden rounded-lg flex items-center justify-center"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Gothic EXTERMINATUS Title */}
      <div
        ref={titleRef}
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        className="relative z-10 flex flex-col items-center text-center px-3"
      >
        <span
          className={`rounded border px-3.5 py-1 font-pixel text-lg sm:text-2xl font-black tracking-[0.2em] text-amber-100 ${
            isOmega
              ? 'border-yellow-300/90 bg-[#140E02]/92 shadow-[0_0_28px_rgba(250,204,21,0.85)]'
              : 'border-amber-300/85 bg-[#160604]/92 shadow-[0_0_28px_rgba(239,68,68,0.8)]'
          }`}
        >
          {isOmega ? 'OMEGA EXTERMINATUS' : 'EXTERMINATUS'}
        </span>
        <span className="mt-1 rounded bg-rose-950/90 border border-amber-400/55 px-2.5 py-0.5 font-pixel text-[10px] tracking-[0.18em] text-amber-200">
          OANH TẠC QUỸ ĐẠO · 15 Ô TOÀN BẢNG
        </span>
      </div>
    </div>
  );
};

/**
 * 3. Raven Guard Lightning Claw Ambush & Aeldari Divination CRIT / Glass Crack Overlay
 */
export const AmbushAeldariOverlay: React.FC<{
  ambushMult: number;
  ambushTier?: number;
  fortuneMult?: number;
  seq: number;
  show: boolean;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({
  ambushMult,
  ambushTier = 0,
  fortuneMult,
  seq,
  show,
  fastMode = false,
  isTurboMode = false,
}) => {
  if (!show) return null;
  const hasAmbush = ambushMult > 1.001;
  const hasFortuneCrit = fortuneMult !== undefined && fortuneMult > 1.001;
  const hasFortuneMiss = fortuneMult !== undefined && fortuneMult < 0.999;

  if (!hasAmbush && !hasFortuneCrit && !hasFortuneMiss) return null;

  return (
    <div
      key={seq}
      className="pointer-events-none absolute inset-0 z-[35] overflow-hidden rounded-lg"
      aria-hidden="true"
    >
      {/* 3A. Raven Guard: 60fps Canvas Corax Lightning Claw Ambush (Prestige X-Cross at Tier 6+) */}
      {hasAmbush && (
        <RavenGuardFxCanvas
          ambushMult={ambushMult}
          ambushTier={ambushTier}
          seq={seq}
          fastMode={fastMode}
          isTurboMode={isTurboMode}
        />
      )}

      {/* 3B / 3C. Aeldari Divination CRIT & MISS — 60fps Canvas + rAF (immune to prefers-reduced-motion) */}
      {(hasFortuneCrit || hasFortuneMiss) && (
        <AeldariFxCanvas
          fortuneMult={fortuneMult!}
          seq={seq}
          hasAmbush={hasAmbush}
          fastMode={fastMode}
          isTurboMode={isTurboMode}
        />
      )}
    </div>
  );
};

/**
 * 4. Red Button Ignition Wave sweeping up across the 3×5 grid + Mechanicus Golden Cog Spark (60fps Canvas)
 */
export const RedButtonIgnitionOverlay: React.FC<{
  fx: RedButtonIgnitionFxState | null;
  fastMode?: boolean;
  isTurboMode?: boolean;
}> = ({ fx, fastMode = false, isTurboMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tagRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!fx) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(200, rect.width);
      height = Math.max(120, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(width * dpr);
      const th = Math.round(height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const durationMs = isTurboMode ? 240 : fastMode ? 453 : 680;
    const sparks = Array.from({ length: isTurboMode ? 14 : 30 }, (_, i) => ({
      x: width * (0.04 + Math.random() * 0.92),
      y: height * (0.72 + Math.random() * 0.28),
      vx: (Math.random() - 0.5) * 44,
      vy: -(130 + Math.random() * 190),
      size: 1.5 + Math.random() * 2.4,
      delay: Math.random() * 0.24,
      color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#F97316' : '#EF4444',
    }));

    const startTs = performance.now();
    let lastTs = startTs;
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const p = Math.min(1, Math.max(0, elapsed / durationMs));
      const ease = 1 - Math.pow(1 - p, 3);
      const fade = p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.48) : 1;

      ctx.clearRect(0, 0, width, height);

      // Sweeping thermal ignition crest rising from bottom -> top
      const crestY = height * (1.05 - ease * 1.25);
      const bandH = height * 0.52;
      const wg = ctx.createLinearGradient(0, crestY - 12, 0, crestY + bandH);
      wg.addColorStop(0, 'rgba(254, 240, 138, 0)');
      wg.addColorStop(0.08, `rgba(254, 240, 138, ${(0.72 * fade).toFixed(3)})`);
      wg.addColorStop(0.26, `rgba(249, 115, 22, ${(0.48 * fade).toFixed(3)})`);
      wg.addColorStop(0.62, `rgba(220, 38, 38, ${(0.28 * fade).toFixed(3)})`);
      wg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, Math.max(0, crestY - 12), width, bandH + 12);

      // Sharp glowing plasma leading edge
      if (crestY > -4 && crestY < height + 4) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(254, 249, 195, ${(0.9 * fade).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(0, crestY);
        ctx.lineTo(width, crestY);
        ctx.stroke();
        ctx.restore();
      }

      // Rising forge sparks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const s of sparks) {
        if (p < s.delay) continue;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = fade * 0.92;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x - s.size * 0.5, s.y - s.size * 1.4, s.size, s.size * 2.8);
      }
      ctx.restore();

      if (tagRef.current) {
        const enter = Math.min(1, p / 0.22);
        const exit = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
        tagRef.current.style.opacity = (enter * exit).toFixed(3);
        tagRef.current.style.transform = `translate3d(0, ${((1 - enter) * 10 - (1 - exit) * 8).toFixed(1)}px, 0)`;
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [fx, fastMode, isTurboMode]);

  if (!fx) return null;
  return (
    <div
      key={fx.seq}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-lg"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Mechanicus Golden Cog Brass Tag */}
      {fx.isMechanicus && (
        <div
          ref={tagRef}
          style={{ opacity: 0, willChange: 'transform, opacity' }}
          className="absolute top-2 right-4 flex items-center gap-1.5 rounded border border-amber-300/90 bg-[#1B1004]/95 px-2.5 py-0.5 shadow-[0_0_18px_rgba(251,191,36,0.8)]"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-amber-300" fill="none">
            <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="2.2" />
            <path
              d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M19.1 4.9L17 7M7 17L4.9 19.1"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-pixel text-[10px] font-bold text-amber-200 tracking-wider">
            CƠ GIÁO{fx.mechanicusMult && fx.mechanicusMult > 1 ? ` ×${fx.mechanicusMult.toFixed(2)}` : '+'}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * 5B. Compact Tumbling Crimson-Violet Chaos Die in top-right corner of 3×5 grid for dice_chaos Bosses
 */
export const BossChaosDieBadge: React.FC<{
  activeBoss: BossDef | null;
  isSpinning: boolean;
  bossChaosRoll?: number;
}> = ({ activeBoss, isSpinning, bossChaosRoll }) => {
  if (!activeBoss || activeBoss.modifierType !== 'dice_chaos') return null;

  const hasResult = !isSpinning && bossChaosRoll !== undefined;
  const isFavorable = hasResult && bossChaosRoll! >= 1;
  const isUnfavorable = hasResult && bossChaosRoll! < 1;

  return (
    <div
      className={`pointer-events-none absolute top-1.5 right-1.5 z-[25] flex items-center gap-1.5 rounded-md border px-2 py-1 backdrop-blur-sm transition-colors ${
        isSpinning
          ? 'border-fuchsia-400/80 bg-purple-950/90 text-fuchsia-200 shadow-[0_0_12px_rgba(192,38,211,0.55)]'
          : isFavorable
            ? 'border-amber-300/90 bg-amber-950/90 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.65)]'
            : isUnfavorable
              ? 'border-rose-400/90 bg-rose-950/90 text-rose-200 shadow-[0_0_14px_rgba(244,63,94,0.65)]'
              : 'border-fuchsia-500/60 bg-slate-950/85 text-fuchsia-200'
      }`}
      title="Xúc Xắc Hỗn Mang của Trùm (thay đổi hệ số mỗi lượt quay)"
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-4 w-4 shrink-0 ${isSpinning ? 'animate-chaos-die-tumble' : ''}`}
        fill="none"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="3.5"
          fill={isFavorable ? '#78350F' : isUnfavorable ? '#881337' : '#581C87'}
          stroke={isFavorable ? '#FDE047' : isUnfavorable ? '#FDA4AF' : '#E879F9'}
          strokeWidth="1.8"
        />
        <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
        <circle cx="15.5" cy="8.5" r="1.5" fill="currentColor" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        <circle cx="8.5" cy="15.5" r="1.5" fill="currentColor" />
        <circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" />
      </svg>
      <span className="font-mono-num text-[11px] font-black leading-none">
        {isSpinning
          ? '×?.??'
          : bossChaosRoll !== undefined
            ? `×${bossChaosRoll.toFixed(2)}`
            : '×0.7–1.4'}
      </span>
    </div>
  );
};

const SHIELD_SHARDS = [
  { dx: '-46px', dy: '-26px', dr: '-140deg' },
  { dx: '48px', dy: '-30px', dr: '130deg' },
  { dx: '-34px', dy: '28px', dr: '-105deg' },
  { dx: '38px', dy: '26px', dr: '115deg' },
  { dx: '0px', dy: '-42px', dr: '85deg' },
  { dx: '-56px', dy: '4px', dr: '-175deg' },
];

/**
 * 5C. Shield Break Shards + Khorne Crimson Skull flying toward ☠ X/8 counter
 */
export const ShieldBreakOverlay: React.FC<{ fx: ShieldBreakFxState | null }> = ({ fx }) => {
  const [skullVec, setSkullVec] = useState<{
    startX: number;
    startY: number;
    dx: number;
    dy: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!fx) {
      setSkullVec(null);
      return;
    }
    const stage = getStageDimensions();
    const shieldEl =
      document.querySelector('[data-shield-bar]') ??
      document.querySelector('[data-slot-grid]');
    const khorneEl = document.querySelector('[data-khorne-skull-badge]');
    const sRect = shieldEl ? toStageRect(shieldEl.getBoundingClientRect()) : undefined;
    const startX = sRect ? sRect.left + sRect.width / 2 : stage.width * 0.5;
    const startY = sRect ? sRect.top + sRect.height / 2 : stage.height * 0.34;

    if (fx.isKhorne && khorneEl) {
      const kRect = toStageRect(khorneEl.getBoundingClientRect());
      setSkullVec({
        startX,
        startY,
        dx: kRect.left + kRect.width / 2 - startX,
        dy: kRect.top + kRect.height / 2 - startY,
      });
    } else {
      setSkullVec({
        startX,
        startY,
        dx: 0,
        dy: -48,
      });
    }
  }, [fx]);

  if (!fx || !skullVec) return null;

  return (
    <div
      key={fx.seq}
      className="pointer-events-none fixed inset-0 z-[92] overflow-hidden"
      aria-hidden="true"
    >
      {/* Shattered Ceramite Shield Shards */}
      <div
        className="fixed"
        style={{ left: `${skullVec.startX}px`, top: `${skullVec.startY}px` }}
      >
        {SHIELD_SHARDS.map((s, idx) => (
          <span
            key={idx}
            className="animate-shield-shard absolute block h-2.5 w-2.5"
            style={
              {
                clipPath: 'polygon(50% 0%, 100% 60%, 35% 100%, 0% 45%)',
                backgroundColor: fx.isKhorne ? '#FB7185' : '#38BDF8',
                boxShadow: fx.isKhorne
                  ? '0 0 10px rgba(244,63,94,0.85)'
                  : '0 0 10px rgba(56,189,248,0.85)',
                '--dx': s.dx,
                '--dy': s.dy,
                '--dr': s.dr,
              } as React.CSSProperties
            }
          />
        ))}
        <span className="animate-shield-shard absolute -translate-x-1/2 -translate-y-4 whitespace-nowrap rounded border border-sky-300/75 bg-slate-950/90 px-2 py-0.5 font-pixel text-[10px] font-bold text-sky-200 shadow-lg" style={{ '--dx': '0px', '--dy': '-28px', '--dr': '0deg' } as React.CSSProperties}>
          {fx.isKhorne
            ? `☠ KHORNE ĐẬP GIÁP${fx.skullsGained ? ` +${fx.skullsGained} SỌ` : ''}!`
            : '💥 VỠ GIÁP!'}
        </span>
      </div>

      {/* Khorne Crimson Skull Flying to ☠ X/8 Counter */}
      {fx.isKhorne && (
        <div
          className="animate-ticket-beam-fly fixed flex items-center justify-center"
          style={
            {
              left: `${skullVec.startX}px`,
              top: `${skullVec.startY}px`,
              '--tx': `${skullVec.dx}px`,
              '--ty': `${skullVec.dy}px`,
              '--cx': '28px',
            } as React.CSSProperties
          }
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-amber-300 bg-rose-700 text-xs font-bold text-amber-100 shadow-[0_0_16px_rgba(244,63,94,0.95)]">
            ☠
          </span>
        </div>
      )}
    </div>
  );
};

const EMBER_SEEDS = [
  { side: 'left', offset: '1.2%', bottom: '8%', size: 4, dur: '4.8s', delay: '0s', ex: '16px', color: '#F97316' },
  { side: 'left', offset: '2.8%', bottom: '24%', size: 3, dur: '6.1s', delay: '1.1s', ex: '22px', color: '#FACC15' },
  { side: 'left', offset: '1.6%', bottom: '42%', size: 5, dur: '5.3s', delay: '2.3s', ex: '14px', color: '#EF4444' },
  { side: 'left', offset: '3.2%', bottom: '62%', size: 3, dur: '6.4s', delay: '0.6s', ex: '18px', color: '#FB923C' },
  { side: 'left', offset: '0.9%', bottom: '18%', size: 4, dur: '5.8s', delay: '3.0s', ex: '20px', color: '#FDE047' },
  { side: 'left', offset: '2.2%', bottom: '52%', size: 3, dur: '4.9s', delay: '1.8s', ex: '15px', color: '#DC2626' },
  { side: 'right', offset: '1.2%', bottom: '10%', size: 4, dur: '5.1s', delay: '0.4s', ex: '-18px', color: '#F97316' },
  { side: 'right', offset: '2.6%', bottom: '28%', size: 3, dur: '6.0s', delay: '1.6s', ex: '-22px', color: '#FACC15' },
  { side: 'right', offset: '1.5%', bottom: '46%', size: 5, dur: '5.4s', delay: '2.7s', ex: '-16px', color: '#EF4444' },
  { side: 'right', offset: '3.1%', bottom: '66%', size: 3, dur: '6.5s', delay: '0.9s', ex: '-20px', color: '#FB923C' },
  { side: 'right', offset: '0.8%', bottom: '20%', size: 4, dur: '5.7s', delay: '3.4s', ex: '-15px', color: '#FDE047' },
  { side: 'right', offset: '2.3%', bottom: '56%', size: 3, dur: '4.7s', delay: '2.1s', ex: '-18px', color: '#DC2626' },
];

/**
 * 7. Campaign Tier 4 (CD 48–52) Forge Embers floating along screen edges
 * Automatically paused when any modal is open via `.modal-open-pause-bg .forge-ember`
 */
export const ForgeEmbersBackdrop: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {EMBER_SEEDS.map((e, i) => (
        <span
          key={i}
          className="forge-ember absolute rounded-full"
          style={
            {
              [e.side]: e.offset,
              bottom: e.bottom,
              width: `${e.size}px`,
              height: `${e.size}px`,
              backgroundColor: e.color,
              boxShadow: `0 0 ${e.size * 2.5}px ${e.color}`,
              '--edur': e.dur,
              '--edelay': e.delay,
              '--ex': e.ex,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
