import React, { useEffect, useRef, useState } from 'react';
import { PendingTributeChestReveal } from '../types/game';
import { audioEngine } from '../engine/audio';
import { formatMoney } from '../engine/slotEngine';
import { CoinPhiIcon, TributeChestIcon } from './SymbolIcons';
import { Crown, Sparkles, Ticket, TrendingUp } from 'lucide-react';

interface TributeChestRevealModalProps {
  reveal: PendingTributeChestReveal;
  onClaim: () => void;
}

const BURST_PARTICLES = [
  { tx: '-148px', ty: '-72px', r: '-28deg', delay: '0ms', size: 18 },
  { tx: '-112px', ty: '-128px', r: '42deg', delay: '25ms', size: 22 },
  { tx: '-56px', ty: '-154px', r: '-18deg', delay: '45ms', size: 16 },
  { tx: '0px', ty: '-168px', r: '12deg', delay: '15ms', size: 24 },
  { tx: '62px', ty: '-152px', r: '36deg', delay: '35ms', size: 18 },
  { tx: '118px', ty: '-124px', r: '-40deg', delay: '50ms', size: 22 },
  { tx: '152px', ty: '-68px', r: '24deg', delay: '20ms', size: 18 },
  { tx: '-134px', ty: '-12px', r: '65deg', delay: '65ms', size: 14 },
  { tx: '136px', ty: '-8px', r: '-58deg', delay: '70ms', size: 14 },
  { tx: '-82px', ty: '-94px', r: '90deg', delay: '85ms', size: 16 },
  { tx: '88px', ty: '-92px', r: '-82deg', delay: '95ms', size: 16 },
  { tx: '-26px', ty: '-118px', r: '45deg', delay: '110ms', size: 14 },
  { tx: '30px', ty: '-116px', r: '-45deg', delay: '105ms', size: 14 },
  { tx: '-98px', ty: '28px', r: '120deg', delay: '120ms', size: 14 },
  { tx: '104px', ty: '26px', r: '-110deg', delay: '125ms', size: 14 },
];

const TIER_FLAVOR: string[] = [
  'Rương đồng mộc mạc của Hạm đội Thuế Vụ.',
  'Két thép Ceramite gia cố chuẩn Astra Militarum.',
  'Hòm bạc chạm khắc cánh Thiên Tướng.',
  'Quách ngọc Cơ Giáo phát ánh lục quang.',
  'Bảo rương Aquila đúc vàng nguyên khối.',
  'Thánh khố Bạch Kim của Vệ Binh Hoàng Gia.',
  'Hòm Tinh Thể Terra chiếu rọi ánh tinh vân.',
  'Đại Khố Ngai Vàng — Ấn Quang Hoàng Đế!',
];

export const TributeChestRevealModal: React.FC<TributeChestRevealModalProps> = ({
  reveal,
  onClaim,
}) => {
  const [stage, setStage] = useState<'closed' | 'opening' | 'revealed'>('closed');
  const timersRef = useRef<number[]>([]);
  const claimLockRef = useRef(false);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleOpenChest = () => {
    if (stage !== 'closed') return;
    setStage('opening');
    audioEngine.playTributeChestBurst();
    const t1 = window.setTimeout(() => {
      setStage('revealed');
      audioEngine.playLevelUp();
    }, reveal.tierIndex >= 6 ? 860 : 680);
    timersRef.current.push(t1);
  };

  const handleConfirmClaim = () => {
    if (stage !== 'revealed' || claimLockRef.current) return;
    claimLockRef.current = true;
    onClaim();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (stage === 'closed') {
          handleOpenChest();
        } else if (stage === 'revealed') {
          handleConfirmClaim();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const accent = reveal.accentHex;
  const isGrandTier = reveal.tierIndex >= 5;
  const isMythicTier = reveal.tierIndex >= 7;
  const auraSize = isMythicTier ? 'h-[360px] w-[360px]' : isGrandTier ? 'h-[320px] w-[320px]' : 'h-[260px] w-[260px]';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{
        background: `radial-gradient(circle at 50% 42%, ${accent}2E 0%, rgba(10,7,5,0.92) 56%, rgba(4,3,2,0.97) 100%)`,
        backdropFilter: 'blur(4px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Khai mở ${reveal.tierLabel}`}
    >
      <div className="relative flex w-full max-w-3xl flex-col items-center">
        {/* Top Kicker & Title */}
        <div className="mb-3 text-center">
          <div
            className="text-[11px] font-bold uppercase tracking-[0.22em]"
            style={{ color: accent }}
          >
            {stage === 'closed'
              ? 'Lượt Quay Thập Luân Hoàn Tất'
              : stage === 'opening'
                ? 'Đang Phá Ấn Thánh Khố...'
                : `Khai Mở ${reveal.chestCount} Lần Thưởng`}
          </div>
          <h2
            className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-wide drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]"
            style={{ color: isMythicTier ? '#FEF08A' : '#FFFBEB' }}
          >
            {reveal.tierLabel}
          </h2>
          <p className="mt-1 text-xs text-stone-300">
            {TIER_FLAVOR[Math.max(0, Math.min(7, reveal.tierIndex))]}
          </p>
        </div>

        {/* Center Stage Interactive Chest */}
        <div className="relative flex h-56 w-full items-center justify-center">
          {/* Ambient radial glow halo */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute rounded-full transition-all duration-500 ${auraSize} ${
              stage === 'opening' ? 'scale-125 opacity-100' : stage === 'revealed' ? 'scale-110 opacity-90' : 'opacity-70'
            }`}
            style={{
              background: `radial-gradient(circle, ${accent}52 0%, ${accent}1F 42%, transparent 72%)`,
            }}
          />

          {/* Rotating sacred ring for high-tier chests (tier 3+) */}
          {reveal.tierIndex >= 3 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-dashed animate-tribute-orbit"
              style={{
                borderColor: `${accent}80`,
                boxShadow: `0 0 28px ${accent}33`,
              }}
            />
          )}
          {/* Second counter-rotating halo ring for tier 6–7 */}
          {reveal.tierIndex >= 6 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-64 w-64 rounded-full border animate-tribute-orbit-rev"
              style={{
                borderColor: `${accent}48`,
              }}
            />
          )}

          {/* Burst god-rays & shockwave on opening / revealed */}
          {(stage === 'opening' || stage === 'revealed') && (
            <>
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute h-72 w-72 rounded-full ${
                  stage === 'opening' ? 'animate-chest-ray-burst' : 'opacity-50 animate-tribute-orbit'
                }`}
                style={{
                  background: `repeating-conic-gradient(from 0deg, ${accent}88 0deg 12deg, transparent 12deg 28deg)`,
                  filter: 'blur(2px)',
                }}
              />
              {stage === 'opening' && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-36 w-36 rounded-full border-4 animate-tribute-shock"
                    style={{ borderColor: accent }}
                  />
                  {BURST_PARTICLES.map((pt, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className="pointer-events-none absolute flex items-center justify-center rounded-full border font-pixel text-[10px] font-black shadow-lg animate-tribute-particle"
                      style={
                        {
                          width: `${pt.size}px`,
                          height: `${pt.size}px`,
                          borderColor: '#FEF9C3',
                          background: i % 3 === 0 ? accent : 'linear-gradient(180deg, #FEF08A, #D97706)',
                          color: '#2B1603',
                          boxShadow: `0 0 12px ${accent}`,
                          '--tx': pt.tx,
                          '--ty': pt.ty,
                          '--tr': pt.r,
                          animationDelay: pt.delay,
                        } as React.CSSProperties
                      }
                    >
                      {i % 2 === 0 ? 'Φ' : '✦'}
                    </span>
                  ))}
                </>
              )}
            </>
          )}

          {/* Clickable Giant Reliquary Chest */}
          <button
            type="button"
            onClick={handleOpenChest}
            disabled={stage !== 'closed'}
            aria-label={stage === 'closed' ? `Bấm để mở ${reveal.tierLabel}` : reveal.tierLabel}
            className={`group relative z-10 flex h-44 w-44 sm:h-48 sm:w-48 items-center justify-center rounded-3xl border-2 transition-transform focus:outline-none ${
              stage === 'closed'
                ? 'cursor-pointer animate-tribute-float hover:scale-105 active:scale-95'
                : stage === 'opening'
                  ? 'animate-chest-rattle cursor-wait'
                  : 'scale-100 cursor-default'
            }`}
            style={{
              borderColor: accent,
              background: `radial-gradient(circle at 50% 35%, ${accent}38 0%, #1C130C 68%, #0C0906 100%)`,
              boxShadow:
                stage === 'closed'
                  ? `0 18px 48px rgba(0,0,0,0.85), 0 0 40px ${accent}55, inset 0 0 24px ${accent}2A`
                  : `0 22px 60px rgba(0,0,0,0.9), 0 0 72px ${accent}99, inset 0 0 42px ${accent}44`,
            }}
          >
            {/* Inner filigree corner ticks */}
            <span className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 border-t-2 border-l-2 rounded-tl-md opacity-80" style={{ borderColor: accent }} />
            <span className="pointer-events-none absolute top-2 right-2 h-3.5 w-3.5 border-t-2 border-r-2 rounded-tr-md opacity-80" style={{ borderColor: accent }} />
            <span className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 border-b-2 border-l-2 rounded-bl-md opacity-80" style={{ borderColor: accent }} />
            <span className="pointer-events-none absolute bottom-2 right-2 h-3.5 w-3.5 border-b-2 border-r-2 rounded-br-md opacity-80" style={{ borderColor: accent }} />

            <TributeChestIcon
              accentHex={accent}
              tierIndex={reveal.tierIndex}
              unlocked
              open={stage === 'revealed' || stage === 'opening'}
              className="h-32 w-32 sm:h-36 sm:w-36 drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)]"
            />

            {/* Count Indicator */}
            <span
              className="pointer-events-none absolute -bottom-3 rounded-full border-2 bg-[#120D09] px-3 py-0.5 font-mono-num text-xs font-black tracking-wide shadow-lg whitespace-nowrap"
              style={{ borderColor: accent, color: '#FEF9C3' }}
            >
              ×{reveal.chestCount} LẦN THƯỞNG
            </span>
          </button>
        </div>

        {/* Closed prompt OR Staggered Reward Cards */}
        {stage === 'closed' && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleOpenChest}
              className="relative overflow-hidden rounded-xl border-2 px-7 py-3 font-display text-sm font-extrabold uppercase tracking-wider text-[#140B03] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              style={{
                borderColor: '#FEF08A',
                background: `linear-gradient(180deg, #FEF08A 0%, ${accent} 58%, #92400E 100%)`,
                boxShadow: `0 0 28px ${accent}77`,
              }}
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Bấm Vào Hòm Để Mở · Space
              </span>
            </button>
            <div className="font-mono-num text-[11px] text-stone-400">
              Bảng đã xuất hiện {reveal.chestCount} ký hiệu Hòm Thập Luân — tương ứng {reveal.chestCount} lần rút kho báu
            </div>
          </div>
        )}

        {stage === 'opening' && (
          <div className="mt-6 font-display text-sm font-bold tracking-widest uppercase text-amber-200">
            Ấn niêm phong đang vỡ...
          </div>
        )}

        {stage === 'revealed' && (
          <div className="mt-4 w-full space-y-3">
            {/* Staggered Fan of Individual Chest Draw Cards */}
            <div className="flex flex-wrap justify-center gap-2.5">
              {reveal.draws.map((d, idx) => (
                <div
                  key={d.drawIndex}
                  className="animate-tribute-card-in flex min-w-[132px] flex-1 max-w-[175px] flex-col rounded-xl border bg-[#16110D]/95 p-2.5 text-center shadow-lg"
                  style={{
                    borderColor: `${accent}88`,
                    animationDelay: `${idx * 95}ms`,
                    boxShadow: `0 8px 24px rgba(0,0,0,0.6), inset 0 0 16px ${accent}18`,
                  }}
                >
                  <div
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: accent }}
                  >
                    Hòm #{d.drawIndex}
                  </div>
                  <div className="mt-1.5 space-y-1 font-mono-num text-xs">
                    <div className="flex items-center justify-center gap-1 font-bold text-amber-300">
                      <CoinPhiIcon className="h-3.5 w-3.5" />
                      <span>+{formatMoney(d.coins)} Φ</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 font-semibold text-emerald-300">
                      <Ticket className="h-3 w-3" />
                      <span>+{d.tickets} Ấn · +{d.xp} XP</span>
                    </div>
                    {(d.permSymMult > 0 || d.permPatMult > 0) && (
                      <div className="flex items-center justify-center gap-1 text-[10.5px] font-semibold text-sky-300">
                        <TrendingUp className="h-3 w-3" />
                        <span>
                          {d.permSymMult > 0 ? `+${d.permSymMult.toFixed(2)}× KH` : ''}
                          {d.permSymMult > 0 && d.permPatMult > 0 ? ' · ' : ''}
                          {d.permPatMult > 0 ? `+${d.permPatMult.toFixed(2)}× ĐH` : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Grand Consolidated Summary Strip */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-[#0F0B08]/95 px-4 py-3 text-xs"
              style={{ borderColor: `${accent}66` }}
            >
              <div className="space-y-0.5">
                <div className="font-mono-num text-sm font-bold text-amber-100">
                  Tổng: <span className="text-amber-300">+{formatMoney(reveal.totalCoins)} Φ</span> ·{' '}
                  <span className="text-emerald-300">+{reveal.totalTickets} Lệnh Ấn</span> ·{' '}
                  <span className="text-amber-200">+{reveal.totalXp} XP</span>
                  {(reveal.totalPermSymMult > 0 || reveal.totalPermPatMult > 0) && (
                    <span className="text-sky-300">
                      {' '}· +{reveal.totalPermSymMult.toFixed(2)}× KH · +{reveal.totalPermPatMult.toFixed(2)}× ĐH
                    </span>
                  )}
                </div>
                {(reveal.grantsSlot || reveal.grantsFreeRarity) && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-yellow-300">
                    <Crown className="h-3.5 w-3.5" />
                    <span>
                      {[
                        reveal.grantsSlot ? '+1 Ô Thánh Tích (tối đa +1)' : '',
                        reveal.grantsFreeRarity === 'epic'
                          ? 'Tặng 1 Thánh Tích Thánh Chế'
                          : reveal.grantsFreeRarity === 'legendary'
                            ? 'Tặng 1 Thánh Tích Hoàng Kim'
                            : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleConfirmClaim}
                className="rounded-xl border-2 border-amber-200 px-5 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#140B03] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  background: `linear-gradient(180deg, #FEF08A 0%, ${accent} 62%, #B45309 100%)`,
                  boxShadow: `0 0 22px ${accent}66`,
                }}
              >
                Nhận Kho Báu · Space
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
