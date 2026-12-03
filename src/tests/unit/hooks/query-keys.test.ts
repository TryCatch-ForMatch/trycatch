import { queryKeys } from '@/hooks/api/query-keys';

describe('queryKeys', () => {
  it('inclui o parâmetro nas chaves de detalhe', () => {
    expect(queryKeys.projects.detail('p1')).toContain('p1');
    expect(queryKeys.adminUsers.detail('u1')).toContain('u1');
  });

  it('inclui os filtros na chave da vitrine de portfólios', () => {
    const filters = { name: 'Ana', role: '', skills: '' };

    expect(queryKeys.portfolios.list(filters)).toContainEqual(filters);
  });

  it('gera chaves diferentes para parâmetros diferentes', () => {
    expect(queryKeys.projects.detail('p1')).not.toEqual(
      queryKeys.projects.detail('p2')
    );
  });

  it.each([
    ['projects', queryKeys.projects.all, queryKeys.projects.list()],
    ['projects', queryKeys.projects.all, queryKeys.projects.summary()],
    ['projects', queryKeys.projects.all, queryKeys.projects.count()],
    ['projects', queryKeys.projects.all, queryKeys.projects.detail('p1')],
    ['adminUsers', queryKeys.adminUsers.all, queryKeys.adminUsers.detail('u1')],
    [
      'portfolios',
      queryKeys.portfolios.all,
      queryKeys.portfolios.list({ name: '', role: '', skills: '' }),
    ],
  ])(
    'começa com a chave do domínio %s, para a invalidação alcançar tudo',
    (_, all, key) => {
      expect(key.slice(0, all.length)).toEqual(all);
    }
  );
});
