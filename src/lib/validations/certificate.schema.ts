import { z } from 'zod';
import {
  optionalWebUrlSchema,
  webUrlSchema,
} from '@/lib/validations/web-url.schema';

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
  url: optionalWebUrlSchema,
  description: z
    .string()
    .max(300, 'Máximo 300 caracteres')
    .optional()
    .or(z.literal('')),
});

export type CertificateFormData = z.infer<typeof certificateSchema>;

// Schemas da API (`/api/user-certificate`). As regras são diferentes das do
// formulário acima e ficam separadas de propósito (#934, só mover): a API
// recebe a data como texto livre, não limpa espaços e não limita a descrição.

/** `POST /api/user-certificate`. */
export const createCertificateApiSchema = z.object({
  title: z.string().min(1, 'Título obrigatório'),
  url: webUrlSchema.optional(),
  issuer: z.string().min(1, 'Emissor obrigatório'),
  date: z.string().min(1, 'Data obrigatória'), // mês/ano
  description: z.string().optional(),
});

export type CreateCertificateApiData = z.infer<
  typeof createCertificateApiSchema
>;

/**
 * `PUT /api/user-certificate/[id]`. `null` em url e description apaga o
 * campo: é o que a edição envia quando a pessoa esvazia o link ou a descrição.
 */
export const updateCertificateApiSchema = z.object({
  title: z.string().min(1).optional(),
  url: webUrlSchema.nullable().optional(),
  issuer: z.string().min(1).optional(),
  date: z.string().optional(),
  description: z.string().nullable().optional(),
});

export type UpdateCertificateApiData = z.infer<
  typeof updateCertificateApiSchema
>;
