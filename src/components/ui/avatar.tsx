import Image from 'next/image';
import { getInitials } from '@/lib/initials';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src: string | null | undefined;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const avatarSizes = {
  sm: { container: 'w-8 h-8 text-sm', image: 32 },
  md: { container: 'w-11 h-11 text-base', image: 44 },
  lg: { container: 'w-20 h-20 text-2xl', image: 80 },
  xl: { container: 'w-24 h-24 text-3xl', image: 96 },
};

/**
 * Foto da pessoa ou, sem foto, as iniciais do nome (#1211). Nos dois casos o
 * nome é o texto alternativo, então as iniciais nunca são a única informação.
 */
export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const { container, image } = avatarSizes[size];

  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={image}
        height={image}
        className={cn(
          container,
          'shrink-0 rounded-full object-cover ring-2 ring-background',
          className
        )}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={name}
      className={cn(
        container,
        // Lavanda clara com as letras na cor da marca, como o design.
        'flex shrink-0 items-center justify-center rounded-full border border-primary-light bg-primary-light/50 font-semibold text-primary ring-2 ring-background',
        className
      )}
    >
      <span aria-hidden>{getInitials(name)}</span>
    </div>
  );
}
