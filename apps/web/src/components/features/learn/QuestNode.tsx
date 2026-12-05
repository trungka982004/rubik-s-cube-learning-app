'use client';

import type { CurriculumLessonNode } from '@/hooks/useCurriculum';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { Check, Gift, Lock, Play, Star } from 'lucide-react';
import { motion } from 'motion/react';

export interface QuestNodeProps {
  lesson: CurriculumLessonNode;
  accentColor: string;
  bevelColor: string;
  onSelect: (lesson: CurriculumLessonNode) => void;
}

export function QuestNode({ lesson, accentColor, bevelColor, onSelect }: QuestNodeProps) {
  const isChest = lesson.nodeType === 'CHEST' || lesson.lessonNum === 5;
  const isLocked = lesson.status === 'locked';
  const isCompleted = lesson.status === 'completed';
  const isActive = lesson.status === 'active' || lesson.status === 'chest';

  const bgColor = isLocked
    ? '#2B3942'
    : isChest
      ? isCompleted
        ? '#FFC800'
        : '#FF9600'
      : isCompleted
        ? '#FFC800'
        : accentColor;

  const shadowColor = isLocked
    ? '#1E282F'
    : isChest
      ? isCompleted
        ? '#D9A700'
        : '#CC7800'
      : isCompleted
        ? '#D9A700'
        : bevelColor;

  const handleClick = () => {
    audioService.playSound('click');
    onSelect(lesson);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Floating "BẮT ĐẦU" or "MỞ RƯƠNG" bubble */}
      {isActive && (
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-12 z-20 whitespace-nowrap rounded-xl border-2 border-duo-card-light-border bg-duo-card px-3 py-1 font-display text-xs font-extrabold tracking-wider shadow-[0_4px_0_#141b20] uppercase"
          style={{ color: isChest ? '#FFC800' : accentColor }}
        >
          {isChest ? 'MỞ RƯƠNG!' : 'BẮT ĐẦU'}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-duo-card-light-border bg-duo-card"
          />
        </motion.div>
      )}

      {/* Outer pulse ring for active node */}
      <div className="relative flex items-center justify-center">
        {isActive && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2.5 rounded-full border-4 opacity-45 animate-pulse"
            style={{ borderColor: isChest ? '#FFC800' : accentColor }}
          />
        )}

        <button
          type="button"
          onClick={handleClick}
          aria-label={`Bài ${lesson.lessonNum}: ${lesson.title} (${
            isCompleted ? 'Đã hoàn thành' : isLocked ? 'Đã khóa' : 'Sẵn sàng học'
          })`}
          className={cn(
            'relative z-10 flex size-[72px] cursor-pointer items-center justify-center rounded-full border-2 border-white/15 transition-transform duration-100 active:translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-duo-blue sm:size-[78px]',
            isLocked && 'opacity-80 hover:opacity-100'
          )}
          style={{
            backgroundColor: bgColor,
            boxShadow: `0 6px 0 ${shadowColor}`,
          }}
        >
          {/* Specular highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-3.5 h-2.5 w-7 -rotate-12 rounded-full bg-white/30"
          />

          {isLocked ? (
            <Lock className="size-7 text-duo-text-subtle" />
          ) : isChest ? (
            <Gift className="size-8 text-white drop-shadow-xs" />
          ) : isCompleted ? (
            <Check className="size-8 stroke-[3.2] text-[#1a1c1c]" />
          ) : (
            <Play className="ml-0.5 size-8 fill-white text-white" />
          )}

          {/* Small star badge on completed lessons */}
          {isCompleted && !isChest && (
            <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-duo-bg bg-duo-green text-white">
              <Star className="size-3 fill-current" />
            </span>
          )}
        </button>
      </div>

      {/* Compact lesson label under node */}
      <span
        className={cn(
          'mt-3 max-w-[140px] truncate rounded-lg bg-duo-bg/85 px-2 py-0.5 text-center text-[11px] font-extrabold',
          isLocked ? 'text-duo-text-subtle' : 'text-duo-text-body'
        )}
      >
        {isChest ? 'Rương thưởng' : lesson.title}
      </span>
    </div>
  );
}
