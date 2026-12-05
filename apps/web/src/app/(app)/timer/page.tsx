import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function TimerPage() {
  return (
    <RoutePlaceholder
      phase="Phase 4 • Đang triển khai"
      title="Đồng Hồ Bấm Giờ Speedcubing WCA"
      description="Phòng bấm giờ chuẩn thi đấu WCA cho 2x2, 3x3, 4x4, 5x5 với độ chính xác mili-giây, quan sát 15s và đồng bộ đám mây ngoại tuyến."
      mascot="super"
      accent="blue"
      highlights={[
        'Scramble chuẩn WCA 2x2–5x5 từ @cubilingo/shared',
        'Độ chính xác performance.now() + requestAnimationFrame',
        'Tính trực tiếp PB, Mean, Ao5, Ao12, +2 & DNF',
        'Lưu offline ngay lập tức + tự động batch sync lên API',
      ]}
    />
  );
}
