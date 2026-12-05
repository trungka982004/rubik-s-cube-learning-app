import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function LeaderboardPage() {
  return (
    <RoutePlaceholder
      phase="Phase 5 • Sắp ra mắt"
      title="Giải Đấu Tuần & Cửa Hàng Đá Quý"
      description="Thi đua bảng xếp hạng 5 hạng đấu (Đồng → Kim Cương) hàng tuần và dùng Gems mua Đóng Băng Chuỗi, X2 KN, Hồi Tim và Skin Cyberpunk."
      mascot="chest"
      accent="gold"
      highlights={[
        'Khu vực Thăng hạng Top 10 & Nguy hiểm xuống hạng',
        'Cửa hàng Gems: Streak Freeze, 2x XP, 5 Tim, Skin 3D',
        'Cập nhật xếp hạng thời gian thực từ NestJS API',
        'Phần thưởng rương đá quý cho Top 3 mỗi tuần',
      ]}
    />
  );
}
