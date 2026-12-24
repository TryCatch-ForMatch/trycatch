import { z } from 'zod';
import { optionalWebUrlSchema } from '@/lib/validations/web-url.schema';
import { headlineTextSchema } from '@/lib/validations/headline.schema';
import { editableUsernameSchema } from '@/lib/validations/username.schema';
import { bioSchema } from '@/lib/validations/bio.schema';

const portfolioSchema = z.object({
  userName: z.string(),
  bio: bioSchema.optional().or(z.literal('')),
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

/** Schema do formulário, que precisa do `username` já salvo (#618). */
export function createPortfolioSchema(currentUsername: string) {
  return portfolioSchema.extend({
    userName: editableUsernameSchema(currentUsername),
  });
}

export type PortfolioFormData = z.infer<typeof portfolioSchema>;
