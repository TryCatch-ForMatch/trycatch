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
| POST     | `/api/stack-taken`        | Cria um novo registro de stack assumida           | `projectId`, `projectStackId`, `stackId`, `userId` (opcional, só ADMIN) |
| GET      | `/api/stack-taken/:id`    | Busca um registro específico pelo ID              | `id`, `projectId`, `stackId`, `userId`, `createdAt` |
| DELETE   | `/api/stack-taken/:id`    | Remove um registro pelo ID                        | -                                                 |

**Campos principais:**
- `id`: Identificador do registro
- `projectId`: ID do projeto relacionado
- `stackId`: ID da stack assumida
- `userId`: ID do usuário que assumiu a stack
- `createdAt`: Data de criação do registro

---

## 🔁 Trocar de stack

Não existe rota de troca (`PUT /api/stack-taken/:id`). Trocar de stack é sair
da vaga (`DELETE /api/stack-taken/:id`) e entrar na outra
(`POST /api/stack-taken`), que já conferem a vaga, o projeto e a stack.

**Por quê:** nenhuma tela usava a troca direta, e ela gravava a vaga nova sem
conferir se era do mesmo projeto, se tinha a stack informada ou se já tinha
dono (#980). Mesmo caminho das rotas `/api/project-stack`, removidas na #1021.

---

## 🎯 A vaga precisa combinar com o projeto e a stack

`POST /api/stack-taken` só aceita a vaga (`projectStackId`) quando ela é do
projeto informado (`projectId`) e tem a stack informada (`stackId`). Caso
contrário, responde **400**:

- vaga de outro projeto → `MESSAGES.STACK_TAKEN.PROJECT_STACK_MISMATCH`;
- stack diferente da stack da vaga → `MESSAGES.STACK_TAKEN.STACK_MISMATCH`.

Vale também para a designação pelo `ADMIN` (`userId` no corpo).

---

## 🔒 Projeto concluído

Com o projeto em `CONCLUIDO`, a equipe fica congelada. `POST /api/stack-taken`
e `DELETE /api/stack-taken/:id` respondem **400** com
`MESSAGES.STACK_TAKEN.PROJECT_COMPLETED`, inclusive para o `ADMIN`.

**Por quê:** a equipe do projeto concluído é quem avalia e é avaliada no ciclo
de feedback (`docs/02 - produto/feedback/feedback-reputacao.md`, seções 8 e
10.1). Quem entrasse depois da conclusão viraria colega na janela de avaliação
sem ter trabalhado no projeto; quem saísse sumiria das pendências da equipe.

No `DELETE`, a verificação de permissão vem antes: quem não é dono
do registro nem `ADMIN` recebe **403**, sem saber o status do projeto.
