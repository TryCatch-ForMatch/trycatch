import { z } from 'zod';

/**
 * Bio: até 500 caracteres. Usada no cadastro, no perfil, no admin e no
 * portfólio, para que o limite valga no formulário e no servidor (#1176).
 */
export const bioSchema = z.string().max(500, 'Máximo 500 caracteres');
