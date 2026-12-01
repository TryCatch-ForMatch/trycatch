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
| POST     | `/api/upload/avatar`   | Faz upload de avatar do usuário | `file` (imagem)          |

**Campos principais:**
- `file`: Arquivo de imagem enviado para ser usado como avatar

**Resposta:** `data.url`, a URL da imagem no Cloudinary.

---

## 🔒 Observações

- Exige sessão ativa (qualquer papel).
- Aceita PNG, JPEG ou WebP de até 2 MB.
- O arquivo é salvo em `avatars/<id da pessoa logada>`, sobrescrevendo o anterior.
- A rota **não** altera o perfil: ela devolve a URL, e quem chama grava o
  avatar com `PUT /api/user/:id`.
- Na tela de perfil, o upload só acontece ao salvar as alterações; selecionar a
  imagem mostra apenas o preview local.
