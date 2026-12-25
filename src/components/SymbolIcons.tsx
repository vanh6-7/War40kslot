import React from 'react';
import { AugmentTier, SymbolId, TraitId } from '../types/game';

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

export const TraitIcon: React.FC<{ traitId: TraitId; className?: string }> = ({
  traitId,
  className = 'w-4 h-4',
}) => {
  switch (traitId) {
    case 'orchard':
      // Astra Militarum (Winged Bayonet & Guard Shield)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3L5 6.5V12C5 16.5 8 19.5 12 21C16 19.5 19 16.5 19 12V6.5L12 3Z" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
          <path d="M12 7V16M9 11H15" strokeLinecap="round" />
        </svg>
      );
    case 'gilded':
      // Adeptus Custodes (Auramite Crest & Halberd Crown)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 18L5 8L10 12L12 4L14 12L19 8L21 18H3Z" fill="currentColor" fillOpacity="0.25" strokeLinejoin="round" />
        </svg>
      );
    case 'geometer':
      // Necron (Ankh of the Triarch / Monolith Pyramid)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12,3 21,19 3,19" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="2.2" />
        </svg>
      );
    case 'fortune':
      // Aeldari (Rune of Fate)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3L19 19H5L12 3Z" fill="currentColor" fillOpacity="0.18" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 3V9.5M12 14.5V21" strokeLinecap="round" />
        </svg>
      );
    case 'clockwork':
      // Adeptus Mechanicus (Cogwheel)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="6.5" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7.1 7.1M16.9 16.9L19.1 19.1M19.1 4.9L16.9 7.1M7.1 16.9L4.9 19.1" strokeLinecap="round" />
        </svg>
      );
    case 'tycoon':
      // Rogue Trader (Warrant of Trade Medallion)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 6V18M7 12H17M9 9L15 15M15 9L9 15" strokeLinecap="round" />
        </svg>
      );
    case 'cursed':
      // Huyết Thệ Khorne (Mark of Khorne)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 5L12 11L18 5M6 19H18M12 11V19M8 14H16" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'hex666':
      // Hỗn Mang Nguyên Thủy (8-Pointed Chaos Star)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 2V22M2 12H22M5 5L19 19M19 5L5 19" strokeLinecap="round" />
        </svg>
      );
    case 'scholar':
      // Thư Viện Astartes (Librarius Codex)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6C7 5 10 5.5 12 7C14 5.5 17 5 20 6V18C17 17 14 17.5 12 19C10 17.5 7 17 4 18V6Z" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
          <path d="M12 7V19" />
        </svg>
      );
    case 'alchemist':
      // Biologis Magos (Geneseed Crucible)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 3H15M10 3V8.5L5.5 17.5C4.8 18.8 5.7 20.5 7.2 20.5H16.8C18.3 20.5 19.2 18.8 18.5 17.5L14 8.5V3" fill="currentColor" fillOpacity="0.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ambush':
      // Raven Guard (Tactical Auspex Crosshair)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 2V6M12 18V22M2 12H6M18 12H22" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      );
    case 'harmony':
      // Đế Chế Tụ Nghĩa (Ultramarines Omega)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M5 18H9V16.2C6.8 15.1 5.5 12.9 5.5 10.4C5.5 6.8 8.4 4 12 4C15.6 4 18.5 6.8 18.5 10.4C18.5 12.9 17.2 15.1 15 16.2V18H19" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'tribute':
      // Thuế Thập Phân (Imperial Tithe Reliquary)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="8" width="18" height="12" rx="2" fill="currentColor" fillOpacity="0.2" />
          <path d="M3 12H21M12 8V20" />
          <path d="M8 8C8 5.5 10.5 5 12 8C13.5 5 16 5.5 16 8" strokeLinecap="round" />
        </svg>
      );
    case 'contraband':
      // Tòa Dị Giáo Đen (Inquisition Rosette)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 4H16M8 20H16M12 4V20M7 10H17M7 14H17" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'blessed':
      // Adepta Sororitas (Fleur-de-Lis Halo)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2.5L14.4 9.6L21.5 12L14.4 14.4L12 21.5L9.6 14.4L2.5 12L9.6 9.6L12 2.5Z" fill="currentColor" fillOpacity="0.25" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'doomsday_dice':
      // Tzeentch Biến Ảo (Cube of Change)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="currentColor" fillOpacity="0.22" />
          <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" />
          <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" />
          <circle cx="8.5" cy="12" r="1.3" fill="currentColor" />
          <circle cx="15.5" cy="12" r="1.3" fill="currentColor" />
          <circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" />
          <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'aegis':
      // Imperial Fists (Bastion Aegis Shield)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M12 3L4.5 6.2V12.2C4.5 16.8 7.8 20.1 12 21.5C16.2 20.1 19.5 16.8 19.5 12.2V6.2L12 3Z"
            fill="currentColor"
            fillOpacity="0.24"
            strokeLinejoin="round"
          />
          <path d="M12 7.5V16.5M8.5 11.5H15.5" strokeLinecap="round" />
        </svg>
      );
    case 'bloodfury':
      // Blood Angels (Winged Blood Drop)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M12 3C12 3 6 10.2 6 14.5C6 18 8.7 21 12 21C15.3 21 18 18 18 14.5C18 10.2 12 3 12 3Z"
            fill="currentColor"
            fillOpacity="0.28"
            strokeLinejoin="round"
          />
          <path d="M10 14.5L12 11.5L14 14.5L12 17.5Z" fill="currentColor" />
        </svg>
      );
    case 'four_horsemen':
      // White Scars (Storm Lightning Bolt)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M13 2L4.5 13H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
            fill="currentColor"
            fillOpacity="0.26"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'beast_tamer':
      // Lò Rèn Chiến Hồn (Salamanders / Forge Anvil & Flame)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M4 13H20L17.5 17H6.5L4 13Z"
            fill="currentColor"
            fillOpacity="0.28"
            strokeLinejoin="round"
          />
          <path d="M7 20H17M9 17V20M15 17V20M12 4C10 6.5 9.5 8.5 12 10.5C14.5 8.5 14 6.5 12 4Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'exorcist':
      // Grey Knights (Nemesis Halberd & Inquisition Cross)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 3V21M6 9H18" strokeLinecap="round" />
          <circle cx="12" cy="9" r="3.5" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'archfiend':
      // Hắc Quân Đoàn (Eye of Horus)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2.5 12C5 7.5 8.5 5.5 12 5.5C15.5 5.5 19 7.5 21.5 12C19 16.5 15.5 18.5 12 18.5C8.5 18.5 5 16.5 2.5 12Z" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
          <path d="M12 7.5V16.5" strokeLinecap="round" />
        </svg>
      );
    case 'sovereign':
      // Hoàng Đế Nhân Loại (Golden Iron Halo & Crown)
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2.5 17L5 7L9.5 11.5L12 4L14.5 11.5L19 7L21.5 17H2.5Z" fill="currentColor" fillOpacity="0.3" strokeLinejoin="round" />
          <path d="M4 20H20" strokeLinecap="round" />
        </svg>
      );
    case 'nurgle':
      // Vệ Binh Tử Thần — Nurgle Triple Plague Rings
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="7.2" r="3.4" fill="currentColor" fillOpacity="0.22" />
          <circle cx="7.4" cy="15.2" r="3.4" fill="currentColor" fillOpacity="0.22" />
          <circle cx="16.6" cy="15.2" r="3.4" fill="currentColor" fillOpacity="0.22" />
          <circle cx="12" cy="12.5" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'slaanesh':
      // Con Của Hoàng Đế — Slaanesh Sonic Crescent & Spear
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3V21M8 16H16" strokeLinecap="round" />
          <path d="M7.5 6.5A5.5 5.5 0 1 0 16.5 6.5" strokeLinecap="round" />
          <circle cx="12" cy="11" r="2.6" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'orks':
      // Orks Da Xanh — Iron Gob Skull & Horned Jaw Emblem
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M5 9.5L2.5 5.5L7.5 7.5H16.5L21.5 5.5L19 9.5V15.5L16 19.5H8L5 15.5V9.5Z" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
          <circle cx="9.2" cy="11.5" r="1.4" fill="currentColor" />
          <circle cx="14.8" cy="11.5" r="1.4" fill="currentColor" />
          <path d="M8.5 16L10.5 14.2L12 16L13.5 14.2L15.5 16" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'tyranids':
      // Bầy Đàn Tyranids — Hive Fleet Carapace & Bio-Claws
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M12 3.5L16.5 9L14.5 14.5L12 20.5L9.5 14.5L7.5 9L12 3.5Z" fill="currentColor" fillOpacity="0.24" strokeLinejoin="round" />
          <path d="M7.5 7.5L3.5 11.5L6.5 16.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16.5 7.5L20.5 11.5L17.5 16.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="10" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'knights':
      // Kỵ Sĩ Đế Chế — Questoris Imperial Knight Helm & Ion Shield Crest
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M12 2.5L19 6.5V13.5L12 21.5L5 13.5V6.5L12 2.5Z" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
          <path d="M7.5 10.5H16.5" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M12 6V17.5" strokeLinecap="round" />
          <path d="M8.5 14.5L10.5 15.5M15.5 14.5L13.5 15.5" strokeLinecap="round" />
        </svg>
      );
    case 'deathwatch':
      // Biệt Đội Tử Vệ — Deathwatch Inquisition =I= Rosette & Targeting Crosshair
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M7.5 4H16.5M7.5 20H16.5M12 4V20" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.5 9.5H17.5M6.5 14.5H17.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" fillOpacity="0.32" />
        </svg>
      );
  }
};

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

/** Progressive Tier Reliquary Chest icon for Thuế Thập Phân (Imperial Tithe) tiers */
export const TributeChestIcon: React.FC<{
  accentHex: string;
  tierIndex: number;
  unlocked?: boolean;
  className?: string;
}> = React.memo(({ accentHex, tierIndex, unlocked = true, className = 'h-6 w-6' }) => {
  const crown = tierIndex >= 5;
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={unlocked ? undefined : { opacity: 0.55 }}
      aria-hidden="true"
    >
      {crown && (
        <path
          d="M7 6.5L9 3.5L12 5.5L15 3.5L17 6.5Z"
          fill={accentHex}
        />
      )}
      <rect
        x="3.5"
        y="7.5"
        width="17"
        height="12.5"
        rx="2"
        fill="#16110E"
        stroke={accentHex}
        strokeWidth="1.6"
      />
      <path d="M3.5 12H20.5" stroke={accentHex} strokeWidth="1.6" />
      <rect x="10.2" y="10" width="3.6" height="4.2" rx="1" fill={accentHex} />
      {tierIndex >= 3 && (
        <circle cx="12" cy="12.1" r="0.9" fill="#0B0908" />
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

