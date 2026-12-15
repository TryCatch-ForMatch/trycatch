# Etapa 8 — Entrega

> **Em uma frase:** coloque o sistema no ar, explique como usar e
> apresente o que foi feito a quem tem o problema.

## O que é

Entregar é fazer o sistema chegar a quem precisa dele. São três partes:

| Parte | A pergunta | Nível |
|---|---|---|
| **Publicação** | Como o sistema sai do computador da equipe e fica no ar? | Essencial |
| **Documentação** | Como alguém usa o sistema, e como alguém cuida dele depois? | Essencial (uso) e Completo (manutenção) |
| **Apresentação** | Como mostrar o que foi feito a quem tem o problema? | Completo |

### Publicar (fazer o deploy)

**Deploy** é colocar o sistema num servidor, com um endereço que qualquer
pessoa abre no navegador. Existem serviços com plano gratuito para cada
peça do desenho da etapa 2:

| Peça | O que procurar |
|---|---|
| **Site que só mostra informação** | Hospedagem de sites estáticos, que publica direto do repositório. |
| **Front-end com back-end** | Plataformas que fazem o deploy a cada merge na branch principal. |
| **Banco de dados** | Serviços de banco com plano gratuito. |

**Para escolher,** volte às perguntas da etapa 2: o serviço aceita a stack
do projeto? Os limites do plano gratuito dão conta? Os limites mudam com
o tempo: confira antes de decidir.

### Variáveis de ambiente e segredos

O sistema no ar precisa das mesmas configurações do `.env` da etapa 5: o
endereço do banco, as chaves dos serviços externos. Elas **nunca** vão para
o repositório. Cada serviço de hospedagem tem um painel para cadastrá-las.

- **Guarde no repositório um `.env.example`:** o nome de cada variável,
  sem o valor. Assim quem chega sabe o que precisa configurar.
- **Use valores diferentes** no computador de cada pessoa e no sistema no
  ar. O banco de produção não é o banco de testes.
- **Vazou um segredo?** Troque a senha ou a chave na hora. Apagar o commit
  não basta: o histórico continua guardado em cópias que você não
  controla.

### Documentar

Existem dois públicos, com perguntas diferentes:

| Público | Quer saber | Onde |
|---|---|---|
| **Quem usa** | O que o sistema faz, como entrar e como usar as funções principais. Para quem pedir ajuda. | O README de uso (veja o modelo abaixo) ou uma página de ajuda no próprio sistema |
| **Quem vai manter** | Como rodar, como publicar, quais variáveis configurar, por que as decisões foram tomadas. | O README do repositório (etapa 5) e os registros de decisão (etapa 2) |

### Apresentar

Uma demonstração de 10 a 15 minutos para quem tem o problema:

1. **O problema,** em uma frase, como na etapa 0.
2. **O sistema funcionando,** no caminho principal, com dados de exemplo.
3. **O que ficou de fora** e o que pode vir depois.
4. **Perguntas.**

**Ensaie antes** e tenha um plano B: prints ou um vídeo curto, para o caso
de a internet ou o sistema falharem na hora.

### Depois da entrega

Entregar não é o fim. Combine com quem tem o problema:

- **onde relatar** um bug ou pedir ajuda;
- **quem corrige** e **até quando** a equipe cuida do sistema;
- **o que pode vir depois:** as histórias Should e Could que ficaram de
  fora.

## Para que serve

Quando se pula esta etapa:

- o sistema funciona "na minha máquina", mas ninguém consegue usar;
- uma senha vai parar no repositório público durante a pressa de publicar;
- quem tem o problema recebe um link e não sabe o que fazer com ele;
- a equipe sai do projeto e ninguém sabe como manter o sistema no ar;
- um bug aparece depois da entrega, e não há onde relatar.

## O que decidir

- **Onde publicar** e quem tem acesso ao painel da hospedagem.
- **Onde ficam os segredos** e quem pode vê-los.
- **O que a documentação de uso explica.**
- **Como relatar bugs** depois da entrega e até quando a equipe cuida do
  sistema.
- No Completo: **como o deploy fica automático**, **o que a documentação
  de manutenção cobre** e **como será a apresentação**.

## Como fazer

### Essencial

1. **Escolha a hospedagem** com as perguntas da etapa 2.
2. **Cadastre as variáveis de ambiente** no painel da hospedagem e crie o
   `.env.example` no repositório.
3. **Publique** a partir da branch principal.
4. **Teste o sistema no ar** com o roteiro da etapa 7. O que funciona no
   computador pode falhar no servidor.
5. **Escreva o README de uso** (veja o modelo abaixo) e entregue junto com
   o endereço do sistema.
6. **Combine onde relatar bugs** depois da entrega.

### Completo

Tudo do Essencial, e mais:

1. **Automatize o deploy:** a cada merge na branch principal, o sistema no
   ar se atualiza sozinho.
2. **Tenha um endereço de teste.** Muitas hospedagens criam um endereço
   para cada PR. Teste ali antes de juntar.
3. **Escreva a documentação de manutenção:** como publicar, as variáveis,
   onde ficam os registros de decisão e o que fazer se o sistema cair.
4. **Prepare e ensaie a apresentação.**
5. **Combine o que acontece depois:** quem corrige, até quando e o que
   pode vir numa próxima versão.

## Exemplo

### Cardápio da Cantina — Essencial

- **Hospedagem:** o front-end e o back-end ficam num serviço com plano
  gratuito, que publica a cada merge na `main`. O banco fica no serviço
  escolhido na etapa 2.
- **Variáveis:** o endereço do banco e o link da planilha foram
  cadastrados no painel da hospedagem. O `.env.example` tem só os nomes:
  `DATABASE_URL` e `PLANILHA_URL`.
- **Teste no ar:** a Carla repetiu o roteiro da etapa 7 no endereço
  publicado. Tudo passou, menos um caso: o horário do servidor estava em
  outro fuso, e o cardápio virava de semana às 21h de domingo. A equipe
  configurou o fuso de Brasília.
- **README de uso:** uma página curta para os estudantes e outra para a
  equipe da cantina, que explica como preencher a planilha.
- **Depois da entrega:** os bugs chegam pelo e-mail da cantina, e a Ana
  cuida das correções até o fim do semestre. A história Should (o cardápio
  da semana seguinte) é o próximo passo.

### TryCatch — Completo

- **Deploy automático:** cada PR ganha um endereço de teste na Vercel.
  Quando a `develop` vai para a `main`, a versão nova vai ao ar.
- **Variáveis e segredos:** o
  [`.env.example`](../../.env.example) lista as variáveis sem os valores. Os
  valores de produção ficam só no painel da hospedagem.
- **Documentação para quem mantém:** o [README](../../README.md) explica
  como rodar o projeto, o [guia de contribuição](../../CONTRIBUTING.md)
  explica como trabalhar nele, e a pasta [`docs/`](../../docs/) guarda as
  decisões.

## Modelo

- [Checklist de entrega](modelos/08-checklist-de-entrega.md): tudo o que
  conferir antes e depois de publicar.
- [README de uso](modelos/08-readme-de-uso.md): o texto para quem vai usar
  o sistema.

## Checklist de saída

A etapa terminou quando:

- [ ] o sistema está no ar, num endereço que qualquer pessoa abre;
- [ ] os segredos estão no painel da hospedagem, e não no repositório;
- [ ] o `.env.example` lista as variáveis, sem os valores;
- [ ] o roteiro de teste passou no sistema no ar;
- [ ] quem usa recebeu o endereço e o README de uso;
- [ ] está combinado onde relatar bugs e quem corrige.

No **Completo**, também:

- [ ] o deploy acontece sozinho a cada merge na branch principal;
- [ ] cada PR é testado num endereço de teste antes do merge;
- [ ] a documentação de manutenção explica como publicar e o que fazer se
      o sistema cair;
- [ ] a apresentação foi feita para quem tem o problema;
- [ ] os próximos passos estão registrados como issues.

## Ferramentas

Todas têm opção gratuita. Os limites dos planos gratuitos mudam: confira
antes de escolher.

- **GitHub Pages**, para sites que só mostram informação.
- **Vercel**, **Netlify** ou **Render**, para front-end e back-end.
- **Neon** ou **Supabase**, para banco de dados PostgreSQL.
