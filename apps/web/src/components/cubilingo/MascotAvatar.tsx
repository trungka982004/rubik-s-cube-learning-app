import { cn } from '@/lib/utils';
import Image from 'next/image';

export type MascotVariant =
  | 'owl'
  | 'cuber'
  | 'super'
  | 'lily'
  | 'lilyPhone'
  | 'lilyStand'
  | 'chest';

const MASCOT_ASSETS: Record<MascotVariant, { src: string; alt: string }> = {
  owl: { src: '/images/rubik_mascot_owl.png', alt: 'Linh vật Cú Rubik CubiLingo' },
  cuber: { src: '/images/rubik_cuber_standing.png', alt: 'Speedcuber CubiLingo' },
  super: { src: '/images/duo_super.png', alt: 'Rubik Super Pro' },
  lily: { src: '/images/duo_lily.png', alt: 'Huấn luyện viên Lily' },
  lilyPhone: { src: '/images/duo_lily_phone.png', alt: 'Lily xem tiến độ' },
  lilyStand: { src: '/images/duo_lily_stand.png', alt: 'Lily đứng cổ vũ' },
  chest: { src: '/images/duo_chest.png', alt: 'Rương báu CubiLingo' },
};

export interface MascotAvatarProps {
  variant?: MascotVariant;
  size?: number;
  className?: string;
  priority?: boolean;
}

export function MascotAvatar({
  variant = 'owl',
  size = 96,
  className,
  priority = false,
}: MascotAvatarProps) {
  const asset = MASCOT_ASSETS[variant];
  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      width={size}
      height={size}
      priority={priority}
      className={cn('select-none object-contain', className)}
    />
  );
}
