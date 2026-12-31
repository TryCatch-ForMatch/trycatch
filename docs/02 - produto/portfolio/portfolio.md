# Documento de Produto — Portfólio Público e Privado
 
**Classificação:** Documento de Produto / Funcionalidade
**Camada:** 2 — Documentos de Produto e Funcionalidades
**Status do documento:** Consolidado — seção de Feedback atualizada para o modelo v2
**Status da implementação:** 🟢 completa — portfólio, listagem, visibilidade, seção de feedback e edição de `username` prontos
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)
 
---
 
## 1. Identificação da Funcionalidade
 
- **Nome:** Portfólio Público por Username + Configuração Privada
- **Domínio:** Usuários / Reputação / Exposição Profissional
- **Documentos relacionados:** Feedback e Reputação; Perfis de Usuário;
  Governança de Dados e LGPD; Documento 0
---
 
## 2. Contexto e Objetivo
 
O Portfólio permite que membros exponham informações profissionais com controle
granular sobre o que é visível externamente.
 
Resolve:
 
- Apresentação estruturada de habilidades e experiências;
- Transparência profissional que facilita formação de equipes;
- Compartilhamento externo do perfil via link público;
- Controle preciso do que cada pessoa expõe.
**Com a erosão do código como evidência de competência, o portfólio ganha uma
função nova:** reunir sinais que uma ferramenta de IA não produz — projetos
concluídos em equipe real e corroborações de conduta dadas por quem trabalhou
junto.
 
---
 
## 3. Rotas
 
### Públicas (sem autenticação)
 
| Rota | Descrição |
|---|---|
| `/portfolios` | Listagem pública paginada com filtros |
| `/portfolio/{username}` | Portfólio público individual |
 
### Privadas (autenticação obrigatória)
 
| Rota | Descrição |
|---|---|
| `/dashboard/portfolio` | Configuração de visibilidade, bio e links |
 
---
 
## 4. Escopo da Funcionalidade
 
### 4.1 O que faz
 
- Exibe dados públicos configurados pelo titular;
- Controle granular de visibilidade por toggles;
- Exibe projetos concluídos e em andamento, numa seção com filtro;
- Agrupa múltiplas stacks do mesmo projeto em um card;
- Listagem pública resumida em `/portfolios` com busca e filtros;
- Compartilhamento externo via URL baseada em `username`;
- Retorna 404 quando o portfólio não deve ser exibido;
- Permite configurar bio, GitHub, LinkedIn, visibilidade e a contribuição em
  cada projeto concluído no dashboard privado.
### 4.2 O que não faz
 
- Não exibe projetos em busca de equipe;
- Não exibe email no resumo público;
- Não expõe dados com toggle desativado;
- Não permite edição pública;
- Não revela se um usuário existe quando o portfólio é privado;
- **Não exibe nota, média, ranking ou comparação entre membros.**
---
 
## 5. Usuários e Permissões
 
**Visitante:** acessa `/portfolio/{username}` e `/portfolios`.
 
**Autenticado:** acessa `/dashboard/portfolio` e altera bio, links e visibilidade.
 
**Restrições:**
 
- `portfolioPublic = false` → 404;
- `isActive = false` → 404;
- 404 idêntico para usuário inexistente e portfólio privado.
---
 
## 6. Fluxo de Uso (UX)
 
### 6.1 Listagem pública
 
1. Visitante acessa `/portfolios`;
2. Vê cards resumidos com nome, skills e papel;
3. Filtra por nome, username, papel ou skill;
4. Clica e vai para `/portfolio/{username}`.
### 6.2 Portfólio individual
 
Seções, exibidas conforme os toggles:
 
1. **Cabeçalho** — foto ao lado do nome (sem foto, as iniciais), `@username`,
   título profissional, bio e os botões GitHub, LinkedIn e "Entre em
   contato". O contato abre um diálogo com LinkedIn, GitHub, e-mail e
   "Copiar link do portfólio"; cada canal só aparece com o toggle ligado, e
   sem nenhum canal o botão não aparece (#1190)
2. **Competências** — "O que as equipes reconhecem" (comportamentos, seção 7)
   e "Na prática" (tecnologias com o número de projetos, regra 22) (#1192)
3. **Projetos em equipe** — concluídos e em andamento, com filtro (regra 26)
4. **O que as equipes escreveram** — textos publicados, ver seção 7.4.1
5. **Certificados e formação complementar** — do mais recente para o mais
   antigo pela data de conclusão (texto `MM/aaaa`; no mesmo mês, o cadastrado
   por último vem antes). Cada certificado mostra ícone, título, emissor e o
   mês de conclusão ("Alura · Concluído em Fev/2026"; data em outro formato
   aparece como está), a descrição quando houver e "Ver credencial" só com
   link, em nova aba, dizendo de qual certificado é (#1196)
### 6.3 Configuração privada
 
1. Acessa `/dashboard/portfolio`;
2. Altera dados e toggles;
3. Salva via `PATCH /api/portfolio/me`;
4. Mudanças refletidas imediatamente na rota pública (sem cache).

Layout da página (#1006): cabeçalho com "Ver portfólio" e "Salvar alterações";
abaixo, uma grade de 12 colunas a partir de `lg`. À esquerda (7 colunas), o
**conteúdo**: Dados pessoais (bio com contador, GitHub e LinkedIn), Skills
(escolhidas no topo e as disponíveis como pílulas "+ nome") e Certificados.
À direita (5 colunas), a **visibilidade**: Visibilidade do portfólio, com o
endereço público, e O que exibir no portfólio, um switch por seção. Abaixo
da grade, na largura toda, Contribuição nos projetos (regra 21), porque a
lista cresce com os projetos e, numa das colunas, deixaria um vazio ao lado.
No celular, uma coluna só, nessa ordem. Usa as cores, fontes e ícones do tema.
---
 
## 7. Seção de Corroborações — especificação
 
> Substitui integralmente a exibição de feedback baseada em `rating`.
> Fonte: `docs/02 - produto/feedback/feedback-reputacao.md`.
 
### 7.1 Formato
 
```
🗣️  Avisa antes de travar        4 pessoas · 3 projetos
📦  Entrega o que assume         5 pessoas · 3 projetos
🤝  Ajuda a equipe a avançar     3 pessoas · 2 projetos
─────────────────────────────────────────────────────
[selo] Avalia a equipe               4 projetos
       Registrado pela plataforma
```

O selo "Avalia a equipe" (seção 8.2 de `feedback-reputacao.md`) vem abaixo dos
comportamentos, separado por uma linha. É uma imagem
(`public/selo-avalia-a-equipe.svg`), não um emoji, e diz "Registrado pela
plataforma", porque não é atestado de colega: a plataforma registra os projetos
em que a pessoa avaliou todos os colegas dentro do prazo.
 
### 7.2 Regras de exibição
 
1. Exibida apenas com `showFeedback = true`;
2. Eixo aparece a partir do primeiro atestado, sem N mínimo;
3. Sempre com **duplo denominador**: pessoas **e** projetos;
4. Ordenação por volume de atestados;
5. Identidade do avaliador **nunca** exibida;
6. Feedback ocultado por ADMIN não entra na agregação;
7. O selo "Avalia a equipe" mostra só o total de projetos: nunca "X de Y", nem
   quais projetos contaram. Quem não tem o selo não tem nada no lugar dele.
### 7.3 Proibições visuais
 
Não usar: barra de progresso, termômetro, gauge, estrelas, percentual, nota,
badge de nível, comparação com média da plataforma, ou qualquer elemento com teto
implícito.
 
Intensidade pode ser sinalizada por peso tipográfico, opacidade ou tamanho —
nunca por preenchimento.
 
### 7.4 Texto de feedback publicado
 
Exibido apenas quando o avaliado escolheu exibir (`publishedByReceiver = true`);
a decisão é só dele (seção 6.3 de `feedback-reputacao.md`).
Exibido sem identificação do autor, com contexto de projeto.

### 7.4.1 O que está no ar

Os comportamentos e os textos ficam em seções diferentes do portfólio
público:

- **Competências** (`PortfolioCompetenciesSection`, #1192), logo depois do
  cabeçalho, em duas colunas (uma só no celular):
  - **"O que as equipes reconhecem"**, com a etiqueta "Avaliação por pares" e
    uma frase visível que a explica ("Comportamentos confirmados por quem
    trabalhou com Luana nos projetos. Sem nota e sem identificar quem
    avaliou.", com o primeiro nome da pessoa, sem pronome). Um cartão por
    comportamento, com emoji, nome, o que ele significa e "5 pessoas · 3
    projetos" (para leitores de tela, "Confirmado por 5 pessoas em 3
    projetos."). Sem selo "N×" e sem cor diferente por volume. A agregação é
    de `getCorroborations` (`src/lib/feedback-corroborations.service.ts`): só
    projetos liberados para a pessoa (mesma regra da aba Recebidos), sem
    avaliações ocultadas, com a ordem (pessoas, depois projetos) feita no
    backend e sem mínimo de pessoas. O significado do comportamento vem junto
    porque quem visita, inclusive recrutadores, não conhece os eixos;
  - **"Na prática"**, as tecnologias com "· 3 projetos" (regra 22); com `0`,
    só o nome.

  Coluna sem dado não aparece, e sem nenhuma das duas a seção some;
- **"O que as equipes escreveram"** (`PortfolioFeedbackSection`), depois dos
  projetos: uma frase ("Escritos por quem trabalhou com Luana nos projetos.")
  e os textos publicados, cada um com o nome do projeto, sem autoria. A ordem
  é a mesma da aba Recebidos: alfabética pelo texto, nunca pela data de envio,
  que ajudaria a adivinhar quem escreveu (seção 7 de `feedback-reputacao.md`).

Os comportamentos sustentam os textos: sem nenhum comportamento liberado, os
textos publicados também não aparecem, e o servidor nem os envia (seção 7.5).
Tudo só com `showFeedback = true`.
 
### 7.5 Estado vazio
 
Quem ainda não tem nenhum comportamento liberado nem o selo "Avalia a equipe"
**não exibe a coluna "O que as equipes reconhecem"**, nem os textos publicados —
não exibe bloco vazio, nem "0 avaliações", nem mensagem de incompletude. Com o
selo e sem comportamento liberado, a coluna aparece só com o selo. Ausência de evidência não é sinal negativo. Quem explica o
porquê é o card "Reconhecimentos" do dashboard, que só a própria pessoa vê.
 
### 7.6 Acessibilidade
 
- Cada selo tem rótulo textual completo, independente do emoji;
- O emoji é decorativo (`aria-hidden`), nunca portador único de significado;
- Contagens legíveis por leitor de tela em frase completa;
- O selo "Avalia a equipe" é lido como "Avalia a equipe: registrado pela
  plataforma em 4 projetos."
---
 
## 8. Regras de Negócio
 
1. Portfólio identificado exclusivamente por `username` (único);
2. `portfolioPublic = false` → 404;
3. `isActive = false` → 404;
4. Email exibido só se `showEmail = true`;
5. GitHub só se `showGithub = true`;
6. LinkedIn só se `showLinkedin = true`;
7. Certificados só se `showCertificates = true`;
8. Corroborações só se `showFeedback = true` **e** com as avaliações do projeto
   liberadas (seção 8 de `feedback-reputacao.md`); o selo "Avalia a equipe" só
   se `showFeedback = true` (seção 8.2 de `feedback-reputacao.md`);
9. Projetos só se `showProjects = true` **e** status `EM_ANDAMENTO` ou
    `CONCLUIDO`; o projeto em `BUSCANDO` não sai nem na resposta da API;
10. O resumo (`/portfolios`) nunca exibe email, certificados, projetos ou
    corroborações;
11. Texto de feedback só é público se o avaliado escolheu exibi-lo (seção 7.4);
12. Identidade do avaliador nunca é exposta publicamente;
13. Logging estruturado em todas as rotas de portfólio;
14. Múltiplas stacks no mesmo projeto agrupadas em um card, no backend;
15. A rota pública chama o serviço diretamente, sem fetch interno;
16. O `username` é gerado no cadastro a partir do nome: sem acentos, em
    minúsculas, só letras, números e hífens (sem hífen no começo, no fim ou
    repetido); sem letra nem número aproveitável, vira `usuario`. Se já existir,
    recebe um sufixo de 3 dígitos (até 10 tentativas) e depois um sufixo de 8
    caracteres (até 5); se nenhum estiver livre, o cadastro falha com erro
    (`src/lib/generate-username.ts`, #617, #1129).
17. Cada projeto do portfólio traz os links que a dona do projeto cadastrou:
    o repositório (`github`) e o projeto publicado (`siteUrl`). Os dois aceitam
    só endereços `http://` ou `https://` e podem ser editados mesmo com o
    projeto concluído (#1146). O cartão do projeto mostra "Link do projeto" e
    "Repositório" só quando o link foi cadastrado, abrindo em nova aba; o
    leitor de tela ouve também o nome do projeto (#1147).
18. O título profissional (`headline`, "Desenvolvedora Frontend · React,
    Next.js & TypeScript") é texto simples numa linha só, com até 80
    caracteres, sem os espaços das pontas. Texto vazio apaga o título. É
    gravado por `PATCH /api/portfolio/me`, devolvido por
    `GET /api/portfolio/me` e, quando preenchido, pelo serviço do portfólio
    público, sem toggle próprio (#1185). Aparece no cabeçalho, ao lado do
    `@username`, e se edita em Meu portfólio, com contador (#1190).
19. Oportunidades profissionais, todas opcionais e desligadas por padrão
    (#1186). Não se confundem com a disponibilidade de horários para
    projetos (#1104, #1105):
    - `openToWork`: disponível para oportunidades (desligado por padrão);
    - `workModes`: formato de trabalho, entre remoto, híbrido e presencial
      (`REMOTO`, `HIBRIDO`, `PRESENCIAL`);
    - `location`: cidade e estado, ou país, nunca endereço; texto numa linha
      só, com até 60 caracteres, sem os espaços das pontas e sem números
      (número da casa, CEP e apartamento são o sinal mais claro de endereço).
      Texto vazio apaga a localização.

    Opção repetida na lista conta uma vez, e lista vazia apaga a escolha. Os
    três campos são gravados por `PATCH /api/portfolio/me` e devolvidos por
    `GET /api/portfolio/me`. O serviço do portfólio público devolve só o que
    foi preenchido (`openToWork` só quando ligado), sem toggle próprio.

    O portfólio não tem nível de vaga (estágio, júnior...). Uma etiqueta
    autodeclarada pode limitar a pessoa e ancorar quem recruta; o que mostra
    a maturidade profissional são as corroborações de quem trabalhou com ela.
20. A pessoa pode mudar o próprio `username` em Meu portfólio (#618):
    - de 3 a 30 caracteres, só letras minúsculas sem acento, números e hífens
      simples entre eles; `me` e `summary` são reservados, porque colidem com
      rotas de `/api/portfolio/`;
    - nome em uso é recusado com 409 por `PATCH /api/portfolio/me`, e a
      mensagem aparece no campo;
    - o link antigo passa a dar 404, sem redirecionamento, e o nome antigo fica
      livre para outra pessoa; a tela avisa antes de salvar;
    - um nome gerado no cadastro fora desse tamanho continua valendo enquanto
      a pessoa não o mudar.
21. Contribuição no projeto (#1189, #1194): em cada projeto **concluído** em que
    assumiu stack, a pessoa escreve o que fez e marca, entre as skills do
    projeto, as que usou:
    - uma contribuição por pessoa e projeto, mesmo com mais de uma stack
      assumida nele;
    - o espaço abre quando o projeto é concluído, sem prazo depois disso;
      antes, `PUT /api/portfolio/me/contributions/[projectId]` responde 409;
    - texto simples, sem espaços nas pontas, até 400 caracteres, com quebra
      de linha (a do Windows, `\r\n`, conta um caractere e é salva como
      `\n`); vazio apaga o texto;
    - só skills do próprio projeto (`ProjectSkill`), até 50; repetida conta
      uma vez, também no limite;
    - se uma skill sai do projeto depois de marcada, a marcação fica
      guardada, mas não aparece em Meu portfólio nem no portfólio público
      enquanto a skill estiver fora do projeto;
    - texto e skills são independentes; sem nenhum dos dois, a contribuição
      é apagada. `DELETE` na mesma rota apaga tudo;
    - só quem assumiu stack no projeto escreve (403 nos outros casos). Para
      apagar, não precisa continuar no projeto: o que é da pessoa sempre
      pode ser apagado por ela;
    - skill marcada em alguma contribuição conta como em uso: a pessoa ADMIN
      não consegue excluí-la do catálogo (400), como acontece com as skills
      das pessoas e dos projetos;
    - o texto é da própria pessoa, sobre ela mesma, como a bio: sem
      moderação prévia, e nunca vai para o log;
    - `GET /api/portfolio/me` devolve, em `contributions`, os projetos em que
      a pessoa assumiu stack: primeiro os concluídos, do mais recente para o
      mais antigo, com as skills para marcar e o que já foi preenchido; depois
      os em andamento, só com nome e status, sem skills para marcar;
    - em Meu portfólio, o cartão "Contribuição nos projetos" tem um
      formulário por projeto concluído, dois por linha a partir de telas
      médias, com o texto (contador x/400) e as skills do projeto como caixas
      de seleção. Cada projeto é salvo pelo próprio botão, fora de "Salvar
      alterações"; apagar pede confirmação. Os projetos em andamento
      aparecem depois, só pelo nome, com a explicação de que o espaço abre
      quando o projeto for concluído;
    - o portfólio público põe a contribuição no cartão do projeto. O cartão
      mostra o bloco "Contribuição no projeto" só quando há texto, com as
      quebras de linha, e as skills marcadas em "Tecnologias que usou"
      (regra 26). Elas também entram na contagem "Na prática";
    - as skills marcadas são a fonte da contagem "Na prática" (#1187):
      participar de um projeto que usa uma tecnologia não quer dizer ter
      trabalhado com ela.
22. Tecnologias "Na prática" (#1187): cada skill do portfólio público vem
    com `projects`, o número de projetos concluídos em que a pessoa marcou
    essa skill na contribuição (regra 21):
    - só conta a marcação cuja skill ainda está no projeto (`ProjectSkill`);
    - skill marcada, mas não cadastrada nas skills da pessoa, também
      aparece: o projeto é a evidência;
    - skill cadastrada sem nenhuma marcação vem com `0`, e a tela a mostra
      sem número;
    - a ordem é por mais projetos e, no empate, pelo nome (pt-BR);
    - a contagem usa as contribuições que o portfólio já carrega, sem
      consulta a mais;
    - a contagem aparece mesmo com os projetos ocultos (`showProjects`
      desligado): o número não diz quais são os projetos.
23. Datas no cartão do projeto (#1148): o prazo (`deadline`) é dado interno
    da equipe e nunca sai no portfólio público:
    - projeto concluído mostra o mês em que foi concluído (`completedAt`),
      lido como "Concluído em Mar/2026";
    - projeto concluído sem `completedAt` (projetos antigos) fica sem data;
    - projeto em andamento mostra desde quando está em produção (regra 24),
      nunca o prazo.
24. Dados do cartão do projeto (#1188): cada projeto do portfólio público
    traz, além das stacks da pessoa:
    - `startedAt`, quando a produção começou ("Desde <mês/ano>"); ausente
      nos projetos que começaram antes de a data ser registrada;
    - `teamSize`, o número de pessoas distintas com stack assumida no
      projeto (quem tem duas stacks conta uma vez);
    - `skills`, os nomes das tecnologias do projeto, sem repetição e em
      ordem alfabética. O cartão não mostra essa lista: mostra só as
      tecnologias que a pessoa marcou na contribuição (regra 26).
25. Mensagem pelo portfólio (#1207, #1208, #1209): quem visita pode escrever
    para a pessoa sem ver o e-mail dela:
    - receber mensagens é escolha da pessoa: o toggle "Receber mensagens
      pelo portfólio" (`acceptMessages`) vem desligado e é independente do
      `showEmail`;
    - qualquer visitante pode enviar, sem login, pelo diálogo "Entre em
      contato". A mensagem só é enviada se o portfólio é público, a conta
      está ativa e o toggle está ligado; nos outros casos, 404 sem motivo,
      como na regra do portfólio privado;
    - ligar o toggle não expõe o e-mail: o portfólio público devolve
      `acceptsMessages: true`, e o endereço só aparece se a pessoa também
      ligar o `showEmail` (regra 4). Com `acceptsMessages`, o botão "Entre
      em contato" aparece mesmo sem outro canal;
    - a mensagem vai para o e-mail do cadastro, com o remetente da
      plataforma e `Reply-To` para quem escreveu: a resposta sai do e-mail
      da própria pessoa, e só então quem escreveu conhece o endereço;
    - campos: nome até 80 caracteres, e-mail válido e mensagem de 20 a 2000
      caracteres, texto simples. Um campo escondido contra robôs, quando
      preenchido, recebe a resposta de sucesso sem nenhum envio;
    - limites: até 3 mensagens por hora do mesmo IP e até 20 por dia para
      a mesma pessoa; acima disso, 429 com mensagem clara;
    - teto de 30 mensagens por dia (dia UTC) somando todos os portfólios,
      numa constante. O plano gratuito do Resend envia 100 e-mails por dia
      para a conta inteira, e convites e redefinição de senha usam a mesma
      cota. Atingido o teto, 429 com "Não foi possível enviar hoje. Tente
      amanhã.";
    - a plataforma não guarda a mensagem nem o e-mail de quem escreveu. Para
      os limites, fica só um registro do envio (destinatária, hash do IP com
      segredo do servidor e data), apagado depois de 30 dias. Quando a
      conta da destinatária é excluída, o registro perde o vínculo com ela
      e continua até completar os 30 dias, contando para o limite por IP e
      para o teto diário. O log registra o envio sem o conteúdo e sem os
      e-mails;
    - o e-mail termina com "Você recebeu esta mensagem porque ativou
      'Receber mensagens pelo portfólio'. Para não receber mais, desligue em
      Meu portfólio.".
26. Projetos em equipe (#1193): os projetos concluídos e em andamento ficam
    numa seção só, na ordem do servidor:
    - filtro com duas abas, Concluídos e Em andamento, cada uma com a
      contagem ("Concluídos (3)") e navegável pelo teclado. Abre em
      Concluídos. Com um status só, o filtro não aparece, porque uma aba
      sozinha não filtraria nada;
    - cartão: status em texto ("Concluído" ou "Em andamento"), a data
      ("Mar/2026", de `completedAt`, no concluído; "Desde Jan/2026", de
      `startedAt`, no em andamento; sem data quando não houver), nome,
      descrição, "Atuação:" com as stacks da pessoa, "Tecnologias que usou",
      o texto da contribuição (regra 21), "Equipe: N pessoas" e os links
      (regra 17);
    - "Tecnologias que usou" mostra só as tecnologias que a pessoa marcou na
      contribuição, e só no projeto concluído. Sem marcação, e no projeto em
      andamento, o cartão não mostra tecnologias: participar de um projeto
      que usa uma tecnologia não quer dizer ter trabalhado com ela;
    - o mês é o de Brasília, para o servidor e o navegador mostrarem o
      mesmo;
    - sem projeto (ou com `showProjects` desligado), a seção não aparece.
Todas aplicadas no backend e testáveis.
 
---
 
## 9. Impactos em Dados
 
**Entidades:** `User`, `UserSkill`, `UserCertificate`, `Feedback`,
`FeedbackAttribute`, `StackTaken`, `Project`, `ProjectContribution`,
`ProjectContributionSkill`.
 
| Dado | Controle |
|---|---|
| Título profissional | Aparece no cabeçalho quando preenchido |
| Email | `showEmail`; nunca no resumo |
| Mensagem pelo portfólio | `acceptMessages`; enviar mensagem não expõe o e-mail da pessoa (ele só aparece com `showEmail`), e a mensagem não é guardada (regra 25) |
| GitHub / LinkedIn | `showGithub` / `showLinkedin` |
| Corroborações | `showFeedback` + avaliações liberadas; avaliador sempre anônimo |
| Texto de feedback | Escolha do avaliado, texto a texto; autor sempre anônimo |
| Selo "Avalia a equipe" | `showFeedback`; só o total de projetos |
| Senha | Nunca selecionada em query de portfólio |
| `id` interno | Nunca exposto na URL |
 
---
 
## 10. Impactos em Reputação e Confiança
 
O portfólio é a superfície onde a reputação se torna pública. Isso o torna o ponto
de maior risco de dano involuntário.
 
Riscos mitigados:
 
- Controle granular de visibilidade;
- Apenas projetos concluídos ou em andamento, nunca em busca de equipe;
- 404 uniforme impede detectar existência de conta;
- Sem sinal negativo público;
- Duplo denominador dificulta conluio;
- Logging para rastreabilidade.
---
 
## 11. Comunicação com o Usuário
 
- 404 para portfólio inexistente ou privado;
- Mensagens padronizadas via `MESSAGES`;
- Toast de sucesso/erro no dashboard privado;
- Ao ativar `showFeedback`, a interface deve explicar **o que exatamente ficará
  visível** — corroborações agregadas e anônimas, nunca notas.
---
 
## 12. Antipadrões Evitados
 
- `id` interno na URL pública;
- Exposição de dados pessoais sem consentimento;
- Exposição de projetos em busca de equipe;
- `console.*` em runtime;
- 403 para portfólio privado (substituído por 404);
- Agrupamento de projetos no frontend;
- Fetch HTTP interno com cache no Server Component;
- URL `localhost` hardcoded;
- **Média de notas exibida publicamente;**
- **Termômetro, barra ou estrelas na seção de reputação;**
- **Seção de reputação vazia sugerindo perfil incompleto.**
---
 
## 13. Relação com Implementação Técnica
 
- `docs/03 - tecnico/modelagem/modelagem-dados.md`
- `docs/03 - tecnico/arquitetura/arquitetura-geral.md`
- `docs/02 - produto/feedback/feedback-reputacao.md`
- `docs/templates/02 - template-dados-portfolio.md`
Pontos relevantes:
 
- `username` é o único identificador público;
- `/portfolio/{username}` é Server Component chamando `getPublicPortfolio()`;
- `/dashboard/portfolio` separa server wrapper de client component;
- Formulário privado usa React Hook Form + Zod com `usePortfolioSettings`;
- Filtro de status (`EM_ANDAMENTO` e `CONCLUIDO`) na query Prisma;
- Resposta pública retorna projetos já agrupados por `projectId`;
- Agregação de corroborações por eixo no backend, sem N mínimo (`getCorroborations`).
---
 
## 14. Histórico de Decisões
 
- Substituição de `id` por `username` na URL pública;
- 404 em vez de 403 para portfólio privado;
- Toggles de visibilidade granulares;
- Exibição restrita a projetos `CONCLUIDO`;
- Logging estruturado;
- Agrupamento de stacks no backend;
- Chamada direta ao serviço no Server Component;
- Separação server/client na rota privada;
- **Substituída a exibição de feedback por nota pelo bloco de corroborações;**
- **Proibida qualquer representação com teto na seção de reputação;**
- **Texto de feedback só publicado por escolha do avaliado, sempre sem o nome do autor.**
- **Textos publicados exibidos fora da ordem de envio (09/12/2026, #994).**
- **Corroborações e textos na mesma seção, "Feedback recebido", com o significado de cada comportamento (09/12/2026, #915, #920).**
- **Sem N mínimo de atestados; sem comportamento liberado, a seção some inteira, textos incluídos, e o porquê é explicado só no dashboard (10/12/2026, #983).**
- **A frase da seção de feedback diz quem avaliou ("quem trabalhou com Luana nos projetos") em vez de avisar que não é identificado: nenhum nome aparece, então o anonimato fica implícito (10/12/2026).**
- **Com a revisão do modelo de reputação, o status passou de 🟢 a 🟡, porque o bloco de feedback exibia `rating`; o bloco foi reconstruído com as corroborações (#915, #920) e o status ficou em 🟡 só pela geração e edição de `username` (15/12/2026).**
- **Selo "Avalia a equipe" na seção de feedback, abaixo dos comportamentos, só com `showFeedback`; sozinho faz a seção aparecer (16/12/2026, #1075, #1076).**
- **Geração do `username` com número limitado de tentativas, nome base `usuario` quando o nome não tem letra nem número e sem hífens soltos; a geração passou a ✅ e o status segue 🟡 só pela edição de `username` (18/12/2026, #1129).**
- **Projetos do portfólio público com os links do repositório e do projeto publicado, só `http` e `https` (19/12/2026, #1146).**
- **Links "Link do projeto" e "Repositório" nos cartões de projeto do portfólio público e no detalhe do projeto; campo do projeto publicado no formulário (19/12/2026, #1147).**
- **Título profissional no backend: campo `headline` de até 80 caracteres, numa linha, sem toggle próprio, gravado por `PATCH /api/portfolio/me` e devolvido pelo serviço público (20/12/2026, #1185).**
- **Cabeçalho novo do portfólio público, com o título profissional, o diálogo "Entre em contato" e a página na largura `max-w-5xl`; a seção de feedback passa para antes dos certificados, na ordem do design (20/12/2026, #1190).**
- **Oportunidades profissionais no backend: disponibilidade, formato de trabalho e localização, todos opcionais. Sem nível de vaga: a etiqueta autodeclarada limita a pessoa e ancora quem recruta, e a maturidade aparece nas corroborações (21/12/2026, #1186).**
- **Edição do `username` pela própria pessoa em Meu portfólio, sem redirecionar o link antigo; o status passa a 🟢 (21/12/2026, #618).**
- **Contribuição no projeto: texto e skills do projeto marcadas pela própria pessoa, só em projeto concluído; as skills marcadas passam a ser a fonte da contagem "Na prática" (22/12/2026, #1189).**
- **Tecnologias "Na prática": cada skill do portfólio público com o número de projetos concluídos em que a pessoa a marcou na contribuição, ordenadas por esse número (22/12/2026, #1187).**
- **O cartão do projeto deixa de mostrar o prazo: o projeto concluído mostra a data em que foi concluído, e o em andamento fica sem data (22/12/2026, #1148).**
- **Cartão do projeto com o início da produção, o tamanho da equipe e as tecnologias do projeto; o projeto passa a registrar `startedAt` (22/12/2026, #1188).**
- **Regra 9 com o que está no ar: o portfólio público mostra projetos em andamento e concluídos, e a API deixa de devolver os projetos em `BUSCANDO` (23/12/2026, #1188).**
- **Seção Competências no portfólio público, com os comportamentos ("O que as equipes reconhecem", etiqueta "Avaliação por pares") e as tecnologias com o número de projetos ("Na prática"); os textos publicados ficam numa seção própria, "O que as equipes escreveram", depois dos projetos (24/12/2026, #1192).**
- **Projetos concluídos e em andamento numa seção só, "Projetos em equipe", com filtro por status e o cartão novo (24/12/2026, #1193).**
- **Mensagem pelo portfólio para o e-mail do cadastro, sem mostrar o endereço: toggle próprio desligado por padrão, envio sem login, limites por IP e por pessoa e teto diário que protege a cota do Resend; a mensagem não é guardada (24/12/2026, #1210).**
- **Contribuição no projeto escrita em Meu portfólio, um formulário por projeto concluído, e exibida no cartão do projeto só com texto; o projeto em andamento aparece com a explicação de que o espaço abre na conclusão (29/12/2026, #1194).**
- **O cartão do projeto deixa de listar todas as tecnologias do projeto e passa a mostrar só as que a pessoa marcou na contribuição, e só no projeto concluído; o filtro dos projetos fica com duas abas, Concluídos e Em andamento, sem a aba Todos (30/12/2026, #1194).**
- **Certificados com o visual novo, na seção "Certificados e formação complementar": ícone, emissor com o mês de conclusão abreviado ("Fev/2026") e "Ver credencial" (30/12/2026, #1196).**
---
 
## 15. Status e Próximos Passos
 
### Concluído
 
- ✅ Controle de visibilidade por toggle
- ✅ Logging estruturado
- ✅ SEO com `generateMetadata`
- ✅ Separação pública/privada
- ✅ Eliminação de cache e URL hardcoded
- ✅ Correção do PATCH
- ✅ Suporte a GitHub e LinkedIn
- ✅ Cadastro, edição e remoção de certificados pelo próprio membro, no cartão "Certificados" de `/dashboard/portfolio` (#848, #899)
- ✅ Novo layout da página Meu portfólio: conteúdo à esquerda, visibilidade à direita (#1006)
- ✅ Certificados do portfólio público em ordem de conclusão, do mais recente para o mais antigo, e com link que diz de qual certificado é (#1001)
- ✅ Bloco de corroborações (#915, #920)
- ✅ Exibição de texto de feedback escolhido pelo avaliado (#994)
- ✅ Geração automática de `username` no cadastro (#617, #1129)
- ✅ Links do repositório e do projeto publicado nos cartões de projeto (#1146, #1147)
- ✅ Edição de `username` pelo titular (#618)
- ✅ Contribuição no projeto: escrita em Meu portfólio e exibida no cartão do projeto (#1189, #1194)
### Pendente
 
- ⚪ Selo "Avalia a equipe" na seção de feedback (#1075, #1076)
- ⚪ Mensagem pelo portfólio, regra 25 (#1207, #1208, #1209)
- ⚪ Versão interna ampliada para formação de equipes
- ⚪ Revisão de padronização visual
 