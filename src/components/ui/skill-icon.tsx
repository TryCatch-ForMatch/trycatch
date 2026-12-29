'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

interface SkillIconProps {
  src: string;
  name: string;
  /** Use quando o nome já está escrito ao lado do ícone. */
  decorative?: boolean;
}

export function SkillIcon({ src, name, decorative = false }: SkillIconProps) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    if (decorative) return null;

    return (
      <Badge
        variant="secondary"
        className="rounded-full border-border/50 font-normal"
      >
        {name}
      </Badge>
    );
  }

  return (
    <Image
      src={src}
      alt={decorative ? '' : name}
      width={18}
      height={18}
      className="h-[18px] w-[18px] rounded sm:h-5 sm:w-5"
      onError={() => setErrored(true)}
    />
  );
}
