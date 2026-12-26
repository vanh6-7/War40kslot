import { AugmentTier, BossDef, DeadlineConfig, LevelConfig } from '../types/game';

/**
 * Hardcore Level 1..17 Progression Curve:
 * - Total XP needed Lv.1 -> Lv.17 = 2,408 XP (~479 passive XP across D1..D52 + bought XP)
 * - Target pacing (sensible shopping + >=2x 7-spin rounds/CD):
 *   Level 9 at ~CD 20 (unlocks Legendary charms), Level 14 at ~CD 35, Level 17 MAX at ~CD 45.
 * - Per-deadline XP surge pricing prevents single-deadline snowball level leaps.
 * - Max odds at Level 17: 35% Epic, 15% Legendary (18 base charm slots).
 */
export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, slots: 2, xpToNext: 20, xpBuyCost: 14, odds: { common: 76, uncommon: 24, rare: 0, epic: 0, legendary: 0 } },
  { level: 2, slots: 3, xpToNext: 44, xpBuyCost: 48, odds: { common: 58, uncommon: 32, rare: 10, epic: 0, legendary: 0 } },
  { level: 3, slots: 4, xpToNext: 70, xpBuyCost: 160, odds: { common: 42, uncommon: 36, rare: 22, epic: 0, legendary: 0 } },
  { level: 4, slots: 5, xpToNext: 98, xpBuyCost: 520, odds: { common: 34, uncommon: 33, rare: 33, epic: 0, legendary: 0 } },
  { level: 5, slots: 6, xpToNext: 116, xpBuyCost: 1850, odds: { common: 33, uncommon: 33, rare: 32, epic: 2, legendary: 0 } },
  { level: 6, slots: 7, xpToNext: 130, xpBuyCost: 6600, odds: { common: 32, uncommon: 32, rare: 31, epic: 5, legendary: 0 } },
  { level: 7, slots: 8, xpToNext: 146, xpBuyCost: 22000, odds: { common: 31, uncommon: 31, rare: 30, epic: 8, legendary: 0 } },
  { level: 8, slots: 9, xpToNext: 160, xpBuyCost: 68000, odds: { common: 30, uncommon: 30, rare: 29, epic: 11, legendary: 0 } },
  { level: 9, slots: 10, xpToNext: 176, xpBuyCost: 170000, odds: { common: 29, uncommon: 28, rare: 29, epic: 13, legendary: 1 } },
  { level: 10, slots: 11, xpToNext: 184, xpBuyCost: 400000, odds: { common: 27, uncommon: 27, rare: 28, epic: 16, legendary: 2 } },
  { level: 11, slots: 12, xpToNext: 192, xpBuyCost: 950000, odds: { common: 26, uncommon: 25, rare: 27, epic: 19, legendary: 3 } },
  { level: 12, slots: 13, xpToNext: 196, xpBuyCost: 2050000, odds: { common: 24, uncommon: 24, rare: 26, epic: 22, legendary: 4 } },
  { level: 13, slots: 14, xpToNext: 204, xpBuyCost: 4000000, odds: { common: 23, uncommon: 22, rare: 25, epic: 24, legendary: 6 } },
  { level: 14, slots: 15, xpToNext: 216, xpBuyCost: 7500000, odds: { common: 21, uncommon: 21, rare: 23, epic: 27, legendary: 8 } },
  { level: 15, slots: 16, xpToNext: 224, xpBuyCost: 14500000, odds: { common: 20, uncommon: 20, rare: 20, epic: 30, legendary: 10 } },
  { level: 16, slots: 17, xpToNext: 232, xpBuyCost: 28000000, odds: { common: 18, uncommon: 18, rare: 19, epic: 33, legendary: 12 } },
  { level: 17, slots: 18, xpToNext: 0, xpBuyCost: 0, odds: { common: 17, uncommon: 17, rare: 16, epic: 35, legendary: 15 } },
];
export const MAX_LEVEL = LEVEL_CONFIGS.length;

/**
 * Per-Deadline XP Surge Pricing ("Thuế Tăng Tốc Quân Hàm"):
 * Keeps normal sensible leveling smooth while forbidding extreme single-deadline level leaps.
 */
export function getXpSurgeFreeClicks(level: number): number {
  if (level <= 4) return 4;
  if (level <= 8) return 6;
  if (level <= 13) return 8;
  return 9;
}

export function getXpSurgeMultiplier(xpBuysInDeadline: number, level: number): number {
  const freeClicks = getXpSurgeFreeClicks(level);
  if (xpBuysInDeadline < freeClicks) return 1;
  const excess = xpBuysInDeadline - freeClicks;
  return Math.min(100_000_000, Math.pow(2.5, excess));
}

export function getEffectiveXpBuyCost(
  level: number,
  xpCostDiscount: number,
  xpBuysInDeadline: number = 0
): number {
  const cfg = getLevelConfig(level);
  if (cfg.xpBuyCost <= 0) return 0;
  const baseAfterDiscount = cfg.xpBuyCost * (1 - xpCostDiscount);
  const surge = getXpSurgeMultiplier(xpBuysInDeadline, level);
  return Math.max(1, Math.round(baseAfterDiscount * surge));
}

export const BOSS_LIST: BossDef[] = [
  // ACT I: CHIẾN TUYẾN CADIA (Trùm 1-6 · Chiến Dịch 3-8)
  {
    index: 1,
    id: 'boss_01_tax_warden',
    name: 'Thủ Lĩnh Cướp Bóc Drukhari',
    title: 'Trùm 1/50 · Chiến Dịch 3',
    deadline: 3,
    modifierType: 'tax',
    modifierPower: 0.15,
    mechanicSummary: 'Cướp bóc 15% chiến lợi phẩm mọi lượt quay trong chiến dịch này.',
    rewardTickets: 1,
    rewardXp: 2,
    accentHex: '#F59E0B',
  },
  {
    index: 2,
    id: 'boss_02_rust_locksmith',
    name: 'Bạo Chúa Sắt Iron Warriors',
    title: 'Trùm 2/50 · Chiến Dịch 4',
    deadline: 4,
    modifierType: 'lock_cells',
    modifierPower: 1,
    mechanicSummary: 'Mỗi lượt khóa ngẫu nhiên 1 ô bằng Xiềng Sắt không thể ghép đội hình.',
    rewardTickets: 1,
    rewardXp: 2,
    accentHex: '#94A3B8',
  },
  {
    index: 3,
    id: 'boss_03_blight_orchardist',
    name: 'Dịch Hạch Quân Nurgle',
    title: 'Trùm 3/50 · Chiến Dịch 5',
    deadline: 5,
    modifierType: 'fruit_nerf',
    modifierPower: 0.3,
    mechanicSummary: 'Làm mục nát giảm 30% giá trị cơ bản của Đạn Bolter, Ấn Thanh Tẩy và Bánh Răng Cơ Giáo.',
    rewardTickets: 1,
    rewardXp: 2,
    accentHex: '#84CC16',
  },
  {
    index: 4,
    id: 'boss_04_luck_leech',
    name: 'Ký Sinh Genestealer Patriach',
    title: 'Trùm 4/50 · Chiến Dịch 6',
    deadline: 6,
    modifierType: 'luck_drain',
    modifierPower: 14,
    mechanicSummary: 'Áp chế tâm linh, hút mất 14 điểm Phúc Đức trong suốt chiến dịch.',
    rewardTickets: 1,
    rewardXp: 3,
    accentHex: '#22C55E',
  },
  {
    index: 5,
    id: 'boss_05_drought_broker',
    name: 'Tướng Cướp Ork Freebooterz',
    title: 'Trùm 5/50 · Chiến Dịch 7',
    deadline: 7,
    modifierType: 'interest_freeze',
    modifierPower: 1,
    mechanicSummary: 'Phong tỏa tuyến tiếp vận, đóng băng hoàn toàn tiền lãi cuối đợt trong chiến dịch này.',
    rewardTickets: 2,
    rewardXp: 3,
    accentHex: '#14B8A6',
  },
  {
    index: 6,
    id: 'boss_06_iron_locksmith',
    name: 'Pháo Thủ Pháo Đài Perturabo',
    title: 'Trùm 6/50 · Chiến Dịch 8',
    deadline: 8,
    modifierType: 'lock_cells',
    modifierPower: 2,
    mechanicSummary: 'Khóa ngẫu nhiên 2 ô thành Ô Xiềng Sắt ở mỗi lượt quay.',
    rewardTickets: 2,
    rewardXp: 3,
    accentHex: '#CBD5E1',
  },

  // ACT II: PHÁO ĐÀI SẮT ARMAGEDDON (Trùm 7-12 · Chiến Dịch 9-14)
  {
    index: 7,
    id: 'boss_07_pattern_devourer',
    name: 'Bạo Long Tyranid Carnifex',
    title: 'Trùm 7/50 · Chiến Dịch 9',
    deadline: 9,
    modifierType: 'disable_basic_patterns',
    modifierPower: 1,
    mechanicSummary: 'Càn quét Tuyến Ngang-3 và Cột Dọc-3. Chỉ tính thưởng từ Mũi Chéo-3 và đội hình lớn hơn.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#A855F7',
  },
  {
    index: 8,
    id: 'boss_08_six_whisperer',
    name: 'Tà Giáo Sĩ Word Bearers',
    title: 'Trùm 8/50 · Chiến Dịch 10',
    deadline: 10,
    modifierType: 'six_surge',
    modifierPower: 3.0,
    mechanicSummary: 'Mở khóa Ngôi Sao Hỗn Mang (gốc 1.0% từ Chiến Dịch 10) và tăng thêm +3.0% tại 3 ô giữa.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#F43F5E',
  },
  {
    index: 9,
    id: 'boss_09_gilded_auditor',
    name: 'Trazyn Kẻ Sưu Tầm',
    title: 'Trùm 9/50 · Chiến Dịch 11',
    deadline: 11,
    modifierType: 'treasure_nerf',
    modifierPower: 0.3,
    mechanicSummary: 'Niêm phong Thánh Vật, giảm 30% giá trị cơ bản của Sọ Cơ Giới, Lõi Plasma, Hòm Thánh và Aquila.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#EAB308',
  },
  {
    index: 10,
    id: 'boss_10_wire_cutter',
    name: 'Đặc Công Alpha Legion',
    title: 'Trùm 10/50 · Chiến Dịch 12',
    deadline: 12,
    modifierType: 'red_button_seal',
    modifierPower: 1,
    mechanicSummary: 'Phá hoại mạch điều khiển — phong ấn hoàn toàn Nút Khai Hỏa trong chiến dịch này.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#EF4444',
  },
  {
    index: 11,
    id: 'boss_11_column_jailer',
    name: 'Chiến Giáp Chaos Dreadnought',
    title: 'Trùm 11/50 · Chiến Dịch 13',
    deadline: 13,
    modifierType: 'col_lock',
    modifierPower: 2,
    mechanicSummary: 'Khóa cứng ô trên & dưới của cột giữa (hàng 1 & 3, cột 3) mỗi lượt quay.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#64748B',
  },
  {
    index: 12,
    id: 'boss_12_crimson_collector',
    name: 'Hải Tặc Đỏ Huron Blackheart',
    title: 'Trùm 12/50 · Chiến Dịch 14',
    deadline: 14,
    modifierType: 'tax',
    modifierPower: 0.22,
    mechanicSummary: 'Cướp thẳng 22% thuế chiến lợi phẩm trên mọi lượt quay.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#DC2626',
  },

  // ACT III: HẦM MỘ NECRON (Trùm 13-18 · Chiến Dịch 15-20)
  {
    index: 13,
    id: 'boss_13_six_herald',
    name: 'Sứ Giả Hỗn Mang Erebus',
    title: 'Trùm 13/50 · Chiến Dịch 15',
    deadline: 15,
    modifierType: 'six_surge',
    modifierPower: 4.5,
    mechanicSummary: 'Triệu hồi vết nứt Warp: tăng mạnh +4.5% tỉ lệ Ngôi Sao Hỗn Mang tại 3 ô giữa mỗi lượt quay.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#E11D48',
  },
  {
    index: 14,
    id: 'boss_14_symbol_suppressor',
    name: 'Thần C’tan Mảnh Vỡ Void Dragon',
    title: 'Trùm 14/50 · Chiến Dịch 16',
    deadline: 16,
    modifierType: 'symbol_mult_nerf',
    modifierPower: 0.25,
    mechanicSummary: 'Nhiễu loạn máy móc, cắt giảm 25% tổng Hệ số Ký hiệu trong chiến dịch này.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#F97316',
  },
  {
    index: 15,
    id: 'boss_15_shackle_master',
    name: 'Quái Nhân Haemonculus Covens',
    title: 'Trùm 15/50 · Chiến Dịch 17',
    deadline: 17,
    modifierType: 'lock_cells',
    modifierPower: 3,
    mechanicSummary: 'Giam cầm ngẫu nhiên tới 3 ô trên bảng 3×5 mỗi lượt quay.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#94A3B8',
  },
  {
    index: 16,
    id: 'boss_16_geometry_censor',
    name: 'Pháp Sư Thời Không Orikan',
    title: 'Trùm 16/50 · Chiến Dịch 18',
    deadline: 18,
    modifierType: 'pattern_mult_cap',
    modifierPower: 0.28,
    mechanicSummary: 'Bóp méo chiến trường, giảm 28% tổng Hệ số Đội hình trong suốt chiến dịch.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#38BDF8',
  },
  {
    index: 17,
    id: 'boss_17_edge_warden',
    name: 'Pháo Đài Đen Blackstone',
    title: 'Trùm 17/50 · Chiến Dịch 19',
    deadline: 19,
    modifierType: 'row_lock',
    modifierPower: 2,
    mechanicSummary: 'Khóa 2 góc đối diện của bảng 3×5 ở mỗi lượt quay (phá Pháo Đài Khung & EXTERMINATUS).',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#818CF8',
  },
  {
    index: 18,
    id: 'boss_18_hex_taxman',
    name: 'Đại Pháp Sư Ahriman',
    title: 'Trùm 18/50 · Chiến Dịch 20',
    deadline: 20,
    modifierType: 'six_tax_combo',
    modifierPower: 1,
    mechanicSummary: 'Vừa tăng +3.5% tỉ lệ Ngôi Sao Hỗn Mang, vừa thu thêm 16% thuế mỗi lượt quay.',
    rewardTickets: 3,
    rewardXp: 6,
    accentHex: '#F43F5E',
  },

  // ACT IV: TẾ ĐÀN MẮT KINH HOÀNG (Trùm 19-24 · Chiến Dịch 21-26)
  {
    index: 19,
    id: 'boss_19_void_eater',
    name: 'Bạo Chúa Tổ Ong Hive Tyrant',
    title: 'Trùm 19/50 · Chiến Dịch 21',
    deadline: 21,
    modifierType: 'disable_basic_patterns',
    modifierPower: 2,
    mechanicSummary: 'Vô hiệu hóa Ngang-3, Dọc-3 và Chéo-3. Chỉ tính thưởng đội hình từ 4 ô trở lên.',
    rewardTickets: 3,
    rewardXp: 6,
    accentHex: '#C084FC',
  },
  {
    index: 20,
    id: 'boss_20_eclipse_leech',
    name: 'Bóng Đêm Trong Warp',
    title: 'Trùm 20/50 · Chiến Dịch 22',
    deadline: 22,
    modifierType: 'luck_drain',
    modifierPower: 28,
    mechanicSummary: 'Cắt đứt tín hiệu Astronomican, hút mất 28 điểm Phúc Đức suốt chiến dịch.',
    rewardTickets: 3,
    rewardXp: 6,
    accentHex: '#6366F1',
  },
  {
    index: 21,
    id: 'boss_21_rot_harvest',
    name: 'Typhus Sứ Giả Dịch Hạch',
    title: 'Trùm 21/50 · Chiến Dịch 23',
    deadline: 23,
    modifierType: 'fruit_nerf',
    modifierPower: 0.2,
    mechanicSummary: 'Giảm 20% giá trị toàn bộ ký hiệu Quân Nhu trong chiến dịch này.',
    rewardTickets: 4,
    rewardXp: 6,
    accentHex: '#4ADE80',
  },
  {
    index: 22,
    id: 'boss_22_vault_embezzler',
    name: 'Lucius Kẻ Bất Diệt',
    title: 'Trùm 22/50 · Chiến Dịch 24',
    deadline: 24,
    modifierType: 'treasure_nerf',
    modifierPower: 0.25,
    mechanicSummary: 'Giảm 25% giá trị của Sọ Cơ Giới, Lõi Plasma, Hòm Thánh và Aquila.',
    rewardTickets: 4,
    rewardXp: 6,
    accentHex: '#FBBF24',
  },
  {
    index: 23,
    id: 'boss_23_infernal_caller',
    name: 'Quỷ Vương Bloodthirster Ka’Bandha',
    title: 'Trùm 23/50 · Chiến Dịch 25',
    deadline: 25,
    modifierType: 'six_surge',
    modifierPower: 7.0,
    mechanicSummary: 'Bão Hỗn Mang: Tăng tới +7.0% tỉ lệ xuất hiện Ngôi Sao Hỗn Mang tại 3 ô giữa.',
    rewardTickets: 4,
    rewardXp: 7,
    accentHex: '#E11D48',
  },
  {
    index: 24,
    id: 'boss_24_clock_breaker',
    name: 'Ác Thần Cơ Giới Vashtorr',
    title: 'Trùm 24/50 · Chiến Dịch 26',
    deadline: 26,
    modifierType: 'red_button_seal',
    modifierPower: 2,
    mechanicSummary: 'Phong ấn Nút Khai Hỏa và đóng băng tiền lãi cuối đợt suốt chiến dịch.',
    rewardTickets: 4,
    rewardXp: 7,
    accentHex: '#FB923C',
  },

  // ACT V: VÒNG VÂY TERRA (Trùm 25-30 · Chiến Dịch 27-32)
  {
    index: 25,
    id: 'boss_25_tyrant_collector',
    name: 'Khârn Kẻ Phản Bội',
    title: 'Trùm 25/50 · Chiến Dịch 27',
    deadline: 27,
    modifierType: 'tax',
    modifierPower: 0.3,
    mechanicSummary: 'Đánh Huyết Thuế tàn khốc 30% tổng chiến lợi phẩm mỗi lượt quay.',
    rewardTickets: 4,
    rewardXp: 7,
    accentHex: '#EF4444',
  },
  {
    index: 26,
    id: 'boss_26_iron_fortress',
    name: 'Nguyên Thể Phản Đồ Perturabo',
    title: 'Trùm 26/50 · Chiến Dịch 28',
    deadline: 28,
    modifierType: 'lock_cells',
    modifierPower: 4,
    mechanicSummary: 'Khóa cứng cả 4 góc của bảng 3×5 ở mỗi lượt quay (phong ấn Pháo Đài Khung & EXTERMINATUS).',
    rewardTickets: 4,
    rewardXp: 8,
    accentHex: '#CBD5E1',
  },
  {
    index: 27,
    id: 'boss_27_null_architect',
    name: 'Chúa Tể Chim Quỷ Kairos Fateweaver',
    title: 'Trùm 27/50 · Chiến Dịch 29',
    deadline: 29,
    modifierType: 'pattern_mult_cap',
    modifierPower: 0.36,
    mechanicSummary: 'Cắt giảm 36% tổng Hệ số Đội hình của toàn bộ binh đoàn.',
    rewardTickets: 4,
    rewardXp: 8,
    accentHex: '#38BDF8',
  },
  {
    index: 28,
    id: 'boss_28_symbol_executioner',
    name: 'Lord Invocatus',
    title: 'Trùm 28/50 · Chiến Dịch 30',
    deadline: 30,
    modifierType: 'symbol_mult_nerf',
    modifierPower: 0.35,
    mechanicSummary: 'Cắt giảm 35% tổng Hệ số Ký hiệu của toàn bộ binh đoàn.',
    rewardTickets: 5,
    rewardXp: 8,
    accentHex: '#F97316',
  },
  {
    index: 29,
    id: 'boss_29_archon_of_six',
    name: 'Hoàng Tử Quỷ Be’lakor',
    title: 'Trùm 29/50 · Chiến Dịch 31',
    deadline: 31,
    modifierType: 'six_tax_combo',
    modifierPower: 2,
    mechanicSummary: 'Ác mộng Bóng Tối đầu tiên: +8.5% tỉ lệ Ngôi Sao Hỗn Mang & thu 22% thuế mỗi lượt quay.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#F43F5E',
  },
  {
    index: 30,
    id: 'boss_30_clover_sovereign',
    name: 'Chiến Vương Ork Ghazghkull Thraka',
    title: 'Trùm 30/50 · Chiến Dịch 32',
    deadline: 32,
    modifierType: 'rotating_sovereign',
    modifierPower: 1,
    mechanicSummary:
      'Đại Chiến WAAAGH!: Đợt 1 khóa 2 ô và +5% Ngôi Sao Hỗn Mang · Đợt 2 giảm 25% Hệ số Ký hiệu và vô hiệu Ngang-3/Dọc-3 · Đợt 3 thu 25% thuế nhưng nhân 1.5× mọi đội hình từ 4 ô trở lên.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#DC2626',
  },

  // ACT VI: LÒ RÈN HẮC ÁM (Trùm 31-37 · Chiến Dịch 33-39)
  {
    index: 31,
    id: 'boss_31_golden_scales',
    name: 'Chúa Tể Eidolon',
    title: 'Trùm 31/50 · Chiến Dịch 33',
    deadline: 33,
    modifierType: 'golden_gambit',
    modifierPower: 1,
    mechanicSummary:
      'Thử Thách Hoàn Mỹ: Đội hình 3 ô giảm 35% thưởng, nhưng mọi Đội hình ≥ 4 ô & Đại Trận Pháp tăng thêm +35%.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#F59E0B',
  },
  {
    index: 32,
    id: 'boss_32_silver_dice_lord',
    name: 'Kẻ Thay Hình Changeling',
    title: 'Trùm 32/50 · Chiến Dịch 34',
    deadline: 34,
    modifierType: 'dice_chaos',
    modifierPower: 1,
    mechanicSummary:
      'Mỗi lượt tung Xúc Xắc Hỗn Mang (1–6): ra 1–2 giảm 15% thưởng, 3–4 bình thường, ra 5–6 thưởng bùng nổ ×1.35.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#A855F7',
  },
  {
    index: 33,
    id: 'boss_33_chain_weaver',
    name: 'Titan Phản Đồ Warlord Dies Irae',
    title: 'Trùm 33/50 · Chiến Dịch 35',
    deadline: 35,
    modifierType: 'moving_chains',
    modifierPower: 1,
    mechanicSummary:
      'Pháo kích luân phiên: Đợt 1 khóa Cột 1 · Đợt 2 khóa Cột 5 · Đợt 3 khóa 2 ô đầu-cuối Cột giữa.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#94A3B8',
  },
  {
    index: 34,
    id: 'boss_34_orchard_mirror',
    name: 'Đại Quỷ Rotigus',
    title: 'Trùm 34/50 · Chiến Dịch 36',
    deadline: 36,
    modifierType: 'mirror_tax',
    modifierPower: 1,
    mechanicSummary:
      'Dịch Khí Lệch Cân: Ký hiệu Quân Nhu giảm 18% giá trị, nhưng toàn bộ Thánh Vật tăng +25% giá trị.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#10B981',
  },
  {
    index: 35,
    id: 'boss_35_lemon_mirage',
    name: 'Tư Lệnh T’au Farsight',
    title: 'Trùm 35/50 · Chiến Dịch 37',
    deadline: 37,
    modifierType: 'phantom_reel',
    modifierPower: 1,
    mechanicSummary:
      'Mưa hỏa lực: trộn thêm +25 trọng số Đạn Bolter, nhưng mỗi lượt trúng đội hình Đạn Bolter thưởng thêm +30% tổng Throne.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#FACC15',
  },
  {
    index: 36,
    id: 'boss_36_hex_bounty_hunter',
    name: 'Kẻ Săn Sọ Skulltaker',
    title: 'Trùm 36/50 · Chiến Dịch 38',
    deadline: 38,
    modifierType: 'crimson_bounty',
    modifierPower: 1,
    mechanicSummary:
      'Tăng +4.0% tỉ lệ Ngôi Sao Hỗn Mang, nhưng mỗi Ngôi Sao lẻ hoặc bị thanh tẩy sẽ thưởng thêm +25% chiến lợi phẩm lượt đó.',
    rewardTickets: 5,
    rewardXp: 10,
    accentHex: '#FB7185',
  },
  {
    index: 37,
    id: 'boss_37_pulse_automaton',
    name: 'Quái Thú Cơ Giới Maulerfiend',
    title: 'Trùm 37/50 · Chiến Dịch 39',
    deadline: 39,
    modifierType: 'overload_pulse',
    modifierPower: 1,
    mechanicSummary:
      'Xung nhịp 3 Đợt: Đợt 1 giảm 15% Hệ số Ký hiệu · Đợt 2 tặng +12 Phúc Đức · Đợt 3 tăng +40% Hệ số Đội hình nhưng thu 15% thuế.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#06B6D4',
  },

  // ACT VII: VẾT NỨT CICATRIX MALEDICTUM (Trùm 38-44 · Chiến Dịch 40-46)
  {
    index: 38,
    id: 'boss_38_treasure_mirror',
    name: 'Imotekh Chúa Tể Bão Tố',
    title: 'Trùm 38/50 · Chiến Dịch 40',
    deadline: 40,
    modifierType: 'mirror_tax',
    modifierPower: 2,
    mechanicSummary:
      'Bão Điện Nghịch Đảo: Ký hiệu Thánh Vật giảm 18% giá trị, nhưng toàn bộ Quân Nhu tăng +25% giá trị gốc.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#EAB308',
  },
  {
    index: 39,
    id: 'boss_39_phantom_pillars',
    name: 'Tháp Đen Necron Obelisk',
    title: 'Trùm 39/50 · Chiến Dịch 41',
    deadline: 41,
    modifierType: 'moving_chains',
    modifierPower: 2,
    mechanicSummary:
      'Trường trọng lực dịch chuyển: Đợt 1 khóa Cột 2 · Đợt 2 khóa Cột 4 · Đợt 3 khóa 2 góc đối diện.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#818CF8',
  },
  {
    index: 40,
    id: 'boss_40_velvet_croupier',
    name: 'Shalaxi Helbane Slaanesh',
    title: 'Trùm 40/50 · Chiến Dịch 42',
    deadline: 42,
    modifierType: 'dice_chaos',
    modifierPower: 2,
    mechanicSummary:
      'Ván cược Cám Dỗ mỗi lượt: Xúc Xắc ra 1–2 giảm 20% thưởng, 3–4 bình thường, ra 5–6 thưởng cực đại ×1.50.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#EC4899',
  },
  {
    index: 41,
    id: 'boss_41_sacred_balancer',
    name: 'Chúa Tể Lửa Skarbrand',
    title: 'Trùm 41/50 · Chiến Dịch 43',
    deadline: 43,
    modifierType: 'golden_gambit',
    modifierPower: 2,
    mechanicSummary:
      'Khế Ước Đại Trận: Đội hình 3 ô giảm 40% thưởng, nhưng mọi Đội hình ≥ 4 ô, Đại Trận Pháp & EXTERMINATUS tăng mạnh +45%.',
    rewardTickets: 6,
    rewardXp: 11,
    accentHex: '#38BDF8',
  },
  {
    index: 42,
    id: 'boss_42_scarlet_cantor',
    name: 'Nguyên Thể Lorgar Aurelian',
    title: 'Trùm 42/50 · Chiến Dịch 44',
    deadline: 44,
    modifierType: 'crimson_bounty',
    modifierPower: 2,
    mechanicSummary:
      'Tăng +5.5% tỉ lệ Ngôi Sao Hỗn Mang tại 3 ô giữa, nhưng mỗi Ngôi Sao lẻ hoặc bị thanh tẩy sẽ thưởng thêm +35% tổng Throne lượt quay.',
    rewardTickets: 6,
    rewardXp: 11,
    accentHex: '#F43F5E',
  },
  {
    index: 43,
    id: 'boss_43_chrono_resonator',
    name: 'C’tan Nightbringer Tử Thần',
    title: 'Trùm 43/50 · Chiến Dịch 45',
    deadline: 45,
    modifierType: 'overload_pulse',
    modifierPower: 2,
    mechanicSummary:
      'Lưỡi hái 3 Đợt: Đợt 1 giảm 20% Hệ số Đội hình · Đợt 2 tặng +16 Phúc Đức · Đợt 3 tăng +50% Hệ số Ký hiệu nhưng thu 18% thuế.',
    rewardTickets: 6,
    rewardXp: 11,
    accentHex: '#2DD4BF',
  },
  {
    index: 44,
    id: 'boss_44_cherry_alchemist',
    name: 'Hạm Đội Quái Vật Hive Fleet Leviathan',
    title: 'Trùm 44/50 · Chiến Dịch 46',
    deadline: 46,
    modifierType: 'phantom_reel',
    modifierPower: 2,
    mechanicSummary:
      'Trộn thêm +30 trọng số Ấn Thanh Tẩy vào trục quay, nhưng mỗi lượt trúng đội hình Ấn Thanh Tẩy thưởng thêm +40% tổng Throne.',
    rewardTickets: 7,
    rewardXp: 11,
    accentHex: '#FB7185',
  },

  // ACT VIII: TRÁI TIM WARP (Trùm 45-50 · Chiến Dịch 47-52)
  {
    index: 45,
    id: 'boss_45_obsidian_inquisitor',
    name: 'Kẻ Thôn Tính Hành Tinh World Eater',
    title: 'Trùm 45/50 · Chiến Dịch 47',
    deadline: 47,
    modifierType: 'tax',
    modifierPower: 0.28,
    mechanicSummary:
      'Đánh Huyết Thuế thẳng 28% mọi lượt quay nhưng không khóa ô nào — thử thách thuần sức mạnh binh đoàn.',
    rewardTickets: 7,
    rewardXp: 12,
    accentHex: '#EF4444',
  },
  {
    index: 46,
    id: 'boss_46_iron_cross_warden',
    name: 'Titan Hoàng Đế Bị Tha Hóa Imperator',
    title: 'Trùm 46/50 · Chiến Dịch 48',
    deadline: 48,
    modifierType: 'lock_cells',
    modifierPower: 3,
    mechanicSummary:
      'Khóa ngẫu nhiên 3 ô trên bảng 3×5 mỗi lượt quay (có thể phá bằng Vũ Khí Phá Trùm / Inquisitor Eisenhorn).',
    rewardTickets: 7,
    rewardXp: 12,
    accentHex: '#CBD5E1',
  },
  {
    index: 47,
    id: 'boss_47_bloodmoon_knight',
    name: 'Kỵ Sĩ Hỗn Mang Chaos Knight Abominant',
    title: 'Trùm 47/50 · Chiến Dịch 49',
    deadline: 49,
    modifierType: 'crimson_bounty',
    modifierPower: 3,
    mechanicSummary:
      'Bão Warp rực cháy: +6.5% tỉ lệ Ngôi Sao Hỗn Mang, nhưng mỗi Ngôi Sao lẻ hoặc bị thanh tẩy thưởng cực lớn +45% tổng Throne lượt quay.',
    rewardTickets: 7,
    rewardXp: 12,
    accentHex: '#E11D48',
  },
  {
    index: 48,
    id: 'boss_48_grand_arbiter',
    name: 'Đại Quỷ Vương Ku’gath & Rotigus',
    title: 'Trùm 48/50 · Chiến Dịch 50',
    deadline: 50,
    modifierType: 'golden_gambit',
    modifierPower: 3,
    mechanicSummary:
      'Thử Thách Đại Trận: Đội hình 3 ô giảm 45% thưởng, nhưng mọi Đội hình ≥ 4 ô, Đại Trận Pháp & EXTERMINATUS tăng vọt +55%.',
    rewardTickets: 8,
    rewardXp: 13,
    accentHex: '#A78BFA',
  },
  {
    index: 49,
    id: 'boss_49_abyss_gambler',
    name: 'Tứ Đại Thần Hỗn Mang Hợp Nhất',
    title: 'Trùm 49/50 · Chiến Dịch 51',
    deadline: 51,
    modifierType: 'dice_chaos',
    modifierPower: 3,
    mechanicSummary:
      'Xúc Xắc Hỗn Mang mỗi lượt: ra 1–2 giảm 22% thưởng, 3–4 tăng nhẹ ×1.05, ra 5–6 bùng nổ ×1.65 thưởng.',
    rewardTickets: 8,
    rewardXp: 13,
    accentHex: '#F97316',
  },
  {
    index: 50,
    id: 'boss_50_abyss_emperor',
    name: 'Chiến Soái Hủy Diệt · Hắc Tinh Tối Thượng',
    title: 'Trùm Chung Kết 50/50 · Chiến Dịch 52',
    deadline: 52,
    modifierType: 'eclipse_sovereign',
    modifierPower: 1,
    mechanicSummary:
      'Nhật Thực Hủy Diệt 3 Đợt: Đợt 1 khóa 2 góc, +4% Ngôi Sao Hỗn Mang nhưng đội hình ≥ 4 ô nhân ×1.25 · Đợt 2 giảm 20% Ký hiệu & Đội hình nhưng +20 Phúc Đức · Đợt 3 thu 20% thuế nhưng nhân ×1.60 mọi đội hình ≥ 4 ô và EXTERMINATUS.',
    rewardTickets: 10,
    rewardXp: 15,
    accentHex: '#DC2626',
  },
];

export const TOTAL_BOSSES = BOSS_LIST.length;
export const FINAL_CAMPAIGN_DEADLINE = BOSS_LIST[BOSS_LIST.length - 1].deadline;

export const BOSS_BY_DEADLINE: Record<number, BossDef> = Object.fromEntries(
  BOSS_LIST.map((b) => [b.deadline, b])
);

const AUGMENT_DEADLINES = new Set([2, 5, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48]);

export function getAugmentTierForDeadline(deadlineCleared: number): AugmentTier {
  if (deadlineCleared <= 8) return 'silver';
  if (deadlineCleared <= 20) return 'gold';
  return 'prismatic';
}

/**
 * Hand-Calibrated 5-Phase Hardcore Debt Curve (D1..D52 -> 18.0B):
 * - Phase 1 (D1–D10): Forgiving early curve (~80% R1 early payoff + D2 7-spin buffer at D1,
 *   ~99% R2 payoff; gradually tightening D2–D10 without coin income overwhelming debt).
 * - Phase 2 (D11–D35): Elevated danger & slower level/Legendary pacing; misplays risk fatal loss.
 * - Phase 3 (D36–D47): Just tight enough to finish max-level setup & assemble core board.
 * - Phase 4 (D48–D52): Ultra-high-stakes endgame climax culminating at 18.0B Boss #50.
 */
const DEBT_TABLE: number[] = [
  50,             // D1
  150,            // D2
  350,            // D3  (Boss 1)
  740,            // D4  (Boss 2)
  1450,           // D5  (Boss 3)
  2700,           // D6  (Boss 4)
  4800,           // D7  (Boss 5)
  8000,           // D8  (Boss 6)
  13200,          // D9  (Boss 7)
  22000,          // D10 (Boss 8 — Mở Ngôi Sao)
  36500,          // D11 (Boss 9)
  60000,          // D12 (Boss 10)
  98000,          // D13 (Boss 11)
  155000,         // D14 (Boss 12)
  238000,         // D15 (Boss 13)
  355000,         // D16 (Boss 14)
  520000,         // D17 (Boss 15)
  750000,         // D18 (Boss 16)
  1060000,        // D19 (Boss 17)
  1500000,        // D20 (Boss 18 — Lv.9 Mở Hoàng Kim!)
  2100000,        // D21 (Boss 19)
  2900000,        // D22 (Boss 20)
  4000000,        // D23 (Boss 21)
  5450000,        // D24 (Boss 22)
  7400000,        // D25 (Boss 23)
  10000000,       // D26 (Boss 24)
  13400000,       // D27 (Boss 25)
  17600000,       // D28 (Boss 26)
  23000000,       // D29 (Boss 27)
  29800000,       // D30 (Boss 28)
  38000000,       // D31 (Boss 29)
  48000000,       // D32 (Boss 30)
  59000000,       // D33 (Boss 31)
  71500000,       // D34 (Boss 32)
  86000000,       // D35 (Boss 33 — Lv.14!)
  106000000,      // D36 (Boss 34)
  132000000,      // D37 (Boss 35)
  168000000,      // D38 (Boss 36)
  212000000,      // D39 (Boss 37)
  268000000,      // D40 (Boss 38)
  338000000,      // D41 (Boss 39)
  422000000,      // D42 (Boss 40)
  520000000,      // D43 (Boss 41)
  630000000,      // D44 (Boss 42)
  760000000,      // D45 (Boss 43 — Lv.17 MAX!)
  960000000,      // D46 (Boss 44)
  1220000000,     // D47 (Boss 45)
  1550000000,     // D48 (Boss 46)
  1960000000,     // D49 (Boss 47)
  2440000000,     // D50 (Boss 48)
  2980000000,     // D51 (Boss 49)
  3600000000,     // D52 (Boss 50 — Final Boss!)
];

const SPIN_UNIT_COST_TABLE: number[] = [
  1,              // D1  (3 / 7)
  2,              // D2  (6 / 14)
  4,              // D3  (12 / 28)
  7,              // D4  (21 / 49)
  12,             // D5  (36 / 84)
  22,             // D6  (66 / 154)
  40,             // D7  (120 / 280)
  68,             // D8  (204 / 476)
  115,            // D9
  195,            // D10
  330,            // D11
  545,            // D12
  900,            // D13
  1450,           // D14
  2250,           // D15
  3450,           // D16
  5100,           // D17
  7400,           // D18
  10500,          // D19
  15000,          // D20
  21000,          // D21
  29500,          // D22
  41000,          // D23
  57000,          // D24
  78000,          // D25
  108000,         // D26
  146000,         // D27
  192000,         // D28
  252000,         // D29
  328000,         // D30
  420000,         // D31
  530000,         // D32
  650000,         // D33
  790000,         // D34
  950000,         // D35
  1180000,        // D36
  1480000,        // D37
  1880000,        // D38
  2380000,        // D39
  3000000,        // D40
  3800000,        // D41
  4750000,        // D42
  5850000,        // D43
  7100000,        // D44
  8500000,        // D45
  10800000,       // D46
  13800000,       // D47
  17500000,       // D48
  22000000,       // D49
  27500000,       // D50
  33500000,       // D51
  40500000,       // D52
];

export function getBaseSixChance(deadline: number): number {
  if (deadline < 10) return 0;
  const raw = 1.0 + (deadline - 10) * 0.55;
  return Math.round(Math.min(16.0, raw) * 100) / 100;
}

export function getDeadlineConfig(deadline: number): DeadlineConfig {
  let debt: number;
  let unitSpinCost: number;
  if (deadline <= DEBT_TABLE.length) {
    debt = DEBT_TABLE[Math.max(0, deadline - 1)];
    unitSpinCost = SPIN_UNIT_COST_TABLE[Math.max(0, deadline - 1)];
  } else {
    const extra = deadline - DEBT_TABLE.length;
    const baseD52 = DEBT_TABLE[DEBT_TABLE.length - 1];
    const baseSpinD52 = SPIN_UNIT_COST_TABLE[SPIN_UNIT_COST_TABLE.length - 1];
    debt = Math.round((baseD52 * Math.pow(1.15, extra)) / 100000) * 100000;
    unitSpinCost = Math.max(
      baseSpinD52,
      Math.round((baseSpinD52 * Math.pow(1.15, extra)) / 10000) * 10000
    );
  }

  const cost3Spins = Math.round(unitSpinCost * 3);
  const cost7Spins = Math.round(unitSpinCost * 7);

  const boss: BossDef | null = BOSS_BY_DEADLINE[deadline] ?? null;
  const grantAugmentAfter = AUGMENT_DEADLINES.has(deadline);

  return {
    deadline,
    debt,
    cost3Spins,
    cost7Spins,
    boss,
    grantAugmentAfter,
    baseSixChance: getBaseSixChance(deadline),
  };
}

export function getLevelConfig(level: number): LevelConfig {
  const idx = Math.max(0, Math.min(LEVEL_CONFIGS.length - 1, level - 1));
  return LEVEL_CONFIGS[idx];
}

/**
 * Early payoff Ticket reward (requires >= 1 round played in the deadline):
 * Clearing debt in Round 1 grants +7T (+6% Vault Cap); Round 2 grants +4T (+3% Vault Cap); Round 3 grants 0T.
 */
export function getEarlyPayoffTicketReward(
  roundsUsed: number,
  extraBonus: number
): number {
  if (roundsUsed <= 0) return 0;
  const remainingRounds = Math.max(0, 3 - roundsUsed);
  if (remainingRounds <= 0) return 0;
  const base = remainingRounds >= 2 ? 7 : 4;
  return base + extraBonus;
}
