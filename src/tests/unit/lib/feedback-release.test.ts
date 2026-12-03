import {
  FEEDBACK_RELEASE_MINIMUM,
  getRemainingToRelease,
  getRequiredToRelease,
} from '@/lib/feedback-release';

describe('regra do mínimo para liberar as avaliações recebidas', () => {
  it.each([
    [1, 1],
    [3, 3],
    [5, 5],
    [6, 5],
    [12, 5],
  ])('com %i colegas, exige %i avaliações', (teammates, required) => {
    expect(getRequiredToRelease(teammates)).toBe(required);
  });

  it('não exige nada sem colegas', () => {
    expect(getRequiredToRelease(0)).toBe(0);
  });

  it('usa 5 como mínimo acima de 5 colegas', () => {
    expect(FEEDBACK_RELEASE_MINIMUM).toBe(5);
  });

  it.each([
    [4, 0, 4],
    [4, 3, 1],
    [4, 4, 0],
    [8, 2, 3],
    [8, 5, 0],
    [8, 7, 0],
  ])(
    'com %i colegas e %i enviadas, faltam %i',
    (teammates, given, remaining) => {
      expect(getRemainingToRelease(teammates, given)).toBe(remaining);
    }
  );
});
