import {
  optionalWebUrlSchema,
  webUrlSchema,
} from '@/lib/validations/web-url.schema';

describe('webUrlSchema (#1146)', () => {
  it.each([
    'https://github.com/time/projeto',
    'http://localhost:3000',
    'https://projeto.vercel.app/caminho?x=1',
  ])('aceita %s', (url) => {
    expect(webUrlSchema.safeParse(url).success).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,<p>oi</p>',
    'ftp://exemplo.com',
    'mailto:time@exemplo.com',
    'github.com/time/projeto',
  ])('recusa %s', (url) => {
    const result = webUrlSchema.safeParse(url);

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      'Use um link que comece com http:// ou https://.'
    );
  });

  it('o opcional aceita vazio e ausente', () => {
    expect(optionalWebUrlSchema.safeParse('').success).toBe(true);
    expect(optionalWebUrlSchema.safeParse(undefined).success).toBe(true);
    expect(optionalWebUrlSchema.safeParse('javascript:alert(1)').success).toBe(
      false
    );
  });
});
