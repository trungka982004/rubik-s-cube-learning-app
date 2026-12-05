import { TrophyCabinetView } from '@/components/features/achievements/TrophyCabinetView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tủ Cúp & Thành Tích • CubiLingo',
  description: 'Theo dõi tiến độ mở khóa toàn bộ huy hiệu Speedcubing và nhận thưởng KN & Đá Quý.',
};

export default function AchievementsPage() {
  return <TrophyCabinetView />;
}
