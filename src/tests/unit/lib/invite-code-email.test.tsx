/**
 * @jest-environment node
 */

// O `render` do React Email usa import dinâmico, que o Jest não roda sem
// flag experimental; o HTML do React basta para conferir o conteúdo.
import { renderToStaticMarkup } from 'react-dom/server';
import { InviteCodeEmail } from '@/lib/mail/templates/invite-code';
import { firstNameOf } from '@/lib/mail/send-invite-code-email';

const SIGNUP_URL =
  'https://www.trycatch.app.br/signup?email=ana%40email.com&inviteCode=abc123def456&role=USER';

function emailHtml(firstName: string | null = 'Ana') {
  return {
    html: renderToStaticMarkup(
      InviteCodeEmail({
        firstName,
        email: 'ana@email.com',
        code: 'abc123def456',
        signupUrl: SIGNUP_URL,
        registerUrl: 'https://www.trycatch.app.br/register',
      })
    ),
  };
}

describe('InviteCodeEmail (#1178)', () => {
  it('o botão leva ao cadastro com e-mail, código e papel', async () => {
    const { html } = emailHtml();

    expect(html).toContain('Criar minha conta');
    expect(html).toContain(SIGNUP_URL.replace(/&/g, '&amp;'));
  });

  it('mostra o código no corpo, para quem preferir digitar', async () => {
    const { html } = emailHtml();

    expect(html).toContain('abc123def456');
    expect(html).toContain('https://www.trycatch.app.br/register');
    expect(html).toContain('ana@email.com');
  });

  it('cumprimenta pelo primeiro nome ou sem nome', async () => {
    expect(emailHtml('Ana').html).toContain('Olá, Ana!');
    expect(emailHtml(null).html).toContain('Olá!');
  });

  it('convida a responder sem o aviso de "não responda" do rodapé', () => {
    const { html } = emailHtml();

    expect(html).toContain('É só responder este e-mail.');
    expect(html).not.toContain('Não responda a esta mensagem');
  });

  it('usa fonte sem serifa', async () => {
    expect(emailHtml().html).toContain('Arial, sans-serif');
  });
});

describe('firstNameOf', () => {
  it.each([
    ['Ana Paula Souza', 'Ana'],
    ['  Bruno  ', 'Bruno'],
    ['', null],
    [null, null],
  ])('%p vira %p', (name, expected) => {
    expect(firstNameOf(name)).toBe(expected);
  });
});
