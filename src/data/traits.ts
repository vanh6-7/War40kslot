import { TraitDef, TraitId } from '../types/game';

export const TRAITS: Record<TraitId, TraitDef> = {
  orchard: {
    id: 'orchard',
    name: 'Astra Militarum',
    tagline:
      'Tập trung vào nhóm Quân Nhu (Đạn Bolter, Ấn Thanh Tẩy, Bánh Răng Cơ Giáo) để xuất hiện dày và ổn định.\nMốc (4)+ mở Oanh Tạc Pháo Binh dội xuống 2 cột dọc (×1.5 Quân Nhu).',
    accentHex: '#22C55E',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.2 Giá trị gốc nhóm Quân Nhu · +2.4 tỉ lệ xuất hiện · +0.42× Ký hiệu · +0.34× Đội hình',
      },
      {
        count: 4,
        summary:
          '+2 Giá trị gốc nhóm Quân Nhu · +4 tỉ lệ xuất hiện · +2.20× Ký hiệu · +1.80× Đội hình · +10 Phúc Đức',
      },
      {
        count: 6,
        summary:
          '+4 Giá trị gốc nhóm Quân Nhu · +6 tỉ lệ xuất hiện · +7.50× Ký hiệu · +6.00× Đội hình · +22 Phúc Đức · +85% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+9 Giá trị gốc nhóm Quân Nhu · +8 tỉ lệ xuất hiện · +18.00× Ký hiệu · +14.40× Đội hình · +36 Phúc Đức · +200% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+14 Giá trị gốc nhóm Quân Nhu · +11 tỉ lệ xuất hiện · +32.00× Ký hiệu · +25.60× Đội hình · +52 Phúc Đức · +360% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+21 Giá trị gốc nhóm Quân Nhu · +16 tỉ lệ xuất hiện · +54.00× Ký hiệu · +43.20× Đội hình · +72 Phúc Đức · +600% thưởng cuối',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (13 Thánh Tích khác tên + Thánh Macharius): Oanh Tạc Pháo Binh dội MỖI LƯỢT QUAY · +48 Giá trị gốc nhóm Quân Nhu · +22 tỉ lệ xuất hiện · +88.0× Ký hiệu · +70.4× Đội hình · +95 Phúc Đức · +1200% thưởng cuối · ×1.35 tổng thưởng toàn bàn',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Oanh Tạc Pháo Binh',
        description:
          'Cứ mỗi 3 lượt quay, pháo binh dội xuống 2 cột dọc ngẫu nhiên.\nPhá hủy mọi Ô Khóa Trùm trong 2 cột đó.\nNhân ×1.5 giá trị mọi ký hiệu Quân Nhu đứng trong 2 cột ở lượt này.\nỞ mốc tối thượng ★(15), kỹ năng kích hoạt mỗi lượt quay.',
      },
    ],
  },
  gilded: {
    id: 'gilded',
    name: 'Adeptus Custodes',
    tagline:
      'Tập trung vào nhóm Thánh Vật (Sọ Cơ Giới, Lõi Plasma, Hòm Thánh Tích, Đại Bàng Aquila).\nĐẩy giá trị các ký hiệu tinh nhuệ lên rất cao.',
    accentHex: '#EAB308',
    breakpoints: [
      {
        count: 2,
        summary:
          '+2.5 Giá trị gốc nhóm Thánh Vật · +3 tỉ lệ xuất hiện · +0.81× Ký hiệu · +0.65× Đội hình',
      },
      {
        count: 4,
        summary:
          '+5 Giá trị gốc nhóm Thánh Vật · +5 tỉ lệ xuất hiện · +3.75× Ký hiệu · +3.00× Đội hình · +15 Phúc Đức',
      },
      {
        count: 6,
        summary:
          '+8 Giá trị gốc nhóm Thánh Vật · +6 đến +10 tỉ lệ xuất hiện · +8.80× Ký hiệu · +7.00× Đội hình · +24 Phúc Đức · +90% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+15 Giá trị gốc nhóm Thánh Vật · +8 đến +13 tỉ lệ xuất hiện · +18.00× Ký hiệu · +14.40× Đội hình · +38 Phúc Đức · +210% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+18 Giá trị gốc nhóm Thánh Vật · +11 đến +17 tỉ lệ xuất hiện · +32.00× Ký hiệu · +25.60× Đội hình · +54 Phúc Đức · +380% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+26 Giá trị gốc nhóm Thánh Vật · +14 đến +22 tỉ lệ xuất hiện · +52.00× Ký hiệu · +41.60× Đội hình · +74 Phúc Đức · +620% thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Constantin Valdor): +38 Giá trị gốc nhóm Thánh Vật · +18 đến +28 tỉ lệ xuất hiện · +92.0× Ký hiệu · +73.6× Đội hình · +100 Phúc Đức · +1350% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Hào Quang Thuần Khiết',
        description:
          'Nếu tất cả đội hình trúng trong lượt đều chứa Thánh Vật, chúng sẽ tỏa sáng vàng kim.\nThưởng thêm +35% đến +85% tiền đội hình (tăng theo mốc Binh Chủng).',
      },
    ],
  },
  geometer: {
    id: 'geometer',
    name: 'Triều Đại Necron',
    tagline:
      'Tăng mạnh tiền thưởng cho các đội hình lớn từ 4 ô trở lên và EXTERMINATUS.\nMốc (4)+ mở Tia Hủy Diệt Gauss quét hàng/cột trống.',
    accentHex: '#38BDF8',
    breakpoints: [
      {
        count: 2,
        summary:
          '+0.55× Ký hiệu · +0.85× Đội hình · +0.3 giá trị Tuyến Ngang-3 · +0.6 giá trị Mũi Chéo-3 và Cột Dọc-3',
      },
      {
        count: 4,
        summary:
          '+2.60× Ký hiệu · +4.00× Đội hình · +14 Phúc Đức · +2.5 giá trị mọi đội hình từ 4 ô',
      },
      {
        count: 6,
        summary:
          '+7.50× Ký hiệu · +10.50× Đội hình · +26 Phúc Đức · +6.5 giá trị mọi đội hình từ 4 ô · +90% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+13.50× Ký hiệu · +18.00× Đội hình · +38 Phúc Đức · +12.0 giá trị mọi đội hình từ 4 ô và EXTERMINATUS · +170% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+23.00× Ký hiệu · +30.00× Đội hình · +52 Phúc Đức · +16.0 giá trị mọi đội hình từ 4 ô và EXTERMINATUS · +300% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+36.00× Ký hiệu · +46.00× Đội hình · +68 Phúc Đức · +24.0 giá trị mọi đội hình từ 4 ô và EXTERMINATUS · +450% thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Szarekh Vô Ngôn): +78.0× Ký hiệu · +82.0× Đội hình · +90 Phúc Đức · +6 giá trị gốc mọi ký hiệu · +36.0 giá trị mọi đội hình từ 4 ô và EXTERMINATUS · +1.250% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Tia Hủy Diệt Gauss',
        description:
          'Sau khi tính điểm đội hình, xét toàn bộ 3 hàng ngang và 5 cột dọc.\nHàng hoặc cột nào không có ô trúng nào sẽ bị tia Gauss quét sạch.\nTrả tiền trực tiếp theo giá trị các ký hiệu bị quét.',
      },
    ],
  },
  fortune: {
    id: 'fortune',
    name: 'Tiên Tri Aeldari',
    tagline:
      'Mỗi lượt trúng sẽ gieo Quẻ Tiên Tri: có 50% cơ hội Bạo kích thưởng cực lớn hoặc 50% bị giảm ×0.75.\nNgoài ra có cơ hội rơi thêm Lệnh Ấn khi trúng đội hình lớn.',
    accentHex: '#A855F7',
    breakpoints: [
      {
        count: 2,
        summary:
          '+10 Phúc Đức · +0.50× Ký hiệu · +0.40× Đội hình · 6% rơi +1 Lệnh Ấn khi trúng đội hình từ 4 ô · Quẻ Tiên Tri: 50% ×1.75 / 50% ×0.75',
      },
      {
        count: 4,
        summary:
          '+20 Phúc Đức · +2.60× Ký hiệu · +2.10× Đội hình · 12% rơi +1 Lệnh Ấn · Quẻ Tiên Tri: 50% ×2.10 / 50% ×0.75',
      },
      {
        count: 6,
        summary:
          '+34 Phúc Đức · +7.50× Ký hiệu · +6.00× Đội hình · +2 tỉ lệ Cơ Giáo & Plasma · +3 tỉ lệ Aquila · 20% rơi +1 Lệnh Ấn · +85% thưởng cuối · Quẻ Tiên Tri: 50% ×2.55 / 50% ×0.75',
      },
      {
        count: 8,
        summary:
          '+52 Phúc Đức · +18.00× Ký hiệu · +14.40× Đội hình · +4 giá trị gốc nhóm Thánh Vật · +3 tỉ lệ Cơ Giáo & Plasma · +4 tỉ lệ Aquila · 28% rơi +1 Lệnh Ấn · +210% thưởng cuối · Quẻ Tiên Tri: 50% ×3.20 / 50% ×0.75',
      },
      {
        count: 10,
        summary:
          '+72 Phúc Đức · +28.00× Ký hiệu · +22.40× Đội hình · +7 giá trị gốc nhóm Thánh Vật · +5 tỉ lệ Cơ Giáo & Plasma · +6 tỉ lệ Aquila · 36% rơi +1 Lệnh Ấn · +320% thưởng cuối · Quẻ Tiên Tri: 50% ×3.85 / 50% ×0.75',
      },
      {
        count: 12,
        summary:
          '+100 Phúc Đức · +46.00× Ký hiệu · +36.80× Đội hình · +11 giá trị gốc nhóm Thánh Vật · +7 tỉ lệ Cơ Giáo & Plasma · +9 tỉ lệ Aquila · 42% rơi +1 Lệnh Ấn · +540% thưởng cuối · Quẻ Tiên Tri: 50% ×4.40 / 50% ×0.75',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Eldrad Ulthran): +135 Phúc Đức · +76.0× Ký hiệu · +60.8× Đội hình · +22 giá trị gốc nhóm Thánh Vật · +10 tỉ lệ Cơ Giáo & Plasma · +12 tỉ lệ Aquila · 45% rơi +1 Lệnh Ấn · +1250% thưởng cuối · ×1.30 tổng thưởng toàn bàn · Quẻ Tiên Tri: 50% ×5.20 / 50% ×0.75',
      },
    ],
  },
  clockwork: {
    id: 'clockwork',
    name: 'Adeptus Mechanicus',
    tagline:
      'Tăng số lượt quay mỗi Đợt và sức chứa Nút Khai Hỏa.\nTừ mốc (4)+, mỗi lần bấm Nút Khai Hỏa sẽ tăng mạnh tổng thưởng suốt Đợt đó (từ mốc 8+ cộng thêm giá trị gốc mọi ký hiệu).',
    accentHex: '#F97316',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1 lượt mỗi Đợt · +1 năng lượng tối đa Nút Khai Hỏa · +0.55× Ký hiệu · +0.44× Đội hình',
      },
      {
        count: 4,
        summary:
          '+2 lượt mỗi Đợt · +2 năng lượng tối đa Nút Khai Hỏa · Mỗi lần bấm Nút Khai Hỏa: +16% thưởng suốt Đợt (trần ×2.25) · +3.25× Ký hiệu · +2.60× Đội hình · +14 Phúc Đức · +5 Giáp mỗi Chiến Dịch',
      },
      {
        count: 6,
        summary:
          '+3 lượt mỗi Đợt · +2 năng lượng tối đa Nút Khai Hỏa · Mỗi lần bấm Nút Khai Hỏa: +28% thưởng suốt Đợt (trần ×2.25) · +11.20× Ký hiệu · +8.96× Đội hình · +27 Phúc Đức · +165% thưởng cuối · +8 Giáp/CD · Giảm 10% ST Sinh Lực',
      },
      {
        count: 8,
        summary:
          '+4 lượt mỗi Đợt · +3 năng lượng tối đa Nút Khai Hỏa · Mỗi lần bấm Nút Khai Hỏa: +40% thưởng suốt Đợt (trần ×2.25) và +2 giá trị mọi ký hiệu (tối đa 5 lần) · +25.50× Ký hiệu · +20.40× Đội hình · +45 Phúc Đức · +375% thưởng cuối · +12 Giáp/CD · Giảm 15% ST Sinh Lực',
      },
      {
        count: 10,
        summary:
          '+6 lượt mỗi Đợt · +4 năng lượng tối đa Nút Khai Hỏa · Mỗi lần bấm Nút Khai Hỏa: +55% thưởng suốt Đợt (trần ×2.45) và +3 giá trị mọi ký hiệu (tối đa 5 lần) · +46.00× Ký hiệu · +36.80× Đội hình · +67 Phúc Đức · +700% thưởng cuối · +16 Giáp/CD · Giảm 20% ST Sinh Lực',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Belisarius Cawl): +8 lượt mỗi Đợt · +5 năng lượng tối đa Nút Khai Hỏa · Mỗi lần bấm Nút Khai Hỏa: +65% thưởng suốt Đợt (trần ×2.65) và +5 giá trị mọi ký hiệu (tối đa 5 lần) · +78.0× Ký hiệu · +62.4× Đội hình · +89 Phúc Đức · +1120% thưởng cuối · +22 Giáp/CD · Giảm 25% ST Sinh Lực',
      },
    ],
  },
  tycoon: {
    id: 'tycoon',
    name: 'Thương Đoàn Rogue',
    tagline:
      'Kiếm thêm Throne từ lãi suất cuối mỗi Đợt và giảm giá mua XP / Đổi Quân Nhu.\nGiữ lại một phần Throne mang sang Chiến Dịch sau.',
    accentHex: '#14B8A6',
    breakpoints: [
      {
        count: 2,
        summary:
          'Lãi +2.5% Throne cuối Đợt (trần 2% Thuế) · Giảm 6% phí Đổi Quân Nhu · Két giữ tối đa 20% Thuế kỳ sau · +0.70× Ký hiệu · +0.56× Đội hình',
      },
      {
        count: 4,
        summary:
          'Lãi +4.5% Throne cuối Đợt (trần 3.2% Thuế) · Giảm 12% giá mua XP và Đổi Quân Nhu · +1 Lệnh Ấn khi nộp thuế sớm · Két giữ tối đa 26% Thuế kỳ sau · +1 giá trị mọi ký hiệu · +4.80× Ký hiệu · +3.80× Đội hình · +14 Phúc Đức',
      },
      {
        count: 6,
        summary:
          'Lãi +7% Throne cuối Đợt (trần 4.5% Thuế) · Giảm 18% giá mua XP và Đổi Quân Nhu · +2 Lệnh Ấn khi nộp thuế sớm · Két giữ tối đa 36% Thuế kỳ sau · +4 giá trị mọi ký hiệu · +16.0× Ký hiệu · +12.8× Đội hình · +28 Phúc Đức · +140% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Lãi +10% Throne cuối Đợt (trần 6% Thuế) · Giảm 24% giá mua XP và Đổi Quân Nhu · +3 Lệnh Ấn khi nộp thuế sớm · Két giữ tối đa 46% Thuế kỳ sau · +6 giá trị mọi ký hiệu · +26.0× Ký hiệu · +20.8× Đội hình · +44 Phúc Đức · +260% thưởng cuối',
      },
      {
        count: 10,
        summary:
          'Lãi +13% Throne cuối Đợt (trần 7.5% Thuế) · Giảm 30% giá mua XP và Đổi Quân Nhu · +3 Lệnh Ấn khi nộp thuế sớm · Két giữ tối đa 48% Thuế kỳ sau · +9 giá trị mọi ký hiệu · +48.0× Ký hiệu · +38.4× Đội hình · +62 Phúc Đức · +520% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Von Valancius): Lãi +16% Throne cuối Đợt (trần 9% Thuế) · Giảm 35% giá mua XP và Đổi Quân Nhu · +4 Lệnh Ấn khi nộp thuế sớm · Két giữ tối đa 50% Thuế kỳ sau · +12 giá trị mọi ký hiệu · +78.0× Ký hiệu · +62.4× Đội hình · +80 Phúc Đức · +900% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Tung Đồng Xu Thương Đoàn',
        description:
          'Mỗi lần nộp thuế xong và sang Chiến Dịch mới, tung 1 đồng xu 50/50 giữa màn hình.\nRa Xấp: không nhận thêm.\nRa Ngửa: cộng ngay +20% số Throne đang có.',
      },
    ],
  },
  cursed: {
    id: 'cursed',
    name: 'Huyết Thệ Cuồng Chiến',
    tagline:
      'Khorne (số thiêng 8): Cấm Giáp và chịu thêm Huyết Thuế, đổi lại hồi tối đa +2 Sinh Lực mỗi lượt quay khi có đội hình trúng.\nCứ mỗi 8 lượt quay: lượt 7 Khorne cười (-10% Throne, trần 10% Thuế Chiến Dịch, +1 lượt miễn phí), lượt 8 Khorne vung rìu đập nát bàn thay bằng Jackpot Đầu Lâu Đỏ.\nKhắc Tzeentch (-20% chỉ số & tổng thưởng cuối nếu thiếu Bắt tay tạm thời).',
    accentHex: '#EF4444',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.05× Ký hiệu · +0.84× Đội hình · Hồi tối đa +2 SL/lượt · Đầu Lâu Đỏ 2 Φ/ô (lượt 8, ×0.22) · Cái giá: Cấm Giáp, +7% Huyết Thuế mỗi lượt',
      },
      {
        count: 4,
        summary:
          '+4.40× Ký hiệu · +3.52× Đội hình · +18 Phúc Đức · +35% thưởng cuối · Hồi tối đa +2 SL/lượt · Đầu Lâu Đỏ 5 Φ/ô (lượt 8, ×0.38) · Cái giá: Cấm Giáp, +10% Huyết Thuế mỗi lượt',
      },
      {
        count: 6,
        summary:
          '+16.00× Ký hiệu · +12.80× Đội hình · +35 Phúc Đức · +180% thưởng cuối · Hồi tối đa +2 SL/lượt · Đầu Lâu Đỏ 8 Φ/ô (lượt 8, ×0.60) · Giảm 10% sát thương Sinh Lực · Cái giá: Cấm Giáp, +13% Huyết Thuế mỗi lượt',
      },
      {
        count: 8,
        summary:
          '+36.00× Ký hiệu · +28.80× Đội hình · +58 Phúc Đức · +4 giá trị gốc nhóm Thánh Vật · +400% thưởng cuối · Hồi tối đa +2 SL/lượt · Đầu Lâu Đỏ 13 Φ/ô (lượt 8, ×0.82) · Giảm 16% sát thương Sinh Lực · Cái giá: Cấm Giáp, +15% Huyết Thuế mỗi lượt',
      },
      {
        count: 11,
        summary:
          '+68.00× Ký hiệu · +54.40× Đội hình · +86 Phúc Đức · +8 giá trị gốc nhóm Thánh Vật · +800% thưởng cuối · Nhân ×1.20 tổng thưởng · Hồi tối đa +2 SL/lượt · Đầu Lâu Đỏ 17 Φ/ô (lượt 8, ×0.98) · Giảm 24% sát thương Sinh Lực · Cái giá: Cấm Giáp, +17% Huyết Thuế mỗi lượt',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (13 Thánh Tích khác tên + Angron Huyết Thần): +96.0× Ký hiệu · +76.8× Đội hình · +118 Phúc Đức · +12 giá trị gốc nhóm Thánh Vật · +1160% thưởng cuối · Nhân ×1.32 tổng thưởng · Hồi tối đa +2 SL/lượt · Đầu Lâu Đỏ 22 Φ/ô (lượt 8, ×1.10) · Giảm 30% sát thương Sinh Lực · Cái giá: Cấm Giáp, +20% Huyết Thuế mỗi lượt',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 2,
        name: 'Chu Kỳ 8 Lượt: Cười & Rìu Đầu Lâu Đỏ',
        description:
          'Nội tại: Không thể nhận Giáp (Giáp cũ/mới tự vỡ ngay), chịu thêm Huyết Thuế, đổi lại hồi tối đa +2 Sinh Lực mỗi lượt quay khi có đội hình trúng.\nLượt thứ 7: Khorne cười vang, rút 10% Throne đang giữ (tối đa 10% Thuế Chiến Dịch) và tặng +1 lượt quay miễn phí.\nLượt thứ 8: Khorne tức giận trừ 8 Sinh Lực (không gây tử vong, bỏ qua hồi độc Nurgle), vung rìu đập nát toàn bộ 15 ô trên bàn (kể cả Xiềng Xích Trùm & 3 Ngôi Sao), thay bằng 1 Jackpot toàn Đầu Lâu Đỏ — giá trị riêng 2–22 Φ/ô tăng dần theo mốc.',
      },
    ],
  },
  hex666: {
    id: 'hex666',
    name: 'Ngôi Sao Hỗn Mang',
    tagline:
      'Khai thác biểu tượng Ngôi Sao Hỗn Mang (chỉ rơi ở 3 ô giữa từ Chiến Dịch 10, trần 24%).\nCàng thấy nhiều càng mạnh (tối đa 50); mốc (6)+ đảo ngược hình phạt Throne và giảm 45–55% sát thương Sinh Lực (100% ở ★12).',
    accentHex: '#F43F5E',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.50× Ký hiệu · +0.06× Ký hiệu mỗi Ngôi Sao đã thấy (tối đa 50) · +1.20× Đội hình · +9 Phúc Đức · Giảm 35% Throne mất khi rơi 3 Ngôi Sao Hỗn Mang · Mỗi Ngôi Sao tự trả thêm Throne',
      },
      {
        count: 4,
        summary:
          '+1.8% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +5.40× Ký hiệu (+0.14× mỗi Ngôi Sao, trần 50) · +4.32× Đội hình (+0.11× mỗi Ngôi Sao) · +20 Phúc Đức · +65% thưởng cuối · Giảm 62% Throne mất khi rơi 3 Ngôi Sao Hỗn Mang',
      },
      {
        count: 6,
        summary:
          '+3.2% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +16.5× Ký hiệu (+0.23× mỗi Ngôi Sao, trần 50) · +13.2× Đội hình (+0.18× mỗi Ngôi Sao) · +36 Phúc Đức · +195% thưởng cuối · Giảm 45% sát thương SL khi đảo ngược 3 Ngôi Sao',
      },
      {
        count: 8,
        summary:
          '+4.5% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +30.0× Ký hiệu (+0.30× mỗi Ngôi Sao, trần 50) · +24.0× Đội hình (+0.24× mỗi Ngôi Sao) · +50 Phúc Đức · +360% thưởng cuối · Giảm 50% sát thương SL khi đảo ngược 3 Ngôi Sao',
      },
      {
        count: 10,
        summary:
          '+5.8% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +43.0× Ký hiệu (+0.36× mỗi Ngôi Sao, trần 50) · +34.4× Đội hình (+0.28× mỗi Ngôi Sao) · +62 Phúc Đức · +500% thưởng cuối · Giảm 55% sát thương SL khi đảo ngược 3 Ngôi Sao',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Abaddon Hủy Diệt): +7.5% tỉ lệ ra Ngôi Sao Hỗn Mang · +62.0× Ký hiệu (+0.42× mỗi Ngôi Sao, tối đa 50) · +49.6× Đội hình (+0.34× mỗi Ngôi Sao) · +78 Phúc Đức · +780% thưởng cuối · Miễn 100% sát thương SL khi rơi 3 Ngôi Sao',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 6,
        name: 'Đảo Ngược Lời Nguyền',
        description:
          'Khi rơi 3 Ngôi Sao Hỗn Mang ở 3 ô giữa, bạn không bị trừ Throne của Đợt và được giảm 45–55% sát thương Sinh Lực (miễn 100% ở ★12 hoặc khi có Abaddon).\nThay vào đó nhận thưởng ngay +65% tổng thưởng Đợt (tối đa 12% Thuế).\nNếu lặp lại trong cùng Đợt, phần thưởng giảm còn 50% rồi 25%.',
      },
    ],
  },
  scholar: {
    id: 'scholar',
    name: 'Thư Viện Astartes',
    tagline:
      'Giúp lên Quân Hàm nhanh để mở thêm ô chứa Thánh Tích.\nQuân Hàm càng cao thì sức mạnh cộng thêm càng lớn.',
    accentHex: '#60A5FA',
    breakpoints: [
      {
        count: 2,
        summary:
          'Giảm 8% giá mua XP · +1 XP mỗi Chiến Dịch · +1.45× Ký hiệu (+0.20× mỗi Cấp) · +1.16× Đội hình (+0.16× mỗi Cấp) · +6 Phúc Đức',
      },
      {
        count: 4,
        summary:
          'Giảm 14% giá mua XP · +2 XP mỗi Chiến Dịch · +5.10× Ký hiệu (+0.50× mỗi Cấp) · +4.08× Đội hình (+0.40× mỗi Cấp) · +9 Phúc Đức (+1.6 mỗi Cấp) · +35% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Giảm 20% giá mua XP · +4 XP mỗi Chiến Dịch · +15.5× Ký hiệu (+1.12× mỗi Cấp) · +12.4× Đội hình (+0.90× mỗi Cấp) · +13 Phúc Đức (+2.8 mỗi Cấp) · +220% thưởng cuối (+26%/cấp trên 8)',
      },
      {
        count: 8,
        summary:
          'Giảm 26% giá mua XP · +6 XP mỗi Chiến Dịch · +26.0× Ký hiệu (+1.62× mỗi Cấp) · +20.8× Đội hình (+1.30× mỗi Cấp) · +0.6 giá trị mọi ký hiệu mỗi Cấp · +14 Phúc Đức (+3.6 mỗi Cấp) · +450% thưởng cuối (+42%/cấp trên 8)',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Tigurius): Giảm 32% giá mua XP · +8 XP mỗi Chiến Dịch · +47.0× Ký hiệu (+1.92× mỗi Cấp) · +37.6× Đội hình (+1.54× mỗi Cấp) · +1.05 giá trị mọi ký hiệu mỗi Cấp · +16 Phúc Đức (+5.4 mỗi Cấp) · +980% thưởng cuối (+38%/cấp trên 8)',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Sấm Sét Tri Thức',
        description: 'Cứ mỗi 10 lượt quay, tự động cộng miễn phí +1 XP.',
      },
      {
        unlockCount: 6,
        name: 'Đọc Trộm Warp',
        description: 'Mỗi khi rơi 3 Ngôi Sao Hỗn Mang ở 3 ô giữa, nhận ngay +1 XP.',
      },
    ],
  },
  alchemist: {
    id: 'alchemist',
    name: 'Biologis Magos',
    tagline:
      'Sức mạnh tăng theo số Cổ Vật STC bạn đã sở hữu.\nCàng khai quật nhiều STC thì chỉ số càng áp đảo.',
    accentHex: '#C084FC',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.30× Ký hiệu (+0.40× mỗi STC) · +1.04× Đội hình (+0.32× mỗi STC) · +5 Phúc Đức',
      },
      {
        count: 4,
        summary:
          '+4.40× Ký hiệu (+0.96× mỗi STC) · +3.52× Đội hình (+0.77× mỗi STC) · +11 Phúc Đức (+2.2 mỗi STC) · +32% thưởng cuối',
      },
      {
        count: 6,
        summary:
          '+11.4× Ký hiệu (+1.60× mỗi STC) · +9.12× Đội hình (+1.28× mỗi STC) · +19 Phúc Đức (+3 mỗi STC) · +3 giá trị mọi ký hiệu · +168% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+19.8× Ký hiệu (+2.25× mỗi STC) · +15.84× Đội hình (+1.80× mỗi STC) · +27 Phúc Đức (+3.6 mỗi STC) · +6 giá trị mọi ký hiệu · +330% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+28.5× Ký hiệu (+3.00× mỗi STC) · +22.8× Đội hình (+2.40× mỗi STC) · +35 Phúc Đức (+3.9 mỗi STC) · +10 giá trị mọi ký hiệu · +510% thưởng cuối',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (11 Thánh Tích khác tên + Archmagos Biologis): +37.0× Ký hiệu (+3.55× mỗi STC) · +29.6× Đội hình (+2.84× mỗi STC) · +45 Phúc Đức (+4.1 mỗi STC) · +14 giá trị mọi ký hiệu · Mỗi STC Nâng Cấp cộng thêm +2 giá trị mọi ký hiệu & +8% thưởng cuối (tối đa +48%) · +830% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Tái Cấu Trúc STC',
        description:
          'Mỗi khi mở bảng chọn Cổ Vật STC (sau Chiến Dịch 2, 5, 8, 12...), nhận thêm +1 lượt Đổi Lại miễn phí cho mỗi ô (tổng 2/2 lượt đổi).',
      },
      {
        unlockCount: 6,
        name: 'STC Nâng Cấp',
        description:
          'Khi mở bảng chọn Cổ Vật STC, 1 trong 3 ô được nâng cấp đặc biệt.\nÔ đó giữ nguyên hiệu ứng gốc và cộng thêm 1 nhãn chỉ số vĩnh viễn.',
      },
    ],
  },

  // ============ SPECIAL MECHANIC TRAITS ============
  ambush: {
    id: 'ambush',
    name: 'Raven Guard',
    tagline:
      'Chủ động bỏ qua các đội hình nhỏ để tích chuỗi Phục Kích qua mỗi lượt trượt (cần mốc 2+ mới kích hoạt).\nMỗi lượt trượt tăng +25%–40% tỉ lệ ép đội hình chữ L / chéo ở lượt kế tiếp.',
    accentHex: '#FB923C',
    breakpoints: [
      {
        count: 2,
        summary:
          'Bỏ qua Tuyến Ngang-3 · +1.05× Ký hiệu · +0.84× Đội hình · Mỗi lượt trượt cộng +10 Phúc Đức · Mỗi lượt trượt tích +0.50× hệ số Phục Kích (trần ×4.8)',
      },
      {
        count: 4,
        summary:
          'Bỏ qua Ngang-3 và Cột Dọc-3 · +4.80× Ký hiệu · +3.84× Đội hình · +30% thưởng cuối · Mỗi lượt trượt cộng +16 Phúc Đức · Mỗi lượt trượt tích +0.95× Phục Kích (trần ×6.2) · 25% hoàn +1 lượt khi trượt',
      },
      {
        count: 6,
        summary:
          'Có nút bật/tắt Ẩn Sát (bỏ qua Mũi Chéo-3; lượt không có đội hình ≥5 ô giữ & cộng +1 chuỗi ẩn thân, chỉ kích nổ Phục Kích trên đội hình ≥5 ô) · +14.80× Ký hiệu · +11.84× Đội hình · +220% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) +24 Phúc Đức · +1.85× Phục Kích (trần ×8.8) · 33% hoàn lượt · Giữ 30% chuỗi',
      },
      {
        count: 8,
        summary:
          'Tùy chọn Ẩn Sát ≥5 ô · +34.00× Ký hiệu · +27.20× Đội hình · +620% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) cộng +32 Phúc Đức · Tích +2.40× Phục Kích (trần ×10.8) · 42% hoàn +1 lượt khi trượt · Giữ lại 35% chuỗi sau khi nổ',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (9 Thánh Tích khác tên + Corvus Corax): +54.0× Ký hiệu · +43.2× Đội hình · +6 giá trị gốc mọi ký hiệu · +1.140% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) cộng +42 Phúc Đức · Tích +3.00× Phục Kích (trần ×12.6) · 50% hoàn +1 lượt khi trượt · Giữ lại 40% chuỗi sau khi nổ',
      },
    ],
  },
  harmony: {
    id: 'harmony',
    name: 'Ultramarines',
    tagline:
      'Càng kích hoạt nhiều Binh Chủng khác nhau cùng lúc thì càng mạnh (tính tối đa 9 Binh Chủng).\nMốc (4)+ mở Vòng Lam Ω (×1.35 & tái quay miễn phí 1 hàng ngang) cùng Giáp phòng tuyến Codex Astartes.',
    accentHex: '#2DD4BF',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.35× Ký hiệu · +1.08× Đội hình · Mỗi Binh Chủng đang kích hoạt (tối đa 9): +0.65× Ký hiệu, +0.52× Đội hình, +3.5 Phúc Đức',
      },
      {
        count: 4,
        summary:
          '+5.20× Ký hiệu · +4.16× Đội hình · +12 Phúc Đức · +1 giá trị mọi ký hiệu · +4 Giáp mỗi Chiến Dịch · Mỗi Binh Chủng đang kích hoạt (tối đa 9): +1.85× Ký hiệu, +1.48× Đội hình, +5 Phúc Đức · +55% thưởng cuối (+10% mỗi Binh Chủng)',
      },
      {
        count: 6,
        summary:
          '+16.5× Ký hiệu · +13.2× Đội hình · +20 Phúc Đức · +3 giá trị mọi ký hiệu · +8 Giáp mỗi Chiến Dịch · Mỗi Binh Chủng đang kích hoạt: +4.00× Ký hiệu, +3.20× Đội hình, +7.5 Phúc Đức · +200% thưởng cuối (+28% mỗi Binh Chủng)',
      },
      {
        count: 8,
        summary:
          '+35.0× Ký hiệu · +28.0× Đội hình · +28 Phúc Đức · +6 giá trị mọi ký hiệu · +12 Giáp/CD · Giảm 10% ST Sinh Lực · Mỗi Binh Chủng đang kích hoạt: +6.80× Ký hiệu, +5.44× Đội hình, +9.5 Phúc Đức · +440% thưởng cuối (+52% mỗi Binh Chủng)',
      },
      {
        count: 10,
        summary:
          '+50.0× Ký hiệu · +40.0× Đội hình · +34 Phúc Đức · +10 giá trị mọi ký hiệu · +16 Giáp/CD · Giảm 12% ST Sinh Lực · Mỗi Binh Chủng đang kích hoạt: +8.60× Ký hiệu, +6.88× Đội hình, +10.5 Phúc Đức · +720% thưởng cuối (+65% mỗi Binh Chủng)',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Roboute Guilliman): +72.0× Ký hiệu · +57.6× Đội hình · +42 Phúc Đức · +14 giá trị mọi ký hiệu · +22 Giáp/CD · Giảm 15% ST Sinh Lực · Mỗi Binh Chủng đang kích hoạt (tối đa 9): +11.0× Ký hiệu, +8.80× Đội hình, +12.5 Phúc Đức · +1200% thưởng cuối (+85% mỗi Binh Chủng) · Khi kích hoạt ≥ 5 Binh Chủng: ×1.40 tổng thưởng toàn bàn',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Vòng Lam Ω (Oath of Moment)',
        description:
          'Đầu mỗi lượt quay, đánh dấu Vòng Lam Ω lên 1 hàng ngang ngẫu nhiên (miễn nhiễm Xiềng Xích Trùm tại hàng đó và ×1.35 thưởng cho mọi đội hình đi qua hàng Ω).\nSau khi chạy xong mọi biến đổi trên bảng, nếu hàng Ω vẫn không có ô trúng nào, riêng hàng đó sẽ được Tái Quay miễn phí 1 lần.',
      },
    ],
  },
  tribute: {
    id: 'tribute',
    name: 'Thuế Thập Phân',
    tagline:
      'Tích Điểm Cống Phẩm mỗi lượt quay (càng cao ở Đợt 2 và Đợt 3).\nMua Hòm để nạp Lượt Quay Thập Luân (1–5 ký hiệu Hòm, mở Hòm lớn giữa màn hình; chỉ trừ đúng giá mốc chọn) hoặc giữ điểm nuôi Thánh Quang.',
    accentHex: '#FACC15',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở chọn Hòm Thập Luân (biến lượt quay tiếp theo thành Lượt Quay Thập Luân 1–5 Hòm, không ghép đội hình) · +0.40× Ký hiệu · +0.32× Đội hình · Giữ điểm qua kỳ tăng +8% tốc độ điểm mỗi kỳ (tối đa 5 kỳ) · Thánh Quang (mỗi 100 điểm, tối đa 6 tầng): +0.10× Ký hiệu, +0.08× Đội hình, +1 Phúc Đức',
      },
      {
        count: 4,
        summary:
          'Tốc độ nhận điểm +37% (+10% mỗi kỳ giữ) · +2.60× Ký hiệu · +2.08× Đội hình · +10 Phúc Đức · Thánh Quang (mỗi 100 điểm, tối đa 6 tầng): +0.22× Ký hiệu, +0.18× Đội hình, +1 Phúc Đức',
      },
      {
        count: 6,
        summary:
          'Tốc độ nhận điểm +77% (+13% mỗi kỳ giữ) · +9.50× Ký hiệu · +7.60× Đội hình · +22 Phúc Đức · Thánh Quang (mỗi 100 điểm): +0.40× KH, +0.32× ĐH, +2 PĐ · Mỗi 15 điểm đang giữ: +1% tổng thưởng cuối (tối đa +30%) · +85% thưởng cuối (+115% khi giữ ≥ 450 điểm)',
      },
      {
        count: 8,
        summary:
          'Tốc độ nhận điểm +129% (+16% mỗi kỳ giữ) · +32.0× Ký hiệu · +25.6× Đội hình · +44 Phúc Đức · Thánh Quang (mỗi 100 điểm): +0.80× KH, +0.64× ĐH, +3 PĐ · Mỗi 15 điểm đang giữ: +1% tổng thưởng cuối (tối đa +45%) · +440% thưởng cuối',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (9 Thánh Tích khác tên + Malcador Ấn Quan): Tốc độ điểm +200% (+20% mỗi kỳ giữ) · +76.0× Ký hiệu · +60.8× Đội hình · +76 Phúc Đức · Thánh Quang (mỗi 100 điểm, tối đa 14 tầng): +1.25× KH, +1.00× ĐH, +4 PĐ · Mỗi 15 điểm đang giữ: +1% tổng thưởng cuối (tối đa +65%) · +1120% thưởng cuối',
      },
    ],
  },
  contraband: {
    id: 'contraband',
    name: 'Tòa Dị Giáo Đen',
    tagline:
      'Thu thập Lệnh Đen từ các lượt trúng, nộp thuế sớm và diệt Trùm.\nDùng Lệnh Đen mua vũ khí phá Trùm & đồ cấm tại Kho Mật.',
    accentHex: '#34D399',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở Kho Mật Bậc 1 · Bản Đồ Kho Mật đạt 35% hiệu lực · +1.30× Ký hiệu · +1.04× Đội hình · Nhận Lệnh Đen: +1 mỗi lượt trúng, +1 mỗi đội hình từ 4 ô · Nhận Lệnh Đen: +3 cuối Đợt, +8 diệt Trùm, +6 nộp thuế sớm',
      },
      {
        count: 4,
        summary:
          'Mở Kho Mật Bậc 2 · Bản Đồ Kho Mật đạt 55% hiệu lực · Giảm 16% giá Kho Mật · +5.40× Ký hiệu · +4.32× Đội hình · +15 Phúc Đức · +45% thưởng cuối · Nhận Lệnh Đen: +2 mỗi lượt trúng, +2 mỗi đội hình từ 4 ô · Nhận Lệnh Đen: +5 cuối Đợt, +14 diệt Trùm, +12 nộp sớm',
      },
      {
        count: 6,
        summary:
          'Mở Kho Mật Bậc 3 · Bản Đồ Kho Mật đạt 75% hiệu lực · Giảm 24% giá Kho Mật · +16.0× Ký hiệu · +12.8× Đội hình · +28 Phúc Đức · +200% thưởng cuối · Nhận Lệnh Đen: +3 mỗi lượt trúng, +4 mỗi đội hình từ 4 ô · Nhận Lệnh Đen: +8 cuối Đợt, +22 diệt Trùm, +20 nộp sớm',
      },
      {
        count: 8,
        summary:
          'Mở khóa 100% hiệu lực Bản Đồ Kho Mật · Giảm 28% giá Kho Mật · +29.0× Ký hiệu · +23.2× Đội hình · +40 Phúc Đức · +400% thưởng cuối · Nhận Lệnh Đen: +5 mỗi lượt trúng, +6 mỗi đội hình từ 4 ô · Nhận Lệnh Đen: +14 cuối Đợt, +34 diệt Trùm, +30 nộp sớm',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Inquisitor Eisenhorn): 100% hiệu lực Bản Đồ Kho Mật · Giảm 36% giá Kho Mật · +68.0× Ký hiệu · +54.4× Đội hình · +66 Phúc Đức · +900% thưởng cuối · Nhận Lệnh Đen: +7 mỗi lượt trúng, +9 đội hình lớn · Nhận Lệnh Đen: +20 cuối Đợt, +48 diệt Trùm, +40 nộp sớm',
      },
    ],
  },
  blessed: {
    id: 'blessed',
    name: 'Adepta Sororitas',
    tagline:
      'Chọn 1 trong 7 ký hiệu để Thánh Hóa.\nKý hiệu được chọn sẽ xuất hiện thường xuyên hơn và tăng mạnh giá trị gốc.',
    accentHex: '#F472B6',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chọn 1 ký hiệu Thánh Hóa · +3 tỉ lệ xuất hiện · +1 Giá trị gốc · +0.35× Ký hiệu · +0.28× Đội hình',
      },
      {
        count: 2,
        summary:
          'Ký hiệu Thánh Hóa: +4 tỉ lệ xuất hiện · +2 Giá trị gốc · +1.30× Ký hiệu · +1.04× Đội hình',
      },
      {
        count: 3,
        summary:
          'Ký hiệu Thánh Hóa: +6 tỉ lệ xuất hiện · +3 Giá trị gốc · +2.00× Ký hiệu · +1.60× Đội hình · +10 Phúc Đức',
      },
      {
        count: 4,
        summary:
          'Ký hiệu Thánh Hóa: +7 tỉ lệ xuất hiện · +4 Giá trị gốc · +3.80× Ký hiệu · +3.04× Đội hình · +18 Phúc Đức · +35% thưởng cuối',
      },
      {
        count: 5,
        summary:
          'Ký hiệu Thánh Hóa: +10 tỉ lệ xuất hiện · +6 Giá trị gốc · +7.50× Ký hiệu · +6.00× Đội hình · +26 Phúc Đức · +85% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Ký hiệu Thánh Hóa: +11 tỉ lệ xuất hiện · +7 Giá trị gốc · +13.50× Ký hiệu · +10.80× Đội hình · +34 Phúc Đức · +155% thưởng cuối',
      },
      {
        count: 7,
        summary:
          'Ký hiệu Thánh Hóa: +12 tỉ lệ xuất hiện · +8 Giá trị gốc · +25.50× Ký hiệu · +20.40× Đội hình · +44 Phúc Đức · +300% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Ký hiệu Thánh Hóa: +14 tỉ lệ xuất hiện · +9 Giá trị gốc · +38.00× Ký hiệu · +30.40× Đội hình · +52 Phúc Đức · +450% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Thánh Celestine): Ký hiệu Thánh Hóa: +18 tỉ lệ xuất hiện · +12 Giá trị gốc · +74.0× Ký hiệu · +59.2× Đội hình · +75 Phúc Đức · +840% thưởng cuối',
      },
    ],
  },
  doomsday_dice: {
    id: 'doomsday_dice',
    name: 'Xúc Xắc Biến Ảo',
    tagline:
      'Tzeentch (số thiêng 9): Tung Xúc Xắc biến các ô lẻ thành ký hiệu mạnh nhất trên bàn.\nĐủ 9 Điểm Biến Hóa sẽ nổ Bão Tâm Linh nâng bậc ô & cộng +15% thưởng lượt.\nMở nút Hoán Đổi Warp (1 lần/Đợt).\nKhắc Khorne (-20% chỉ số nếu thiếu Bắt tay tạm thời).',
    accentHex: '#818CF8',
    breakpoints: [
      {
        count: 3,
        summary:
          'Tung 1 Xúc Xắc Warp (trần 4 ô/lượt) · Mở nút Hoán Đổi Warp (1 lần/Đợt) · Đủ 9 Điểm Biến Hóa: nâng bậc 2 ô và +15% thưởng lượt · +1.50× Ký hiệu · +1.20× Đội hình · +10 Phúc Đức · +5.0 Giá trị EXTERMINATUS',
      },
      {
        count: 5,
        summary:
          'Tung 1 Xúc Xắc +1 ô (trần 5 ô/lượt) · Đủ 9 Điểm Biến Hóa: nâng bậc 3 ô và +15% thưởng lượt · +5.20× Ký hiệu · +4.16× Đội hình · +20 Phúc Đức · +110% thưởng cuối · +10.0 Giá trị và +14% thưởng EXTERMINATUS',
      },
      {
        count: 7,
        summary:
          'Tung 2 Xúc Xắc (trần 7 ô/lượt) · Đủ 9 Điểm Biến Hóa: nâng bậc 3 ô (ô tràn bậc tối đa +12% thưởng/ô) và +15% thưởng lượt · +14.5× Ký hiệu · +11.6× Đội hình · +30 Phúc Đức · +300% thưởng cuối · +15.0 Giá trị và +16% thưởng EXTERMINATUS',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Tzeentch Biến Hóa): Tung 2 Xúc Xắc (tối thiểu 2; với Tzeentch thành 3 viên, trần 8 ô/lượt) · Đủ 9 Điểm Biến Hóa: nâng bậc 4 ô (ô tràn bậc tối đa +12% thưởng/ô) và +15% thưởng lượt · +35.0× Ký hiệu · +28.0× Đội hình · +52 Phúc Đức · +800% thưởng cuối · +24.0 Giá trị và +28% thưởng EXTERMINATUS',
      },
    ],
  },
  nurgle: {
    id: 'nurgle',
    name: 'Vệ Binh Tử Thần',
    tagline:
      'Nurgle (số thiêng 7): Lây lan Ô Dịch Hạch trên bảng 3×5 để cộng thưởng đội hình (không khóa ô) và hồi Sinh Lực cuối Đợt.\nTừ mốc (4): Thanh máu bị nhiễm độc (tối đa 70 Sinh Lực), đổi lại mỗi khi chịu sát thương sẽ hồi lại tối đa +4 Sinh Lực (không vượt sát thương nhận).\nCái giá: -15% thưởng ở 2 lượt đầu mỗi Đợt.\nKhắc Slaanesh (-20% chỉ số nếu thiếu Bắt tay tạm thời).',
    accentHex: '#84CC16',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mỗi lượt gieo 1 Ô Dịch Hạch (tối đa 4 ô) · Ô dịch tự tăng +1 tầng/lượt (tối đa 7 tầng) · +4.5% giá trị đội hình mỗi tầng (tối đa +100%/đội hình) · +0.85× Ký hiệu · +0.68× Đội hình · Giảm 12% sát thương Sinh Lực · Cái giá: -15% thưởng ở 2 lượt đầu mỗi Đợt',
      },
      {
        count: 4,
        summary:
          'Mỗi lượt lây lan thêm 1 ô kề bên (tối đa 7 ô) · +7.5% giá trị đội hình mỗi tầng (tối đa +160%) · Máu Nhiễm Độc (tối đa 70 SL · chịu ST hồi tối đa +4 SL) · Hồi +3 Sinh Lực cuối mỗi Đợt · +2.30× Ký hiệu · +1.84× Đội hình · Giảm 15% sát thương Sinh Lực',
      },
      {
        count: 6,
        summary:
          'Tối đa 11 Ô Dịch Hạch · +9.5% giá trị đội hình mỗi tầng (tối đa +230%) · Máu Nhiễm Độc (tối đa 70 SL · chịu ST hồi tối đa +4 SL) · Đội hình có ≥ 3 Ô Dịch Hạch sẽ bỏ qua Khóa Trùm ở các ô đó · Hồi +5 Sinh Lực cuối mỗi Đợt · +4.90× Ký hiệu · +3.92× Đội hình · +150% thưởng cuối · Giảm 19% sát thương Sinh Lực',
      },
      {
        count: 8,
        summary:
          'Tối đa 13 Ô Dịch Hạch · Mỗi lượt lây lan 2 ô kề bên · +11% giá trị đội hình mỗi tầng (tối đa +290%) · Máu Nhiễm Độc (tối đa 70 SL · chịu ST hồi tối đa +4 SL) · Hồi +6 Sinh Lực cuối mỗi Đợt · +8.80× Ký hiệu · +7.04× Đội hình · +560% thưởng cuối · Giảm 23% sát thương Sinh Lực',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Mortarion): Cả 15 ô đều có thể nhiễm dịch (tối đa 7 tầng) · +13% giá trị đội hình mỗi tầng (tối đa +330%) · Máu Nhiễm Độc (tối đa 70 SL · chịu ST hồi tối đa +4 SL) · Khi ≥ 7 Ô Dịch Hạch kích hoạt trong lượt nhân ×1.32 thưởng · Hồi +8 Sinh Lực cuối mỗi Đợt · +12.80× Ký hiệu · +10.24× Đội hình · +980% thưởng cuối · Giảm 27% sát thương Sinh Lực',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Thanh Máu Nhiễm Độc',
        description:
          'Thanh Sinh Lực bị nhiễm độc dịch hạch của Nurgle: giới hạn tối đa còn 70 Sinh Lực (kể cả khi có Thánh Tích cộng máu).\nĐổi lại, mỗi khi chịu sát thương Sinh Lực (không tử vong, không áp dụng cho chi phí hiến tế Rìu Khorne), lập tức hồi tối đa +4 Sinh Lực (không vượt sát thương nhận).',
      },
    ],
  },
  slaanesh: {
    id: 'slaanesh',
    name: 'Con Của Hoàng Đế',
    tagline:
      'Slaanesh (số thiêng 6): Quay TRÚNG liên tiếp để tích Hưng Phấn và phát Sóng Âm đánh lặp lại đội hình mạnh nhất.\nCái giá: +15% (+20% từ mốc 6) phí Đổi Quân Nhu và gói 3/7 lượt.\nKhắc Nurgle (-20% chỉ số nếu thiếu Bắt tay tạm thời).',
    accentHex: '#EC4899',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mỗi lượt trúng liên tiếp tích +1 Hưng Phấn (tối đa 6 tầng) · Khi quay trượt bị mất 50% tầng Hưng Phấn · Mỗi tầng cộng +0.60× Ký hiệu và +4 Phúc Đức · Cái giá: +15% phí Đổi Quân Nhu và gói 3/7 lượt',
      },
      {
        count: 4,
        summary:
          'Khi trúng ≥ 2 đội hình hoặc có ≥ 6 Hưng Phấn: đánh lặp lại đội hình mạnh nhất (40% giá trị) · +1.20× Ký hiệu · +1.00× Đội hình',
      },
      {
        count: 6,
        summary:
          'Tối đa 9 tầng Hưng Phấn · Sóng Âm đánh lặp ở 75% giá trị (+10%/tầng Hưng Phấn, cộng dồn trần 160%) · Mỗi lần Đổi Quân Nhu trong Chiến Dịch: +1 Hưng Phấn và +6% thưởng cuối (tối đa 3 lần/kỳ) · +2.80× Ký hiệu · +2.40× Đội hình · +140% thưởng cuối · Cái giá: +20% phí Đổi Quân Nhu và gói 3/7 lượt',
      },
      {
        count: 8,
        summary:
          'Tối đa 12 tầng Hưng Phấn · Sóng Âm đánh lặp 2 đội hình mạnh nhất (90% giá trị, cộng dồn trần 160%) · +5.80× Ký hiệu · +4.80× Đội hình · +420% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Fulgrim): Sóng Âm đánh lặp 120% giá trị (+10%/tầng Hưng Phấn, cộng dồn trần 160%; trần 105% khi bật Bắt tay tạm thời) cho MỌI đội hình từ 4 ô · Đạt 6 hoặc ≥ 12 tầng Hưng Phấn: nhân ×1.30 thưởng cuối · +8 giá trị gốc nhóm Thánh Vật · +45.0× Ký hiệu · +36.5× Đội hình · +1.250% thưởng cuối',
      },
    ],
  },
  aegis: {
    id: 'aegis',
    name: 'Imperial Fists',
    tagline:
      'Tạo Giáp năng lượng đỡ sát thương khi rơi 3 Ngôi Sao Hỗn Mang hoặc nộp thiếu thuế (trần 40% SL tối đa, nới lên 60%/75%/100% ở mốc 6/9/★12).\nCàng giữ nhiều Sinh Lực và Giáp càng mạnh.',
    accentHex: '#06B6D4',
    breakpoints: [
      {
        count: 2,
        summary:
          '+5 Giáp mỗi Chiến Dịch · +1 Giáp cuối mỗi Đợt · Mỗi 10 Sinh Lực đang có (tối đa 200): +0.18× Ký hiệu và +0.14× Đội hình · Mỗi 10 Giáp: +0.12× KH · +6 Phúc Đức',
      },
      {
        count: 4,
        summary:
          '+9 Giáp mỗi Chiến Dịch · +2 Giáp cuối mỗi Đợt · +10 Sinh Lực tối đa · Mỗi 10 Sinh Lực đang có: +0.54× Ký hiệu, +0.43× Đội hình và +1.5 Phúc Đức · Mỗi 10 Giáp: +0.30× KH · +28% thưởng cuối',
      },
      {
        count: 6,
        summary:
          '+14 Giáp mỗi Chiến Dịch · +3 Giáp cuối mỗi Đợt · +20 Sinh Lực tối đa · Trần Giáp 60% SL tối đa · Mỗi 10 Sinh Lực đang có: +1.35× Ký hiệu, +1.08× Đội hình và +2.4 Phúc Đức · Mỗi 10 Giáp: +0.68× KH · +155% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+20 Giáp mỗi Chiến Dịch · +4 Giáp cuối mỗi Đợt · +32 Sinh Lực tối đa · Trần Giáp 75% SL tối đa (tối đa 320 SL & 250 Giáp) · Mỗi 20 Giáp cộng +1 giá trị mọi ký hiệu (tối đa +12) · Mỗi 10 SL: +3.25× KH, +2.60× ĐH, +3.7 PĐ · Mỗi 10 Giáp: +1.40× KH · +520% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Rogal Dorn): +28 Giáp mỗi Chiến Dịch · +6 Giáp cuối mỗi Đợt · +50 Sinh Lực tối đa · Trần Giáp 100% SL tối đa (tối đa 320 SL & 250 Giáp) · Mỗi 20 Giáp +1 giá trị mọi ký hiệu (tối đa +12) · Khi ≥ 100 Giáp: nhân ×1.36 tổng thưởng · Mỗi 10 SL: +5.10× KH, +4.08× ĐH, +5.2 PĐ · Mỗi 10 Giáp: +2.25× KH · Giảm 15% ST Sinh Lực · +1000% thưởng cuối',
      },
    ],
  },
  bloodfury: {
    id: 'bloodfury',
    name: 'Blood Angels',
    tagline:
      'Mất càng nhiều Sinh Lực thì đánh càng mạnh, đồng thời sở hữu nền chỉ số Cuồng Huyết và Giảm Sát Thương khi thấp máu.\nTính tối đa 14 tầng (tương đương 140 Sinh Lực đã mất).',
    accentHex: '#E11D48',
    breakpoints: [
      {
        count: 2,
        summary:
          '+16 Sinh Lực tối đa · +0.60× Ký hiệu & +0.48× Đội hình gốc · Mỗi 10 Sinh Lực đã mất (tối đa 14 tầng): +0.26× Ký hiệu, +0.21× Đội hình và +1.4 Phúc Đức',
      },
      {
        count: 4,
        summary:
          '+26 Sinh Lực tối đa · +2.30× Ký hiệu & +1.84× Đội hình gốc · +10 Phúc Đức · Mỗi 10 Sinh Lực đã mất: +0.78× Ký hiệu, +0.62× Đội hình và +2.6 Phúc Đức · Khi Sinh Lực ≤ 65%: +1 lượt quay mỗi Đợt & giảm 10% ST Sinh Lực',
      },
      {
        count: 6,
        summary:
          '+40 Sinh Lực tối đa · +7.50× Ký hiệu & +6.00× Đội hình gốc · +20 Phúc Đức · Mỗi 10 Sinh Lực đã mất: +1.90× Ký hiệu, +1.52× Đội hình và +5.0 Phúc Đức · +120% thưởng cuối · Khi Sinh Lực ≤ 50%: +4 giá trị mọi ký hiệu, nhân ×1.15 tổng thưởng & giảm 15% ST Sinh Lực',
      },
      {
        count: 8,
        summary:
          '+56 Sinh Lực tối đa · +18.5× Ký hiệu & +14.8× Đội hình gốc · +34 Phúc Đức · Mỗi 10 Sinh Lực đã mất: +4.20× Ký hiệu, +3.36× Đội hình và +8.8 Phúc Đức · +360% thưởng cuối · Khi Sinh Lực ≤ 50%: +8 giá trị mọi ký hiệu, nhân ×1.26 tổng thưởng & giảm 20% ST Sinh Lực',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (9 Thánh Tích khác tên + Sanguinius): +76 Sinh Lực tối đa · +36.0× Ký hiệu & +28.8× Đội hình gốc · +52 Phúc Đức · Mỗi 10 Sinh Lực đã mất (tối đa 14 tầng): +6.50× Ký hiệu, +5.20× Đội hình và +13.0 Phúc Đức · +760% thưởng cuối · Khi Sinh Lực ≤ 50%: +14 giá trị mọi ký hiệu, nhân ×1.48 tổng thưởng & giảm 26% ST Sinh Lực',
      },
    ],
  },
  four_horsemen: {
    id: 'four_horsemen',
    name: 'White Scars',
    tagline:
      'Chuyển sang lối đánh Chữ L: chỉ tính tiền 3 đội hình L-3, L-4, L-5 (và EXTERMINATUS 15 ô). Đội hình Chữ L thứ 3 giảm còn 50% và từ thứ 4 trở đi còn 25%.\nCái giá: Tắt toàn bộ 14 đội hình thường.',
    accentHex: '#CBD5E1',
    breakpoints: [
      {
        count: 1,
        summary:
          'Mở 3 đội hình Chữ L (L-3 +0.3, L-4 +0.6, L-5 +1.2) · Tắt toàn bộ 14 đội hình thường (trừ EXTERMINATUS 15 ô) · +1.00× Ký hiệu · +1.20× Đội hình · +8 Phúc Đức',
      },
      {
        count: 2,
        summary:
          '+0.7 giá trị L-3 · +1.4 giá trị L-4 · +2.5 giá trị L-5 · +4.20× Ký hiệu · +4.60× Đội hình · +16 Phúc Đức · +1 lượt mỗi Đợt',
      },
      {
        count: 3,
        summary:
          '+1.2 giá trị L-3 · +2.4 giá trị L-4 · +4.5 giá trị L-5 · +13.0× Ký hiệu · +12.5× Đội hình · +26 Phúc Đức · +1 lượt mỗi Đợt · +200% thưởng cuối',
      },
      {
        count: 4,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (3 Kỵ Binh khác tên + Jaghatai Khan): +2.0 giá trị L-3 · +4.0 giá trị L-4 · +7.5 giá trị L-5 · +32.0× Ký hiệu · +28.0× Đội hình · +42 Phúc Đức · +2 lượt mỗi Đợt · +480% thưởng cuối',
      },
    ],
  },
  beast_tamer: {
    id: 'beast_tamer',
    name: 'Lò Rèn Salamanders',
    tagline:
      'Chỉ đặt tối đa 1 Chiến Hồn Cơ Giới trên kệ.\nTrước khi tính tiền, Chiến Hồn tự ăn các ô lẻ hợp loại để nhả Throne, tích XP và Nâng Cấp ở Cấp 10.',
    accentHex: '#A3E635',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chỉ đặt tối đa 1 Chiến Hồn · Cherub & Chiến Ngao: mạnh ổn định (+0.38× KH / +0.30× ĐH mỗi cấp, +0.011× KH / +0.009× ĐH mỗi ô ăn, +65% thưởng cuối khi Thăng Hoa) · Cơ Long Đúc Lò: tăng mạnh theo ô ăn (+0.32× KH / +0.25× ĐH mỗi cấp, +0.036× KH / +0.029× ĐH mỗi ô, trần 170 ô, +55% thưởng cuối khi Thăng Hoa) cùng Vảy Lò Rèn (-20% ST Sinh Lực & +6 Giáp/CD; Thăng Hoa tăng thành -28% ST & +12 Giáp/CD)',
      },
    ],
  },

  exorcist: {
    id: 'exorcist',
    name: 'Grey Knights',
    tagline:
      'Binh Chủng Độc Nhất — chuyên thanh tẩy Ngôi Sao Hỗn Mang thành ký hiệu Đế Chế và tăng sức mạnh theo mỗi ngôi sao bị xóa.',
    accentHex: '#FEF08A',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          '25% cơ hội thanh tẩy mỗi Ngôi Sao Hỗn Mang thành ký hiệu Đế Chế · Mỗi Ngôi Sao bị thanh tẩy (tối đa 60): +0.04× Ký hiệu vĩnh viễn',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Thánh Tích + Kaldor Draigo): 50% thanh tẩy mỗi Ngôi Sao Hỗn Mang (70% khi cộng dồn với Kaldor Draigo) · Mỗi Ngôi Sao bị xóa (tối đa 60): +0.14× Ký hiệu và +0.11× Đội hình · +36.0× Ký hiệu · +28.8× Đội hình · +38 Phúc Đức · +460% thưởng cuối',
      },
    ],
  },
  archfiend: {
    id: 'archfiend',
    name: 'Hắc Quân Đoàn',
    tagline:
      'Binh Chủng Độc Nhất — biến hình phạt khi rơi 3 Ngôi Sao Hỗn Mang thành phần thưởng Throne và Lệnh Ấn lớn.',
    accentHex: '#FB7185',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          'Không mất Throne và giảm 50% sát thương khi rơi 3 Ngôi Sao Hỗn Mang · Thưởng ngược +80% tổng thưởng Đợt (trần 12% Thuế, lặp lại giảm còn 50% / 25%) · Cộng +1 Lệnh Ấn khi đảo ngược',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Thánh Tích + Horus Lupercal): Đảo ngược 3 Ngôi Sao Hỗn Mang thưởng +115% (trần 16% Thuế) · +5.0% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +54.0× Ký hiệu · +43.2× Đội hình · +56 Phúc Đức · +680% thưởng cuối',
      },
    ],
  },
  sovereign: {
    id: 'sovereign',
    name: 'Ngai Vàng Terra',
    tagline:
      'Binh Chủng Độc Nhất — cộng thêm mốc cho các Binh Chủng khác và nhân thẳng tổng tiền thưởng cuối cùng.',
    accentHex: '#FBBF24',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          '+1 mốc cho mọi Binh Chủng đa mốc đang có ≥ 3 Thánh Tích · Tối đa +2 mốc khi có Hoàng Đế Nhân Loại (với Binh Chủng ≥ 4 Thánh Tích) · Nhân ×1.02 tổng thưởng cuối cùng',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Thánh Tích + Hoàng Đế Nhân Loại): Nhân ×1.35 tổng thưởng cuối cùng · +8 giá trị gốc mọi ký hiệu · +480% thưởng cuối · +34.0× Ký hiệu · +27.2× Đội hình · +38 Phúc Đức',
      },
    ],
  },
  orks: {
    id: 'orks',
    name: 'Orks Da Xanh',
    tagline:
      'Tích thanh WAAAGH! (0/12; tạm dừng tích khi đang trong WAAAGH!) để bật cơn bão ×2 đạn DAKKA, phá Ô Khóa Trùm và nhân thưởng lớn.\nCái giá: Ngoài WAAAGH! có tỉ lệ Kẹt Nòng giảm 25% thưởng lượt (bù +1 WAAAGH! khi có thưởng).',
    accentHex: '#65A30D',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở thanh WAAAGH! (12 điểm) · Xả 2 phát Dakka mỗi lượt (dấu DAKK +14%/ô, 65% phá Ô Khóa) · Đầy 12 điểm kích WAAAGH! 2 lượt (+1 lượt miễn phí, ×1.14 thưởng, ×2 đạn Dakka) · +1.05× Ký hiệu · +0.84× Đội hình · Cái giá: Kẹt Nòng 14% (-25% thưởng lượt, bù +1 WAAAGH! khi có thưởng)',
      },
      {
        count: 4,
        summary:
          'Xả 3 phát Dakka mỗi lượt (dấu DAKK +16%/ô) · WAAAGH! nhân ×1.18 thưởng cuối · +3.10× Ký hiệu · +2.48× Đội hình · +14 Phúc Đức · +10 Sinh Lực tối đa · +20% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Xả 4 phát Dakka mỗi lượt (dấu DAKK +18%/ô, trần +55% đội hình / +85% Jackpot) · WAAAGH! nhân ×1.38 và phá 100% Ô Khóa Trùm · +13.0× Ký hiệu · +10.4× Đội hình · +26 Phúc Đức · +18 Sinh Lực tối đa · +225% thưởng cuối · Kẹt Nòng giảm còn 8%',
      },
      {
        count: 8,
        summary:
          'Xả 5 phát Dakka mỗi lượt (dấu DAKK +20%/ô) · WAAAGH! nhân ×1.48 · +31.0× Ký hiệu · +24.8× Đội hình · +40 Phúc Đức · +28 Sinh Lực tối đa · +540% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Gork & Mork): Xả 6 phát Dakka mỗi lượt (dấu DAKK +22%/ô, thành 12 phát trong WAAAGH!) · WAAAGH! kéo dài 3 lượt (+2 lượt miễn phí, ×1.62 thưởng cuối) · +55.0× Ký hiệu · +44.0× Đội hình · +56 Phúc Đức · +40 Sinh Lực tối đa · +980% thưởng cuối',
      },
    ],
  },
  tyranids: {
    id: 'tyranids',
    name: 'Bầy Đàn Tyranids',
    tagline:
      'Tích Sinh Khối vĩnh viễn để mở 4 Đột Biến: 80 Nhân Bản · 240 Bóng Tối Warp (-35% hiệu ứng Trùm) · 480 +4 SL & Giáp/CD · 800 Đỉnh Cao.\nCái giá: Giảm 50% lãi suất Throne cuối Đợt & +10% phí gói 3/7 lượt.',
    accentHex: '#C026D3',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở thanh Sinh Khối · Mỗi 25 Sinh Khối (tối đa 16 tầng): +0.09× Ký hiệu và +0.07× Đội hình · +0.85× Ký hiệu · +0.68× Đội hình · Cái giá: Giảm 50% lãi suất cuối Đợt & +10% phí gói 3/7 lượt',
      },
      {
        count: 4,
        summary:
          'Tốc độ Sinh Khối +30% · Nhân Bản 1 ô mỗi lượt (55%) · Mỗi 25 Sinh Khối (tối đa 22 tầng): +0.16× Ký hiệu và +0.13× Đội hình · +2.40× Ký hiệu · +1.92× Đội hình · +10 Phúc Đức · +15% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Tốc độ Sinh Khối +65% · Nhân Bản 2 ô mỗi lượt (68%) · Mỗi 25 Sinh Khối (tối đa 28 tầng): +0.25× Ký hiệu và +0.20× Đội hình · +6.60× Ký hiệu · +5.28× Đội hình · +18 Phúc Đức · +100% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Tốc độ Sinh Khối +100% · Nhân Bản 2 ô mỗi lượt (82%) · Mỗi 25 Sinh Khối (tối đa 34 tầng): +0.40× Ký hiệu và +0.32× Đội hình · +13.8× Ký hiệu · +11.04× Đội hình · +32 Phúc Đức · +300% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Swarmlord): Tốc độ Sinh Khối +160% · Nhân Bản 3 ô mỗi lượt (95%) · Mỗi 25 Sinh Khối (tối đa 42 tầng): +0.50× Ký hiệu và +0.40× Đội hình · +25.5× Ký hiệu · +20.4× Đội hình · +50 Phúc Đức · +640% thưởng cuối',
      },
    ],
  },
  knights: {
    id: 'knights',
    name: 'Kỵ Sĩ Đế Chế',
    tagline:
      'Theo chu kỳ lượt quay (hoặc 100% mỗi lượt ở mốc cao / khi có Canis Rex), 1 Ô Khổng Lồ 2×2 mang 1 biểu tượng duy nhất sẽ giáng xuống lưới 3×5: phá Khóa Trùm, đè nát Ngôi Sao Hỗn Mang, miễn nhiễm biến đổi và kích Cộng Hưởng Titan.\nCái giá: Mọi đội hình nhỏ 3 ô không chạm vào Ô 2×2 bị giảm -10% giá trị.',
    accentHex: '#F59E0B',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mỗi 3 lượt giáng 1 Ô Khổng Lồ 2×2 · Cộng Hưởng Titan +35% giá trị đội hình chạm 2×2 · Phá Khóa Trùm & nghiền Ngôi Sao lẻ (nếu đủ 3 Ngôi Sao thì bị cản) · +1.30× Ký hiệu · +1.04× Đội hình · Cái giá: -10% giá trị đội hình 3 ô lẻ không chạm 2×2',
      },
      {
        count: 4,
        summary:
          'Mỗi 2 lượt giáng 1 Ô Khổng Lồ 2×2 · Cộng Hưởng Titan +55% · Phá Khóa Trùm & nghiền Ngôi Sao lẻ · +4.80× Ký hiệu · +3.84× Đội hình · +16 Phúc Đức · +2 giá trị mọi ký hiệu · +8 Giáp mỗi Chiến Dịch · +35% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Mỗi 2 lượt giáng 1 Ô Khổng Lồ 2×2 (35% xuất hiện cả lượt lẻ, ưu tiên Khóa Trùm) · Cộng Hưởng Titan +85% · Đè nát cả lời nguyền 3 Ngôi Sao! · +13.5× Ký hiệu · +10.8× Đội hình · +28 Phúc Đức · +4 giá trị mọi ký hiệu · +12 Giáp/CD · +210% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Mỗi 2 lượt giáng Ô 2×2 (65% xuất hiện cả lượt lẻ) · Ô 2×2 chỉ mang Thánh Vật (Chuông / Plasma / Hòm / Aquila) · Cộng Hưởng Titan +120% · Đè nát cả 3 Ngôi Sao! · +28.0× Ký hiệu · +22.4× Đội hình · +46 Phúc Đức · +7 giá trị mọi ký hiệu · +16 Giáp/CD · +520% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Canis Rex): 100% MỖI LƯỢT giáng Ô Khổng Lồ 2×2 chỉ mang Thánh Vật · Cộng Hưởng Titan +150% (+175% cùng Canis Rex) · Đè nát cả 3 Ngôi Sao! · +54.0× Ký hiệu · +43.2× Đội hình · +70 Phúc Đức · +11 giá trị mọi ký hiệu · +22 Giáp/CD · +1020% thưởng cuối',
      },
    ],
  },
  deathwatch: {
    id: 'deathwatch',
    name: 'Biệt Đội Tử Vệ',
    tagline:
      'Mỗi Chiến Dịch ban xuống 4 thẻ Thánh Lệnh khó (từ bể 40 nhiệm vụ): hoàn thành ngay khi đạt điều kiện để tích lũy chỉ số vĩnh viễn theo hệ số Biệt Đội. Thất bại nhiệm vụ khi kết thúc Chiến Dịch sẽ chịu phạt kỷ luật -Sinh Lực (đi qua Giáp trước, không tử vong).',
    accentHex: '#CBD5E1',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mỗi CD chọn 1/4 Thánh Lệnh (Bậc I–III) · Hệ số thưởng vĩnh viễn ×1.00 · Phạt thất bại: 5/9/14 SL · +0.40× Ký hiệu · +0.32× Đội hình',
      },
      {
        count: 3,
        summary:
          'Mở Bậc IV (Diệt Tuyệt) ở ô 4 + +1 Đổi Mới bảng 4 nhiệm vụ/CD · Hệ số thưởng vĩnh viễn ×1.20 · Phạt: 5/9/14/20 SL · +1.40× Ký hiệu · +1.10× Đội hình · +6 Phúc Đức',
      },
      {
        count: 4,
        summary:
          'Xong nhiệm vụ thưởng +1/+2/+2/+3 Lệnh Ấn + +15% thưởng cuối hết CD đó · Hệ số thưởng vĩnh viễn ×1.45 · Giảm phạt: 4/7/11/16 SL · +4.20× Ký hiệu · +3.35× Đội hình · +16 Phúc Đức · +65% thưởng cuối',
      },
      {
        count: 5,
        summary:
          'Miễn 100% phạt -SL · Xong nhiệm vụ ngay Đợt 1 tự mở 1 nhiệm vụ phụ từ 3 thẻ còn lại (tối đa 2/CD) · Hệ số thưởng vĩnh viễn ×1.85 · +11.5× Ký hiệu · +9.2× Đội hình · +30 Phúc Đức · +220% thưởng cuối',
      },
      {
        count: 7,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (5 Thánh Tích khác tên + Watch Captain Artemis): Mỗi CD chọn đồng thời 2/4 Thánh Lệnh · Xong Bậc III/IV thưởng thêm +1 Lệnh Ấn & +10% thưởng cuối hết CD · Hệ số thưởng vĩnh viễn ×2.40 · +28.0× Ký hiệu · +22.4× Đội hình · +52 Phúc Đức · +640% thưởng cuối',
      },
    ],
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS);
