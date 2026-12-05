import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function ExplorePage() {
  return (
    <RoutePlaceholder
      phase="Phase 4 • Đang triển khai"
      title="Sổ Tay Ký Hiệu WCA & Fingertricks"
      description="Tra cứu quy ước 6 mặt chuẩn quốc tế U/D/L/R/F/B, chiều xoay Prime/Double, xoay tầng giữa M/E/S và 5 bộ Trigger kinh điển."
      mascot="lily"
      accent="blue"
      highlights={[
        'Bảng chọn 6 mặt trực quan kèm khối 3D mô phỏng',
        'Chạy mô phỏng trực tiếp Sexy Move, Sune, T-Perm',
        'Hướng dẫn xoay cả khối (x, y, z) & tầng giữa',
        'Quy tắc màu đối xứng chuẩn WCA',
      ]}
    />
  );
}
