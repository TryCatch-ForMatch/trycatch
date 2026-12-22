import {
  editableUsernameSchema,
  USERNAME_MESSAGES,
  usernameSchema,
} from '@/lib/validations/username.schema';

function errorOf(schema: typeof usernameSchema, value: string) {
  return schema.safeParse(value).error?.issues[0].message;
}

describe('usernameSchema (#618)', () => {
  it.each(['ana', 'ana-paula', 'ana-123', '123', 'a'.repeat(30)])(
    'aceita "%s"',
    (value) => {
      expect(usernameSchema.parse(value)).toBe(value);
    }
  );

  it('tira os espaços das pontas', () => {
    expect(usernameSchema.parse('  ana-paula ')).toBe('ana-paula');
  });

  it.each([
    ['vazio', '', USERNAME_MESSAGES.MIN],
    ['curto demais', 'an', USERNAME_MESSAGES.MIN],
    ['longo demais', 'a'.repeat(31), USERNAME_MESSAGES.MAX],
    ['com maiúscula', 'Ana', USERNAME_MESSAGES.FORMAT],
    ['com acento', 'joão', USERNAME_MESSAGES.FORMAT],
    ['com espaço no meio', 'ana paula', USERNAME_MESSAGES.FORMAT],
    ['com barra', 'ana/paula', USERNAME_MESSAGES.FORMAT],
    ['com hífen no começo', '-ana', USERNAME_MESSAGES.FORMAT],
    ['com hífen no fim', 'ana-', USERNAME_MESSAGES.FORMAT],
    ['com hífen repetido', 'ana--paula', USERNAME_MESSAGES.FORMAT],
    ['só com hífens', '---', USERNAME_MESSAGES.FORMAT],
    ['reservado', 'summary', USERNAME_MESSAGES.RESERVED],
  ])('recusa nome %s', (_, value, message) => {
    expect(errorOf(usernameSchema, value)).toBe(message);
  });

  it('recusa "me", que colide com /api/portfolio/me', () => {
    expect(usernameSchema.safeParse('me').success).toBe(false);
  });
});

describe('editableUsernameSchema (#618)', () => {
  const longUsername = 'maria-'.repeat(6) + 'silva';

  it('aceita o nome atual mesmo fora da regra', () => {
    expect(
      editableUsernameSchema(longUsername).safeParse(longUsername).success
    ).toBe(true);
  });

  it('aplica a regra a um nome novo', () => {
    const result = editableUsernameSchema(longUsername).safeParse('Maria');

    expect(result.error?.issues[0].message).toBe(USERNAME_MESSAGES.FORMAT);
  });

  it('não deixa apagar o nome de quem já tem um', () => {
    expect(editableUsernameSchema('maria').safeParse('').success).toBe(false);
  });

  it('aceita vazio para conta sem nome de usuário', () => {
    expect(editableUsernameSchema('').safeParse('').success).toBe(true);
  });
});
