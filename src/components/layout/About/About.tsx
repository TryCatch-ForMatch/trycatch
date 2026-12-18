import Image from 'next/image';
import { AboutPillars } from './AboutPillars';

export default function About() {
  return (
    <div className="relative mx-auto max-w-[1280px] overflow-hidden px-5 pb-16 md:px-8 md:pb-24 lg:px-10 lg:pb-28 xxl:pb-36">
      {/* Elemento decorativo com os hexágonos da marca */}
      <div
        aria-hidden
        className="pointer-events-none hidden opacity-[0.10] select-none md:absolute md:top-8 md:right-0 md:block lg:top-10"
      >
        <Image
          src="/logo-trycatch-colmeia.png"
          alt=""
          width={320}
          height={320}
          className="h-[250px] w-[250px] object-contain lg:h-[310px] lg:w-[310px]"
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
