import type { FeedbackAttribute } from '@/lib/validations/feedback.schema';

// Formato de `GET /api/feedback/pending` como chega ao navegador: as datas vêm
// em texto (ISO). A regra que monta a resposta está em
// `src/lib/feedback-pending.service.ts`.

export interface PendingTeammate {
  id: string;
  name: string;
  avatar: string | null;
  /** Stacks que o colega assumiu no projeto. A avaliação é por pessoa. */
  stacks: string[];
}

export interface PendingFeedbackProject {
  projectId: string;
  projectName: string;
  windowClosesAt: string;
  teammatesCount: number;
  givenCount: number;
  requiredToRelease: number;
  remainingToRelease: number;
  pending: PendingTeammate[];
}

// Formato de `GET /api/feedback/received` como chega ao navegador. A regra de
// liberação que monta a resposta está em `src/lib/feedback-received.service.ts`.

/** `RELEASED`: liberado; `WAITING`: falta avaliar, prazo aberto; `CLOSED`: prazo encerrado sem o mínimo. */
export type ReceivedFeedbackStatus = 'RELEASED' | 'WAITING' | 'CLOSED';

export interface ReceivedFeedbackItem {
  id: string;
  attributes: FeedbackAttribute[];
  comment: string | null;
  publishedByReceiver: boolean;
}

export interface ReceivedFeedbackProject {
  projectId: string;
  projectName: string;
  /** `null` em projetos concluídos antes da #911. */
  windowClosesAt: string | null;
  status: ReceivedFeedbackStatus;
  releasedByRequest: boolean;
  receivedCount: number;
  teammatesCount: number;
  givenCount: number;
  requiredToRelease: number;
  remainingToRelease: number;
  /** Vazio enquanto não for `RELEASED`. */
  feedbacks: ReceivedFeedbackItem[];
}
