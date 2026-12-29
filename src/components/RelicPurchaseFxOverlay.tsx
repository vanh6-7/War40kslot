import React from 'react';
import { Rarity } from '../types/game';
import { CharmPixelAvatar } from './PixelAvatars';

export interface RelicPurchaseBurst {
  id: number;
  charmName: string;
  iconKey: string;
  rarity: Rarity;
  accentHex: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  consumable: boolean;
  isBeast: boolean;
  isBloodPact: boolean;
  costLabel: string;
}

export interface RelicSellBurst {
  id: number;
  accentHex: string;
  fromX: number;
  fromY: number;
  refundCoins: number;
  refundTickets: number;
  refundLabel: string;
}

const ORIGIN_SPARKS = [
  { dx: '-34px', dy: '-22px', rot: '-32deg' },
  { dx: '34px', dy: '-20px', rot: '30deg' },
  { dx: '-38px', dy: '14px', rot: '18deg' },
  { dx: '38px', dy: '16px', rot: '-22deg' },
  { dx: '-12px', dy: '-36px', rot: '-72deg' },
  { dx: '14px', dy: '-34px', rot: '68deg' },
  { dx: '-22px', dy: '28px', rot: '48deg' },
  { dx: '22px', dy: '28px', rot: '-48deg' },
];

const LAND_SPARKS = [
  { dx: '-44px', dy: '-14px', rot: '-18deg' },
  { dx: '44px', dy: '-14px', rot: '18deg' },
  { dx: '-32px', dy: '-32px', rot: '-45deg' },
  { dx: '32px', dy: '-32px', rot: '45deg' },
  { dx: '-36px', dy: '24px', rot: '32deg' },
  { dx: '36px', dy: '24px', rot: '-32deg' },
  { dx: '0px', dy: '-42px', rot: '90deg' },
  { dx: '0px', dy: '36px', rot: '90deg' },
];

const SELL_DUST_MOTES = [
  { dx: '-42px', dy: '-18px', size: 5, delay: 0 },
  { dx: '40px', dy: '-22px', size: 4.5, delay: 18 },
  { dx: '-28px', dy: '-38px', size: 4, delay: 32 },
  { dx: '26px', dy: '-36px', size: 5, delay: 14 },
  { dx: '-48px', dy: '10px', size: 4, delay: 42 },
  { dx: '46px', dy: '12px', size: 4, delay: 26 },
  { dx: '-18px', dy: '28px', size: 3.5, delay: 36 },
  { dx: '20px', dy: '26px', size: 4, delay: 20 },
  { dx: '0px', dy: '-46px', size: 5, delay: 10 },
  { dx: '-8px', dy: '-24px', size: 3.5, delay: 48 },
];

/**
 * Local-space 60fps overlay rendered inside RightRail's <aside>.
 * Handles simultaneous relic purchase flights from Kho Quân Nhu -> Thánh Tích Trang Bị
 * (or upward sacred burst for Consumables) AND relic sell golden dissolution + refund flights
 * with zero ViewportScaler coordinate drift.
 */
export const RelicPurchaseFxOverlay: React.FC<{
  bursts: RelicPurchaseBurst[];
  sellBursts?: RelicSellBurst[];
}> = React.memo(({ bursts, sellBursts = [] }) => {
  if (bursts.length === 0 && sellBursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-visible select-none"
    >
      {bursts.map((b) => {
        const isHighTier =
          b.rarity === 'legendary' || b.rarity === 'epic' || b.isBeast;
        const primaryHex = b.isBloodPact ? '#F43F5E' : b.accentHex;
        const secondaryHex = b.isBloodPact
          ? '#FDA4AF'
          : b.rarity === 'legendary'
            ? '#FEF08A'
            : b.rarity === 'epic'
              ? '#F0ABFC'
              : '#FDE68A';

        // Curve slightly toward the center stage so the flight arc feels dynamic
        const midX = (b.fromX + b.toX) * 0.5 - (b.consumable ? 0 : 38);
        const midY = (b.fromY + b.toY) * 0.5 - (b.consumable ? 24 : 10);
        const flightDurationMs = b.consumable ? 420 : 440;
        const landDelayMs = b.consumable ? 240 : 350;

        const arcVars = {
          '--fx-x0': `${b.fromX}px`,
          '--fx-y0': `${b.fromY}px`,
          '--fx-mx': `${midX}px`,
          '--fx-my': `${midY}px`,
          '--fx-x1': `${b.toX}px`,
          '--fx-y1': `${b.toY}px`,
        } as React.CSSProperties;

        return (
          <React.Fragment key={b.id}>
            {/* 1) Origin burst ring + sparks at the purchased Shop slot */}
            <div
              className="absolute"
              style={{ left: `${b.fromX}px`, top: `${b.fromY}px` }}
            >
              <span
                className="animate-relic-origin-ring absolute -left-7 -top-7 h-14 w-14 rounded-full border-2"
                style={{
                  borderColor: primaryHex,
                  boxShadow: `0 0 18px ${primaryHex}, inset 0 0 12px ${primaryHex}`,
                }}
              />
              {ORIGIN_SPARKS.map((sp, i) => (
                <span
                  key={i}
                  className="animate-relic-spark absolute -left-1.5 -top-0.5 h-[3px] w-3 rounded-full"
                  style={
                    {
                      backgroundColor: i % 2 === 0 ? secondaryHex : primaryHex,
                      boxShadow: `0 0 8px ${primaryHex}`,
                      '--dx': sp.dx,
                      '--dy': sp.dy,
                      '--srot': sp.rot,
                    } as React.CSSProperties
                  }
                />
              ))}
              {b.costLabel && (
                <span
                  className="animate-relic-cost-float absolute left-1/2 -top-3 -translate-x-1/2 whitespace-nowrap rounded border px-1.5 py-0.5 font-mono-num text-[10px] font-black shadow-lg"
                  style={{
                    color: b.isBloodPact ? '#FECDD3' : '#FEF3C7',
                    borderColor: `${primaryHex}AA`,
                    backgroundColor: b.isBloodPact
                      ? 'rgba(76, 5, 25, 0.94)'
                      : 'rgba(28, 19, 10, 0.94)',
                    boxShadow: `0 0 12px ${primaryHex}55`,
                  }}
                >
                  {b.costLabel}
                </span>
              )}
            </div>

            {/* 2) Staggered incense / golden energy trail motes following the relic arc */}
            {[0, 1, 2, 3, 4].map((tIdx) => (
              <span
                key={`trail-${tIdx}`}
                className="animate-relic-arc-trail absolute left-0 top-0 rounded-full"
                style={{
                  ...arcVars,
                  width: `${10 - tIdx * 1.4}px`,
                  height: `${10 - tIdx * 1.4}px`,
                  marginLeft: `${-(10 - tIdx * 1.4) / 2}px`,
                  marginTop: `${-(10 - tIdx * 1.4) / 2}px`,
                  backgroundColor: tIdx % 2 === 0 ? secondaryHex : primaryHex,
                  boxShadow: `0 0 12px ${primaryHex}`,
                  animationDuration: `${flightDurationMs}ms`,
                  animationDelay: `${26 + tIdx * 28}ms`,
                }}
              />
            ))}

            {/* 3) Flying Consecrated Relic Avatar Orb */}
            <div
              className="animate-relic-arc-flight absolute left-0 top-0 -ml-6 -mt-6 flex h-12 w-12 items-center justify-center"
              style={{
                ...arcVars,
                animationDuration: `${flightDurationMs}ms`,
              }}
            >
              {/* Sacred radiant halo behind flying sprite */}
              <span
                className="absolute -inset-2 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${primaryHex}88 0%, ${primaryHex}22 58%, transparent 78%)`,
                  boxShadow: `0 0 22px ${primaryHex}`,
                }}
              />
              {isHighTier && (
                <span
                  className="absolute -inset-1.5 rotate-45 rounded-md border"
                  style={{
                    borderColor: `${secondaryHex}CC`,
                    boxShadow: `0 0 14px ${primaryHex}`,
                  }}
                />
              )}
              <div
                className="relative rounded-lg border-2 bg-[#140F0B]/95 p-0.5 shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
                style={{
                  borderColor: secondaryHex,
                  boxShadow: `0 0 16px ${primaryHex}`,
                }}
              >
                <CharmPixelAvatar
                  iconKey={b.iconKey}
                  rarity={b.rarity}
                  sizeClass="h-9 w-9"
                />
              </div>
            </div>

            {/* 4) Landing Consecration Impact at Equipped Relics Rack (or Consumable zenith) */}
            <div
              className="absolute"
              style={{ left: `${b.toX}px`, top: `${b.toY}px` }}
            >
              <span
                className="animate-relic-land-ring absolute -left-8 -top-8 h-16 w-16 rounded-full border-2"
                style={{
                  borderColor: secondaryHex,
                  boxShadow: `0 0 22px ${primaryHex}, inset 0 0 14px ${primaryHex}`,
                  animationDelay: `${landDelayMs}ms`,
                }}
              />
              {isHighTier && (
                <span
                  className="animate-relic-land-ring absolute -left-10 -top-10 h-20 w-20 rounded-full border"
                  style={{
                    borderColor: primaryHex,
                    boxShadow: `0 0 28px ${primaryHex}`,
                    animationDelay: `${landDelayMs + 55}ms`,
                  }}
                />
              )}
              {LAND_SPARKS.map((sp, i) => (
                <span
                  key={`land-${i}`}
                  className="animate-relic-spark absolute -left-1.5 -top-0.5 h-[3px] w-3.5 rounded-full"
                  style={
                    {
                      backgroundColor: i % 2 === 0 ? secondaryHex : primaryHex,
                      boxShadow: `0 0 10px ${primaryHex}`,
                      animationDelay: `${landDelayMs}ms`,
                      '--dx': sp.dx,
                      '--dy': sp.dy,
                      '--srot': sp.rot,
                    } as React.CSSProperties
                  }
                />
              ))}
              <span
                className="animate-relic-land-badge absolute left-1/2 -top-4 -translate-x-1/2 whitespace-nowrap rounded-md border px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider shadow-lg"
                style={{
                  color: '#FFFBEB',
                  borderColor: secondaryHex,
                  backgroundColor: 'rgba(20, 13, 9, 0.95)',
                  boxShadow: `0 0 16px ${primaryHex}99`,
                  animationDelay: `${landDelayMs}ms`,
                }}
              >
                {b.consumable
                  ? '✦ KÍCH HOẠT'
                  : b.isBeast
                    ? '★ TRIỆU HỒI CHIẾN HỒN'
                    : '✦ ĐÃ TRANG BỊ'}
              </span>
            </div>
          </React.Fragment>
        );
      })}

      {sellBursts.map((s) => {
        const toX = Math.max(18, s.fromX - 68);
        const toY = -20;
        const midX = (s.fromX + toX) * 0.5 - 18;
        const midY = (s.fromY + toY) * 0.5 - 24;
        const coinVars = {
          '--sx0': `${s.fromX}px`,
          '--sy0': `${s.fromY}px`,
          '--smx': `${midX}px`,
          '--smy': `${midY}px`,
          '--sx1': `${toX}px`,
          '--sy1': `${toY}px`,
        } as React.CSSProperties;
        const ticketVars = {
          '--sx0': `${s.fromX + 10}px`,
          '--sy0': `${s.fromY - 4}px`,
          '--smx': `${midX + 24}px`,
          '--smy': `${midY - 12}px`,
          '--sx1': `${toX + 34}px`,
          '--sy1': `${toY}px`,
        } as React.CSSProperties;

        return (
          <React.Fragment key={`sell-${s.id}`}>
            {/* 1) Golden dissolution shockwave + disintegrating dust motes at sold Relic */}
            <div
              className="absolute"
              style={{ left: `${s.fromX}px`, top: `${s.fromY}px` }}
            >
              <span
                className="animate-relic-sell-ring absolute -left-7 -top-7 h-14 w-14 rounded-full border-2"
                style={{
                  borderColor: '#FCD34D',
                  boxShadow: `0 0 18px #F59E0B, inset 0 0 12px ${s.accentHex}`,
                }}
              />
              {SELL_DUST_MOTES.map((m, idx) => (
                <span
                  key={idx}
                  className="animate-relic-sell-dust absolute rounded-full"
                  style={
                    {
                      left: `${-m.size / 2}px`,
                      top: `${-m.size / 2}px`,
                      width: `${m.size}px`,
                      height: `${m.size}px`,
                      backgroundColor: idx % 3 === 0 ? s.accentHex : '#FDE68A',
                      boxShadow: `0 0 8px ${idx % 3 === 0 ? s.accentHex : '#F59E0B'}`,
                      animationDelay: `${m.delay}ms`,
                      '--dx': m.dx,
                      '--dy': m.dy,
                    } as React.CSSProperties
                  }
                />
              ))}

              {/* Floating exact refund tag */}
              <span
                className="animate-relic-sell-tag absolute left-1/2 -top-3 whitespace-nowrap rounded-md border border-amber-300/85 bg-[#1F1408]/95 px-2 py-0.5 font-mono-num text-[10.5px] font-black text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.6)]"
              >
                {s.refundLabel}
              </span>
            </div>

            {/* 2) Golden Throne (Φ) refund orb arcing up toward top HUD */}
            {s.refundCoins > 0 && (
              <div
                className="animate-relic-sell-orb absolute left-0 top-0 -ml-3 -mt-3 flex h-6 w-6 items-center justify-center rounded-full border border-amber-200 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 font-mono-num text-[11px] font-black text-[#1C0F03] shadow-[0_0_14px_rgba(251,191,36,0.9)]"
                style={coinVars}
              >
                Φ
              </div>
            )}

            {/* 3) Emerald Ticket (Ấn) refund orb if tickets were refunded */}
            {s.refundTickets > 0 && (
              <div
                className="animate-relic-sell-orb absolute left-0 top-0 -ml-3 -mt-3 flex h-6 w-6 items-center justify-center rounded-full border border-emerald-200 bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-700 font-display text-[9px] font-black text-[#041E12] shadow-[0_0_14px_rgba(52,211,153,0.9)]"
                style={{
                  ...ticketVars,
                  animationDelay: '60ms',
                }}
              >
                Ấn
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
});
RelicPurchaseFxOverlay.displayName = 'RelicPurchaseFxOverlay';
