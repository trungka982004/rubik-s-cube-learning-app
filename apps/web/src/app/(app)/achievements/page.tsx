import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function AchievementsPage() {
  return (
    <RoutePlaceholder
      phase="Phase 5 • Sắp ra mắt"
      title="Tủ Cúp & Thành Tích CubiLingo"
      description="Tổng hợp toàn bộ danh hiệu speedcubing đã mở khóa và tiến độ chinh phục các cột mốc mới."
      mascot="super"
      accent="gold"
      highlights={[
        'Tự động mở khóa theo sự kiện học tập & bấm giờ',
        'Thanh tiến độ chi tiết từng huy hiệu',
        'Tổng điểm Trophy XP & huy hiệu nổi bật',
        'Đồng bộ trực tiếp với GamificationModule API',
      ]}
    />
  );
}
