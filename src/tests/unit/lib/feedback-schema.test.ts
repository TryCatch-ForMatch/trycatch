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
      publicationAllowed: false,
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

  it('aceita autorização de publicação quando há texto', () => {
    const result = createFeedbackSchema.safeParse({
      projectId: 'project-1',
      toUserId: 'user-2',
      comment: 'Ajudou muito na revisão.',
      publicationAllowed: true,
    });

    expect(result.success).toBe(true);
  });

  it('recusa autorização de publicação sem texto', () => {
    const result = createFeedbackSchema.safeParse({
      projectId: 'project-1',
      toUserId: 'user-2',
      publicationAllowed: true,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['publicationAllowed']);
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
