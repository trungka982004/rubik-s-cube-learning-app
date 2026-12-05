'use client';

import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/useUIStore';
import type { CubeColorScheme, DailyGoalMinutes, ExperienceLevel } from '@cubilingo/shared';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Loader2,
  Rocket,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

const EXPERIENCE_OPTIONS: readonly {
  id: ExperienceLevel;
  title: string;
  desc: string;
  badge: string;
}[] = [
  {
    id: 'never_solved',
    title: 'Người mới hoàn toàn',
    desc: 'Chưa từng giải hoàn chỉnh khối Rubik 3x3 bao giờ.',
    badge: 'MỚI BẮT ĐẦU',
  },
  {
    id: 'beginner',
    title: 'Biết xoay cơ bản',
    desc: 'Biết giải theo tầng (Layer-by-Layer), trên 1 phút.',
    badge: 'CƠ BẢN',
  },
  {
    id: 'intermediate',
    title: 'Đang chuyển sang CFOP',
    desc: 'Giải được 30–60 giây, muốn học F2L, 2-Look OLL/PLL.',
    badge: 'TRUNG CẤP',
  },
  {
    id: 'speedcuber',
    title: 'Speedcuber Sub-25',
    desc: 'Luyện Lookahead, Full OLL/PLL và bấm giờ WCA chuyên sâu.',
    badge: 'TỐC ĐỘ',
  },
];

const DAILY_GOAL_OPTIONS: readonly {
  minutes: DailyGoalMinutes;
  title: string;
  desc: string;
  xpLabel: string;
}[] = [
  { minutes: 5, title: 'Nhẹ nhàng', desc: '5 phút / ngày', xpLabel: '25 KN' },
  { minutes: 10, title: 'Đều đặn', desc: '10 phút / ngày', xpLabel: '50 KN' },
  { minutes: 15, title: 'Nghiêm túc', desc: '15 phút / ngày', xpLabel: '100 KN' },
  { minutes: 30, title: 'Chuyên sâu', desc: '30 phút / ngày', xpLabel: '200 KN' },
];

const SKIN_OPTIONS: readonly {
  id: CubeColorScheme;
  name: string;
  swatches: readonly string[];
}[] = [
  { id: 'standard', name: 'WCA Chuẩn', swatches: ['#ffffff', '#facc15', '#16a34a', '#dc2626'] },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    swatches: ['#38bdf8', '#a855f7', '#58cc02', '#ff4b4b'],
  },
  { id: 'pastel', name: 'Pastel Êm Mắt', swatches: ['#f8fafc', '#fde68a', '#86efac', '#fca5a5'] },
  { id: 'carbon', name: 'Carbon Pro', swatches: ['#0f172a', '#ffc800', '#1cb0f6', '#ff9600'] },
];

export default function OnboardingPage() {
  const { completeOnboarding } = useAuth();
  const { setActiveCubeSkin } = useUIStore();

  const [step, setStep] = useState(0);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | null>(null);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<DailyGoalMinutes | null>(10);
  const [cubeTheme, setCubeTheme] = useState<CubeColorScheme>('standard');

  const isNextDisabled = (step === 1 && !experienceLevel) || (step === 2 && !dailyGoalMinutes);

  const handleNext = () => {
    if (step < 3) {
      setStep((s) => s + 1);
      return;
    }

    if (!experienceLevel || !dailyGoalMinutes) return;

    setActiveCubeSkin(cubeTheme);
    completeOnboarding.mutate({
      experienceLevel,
      dailyGoalMinutes,
      cubeTheme,
      notificationsEnabled: true,
    });
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      {/* Progress bar + step counter */}
      <div className="flex items-center gap-3">
        {step > 0 && (
          <TactileButton
            variant="neutral"
            size="icon"
            aria-label="Quay lại bước trước"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="size-4" />
          </TactileButton>
        )}
        <ProgressCandyBar
          value={step + 1}
          max={4}
          color="green"
          size="lg"
          label="Tiến độ khởi tạo CubiLingo"
          className="flex-1"
        />
        <span className="font-display text-xs font-extrabold text-duo-text-muted tabular-nums">
          {step + 1}/4
        </span>
      </div>

      {/* Step Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2 }}
        >
          <TactileCard accentTop={step === 3 ? 'gold' : 'green'} className="p-6 sm:p-8">
            {step === 0 && (
              <div className="flex flex-col items-center text-center">
                <MascotAvatar variant="owl" size={116} priority className="mb-4" />
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-duo-green/40 bg-duo-green/15 px-3 py-1 font-display text-xs font-extrabold text-duo-green">
                  <Sparkles className="size-3.5" />
                  CHÀO MỪNG ĐẾN CUBILINGO
                </span>
                <h1 className="font-display text-2xl font-black text-white sm:text-3xl">
                  Chinh phục khối Rubik 3D chỉ trong vài phút mỗi ngày!
                </h1>
                <p className="mt-3 max-w-md text-sm font-semibold leading-relaxed text-duo-text-muted">
                  Hãy trả lời 2 câu hỏi nhanh để Cubi cá nhân hóa lộ trình CFOP 125 bài học và phòng
                  bấm giờ WCA phù hợp nhất cho bạn.
                </p>
              </div>
            )}

            {step === 1 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-duo-blue/15 text-duo-blue">
                    <Rocket className="size-5" />
                  </div>
                  <div>
                    <h1 className="font-display text-xl font-black text-white">
                      Trình độ Rubik hiện tại của bạn?
                    </h1>
                    <p className="text-xs font-semibold text-duo-text-muted">
                      Chúng tôi sẽ gợi ý cửa học khởi đầu chuẩn nhất.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {EXPERIENCE_OPTIONS.map((opt) => {
                    const selected = experienceLevel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          audioService.playSound('click');
                          setExperienceLevel(opt.id);
                        }}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-duo-blue',
                          selected
                            ? 'border-duo-green bg-duo-green/12 shadow-[0_4px_0_#46a302]'
                            : 'border-duo-card-light-border bg-duo-card-light/60 shadow-[0_4px_0_#141b20] hover:border-duo-blue/50'
                        )}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-extrabold text-white sm:text-base">
                              {opt.title}
                            </span>
                            <span
                              className={cn(
                                'rounded-md px-1.5 py-0.5 font-display text-[10px] font-black',
                                selected
                                  ? 'bg-duo-green/25 text-duo-green'
                                  : 'bg-white/6 text-duo-text-muted'
                              )}
                            >
                              {opt.badge}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-semibold text-duo-text-muted">
                            {opt.desc}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                            selected
                              ? 'border-duo-green bg-duo-green text-white'
                              : 'border-duo-card-light-border'
                          )}
                        >
                          {selected && <Check className="size-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-duo-orange/15 text-duo-orange">
                    <Target className="size-5" />
                  </div>
                  <div>
                    <h1 className="font-display text-xl font-black text-white">
                      Mục tiêu luyện tập mỗi ngày
                    </h1>
                    <p className="text-xs font-semibold text-duo-text-muted">
                      Duy trì đều đặn là bí quyết đạt Sub-20 nhanh nhất!
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {DAILY_GOAL_OPTIONS.map((opt) => {
                    const selected = dailyGoalMinutes === opt.minutes;
                    return (
                      <button
                        key={opt.minutes}
                        type="button"
                        onClick={() => {
                          audioService.playSound('click');
                          setDailyGoalMinutes(opt.minutes);
                        }}
                        className={cn(
                          'flex cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-duo-blue',
                          selected
                            ? 'border-duo-orange bg-duo-orange/12 shadow-[0_4px_0_#cc7800]'
                            : 'border-duo-card-light-border bg-duo-card-light/60 shadow-[0_4px_0_#141b20] hover:border-duo-orange/50'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-base font-extrabold text-white">
                            {opt.title}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-duo-gold/15 px-2 py-0.5 font-display text-[11px] font-black text-duo-gold">
                            <Zap className="size-3 fill-current" />
                            {opt.xpLabel}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-duo-text-muted">
                          <Flame className="size-3.5 text-duo-orange" />
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Cube Skin Theme */}
                <div className="mt-2 border-t-2 border-duo-border pt-4">
                  <p className="mb-2.5 font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                    Chọn phong cách khối Rubik 3D
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SKIN_OPTIONS.map((skin) => {
                      const selected = cubeTheme === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => {
                            audioService.playSound('click');
                            setCubeTheme(skin.id);
                          }}
                          className={cn(
                            'flex cursor-pointer items-center justify-between rounded-xl border-2 px-3 py-2.5 transition-all',
                            selected
                              ? 'border-duo-blue bg-duo-blue/15 text-white'
                              : 'border-duo-card-light-border bg-duo-bg/60 text-duo-text-muted hover:text-white'
                          )}
                        >
                          <span className="font-display text-xs font-extrabold">{skin.name}</span>
                          <span className="flex gap-1">
                            {skin.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="size-3 rounded-xs border border-black/40"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col items-center text-center">
                <MascotAvatar variant="super" size={116} className="mb-4" />
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-duo-gold/40 bg-duo-gold/15 px-3 py-1 font-display text-xs font-extrabold text-duo-gold">
                  <Zap className="size-3.5 fill-current" />
                  SẴN SÀNG XUẤT PHÁT
                </span>
                <h1 className="font-display text-2xl font-black text-white sm:text-3xl">
                  Lộ trình CFOP của bạn đã sẵn sàng!
                </h1>
                <p className="mt-2 max-w-md text-sm font-semibold text-duo-text-muted">
                  Mục tiêu{' '}
                  <span className="font-extrabold text-duo-orange">
                    {dailyGoalMinutes} phút/ngày
                  </span>{' '}
                  • 5 Phần học CFOP • Đồng hồ bấm giờ WCA 2x2–5x5 đã mở khóa.
                </p>
              </div>
            )}
          </TactileCard>
        </motion.div>
      </AnimatePresence>

      {/* CTA Action */}
      <TactileButton
        variant={step === 3 ? 'gold' : 'green'}
        size="lg"
        fullWidth
        disabled={isNextDisabled || completeOnboarding.isPending}
        onClick={handleNext}
      >
        {completeOnboarding.isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Đang lưu lộ trình...
          </>
        ) : step === 3 ? (
          <>
            Bắt đầu học ngay
            <ArrowRight className="size-4" />
          </>
        ) : (
          <>
            Tiếp tục
            <ArrowRight className="size-4" />
          </>
        )}
      </TactileButton>
    </div>
  );
}
