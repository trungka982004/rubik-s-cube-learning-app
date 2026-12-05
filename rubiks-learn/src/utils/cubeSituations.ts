/**
 * CFOP Educational Cube Situations
 * Generates exact sticker color maps and viewing angles synchronized with curriculum lessons
 */

export const CUBE_COLORS = {
  WHITE: 0xffffff,
  YELLOW: 0xfacc15,
  GREEN: 0x16a34a,
  BLUE: 0x2563eb,
  RED: 0xdc2626,
  ORANGE: 0xea580c,
  GREY: 0x334155, // For pieces not relevant to current lesson
};

export interface CubeSituation {
  key: string;
  title: string;
  description: string;
  highlightFace: 'R' | 'L' | 'U' | 'D' | 'F' | 'B';
  defaultCameraAngles?: { x: number; y: number };
  getStickerColor: (
    x: number,
    y: number,
    z: number,
    face: 'R' | 'L' | 'U' | 'D' | 'F' | 'B'
  ) => number | null;
  interactiveTip?: string;
}

// ── Standard Face Colors ──
// Standard layout with White on U, Yellow on D, Green on F, Blue on B, Red on R, Orange on L
export const STANDARD_FACE_COLORS: Record<'R' | 'L' | 'U' | 'D' | 'F' | 'B', number> = {
  R: CUBE_COLORS.RED,
  L: CUBE_COLORS.ORANGE,
  U: CUBE_COLORS.WHITE,
  D: CUBE_COLORS.YELLOW,
  F: CUBE_COLORS.GREEN,
  B: CUBE_COLORS.BLUE,
};

// Layout with Yellow on U (Daisy, OLL, PLL, F2L inspection)
export const YELLOW_TOP_FACE_COLORS: Record<'R' | 'L' | 'U' | 'D' | 'F' | 'B', number> = {
  R: CUBE_COLORS.RED,
  L: CUBE_COLORS.ORANGE,
  U: CUBE_COLORS.YELLOW,
  D: CUBE_COLORS.WHITE,
  F: CUBE_COLORS.GREEN,
  B: CUBE_COLORS.BLUE,
};

/**
 * Resolves the exact CubeSituation for a given lessonId or situationKey
 */
export function getCubeSituation(lessonIdOrKey?: string): CubeSituation {
  const id = (lessonIdOrKey || '').trim();

  // 1. DAISY COMPLETE (Lesson 1-2-1, 1-2-5, or key 'daisy_complete')
  if (id === '1-2-1' || id === '1-2-5' || id === 'daisy_complete' || id.includes('daisy_complete')) {
    return {
      key: 'daisy_complete',
      title: 'Tình Huống 3D: Dấu Hoa Cúc (The Daisy)',
      description: 'Tâm vàng ở giữa được bao quanh bởi 4 viên cạnh trắng tinh khôi',
      highlightFace: 'U',
      defaultCameraAngles: { x: 0.82, y: -0.32 },
      interactiveTip: '✨ Quan sát mặt trên (U): 4 cánh hoa màu trắng quây quanh tâm màu vàng',
      getStickerColor: (x, y, z, face) => {
        // Top Face (U, y === 1)
        if (face === 'U' && y === 1) {
          if (x === 0 && z === 0) return CUBE_COLORS.YELLOW; // Yellow center
          if ((x === 0 && (z === 1 || z === -1)) || (z === 0 && (x === 1 || x === -1))) {
            return CUBE_COLORS.WHITE; // 4 White Daisy Petals!
          }
          // Corners on U (scrambled so white cross stands out like a flower)
          if (x === 1 && z === 1) return CUBE_COLORS.RED;
          if (x === -1 && z === 1) return CUBE_COLORS.GREEN;
          if (x === 1 && z === -1) return CUBE_COLORS.BLUE;
          if (x === -1 && z === -1) return CUBE_COLORS.ORANGE;
        }

        // Centers
        if (x === 0 && y === 0 && z === 1 && face === 'F') return CUBE_COLORS.GREEN;
        if (x === 0 && y === 0 && z === -1 && face === 'B') return CUBE_COLORS.BLUE;
        if (x === 1 && y === 0 && z === 0 && face === 'R') return CUBE_COLORS.RED;
        if (x === -1 && y === 0 && z === 0 && face === 'L') return CUBE_COLORS.ORANGE;
        if (x === 0 && y === -1 && z === 0 && face === 'D') return CUBE_COLORS.WHITE;

        // Side petals of the 4 daisy edges
        if (x === 0 && y === 1 && z === 1 && face === 'F') return CUBE_COLORS.GREEN;
        if (x === 1 && y === 1 && z === 0 && face === 'R') return CUBE_COLORS.RED;
        if (x === 0 && y === 1 && z === -1 && face === 'B') return CUBE_COLORS.BLUE;
        if (x === -1 && y === 1 && z === 0 && face === 'L') return CUBE_COLORS.ORANGE;

        // Middle & bottom layers
        if (y === 0) {
          if (face === 'F') return (x + 2) % 2 === 0 ? CUBE_COLORS.GREEN : CUBE_COLORS.ORANGE;
          if (face === 'R') return CUBE_COLORS.RED;
          if (face === 'B') return CUBE_COLORS.BLUE;
          if (face === 'L') return CUBE_COLORS.ORANGE;
        }

        if (y === -1) {
          if (face === 'D') return CUBE_COLORS.WHITE;
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'R') return CUBE_COLORS.RED;
          if (face === 'B') return CUBE_COLORS.BLUE;
          if (face === 'L') return CUBE_COLORS.ORANGE;
        }

        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 2. DAISY MID EDGE (Lesson 1-2-2)
  if (id === '1-2-2' || id === 'daisy_mid_edge') {
    return {
      key: 'daisy_mid_edge',
      title: 'Tình Huống 3D: Cạnh Trắng Ở Tầng Giữa',
      description: '3 cánh hoa đã lên tầng trên, 1 cạnh trắng ở tầng 2 sẵn sàng xoay 90° lên mặt vàng',
      highlightFace: 'U',
      defaultCameraAngles: { x: 0.70, y: -0.45 },
      interactiveTip: '✨ Nhìn viên cạnh ở tầng giữa (Front-Right): Chỉ cần 1 bước xoay F hoặc R là lên mặt vàng',
      getStickerColor: (x, y, z, face) => {
        // Top Face (U)
        if (face === 'U' && y === 1) {
          if (x === 0 && z === 0) return CUBE_COLORS.YELLOW; // Center
          if (x === 1 && z === 0) return CUBE_COLORS.WHITE;  // UR petal
          if (x === 0 && z === -1) return CUBE_COLORS.WHITE; // UB petal
          if (x === -1 && z === 0) return CUBE_COLORS.WHITE; // UL petal
          if (x === 0 && z === 1) return CUBE_COLORS.ORANGE; // UF slot empty (awaiting 4th petal!)
          return CUBE_COLORS.BLUE; // corners
        }

        // Layer 2: White edge at Front-Right (x=1, y=0, z=1)
        if (x === 1 && y === 0 && z === 1) {
          if (face === 'F') return CUBE_COLORS.WHITE; // WHITE sticker waiting in middle layer!
          if (face === 'R') return CUBE_COLORS.RED;
        }

        if (x === 0 && y === 0 && z === 1 && face === 'F') return CUBE_COLORS.GREEN;
        if (x === 1 && y === 0 && z === 0 && face === 'R') return CUBE_COLORS.RED;
        if (x === -1 && y === 0 && z === 0 && face === 'L') return CUBE_COLORS.ORANGE;
        if (x === 0 && y === 0 && z === -1 && face === 'B') return CUBE_COLORS.BLUE;
        if (face === 'D') return CUBE_COLORS.WHITE;

        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 3. DAISY SLOT BLOCKED (Lesson 1-2-3)
  if (id === '1-2-3' || id === 'daisy_slot_blocked') {
    return {
      key: 'daisy_slot_blocked',
      title: 'Tình Huống 3D: Khe Bị Trùng - Cần Xoay U',
      description: 'Vị trí trên tầng đỉnh đã có cánh hoa trắng, cần xoay U để đón bằng khe trống',
      highlightFace: 'U',
      defaultCameraAngles: { x: 0.75, y: -0.38 },
      interactiveTip: '✨ Cạnh tầng 2 thẳng hàng với cạnh trắng tầng trên: Xoay U dọn khe trống trước',
      getStickerColor: (x, y, z, face) => {
        if (face === 'U' && y === 1) {
          if (x === 0 && z === 0) return CUBE_COLORS.YELLOW;
          if (x === 1 && z === 0) return CUBE_COLORS.WHITE; // Blocked slot at UR
          if (x === 0 && z === 1) return CUBE_COLORS.WHITE;
          if (x === -1 && z === 0) return CUBE_COLORS.WHITE;
          if (x === 0 && z === -1) return CUBE_COLORS.GREEN; // Empty slot at UB!
        }
        // Middle layer FR has white edge
        if (x === 1 && y === 0 && z === 1 && face === 'R') return CUBE_COLORS.WHITE;
        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 4. DAISY FLIPPED (Lesson 1-2-4)
  if (id === '1-2-4' || id === 'daisy_flipped') {
    return {
      key: 'daisy_flipped',
      title: 'Tình Huống 3D: Cạnh Trắng Bị Lật Ngược',
      description: 'Mặt trắng của cạnh tầng trên hướng ra mặt trước (F) thay vì hướng lên mặt vàng (U)',
      highlightFace: 'F',
      defaultCameraAngles: { x: 0.35, y: -0.22 },
      interactiveTip: "✨ Viên cạnh ở tầng trên bị lật: Dùng công thức F R' F' hoặc F' U L' để sửa",
      getStickerColor: (x, y, z, face) => {
        if (face === 'U' && y === 1) {
          if (x === 0 && z === 0) return CUBE_COLORS.YELLOW;
          if (x === 1 && z === 0) return CUBE_COLORS.WHITE;
          if (x === -1 && z === 0) return CUBE_COLORS.WHITE;
          if (x === 0 && z === -1) return CUBE_COLORS.WHITE;
          if (x === 0 && z === 1) return CUBE_COLORS.GREEN; // FLIPPED: Green on top!
        }
        if (x === 0 && y === 1 && z === 1 && face === 'F') {
          return CUBE_COLORS.WHITE; // FLIPPED: White on Front!
        }
        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 5. WHITE CROSS (Unit 1-3: 1-3-1 to 1-3-5)
  if (id.startsWith('1-3') || id === 'white_cross') {
    return {
      key: 'white_cross',
      title: 'Tình Huống 3D: Dấu Thập Trắng (White Cross)',
      description: 'Chữ thập trắng hoàn chỉnh ở mặt đáy với 4 cạnh khớp chính xác màu các tâm bên',
      highlightFace: 'D',
      defaultCameraAngles: { x: -0.82, y: -0.32 },
      interactiveTip: '✨ Xoay nhìn mặt đáy (D): Dấu thập trắng đã khớp hoàn hảo với 4 tâm bên',
      getStickerColor: (x, y, z, face) => {
        // Bottom face (D, y === -1)
        if (face === 'D' && y === -1) {
          if (x === 0 && z === 0) return CUBE_COLORS.WHITE;
          if ((x === 0 && (z === 1 || z === -1)) || (z === 0 && (x === 1 || x === -1))) {
            return CUBE_COLORS.WHITE; // Cross on D
          }
          return CUBE_COLORS.YELLOW; // corners
        }
        // Matching side edge pieces on layer 1 (y === -1)
        if (x === 0 && y === -1 && z === 1 && face === 'F') return CUBE_COLORS.GREEN;
        if (x === 1 && y === -1 && z === 0 && face === 'R') return CUBE_COLORS.RED;
        if (x === 0 && y === -1 && z === -1 && face === 'B') return CUBE_COLORS.BLUE;
        if (x === -1 && y === -1 && z === 0 && face === 'L') return CUBE_COLORS.ORANGE;

        // Centers
        if (face === 'F' && x === 0 && y === 0) return CUBE_COLORS.GREEN;
        if (face === 'R' && y === 0 && z === 0) return CUBE_COLORS.RED;
        if (face === 'B' && x === 0 && y === 0) return CUBE_COLORS.BLUE;
        if (face === 'L' && y === 0 && z === 0) return CUBE_COLORS.ORANGE;
        if (face === 'U') return CUBE_COLORS.YELLOW;

        return STANDARD_FACE_COLORS[face];
      },
    };
  }

  // 6. FIRST LAYER COMPLETE (Unit 1-4: 1-4-1 to 1-4-5)
  if (id.startsWith('1-4') || id === 'first_layer') {
    return {
      key: 'first_layer',
      title: 'Tình Huống 3D: Tầng 1 Hoàn Thiện',
      description: 'Mặt trắng đáy hoàn chỉnh và toàn bộ hàng chân của 4 mặt bên đồng màu với tâm',
      highlightFace: 'D',
      defaultCameraAngles: { x: -0.75, y: -0.35 },
      interactiveTip: '✨ Mặt trắng đã giải xong toàn bộ 9 viên • Chuẩn bị bước vào F2L tầng 2',
      getStickerColor: (x, y, z, face) => {
        if (y === -1) {
          if (face === 'D') return CUBE_COLORS.WHITE;
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'R') return CUBE_COLORS.RED;
          if (face === 'B') return CUBE_COLORS.BLUE;
          if (face === 'L') return CUBE_COLORS.ORANGE;
        }
        if (face === 'F' && x === 0 && y === 0) return CUBE_COLORS.GREEN;
        if (face === 'R' && y === 0 && z === 0) return CUBE_COLORS.RED;
        if (face === 'B' && x === 0 && y === 0) return CUBE_COLORS.BLUE;
        if (face === 'L' && y === 0 && z === 0) return CUBE_COLORS.ORANGE;
        if (face === 'U' && x === 0 && y === 1 && z === 0) return CUBE_COLORS.YELLOW;

        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 7. F2L TRIGGER RIGHT (Unit 2-2: Right Trigger U R U' R')
  if (id.startsWith('2-2') || id === 'f2l_trigger_right') {
    return {
      key: 'f2l_trigger_right',
      title: "Tình Huống 3D: Right Trigger (U R U' R')",
      description: 'Cặp góc-cạnh F2L màu Trắng-Xanh-Đỏ đã ghép sẵn trên tầng 3, chuẩn bị chèn vào khe FR',
      highlightFace: 'R',
      defaultCameraAngles: { x: 0.38, y: -0.65 },
      interactiveTip: "✨ Cặp F2L sẵn sàng ở tầng 3: Thực hiện Right Trigger U R U' R' để đưa vào khe",
      getStickerColor: (x, y, z, face) => {
        // Solved bottom layer
        if (y === -1 && face === 'D') return CUBE_COLORS.WHITE;
        if (y === -1 && face === 'F') return CUBE_COLORS.GREEN;
        if (y === -1 && face === 'R') return CUBE_COLORS.RED;
        if (y === -1 && face === 'B') return CUBE_COLORS.BLUE;
        if (y === -1 && face === 'L') return CUBE_COLORS.ORANGE;

        // F2L Pair at UFR (x=1, y=1, z=1) and UR (x=1, y=1, z=0)
        if (x === 1 && y === 1 && z === 1) {
          if (face === 'U') return CUBE_COLORS.RED;
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'R') return CUBE_COLORS.WHITE; // White sticker on Right face
        }
        if (x === 1 && y === 1 && z === 0) {
          if (face === 'U') return CUBE_COLORS.RED;
          if (face === 'R') return CUBE_COLORS.GREEN;
        }

        // Centers
        if (face === 'U') return CUBE_COLORS.YELLOW;
        if (face === 'F') return CUBE_COLORS.GREEN;
        if (face === 'R') return CUBE_COLORS.RED;
        if (face === 'L') return CUBE_COLORS.ORANGE;
        if (face === 'B') return CUBE_COLORS.BLUE;
        if (face === 'D') return CUBE_COLORS.WHITE;

        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 8. F2L TRIGGER LEFT (Unit 2-3: Left Trigger U' L' U L)
  if (id.startsWith('2-3') || id === 'f2l_trigger_left') {
    return {
      key: 'f2l_trigger_left',
      title: "Tình Huống 3D: Left Trigger (U' L' U L)",
      description: 'Cặp góc-cạnh F2L màu Trắng-Cam-Xanh đã ghép sẵn trên tầng 3, chuẩn bị chèn vào khe FL',
      highlightFace: 'L',
      defaultCameraAngles: { x: 0.38, y: 0.65 },
      interactiveTip: "✨ Cặp F2L sẵn sàng bên trái: Thực hiện Left Trigger U' L' U L để đưa vào khe",
      getStickerColor: (x, y, z, face) => {
        if (y === -1 && face === 'D') return CUBE_COLORS.WHITE;
        if (x === -1 && y === 1 && z === 1) {
          if (face === 'U') return CUBE_COLORS.ORANGE;
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'L') return CUBE_COLORS.WHITE;
        }
        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 9. OLL SUNE / FISH (Unit 4-3: Sune Case)
  if (id.startsWith('4-3') || id === 'oll_sune') {
    return {
      key: 'oll_sune',
      title: 'Tình Huống 3D: OLL Hình Con Cá (Sune)',
      description: 'Chữ thập vàng + đúng 1 góc vàng hướng lên trên tạo thành hình con cá bơi',
      highlightFace: 'U',
      defaultCameraAngles: { x: 0.82, y: -0.32 },
      interactiveTip: '✨ Đầu cá hướng góc dưới-trái (UFL): Dùng công thức R U R\' U R U2 R\'',
      getStickerColor: (x, y, z, face) => {
        // F2L complete (Layer 1 & 2 solved)
        if (y <= 0) {
          if (face === 'D') return CUBE_COLORS.WHITE;
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'R') return CUBE_COLORS.RED;
          if (face === 'B') return CUBE_COLORS.BLUE;
          if (face === 'L') return CUBE_COLORS.ORANGE;
        }

        // Top face (U, y === 1): Sune pattern
        if (face === 'U' && y === 1) {
          // Yellow Cross on U
          if (x === 0 || z === 0) return CUBE_COLORS.YELLOW;
          // One yellow corner at front-left (UFL)
          if (x === -1 && z === 1) return CUBE_COLORS.YELLOW;
          return CUBE_COLORS.GREY;
        }

        // Sune side yellow stickers
        if (x === 1 && y === 1 && z === 1 && face === 'R') return CUBE_COLORS.YELLOW;
        if (x === 1 && y === 1 && z === -1 && face === 'B') return CUBE_COLORS.YELLOW;
        if (x === -1 && y === 1 && z === -1 && face === 'L') return CUBE_COLORS.YELLOW;

        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 10. OLL CROSS / BAR / L (Unit 4-1, 4-2)
  if (id.startsWith('4-1') || id.startsWith('4-2') || id === 'oll_cross') {
    return {
      key: 'oll_cross',
      title: 'Tình Huống 3D: Chữ Thập Vàng OLL',
      description: 'F2L đã giải xong, 4 cạnh vàng trên mặt đỉnh tạo thành dấu thập',
      highlightFace: 'U',
      defaultCameraAngles: { x: 0.82, y: -0.32 },
      interactiveTip: '✨ Tạo chữ thập vàng tầng đỉnh bằng công thức F R U R\' U\' F\'',
      getStickerColor: (x, y, z, face) => {
        if (y <= 0) {
          if (face === 'D') return CUBE_COLORS.WHITE;
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'R') return CUBE_COLORS.RED;
          if (face === 'B') return CUBE_COLORS.BLUE;
          if (face === 'L') return CUBE_COLORS.ORANGE;
        }
        if (face === 'U' && y === 1) {
          if (x === 0 || z === 0) return CUBE_COLORS.YELLOW; // Cross
          return CUBE_COLORS.GREY;
        }
        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 11. PLL HEADLIGHTS (Unit 5-1: Headlights Case)
  if (id.startsWith('5-1') || id === 'pll_headlights') {
    return {
      key: 'pll_headlights',
      title: 'Tình Huống 3D: Nhận Diện Headlights PLL',
      description: 'Hai góc cùng màu xuất hiện ở cùng một mặt (như hai đèn pha ô tô)',
      highlightFace: 'F',
      defaultCameraAngles: { x: 0.28, y: -0.18 },
      interactiveTip: '✨ Mặt trước (F) có 2 góc cùng màu: Nhận diện trường hợp T-Perm hoặc Y-Perm',
      getStickerColor: (x, y, z, face) => {
        // F2L complete + Yellow top complete
        if (face === 'D') return CUBE_COLORS.WHITE;
        if (face === 'U') return CUBE_COLORS.YELLOW;

        if (y <= 0) {
          if (face === 'F') return CUBE_COLORS.GREEN;
          if (face === 'R') return CUBE_COLORS.RED;
          if (face === 'B') return CUBE_COLORS.BLUE;
          if (face === 'L') return CUBE_COLORS.ORANGE;
        }

        // Layer 3 Headlights on F (two Red corners, Green edge in between)
        if (y === 1 && face === 'F') {
          if (x === -1 || x === 1) return CUBE_COLORS.RED; // Headlights!
          return CUBE_COLORS.GREEN;
        }

        return YELLOW_TOP_FACE_COLORS[face];
      },
    };
  }

  // 12. DEFAULT FALLBACK: SOLVED CUBE
  return {
    key: 'solved',
    title: 'Khối Rubik 3x3 Chuẩn',
    description: 'Trạng thái hoàn chỉnh 6 mặt màu chuẩn quốc tế',
    highlightFace: 'R',
    defaultCameraAngles: { x: 0.32, y: -Math.PI / 3 },
    interactiveTip: '✨ Kéo chuột để xoay tự do quan sát các góc độ của khối',
    getStickerColor: (_x, _y, _z, face) => STANDARD_FACE_COLORS[face],
  };
}

