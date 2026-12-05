import { StatisticsView } from '@/components/features/statistics/StatisticsView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thống Kê & AI Coach • CubiLingo',
  description:
    'Phân tích tốc độ giải Rubik WCA, biểu đồ phân phối thời gian, CFOP 4 giai đoạn và lời khuyên AI Coach.',
};

export default function StatisticsPage() {
  return <StatisticsView />;
}
