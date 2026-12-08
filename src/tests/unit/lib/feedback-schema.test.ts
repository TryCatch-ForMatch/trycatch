import { FeedbackAttrEnum } from '@prisma/client';
import {
  FEEDBACK_ATTRIBUTES,
  createFeedbackSchema,
  updateFeedbackPublicationSchema,
} from '@/lib/validations/feedback.schema';

describe('createFeedbackSchema', () => {
  it('usa a mesma lista de comportamentos do banco', () => {
    expect([...FEEDBACK_ATTRIBUTES].sort()).toEqual(
      Object.values(FeedbackAttrEnum).sort()
    );
  });

  it('preenche os valores padrão', () => {
    const result = createFeedbackSchema.parse({
      projectId: 'project-1',
      toUserId: 'user-2',
    });

    expect(result).toEqual({
      projectId: 'project-1',
      toUserId: 'user-2',
      attributes: [],
      comment: undefined,
    });
  });

  it('trata texto em branco como sem texto', () => {
    const result = createFeedbackSchema.parse({
      projectId: 'project-1',
      toUserId: 'user-2',
      comment: '   ',
    });

    expect(result.comment).toBeUndefined();
  });

  it('ignora a antiga autorização de publicação', () => {
    const result = createFeedbackSchema.parse({
      projectId: 'project-1',
      toUserId: 'user-2',
      comment: 'Ajudou muito na revisão.',
      publicationAllowed: true,
    });

    expect(result).not.toHaveProperty('publicationAllowed');
  });
});

describe('updateFeedbackPublicationSchema', () => {
  it.each([true, false])('aceita published = %s', (published) => {
    expect(updateFeedbackPublicationSchema.parse({ published })).toEqual({
      published,
    });
  });

  it.each([{}, { published: 'true' }, { published: 1 }])(
    'recusa %p',
    (payload) => {
      expect(updateFeedbackPublicationSchema.safeParse(payload).success).toBe(
        false
      );
    }
  );
});
