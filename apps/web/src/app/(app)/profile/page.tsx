import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function ProfilePage() {
  return (
    <RoutePlaceholder
      phase="Phase 5 • Sắp ra mắt"
      title="Hồ Sơ Speedcuber & Bạn Bè"
      description="Trang cá nhân lưu mã WCA ID, tổng KN, chuỗi kỷ lục, danh sách bạn bè Speedcuber và tủ huy hiệu đã chinh phục."
      mascot="lilyStand"
      accent="green"
      highlights={[
        'Chỉnh sửa hồ sơ & mã WCA ID (React Hook Form + Zod)',
        '4 thẻ thống kê nổi bật: KN, Streak, Hạng đấu, Bài học',
        'Tủ huy hiệu tiến độ & liên kết Thành tích',
        'Nhiệm vụ bạn bè & kết nối Speedcuber',
      ]}
    />
  );
}
