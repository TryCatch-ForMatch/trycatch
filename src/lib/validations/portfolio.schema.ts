import { z } from 'zod';
import { optionalWebUrlSchema } from '@/lib/validations/web-url.schema';
import { headlineTextSchema } from '@/lib/validations/headline.schema';

export const portfolioSchema = z.object({
  bio: z
    .string()
    .max(500, 'Máximo 500 caracteres')
    .optional()
    .or(z.literal('')),
  headline: headlineTextSchema,
  github: optionalWebUrlSchema,
  linkedin: optionalWebUrlSchema,
  skills: z.array(z.string()).optional(),
  portfolioPublic: z.boolean(),
  showEmail: z.boolean(),
  showGithub: z.boolean(),
  showLinkedin: z.boolean(),
  showProjects: z.boolean(),
  showCertificates: z.boolean(),
  showFeedback: z.boolean(),
});

export type PortfolioFormData = z.infer<typeof portfolioSchema>;
