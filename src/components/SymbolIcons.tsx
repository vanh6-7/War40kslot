import React from 'react';
import { AugmentTier, SymbolId } from '../types/game';

interface SymbolIconProps {
  symbolId: SymbolId;
  className?: string;
}

/**
 * Crisp 16x16 pixel-art Warhammer 40K SVG sprites for the 3x5 Imperial Cogitator reels.
 * Uses shapeRendering="crispEdges" so every pixel stays razor sharp at any scale.
 */
export const SymbolSvg: React.FC<SymbolIconProps> = React.memo(({
  symbolId,
  className = 'w-10 h-10',
}) => {
  switch (symbolId) {
    case 'lemon':
      // Đạn Bolter (.75 caliber heavy mass-reactive Imperial Bolter shell)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Đạn Bolter"
        >
          {/* Dark iron outline */}
          <rect x="6" y="1" width="4" height="1" fill="#2A1205" />
          <rect x="5" y="2" width="6" height="3" fill="#2A1205" />
          <rect x="4" y="5" width="8" height="9" fill="#2A1205" />
          <rect x="3" y="13" width="10" height="2" fill="#2A1205" />
          {/* Crimson armor-piercing warhead tip */}
          <rect x="7" y="2" width="2" height="1" fill="#FCA5A5" />
          <rect x="6" y="3" width="4" height="2" fill="#DC2626" />
          <rect x="6" y="3" width="2" height="1" fill="#EF4444" />
          <rect x="9" y="4" width="1" height="1" fill="#991B1B" />
          {/* Gunmetal collar band */}
          <rect x="5" y="5" width="6" height="1" fill="#94A3B8" />
          <rect x="5" y="5" width="2" height="1" fill="#E2E8F0" />
          {/* Burnished brass Bolter casing */}
          <rect x="5" y="6" width="6" height="7" fill="#EAB308" />
          <rect x="5" y="6" width="2" height="7" fill="#FEF08A" />
          <rect x="7" y="6" width="2" height="7" fill="#FACC15" />
          <rect x="9" y="6" width="2" height="7" fill="#B45309" />
          {/* Engraved Aquila band */}
          <rect x="5" y="9" width="6" height="1" fill="#78350F" />
          <rect x="7" y="8" width="2" height="2" fill="#FEF9C3" />
          {/* Extractor rim base */}
          <rect x="4" y="13" width="8" height="1" fill="#D97706" />
          <rect x="4" y="13" width="3" height="1" fill="#FDE047" />
          <rect x="9" y="13" width="3" height="1" fill="#92400E" />
        </svg>
      );

    case 'cherry':
      // Ấn Thanh Tẩy (Crimson Wax Purity Seal with Twin Parchment Litanies)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Ấn Thanh Tẩy"
        >
          {/* Twin parchment strips outline */}
          <rect x="3" y="8" width="10" height="7" fill="#2A160B" />
          <rect x="7" y="13" width="2" height="2" fill="transparent" />
          {/* Left parchment litany */}
          <rect x="4" y="8" width="3" height="6" fill="#E7D7B9" />
          <rect x="4" y="8" width="1" height="6" fill="#F6EBCE" />
          <rect x="5" y="10" width="2" height="1" fill="#7C5E3C" />
          <rect x="5" y="12" width="1" height="1" fill="#7C5E3C" />
          {/* Right parchment litany */}
          <rect x="9" y="8" width="3" height="6" fill="#D6C29F" />
          <rect x="9" y="8" width="1" height="6" fill="#EFE0BE" />
          <rect x="10" y="10" width="2" height="1" fill="#7C5E3C" />
          <rect x="10" y="12" width="2" height="1" fill="#7C5E3C" />
          {/* Wax seal silhouette */}
          <rect x="5" y="1" width="6" height="1" fill="#450A0A" />
          <rect x="4" y="2" width="8" height="7" fill="#450A0A" />
          <rect x="5" y="9" width="6" height="1" fill="#450A0A" />
          {/* Crimson wax disk */}
          <rect x="5" y="2" width="6" height="7" fill="#DC2626" />
          <rect x="5" y="2" width="5" height="1" fill="#F87171" />
          <rect x="5" y="3" width="1" height="4" fill="#EF4444" />
          <rect x="10" y="3" width="1" height="5" fill="#991B1B" />
          <rect x="5" y="8" width="6" height="1" fill="#991B1B" />
          {/* Stamped golden skull emblem inside wax */}
          <rect x="7" y="4" width="2" height="2" fill="#FEF08A" />
          <rect x="6" y="5" width="4" height="1" fill="#FACC15" />
          <rect x="7" y="6" width="2" height="1" fill="#FCA5A5" />
          <rect x="7" y="5" width="1" height="1" fill="#7F1D1D" />
        </svg>
      );

    case 'clover':
      // Bánh Răng Cơ Giáo (Adeptus Mechanicus Cogwheel & Opus Machina Core)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Bánh Răng Cơ Giáo"
        >
          {/* Outer dark outline */}
          <rect x="6" y="1" width="4" height="14" fill="#0A1B12" />
          <rect x="1" y="6" width="14" height="4" fill="#0A1B12" />
          <rect x="3" y="3" width="10" height="10" fill="#0A1B12" />
          {/* Cog teeth */}
          <rect x="7" y="2" width="2" height="12" fill="#22C55E" />
          <rect x="2" y="7" width="12" height="2" fill="#22C55E" />
          <rect x="4" y="4" width="8" height="8" fill="#16A34A" />
          {/* Specular highlights on gear teeth */}
          <rect x="7" y="2" width="1" height="2" fill="#86EFAC" />
          <rect x="2" y="7" width="2" height="1" fill="#86EFAC" />
          <rect x="4" y="4" width="2" height="2" fill="#4ADE80" />
          <rect x="10" y="4" width="2" height="2" fill="#4ADE80" />
          <rect x="4" y="10" width="2" height="2" fill="#15803D" />
          <rect x="10" y="10" width="2" height="2" fill="#15803D" />
          {/* Inner iron ring */}
          <rect x="5" y="5" width="6" height="6" fill="#0F172A" />
          {/* Half-bone / half-steel Mechanicus skull center */}
          <rect x="6" y="6" width="2" height="4" fill="#F1F5F9" />
          <rect x="8" y="6" width="2" height="4" fill="#94A3B8" />
          <rect x="6" y="7" width="1" height="1" fill="#0F172A" />
          <rect x="9" y="7" width="1" height="1" fill="#EF4444" />
          <rect x="7" y="9" width="2" height="1" fill="#FACC15" />
        </svg>
      );

    case 'bell':
      // Sọ Cơ Giới (Imperial Servo-Skull with Ruby Bionic Ocular & Brass Cables)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Sọ Cơ Giới"
        >
          {/* Antenna / sensor mast */}
          <rect x="11" y="1" width="1" height="3" fill="#F59E0B" />
          <rect x="11" y="1" width="1" height="1" fill="#FEF08A" />
          {/* Cranium dark outline */}
          <rect x="4" y="2" width="7" height="1" fill="#23140A" />
          <rect x="3" y="3" width="9" height="8" fill="#23140A" />
          <rect x="4" y="11" width="7" height="2" fill="#23140A" />
          {/* Bone cranium */}
          <rect x="5" y="3" width="6" height="2" fill="#FEF3C7" />
          <rect x="4" y="5" width="7" height="5" fill="#E7D5B0" />
          <rect x="5" y="10" width="5" height="2" fill="#D6B985" />
          {/* Highlight brow */}
          <rect x="5" y="3" width="4" height="1" fill="#FFFBEB" />
          {/* Left cybernetic metal plate */}
          <rect x="8" y="4" width="3" height="5" fill="#92400E" />
          <rect x="9" y="5" width="2" height="3" fill="#D97706" />
          {/* Eye sockets (left hollow, right glowing ruby bionic lens) */}
          <rect x="5" y="6" width="2" height="2" fill="#1C1917" />
          <rect x="8" y="6" width="2" height="2" fill="#EF4444" />
          <rect x="8" y="6" width="1" height="1" fill="#FCA5A5" />
          {/* Nasal & teeth */}
          <rect x="7" y="8" width="1" height="1" fill="#451A03" />
          <rect x="5" y="11" width="1" height="1" fill="#451A03" />
          <rect x="7" y="11" width="1" height="1" fill="#451A03" />
          <rect x="9" y="11" width="1" height="1" fill="#451A03" />
          {/* Hanging brass mechadendrite cables */}
          <rect x="5" y="13" width="1" height="2" fill="#B45309" />
          <rect x="7" y="13" width="2" height="2" fill="#F59E0B" />
          <rect x="10" y="13" width="1" height="2" fill="#78350F" />
        </svg>
      );

    case 'diamond':
      // Lõi Plasma (Imperial Plasma Reactor Cell with Superheated Coils)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Lõi Plasma"
        >
          {/* Heavy industrial housing outline */}
          <rect x="3" y="1" width="10" height="14" fill="#0B1926" />
          <rect x="2" y="3" width="12" height="10" fill="#0B1926" />
          {/* Brass end-caps */}
          <rect x="4" y="2" width="8" height="2" fill="#B45309" />
          <rect x="5" y="2" width="4" height="1" fill="#FACC15" />
          <rect x="4" y="12" width="8" height="2" fill="#92400E" />
          <rect x="5" y="12" width="4" height="1" fill="#D97706" />
          {/* Side ceramite struts */}
          <rect x="3" y="4" width="1" height="8" fill="#64748B" />
          <rect x="12" y="4" width="1" height="8" fill="#475569" />
          {/* Superheated Plasma Coil Ribs */}
          <rect x="4" y="4" width="8" height="8" fill="#0284C7" />
          <rect x="4" y="5" width="8" height="1" fill="#38BDF8" />
          <rect x="4" y="7" width="8" height="2" fill="#7DD3FC" />
          <rect x="4" y="10" width="8" height="1" fill="#38BDF8" />
          {/* White-hot core column */}
          <rect x="6" y="4" width="4" height="8" fill="#38BDF8" />
          <rect x="7" y="5" width="2" height="6" fill="#E0F2FE" />
          <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
          {/* Containment notches */}
          <rect x="4" y="6" width="2" height="1" fill="#0C4A6E" />
          <rect x="10" y="6" width="2" height="1" fill="#0C4A6E" />
          <rect x="4" y="9" width="2" height="1" fill="#0C4A6E" />
          <rect x="10" y="9" width="2" height="1" fill="#0C4A6E" />
        </svg>
      );

    case 'chest':
      // Hòm Thánh Tích (Gothic Reliquary Chest with Golden Ribs & Imperial Seal)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Hòm Thánh Tích"
        >
          {/* Outer heavy iron frame */}
          <rect x="2" y="3" width="12" height="1" fill="#1C0E05" />
          <rect x="1" y="4" width="14" height="9" fill="#1C0E05" />
          <rect x="2" y="13" width="12" height="1" fill="#1C0E05" />
          {/* Gothic arched lid */}
          <rect x="3" y="2" width="10" height="1" fill="#451A03" />
          <rect x="2" y="4" width="12" height="3" fill="#78350F" />
          <rect x="3" y="3" width="10" height="1" fill="#B45309" />
          {/* Gold vertical corner ribs */}
          <rect x="2" y="4" width="2" height="9" fill="#FBBF24" />
          <rect x="12" y="4" width="2" height="9" fill="#D97706" />
          {/* Armored obsidian-bronze body */}
          <rect x="4" y="8" width="8" height="5" fill="#451A03" />
          <rect x="4" y="9" width="8" height="3" fill="#5C2609" />
          {/* Center Imperial brass band */}
          <rect x="2" y="7" width="12" height="2" fill="#FACC15" />
          <rect x="2" y="7" width="12" height="1" fill="#FEF08A" />
          {/* Crimson & gold reliquary lock */}
          <rect x="6" y="6" width="4" height="4" fill="#2A0A0A" />
          <rect x="7" y="7" width="2" height="2" fill="#DC2626" />
          <rect x="7" y="7" width="1" height="1" fill="#FCA5A5" />
          {/* Specular rivets */}
          <rect x="2" y="4" width="1" height="2" fill="#FEF9C3" />
          <rect x="13" y="4" width="1" height="2" fill="#FDE047" />
        </svg>
      );

    case 'seven':
      // Đại Bàng Aquila (Twin-Headed Golden Imperial Aquila on Crimson Crest)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Đại Bàng Aquila"
        >
          {/* Dark crimson-gold crest outline */}
          <rect x="1" y="3" width="14" height="7" fill="#3B0808" />
          <rect x="3" y="2" width="10" height="11" fill="#3B0808" />
          <rect x="5" y="12" width="6" height="2" fill="#3B0808" />
          {/* Crimson Imperial banner backing */}
          <rect x="4" y="3" width="8" height="9" fill="#991B1B" />
          {/* Twin Eagle Heads */}
          <rect x="5" y="3" width="2" height="2" fill="#FDE047" />
          <rect x="9" y="3" width="2" height="2" fill="#FDE047" />
          <rect x="4" y="3" width="1" height="1" fill="#FEF9C3" />
          <rect x="11" y="3" width="1" height="1" fill="#FEF9C3" />
          {/* Outstretched Left & Right Pinion Wings */}
          <rect x="1" y="4" width="5" height="2" fill="#FACC15" />
          <rect x="2" y="6" width="4" height="2" fill="#EAB308" />
          <rect x="3" y="8" width="3" height="2" fill="#CA8A04" />
          <rect x="10" y="4" width="5" height="2" fill="#FACC15" />
          <rect x="10" y="6" width="4" height="2" fill="#EAB308" />
          <rect x="10" y="8" width="3" height="2" fill="#CA8A04" />
          {/* Wing highlight tips */}
          <rect x="1" y="4" width="3" height="1" fill="#FEF9C3" />
          <rect x="12" y="4" width="3" height="1" fill="#FEF9C3" />
          {/* Central Armored Chest & Tail */}
          <rect x="6" y="5" width="4" height="5" fill="#F59E0B" />
          <rect x="7" y="6" width="2" height="3" fill="#DC2626" />
          <rect x="7" y="6" width="1" height="1" fill="#FEF08A" />
          <rect x="6" y="10" width="4" height="2" fill="#FACC15" />
          <rect x="7" y="12" width="2" height="2" fill="#D97706" />
        </svg>
      );

    case 'six':
      // Ngôi Sao Hỗn Mang (8-Pointed Chaos Star — Dị Giáo 6-6-6)
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Ngôi Sao Hỗn Mang"
        >
          {/* Obsidian Warp tablet */}
          <rect x="2" y="1" width="12" height="14" fill="#18040C" />
          <rect x="1" y="2" width="14" height="12" fill="#18040C" />
          {/* Blood-crimson rim */}
          <rect x="2" y="1" width="12" height="1" fill="#DC2626" />
          <rect x="2" y="14" width="12" height="1" fill="#DC2626" />
          <rect x="1" y="2" width="1" height="12" fill="#991B1B" />
          <rect x="14" y="2" width="1" height="12" fill="#991B1B" />
          {/* 8-Pointed Chaos Star arrows */}
          <rect x="7" y="2" width="2" height="12" fill="#EF4444" />
          <rect x="2" y="7" width="12" height="2" fill="#EF4444" />
          {/* Diagonal spikes */}
          <rect x="3" y="3" width="2" height="2" fill="#F43F5E" />
          <rect x="11" y="3" width="2" height="2" fill="#F43F5E" />
          <rect x="3" y="11" width="2" height="2" fill="#F43F5E" />
          <rect x="11" y="11" width="2" height="2" fill="#F43F5E" />
          <rect x="5" y="5" width="6" height="6" fill="#BE123C" />
          {/* Warp Eye center */}
          <rect x="6" y="6" width="4" height="4" fill="#18040C" />
          <rect x="7" y="7" width="2" height="2" fill="#FACC15" />
          <rect x="7" y="7" width="1" height="1" fill="#E879F9" />
          {/* Warp lightning pixels */}
          <rect x="12" y="3" width="1" height="1" fill="#E879F9" />
          <rect x="3" y="12" width="1" height="1" fill="#E879F9" />
        </svg>
      );
  }
});
SymbolSvg.displayName = 'SymbolSvg';

/** Pixel-art Imperial Throne Coin icon (Φ) */
export const CoinPhiIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 12 12"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="3" y="1" width="6" height="1" fill="#78350F" />
    <rect x="2" y="2" width="8" height="8" fill="#B45309" />
    <rect x="3" y="10" width="6" height="1" fill="#78350F" />
    <rect x="3" y="2" width="6" height="8" fill="#EAB308" />
    <rect x="5" y="1" width="2" height="10" fill="#FEF08A" />
    <rect x="3" y="4" width="6" height="1" fill="#FEF9C3" />
    <rect x="4" y="7" width="4" height="1" fill="#92400E" />
  </svg>
);

/** Pixel-art Warp/Tactical Die icon */
export const PixelDiceIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg
    viewBox="0 0 12 12"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="8" height="8" fill="#B91C1C" />
    <rect x="2" y="2" width="8" height="1" fill="#F59E0B" />
    <rect x="2" y="9" width="8" height="1" fill="#450A0A" />
    <rect x="4" y="4" width="1" height="1" fill="#FEF08A" />
    <rect x="7" y="4" width="1" height="1" fill="#FEF08A" />
    <rect x="5" y="6" width="2" height="1" fill="#FEF08A" />
    <rect x="4" y="7" width="1" height="1" fill="#FEF08A" />
    <rect x="7" y="7" width="1" height="1" fill="#FEF08A" />
  </svg>
);

const DIE_PIPS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  1: [[7, 7]],
  2: [
    [4, 4],
    [10, 10],
  ],
  3: [
    [4, 4],
    [7, 7],
    [10, 10],
  ],
  4: [
    [4, 4],
    [10, 4],
    [4, 10],
    [10, 10],
  ],
  5: [
    [4, 4],
    [10, 4],
    [7, 7],
    [4, 10],
    [10, 10],
  ],
  6: [
    [4, 3],
    [10, 3],
    [4, 7],
    [10, 7],
    [4, 11],
    [10, 11],
  ],
};

/** Crisp 16x16 pixel-art Gothic Warp/Imperial D6 cube face for Tzeentch Biến Ảo */
export const PixelDieFaceSvg: React.FC<{
  face: number;
  className?: string;
  isMaxSix?: boolean;
  isRolling?: boolean;
}> = React.memo(({ face, className = 'h-12 w-12', isMaxSix = false, isRolling = false }) => {
  const clamped = Math.max(1, Math.min(6, Math.round(face)));
  const pips = DIE_PIPS[clamped] ?? DIE_PIPS[1];

  const outerBorder = isRolling ? '#2E1065' : isMaxSix ? '#451A03' : '#291D12';
  const topBevel = isRolling ? '#C084FC' : isMaxSix ? '#FEF08A' : '#E7C885';
  const bodyFill = isRolling ? '#6D28D9' : isMaxSix ? '#D97706' : '#855926';
  const bottomShade = isRolling ? '#3B0764' : isMaxSix ? '#78350F' : '#42280F';
  const innerFace = isRolling ? '#F3E8FF' : isMaxSix ? '#FFFBEB' : '#F3EBDD';
  const pipColor = isRolling ? '#581C87' : isMaxSix ? '#B91C1C' : '#1C1410';
  const pipGlow = isRolling ? '#A855F7' : isMaxSix ? '#F59E0B' : '#991B1B';

  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-label={`Xúc xắc Định Mệnh mặt ${clamped}`}
    >
      {/* Crisp pixel outer outline */}
      <rect x="2" y="1" width="12" height="1" fill={outerBorder} />
      <rect x="1" y="2" width="1" height="12" fill={outerBorder} />
      <rect x="14" y="2" width="1" height="12" fill={outerBorder} />
      <rect x="2" y="14" width="12" height="1" fill={outerBorder} />
      {/* 3D beveled frame */}
      <rect x="2" y="2" width="12" height="12" fill={bodyFill} />
      <rect x="2" y="2" width="12" height="1" fill={topBevel} />
      <rect x="2" y="2" width="1" height="12" fill={topBevel} />
      <rect x="2" y="13" width="12" height="1" fill={bottomShade} />
      <rect x="13" y="2" width="1" height="12" fill={bottomShade} />
      {/* High-contrast parchment die face */}
      <rect x="3" y="3" width="10" height="10" fill={innerFace} />
      <rect x="3" y="3" width="10" height="1" fill="#FFFFFF" />
      <rect x="3" y="12" width="10" height="1" fill="#D6C8B0" />
      {/* 2x2 crisp pips */}
      {pips.map(([px, py], idx) => (
        <g key={idx}>
          <rect x={px} y={py} width="2" height="2" fill={pipColor} />
          <rect x={px} y={py} width="1" height="1" fill={pipGlow} />
        </g>
      ))}
    </svg>
  );
});
PixelDieFaceSvg.displayName = 'PixelDieFaceSvg';

/** Bespoke Mechanicus Cog / STC Construct Core emblems for Silver, Gold, and Golden-Crimson STC Augments */
export const AugmentCoreIcon: React.FC<{
  tier: AugmentTier;
  className?: string;
}> = React.memo(({ tier, className = 'h-7 w-7' }) => {
  if (tier === 'prismatic') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <polygon
          points="14,1.5 25,8 25,20 14,26.5 3,20 3,8"
          fill="#220A0A"
          stroke="#FACC15"
          strokeWidth="1.6"
        />
        <polygon
          points="14,4.5 21.5,14 14,23.5 6.5,14"
          fill="#DC2626"
          fillOpacity="0.38"
          stroke="#FEF08A"
          strokeWidth="1.4"
        />
        <polygon
          points="14,8.5 18.5,14 14,19.5 9.5,14"
          fill="#F59E0B"
          fillOpacity="0.85"
        />
        <circle cx="14" cy="14" r="2.2" fill="#FFFBEB" />
      </svg>
    );
  }
  if (tier === 'gold') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <polygon
          points="14,2 23.5,6.5 26,16.5 19.5,25 8.5,25 2,16.5 4.5,6.5"
          fill="#1E1405"
          stroke="#D9A947"
          strokeWidth="1.6"
        />
        <circle cx="14" cy="14" r="6.5" fill="#B45309" fillOpacity="0.28" stroke="#FDE047" strokeWidth="1.4" />
        <polygon points="14,9 18,14 14,19 10,14" fill="#FDE047" />
        <circle cx="14" cy="14" r="1.8" fill="#FFFBEB" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <polygon
        points="14,2.5 24,8.5 24,19.5 14,25.5 4,19.5 4,8.5"
        fill="#161311"
        stroke="#A8A29E"
        strokeWidth="1.6"
      />
      <polygon
        points="14,6.5 20,10.5 20,17.5 14,21.5 8,17.5 8,10.5"
        fill="#78716C"
        fillOpacity="0.32"
        stroke="#E7E5E4"
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" r="2.5" fill="#E7E5E4" />
    </svg>
  );
});
AugmentCoreIcon.displayName = 'AugmentCoreIcon';

/** Progressive 8-Tier Ornate Reliquary Chest icon for Thuế Thập Luân (Imperial Tithe) */
export const TributeChestIcon: React.FC<{
  accentHex: string;
  tierIndex: number;
  unlocked?: boolean;
  open?: boolean;
  className?: string;
}> = React.memo(({ accentHex, tierIndex, unlocked = true, open = false, className = 'h-6 w-6' }) => {
  const safeTier = Math.max(0, Math.min(7, tierIndex));
  // Richer metallic body palette per tier (Bronze -> Ceramite -> Silver -> Jade -> Gold -> Platinum -> Crystal -> Imperial Vault)
  const PALETTE: Array<{
    bodyDark: string;
    bodyMid: string;
    trimHi: string;
    trimDark: string;
    gem: string;
  }> = [
    { bodyDark: '#261409', bodyMid: '#4A2811', trimHi: '#F59E0B', trimDark: '#92400E', gem: '#FBBF24' },
    { bodyDark: '#1C1B1A', bodyMid: '#373533', trimHi: '#D6D3D1', trimDark: '#57534E', gem: '#E7E5E4' },
    { bodyDark: '#181E27', bodyMid: '#334155', trimHi: '#F1F5F9', trimDark: '#64748B', gem: '#BAE6FD' },
    { bodyDark: '#07221B', bodyMid: '#0F4435', trimHi: '#6EE7B7', trimDark: '#059669', gem: '#34D399' },
    { bodyDark: '#2A1B05', bodyMid: '#5C3B0B', trimHi: '#FEF08A', trimDark: '#B45309', gem: '#FACC15' },
    { bodyDark: '#0F1B33', bodyMid: '#1E3A5F', trimHi: '#DBEAFE', trimDark: '#3B82F6', gem: '#93C5FD' },
    { bodyDark: '#082032', bodyMid: '#0E4260', trimHi: '#BAE6FD', trimDark: '#0284C7', gem: '#38BDF8' },
    { bodyDark: '#240E05', bodyMid: '#5C2208', trimHi: '#FEF9C3', trimDark: '#D97706', gem: '#FDE047' },
  ];
  const p = PALETTE[safeTier];
  const hasWings = safeTier >= 4;
  const hasCrown = safeTier >= 5;
  const hasHalo = safeTier >= 6;
  const hasGrandSeal = safeTier >= 7;

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      style={unlocked ? undefined : { opacity: 0.52, filter: 'saturate(0.45)' }}
      aria-hidden="true"
    >
      {/* Sacred radiating halo behind tier 6–7 chests */}
      {hasHalo && (
        <g opacity={open ? 0.95 : 0.65}>
          <circle
            cx="16"
            cy="15"
            r={hasGrandSeal ? 12.5 : 11}
            fill="none"
            stroke={p.trimHi}
            strokeWidth="0.9"
            strokeDasharray={hasGrandSeal ? '2 2' : '3 2.5'}
          />
          {hasGrandSeal && (
            <path
              d="M16 1.5L17.6 5.2H14.4L16 1.5ZM16 28.5L17.6 24.8H14.4L16 28.5ZM1.5 15L5.2 13.4V16.6L1.5 15ZM30.5 15L26.8 13.4V16.6L30.5 15Z"
              fill={accentHex}
              opacity="0.85"
            />
          )}
        </g>
      )}

      {/* Golden Aquila side wings (tier 4+) */}
      {hasWings && (
        <g fill={p.trimHi} stroke={p.trimDark} strokeWidth="0.7">
          <path d="M5 14L1.5 11.5L3 14.5L1.8 16.5L5 17.5Z" />
          <path d="M27 14L30.5 11.5L29 14.5L30.2 16.5L27 17.5Z" />
        </g>
      )}

      {/* Royal crown / Star-prism crest (tier 5+) */}
      {hasCrown && !open && (
        <g>
          <path
            d={
              hasGrandSeal
                ? 'M9.5 10.5L11.2 6L14 8.5L16 4L18 8.5L20.8 6L22.5 10.5Z'
                : 'M10.5 10.5L12.5 6.8L16 9L19.5 6.8L21.5 10.5Z'
            }
            fill={accentHex}
            stroke={p.trimHi}
            strokeWidth="0.75"
            strokeLinejoin="round"
          />
          {hasGrandSeal && (
            <circle cx="16" cy="4.2" r="1.4" fill="#FFFBEB" />
          )}
        </g>
      )}

      {/* Glowing interior spill when open */}
      {open && (
        <>
          <polygon
            points="6,15 26,15 29,6 3,6"
            fill={p.gem}
            opacity="0.32"
          />
          <ellipse cx="16" cy="14.5" rx="9" ry="3.6" fill="#FEF9C3" opacity="0.92" />
        </>
      )}

      {/* Chest LID (swings up & back when open) */}
      <g
        style={{
          transformOrigin: '16px 14px',
          transform: open ? 'translateY(-4.5px) scaleY(0.55)' : undefined,
          transition: 'transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1.2)',
        }}
      >
        <path
          d="M5 15V12.5C5 10.8 6.4 9.5 8.2 9.5H23.8C25.6 9.5 27 10.8 27 12.5V15H5Z"
          fill={p.bodyMid}
          stroke={accentHex}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Lid vertical metallic straps */}
        <rect x="8.8" y="9.8" width="2.2" height="5" fill={p.trimHi} opacity="0.92" />
        <rect x="21" y="9.8" width="2.2" height="5" fill={p.trimHi} opacity="0.92" />
        {safeTier >= 2 && (
          <path d="M12.5 11.2H19.5" stroke={p.trimHi} strokeWidth="0.9" opacity="0.7" />
        )}
      </g>

      {/* Main Chest Body */}
      <rect
        x="4.5"
        y="14.5"
        width="23"
        height="12"
        rx="2"
        fill={p.bodyDark}
        stroke={accentHex}
        strokeWidth="1.4"
      />
      {/* Subtle top bevel shade */}
      <rect x="5.4" y="15.3" width="21.2" height="3.2" fill={p.bodyMid} opacity="0.85" />
      {/* Body vertical reinforcement bands */}
      <rect x="8.6" y="15" width="2.4" height="11" fill={p.trimDark} />
      <rect x="9" y="15" width="1.1" height="11" fill={p.trimHi} opacity="0.8" />
      <rect x="21" y="15" width="2.4" height="11" fill={p.trimDark} />
      <rect x="21.4" y="15" width="1.1" height="11" fill={p.trimHi} opacity="0.8" />
      {/* Horizontal belt rim */}
      <path d="M4.5 18.8H27.5" stroke={accentHex} strokeWidth="1.1" opacity="0.8" />

      {/* Corner rivets */}
      <rect x="5.8" y="23.4" width="1.4" height="1.4" fill={p.trimHi} />
      <rect x="24.8" y="23.4" width="1.4" height="1.4" fill={p.trimHi} />

      {/* Center Lock Escutcheon / Gem */}
      <rect
        x="13"
        y="13.1"
        width="6"
        height="6.4"
        rx="1.2"
        fill={p.trimHi}
        stroke={p.trimDark}
        strokeWidth="0.9"
      />
      {safeTier >= 3 ? (
        <polygon
          points="16,14.1 17.7,16.3 16,18.4 14.3,16.3"
          fill={p.gem}
          stroke="#0B0908"
          strokeWidth="0.55"
        />
      ) : (
        <circle cx="16" cy="16.3" r="1.15" fill="#0B0908" />
      )}

      {/* Crimson purity wax seal ribbons for Đại Khố Ngai Vàng (tier 7) */}
      {hasGrandSeal && (
        <g>
          <circle cx="7" cy="21" r="1.8" fill="#DC2626" stroke="#FEF08A" strokeWidth="0.6" />
          <path d="M6.4 22.4L5.6 25.8M7.6 22.4L8.2 25.8" stroke="#B91C1C" strokeWidth="1" strokeLinecap="round" />
          <circle cx="25" cy="21" r="1.8" fill="#DC2626" stroke="#FEF08A" strokeWidth="0.6" />
          <path d="M24.4 22.4L23.8 25.8M25.6 22.4L26.4 25.8" stroke="#B91C1C" strokeWidth="1" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
});
TributeChestIcon.displayName = 'TributeChestIcon';

/** Blazing crimson horned skull pixel-art icon for Khorne's 8th-spin Red Skull Jackpot */
export const KhorneRedSkullSvg: React.FC<{ className?: string }> = React.memo(({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 16 16"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Sweeping brass-crimson horns */}
    <rect x="1" y="1" width="2" height="2" fill="#FDE047" />
    <rect x="13" y="1" width="2" height="2" fill="#FDE047" />
    <rect x="1" y="3" width="2" height="2" fill="#D97706" />
    <rect x="13" y="3" width="2" height="2" fill="#D97706" />
    <rect x="2" y="4" width="2" height="2" fill="#B91C1C" />
    <rect x="12" y="4" width="2" height="2" fill="#B91C1C" />
    <rect x="3" y="3" width="1" height="2" fill="#F59E0B" />
    <rect x="12" y="3" width="1" height="2" fill="#F59E0B" />

    {/* Outer obsidian shadow silhouette */}
    <rect x="4" y="2" width="8" height="1" fill="#450A0A" />
    <rect x="3" y="3" width="10" height="8" fill="#450A0A" />
    <rect x="4" y="11" width="8" height="3" fill="#450A0A" />
    <rect x="5" y="14" width="6" height="1" fill="#450A0A" />

    {/* Blazing crimson skull cranium */}
    <rect x="4" y="3" width="8" height="1" fill="#EF4444" />
    <rect x="5" y="3" width="6" height="1" fill="#FCA5A5" />
    <rect x="3" y="4" width="10" height="6" fill="#DC2626" />
    <rect x="4" y="4" width="8" height="2" fill="#EF4444" />
    <rect x="5" y="4" width="2" height="1" fill="#FECACA" />

    {/* Brass Khorne forehead rune spike */}
    <rect x="7" y="2" width="2" height="1" fill="#FDE047" />
    <rect x="7" y="3" width="2" height="2" fill="#F59E0B" />
    <rect x="6" y="4" width="1" height="1" fill="#D97706" />
    <rect x="9" y="4" width="1" height="1" fill="#D97706" />

    {/* Molten hollow eye sockets with fierce ember core */}
    <rect x="4" y="6" width="3" height="3" fill="#1C0303" />
    <rect x="9" y="6" width="3" height="3" fill="#1C0303" />
    <rect x="5" y="7" width="2" height="1" fill="#FBBF24" />
    <rect x="9" y="7" width="2" height="1" fill="#FBBF24" />
    <rect x="5" y="7" width="1" height="1" fill="#FEF08A" />
    <rect x="10" y="7" width="1" height="1" fill="#FEF08A" />

    {/* Nasal cavity & jagged crimson cheekbones */}
    <rect x="7" y="8" width="2" height="2" fill="#1C0303" />
    <rect x="4" y="9" width="2" height="1" fill="#991B1B" />
    <rect x="10" y="9" width="2" height="1" fill="#991B1B" />
    <rect x="3" y="9" width="1" height="2" fill="#B91C1C" />
    <rect x="12" y="9" width="1" height="2" fill="#B91C1C" />

    {/* Iron-brass jaw & blood-stained teeth */}
    <rect x="4" y="10" width="8" height="1" fill="#B91C1C" />
    <rect x="5" y="11" width="6" height="3" fill="#7F1D1D" />
    <rect x="5" y="11" width="1" height="2" fill="#FEE2E2" />
    <rect x="7" y="11" width="2" height="2" fill="#FCA5A5" />
    <rect x="10" y="11" width="1" height="2" fill="#FEE2E2" />
    <rect x="6" y="11" width="1" height="3" fill="#1C0303" />
    <rect x="9" y="11" width="1" height="3" fill="#1C0303" />
    <rect x="5" y="13" width="6" height="1" fill="#D97706" />
  </svg>
));
KhorneRedSkullSvg.displayName = 'KhorneRedSkullSvg';

