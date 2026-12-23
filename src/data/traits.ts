import { TraitDef, TraitId } from '../types/game';

export const TRAITS: Record<TraitId, TraitDef> = {
  orchard: {
    id: 'orchard',
    name: 'Astra Militarum',
    tagline: 'Chuyên Đạn Bolter, Ấn Thanh Tẩy và Bánh Răng Cơ Giáo — quân số đông đảo, ổn định và dễ ghép đội hình',
    accentHex: '#22C55E',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.2 Giá trị gốc Quân Nhu · +2.4 trọng số xuất hiện · +0.42× Ký hiệu · +0.34× Đội hình',
      },
      {
        count: 4,
        summary:
          '+2 Giá trị gốc Quân Nhu · +4 trọng số · +2.20× Ký hiệu · +1.80× Đội hình · +10 Phúc Đức',
      },
      {
        count: 6,
        summary:
          '+4 Giá trị gốc Quân Nhu · +6 trọng số · +7.50× Ký hiệu · +6.00× Đội hình · +22 Phúc Đức · +85% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+9 Giá trị gốc Quân Nhu · +8 trọng số · +18.00× Ký hiệu · +14.40× Đội hình · +36 Phúc Đức · +200% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+14 Giá trị gốc Quân Nhu · +11 trọng số · +32.00× Ký hiệu · +25.60× Đội hình · +52 Phúc Đức · +360% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+21 Giá trị gốc Quân Nhu · +16 trọng số · +54.00× Ký hiệu · +43.20× Đội hình · +72 Phúc Đức · +600% thưởng cuối',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (13 Thánh Tích khác tên + Thánh Macharius): Oanh Tạc Pháo Binh kích hoạt MỖI LƯỢT QUAY · +32 Giá trị gốc Quân Nhu · +22 trọng số · +88.0× Ký hiệu · +70.4× Đội hình · +95 Phúc Đức · +1200% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Oanh Tạc Pháo Binh',
        description:
          'Cứ mỗi 3 lượt quay, pháo binh dội xuống 1 cột dọc ngẫu nhiên: phá hủy mọi Ô Xiềng Xích của Trùm trong cột đó và nhân ×2 giá trị mọi ký hiệu Quân Nhu đứng trong cột trong lượt này. Ở mốc tối thượng ★(15), pháo binh dội mỗi lượt quay.',
      },
    ],
  },
  gilded: {
    id: 'gilded',
    name: 'Adeptus Custodes',
    tagline: 'Chuyên Sọ Cơ Giới, Lõi Plasma, Hòm Thánh Tích và Đại Bàng Aquila — đẩy giá trị tinh nhuệ lên cực cao',
    accentHex: '#EAB308',
    breakpoints: [
      {
        count: 2,
        summary:
          '+2.5 Giá trị gốc Sọ Cơ Giới, Lõi Plasma, Hòm Thánh, Aquila (+3 trọng số) · +0.81× Ký hiệu · +0.65× Đội hình',
      },
      {
        count: 4,
        summary:
          '+5 Giá trị gốc nhóm Thánh Vật (+5 trọng số) · +3.75× Ký hiệu · +3.00× Đội hình · +15 Phúc Đức',
      },
      {
        count: 6,
        summary:
          '+8 Giá trị gốc nhóm Thánh Vật (+6 đến +10 trọng số) · +8.80× Ký hiệu · +7.00× Đội hình · +24 Phúc Đức · +90% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+15 Giá trị gốc nhóm Thánh Vật (+8 đến +13 trọng số) · +18.00× Ký hiệu · +14.40× Đội hình · +38 Phúc Đức · +210% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+18 Giá trị gốc nhóm Thánh Vật (+11 đến +17 trọng số) · +32.00× Ký hiệu · +25.60× Đội hình · +54 Phúc Đức · +380% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+26 Giá trị gốc nhóm Thánh Vật (+14 đến +22 trọng số) · +52.00× Ký hiệu · +41.60× Đội hình · +74 Phúc Đức · +620% thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Constantin Valdor): +38 Giá trị gốc nhóm Thánh Vật (+18 đến +28 trọng số) · +92.0× Ký hiệu · +73.6× Đội hình · +100 Phúc Đức · +1350% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Hào Quang Thuần Khiết',
        description:
          'Sau khi tính xong đội hình trong 1 lượt quay: nếu tất cả đội hình nổ trên bảng đều có chứa Thánh Vật (Sọ Cơ Giới, Lõi Plasma, Hòm Thánh Tích hoặc Đại Bàng Aquila), chúng tỏa sáng vàng kim và thưởng thêm +35% đến +85% tiền đội hình (tăng dần theo mốc).',
      },
    ],
  },
  geometer: {
    id: 'geometer',
    name: 'Triều Đại Necron',
    tagline: 'Cấu trúc hình học cổ đại — tăng mạnh thưởng cho các Đội hình từ 4 ô trở lên và Đại Trận Pháp',
    accentHex: '#38BDF8',
    breakpoints: [
      {
        count: 2,
        summary:
          '+0.55× Ký hiệu · +0.85× Đội hình · Cộng +0.3 giá trị Tuyến Ngang-3 và +0.6 Mũi Chéo-3, Cột Dọc-3',
      },
      {
        count: 4,
        summary:
          '+2.60× Ký hiệu · +4.00× Đội hình · +14 Phúc Đức · Cộng +2.5 giá trị Đội hình từ 4 ô',
      },
      {
        count: 6,
        summary:
          '+7.50× Ký hiệu · +10.50× Đội hình · +26 Phúc Đức · Cộng +6.5 giá trị mọi Đội hình từ 4 ô · +90% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+13.50× Ký hiệu · +18.00× Đội hình · +38 Phúc Đức · Cộng +12.0 giá trị mọi Đội hình từ 4 ô & EXTERMINATUS · +170% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+23.00× Ký hiệu · +30.00× Đội hình · +52 Phúc Đức · Cộng +16.0 giá trị mọi Đội hình từ 4 ô & EXTERMINATUS · +300% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+36.00× Ký hiệu · +46.00× Đội hình · +68 Phúc Đức · Cộng +24.0 giá trị mọi Đội hình từ 4 ô & EXTERMINATUS · +450% thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Szarekh Vô Ngôn): +48.0× Ký hiệu · +60.0× Đội hình · +84 Phúc Đức · Cộng +34.0 giá trị mọi Đội hình từ 4 ô & EXTERMINATUS · +780% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Tia Hủy Diệt Gauss',
        description:
          'Sau khi tính xong mọi đội hình trong lượt quay, xét toàn bộ 3 hàng ngang và 5 cột dọc. Bất kỳ hàng hoặc cột nào không chứa đội hình trúng nào sẽ bị tia laser xanh quét qua, hủy các ô đó và trả tiền trực tiếp theo giá trị biểu tượng.',
      },
    ],
  },
  fortune: {
    id: 'fortune',
    name: 'Tiên Tri Aeldari',
    tagline: 'Bói toán Sợi Dây Định Mệnh: mỗi lượt trúng tung Quẻ Tiên Tri để Bạo kích cực mạnh hoặc giảm ×0.75, kèm cơ hội rơi Lệnh Ấn',
    accentHex: '#A855F7',
    breakpoints: [
      {
        count: 2,
        summary:
          '+10 Phúc Đức · +0.50× Ký hiệu · +0.40× Đội hình · 6% rơi +1 Lệnh Ấn khi trúng đội hình từ 4 ô · Tiên Tri: 50% Bạo kích ×1.65 / 50% ×0.75',
      },
      {
        count: 4,
        summary:
          '+20 Phúc Đức · +2.60× Ký hiệu · +2.10× Đội hình · 12% rơi +1 Lệnh Ấn · Tiên Tri: 50% Bạo kích ×1.90 / 50% ×0.75',
      },
      {
        count: 6,
        summary:
          '+34 Phúc Đức · +7.50× Ký hiệu · +6.00× Đội hình · +2 trọng số Cơ Giáo/Plasma & +3 Aquila · 20% rơi +1 Lệnh Ấn · +85% thưởng cuối · Bạo kích ×2.20 / ×0.75',
      },
      {
        count: 8,
        summary:
          '+52 Phúc Đức · +18.00× Ký hiệu · +14.40× Đội hình · +3 trọng số Cơ Giáo/Plasma & +4 Aquila · 28% rơi +1 Lệnh Ấn · +210% thưởng cuối · Bạo kích ×2.75 / ×0.75',
      },
      {
        count: 10,
        summary:
          '+72 Phúc Đức · +28.00× Ký hiệu · +22.40× Đội hình · +5 trọng số Cơ Giáo/Plasma & +6 Aquila · 36% rơi +1 Lệnh Ấn · +320% thưởng cuối · Bạo kích ×3.25 / ×0.75',
      },
      {
        count: 12,
        summary:
          '+100 Phúc Đức · +46.00× Ký hiệu · +36.80× Đội hình · +7 trọng số Cơ Giáo/Plasma & +9 Aquila · 42% rơi +1 Lệnh Ấn · +540% thưởng cuối · Bạo kích ×3.60 / ×0.75',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Eldrad Ulthran): +135 Phúc Đức · +76.0× Ký hiệu · +60.8× Đội hình · +10 trọng số Cơ Giáo/Plasma & +12 Aquila · 45% rơi +1 Lệnh Ấn · +950% thưởng cuối · Bạo kích ×4.40 / ×0.75',
      },
    ],
  },
  clockwork: {
    id: 'clockwork',
    name: 'Adeptus Mechanicus',
    tagline: 'Tăng thêm lượt vận hành mỗi Đợt, mở rộng sức chứa Nút Khai Hỏa và khuếch đại công suất Thánh Cơ',
    accentHex: '#F97316',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1 lượt vận hành mỗi Đợt · +1 năng lượng tối đa Nút Khai Hỏa · +0.46× Ký hiệu · +0.36× Đội hình',
      },
      {
        count: 4,
        summary:
          '+2 lượt mỗi Đợt · +2 năng lượng Nút Khai Hỏa · Kích hoạt Nút Khai Hỏa cộng +16% tổng thưởng suốt Đợt (trần ×2.25/Đợt) · +3.20× Ký hiệu · +2.56× Đội hình · +14 Phúc Đức',
      },
      {
        count: 6,
        summary:
          '+3 lượt mỗi Đợt · +2 năng lượng Nút Khai Hỏa · Kích hoạt Nút Khai Hỏa cộng +28% tổng thưởng suốt Đợt (trần ×2.25/Đợt) · +11.50× Ký hiệu · +9.20× Đội hình · +28 Phúc Đức · +160% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+4 lượt mỗi Đợt · +3 năng lượng Nút Khai Hỏa · Kích hoạt Nút Khai Hỏa cộng +40% tổng thưởng suốt Đợt (trần ×2.25/Đợt) · +26.00× Ký hiệu · +20.80× Đội hình · +46 Phúc Đức · +380% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+6 lượt mỗi Đợt · +4 năng lượng Nút Khai Hỏa · Kích hoạt Nút Khai Hỏa cộng +55% tổng thưởng suốt Đợt (trần ×2.25/Đợt) · +48.00× Ký hiệu · +38.40× Đội hình · +68 Phúc Đức · +720% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Belisarius Cawl): +8 lượt mỗi Đợt · +5 năng lượng Nút Khai Hỏa · Kích hoạt Nút Khai Hỏa cộng +65% tổng thưởng suốt Đợt (trần ×2.25/Đợt) · +82.0× Ký hiệu · +65.6× Đội hình · +90 Phúc Đức · +1150% thưởng cuối',
      },
    ],
  },
  tycoon: {
    id: 'tycoon',
    name: 'Thương Đoàn Rogue',
    tagline: 'Sinh lãi Throne cuối mỗi Đợt, giảm phí mua XP/Đổi Quân Nhu và bảo toàn ngân khố khi tiến sang Chiến Dịch mới',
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
          'Lãi +4.5% Throne cuối Đợt (trần 3.2% Thuế) · Giảm 12% giá mua XP & Đổi Quân Nhu · +1 Lệnh Ấn nộp sớm · Két giữ 26% Thuế kỳ sau · +3.50× KH · +2.80× ĐH · +12 PĐ',
      },
      {
        count: 6,
        summary:
          'Lãi +7% Throne cuối Đợt (trần 4.5% Thuế) · Giảm 18% giá XP & Đổi Quân Nhu · +2 Lệnh Ấn nộp sớm · Két giữ tối đa 36% Thuế kỳ sau · +2 giá trị mọi Ký hiệu · +12.5× Ký hiệu · +10.0× Đội hình · +26 Phúc Đức · +120% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Lãi +10% Throne cuối Đợt (trần 6% Thuế) · Giảm 24% giá XP & Đổi Quân Nhu · +3 Lệnh Ấn nộp sớm · Két giữ tối đa 46% Thuế kỳ sau · +5 giá trị mọi Ký hiệu · +26.0× Ký hiệu · +20.8× Đội hình · +44 Phúc Đức · +260% thưởng cuối',
      },
      {
        count: 10,
        summary:
          'Lãi +13% Throne cuối Đợt (trần 7.5% Thuế) · Giảm 30% giá XP & Đổi Quân Nhu · +3 Lệnh Ấn nộp sớm · Két giữ tối đa 48% Thuế kỳ sau · +8 giá trị mọi Ký hiệu · +48.0× Ký hiệu · +38.4× Đội hình · +62 Phúc Đức · +520% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Von Valancius): Lãi +16% Throne cuối Đợt (trần 9% Thuế) · Giảm 35% giá XP & Đổi Quân Nhu · +4 Lệnh Ấn nộp sớm · Két giữ tối đa 50% Thuế kỳ sau · +8 mọi Ký hiệu · +78.0× Ký hiệu · +62.4× Đội hình · +80 Phúc Đức · +900% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Tung Đồng Xu Thương Đoàn',
        description:
          'Mỗi khi hoàn tất cống nạp và sang Chiến Dịch mới, hệ thống tung 1 đồng xu 50/50 giữa màn hình: ra Xấp không nhận thêm gì, ra Ngửa được cộng ngay +20% số Throne hiện có.',
      },
    ],
  },
  cursed: {
    id: 'cursed',
    name: 'Huyết Thệ Cuồng Chiến',
    tagline: 'Khorne — Con số thiêng 8 · Cấm Giáp. Tích Đầu Lâu khi trúng Đội hình (+1/đội hình), phá Ô Khóa Trùm (+1/ô), mất Sinh Lực (+1/10 SL) và vỡ Giáp (+1/2 Giáp). Chạm 8/8 kích Bão Huyết Chiến ở lượt kế. Khắc Tzeentch (-10% nếu thiếu Ấn Đại Hỗn Mang)',
    accentHex: '#EF4444',
    breakpoints: [
      {
        count: 2,
        summary: '+1.40× Ký hiệu, +1.12× Đội hình · Cấm Giáp · Bão Huyết Chiến ×1.40 (đốt 2 SL) · Chịu thêm 8% Huyết Thuế mỗi lượt',
      },
      {
        count: 4,
        summary: '+5.50× Ký hiệu, +4.40× Đội hình · +18 Phúc Đức · Bão Huyết Chiến ×1.55 (đốt 2 SL) · Chịu thêm 12% Huyết Thuế mỗi lượt',
      },
      {
        count: 6,
        summary: '+15.50× Ký hiệu, +12.40× Đội hình · +34 Phúc Đức · +180% thưởng cuối · Bão Huyết Chiến ×1.70 (đốt 3 SL) · Chịu thêm 16% Huyết Thuế',
      },
      {
        count: 8,
        summary: '+38.00× Ký hiệu, +30.40× Đội hình · +56 Phúc Đức · +400% thưởng cuối · Bão Huyết Chiến ×1.85 (đốt 3 SL) · Chịu thêm 22% Huyết Thuế',
      },
      {
        count: 11,
        summary: '+74.00× Ký hiệu, +59.20× Đội hình · +86 Phúc Đức · +860% thưởng cuối · Bão Huyết Chiến ×2.05 (đốt 4 SL) · Giảm 18% sát thương Sinh Lực · Chịu thêm 26% Huyết Thuế',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (13 Thánh Tích khác tên + Angron Huyết Thần): +95.0× Ký hiệu, +76.0× Đội hình · +116 Phúc Đức · +1250% thưởng cuối · Bão Huyết Chiến ×2.10 (đốt 4 SL) · Giảm 30% sát thương Sinh Lực · Chịu thêm 32% Huyết Thuế',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 2,
        name: 'Ngai Sọ & Bão Huyết Chiến (8 Đầu Lâu)',
        description:
          'Cấm Giáp: mọi Giáp hiện có hoặc nhận thêm đều lập tức vỡ thành +1 Đầu Lâu / 2 Giáp (tối thiểu +1). Nhận thêm Đầu Lâu từ: +1 mỗi Đội hình (mẫu hình) chính trúng, +1 mỗi Ô Xiềng Xích Trùm bị đập nát, và +1 mỗi 10 Sinh Lực mất đi. Đủ 8 Đầu Lâu sẽ kích Bão Huyết Chiến ở lượt quay tiếp theo: đập nát Ô Khóa Trùm, miễn Huyết Thuế trong lượt, nhân mạnh thưởng máu và đốt 2–4 SL (giữ tối thiểu 1 SL).',
      },
    ],
  },
  hex666: {
    id: 'hex666',
    name: 'Ngôi Sao Hỗn Mang',
    tagline: 'Khai thác biểu tượng Ngôi Sao Hỗn Mang (xuất hiện ở 3 ô giữa từ Chiến Dịch 10, trần 24%) để khuếch đại sức mạnh và đảo ngược lời nguyền khi rơi 3 Ngôi Sao',
    accentHex: '#F43F5E',
    breakpoints: [
      {
        count: 2,
        summary:
          '+2.20× Ký hiệu (+0.08× mỗi Ngôi Sao Hỗn Mang đã thấy, tối đa 80) · +1.76× Đội hình · +12 Phúc Đức · Giảm 55% Throne mất khi rơi 3 Ngôi Sao Hỗn Mang · Mỗi Ngôi Sao tự trả thêm Throne',
      },
      {
        count: 4,
        summary:
          '+2.0% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +7.50× Ký hiệu (+0.18× mỗi Ngôi Sao) · +6.00× Đội hình (+0.14× mỗi Ngôi Sao) · +26 Phúc Đức · +100% thưởng cuối · Giảm 85% Throne mất khi rơi 3 Ngôi Sao Hỗn Mang',
      },
      {
        count: 6,
        summary:
          '+3.0% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +18.0× Ký hiệu (+0.26× mỗi Ngôi Sao) · +14.4× Đội hình (+0.21× mỗi Ngôi Sao) · +42 Phúc Đức · +200% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+4.2% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +34.0× Ký hiệu (+0.36× mỗi Ngôi Sao) · +27.2× Đội hình (+0.29× mỗi Ngôi Sao) · +60 Phúc Đức · +380% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+5.5% tỉ lệ ra Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +44.0× Ký hiệu (+0.38× mỗi Ngôi Sao) · +35.2× Đội hình (+0.30× mỗi Ngôi Sao) · +68 Phúc Đức · +480% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Abaddon Hủy Diệt): +7.0% tỉ lệ Ngôi Sao Hỗn Mang · +62.0× Ký hiệu (+0.45× mỗi Ngôi Sao, tối đa 80) · +49.6× Đội hình (+0.36× mỗi Ngôi Sao) · +84 Phúc Đức · +780% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 6,
        name: 'Đảo Ngược Lời Nguyền',
        description:
          'Khi rơi 3 Ngôi Sao Hỗn Mang ở 3 ô giữa, thay vì bị trừ Throne trong đợt, lời nguyền đảo ngược thành thưởng ngay +65% thưởng đợt (tối đa 12% Thuế; giảm còn 50% / 25% nếu lặp lại trong cùng Đợt).',
      },
    ],
  },
  scholar: {
    id: 'scholar',
    name: 'Thư Viện Astartes',
    tagline: 'Tăng tốc thăng Quân Hàm để mở rộng Kho Thánh Tích và cộng hưởng sức mạnh tâm linh theo Quân Hàm hiện tại',
    accentHex: '#60A5FA',
    breakpoints: [
      {
        count: 2,
        summary:
          'Giảm 12% giá mua XP · Nhận thêm +2 XP mỗi Chiến Dịch · +1.00× Ký hiệu (+0.16× mỗi Cấp) và +0.80× Đội hình (+0.12× mỗi Cấp)',
      },
      {
        count: 4,
        summary:
          'Giảm 24% giá mua XP · +3 XP mỗi Chiến Dịch · +4.00× KH (+0.45×/Cấp) · +3.20× ĐH (+0.36×/Cấp) · +1.5 PĐ/Cấp',
      },
      {
        count: 6,
        summary:
          'Giảm 38% giá mua XP · +6 XP mỗi Chiến Dịch · +14.0× KH (+1.15×/Cấp) · +11.2× ĐH (+0.92×/Cấp) · +2.8 PĐ/Cấp · +220% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Giảm 48% giá mua XP · Nhận thêm +9 XP mỗi Chiến Dịch · +26.0× Ký hiệu (+1.70× mỗi Cấp) · +20.8× Đội hình (+1.36× mỗi Cấp) · +3.8 Phúc Đức mỗi Cấp · +460% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Tigurius): Giảm 60% giá mua XP · +14 XP mỗi Chiến Dịch · +48.0× Ký hiệu (+2.80× mỗi Cấp) · +38.4× Đội hình (+2.24× mỗi Cấp) · +5.6 Phúc Đức mỗi Cấp · +1050% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Sấm Sét Tri Thức',
        description:
          'Cứ mỗi 10 lượt quay, 1 tia sét đánh vào ô mua XP và tự động cộng miễn phí +1 XP.',
      },
      {
        unlockCount: 6,
        name: 'Đọc Trộm Warp',
        description:
          'Mỗi khi rơi 3 Ngôi Sao Hỗn Mang ở 3 ô giữa, Thư Viện hấp thu tri thức từ khe nứt Warp và cộng ngay +1 XP.',
      },
    ],
  },
  alchemist: {
    id: 'alchemist',
    name: 'Biologis Magos',
    tagline: 'Càng khai quật nhiều Cổ Vật STC thì chỉ số cải tạo gen và công suất cộng thêm càng áp đảo',
    accentHex: '#C084FC',
    breakpoints: [
      {
        count: 2,
        summary: '+0.80× Ký hiệu (+0.30× mỗi STC) và +0.64× Đội hình (+0.24× mỗi STC)',
      },
      {
        count: 4,
        summary:
          '+3.00× Ký hiệu (+0.75× mỗi STC), +2.40× Đội hình (+0.60× mỗi STC), +6 Phúc Đức (+2 mỗi STC)',
      },
      {
        count: 6,
        summary:
          '+8.50× KH (+1.35×/STC), +6.80× ĐH (+1.08×/STC), +14 PĐ (+3/STC) · +3 mọi Ký hiệu · +140% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+17.0× Ký hiệu (+2.20× mỗi STC), +13.6× Đội hình (+1.76× mỗi STC), +23 Phúc Đức (+3.6 mỗi STC) · +6 giá trị mọi Ký hiệu · +300% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+27.0× Ký hiệu (+3.20× mỗi STC), +21.6× Đội hình (+2.56× mỗi STC), +34 Phúc Đức (+4 mỗi STC) · +10 giá trị mọi Ký hiệu · +500% thưởng cuối',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (11 Thánh Tích khác tên + Archmagos Biologis): +36.0× Ký hiệu (+3.70× mỗi STC), +28.8× Đội hình (+2.96× mỗi STC), +44 Phúc Đức (+4.2 mỗi STC) · +15 mọi Ký hiệu · +840% thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Tái Cấu Trúc STC',
        description:
          'Mỗi khi mở bảng chọn Cổ Vật STC (sau CD 2, 5, 8, 12...), bạn nhận thêm +1 lượt Đổi Lại miễn phí cho mỗi ô lựa chọn (tổng 2/2 lượt đổi mỗi ô).',
      },
      {
        unlockCount: 6,
        name: 'STC Nâng Cấp',
        description:
          'Khi mở bảng chọn Cổ Vật STC, 1 trong 3 ô lựa chọn được cải tạo thành STC Nâng Cấp: giữ nguyên hiệu ứng gốc và gắn thêm nhãn cộng chỉ số vĩnh viễn.',
      },
    ],
  },

  // ============ SPECIAL MECHANIC TRAITS ============
  ambush: {
    id: 'ambush',
    name: 'Raven Guard',
    tagline: 'Ẩn mình bỏ qua đội hình nhỏ để tích chuỗi Phục Kích qua các lượt trượt, rồi tung đòn kết liễu chí mạng',
    accentHex: '#FB923C',
    breakpoints: [
      {
        count: 2,
        summary:
          'Bỏ qua Tuyến Ngang-3 · +0.80× Ký hiệu · +0.64× Đội hình · Mỗi lượt trượt cộng +8 Phúc Đức và +0.45× hệ số bùng nổ cho đòn trúng kế tiếp',
      },
      {
        count: 4,
        summary:
          'Bỏ qua Ngang-3 & Cột Dọc-3 · +4.00× Ký hiệu · +3.20× Đội hình · Mỗi lượt trượt cộng +14 Phúc Đức và +0.90× bùng nổ · 24% hoàn +1 lượt khi trượt',
      },
      {
        count: 6,
        summary:
          'Mở công tắc bật/tắt bỏ qua thêm Mũi Chéo-3 · +13.00× Ký hiệu · +10.40× Đội hình · +160% thưởng cuối · Mỗi lượt trượt cộng +22 Phúc Đức & +1.50× bùng nổ · 35% hoàn lượt · Giữ lại 45% chuỗi sau khi nổ',
      },
      {
        count: 8,
        summary:
          'Tùy chọn bỏ qua Mũi Chéo-3 · +28.00× Ký hiệu · +22.40× Đội hình · +400% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) cộng +32 Phúc Đức & +2.10× bùng nổ · 45% hoàn lượt · Giữ lại 45% chuỗi sau khi nổ',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (9 Thánh Tích khác tên + Corvus Corax): +38.0× Ký hiệu · +30.4× Đội hình · +560% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) +44 Phúc Đức & +2.75× bùng nổ · 52% hoàn lượt · Giữ 50% chuỗi',
      },
    ],
  },
  harmony: {
    id: 'harmony',
    name: 'Ultramarines',
    tagline: 'Binh pháp Codex Astartes đa binh chủng: hiệp đồng càng nhiều Binh Chủng khác nhau thì toàn quân càng mạnh (tối đa 7)',
    accentHex: '#2DD4BF',
    breakpoints: [
      {
        count: 2,
        summary:
          '+0.60× Ký hiệu, +0.48× Đội hình · Mỗi Binh Chủng kích hoạt (tối đa 7) cộng thêm +0.40× Ký hiệu, +0.32× Đội hình và +2 Phúc Đức',
      },
      {
        count: 4,
        summary:
          '+2.50× KH, +2.00× ĐH · Mỗi Binh Chủng kích hoạt (tối đa 7) +0.90× KH, +0.72× ĐH, +3 PĐ',
      },
      {
        count: 6,
        summary:
          '+7.00× Ký hiệu, +5.60× Đội hình · Mỗi Binh Chủng kích hoạt cộng +1.70× Ký hiệu, +1.36× Đội hình, +4 Phúc Đức · +70% (+12% mỗi binh chủng) thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+18.0× Ký hiệu, +14.4× Đội hình · Mỗi Binh Chủng kích hoạt cộng +3.60× Ký hiệu, +2.88× Đội hình, +5 Phúc Đức · +240% (+30% mỗi binh chủng) thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+28.0× Ký hiệu, +22.4× Đội hình · Mỗi Binh Chủng kích hoạt cộng +5.20× Ký hiệu, +4.16× Đội hình, +6 Phúc Đức · +500% (+45% mỗi binh chủng) thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (12 Thánh Tích khác tên + Roboute Guilliman): +45.0× Ký hiệu, +36.0× Đội hình · Mỗi Binh Chủng kích hoạt (tối đa 7) cộng +7.00× Ký hiệu, +5.60× Đội hình, +8 Phúc Đức · +920% (+65% mỗi binh chủng) thưởng cuối',
      },
    ],
    signatureSkills: [
      {
        unlockCount: 4,
        name: 'Vòng Lam Ω (Oath of Moment)',
        description:
          'Đầu mỗi lượt quay, Ultramarines đóng dấu Vòng Lam Ω lên 1 hàng ngang ngẫu nhiên. Sau khi hoàn tất mọi hiệu ứng biến đổi, nếu các ô trong hàng Ω vẫn không tạo được đội hình, hệ thống tự động Tái Quay miễn phí riêng hàng Ω đó 1 lần.',
      },
    ],
  },
  tribute: {
    id: 'tribute',
    name: 'Thuế Thập Phân',
    tagline: 'Tích Điểm Cống Phẩm qua mỗi lượt quay (tăng mạnh ở Đợt 2 và Đợt 3), giữ điểm nuôi Thánh Quang hoặc Mở Hòm Thập Phân nhận thưởng lớn',
    accentHex: '#FACC15',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở quyền Mở Hòm Thập Phân · +0.40× Ký hiệu, +0.32× Đội hình · Giữ điểm qua kỳ tăng +8% tốc độ điểm mỗi kỳ (tối đa 5 kỳ) · Thánh Quang (tối đa 6 tầng, mỗi 100 điểm): +0.10× Ký hiệu, +0.08× Đội hình, +1 Phúc Đức',
      },
      {
        count: 4,
        summary:
          'Tốc độ nhận điểm +37% (+10% mỗi kỳ giữ) · +2.60× Ký hiệu, +2.08× Đội hình, +10 Phúc Đức · Thánh Quang: +0.22× Ký hiệu, +0.18× Đội hình, +1 Phúc Đức mỗi 100 điểm (tối đa 6 tầng)',
      },
      {
        count: 6,
        summary:
          'Tốc độ nhận điểm +77% (+13% mỗi kỳ giữ) · +9.50× Ký hiệu, +7.60× Đội hình, +22 Phúc Đức · Thánh Quang: +0.40× Ký hiệu, +0.32× Đội hình, +2 Phúc Đức mỗi 100 điểm · +85% thưởng cuối (+115% khi giữ ≥ 450 điểm)',
      },
      {
        count: 8,
        summary:
          'Tốc độ nhận điểm +129% (+16% mỗi kỳ giữ) · +32.0× Ký hiệu, +25.6× Đội hình, +44 Phúc Đức · Thánh Quang: +0.80× Ký hiệu, +0.64× Đội hình, +3 Phúc Đức mỗi 100 điểm · +440% thưởng cuối',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (9 Thánh Tích khác tên + Malcador Ấn Quan): Tốc độ điểm +200% (+20% mỗi kỳ giữ) · +76.0× Ký hiệu, +60.8× Đội hình, +76 Phúc Đức · Thánh Quang (tối đa 14 tầng): +1.25× Ký hiệu, +1.00× Đội hình, +4 Phúc Đức mỗi 100 điểm · +1120% thưởng cuối',
      },
    ],
  },
  contraband: {
    id: 'contraband',
    name: 'Tòa Dị Giáo Đen',
    tagline: 'Thu Lệnh Đen từ chiến công, nộp thuế sớm và diệt Trùm để mua Vũ Khí Phá Trùm & Xeno-tech tại Kho Mật Tòa Dị Giáo',
    accentHex: '#34D399',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở Kho Mật Bậc 1 · +0.60× Ký hiệu, +0.48× Đội hình · Nhận +1 Lệnh Đen mỗi lượt trúng & đội hình từ 4 ô, +3 cuối Đợt, +8 khi diệt Trùm, +6 khi nộp thuế sớm',
      },
      {
        count: 4,
        summary:
          'Giảm 10% giá Kho Mật · Mở Bậc 2 · +3.20× Ký hiệu, +2.56× Đội hình, +12 Phúc Đức · Nhận +2 Lệnh Đen mỗi lượt trúng & đội hình từ 4 ô, +5 cuối Đợt, +14 diệt Trùm, +12 nộp sớm',
      },
      {
        count: 6,
        summary:
          'Giảm 20% giá Kho Mật · Mở Bậc 3 · +10.5× Ký hiệu, +8.40× Đội hình, +24 Phúc Đức · +130% thưởng cuối · Nhận +3 mỗi lượt trúng, +4 đội hình từ 4 ô, +8 cuối Đợt, +22 diệt Trùm, +20 nộp sớm',
      },
      {
        count: 8,
        summary:
          'Giảm 30% giá Kho Mật · +26.0× Ký hiệu, +20.8× Đội hình, +36 Phúc Đức · +340% thưởng cuối · Nhận +5 mỗi lượt trúng, +6 đội hình từ 4 ô, +14 cuối Đợt, +34 diệt Trùm, +30 nộp sớm',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Inquisitor Eisenhorn): Giảm 40% giá Kho Mật · +68.0× Ký hiệu, +54.4× Đội hình, +68 Phúc Đức · +850% thưởng cuối · +7/trúng, +9/đội hình lớn, +20/Đợt, +48/Trùm, +40 nộp sớm',
      },
    ],
  },
  blessed: {
    id: 'blessed',
    name: 'Adepta Sororitas',
    tagline: 'Cho phép chọn 1 trong 7 Ký hiệu để Thánh Hóa — giúp ký hiệu đó xuất hiện dày hơn và tăng giá trị gốc theo Đức Tin',
    accentHex: '#F472B6',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chọn 1 Ký hiệu Thánh Hóa: +3 trọng số xuất hiện · +1 Giá trị gốc · +0.35× Ký hiệu và +0.28× Đội hình',
      },
      {
        count: 2,
        summary:
          'Ký hiệu Thánh Hóa nhận +4 trọng số · +2 Giá trị gốc · +1.30× Ký hiệu và +1.04× Đội hình',
      },
      {
        count: 3,
        summary:
          'Ký hiệu Thánh Hóa nhận +6 trọng số · +3 Giá trị gốc · +3.50× Ký hiệu · +2.80× Đội hình và +12 Phúc Đức',
      },
      {
        count: 4,
        summary:
          'Ký hiệu Thánh Hóa nhận +7 trọng số · +4 Giá trị gốc · +7.50× Ký hiệu · +6.00× Đội hình · +20 Phúc Đức · +100% thưởng cuối',
      },
      {
        count: 5,
        summary:
          'Ký hiệu Thánh Hóa nhận +10 trọng số · +6 Giá trị gốc · +14.50× Ký hiệu · +11.60× Đội hình · +30 Phúc Đức · +200% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Ký hiệu Thánh Hóa nhận +11 trọng số · +7 Giá trị gốc · +19.50× Ký hiệu · +15.60× Đội hình · +36 Phúc Đức · +245% thưởng cuối',
      },
      {
        count: 7,
        summary:
          'Ký hiệu Thánh Hóa nhận +12 trọng số · +8 Giá trị gốc · +25.50× Ký hiệu · +20.40× Đội hình · +44 Phúc Đức · +300% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Ký hiệu Thánh Hóa nhận +14 trọng số · +9 Giá trị gốc · +38.00× Ký hiệu · +30.40× Đội hình · +52 Phúc Đức · +450% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Thánh Celestine): Ký hiệu Thánh Hóa nhận +18 trọng số · +12 Giá trị gốc · +74.0× Ký hiệu · +59.2× Đội hình · +75 Phúc Đức · +840% thưởng cuối',
      },
    ],
  },
  doomsday_dice: {
    id: 'doomsday_dice',
    name: 'Xúc Xắc Biến Ảo',
    tagline: 'Tzeentch — Con số thiêng 9 · Tung Xúc Xắc Warp đổi ô lẻ thành Ký hiệu chủ lực, tích Điểm Biến Hóa (9 điểm nổ Bão Tâm Linh nâng bậc 2–4 ô & +15% thưởng lượt) & mở nút Hoán Đổi Warp (1/Đợt). Khắc Khorne (-10% nếu thiếu Ấn Đại Hỗn Mang)',
    accentHex: '#818CF8',
    breakpoints: [
      {
        count: 3,
        summary:
          'Tung 1 Xúc Xắc Warp (1–6) · Mở nút Hoán Đổi Warp (1/Đợt) · Mỗi 9 Điểm Biến Hóa nổ Bão Tâm Linh nâng bậc 2 ô & +15% thưởng lượt · +0.70× Ký hiệu, +0.55× Đội hình, +6 Phúc Đức · +6.0 Giá trị EXTERMINATUS',
      },
      {
        count: 5,
        summary:
          'Tung 1 Xúc Xắc Warp +1 ô (2–7 ô) · Bão Tâm Linh nâng bậc 3 ô & +15% thưởng lượt · +4.20× Ký hiệu, +3.40× Đội hình, +14 Phúc Đức · +65% thưởng cuối · +12.0 Giá trị & +18% thưởng EXTERMINATUS',
      },
      {
        count: 7,
        summary:
          'Tung 2 Xúc Xắc Warp (2–9 ô, trần 9 ô/lượt) · Bão Tâm Linh nâng bậc 3 ô & +15% thưởng lượt · +14.0× Ký hiệu, +11.2× Đội hình, +18 Phúc Đức · +220% thưởng cuối · +18.0 Giá trị & +18% thưởng EXTERMINATUS',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Tzeentch Biến Hóa): Tung 2 Xúc Xắc (mặt nhỏ nhất từ 2; với Tzeentch thành 3 viên, trần 9 ô/lượt) · Bão Tâm Linh nâng bậc 4 ô & +15% thưởng lượt · +42.0× Ký hiệu, +34.0× Đội hình, +50 Phúc Đức · +680% thưởng cuối · +28.0 Giá trị & +35% thưởng EXTERMINATUS',
      },
    ],
  },
  nurgle: {
    id: 'nurgle',
    name: 'Vệ Binh Tử Thần',
    tagline: 'Nurgle — Con số thiêng 7 · Lây lan Ô Dịch Hạch trên bảng 3×5 (tối đa 7 tầng, trần +450% mỗi đội hình, không khóa ô) & Bất Hoại hồi Sinh Lực. Cái giá: -15% thưởng 2 lượt đầu Đợt. Khắc Slaanesh (-10% nếu thiếu Ấn Đại Hỗn Mang)',
    accentHex: '#84CC16',
    breakpoints: [
      {
        count: 2,
        summary:
          'Gieo 1 Ô Dịch Hạch/lượt (tối đa 4 ô), +1 tầng/lượt (trần 7), +6% giá trị Đội hình/tầng (trần +450%/đội hình) · +0.60× Ký hiệu · +0.50× Đội hình · Giảm 10% sát thương Sinh Lực · Cái giá: -15% thưởng ở 2 lượt đầu mỗi Đợt',
      },
      {
        count: 4,
        summary:
          'Lây lan 1 ô kề bên mỗi lượt (tối đa 7 ô), +9%/tầng (trần +450%) · Hồi +3 Sinh Lực cuối Đợt · +1.50× Ký hiệu · +1.25× Đội hình · Giảm 14% sát thương Sinh Lực',
      },
      {
        count: 6,
        summary:
          'Trần 11 Ô Dịch Hạch, +12%/tầng (trần +450%) · Đội hình chứa ≥ 3 Ô Dịch Hạch bỏ qua Ô Xiềng Xích Trùm trên các ô đó · Hồi +5 SL cuối Đợt · +3.20× Ký hiệu · +2.60× Đội hình · +120% thưởng cuối · Giảm 18% sát thương SL',
      },
      {
        count: 8,
        summary:
          'Trần 13 Ô Dịch Hạch, lây lan 2 ô kề bên/lượt, +15%/tầng (trần +450%) · Hồi +7 SL cuối Đợt · +6.00× Ký hiệu · +5.00× Đội hình · +380% thưởng cuối · Giảm 22% sát thương SL',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Mortarion): Toàn bộ 15 ô đều có thể nhiễm bệnh (trần 7 tầng, +18%/tầng, trần +450%/đội hình) · Cứ mỗi 7 Ô Dịch Hạch kích hoạt trong lượt nhân ×1.55 tổng thưởng (tối đa ×2.40) · Hồi +10 SL cuối Đợt · +10.50× Ký hiệu · +8.80× Đội hình · +850% thưởng cuối · Giảm 25% sát thương SL',
      },
    ],
  },
  slaanesh: {
    id: 'slaanesh',
    name: 'Con Của Hoàng Đế',
    tagline: 'Slaanesh — Con số thiêng 6 · Tích Hưng Phấn theo chuỗi quay TRÚNG liên tiếp & phát Khúc Ca Sóng Âm đánh lặp Đội hình mạnh nhất (trần 100%). Cái giá: +15% phí Đổi Quân Nhu và gói 3/7 lượt. Khắc Nurgle (-10% nếu thiếu Ấn Đại Hỗn Mang)',
    accentHex: '#EC4899',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mỗi lượt trúng liên tiếp tích +1 Hưng Phấn (tối đa 6 tầng; trượt mất 50%). Mỗi tầng +0.60× Ký hiệu & +4 Phúc Đức · Cái giá: +15% phí Đổi Quân Nhu và gói 3/7 lượt',
      },
      {
        count: 4,
        summary:
          'Khi trúng ≥ 2 đội hình hoặc đạt ≥ 6 Hưng Phấn, phát Sóng Âm lặp lại đội hình mạnh nhất ở 40% giá trị · +1.20× Ký hiệu · +1.00× Đội hình',
      },
      {
        count: 6,
        summary:
          'Trần 9 tầng Hưng Phấn · Sóng Âm lặp lại ở 75% giá trị · Mỗi lần Đổi Quân Nhu trong Chiến Dịch cộng +1 Hưng Phấn & +6% thưởng cuối (tối đa 6 lần/Kỳ) · +2.80× Ký hiệu · +2.40× Đội hình · +140% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Trần 12 tầng Hưng Phấn · Sóng Âm lặp lại 2 đội hình mạnh nhất ở 90% giá trị · +5.80× Ký hiệu · +4.80× Đội hình · +420% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Fulgrim): Giao Hưởng Hoàn Mỹ — Sóng Âm lặp lại 100% (trần 100%) cho TẤT CẢ đội hình từ 4 ô trở lên; đạt 6 hoặc ≥ 12 tầng Hưng Phấn nhân ×1.50 tổng thưởng cuối · +10.0× Ký hiệu · +8.50× Đội hình · +920% thưởng cuối',
      },
    ],
  },
  aegis: {
    id: 'aegis',
    name: 'Imperial Fists',
    tagline: 'Dựng Giáp Năng Lượng Aegis (trần 40% Sinh Lực tối đa, hao 50% qua Chiến Dịch) đỡ sát thương khi rơi 3 Ngôi Sao Hỗn Mang/thiếu thuế, cộng sức mạnh theo Sinh Lực hiện có (khi Sinh Lực ≤ 50%, chỉ số cộng theo Sinh Lực giảm 50% để chống cộng dồn 2 đầu với Blood Angels)',
    accentHex: '#06B6D4',
    breakpoints: [
      {
        count: 2,
        summary:
          '+5 Giáp mỗi Chiến Dịch và +1 Giáp cuối Đợt · Mỗi 10 Sinh Lực hiện tại (tối đa 200) cộng +0.16× Ký hiệu và +0.13× Đội hình · +6 Phúc Đức',
      },
      {
        count: 4,
        summary:
          '+9 Giáp mỗi Chiến Dịch và +2 Giáp cuối Đợt · +10 Sinh Lực tối đa · Mỗi 10 Sinh Lực hiện tại cộng +0.50× Ký hiệu, +0.40× Đội hình và +1.4 Phúc Đức',
      },
      {
        count: 6,
        summary:
          '+14 Giáp mỗi Chiến Dịch và +3 Giáp cuối Đợt · +20 Sinh Lực tối đa · Mỗi 10 Sinh Lực hiện tại cộng +1.25× Ký hiệu, +1.00× Đội hình, +2.2 Phúc Đức · +120% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+20 Giáp mỗi Chiến Dịch và +4 Giáp cuối Đợt · +32 Sinh Lực tối đa · Mỗi 10 Sinh Lực hiện tại cộng +3.20× Ký hiệu, +2.56× Đội hình, +3.6 Phúc Đức · +480% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (10 Thánh Tích khác tên + Rogal Dorn): +28 Giáp mỗi Chiến Dịch và +6 Giáp cuối Đợt · +50 Sinh Lực tối đa · Mỗi 10 Sinh Lực hiện tại (tối đa 200) cộng +5.00× Ký hiệu, +4.00× Đội hình, +5.2 Phúc Đức · Giảm 15% sát thương Sinh Lực · +940% thưởng cuối',
      },
    ],
  },
  bloodfury: {
    id: 'bloodfury',
    name: 'Blood Angels',
    tagline: 'Cơn Khát Đỏ: mất càng nhiều Sinh Lực thì cuồng nộ càng khủng khiếp (tối đa 14 tầng / 140 Sinh Lực đã mất)',
    accentHex: '#E11D48',
    breakpoints: [
      {
        count: 2,
        summary:
          '+16 Sinh Lực tối đa · Mỗi 10 Sinh Lực đã mất (tối đa 140 / 14 tầng) cộng +0.22× Ký hiệu, +0.18× Đội hình và +1.26 Phúc Đức · Cộng thêm +0.25× Ký hiệu gốc',
      },
      {
        count: 4,
        summary:
          '+24 Sinh Lực tối đa · Mỗi 10 Sinh Lực đã mất cộng +0.63× Ký hiệu, +0.50× Đội hình và +2.4 Phúc Đức · Khi Sinh Lực ≤ 60% nhận thêm +1 lượt mỗi Đợt',
      },
      {
        count: 6,
        summary:
          '+36 Sinh Lực tối đa · Mỗi 10 Sinh Lực đã mất cộng +1.70× Ký hiệu, +1.36× Đội hình và +5.0 Phúc Đức · +145% thưởng cuối · Khi Sinh Lực ≤ 40% nhân ×1.10 tổng thưởng',
      },
      {
        count: 8,
        summary:
          '+52 Sinh Lực tối đa · Mỗi 10 Sinh Lực đã mất cộng +4.10× Ký hiệu, +3.28× Đội hình và +9.2 Phúc Đức · +420% thưởng cuối · Khi Sinh Lực ≤ 40% nhân ×1.20 tổng thưởng',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (9 Thánh Tích khác tên + Sanguinius): +70 Sinh Lực tối đa · Mỗi 10 Sinh Lực đã mất (tối đa 14 tầng) cộng +6.50× Ký hiệu, +5.20× Đội hình và +13.5 Phúc Đức · +850% thưởng cuối · Khi Sinh Lực ≤ 40% nhân ×1.30 tổng thưởng',
      },
    ],
  },
  four_horsemen: {
    id: 'four_horsemen',
    name: 'White Scars',
    tagline: 'Đột kích cơ động: CHỈ tính thưởng cho 3 Đội hình Vuông Góc Chữ L (L-3, L-4, L-5) — toàn bộ 14 đội hình thường sẽ tắt (trừ EXTERMINATUS 15 ô)',
    accentHex: '#CBD5E1',
    breakpoints: [
      {
        count: 1,
        summary:
          'CHẾ ĐỘ ĐỘT KÍCH CHỮ L: Mở 3 Đội hình Chữ L (L-3, L-4, L-5) và tắt toàn bộ 14 đội hình thường (trừ EXTERMINATUS 15 ô) · +0.60× Ký hiệu · +0.80× Đội hình · +6 Phúc Đức',
      },
      {
        count: 2,
        summary:
          'Tăng giá trị Chữ L (+1.2 L-3, +2.5 L-4, +4.5 L-5) · +4.50× Ký hiệu · +5.00× Đội hình · +16 Phúc Đức · +1 lượt mỗi Đợt',
      },
      {
        count: 3,
        summary:
          'Tăng mạnh Chữ L (+2.4 L-3, +5.0 L-4, +9.0 L-5) · +16.0× Ký hiệu · +16.0× Đội hình · +28 Phúc Đức · +1 lượt mỗi Đợt · +260% thưởng cuối',
      },
      {
        count: 4,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (3 Kỵ Binh khác tên + Jaghatai Khan): +4.0 L-3, +8.5 L-4, +16.0 L-5 · +52.0× Ký hiệu · +48.0× Đội hình · +48 Phúc Đức · +2 lượt mỗi Đợt · +760% thưởng cuối',
      },
    ],
  },
  beast_tamer: {
    id: 'beast_tamer',
    name: 'Lò Rèn Salamanders',
    tagline: 'Triển khai tối đa 1 Chiến Hồn Cơ Giới trên kệ. Trước khi tính thưởng, Chiến Hồn hấp thụ ký hiệu lẻ tương thích để xuất Throne, tích XP và Nâng Cấp Cấp 10',
    accentHex: '#A3E635',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chỉ triển khai tối đa 1 Chiến Hồn · Thiên Sứ Cherub & Chiến Ngao Arbites: ổn định từ Cấp 1 (+0.25× KH/+0.20× ĐH mỗi cấp, trần 800 ô) · Cơ Long Đúc Lò: khởi đầu yếu (0 chỉ số gốc), tăng bùng nổ theo từng ô hấp thụ (+0.028× KH/+0.022× ĐH mỗi ô, trần 160 ô). Đạt Cấp 10 Nâng Cấp mở tuyệt kỹ.',
      },
    ],
  },

  exorcist: {
    id: 'exorcist',
    name: 'Grey Knights',
    tagline: 'Binh Chủng Độc Nhất — Diệt Quỷ Ordo Malleus, khắc tinh tuyệt đối của Ngôi Sao Hỗn Mang',
    accentHex: '#FEF08A',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          '25% cơ hội thanh tẩy mọi Ngôi Sao Hỗn Mang thành ký hiệu Đế Chế. Mỗi Ngôi Sao bị thanh tẩy (tối đa 60) cộng vĩnh viễn +0.04× Hệ số Ký hiệu.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Thánh Tích + Kaldor Draigo): Thanh tẩy 50% mỗi Ngôi Sao Hỗn Mang (tổng 70% khi cộng dồn với Kaldor Draigo) · Mỗi Ngôi Sao bị xóa (tối đa 60) cộng +0.14× Ký hiệu và +0.11× Đội hình · +36.0× Ký hiệu, +28.8× Đội hình, +38 Phúc Đức · +460% thưởng cuối',
      },
    ],
  },
  archfiend: {
    id: 'archfiend',
    name: 'Hắc Quân Đoàn',
    tagline: 'Binh Chủng Độc Nhất — đảo ngược hoàn toàn lời nguyền khi rơi 3 Ngôi Sao Hỗn Mang thành chiến lợi phẩm khổng lồ',
    accentHex: '#FB7185',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          'Giảm 50% sát thương Sinh Lực và không mất Throne khi rơi 3 Ngôi Sao Hỗn Mang (không miễn nhiễm sát thương). Ngược lại, thưởng ngay +80% tổng Throne trong Đợt (tối đa 12% Thuế, giảm 50%/25% nếu lặp trong Đợt) và +1 Lệnh Ấn.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Thánh Tích + Horus Lupercal): Đảo ngược lời nguyền 3 Ngôi Sao Hỗn Mang tối thượng (+115%, trần 16% Thuế) · +5.0% tỉ lệ Ngôi Sao Hỗn Mang (từ Chiến Dịch 10) · +54.0× Ký hiệu, +43.2× Đội hình, +56 Phúc Đức · +680% thưởng cuối',
      },
    ],
  },
  sovereign: {
    id: 'sovereign',
    name: 'Ngai Vàng Terra',
    tagline: 'Binh Chủng Độc Nhất — chiếu chỉ Hoàng Đế khuếch đại toàn quân và nhân thẳng tổng chiến lợi phẩm cuối cùng',
    accentHex: '#FBBF24',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          'Cộng thêm +1 mốc cho mọi Binh Chủng đa mốc có ít nhất 3 Thánh Tích (tối đa +1 mốc từ Thánh Tích/STC, tổng +2 khi có Hoàng Đế Nhân Loại với binh chủng từ 4 Thánh Tích) · Nhân ×1.02 tổng thưởng cuối cùng.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Thánh Tích + Hoàng Đế Nhân Loại): Nhân ×1.35 tổng chiến lợi phẩm cuối cùng · +480% thưởng cuối · +34.0× Ký hiệu, +27.2× Đội hình, +38 Phúc Đức',
      },
    ],
  },
  orks: {
    id: 'orks',
    name: 'Orks Da Xanh',
    tagline: 'Tích Thanh Năng Lượng WAAAGH!!! (0/12) từ mọi hành động ồn ào & xả Đạn DAKKA bắn vỡ Ô Khóa Trùm, gắn dấu DAKK tăng thưởng. Cái giá: Kẹt Nòng 18% ngoài WAAAGH! (-25% thưởng lượt, nhưng bù +3 WAAAGH!)',
    accentHex: '#65A30D',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở Thanh WAAAGH! (12 điểm) · Xả 2 phát Dakka/lượt (dấu DAKK +25%/ô, 60% phá Ô Khóa) · WAAAGH! kéo dài 2 lượt (+1 lượt miễn phí, ×1.35 thưởng cuối, ×2 đạn Dakka) · +0.85× KH · +0.72× ĐH · Kẹt Nòng 18% (-25% thưởng, +3 WAAAGH!)',
      },
      {
        count: 4,
        summary:
          'Xả 3 phát Dakka/lượt (DAKK +32%/ô) · WAAAGH! nhân ×1.50 thưởng cuối · +2.60× Ký hiệu · +1.95× Đội hình · +12 Phúc Đức',
      },
      {
        count: 6,
        summary:
          'Xả 4 phát Dakka/lượt (DAKK +38%/ô) · WAAAGH! nhân ×1.65 và bắn vỡ 100% Ô Khóa · +7.50× Ký hiệu · +6.00× Đội hình · +24 Phúc Đức · +150% thưởng cuối · Kẹt Nòng giảm còn 12%',
      },
      {
        count: 8,
        summary:
          'Xả 5 phát Dakka/lượt (DAKK +42%/ô) · WAAAGH! nhân ×1.85 · +18.5× Ký hiệu · +14.8× Đội hình · +42 Phúc Đức · +540% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Gork & Mork): Xả 6 phát Dakka/lượt (DAKK +45%/ô, ×2 đạn = 12 phát trong WAAAGH!) · WAAAGH! kéo dài 3 lượt (+2 lượt miễn phí, ×2.10 thưởng cuối) · +38.0× Ký hiệu · +30.4× Đội hình · +64 Phúc Đức · +1.050% thưởng cuối',
      },
    ],
  },
  tyranids: {
    id: 'tyranids',
    name: 'Bầy Đàn Tyranids',
    tagline: 'Thu hoạch Sinh Khối (Biomass) vĩnh viễn để mở 4 Đột Biến Thích Nghi [50 SK: Nhân Bản Bầy Đàn · 150 SK: Bóng Tối Warp · 350 SK: +6 SL & +6 Giáp/CD · 700 SK: Đột Biến Đỉnh Cao]. Cái giá: Lãi suất Throne cuối Đợt giảm 50%',
    accentHex: '#C026D3',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở Hồ Sinh Khối · Mỗi 25 SK (trần 20 tầng) cộng +0.12× KH, +0.10× ĐH · +0.75× KH · +0.60× ĐH · Cái giá: Giảm 50% lãi suất cuối Đợt',
      },
      {
        count: 4,
        summary:
          'Tốc độ Sinh Khối +40% · Nhân Bản 1 ô (65%) · Mỗi 25 SK (trần 28 tầng) cộng +0.24× KH, +0.20× ĐH · +2.20× Ký hiệu · +1.80× Đội hình · +10 Phúc Đức',
      },
      {
        count: 6,
        summary:
          'Tốc độ Sinh Khối +85% · Nhân Bản 2 ô (85%) · Mỗi 25 SK (trần 36 tầng) cộng +0.45× KH, +0.36× ĐH · +7.50× Ký hiệu · +6.00× Đội hình · +22 Phúc Đức · +120% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Tốc độ Sinh Khối +120% · Nhân Bản 2 ô (95%) · Mỗi 25 SK (trần 44 tầng) cộng +0.80× KH, +0.64× ĐH · +18.0× Ký hiệu · +14.4× Đội hình · +38 Phúc Đức · +460% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (8 Thánh Tích khác tên + Swarmlord): Tốc độ Sinh Khối +200% · Nhân Bản 3 ô (100% mỗi lượt) · Mỗi 25 SK (trần 60 tầng) cộng +1.15× KH, +0.92× ĐH · +36.0× Ký hiệu · +28.8× Đội hình · +64 Phúc Đức · +920% thưởng cuối',
      },
    ],
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS);
