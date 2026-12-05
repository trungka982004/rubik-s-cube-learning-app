import { LeaderboardView } from '@/components/features/leaderboard/LeaderboardView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Giải Đấu & Cửa Hàng Đá Quý • CubiLingo',
  description:
    'Thi đua bảng xếp hạng 5 hạng đấu hàng tuần và đổi Đá Quý lấy vật phẩm hỗ trợ Speedcubing.',
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
