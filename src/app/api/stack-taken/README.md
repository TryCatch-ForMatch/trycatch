# 🛠️ API Stack Taken

Esta pasta contém as rotas para gerenciar as stacks assumidas por usuários em projetos.  
Permite criar, listar, atualizar e excluir registros de stacks que foram assumidas por algum usuário.

---

## 📁 Estrutura da pasta
```
├── stack-taken/
    ├── [id]/route.ts   
    └── route.ts
```
---

## 📚 Endpoints CRUD

| Método   | Rota                      | Descrição                                         | Campos principais                                 |
|----------|---------------------------|---------------------------------------------------|---------------------------------------------------|
| GET      | `/api/stack-taken`        | Lista todas as stacks assumidas                   | `id`, `projectId`, `stackId`, `userId`, `createdAt` |
| POST     | `/api/stack-taken`        | Cria um novo registro de stack assumida           | `projectId`, `stackId`, `userId`                  |
| GET      | `/api/stack-taken/:id`    | Busca um registro específico pelo ID              | `id`, `projectId`, `stackId`, `userId`, `createdAt` |
| PUT      | `/api/stack-taken/:id`    | Atualiza um registro existente                    | `stackId`, `userId`                               |
| DELETE   | `/api/stack-taken/:id`    | Remove um registro pelo ID                        | -                                                 |

**Campos principais:**
- `id`: Identificador do registro
- `projectId`: ID do projeto relacionado
- `stackId`: ID da stack assumida
- `userId`: ID do usuário que assumiu a stack
- `createdAt`: Data de criação do registro

---

## 🔒 Projeto concluído

Com o projeto em `CONCLUIDO`, a equipe fica congelada. `POST /api/stack-taken`,
`PUT /api/stack-taken/:id` e `DELETE /api/stack-taken/:id` respondem **400** com
`MESSAGES.STACK_TAKEN.PROJECT_COMPLETED`, inclusive para o `ADMIN`.

**Por quê:** a equipe do projeto concluído é quem avalia e é avaliada no ciclo
de feedback (`docs/02 - produto/feedback/feedback-reputacao.md`, seções 8 e
10.1). Quem entrasse depois da conclusão viraria colega na janela de avaliação
sem ter trabalhado no projeto; quem saísse sumiria das pendências da equipe.

No `PUT` e no `DELETE`, a verificação de permissão vem antes: quem não é dono
do registro nem `ADMIN` recebe **403**, sem saber o status do projeto.
