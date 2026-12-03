import { navLinks, type NavLink } from './navLinks';

export interface FooterLink extends NavLink {
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const footerColumns: FooterColumn[] = [
  {
    title: 'Navegue',
    links: navLinks.filter(({ href }) => href !== '/contact'),
  },
  {
    title: 'Contato',
    links: [
      {
        href: 'https://www.linkedin.com/company/trycatch-app',
        label: 'LinkedIn',
        external: true,
      },
      { href: '/contact', label: 'Fale Conosco' },
    ],
  },
  {
    title: 'Institucional',
    links: [
      { href: '/privacy', label: 'Política de Privacidade' },
      { href: '/terms', label: 'Termos de Uso' },
    ],
  },
];
