export interface CFOPLesson {
  id: string; // e.g. '1-1-1', '2-3-4', '5-5-5'
  sectionNum: number;
  unitNum: number;
  lessonNum: number;
  title: string;
  subtitle: string;
  status: 'completed' | 'active' | 'locked' | 'bonus' | 'chest';
  question: string;
  notation?: string;
  options: string[];
  correctAnswer: number; // 0-indexed
  explanation: string;
  xpReward: number;
}

export interface CFOPUnit {
  id: string;
  sectionNum: number;
  unitNum: number;
  phaseCode: 'CROSS' | 'F2L' | 'ADV_F2L' | 'OLL' | 'PLL';
  phaseName: string;
  title: string;
  desc: string;
  accentColor: string;
  bevelColor: string;
  bgColor: string;
  guide: {
    summary: string;
    keyTips: string[];
    coreFormulas: { name: string; formula: string }[];
  };
  lessons: CFOPLesson[];
}

export interface CFOPSection {
  sectionNum: number;
  phaseCode: 'CROSS' | 'F2L' | 'ADV_F2L' | 'OLL' | 'PLL';
  phaseName: string;
  title: string;
  desc: string;
  accentColor: string;
  bevelColor: string;
  bgColor: string;
  units: CFOPUnit[];
}

export const CFOP_SECTIONS: CFOPSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // ─── PHẦN 1: KHỞI ĐẦU & DẤU THẬP TRẮNG (WHITE CROSS) ──────────────────────
  // ═══════════════════════════════════════════════════════════════════════════
  {
    sectionNum: 1,
    phaseCode: 'CROSS',
    phaseName: 'PHẦN 1: DẤU THẬP TRẮNG',
    title: 'Khởi Đầu & Dấu Thập Trắng',
    desc: 'Làm quen ký hiệu Rubik và làm chủ 4 cạnh trắng ở tầng đáy trong ≤ 8 bước',
    accentColor: '#58CC02',
    bevelColor: '#46A302',
    bgColor: '#EAF9D9',
    units: [
      // ── Cửa 1.1 ──
      {
        id: 'u1-1',
        sectionNum: 1,
        unitNum: 1,
        phaseCode: 'CROSS',
        phaseName: 'CỬA 1',
        title: 'Ký Hiệu & Cơ Chế Xoay',
        desc: 'Nắm vững 6 mặt U, D, L, R, F, B và chiều xoay kim đồng hồ',
        accentColor: '#58CC02',
        bevelColor: '#46A302',
        bgColor: '#EAF9D9',
        guide: {
          summary:
            'Ký hiệu quy ước quốc tế WCA là ngôn ngữ chung của thế giới Rubik. Mỗi chữ cái đại diện cho một mặt của khối.',
          keyTips: [
            'Chữ cái đơn (U, D, L, R, F, B) nghĩa là xoay 90° theo chiều kim đồng hồ.',
            "Dấu phẩy (U', R') là viết tắt của Prime: xoay 90° ngược chiều kim đồng hồ.",
            'Số 2 (U2, R2) nghĩa là xoay 180° (xoay nửa vòng).',
            'Chữ cái viết thường (u, r, f) nghĩa là xoay cùng lúc 2 lớp (wide move).',
          ],
          coreFormulas: [
            { name: 'Xoay mặt Trên', formula: "U / U' / U2" },
            { name: 'Xoay mặt Phải', formula: "R / R' / R2" },
            { name: 'Xoay mặt Trước', formula: "F / F' / F2" },
          ],
        },
        lessons: [
          {
            id: '1-1-1',
            sectionNum: 1,
            unitNum: 1,
            lessonNum: 1,
            title: 'Nhận Diện 6 Mặt Khối',
            subtitle: 'Ý nghĩa ký hiệu U, D, L, R, F, B',
            status: 'active',
            question: 'Trong ký hiệu Rubik tiêu chuẩn quốc tế, chữ cái "R" đại diện cho mặt nào?',
            options: ['Mặt Phải (Right)', 'Mặt Trước (Front)', 'Mặt Sau (Back)', 'Mặt Trên (Up)'],
            correctAnswer: 0,
            explanation: 'R là viết tắt của Right (mặt bên tay phải khi nhìn thẳng vào khối).',
            xpReward: 20,
          },
          {
            id: '1-1-2',
            sectionNum: 1,
            unitNum: 1,
            lessonNum: 2,
            title: 'Thuận & Ngược Kim Đồng Hồ',
            subtitle: "Ý nghĩa ký hiệu dấu phẩy Prime (')",
            status: 'locked',
            question: 'Ký hiệu "U\'" (U Prime) có nghĩa là gì?',
            notation: "U'",
            options: [
              'Xoay mặt Trên ngược chiều kim đồng hồ',
              'Xoay mặt Trên thuận chiều kim đồng hồ',
              'Xoay mặt Dưới',
              'Xoay 2 vòng',
            ],
            correctAnswer: 0,
            explanation:
              "Dấu phẩy (') biểu thị phép quay ngược chiều kim đồng hồ từ góc nhìn trực diện vào mặt đó.",
            xpReward: 25,
          },
          {
            id: '1-1-3',
            sectionNum: 1,
            unitNum: 1,
            lessonNum: 3,
            title: 'Xoay Nửa Vòng 180°',
            subtitle: 'Ý nghĩa của số 2 sau chữ cái',
            status: 'locked',
            question: 'Ký hiệu "F2" có nghĩa là gì?',
            notation: 'F2',
            options: [
              'Xoay mặt Trước 180 độ (2 lần 90 độ)',
              'Xoay mặt Trên 2 lần',
              'Xoay mặt Dưới 90 độ',
              'Đổi vị trí 2 khối',
            ],
            correctAnswer: 0,
            explanation:
              'Số 2 sau chữ cái biểu thị phép quay nửa vòng (180°), tương đương 2 lần xoay 90°.',
            xpReward: 25,
          },
          {
            id: '1-1-4',
            sectionNum: 1,
            unitNum: 1,
            lessonNum: 4,
            title: 'Xoay Hai Lớp (Wide Moves)',
            subtitle: 'Ký hiệu chữ cái viết thường',
            status: 'locked',
            question:
              'Khi thấy ký hiệu chữ cái viết thường như "r" hoặc "Rw", ta thực hiện như thế nào?',
            notation: 'r / Rw',
            options: [
              'Xoay cùng lúc 2 lớp bên phải (lớp R ngoài cùng và lớp M ở giữa kề cận)',
              'Xoay mặt R thật nhẹ tay',
              'Chỉ xoay lớp ở giữa',
              'Xoay toàn bộ khối Rubik',
            ],
            correctAnswer: 0,
            explanation:
              'Chữ cái viết thường (wide move) biểu thị việc xoay cùng lúc cả 2 lớp song song kề cận.',
            xpReward: 30,
          },
          {
            id: '1-1-5',
            sectionNum: 1,
            unitNum: 1,
            lessonNum: 5,
            title: 'Rương Khởi Động Ký Hiệu',
            subtitle: 'Nhận 50 Gems & Mở Cửa 2',
            status: 'chest',
            question:
              'Một chuỗi 6 bước quay gồm "R U R\' U\'" lặp lại 6 lần sẽ đưa khối Rubik về trạng thái nào?',
            notation: "(R U R' U') x6",
            options: [
              'Khối Rubik quay trở lại chính xác trạng thái ban đầu 100%',
              'Khối Rubik bị xáo trộn hoàn toàn',
              'Đổi màu của 4 viên góc',
              'Mất dấu thập trắng',
            ],
            correctAnswer: 0,
            explanation:
              'Chuỗi 4 bước Sexy Move có chu kỳ tuần hoàn toán học là 6 lần; làm đủ 6 lần khối sẽ tự phục hồi nguyên trạng.',
            xpReward: 40,
          },
        ],
      },
      // ── Cửa 1.2 ──
      {
        id: 'u1-2',
        sectionNum: 1,
        unitNum: 2,
        phaseCode: 'CROSS',
        phaseName: 'CỬA 2',
        title: 'Tạo Hoa Cúc Vàng (The Daisy)',
        desc: 'Tập hợp 4 viên cạnh trắng xung quanh tâm vàng ở mặt trên',
        accentColor: '#58CC02',
        bevelColor: '#46A302',
        bgColor: '#EAF9D9',
        guide: {
          summary:
            'Hoa cúc (Daisy) là kỹ thuật đệm hoàn hảo cho người mới: gom 4 cạnh trắng lên mặt vàng giúp dễ dàng căn chỉnh màu tâm trước khi hạ xuống đáy.',
          keyTips: [
            'Mặt vàng đối diện với mặt trắng, luôn giữ tâm vàng ở trên (U).',
            'Nếu cạnh trắng ở tầng giữa, chỉ cần 1 bước xoay F hoặc R là đưa được lên mặt vàng.',
            'Nếu vị trí trên tầng U đã có cạnh trắng, xoay U để đón bằng khe trống.',
            "Nếu cạnh trắng bị lật ngược, xoay F R' F' hoặc F' U L' để sửa.",
          ],
          coreFormulas: [
            { name: 'Đưa cạnh tầng 2 lên', formula: 'R hoặc L' },
            { name: 'Xoay dọn chỗ trống', formula: "U / U'" },
            { name: 'Sửa cạnh bị lật ngược', formula: "F R' F'" },
          ],
        },
        lessons: [
          {
            id: '1-2-1',
            sectionNum: 1,
            unitNum: 2,
            lessonNum: 1,
            title: 'Khái Niệm Hoa Cúc',
            subtitle: 'Tập hợp 4 cạnh trắng quanh tâm vàng',
            status: 'locked',
            question:
              'Khi tạo hình Hoa Cúc (Daisy), 4 viên cạnh trắng sẽ nằm quanh viên tâm màu nào?',
            options: [
              'Tâm Vàng (Yellow)',
              'Tâm Trắng (White)',
              'Tâm Xanh Lá (Green)',
              'Tâm Đỏ (Red)',
            ],
            correctAnswer: 0,
            explanation: 'Hoa cúc được tạo bởi tâm vàng ở giữa và 4 viên cạnh trắng bao quanh.',
            xpReward: 25,
          },
          {
            id: '1-2-2',
            sectionNum: 1,
            unitNum: 2,
            lessonNum: 2,
            title: 'Đưa Cạnh Tầng Giữa Lên',
            subtitle: 'Bước xoay trực tiếp dễ nhất',
            status: 'locked',
            question:
              'Nếu viên cạnh trắng đang nằm ở tầng giữa (tầng 2), cần mấy bước xoay để đưa nó lên mặt vàng?',
            options: [
              'Chỉ cần 1 bước xoay mặt bên (R, L, F hoặc B)',
              'Phải xoay 5 bước',
              'Phải xoay cả khối',
              'Cần 10 bước',
            ],
            correctAnswer: 0,
            explanation:
              'Một viên cạnh ở tầng 2 chỉ cần 1 bước xoay 90° của mặt bên là văng thẳng lên tầng đỉnh.',
            xpReward: 25,
          },
          {
            id: '1-2-3',
            sectionNum: 1,
            unitNum: 2,
            lessonNum: 3,
            title: 'Xoay Tầng U Dọn Chỗ Trống',
            subtitle: 'Bảo toàn các cánh hoa đã có',
            status: 'locked',
            question:
              'Trước khi đưa một cạnh trắng mới lên tầng trên, nếu vị trí đó đã có 1 cạnh trắng khác, ta cần làm gì?',
            options: [
              'Xoay tầng U để đón bằng 1 khe trống',
              'Cứ xoay đè lên',
              'Xoay đáy D',
              'Bỏ qua không giải tiếp',
            ],
            correctAnswer: 0,
            explanation:
              "Dùng U hoặc U' để xoay một vị trí chưa có cạnh trắng đến đón viên mới đưa lên.",
            xpReward: 30,
          },
          {
            id: '1-2-4',
            sectionNum: 1,
            unitNum: 2,
            lessonNum: 4,
            title: 'Sửa Cạnh Trắng Bị Lật Ngược',
            subtitle: 'Mặt trắng hướng sang bên',
            status: 'locked',
            question:
              'Khi cạnh trắng nằm ở tầng trên nhưng mặt trắng hướng sang mặt bên (bị lật ngược), cách xử lý là gì?',
            notation: "F R' F'",
            options: [
              "Xoay mặt F sang bên, đưa cạnh lên bằng R' rồi trả mặt F về",
              'Dùng tay bẻ viên cạnh ra',
              'Làm công thức PLL',
              'Xoay đáy D 4 vòng',
            ],
            correctAnswer: 0,
            explanation:
              "Xoay F đưa cạnh về tầng giữa, rồi đưa lên bằng R' để mặt trắng ngửa lên trên đúng hướng.",
            xpReward: 30,
          },
          {
            id: '1-2-5',
            sectionNum: 1,
            unitNum: 2,
            lessonNum: 5,
            title: 'Rương Báu Hoa Cúc Vàng',
            subtitle: 'Hoàn thành Cửa 2 & Nhận thưởng',
            status: 'chest',
            question:
              'Có bao nhiêu viên cạnh trắng cần được đưa lên để hoàn thiện hình Hoa Cúc chuẩn xác?',
            options: ['4 viên cạnh', '8 viên cạnh', '12 viên cạnh', '2 viên cạnh'],
            correctAnswer: 0,
            explanation:
              'Mỗi mặt Rubik có chính xác 4 viên cạnh tạo nên hình chữ thập bao quanh tâm.',
            xpReward: 45,
          },
        ],
      },
      // ── Cửa 1.3 ──
      {
        id: 'u1-3',
        sectionNum: 1,
        unitNum: 3,
        phaseCode: 'CROSS',
        phaseName: 'CỬA 3',
        title: 'Căn Chỉnh Tâm & Dấu Thập Đáy',
        desc: 'Khớp màu cạnh với tâm mặt bên và hạ xuống mặt trắng bằng F2',
        accentColor: '#58CC02',
        bevelColor: '#46A302',
        bgColor: '#EAF9D9',
        guide: {
          summary:
            'Dấu Thập Trắng chuẩn là các cạnh trắng phải trùng khớp 100% với màu tâm của mặt bên (Xanh lam, Đỏ, Xanh lá, Cam).',
          keyTips: [
            'Từ hoa cúc, nhìn màu còn lại của viên cạnh trắng.',
            'Xoay tầng U cho màu đó khớp với tâm mặt bên tương ứng.',
            'Xoay mặt đó 180° (F2, R2, B2 hoặc L2) để đưa cạnh xuống mặt đáy trắng.',
            'Ghi nhớ thứ tự màu mặt bên theo chiều kim đồng hồ: Lam ➔ Đỏ ➔ Lục ➔ Cam.',
          ],
          coreFormulas: [
            { name: 'Khớp màu tâm mặt bên', formula: "U / U'" },
            { name: 'Hạ cạnh xuống đáy', formula: 'F2 / R2 / B2 / L2' },
            { name: 'Thứ tự màu chuẩn', formula: 'Blue ➔ Red ➔ Green ➔ Orange' },
          ],
        },
        lessons: [
          {
            id: '1-3-1',
            sectionNum: 1,
            unitNum: 3,
            lessonNum: 1,
            title: 'Khớp Màu Tâm Mặt Bên',
            subtitle: 'Nguyên tắc vàng của Dấu Thập chuẩn',
            status: 'locked',
            question:
              'Khi cạnh trắng có màu thứ hai là Đỏ, ta phải xoay tầng U để màu Đỏ khớp với tâm màu gì trước khi hạ xuống đáy?',
            options: ['Tâm Đỏ', 'Tâm Cam', 'Tâm Xanh', 'Tâm Trắng'],
            correctAnswer: 0,
            explanation:
              'Viên cạnh phải trùng khớp với tâm cùng màu thì Dấu Thập mới coi là giải đúng cấu trúc.',
            xpReward: 30,
          },
          {
            id: '1-3-2',
            sectionNum: 1,
            unitNum: 3,
            lessonNum: 2,
            title: 'Hạ Cạnh Xuống Đáy Bằng F2',
            subtitle: 'Bước xoay đưa cạnh về vị trí vĩnh viễn',
            status: 'locked',
            question:
              'Sau khi cạnh trắng đã khớp màu với tâm mặt bên, bước xoay nào đưa cạnh đó xuống đáy trắng?',
            notation: 'F2',
            options: [
              'Xoay F2 một góc 180°',
              'Xoay F một góc 90°',
              'Xoay U2 hai lần',
              "Xoay R U R' U'",
            ],
            correctAnswer: 0,
            explanation:
              'Xoay F2 đưa viên cạnh từ mặt đỉnh (U) xuống thẳng mặt đáy (D) mà không làm lệch bất kỳ cạnh nào khác.',
            xpReward: 30,
          },
          {
            id: '1-3-3',
            sectionNum: 1,
            unitNum: 3,
            lessonNum: 3,
            title: 'Thứ Tự Màu Quy Ước Quốc Tế',
            subtitle: 'Nhận diện màu tâm không cần nhìn',
            status: 'locked',
            question:
              'Khi nhìn từ trên xuống khối Rubik tiêu chuẩn với mặt Trắng ở đáy, mặt Xanh Lam đối diện với mặt nào?',
            options: ['Mặt Xanh Lá (Green)', 'Mặt Đỏ', 'Mặt Cam', 'Mặt Vàng'],
            correctAnswer: 0,
            explanation: 'Quy ước chuẩn WCA: Trắng đối Vàng, Xanh Lam đối Xanh Lá, Đỏ đối Cam.',
            xpReward: 35,
          },
          {
            id: '1-3-4',
            sectionNum: 1,
            unitNum: 3,
            lessonNum: 4,
            title: 'Giải Dấu Thập Không Cần Hoa Cúc',
            subtitle: 'Bước tiến của người chơi tốc độ',
            status: 'locked',
            question:
              'Tại sao các speedcuber luôn giải Dấu Thập trực tiếp ở mặt đáy (White on Bottom)?',
            options: [
              'Để mắt rảnh rang quan sát và chuẩn bị cho cặp F2L ngay lập tức',
              'Để che giấu bước đi với đối thủ',
              'Vì luật thi đấu bắt buộc',
              'Để quay nhanh hơn 1 giây',
            ],
            correctAnswer: 0,
            explanation:
              'Giải Dấu Thập ở đáy giúp loại bỏ bước lật khối và mở rộng góc nhìn toàn diện cho tầng 2 và tầng 3.',
            xpReward: 35,
          },
          {
            id: '1-3-5',
            sectionNum: 1,
            unitNum: 3,
            lessonNum: 5,
            title: 'Rương Dấu Thập Hoàn Chỉnh',
            subtitle: 'Thành tựu Dấu Thập Đáy Chuẩn',
            status: 'chest',
            question: 'Khi Dấu Thập Trắng hoàn thành đúng, ta kiểm tra thấy điều gì ở 4 mặt bên?',
            options: [
              'Cả 4 cạnh trắng đều trùng màu 100% với 4 viên tâm tương ứng ở mặt bên',
              'Tất cả 4 mặt bên đều biến thành màu đỏ',
              'Mặt vàng tự động hoàn thành',
              'Không cần kiểm tra màu tâm',
            ],
            correctAnswer: 0,
            explanation: 'Dấu Thập đúng là phải liền mạch màu sắc với 4 tâm mặt bên kề cận.',
            xpReward: 50,
          },
        ],
      },
      // ── Cửa 1.4 ──
      {
        id: 'u1-4',
        sectionNum: 1,
        unitNum: 4,
        phaseCode: 'CROSS',
        phaseName: 'CỬA 4',
        title: 'Hoàn Thiện Tầng 1 Với Các Góc',
        desc: 'Nhận diện và chèn 4 viên góc trắng bằng công thức Sexy Move thần thánh',
        accentColor: '#58CC02',
        bevelColor: '#46A302',
        bgColor: '#EAF9D9',
        guide: {
          summary:
            'Mỗi viên góc gồm 3 màu. Để hoàn thành tầng 1, mỗi góc trắng phải nằm đúng giữa 3 tâm tương ứng và mặt trắng hướng xuống đáy.',
          keyTips: [
            'Đưa viên góc lên tầng 3, nằm ngay trên khe góc cần chèn.',
            "Áp dụng công thức Sexy Move: R U R' U' từ 1 đến 5 lần cho đến khi mặt trắng úp xuống đáy.",
            'Nếu góc bị kẹt ở tầng 1, dùng 1 lần Sexy Move để lôi nó lên tầng 3.',
            "Nếu góc nằm bên trái, có thể dùng Sexy Move trái: L' U' L U.",
          ],
          coreFormulas: [
            { name: 'Sexy Move đưa góc vào', formula: "R U R' U'" },
            { name: 'Lôi góc lên tầng 3', formula: "R U R' U'" },
            { name: 'Sexy Move bên trái', formula: "L' U' L U" },
          ],
        },
        lessons: [
          {
            id: '1-4-1',
            sectionNum: 1,
            unitNum: 4,
            lessonNum: 1,
            title: 'Nhận Diện 3 Màu Của Viên Góc',
            subtitle: 'Xác định vị trí đích chính xác',
            status: 'locked',
            question:
              'Một viên góc có 3 màu Trắng - Xanh Lam - Đỏ cần được đặt vào vị trí giữa 3 tâm màu nào?',
            options: [
              'Tâm Trắng, Xanh Lam và Đỏ',
              'Tâm Trắng, Xanh Lá và Cam',
              'Tâm Vàng, Xanh Lam và Đỏ',
              'Bất kỳ đâu ở tầng đáy',
            ],
            correctAnswer: 0,
            explanation:
              'Mỗi viên góc là duy nhất và phải nằm đúng giao điểm của 3 tâm có cùng màu.',
            xpReward: 30,
          },
          {
            id: '1-4-2',
            sectionNum: 1,
            unitNum: 4,
            lessonNum: 2,
            title: 'Đưa Góc Lên Ngay Trên Khe Đích',
            subtitle: 'Bước định vị trước khi xoay công thức',
            status: 'locked',
            question: 'Trước khi áp dụng công thức chèn góc, viên góc cần được đặt ở đâu?',
            options: [
              'Ở tầng 3, ngay phía trên khe góc đích cần chèn',
              'Ở bất kỳ góc nào trên tầng 3',
              'Ở tầng đáy đối diện',
              'Dưới đáy bàn',
            ],
            correctAnswer: 0,
            explanation:
              'Đặt góc ngay trên khe đích giúp thuật toán xoay góc úp xuống đúng vị trí mà không làm xáo trộn các góc khác.',
            xpReward: 35,
          },
          {
            id: '1-4-3',
            sectionNum: 1,
            unitNum: 4,
            lessonNum: 3,
            title: 'Công Thức Sexy Move Kinh Điển',
            subtitle: 'Vũ khí mạnh nhất của người giải Rubik',
            status: 'locked',
            question: 'Công thức Sexy Move kinh điển gồm 4 bước quay nào?',
            notation: "R U R' U'",
            options: ["R U R' U'", "R' U' R U", "F R U R' U' F'", "U R U' R'"],
            correctAnswer: 0,
            explanation:
              "R U R' U' được gọi là Sexy Move vì cực kỳ mượt mà, dễ nhớ và dùng trong hầu hết các giai đoạn giải.",
            xpReward: 35,
          },
          {
            id: '1-4-4',
            sectionNum: 1,
            unitNum: 4,
            lessonNum: 4,
            title: 'Lôi Góc Bị Kẹt Ở Tầng Đáy',
            subtitle: 'Giải phóng góc bị sai vị trí',
            status: 'locked',
            question:
              'Khi một viên góc trắng đang nằm ở tầng đáy nhưng sai vị trí hoặc sai hướng, cách đưa nó lên tầng 3 là gì?',
            options: [
              "Thực hiện 1 lần công thức R U R' U' ngay tại khe đó",
              'Xoay đáy D liên tục',
              'Cạy viên góc ra bằng móng tay',
              'Làm lại từ dấu thập',
            ],
            correctAnswer: 0,
            explanation: 'Một lần Sexy Move sẽ nhấc viên góc kẹt ở tầng 1 lên tầng 3 an toàn.',
            xpReward: 40,
          },
          {
            id: '1-4-5',
            sectionNum: 1,
            unitNum: 4,
            lessonNum: 5,
            title: 'Rương Tầng 1 Hoàn Hảo',
            subtitle: 'Hoàn tất toàn bộ tầng 1',
            status: 'chest',
            question: 'Khi tầng 1 hoàn thành đúng, ta sẽ nhìn thấy hình dạng gì ở mỗi mặt bên?',
            options: [
              'Chữ T nhỏ cùng màu với tâm mặt bên',
              'Một hình vuông 3x3',
              'Hình chữ thập',
              'Đường chéo',
            ],
            correctAnswer: 0,
            explanation:
              'Tầng 1 hoàn chỉnh tạo thành hình chữ T nhỏ (hoặc thanh ngang tầng đáy) cùng màu với tâm mặt bên.',
            xpReward: 50,
          },
        ],
      },
      // ── Cửa 1.5 ──
      {
        id: 'u1-5',
        sectionNum: 1,
        unitNum: 5,
        phaseCode: 'CROSS',
        phaseName: 'CỬA 5',
        title: 'Thử Thách & Rương Siêu Cấp',
        desc: 'Ôn tập tổng kết Phần 1 và nhận Huy Hiệu Người Làm Chủ Dấu Thập',
        accentColor: '#58CC02',
        bevelColor: '#46A302',
        bgColor: '#EAF9D9',
        guide: {
          summary:
            'Chúc mừng bạn đã đến cửa ải cuối cùng của Phần 1! Cửa này kiểm tra năng lực giải dấu thập và tầng 1 nhanh gọn.',
          keyTips: [
            'Thời gian quan sát 15 giây (Inspection Time) là lúc lập kế hoạch toàn bộ 4 cạnh Cross.',
            'Luyện tập giải dấu thập khi nhắm mắt (Blind Cross) với các scramble đơn giản.',
            'Mục tiêu: Hoàn tất Cross trong ≤ 4 giây.',
            'Chuẩn bị tâm lý bước vào Phần 2: F2L Cơ Bản.',
          ],
          coreFormulas: [
            { name: 'Chuỗi 6 lần Sexy Move', formula: "(R U R' U') x6 = Phục hồi" },
            { name: 'Chuỗi 4 bước đảo ngược', formula: "U R U' R'" },
          ],
        },
        lessons: [
          {
            id: '1-5-1',
            sectionNum: 1,
            unitNum: 5,
            lessonNum: 1,
            title: 'Tối Ưu Bước Đi Cross',
            subtitle: 'Nguyên lý toán học của khối Rubik',
            status: 'locked',
            question:
              'Về mặt toán học, bất kỳ thế Rubik ngẫu nhiên nào cũng có thể giải xong Dấu Thập Trắng trong tối đa bao nhiêu bước xoay?',
            options: ['Tối đa 8 bước xoay', 'Tối đa 15 bước', 'Tối đa 20 bước', 'Tối đa 30 bước'],
            correctAnswer: 0,
            explanation:
              'Khoa học máy tính đã chứng minh mọi dấu thập đều giải được trong 8 bước hoặc ít hơn (trung bình là 6 bước).',
            xpReward: 35,
          },
          {
            id: '1-5-2',
            sectionNum: 1,
            unitNum: 5,
            lessonNum: 2,
            title: 'Quy Tắc 15 Giây Quan Sát',
            subtitle: 'Lập kế hoạch trong Inspection Time',
            status: 'locked',
            question:
              'Trong 15 giây quan sát trước khi thi đấu WCA, speedcuber chuyên nghiệp sẽ làm gì?',
            options: [
              'Tính toán trước 100% các bước xoay để giải xong toàn bộ Dấu Thập',
              'Chỉ quan sát viên tâm',
              'Xoay thử vài bước',
              'Đợi trọng tài đếm giờ',
            ],
            correctAnswer: 0,
            explanation:
              'Speedcuber hình dung toàn bộ các bước Cross trong đầu để khi bắt đầu là giải liên tục không cần dừng mắt.',
            xpReward: 40,
          },
          {
            id: '1-5-3',
            sectionNum: 1,
            unitNum: 5,
            lessonNum: 3,
            title: 'Luyện Tập Nhắm Mắt Giải Cross',
            subtitle: 'Xây dựng phản xạ không gian',
            status: 'locked',
            question:
              'Bài tập "Blind Cross" (quan sát rồi nhắm mắt giải dấu thập) giúp rèn luyện kỹ năng gì?',
            options: [
              'Khả năng ghi nhớ chuỗi bước đi trong đầu và không phụ thuộc vào việc nhìn xuống đáy',
              'Luyện thị lực',
              'Tăng sức mạnh ngón tay',
              'Giải nhanh mọi bài toán',
            ],
            correctAnswer: 0,
            explanation:
              'Blind Cross giúp mắt rảnh rang tìm cặp F2L ngay khi vừa khởi động bài giải.',
            xpReward: 45,
          },
          {
            id: '1-5-4',
            sectionNum: 1,
            unitNum: 5,
            lessonNum: 4,
            title: 'Đánh Giá Thời Gian Cross Lý Tưởng',
            subtitle: 'Mục tiêu tốc độ của speedcuber',
            status: 'locked',
            question:
              'Đối với một speedcuber mục tiêu Sub-20 (dưới 20s), bước giải Dấu Thập Trắng nên hoàn tất trong bao lâu?',
            options: ['Dưới 3 đến 4 giây', 'Mất 15 giây', 'Mất 30 giây', 'Không quan trọng'],
            correctAnswer: 0,
            explanation:
              'Cross chỉ nên chiếm khoảng 15-20% tổng thời gian giải, tức khoảng 3-4 giây.',
            xpReward: 45,
          },
          {
            id: '1-5-5',
            sectionNum: 1,
            unitNum: 5,
            lessonNum: 5,
            title: 'Đại Thử Thách & Cúp Phần 1',
            subtitle: 'Nhận Cúp Dấu Thập & Mở Khóa Phần 2',
            status: 'chest',
            question:
              'Sau khi hoàn thành Phần 1 (Cross và Tầng 1), giai đoạn tiếp theo của phương pháp CFOP là gì?',
            options: [
              'F2L (First Two Layers - 2 tầng đầu)',
              'OLL (Lật mặt vàng)',
              'PLL (Hoán vị mặt vàng)',
              'Giải tầng giữa bằng cơ bản',
            ],
            correctAnswer: 0,
            explanation:
              'F2L là giai đoạn thứ hai trong CFOP, kết hợp giải đồng thời góc tầng 1 và cạnh tầng 2 trong 1 bước.',
            xpReward: 60,
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ─── PHẦN 2: F2L CƠ BẢN - CHINH PHỤC 2 TẦNG ĐÁY ────────────────────────────
  // ═══════════════════════════════════════════════════════════════════════════
  {
    sectionNum: 2,
    phaseCode: 'F2L',
    phaseName: 'PHẦN 2: F2L CƠ BẢN',
    title: 'F2L Cơ Bản - Chinh Phục 2 Tầng',
    desc: 'Ghép cặp đồng thời Góc & Cạnh, tiết kiệm hơn 40 bước so với cách truyền thống',
    accentColor: '#1CB0F6',
    bevelColor: '#1899D6',
    bgColor: '#DDF4FF',
    units: [
      // ── Cửa 2.1 ──
      {
        id: 'u2-1',
        sectionNum: 2,
        unitNum: 1,
        phaseCode: 'F2L',
        phaseName: 'CỬA 1',
        title: 'Khái Niệm F2L & Nhận Diện Cặp',
        desc: 'Tìm kiếm viên góc trắng và viên cạnh tương ứng trên tầng 3',
        accentColor: '#1CB0F6',
        bevelColor: '#1899D6',
        bgColor: '#DDF4FF',
        guide: {
          summary:
            'F2L viết tắt của First Two Layers. Thay vì giải tầng 1 rồi mới giải tầng 2, F2L ghép cặp 1 góc và 1 cạnh rồi đưa vào cùng một lúc.',
          keyTips: [
            'Một cặp F2L gồm 1 góc có màu trắng và 1 cạnh không có màu vàng.',
            'Cả hai viên phải có 2 màu còn lại trùng khớp nhau (ví dụ: Trắng-Đỏ-Lam và Đỏ-Lam).',
            'Có tổng cộng 4 khe F2L cần giải quyết: FR, FL, BR, BL.',
            'Luôn giữ mặt trắng ở đáy trong suốt quá trình làm F2L.',
          ],
          coreFormulas: [
            { name: 'Tách cặp lên tầng 3', formula: "R U R'" },
            { name: 'Xoay dời cặp', formula: "U / U'" },
          ],
        },
        lessons: [
          {
            id: '2-1-1',
            sectionNum: 2,
            unitNum: 1,
            lessonNum: 1,
            title: 'Cấu Trúc Một Cặp F2L',
            subtitle: 'Nhận diện viên góc và viên cạnh',
            status: 'locked',
            question: 'Một cặp F2L tiêu chuẩn gồm những viên nào?',
            options: [
              '1 viên góc chứa màu trắng và 1 viên cạnh tầng giữa tương ứng',
              '2 viên cạnh cùng màu ở tầng đỉnh',
              '4 viên góc màu vàng',
              '1 viên tâm và 1 viên góc bất kỳ',
            ],
            correctAnswer: 0,
            explanation:
              'F2L đưa cùng lúc 1 viên góc tầng đáy và 1 viên cạnh tầng giữa vào đúng khe (slot) chỉ bằng 1 chuỗi động tác.',
            xpReward: 30,
          },
          {
            id: '2-1-2',
            sectionNum: 2,
            unitNum: 1,
            lessonNum: 2,
            title: 'Xác Định Khe F2L Đích',
            subtitle: 'Chọn đúng khe giữa 2 tâm',
            status: 'locked',
            question: 'Cặp F2L màu Trắng - Đỏ - Xanh lá cần được đưa vào khe giữa 2 tâm mặt nào?',
            options: [
              'Tâm Đỏ và tâm Xanh lá',
              'Tâm Đỏ và tâm Xanh lam',
              'Tâm Cam và tâm Xanh lá',
              'Tâm Vàng và tâm Trắng',
            ],
            correctAnswer: 0,
            explanation:
              'Hai màu cạnh của cặp F2L chính là hai màu của hai tâm kề cận định vị khe đích.',
            xpReward: 30,
          },
          {
            id: '2-1-3',
            sectionNum: 2,
            unitNum: 1,
            lessonNum: 3,
            title: '3 Vị Trí Của Mặt Trắng',
            subtitle: 'Hướng mặt trắng trên viên góc',
            status: 'locked',
            question:
              'Khi viên góc F2L nằm trên tầng 3, mặt màu trắng có thể hướng về những phía nào?',
            options: [
              'Hướng lên trên (mặt U), hướng ra mặt trước (F), hoặc hướng sang bên (R/L)',
              'Chỉ có thể hướng xuống dưới',
              'Chỉ hướng về bên trái',
              'Luôn luôn hướng vào tâm',
            ],
            correctAnswer: 0,
            explanation:
              'Viên góc ở tầng 3 có đúng 3 khả năng định hướng mặt trắng, tương ứng với các công thức ghép khác nhau.',
            xpReward: 35,
          },
          {
            id: '2-1-4',
            sectionNum: 2,
            unitNum: 1,
            lessonNum: 4,
            title: 'Quan Sát Màu Mặt Trên Của Cặp',
            subtitle: 'So sánh màu của góc và cạnh',
            status: 'locked',
            question: 'Khi cả góc và cạnh F2L đều nằm ở tầng 3, điều đầu tiên cần quan sát là gì?',
            options: [
              'Màu của sticker ở mặt trên cùng (mặt U) của góc và cạnh là CÙNG MÀU hay KHÁC MÀU',
              'Đếm số bước quay',
              'Màu của mặt đáy',
              'Màu của các góc vàng',
            ],
            correctAnswer: 0,
            explanation:
              'Quy tắc vàng của F2L: so sánh màu mặt trên của góc và cạnh để quyết định tách xa hay kéo lại gần.',
            xpReward: 35,
          },
          {
            id: '2-1-5',
            sectionNum: 2,
            unitNum: 1,
            lessonNum: 5,
            title: 'Rương Nhận Diện F2L',
            subtitle: 'Mở rương 50 Gems & Tiếp bước',
            status: 'chest',
            question:
              'Có bao nhiêu khe F2L cần giải để hoàn thành toàn bộ 2 tầng đầu của khối Rubik?',
            options: ['4 khe', '3 khe', '6 khe', '8 khe'],
            correctAnswer: 0,
            explanation:
              'Khối Rubik 3x3 có 4 khe góc-cạnh (FR, FL, BR, BL) ứng với 4 góc của tầng đáy.',
            xpReward: 50,
          },
        ],
      },
      // ── Cửa 2.2 ──
      {
        id: 'u2-2',
        sectionNum: 2,
        unitNum: 2,
        phaseCode: 'F2L',
        phaseName: 'CỬA 2',
        title: "Kỹ Thuật Right Trigger (U R U' R')",
        desc: 'Công thức thần tốc đưa cặp F2L đã ghép sẵn vào khe bên phải',
        accentColor: '#1CB0F6',
        bevelColor: '#1899D6',
        bgColor: '#DDF4FF',
        guide: {
          summary:
            'Right Trigger là một trong hai chuyển động ngón tay cơ bản nhất. Dùng để mở khe phải, nhấc đón cặp F2L và đóng khe lại an toàn.',
          keyTips: [
            'Bước U: Đẩy cặp F2L chuẩn bị vào tầm đón.',
            'Bước R: Mở khe bên phải lên.',
            "Bước U': Kéo cặp F2L khớp vào khe.",
            "Bước R': Kéo khe trở lại tầng đáy, hoàn tất chèn.",
          ],
          coreFormulas: [
            { name: 'Right Trigger Chuẩn', formula: "U R U' R'" },
            { name: 'Chèn trực tiếp', formula: "R U' R'" },
          ],
        },
        lessons: [
          {
            id: '2-2-1',
            sectionNum: 2,
            unitNum: 2,
            lessonNum: 1,
            title: 'Cơ Chế Right Trigger',
            subtitle: '4 bước di chuyển ngón tay',
            status: 'locked',
            question:
              'Công thức Right Trigger dùng để đưa một cặp F2L đã ghép sẵn vào khe bên phải là gì?',
            notation: "U R U' R'",
            options: ["U R U' R'", "R U R' U'", "F R U R' U' F'", "U' L' U L"],
            correctAnswer: 0,
            explanation:
              "U R U' R' mở khe phải lên, đón cặp F2L và đóng khe xuống để bảo toàn Dấu Thập trắng.",
            xpReward: 35,
          },
          {
            id: '2-2-2',
            sectionNum: 2,
            unitNum: 2,
            lessonNum: 2,
            title: 'Chèn Trực Tiếp Khi Đã Đúng Vị Trí',
            subtitle: "R U' R' trong 3 bước",
            status: 'locked',
            question:
              'Nếu cặp F2L đã nằm sẵn ngay trước khe mở, ta chỉ cần 3 bước xoay nào để đưa vào?',
            notation: "R U' R'",
            options: ["R U' R'", "R U R' U'", "F R F'", 'M2 U M2'],
            correctAnswer: 0,
            explanation: "R mở khe, U' kéo cặp vào khớp và R' đóng khe lại chỉ trong 3 bước.",
            xpReward: 35,
          },
          {
            id: '2-2-3',
            sectionNum: 2,
            unitNum: 2,
            lessonNum: 3,
            title: 'Mẹo Ngón Tay Fingertricks Right Trigger',
            subtitle: 'Gảy tầng U bằng ngón trỏ phải',
            status: 'locked',
            question:
              'Trong bước U của Right Trigger, ngón tay nào được khuyến khích đẩy tầng trên?',
            options: ['Ngón trỏ tay phải gảy nhẹ', 'Ngón cái', 'Cả bàn tay', 'Ngón út'],
            correctAnswer: 0,
            explanation:
              'Gảy tầng U bằng ngón trỏ giúp tay không phải rời khỏi khối, duy trì tốc độ tối đa.',
            xpReward: 40,
          },
          {
            id: '2-2-4',
            sectionNum: 2,
            unitNum: 2,
            lessonNum: 4,
            title: 'Bảo Toàn Dấu Thập Đáy',
            subtitle: "Động tác R' đóng khe an toàn",
            status: 'locked',
            question:
              'Sau khi thực hiện Right Trigger, dấu thập trắng ở mặt đáy có bị phá hỏng không?',
            options: [
              'Không, Dấu Thập hoàn toàn được bảo toàn',
              'Có, bị mất 1 cạnh',
              'Bị đảo ngược',
              'Mất cả dấu thập',
            ],
            correctAnswer: 0,
            explanation:
              "Động tác R' ở cuối công thức đưa cạnh trắng trở về đáy chính xác như lúc đầu.",
            xpReward: 40,
          },
          {
            id: '2-2-5',
            sectionNum: 2,
            unitNum: 2,
            lessonNum: 5,
            title: 'Rương Kỹ Thuật Right Trigger',
            subtitle: 'Làm chủ cánh phải F2L',
            status: 'chest',
            question:
              'Tốc độ thực hiện một chuỗi Right Trigger của một cuber thành thạo thường là bao nhiêu?',
            options: ['Dưới 0.5 giây', 'Khoảng 5 giây', '10 giây', '1 phút'],
            correctAnswer: 0,
            explanation:
              'Với phản xạ ngón tay tốt, Right Trigger được gảy mượt mà trong chưa đầy nửa giây.',
            xpReward: 50,
          },
        ],
      },
      // ── Cửa 2.3 ──
      {
        id: 'u2-3',
        sectionNum: 2,
        unitNum: 3,
        phaseCode: 'F2L',
        phaseName: 'CỬA 3',
        title: "Kỹ Thuật Left Trigger (U' L' U L)",
        desc: 'Công thức đưa cặp F2L vào khe bên trái đối xứng với Right Trigger',
        accentColor: '#1CB0F6',
        bevelColor: '#1899D6',
        bgColor: '#DDF4FF',
        guide: {
          summary:
            'Left Trigger là hình ảnh phản chiếu của Right Trigger. Nắm vững cả 2 tay giúp bạn không bao giờ phải xoay cả khối Rubik khi chèn khe.',
          keyTips: [
            "Bước U': Đẩy cặp F2L bằng ngón trỏ trái.",
            "Bước L': Mở khe bên trái lên.",
            'Bước U: Đưa cặp vào khớp với khe.',
            'Bước L: Đưa khe trở lại tầng đáy.',
          ],
          coreFormulas: [
            { name: 'Left Trigger Chuẩn', formula: "U' L' U L" },
            { name: 'Chèn trực tiếp bên trái', formula: "L' U L" },
          ],
        },
        lessons: [
          {
            id: '2-3-1',
            sectionNum: 2,
            unitNum: 3,
            lessonNum: 1,
            title: 'Cơ Chế Left Trigger',
            subtitle: 'Công thức cánh trái hoàn hảo',
            status: 'active',
            question:
              'Ký hiệu nào đại diện cho bước xoay mặt Trái ngược chiều kim đồng hồ trong Left Trigger?',
            notation: "L'",
            options: [
              'L (Xoay mặt trái thuận chiều)',
              "L' (Xoay mặt trái ngược chiều)",
              "R' (Xoay mặt phải ngược chiều)",
              "U' (Xoay mặt trên ngược chiều)",
            ],
            correctAnswer: 1,
            explanation:
              "L' đại diện cho Left Prime, xoay mặt Trái ngược chiều kim đồng hồ khi nhìn thẳng vào mặt trái.",
            xpReward: 40,
          },
          {
            id: '2-3-2',
            sectionNum: 2,
            unitNum: 3,
            lessonNum: 2,
            title: "Chèn Trực Tiếp Bên Trái (L' U L)",
            subtitle: 'Thuận tay và tốc độ cao',
            status: 'locked',
            question:
              'Khi cặp F2L đã được định vị sẵn bên trái, công thức 3 bước chèn trực tiếp là gì?',
            notation: "L' U L",
            options: ["L' U L", "R U' R'", "F' U F", "L U' L'"],
            correctAnswer: 0,
            explanation: "L' mở khe trái, U kéo cặp vào và L đưa khe về đáy.",
            xpReward: 40,
          },
          {
            id: '2-3-3',
            sectionNum: 2,
            unitNum: 3,
            lessonNum: 3,
            title: 'Phối Hợp Hai Tay Mượt Mà',
            subtitle: 'Cân bằng tốc độ tay trái và phải',
            status: 'locked',
            question:
              'Khi cặp F2L nằm sẵn bên trái, tại sao nên dùng Left Trigger thay vì xoay khối sang phải rồi dùng Right Trigger?',
            options: [
              'Vì xoay khối (cube rotation) làm mất 0.5s và gián đoạn tầm nhìn',
              'Vì luật WCA cấm xoay khối',
              'Vì tay trái yếu hơn tay phải',
              'Không có khác biệt gì',
            ],
            correctAnswer: 0,
            explanation:
              'Giảm thiểu cube rotation là bí quyết số 1 giúp các speedcuber đạt mốc Sub-15.',
            xpReward: 45,
          },
          {
            id: '2-3-4',
            sectionNum: 2,
            unitNum: 3,
            lessonNum: 4,
            title: 'Fingertricks Gảy Ngón Trỏ Trái',
            subtitle: "Bước U' bằng tay trái",
            status: 'locked',
            question: "Trong bước U' của Left Trigger, ngón tay nào thực hiện cú gảy tầng trên?",
            options: [
              'Ngón trỏ tay trái gảy kéo tầng U',
              'Ngón cái tay phải',
              'Ngón út',
              'Cả bàn tay',
            ],
            correctAnswer: 0,
            explanation: "Ngón trỏ trái gảy U' là đối xứng hoàn hảo với ngón trỏ phải gảy U.",
            xpReward: 45,
          },
          {
            id: '2-3-5',
            sectionNum: 2,
            unitNum: 3,
            lessonNum: 5,
            title: 'Rương Đôi Cánh F2L',
            subtitle: 'Thành thạo cả 2 bên tay',
            status: 'chest',
            question: 'Công thức Left Trigger chuẩn xác là:',
            notation: "U' L' U L",
            options: ["U' L' U L", "U R U' R'", "L U L' U'", "F' U' F"],
            correctAnswer: 0,
            explanation: "U' L' U L mở khe trái, đón cặp F2L và đóng khe về đáy an toàn.",
            xpReward: 55,
          },
        ],
      },
      // ── Cửa 2.4 ──
      {
        id: 'u2-4',
        sectionNum: 2,
        unitNum: 4,
        phaseCode: 'F2L',
        phaseName: 'CỬA 4',
        title: 'Tách Cặp Dính Nhau Trên Tầng 3',
        desc: 'Xử lý khi góc và cạnh dính sát nhau nhưng sai màu hoặc ngược hướng',
        accentColor: '#1CB0F6',
        bevelColor: '#1899D6',
        bgColor: '#DDF4FF',
        guide: {
          summary:
            'Một lỗi phổ biến là góc và cạnh chạm nhau trên tầng U nhưng bị ngược màu, khiến không thể chèn trực tiếp. Cần tách chúng ra trước khi ghép.',
          keyTips: [
            "Giấu viên góc xuống tầng dưới bằng R (hoặc R').",
            'Xoay tầng U để dời viên cạnh ra xa viên góc.',
            "Đưa viên góc trở lại tầng trên bằng R' (hoặc R).",
            "Nếu mặt trắng hướng lên U, đặt cạnh khớp tâm rồi xoay R U2 R'.",
          ],
          coreFormulas: [
            { name: 'Giấu góc tách cạnh', formula: "R U2 R'" },
            { name: 'Tách cạnh bên trái', formula: "L' U2 L" },
          ],
        },
        lessons: [
          {
            id: '2-4-1',
            sectionNum: 2,
            unitNum: 4,
            lessonNum: 1,
            title: 'Nguyên Lý Giấu Góc Tách Cạnh',
            subtitle: 'Tạm giấu góc xuống khe trống',
            status: 'locked',
            question:
              'Khi góc và cạnh F2L dính sát nhau trên tầng 3 nhưng ngược màu, ta cần làm gì trước tiên?',
            options: [
              'Tách chúng ra bằng cách đưa góc xuống khe trống tạm thời rồi xoay tầng U',
              'Dùng sức cạy viên nhựa Rubik ra xếp lại',
              'Xoay cả khối 4 vòng',
              'Làm công thức PLL ngay lập tức',
            ],
            correctAnswer: 0,
            explanation:
              "Ta giấu viên góc xuống tầng dưới bằng R, xoay tầng U để dời cạnh đi chỗ khác, sau đó trả góc về bằng R'.",
            xpReward: 45,
          },
          {
            id: '2-4-2',
            sectionNum: 2,
            unitNum: 4,
            lessonNum: 2,
            title: 'Mặt Trắng Hướng Lên Trên',
            subtitle: 'Trường hợp viên góc có sticker trắng ngửa lên U',
            status: 'locked',
            question:
              'Khi mặt trắng của viên góc hướng thẳng lên trần nhà (U), bước giải quyết là gì?',
            options: [
              "Căn cạnh với tâm, rồi dùng R U2 R' để lật mặt trắng sang bên hông",
              'Xoay bừa cho mặt trắng úp xuống',
              'Lật khối Rubik ngược lại',
              'Bỏ qua tìm cặp khác',
            ],
            correctAnswer: 0,
            explanation:
              "Đưa cạnh trùng màu tâm và dùng R U2 R' sẽ vừa ghép cặp vừa hướng mặt trắng sang hông.",
            xpReward: 45,
          },
          {
            id: '2-4-3',
            sectionNum: 2,
            unitNum: 4,
            lessonNum: 3,
            title: 'Bảo Vệ Khe Trống Đang Dùng',
            subtitle: 'Đảm bảo không phá vỡ cặp đã giải',
            status: 'locked',
            question: 'Khi giấu góc xuống tầng dưới để tách cạnh, cần đảm bảo điều gì?',
            options: [
              "Luôn phải có động tác trả về (R') để khôi phục lại các khe và dấu thập đã giải",
              'Không cần xoay trả về',
              'Khe bên dưới phải được giải xong',
              'Mặt đáy phải quay 180 độ',
            ],
            correctAnswer: 0,
            explanation:
              "Động tác trả về R' là bắt buộc để các cạnh dấu thập và khe khác không bị vỡ.",
            xpReward: 50,
          },
          {
            id: '2-4-4',
            sectionNum: 2,
            unitNum: 4,
            lessonNum: 4,
            title: 'Khoảng Cách Lý Tưởng Giữa Góc Và Cạnh',
            subtitle: 'Vị trí sẵn sàng để ghép',
            status: 'locked',
            question:
              'Sau khi tách thành công trên tầng 3, khoảng cách lý tưởng giữa góc và cạnh là:',
            options: [
              'Cách nhau 1 bước xoay (90° hoặc 180°) để khi mở khe lên là chúng tự hút vào nhau',
              'Dính chặt vào nhau',
              'Nằm ở 2 tầng khác nhau',
              'Không xác định',
            ],
            correctAnswer: 0,
            explanation:
              'Khoảng cách cách nhau 1 ô giúp 1 bước mở khe sẽ ghép đôi góc-cạnh hoàn hảo.',
            xpReward: 50,
          },
          {
            id: '2-4-5',
            sectionNum: 2,
            unitNum: 4,
            lessonNum: 5,
            title: 'Rương Tách Cặp Siêu Hạng',
            subtitle: 'Nhận 60 Gems & Bước vào Cửa 5',
            status: 'chest',
            question:
              'Khi góc và cạnh cùng màu ở mặt trên (U), ta cần đưa chúng về vị trí nào trước khi chèn?',
            options: [
              'Ghép liền kề nhau tạo thành một khối chữ nhật 1x1x2 đồng màu',
              'Tách ra 2 đầu đối diện',
              'Giấu cả 2 xuống đáy',
              'Không ghép được',
            ],
            correctAnswer: 0,
            explanation:
              'Cùng màu ở mặt U sẽ được ghép thành khối 1x1x2 rồi dùng Trigger chèn thẳng vào khe.',
            xpReward: 55,
          },
        ],
      },
      // ── Cửa 2.5 ──
      {
        id: 'u2-5',
        sectionNum: 2,
        unitNum: 5,
        phaseCode: 'F2L',
        phaseName: 'CỬA 5',
        title: 'Chèn Cặp & Rương Báu F2L Cơ Bản',
        desc: 'Hoàn thành trọn vẹn 4 cặp F2L và mở khóa Cúp F2L Apprentice',
        accentColor: '#1CB0F6',
        bevelColor: '#1899D6',
        bgColor: '#DDF4FF',
        guide: {
          summary:
            'Xin chúc mừng bạn sắp hoàn tất 2 tầng đầu tiên! Lúc này khối Rubik đã hoàn thành 2/3 chặng đường một cách ngoạn mục.',
          keyTips: [
            'Giải quyết các cặp F2L ở khe sau (BR, BL) trước nếu có cơ hội.',
            'Giữ hai khe trước (FR, FL) cho lượt cuối để dễ quan sát nhất.',
            'Sau bước này, 2 tầng dưới đã hoàn toàn nguyên vẹn.',
            'Sẵn sàng bước vào F2L Nâng Cao ở Phần 3.',
          ],
          coreFormulas: [
            { name: 'Cặp F2L khe sau phải', formula: "R' U' R" },
            { name: 'Cặp F2L khe sau trái', formula: "L U L'" },
          ],
        },
        lessons: [
          {
            id: '2-5-1',
            sectionNum: 2,
            unitNum: 5,
            lessonNum: 1,
            title: 'Chiến Thuật Chọn Cặp Đầu Tiên',
            subtitle: 'Tìm cặp dễ nhất để giải trước',
            status: 'locked',
            question: 'Cặp F2L nào nên được ưu tiên giải đầu tiên trong 4 cặp?',
            options: [
              'Cặp nào đã ở sẵn trên tầng 3 và dễ nhận diện nhất',
              'Luôn luôn bắt buộc là cặp Đỏ - Xanh lam',
              'Cặp bị kẹt sâu nhất ở tầng dưới',
              'Không quan trọng',
            ],
            correctAnswer: 0,
            explanation:
              'Giải cặp dễ trước giúp giải phóng các khe khác và đưa các viên bị kẹt lên tầng trên tự nhiên.',
            xpReward: 50,
          },
          {
            id: '2-5-2',
            sectionNum: 2,
            unitNum: 5,
            lessonNum: 2,
            title: 'Tận Dụng Khe Sau (Back Slots)',
            subtitle: 'Giải BR và BL trước',
            status: 'locked',
            question:
              'Tại sao các cuber giỏi thích giải 2 khe sau (Back slots) trước nếu có cơ hội?',
            options: [
              'Để 2 khe trước luôn trống trải, giúp tầm mắt quan sát cực kỳ thông thoáng',
              'Vì khe sau xoay dễ hơn',
              'Vì luật thi đấu',
              'Vì mặt sau có nhiều điểm hơn',
            ],
            correctAnswer: 0,
            explanation:
              'Giải xong khe sau giúp toàn bộ tầm nhìn phía trước không bị che khuất bởi các viên đã giải.',
            xpReward: 50,
          },
          {
            id: '2-5-3',
            sectionNum: 2,
            unitNum: 5,
            lessonNum: 3,
            title: 'Xử Lý Khe Cuối Cùng (Last Slot)',
            subtitle: 'Cặp F2L thứ tư',
            status: 'locked',
            question: 'Khi chỉ còn lại duy nhất 1 khe F2L cuối cùng, cần chú ý điều gì?',
            options: [
              'Cẩn thận không làm vỡ 3 khe F2L đã giải xong từ trước',
              'Xoay thoải mái không cần giữ',
              'Chỉ xoay tầng đáy',
              'Không cần giải khe cuối',
            ],
            correctAnswer: 0,
            explanation:
              'Vì chỉ còn 1 khe trống nên mọi thao tác giấu viên đều phải thực hiện chính xác tại khe đó.',
            xpReward: 55,
          },
          {
            id: '2-5-4',
            sectionNum: 2,
            unitNum: 5,
            lessonNum: 4,
            title: 'Kiểm Tra Toàn Bộ 2 Tầng Đáy',
            subtitle: 'Xác nhận hoàn thành F2L',
            status: 'locked',
            question: 'Khi hoàn thành xong bước F2L, bao nhiêu phần của khối Rubik đã được giải?',
            options: [
              '2 tầng hoàn chỉnh (chiếm 66% khối Rubik)',
              'Chỉ có 1 tầng',
              'Toàn bộ khối',
              'Chỉ có dấu thập',
            ],
            correctAnswer: 0,
            explanation:
              'F2L giải quyết xong trọn vẹn tầng 1 và tầng 2, chỉ còn lại tầng đỉnh (mặt vàng).',
            xpReward: 55,
          },
          {
            id: '2-5-5',
            sectionNum: 2,
            unitNum: 5,
            lessonNum: 5,
            title: 'Rương Hoàn Thành F2L Cơ Bản',
            subtitle: 'Mở khóa Phần 3 F2L Nâng Cao',
            status: 'chest',
            question:
              'Lợi ích lớn nhất của F2L so với cách giải tầng từng bước của người mới bắt đầu là gì?',
            options: [
              'Giảm từ ~60 bước xuống còn ~30 bước và tăng tốc độ giải gấp 3 lần',
              'Không cần nhớ công thức nào',
              'Chỉ cần xoay 1 tay',
              'Không cần giải dấu thập',
            ],
            correctAnswer: 0,
            explanation:
              'F2L ghép đôi góc-cạnh giúp tiết kiệm hơn một nửa số bước quay cho 2 tầng đầu.',
            xpReward: 70,
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ─── PHẦN 3: F2L NÂNG CAO - TỐI ƯU TỐC ĐỘ & NHÌN TRƯỚC ────────────────────
  // ═══════════════════════════════════════════════════════════════════════════
  {
    sectionNum: 3,
    phaseCode: 'ADV_F2L',
    phaseName: 'PHẦN 3: F2L NÂNG CAO',
    title: 'F2L Nâng Cao & Tối Ưu Tốc Độ',
    desc: 'Xử lý các ca kẹt khe khó, F2L không quay khối và rèn luyện Lookahead Sub-20',
    accentColor: '#FF9600',
    bevelColor: '#CC7800',
    bgColor: '#FFF3E0',
    units: [
      // ── Cửa 3.1 ──
      {
        id: 'u3-1',
        sectionNum: 3,
        unitNum: 1,
        phaseCode: 'ADV_F2L',
        phaseName: 'CỬA 1',
        title: 'Viên Góc Cắm Ngược Ở Tầng Đáy',
        desc: 'Xử lý viên góc nằm trong khe nhưng mặt trắng hướng sai hoặc ngược hướng',
        accentColor: '#FF9600',
        bevelColor: '#CC7800',
        bgColor: '#FFF3E0',
        guide: {
          summary:
            'Khi viên góc đã nằm ở tầng 1 nhưng bị lật sai mặt hoặc kẹt sai khe, ta có thể vừa rút góc lên vừa ghép luôn viên cạnh tầng 3 chỉ trong 1 chuỗi động tác.',
          keyTips: [
            "Nếu góc nằm đúng khe nhưng mặt trắng hướng sang phải: dùng R U R' U' để lôi lên và ghép.",
            "Nếu mặt trắng hướng ra mặt trước (F): dùng F' U' F hoặc U' R U R'.",
            'Tuyệt đối không rút góc ra bừa bãi khi chưa định vị viên cạnh tương ứng.',
          ],
          coreFormulas: [
            { name: 'Rút góc & ghép cạnh', formula: "R U' R'" },
            { name: 'Rút góc mặt trước', formula: "F' U F" },
          ],
        },
        lessons: [
          {
            id: '3-1-1',
            sectionNum: 3,
            unitNum: 1,
            lessonNum: 1,
            title: 'Góc Trắng Hướng Ra Trước',
            subtitle: 'Công thức rút góc tinh tế',
            status: 'locked',
            question:
              'Khi viên góc nằm ở khe trước phải (FR) nhưng mặt trắng hướng về phía bạn (mặt F), cách xử lý tối ưu là gì?',
            options: [
              "Dùng công thức U' (R U R') hoặc F' U' F để đưa góc lên và ghép",
              'Xoay cả khối 180 độ',
              'Làm lại dấu thập trắng',
              'Cạy viên góc ra',
            ],
            correctAnswer: 0,
            explanation:
              'Kết hợp bước rút góc với xoay tầng U sẽ tạo thành cặp F2L ngay trong lúc đưa lên tầng 3.',
            xpReward: 45,
          },
          {
            id: '3-1-2',
            sectionNum: 3,
            unitNum: 1,
            lessonNum: 2,
            title: 'Góc Trắng Hướng Sang Phải',
            subtitle: 'Rút góc bằng Sexy Move biến thể',
            status: 'locked',
            question:
              'Khi góc trắng hướng sang mặt R và viên cạnh tương ứng ở tầng 3, ta dùng công thức nào?',
            notation: "R U R'",
            options: ["R U R'", "L U L'", "F R F'", "D R D'"],
            correctAnswer: 0,
            explanation: "R U R' mở khe và đưa góc lên tầng đỉnh với mặt trắng ngửa thuận lợi.",
            xpReward: 45,
          },
          {
            id: '3-1-3',
            sectionNum: 3,
            unitNum: 1,
            lessonNum: 3,
            title: 'Góc Kẹt Sai Khe F2L',
            subtitle: 'Đưa góc sang khe đúng',
            status: 'locked',
            question: 'Nếu viên góc đang kẹt ở khe góc khác ở tầng đáy, ta nên làm gì?',
            options: [
              "Nhấc viên góc lên tầng 3 bằng R U R', đồng thời giải phóng khe bị kẹt",
              'Cứ để nguyên đó',
              'Xoay cả tầng đáy',
              'Bỏ qua bài giải',
            ],
            correctAnswer: 0,
            explanation:
              'Nhấc góc lên tầng 3 vừa đưa viên vào tầm tay vừa dọn chỗ để giải đúng khe đó sau.',
            xpReward: 50,
          },
          {
            id: '3-1-4',
            sectionNum: 3,
            unitNum: 1,
            lessonNum: 4,
            title: 'Kỹ Thuật Ghép Cặp Trong Lúc Rút',
            subtitle: 'Tiết kiệm thời gian tối đa',
            status: 'locked',
            question: 'Tại sao việc ghép cạnh ngay khi rút góc lại tiết kiệm thời gian?',
            options: [
              'Vì gom 2 công đoạn (rút và ghép) thành 1 chuỗi động tác duy nhất',
              'Vì làm khối Rubik nhẹ hơn',
              'Vì không cần nhìn',
              'Vì được cộng thêm điểm thi',
            ],
            correctAnswer: 0,
            explanation:
              'Speedcuber không bao giờ rút góc lên rồi mới nhìn cạnh; họ quan sát cạnh trước rồi mới rút góc ghép luôn.',
            xpReward: 50,
          },
          {
            id: '3-1-5',
            sectionNum: 3,
            unitNum: 1,
            lessonNum: 5,
            title: 'Rương Góc Tầng Đáy',
            subtitle: 'Mở rương 60 Gems & Sang Cửa 2',
            status: 'chest',
            question: 'Một chuỗi rút góc và chèn chuẩn xác thường chỉ mất bao nhiêu giây?',
            options: ['Dưới 1.2 giây', 'Mất 10 giây', 'Mất nửa phút', 'Không đo được'],
            correctAnswer: 0,
            explanation: 'Kỹ thuật rút ghép liên tục giúp hoàn thành cặp kẹt chỉ trong hơn 1 giây.',
            xpReward: 60,
          },
        ],
      },
      // ── Cửa 3.2 ──
      {
        id: 'u3-2',
        sectionNum: 3,
        unitNum: 2,
        phaseCode: 'ADV_F2L',
        phaseName: 'CỬA 2',
        title: 'Viên Cạnh Kẹt Sai Khe Tầng Giữa',
        desc: 'Xử lý viên cạnh bị lật ngược (Flipped Edge) hoặc kẹt ở khe F2L khác',
        accentColor: '#FF9600',
        bevelColor: '#CC7800',
        bgColor: '#FFF3E0',
        guide: {
          summary:
            'Viên cạnh bị lật ngược ngay trong khe đúng vị trí là ca F2L gây ức chế nhất cho người mới. Áp dụng thuật toán chuyên dụng để đảo cạnh trong 6 bước.',
          keyTips: [
            "Ca cạnh bị lật (Flipped edge in slot): R U' R' U R U2 R' U R U' R'.",
            "Hoặc dùng: (R U R' U') đưa góc lên rồi ghép lại.",
            'Nếu cạnh kẹt ở khe khác, lấy nó ra bằng cách chèn 1 cặp F2L khác vào khe đó.',
          ],
          coreFormulas: [
            { name: 'Xử lý Flipped Edge', formula: "(R U' R') U (R U2 R')" },
            { name: 'Lấy cạnh kẹt ra', formula: "R U R'" },
          ],
        },
        lessons: [
          {
            id: '3-2-1',
            sectionNum: 3,
            unitNum: 2,
            lessonNum: 1,
            title: 'Cạnh Bị Lật Ngược Trong Khe',
            subtitle: 'Nhận diện Flipped Edge',
            status: 'locked',
            question:
              'Khi góc đã đúng vị trí nhưng viên cạnh bị đảo ngược 2 màu trong khe, ta gọi trường hợp này là gì?',
            options: ['Flipped Edge in Slot', 'Parity Error', 'Double Cross', 'Corner Twist'],
            correctAnswer: 0,
            explanation:
              'Flipped Edge xảy ra khi viên cạnh nằm đúng vị trí nhưng định hướng màu bị lật ngược.',
            xpReward: 45,
          },
          {
            id: '3-2-2',
            sectionNum: 3,
            unitNum: 2,
            lessonNum: 2,
            title: 'Thuật Toán Đảo Cạnh Siêu Tốc',
            subtitle: 'Không cần rút cạnh ra ngoài',
            status: 'locked',
            question: 'Công thức gọn gàng để đảo lại viên cạnh bị lật trong khe phải là gì?',
            notation: "(R U' R') U (R U2 R')",
            options: ["(R U' R') U (R U2 R')", 'M2 U2 M2', "F R U R' U' F'", "U R U' R'"],
            correctAnswer: 0,
            explanation:
              "(R U' R') nhấc cạnh lên, U đưa vào tầm và R U2 R' lật lại cạnh chỉ trong chớp mắt.",
            xpReward: 50,
          },
          {
            id: '3-2-3',
            sectionNum: 3,
            unitNum: 2,
            lessonNum: 3,
            title: 'Mượn Khe Trống Đẩy Cạnh',
            subtitle: 'Tận dụng các khe chưa giải',
            status: 'locked',
            question:
              'Nếu viên cạnh của cặp hiện tại đang kẹt trong một khe F2L chưa giải khác, cách thông minh nhất là:',
            options: [
              'Dùng chính viên góc của cặp đó chèn vào khe sai để hất viên cạnh văng lên tầng 3',
              'Tháo khối Rubik ra',
              'Quay lung tung',
              'Giải lại từ đầu',
            ],
            correctAnswer: 0,
            explanation:
              'Kỹ thuật hoán đổi vị trí giúp tiết kiệm công thức đưa viên cạnh lên tầng đỉnh.',
            xpReward: 50,
          },
          {
            id: '3-2-4',
            sectionNum: 3,
            unitNum: 2,
            lessonNum: 4,
            title: 'Ghép Cặp Gián Tiếp Trên Tầng Đỉnh',
            subtitle: 'Hút cạnh vào góc khi bay lên',
            status: 'locked',
            question: 'Khi hất viên cạnh lên tầng 3, ta xoay tầng U đón để:',
            options: [
              'Viên cạnh rơi ngay vào vị trí ghép cặp với viên góc đang đợi sẵn',
              'Cạnh bay ra xa nhất có thể',
              'Không quan tâm vị trí rơi',
              'Rơi xuống mặt đáy',
            ],
            correctAnswer: 0,
            explanation:
              'Đón góc sẵn trên tầng U giúp ghép cặp ngay lập tức khi cạnh vừa thoát khỏi khe.',
            xpReward: 55,
          },
          {
            id: '3-2-5',
            sectionNum: 3,
            unitNum: 2,
            lessonNum: 5,
            title: 'Rương Xử Lý Cạnh Kẹt',
            subtitle: 'Hoàn thành Cửa 2 & Nhận thưởng',
            status: 'chest',
            question: 'Tổng cộng có bao nhiêu trường hợp F2L cơ bản và nâng cao trong CFOP chuẩn?',
            options: ['41 trường hợp', '21 trường hợp', '57 trường hợp', '12 trường hợp'],
            correctAnswer: 0,
            explanation:
              'F2L đầy đủ gồm 41 trường hợp, nhưng tất cả đều quy về 3 dạng cơ bản dựa trên màu của mặt trên.',
            xpReward: 65,
          },
        ],
      },
      // ── Cửa 3.3 ──
      {
        id: 'u3-3',
        sectionNum: 3,
        unitNum: 3,
        phaseCode: 'ADV_F2L',
        phaseName: 'CỬA 3',
        title: 'Kỹ Thuật Giấu Góc & Keyhole Method',
        desc: 'Lợi dụng khe F2L chưa giải để đưa cạnh tầng 2 vào chỉ trong 3 bước xoay',
        accentColor: '#FF9600',
        bevelColor: '#CC7800',
        bgColor: '#FFF3E0',
        guide: {
          summary:
            'Keyhole (Lỗ Khóa) là kỹ thuật kinh điển của các master: để lại 1 khe góc trống tầng 1, dùng nó như một chiếc lỗ khóa để xoay đưa cạnh tầng 2 vào cực nhanh.',
          keyTips: [
            'Giải 3 góc tầng 1 trước, để lại đúng 1 góc trống làm lỗ khóa (Keyhole).',
            'Xoay tầng D để đưa lỗ khóa đến dưới cạnh cần chèn.',
            "Đưa cạnh vào bằng R U R' hoặc F' U' F mà không sợ vỡ góc!",
            'Xoay trả tầng D về vị trí ban đầu.',
          ],
          coreFormulas: [
            { name: 'Xoay lỗ khóa đến vị trí', formula: "D / D'" },
            { name: 'Đưa cạnh tầng giữa vào', formula: "R U' R'" },
            { name: 'Trả lỗ khóa về đáy', formula: "D' / D" },
          ],
        },
        lessons: [
          {
            id: '3-3-1',
            sectionNum: 3,
            unitNum: 3,
            lessonNum: 1,
            title: 'Nguyên Lý Lỗ Khóa (Keyhole)',
            subtitle: 'Giải cạnh không cần ghép góc',
            status: 'locked',
            question: 'Phương pháp Keyhole hoạt động dựa trên nguyên lý nào?',
            options: [
              'Lợi dụng một khe góc tầng 1 chưa giải làm vùng an toàn để chèn cạnh tầng 2',
              'Dùng chìa khóa tra vào lõi Rubik',
              'Khoan một lỗ trên viên nhựa',
              'Chỉ giải 1 góc duy nhất',
            ],
            correctAnswer: 0,
            explanation:
              'Vì góc chưa được giải nên ta thoải mái xoay mặt bên đưa cạnh vào mà không sợ phá vỡ viên góc nào.',
            xpReward: 50,
          },
          {
            id: '3-3-2',
            sectionNum: 3,
            unitNum: 3,
            lessonNum: 2,
            title: 'Số Bước Tiết Kiệm Của Keyhole',
            subtitle: 'Đơn giản mà cực kỳ hiệu quả',
            status: 'locked',
            question:
              'Một bước chèn cạnh bằng phương pháp Keyhole thường chỉ mất bao nhiêu bước xoay?',
            options: ['Chỉ từ 3 đến 4 bước xoay', 'Mất 15 bước', 'Mất 20 bước', 'Mất 50 bước'],
            correctAnswer: 0,
            explanation:
              "Chỉ cần D (đón lỗ khóa), R U' R' (chèn cạnh) và D' (trả về), tổng cộng chỉ 4 bước!",
            xpReward: 50,
          },
          {
            id: '3-3-3',
            sectionNum: 3,
            unitNum: 3,
            lessonNum: 3,
            title: 'Xoay Tầng Đáy D Để Định Vị',
            subtitle: 'Di chuyển lỗ khóa linh hoạt',
            status: 'locked',
            question: 'Khi di chuyển lỗ khóa bằng tầng D, ta dùng ngón tay nào?',
            options: [
              'Ngón nhẫn tay trái hoặc tay phải kéo nhẹ tầng D',
              'Ngón cái',
              'Cả bàn tay vặn',
              'Ngón trỏ',
            ],
            correctAnswer: 0,
            explanation:
              'Fingertricks ngón nhẫn ở tầng đáy (D moves) giúp xoay lỗ khóa nhanh mà không cần buông tay.',
            xpReward: 55,
          },
          {
            id: '3-3-4',
            sectionNum: 3,
            unitNum: 3,
            lessonNum: 4,
            title: 'Hoàn Thành Viên Góc Cuối Cùng',
            subtitle: 'Đóng lỗ khóa sau khi giải hết cạnh',
            status: 'locked',
            question:
              'Sau khi đã dùng lỗ khóa chèn xong tất cả các cạnh tầng 2, ta giải viên góc lỗ khóa như thế nào?',
            options: [
              "Dùng Sexy Move (R U R' U') như bình thường để hoàn thành nốt viên góc đó",
              'Tháo góc ra',
              'Không cần giải',
              'Xoay tầng U liên tục',
            ],
            correctAnswer: 0,
            explanation:
              'Viên góc cuối cùng được chèn bằng Sexy Move đơn giản để kết thúc toàn bộ 2 tầng.',
            xpReward: 55,
          },
          {
            id: '3-3-5',
            sectionNum: 3,
            unitNum: 3,
            lessonNum: 5,
            title: 'Rương Kỹ Thuật Keyhole',
            subtitle: 'Mở khóa vũ khí tốc độ bí mật',
            status: 'chest',
            question: 'Khi nào là thời điểm lý tưởng nhất để sử dụng Keyhole?',
            options: [
              'Khi vô tình có 3 góc tầng 1 đã vào sẵn vị trí và còn lại 1 góc trống',
              'Khi đã hoàn thành OLL',
              'Khi giải dấu thập',
              'Không bao giờ dùng',
            ],
            correctAnswer: 0,
            explanation:
              'Keyhole xuất hiện rất tự nhiên trong các lượt scramble may mắn có sẵn góc ở tầng đáy.',
            xpReward: 65,
          },
        ],
      },
      // ── Cửa 3.4 ──
      {
        id: 'u3-4',
        sectionNum: 3,
        unitNum: 4,
        phaseCode: 'ADV_F2L',
        phaseName: 'CỬA 4',
        title: 'F2L Không Cần Quay Khối (Rotationless)',
        desc: "Chèn cặp F2L vào khe sau bằng các công thức R, U, L, F hạn chế xoay y/y'",
        accentColor: '#FF9600',
        bevelColor: '#CC7800',
        bgColor: '#FFF3E0',
        guide: {
          summary:
            "Mỗi lần quay cả khối Rubik (cube rotation: y hoặc y') làm mất từ 0.3s đến 0.7s và làm bạn mất dấu các viên khác. Rotationless F2L giải quyết triệt để vấn đề này.",
          keyTips: [
            "Chèn khe sau phải (BR): Dùng R' U' R hoặc R' U R.",
            "Chèn khe sau trái (BL): Dùng L U L' hoặc L U' L'.",
            'Sử dụng ngón cái đẩy tầng F hoặc ngón nhẫn kéo tầng B.',
          ],
          coreFormulas: [
            { name: 'Chèn khe sau phải (BR)', formula: "R' U' R" },
            { name: 'Chèn khe sau trái (BL)', formula: "L U L'" },
            { name: 'Chèn góc sau thuận tay', formula: "R' U2 R" },
          ],
        },
        lessons: [
          {
            id: '3-4-1',
            sectionNum: 3,
            unitNum: 4,
            lessonNum: 1,
            title: 'Tác Hại Của Cube Rotation',
            subtitle: 'Tại sao phải hạn chế quay cả khối?',
            status: 'locked',
            question:
              "Tại sao các speedcuber chuyên nghiệp cố gắng hạn chế tối đa việc xoay cả khối Rubik (y/y') trong F2L?",
            options: [
              'Vì xoay khối làm đứt đoạn tầm nhìn (Lookahead) và tốn thời gian chuyển tay',
              'Vì trọng tài trừ điểm',
              'Vì làm khối Rubik dễ nổ (pop)',
              'Vì luật cấm xoay',
            ],
            correctAnswer: 0,
            explanation:
              'Mỗi lần quay cả khối làm mất phương hướng góc nhìn và khiến mắt phải quét lại từ đầu 4 khe.',
            xpReward: 50,
          },
          {
            id: '3-4-2',
            sectionNum: 3,
            unitNum: 4,
            lessonNum: 2,
            title: 'Chèn Khe Sau Phải (Back-Right)',
            subtitle: 'Công thức không cần quay khối',
            status: 'locked',
            question:
              'Để đưa một cặp F2L đã ghép sẵn vào khe sau bên phải (BR) mà không quay khối, ta dùng công thức nào?',
            notation: "R' U' R",
            options: ["R' U' R", "y' U R U' R'", "B U B'", "D' R D"],
            correctAnswer: 0,
            explanation:
              "R' U' R mở khe sau phải, đón cặp F2L và đóng khe lại mà mặt trước F vẫn giữ nguyên góc nhìn.",
            xpReward: 50,
          },
          {
            id: '3-4-3',
            sectionNum: 3,
            unitNum: 4,
            lessonNum: 3,
            title: 'Chèn Khe Sau Trái (Back-Left)',
            subtitle: "L U L' cho cánh sau trái",
            status: 'locked',
            question:
              'Để đưa cặp F2L vào khe sau bên trái (BL) từ góc nhìn trực diện, công thức là gì?',
            notation: "L U L'",
            options: ["L U L'", "R' U R", "F U F'", "B' U B"],
            correctAnswer: 0,
            explanation: "L U L' mở khe sau trái, kéo cặp vào và đóng khe an toàn.",
            xpReward: 55,
          },
          {
            id: '3-4-4',
            sectionNum: 3,
            unitNum: 4,
            lessonNum: 4,
            title: 'Kỹ Thuật Ngón Cái Đẩy Tầng F',
            subtitle: 'F moves không cần đổi tư thế cầm',
            status: 'locked',
            question:
              'Để xoay mặt F mà không cần thay đổi vị trí cầm của cả bàn tay, ngón tay nào được sử dụng?',
            options: [
              'Ngón cái gạt mặt F lên hoặc gạt xuống',
              'Ngón út',
              'Cổ tay',
              'Dùng cả 2 bàn tay',
            ],
            correctAnswer: 0,
            explanation:
              'Dùng ngón cái gạt mặt F (Thumb push) là kỹ thuật Fingertricks chuẩn mực của speedcubing.',
            xpReward: 55,
          },
          {
            id: '3-4-5',
            sectionNum: 3,
            unitNum: 4,
            lessonNum: 5,
            title: 'Rương F2L Không Quay Khối',
            subtitle: 'Đạt đẳng cấp Speedcuber Sub-20',
            status: 'chest',
            question:
              'Số lần quay khối (cube rotation) lý tưởng cho toàn bộ 4 cặp F2L của một cuber đẳng cấp thế giới là:',
            options: [
              '0 đến tối đa 1 lần quay',
              '5 đến 6 lần quay',
              'Mỗi cặp quay 2 lần',
              '10 lần',
            ],
            correctAnswer: 0,
            explanation:
              'Các cao thủ thế giới thường giải trọn vẹn 4 cặp F2L chỉ với 0 hoặc 1 lần rotation duy nhất.',
            xpReward: 70,
          },
        ],
      },
      // ── Cửa 3.5 ──
      {
        id: 'u3-5',
        sectionNum: 3,
        unitNum: 5,
        phaseCode: 'ADV_F2L',
        phaseName: 'CỬA 5',
        title: 'Lookahead & Rương Tốc Độ Siêu Tốc',
        desc: 'Kỹ năng nhìn trước cặp tiếp theo trong khi tay đang giải cặp hiện tại',
        accentColor: '#FF9600',
        bevelColor: '#CC7800',
        bgColor: '#FFF3E0',
        guide: {
          summary:
            'Lookahead là bí mật lớn nhất phân biệt giữa người giải 30 giây và người giải dưới 15 giây. Khi ngón tay xoay theo phản xạ cơ bắp, mắt phải hướng về cặp F2L tiếp theo.',
          keyTips: [
            'Quy tắc vàng: Tuyệt đối không nhìn vào cặp F2L bạn đang giải!',
            'Quay chậm lại một chút để duy trì sự mượt mà liên tục (Turning smoothness > Turning speed).',
            'Tập luyện với đồng hồ metronome (mỗi tiếng gõ quay 1 bước) để loại bỏ thời gian khựng (pause).',
          ],
          coreFormulas: [
            { name: 'Xoay chậm giữ nhịp', formula: 'Smooth TPS (Turns Per Second)' },
            { name: 'Dự đoán khe rơi', formula: 'Track pieces during execution' },
          ],
        },
        lessons: [
          {
            id: '3-5-1',
            sectionNum: 3,
            unitNum: 5,
            lessonNum: 1,
            title: 'Quy Tắc Vàng Của Lookahead',
            subtitle: 'Mắt nhìn đi đâu khi tay đang xoay?',
            status: 'locked',
            question:
              'Khi đôi tay đang thực hiện công thức chèn một cặp F2L, mắt của bạn phải nhìn vào đâu?',
            options: [
              'Quét tìm viên góc và cạnh của cặp F2L TIẾP THEO trên khối',
              'Chăm chú nhìn vào cặp đang giải',
              'Nhìn vào đồng hồ bấm giờ',
              'Nhắm mắt lại',
            ],
            correctAnswer: 0,
            explanation:
              'Tay quay theo phản xạ cơ bắp, trong khi mắt đã chuẩn bị sẵn cặp tiếp theo để nối bước không bị khựng.',
            xpReward: 55,
          },
          {
            id: '3-5-2',
            sectionNum: 3,
            unitNum: 5,
            lessonNum: 2,
            title: 'TPS Nhanh Hay TPS Đều?',
            subtitle: 'Nghịch lý tốc độ trong giải Rubik',
            status: 'locked',
            question:
              'Giữa việc "quay thật nhanh rồi dừng lại 1 giây tìm viên" và "quay chậm rãi nhưng liên tục không dừng", cách nào nhanh hơn?',
            options: [
              'Quay chậm rãi nhưng liên tục không dừng lại (Zero pauses) luôn cho thành tích tổng nhanh hơn vượt trội',
              'Quay giật cục thật nhanh',
              'Cả hai bằng nhau',
              'Tùy thuộc vào loại Rubik',
            ],
            correctAnswer: 0,
            explanation:
              'Thời gian dừng để tìm viên (pause) chiếm tới 40% tổng thời gian giải. Loại bỏ pause là cách rút ngắn thời gian hiệu quả nhất.',
            xpReward: 60,
          },
          {
            id: '3-5-3',
            sectionNum: 3,
            unitNum: 5,
            lessonNum: 3,
            title: 'Luyện Tập Với Metronome (Máy Gõ Nhịp)',
            subtitle: 'Phương pháp rèn nhịp độ đỉnh cao',
            status: 'locked',
            question: 'Phương pháp luyện tập Metronome giúp ích gì cho Lookahead?',
            options: [
              'Buộc người chơi quay theo từng tiếng gõ nhịp, loại bỏ hoàn toàn thói quen dừng hình khi tìm viên',
              'Giúp khối Rubik phát ra nhạc',
              'Tăng số lượng bước xoay',
              'Để kiểm tra độ nhạy',
            ],
            correctAnswer: 0,
            explanation:
              'Mỗi tiếng gõ đều đặn buộc mắt phải tìm viên trước khi tay kịp hoàn thành bước xoay.',
            xpReward: 60,
          },
          {
            id: '3-5-4',
            sectionNum: 3,
            unitNum: 5,
            lessonNum: 4,
            title: 'Dự Đoán Vị Trí Rơi Của Các Viên',
            subtitle: 'Đỉnh cao của trực giác không gian',
            status: 'locked',
            question: 'Khi xoay 1 thuật toán F2L, một speedcuber đẳng cấp có thể:',
            options: [
              'Biết trước viên cạnh và viên góc tiếp theo sẽ di chuyển đến tọa độ nào sau khi công thức kết thúc',
              'Nhìn xuyên qua khối nhựa',
              'Thay đổi cấu trúc khối',
              'Không cần biết vị trí',
            ],
            correctAnswer: 0,
            explanation:
              'Kỹ năng dự đoán chuyển động (piece tracking) giúp đón bắt cặp tiếp theo ngay tại điểm rơi.',
            xpReward: 65,
          },
          {
            id: '3-5-5',
            sectionNum: 3,
            unitNum: 5,
            lessonNum: 5,
            title: 'Đại Thử Thách & Cúp Phần 3',
            subtitle: 'Hoàn tất F2L Nâng Cao & Mở Khóa OLL',
            status: 'chest',
            question:
              'Sau khi hoàn thành 2 tầng đầu (Cross + F2L), bước tiếp theo OLL trong CFOP có nhiệm vụ gì?',
            options: [
              'Định hướng toàn bộ mặt vàng ở tầng 3 để tạo thành mặt phẳng vàng đồng màu',
              'Đổi vị trí các góc tầng 3',
              'Giải lại tầng đáy',
              'Đếm số bước đi',
            ],
            correctAnswer: 0,
            explanation:
              'OLL (Orientation of the Last Layer) lật tất cả các sticker màu vàng hướng lên trên.',
            xpReward: 80,
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ─── PHẦN 4: OLL - ĐỊNH HƯỚNG TẦNG VÀNG (ORIENTATION OF LAST LAYER) ────────
  // ═══════════════════════════════════════════════════════════════════════════
  {
    sectionNum: 4,
    phaseCode: 'OLL',
    phaseName: 'PHẦN 4: OLL MẶT VÀNG',
    title: 'OLL - Định Hướng Tầng Vàng',
    desc: 'Lật toàn bộ mặt vàng lên đỉnh qua phương pháp 2-Look OLL thần tốc',
    accentColor: '#CE82FF',
    bevelColor: '#A557DF',
    bgColor: '#F3E8FF',
    units: [
      // ── Cửa 4.1 ──
      {
        id: 'u4-1',
        sectionNum: 4,
        unitNum: 1,
        phaseCode: 'OLL',
        phaseName: 'CỬA 1',
        title: 'Nhận Diện 2-Look OLL (Dot, L, Bar)',
        desc: 'Chia nhỏ OLL thành 2 bước: Bước 1 tạo chữ thập vàng, Bước 2 lật các góc',
        accentColor: '#CE82FF',
        bevelColor: '#A557DF',
        bgColor: '#F3E8FF',
        guide: {
          summary:
            'Full OLL có tới 57 công thức. Nhưng với phương pháp 2-Look OLL, bạn chỉ cần học đúng 9 công thức đơn giản mà vẫn giải quyết 100% mọi trường hợp mặt vàng!',
          keyTips: [
            'Bước 1 (Edge Orientation): Đưa 4 cạnh vàng tạo thành Dấu Thập Vàng (chỉ có 3 dạng: Dấu chấm, Chữ L, Thanh ngang).',
            'Bước 2 (Corner Orientation): Định hướng 4 góc vàng (7 dạng góc: Sune, Anti-Sune, H, Pi, T, U, L).',
            'Chỉ quan sát màu vàng ở mặt đỉnh, không cần quan tâm màu các mặt bên ở bước này.',
          ],
          coreFormulas: [
            { name: 'Thanh ngang (Bar)', formula: "F (R U R' U') F'" },
            { name: 'Chữ L nhỏ (Angle)', formula: "f (R U R' U') f'" },
            { name: 'Dấu chấm (Dot)', formula: "F (R U R' U') F' + f (R U R' U') f'" },
          ],
        },
        lessons: [
          {
            id: '4-1-1',
            sectionNum: 4,
            unitNum: 1,
            lessonNum: 1,
            title: 'Mục Tiêu Của Bước OLL',
            subtitle: 'Định hướng toàn bộ mặt vàng',
            status: 'locked',
            question: 'Mục tiêu duy nhất của bước OLL trong phương pháp CFOP là gì?',
            options: [
              'Làm cho toàn bộ 9 ô trên mặt đỉnh (mặt U) đều mang màu vàng',
              'Đưa tất cả các viên về đúng vị trí hoàn chỉnh',
              'Giải lại dấu thập trắng',
              'Đảo màu các mặt bên',
            ],
            correctAnswer: 0,
            explanation:
              'OLL chỉ quan tâm đến việc lật hướng mặt vàng lên trên; việc đưa viên về đúng vị trí bên cạnh sẽ do bước PLL đảm nhiệm.',
            xpReward: 50,
          },
          {
            id: '4-1-2',
            sectionNum: 4,
            unitNum: 1,
            lessonNum: 2,
            title: '3 Dạng Cạnh Của Bước 1',
            subtitle: 'Dấu chấm, Chữ L và Thanh ngang',
            status: 'locked',
            question:
              'Khi nhìn vào các viên CẠNH màu vàng trên mặt đỉnh, có tối đa bao nhiêu trường hợp có thể xảy ra?',
            options: [
              '3 dạng: Dấu chấm, Chữ L và Thanh ngang',
              '10 dạng',
              '20 dạng',
              'Chỉ có 1 dạng',
            ],
            correctAnswer: 0,
            explanation:
              'Số cạnh vàng hướng lên luôn là số chẵn: 0 cạnh (dấu chấm), 2 cạnh (chữ L hoặc thanh ngang), hoặc 4 cạnh (đã có dấu thập vàng).',
            xpReward: 50,
          },
          {
            id: '4-1-3',
            sectionNum: 4,
            unitNum: 1,
            lessonNum: 3,
            title: 'Lợi Ích Của 2-Look OLL',
            subtitle: '9 công thức thay vì 57 công thức',
            status: 'locked',
            question:
              'Tại sao người mới nên học 2-Look OLL thay vì cố học ngay Full OLL 57 công thức?',
            options: [
              'Vì 2-Look OLL chỉ cần 9 công thức dễ nhớ nhưng giải quyết được toàn bộ 100% tình huống',
              'Vì Full OLL bị cấm thi đấu',
              'Vì 2-Look OLL xoay ít bước hơn',
              'Không có lý do nào',
            ],
            correctAnswer: 0,
            explanation:
              '2-Look OLL giúp người học làm chủ mặt vàng cực nhanh chỉ trong vài ngày học tập.',
            xpReward: 55,
          },
          {
            id: '4-1-4',
            sectionNum: 4,
            unitNum: 1,
            lessonNum: 4,
            title: 'Nguyên Tắc Bỏ Qua Màu Mặt Bên',
            subtitle: 'Tập trung 100% vào màu vàng',
            status: 'locked',
            question:
              'Trong suốt bước OLL, ta có cần quan tâm xem các viên ở mặt bên có khớp màu với tâm không?',
            options: [
              'Tuyệt đối KHÔNG, chỉ quan sát duy nhất màu vàng ở mặt đỉnh',
              'Có, bắt buộc phải khớp',
              'Chỉ quan sát mặt đáy',
              'Khớp 1 nửa',
            ],
            correctAnswer: 0,
            explanation:
              'OLL chỉ quan tâm đến định hướng (orientation); việc hoán đổi vị trí (permutation) thuộc về PLL.',
            xpReward: 55,
          },
          {
            id: '4-1-5',
            sectionNum: 4,
            unitNum: 1,
            lessonNum: 5,
            title: 'Rương Nhận Diện OLL',
            subtitle: 'Mở rương 60 Gems & Tiếp bước',
            status: 'chest',
            question:
              'Nếu sau khi xong F2L mà trên mặt đỉnh đã có sẵn 4 cạnh vàng tạo thành dấu thập, ta làm gì?',
            options: [
              'Bỏ qua Bước 1, chuyển thẳng sang Bước 2 (định hướng 4 góc vàng)',
              "Xoay F R U R' U' F'",
              'Giải lại từ đầu',
              'Xoay đáy D',
            ],
            correctAnswer: 0,
            explanation:
              'Đây là trường hợp may mắn bỏ qua Bước 1 (Cross skip trong OLL), bạn làm ngay Bước 2.',
            xpReward: 65,
          },
        ],
      },
      // ── Cửa 4.2 ──
      {
        id: 'u4-2',
        sectionNum: 4,
        unitNum: 2,
        phaseCode: 'OLL',
        phaseName: 'CỬA 2',
        title: 'Tạo Dấu Thập Vàng (Yellow Cross)',
        desc: "Công thức F R U R' U' F' cho thanh ngang và f R U R' U' f' cho chữ L",
        accentColor: '#CE82FF',
        bevelColor: '#A557DF',
        bgColor: '#F3E8FF',
        guide: {
          summary:
            'Tạo dấu thập vàng ở tầng đỉnh chỉ sử dụng 2 biến thể của Sexy Move kẹp giữa 2 bước xoay mặt F.',
          keyTips: [
            "Dạng Thanh Ngang: Đặt thanh ngang nằm ngang (song song với bạn), xoay F (R U R' U') F'.",
            "Dạng Chữ L: Đặt chữ L ở góc trên-trái (vị trí 9 giờ và 12 giờ), xoay f (R U R' U') f' (f nhỏ = xoay cả 2 lớp trước).",
            'Dạng Dấu Chấm: Áp dụng công thức thanh ngang rồi nối tiếp bằng công thức chữ L.',
          ],
          coreFormulas: [
            { name: 'Thanh Ngang (Bar)', formula: "F R U R' U' F'" },
            { name: 'Chữ L (f nhỏ xoay 2 lớp)', formula: "f R U R' U' f'" },
          ],
        },
        lessons: [
          {
            id: '4-2-1',
            sectionNum: 4,
            unitNum: 2,
            lessonNum: 1,
            title: 'Công Thức Thanh Ngang Vàng',
            subtitle: 'F Sexy Move F Prime',
            status: 'locked',
            question: 'Công thức kinh điển để biến thanh ngang vàng thành dấu thập vàng là gì?',
            notation: "F R U R' U' F'",
            options: ["F R U R' U' F'", "R U R' U'", "F' U' F U", 'M2 U M2'],
            correctAnswer: 0,
            explanation:
              "F (R U R' U') F' mở mặt F, thực hiện 1 lần Sexy Move và đóng mặt F lại, lật 2 cạnh lên thành dấu thập.",
            xpReward: 50,
          },
          {
            id: '4-2-2',
            sectionNum: 4,
            unitNum: 2,
            lessonNum: 2,
            title: 'Vị Trí Đặt Thanh Ngang Trước Khi Xoay',
            subtitle: 'Nằm ngang hay thẳng đứng?',
            status: 'locked',
            question:
              "Trước khi áp dụng công thức F R U R' U' F', thanh ngang màu vàng cần được đặt ở vị trí nào?",
            options: [
              'Nằm ngang (song song với người bạn)',
              'Thẳng đứng (dọc về phía bạn)',
              'Nghiêng 45 độ',
              'Đặt ở mặt đáy',
            ],
            correctAnswer: 0,
            explanation:
              'Thanh ngang phải nằm ngang; nếu để dọc sẽ biến thành dạng dấu chấm thay vì dấu thập.',
            xpReward: 50,
          },
          {
            id: '4-2-3',
            sectionNum: 4,
            unitNum: 2,
            lessonNum: 3,
            title: 'Ký Hiệu f Nhỏ (Wide Move)',
            subtitle: 'Đường tắt giải quyết Chữ L',
            status: 'locked',
            question: "Trong công thức f (R U R' U') f', chữ \"f\" viết thường có ý nghĩa là gì?",
            notation: 'f',
            options: [
              'Xoay cùng lúc 2 lớp mặt trước (lớp F ngoài cùng và lớp tầng giữa kề cận)',
              'Xoay mặt F thật nhẹ',
              'Xoay mặt F ngược chiều',
              'Xoay mặt sau',
            ],
            correctAnswer: 0,
            explanation:
              'Chữ cái viết thường trong ký hiệu Rubik quy ước xoay 2 lớp (wide move) cùng một lúc.',
            xpReward: 55,
          },
          {
            id: '4-2-4',
            sectionNum: 4,
            unitNum: 2,
            lessonNum: 4,
            title: 'Vị Trí Đặt Chữ L Nhỏ (Góc 9 Giờ & 12 Giờ)',
            subtitle: 'Định vị chính xác cho công thức f nhỏ',
            status: 'locked',
            question:
              'Khi gặp dạng chữ L màu vàng, 2 cạnh vàng phải nằm ở vị trí nào của mặt đồng hồ?',
            options: [
              'Vị trí 9 giờ và 12 giờ (góc trên-trái)',
              'Vị trí 3 giờ và 6 giờ',
              'Vị trí 12 giờ và 6 giờ',
              'Bất kỳ đâu',
            ],
            correctAnswer: 0,
            explanation:
              'Đặt chữ L ở góc trên-trái (9h và 12h) để công thức f nhỏ mở đúng 2 cạnh cần lật.',
            xpReward: 55,
          },
          {
            id: '4-2-5',
            sectionNum: 4,
            unitNum: 2,
            lessonNum: 5,
            title: 'Rương Dấu Thập Vàng',
            subtitle: 'Hoàn tất Bước 1 của OLL',
            status: 'chest',
            question:
              'Khi gặp dạng Dấu Chấm (không có cạnh vàng nào lật lên), ta kết hợp 2 công thức như thế nào?',
            options: [
              "Làm F (R U R' U') F' để ra chữ L, rồi làm tiếp f (R U R' U') f'",
              'Xoay tầng U liên tục',
              'Làm 6 lần Sexy Move',
              'Chỉ xoay mặt R',
            ],
            correctAnswer: 0,
            explanation:
              'Dấu chấm chuyển thành chữ L sau công thức đầu tiên, rồi chuyển thành dấu thập sau công thức thứ hai.',
            xpReward: 70,
          },
        ],
      },
      // ── Cửa 4.3 ──
      {
        id: 'u4-3',
        sectionNum: 4,
        unitNum: 3,
        phaseCode: 'OLL',
        phaseName: 'CỬA 3',
        title: 'Định Hướng Góc: Sune & Anti-Sune',
        desc: 'Hai thuật toán nền tảng lật góc vàng phổ biến và đẹp mắt nhất thế giới Rubik',
        accentColor: '#CE82FF',
        bevelColor: '#A557DF',
        bgColor: '#F3E8FF',
        guide: {
          summary:
            'Sune và Anti-Sune xuất hiện khi mặt vàng đã có sẵn dấu thập và đúng 1 viên góc vàng ngửa lên trên (hình con cá).',
          keyTips: [
            'Sune: Đặt con cá bơi về hướng dưới-trái (góc trước trái FR có màu vàng hướng lên), góc trước phải FR có màu vàng hướng vào mặt bạn.',
            "Công thức Sune: R U R' U R U2 R'.",
            "Anti-Sune: Hình con cá bơi về hướng trên-phải, công thức: R U2 R' U' R U' R'.",
          ],
          coreFormulas: [
            { name: 'Thuật toán Sune', formula: "R U R' U R U2 R'" },
            { name: 'Thuật toán Anti-Sune', formula: "R U2 R' U' R U' R'" },
          ],
        },
        lessons: [
          {
            id: '4-3-1',
            sectionNum: 4,
            unitNum: 3,
            lessonNum: 1,
            title: 'Nhận Diện Hình Con Cá Vàng',
            subtitle: 'Đúng 1 góc vàng ngửa lên',
            status: 'locked',
            question: 'Dấu hiệu nhận biết dạng Sune / Anti-Sune trên mặt đỉnh là gì?',
            options: [
              'Mặt vàng có dấu thập và đúng duy nhất 1 viên góc màu vàng ngửa lên (trông như hình con cá)',
              'Không có góc nào ngửa lên',
              'Tất cả 4 góc đều ngửa',
              'Có 2 góc đối nhau',
            ],
            correctAnswer: 0,
            explanation: 'Hình dáng chữ thập cộng thêm 1 góc ngửa trông giống một chú cá đang bơi.',
            xpReward: 55,
          },
          {
            id: '4-3-2',
            sectionNum: 4,
            unitNum: 3,
            lessonNum: 2,
            title: 'Thuật Toán Sune Kinh Điển',
            subtitle: "R U R' U R U2 R'",
            status: 'locked',
            question: 'Công thức Sune nổi tiếng dùng để giải dạng con cá vàng là gì?',
            notation: "R U R' U R U2 R'",
            options: [
              "R U R' U R U2 R'",
              "R U R' U' R' F R F'",
              "F R U R' U' F'",
              'M2 U M2 U2 M2 U M2',
            ],
            correctAnswer: 0,
            explanation:
              "R U R' U R U2 R' là thuật toán xoay ngón tay cực kỳ tiện lợi và phổ biến nhất trong speedcubing.",
            xpReward: 55,
          },
          {
            id: '4-3-3',
            sectionNum: 4,
            unitNum: 3,
            lessonNum: 3,
            title: 'Thuật Toán Anti-Sune',
            subtitle: 'Hình ảnh đối xứng của Sune',
            status: 'locked',
            question: 'Công thức Anti-Sune bắt đầu bằng bước quay tầng U nào?',
            notation: "R U2 R'",
            options: [
              'U2 (Xoay tầng trên 180 độ ngay sau R)',
              'U (Xoay 90 độ)',
              "U' (Ngược chiều)",
              'Không xoay tầng U',
            ],
            correctAnswer: 0,
            explanation: "Anti-Sune bắt đầu bằng R U2 R', sau đó là U' R U' R'.",
            xpReward: 60,
          },
          {
            id: '4-3-4',
            sectionNum: 4,
            unitNum: 3,
            lessonNum: 4,
            title: 'Kỹ Thuật Double Flick U2',
            subtitle: 'Ngón trỏ + ngón giữa gảy U2',
            status: 'locked',
            question:
              'Để xoay U2 trong công thức Sune với tốc độ cao nhất, cách xoay nào chuẩn nhất?',
            options: [
              'Dùng ngón trỏ gảy trước, ngón giữa gảy tiếp theo (Double Flick U2)',
              'Xoay 2 lần bằng ngón cái',
              'Vặn cả bàn tay',
              'Dùng 2 bàn tay',
            ],
            correctAnswer: 0,
            explanation:
              'Double Flick U2 bằng ngón trỏ + ngón giữa cho phép xoay 180° trong chưa đầy 0.15 giây.',
            xpReward: 60,
          },
          {
            id: '4-3-5',
            sectionNum: 4,
            unitNum: 3,
            lessonNum: 5,
            title: 'Rương Sune & Anti-Sune',
            subtitle: 'Mở rương 70 Gems & Sang Cửa 4',
            status: 'chest',
            question:
              'Khi nhận diện hình con cá (1 góc vàng ngửa lên), ta đặt đầu con cá bơi về hướng nào trước khi làm Sune?',
            options: [
              'Góc Dưới - Trái (về phía tay trái trước mặt)',
              'Góc Trên - Phải',
              'Thẳng lên trên',
              'Bất kỳ đâu',
            ],
            correctAnswer: 0,
            explanation:
              'Đặt đầu con cá ở góc dưới-trái giúp định vị chính xác góc nhìn cho thuật toán Sune.',
            xpReward: 70,
          },
        ],
      },
      // ── Cửa 4.4 ──
      {
        id: 'u4-4',
        sectionNum: 4,
        unitNum: 4,
        phaseCode: 'OLL',
        phaseName: 'CỬA 4',
        title: 'Các Trường Hợp Góc Còn Lại (H, Pi, T, U, L)',
        desc: 'Hoàn thành 5 dạng góc còn lại để làm chủ 100% 2-Look OLL',
        accentColor: '#CE82FF',
        bevelColor: '#A557DF',
        bgColor: '#F3E8FF',
        guide: {
          summary:
            'Ngoài Sune và Anti-Sune, có 5 trường hợp góc vàng còn lại: H (4 góc chưa lật), Pi (2 góc ngửa), T (2 góc đèn pha), U (2 góc nhìn sang bên) và L (2 góc đối chéo).',
          keyTips: [
            "Dạng H: 4 góc vàng chia thành 2 cặp đèn pha đối diện. Công thức: R U R' U R U' R' U R U2 R'.",
            "Dạng T: 2 góc vàng đã ngửa, 2 góc còn lại nhìn về mặt trước. Công thức: (R U R' U') (R' F R F').",
            "Dạng U: 2 góc vàng nhìn về cùng 1 hướng. Công thức: R2 D (R' U2 R) D' (R' U2 R').",
          ],
          coreFormulas: [
            { name: 'Dạng T (Sexy + Sledgehammer)', formula: "(R U R' U') (R' F R F')" },
            { name: 'Dạng H (Double Sune)', formula: "R U R' U R U' R' U R U2 R'" },
          ],
        },
        lessons: [
          {
            id: '4-4-1',
            sectionNum: 4,
            unitNum: 4,
            lessonNum: 1,
            title: 'Dạng T (Sexy + Sledgehammer)',
            subtitle: '8 bước xoay cực kỳ thần tốc',
            status: 'locked',
            question: 'Công thức giải dạng OLL T kết hợp 2 kỹ thuật ngón tay nào?',
            notation: "(R U R' U') (R' F R F')",
            options: [
              'Sexy Move kết hợp Sledgehammer',
              'Hai lần Sune',
              'Right Trigger kết hợp Left Trigger',
              'Ba lần F2',
            ],
            correctAnswer: 0,
            explanation:
              "R U R' U' là Sexy Move, tiếp nối ngay bằng R' F R F' (Sledgehammer) giải quyết dạng T cực nhanh trong 8 bước.",
            xpReward: 60,
          },
          {
            id: '4-4-2',
            sectionNum: 4,
            unitNum: 4,
            lessonNum: 2,
            title: 'Khái Niệm Sledgehammer',
            subtitle: "Công thức R' F R F'",
            status: 'locked',
            question: 'Công thức Sledgehammer gồm những bước xoay nào?',
            notation: "R' F R F'",
            options: ["R' F R F'", "R U R' U'", "F R U R'", "L' U' L U"],
            correctAnswer: 0,
            explanation:
              "R' F R F' dùng ngón cái gạt mặt F và hạ khe R, là công thức con hữu dụng bậc nhất trong CFOP.",
            xpReward: 60,
          },
          {
            id: '4-4-3',
            sectionNum: 4,
            unitNum: 4,
            lessonNum: 3,
            title: 'Dạng H (4 Góc Chưa Lật)',
            subtitle: 'Hai cặp đèn pha đối diện',
            status: 'locked',
            question: 'Trong dạng OLL H, các viên góc màu vàng có đặc điểm gì?',
            options: [
              'Không có góc nào ngửa lên, 4 góc chia thành 2 cặp đèn pha nhìn về 2 mặt đối diện',
              'Có 2 góc ngửa',
              'Có 3 góc ngửa',
              'Tất cả góc đều hướng lên trần nhà',
            ],
            correctAnswer: 0,
            explanation: 'Dạng H trông giống 2 cặp đèn pha đối xứng qua tâm vàng.',
            xpReward: 65,
          },
          {
            id: '4-4-4',
            sectionNum: 4,
            unitNum: 4,
            lessonNum: 4,
            title: 'Dạng Pi và Dạng U',
            subtitle: 'Đèn pha phía trước và bên hông',
            status: 'locked',
            question: 'Dạng U có 2 góc vàng ngửa lên và 2 góc vàng còn lại cùng nhìn về phía nào?',
            options: [
              'Cùng nhìn về một hướng (mặt trước F)',
              'Nhìn sang 2 bên',
              'Nhìn chéo',
              'Nhìn xuống đáy',
            ],
            correctAnswer: 0,
            explanation:
              'Dạng U có 2 góc ngửa và 2 góc chưa ngửa chiếu đèn pha thẳng về mặt trước.',
            xpReward: 65,
          },
          {
            id: '4-4-5',
            sectionNum: 4,
            unitNum: 4,
            lessonNum: 5,
            title: 'Rương 7 Dạng Góc OLL',
            subtitle: 'Mở rương 75 Gems & Tiến vào Cửa 5',
            status: 'chest',
            question:
              'Khi hoàn thành bất kỳ công thức nào trong 7 dạng góc OLL, mặt trên cùng của khối Rubik sẽ biến đổi như thế nào?',
            options: [
              'Trở thành một mặt phẳng màu vàng 100% đồng nhất',
              'Trở thành dấu thập trắng',
              'Khối Rubik tự động giải xong',
              'Các viên cạnh đổi chỗ cho nhau',
            ],
            correctAnswer: 0,
            explanation:
              'Kết thúc bước OLL, toàn bộ 9 ô vuông ở mặt trên đều có màu vàng hướng lên trên.',
            xpReward: 75,
          },
        ],
      },
      // ── Cửa 4.5 ──
      {
        id: 'u4-5',
        sectionNum: 4,
        unitNum: 5,
        phaseCode: 'OLL',
        phaseName: 'CỬA 5',
        title: 'Hoàn Thiện Mặt Vàng & Rương Thần Kỳ',
        desc: 'Ôn tập và tăng tốc nhận diện OLL dưới 1 giây, mở khóa Phần 5 PLL',
        accentColor: '#CE82FF',
        bevelColor: '#A557DF',
        bgColor: '#F3E8FF',
        guide: {
          summary:
            'Bạn đã hoàn tất toàn bộ lý thuyết OLL! Ở cửa này, mục tiêu là luyện phản xạ nhận dạng thế cờ OLL trong vòng 0.5 giây ngay khi hoàn thành F2L.',
          keyTips: [
            'Nhận diện cạnh trước: nếu thấy 2 cạnh kề nhau là chữ L, 2 cạnh đối nhau là thanh ngang.',
            'Nếu thấy mặt vàng kín: Chúc mừng, bạn đã gặp OLL Skip!',
            'Giữ tốc độ xoay đều đặn và chuẩn bị ánh mắt cho bước PLL cuối cùng.',
          ],
          coreFormulas: [{ name: 'OLL Skip', formula: 'May mắn không cần làm OLL (tỉ lệ 1/216)' }],
        },
        lessons: [
          {
            id: '4-5-1',
            sectionNum: 4,
            unitNum: 5,
            lessonNum: 1,
            title: 'Kỹ Năng Nhận Diện OLL Dưới 0.5s',
            subtitle: 'Phản xạ mắt của Speedcuber',
            status: 'locked',
            question: 'Để nhận diện OLL cực nhanh, thứ tự quét mắt chuẩn xác là gì?',
            options: [
              'Nhìn số lượng cạnh vàng trước (để biết dấu chấm/L/thanh), sau đó nhìn số lượng góc vàng',
              'Nhìn góc trước cạnh sau',
              'Xoay khối 3 vòng tìm',
              'Nhìn mặt đáy',
            ],
            correctAnswer: 0,
            explanation:
              'Nhìn cạnh xác định thế cờ Bước 1 chỉ mất 0.2s, sau đó xác định thế cờ góc ở Bước 2.',
            xpReward: 60,
          },
          {
            id: '4-5-2',
            sectionNum: 4,
            unitNum: 5,
            lessonNum: 2,
            title: 'Hiện Tượng OLL Skip',
            subtitle: 'Món quà may mắn từ lượt Scramble',
            status: 'locked',
            question: 'Hiện tượng "OLL Skip" nghĩa là gì?',
            options: [
              'Ngay khi hoàn tất F2L, toàn bộ mặt vàng tự động đã lật đúng và có thể chuyển thẳng sang bước PLL',
              'Bị bỏ qua bước giải Dấu Thập',
              'Bị phạt thời gian',
              'Khối Rubik bị lỗi',
            ],
            correctAnswer: 0,
            explanation:
              'OLL Skip là khi mặt vàng tự ngửa đúng 100% sau F2L mà không cần thực hiện thuật toán OLL nào.',
            xpReward: 60,
          },
          {
            id: '4-5-3',
            sectionNum: 4,
            unitNum: 5,
            lessonNum: 3,
            title: 'Tránh Lỗi Corner Twist Cơ Học',
            subtitle: 'Bảo quản khối Rubik tiêu chuẩn',
            status: 'locked',
            question:
              'Nếu khối Rubik có đúng duy nhất 1 viên góc bị xoay sai hướng mà không thể giải bằng bất kỳ công thức OLL nào, nguyên nhân là gì?',
            options: [
              'Viên góc đó từng bị xoay lén bằng tay (Corner Twist cơ học) do va đập và cần dùng tay vặn lại',
              'Do người giải quên công thức',
              'Do lỗi của thuật toán CFOP',
              'Do mặt vàng bị phai màu',
            ],
            correctAnswer: 0,
            explanation:
              'Về mặt toán học, 1 khối Rubik chuẩn không thể chỉ lật đơn độc 1 viên góc; đó là dấu hiệu của Corner Twist vật lý.',
            xpReward: 65,
          },
          {
            id: '4-5-4',
            sectionNum: 4,
            unitNum: 5,
            lessonNum: 4,
            title: 'Chuyển Tiếp Mượt Mà Sang PLL',
            subtitle: 'Không dừng mắt sau khi mặt vàng hoàn thành',
            status: 'locked',
            question: 'Trong những bước xoay cuối cùng của công thức OLL, mắt của bạn nên làm gì?',
            options: [
              'Quét nhanh các mặt bên để tìm cặp đèn pha (Headlights) cho bước PLL',
              'Nhắm mắt nghỉ ngơi',
              'Dừng xoay',
              'Nhìn đồng hồ',
            ],
            correctAnswer: 0,
            explanation:
              'Nhìn trước đèn pha ngay trong lúc kết thúc OLL giúp bước vào PLL ngay tức thì.',
            xpReward: 70,
          },
          {
            id: '4-5-5',
            sectionNum: 4,
            unitNum: 5,
            lessonNum: 5,
            title: 'Rương Vương Giả OLL & Cúp Phần 4',
            subtitle: 'Mở khóa chặng cuối cùng: PLL',
            status: 'chest',
            question:
              'Bước cuối cùng của phương pháp CFOP là PLL (Permutation of Last Layer) dùng để làm gì?',
            options: [
              'Hoán đổi vị trí các viên góc và cạnh ở tầng 3 về đúng màu mặt bên để giải xong toàn bộ khối',
              'Lật mặt trắng',
              'Tháo lắp các viên',
              'Xoay ngẫu nhiên',
            ],
            correctAnswer: 0,
            explanation:
              'PLL là bước vinh quang cuối cùng: sắp xếp lại các viên tầng 3 để toàn bộ 6 mặt Rubik hoàn thiện 100%!',
            xpReward: 85,
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ─── PHẦN 5: PLL - HOÁN VỊ TẦNG ĐỈNH & VỀ ĐÍCH (PERMUTATION) ──────────────
  // ═══════════════════════════════════════════════════════════════════════════
  {
    sectionNum: 5,
    phaseCode: 'PLL',
    phaseName: 'PHẦN 5: PLL VỀ ĐÍCH',
    title: 'PLL - Hoán Vị Tầng Đỉnh & Về Đích',
    desc: 'Sắp xếp lại các viên tầng cuối và kết thúc khối Rubik với T-Perm, U-Perm, H-Perm',
    accentColor: '#FF4B4B',
    bevelColor: '#D62828',
    bgColor: '#FFE4E6',
    units: [
      // ── Cửa 5.1 ──
      {
        id: 'u5-1',
        sectionNum: 5,
        unitNum: 1,
        phaseCode: 'PLL',
        phaseName: 'CỬA 1',
        title: 'Nhận Diện 2-Look PLL (Headlights & Góc)',
        desc: 'Tìm kiếm cặp đèn pha (Headlights) để hoán vị góc tầng đỉnh',
        accentColor: '#FF4B4B',
        bevelColor: '#D62828',
        bgColor: '#FFE4E6',
        guide: {
          summary:
            '2-Look PLL chia bước cuối thành 2 công đoạn: Bước 1 hoán vị 4 góc, Bước 2 hoán vị 4 cạnh.',
          keyTips: [
            'Headlights (Đèn pha): Là 2 viên góc ở cùng 1 mặt có màu trùng nhau (ví dụ: Góc Đỏ - Cạnh Xanh - Góc Đỏ).',
            'Nếu có 1 cặp đèn pha: Đặt đèn pha ở mặt Trái (L), dùng T-Perm hoặc A-Perm để đưa 4 góc về đúng.',
            'Nếu không có đèn pha nào: Dùng Y-Perm hoặc E-Perm để đổi 2 góc chéo.',
            'Nếu cả 4 mặt đều có đèn pha: 4 góc đã đúng 100%, chuyển thẳng sang hoán vị cạnh!',
          ],
          coreFormulas: [
            { name: 'Nhận diện đèn pha', formula: 'Góc cùng màu ở 1 mặt' },
            {
              name: 'Hoán vị góc chéo (Y-Perm)',
              formula: "F R U' R' U' R U R' F' (R U R' U') (R' F R F')",
            },
          ],
        },
        lessons: [
          {
            id: '5-1-1',
            sectionNum: 5,
            unitNum: 1,
            lessonNum: 1,
            title: 'Khái Niệm Đèn Pha (Headlights)',
            subtitle: 'Dấu hiệu nhận biết then chốt của PLL',
            status: 'locked',
            question: 'Trong bước nhận diện PLL, "Headlights" (đèn pha) là gì?',
            options: [
              'Hai viên góc ở cùng một mặt có màu mặt bên trùng khớp nhau',
              'Hai viên cạnh màu trắng',
              'Một đèn pin chiếu vào khối',
              'Tâm màu vàng',
            ],
            correctAnswer: 0,
            explanation:
              'Hai góc cùng màu kẹp một viên cạnh ở giữa trông giống 2 chiếc đèn pha xe hơi, giúp nhận diện thế cờ ngay lập tức.',
            xpReward: 60,
          },
          {
            id: '5-1-2',
            sectionNum: 5,
            unitNum: 1,
            lessonNum: 2,
            title: 'Xử Lý Khi Có 1 Cặp Đèn Pha',
            subtitle: 'Đặt đèn pha về mặt Trái',
            status: 'locked',
            question:
              'Khi phát hiện đúng một cặp đèn pha duy nhất ở tầng đỉnh, ta nên xoay tầng U để đặt cặp đèn pha đó nằm ở mặt nào?',
            options: ['Mặt Trái (Left)', 'Mặt Sau (Back)', 'Mặt Dưới (Down)', 'Mặt Trước (Front)'],
            correctAnswer: 0,
            explanation:
              'Đặt đèn pha bên mặt Trái (hoặc mặt Sau tùy công thức T-Perm/A-Perm) để hoán đổi 2 góc đối diện bên tay phải.',
            xpReward: 60,
          },
          {
            id: '5-1-3',
            sectionNum: 5,
            unitNum: 1,
            lessonNum: 3,
            title: 'Trường Hợp Không Có Đèn Pha Nào',
            subtitle: 'Dấu hiệu của góc đối chéo',
            status: 'locked',
            question:
              'Nếu nhìn xung quanh cả 4 mặt mà KHÔNG có bất kỳ cặp đèn pha nào, ta cần làm gì?',
            options: [
              'Thực hiện thuật toán Y-Perm để hoán đổi 2 góc đối chéo nhau',
              'Làm lại từ dấu thập trắng',
              'Chờ đợi 1 phút',
              'Chỉ cần xoay tầng U',
            ],
            correctAnswer: 0,
            explanation:
              'Không có đèn pha nghĩa là 2 góc chéo cần đổi chỗ cho nhau; Y-Perm giải quyết tình huống này chỉ trong 1 bước.',
            xpReward: 65,
          },
          {
            id: '5-1-4',
            sectionNum: 5,
            unitNum: 1,
            lessonNum: 4,
            title: 'Khi Cả 4 Mặt Đều Có Đèn Pha',
            subtitle: 'Bỏ qua Bước 1 hoán vị góc',
            status: 'locked',
            question:
              'Khi nhìn quanh cả 4 mặt đều xuất hiện các cặp đèn pha cùng màu, điều đó báo hiệu:',
            options: [
              'Cả 4 viên góc đã nằm đúng 100%, có thể chuyển thẳng sang bước hoán vị cạnh (U/H/Z Perm)',
              'Khối Rubik bị lỗi',
              'Phải làm lại T-Perm',
              'Mặt vàng bị xoay sai',
            ],
            correctAnswer: 0,
            explanation:
              '4 mặt đều có đèn pha nghĩa là cả 4 góc đã vào đúng vị trí tương đối, tiết kiệm ngay 1 công thức!',
            xpReward: 65,
          },
          {
            id: '5-1-5',
            sectionNum: 5,
            unitNum: 1,
            lessonNum: 5,
            title: 'Rương Nhận Diện PLL',
            subtitle: 'Mở rương 75 Gems & Sang Cửa 2',
            status: 'chest',
            question: 'Khác biệt căn bản giữa bước OLL và bước PLL là gì?',
            options: [
              'OLL chỉ lật mặt màu vàng lên trên; PLL giữ nguyên mặt vàng và chỉ đổi chỗ các viên cho đúng màu mặt bên',
              'OLL giải tầng đáy; PLL giải tầng đỉnh',
              'Cả hai bước giống hệt nhau',
              'PLL xoay bằng 1 tay',
            ],
            correctAnswer: 0,
            explanation: 'Orientation (OLL) = Định hướng màu; Permutation (PLL) = Hoán vị tọa độ.',
            xpReward: 80,
          },
        ],
      },
      // ── Cửa 5.2 ──
      {
        id: 'u5-2',
        sectionNum: 5,
        unitNum: 2,
        phaseCode: 'PLL',
        phaseName: 'CỬA 2',
        title: 'Hoán Vị Góc: T-Perm & Y-Perm',
        desc: 'Hai thuật toán kinh điển hoán đổi góc kề và góc chéo tầng 3',
        accentColor: '#FF4B4B',
        bevelColor: '#D62828',
        bgColor: '#FFE4E6',
        guide: {
          summary:
            'T-Perm là thuật toán nổi tiếng và được yêu thích nhất mọi thời đại trong giới Rubik nhờ sự kết hợp nhịp nhàng giữa Sexy Move và Sledgehammer.',
          keyTips: [
            "Thuật toán T-Perm: (R U R' U') (R' F R2 U') (R' U' R U) (R' F').",
            'T-Perm đổi chỗ 2 góc bên phải và 2 cạnh (trước và phải).',
            'Luyện tập T-Perm đến khi đạt tốc độ dưới 1.5 giây.',
          ],
          coreFormulas: [
            { name: 'Thuật toán T-Perm', formula: "R U R' U' R' F R2 U' R' U' R U R' F'" },
            { name: 'Thuật toán Y-Perm', formula: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
          ],
        },
        lessons: [
          {
            id: '5-2-1',
            sectionNum: 5,
            unitNum: 2,
            lessonNum: 1,
            title: 'Thuật Toán T-Perm Huyền Thoại',
            subtitle: 'Công thức được yêu thích nhất thế giới',
            status: 'locked',
            question: 'Thuật toán T-Perm bắt đầu bằng chuỗi 4 bước quay quen thuộc nào?',
            notation: "R U R' U'",
            options: ["R U R' U' (Sexy Move)", 'M2 U M2', "F R U R'", "D R D'"],
            correctAnswer: 0,
            explanation:
              "T-Perm mở đầu bằng Sexy Move (R U R' U'), tiếp theo là R' F R2 U' R' U' R U R' F'.",
            xpReward: 65,
          },
          {
            id: '5-2-2',
            sectionNum: 5,
            unitNum: 2,
            lessonNum: 2,
            title: "Fingertricks Cho Bước R2 U' Trong T-Perm",
            subtitle: 'Chuyển ngón tay nhịp nhàng',
            status: 'locked',
            question:
              "Trong đoạn giữa của T-Perm (R' F R2 U'), bước U' được thực hiện tối ưu bằng cách nào?",
            options: [
              "Dùng ngón trỏ trái gảy nhẹ U' ngay sau khi tay phải hoàn thành R2",
              'Dùng ngón cái',
              'Vặn cả khối',
              'Dừng lại đổi tay',
            ],
            correctAnswer: 0,
            explanation:
              "Tay trái hỗ trợ gảy U' giúp tay phải giữ nguyên tư thế xoay tiếp đoạn sau của T-Perm.",
            xpReward: 65,
          },
          {
            id: '5-2-3',
            sectionNum: 5,
            unitNum: 2,
            lessonNum: 3,
            title: 'Ứng Dụng Của Y-Perm',
            subtitle: 'Đổi góc chéo cực kỳ mượt mà',
            status: 'locked',
            question: 'Thuật toán Y-Perm hoán đổi 2 viên góc ở vị trí nào với nhau?',
            options: [
              'Hai viên góc nằm đối chéo nhau trên tầng 3',
              'Hai viên góc nằm cạnh nhau',
              'Hai viên góc tầng đáy',
              'Bốn viên góc cùng lúc',
            ],
            correctAnswer: 0,
            explanation:
              'Y-Perm hoán đổi viên góc trước-trái với viên góc sau-phải cùng 2 viên cạnh.',
            xpReward: 70,
          },
          {
            id: '5-2-4',
            sectionNum: 5,
            unitNum: 2,
            lessonNum: 4,
            title: 'Luyện T-Perm Dưới 1.5 Giây',
            subtitle: 'Mốc chuẩn của Speedcuber',
            status: 'locked',
            question: 'Để đạt tốc độ T-Perm dưới 1.5s, yếu tố nào quan trọng nhất?',
            options: [
              'Xoay liền mạch không dừng tay giữa các cụm động tác',
              'Dùng sức bóp thật mạnh',
              'Nới lỏng ốc Rubik hết cỡ',
              'Chỉ cần xoay nhanh bước đầu',
            ],
            correctAnswer: 0,
            explanation:
              'T-Perm gồm 14 bước; giữ nhịp 10 TPS đều đặn sẽ hoàn thành chỉ trong 1.4 giây.',
            xpReward: 70,
          },
          {
            id: '5-2-5',
            sectionNum: 5,
            unitNum: 2,
            lessonNum: 5,
            title: 'Rương Hoán Vị Góc',
            subtitle: 'Hoàn thành 4 góc của tầng đỉnh',
            status: 'chest',
            question: 'Sau khi hoàn thành bước hoán vị góc của 2-Look PLL, điều gì sẽ xảy ra?',
            options: [
              'Cả 4 mặt bên đều xuất hiện đèn pha (Headlights) ở cả 4 mặt',
              'Toàn bộ khối giải xong ngay',
              'Mặt vàng bị mất',
              'Các viên góc bị đảo màu',
            ],
            correctAnswer: 0,
            explanation:
              'Cả 4 góc đã về đúng vị trí tương đối với nhau, lúc này chỉ còn 3 hoặc 4 viên CẠNH cần hoán vị.',
            xpReward: 85,
          },
        ],
      },
      // ── Cửa 5.3 ──
      {
        id: 'u5-3',
        sectionNum: 5,
        unitNum: 3,
        phaseCode: 'PLL',
        phaseName: 'CỬA 3',
        title: 'Hoán Vị 3 Cạnh (Ua-Perm & Ub-Perm)',
        desc: 'Xoay vòng 3 viên cạnh theo chiều thuận và ngược kim đồng hồ',
        accentColor: '#FF4B4B',
        bevelColor: '#D62828',
        bgColor: '#FFE4E6',
        guide: {
          summary:
            'U-Perm xuất hiện khi 1 mặt bên đã hoàn thành 100% cùng màu, và 3 mặt còn lại mỗi mặt có đúng 1 viên cạnh cần đổi chỗ.',
          keyTips: [
            'Đặt mặt đã hoàn thành nguyên vẹn ở phía sau (Back).',
            "Ua-Perm (3 cạnh quay theo chiều kim đồng hồ): M2 U M U2 M' U M2.",
            "Ub-Perm (3 cạnh quay ngược chiều kim đồng hồ): M2 U' M U2 M' U' M2.",
            'Bước M (lớp giữa) được xoay bằng ngón nhẫn hoặc kết hợp ngón nhẫn + ngón giữa tay trái.',
          ],
          coreFormulas: [
            { name: 'Thuật toán Ua-Perm', formula: "M2 U M U2 M' U M2" },
            { name: 'Thuật toán Ub-Perm', formula: "M2 U' M U2 M' U' M2" },
          ],
        },
        lessons: [
          {
            id: '5-3-1',
            sectionNum: 5,
            unitNum: 3,
            lessonNum: 1,
            title: 'Thuật Toán Ua-Perm Với Lớp M',
            subtitle: 'Fingertricks ngón nhẫn siêu tốc',
            status: 'locked',
            question: 'Ký hiệu "M" đại diện cho bước xoay nào trong khối Rubik?',
            notation: 'M',
            options: [
              'Lớp giữa (Middle layer) nằm giữa 2 mặt L và R, xoay theo hướng mặt L',
              'Mặt Trước',
              'Mặt Đáy',
              'Xoay cả khối',
            ],
            correctAnswer: 0,
            explanation:
              'M là viết tắt của Middle layer (lớp giữa theo phương đứng), xoay bằng ngón nhẫn ở đáy khối đẩy lên.',
            xpReward: 65,
          },
          {
            id: '5-3-2',
            sectionNum: 5,
            unitNum: 3,
            lessonNum: 2,
            title: 'Phân Biệt Ua-Perm và Ub-Perm',
            subtitle: 'Chiều dịch chuyển của 3 cạnh',
            status: 'locked',
            question: 'Điểm khác biệt duy nhất giữa công thức Ua-Perm và Ub-Perm là gì?',
            options: [
              "Ua dùng bước U (thuận chiều), còn Ub dùng bước U' (ngược chiều) giữa các bước M2",
              'Một cái dùng tay trái, một cái dùng tay phải',
              'Một cái xoay mặt F',
              'Không có khác biệt nào',
            ],
            correctAnswer: 0,
            explanation:
              "Ua đẩy cạnh theo chiều kim đồng hồ dùng U; Ub đẩy ngược chiều kim đồng hồ dùng U'.",
            xpReward: 70,
          },
          {
            id: '5-3-3',
            sectionNum: 5,
            unitNum: 3,
            lessonNum: 3,
            title: 'Vị Trí Đặt Mặt Đã Hoàn Thành',
            subtitle: 'Mặt liền màu ở phía sau (Back)',
            status: 'locked',
            question:
              'Trước khi thực hiện U-Perm, mặt bên nào đã có 3 ô cùng màu (đã giải xong) nên được đặt ở đâu?',
            options: [
              'Đặt ở mặt Sau (mặt B đối diện bạn)',
              'Đặt ở mặt Trước',
              'Đặt ở mặt Đáy',
              'Đặt bên tay phải',
            ],
            correctAnswer: 0,
            explanation:
              'Đặt thanh hoàn thành ở mặt sau giúp 3 viên cạnh cần hoán vị nằm ở mặt trước, trái, phải cực kỳ thuận tay.',
            xpReward: 70,
          },
          {
            id: '5-3-4',
            sectionNum: 5,
            unitNum: 3,
            lessonNum: 4,
            title: 'Kỹ Thuật M2 Double Flick',
            subtitle: 'Ngón nhẫn + ngón giữa dưới đáy',
            status: 'locked',
            question: 'Khi xoay M2 bằng ngón tay, kỹ thuật nào được các speedcuber khuyên dùng?',
            options: [
              'Dùng ngón nhẫn gảy trước, ngón giữa gảy tiếp theo (Double Flick M2) cực nhanh',
              'Dùng cả lòng bàn tay vặn',
              'Dùng ngón trỏ đẩy từng bước',
              'Kẹp 2 tay xoay',
            ],
            correctAnswer: 0,
            explanation:
              'Kỹ thuật Double Flick (ngón nhẫn + ngón giữa) cho phép thực hiện M2 trong 0.2 giây mà không cần rời tay.',
            xpReward: 75,
          },
          {
            id: '5-3-5',
            sectionNum: 5,
            unitNum: 3,
            lessonNum: 5,
            title: 'Rương Hoán Vị 3 Cạnh',
            subtitle: 'Mở rương 85 Gems & Sang Cửa 4',
            status: 'chest',
            question: 'Thời gian thực hiện U-Perm chuẩn của các tuyển thủ WCA thường là:',
            options: ['Dưới 0.8 đến 1.0 giây', 'Khoảng 5 giây', '10 giây', '30 giây'],
            correctAnswer: 0,
            explanation:
              'Nhờ chuyển động M2 và U cực kỳ mượt mà, U-Perm là một trong những thuật toán nhanh nhất của Rubik.',
            xpReward: 90,
          },
        ],
      },
      // ── Cửa 5.4 ──
      {
        id: 'u5-4',
        sectionNum: 5,
        unitNum: 4,
        phaseCode: 'PLL',
        phaseName: 'CỬA 4',
        title: 'Hoán Vị 4 Cạnh Đối Xứng (H-Perm & Z-Perm)',
        desc: 'Hai trường hợp đối xứng tuyệt đẹp đổi 2 cặp cạnh đối diện và 2 cặp cạnh kề',
        accentColor: '#FF4B4B',
        bevelColor: '#D62828',
        bgColor: '#FFE4E6',
        guide: {
          summary:
            'Khi cả 4 viên góc đã đúng nhưng cả 4 viên cạnh đều sai vị trí, bạn sẽ gặp H-Perm (đổi 2 cặp đối diện) hoặc Z-Perm (đổi 2 cặp kề cận).',
          keyTips: [
            'H-Perm (Đổi đối diện): Cạnh Cam đổi Cam/Đỏ, Lam đổi Lam/Lục. Công thức siêu mượt: M2 U M2 U2 M2 U M2.',
            "Z-Perm (Đổi kề cận): M2 U M2 U M' U2 M2 U2 M'.",
            'Cả hai thuật toán này đều là những công thức biểu diễn tốc độ ngoạn mục nhất.',
          ],
          coreFormulas: [
            { name: 'Thuật toán H-Perm', formula: 'M2 U M2 U2 M2 U M2' },
            { name: 'Thuật toán Z-Perm', formula: "M2 U M2 U M' U2 M2 U2 M'" },
          ],
        },
        lessons: [
          {
            id: '5-4-1',
            sectionNum: 5,
            unitNum: 4,
            lessonNum: 1,
            title: 'Thuật Toán H-Perm Thần Thánh',
            subtitle: 'M2 U M2 U2 M2 U M2',
            status: 'locked',
            question: 'Thuật toán H-Perm hoán đổi các viên cạnh như thế nào?',
            notation: 'M2 U M2 U2 M2 U M2',
            options: [
              'Đổi chỗ 2 cặp cạnh nằm đối diện nhau qua tâm',
              'Đổi chỗ 2 cạnh kề nhau',
              'Đổi 3 cạnh vòng tròn',
              'Không đổi viên nào',
            ],
            correctAnswer: 0,
            explanation:
              'H-Perm đổi cạnh trước với cạnh sau, và cạnh trái với cạnh phải một cách đối xứng hoàn hảo.',
            xpReward: 70,
          },
          {
            id: '5-4-2',
            sectionNum: 5,
            unitNum: 4,
            lessonNum: 2,
            title: 'Góc Nhìn Bất Kỳ Trong H-Perm',
            subtitle: 'Không cần quan sát hướng mặt',
            status: 'locked',
            question:
              'Khi gặp dạng H-Perm, ta có thể cầm khối Rubik từ góc nhìn mặt bên nào để thực hiện công thức?',
            options: [
              'Bất kỳ mặt bên nào trong 4 mặt (F, B, L, R) đều cho kết quả hoàn tất như nhau',
              'Bắt buộc phải là mặt Đỏ',
              'Bắt buộc phải nhìn từ trên',
              'Chỉ duy nhất mặt Xanh Lam',
            ],
            correctAnswer: 0,
            explanation:
              'Vì H-Perm có tính đối xứng 4 phía hoàn hảo nên cầm ở bất kỳ mặt nào cũng giải xong tức thì.',
            xpReward: 70,
          },
          {
            id: '5-4-3',
            sectionNum: 5,
            unitNum: 4,
            lessonNum: 3,
            title: 'Thuật Toán Z-Perm Kề Nhau',
            subtitle: 'Hoán vị 2 cặp cạnh chéo kề',
            status: 'locked',
            question: 'Trong dạng Z-Perm, các cặp cạnh cần đổi nằm ở vị trí nào?',
            options: [
              'Hai cặp cạnh nằm kề nhau (ví dụ: Trước đổi Trái, Sau đổi Phải)',
              'Hai cạnh đối diện',
              'Tất cả các góc',
              'Tầng đáy',
            ],
            correctAnswer: 0,
            explanation: 'Z-Perm đổi chéo 2 cặp cạnh kề nhau theo hình chữ Z.',
            xpReward: 75,
          },
          {
            id: '5-4-4',
            sectionNum: 5,
            unitNum: 4,
            lessonNum: 4,
            title: 'Nhịp Điệu Xoay H-Perm Trong 0.8 Giây',
            subtitle: 'M2 U M2 U2 M2 U M2 nhịp nhàng',
            status: 'locked',
            question: 'Nhịp điệu xoay H-Perm chuẩn xác nhất là:',
            options: [
              'M2 - U - M2 - U2 - M2 - U - M2 thành một dòng chảy liên tục',
              'Xoay từng bước nghỉ 1 giây',
              'Dùng 1 ngón tay duy nhất',
              'Xoay giật cục',
            ],
            correctAnswer: 0,
            explanation:
              'Sự kết hợp giữa Double Flick M2 và U tạo nên âm thanh gõ khối giòn giã đặc trưng của speedcubing.',
            xpReward: 75,
          },
          {
            id: '5-4-5',
            sectionNum: 5,
            unitNum: 4,
            lessonNum: 5,
            title: 'Rương Hoán Vị 4 Cạnh',
            subtitle: 'Mở rương 90 Gems & Tiến vào Cửa Cuối',
            status: 'chest',
            question:
              'Sau khi thực hiện xong H-Perm hoặc Z-Perm, khối Rubik còn lại bước nào nữa không?',
            options: [
              'Chỉ còn bước AUF (xoay nhẹ tầng U) để đưa khối về trạng thái giải xong 100%',
              'Phải làm lại OLL',
              'Phải giải lại F2L',
              'Không còn bước nào',
            ],
            correctAnswer: 0,
            explanation:
              'Sau H/Z Perm, toàn bộ các viên đã khớp màu, chỉ cần 1 bước AUF là hoàn tất toàn bộ khối Rubik.',
            xpReward: 95,
          },
        ],
      },
      // ── Cửa 5.5 ──
      {
        id: 'u5-5',
        sectionNum: 5,
        unitNum: 5,
        phaseCode: 'PLL',
        phaseName: 'CỬA 5',
        title: 'Kỹ Thuật AUF & Cúp Vô Địch CFOP',
        desc: 'Khái niệm AUF, hoàn thành bài giải và tốt nghiệp trở thành Speedcuber thực thụ!',
        accentColor: '#FF4B4B',
        bevelColor: '#D62828',
        bgColor: '#FFE4E6',
        guide: {
          summary:
            'Chúc mừng bạn đã đến đỉnh vinh quang của khóa học! AUF (Adjust U Face) là động tác xoay cuối cùng để căn chỉnh tầng U khớp 100% với 2 tầng đáy.',
          keyTips: [
            "AUF chỉ có 4 khả năng: U, U', U2 hoặc không cần xoay (None).",
            'Dự đoán trước AUF ngay trong khi tay đang thực hiện những bước cuối của PLL.',
            'Dừng timer bằng cả 2 bàn tay úp xuống bàn thi đấu theo đúng chuẩn WCA.',
          ],
          coreFormulas: [
            { name: 'Kỹ thuật AUF', formula: "U / U' / U2 / Bỏ qua" },
            { name: 'Full CFOP Kết Nối', formula: 'CROSS ➔ F2L ➔ OLL ➔ PLL' },
          ],
        },
        lessons: [
          {
            id: '5-5-1',
            sectionNum: 5,
            unitNum: 5,
            lessonNum: 1,
            title: 'Khái Niệm AUF (Adjust U Face)',
            subtitle: 'Bước xoay chạm đích vinh quang',
            status: 'locked',
            question: 'Khái niệm AUF (Adjust U Face) trong bước kết thúc PLL có ý nghĩa là gì?',
            options: [
              "Một bước xoay cuối cùng của tầng U (U, U', U2 hoặc bỏ qua) để căn chỉnh toàn bộ khối về trạng thái giải xong",
              'Tự động dừng đồng hồ bấm giờ',
              'Đổi màu của các viên nhựa',
              'Khởi động lại bài học từ Unit 1',
            ],
            correctAnswer: 0,
            explanation:
              'AUF (Adjust Upper Face) là bước cuối cùng sau khi hoàn tất thuật toán PLL để đưa tầng 3 về khớp 100% với 2 tầng đáy.',
            xpReward: 80,
          },
          {
            id: '5-5-2',
            sectionNum: 5,
            unitNum: 5,
            lessonNum: 2,
            title: 'Dự Đoán AUF Trước Khi Hoàn Thành',
            subtitle: 'Không mất thêm 0.2s chần chừ',
            status: 'locked',
            question: 'Làm thế nào để thực hiện AUF ngay lập tức mà không cần dừng lại nhìn?',
            options: [
              'Nhìn màu của một viên góc ở bước trước và biết trước nó sẽ rơi về mặt nào sau công thức',
              'Đoán bừa',
              'Xoay tầng U liên tục cho đến khi khớp',
              'Không cần dự đoán',
            ],
            correctAnswer: 0,
            explanation:
              'Theo dõi 1 viên góc trong PLL cho phép tay gảy AUF nối tiếp mượt mà ngay bước quay cuối.',
            xpReward: 85,
          },
          {
            id: '5-5-3',
            sectionNum: 5,
            unitNum: 5,
            lessonNum: 3,
            title: 'Quy Tắc Dừng Timer Chuẩn WCA',
            subtitle: 'Thao tác đúng luật thi đấu quốc tế',
            status: 'locked',
            question:
              'Khi giải xong khối Rubik trong thi đấu chính thức, cách dừng Stackmat Timer hợp lệ là gì?',
            options: [
              'Thả khối Rubik xuống bàn và dùng cả 2 lòng bàn tay úp lên 2 tấm cảm ứng của timer',
              'Dùng khối Rubik đập vào timer',
              'Dùng 1 ngón tay bấm',
              'Dùng cùi chỏ chạm vào',
            ],
            correctAnswer: 0,
            explanation:
              'Luật WCA quy định tay không được chạm vào khối khi bấm dừng timer và phải dùng cả 2 lòng bàn tay.',
            xpReward: 85,
          },
          {
            id: '5-5-4',
            sectionNum: 5,
            unitNum: 5,
            lessonNum: 4,
            title: 'Tổng Kết 4 Bước Phương Pháp CFOP',
            subtitle: 'Bức tranh toàn cảnh của Speedcubing',
            status: 'locked',
            question:
              'Tên viết tắt của phương pháp giải nhanh phổ biến nhất thế giới CFOP là viết tắt của 4 từ nào?',
            options: [
              'Cross - F2L - OLL - PLL',
              'Cube - Fast - Open - Learn',
              'Center - First - Out - Last',
              'Corner - Face - Order - Plan',
            ],
            correctAnswer: 0,
            explanation:
              'CFOP (còn gọi là phương pháp Fridrich) gồm 4 giai đoạn: Cross (Dấu thập), F2L (2 tầng đầu), OLL (Lật mặt vàng), PLL (Hoán vị mặt vàng).',
            xpReward: 90,
          },
          {
            id: '5-5-5',
            sectionNum: 5,
            unitNum: 5,
            lessonNum: 5,
            title: 'Cúp Vô Địch CFOP Grand Master',
            subtitle: 'Tốt nghiệp toàn diện khóa học Rubik',
            status: 'chest',
            question:
              'Khi bạn đã nắm vững cả 5 phần và 25 cửa của khóa học, mục tiêu tốc độ giải Rubik tiếp theo trong tầm tay là gì?',
            options: [
              'Chinh phục mốc Sub-30 và tiến tới Sub-20 (dưới 20 giây)',
              'Chỉ cần giải xong dưới 10 phút',
              'Không cần luyện tập thêm',
              'Chỉ giải 1 mặt',
            ],
            correctAnswer: 0,
            explanation:
              'Với CFOP thành thạo, bất kỳ ai cũng có thể phá vỡ mốc 30 giây và tự tin thi đấu tại các giải WCA chính thức!',
            xpReward: 150,
          },
        ],
      },
    ],
  },
];

// ─── Legacy Flattened Units List for Backward Compatibility ──────────
export const CFOP_CURRICULUM: CFOPUnit[] = CFOP_SECTIONS.flatMap((sec) => sec.units);

// ─── Helper to find any lesson by ID across all 5 sections & 25 units ───
export function getCFOPLessonById(lessonId: string): CFOPLesson | undefined {
  if (!lessonId) return undefined;

  // Direct match in any section & unit
  for (const section of CFOP_SECTIONS) {
    for (const unit of section.units) {
      const match = unit.lessons.find((l) => l.id === lessonId);
      if (match) return match;
    }
  }

  // Support legacy format e.g. '1-1', '2-3', '5-1'
  const legacyMatch = CFOP_CURRICULUM.flatMap((u) => u.lessons).find((l) => {
    return l.id === lessonId || l.id.replace(/-/g, '') === lessonId.replace(/-/g, '');
  });
  if (legacyMatch) return legacyMatch;

  // Try parsing section-unit or section-unit-lesson
  const parts = lessonId.split('-');
  if (parts.length === 2) {
    const sNum = Number.parseInt(parts[0] ?? '', 10);
    const uNum = Number.parseInt(parts[1] ?? '', 10);
    const targetSection = CFOP_SECTIONS.find((s) => s.sectionNum === sNum);
    if (targetSection) {
      const targetUnit =
        targetSection.units.find((u) => u.unitNum === uNum) || targetSection.units[0];
      if (targetUnit && targetUnit.lessons.length > 0) {
        return targetUnit.lessons[0];
      }
    }
  } else if (parts.length === 3) {
    const sNum = Number.parseInt(parts[0] ?? '', 10);
    const uNum = Number.parseInt(parts[1] ?? '', 10);
    const lNum = Number.parseInt(parts[2] ?? '', 10);
    const targetSection = CFOP_SECTIONS.find((s) => s.sectionNum === sNum);
    if (targetSection) {
      const targetUnit = targetSection.units.find((u) => u.unitNum === uNum);
      if (targetUnit) {
        const targetLesson = targetUnit.lessons.find((l) => l.lessonNum === lNum);
        if (targetLesson) return targetLesson;
      }
    }
  }

  return undefined;
}
