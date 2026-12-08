# 📝 API Feedback

Esta pasta contém as rotas de feedback entre usuários.       
Permite criar e listar feedbacks relacionados a projetos e usuários.

---

## 📁 Estrutura da pasta
```
├── feedback/
    ├── [id]/
    │   ├── publication/route.ts
    │   └── route.ts
    ├── pending/route.ts
    ├── received/route.ts
    ├── report/route.ts
    └── route.ts
```
---

## 📚 Endpoints CRUD

| Método   | Rota                | Descrição                                      |
|----------|---------------------|------------------------------------------------|
| GET      | `/api/feedback`     | Lista os feedbacks de um projeto (`?projectId=`). **Só ADMIN** |
| POST     | `/api/feedback`     | Cria um novo feedback                          |
| GET      | `/api/feedback/:id` | Busca um feedback pelo ID. **Só ADMIN**        |
| GET      | `/api/feedback/pending` | Colegas que a pessoa logada ainda não avaliou |
| POST     | `/api/feedback/report`  | Registra uma denúncia de feedback |
| GET      | `/api/feedback/received` | Avaliações recebidas pela pessoa logada, com a regra de liberação |
| PATCH    | `/api/feedback/:id/publication` | Publica ou tira do portfólio um texto recebido |

> 🔒 As rotas `GET /api/feedback` e `GET /api/feedback/:id` devolvem a autoria (`fromUser`), que nunca é exibida
> para quem participa (seção 7 do documento de feedback). Por isso são restritas
> a ADMIN.

**Campos principais:**
- `id`: Identificador do feedback
- `projectId`: Projeto relacionado ao feedback
- `fromUserId`: Usuário que enviou o feedback
- `toUserId`: Usuário que recebeu o feedback
- `comment`: Comentário textual do feedback
- `createdAt`: Data de criação do feedback

---

## ✍️ POST `/api/feedback` — enviar uma avaliação (v2)

Regras em `docs/02 - produto/feedback/feedback-reputacao.md` (seções 5, 8, 9 e 11).

**Corpo** (schema em `src/lib/validations/feedback.schema.ts`):

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `projectId` | string | sim | |
| `toUserId` | string | sim | Não pode ser a própria pessoa |
| `attributes` | string[] | não | Até 3 comportamentos, sem repetir, da lista fechada. Vazio é permitido |
| `comment` | string | não | Texto em branco conta como sem texto |
| `publicationAllowed` | boolean | não | `false` por padrão. Só pode ser `true` quando há texto |

**Regras aplicadas:**
- o projeto precisa estar `CONCLUIDO` e dentro dos 14 dias desde `completedAt` (`src/lib/feedback-window.ts`);
- quem avalia e quem é avaliado precisam ter assumido stack no projeto;
- uma avaliação por par de pessoas em cada projeto;
- a avaliação e os comportamentos são gravados juntos.

**Resposta `201`:** `data` com `id`, `projectId`, `toUserId`, `attributes`, `comment`, `publicationAllowed` e `createdAt`. **Nunca inclui `fromUserId`**: a autoria não é exibida (seção 7).

**Erros:**

| Status | Quando |
|---|---|
| `400` | Corpo inválido, autoavaliação, projeto não concluído, prazo encerrado, pessoa sem stack no projeto ou avaliação repetida |
| `404` | Projeto não encontrado |

---

## ⏳ GET `/api/feedback/pending` — avaliações pendentes

Regras em `docs/02 - produto/feedback/feedback-reputacao.md` (seções 8 e 10.1). A lógica fica em `src/lib/feedback-pending.service.ts`, para o detalhe do projeto (#948) reaproveitar.

Para cada projeto `CONCLUIDO` em que a pessoa logada assumiu stack e que está dentro dos 14 dias desde `completedAt`, lista os colegas que ela ainda não avaliou:

- não lista a própria pessoa nem quem ela já avaliou;
- projetos em que ela já avaliou todos os colegas não aparecem;
- ordena pelo prazo mais curto;
- mostra só o que a própria pessoa deve: nunca se outra pessoa já avaliou alguém (seção 10.1).

**Resposta `200`:** `data` é uma lista de projetos:

| Campo | Descrição |
|---|---|
| `projectId`, `projectName` | Projeto |
| `windowClosesAt` | Data em que a janela de avaliação fecha |
| `teammatesCount` | Colegas no projeto, sem contar a própria pessoa |
| `givenCount` | Pessoas que ela já avaliou no projeto, contando também quem saiu da equipe depois |
| `requiredToRelease` | Avaliações exigidas para liberar as recebidas: todos os colegas até 5; 5 acima disso (`src/lib/feedback-release.ts`) |
| `remainingToRelease` | Quantas ainda faltam para liberar. `0` quando o mínimo já foi cumprido |
| `pending` | Colegas não avaliados: `id`, `name`, `avatar` e `stacks` (nomes das stacks que o colega assumiu) |

---

## 📥 GET `/api/feedback/received` — avaliações recebidas

Regras em `docs/02 - produto/feedback/feedback-reputacao.md` (seções 7, 8 e 10.2). A lógica fica em `src/lib/feedback-received.service.ts`, que também exporta a regra de liberação (`getReleaseInfo` e `isReleased`) para a agregação do portfólio (#915) e para a publicação de texto.

Para cada projeto `CONCLUIDO` em que a pessoa logada assumiu stack e recebeu pelo menos uma avaliação:

- **liberado** quando ela avaliou o mínimo de colegas (`src/lib/feedback-release.ts`) ou existe `FeedbackRelease` para ela no projeto. Contam todas as avaliações que ela deu no projeto, inclusive para quem saiu da equipe depois: a liberação não é desfeita porque outra pessoa saiu;
- antes da liberação, devolve **só a contagem e o que falta**: `feedbacks` vem vazio;
- avaliações com `hiddenByAdmin` não entram nem na contagem;
- **nunca devolve a autoria**, nem a data de envio. Os textos vêm primeiro e em ordem alfabética, não na ordem em que foram enviados, para a ordem não ajudar a adivinhar quem escreveu (seção 7);
- ordena os projetos pelo mais recente; projetos concluídos antes da #911, sem `completedAt`, vêm por último.

**Resposta `200`:** `data` é uma lista de projetos:

| Campo | Descrição |
|---|---|
| `projectId`, `projectName` | Projeto |
| `windowClosesAt` | Data em que a janela de avaliação fecha. `null` em projetos sem `completedAt` |
| `status` | `RELEASED` (liberado), `WAITING` (não liberado, prazo aberto) ou `CLOSED` (não liberado, prazo encerrado: só por pedido a contato@trycatch.app.br) |
| `releasedByRequest` | A liberação veio de pedido aceito pela administração |
| `receivedCount` | Avaliações recebidas no projeto |
| `teammatesCount`, `givenCount`, `requiredToRelease`, `remainingToRelease` | Mesmo significado de `GET /api/feedback/pending` |
| `feedbacks` | Só quando `RELEASED`: `id`, `attributes`, `comment`, `publicationAllowed` e `publishedByReceiver` |

---

## 🌐 PATCH `/api/feedback/:id/publication` — publicar texto no portfólio

Regras em `docs/02 - produto/feedback/feedback-reputacao.md` (seção 6.3).

**Corpo** (schema `updateFeedbackPublicationSchema`): `{ "published": true | false }`.

**Regras aplicadas:**
- só quem recebeu a avaliação altera. Para qualquer outra pessoa, ou se a avaliação foi ocultada pela administração, a resposta é a mesma de uma avaliação inexistente;
- publicar exige texto, autorização de quem escreveu (`publicationAllowed`) e as avaliações do projeto liberadas para a pessoa;
- **tirar do portfólio é sempre permitido**.

O texto publicado aparece no portfólio público sem a autoria, se `showFeedback` estiver ligado (`src/lib/portfolio.service.ts`).

**Resposta `200`:** `data` com `id` e `publishedByReceiver`.

**Erros:**

| Status | Quando |
|---|---|
| `400` | Corpo inválido, ou texto sem autorização de quem escreveu ou sem texto |
| `403` | Avaliações do projeto ainda não liberadas para a pessoa |
| `404` | Avaliação inexistente, recebida por outra pessoa ou ocultada pela administração |

---

## 🚩 POST `/api/feedback/report` — registrar uma denúncia

Regras em `docs/02 - produto/feedback/feedback-reputacao.md` (seção 7.1) e `docs/01 - estrategia/governanca-dados/governanca-dados-lgpd.md` (seções 6.6 e 6.7). A apuração pelo ADMIN fica em outra rota.

**Corpo** (schema `createFeedbackReportSchema` em `src/lib/validations/feedback.schema.ts`), conforme o `type`:

| `type` | Quem envia | Campos |
|---|---|---|
| `TEAM_MEMBER` | Quem avalia: "Relatar um problema com esta pessoa" | `projectId`, `reportedUserId`, `reason` |
| `RECEIVED_TEXT` | Quem recebeu: "Denunciar abuso ou desrespeito" | `feedbackId`, `reason` |

`reason` é obrigatório; texto em branco conta como vazio.

**Regras aplicadas:**
- `TEAM_MEMBER`: quem relata e quem é relatado precisam ter assumido stack no projeto, e ninguém relata sobre si;
- `RECEIVED_TEXT`: só quem recebeu o feedback (`toUserId`) denuncia. Para qualquer outra pessoa, a resposta é a mesma de um feedback inexistente;
- a denúncia nasce com situação `OPEN`;
- quem foi citado não é avisado;
- na denúncia de texto, a autoria do feedback não é copiada para a denúncia: o ADMIN a consulta na apuração, com o acesso registrado (seção 6.6 da governança).

**Resposta `201`:** `data` com `id`, `type`, `status` e `createdAt` da própria denúncia. Nunca inclui dados de outra pessoa.

**Erros:**

| Status | Quando |
|---|---|
| `400` | Corpo inválido, relato sobre si ou pessoa sem stack no projeto |
| `404` | Feedback inexistente ou recebido por outra pessoa |

