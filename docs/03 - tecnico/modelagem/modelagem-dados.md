# Documento Técnico — Modelagem de Dados
 
**Classificação:** Documento Técnico
**Camada:** 3 — Técnico
**Status:** Atualizado — seção de Feedback revisada conforme modelo de reputação v2
 
---
 
## 1. Entidades Principais
 
### User
 
#### Identificadores
 
- **id** — identificador interno único, uso exclusivo do sistema.
- **userName** — identificador público único (`@unique`).
  - Chave pública na rota `/portfolio/{username}`;
  - Substitui `id` para exposição externa;
  - Pode ser alterado pelo usuário (regra de produto);
  - Deve ser único no sistema.
#### Campos de Perfil
 
- **bio** — texto de apresentação;
- **headline** — título profissional do portfólio (nullable; até 80
  caracteres, numa linha; texto vazio vira `null`, #1185);
- **openToWork** — disponível para oportunidades (padrão `false`, #1186);
- **workModes** — formatos de trabalho aceitos, lista do enum `WorkMode`
  (`REMOTO`, `HIBRIDO`, `PRESENCIAL`; padrão lista vazia, #1186);
- **location** — cidade e estado, ou país, nunca endereço (nullable; até 60
  caracteres, numa linha, sem números; texto vazio vira `null`, #1186);
- **github** — URL (nullable; string vazia convertida para `null` no backend);
- **linkedin** — URL (nullable; mesma regra);
- **avatar** — URL do avatar (nullable; sem foto, `null`, e a interface mostra
  as iniciais do nome; string vazia é convertida para `null`, #1211).
#### Campos de Controle de Visibilidade
 
- **showEmail**, **showGithub**, **showLinkedin**, **showCertificates**,
  **showProjects**, **showFeedback**;
- **portfolioPublic** — define se o portfólio é acessível publicamente.
#### Campos de Controle Sistêmico
 
- **isActive** — define se o usuário está ativo na plataforma.
#### Observações Arquiteturais
 
- O campo `emailVisible` foi removido por padronização;
- `id` nunca deve ser usado como identificador público;
- A separação entre identificador interno (`id`) e público (`userName`) é
  obrigatória;
- `github` e `linkedin` aceitam URL válida ou `null`.
---
 
### Project
 
Enumeração **ProjectStatus**: `BUSCANDO`, `EM_ANDAMENTO`, `CONCLUIDO`.

Datas do ciclo do projeto:

- `startedAt` (nullable): quando a produção começou, na passagem de
  `BUSCANDO` para `EM_ANDAMENTO` (#1188). Projetos que começaram antes da
  coluna ficam com `null`.
- `completedAt` (nullable): quando o projeto foi concluído; abre a janela de
  14 dias do feedback.
 
#### Regra de Exposição Pública
 
- Projetos `EM_ANDAMENTO` e `CONCLUIDO` aparecem no portfólio público de quem
  assumiu stack neles (`portfolio.md`, regra 9);
- `BUSCANDO` não é elegível, nem na resposta da API.
#### Campo `totalValue`
 
Coluna legada, fora do produto: o TryCatch não tem projetos remunerados
(`docs/01 - estrategia/visao/visao-produto.md`, seção 7), e a plataforma não
intermedeia nem processa pagamento.

`totalValue` e `ProjectStack.percentage` ficam fora da interface e não são
exigidos pela API: projetos novos gravam `0`, e a edição mantém o que já estava
gravado. As colunas continuam no schema. O percentual pode voltar: ver
`docs/02 - produto/backlog-melhorias-futuras.md`, seção 2.1.
 
---
 
### Feedback
 
> ⚠️ **Esta seção foi revisada.** A versão anterior afirmava: *"a reputação
> atualmente é calculada como média simples dos ratings recebidos"*. **Essa
> afirmação está revogada** por `docs/02 - produto/feedback/feedback-reputacao.md`
> (v2). Média pública de notas contradiz os princípios declarados do produto.
 
#### Estado atual do schema
 
- Relaciona dois usuários (`fromUserId` avaliador, `toUserId` avaliado);
- Vinculado obrigatoriamente a `projectId`;
- Vínculo opcional a `stackTakenId`;
- Campos existentes: `rating`, `comment`, `anonymous`.
#### Modelo alvo (v2) — exige migration
 
A reputação deixa de ser numérica e passa a ser composta por **corroborações**:
atestados de comportamento observável, de lista fechada.
 
Estrutura proposta (pendente de spike técnico):
 
- `Feedback` ganha `publicationAllowed`, `publishedByReceiver`, `hiddenByAdmin`,
  `hiddenReason`;
- Nova entidade `FeedbackAttribute` (ou array de enum) com os eixos;
- Enum `FeedbackAttrEnum` com seis valores fixos;
- Restrição de unicidade em `(projectId, fromUserId, toUserId)`.
#### Destino dos campos legados
 
| Campo | Destino |
|---|---|
| `rating` | Despublicado. Passa a `Int?`, sinal interno para ADMIN. Nunca agregado publicamente. |
| `anonymous` | Sem função de produto. Exibição pública é sempre anônima por regra fixa. Código novo não deve lê-lo. |
 
#### Regras de persistência
 
- `fromUserId` é sempre persistido — a identidade do avaliador nunca é anônima no
  banco;
- Feedback não é editável nem excluível pelo autor;
- Na exclusão de conta aplica-se **anonimização assimétrica**: feedbacks recebidos
  são excluídos; feedbacks dados a terceiros são preservados com `fromUserId`
  substituído por marcador de conta removida. Ver
  `docs/01 - estrategia/governanca/governanca-dados-lgpd.md`, seção 6.3.
#### Agregação pública
 
A consulta pública devolve, por eixo: contagem de **avaliadores distintos** e
contagem de **projetos distintos**, filtrando `hiddenByAdmin = false`, sem N
mínimo de atestados (removido em 10/12/2026).
 
---
 
### UserAvailability
 
Disponibilidade semanal do usuário.
 
- **weekday** — 0 (domingo) a 6 (sábado);
- **startTime** / **endTime** — formato `HH:MM`;
- **userId** — referência ao dono.
Regra: um único registro por usuário por dia da semana.
 
#### Gerenciamento de Skills via UserAvailability
 
Skills são gerenciadas junto com a disponibilidade via
`POST /api/user-availability`, com padrão **delete-then-recreate** em transação:
 
1. `UserSkill.deleteMany({ where: { userId } })`
2. `UserSkill.createMany(...)`
Condição de execução: `if (skills !== undefined)` — array vazio limpa todas as
skills.
 
> 🔍 **Observação para revisão futura.** Gerenciar skills dentro da rota de
> disponibilidade acopla dois domínios distintos. Funciona, mas é
> contraintuitivo para quem chega. Candidato a issue própria — não corrigir fora
> de escopo.
 
---
 
### Invite
 
Controle de convites para criação de usuários. Campos: `id`, `email`, `code`,
`used`, `invitedBy`, `role`, `createdAt`, `usedAt` e `sentAt` (último envio
por e-mail pela plataforma; nullable, #1178).
 
---
 
### Stack e Skill
 
- **Stack** — tecnologia base, associada a projetos via `ProjectStack` e a pessoas
  via `StackTaken`;
- **Skill** — habilidade individual, associada a usuários via `UserSkill` e a
  projetos via `ProjectSkill`.

### ProjectContribution e ProjectContributionSkill

- **ProjectContribution** — o que a pessoa escreveu sobre a própria
  contribuição num projeto concluído (#1189). Campos: `id`, `userId`,
  `projectId`, `text` (nullable, até 400 caracteres), `createdAt`,
  `updatedAt`. Única por pessoa e projeto (`@@unique([userId, projectId])`),
  mesmo com mais de uma `StackTaken` no projeto. Apagada em cascata com a
  pessoa ou com o projeto.
- **ProjectContributionSkill** — skill do projeto que a pessoa marcou como
  usada (`contributionId`, `skillId`, única por par). Só aceita skills de
  `ProjectSkill` do mesmo projeto, regra conferida na rota. Se a skill sai
  do projeto depois, a linha fica, mas as leituras a ignoram. Apagada em
  cascata com a contribuição. É a fonte da contagem "Na prática" do portfólio
  (#1187).
---
 
## 2. Relações
 
- Usuários participam de Projetos via `StackTaken`;
- Feedback vincula-se a Projeto e a dois Usuários;
- Invite vincula-se à criação de User;
- User possui múltiplas Skills (`UserSkill`), Certificados (`UserCertificate`) e
  disponibilidades (`UserAvailability`);
- User escreve uma contribuição (`ProjectContribution`) por projeto concluído
  em que assumiu stack, com as skills do projeto que usou
  (`ProjectContributionSkill`).
---
 
## 3. Regras de Exposição Pública
 
Aplicadas no serviço `getPublicPortfolio()`:
 
1. A URL pública usa exclusivamente `userName`;
2. Usuário inexistente → 404;
3. `isActive = false` → 404;
4. `portfolioPublic = false` → 404;
5. Campos exibidos apenas com o respectivo toggle ativo;
6. Apenas projetos `CONCLUIDO` são exibidos;
7. Email nunca aparece no resumo público (`/portfolios`);
8. Certificados e projetos não aparecem na listagem resumida;
9. Corroborações exibidas apenas com `showFeedback = true`, a partir do
   primeiro atestado;
10. Feedback escrito exibido apenas com `publishedByReceiver = true`: só quem
    recebe decide. `publicationAllowed` ficou sem função desde 08/12/2026 (#988);
11. As respostas 404 para usuário inexistente e portfólio privado são idênticas.
Todas aplicadas no backend, sem depender do frontend.
 
---
 
## 4. Logging e Auditoria
 
Logging estruturado implementado em todas as rotas de API. Padronização concluída
em 2026-06-14 (ver `auditoria-logging-backend.md`).
 
```ts
logger.info(message: string, context?: string, metadata?: unknown)
logger.warn(...)
logger.error(...)
```
 
Saída JSON com `timestamp`, `level`, `context`, `message`, `metadata`.
 
| Nível | Quando usar |
|---|---|
| `logger.error` | Erros inesperados em `catch` |
| `logger.warn` | Tentativas inválidas, bloqueios, recursos não encontrados com relevância operacional |
| `logger.info` | Ações críticas de negócio concluídas com sucesso |
 
Regras:
 
- `context` no formato `'MÉTODO /api/rota'`;
- `console.*` proibido em runtime;
- Erros inesperados incluem `error.message` nos metadados;
- **Nunca** registrar senha, token, e-mail completo, conteúdo de feedback ou
  qualquer dado pessoal.
**Ações de feedback que exigem log:** criação, ocultação por ADMIN (com motivo),
consulta de autoria mediante denúncia.
 
---
 
## 5. Padrões de Acesso a Dados
 
### Server Component sem HTTP round-trip
 
`/portfolio/{username}` chama `getPublicPortfolio(username)` diretamente,
eliminando dependência de URL local, cache implícito que mascarava mudanças de
visibilidade, e latência de serialização.
 
### PATCH via Prisma `update`
 
`PATCH /api/portfolio/me` usa `prisma.user.update()`. Apenas campos presentes no
payload entram em `updateData` — campos ausentes não sobrescrevem valores
existentes.
 
### Delete-then-recreate para coleções
 
Skills e certificados usam delete-then-recreate, evitando lógica de diff e
garantindo consistência da coleção.
 
---
 
## 6. Princípios Arquiteturais
 
- Integridade referencial via Prisma;
- Separação clara entre dados públicos e privados;
- Minimização de exposição de dados sensíveis;
- Não exposição de identificadores internos;
- Rastreabilidade via logger estruturado;
- Regras de negócio aplicadas no backend.
> ✅ **SEC-03 resolvida (PR #719):** o cliente Prisma em `src/lib/prisma.ts`
> omite `password` de `User` por padrão (`omit` global). Quem realmente precisa
> do campo, como a validação de login, pede com `omit: { password: false }`.
> Mesmo assim, em código novo, escolha os campos com `select` em vez de devolver
> `User` inteiro: o `omit` protege a senha, não os outros dados pessoais.
 
---
 
## 7. Histórico
 
| Alteração |
|---|
| Atualizado após Portfólio Público por Username + Segurança e Logging (issue #527) |
| **Revogada** a afirmação de que a reputação é média simples dos ratings |
| Documentado o modelo alvo de corroborações e o destino dos campos legados |
| Registrada a regra de anonimização assimétrica na exclusão de conta |
| Registrada a dívida SEC-03 como contradição ativa com os princípios |
| SEC-03 marcada como resolvida pelo `omit` global do PR #719 (17/10/2026) |
| `totalValue` e `ProjectStack.percentage` fora da interface (11/12/2026); `totalValue` descrito como coluna legada, porque o TryCatch não tem projetos remunerados (15/12/2026) |
| `User.headline`, o título profissional do portfólio (20/12/2026, #1185) |
| `User.avatar` sem imagem padrão: vazio vira `null` e a migration `20261220210000_avatar_padrao_vira_iniciais` limpa a imagem padrão das contas existentes (20/12/2026, #1211) |
| `User.openToWork`, `User.workModes` e `User.location`, as oportunidades profissionais do portfólio, com o enum `WorkMode` (21/12/2026, #1186) |
| `Invite.sentAt`, a data do último envio do convite por e-mail (21/12/2026, #1178) |
| `ProjectContribution` e `ProjectContributionSkill`, a contribuição da pessoa em cada projeto concluído (22/12/2026, #1189) |
| `Project.startedAt`, a data em que a produção do projeto começou (22/12/2026, #1188) |
