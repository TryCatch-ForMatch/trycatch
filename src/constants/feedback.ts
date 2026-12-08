import type { FeedbackAttribute } from '@/lib/validations/feedback.schema';

// Textos da avaliação da equipe. Fonte: `docs/02 - produto/feedback/
// feedback-reputacao.md` (seções 5.1, 7 e 8) e `docs/01 - estrategia/
// governanca-dados/governanca-dados-lgpd.md` (seção 6.5). Mudou lá, muda aqui.

/** Selo e significado de cada comportamento (seção 5.1). */
export const FEEDBACK_ATTRIBUTE_LABELS: Record<
  FeedbackAttribute,
  { emoji: string; label: string; description: string }
> = {
  COMUNICA_IMPEDIMENTOS: {
    emoji: '🗣️',
    label: 'Avisa antes de travar',
    description: 'Comunicou bloqueio ou atraso com antecedência útil',
  },
  ENTREGA_O_COMBINADO: {
    emoji: '📦',
    label: 'Entrega o que assume',
    description: 'Cumpriu o que assumiu, no escopo e no prazo combinados',
  },
  ENCARA_STACK_NOVA: {
    emoji: '🧗',
    label: 'Encara stack que não conhecia',
    description: 'Assumiu uma tecnologia que ainda não conhecia e entregou',
  },
  APOIA_A_EQUIPE: {
    emoji: '🤝',
    label: 'Ajuda a equipe a avançar',
    description: 'Ajudou colega, revisou trabalho de outro, destravou alguém',
  },
  PERGUNTA_ANTES_DE_DECIDIR: {
    emoji: '🧭',
    label: 'Pergunta antes de decidir',
    description: 'Não inventou regra de negócio por conta própria',
  },
  RECEBE_REVISAO: {
    emoji: '🔄',
    label: 'Ouve a crítica e ajusta',
    description: 'Absorveu crítica técnica e seguiu, sem parar o fluxo',
  },
  ADAPTA_A_MUDANCA: {
    emoji: '🛠️',
    label: 'Se ajusta quando o plano muda',
    description: 'Seguiu produzindo quando escopo ou prazo mudaram',
  },
};

/** Para onde vai o pedido de liberação depois do prazo (seção 8). */
export const FEEDBACK_CONTACT_EMAIL = 'contato@trycatch.app.br';

export const FEEDBACK_NOTICES = {
  /** Aviso obrigatório da seção 8, no topo da tela. */
  window:
    'Você tem 14 dias para avaliar a sua equipe. As avaliações que você recebeu neste projeto só ficam visíveis, para você e no seu portfólio, depois que você avaliar. Se o prazo passar, será preciso pedir a liberação pelo e-mail contato@trycatch.app.br, explicando o motivo.',
  /** Seção 7: a identidade não aparece, mas fica registrada. */
  identity:
    'Seu nome não aparece para a pessoa avaliada nem no portfólio dela, mas fica registrado na plataforma.',
  /** Seção 10.1, passo 7. */
  noEdit: 'Depois de enviada, a avaliação não pode ser editada nem apagada.',
  /** Seção 6.5 da governança de dados. */
  accountDeletion:
    'As avaliações que você deixa para outras pessoas permanecem na plataforma mesmo que você encerre sua conta, sem sua identificação. As avaliações que você recebeu são apagadas junto com a conta.',
} as const;
