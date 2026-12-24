import { createPortfolioSchema } from '@/lib/validations/portfolio.schema';
import { HEADLINE_MESSAGES } from '@/lib/validations/headline.schema';

const portfolioSchema = createPortfolioSchema('ada');

const base = {
  userName: 'ada',
  bio: '',
  github: '',
  linkedin: '',
  skills: [],
  portfolioPublic: false,
  showEmail: false,
  showGithub: false,
  showLinkedin: false,
  showProjects: false,
  showCertificates: false,
  showFeedback: false,
};

function errorOf(headline: string) {
  const result = portfolioSchema.safeParse({ ...base, headline });
  return result.success
    ? null
    : result.error.issues.find((issue) => issue.path[0] === 'headline')
        ?.message;
}

describe('Título profissional no formulário de Meu portfólio (#1190)', () => {
  it('aceita até 80 caracteres e tira os espaços das pontas', () => {
    const result = portfolioSchema.safeParse({
      ...base,
      headline: `  ${'a'.repeat(80)}  `,
    });

    expect(result.success && result.data.headline).toBe('a'.repeat(80));
  });

  it('aceita o título vazio, que apaga o título na API', () => {
    expect(errorOf('')).toBeNull();
  });

  it('avisa quando passa de 80 caracteres', () => {
    expect(errorOf('a'.repeat(81))).toBe(HEADLINE_MESSAGES.MAX);
  });

  it('avisa quando tem quebra de linha', () => {
    expect(errorOf('Dev\nFrontend')).toBe(HEADLINE_MESSAGES.SINGLE_LINE);
  });
});
