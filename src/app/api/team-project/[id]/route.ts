import { prisma } from '@/lib/prisma';
import { ProjectStatus, type Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { z } from 'zod';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { checkProjectStatus } from '@/lib/check-project-status';
import { ROLE_GROUPS } from '@/lib/roles';
import { optionalWebUrlSchema } from '@/lib/validations/web-url.schema';
import { logger } from '@/lib/logger';
import { planProjectStackChanges } from '@/lib/project-stack-update';

const idSchema = z.string().min(25, 'ID inválido').max(36, 'ID inválido');
// Valor e percentual saíram da interface em 11/12/2026 (melhoria futura,
// `docs/02 - produto/backlog-melhorias-futuras.md`). A API ainda os aceita,
// mas não exige: sem eles, a edição mantém o que já está gravado.
//
// Não há `status` no schema: a edição mantém o status atual, e um `status`
// enviado é descartado. O status só muda pelo PATCH /api/team-project/user e
// pelo recálculo automático, que não gravam `completedAt` de novo num projeto
// concluído (gestão de projetos, seção 6.2; #1022).
const updateProjectSchema = z.object({
  name: z.string().min(1, 'O nome é obrigatório.'),
  description: z.string().min(1, 'A descrição é obrigatória.'),
  deadline: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Data inválida.',
  }),
  totalValue: z
    .number({
      error: 'Valor total deve ser um número.',
    })
    .optional(),
  skills: z.array(z.string().min(1, 'ID inválido.')),
  github: optionalWebUrlSchema,
  siteUrl: optionalWebUrlSchema,
  stacks: z
    .array(
      z.object({
        // Vaga do projeto: string se já existe, null se é nova. Ver
        // `IncomingProjectStack` em `src/lib/project-stack-update.ts`.
        id: z.string().min(1, 'ID inválido.').nullable().optional(),
        stackId: z.string().min(1, 'ID inválido.'),
        percentage: z.number().min(0).max(100).optional(),
      })
    )
    // Como no formulário. Sem esta regra, uma edição sem `stacks` apagava
    // todas as vagas e quem as assumiu (#1112).
    .min(1, 'Selecione pelo menos uma stack.'),
});

type StructuralProjectState = {
  name: string;
  deadline: Date;
  totalValue: number;
  skills: { skillId: string }[];
  stacks: { id: string; stackId: string; percentage: number }[];
};

type IncomingProjectState = z.infer<typeof updateProjectSchema>;

function sortedValues(values: string[]) {
  return [...values].sort((first, second) => first.localeCompare(second));
}

function hasSameSkills(
  existingSkills: StructuralProjectState['skills'],
  incomingSkills: string[]
) {
  const existing = sortedValues(existingSkills.map((skill) => skill.skillId));
  const incoming = sortedValues(incomingSkills);

  return (
    existing.length === incoming.length &&
    existing.every((skillId, index) => skillId === incoming[index])
  );
}

function hasSameStacks(
  existingStacks: StructuralProjectState['stacks'],
  incomingStacks: NonNullable<IncomingProjectState['stacks']>
) {
  const { toCreate, toDelete, toUpdate } = planProjectStackChanges(
    existingStacks,
    incomingStacks
  );
  const percentageById = new Map(
    existingStacks.map((stack) => [stack.id, stack.percentage])
  );

  // Percentual ausente mantém o gravado, então não conta como mudança.
  return (
    toCreate.length === 0 &&
    toDelete.length === 0 &&
    toUpdate.every((stack) => percentageById.get(stack.id) === stack.percentage)
  );
}

function hasStructuralProjectChanges(
  existing: StructuralProjectState,
  incoming: IncomingProjectState
) {
  const incomingStacks = incoming.stacks ?? [];

  return (
    existing.name !== incoming.name ||
    existing.deadline.getTime() !== new Date(incoming.deadline).getTime() ||
    (incoming.totalValue !== undefined &&
      existing.totalValue !== incoming.totalValue) ||
    !hasSameSkills(existing.skills, incoming.skills) ||
    !hasSameStacks(existing.stacks, incomingStacks)
  );
}

async function applyProjectStackChanges(
  tx: Prisma.TransactionClient,
  projectId: string,
  incomingStacks: NonNullable<IncomingProjectState['stacks']>
) {
  const existingStacks = await tx.projectStack.findMany({
    where: { projectId },
    select: { id: true, stackId: true, percentage: true },
  });

  const { toUpdate, toCreate, toDelete } = planProjectStackChanges(
    existingStacks,
    incomingStacks
  );

  for (const stackToDelete of toDelete) {
    await tx.stackTaken.deleteMany({
      where: { projectStackId: stackToDelete.id },
    });
    await tx.projectStack.delete({ where: { id: stackToDelete.id } });
  }

  for (const stackToUpdate of toUpdate) {
    await tx.projectStack.update({
      where: { id: stackToUpdate.id },
      data: { percentage: stackToUpdate.percentage },
    });
  }

  for (const stackToCreate of toCreate) {
    await tx.projectStack.create({
      data: {
        projectId,
        stackId: stackToCreate.stackId,
        percentage: stackToCreate.percentage,
      },
    });
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const { id } = params;

  const idParse = idSchema.safeParse(id);

  if (!idParse.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_ID,
      status: 400,
    });
  }
  const projectId = idParse.data;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        owner: { select: { id: true, name: true, avatar: true } },
        skills: { include: { skill: true } },
        stacks: {
          include: {
            stack: true,
            StackTaken: {
              include: {
                user: { select: { id: true, name: true, avatar: true } },
              },
            },
          },
        },
      },
    });

    if (!project) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.NOT_FOUND,
        status: 404,
      });
    }

    const formatted = {
      id: project.id,
      name: project.name,
      description: project.description,
      github: project.github || null,
      siteUrl: project.siteUrl || null,
      deadline: project.deadline.toISOString(),
      totalValue: project.totalValue,
      status: project.status,
      owner: project.owner,
      skills: project.skills.map((ps) => ({
        id: ps.skill.id,
        name: ps.skill.name,
        iconUrl: ps.skill.iconUrl,
      })),
      stacks: project.stacks.map((s) => {
        const taken = s.StackTaken[0]; // só pode haver 1 taken por stack
        return {
          id: s.id,
          stackId: s.stackId,
          name: s.stack.name,
          percentage: s.percentage,
          takenBy: taken
            ? {
                id: taken.user.id,
                name: taken.user.name,
                avatar: taken.user.avatar,
                stackTakenId: taken.id,
              }
            : null,
        };
      }),
    };

    return NextResponse.json(formatted, { status: 200 });
  } catch (error) {
    logger.error('Erro ao buscar projeto:', 'GET /api/team-project/[id]', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.PROJECT.INTERNAL_ERROR,
      status: 500,
      errors: [error instanceof Error ? error.message : String(error)],
    });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const idParse = idSchema.safeParse(params.id);

  if (!idParse.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_ID,
      status: 400,
    });
  }

  const projectId = idParse.data;

  const body = await request.json();
  const parse = updateProjectSchema.safeParse(body);
  if (!parse.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
      errors: parse.error.issues.map((e) => e.message),
    });
  }

  try {
    const existing = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        skills: { select: { skillId: true } },
        stacks: { select: { id: true, stackId: true, percentage: true } },
        stacksTaken: { select: { id: true }, take: 1 },
      },
    });

    if (!existing) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.NOT_FOUND,
        status: 404,
      });
    }

    if (existing.ownerId !== session.user.id && session.user.role !== 'ADMIN') {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: ['Você não tem permissão para editar este projeto.'],
      });
    }

    const {
      name,
      description,
      deadline,
      totalValue,
      skills,
      stacks,
      github,
      siteUrl,
    } = parse.data;

    const { invalidIds } = planProjectStackChanges(existing.stacks, stacks);
    if (invalidIds.length > 0) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
        errors: [
          'Há vagas que não pertencem a este projeto ou estão repetidas.',
        ],
      });
    }

    // Projeto concluído: a equipe fica congelada, porque é ela quem avalia e é
    // avaliada no ciclo de feedback. As vagas não mudam (nem para o ADMIN);
    // os outros campos continuam editáveis (#985).
    const isCompleted = existing.status === ProjectStatus.CONCLUIDO;
    if (isCompleted && !hasSameStacks(existing.stacks, stacks)) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.COMPLETED_STACKS_LOCKED,
        status: 400,
      });
    }

    // ------------------------------------------------------------------
    // Bloqueio de edição estrutural — TEMPORARIAMENTE DESATIVADO
    //
    // A regra impedia alterar o projeto depois que alguém assumisse uma stack.
    // Ela está desligada até a plataforma entrar em operação de fato, por dois
    // motivos:
    //
    // 1. O escopo estava largo demais: `hasStructuralProjectChanges` considera
    //    nome, prazo e valor total como "estrutura", travando edições que não
    //    têm relação com a composição da equipe.
    //
    // 2. A comparação de prazo gera falso positivo. O formulário carrega a data
    //    como `deadline.split('T')[0]`, perdendo a hora; o banco guarda o
    //    timestamp completo. Os dois nunca coincidem, então abrir a tela e
    //    salvar sem mudar nada já disparava o bloqueio.
    //
    // Ao reativar, corrija os dois pontos antes.
    // ------------------------------------------------------------------
    const BLOQUEAR_EDICAO_APOS_FORMACAO_DE_EQUIPE = false;

    if (
      BLOQUEAR_EDICAO_APOS_FORMACAO_DE_EQUIPE &&
      existing.stacksTaken.length > 0 &&
      hasStructuralProjectChanges(existing, parse.data)
    ) {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: [
          'Não é permitido alterar estrutura do projeto após formação da equipe.',
        ],
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (!isCompleted) {
        await applyProjectStackChanges(tx, projectId, stacks);
      }

      return tx.project.update({
        where: { id: projectId },
        data: {
          name,
          description,
          deadline: new Date(deadline),
          totalValue,
          github: github || null,
          // Omitido, o link fica como está: formulários que ainda não enviam
          // o campo não apagam o link (#1146).
          ...(siteUrl !== undefined && { siteUrl: siteUrl || null }),
          skills: {
            deleteMany: {},
            create: skills?.map((skillId: string) => ({
              skill: { connect: { id: skillId } },
            })),
          },
        },
      });
    });

    // O recálculo pode promover o status depois da gravação (por exemplo,
    // BUSCANDO → EM_ANDAMENTO quando todas as vagas ficam assumidas). A
    // resposta traz o status e a data de início (#1188) que ficaram gravados.
    await checkProjectStatus(projectId);
    const current = await prisma.project.findUnique({
      where: { id: projectId },
      select: { status: true, startedAt: true },
    });

    return NextResponse.json(
      {
        ...updated,
        status: current?.status ?? updated.status,
        startedAt: current ? current.startedAt : updated.startedAt,
      },
      { status: 200 }
    );
  } catch (error) {
    logger.error('Erro ao atualizar projeto:', 'PUT /api/team-project/[id]', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.PROJECT.INTERNAL_ERROR,
      status: 500,
      errors: [error instanceof Error ? error.message : String(error)],
    });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const idParse = idSchema.safeParse(params.id);

  if (!idParse.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_ID,
      status: 400,
    });
  }

  const projectId = idParse.data;

  try {
    const existing = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!existing) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.NOT_FOUND,
        status: 404,
      });
    }

    if (existing.ownerId !== session.user.id && session.user.role !== 'ADMIN') {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: ['Você não tem permissão para deletar este projeto.'],
      });
    }

    // Projeto concluído sustenta o feedback e o portfólio de quem participou:
    // ninguém o exclui, nem o ADMIN (#985).
    if (existing.status === ProjectStatus.CONCLUIDO) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.COMPLETED_CANNOT_DELETE,
        status: 400,
      });
    }

    await prisma.projectSkill.deleteMany({ where: { projectId } });
    await prisma.projectStack.deleteMany({ where: { projectId } });
    await prisma.project.delete({ where: { id: projectId } });

    return buildResponse({
      success: true,
      message: MESSAGES.PROJECT.DELETED,
      status: 200,
    });
  } catch (error) {
    logger.error('Erro ao deletar projeto:', 'DELETE /api/team-project/[id]', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.PROJECT.INTERNAL_ERROR,
      status: 500,
      errors: [error instanceof Error ? error.message : String(error)],
    });
  }
}
