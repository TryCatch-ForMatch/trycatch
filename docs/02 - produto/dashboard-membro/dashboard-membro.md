# Documento de Produto — Dashboard do Membro
 
**Classificação:** Documento de Produto / Funcionalidade
**Camada:** 2 — Documentos de Produto e Funcionalidades
**Status do documento:** Versão inicial proposta — requer validação
**Status da implementação:** 🟡 parcial — bloco de projetos (#315), pendência de avaliação (#973), card "Meu portfólio" (#1162) e card "Reconhecimentos" (#1163) no ar; demais blocos pendentes
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)
 
> 📌 **Este documento preenche uma lacuna.** Existe o épico
> [#630](https://github.com/TryCatch-ForMatch/trycatch/issues/630) com as issues
> #631, #635, #636 e #637, mas nenhum documento de produto correspondente — o que
> viola o Documento 0, seção 4 ("nenhuma funcionalidade deve existir sem
> documentação mínima").
 
---
 
## 1. Identificação
 
- **Nome:** Dashboard do Membro
- **Rota:** `/dashboard`
- **Domínio:** Experiência do membro autenticado
- **Épico:** #630
- **Documentos relacionados:** Feedback e Reputação; Gestão de Projetos;
  Portfólio; Perfis de Usuário; Jornada de Entrada
---
 
## 2. Contexto e objetivo
 
`/dashboard` é a **primeira tela que a pessoa vê ao entrar na plataforma** e hoje
é um placeholder.
 
O impacto disso é maior do que parece. Alguém que solicitou convite, esperou
aprovação, criou conta e fez login chega a uma tela vazia. Todo o esforço de
comunicação institucional — Home, How-to-Join, textos de CTA — desemboca aqui.
 
**Objetivo:** responder três perguntas, nesta ordem de prioridade:
 
1. **O que eu preciso fazer agora?** (pendências acionáveis)
2. **Onde eu estou?** (projetos ativos, participação)
3. **Como estou sendo percebido?** (feedback recebido, estado do portfólio)
**Antiobjetivo:** o dashboard não é painel de métricas nem vitrine de progresso
gamificada. Ele orienta ação.
 
---
 
## 3. Escopo
 
### 3.1 O que faz
 
- Exibe pendências que dependem de ação da pessoa;
- Lista projetos em que ela participa, com status;
- Mostra estado de completude do perfil e do portfólio;
- Indica feedback novo recebido (contagem, respeitada a regra de liberação);
- Oferece atalhos para as áreas privadas.
### 3.2 O que não faz
 
- Não exibe pontuação, nível, streak ou qualquer elemento de gamificação;
- Não exibe ranking nem comparação com outros membros;
- Não exibe métricas de plataforma (isso é painel administrativo);
- Não substitui `/dashboard/portfolio`, `/dashboard/feedbacks` ou a listagem de
  projetos — apenas aponta para elas;
- Não expõe conteúdo de feedback (apenas a existência dele).
---
 
## 4. Estrutura proposta

### Layout da página

De cima para baixo (#1157):

1. **Cabeçalho:** "Olá, <primeiro nome>" (o único `H1`) e o subtítulo
   "Acompanhe seus projetos em equipe, seu portfólio e o que precisa da sua
   atenção hoje.". Para ADMIN, o link "Painel administrativo" ao lado.
2. **Bloco de pendências** (4.1), quando houver.
3. **Linha de indicadores** (#1159): Projetos em andamento, Projetos
   concluídos, Comportamentos reconhecidos (quantos e em quantos projetos) e
   Portfólio (público ou privado, com link para configurar). Sem percentual,
   barra ou comparação; cada contagem tem uma frase completa para leitor de
   tela. Se a busca falhar, o dashboard abre sem a linha e o erro vai para o
   log.
4. **Grade em duas colunas** a partir de `lg` (5/8 e 3/8 da largura), feita pelo
   `MemberDashboardGrid` (`src/components/Dashboard/MemberDashboard/`):
   - coluna principal: Meus Projetos (4.2) e, abaixo, a análise dos projetos;
   - coluna lateral: Meu Portfólio e Reconhecimentos (4.3).

   As duas colunas terminam na mesma altura: o último card da principal se
   estica até o fim da lateral. No celular, uma
   coluna só: primeiro a principal, depois a lateral, na mesma ordem em que o
   teclado e o leitor de tela percorrem a página. Sem nada na lateral, ela não
   aparece e a principal ocupa a largura toda.
 
### 4.1 Bloco de pendências (topo, prioridade máxima)
 
Só aparece quando existe pendência. **Dashboard sem pendência não mostra bloco
vazio** — mostra o estado de "tudo em dia".
 
Pendências previstas:
 
| Pendência | Origem | Ação |
|---|---|---|
| Avaliações pendentes | Projeto concluído sem feedback enviado | Ir para `/dashboard/feedbacks` |
| Perfil incompleto | Algum item da regra 7 faltando | Ir para a tela do item |
| Projeto pronto para encerrar | Owner, todas as stacks assumidas | Ir para o projeto |
| Convite não utilizado | Convite emitido pela pessoa, não usado | Informativo |
 
> ⚠️ **Regra de tom.** Pendência é convite, não cobrança. A comunicação segue o
> Plano Geral de Comunicação: sem urgência artificial, sem contagem regressiva,
> sem linguagem de culpa. "Você tem 2 avaliações para enviar" — não "Você está
> atrasado".
 
### 4.2 Bloco de projetos
 
Card "Projetos", com quatro abas, cada uma com a contagem. Cada projeto aparece
numa aba só, com o nome e a descrição (até duas linhas). Cada aba mostra até 3
projetos; com mais, "Ver todos os projetos" leva à listagem
(`/dashboard/team-projects`), que ainda não filtra pela aba:
 
- **Meus projetos** — os projetos que a pessoa criou, inclusive os concluídos,
  com os ativos primeiro. Os ativos mostram a equipe, o prazo e as vagas que
  faltam; os concluídos, o mês da entrega e os links. É a aba aberta ao entrar,
  quando a pessoa tem projeto dela; se não tiver, abre Em andamento;
- **Em andamento** — projetos `BUSCANDO` e `EM_ANDAMENTO` de outras pessoas em
  que ela entrou numa vaga, com a stack assumida em destaque, a equipe, o
  prazo, as tecnologias e o link do repositório;
- **Concluídos** — projetos de outras pessoas em que ela entrou numa vaga, com o
  papel, o mês da entrega, o "Link do projeto" publicado, o repositório e o
  link para o feedback daquele projeto;
- **Vagas abertas** — vagas em projetos de outras pessoas, com "Assumir vaga",
  que pede confirmação antes. Participar segue as regras de
  `POST /api/stack-taken`.
 
Estado vazio: cada aba vazia mostra um caminho, não um vazio — link para a
listagem de projetos abertos e para o cadastro de projeto próprio.
 
### 4.3 Bloco de reputação e portfólio
 
- Card "Meu portfólio": público ou privado, o que falta preencher e os links
  para ver e editar o portfólio;
- Card "Reconhecimentos — O que as equipes destacam sobre você": até 3
  comportamentos mais reconhecidos, com o significado e "N pessoas · N
  projetos", os avisos sobre a liberação do feedback e o link para todos os
  feedbacks.
> Este bloco **nunca** exibe nota, média ou barra de progresso. Ver
> `feedback-reputacao.md`, seção 5.4.
 
### 4.4 Bloco de primeiros passos (condicional)
 
Aparece apenas para conta recém-criada, e some quando os passos são cumpridos:
 
1. Complete seu perfil;
2. Cadastre suas skills e disponibilidade;
3. Configure seu portfólio;
4. Encontre um projeto.
Isso cobre parcialmente a lacuna de onboarding pós-cadastro apontada em
`jornada-de-entrada-how-to-join.md` (status 🟡 — a página pública existe, o
onboarding não).
 
---
 
## 5. Permissões
 
- Rota privada: exige sessão ativa;
- Cada pessoa vê exclusivamente os próprios dados;
- `MENTOR` vê a mesma estrutura (diferenciação de mentoria é decisão futura);
- `ADMIN` vê a mesma estrutura — administração fica no painel administrativo
  (`/dashboard/admin`), acessível por um link discreto ao lado da saudação.
---
 
## 6. Regras de negócio
 
1. Nenhum bloco exibe dado de terceiro.
2. Contagem de feedback respeita a regra de liberação definida em
   `feedback-reputacao.md`, seção 8 — antes da liberação, só o número, nunca o
   conteúdo.
3. Pendência de avaliação só existe para projeto com status `CONCLUIDO`.
4. Bloco vazio não é renderizado; cada estado vazio tem texto e ação próprios.
5. Nenhum elemento de gamificação, pontuação ou comparação.
6. Toda agregação é feita no backend.
7. O que falta no portfólio é uma lista de itens, nunca percentual ou
   "x de y". Os itens são: bio e foto de perfil; links de GitHub e LinkedIn
   (os dois); skills cadastradas; ao menos um certificado. Cada item que falta
   leva à tela onde se completa (#635).
---
 
## 7. Acessibilidade
 
Conforme o Documento Estratégico — Acessibilidade e Inclusão Digital:
 
- Um único `H1`;
- Ordem semântica de headings entre blocos;
- Pendência **não** sinalizada apenas por cor — sempre com texto;
- Contagens com rótulo textual completo, legível por leitor de tela;
- Foco visível e áreas clicáveis confortáveis;
- Layout mobile-first, coluna única em telas pequenas.
---
 
## 8. Comunicação com o usuário
 
- Estados vazios são orientadores, nunca em branco;
- Sem linguagem de urgência ou culpa;
- Sem promessa que a plataforma não sustenta (participação em projeto não é
  garantida);
- Mensagens em `MESSAGES`, nunca string solta.
---
 
## 9. Antipadrões evitados
 
- Placeholder permanente (situação atual);
- Gamificação (pontos, níveis, streaks) — contradiz "não competitivo";
- Métrica de plataforma em tela de membro;
- Exposição de conteúdo de feedback antes da liberação;
- Bloco vazio renderizado sem propósito;
- Barra de progresso de perfil que sugira que a pessoa está "incompleta".
---
 
## 10. Relação com implementação técnica
 
- Depende de agregações novas (pendências, contagem de feedback);
- Rota `GET /api/dashboard/feedbacks` já existe e pode ser reaproveitada.

### 10.1 O que já está implementado

| Bloco | Situação | Onde |
|---|---|---|
| Projetos (4.2) | 🟡 | `src/components/Dashboard/MemberDashboard/MyProjectsCard.tsx` — falta o link para o feedback dos concluídos |
| Pendências (4.1) | 🟡 | `src/components/Dashboard/Feedback/PendingFeedbackNotice.tsx` — só a pendência de avaliação; faltam perfil incompleto, projeto pronto para encerrar e convite não utilizado |
| Reputação e portfólio (4.3) | 🟡 | `src/components/Dashboard/MemberDashboard/PortfolioCard.tsx` — card "Meu portfólio" (#1162); `src/components/Dashboard/MemberDashboard/RecognitionsCard.tsx` — card "Reconhecimentos" (#1163) |
| Primeiros passos (4.4) | 🔴 | — |

- **Indicadores (#631):** `getDashboardSummary(userId)`, em
  `src/lib/dashboard.service.ts`, devolve os números da linha de indicadores:
  projetos em andamento e concluídos (em que a pessoa é dona ou assumiu
  stack), comportamentos reconhecidos (quantos diferentes e em quantos
  projetos, de `getRecognizedBehaviors`, com as mesmas regras das
  corroborações: só projetos liberados, sem avaliações ocultadas) e se o
  portfólio está público. `GET /api/dashboard/summary` usa o mesmo serviço. A
  linha de indicadores (`DashboardIndicators`, #1159) mostra esses números.
- **Serviço:** `src/lib/dashboard.service.ts`, função `getUserProjects(userId)`.
  Uma consulta busca os projetos em que a pessoa é dona ou assumiu stack e os
  separa em `createdProjects` e `joinedProjects`, cada um com `status`. Cada
  projeto traz também o link do repositório (`github`), o link do projeto
  publicado (`siteUrl`), a data de conclusão (`completedAt`, `null` se não foi
  concluído) e `myStacks`, as stacks que a pessoa assumiu nele, sem repetir
  (vazio para quem só criou o projeto) (#1151).
- **Página:** `src/app/(private)/dashboard/page.tsx` é Server Component e chama o
  serviço diretamente, sem fetch interno.
- **API:** `GET /api/team-project/user` usa o mesmo serviço; a regra não fica
  duplicada entre rota e página.
- **Card "Projetos" (#1160, #1199):** `MyProjectsCard` recebe da página os
  projetos de `getUserProjects` e as vagas de `getOpenVacancies`. "Meus
  projetos" usa `createdProjects`; "Em andamento" e "Concluídos" usam
  `joinedProjects`. As abas usam
  o `Tabs` do shadcn. A contagem de cada aba é lida por extenso no leitor de
  tela, e os links externos abrem em nova aba com `rel="noopener noreferrer"`.
  Prazo e entrega aparecem como mês e ano (`Jun/2026`): o prazo em UTC,
  porque é só data; a entrega no horário de Brasília. Os selos com texto ("1
  vaga aberta", "Concluído") não dependem só da cor. "Assumir vaga" (`OpenVacancyItem`) pede confirmação,
  mostra a mensagem da API se não conseguir e atualiza a página depois. Se a
  busca das vagas falhar, o card abre sem essa aba e o erro vai para o log.
- **Pendência de avaliação:** a página chama `getPendingFeedback(userId)` de
  `src/lib/feedback-pending.service.ts` junto com `getUserProjects`. O aviso
  soma os colegas a avaliar de todos os projetos, mostra o prazo mais próximo
  (no horário de Brasília), o aviso obrigatório da seção 8 de
  `feedback-reputacao.md` e o botão "Avaliar a equipe". Se essa busca falhar, o
  dashboard abre sem o aviso e o erro vai para o log.
- **Card "Reconhecimentos" (#974, #983, #1163):** a página chama
  `getFeedbackSummary(userId)` de `src/lib/feedback-summary.service.ts`. O card
  `RecognitionsCard` mostra:
  - até 3 comportamentos, das mesmas corroborações do portfólio público
    (`getCorroborations`: só projetos liberados, sem avaliações ocultadas, sem
    mínimo de pessoas), cada um com o emoji, o nome, o significado oficial
    (`FEEDBACK_ATTRIBUTE_LABELS`) e "N pessoas · N projetos". Aparecem mesmo
    com `showFeedback` desligado, porque o dashboard é da própria pessoa. Sem
    comportamento liberado, o card diz que eles vão aparecer ali;
  - "Avalie a sua equipe para ver o que recebeu.", se algum projeto ainda
    espera a pessoa avaliar;
  - como pedir a liberação por e-mail, se o prazo terminou em algum projeto;
  - o botão "Ver todos os feedbacks", que leva a
    `/dashboard/feedbacks?aba=recebidos`;
  - o estado do feedback no portfólio ("aparece no seu portfólio público",
    "não aparece no seu portfólio" ou "Seu portfólio está privado"), com link
    para `/dashboard/portfolio`. Com o portfólio público e o feedback ligado,
    mas sem comportamento liberado, diz "Seu feedback vai aparecer no seu
    portfólio público quando alguém reconhecer um comportamento seu em uma
    avaliação liberada." (liberar não basta: a avaliação pode vir sem nenhum
    comportamento, seção 5.6 de `feedback-reputacao.md`): o portfólio esconde
    a seção inteira sem avisar o visitante, então é aqui que a pessoa entende
    o porquê.

  Não aparece para quem nunca participou de projeto concluído. Se a busca
  falhar, o dashboard abre sem o card e o erro vai para o log.
- **Vagas abertas (#1152):** `getOpenVacancies(userId, limit = 3)`, em
  `src/lib/open-vacancies.service.ts`, devolve até 3 vagas (stacks sem
  ninguém), das dos projetos mais recentes primeiro, e o total de vagas
  abertas para a pessoa. Entram projetos buscando equipe ou em andamento, como
  em `POST /api/stack-taken`, que só recusa projeto concluído; ficam fora os
  projetos da própria pessoa e aqueles em que ela já assumiu stack. Cada vaga
  traz o que a tela precisa para assumir (`projectStackId`, `stackId`,
  `projectId`). A aba "Vagas abertas" do card de projetos usa este serviço.
- **Onde você tem atuado (#1153):** `getUserStackHistory(userId)`, em
  `src/lib/user-stack-history.service.ts`, devolve em quantos projetos a pessoa
  assumiu cada stack, do maior número para o menor (empate em ordem
  alfabética), e o total de projetos distintos. Contam projetos em andamento e
  concluídos; quem só criou o projeto, sem assumir stack, não entra. O card de
  análise entra na #1161.
- **Lista do que falta no portfólio (#635):** `getPortfolioChecklist(userId)`,
  em `src/lib/portfolio-checklist.service.ts`, devolve os quatro itens da
  regra 7, cada um com `done` e o `href` da tela onde se completa. A foto se
  troca em Perfil (`/dashboard/profile`); os outros itens, em Meu portfólio
  (`/dashboard/portfolio`). Sem foto, o item "bio e foto" leva para Perfil.
  `getPortfolioOverview(userId)` devolve a mesma lista com a visibilidade e o
  `username`, numa consulta só, para o card Meu portfólio.
- **Card "Meu portfólio" (#1162):** `PortfolioCard`, na lateral, antes do
  card Reconhecimentos. O botão Público/Privado anuncia o estado e a ação para o
  leitor de tela, pede confirmação antes de tornar o portfólio privado e envia
  só `portfolioPublic` para `PATCH /api/portfolio/me`, que grava apenas o que
  recebe. Cada item feito tem ícone e texto; o que falta é um link para a tela
  onde se completa. Sem percentual nem barra (regra 7). "Ver público" aparece
  só com o portfólio público e leva a `/portfolio/<username>`, em nova aba;
  "Editar" leva a `/dashboard/portfolio`. Se a busca falhar, o dashboard abre
  sem o card e o erro vai para o log.
- **Pendente no bloco de projetos:** nos `CONCLUIDO`, o link para o feedback
  daquele projeto (depende do feedback v2).

### 10.2 Divergências conhecidas

- **Textos em `MESSAGES` (seção 8):** `src/constants/messages.ts` importa
  `next/server` e não pode ser usado em componentes de interface sem quebrar os
  testes (jsdom). Os textos do dashboard ficam no componente, como no restante
  da interface.
- **"Tudo em dia" (seção 4.1):** sem pendência de avaliação, o bloco não
  aparece. A mensagem de "tudo em dia" fica para quando o bloco conferir todas
  as pendências previstas; com só uma delas, a mensagem afirmaria algo que o
  sistema não verificou.
---
 
## 11. Dependências
 
| Depende de | Situação |
|---|---|
| Encerramento manual de projeto (#553) | 🔴 bloqueia a pendência de avaliação |
| Modelo de feedback v2 | 🟢 card "Reconhecimentos" (#1163) com os comportamentos mais reconhecidos |
| Perfil e portfólio | 🟢 prontos |
| Projetos | 🟡 bloco de projetos implementado (#315), sem o destaque da stack nem o link para o feedback |
 
**O dashboard pode ser construído em partes.** Blocos de projeto, perfil e
primeiros passos não dependem do feedback e podem ir ao ar antes.
 
---
 
## 12. Decisões em aberto
 
- `MENTOR` precisa de bloco próprio (equipes que orienta)?
- Notificações in-app fazem parte do dashboard ou são funcionalidade separada?
- O bloco de primeiros passos some por conclusão ou pode ser dispensado?
---
 
## 13. Critérios de aceite
 
- A pessoa entende, sem rolar, se há algo a fazer;
- Toda pendência leva a uma ação concreta;
- Nenhum bloco vazio é renderizado;
- Nenhum elemento de comparação ou pontuação;
- Conteúdo de feedback não vaza antes da liberação;
- Um `H1`, hierarquia semântica correta, funcional em mobile.
---
 
## 14. Histórico
 
| Versão | Alteração |
|---|---|
| Inicial | Criação do documento para cobrir a lacuna do épico #630 |
| 30/11/2026 | Bloco de projetos implementado (#315); seção 10 com o que está no ar e as divergências conhecidas |
| 07/12/2026 | Bloco de pendências com a pendência de avaliação (#973); divergência do "tudo em dia" registrada |
| 09/12/2026 | Cartão "Seu feedback" no bloco de reputação e portfólio (#974) |
| 09/12/2026 | Cartão renomeado para "Feedbacks" |
| 10/12/2026 | Cartão "Feedbacks" mostra o que as equipes mais reconhecem (#983) |
| 15/12/2026 | Blocos e regra 2 citam a regra de liberação da seção 8 de `feedback-reputacao.md`, no lugar do blind duplo |
| 19/12/2026 | Layout novo da página: cabeçalho com subtítulo e grade em duas colunas (#1157) |
| 19/12/2026 | Serviço dos indicadores do dashboard (#631) |
| 19/12/2026 | Serviço das vagas abertas sugeridas no dashboard (#1152) |
| 19/12/2026 | Linha de indicadores do dashboard (#1159) |
| 19/12/2026 | Serviço de "Onde você tem atuado" (#1153) |
| 19/12/2026 | Itens que definem o portfólio completo viram a regra 7, sem percentual; serviço da lista do que falta (#635) |
| 19/12/2026 | Projetos do dashboard com a stack assumida, links e data de conclusão (#1151) |
| 19/12/2026 | Card "Meus projetos" com as abas Em andamento, Concluídos e Vagas abertas (#1160) |
| 20/12/2026 | Card "Meu portfólio" com a visibilidade e a lista do que falta (#1162) |
| 20/12/2026 | Card renomeado para "Projetos", com a aba "Meus projetos" para os projetos que a pessoa criou (#1199) |
| 20/12/2026 | Cartão "Feedbacks" trocado pelo card "Reconhecimentos", com o significado de cada comportamento (#1163) |
| 20/12/2026 | Grade em 5/8 e 3/8, com as colunas na mesma altura; card Projetos com a descrição e até 3 projetos por aba (#1163) |
