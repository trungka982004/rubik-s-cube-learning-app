import { ProfileView } from '@/components/features/profile/ProfileView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hồ Sơ Cuber & Bạn Bè • CubiLingo',
  description:
    'Quản lý hồ sơ Speedcuber, mã WCA, huy hiệu thành tích, nhiệm vụ hàng ngày và danh sách bạn bè.',
};

export default function ProfilePage() {
  return <ProfileView />;
}
