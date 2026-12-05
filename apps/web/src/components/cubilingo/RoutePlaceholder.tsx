import { MascotAvatar, type MascotVariant } from '@/components/cubilingo/MascotAvatar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export interface RoutePlaceholderProps {
  phase: string;
  title: string;
  description: string;
  highlights: readonly string[];
  mascot?: MascotVariant;
  accent?: 'green' | 'blue' | 'gold' | 'orange' | 'purple';
}

export function RoutePlaceholder({
  phase,
  title,
  description,
  highlights,
  mascot = 'owl',
  accent = 'blue',
}: RoutePlaceholderProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <TactileCard accentTop={accent} className="p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center">
          <MascotAvatar variant={mascot} size={104} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-duo-blue/40 bg-duo-blue/15 px-3 py-1 font-display text-xs font-black tracking-wider text-duo-blue uppercase">
            <Sparkles className="size-3.5" />
            {phase}
          </span>
          <div>
            <h1 className="font-display text-2xl font-black text-white sm:text-3xl">{title}</h1>
            <p className="mx-auto mt-2 max-w-lg text-sm font-semibold leading-relaxed text-duo-text-muted">
              {description}
            </p>
          </div>

          <ul className="grid w-full grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 rounded-2xl border-2 border-duo-border bg-[#141f25] px-4 py-3 text-xs font-bold text-duo-text-body"
              >
                <span className="size-2 shrink-0 rounded-full bg-duo-green" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <TactileButton variant="green" size="md" asChild>
              <Link href="/">
                Về Trang chủ
                <ArrowRight className="size-4" />
              </Link>
            </TactileButton>
            <TactileButton variant="neutral" size="md" asChild>
              <Link href="/lesson/1-2-1">Xem thử 3D Lesson Arena</Link>
            </TactileButton>
          </div>
        </div>
      </TactileCard>
    </div>
  );
}
