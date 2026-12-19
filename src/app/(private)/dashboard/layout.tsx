import { ReactNode } from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DashboardHeader } from '@/components/Dashboard/Header';
import { Navbar } from '@/components/Dashboard/Navbar';
import DashboardProviders from '@/providers';

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // O id de quem está logado chega ao QueryProvider já na primeira renderização:
  // se outra pessoa entrou na mesma aba, o cache é trocado antes de as telas
  // lerem dele (#991).
  const session = await getServerSession(authOptions);

  return (
    <DashboardProviders userId={session?.user?.id ?? null}>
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
