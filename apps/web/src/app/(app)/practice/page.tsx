import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function PracticePage() {
  return (
    <RoutePlaceholder
      phase="Phase 4 • Đang triển khai"
      title="Algorithm Gym — Phòng Luyện Thuật Toán"
      description="Thư viện Flashcard 18 thuật toán F2L, OLL, PLL cốt lõi giúp rèn phản xạ cơ bắp, đo kỷ lục ngón tay và theo dõi tiến độ thuộc bài."
      mascot="cuber"
      accent="orange"
      highlights={[
        'Lọc theo nhóm F2L / OLL / PLL & trạng thái thuộc',
        'Thẻ lật Flashcard nhóm theo cụm Finger-tricks',
        'Đồng hồ Drill Timer đo PB riêng từng công thức',
        'Lưu tiến độ thuộc bài & cộng XP tự động',
      ]}
    />
  );
}
