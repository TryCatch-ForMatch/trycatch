import React from 'react';
import { Label } from '@/components/ui/label';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  /** `id` da mensagem de erro, para o campo apontar para ela com `aria-describedby`. */
  errorId?: string;
  /** Informação ao lado do rótulo, como um contador de caracteres. */
  hint?: React.ReactNode;
  children: React.ReactNode;
}

export function FormField({
  label,
  htmlFor,
  error,
  errorId,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5 px-5 py-1">
      <div className="flex items-center justify-between gap-2">
        <Label
          htmlFor={htmlFor}
          className="text-sm leading-snug font-medium text-foreground"
        >
          {label}
        </Label>
        {hint && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p id={errorId} className="text-xs leading-normal text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
