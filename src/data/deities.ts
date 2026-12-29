import { ActiveTraitState, DeityDef, DeityProgress, TraitId } from '../types/game';

export function createEmptyDeityProgress(): DeityProgress {
  return {
    fruitPatternsHit: 0,
    treasurePatternsHit: 0,
    grandPatternsHit: 0,
    fortuneCritsHit: 0,
    clockworkSpins: 0,
    tycoonEarlyPayoffs: 0,
    cursedTaxedWins: 0,
    hexSixesSeen: 0,
    maxAmbushBurstStreak: 0,
    ambushDryBurstsConsumed: 0,
    harmonyWinningSpins: 0,
    tributePointsEarned: 0,
    blackCoinsSpent: 0,
    blessedPatternsHit: 0,
    doomsdayCellsConverted: 0,
    aegisShieldGained: 0,
    bloodfuryHpLost: 0,
    horsemenLPatternsHit: 0,
    beastXpGained: 0,
    exorcistSixesPurged: 0,
    archfiend666Reversed: 0,
    sovereignDeadlinesCleared: 0,
    nurgleBlightedHits: 0,
    slaaneshEcstasyTotal: 0,
    orksDakkaFired: 0,
    orksWaaaghCount: 0,
    tyranidsBiomassHarvested: 0,
    knightsColossusHits: 0,
    deathwatchQuestsDone: 0,
    deathwatchHighTierDone: 0,
  };
}

export const DEITIES: Record<TraitId, DeityDef> = {
  orchard: {
    traitId: 'orchard',
    name: 'Thánh Macharius',
    title: 'Thống Soái Thập Tự Chinh Đế Chế',
    accentHex: '#4ADE80',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    questTitle: 'Thập Tự Chinh Không Ngừng',
    questDescription:
      'Kích hoạt Astra Militarum mốc (4) trở lên và trúng tổng cộng 560 đội hình Quân Nhu (Đạn Bolter, Ấn Thanh Tẩy hoặc Bánh Răng Cơ Giáo).',
    questTarget: 560,
    questUnit: 'đội hình Quân Nhu',
    powerName: 'Hiệu Lệnh Lưỡi Lê',
    powerSummary:
      '+2 mốc Astra Militarum. Mỗi lượt biến 1 ô thường thành Bánh Răng Cơ Giáo, nhân ×1.18 thưởng mọi đội hình Quân Nhu và có 15% cộng +1 giá trị mọi Quân Nhu suốt Đợt.',
    animationStyle: 'vine_sprout',
  },
  gilded: {
    traitId: 'gilded',
    name: 'Constantin Valdor',
    title: 'Tổng Tư Lệnh Cấm Vệ Hoàng Kim',
    accentHex: '#FACC15',
    secondaryHex: '#FEF08A',
    handMotion: 'grip',
    questTitle: 'Lưỡi Giáo Auramite',
    questDescription:
      'Kích hoạt Adeptus Custodes mốc (4) trở lên và trúng tổng cộng 380 đội hình Thánh Vật (Sọ Cơ Giới, Lõi Plasma, Hòm Thánh Tích hoặc Aquila).',
    questTarget: 380,
    questUnit: 'đội hình Thánh Vật',
    powerName: 'Đội Hình Hoàng Kim Tối Thượng',
    powerSummary:
      '+2 mốc Adeptus Custodes. Mỗi lượt mạ vàng 2 ô trên cùng 1 cột thành Đại Bàng Aquila hoặc Lõi Plasma và tăng +12% giá trị gốc mọi Thánh Vật.',
    animationStyle: 'midas_column',
  },
  geometer: {
    traitId: 'geometer',
    name: 'Szarekh Vô Ngôn',
    title: 'Vua Thầm Lặng Triều Đại Necron',
    accentHex: '#38BDF8',
    secondaryHex: '#E0F2FE',
    handMotion: 'float',
    questTitle: 'Kim Tự Tháp Monolith',
    questDescription:
      'Kích hoạt Triều Đại Necron mốc (4) trở lên và trúng tổng cộng 125 Đại Trận Pháp (Thập Tự, Đôi Cánh, Con Mắt, Pháo Đài hoặc EXTERMINATUS).',
    questTarget: 125,
    questUnit: 'Đại Trận Pháp',
    powerName: 'Phản Chiếu Tia Gauss',
    powerSummary:
      '+2 mốc Triều Đại Necron. Mỗi lượt sao chép 2 hàng từ Cột 1 sang Cột 5 để dễ ghép trận pháp lớn, đồng thời nhân ×1.25 đội hình 4 ô và ×1.45 mọi Đại Trận từ 5 ô trở lên.',
    animationStyle: 'euclid_mirror',
  },
  fortune: {
    traitId: 'fortune',
    name: 'Eldrad Ulthran',
    title: 'Đại Tiên Tri Craftworld Ulthwé',
    accentHex: '#C084FC',
    secondaryHex: '#FDE047',
    handMotion: 'eldritch',
    questTitle: 'Dệt Lại Định Mệnh',
    questDescription:
      'Kích hoạt Tiên Tri Aeldari mốc (4) trở lên và kích hoạt Bạo kích Tiên Tri thành công 210 lần trong chiến dịch.',
    questTarget: 210,
    questUnit: 'lần Bạo kích',
    powerName: 'Cổ Ngữ Tiên Tri 56%',
    powerSummary:
      '+2 mốc Tiên Tri Aeldari. Nâng tỉ lệ Bạo kích Tiên Tri từ 50% lên 56%, cộng thêm +0.25× hệ số Bạo kích và mỗi lần Bạo kích có 20% rơi ngay +1 Lệnh Ấn.',
    animationStyle: 'tyche_lightning',
  },
  clockwork: {
    traitId: 'clockwork',
    name: 'Belisarius Cawl',
    title: 'Đại Pháp Sư Cơ Giáo Sao Hỏa',
    accentHex: '#FB923C',
    secondaryHex: '#FED7AA',
    handMotion: 'clockwork',
    questTitle: 'Thánh Ca Omnissiah',
    questDescription:
      'Kích hoạt Adeptus Mechanicus mốc (4) trở lên và vận hành tổng cộng 560 lượt khi đang bật Adeptus Mechanicus.',
    questTarget: 560,
    questUnit: 'lượt vận hành',
    powerName: 'Nghi Lễ Quá Tải Lò Hơi',
    powerSummary:
      '+2 mốc Adeptus Mechanicus. Cộng +1 lượt mỗi Đợt, tự sạc +1 năng lượng Nút Khai Hỏa sau mỗi Đợt; mỗi lượt trượt có 25% hoàn lại +1 lượt và cộng +0.3× Hệ số Đội hình suốt Đợt.',
    animationStyle: 'chronos_rewind',
  },
  tycoon: {
    traitId: 'tycoon',
    name: 'Von Valancius',
    title: 'Chúa Tể Hiến Chương Thương Mại',
    accentHex: '#2DD4BF',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    questTitle: 'Hạm Đội Vàng Koronus',
    questDescription:
      'Kích hoạt Thương Đoàn Rogue mốc (4) trở lên và nộp thuế sớm (trong Đợt 1 hoặc 2) tổng cộng 18 Chiến Dịch.',
    questTarget: 18,
    questUnit: 'chiến dịch nộp sớm',
    powerName: 'Cổ Tức Hiến Chương',
    powerSummary:
      '+2 mốc Thương Đoàn Rogue. Mỗi lượt thắng thưởng thêm +4.5% cổ tức theo số Throne đang có (tối đa 9% Thuế), nới trần két giữ Throne thêm +10% và giảm thêm 15% phí Đổi Quân Nhu.',
    animationStyle: 'plutus_dividend',
  },
  cursed: {
    traitId: 'cursed',
    name: 'Angron Huyết Thần',
    title: 'Thiên Thần Đỏ Phản Đồ · Phệ Giả Khorne',
    accentHex: '#EF4444',
    secondaryHex: '#FB923C',
    handMotion: 'flame',
    questTitle: 'Máu Cho Huyết Thần',
    questDescription:
      'Kích hoạt Huyết Thệ Cuồng Chiến (Khorne) mốc (4) trở lên và nộp Huyết Thuế tổng cộng 310 lượt thắng.',
    questTarget: 310,
    questUnit: 'lượt chịu thuế',
    powerName: 'Đại Phủ Đầu Lâu Đỏ',
    powerSummary:
      '+2 mốc Khorne. Nhân ×1.21 tổng thưởng cuối, giảm thêm 15% sát thương Sinh Lực, 25% biến Huyết Thuế thành ×1.15 thưởng, và nhân ×1.35 giá trị cơ bản của Đầu Lâu Đỏ ở mỗi lượt quay thứ 8.',
    animationStyle: 'baal_bloodfire',
  },
  hex666: {
    traitId: 'hex666',
    name: 'Abaddon Hủy Diệt',
    title: 'Chiến Soái Hắc Thập Tự Chinh',
    accentHex: '#F43F5E',
    secondaryHex: '#FDA4AF',
    handMotion: 'flame',
    questTitle: 'Hắc Thập Tự Chinh XIII',
    questDescription:
      'Kích hoạt Ngôi Sao Hỗn Mang mốc (4) trở lên và chứng kiến tổng cộng 125 Ngôi Sao Hỗn Mang xuất hiện trên trục quay.',
    questTarget: 125,
    questUnit: 'Ngôi Sao Hỗn Mang',
    powerName: 'Móng Vuốt Horus',
    powerSummary:
      '+2 mốc Ngôi Sao Hỗn Mang. Tự động đảo ngược 100% lời nguyền 3 Ngôi Sao Hỗn Mang thành chiến lợi phẩm, cộng +2% tỉ lệ Ngôi Sao Hỗn Mang từ Chiến Dịch 10 và mỗi Ngôi Sao trên bảng nhân thẳng ×1.07 tổng thưởng lượt đó.',
    animationStyle: 'abaddon_hex',
  },
  scholar: {
    traitId: 'scholar',
    name: 'Tigurius',
    title: 'Thủ Thư Tối Cao Ultramarines · Con Mắt Tâm Linh',
    accentHex: '#60A5FA',
    secondaryHex: '#BAE6FD',
    handMotion: 'float',
    questTitle: 'Thư Khố Macragge',
    questDescription:
      'Kích hoạt Thư Viện Astartes mốc (4) trở lên và đạt Quân Hàm Cấp 14/17 trở lên trong chiến dịch.',
    questTarget: 14,
    questUnit: 'Quân Hàm',
    powerName: 'Con Mắt Tâm Linh',
    powerSummary:
      '+2 mốc Thư Viện Astartes. Cộng thêm +0.40× Ký hiệu và +0.32× Đội hình cho mỗi Quân Hàm, và mỗi lượt tự nâng cấp 1 ô giá trị thấp nhất thành Đại Bàng Aquila hoặc Lõi Plasma.',
    animationStyle: 'thoth_ascend',
  },
  alchemist: {
    traitId: 'alchemist',
    name: 'Archmagos Biologis',
    title: 'Đại Pháp Sư Sinh Học Sao Hỏa · Bậc Thầy Hạt Giống Gen',
    accentHex: '#A855F7',
    secondaryHex: '#E879F9',
    handMotion: 'clockwork',
    questTitle: 'Thánh Hạt Giống Gen',
    questDescription:
      'Kích hoạt Biologis Magos mốc (4) trở lên và sở hữu đồng thời ít nhất 9 Cổ Vật STC.',
    questTarget: 9,
    questUnit: 'Cổ Vật STC',
    powerName: 'Đồng Bộ Hạt Giống Gen',
    powerSummary:
      '+2 mốc Biologis Magos. Mỗi Cổ Vật STC (tối đa 13) cộng thêm +2.5% hệ số nhân tổng thưởng cuối, và mỗi lượt biến 1 hàng ngang có 2 ô giống nhau thành 3 ô giống nhau.',
    animationStyle: 'hermes_transmute',
  },
  ambush: {
    traitId: 'ambush',
    name: 'Corvus Corax',
    title: 'Nguyên Thể Bóng Đêm · Chúa Quạ',
    accentHex: '#FB923C',
    secondaryHex: '#F43F5E',
    handMotion: 'grip',
    questTitle: 'Đòn Trảm Từ Bóng Tối',
    questDescription:
      'Kích hoạt Raven Guard mốc (4) trở lên và kích nổ thành công tổng cộng 140 lượt trượt tích lũy trong chiến dịch.',
    questTarget: 140,
    questUnit: 'lượt trượt nổ',
    powerName: 'Móng Vuốt Bóng Đêm',
    powerSummary:
      '+2 mốc Raven Guard. Nhân ×1.15 toàn bộ sức nổ Phục Kích (theo trần mốc), giữ lại 35% chuỗi sau khi nổ, và khi chuỗi từ 3 trở lên sẽ biến 3 ô giữa Hàng 2 thành 1 Thánh Vật giống nhau.',
    animationStyle: 'nyx_slash',
  },
  harmony: {
    traitId: 'harmony',
    name: 'Roboute Guilliman',
    title: 'Nguyên Thể Ultramarines · Nhiếp Chính Đế Chế',
    accentHex: '#2DD4BF',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    questTitle: 'Đại Hợp Quân Indomitus',
    questDescription:
      'Kích hoạt Ultramarines mốc (4) trở lên và thắng tổng cộng 260 lượt trong trạng thái bật đồng thời ít nhất 4 Binh Chủng.',
    questTarget: 260,
    questUnit: 'lượt hiệp đồng',
    powerName: 'Thánh Kiếm Hoàng Đế',
    powerSummary:
      '+2 mốc Ultramarines. Mỗi Binh Chủng đang kích hoạt (tối đa 9) cộng thêm +2.5% hệ số nhân tổng thưởng cuối, và mọi lượt trúng từ 2 đội hình trở lên nhân ×1.18 toàn bộ đội hình phụ.',
    animationStyle: 'orpheus_encore',
  },
  tribute: {
    traitId: 'tribute',
    name: 'Malcador Ấn Quan',
    title: 'Thủ Tướng Tối Cao Terra · Người Giữ Ấn',
    accentHex: '#FACC15',
    secondaryHex: '#EF4444',
    handMotion: 'float',
    questTitle: 'Thuế Thập Phân Vĩnh Cửu',
    questDescription:
      'Kích hoạt Thuế Thập Phân mốc (4) trở lên và tích lũy tổng cộng 3.200 điểm Cống Phẩm (không mất tiến độ khi Mở Hòm).',
    questTarget: 3200,
    questUnit: 'điểm Cống Phẩm',
    powerName: 'Kho Bạc Cung Điện Hoàng Gia',
    powerSummary:
      '+2 mốc Thuế Thập Phân. Nhân ×1.4 tốc độ tích điểm Cống Phẩm, tăng +20% trọng số Hòm Thánh Tích và nới Thánh Quang tới 14 tầng (+0.35× Ký hiệu và +0.28× Đội hình mỗi 100 điểm giữ).',
    animationStyle: 'caishen_shower',
  },
  contraband: {
    traitId: 'contraband',
    name: 'Inquisitor Eisenhorn',
    title: 'Đại Thẩm Phán Ordo Xenos',
    accentHex: '#34D399',
    secondaryHex: '#FB923C',
    handMotion: 'grip',
    questTitle: 'Thanh Trừng Trong Bóng Tối',
    questDescription:
      'Kích hoạt Tòa Dị Giáo Đen mốc (4) trở lên và chi tiêu tổng cộng 1.050 Lệnh Đen tại Kho Mật Tòa Dị Giáo.',
    questTarget: 1050,
    questUnit: 'Lệnh Đen đã tiêu',
    powerName: 'Lệnh Thanh Trừng Quỹ Đạo',
    powerSummary:
      '+2 mốc Tòa Dị Giáo Đen. Vĩnh viễn phá 100% ô khóa của Trùm, mỗi lượt biến 1 ô yếu nhất thành Aquila hoặc Lõi Plasma, thưởng +2 Lệnh Đen mỗi lượt thắng và ×1.18 thưởng khi diệt Trùm.',
    animationStyle: 'kraken_cannon',
  },
  blessed: {
    traitId: 'blessed',
    name: 'Thánh Celestine',
    title: 'Thánh Nữ Sống · Đôi Cánh Vàng',
    accentHex: '#F472B6',
    secondaryHex: '#FEF08A',
    handMotion: 'harmonic',
    questTitle: 'Phép Màu Đức Tin',
    questDescription:
      'Kích hoạt Adepta Sororitas mốc (4) trở lên và trúng tổng cộng 450 đội hình của đúng Ký hiệu đang Thánh Hóa.',
    questTarget: 450,
    questUnit: 'đội hình Thánh Hóa',
    powerName: 'Thánh Quang Giáng Thế',
    powerSummary:
      '+2 mốc Adepta Sororitas. Mỗi lượt biến 1 ô ngẫu nhiên thành Ký hiệu Thánh Hóa, cộng +3 giá trị gốc cho ký hiệu đó và nhân ×1.20 mọi đội hình của nó.',
    animationStyle: 'seraphiel_beam',
  },
  doomsday_dice: {
    traitId: 'doomsday_dice',
    name: 'Tzeentch Biến Hóa',
    title: 'Kiến Trúc Sư Định Mệnh · Vạn Tử Mê Cung',
    accentHex: '#818CF8',
    secondaryHex: '#F43F5E',
    handMotion: 'eldritch',
    questTitle: 'Mê Cung Pha Lê',
    questDescription:
      'Kích hoạt Tzeentch (Xúc Xắc Biến Ảo) mốc (3) trở lên và chuyển hóa tổng cộng 1.150 ô bằng Xúc Xắc Warp.',
    questTarget: 1150,
    questUnit: 'ô chuyển hóa',
    powerName: 'Xúc Xắc & Dịch Chuyển Định Mệnh',
    powerSummary:
      '+2 mốc Tzeentch. Cộng +1 viên xúc xắc (mặt tối thiểu từ 2), mọi EXTERMINATUS nhân ×1.10 kèm +1 Lệnh Ấn, và sau khi tung xúc xắc sẽ tự động hoán đổi 2 ô trên bảng nếu tạo ra đội hình giá trị cao hơn.',
    animationStyle: 'azathoth_dice',
  },
  aegis: {
    traitId: 'aegis',
    name: 'Rogal Dorn',
    title: 'Nguyên Thể Imperial Fists · Thủ Vệ Terra',
    accentHex: '#06B6D4',
    secondaryHex: '#A5F3FC',
    handMotion: 'grip',
    questTitle: 'Pháo Đài Phalanx',
    questDescription:
      'Kích hoạt Imperial Fists mốc (4) trở lên và tích lũy tổng cộng 650 điểm Giáp Aegis trong chiến dịch.',
    questTarget: 650,
    questUnit: 'Giáp tích lũy',
    powerName: 'Bức Tường Bất Khả Xâm Phạm',
    powerSummary:
      '+2 mốc Imperial Fists. Tăng +20 Sinh Lực tối đa, mỗi lượt tạo +2 Giáp, chuyển 25% Giáp hiện có thành điểm cộng Ký hiệu; khi Giáp từ 25 trở lên hóa 1 ô yếu nhất thành Lõi Plasma hoặc Aquila.',
    animationStyle: 'aegis_bulwark',
  },
  bloodfury: {
    traitId: 'bloodfury',
    name: 'Sanguinius',
    title: 'Thiên Thần Vĩ Đại · Nguyên Thể Blood Angels',
    accentHex: '#E11D48',
    secondaryHex: '#FDA4AF',
    handMotion: 'harmonic',
    questTitle: 'Cánh Máu Tử Chiến',
    questDescription:
      'Kích hoạt Blood Angels mốc (4) trở lên và tiêu hao hoặc chịu sát thương tổng cộng 420 Sinh Lực trong chiến dịch.',
    questTarget: 420,
    questUnit: 'Sinh Lực đã mất',
    powerName: 'Cơn Thịnh Nộ Đen',
    powerSummary:
      '+2 mốc Blood Angels. Nhân ×1.15 toàn bộ chỉ số cộng thêm từ Sinh Lực đã mất, lượt thắng hồi +1 Sinh Lực nếu Sinh Lực ≤ 40, tăng +5% tỉ lệ Aquila và nhân ×1.22 tổng thưởng cuối.',
    animationStyle: 'vaelor_bloodrage',
  },
  exorcist: {
    traitId: 'exorcist',
    name: 'Kaldor Draigo',
    title: 'Đại Thủ Lĩnh Grey Knights · Kẻ Hành Quân Trong Warp',
    accentHex: '#FEF08A',
    secondaryHex: '#38BDF8',
    handMotion: 'grip',
    questTitle: 'Thanh Tẩy Quỷ Vương',
    questDescription:
      'Trang bị Grey Knights (Độc Nhất) và thanh tẩy hoặc chặn thành công 90 Ngôi Sao Hỗn Mang.',
    questTarget: 90,
    questUnit: 'Ngôi Sao bị chặn',
    powerName: 'Thánh Hỏa Nemesis',
    powerSummary:
      '+2 mốc Grey Knights. Tăng thêm 40% khả năng chặn Ngôi Sao Hỗn Mang (tổng 70% mỗi ô khi đủ Mốc Tối Thượng), biến mỗi Ngôi Sao bị chặn thành Đại Bàng Aquila, tích +0.08× Ký hiệu mỗi ô (tối đa 60) và nhân ×1.15 tổng thưởng cuối.',
    animationStyle: 'michaelis_purge',
  },
  archfiend: {
    traitId: 'archfiend',
    name: 'Horus Lupercal',
    title: 'Đại Phản Đồ · Chiến Soái Hỗn Mang',
    accentHex: '#FB7185',
    secondaryHex: '#EF4444',
    handMotion: 'flame',
    questTitle: 'Dị Giáo Horus',
    questDescription:
      'Trang bị Hắc Quân Đoàn (Độc Nhất) và đảo ngược lời nguyền 3 Ngôi Sao Hỗn Mang thành công 9 lần trong chiến dịch.',
    questTarget: 9,
    questUnit: 'lần đảo ngược',
    powerName: 'Con Mắt Horus',
    powerSummary:
      '+2 mốc Hắc Quân Đoàn. Cộng +3% tỉ lệ Ngôi Sao Hỗn Mang, mỗi lần đảo ngược 3 Ngôi Sao Hỗn Mang thưởng +115% thưởng đợt (trần 16% Thuế, giảm dần nếu lặp trong Đợt) kèm +1 Lệnh Ấn, và nhân ×1.16 thưởng mọi lượt có Ngôi Sao Hỗn Mang.',
    animationStyle: 'lucifer_inferno',
  },
  sovereign: {
    traitId: 'sovereign',
    name: 'Hoàng Đế Nhân Loại',
    title: 'Chúa Tể Ngai Vàng · Ánh Sáng Astronomican',
    accentHex: '#FBBF24',
    secondaryHex: '#FEF08A',
    handMotion: 'grip',
    questTitle: 'Ngai Vàng Bất Diệt',
    questDescription:
      'Trang bị Ngai Vàng Terra (Độc Nhất) và chinh phục 15 Chiến Dịch kể từ khi sở hữu nó.',
    questTarget: 15,
    questUnit: 'Chiến Dịch vượt',
    powerName: 'Ánh Sáng Astronomican',
    powerSummary:
      '+2 mốc Ngai Vàng Terra. Cộng +1 mốc cho mọi Binh Chủng đa mốc đang có ít nhất 4 Thánh Tích và mỗi lượt có 30% cơ hội biến ô trung tâm (Hàng 2, Cột 3) thành ký hiệu dễ ghép đội hình nhất.',
    animationStyle: 'imperator_crown',
  },
  four_horsemen: {
    traitId: 'four_horsemen',
    name: 'Jaghatai Khan',
    title: 'Đại Hãn Chogoris · Nguyên Thể White Scars',
    accentHex: '#CBD5E1',
    secondaryHex: '#DC2626',
    handMotion: 'grip',
    traitBonus: 1,
    questTitle: 'Cơn Bão Tia Chớp',
    questDescription:
      'Kích hoạt White Scars mốc (2) trở lên và trúng tổng cộng 450 đội hình Chữ L (L-3, L-4 hoặc L-5) trong chiến dịch.',
    questTarget: 450,
    questUnit: 'đội hình Chữ L',
    powerName: 'Đột Kích Sấm Sét',
    powerSummary:
      '+1 mốc White Scars. Mỗi lượt khắc 1 đội hình Chữ L-4 (4 ô) thành Lõi Plasma hoặc Đại Bàng Aquila trên bảng, và nhân ×1.35 thưởng mọi đội hình Chữ L.',
    animationStyle: 'horsemen_charge',
  },
  beast_tamer: {
    traitId: 'beast_tamer',
    name: 'Vulkan Thợ Rèn',
    title: 'Nguyên Thể Salamanders · Chúa Tể Lò Rèn',
    accentHex: '#A3E635',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    traitBonus: 0,
    questTitle: 'Lò Rèn Nocturne',
    questDescription:
      'Kích hoạt Lò Rèn Salamanders (1) và rèn Chiến Hồn tích lũy tổng cộng 8.000 XP từ việc hấp thụ ký hiệu trong chiến dịch.',
    questTarget: 8000,
    questUnit: 'XP Chiến Hồn',
    powerName: 'Búa Rèn Bất Tử',
    powerSummary:
      'Không cộng mốc binh chủng. Cộng thẳng +15.0× Ký hiệu, +12.0× Đội hình, +28 Phúc Đức, nhân ×2.0 tốc độ XP Chiến Hồn, ×1.15 hệ số xuất Throne và phá trần Cấp 10: Chiến Hồn tiếp tục lên Cấp 11–20, mỗi cấp vượt 10 cộng thêm +1.5× Ký hiệu, +1.2× Đội hình và +7% tổng thưởng cuối (tối đa +30× Ký hiệu, +24× Đội hình và ×1.70).',
    animationStyle: 'beast_roar',
  },
  nurgle: {
    traitId: 'nurgle',
    name: 'Mortarion',
    title: 'Hoàng Tử Quỷ Dịch Bệnh · Vệ Binh Tử Thần',
    accentHex: '#84CC16',
    secondaryHex: '#4D7C0F',
    handMotion: 'eldritch',
    questTitle: 'Vườn Dịch Hạch Bảy Tầng',
    questDescription:
      'Kích hoạt Nurgle (Vệ Binh Tử Thần) mốc (4) trở lên và kích hoạt tổng cộng 777 ô Dịch Hạch trong các đội hình trúng.',
    questTarget: 777,
    questUnit: 'ô Dịch Hạch kích hoạt',
    powerName: 'Chúc Phúc Bất Hoại',
    powerSummary:
      '+2 mốc Nurgle. Đầu mỗi Đợt gieo sẵn 3 ô Dịch Hạch Tầng 3 ở hàng giữa; mỗi khi rơi 3 Ngôi Sao Hỗn Mang, thay vì bị trừ hết tiền Đợt sẽ chuyển hóa cả 3 ô đó thành 3 ô Dịch Hạch Tầng 7 phát nổ thưởng lớn!',
    animationStyle: 'nurgle_blight',
  },
  slaanesh: {
    traitId: 'slaanesh',
    name: 'Fulgrim',
    title: 'Phượng Hoàng Sa Đọa · Con Của Hoàng Đế',
    accentHex: '#EC4899',
    secondaryHex: '#C084FC',
    handMotion: 'harmonic',
    questTitle: 'Giao Hưởng Cực Lạc 666',
    questDescription:
      'Kích hoạt Slaanesh (Con Của Hoàng Đế) mốc (4) trở lên và tích lũy tổng cộng 666 tầng Hưng Phấn qua các lượt quay trúng.',
    questTarget: 666,
    questUnit: 'tầng Hưng Phấn',
    powerName: 'Đỉnh Cao Hoàn Mỹ',
    powerSummary:
      '+2 mốc Slaanesh. Không bao giờ mất quá 1 tầng Hưng Phấn khi quay trượt; mỗi lượt trúng có 35% nâng cấp 1 đội hình 3 ô trên bảng thành 4 ô (nhân bản thêm 1 ô liền kề) trước khi phát Sóng Âm.',
    animationStyle: 'slaanesh_encore',
  },
  orks: {
    traitId: 'orks',
    name: 'Gork & Mork',
    title: 'Song Thần Da Xanh · Tàn Bạo & Xảo Quyệt',
    accentHex: '#65A30D',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    questTitle: 'Bão Đạn WAAAGH!!!',
    questDescription:
      'Kích hoạt Orks mốc (4) trở lên và xả tổng cộng 600 phát đạn DAKKA (hoặc kích hoạt WAAAGH!!! tổng cộng 25 lần).',
    questTarget: 600,
    questUnit: 'phát DAKKA (hoặc 25 WAAAGH!)',
    powerName: 'Bàn Tay Song Thần — Brutal & Kunnin’',
    powerSummary:
      '+2 mốc Orks. Xóa hoàn toàn tỉ lệ Kẹt Nòng (0%). Mỗi lượt tự động tung luân phiên 1 trong 2 đòn: Cú Đấm Gork (đập toàn bộ 1 cột thành ký hiệu giá trị cao nhất cột đó + gắn dấu DAKKA cả 3 ô) hoặc Mưu Mẹo Mork (gắn dấu DAKKA ×2 lên toàn bộ đội hình lớn nhất, cộng thêm tối đa +40% thưởng đội hình đó & hoàn +3 điểm WAAAGH!).',
    animationStyle: 'orks_waaagh',
  },
  tyranids: {
    traitId: 'tyranids',
    name: 'Swarmlord',
    title: 'Chúa Tể Bầy Đàn · Đỉnh Cao Hạm Đội Tổ Ong',
    accentHex: '#C026D3',
    secondaryHex: '#22C55E',
    handMotion: 'eldritch',
    questTitle: 'Cơn Đói Vô Tận',
    questDescription:
      'Kích hoạt Tyranids mốc (4) trở lên và thu hoạch tổng cộng 750 Sinh Khối trong chiến dịch.',
    questTarget: 750,
    questUnit: 'Sinh Khối',
    powerName: 'Ý Thức Tổ Ong',
    powerSummary:
      '+2 mốc Tyranids. Tự động mở khóa ngay 2 Đột Biến đầu (80 Sinh Khối Nhân Bản và 240 Sinh Khối Bóng Tối Warp) và nâng Đột Biến 800 Sinh Khối từ ×1.08 lên ×1.18 tổng thưởng cuối. Mỗi lượt quay nuốt 1 ô yếu nhất biến thành bản sao của ký hiệu giá trị cao nhất trên bảng và cộng +15 Sinh Khối.',
    animationStyle: 'tyranids_swarm',
  },
  knights: {
    traitId: 'knights',
    name: 'Canis Rex',
    title: 'Hiệp Sĩ Tự Do · Kẻ Phá Xiềng',
    accentHex: '#F59E0B',
    secondaryHex: '#38BDF8',
    handMotion: 'grip',
    questTitle: 'Bàn Tay Tự Do',
    questDescription:
      'Kích hoạt Kỵ Sĩ Đế Chế mốc (4) trở lên và trúng tổng cộng 120 đội hình có chạm vào Ô Khổng Lồ 2×2.',
    questTarget: 120,
    questUnit: 'đội hình chạm 2×2',
    powerName: 'Kẻ Phá Xiềng Tự Do',
    powerSummary:
      '+2 mốc Kỵ Sĩ Đế Chế. 100% mỗi lượt xuất hiện Ô 2×2 tại vị trí tối ưu (ưu tiên khóa Trùm hoặc nhiều ô trùng nhất), phá được cả 3 Ngôi Sao, mỗi khóa Trùm/Ngôi Sao bị nghiền thưởng +4 Giáp và cộng thêm +10% Cộng Hưởng Titan.',
    animationStyle: 'knight_drop',
  },
  deathwatch: {
    traitId: 'deathwatch',
    name: 'Watch Captain Artemis',
    title: 'Chỉ Huy Biệt Đội Tử Vệ · Sát Thủ Dị Tộc',
    accentHex: '#E2E8F0',
    secondaryHex: '#EF4444',
    handMotion: 'grip',
    questTitle: 'Thánh Lệnh Diệt Tuyệt',
    questDescription:
      'Kích hoạt Biệt Đội Tử Vệ mốc (3) trở lên và hoàn thành tổng cộng 10 Thánh Lệnh Biệt Đội (trong đó ít nhất 3 Thánh Lệnh Bậc III hoặc IV).',
    questTarget: 10,
    questUnit: 'Thánh Lệnh',
    powerName: 'Sắc Lệnh Diệt Tuyệt',
    powerSummary:
      '+2 mốc Biệt Đội Tử Vệ. Nhân đôi (×2) phần thưởng chỉ số vĩnh viễn gốc của nhiệm vụ Bậc III/IV. Ở Chiến Dịch có Trùm, tự cộng +20% thưởng cuối cho đến khi hoàn thành xong nhiệm vụ Chiến Dịch đó.',
    animationStyle: 'deathwatch_edict',
  },
};

export const DEITY_LIST: DeityDef[] = Object.values(DEITIES);

const DEITY_NAME_ALIASES: Array<{ traitId: TraitId; alias: string }> = [
  ...DEITY_LIST.map((d) => ({ traitId: d.traitId as TraitId, alias: d.name })),
].sort((a, b) => b.alias.length - a.alias.length);

/**
 * Replaces any unawakened Primarch/Entity name inside UI strings with "???"
 * so players cannot spoil undiscovered Entities before summoning them.
 */
export function maskDeityNamesInText(
  text: string,
  awakenedDeityIds: ReadonlySet<string>
): string {
  let out = text;
  for (let i = 0; i < DEITY_NAME_ALIASES.length; i++) {
    const entry = DEITY_NAME_ALIASES[i];
    if (awakenedDeityIds.has(entry.traitId)) continue;
    if (out.includes(entry.alias)) {
      out = out.split(entry.alias).join('???');
    }
  }
  return out;
}

export interface DeityQuestEvalContext {
  progress: DeityProgress;
  activeTraits: ActiveTraitState[];
  level: number;
  augmentCount: number;
  tributePoints: number;
}

export interface DeityQuestStatus {
  current: number;
  target: number;
  traitGateMet: boolean;
  readyToUnlock: boolean;
  gateLabel: string;
}

export function evaluateDeityQuestStatus(
  traitId: TraitId,
  ctx: DeityQuestEvalContext
): DeityQuestStatus {
  const def = DEITIES[traitId];
  const traitState = ctx.activeTraits.find((t) => t.trait.id === traitId);
  const count = traitState?.count ?? 0;

  const minReq =
    traitId === 'exorcist' ||
    traitId === 'archfiend' ||
    traitId === 'sovereign' ||
    traitId === 'beast_tamer'
      ? 1
      : traitId === 'four_horsemen'
        ? 2
        : traitId === 'doomsday_dice' || traitId === 'deathwatch'
          ? 3
          : 4;
  const traitGateMet = count >= minReq;
  const gateLabel = `Yêu cầu Binh Chủng ≥ (${minReq})`;

  let current = 0;
  switch (traitId) {
    case 'orchard':
      current = ctx.progress.fruitPatternsHit;
      break;
    case 'gilded':
      current = ctx.progress.treasurePatternsHit;
      break;
    case 'geometer':
      current = ctx.progress.grandPatternsHit;
      break;
    case 'fortune':
      current = ctx.progress.fortuneCritsHit;
      break;
    case 'clockwork':
      current = ctx.progress.clockworkSpins;
      break;
    case 'tycoon':
      current = ctx.progress.tycoonEarlyPayoffs;
      break;
    case 'cursed':
      current = ctx.progress.cursedTaxedWins;
      break;
    case 'hex666':
      current = ctx.progress.hexSixesSeen;
      break;
    case 'scholar':
      current = ctx.level;
      break;
    case 'alchemist':
      current = ctx.augmentCount;
      break;
    case 'ambush':
      current = ctx.progress.ambushDryBurstsConsumed;
      break;
    case 'harmony':
      current = ctx.progress.harmonyWinningSpins;
      break;
    case 'tribute':
      current = ctx.progress.tributePointsEarned;
      break;
    case 'contraband':
      current = ctx.progress.blackCoinsSpent;
      break;
    case 'blessed':
      current = ctx.progress.blessedPatternsHit;
      break;
    case 'doomsday_dice':
      current = ctx.progress.doomsdayCellsConverted;
      break;
    case 'aegis':
      current = ctx.progress.aegisShieldGained;
      break;
    case 'bloodfury':
      current = ctx.progress.bloodfuryHpLost;
      break;
    case 'four_horsemen':
      current = ctx.progress.horsemenLPatternsHit;
      break;
    case 'beast_tamer':
      current = ctx.progress.beastXpGained;
      break;
    case 'exorcist':
      current = ctx.progress.exorcistSixesPurged;
      break;
    case 'archfiend':
      current = ctx.progress.archfiend666Reversed;
      break;
    case 'sovereign':
      current = ctx.progress.sovereignDeadlinesCleared;
      break;
    case 'nurgle':
      current = ctx.progress.nurgleBlightedHits;
      break;
    case 'slaanesh':
      current = ctx.progress.slaaneshEcstasyTotal;
      break;
    case 'orks':
      current =
        ctx.progress.orksWaaaghCount >= 25
          ? def.questTarget
          : ctx.progress.orksDakkaFired;
      break;
    case 'tyranids':
      current = ctx.progress.tyranidsBiomassHarvested;
      break;
    case 'knights':
      current = ctx.progress.knightsColossusHits;
      break;
    case 'deathwatch':
      current = ctx.progress.deathwatchQuestsDone;
      break;
  }

  const extraMet =
    traitId === 'deathwatch' ? ctx.progress.deathwatchHighTierDone >= 3 : true;

  return {
    current,
    target: def.questTarget,
    traitGateMet,
    readyToUnlock: traitGateMet && current >= def.questTarget && extraMet,
    gateLabel,
  };
}
