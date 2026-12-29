import React from 'react';

/**
 * Distinct Warhammer 40K architectural frame overlays for each HUD module.
 * All frames are strictly `pointer-events-none` and non-layout-shifting so the
 * exact 3-column grid geometry, scrollbars, and protruding overlays stay intact.
 */

/* ── 1. QUÂN HÀM & XP: Imperial Command Commendation Plaque ──
 * Chamfered brass epaulette lugs, twin forged rivets, top honor ridge & center chevron crest.
 */
export const RankPlaqueFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    {/* Inner clipped metallic top honor band & brushed sheen */}
    <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
      <div
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(153,27,27,0.15) 0%, rgba(217,119,6,0.75) 22%, rgba(254,240,138,0.95) 50%, rgba(217,119,6,0.75) 78%, rgba(153,27,27,0.15) 100%)',
        }}
      />
      <div
        className="absolute inset-x-4 bottom-0 h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(180,83,9,0.55) 50%, transparent 100%)',
        }}
      />
    </div>

    {/* Top-center mini Imperial rank chevron notch */}
    <svg
      className="absolute -top-[1px] left-1/2 -translate-x-1/2 h-[9px] w-[52px]"
      viewBox="0 0 52 9"
      fill="none"
    >
      <path
        d="M1 1H51L44 7.5H8L1 1Z"
        fill="#1E140B"
        stroke="#D9A441"
        strokeWidth="1.1"
      />
      <path d="M21 3.2L26 6L31 3.2" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>

    {/* Top-left & Top-right chamfered brass command lugs with rivets */}
    <svg className="absolute -top-[1px] -left-[1px] h-[22px] w-[22px]" viewBox="0 0 22 22" fill="none">
      <path d="M1 16V6L6 1H16" stroke="#EAB308" strokeWidth="1.6" strokeLinecap="square" />
      <path d="M3.5 14V7.2L7.2 3.5H14" stroke="#92400E" strokeWidth="1" />
      <circle cx="6.5" cy="6.5" r="1.5" fill="#FDE68A" stroke="#78350F" strokeWidth="0.7" />
    </svg>
    <svg className="absolute -top-[1px] -right-[1px] h-[22px] w-[22px] -scale-x-100" viewBox="0 0 22 22" fill="none">
      <path d="M1 16V6L6 1H16" stroke="#EAB308" strokeWidth="1.6" strokeLinecap="square" />
      <path d="M3.5 14V7.2L7.2 3.5H14" stroke="#92400E" strokeWidth="1" />
      <circle cx="6.5" cy="6.5" r="1.5" fill="#FDE68A" stroke="#78350F" strokeWidth="0.7" />
    </svg>

    {/* Bottom-left & Bottom-right brass epaulette chevrons */}
    <svg className="absolute -bottom-[1px] -left-[1px] h-[18px] w-[18px] -scale-y-100" viewBox="0 0 18 18" fill="none">
      <path d="M1 13V5L5 1H13" stroke="#C99A3B" strokeWidth="1.5" />
      <circle cx="5.5" cy="5.5" r="1.2" fill="#F59E0B" />
    </svg>
    <svg className="absolute -bottom-[1px] -right-[1px] h-[18px] w-[18px] -scale-x-100 -scale-y-100" viewBox="0 0 18 18" fill="none">
      <path d="M1 13V5L5 1H13" stroke="#C99A3B" strokeWidth="1.5" />
      <circle cx="5.5" cy="5.5" r="1.2" fill="#F59E0B" />
    </svg>
  </div>
));
RankPlaqueFrame.displayName = 'RankPlaqueFrame';

/* ── 2. BINH CHỦNG: Gothic Cathedral Reliquary Codex ──
 * Pointed lancet-arch corner scrollwork, vertical fluted brass side trim & center arch finials.
 */
export const TraitsCodexFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    {/* Inner gothic double-line inlay */}
    <div className="absolute inset-[4px] rounded-[7px] border border-amber-500/15" />

    {/* Vertical fluted brass side pillars */}
    <div
      className="absolute left-[2px] top-9 bottom-9 w-[2px] rounded-full opacity-70"
      style={{
        background:
          'linear-gradient(180deg, transparent 0%, rgba(201,154,59,0.55) 20%, rgba(253,230,138,0.8) 50%, rgba(201,154,59,0.55) 80%, transparent 100%)',
      }}
    />
    <div
      className="absolute right-[2px] top-9 bottom-9 w-[2px] rounded-full opacity-70"
      style={{
        background:
          'linear-gradient(180deg, transparent 0%, rgba(201,154,59,0.55) 20%, rgba(253,230,138,0.8) 50%, rgba(201,154,59,0.55) 80%, transparent 100%)',
      }}
    />

    {/* Top-center gothic pointed arch finial */}
    <svg
      className="absolute -top-[2px] left-1/2 -translate-x-1/2 h-[10px] w-[72px]"
      viewBox="0 0 72 10"
      fill="none"
    >
      <path d="M2 5H24L36 1.2L48 5H70" stroke="#C99A3B" strokeWidth="1.2" />
      <path d="M31 5L36 2.5L41 5L36 7.5L31 5Z" fill="#1C140C" stroke="#FDE68A" strokeWidth="1" />
    </svg>

    {/* 4 Gothic Scrollwork Arch Corners */}
    <svg className="absolute top-[1px] left-[1px] h-[24px] w-[24px]" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V8C1 4 4 1 8 1H22" stroke="#D4AF37" strokeWidth="1.5" />
      <path d="M4 17V9.5C4 6.2 6.2 4 9.5 4H17" stroke="#A16207" strokeWidth="1" />
      <path d="M4 4L9 9" stroke="#FDE68A" strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M6.5 3.5L8.5 6.5L6.5 9.5L4.5 6.5Z" fill="#D97706" fillOpacity="0.8" />
    </svg>
    <svg className="absolute top-[1px] right-[1px] h-[24px] w-[24px] -scale-x-100" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V8C1 4 4 1 8 1H22" stroke="#D4AF37" strokeWidth="1.5" />
      <path d="M4 17V9.5C4 6.2 6.2 4 9.5 4H17" stroke="#A16207" strokeWidth="1" />
      <path d="M4 4L9 9" stroke="#FDE68A" strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M6.5 3.5L8.5 6.5L6.5 9.5L4.5 6.5Z" fill="#D97706" fillOpacity="0.8" />
    </svg>
    <svg className="absolute bottom-[1px] left-[1px] h-[22px] w-[22px] -scale-y-100" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V8C1 4 4 1 8 1H22" stroke="#B4832E" strokeWidth="1.4" />
      <path d="M4 15V9.5C4 6.2 6.2 4 9.5 4H15" stroke="#78350F" strokeWidth="1" />
      <circle cx="6.5" cy="6.5" r="1.4" fill="#EAB308" />
    </svg>
    <svg className="absolute bottom-[1px] right-[1px] h-[22px] w-[22px] -scale-x-100 -scale-y-100" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V8C1 4 4 1 8 1H22" stroke="#B4832E" strokeWidth="1.4" />
      <path d="M4 15V9.5C4 6.2 6.2 4 9.5 4H15" stroke="#78350F" strokeWidth="1" />
      <circle cx="6.5" cy="6.5" r="1.4" fill="#EAB308" />
    </svg>
  </div>
));
TraitsCodexFrame.displayName = 'TraitsCodexFrame';

/* ── 3. CỔ VẬT STC: Adeptus Mechanicus Archeotech Data-Vault ──
 * Precision octagonal tech-bevels, copper cog-tooth corner accents & circuit-trace hairlines.
 */
export const StcVaultFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    {/* Top & bottom etched copper circuit rail */}
    <div
      className="absolute left-7 right-7 top-[2px] h-[1px]"
      style={{
        background:
          'repeating-linear-gradient(90deg, rgba(245,158,11,0.55) 0 10px, transparent 10px 15px)',
      }}
    />
    <div
      className="absolute left-7 right-7 bottom-[2px] h-[1px]"
      style={{
        background:
          'repeating-linear-gradient(90deg, rgba(217,119,6,0.45) 0 8px, transparent 8px 14px)',
      }}
    />

    {/* Top-left & Bottom-right Mechanicus mini cog-notched corners */}
    <svg className="absolute -top-[1px] -left-[1px] h-[24px] w-[24px]" viewBox="0 0 24 24" fill="none">
      <path d="M1 19V8L8 1H19" stroke="#F59E0B" strokeWidth="1.5" />
      <path d="M1 12L4 9M9 4L12 1" stroke="#FDE68A" strokeWidth="1.1" />
      <circle cx="6.5" cy="6.5" r="2.2" stroke="#D97706" strokeWidth="1.1" fill="#18100A" />
      <circle cx="6.5" cy="6.5" r="0.8" fill="#FCD34D" />
    </svg>
    <svg className="absolute -bottom-[1px] -right-[1px] h-[24px] w-[24px] rotate-180" viewBox="0 0 24 24" fill="none">
      <path d="M1 19V8L8 1H19" stroke="#F59E0B" strokeWidth="1.5" />
      <path d="M1 12L4 9M9 4L12 1" stroke="#FDE68A" strokeWidth="1.1" />
      <circle cx="6.5" cy="6.5" r="2.2" stroke="#D97706" strokeWidth="1.1" fill="#18100A" />
      <circle cx="6.5" cy="6.5" r="0.8" fill="#FCD34D" />
    </svg>

    {/* Top-right & Bottom-left angled auspex trace brackets */}
    <svg className="absolute -top-[1px] -right-[1px] h-[18px] w-[18px] -scale-x-100" viewBox="0 0 18 18" fill="none">
      <path d="M1 14V5L5 1H14" stroke="#B45309" strokeWidth="1.4" />
      <path d="M4 11V6.5L6.5 4H11" stroke="#F59E0B" strokeWidth="0.9" strokeOpacity="0.7" />
    </svg>
    <svg className="absolute -bottom-[1px] -left-[1px] h-[18px] w-[18px] -scale-y-100" viewBox="0 0 18 18" fill="none">
      <path d="M1 14V5L5 1H14" stroke="#B45309" strokeWidth="1.4" />
      <path d="M4 11V6.5L6.5 4H11" stroke="#F59E0B" strokeWidth="0.9" strokeOpacity="0.7" />
    </svg>
  </div>
));
StcVaultFrame.displayName = 'StcVaultFrame';

/* ── 4. SPECIAL VAULT MINI-FRAMES (Sororitas / Tribute / Black Market / Deathwatch / Raven Guard) ── */
export type MiniVaultVariant = 'sororitas' | 'tribute' | 'contraband' | 'deathwatch' | 'ravenguard';

export const MiniVaultFrame: React.FC<{ variant: MiniVaultVariant }> = React.memo(({ variant }) => {
  if (variant === 'sororitas') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] select-none">
        <svg className="absolute top-0 left-0 h-[16px] w-[16px]" viewBox="0 0 16 16" fill="none">
          <path d="M1 14V5C1 2.8 2.8 1 5 1H14" stroke="#FBBF24" strokeWidth="1.4" />
          <path d="M4.5 2.5L6 4.5L4.5 6.5L3 4.5Z" fill="#FB7185" />
        </svg>
        <svg className="absolute top-0 right-0 h-[16px] w-[16px] -scale-x-100" viewBox="0 0 16 16" fill="none">
          <path d="M1 14V5C1 2.8 2.8 1 5 1H14" stroke="#FBBF24" strokeWidth="1.4" />
          <path d="M4.5 2.5L6 4.5L4.5 6.5L3 4.5Z" fill="#FB7185" />
        </svg>
        <svg className="absolute bottom-0 left-0 h-[14px] w-[14px] -scale-y-100" viewBox="0 0 16 16" fill="none">
          <path d="M1 13V5C1 2.8 2.8 1 5 1H13" stroke="#D97706" strokeWidth="1.2" />
        </svg>
        <svg className="absolute bottom-0 right-0 h-[14px] w-[14px] -scale-x-100 -scale-y-100" viewBox="0 0 16 16" fill="none">
          <path d="M1 13V5C1 2.8 2.8 1 5 1H13" stroke="#D97706" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (variant === 'tribute') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] select-none">
        {/* Treasure chest corner straps */}
        <svg className="absolute -top-[1px] -left-[1px] h-[18px] w-[18px]" viewBox="0 0 18 18" fill="none">
          <path d="M1 15V4L4 1H15" stroke="#FCD34D" strokeWidth="1.6" />
          <rect x="3.5" y="3.5" width="3" height="3" fill="#B45309" stroke="#FDE68A" strokeWidth="0.7" />
        </svg>
        <svg className="absolute -top-[1px] -right-[1px] h-[18px] w-[18px] -scale-x-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 15V4L4 1H15" stroke="#FCD34D" strokeWidth="1.6" />
          <rect x="3.5" y="3.5" width="3" height="3" fill="#B45309" stroke="#FDE68A" strokeWidth="0.7" />
        </svg>
        <svg className="absolute -bottom-[1px] -left-[1px] h-[16px] w-[16px] -scale-y-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 13V4L4 1H13" stroke="#D97706" strokeWidth="1.4" />
        </svg>
        <svg className="absolute -bottom-[1px] -right-[1px] h-[16px] w-[16px] -scale-x-100 -scale-y-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 13V4L4 1H13" stroke="#D97706" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }

  if (variant === 'contraband') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] select-none">
        {/* Inquisitorial crimson iron rivets */}
        <svg className="absolute -top-[1px] -left-[1px] h-[18px] w-[18px]" viewBox="0 0 18 18" fill="none">
          <path d="M1 15V2H15" stroke="#EF4444" strokeWidth="1.6" />
          <circle cx="5" cy="5" r="1.4" fill="#FCA5A5" stroke="#7F1D1D" strokeWidth="0.7" />
        </svg>
        <svg className="absolute -top-[1px] -right-[1px] h-[18px] w-[18px] -scale-x-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 15V2H15" stroke="#EF4444" strokeWidth="1.6" />
          <circle cx="5" cy="5" r="1.4" fill="#FCA5A5" stroke="#7F1D1D" strokeWidth="0.7" />
        </svg>
        <svg className="absolute -bottom-[1px] -left-[1px] h-[16px] w-[16px] -scale-y-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 13V2H13" stroke="#B91C1C" strokeWidth="1.4" />
          <circle cx="5" cy="5" r="1.2" fill="#EF4444" />
        </svg>
        <svg className="absolute -bottom-[1px] -right-[1px] h-[16px] w-[16px] -scale-x-100 -scale-y-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 13V2H13" stroke="#B91C1C" strokeWidth="1.4" />
          <circle cx="5" cy="5" r="1.2" fill="#EF4444" />
        </svg>
      </div>
    );
  }

  if (variant === 'deathwatch') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] select-none">
        {/* Burnished silver-iron Deathwatch corner armor */}
        <svg className="absolute -top-[1px] -left-[1px] h-[18px] w-[18px]" viewBox="0 0 18 18" fill="none">
          <path d="M1 15V5L5 1H15" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M4 11V6.5L6.5 4H11" stroke="#EF4444" strokeWidth="0.9" strokeOpacity="0.75" />
        </svg>
        <svg className="absolute -top-[1px] -right-[1px] h-[18px] w-[18px] -scale-x-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 15V5L5 1H15" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M4 11V6.5L6.5 4H11" stroke="#EF4444" strokeWidth="0.9" strokeOpacity="0.75" />
        </svg>
        <svg className="absolute -bottom-[1px] -left-[1px] h-[16px] w-[16px] -scale-y-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 13V5L5 1H13" stroke="#94A3B8" strokeWidth="1.3" />
        </svg>
        <svg className="absolute -bottom-[1px] -right-[1px] h-[16px] w-[16px] -scale-x-100 -scale-y-100" viewBox="0 0 18 18" fill="none">
          <path d="M1 13V5L5 1H13" stroke="#94A3B8" strokeWidth="1.3" />
        </svg>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] select-none">
      {/* Raven Guard stealth angular notches */}
      <svg className="absolute top-0 left-0 h-[16px] w-[16px]" viewBox="0 0 16 16" fill="none">
        <path d="M1 14V6L6 1H14" stroke="#A8A29E" strokeWidth="1.4" />
      </svg>
      <svg className="absolute bottom-0 right-0 h-[16px] w-[16px] rotate-180" viewBox="0 0 16 16" fill="none">
        <path d="M1 14V6L6 1H14" stroke="#A8A29E" strokeWidth="1.4" />
      </svg>
    </div>
  );
});
MiniVaultFrame.displayName = 'MiniVaultFrame';

/* ── 5. THÁNH TÍCH TRANG BỊ: Sanctified Reliquary Display Case ──
 * Double-rimmed antique gold showcase bezel, scrolled corner clasps with ruby studs & glass glint.
 */
export const RelicsCaseFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    {/* Museum-glass top reflection & recessed inner gold hairline */}
    <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
      <div
        className="absolute inset-x-0 top-0 h-[28px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,243,199,0.06) 0%, rgba(254,243,199,0.015) 55%, transparent 100%)',
        }}
      />
    </div>
    <div className="absolute inset-[4px] rounded-[9px] border border-amber-300/20" />

    {/* Top & Bottom central filigree clasp */}
    <svg
      className="absolute -top-[1px] left-1/2 -translate-x-1/2 h-[10px] w-[86px]"
      viewBox="0 0 86 10"
      fill="none"
    >
      <path d="M2 2H26C31 2 33 8 43 8C53 8 55 2 60 2H84" stroke="#EAB308" strokeWidth="1.2" />
      <circle cx="43" cy="4.2" r="2.1" fill="#991B1B" stroke="#FDE68A" strokeWidth="0.9" />
    </svg>
    <svg
      className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 h-[8px] w-[64px] -scale-y-100"
      viewBox="0 0 64 8"
      fill="none"
    >
      <path d="M2 2H20L32 6.5L44 2H62" stroke="#C99A3B" strokeWidth="1.1" />
    </svg>

    {/* 4 Scrolled Gold Reliquary Corner Clasps with Ruby Studs */}
    <svg className="absolute -top-[1px] -left-[1px] h-[26px] w-[26px]" viewBox="0 0 26 26" fill="none">
      <path d="M1 24V10C1 4.5 4.5 1 10 1H24" stroke="#FACC15" strokeWidth="1.6" />
      <path d="M4.5 20V11C4.5 6.8 6.8 4.5 11 4.5H20" stroke="#B45309" strokeWidth="1" />
      <circle cx="7.5" cy="7.5" r="2" fill="#9F1239" stroke="#FDE68A" strokeWidth="0.9" />
    </svg>
    <svg className="absolute -top-[1px] -right-[1px] h-[26px] w-[26px] -scale-x-100" viewBox="0 0 26 26" fill="none">
      <path d="M1 24V10C1 4.5 4.5 1 10 1H24" stroke="#FACC15" strokeWidth="1.6" />
      <path d="M4.5 20V11C4.5 6.8 6.8 4.5 11 4.5H20" stroke="#B45309" strokeWidth="1" />
      <circle cx="7.5" cy="7.5" r="2" fill="#9F1239" stroke="#FDE68A" strokeWidth="0.9" />
    </svg>
    <svg className="absolute -bottom-[1px] -left-[1px] h-[24px] w-[24px] -scale-y-100" viewBox="0 0 26 26" fill="none">
      <path d="M1 24V10C1 4.5 4.5 1 10 1H24" stroke="#D9A441" strokeWidth="1.5" />
      <path d="M4.5 18V11C4.5 6.8 6.8 4.5 11 4.5H18" stroke="#92400E" strokeWidth="1" />
      <circle cx="7.5" cy="7.5" r="1.7" fill="#9F1239" stroke="#FCD34D" strokeWidth="0.8" />
    </svg>
    <svg className="absolute -bottom-[1px] -right-[1px] h-[24px] w-[24px] -scale-x-100 -scale-y-100" viewBox="0 0 26 26" fill="none">
      <path d="M1 24V10C1 4.5 4.5 1 10 1H24" stroke="#D9A441" strokeWidth="1.5" />
      <path d="M4.5 18V11C4.5 6.8 6.8 4.5 11 4.5H18" stroke="#92400E" strokeWidth="1" />
      <circle cx="7.5" cy="7.5" r="1.7" fill="#9F1239" stroke="#FCD34D" strokeWidth="0.8" />
    </svg>
  </div>
));
RelicsCaseFrame.displayName = 'RelicsCaseFrame';

/* ── 6. KHO QUÂN NHU (8 Ô): Munitorum Heavy Steel Armory Locker ──
 * Bolted dark-iron corner armor gussets, hex bolts, side lock-notches & thin industrial hazard rail.
 */
export const ArmoryCrateFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    {/* Thin inlaid industrial brass-iron hazard rail along top & bottom edges */}
    <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
      <div
        className="absolute left-7 right-7 top-0 h-[3px] opacity-75"
        style={{
          background:
            'repeating-linear-gradient(-45deg, rgba(217,119,6,0.68) 0 6px, rgba(24,20,18,0.95) 6px 12px)',
        }}
      />
      <div
        className="absolute left-7 right-7 bottom-0 h-[3px] opacity-65"
        style={{
          background:
            'repeating-linear-gradient(-45deg, rgba(180,83,9,0.62) 0 6px, rgba(20,18,16,0.95) 6px 12px)',
        }}
      />
    </div>

    {/* Side reinforced steel latch tabs */}
    <div className="absolute left-[-1px] top-1/2 -translate-y-1/2 h-11 w-[4px] rounded-r bg-gradient-to-b from-stone-500/70 via-amber-500/50 to-stone-600/70 border-y border-r border-amber-300/35" />
    <div className="absolute right-[-1px] top-1/2 -translate-y-1/2 h-11 w-[4px] rounded-l bg-gradient-to-b from-stone-500/70 via-amber-500/50 to-stone-600/70 border-y border-l border-amber-300/35" />

    {/* 4 Heavy Bolted Steel Corner Gusset Plates */}
    <svg className="absolute -top-[1px] -left-[1px] h-[24px] w-[24px]" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V2H22L18 6H6V18L1 22Z" fill="#231E1A" fillOpacity="0.88" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M1 22V2H22" stroke="#D97706" strokeWidth="1.4" />
      <polygon points="5.5,3.8 7.1,4.7 7.1,6.5 5.5,7.4 3.9,6.5 3.9,4.7" fill="#CBD5E1" stroke="#475569" strokeWidth="0.7" />
    </svg>
    <svg className="absolute -top-[1px] -right-[1px] h-[24px] w-[24px] -scale-x-100" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V2H22L18 6H6V18L1 22Z" fill="#231E1A" fillOpacity="0.88" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M1 22V2H22" stroke="#D97706" strokeWidth="1.4" />
      <polygon points="5.5,3.8 7.1,4.7 7.1,6.5 5.5,7.4 3.9,6.5 3.9,4.7" fill="#CBD5E1" stroke="#475569" strokeWidth="0.7" />
    </svg>
    <svg className="absolute -bottom-[1px] -left-[1px] h-[24px] w-[24px] -scale-y-100" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V2H22L18 6H6V18L1 22Z" fill="#231E1A" fillOpacity="0.88" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M1 22V2H22" stroke="#B45309" strokeWidth="1.4" />
      <polygon points="5.5,3.8 7.1,4.7 7.1,6.5 5.5,7.4 3.9,6.5 3.9,4.7" fill="#94A3B8" stroke="#334155" strokeWidth="0.7" />
    </svg>
    <svg className="absolute -bottom-[1px] -right-[1px] h-[24px] w-[24px] -scale-x-100 -scale-y-100" viewBox="0 0 24 24" fill="none">
      <path d="M1 22V2H22L18 6H6V18L1 22Z" fill="#231E1A" fillOpacity="0.88" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M1 22V2H22" stroke="#B45309" strokeWidth="1.4" />
      <polygon points="5.5,3.8 7.1,4.7 7.1,6.5 5.5,7.4 3.9,6.5 3.9,4.7" fill="#94A3B8" stroke="#334155" strokeWidth="0.7" />
    </svg>
  </div>
));
ArmoryCrateFrame.displayName = 'ArmoryCrateFrame';

/* ── 7. CHIẾN DỊCH / BOSS HEADER: Battle-Barge Tactical Vox-Console ──
 * Sharp angled tactical corner brackets, top etched brass telemetry rule & flank armor ears.
 */
export const CampaignVoxFrame: React.FC<{ bossActive?: boolean }> = React.memo(({ bossActive = false }) => {
  const primary = bossActive ? '#F43F5E' : '#F59E0B';
  const secondary = bossActive ? '#9F1239' : '#92400E';
  const highlight = bossActive ? '#FDA4AF' : '#FDE68A';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] select-none"
    >
      {/* Top tactical brass calibration rule */}
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <div
          className="absolute left-12 right-12 top-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${primary}99 18%, ${highlight}CC 50%, ${primary}99 82%, transparent 100%)`,
          }}
        />
        <div
          className="absolute left-16 right-16 bottom-0 h-[1.5px]"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${secondary}CC 25%, ${primary}88 50%, ${secondary}CC 75%, transparent 100%)`,
          }}
        />
      </div>

      {/* Left & Right tactical side armor ears */}
      <div
        className="absolute -left-[2px] top-1/2 -translate-y-1/2 h-8 w-[3px] rounded-r"
        style={{ backgroundColor: primary, boxShadow: `0 0 8px ${primary}66` }}
      />
      <div
        className="absolute -right-[2px] top-1/2 -translate-y-1/2 h-8 w-[3px] rounded-l"
        style={{ backgroundColor: primary, boxShadow: `0 0 8px ${primary}66` }}
      />

      {/* 4 Chamfered Bridge-Console Tactical Brackets */}
      <svg className="absolute -top-[1px] -left-[1px] h-[22px] w-[28px]" viewBox="0 0 28 22" fill="none">
        <path d="M1 20V8L8 1H27" stroke={primary} strokeWidth="1.8" />
        <path d="M4.5 16V9.5L9.5 4.5H20" stroke={secondary} strokeWidth="1" />
        <rect x="6" y="6" width="2.4" height="2.4" fill={highlight} />
      </svg>
      <svg className="absolute -top-[1px] -right-[1px] h-[22px] w-[28px] -scale-x-100" viewBox="0 0 28 22" fill="none">
        <path d="M1 20V8L8 1H27" stroke={primary} strokeWidth="1.8" />
        <path d="M4.5 16V9.5L9.5 4.5H20" stroke={secondary} strokeWidth="1" />
        <rect x="6" y="6" width="2.4" height="2.4" fill={highlight} />
      </svg>
      <svg className="absolute -bottom-[1px] -left-[1px] h-[20px] w-[26px] -scale-y-100" viewBox="0 0 28 22" fill="none">
        <path d="M1 18V7L7 1H25" stroke={primary} strokeWidth="1.6" />
        <path d="M4.5 14V8.5L8.5 4.5H18" stroke={secondary} strokeWidth="1" />
      </svg>
      <svg className="absolute -bottom-[1px] -right-[1px] h-[20px] w-[26px] -scale-x-100 -scale-y-100" viewBox="0 0 28 22" fill="none">
        <path d="M1 18V7L7 1H25" stroke={primary} strokeWidth="1.6" />
        <path d="M4.5 14V8.5L8.5 4.5H18" stroke={secondary} strokeWidth="1" />
      </svg>
    </div>
  );
});
CampaignVoxFrame.displayName = 'CampaignVoxFrame';

/* ── 8A. SLOT MACHINE CHASSIS: Sacred Cathedral Cogitator Cabinet ──
 * Cast-brass gothic buttress corner plates, riveted bronze side ribs & crowned upper molding.
 * Adapts border accent cleanly for 666 strikes, Jackpot Aura, or Featured Deity.
 */
export const CogitatorCabinetFrame: React.FC<{
  accentHex?: string;
  hasDeityCrest?: boolean;
}> = React.memo(({ accentHex = '#D99B26', hasDeityCrest = false }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[5] select-none"
  >
    {/* Inner cast-brass molding border */}
    <div
      className="absolute inset-[5px] rounded-[12px] border opacity-35"
      style={{ borderColor: accentHex }}
    />

    {/* Top crowned cathedral ridge (hidden when Deity Crest sits centered on -top-4) */}
    {!hasDeityCrest && (
      <svg
        className="absolute -top-[4px] left-1/2 -translate-x-1/2 h-[14px] w-[164px]"
        viewBox="0 0 164 14"
        fill="none"
      >
        <path
          d="M2 7H46L56 2H108L118 7H162"
          stroke={accentHex}
          strokeWidth="1.6"
        />
        <path
          d="M52 7L60 3.5H104L112 7L104 11H60L52 7Z"
          fill="#1A120A"
          stroke={accentHex}
          strokeWidth="1.2"
        />
        <path d="M74 7L82 4L90 7L82 10L74 7Z" fill="#FDE68A" fillOpacity="0.9" />
        <circle cx="63" cy="7" r="1.4" fill={accentHex} />
        <circle cx="101" cy="7" r="1.4" fill={accentHex} />
      </svg>
    )}

    {/* Left & Right cast-bronze machine ribs */}
    <div
      className="absolute -left-[2px] top-[24%] bottom-[24%] w-[4px] rounded-r opacity-75"
      style={{
        background: `linear-gradient(180deg, transparent 0%, ${accentHex} 22%, #FEF08A 50%, ${accentHex} 78%, transparent 100%)`,
      }}
    />
    <div
      className="absolute -right-[2px] top-[24%] bottom-[24%] w-[4px] rounded-l opacity-75"
      style={{
        background: `linear-gradient(180deg, transparent 0%, ${accentHex} 22%, #FEF08A 50%, ${accentHex} 78%, transparent 100%)`,
      }}
    />

    {/* 4 Heavy Gothic Cast-Brass Corner Buttress Plates */}
    <svg className="absolute -top-[2px] -left-[2px] h-[34px] w-[34px]" viewBox="0 0 34 34" fill="none">
      <path d="M2 31V12C2 6 6 2 12 2H31" stroke={accentHex} strokeWidth="2.2" />
      <path d="M6 26V13.5C6 9 9 6 13.5 6H26" stroke="#FEF08A" strokeOpacity="0.45" strokeWidth="1.1" />
      <path d="M2 16L16 2" stroke={accentHex} strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="9.5" cy="9.5" r="2.2" fill="#2A1B0C" stroke="#FDE68A" strokeWidth="1.1" />
      <circle cx="9.5" cy="9.5" r="0.8" fill="#FEF08A" />
      <circle cx="21" cy="6" r="1.2" fill={accentHex} />
      <circle cx="6" cy="21" r="1.2" fill={accentHex} />
    </svg>
    <svg className="absolute -top-[2px] -right-[2px] h-[34px] w-[34px] -scale-x-100" viewBox="0 0 34 34" fill="none">
      <path d="M2 31V12C2 6 6 2 12 2H31" stroke={accentHex} strokeWidth="2.2" />
      <path d="M6 26V13.5C6 9 9 6 13.5 6H26" stroke="#FEF08A" strokeOpacity="0.45" strokeWidth="1.1" />
      <path d="M2 16L16 2" stroke={accentHex} strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="9.5" cy="9.5" r="2.2" fill="#2A1B0C" stroke="#FDE68A" strokeWidth="1.1" />
      <circle cx="9.5" cy="9.5" r="0.8" fill="#FEF08A" />
      <circle cx="21" cy="6" r="1.2" fill={accentHex} />
      <circle cx="6" cy="21" r="1.2" fill={accentHex} />
    </svg>
    <svg className="absolute -bottom-[2px] -left-[2px] h-[32px] w-[32px] -scale-y-100" viewBox="0 0 34 34" fill="none">
      <path d="M2 30V11C2 5.5 5.5 2 11 2H30" stroke={accentHex} strokeWidth="2" />
      <path d="M6 24V13C6 8.8 8.8 6 13 6H24" stroke="#FEF08A" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="9.5" cy="9.5" r="2" fill="#23160A" stroke={accentHex} strokeWidth="1.1" />
    </svg>
    <svg className="absolute -bottom-[2px] -right-[2px] h-[32px] w-[32px] -scale-x-100 -scale-y-100" viewBox="0 0 34 34" fill="none">
      <path d="M2 30V11C2 5.5 5.5 2 11 2H30" stroke={accentHex} strokeWidth="2" />
      <path d="M6 24V13C6 8.8 8.8 6 13 6H24" stroke="#FEF08A" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="9.5" cy="9.5" r="2" fill="#23160A" stroke={accentHex} strokeWidth="1.1" />
    </svg>
  </div>
));
CogitatorCabinetFrame.displayName = 'CogitatorCabinetFrame';

/* ── 8B. SLOT PAYOUT MARQUEE: Recessed Brass Telegraph Readout Housing ── */
export const MarqueeBezelFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
      <div
        className="absolute inset-x-0 top-0 h-[14px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,243,199,0.06) 0%, transparent 100%)',
        }}
      />
    </div>
    {/* Left & right machined rivets */}
    <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-300/65 shadow-[0_0_2px_#000]" />
    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-300/65 shadow-[0_0_2px_#000]" />
    <span className="absolute left-1.5 bottom-1.5 h-1.5 w-1.5 rounded-full bg-amber-500/50 shadow-[0_0_2px_#000]" />
    <span className="absolute right-1.5 bottom-1.5 h-1.5 w-1.5 rounded-full bg-amber-500/50 shadow-[0_0_2px_#000]" />
  </div>
));
MarqueeBezelFrame.displayName = 'MarqueeBezelFrame';

/* ── 8C. 3×5 REEL VIEWPORT: Machined Optical Cogitator Aperture ──
 * 4 bolted brass optical clamps + payline side-notch markers at rows 1/2/3.
 */
export const ReelViewportFrame: React.FC<{ crimson?: boolean }> = React.memo(({ crimson = false }) => {
  const stroke = crimson ? '#FB7185' : '#EAB308';
  const dim = crimson ? '#9F1239' : '#92400E';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] select-none"
    >
      {/* Left & Right horizontal payline registration notches (rows 1, 2, 3) */}
      {[17, 50, 83].map((pct) => (
        <React.Fragment key={pct}>
          <span
            className="absolute -left-[2px] -translate-y-1/2 h-[8px] w-[4px] rounded-r"
            style={{ top: `${pct}%`, backgroundColor: stroke, opacity: 0.72 }}
          />
          <span
            className="absolute -right-[2px] -translate-y-1/2 h-[8px] w-[4px] rounded-l"
            style={{ top: `${pct}%`, backgroundColor: stroke, opacity: 0.72 }}
          />
        </React.Fragment>
      ))}

      {/* 4 Machined Corner Optical Clamps */}
      <svg className="absolute -top-[2px] -left-[2px] h-[22px] w-[22px]" viewBox="0 0 22 22" fill="none">
        <path d="M1.5 18V7L7 1.5H18" stroke={stroke} strokeWidth="2" />
        <path d="M5 14V8.5L8.5 5H14" stroke={dim} strokeWidth="1" />
      </svg>
      <svg className="absolute -top-[2px] -right-[2px] h-[22px] w-[22px] -scale-x-100" viewBox="0 0 22 22" fill="none">
        <path d="M1.5 18V7L7 1.5H18" stroke={stroke} strokeWidth="2" />
        <path d="M5 14V8.5L8.5 5H14" stroke={dim} strokeWidth="1" />
      </svg>
      <svg className="absolute -bottom-[2px] -left-[2px] h-[22px] w-[22px] -scale-y-100" viewBox="0 0 22 22" fill="none">
        <path d="M1.5 18V7L7 1.5H18" stroke={stroke} strokeWidth="2" />
        <path d="M5 14V8.5L8.5 5H14" stroke={dim} strokeWidth="1" />
      </svg>
      <svg className="absolute -bottom-[2px] -right-[2px] h-[22px] w-[22px] -scale-x-100 -scale-y-100" viewBox="0 0 22 22" fill="none">
        <path d="M1.5 18V7L7 1.5H18" stroke={stroke} strokeWidth="2" />
        <path d="M5 14V8.5L8.5 5H14" stroke={dim} strokeWidth="1" />
      </svg>
    </div>
  );
});
ReelViewportFrame.displayName = 'ReelViewportFrame';

/* ── 8D. 3D SLOPED CONTROL DECK: Cast-Iron Forge Console Trim ── */
export const ControlDeckFrame: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[2] select-none"
  >
    <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
      {/* Machined brass top lip */}
      <div
        className="absolute inset-x-4 top-0 h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(217,119,6,0.75) 15%, rgba(254,240,138,0.85) 50%, rgba(217,119,6,0.75) 85%, transparent 100%)',
        }}
      />
      {/* Heavy bolted steel bottom bumper */}
      <div
        className="absolute inset-x-0 bottom-0 h-[3px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(120,53,15,0.6) 0%, rgba(148,163,184,0.45) 50%, rgba(120,53,15,0.6) 100%)',
        }}
      />
    </div>
    {/* Deck corner rivets */}
    <span className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400/75 ring-1 ring-black/80" />
    <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400/75 ring-1 ring-black/80" />
    <span className="absolute left-2 bottom-2 h-1.5 w-1.5 rounded-full bg-stone-400/65 ring-1 ring-black/80" />
    <span className="absolute right-2 bottom-2 h-1.5 w-1.5 rounded-full bg-stone-400/65 ring-1 ring-black/80" />
  </div>
));
ControlDeckFrame.displayName = 'ControlDeckFrame';
