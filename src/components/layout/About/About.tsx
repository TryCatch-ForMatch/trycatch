import Image from 'next/image';
import { AboutPillars } from './AboutPillars';

export default function About() {
  return (
    <div className="relative mx-auto max-w-[1280px] overflow-hidden pb-16 md:pb-24 lg:pb-28 xxl:pb-36">
      {/* Elemento decorativo com os hexágonos da marca */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-4 -right-12 opacity-[0.10] select-none md:top-8 md:right-0 lg:top-10"
      >
        <Image
          src="/logo-trycatch-colmeia.png"
          alt=""
          width={320}
          height={320}
          className="h-[180px] w-[180px] object-contain md:h-[250px] md:w-[250px] lg:h-[310px] lg:w-[310px]"
        />
      </div>

      {/* Introdução */}
      <section
        className="relative z-10 mt-8 md:mt-16 lg:mt-20 xxl:mt-28"
        aria-labelledby="about-intro-title"
      >
        <h1
          id="about-intro-title"
          className="text-[26px] leading-[120%] font-medium text-gray-400 md:text-[44px] xxl:text-[64px]"
        >
          Sobre o TryCatch
        </h1>

        <p className="mt-6 max-w-[720px] text-[14px] leading-[150%] text-gray-300 md:text-[16px] xxl:text-[18px]">
          O TryCatch é uma comunidade gratuita que existe para contribuir com o
          desenvolvimento de cada pessoa. Aqui, quem está aprendendo e quem já
          tem experiência trabalham juntos em projetos reais, trocam
          conhecimento e crescem a cada entrega.
        </p>
      </section>

      {/* 3 colunas interativas */}
      <AboutPillars />
    </div>
  );
}
