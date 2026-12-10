'use client';

import React from 'react';
import { Switch } from '@/components/ui/switch';

interface ToggleFieldProps {
  icon?: React.ReactNode;
  label: string;
  description?: React.ReactNode;
  checked: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleField({
  icon,
  label,
  description,
  checked,
  onChange,
}: ToggleFieldProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <span
            aria-hidden
            className="flex-shrink-0 text-muted-foreground [&_svg]:size-4"
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-sm leading-snug font-medium text-foreground">
            {label}
          </p>
          {description && (
            <p className="mt-0.5 text-xs leading-normal text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}
