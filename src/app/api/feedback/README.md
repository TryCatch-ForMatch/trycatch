# 📝 API Feedback

Esta pasta contém as rotas de feedback entre usuários.       
Permite criar e listar feedbacks relacionados a projetos e usuários.

---

## 📁 Estrutura da pasta
```
├── feedback/
    ├── [id]/route.ts
    └── route.ts
```
---

## 📚 Endpoints CRUD

| Método   | Rota                | Descrição                                      |
|----------|---------------------|------------------------------------------------|
| GET      | `/api/feedback`     | Lista os feedbacks de um projeto (`?projectId=`). **Só ADMIN** |
| POST     | `/api/feedback`     | Cria um novo feedback                          |
| GET      | `/api/feedback/:id` | Busca um feedback pelo ID. **Só ADMIN**        |

> 🔒 As duas rotas `GET` devolvem a autoria (`fromUser`), que nunca é exibida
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
