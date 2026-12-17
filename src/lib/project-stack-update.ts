export type ProjectStackLike = {
  id: string;
  stackId: string;
  percentage: number;
};

export type IncomingProjectStack = {
  // Vaga do projeto (`ProjectStack.id`), não a stack. Um projeto pode ter a
  // mesma stack mais de uma vez, cada vaga assumida por uma pessoa (#1102):
  // - string: vaga que já existe;
  // - null: vaga nova;
  // - ausente: pedido antigo, sem o campo. A vaga é procurada pela stack,
  //   para não apagar as vagas (e quem as assumiu) de quem ainda usa a tela
  //   antiga.
  id?: string | null;
  stackId: string;
  // Opcional desde que o percentual saiu da interface (11/12/2026): sem ele,
  // a stack que já existe mantém o gravado e a nova entra com 0.
  percentage?: number;
};

export function planProjectStackChanges(
  existingStacks: ProjectStackLike[],
  incomingStacks: IncomingProjectStack[]
) {
  const existingById = new Map(
    existingStacks.map((stack) => [stack.id, stack])
  );
  const kept = new Set<string>();
  const invalidIds: string[] = [];

  const toUpdate: { id: string; percentage: number }[] = [];
  const toCreate: { stackId: string; percentage: number }[] = [];

  const keep = (existing: ProjectStackLike, incoming: IncomingProjectStack) => {
    kept.add(existing.id);
    if (incoming.percentage !== undefined) {
      toUpdate.push({ id: existing.id, percentage: incoming.percentage });
    }
  };

  const create = (incoming: IncomingProjectStack) => {
    toCreate.push({
      stackId: incoming.stackId,
      percentage: incoming.percentage ?? 0,
    });
  };

  // 1. Vagas identificadas pelo id.
  for (const incoming of incomingStacks) {
    if (typeof incoming.id !== 'string') continue;

    const existing = existingById.get(incoming.id);
    if (!existing || kept.has(existing.id)) {
      invalidIds.push(incoming.id);
      continue;
    }

    if (existing.stackId === incoming.stackId) {
      keep(existing, incoming);
    } else {
      // Trocar a stack de uma vaga libera a vaga: a antiga sai (com quem a
      // assumiu) e entra uma nova, vaga.
      create(incoming);
    }
  }

  // 2. Vagas novas e pedidos antigos, sem id.
  for (const incoming of incomingStacks) {
    if (typeof incoming.id === 'string') continue;

    if (incoming.id === undefined) {
      const sameStack = existingStacks.find(
        (stack) => stack.stackId === incoming.stackId && !kept.has(stack.id)
      );
      if (sameStack) {
        keep(sameStack, incoming);
        continue;
      }
    }

    create(incoming);
  }

  const toDelete = existingStacks.filter((stack) => !kept.has(stack.id));

  return { toUpdate, toCreate, toDelete, invalidIds };
}
