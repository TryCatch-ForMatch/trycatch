import {
  certificateSchema,
  createCertificateApiSchema,
  updateCertificateApiSchema,
} from '@/lib/validations/certificate.schema';
import { WEB_URL_MESSAGE } from '@/lib/validations/web-url.schema';

const errorMessages = (result: { success: boolean; error?: unknown }) =>
  result.success
    ? []
    : (result.error as { issues: { message: string }[] }).issues.map(
        ({ message }) => message
      );

describe('certificateSchema (formulário)', () => {
  const valid = {
    title: ' React ',
    issuer: 'Alura',
    date: '03/2025',
    url: '',
    description: '',
  };

  it('aceita a data MM/AAAA e limpa os espaços', () => {
    const result = certificateSchema.safeParse(valid);

    expect(result.success).toBe(true);
    expect(result.data?.title).toBe('React');
  });

  it('recusa mês inválido', () => {
    const result = certificateSchema.safeParse({ ...valid, date: '13/2025' });

    expect(errorMessages(result)).toContain(
      'Use o formato MM/AAAA, por exemplo 03/2025'
    );
  });

  it('limita a descrição a 300 caracteres', () => {
    const result = certificateSchema.safeParse({
      ...valid,
      description: 'a'.repeat(301),
    });

    expect(errorMessages(result)).toContain('Máximo 300 caracteres');
  });
});

describe('createCertificateApiSchema (POST)', () => {
  it('exige título, emissor e data, com as mensagens da API', () => {
    const result = createCertificateApiSchema.safeParse({
      title: '',
      issuer: '',
      date: '',
    });

    expect(errorMessages(result)).toEqual([
      'Título obrigatório',
      'Emissor obrigatório',
      'Data obrigatória',
    ]);
  });

  it('aceita a data como texto livre e link ausente', () => {
    const result = createCertificateApiSchema.safeParse({
      title: 'React',
      issuer: 'Alura',
      date: '2025',
    });

    expect(result.success).toBe(true);
  });

  it('recusa link inválido', () => {
    const result = createCertificateApiSchema.safeParse({
      title: 'React',
      issuer: 'Alura',
      date: '03/2025',
      url: 'não é link',
    });

    expect(errorMessages(result)).toContain(WEB_URL_MESSAGE);
  });
});

describe('link do certificado só aceita http e https (#1150)', () => {
  const base = { title: 'React', issuer: 'Alura', date: '03/2025' };

  it.each([
    ['formulário', certificateSchema],
    ['POST', createCertificateApiSchema],
    ['PUT', updateCertificateApiSchema],
  ])('%s recusa javascript:', (_, schema) => {
    const result = schema.safeParse({ ...base, url: 'javascript:alert(1)' });

    expect(errorMessages(result)).toContain(WEB_URL_MESSAGE);
  });
});

describe('updateCertificateApiSchema (PUT)', () => {
  it('aceita atualização parcial', () => {
    expect(
      updateCertificateApiSchema.safeParse({ title: 'Novo' }).success
    ).toBe(true);
  });

  it('aceita null em link e descrição, para apagar', () => {
    const result = updateCertificateApiSchema.safeParse({
      url: null,
      description: null,
    });

    expect(result.success).toBe(true);
  });

  it('recusa título vazio', () => {
    expect(updateCertificateApiSchema.safeParse({ title: '' }).success).toBe(
      false
    );
  });
});
