# 🗂️ API Upload

Esta pasta contém as rotas para upload de avatar de usuário, utilizando o Cloudinary.

---

## 📁 Estrutura da pasta
```
├── upload/
    └── avatar/route.ts
```
---

## 📚 Endpoints

| Método   | Rota                   | Descrição                       | Campos principais         |
|----------|------------------------|---------------------------------|--------------------------|
| POST     | `/api/upload/avatar`   | Faz upload de avatar do usuário | `file` (imagem), `userId` |

**Campos principais:**
- `file`: Arquivo de imagem enviado para ser usado como avatar
- `userId` (opcional): id da pessoa dona do avatar. Sem ele, vale a pessoa
  logada. Só ADMIN pode enviar o id de outra pessoa; os demais papéis recebem
  403, e um id inexistente recebe 404.

**Resposta:** `data.url`, a URL da imagem no Cloudinary.

---

## 🔒 Observações

- Exige sessão ativa (qualquer papel).
- Aceita PNG, JPEG ou WebP de até 2 MB.
- O arquivo é salvo em `avatars/<id da pessoa dona do avatar>`, sobrescrevendo
  o anterior. Cada pessoa tem um único arquivo.
- A rota **não** altera o perfil: ela devolve a URL, e quem chama grava o
  avatar com `PUT /api/user/:id` (ou `PUT /api/user-admin/:id`, no painel admin).
- Na criação de usuário pelo admin, o avatar é enviado depois que o usuário é
  criado, já com o `userId` dele.
- Na tela de perfil, o upload só acontece ao salvar as alterações; selecionar a
  imagem mostra apenas o preview local.
