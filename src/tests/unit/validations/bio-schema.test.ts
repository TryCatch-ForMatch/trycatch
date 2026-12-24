import { bioSchema } from '@/lib/validations/bio.schema';

describe('Bio com limite de 500 caracteres (#1176)', () => {
  it('aceita a bio com exatamente 500 caracteres', () => {
    const result = bioSchema.safeParse('a'.repeat(500));
    expect(result.success).toBe(true);
  });

  it('recusa a bio com 501 caracteres, com a mensagem de limite', () => {
    const result = bioSchema.safeParse('a'.repeat(501));
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Máximo 500 caracteres');
  });
});
