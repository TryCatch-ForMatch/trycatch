import {
  v2 as cloudinary,
  UploadApiResponse,
  UploadApiErrorResponse,
} from 'cloudinary';
import { NextRequest } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { ROLE_GROUPS, ROLES } from '@/lib/roles';
import { buildResponse, MESSAGES } from '@/constants/messages';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import {
  AVATAR_MAX_SIZE,
  AVATAR_MESSAGES,
  AVATAR_TYPES,
} from '@/lib/validations/avatar.schema';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export async function POST(req: NextRequest) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const requestedUserId = formData.get('userId');
    const ownerId =
      typeof requestedUserId === 'string' && requestedUserId
        ? requestedUserId
        : session.user.id;

    if (!file) {
      return buildResponse({
        success: false,
        message: 'Nenhum arquivo enviado.',
        status: 400,
      });
    }

    if (ownerId !== session.user.id) {
      if (session.user.role !== ROLES.ADMIN) {
        return buildResponse({
          success: false,
          message: MESSAGES.AUTH.UNAUTHORIZED,
          status: 403,
          errors: { authorization: ['Ação não permitida'] },
        });
      }

      const owner = await prisma.user.findUnique({
        where: { id: ownerId },
        select: { id: true },
      });

      if (!owner) {
        return buildResponse({
          success: false,
          message: MESSAGES.USER.NOT_FOUND,
          status: 404,
        });
      }
    }

    // Primeira barreira. O `type` vem do cliente e pode ser forjado — a
    // validação real de conteúdo fica com o Cloudinary, via `resource_type`.
    if (!AVATAR_TYPES.includes(file.type)) {
      return buildResponse({
        success: false,
        message: AVATAR_MESSAGES.invalidType,
        status: 400,
      });
    }

    if (file.size > AVATAR_MAX_SIZE) {
      return buildResponse({
        success: false,
        message: AVATAR_MESSAGES.tooLarge,
        status: 400,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: 'avatars',
            resource_type: 'image',
            // Amarra o arquivo à conta dona do avatar: só o ADMIN grava no
            // avatar de outra pessoa, e cada conta tem um único arquivo.
            public_id: ownerId,
            overwrite: true,
            // Recorte centrado no rosto, com zoom abaixo de 1 para deixar
            // aparecer mais da foto em volta: com o zoom padrão, o recorte
            // fechava demais no rosto.
            transformation: [
              {
                width: 300,
                height: 300,
                crop: 'thumb',
                gravity: 'face',
                zoom: 0.6,
              },
            ],
          },
          (
            error: UploadApiErrorResponse | undefined,
            result: UploadApiResponse | undefined
          ) => {
            if (error || !result) reject(error || new Error('Upload failed'));
            else resolve(result);
          }
        )
        .end(buffer);
    });

    return buildResponse({
      success: true,
      message: 'Imagem enviada com sucesso.',
      data: { url: result.secure_url },
      status: 200,
    });
  } catch (error) {
    logger.error('Erro ao enviar avatar:', 'POST /api/upload/avatar', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: 'Erro interno ao enviar a imagem.',
      status: 500,
    });
  }
}
