# Estado das Funcionalidades
 
**Classificação:** Documento de Produto / Consolidado
**Camada:** 2 — Documentos de Produto e Funcionalidades
**Status do documento:** consolidado
**Última verificação contra o código:** 17/10/2026
**Última revisão documental:** 14/12/2026
 
---
 
## 1. Para que serve
 
Este documento responde a uma pergunta só: **o que já está funcionando e o que
ainda falta.**
 
Ele existe porque os documentos de produto descrevem como cada funcionalidade
*deve* se comportar, mas não dizem se ela está no ar.
 
> ⚠️ **Não substitui os documentos de produto.** Aponta para eles. As regras de
> negócio, os critérios e os detalhes continuam lá.
 
---
 
## 2. Legenda
 
| Situação | Significa |
|---|---|
| 🟢 **Completa** | Backend e interface prontos, em uso |
| 🟡 **Parcial** | Parte funciona; falta algo para usar de ponta a ponta |
| 🔴 **Não iniciada** | Especificada em documento, sem implementação utilizável |
| ⚪ **Só documento** | Especificação escrita, sem contrapartida no código |
 
---
 
## 3. Visão geral
 
| Funcionalidade | Situação | O que falta | Documento |
|---|---|---|---|
| Autenticação e sessão | 🟢 | — | [permissoes.md](permissoes-papeis/permissoes.md) |
| Convites | 🟢 | — | [invite.md](convite/invite.md) |
| Solicitação de convite | 🟢 | — | [invite-request.md](convite/invite-request.md) |
| Skills | 🟢 | — | [gestao-skills.md](skills/gestao-skills.md) |
| Tech stacks | 🟢 | — | [gestao-stacks.md](tech-stacks/gestao-stacks.md) |
| Painel administrativo | 🟢 | Moderação de feedback (escopo novo) | [painel-administrativo.md](adminstrativo/painel-administrativo.md) |
| Perfil de usuário | 🟢 | — | [perfis-usuario.md](usuario/perfis-usuario.md) |
| Portfólio público | 🟢 | — | [portfolio.md](portfolio/portfolio.md) |
| Encerramento de projeto | 🟡 | Validações, observação automática, tela de edição controlada e testes (#553) | [gestao-projetos.md](projetos/gestao-projetos.md) |
| Projetos em equipe (resto) | 🟡 | Notificação da equipe; bugs abertos (seção 5, "Projetos em equipe") | [gestao-projetos.md](projetos/gestao-projetos.md) |
| Certificados | 🟢 | — | [portfolio.md](portfolio/portfolio.md) |
| Jornada de entrada | 🟡 | Onboarding pós-cadastro | [how-to-join.md](jornada-de-entrada/jornada-de-entrada-how-to-join.md) |
| **Feedback e reputação** | 🟡 | Liberação automática ao fim do prazo (#1066), apuração das denúncias (#952), e-mail de notificação, incentivos para avaliar e selo "Avalia a equipe" | [feedback-reputacao.md](feedback/feedback-reputacao.md) |
| Dashboard do membro | 🟡 | Pendências, reputação e primeiros passos | [dashboard-membro.md](dashboard-membro/dashboard-membro.md) |
| Exclusão de conta (LGPD) | 🟡 | Anonimização dos dados pessoais | [governanca-dados-lgpd.md](../01%20-%20estrategia/governanca-dados/governanca-dados-lgpd.md) |
| Conteúdos informativos (FAQ) | 🔴 | A tela inteira | [conteudos-informativos-e-educacionais.md](conteudos/conteudos-informativos-e-educacionais.md) |
| Guia de Projetos | 🟡 | O link no menu e a divulgação (a área `/dashboard/guide` e as 10 etapas já existem) | [guia-de-projetos.md](conteudos/guia-de-projetos.md) |
| Fórum | ⚪ | Tudo. Fora do menu desde 11/12/2026; melhoria futura com o escopo no épico #1018 | [backlog-melhorias-futuras.md](backlog-melhorias-futuras.md) |
 
---
 
## 4. A ordem de execução
 
> 🔗 **O bloqueio do feedback foi removido.** `feedback-reputacao.md` exige
> `Project.status = CONCLUIDO`. Desde o PR #708, o owner de um projeto
> `EM_ANDAMENTO` pode marcá-lo como concluído (`PATCH /api/team-project/user` e
> botão "Marcar como Concluído"). Projetos já chegam a `CONCLUIDO`, então o
> feedback pode ser gerado. Desde 10/12/2026, o owner ou o ADMIN também podem
> iniciar a produção com a equipe incompleta (botão "Iniciar produção"); para
> concluir, as stacks vagas saem do projeto na edição (`gestao-projetos.md`,
> seção 6.2).
 
**Sequência recomendada:**
 
| # | Item | Situação |
|---|---|---|
| 1 | Encerramento manual de projeto (#553) | ✅ Endpoint e botão prontos; restam #555, #557, #559 e #560 |
| 2 | Spike de schema do feedback | ✅ Concluído (PR #722) |
| 3 | Migration do modelo v2 | ✅ Concluída (PR #723) |
| 4 | Rotas de feedback v2 | 🟡 Envio da avaliação (#912), pendências (#913), registro de denúncia (#916) e recebidas com publicação de texto (#914) e agregação das corroborações (#915) prontos; faltam a liberação automática ao fim do prazo (#1066) e a apuração das denúncias (#952) |
| 5 | Tela `/dashboard/feedbacks` | ✅ Abas Pendentes (#918) e Recebidos (#919), com acesso pelo aviso e pelo card "Reconhecimentos" do painel (#973, #1163) |
| 6 | Bloco de corroborações no portfólio | ✅ Comportamentos (pessoas · projetos) em Competências (#1192) e textos publicados em "O que as equipes escreveram" (#915, #920, #994); sem mínimo de pessoas; sem comportamento liberado, nem os comportamentos nem os textos aparecem (#983) |
| 7 | Dashboard do membro (parcial) | 🟡 Bloco de projetos (#315), aviso de avaliações pendentes (#973), card "Meu portfólio" (#1162) e card "Reconhecimentos" (#1163), prontos; perfil e primeiros passos não dependem do feedback |
| 8 | Anonimização na exclusão de conta | ⛔ Regra decidida (seção 5); falta implementar |
| 9 | FAQ | ⛔ Depende de as regras estarem estáveis |
 
---
 
## 5. O que exige decisão agora
 
### 🟡 Feedback e reputação
 
O que já existe:
 
```
✅ POST     /api/feedback              enviar avaliação, formato v2 (#912)
✅ GET      /api/feedback/pending      colegas que faltam avaliar (#913)
✅ POST     /api/feedback/report       registrar denúncia (#916)
✅ GET      /api/feedback/received     avaliações recebidas, com a regra de liberação (#914)
✅ PATCH    /api/feedback/[id]/publication  publicar texto no portfólio (#914)
✅ GET      /api/feedback e /[id]      só ADMIN: devolvem a autoria
✅ GET      /api/dashboard/feedbacks   agregação para o painel
✅ /dashboard/feedbacks               abas Pendentes (#918) e Recebidos (#919), com publicação e denúncia
✅ PortfolioCompetenciesSection        comportamentos (pessoas · projetos, sem mínimo) e tecnologias com o número de projetos (#1192)
✅ PortfolioFeedbackSection            textos publicados, sem autoria; sem comportamento, nada (#915, #920, #994, #983)
✅ Modelo v2 no schema.prisma          corroborações por eixo (PR #723)
✅ Project.status = CONCLUIDO          alcançável pelo encerramento manual (PR #708)
```
 
O que falta:
 
```
⛔ Rotas de feedback v2                liberação automática ao fim do prazo (#1066), apuração (#952)
⛔ Incentivos para avaliar            contagem de quem já avaliou (#1077), registro privado depois do prazo (#1078), lembrete por e-mail (#1079)
⛔ Selo "Avalia a equipe"             contagem (#1075) e exibição no portfólio público, só com showFeedback (#1076)
```
 
**As decisões de produto que estavam pendentes foram fechadas** em
`feedback-reputacao.md` v2:
 
| Pergunta | Decisão |
|---|---|
| Granular por competência ou nota única? | Granular, por eixos fixos — sem nota |
| O que fica público? | Corroborações agregadas + textos que o avaliado escolheu exibir |
| Como não desmotivar? | Não existe sinal negativo público; ausência ≠ nota baixa |
| Anônimo é opcional ou padrão? | Público sempre anônimo; identidade registrada internamente |
 
**Regras do ciclo** (`feedback-reputacao.md`): janela de 14 dias que fecha;
durante ela, as avaliações recebidas ficam ocultas até a pessoa avaliar a
equipe; quando ela fecha, são liberadas para todos, sem pedido; sem N mínimo;
`rating` eliminado; denúncia ao avaliar e em cada texto recebido; lista final de
7 eixos; incentivos para avaliar e selo "Avalia a equipe" para quem avalia todos
os colegas dentro do prazo.
 
### 🟡 Dashboard do membro

`/dashboard` é a **primeira tela pós-login**. Deixou de ser placeholder: mostra
os projetos que a pessoa criou e os que assumiu, agrupados por status (#315),
via `src/lib/dashboard.service.ts`. Quem é `ADMIN` vê o mesmo dashboard, com um
link discreto para o painel administrativo em `/dashboard/admin` (o endereço
antigo, `/dashboard/admin-page`, redireciona para ele).

No bloco de projetos, faltam o destaque da stack assumida e o link para o
feedback dos projetos concluídos. O bloco de pendências mostra as avaliações a
fazer (#973), mas ainda não as outras pendências previstas. O cartão
"Feedbacks" (#974) mostra quantas avaliações a pessoa recebeu e deu, o que as
equipes mais reconhecem (#983) e se o feedback aparece no portfólio. Falta
o bloco de primeiros passos, que depende da definição de "perfil completo". Detalhes em `dashboard-membro.md`, seção 10.
 
### 🟡 Exclusão de conta
 
O fluxo existe (`DELETE /api/user/[id]` e botão "Excluir conta"), para a própria
pessoa e para ADMIN, mas **não anonimiza**:
 
- com vínculos em `StackTaken`: desativa a conta (`isActive: false`) e mantém
  os dados pessoais;
- sem vínculos: apaga o usuário (*hard delete*).
 
**Regra decidida em 17/10/2026** (detalhe em `governanca-dados-lgpd.md`,
seção 6.3): quem tem vínculos passa por *soft delete* **com anonimização dos
dados pessoais**; quem não tem vínculo nenhum continua com *hard delete*. Vale
igual para a exclusão feita por ADMIN. Falta implementar.
 
### 🟡 Projetos em equipe
 
Criar, listar, detalhar, editar, assumir stack e concluir funcionam. Do épico
#553 restam as validações de encerramento (#555), a observação automática na
descrição (#557), a tela de edição controlada (#559) e os testes (#560).

**Bugs e ajustes abertos:**

- #979 — esconder "Entrar" e "Sair" das stacks em projeto concluído.

Desde 11/12/2026, o valor do projeto e o percentual das stacks estão fora da
interface e não são exigidos. As colunas continuam no banco (motivo e condições
para voltar em [`backlog-melhorias-futuras.md`](backlog-melhorias-futuras.md)).
 
> ⚠️ **A regra de bloqueio de edição após formação de equipe está desativada** por
> defeito na comparação de datas. A direção acordada é notificar em vez de
> bloquear — decisão de produto ainda a desenhar.
 
---
 
## 6. Divergências entre documentação e código
 
O Documento 0, seção 4, trata divergência como falha de qualidade.
 
### 6.1 Corrigidas na revisão de 18/08/2026
 
| Documento | Divergência | Resolução |
|---|---|---|
| `arquitetura-geral.md` + `arquitetura-geral-atualizado.md` | Dois arquivos concorrentes | Consolidados em um; remover o `-atualizado` |
| `adr-email-templates.md` | "ADR-XXX", fora do registro | Incorporado como ADR-004; remover o arquivo |
| `modelagem-dados.md` | "reputação é média simples dos ratings" | Afirmação revogada |
| `governanca-dados-lgpd.md` | Garantia de exclusão de conta não implementada | Corrigida com status real |
| `governanca-dados-lgpd.md` × `feedback-reputacao.md` | Exclusão × imutabilidade | Anonimização assimétrica |
| `visao-produto.md` × `Project.totalValue` | "não é marketplace" × valor no schema | Distinção registrar ≠ intermediar |
| `feedback-reputacao.md` | Princípios anti-nota × `rating` agregado | Modelo de corroborações |
| Dashboard do membro | Épico sem documento | Documento criado |
| `painel-administrativo.md` | 12 linhas para função crítica | Expandido |
 
### 6.2 Abertas
 
| Documento | Divergência | Ação |
|---|---|---|
| `conteudos-informativos-e-educacionais.md` | "consolidado", FAQ é placeholder | Ajustar header |
| `jornada-de-entrada-how-to-join-ux.md` | "proposta para validação", página existe | Ajustar header |
| Nome da marca | ~~*TryCatch*, *TryCatch For Match*, *TryCatch 4Match* circulando~~ | **Resolvido em 11/12/2026:** só *TryCatch* (`decisao-marca.md`, seção 6.2) |
| Vários | Skills gerenciadas dentro da rota de disponibilidade | Avaliar separação |
| `governanca-dados-lgpd.md` × código | Exclusão de conta não anonimiza | Regra decidida em 17/10/2026; implementação pendente |
 
### 6.3 Corrigidas na revisão de 17/10/2026
 
| Documento | Divergência | Resolução |
|---|---|---|
| Este documento | Encerramento de projeto dado como inexistente | Existe desde o PR #708 |
| Este documento | Migration do feedback v2 pendente | Concluída no PR #723 |
| Este documento × LGPD | Exclusão de conta "não implementada" | Existe; falta a anonimização |
| Vários | SEC-03 — `User` retornado com hash de senha | Resolvida pelo `omit` global do PR #719 |
| `arquitetura-geral.md`, `IA-REGRAS.md` | BUG-02 — `params` síncrono | Resolvida pelo PR #713 |
 
### 6.4 Corrigidas em 25/10/2026
 
Encontradas na revisão de outubro e corrigidas antes de serem documentadas.
 
| Documento | Divergência | Resolução |
|---|---|---|
| `governanca-dados-lgpd.md`, seção 9 | Conta desativada (`isActive: false`) ainda conseguia fazer login, e sessões abertas continuavam válidas | Login recusa conta desativada; sessão revalidada a cada 5 minutos (PR #889) |
| `governanca-dados-lgpd.md`, seção 6.6 | Portfólio público e `GET /api/portfolio/me` devolviam o nome de quem avaliou | Autoria removida das respostas; continua registrada no banco (PR #891) |
| `governanca-dados-lgpd.md`, seções 6.7 e 6.8 | Portfólio público publicava texto de feedback sem a dupla autorização e mesmo quando ocultado pela administração | Só publica com `publicationAllowed`, `publishedByReceiver` e sem `hiddenByAdmin` (PR #891) |
 
> ℹ️ Consequência esperada da última correção: a seção "Feedback recebido" do
> portfólio público fica vazia até existir a tela em que quem recebe decide
> publicar (aba Recebidos, #919). Desde 08/12/2026, só quem recebe decide (#988).
> A seção estava desligada no código desde a criação da página (#561) e foi
> religada em 09/12/2026 (#994).

### 6.5 Corrigidas em 11/12/2026

| Documento | Divergência | Resolução |
|---|---|---|
| `perfis-usuario.md` (o e-mail só aparece com `showEmail`) e `governanca-dados-lgpd.md`, seção 9 | `GET /api/stack-taken/[id]`, `GET /api/user-skill` e `GET /api/user/[id]` devolviam a qualquer pessoa logada o cadastro de outras pessoas, com e-mail, papel e preferências. `GET /api/user-skill/[id]` fazia o mesmo **sem exigir login**. `GET /api/user-availability` e `GET /api/user-availability/[id]` devolviam e-mail, GitHub, LinkedIn e bio, ignorando `showEmail`, `showGithub` e `showLinkedin` | Pessoas citadas saem só com `id`, nome e avatar (`PUBLIC_USER_SELECT`); a disponibilidade mantém as skills. `GET /api/user/[id]` só para a própria pessoa e o ADMIN. `GET /api/user-skill/[id]` passa a exigir login |
 
---
 
## 6A. Decisões pendentes da mantenedoria
 
Itens identificados na revisão dos PRs #732 a #738. São decisões de produto,
design ou infraestrutura, por isso não viraram issue.
 
| Tema | Decisão em aberto |
|---|---|
| Links do rodapé e do FAQ | `/privacy`, `/terms` e `/register-project` apontam para páginas que não existem: criar as páginas ou remover os links |
| Portfólios no `sitemap` | Incluir os portfólios individuais expõe nome e perfil à indexação de buscadores. Como `portfolioPublic` vem `true` por padrão, exigiria consentimento explícito |
| Imagem de Open Graph | Depende de arte |
| Cores sem token | `#EDEDFF` (fundo do `CardProjectSummary`), `#33318c` (hover do `ProjectStackSelector`) e as cores citadas no PR #735 (gradiente, `#F8F8FA`, borda `#71717b67`) não têm token: criar tokens ou manter |
| `NEXT_PUBLIC_APP_URL` no deploy | Precisa estar definida no **build** da Vercel; sem ela, `robots.txt`, sitemap e Open Graph saem com `localhost` |
 
---
 
## 7. Como manter isto atualizado
 
Cada documento de produto declara dois estados:
 
```markdown
**Status do documento:** consolidado · alinhado ao schema.prisma
**Status da implementação:** 🟡 parcial — API pronta, tela de avaliação pendente
```
 
O primeiro responde *"este texto é confiável?"*. O segundo, *"isto está no ar?"*.
 
**Quando atualizar:** ao mergear PR que conclui ou avança funcionalidade; ao criar
documento de produto novo; ao descobrir divergência.
 
**Quem atualiza:** quem abre o PR que muda o estado. A revisão confere.
 
> 💡 Este documento é índice, não fonte da verdade. A fonte é o código. Ao
> encontrar divergência, corrija aqui **e** avise — divergência costuma indicar
> que algo mudou sem passar pela documentação.
 
---
 
## 8. Histórico de Revisão
 
| Data | Alteração |
|---|---|
| 16/08/2026 | Criação, a partir de levantamento de rotas, telas e componentes |
| 18/08/2026 | Encerramento de projeto isolado como bloqueio do feedback; ordem de execução; decisões de feedback fechadas; divergências corrigidas registradas; adicionados Dashboard do Membro e Exclusão de Conta 
| 17/10/2026 | Nova verificação contra o código: encerramento manual e migration v2 concluídos, feedback desbloqueado; exclusão de conta reclassificada e regra de anonimização registrada; SEC-03 e BUG-02 resolvidas; decisões pendentes da mantenedoria (seção 6A) |
| 25/10/2026 | Seção 6.4: correções de acesso (PR #889) e de exibição do feedback (PR #891) registradas |
| 30/11/2026 | Dashboard do membro passa a 🟡 com o bloco de projetos (#315); link do documento corrigido |
| 01/12/2026 | Feedback: schema do ciclo v2 pronto (#911) — `rating` removido, eixos atualizados, `completedAt`, denúncias e liberações |
| 03/12/2026 | Feedback: envio da avaliação no formato v2 (#912) e rota de pendências (#913) |
| 04/12/2026 | Feedback: rota de registro de denúncia (#916) |
| 11/12/2026 | Fórum fora do menu (épico #1018); valor e percentual dos projetos fora da interface; criado `backlog-melhorias-futuras.md` |
| 11/12/2026 | Seção 6.5: rotas que expunham e-mail e cadastro de outras pessoas corrigidas |
| 07/12/2026 | Feedback: seção Pendentes de `/dashboard/feedbacks`, com o formulário de avaliação (#918) |
| 07/12/2026 | Dashboard do membro: aviso de avaliações pendentes (#973) |
| 08/12/2026 | Feedback: rotas de avaliações recebidas e de publicação de texto (#914) |
| 09/12/2026 | Dashboard do membro: cartão "Seu feedback" (#974) |
| 09/12/2026 | Portfólio público: corroborações e textos de feedback publicados por quem recebeu (#915, #920, #994) |
| 10/12/2026 | Dashboard do membro: o que as equipes mais reconhecem no cartão "Feedbacks" (#983) |
| 10/12/2026 | Portfólio público: sem mínimo de 3 pessoas por comportamento; sem comportamento liberado, a seção de feedback some inteira (#983) |
| 10/12/2026 | Certificados: a tela de cadastro já existia (#848, PR #857); no portfólio público, ordem por data de conclusão e link com o nome do certificado (#1001); falta a edição pela tela (#899) |
| 10/12/2026 | Certificados: edição pela tela, na mesma modal do cadastro (#899) |
| 10/12/2026 | Meu portfólio: novo layout, com o conteúdo à esquerda e a visibilidade à direita (#1006) |
| 11/12/2026 | Marca: o nome estendido *TryCatch For Match* / *4Match* saiu dos textos, dos metadados e da documentação; fica só *TryCatch* |
| 11/12/2026 | Guia de Projetos: proposta registrada em `conteudos/guia-de-projetos.md` |
| 11/12/2026 | Guia de Projetos: visão geral e projetos de exemplo (#1029) e área `/dashboard/guide`, só para quem está logado (#1040) |
| 13/12/2026 | Guia de Projetos: etapa 0 — Ideia e problema (#1030) |
| 14/12/2026 | Guia de Projetos: etapa 1 — Requisitos (#1031) |
| 14/12/2026 | Guia de Projetos: etapa 2 — Desenho da solução (#1032) |
| 14/12/2026 | Guia de Projetos: etapa 3 — Planejamento (#1033) |
| 15/12/2026 | Guia de Projetos: etapa 4 — Formação da equipe (#1034) |
| 15/12/2026 | Guia de Projetos: etapa 5 — Preparação do ambiente (#1035) |
| 15/12/2026 | Guia de Projetos: etapa 6 — Desenvolvimento (#1036) |
| 15/12/2026 | Guia de Projetos: etapa 7 — Qualidade e testes (#1037) |
| 15/12/2026 | Guia de Projetos: etapa 8 — Entrega (#1038) |
| 15/12/2026 | Guia de Projetos: etapa 9 — Encerramento (#1039) |
| 15/12/2026 | Feedback: liberação automática das avaliações ao fim do prazo (#1066) no lugar da liberação por pedido (#917, descartada); acesso a `/dashboard/feedbacks` pelo painel, sem item no menu (#922) nem aviso no detalhe do projeto (#948) |
| 16/12/2026 | Feedback e reputação passa a 🟡: avaliação, pendências, recebidas, denúncia, tela e portfólio prontos |
| 16/12/2026 | Feedback: incentivos para avaliar e selo "Avalia a equipe" definidos (`feedback-reputacao.md`, seções 8.1 e 8.2; #1075 a #1079) |
| 14/12/2026 | Skills: `useSkills` reescrito com TanStack Query (#861, PR #1045); Skills passa a 🟡 pelo bug #1048 |
| 14/12/2026 | Projetos em equipe: bugs abertos listados na seção 5 (#979, #985, #1021, #1022, #1047) |
| 17/12/2026 | Projetos em equipe: rotas `/api/project-stack` removidas, porque a interface não as usava e não conferiam o owner (#1021); as stacks do projeto são alteradas só pela edição do projeto |
| 17/12/2026 | Skills volta a 🟢: as rotas de escrita de `/api/user-skill` conferem o dono, e o ADMIN altera as skills de qualquer pessoa (#1048) |
| 17/12/2026 | Projetos em equipe: criar e editar projeto não alteram mais o status; ele só muda por iniciar a produção, concluir e o recálculo automático (#1022) |
| 18/12/2026 | Portfólio: geração do `username` no cadastro concluída (#617, #1129); falta só a edição (#618) |
| 18/12/2026 | Projetos em equipe: assumir uma vaga confere se ela é do projeto e da stack informados, inclusive na designação pelo ADMIN (#1047) |
| 18/12/2026 | Projetos em equipe: rota de troca de stack (`PUT /api/stack-taken/[id]`) removida, porque a interface não a usava e ela não conferia a vaga (#980); trocar é deixar a vaga e assumir outra |
| 18/12/2026 | Projetos em equipe: projeto concluído não muda as vagas pela edição e não pode ser excluído, nem pelo ADMIN (#985) |
| 18/12/2026 | Projetos em equipe: projeto sem stacks não vai sozinho para Em produção, e a criação e a edição exigem pelo menos uma stack (#1112) |
| 20/12/2026 | Dashboard do membro: card "Reconhecimentos" no lugar do cartão "Feedbacks" (#1163) |
| 21/12/2026 | Portfólio público passa a 🟢 com a edição do `username` em Meu portfólio (#618) |
| 24/12/2026 | Portfólio público: seção Competências com os comportamentos e as tecnologias "Na prática"; os textos publicados em seção própria (#1192) |
| 24/12/2026 | Portfólio público: projetos concluídos e em andamento numa seção só, "Projetos em equipe", com filtro e o cartão novo (#1193) |
| 29/12/2026 | Portfólio: contribuição no projeto escrita em Meu portfólio e exibida no cartão do projeto público (#1194) |
| 30/12/2026 | Portfólio público: certificados com o visual novo, em "Certificados e formação complementar" (#1196) |
