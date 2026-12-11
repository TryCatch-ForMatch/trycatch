export type ProjectStackLike = {
  id: string;
  stackId: string;
  percentage: number;
};

export type IncomingProjectStack = {
  stackId: string;
  // Opcional desde que o percentual saiu da interface (11/12/2026): sem ele,
  // a stack que já existe mantém o gravado e a nova entra com 0.
  percentage?: number;
};

export function planProjectStackChanges(
  existingStacks: ProjectStackLike[],
  incomingStacks: IncomingProjectStack[]
) {
  const incomingMap = new Map(
    incomingStacks.map((stack) => [stack.stackId, stack])
  );
  const existingMap = new Map(
    existingStacks.map((stack) => [stack.stackId, stack])
  );

  const toUpdate = existingStacks.flatMap((stack) => {
    const percentage = incomingMap.get(stack.stackId)?.percentage;
    return percentage === undefined ? [] : [{ id: stack.id, percentage }];
  });

  const toCreate = incomingStacks
    .filter((stack) => !existingMap.has(stack.stackId))
    .map((stack) => ({
      stackId: stack.stackId,
      percentage: stack.percentage ?? 0,
    }));

  const toDelete = existingStacks.filter(
    (stack) => !incomingMap.has(stack.stackId)
  );

  return { toUpdate, toCreate, toDelete };
}
