import Link from 'next/link';

export default function About() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-10">
      {/* Introdução */}
      <section
        className="mt-12 md:mt-20 lg:mt-24 xxl:mt-32"
        aria-labelledby="about-intro-title"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-10">
          <h1
            id="about-intro-title"
            className="text-[26px] leading-[120%] font-medium text-gray-400 md:text-[44px] xxl:text-[64px]"
          >
            Sobre o TryCatch
          </h1>

          <p className="mt-6 max-w-[720px] text-[14px] leading-[140%] text-gray-300 md:text-[16px] xxl:text-[18px]">
            O TryCatch é uma comunidade gratuita que existe para contribuir com
            o desenvolvimento de cada pessoa. Aqui, quem está aprendendo e quem
            já tem experiência trabalham juntos em projetos reais, trocam
            conhecimento e crescem a cada entrega.
          </p>
        </div>
      </section>

      {/* Seção 1 */}
      <section
        id="projetos"
        className="mt-20 scroll-mt-32 md:mt-28 xxl:mt-36"
        aria-labelledby="projetos-title"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-10">
          <h2
            id="projetos-title"
            className="text-[22px] font-medium text-gray-400 md:text-[32px] xxl:text-[48px]"
          >
            Projetos que ganham equipe
          </h2>

          <p className="mt-6 max-w-[860px] text-[14px] leading-[140%] text-gray-300 md:text-[16px] xxl:text-[18px]">
            Quem faz parte da comunidade cadastra um projeto com objetivo,
            prazo, tecnologias e as stacks de que ele precisa. Cada stack é uma
            vaga: conforme as pessoas assumem as vagas, a equipe se forma e o
            projeto entra em produção.
          </p>
          <br />

          <ul className="mt-4 list-disc pl-5 text-gray-300">
            <li>
              <Link
                href="/dashboard/team-projects/new"
                className="cursor-pointer hover:underline"
              >
                Cadastrar um projeto
              </Link>
            </li>
            <li>
              <Link href="/contact" className="cursor-pointer hover:underline">
                Mais informações
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Seção 2 */}
      <section
        id="equipes"
        className="mt-20 scroll-mt-32 md:mt-28 xxl:mt-36"
        aria-labelledby="equipes-title"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-10">
          <h2
            id="equipes-title"
            className="text-[22px] font-medium text-gray-400 md:text-[32px] xxl:text-[48px]"
          >
            Colaboração por habilidades
          </h2>

          <p className="mt-6 max-w-[860px] text-[14px] leading-[140%] text-gray-300 md:text-[16px] xxl:text-[18px]">
            Cada pessoa escolhe as vagas que combinam com as suas habilidades,
            os seus interesses e a sua disponibilidade. As equipes reúnem
            pessoas em diferentes níveis de experiência, com papéis e
            tecnologias definidos desde o início. Profissionais experientes
            também fazem parte da comunidade como mentores. A entrada é por
            convite.
          </p>
          <br />

          <ul className="mt-4 list-disc pl-5 text-gray-300">
            <li>
              <Link
                href="/invite-request"
                className="cursor-pointer hover:underline"
              >
                Fazer parte da comunidade
              </Link>
            </li>
            <li>
              <Link
                href="portfolios"
                className="cursor-pointer hover:underline"
              >
                Portfólios
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Seção 3 */}
      <section
        id="entrega"
        className="mt-20 scroll-mt-32 md:mt-28 xxl:mt-36"
        aria-labelledby="entrega-title"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-10">
          <h2
            id="entrega-title"
            className="text-[22px] font-medium text-gray-400 md:text-[32px] xxl:text-[48px]"
          >
            Da ideia até a entrega final
          </h2>

          <p className="mt-6 max-w-[860px] text-[14px] leading-[140%] text-gray-300 md:text-[16px] xxl:text-[18px]">
            Cada projeto passa por planejamento, desenvolvimento e entrega, com
            objetivos claros e responsabilidades divididas. Quando há mentor
            disponível, ele orienta a equipe nas decisões de produto,
            desenvolvimento e qualidade. No fim, a equipe troca feedbacks, e o
            que reconhecem em você pode enriquecer o seu portfólio.
          </p>
          <br />

          <ul className="mt-4 list-disc pl-5 text-gray-300">
            <li>
              <Link
                href="/dashboard/team-projects/new"
                className="cursor-pointer hover:underline"
              >
                Cadastrar um projeto
              </Link>
            </li>
            <li>
              <Link href="/contact" className="cursor-pointer hover:underline">
                Mais informações
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </section>
  );
}
