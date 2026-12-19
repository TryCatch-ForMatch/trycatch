import { z } from 'zod';

/** Mensagem de erro dos campos de link web. */
export const WEB_URL_MESSAGE =
  'Use um link que comece com http:// ou https://.';

/**
 * Link web: só `http://` ou `https://`. Para campos que viram `href` em telas
 * vistas por outras pessoas, como os links do projeto no portfólio público.
 */
export const webUrlSchema = z.url({
  protocol: /^https?$/,
  error: WEB_URL_MESSAGE,
});

/** Link web opcional: vazio vale como "sem link". */
export const optionalWebUrlSchema = webUrlSchema.optional().or(z.literal(''));
