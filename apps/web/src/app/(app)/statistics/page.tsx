import { RoutePlaceholder } from '@/components/cubilingo/RoutePlaceholder';

export default function StatisticsPage() {
  return (
    <RoutePlaceholder
      phase="Phase 5 • Sắp ra mắt"
      title="Phân Tích Tốc Độ & Huấn Luyện Viên AI"
      description="Biểu đồ phân phối thời gian giải, tiến độ Ao5/Ao12 theo thời gian, phân tích 4 giai đoạn CFOP và cột mốc Sub-60s đến Sub-10s."
      mascot="lilyPhone"
      accent="purple"
      highlights={[
        'Biểu đồ Recharts phân phối thời gian từ dữ liệu thật',
        'Phân rã chi tiết Cross / F2L / OLL / PLL',
        'Gợi ý cải thiện điểm nghẽn từ AI Coach',
        'Theo dõi cột mốc Sub-60s, Sub-30s, Sub-20s, Sub-10s',
      ]}
    />
  );
}
