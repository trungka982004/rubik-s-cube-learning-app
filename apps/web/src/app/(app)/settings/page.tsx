'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/useUIStore';
import type { CubeColorScheme, DailyGoalMinutes } from '@cubilingo/shared';
import { Bell, Bluetooth, LogOut, Palette, Sliders, Timer, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const GOAL_CHOICES: readonly DailyGoalMinutes[] = [5, 10, 15, 30];
const SKIN_CHOICES: readonly { id: CubeColorScheme; label: string }[] = [
  { id: 'standard', label: 'WCA Chuẩn' },
  { id: 'cyberpunk', label: 'Cyberpunk Neon' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'carbon', label: 'Carbon Pro' },
];

export default function SettingsPage() {
  const { user, isAuthenticated, logout, updateSettings } = useAuth();
  const {
    soundEnabled,
    useInspection,
    inspectionVoiceAlerts,
    activeCubeSkin,
    setSoundEnabled,
    setUseInspection,
    setInspectionVoiceAlerts,
    setActiveCubeSkin,
  } = useUIStore();

  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<DailyGoalMinutes>(10);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [bluetoothConnecting, setBluetoothConnecting] = useState(false);

  const syncServerSettings = (patch: Parameters<typeof updateSettings.mutate>[0]) => {
    if (isAuthenticated) {
      updateSettings.mutate(patch);
    }
  };

  const handleConnectSmartCube = async () => {
    audioService.playSound('click');
    const nav = navigator as Navigator & { bluetooth?: { requestDevice: unknown } };
    if (typeof navigator === 'undefined' || !nav.bluetooth) {
      toast.info(
        'Trình duyệt hiện tại chưa hỗ trợ Web Bluetooth API. Hãy dùng Chrome hoặc Edge trên máy tính để ghép nối GAN / MoYu Smart Cube.'
      );
      return;
    }

    setBluetoothConnecting(true);
    setTimeout(() => {
      setBluetoothConnecting(false);
      toast.info(
        'Tính năng ghép nối Smart Cube Bluetooth (GAN / MoYu / Giiker) sẽ được kích hoạt ở bản cập nhật phần cứng sắp tới!'
      );
    }, 650);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl border-2 border-duo-blue/40 bg-duo-blue/15 text-duo-blue">
          <Sliders className="size-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-black text-white sm:text-3xl">
            Cài Đặt &amp; Phần Cứng
          </h1>
          <p className="text-sm font-semibold text-duo-text-muted">
            Tùy chỉnh âm thanh, đồng hồ WCA, giao diện khối 3D và kết nối Smart Cube.
          </p>
        </div>
      </div>

      {/* Audio & Timer Preferences */}
      <TactileCard accentTop="blue" className="flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <Timer className="size-5 text-duo-blue" />
          <h2 className="font-display text-lg font-extrabold text-white">
            Âm Thanh &amp; Đồng Hồ Bấm Giờ WCA
          </h2>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-duo-border pt-4">
          <div className="flex items-start gap-3">
            {soundEnabled ? (
              <Volume2 className="mt-0.5 size-5 shrink-0 text-duo-green" />
            ) : (
              <VolumeX className="mt-0.5 size-5 shrink-0 text-duo-text-muted" />
            )}
            <div>
              <p className="font-display text-sm font-extrabold text-white">
                Hiệu ứng âm thanh SFX
              </p>
              <p className="text-xs font-semibold text-duo-text-muted">
                Âm thanh nút bấm, tiếng xoay khối 3D và chuông hoàn thành bài học.
              </p>
            </div>
          </div>
          <Switch
            checked={soundEnabled}
            onCheckedChange={(checked) => {
              setSoundEnabled(checked);
              if (checked) audioService.playSound('success');
              syncServerSettings({ soundEnabled: checked });
            }}
            aria-label="Bật tắt hiệu ứng âm thanh"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-duo-border pt-4">
          <div>
            <p className="font-display text-sm font-extrabold text-white">
              Quan sát 15 giây chuẩn WCA (Inspection)
            </p>
            <p className="text-xs font-semibold text-duo-text-muted">
              Đếm ngược 15 giây trước khi bấm giờ giải (tự động +2 sau 15s và DNF sau 17s).
            </p>
          </div>
          <Switch
            checked={useInspection}
            onCheckedChange={(checked) => {
              setUseInspection(checked);
              audioService.playSound('click');
              syncServerSettings({ useInspection: checked });
            }}
            aria-label="Bật tắt quan sát 15 giây"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-duo-border pt-4">
          <div>
            <p className="font-display text-sm font-extrabold text-white">
              Cảnh báo mốc 8 giây &amp; 12 giây
            </p>
            <p className="text-xs font-semibold text-duo-text-muted">
              Phát tín hiệu âm thanh cảnh báo trong thời gian quan sát khối.
            </p>
          </div>
          <Switch
            checked={inspectionVoiceAlerts}
            onCheckedChange={(checked) => {
              setInspectionVoiceAlerts(checked);
              audioService.playSound('click');
              syncServerSettings({ inspectionVoiceAlerts: checked });
            }}
            aria-label="Cảnh báo 8s và 12s"
          />
        </div>
      </TactileCard>

      {/* Daily Goal & Cube Skin */}
      <TactileCard accentTop="green" className="flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <Palette className="size-5 text-duo-green" />
          <h2 className="font-display text-lg font-extrabold text-white">
            Mục Tiêu Ngày &amp; Giao Diện Khối 3D
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-duo-border pt-4">
          <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
            Mục tiêu luyện tập mỗi ngày
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {GOAL_CHOICES.map((mins) => {
              const active = dailyGoalMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    audioService.playSound('click');
                    setDailyGoalMinutes(mins);
                    syncServerSettings({ dailyGoalMinutes: mins });
                  }}
                  className={cn(
                    'cursor-pointer rounded-2xl border-2 px-3 py-2.5 font-display text-sm font-extrabold transition-all',
                    active
                      ? 'border-duo-green bg-duo-green/15 text-duo-green shadow-[0_3px_0_#46a302]'
                      : 'border-duo-card-light-border bg-duo-bg/70 text-duo-text-muted hover:text-white'
                  )}
                >
                  {mins} phút
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-duo-border pt-4">
          <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
            Skin khối Rubik 3D
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SKIN_CHOICES.map((skin) => {
              const active = activeCubeSkin === skin.id;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => {
                    audioService.playSound('click');
                    setActiveCubeSkin(skin.id);
                    syncServerSettings({ activeCubeSkin: skin.id });
                  }}
                  className={cn(
                    'cursor-pointer rounded-2xl border-2 px-3 py-2.5 font-display text-xs font-extrabold transition-all',
                    active
                      ? 'border-duo-purple bg-duo-purple/15 text-duo-purple-light shadow-[0_3px_0_#7e22ce]'
                      : 'border-duo-card-light-border bg-duo-bg/70 text-duo-text-muted hover:text-white'
                  )}
                >
                  {skin.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-duo-border pt-4">
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 size-5 shrink-0 text-duo-gold" />
            <div>
              <p className="font-display text-sm font-extrabold text-white">
                Nhắc nhở giữ chuỗi Streak
              </p>
              <p className="text-xs font-semibold text-duo-text-muted">
                Nhận thông báo luyện tập hàng ngày để không mất chuỗi kỷ lục.
              </p>
            </div>
          </div>
          <Switch
            checked={notificationsEnabled}
            onCheckedChange={(checked) => {
              setNotificationsEnabled(checked);
              audioService.playSound('click');
              syncServerSettings({ notificationsEnabled: checked });
            }}
            aria-label="Nhắc nhở hàng ngày"
          />
        </div>
      </TactileCard>

      {/* Smart Cube Bluetooth Hardware Stub */}
      <TactileCard accentTop="purple" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bluetooth className="size-5 text-duo-purple-light" />
            <h2 className="font-display text-lg font-extrabold text-white">
              Smart Cube Bluetooth (Web Bluetooth)
            </h2>
          </div>
          <span className="rounded-lg border border-duo-purple/40 bg-duo-purple/15 px-2.5 py-0.5 font-display text-[10px] font-black tracking-wider text-duo-purple-light uppercase">
            BETA
          </span>
        </div>

        <p className="text-sm font-semibold text-duo-text-muted">
          Ghép nối khối thông minh GAN, MoYu hoặc Giiker qua Web Bluetooth để phản chiếu từng bước
          xoay 1:1 lên khối Rubik 3D theo thời gian thực.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-duo-card-light-border bg-duo-bg/70 p-4">
          <div>
            <p className="font-display text-sm font-extrabold text-white">Chưa kết nối thiết bị</p>
            <p className="text-xs font-semibold text-duo-text-muted">
              Hỗ trợ Chrome / Edge desktop • Giao thức BLE GATT
            </p>
          </div>
          <TactileButton
            variant="purple"
            size="sm"
            onClick={handleConnectSmartCube}
            disabled={bluetoothConnecting}
          >
            <Bluetooth className="size-4" />
            {bluetoothConnecting ? 'Đang quét BLE...' : 'Quét Smart Cube'}
          </TactileButton>
        </div>
      </TactileCard>

      {/* Account Actions */}
      <TactileCard className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">Tài khoản</h2>
            <p className="text-xs font-semibold text-duo-text-muted">
              {user
                ? `Đang đăng nhập với ${user.username} (${user.email})`
                : 'Bạn đang ở chế độ Khách — đăng nhập để đồng bộ tiến độ đám mây.'}
            </p>
          </div>

          {isAuthenticated && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <TactileButton variant="red" size="sm">
                  <LogOut className="size-4" />
                  Đăng xuất
                </TactileButton>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xác nhận đăng xuất?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tiến độ CFOP và lịch sử giải WCA đã đồng bộ vẫn được lưu an toàn trên tài khoản
                    của bạn.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
                  <AlertDialogAction onClick={() => logout.mutate()}>Đăng xuất</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </TactileCard>
    </div>
  );
}
