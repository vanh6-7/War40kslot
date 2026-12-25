import { TraitId } from '../types/game';

export type CenterpieceKind =
  | 'aquila_salvo'      // Astra Militarum: artillery shock + rising lasgun tracer salvo
  | 'custodes_sun'      // Adeptus Custodes: spreading golden auramite wings + solar flare rays
  | 'necron_monolith'   // Necron: rotating ancient tri-ring glyph + horizontal Gauss scan beam
  | 'eldar_webway'      // Aeldari: braided violet-cyan Fate strands + rune eclipse
  | 'mechanicus_cog'    // Adeptus Mechanicus: interlocking giant brass Cog Mechanicus gears + steam sparks
  | 'rogue_vault'       // Rogue Trader: rotating golden compass rose + cascading warrant rays
  | 'khorne_cleave'     // Khorne: colossal crimson X-axis chainsword blood-slash + brass Khorne crest
  | 'chaos_rift'        // Chaos 666: tearing Immaterium Warp rift crack + 8-pointed Chaos Star
  | 'librarium_tome'    // Librarium: glowing azure psychic rune circle + jagged lightning arcs
  | 'biologis_helix'    // Biologis Magos: rising glowing double-helix gene strand + bio rings
  | 'raven_shadow'      // Raven Guard: dark shadow veil sweep + twin orange lightning-claw slashes
  | 'ultima_banner'     // Ultramarines: crisp cobalt/gold geometric laurel shield + marching chevrons
  | 'tithe_beams'       // Administratum Tithe: descending golden ledger light shafts + seal flash
  | 'inquisition_seal'  // Inquisition: stark emerald-gold =I= rosette stamp + red targeting sweep
  | 'sororitas_pillar'  // Adepta Sororitas: twin stained-glass rose-gold light pillars + fleur burst
  | 'tzeentch_eye'      // Tzeentch: swirling 9-ray iridescent Warp vortex + cosmic All-Seeing Eye
  | 'aegis_bastion'     // Imperial Fists: interlocking cyan-gold hexagonal bastion fortress wall
  | 'blood_wings'       // Blood Angels: crimson heartbeat double-pulse + soaring ruby-gold wings
  | 'scars_blitz'       // White Scars: razor-fast L-shaped Chogorian lightning blitz across viewport
  | 'salamander_forge'  // Salamanders: rising molten furnace flame-curtain + incandescent anvil ring
  | 'grey_knights_beam' // Grey Knights: blinding silver-gold daemon-banishing cross-beam exterminatus
  | 'black_legion_eye'  // Black Legion: burning eclipsing Eye of Horus + shattering ember ring
  | 'astronomican'      // Golden Throne: monumental sweeping Astronomican golden lighthouse rays
  | 'nurgle_miasma'     // Nurgle: expanding toxic trefoil ring + billowing chartreuse plague mist
  | 'slaanesh_sonic'    // Slaanesh: pulsing magenta-gold harmonic equalizer shockwaves + sonic arcs
  | 'ork_waaagh'        // Orks: jagged comic blast rays + crisscrossing Dakka bullet tracer barrage
  | 'tyranid_swarm'     // Tyranids: sweeping magenta-lime chitinous scythe arcs + organic spore web
  | 'knight_titan';     // Imperial Knights: orbital Titan drop beam + brass-gold 2x2 fortress frame + Ion Shield pulse

export interface TraitFxProfile {
  primary: string;
  secondary: string;
  glow: string;
  battleCry: string;
  centerpiece: CenterpieceKind;
  edgeStyle: 'radial' | 'vertical' | 'slash' | 'corner' | 'pulse';
}

export const TRAIT_FX_PROFILES: Record<TraitId, TraitFxProfile> = {
  orchard: {
    primary: '#22C55E',
    secondary: '#FDE047',
    glow: 'rgba(34, 197, 94, 0.34)',
    battleCry: 'Cadia Vẫn Đứng Vững!',
    centerpiece: 'aquila_salvo',
    edgeStyle: 'corner',
  },
  gilded: {
    primary: '#FACC15',
    secondary: '#FEF3C7',
    glow: 'rgba(250, 204, 21, 0.42)',
    battleCry: 'Vệ Quân Hoàng Kim Xuất Trận',
    centerpiece: 'custodes_sun',
    edgeStyle: 'radial',
  },
  geometer: {
    primary: '#38BDF8',
    secondary: '#10B981',
    glow: 'rgba(56, 189, 248, 0.36)',
    battleCry: 'Lăng Mộ Cổ Đại Thức Giấc',
    centerpiece: 'necron_monolith',
    edgeStyle: 'corner',
  },
  fortune: {
    primary: '#A855F7',
    secondary: '#67E8F9',
    glow: 'rgba(168, 85, 247, 0.36)',
    battleCry: 'Sợi Dây Định Mệnh Đã Định',
    centerpiece: 'eldar_webway',
    edgeStyle: 'radial',
  },
  clockwork: {
    primary: '#F97316',
    secondary: '#FBBF24',
    glow: 'rgba(249, 115, 22, 0.36)',
    battleCry: 'Tán Dương Omnissiah!',
    centerpiece: 'mechanicus_cog',
    edgeStyle: 'corner',
  },
  tycoon: {
    primary: '#14B8A6',
    secondary: '#FACC15',
    glow: 'rgba(20, 184, 166, 0.34)',
    battleCry: 'Sắc Lệnh Giao Thương Hoàng Đế',
    centerpiece: 'rogue_vault',
    edgeStyle: 'radial',
  },
  cursed: {
    primary: '#EF4444',
    secondary: '#F59E0B',
    glow: 'rgba(239, 68, 68, 0.44)',
    battleCry: 'Máu Cho Huyết Thần!',
    centerpiece: 'khorne_cleave',
    edgeStyle: 'slash',
  },
  hex666: {
    primary: '#F43F5E',
    secondary: '#A855F7',
    glow: 'rgba(244, 63, 94, 0.42)',
    battleCry: 'Khe Nứt Warp Mở Rộng',
    centerpiece: 'chaos_rift',
    edgeStyle: 'slash',
  },
  scholar: {
    primary: '#60A5FA',
    secondary: '#E0F2FE',
    glow: 'rgba(96, 165, 250, 0.38)',
    battleCry: 'Tri Thức Là Quyền Năng',
    centerpiece: 'librarium_tome',
    edgeStyle: 'radial',
  },
  alchemist: {
    primary: '#C084FC',
    secondary: '#2DD4BF',
    glow: 'rgba(192, 132, 252, 0.36)',
    battleCry: 'Nghi Thức Cải Tạo Gen Hoàn Tất',
    centerpiece: 'biologis_helix',
    edgeStyle: 'vertical',
  },
  ambush: {
    primary: '#FB923C',
    secondary: '#94A3B8',
    glow: 'rgba(251, 146, 60, 0.36)',
    battleCry: 'Từ Trong Bóng Tối — Kết Liễu',
    centerpiece: 'raven_shadow',
    edgeStyle: 'slash',
  },
  harmony: {
    primary: '#2DD4BF',
    secondary: '#FACC15',
    glow: 'rgba(45, 212, 191, 0.38)',
    battleCry: 'Can Đảm Và Danh Dự!',
    centerpiece: 'ultima_banner',
    edgeStyle: 'radial',
  },
  tribute: {
    primary: '#FACC15',
    secondary: '#D97706',
    glow: 'rgba(250, 204, 21, 0.36)',
    battleCry: 'Cống Phẩm Đã Được Ấn Chứng',
    centerpiece: 'tithe_beams',
    edgeStyle: 'vertical',
  },
  contraband: {
    primary: '#34D399',
    secondary: '#EF4444',
    glow: 'rgba(52, 211, 153, 0.34)',
    battleCry: 'Vô Tội Không Chứng Minh Gì',
    centerpiece: 'inquisition_seal',
    edgeStyle: 'corner',
  },
  blessed: {
    primary: '#F472B6',
    secondary: '#FEF08A',
    glow: 'rgba(244, 114, 182, 0.4)',
    battleCry: 'Ngọn Lửa Đức Tin Bất Diệt',
    centerpiece: 'sororitas_pillar',
    edgeStyle: 'vertical',
  },
  doomsday_dice: {
    primary: '#818CF8',
    secondary: '#E879F9',
    glow: 'rgba(129, 140, 248, 0.4)',
    battleCry: 'Chín Con Số Đổi Thay Vận Mệnh',
    centerpiece: 'tzeentch_eye',
    edgeStyle: 'pulse',
  },
  aegis: {
    primary: '#06B6D4',
    secondary: '#FACC15',
    glow: 'rgba(6, 182, 212, 0.38)',
    battleCry: 'Bất Khả Xâm Phạm!',
    centerpiece: 'aegis_bastion',
    edgeStyle: 'corner',
  },
  bloodfury: {
    primary: '#E11D48',
    secondary: '#FDA4AF',
    glow: 'rgba(225, 29, 72, 0.44)',
    battleCry: 'Vì Sanguinius Và Đất Mẹ Baal!',
    centerpiece: 'blood_wings',
    edgeStyle: 'pulse',
  },
  four_horsemen: {
    primary: '#E2E8F0',
    secondary: '#EF4444',
    glow: 'rgba(226, 232, 240, 0.38)',
    battleCry: 'Nhanh Như Sấm Chớp Thảo Nguyên!',
    centerpiece: 'scars_blitz',
    edgeStyle: 'slash',
  },
  beast_tamer: {
    primary: '#A3E635',
    secondary: '#F97316',
    glow: 'rgba(163, 230, 53, 0.38)',
    battleCry: 'Lửa Lò Nocturne Bùng Cháy!',
    centerpiece: 'salamander_forge',
    edgeStyle: 'vertical',
  },
  exorcist: {
    primary: '#FEF08A',
    secondary: '#E0F2FE',
    glow: 'rgba(254, 240, 138, 0.46)',
    battleCry: 'Thanh Tẩy Bóng Tối — Ordo Malleus',
    centerpiece: 'grey_knights_beam',
    edgeStyle: 'vertical',
  },
  archfiend: {
    primary: '#FB7185',
    secondary: '#F59E0B',
    glow: 'rgba(251, 113, 133, 0.48)',
    battleCry: 'Để Thiên Hà Bốc Cháy!',
    centerpiece: 'black_legion_eye',
    edgeStyle: 'pulse',
  },
  sovereign: {
    primary: '#FBBF24',
    secondary: '#FFFBEB',
    glow: 'rgba(251, 191, 36, 0.5)',
    battleCry: 'Ánh Sáng Ngai Vàng Soi Rọi',
    centerpiece: 'astronomican',
    edgeStyle: 'radial',
  },
  nurgle: {
    primary: '#84CC16',
    secondary: '#365314',
    glow: 'rgba(132, 204, 22, 0.38)',
    battleCry: 'Ân Sủng Bảy Tầng Của Nurgle',
    centerpiece: 'nurgle_miasma',
    edgeStyle: 'pulse',
  },
  slaanesh: {
    primary: '#EC4899',
    secondary: '#FACC15',
    glow: 'rgba(236, 72, 153, 0.42)',
    battleCry: 'Khúc Ca Hoàn Mỹ Sáu Cung Bậc',
    centerpiece: 'slaanesh_sonic',
    edgeStyle: 'pulse',
  },
  orks: {
    primary: '#65A30D',
    secondary: '#FACC15',
    glow: 'rgba(132, 204, 22, 0.44)',
    battleCry: 'WAAAGH!!! DAKKA! DAKKA! DAKKA!',
    centerpiece: 'ork_waaagh',
    edgeStyle: 'slash',
  },
  tyranids: {
    primary: '#C026D3',
    secondary: '#A3E635',
    glow: 'rgba(192, 38, 211, 0.42)',
    battleCry: 'Bầy Đàn Nuốt Chửng Tinh Cầu',
    centerpiece: 'tyranid_swarm',
    edgeStyle: 'slash',
  },
  knights: {
    primary: '#F59E0B',
    secondary: '#38BDF8',
    glow: 'rgba(245, 158, 11, 0.46)',
    battleCry: 'Kỵ Sĩ Đế Chế — Còi Chiến Titan!',
    centerpiece: 'knight_titan',
    edgeStyle: 'vertical',
  },
  deathwatch: {
    primary: '#CBD5E1',
    secondary: '#EF4444',
    glow: 'rgba(203, 213, 225, 0.44)',
    battleCry: 'Biệt Đội Tử Vệ — Thánh Lệnh Thanh Trừng!',
    centerpiece: 'inquisition_seal',
    edgeStyle: 'corner',
  },
};
