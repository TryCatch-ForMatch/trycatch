import { ReactNode } from 'react';
import { DashboardHeader } from '@/components/Dashboard/Header';
import { Navbar } from '@/components/Dashboard/Navbar';
import DashboardProviders from '@/providers';

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardProviders>
      <section data-cabecalho-fixo className="flex min-h-screen">
        <Navbar />
        {/* min-w-0: sem ele, a área de conteúdo não fica mais estreita que a
            linha mais longa da página (um bloco de código, uma tabela) e a
            página inteira rola para o lado no celular. */}
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 pt-20">{children}</main>
        </div>
      </section>
    </DashboardProviders>
  );
}
