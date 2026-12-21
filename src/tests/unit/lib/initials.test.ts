import { getInitials } from '@/lib/initials';

describe('getInitials (#1211)', () => {
  it.each([
    ['Luna Oliveira', 'LO'],
    ['Maria da Silva Souza', 'MD'],
    ['Luna', 'L'],
    ['  luna   oliveira  ', 'LO'],
    ['Ágata Íris', 'ÁÍ'],
    ['érica', 'É'],
    ['', ''],
    ['   ', ''],
  ])('"%s" → "%s"', (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });

  it('sem nome, devolve vazio', () => {
    expect(getInitials(null)).toBe('');
    expect(getInitials(undefined)).toBe('');
  });

  it('não corta emoji ao meio', () => {
    expect(getInitials('🦊 Raposa')).toBe('🦊R');
  });

  it('mantém o acento digitado separado da letra', () => {
    expect(getInitials('A\u0301gata I\u0301ris')).toBe('ÁÍ');
  });

  it('não corta emoji composto ao meio', () => {
    expect(getInitials('👩‍💻 Silva')).toBe('👩‍💻S');
  });
});
