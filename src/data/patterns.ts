import { PatternCoord, PatternDef, PatternId } from '../types/game';

const c = (row: number, col: number): PatternCoord => ({ row, col });

function buildHorInstances(len: number): PatternCoord[][] {
  const result: PatternCoord[][] = [];
  for (let r = 0; r < 3; r++) {
    for (let startCol = 0; startCol <= 5 - len; startCol++) {
      const cells: PatternCoord[] = [];
      for (let i = 0; i < len; i++) {
        cells.push(c(r, startCol + i));
      }
      result.push(cells);
    }
  }
  return result;
}

function buildVertInstances(): PatternCoord[][] {
  const result: PatternCoord[][] = [];
  for (let col = 0; col < 5; col++) {
    result.push([c(0, col), c(1, col), c(2, col)]);
  }
  return result;
}

function buildDiagInstances(): PatternCoord[][] {
  const result: PatternCoord[][] = [];
  for (let startCol = 0; startCol <= 2; startCol++) {
    // Down-right diagonal
    result.push([c(0, startCol), c(1, startCol + 1), c(2, startCol + 2)]);
    // Up-right diagonal
    result.push([c(2, startCol), c(1, startCol + 1), c(0, startCol + 2)]);
  }
  return result;
}

const ALL_15_CELLS: PatternCoord[] = [];
for (let r = 0; r < 3; r++) {
  for (let col = 0; col < 5; col++) {
    ALL_15_CELLS.push(c(r, col));
  }
}

const FRAME_CELLS: PatternCoord[] = [
  c(0, 0), c(0, 1), c(0, 2), c(0, 3), c(0, 4),
  c(1, 0),                            c(1, 4),
  c(2, 0), c(2, 1), c(2, 2), c(2, 3), c(2, 4),
];

const EYE_CELLS: PatternCoord[] = [
  c(1, 0),
  c(0, 1), c(2, 1),
  c(0, 2), c(2, 2),
  c(0, 3), c(2, 3),
  c(1, 4),
];

const CROSS_INSTANCES: PatternCoord[][] = [
  // Centered on col 1, 2, or 3
  [c(0, 1), c(1, 0), c(1, 1), c(1, 2), c(2, 1)],
  [c(0, 2), c(1, 1), c(1, 2), c(1, 3), c(2, 2)],
  [c(0, 3), c(1, 2), c(1, 3), c(1, 4), c(2, 3)],
];

const WINGS_CELLS: PatternCoord[] = [
  c(0, 0), c(1, 0), c(2, 0),
  c(0, 4), c(1, 4), c(2, 4),
];

/** 2×2 corner L-shape (3 cells) — all 4 rotations across the 3×5 grid (32 instances) */
function buildLCornerInstances(): PatternCoord[][] {
  const result: PatternCoord[][] = [];
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 4; col++) {
      // L (bottom-left corner)
      result.push([c(r, col), c(r + 1, col), c(r + 1, col + 1)]);
      // J (bottom-right corner)
      result.push([c(r, col + 1), c(r + 1, col + 1), c(r + 1, col)]);
      // Γ (top-left corner)
      result.push([c(r, col), c(r + 1, col), c(r, col + 1)]);
      // 7 (top-right corner)
      result.push([c(r, col + 1), c(r + 1, col + 1), c(r, col)]);
    }
  }
  return result;
}

/** Classic Knight/Tetromino L-shape (4 cells: 3×2 tall & 2×3 wide, 40 instances) */
function buildLSmallInstances(): PatternCoord[][] {
  const result: PatternCoord[][] = [];
  // 3×2 Tall L (4 cols × 4 orientations = 16)
  for (let col = 0; col < 4; col++) {
    result.push([c(0, col), c(1, col), c(2, col), c(2, col + 1)]);
    result.push([c(0, col + 1), c(1, col + 1), c(2, col + 1), c(2, col)]);
    result.push([c(0, col), c(1, col), c(2, col), c(0, col + 1)]);
    result.push([c(0, col + 1), c(1, col + 1), c(2, col + 1), c(0, col)]);
  }
  // 2×3 Wide L (2 rows × 3 cols × 4 orientations = 24)
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 3; col++) {
      result.push([c(r, col), c(r, col + 1), c(r, col + 2), c(r + 1, col)]);
      result.push([c(r, col), c(r, col + 1), c(r, col + 2), c(r + 1, col + 2)]);
      result.push([c(r + 1, col), c(r + 1, col + 1), c(r + 1, col + 2), c(r, col)]);
      result.push([c(r + 1, col), c(r + 1, col + 1), c(r + 1, col + 2), c(r, col + 2)]);
    }
  }
  return result;
}

/** 3×3 Grand L-shape (5 cells: 3 vertical + 3 horizontal sharing a corner, 12 instances) */
function buildLGrandInstances(): PatternCoord[][] {
  const result: PatternCoord[][] = [];
  for (let col = 0; col < 3; col++) {
    // Normal L
    result.push([c(0, col), c(1, col), c(2, col), c(2, col + 1), c(2, col + 2)]);
    // Mirrored J
    result.push([c(0, col + 2), c(1, col + 2), c(2, col + 2), c(2, col + 1), c(2, col)]);
    // Inverted Γ
    result.push([c(0, col), c(1, col), c(2, col), c(0, col + 1), c(0, col + 2)]);
    // Inverted 7
    result.push([c(0, col + 2), c(1, col + 2), c(2, col + 2), c(0, col + 1), c(0, col)]);
  }
  return result;
}

export function isLShapePattern(id: PatternId): boolean {
  return id === 'l_corner' || id === 'l_small' || id === 'l_grand';
}

export const PATTERNS: Record<PatternId, PatternDef> = {
  hor_s: {
    id: 'hor_s',
    name: 'Tuyến Ngang-3',
    code: 'HOR-3',
    description: '3 ô liền kề trên cùng một chiến tuyến ngang.',
    baseValue: 1.0,
    tier: 'basic',
    previewCells: [c(1, 0), c(1, 1), c(1, 2)],
    instances: buildHorInstances(3),
  },
  vert: {
    id: 'vert',
    name: 'Cột Dọc-3',
    code: 'VERT-3',
    description: 'Trọn vẹn 3 ô trên cùng một trục đổ bộ dọc.',
    baseValue: 1.4,
    tier: 'basic',
    previewCells: [c(0, 2), c(1, 2), c(2, 2)],
    instances: buildVertInstances(),
  },
  diag: {
    id: 'diag',
    name: 'Mũi Chéo-3',
    code: 'DIAG-3',
    description: '3 ô xếp theo mũi xung kích chéo lên hoặc xuống.',
    baseValue: 1.6,
    tier: 'basic',
    previewCells: [c(0, 1), c(1, 2), c(2, 3)],
    instances: buildDiagInstances(),
  },
  hor_l: {
    id: 'hor_l',
    name: 'Tuyến Ngang-4',
    code: 'HOR-4',
    description: '4 ô liền kề trên cùng một chiến tuyến ngang.',
    baseValue: 2.4,
    tier: 'advanced',
    previewCells: [c(1, 0), c(1, 1), c(1, 2), c(1, 3)],
    instances: buildHorInstances(4),
  },
  hor_xl: {
    id: 'hor_xl',
    name: 'Tuyến Ngang-5',
    code: 'HOR-5',
    description: 'Trọn vẹn cả 5 ô trên một chiến tuyến ngang.',
    baseValue: 4.8,
    tier: 'advanced',
    previewCells: [c(1, 0), c(1, 1), c(1, 2), c(1, 3), c(1, 4)],
    instances: buildHorInstances(5),
  },
  v_shape: {
    id: 'v_shape',
    name: 'Mũi Nhọn V',
    code: 'SPEAR-V',
    description: '5 ô tạo thành mũi giáo chữ V đâm xuống.',
    baseValue: 4.2,
    tier: 'advanced',
    previewCells: [c(0, 0), c(1, 1), c(2, 2), c(1, 3), c(0, 4)],
    instances: [[c(0, 0), c(1, 1), c(2, 2), c(1, 3), c(0, 4)]],
  },
  inv_v: {
    id: 'inv_v',
    name: 'Khiên Đỉnh Λ',
    code: 'BASTION',
    description: '5 ô tạo thành chiến lũy đỉnh Λ hướng lên.',
    baseValue: 4.2,
    tier: 'advanced',
    previewCells: [c(2, 0), c(1, 1), c(0, 2), c(1, 3), c(2, 4)],
    instances: [[c(2, 0), c(1, 1), c(0, 2), c(1, 3), c(2, 4)]],
  },
  zig: {
    id: 'zig',
    name: 'Xung Nhịp Zig',
    code: 'ZIG',
    description: '5 ô gợn sóng oanh kích bắt đầu từ hàng trên.',
    baseValue: 5.0,
    tier: 'advanced',
    previewCells: [c(0, 0), c(1, 1), c(0, 2), c(1, 3), c(0, 4)],
    instances: [
      [c(0, 0), c(1, 1), c(0, 2), c(1, 3), c(0, 4)],
      [c(1, 0), c(2, 1), c(1, 2), c(2, 3), c(1, 4)],
    ],
  },
  zag: {
    id: 'zag',
    name: 'Xung Nhịp Zag',
    code: 'ZAG',
    description: '5 ô gợn sóng oanh kích bắt đầu từ hàng dưới.',
    baseValue: 5.0,
    tier: 'advanced',
    previewCells: [c(2, 0), c(1, 1), c(2, 2), c(1, 3), c(2, 4)],
    instances: [
      [c(2, 0), c(1, 1), c(2, 2), c(1, 3), c(2, 4)],
      [c(1, 0), c(0, 1), c(1, 2), c(0, 3), c(1, 4)],
    ],
  },
  cross: {
    id: 'cross',
    name: 'Thập Tự Đế Chế',
    code: 'CRUX',
    description: '5 ô xếp hình Thập Tự Crux tại cột 2, 3 hoặc 4.',
    baseValue: 5.8,
    tier: 'grand',
    previewCells: [c(0, 2), c(1, 1), c(1, 2), c(1, 3), c(2, 2)],
    instances: CROSS_INSTANCES,
  },
  wings: {
    id: 'wings',
    name: 'Đôi Cánh Aquila',
    code: 'AQUILA',
    description: 'Cột đầu tiên và cột cuối cùng đồng nhất 6 ô.',
    baseValue: 6.5,
    tier: 'grand',
    previewCells: WINGS_CELLS,
    instances: [WINGS_CELLS],
  },
  eye: {
    id: 'eye',
    name: 'Con Mắt Kinh Hoàng',
    code: 'TERROR',
    description: '8 ô tạo thành Vòng Mắt bao quanh trục giữa.',
    baseValue: 10.5,
    tier: 'grand',
    previewCells: EYE_CELLS,
    instances: [EYE_CELLS],
  },
  frame: {
    id: 'frame',
    name: 'Pháo Đài Khung',
    code: 'FORTRESS',
    description: '12 ô bao kín toàn bộ tường thành ngoài bảng 3×5.',
    baseValue: 14.0,
    tier: 'grand',
    previewCells: FRAME_CELLS,
    instances: [FRAME_CELLS],
  },
  jackpot: {
    id: 'jackpot',
    name: 'EXTERMINATUS',
    code: 'EXTERMINATUS',
    description: 'Toàn bộ 15 ô đồng nhất 1 ký hiệu. Kích hoạt Hỏa Lực Hủy Diệt toàn bảng.',
    baseValue: 26.0,
    tier: 'jackpot',
    previewCells: ALL_15_CELLS,
    instances: [ALL_15_CELLS],
  },
  l_corner: {
    id: 'l_corner',
    name: 'Góc Đột Kích L',
    code: 'L-3',
    description: 'Độc quyền White Scars · 3 ô gập góc vuông 2×2 (mọi hướng xoay).',
    baseValue: 1.0,
    tier: 'basic',
    exclusiveTrait: 'four_horsemen',
    previewCells: [c(0, 1), c(1, 1), c(1, 2)],
    instances: buildLCornerInstances(),
  },
  l_small: {
    id: 'l_small',
    name: 'Kỵ Binh Chữ L',
    code: 'L-4',
    description: 'Độc quyền White Scars · 4 ô tạo mũi kỵ binh chữ L chuẩn (3×2 hoặc 2×3).',
    baseValue: 3.4,
    tier: 'advanced',
    exclusiveTrait: 'four_horsemen',
    previewCells: [c(0, 1), c(1, 1), c(2, 1), c(2, 2)],
    instances: buildLSmallInstances(),
  },
  l_grand: {
    id: 'l_grand',
    name: 'Đại Kỵ Binh L',
    code: 'L-5',
    description: 'Độc quyền White Scars · 5 ô tạo đại đội hình chữ L 3×3 (mọi hướng xoay).',
    baseValue: 10.5,
    tier: 'grand',
    exclusiveTrait: 'four_horsemen',
    previewCells: [c(0, 1), c(1, 1), c(2, 1), c(2, 2), c(2, 3)],
    instances: buildLGrandInstances(),
  },
};

/** Evaluation priority order: higher-order patterns first so nested sub-patterns don't double count */
export const PATTERN_EVAL_ORDER: PatternId[] = [
  'jackpot',
  'frame',
  'eye',
  'wings',
  'cross',
  'zig',
  'zag',
  'v_shape',
  'inv_v',
  'hor_xl',
  'hor_l',
  'diag',
  'vert',
  'hor_s',
  // Exclusive Tứ Mã L-shape hierarchy (evaluated strictly largest -> smallest when Tứ Mã is active)
  'l_grand',
  'l_small',
  'l_corner',
];

export const PATTERN_DISPLAY_LIST: PatternDef[] = [
  PATTERNS.hor_s,
  PATTERNS.vert,
  PATTERNS.diag,
  PATTERNS.hor_l,
  PATTERNS.hor_xl,
  PATTERNS.v_shape,
  PATTERNS.inv_v,
  PATTERNS.zig,
  PATTERNS.zag,
  PATTERNS.cross,
  PATTERNS.wings,
  PATTERNS.eye,
  PATTERNS.frame,
  PATTERNS.jackpot,
  PATTERNS.l_corner,
  PATTERNS.l_small,
  PATTERNS.l_grand,
];
