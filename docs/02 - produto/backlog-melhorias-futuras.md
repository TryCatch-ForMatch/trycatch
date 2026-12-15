# Backlog de Melhorias Futuras

**Classificação:** Documento de Produto / Backlog
**Camada:** 2 — Documentos de Produto e Funcionalidades
**Status do documento:** vivo — atualizado a cada decisão de adiar uma funcionalidade
**Estado consolidado:** ver [estado-das-funcionalidades.md](estado-das-funcionalidades.md)

---

## 1. Para que serve

Este documento guarda o que **foi decidido adiar**: funcionalidades que saíram
da plataforma, ou que nem entraram, porque não fazem sentido agora. Cada
entrada registra o que era, por que saiu e o que precisa acontecer para voltar,
para que a decisão não se perca quando o assunto reaparecer.

Não é uma lista de issues. Uma entrada só vira issue quando a mantenedoria
decidir trazê-la de volta. Entradas com escopo grande podem ter um épico em
**Backlog** no GitHub, indicado na própria entrada.

---

## 2. Entradas

### 2.1 Valor e percentual dos projetos

**Adiado em 11/12/2026.** **O valor não volta (decisão de 15/12/2026):** o
TryCatch não tem projetos remunerados (`visao-produto.md`, seção 7). Só o
percentual das stacks continua como melhoria futura.

**O que era:**
- **Valor do projeto** (`Project.totalValue`): valor declarado, em reais, mostrado no detalhe do projeto.
- **Percentual da stack** (`ProjectStack.percentage`): parte do projeto sob responsabilidade de cada stack. A soma tinha de fechar em 100% na criação e na edição.

**Por que saiu:**
- O TryCatch é uma comunidade gratuita, com o objetivo de contribuir com o desenvolvimento de cada pessoa. Mostrar o valor do projeto desviava desse foco e só confundia.
- O percentual complicava a formação das equipes. Para tirar uma stack vaga e concluir o projeto, era preciso redistribuir o percentual entre as demais para a soma voltar a 100%.

**Como ficou:**
- O formulário de projeto não pede mais valor nem percentual, e o detalhe do projeto não os mostra.
- A soma de 100% deixou de ser exigida.
- **As colunas continuam no banco**, sem migration:
  - projetos novos gravam `0` nos dois campos;
  - projetos antigos mantêm o que tinham, e a edição não sobrescreve.
- A API (`POST /api/team-project` e `PUT /api/team-project/[id]`) ainda aceita os dois campos, mas não os exige.
- A API separada `/api/project-stack`, que a interface não usa, continua com a validação antiga de percentual.

**Para voltar:**
1. Decidir se o percentual volta obrigatório. O valor do projeto não volta.
2. Se o percentual voltar obrigatório: definir o que fazer com os projetos criados no período em que ele gravou `0`, e como redistribuir ao tirar uma stack vaga (`gestao-projetos.md`, seção 6.2).
3. Reativar o campo de percentual no `ProjectStackSelector` e no `ProjectDetails`.

### 2.2 Fórum da comunidade

**Adiado em 11/12/2026.** Escopo completo no épico [#1018](https://github.com/TryCatch-ForMatch/trycatch/issues/1018).

**O que era:** item "Fórum" no menu do dashboard, que levava a uma tela "Em desenvolvimento".

**Por que saiu:** é uma funcionalidade grande, que precisa de tópicos, respostas aninhadas, marcação de resolvido, notificações e moderação com denúncia. Há trabalho mais importante antes dela. Enquanto isso, as dúvidas vão para a tela de Dúvidas Frequentes e para o Discord da comunidade.

**Como ficou:** saiu do menu. A página `/dashboard/forum` continua existindo.

**Para voltar:** seguir a ordem de sub-issues descrita no épico #1018, começando pelo documento de produto.

---

## Histórico de revisão

| Data | Alteração |
|---|---|
| 11/12/2026 | Criação, com as entradas de valor e percentual dos projetos e do Fórum |
