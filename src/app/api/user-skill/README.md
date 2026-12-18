# 🧑‍💻 API User Skill

Esta pasta contém as rotas para gerenciar as habilidades (skills) associadas aos usuários.  
Permite criar, listar, excluir e consultar as skills dos usuários do sistema.

---

## 📁 Estrutura da pasta
```
├── user-skill/
    ├── [id]/route.ts
    ├── me/route.ts      
    └── route.ts
```
---

## 📚 Endpoints CRUD e utilitários

| Método   | Rota                          | Descrição                                         | Campos principais                                 |
|----------|-------------------------------|---------------------------------------------------|---------------------------------------------------|
| GET      | `/api/user-skill`             | Lista todas as associações de skill a usuários    | `id`, `userId`, `skillId`, `createdAt`            |
| POST     | `/api/user-skill`             | Adiciona uma skill a quem está logado             | `skillId`, `userId` (opcional, só ADMIN)          |
| GET      | `/api/user-skill/:id`         | Lista por `?userId=` ou `?skillId=` (o `:id` é ignorado) | `id`, `userId`, `skillId`, `createdAt`     |
| DELETE   | `/api/user-skill/:id`         | Remove uma associação pelo ID; só o dono ou o ADMIN | -                                               |
| GET      | `/api/user-skill/me`          | Retorna as skills do usuário autenticado          | `id`, `userId`, `skillId`, `createdAt`            |

**Campos principais:**
- `id`: Identificador da associação
- `userId`: ID do usuário relacionado
- `skillId`: ID da skill associada ao usuário
- `createdAt`: Data de criação da associação

---

## 🔒 Quem pode alterar

- `POST`: sem `userId`, a skill vai para quem está logado. Informar o `userId` de outra pessoa devolve 403, exceto para o ADMIN.
- `DELETE`: só quem tem a skill ou o ADMIN apaga. Outra pessoa recebe 403.
- Todas as rotas exigem login.
