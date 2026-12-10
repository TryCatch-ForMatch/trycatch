import { z } from 'zod';

/** Mês e ano de conclusão, como a API grava: `MM/AAAA`. */
const CERTIFICATE_DATE = /^(0[1-9]|1[0-2])\/(\d{4})$/;

function isNotFuture(date: string): boolean {
  const match = CERTIFICATE_DATE.exec(date);
  if (!match) return true;
  const now = new Date();
  const year = Number(match[2]);
  const month = Number(match[1]);
  return (
    year < now.getFullYear() ||
    (year === now.getFullYear() && month <= now.getMonth() + 1)
  );
}

export const certificateSchema = z.object({
  title: z.string().trim().min(1, 'Título obrigatório'),
  issuer: z.string().trim().min(1, 'Emissor obrigatório'),
  date: z
    .string()
    .trim()
    .min(1, 'Data obrigatória')
    .regex(CERTIFICATE_DATE, 'Use o formato MM/AAAA, por exemplo 03/2025')
    .refine(isNotFuture, 'A data de conclusão não pode ser no futuro'),
  url: z.url('URL inválida').optional().or(z.literal('')),
  description: z
    .string()
    .max(300, 'Máximo 300 caracteres')
    .optional()
    .or(z.literal('')),
});

export type CertificateFormData = z.infer<typeof certificateSchema>;
