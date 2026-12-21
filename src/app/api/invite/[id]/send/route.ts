import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { logger } from '@/lib/logger';
import {
  InviteEmailError,
  sendInviteCodeEmail,
} from '@/lib/mail/send-invite-code-email';

const CONTEXT = 'POST /api/invite/[id]/send';

/**
 * Envia (ou reenvia) o convite por e-mail (#1178). Só ADMIN.
 *
 * O código do convite nunca vai para o log: os registros levam só o id do
 * convite e de quem enviou.
 */
export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await checkAuth({ requireAdmin: true });
  if (!auth.authorized || !auth.session) return auth.response;

  const { id } = await context.params;
  const adminId = auth.session.user.id;

  try {
    const invite = await prisma.invite.findUnique({ where: { id } });

    if (!invite) {
      return buildResponse({
        success: false,
        message: MESSAGES.INVITE.NOT_FOUND,
        status: 404,
      });
    }

    if (invite.used) {
      return buildResponse({
        success: false,
        message: MESSAGES.INVITE.ALREADY_USED,
        status: 409,
      });
    }

    // Convite que veio de um pedido de acesso: o e-mail cumprimenta pelo
    // primeiro nome. Convite criado à mão, sem pedido, cumprimenta sem nome.
    const request = await prisma.inviteRequest.findUnique({
      where: { email: invite.email },
      select: { name: true },
    });

    try {
      await sendInviteCodeEmail({
        email: invite.email,
        code: invite.code,
        role: invite.role,
        name: request?.name ?? null,
      });
    } catch (error) {
      if (error instanceof InviteEmailError) {
        logger.error('Invite email not sent', CONTEXT, {
          inviteId: id,
          adminId,
          error: error.message,
        });
        return buildResponse({
          success: false,
          message: MESSAGES.INVITE.EMAIL_FAILED,
          status: 502,
        });
      }
      throw error;
    }

    const updated = await prisma.invite.update({
      where: { id },
      data: { sentAt: new Date() },
      select: { id: true, sentAt: true },
    });

    // Quem envia passa a constar como autor só se o convite ainda não tiver
    // autor. A condição fica no próprio `where`, conferida pelo banco na hora
    // de gravar: dois envios ao mesmo tempo não trocam o autor já gravado.
    await prisma.invite.updateMany({
      where: { id, invitedBy: null },
      data: { invitedBy: adminId },
    });

    logger.info('Invite email sent', CONTEXT, { inviteId: id, adminId });

    return buildResponse({
      success: true,
      message: MESSAGES.INVITE.SENT,
      data: updated,
      status: 200,
    });
  } catch (error) {
    logger.error('Unexpected error sending invite', CONTEXT, {
      inviteId: id,
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.INVITE.INTERNAL_ERROR,
      status: 500,
    });
  }
}
