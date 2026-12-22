import { Button, Link, Section, Text } from '@react-email/components';
import { EmailLayout } from './layout/layout';
import { buttonStyle, codeStyle } from './layout/emails-styles';

export type InviteCodeEmailProps = {
  /** Primeiro nome de quem pediu o convite; sem nome, a saudação é "Olá!". */
  firstName: string | null;
  email: string;
  code: string;
  /** Cadastro já preenchido com e-mail, código e papel. */
  signupUrl: string;
  /** Página onde se digita o código, para quando o botão não funciona. */
  registerUrl: string;
};

export const INVITE_CODE_EMAIL_SUBJECT =
  'Seu acesso ao TryCatch foi aprovado 🐝';

/** E-mail com o código de convite (#1178). */
export function InviteCodeEmail({
  firstName,
  email,
  code,
  signupUrl,
  registerUrl,
}: InviteCodeEmailProps) {
  return (
    <EmailLayout
      title="Seu acesso foi aprovado"
      previewText="Seu pedido para participar do TryCatch 4Match foi aprovado."
      acceptsReplies
    >
      <Text>{firstName ? `Olá, ${firstName}!` : 'Olá!'}</Text>

      <Text>Seu pedido para participar do TryCatch 4Match foi aprovado.</Text>

      <Text>
        O TryCatch é uma plataforma colaborativa que conecta pessoas
        desenvolvedoras iniciantes, mentores e projetos reais, para ganhar
        experiência prática em equipe.
      </Text>

      <Section style={{ margin: '24px 0', textAlign: 'center' }}>
        <Button href={signupUrl} style={buttonStyle}>
          Criar minha conta
        </Button>
      </Section>

      <Text>
        Se o botão não funcionar, acesse{' '}
        <Link href={registerUrl}>{registerUrl}</Link> e use o código de convite:
      </Text>
      <Text>
        <span style={codeStyle}>{code}</span>
      </Text>

      <Text>
        O código é pessoal e vale só para o e-mail <strong>{email}</strong>, uma
        única vez.
      </Text>

      <Text>Ficou com alguma dúvida? É só responder este e-mail.</Text>

      <Text>
        Boas-vindas à comunidade!
        <br />
        Equipe TryCatch 🐝
      </Text>
    </EmailLayout>
  );
}
