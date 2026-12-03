export interface NavLink {
  href: string;
  label: string;
}

export const navLinks: NavLink[] = [
  { href: '/', label: 'Início' },
  { href: '/#aboutUs', label: 'Sobre' },
  { href: '/portfolios', label: 'Portfólios' },
  { href: '/#FAQ', label: 'Dúvidas' },
  { href: '/contact', label: 'Contato' },
];
