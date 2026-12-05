import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function LearnPage() {
  return (
    <RoutePlaceholder
      phase="Phase 4 • Đang triển khai"
      title="Lộ Trình Học Rubik CFOP (5 Phần • 125 Bài)"
      description="Bản đồ học tập zic-zac chuẩn Duolingo gồm 5 Phần (Cross, F2L, F2L Nâng Cao, OLL, PLL), 25 Cửa và rương kho báu sau mỗi cửa."
      mascot="owl"
      accent="green"
      highlights={[
        'Đường cong SVG 3D zic-zac & nút Quest nổi',
        '125 bài học đồng bộ khối 3D & Rương thưởng',
        'Sổ hướng dẫn từng Cửa (Unit Guide) & công thức',
        'Đồng bộ tiến độ mở khóa từ PostgreSQL API',
      ]}
    />
  );
}
