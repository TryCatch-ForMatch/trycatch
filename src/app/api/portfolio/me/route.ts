import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { z } from 'zod';
import {
  optionalWebUrlSchema,
  webUrlSchema,
} from '@/lib/validations/web-url.schema';
import { headlineSchema } from '@/lib/validations/headline.schema';
import {
  locationSchema,
  workModesSchema,
} from '@/lib/validations/opportunities.schema';
import { usernameSchema } from '@/lib/validations/username.schema';
import { bioSchema } from '@/lib/validations/bio.schema';
import { Prisma, type WorkMode } from '@prisma/client';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { listMyContributions } from '@/lib/project-contribution.service';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';

const CONTEXT_GET = 'GET /api/portfolio/me';
const CONTEXT_PATCH = 'PATCH /api/portfolio/me';

class UsernameTakenError extends Error {}

const updatePortfolioSchema = z.object({
  userName: usernameSchema.optional(),
  bio: bioSchema.optional(),
  avatar: z.url().optional(),
  github: optionalWebUrlSchema,
  linkedin: optionalWebUrlSchema,
  skills: z
    .array(
      z.union([
        z.string().min(1, 'ID inválido.'),
        z.object({ skillId: z.string().min(1, 'ID inválido.') }),
      ])
    )
    .optional(),
  certificates: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string().min(1, 'O título é obrigatório'),
        issuer: z.string().min(1, 'O emissor é obrigatório'),
        url: webUrlSchema,
        date: z.string().min(4, 'Data inválida (mes/ano)'),
        description: z.string().optional(),
      })
    )
    .optional(),
  showEmail: z.boolean().optional(),
  showGithub: z.boolean().optional(),
  showLinkedin: z.boolean().optional(),
  showCertificates: z.boolean().optional(),
  showProjects: z.boolean().optional(),
  showFeedback: z.boolean().optional(),
  portfolioPublic: z.boolean().optional(),
  headline: headlineSchema.optional(),
  openToWork: z.boolean().optional(),
  workModes: workModesSchema.optional(),
  location: locationSchema.optional(),
});

type PortfolioUpdateData = {
  userName?: string;
  bio?: string;
  avatar?: string | null;
  github?: string | null;
  linkedin?: string | null;
  showEmail?: boolean;
  showGithub?: boolean;
  showLinkedin?: boolean;
  showCertificates?: boolean;
  showProjects?: boolean;
  showFeedback?: boolean;
  portfolioPublic?: boolean;
  headline?: string | null;
  openToWork?: boolean;
  workModes?: WorkMode[];
  location?: string | null;
};

export async function GET() {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });

  if (!authorized || !session) return response;

  const userId = session.user.id;

  try {
    const portfolio = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        userName: true,
        name: true,
        email: true,
        github: true,
        linkedin: true,
        bio: true,
        headline: true,
        openToWork: true,
        workModes: true,
        location: true,
        avatar: true,
        showEmail: true,
        showGithub: true,
        showLinkedin: true,
        showCertificates: true,
        showProjects: true,
        showFeedback: true,
        portfolioPublic: true,
        skills: {
          include: { skill: true },
        },
        certificates: true,
        stacksTaken: {
          include: {
            stack: true,
            project: {
              select: { id: true, name: true, status: true },
            },
          },
        },
      },
    });

    if (!portfolio) {
      logger.warn('Authenticated user not found in DB', CONTEXT_GET, {
        userId,
      });
      return buildResponse({
        success: false,
        message: MESSAGES.USER.NOT_FOUND,
        status: 404,
      });
    }

    // Projetos concluídos com a contribuição e as skills para marcar (#1189).
    const contributions = await listMyContributions(userId);

    logger.info('Portfolio settings fetched', CONTEXT_GET, { userId });
    return NextResponse.json({ ...portfolio, contributions }, { status: 200 });
  } catch (error) {
    logger.error('Unexpected error fetching portfolio settings', CONTEXT_GET, {
      userId,
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.USER.INTERNAL_ERROR,
      status: 500,
    });
  }
}

export async function PATCH(request: NextRequest) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const userId = session.user.id;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
    });
  }

  const parsed = updatePortfolioSchema.safeParse(body);

  if (!parsed.success) {
    logger.warn('Validation failed', CONTEXT_PATCH, {
      userId,
      errors: parsed.error.format(),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      errors: parsed.error.format(),
      status: 400,
    });
  }

  const {
    userName,
    bio,
    avatar,
    github,
    linkedin,
    skills,
    certificates,
    showEmail,
    showGithub,
    showLinkedin,
    showCertificates,
    showProjects,
    showFeedback,
    portfolioPublic,
    headline,
    openToWork,
    workModes,
    location,
  } = parsed.data;

  try {
    const updateData: PortfolioUpdateData = {};

    if (userName !== undefined) updateData.userName = userName;
    if (bio !== undefined) updateData.bio = bio;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (github !== undefined) updateData.github = github || null;
    if (linkedin !== undefined) updateData.linkedin = linkedin || null;
    if (showEmail !== undefined) updateData.showEmail = showEmail;
    if (showGithub !== undefined) updateData.showGithub = showGithub;
    if (showLinkedin !== undefined) updateData.showLinkedin = showLinkedin;
    if (showCertificates !== undefined)
      updateData.showCertificates = showCertificates;
    if (showProjects !== undefined) updateData.showProjects = showProjects;
    if (showFeedback !== undefined) updateData.showFeedback = showFeedback;
    if (portfolioPublic !== undefined)
      updateData.portfolioPublic = portfolioPublic;
    if (headline !== undefined) updateData.headline = headline;
    if (openToWork !== undefined) updateData.openToWork = openToWork;
    if (workModes !== undefined) updateData.workModes = workModes;
    if (location !== undefined) updateData.location = location;

    // Tudo ou nada (#843): skills e certificados são trocados apagando e
    // criando de novo; se a criação falhasse fora de uma transação, a pessoa
    // ficaria sem os registros antigos e sem os novos.
    await prisma.$transaction(async (tx) => {
      if (Object.keys(updateData).length > 0) {
        try {
          await tx.user.update({ where: { id: userId }, data: updateData });
        } catch (error) {
          // `userName` é o único campo único deste update. O P2002 é tratado
          // aqui para não confundir com o de skills, na mesma transação.
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
          ) {
            throw new UsernameTakenError();
          }
          throw error;
        }
      }

      if (skills) {
        await tx.userSkill.deleteMany({ where: { userId } });
        await tx.userSkill.createMany({
          data: skills.map((s) => ({
            userId,
            skillId: typeof s === 'string' ? s : s.skillId,
          })),
        });
      }

      if (certificates) {
        await tx.userCertificate.deleteMany({ where: { userId } });
        await tx.userCertificate.createMany({
          data: certificates.map((c) => ({
            userId,
            title: c.title,
            issuer: c.issuer,
            url: c.url,
            date: c.date,
            description: c.description ?? '',
          })),
        });
      }
    });

    logger.info('Portfolio settings updated', CONTEXT_PATCH, {
      userId,
      fields: Object.keys(updateData),
      updatedSkills: !!skills,
      updatedCertificates: !!certificates,
    });

    return buildResponse({
      success: true,
      message: MESSAGES.USER.UPDATED,
      status: 200,
    });
  } catch (error) {
    if (error instanceof UsernameTakenError) {
      logger.warn('Username already taken', CONTEXT_PATCH, { userId });
      return buildResponse({
        success: false,
        message: MESSAGES.USER.USERNAME_TAKEN,
        status: 409,
      });
    }

    logger.error(
      'Unexpected error updating portfolio settings',
      CONTEXT_PATCH,
      {
        userId,
        error: error instanceof Error ? error.message : String(error),
      }
    );
    return buildResponse({
      success: false,
      message: MESSAGES.USER.INTERNAL_ERROR,
      status: 500,
    });
  }
}
