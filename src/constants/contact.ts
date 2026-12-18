// Tamanho máximo de cada campo do formulário de contato. A rota
// `/api/contact` recusa o que passar disso e o formulário usa os mesmos
// valores como `maxLength`.
export const CONTACT_LIMITS = {
  name: 100,
  // 254 é o tamanho máximo de um endereço de e-mail.
  email: 254,
  subject: 150,
  message: 5000,
} as const;
