'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type PillarId = 'projetos' | 'equipes' | 'entrega';

interface PillarItem {
  id: PillarId;
  titleId: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

const PILLARS: PillarItem[] = [
  {
    id: 'projetos',
    titleId: 'projetos-title',
    title: 'Projetos que ganham equipe',
    description:
      'Quem faz parte da comunidade cadastra um projeto com objetivo, prazo, tecnologias e as stacks de que ele precisa. Cada stack é uma vaga: conforme as pessoas assumem as vagas, a equipe se forma e o projeto entra em produção.',
    ctaLabel: 'Fazer parte da comunidade',
    ctaHref: '/invite-request',
  },
  {
    id: 'equipes',
    titleId: 'equipes-title',
    title: 'Colaboração por habilidades',
    description:
      'Cada pessoa escolhe as vagas que combinam com as suas habilidades, os seus interesses e a sua disponibilidade. As equipes reúnem pessoas em diferentes níveis de experiência, com papéis e tecnologias definidos desde o início. Profissionais experientes também fazem parte da comunidade como mentores. A entrada é por convite.',
    ctaLabel: 'Portfólios',
    ctaHref: '/portfolios',
  },
  {
    id: 'entrega',
    titleId: 'entrega-title',
    title: 'Da ideia até a entrega final',
    description:
      'Cada projeto passa por planejamento, desenvolvimento e entrega, com objetivos claros e responsabilidades divididas. Quando há mentor disponível, ele orienta a equipe nas decisões de produto, desenvolvimento e qualidade. No fim, a equipe troca feedbacks, e o que reconhecem em você pode enriquecer o seu portfólio.',
    ctaLabel: 'Mais informações',
    ctaHref: '/contact',
  },
];

function isValidPillarId(value: string): value is PillarId {
  return value === 'projetos' || value === 'equipes' || value === 'entrega';
}

export function AboutPillars() {
  const [activeId, setActiveId] = useState<PillarId>('projetos');

  useEffect(() => {
    const syncWithHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (isValidPillarId(hash)) {
        setActiveId(hash);
      }
    };

    syncWithHash();
    window.addEventListener('hashchange', syncWithHash);
    return () => window.removeEventListener('hashchange', syncWithHash);
  }, []);

  return (
    <div className="relative z-10 mt-14 grid grid-cols-1 gap-6 md:mt-20 md:gap-8 lg:mt-24 lg:grid-cols-3">
      {PILLARS.map((pillar) => {
        const isActive = activeId === pillar.id;

        return (
          <section
            key={pillar.id}
            id={pillar.id}
            aria-labelledby={pillar.titleId}
            className="flex scroll-mt-32"
          >
            <Card
              className={cn(
                'relative flex w-full flex-col justify-between overflow-hidden rounded-[24px] border-2 py-8 shadow-none transition-colors duration-200 md:py-10 lg:rounded-[28px]',
                isActive
                  ? 'border-primary-default bg-gray-400'
                  : 'border-primary-default/25 bg-primary-light/70 hover:border-primary-default/60'
              )}
            >
              <CardContent className="flex max-h-none flex-1 flex-col items-start justify-between gap-8 overflow-visible px-6 md:px-8">
                <div className="w-full">
                  <h2
                    id={pillar.titleId}
                    className={cn(
                      'text-[22px] leading-[120%] font-medium transition-colors md:text-[26px] xl:text-[30px]',
                      isActive ? 'text-gray-white' : 'text-gray-400'
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setActiveId(pillar.id);
                        window.history.replaceState(null, '', `#${pillar.id}`);
                      }}
                      className={cn(
                        'w-full cursor-pointer rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                        isActive
                          ? 'focus-visible:ring-gray-white focus-visible:ring-offset-gray-400'
                          : 'focus-visible:ring-primary-default focus-visible:ring-offset-primary-light'
                      )}
                    >
                      {pillar.title}
                    </button>
                  </h2>

                  <p
                    className={cn(
                      'mt-4 text-[14px] leading-[155%] transition-colors md:mt-6 md:text-[16px]',
                      isActive ? 'text-primary-light' : 'text-gray-300'
                    )}
                  >
                    {pillar.description}
                  </p>
                </div>

                <div className="flex w-full flex-wrap items-center gap-4 pt-2">
                  <Button
                    asChild
                    className={cn(
                      'h-auto max-w-full rounded-full px-6 py-3.5 text-center text-[14px] font-medium whitespace-normal transition-colors md:text-[15px]',
                      isActive
                        ? 'bg-gray-white text-primary-default hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-gray-white'
                        : 'bg-primary-default text-gray-white hover:bg-primary-default/90'
                    )}
                  >
                    <Link href={pillar.ctaHref}>{pillar.ctaLabel}</Link>
                  </Button>

                  {isActive && (
                    <Image
                      src="/IconsAboutUs.svg"
                      alt=""
                      aria-hidden
                      width={56}
                      height={25}
                      className="pointer-events-none ml-auto shrink-0 opacity-90 select-none"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </section>
        );
      })}
    </div>
  );
}
