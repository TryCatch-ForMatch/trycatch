# 🛠️ API Team Project

Esta pasta contém as rotas para gerenciar projetos em equipe.  
Permite criar, listar, atualizar, excluir, contar e resumir projetos cadastrados no sistema.

---

## 📁 Estrutura da pasta
```
├── team-project/
    ├── [id]/route.ts
    ├── count/route.ts
    ├── summary/route.ts
    ├── user/route.ts
    └── route.ts
```

---

## 📚 Endpoints CRUD e utilitários

> **Links do projeto (#1146):** `github` (repositório) e `siteUrl` (projeto
> publicado) são opcionais e aceitam só endereços `http://` ou `https://`;
> vazio grava `null`. No `PUT`, `siteUrl` omitido mantém o link gravado. Os
> dois podem ser editados mesmo com o projeto concluído e aparecem no
> portfólio público.

| Método   | Rota                          | Descrição                                         | Campos principais                                 |
|----------|-------------------------------|---------------------------------------------------|---------------------------------------------------|
| GET      | `/api/team-project`           | Lista todos os projetos                           | `id`, `name`, `description`, `deadline`, `skills`, `stacks`, `ownerId`, `totalValue`, `status`, `createdAt` |
| POST     | `/api/team-project`           | Cria um novo projeto, sempre como `BUSCANDO`      | `name`, `description`, `deadline`, `skills`, `stacks`, `totalValue`, `github`, `siteUrl`                    |
| GET      | `/api/team-project/:id`       | Busca um projeto específico pelo ID               | `id`, `name`, `description`, `deadline`, `skills`, `stacks`, `ownerId`, `totalValue`, `status`, `createdAt` |
| PUT      | `/api/team-project/:id`       | Atualiza um projeto existente, sem mudar o status | `name`, `description`, `deadline`, `skills`, `stacks`, `totalValue`, `github`, `siteUrl`                    |
| DELETE   | `/api/team-project/:id`       | Remove um projeto pelo ID                         | -                                                 |
| GET      | `/api/team-project/count`     | Retorna a quantidade total de projetos            | `count`                                           |
| GET      | `/api/team-project/summary`   | Retorna um resumo dos projetos                    | `id`, `name`, `description`, `deadline`, `skills`, `stack-status (stacksFilled, stacksTotal)`,  |
| GET      | `/api/team-project/user`      | Projetos criados e assumidos pela pessoa logada (`dashboard.service.ts`) | `createdProjects`, `joinedProjects`, cada um com `id`, `name`, `description`, `deadline`, `status`, `skills`, `stacksFilled`, `stacksTotal` |
| PATCH    | `/api/team-project/user`      | Inicia a produção (`BUSCANDO` → `EM_ANDAMENTO`) ou conclui (`EM_ANDAMENTO` → `CONCLUIDO`); owner ou ADMIN | `id`, `status` (`EM_ANDAMENTO` ou `CONCLUIDO`) |

**Campos principais:**
- `id`: Identificador do projeto
- `name`: Nome do projeto
- `description`: Descrição do projeto
- `deadline`: Data limite do projeto
- `skill`: Skills do projeto
- `stack`: Stacks do projeto
- `ownerId`: ID do usuário proprietário
- `totalValue`: Valor total do projeto
- `status`: Status do projeto (`BUSCANDO`, `EM_ANDAMENTO` ou `CONCLUIDO`). Só muda pelo `PATCH /api/team-project/user` e pelo recálculo automático (`checkProjectStatus`); a criação e a edição descartam o `status` enviado.
- `createdAt`: Data de criação do projeto

---

## 🔒 Projeto concluído

Com o projeto em `CONCLUIDO`, a equipe fica congelada (#985), inclusive para o
`ADMIN`:

- `PUT /api/team-project/:id` recusa mudar as vagas (adicionar, remover, trocar
  a stack ou mudar o percentual) com **400** e
  `MESSAGES.PROJECT.COMPLETED_STACKS_LOCKED`. Os outros campos continuam
  editáveis: enviando as mesmas vagas, a edição passa e nenhuma vaga nem
  `StackTaken` é tocada.
- `DELETE /api/team-project/:id` recusa com **400** e
  `MESSAGES.PROJECT.COMPLETED_CANNOT_DELETE`.

**Por quê:** a equipe do projeto concluído é quem avalia e é avaliada no ciclo
de feedback, e o projeto aparece no portfólio de quem participou. Mudar a
equipe ou excluir o projeto apagaria a reputação de outras pessoas
(`docs/02 - produto/feedback/feedback-reputacao.md`, seções 8 e 13).

A verificação de permissão vem antes: quem não é owner nem `ADMIN` recebe
**403**, sem saber o status do projeto.

---

## 🧩 Pelo menos uma stack

`POST /api/team-project` e `PUT /api/team-project/:id` exigem `stacks` com pelo
menos uma vaga, como o formulário. Sem isso, respondem **400** com
`MESSAGES.GENERAL.INVALID_DATA`.

**Por quê:** projeto sem vaga não forma equipe. Antes, ele ia sozinho para
`EM_ANDAMENTO` no recálculo (0 vagas assumidas de 0), e uma edição sem `stacks`
apagava todas as vagas e quem as tinha assumido (#1112). O recálculo
(`checkProjectStatus`) também só promove quando há pelo menos uma vaga.
