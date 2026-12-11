import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { buildResponse, MESSAGES } from '@/constants/messages';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { PUBLIC_USER_SELECT } from '@/lib/public-user-select';
import { userAvailabilitySchema } from '@/lib/validations/availability.schema';

export type { UserAvailabilityInput } from '@/lib/validations/availability.schema';

export async function GET() {
  const { authorized, response } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized) return response;

  try {
    const availabilities = await prisma.userAvailability.findMany({
      include: {
        // Sem e-mail, redes e bio: eles só aparecem por escolha da pessoa, no
        // portfólio (`showEmail`, `showGithub`, `showLinkedin`).
        user: {
          select: {
            ...PUBLIC_USER_SELECT,
            skills: {
              select: {
                skill: {
                  select: {
                    id: true,
                    name: true,
                    iconUrl: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(availabilities, { status: 200 });
  } catch (error) {
    logger.error(
      'Error fetching user availabilities',
      'GET /api/user-availability',
      { error: error instanceof Error ? error.message : String(error) }
    );
    return NextResponse.json(
      { message: 'Erro ao buscar disponibilidade dos usuários' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  try {
    const body = await req.json();
    const parsed = userAvailabilitySchema.safeParse(body);

    if (!parsed.success) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
      });
    }

    const { skills, availabilities } = parsed.data;
    const userId = session.user.id;

    await prisma.$transaction([
      // Replace all availability — delete existing then recreate
      prisma.userAvailability.deleteMany({ where: { userId } }),
      ...availabilities.map(({ weekday, startTime, endTime }) =>
        prisma.userAvailability.create({
          data: { userId, weekday, startTime, endTime },
        })
      ),
    ]);

    // Replace all skills — delete existing then recreate
    if (skills !== undefined) {
      await prisma.userSkill.deleteMany({ where: { userId } });
      if (skills.length > 0) {
        await prisma.userSkill.createMany({
          data: skills.map((skillId) => ({ userId, skillId })),
          skipDuplicates: true,
        });
      }
    }

    return buildResponse({
      success: true,
      message: MESSAGES.USER_AVAILABILITY.CREATED,
      status: 201,
    });
  } catch (error) {
    logger.error(
      'Error creating user availability',
      'POST /api/user-availability',
      { error: error instanceof Error ? error.message : String(error) }
    );
    return buildResponse({
      success: false,
      message: MESSAGES.USER_AVAILABILITY.INTERNAL_ERROR,
      status: 500,
      errors: ['Erro ao criar disponibilidade'],
    });
  }
}
