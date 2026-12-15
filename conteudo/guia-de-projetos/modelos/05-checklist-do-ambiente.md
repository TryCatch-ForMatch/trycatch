# Checklist do ambiente

> Modelo da [etapa 5 do Guia de Projetos](../05-preparacao-do-ambiente.md).
> Copie o bloco abaixo para uma issue do projeto, como "Preparar o
> ambiente", e marque cada item quando ficar pronto.

```markdown
## Preparar o ambiente

### Essencial

- [ ] Repositório criado no GitHub: [link]
- [ ] Equipe convidada: [nomes]
- [ ] README inicial com o que é o projeto, como rodar e como contribuir
- [ ] `.gitignore` da linguagem [qual], antes do primeiro código
- [ ] Os arquivos com senhas ([ex.: `.env`]) estão no `.gitignore` e não
      aparecem no `git status`
- [ ] Branch principal protegida: só muda por PR, com [1] aprovação
- [ ] Quem administra também segue a regra [ou: só uma pessoa administra
      e a equipe sabe quando ela junta sem revisão]
- [ ] Repositório ligado ao quadro: [link do quadro]
- [ ] Padrão de nome das branches combinado: [ex.: `tipo/número-resumo`]

### Completo

- [ ] Organização das branches escrita no README: [uma principal, ou
      principal e integração]
- [ ] Lint e formatação configurados: [ferramentas]
- [ ] Lint e formatação rodam antes de cada commit
- [ ] Padrão de commits combinado: [ex.: Conventional Commits]
- [ ] Modelo de PR em `.github/pull_request_template.md`
- [ ] Modelos de issue em `.github/ISSUE_TEMPLATE/`
- [ ] CI no GitHub Actions: [o que roda, ex.: lint e testes]
- [ ] A branch principal só aceita PR com a CI passando
- [ ] Definição de pronto escrita: [link]
```
