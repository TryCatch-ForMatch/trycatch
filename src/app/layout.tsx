import './globals.css';
import { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/sonner';
import { Poppins } from 'next/font/google';
import { siteDescription, siteName, siteUrl } from '@/lib/site';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior: o globals.css liga a rolagem suave. Com este
    // atributo, o Next.js a desliga ao trocar de página; sem ele, a página
    // nova abre com o topo escondido embaixo do cabeçalho fixo.
    <html
      lang="pt-BR"
      className={poppins.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <Toaster position="top-center" />
        {children}
      </body>
    </html>
  );
}
