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
