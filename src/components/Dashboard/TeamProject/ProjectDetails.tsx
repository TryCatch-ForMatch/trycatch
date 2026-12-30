'use client';

import { ArrowUpRight, Calendar, Github, User } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import {
  useInvalidateProjects,
  useProjectDetails,
} from '@/hooks/api/useProjects';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectDetailsSkeleton } from '@/components/ui/SkeletonProjetcs/ProjectDetailsSkeleton';
import { ROLES } from '@/lib/roles';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { AssignStackControl } from './AssignStackControl';

export function ProjectDetails({ projectId }: Readonly<{ projectId: string }>) {
  const user = useCurrentUser();
  const router = useRouter();
  const { project, isLoading, isError, isRefetching, refetch } =
    useProjectDetails(projectId);
  const invalidateProjects = useInvalidateProjects();

  if (isLoading) return <ProjectDetailsSkeleton />;
  if (!project && isError)
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-destructive">
          Não foi possível carregar o projeto. Tente novamente.
        </p>
        <Button
          variant="outline"
          onClick={() => void refetch()}
          disabled={isRefetching}
        >
          {isRefetching ? 'Tentando...' : 'Tentar novamente'}
        </Button>
      </div>
    );
  if (!project)
    return <p className="p-6 text-muted-foreground">Projeto não encontrado</p>;

  const handleTakeStack = async (stack: { id: string; stackId: string }) => {
    const data = {
      projectId: project.id,
      projectStackId: stack.id,
      stackId: stack.stackId,
    };
    try {
      const response = await apiTryCatch.post('/stack-taken', data);
      toast.success(response?.data?.message || 'Stack assumida com sucesso!');
      void invalidateProjects();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao assumir stack'));
    }
  };

  // O ADMIN designa a stack livre a outra pessoa (#1010).
  const handleAssignStack = async (
    stack: { id: string; stackId: string },
    userId: string
  ) => {
    try {
      const response = await apiTryCatch.post('/stack-taken', {
        projectId: project.id,
        projectStackId: stack.id,
        stackId: stack.stackId,
        userId,
      });
      toast.success(response?.data?.message || 'Stack designada com sucesso!');
      void invalidateProjects();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao designar stack'));
    }
  };

  const handleReleaseStack = async (stackTakenId: string) => {
    try {
      const response = await apiTryCatch.delete(`/stack-taken/${stackTakenId}`);
      toast.success(response?.data?.message || 'Stack liberada com sucesso!');
      void invalidateProjects();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao liberar stack'));
    }
  };

  const handleChangeStatus = async (
    status: 'EM_ANDAMENTO' | 'CONCLUIDO',
    messages: { success: string; error: string }
  ) => {
    try {
      const response = await apiTryCatch.patch('/team-project/user', {
        id: project.id,
        status,
      });
      toast.success(response?.data?.message || messages.success);
      void invalidateProjects();
    } catch (error) {
      toast.error(getApiErrorMessage(error, messages.error));
    }
  };

  const isOwner = user?.id === project.owner.id;
  // O owner ou o ADMIN mudam o status, com as mesmas regras na API (#945).
  const canManageStatus = isOwner || user?.role === ROLES.ADMIN;
  const stacks = project.stacks ?? [];
  const takenStacks = stacks.filter((stack) => stack.takenBy).length;
  const vacantStacks = stacks.length - takenStacks;

  // Projeto concluído tem a equipe congelada, nem o ADMIN designa (seção 6.2).
  const canAssign =
    user?.role === ROLES.ADMIN && project.status !== 'CONCLUIDO';

  // A produção pode começar com a equipe incompleta, desde que alguém já
  // tenha assumido uma stack. Para concluir, não pode sobrar vaga (seção 6.2).
  const canStart =
    canManageStatus && project.status === 'BUSCANDO' && takenStacks > 0;
  const inProduction = canManageStatus && project.status === 'EM_ANDAMENTO';
  const canComplete = inProduction && stacks.length > 0 && vacantStacks === 0;
  const showVacantHint = inProduction && vacantStacks > 0;

  return (
    <div className="flex flex-col gap-6 p-6">
      <Card className="gap-0 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {project.name}
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <div className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  {new Date(project.deadline).toLocaleDateString('pt-BR')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.siteUrl && (
              <a
                href={project.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary-light/50"
              >
                <ArrowUpRight aria-hidden className="h-4 w-4" />
                <span>Link do projeto</span>
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary-light/50"
              >
                <Github aria-hidden className="h-4 w-4" />
                <span>Repositório</span>
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            )}
            {user && user.id === project.owner.id && (
              <Button
                size="sm"
                onClick={() =>
                  router.push(`/dashboard/team-projects/${project.id}/edit`)
                }
              >
                Editar
              </Button>
            )}
            {canStart && (
              <Button
                size="sm"
                onClick={() =>
                  handleChangeStatus('EM_ANDAMENTO', {
                    success: 'Projeto em produção!',
                    error: 'Erro ao iniciar a produção',
                  })
                }
              >
                Iniciar produção
              </Button>
            )}
            {canComplete && (
              <Button
                size="sm"
                onClick={() =>
                  handleChangeStatus('CONCLUIDO', {
                    success: 'Projeto marcado como concluído!',
                    error: 'Erro ao concluir projeto',
                  })
                }
              >
                Marcar como Concluído
              </Button>
            )}
          </div>
        </div>
        {showVacantHint && (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {vacantStacks === 1
              ? 'Há 1 stack vaga.'
              : `Há ${vacantStacks} stacks vagas.`}{' '}
            {isOwner
              ? 'Para concluir, remova-as em Editar.'
              : 'Para concluir, quem criou o projeto precisa removê-las em Editar.'}
          </p>
        )}
      </Card>

      <Card className="gap-0 rounded-2xl bg-muted/70 p-4 shadow-none sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-[0.24em] text-muted-foreground uppercase">
            Skills
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {(project.skills ?? []).map((skill) =>
            skill.iconUrl ? (
              <div
                key={skill.id}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white p-1 shadow-sm"
                title={skill.name}
              >
                <Image
                  src={skill.iconUrl}
                  alt={skill.name}
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
              </div>
            ) : (
              <span
                key={skill.id}
                className="rounded-full border border-border bg-white px-3 py-1.5 text-sm font-medium text-foreground"
              >
                {skill.name}
              </span>
            )
          )}
        </div>
      </Card>

      <Card className="gap-0 rounded-2xl p-5">
        <h3 className="mb-3 text-xs font-semibold tracking-[0.24em] text-muted-foreground uppercase">
          Descrição
        </h3>
        <p className="max-w-4xl text-sm leading-7 wrap-break-word whitespace-pre-line text-muted-foreground">
          {project.description}
        </p>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-semibold tracking-[0.24em] text-muted-foreground uppercase">
            Stacks
          </h3>
          <span className="text-xs text-muted-foreground">
            {project.stacks?.length ?? 0} itens
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {(project.stacks ?? []).map((stack) => {
            const takenBy = stack.takenBy;
            const canRelease =
              takenBy && (takenBy.id === user?.id || user?.role === 'ADMIN');

            return (
              <Card
                key={stack.id}
                className={`rounded-xl border transition-colors ${
                  takenBy
                    ? 'border-primary/30 bg-primary-light/50'
                    : 'border-border bg-white hover:border-border'
                }`}
              >
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {stack.name}
                    </p>
                  </div>

                  {takenBy ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-2 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-primary">
                        <User className="h-3.5 w-3.5" />
                        <span>{takenBy.name}</span>
                      </div>
                      {canRelease && (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-8 px-3 text-xs"
                          onClick={() =>
                            handleReleaseStack(takenBy.stackTakenId)
                          }
                        >
                          Sair
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {canAssign && (
                        <AssignStackControl
                          stackName={stack.name}
                          onAssign={(userId) =>
                            handleAssignStack(stack, userId)
                          }
                        />
                      )}
                      <Button
                        size="sm"
                        className="h-8 px-3 text-xs"
                        onClick={() => handleTakeStack(stack)}
                      >
                        Entrar
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
