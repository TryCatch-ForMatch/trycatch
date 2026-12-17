import { planProjectStackChanges } from '@/lib/project-stack-update';

describe('planProjectStackChanges', () => {
  it('preserves existing stack links when a stack remains but its percentage changes', () => {
    const existingStacks = [
      { id: 'ps-1', stackId: 'stack-1', percentage: 10 },
      { id: 'ps-2', stackId: 'stack-2', percentage: 20 },
    ];

    const incomingStacks = [
      { stackId: 'stack-1', percentage: 60 },
      { stackId: 'stack-3', percentage: 40 },
    ];

    const result = planProjectStackChanges(existingStacks, incomingStacks);

    expect(result.toUpdate).toEqual([{ id: 'ps-1', percentage: 60 }]);
    expect(result.toCreate).toEqual([{ stackId: 'stack-3', percentage: 40 }]);
    expect(result.toDelete).toEqual([
      { id: 'ps-2', stackId: 'stack-2', percentage: 20 },
    ]);
  });

  it('sem percentual, mantém o gravado nas stacks que ficam e cria as novas com 0', () => {
    const existingStacks = [
      { id: 'ps-1', stackId: 'stack-1', percentage: 60 },
      { id: 'ps-2', stackId: 'stack-2', percentage: 40 },
    ];

    const result = planProjectStackChanges(existingStacks, [
      { stackId: 'stack-1' },
      { stackId: 'stack-3' },
    ]);

    expect(result.toUpdate).toEqual([]);
    expect(result.toCreate).toEqual([{ stackId: 'stack-3', percentage: 0 }]);
    expect(result.toDelete).toEqual([
      { id: 'ps-2', stackId: 'stack-2', percentage: 40 },
    ]);
  });
});

// Vagas identificadas pelo id (#1102): o mesmo projeto pode ter a mesma stack
// mais de uma vez, cada vaga de uma pessoa.
describe('planProjectStackChanges — vagas pelo id', () => {
  const frontA = { id: 'ps-front-a', stackId: 'front', percentage: 0 };
  const frontB = { id: 'ps-front-b', stackId: 'front', percentage: 0 };
  const back = { id: 'ps-back', stackId: 'back', percentage: 0 };

  it('cria uma segunda vaga da mesma stack e mantém a que já existe', () => {
    const result = planProjectStackChanges(
      [frontA],
      [
        { id: null, stackId: 'front' },
        { id: 'ps-front-a', stackId: 'front' },
      ]
    );

    expect(result.toCreate).toEqual([{ stackId: 'front', percentage: 0 }]);
    expect(result.toDelete).toEqual([]);
    expect(result.invalidIds).toEqual([]);
  });

  it('remove só a vaga tirada quando há duas da mesma stack', () => {
    const result = planProjectStackChanges(
      [frontA, frontB, back],
      [
        { id: 'ps-front-a', stackId: 'front' },
        { id: 'ps-back', stackId: 'back' },
      ]
    );

    expect(result.toCreate).toEqual([]);
    expect(result.toDelete).toEqual([frontB]);
  });

  it('trocar a stack de uma vaga remove a antiga e cria uma nova', () => {
    const result = planProjectStackChanges(
      [frontA],
      [{ id: 'ps-front-a', stackId: 'back' }]
    );

    expect(result.toDelete).toEqual([frontA]);
    expect(result.toCreate).toEqual([{ stackId: 'back', percentage: 0 }]);
  });

  it('tirar uma vaga e adicionar outra da mesma stack não reaproveita a antiga', () => {
    const result = planProjectStackChanges(
      [frontA],
      [{ id: null, stackId: 'front' }]
    );

    expect(result.toDelete).toEqual([frontA]);
    expect(result.toCreate).toEqual([{ stackId: 'front', percentage: 0 }]);
  });

  it('recusa id de outro projeto e id repetido', () => {
    const result = planProjectStackChanges(
      [frontA],
      [
        { id: 'ps-front-a', stackId: 'front' },
        { id: 'ps-front-a', stackId: 'front' },
        { id: 'ps-de-outro-projeto', stackId: 'back' },
      ]
    );

    expect(result.invalidIds).toEqual(['ps-front-a', 'ps-de-outro-projeto']);
  });

  it('pedido antigo, sem id, casa as vagas pela stack uma a uma', () => {
    const result = planProjectStackChanges(
      [frontA, frontB],
      [{ stackId: 'front' }, { stackId: 'front' }, { stackId: 'front' }]
    );

    expect(result.toDelete).toEqual([]);
    expect(result.toCreate).toEqual([{ stackId: 'front', percentage: 0 }]);
  });
});
