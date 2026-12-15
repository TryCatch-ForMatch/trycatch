# Checklist de acessibilidade

> Modelo da [etapa 7 do Guia de Projetos](../07-qualidade-e-testes.md).
> Copie o bloco abaixo para uma issue, como "Conferir a acessibilidade", e
> confira cada tela principal. Ele cobre o básico; não substitui uma
> avaliação completa.

```markdown
## Acessibilidade — [nome da tela]

### Teclado

- [ ] Dá para chegar a todos os botões, links e campos só com a tecla Tab.
- [ ] A ordem do Tab segue a ordem da tela, de cima para baixo.
- [ ] Dá para ver onde está o foco (uma borda ou um destaque).
- [ ] Dá para acionar os botões com Enter ou espaço.

### Leitura

- [ ] O texto se lê bem sobre o fundo (contraste).
- [ ] A informação não depende só da cor: um erro tem também um texto ou
      um ícone.
- [ ] Com o zoom em 200%, a página continua usável, sem texto cortado.
- [ ] Os títulos seguem uma ordem (um título principal, depois os
      subtítulos).

### Imagens e campos

- [ ] Toda imagem que informa algo tem um texto alternativo.
- [ ] Imagens só de enfeite não são lidas pelo leitor de tela.
- [ ] Todo campo tem um rótulo visível, não só um texto de exemplo dentro
      dele.
- [ ] As mensagens de erro dizem o que fazer para corrigir.

### Ferramenta automática

- [ ] O Lighthouse (aba "Acessibilidade" no Chrome) não aponta problemas
      graves. Nota: [número].
```

## Exemplo preenchido

```markdown
## Acessibilidade — Cardápio da semana

### Teclado

- [x] Dá para chegar a todos os botões "Votar" só com a tecla Tab.
- [x] A ordem do Tab segue os dias da semana.
- [ ] Dá para ver onde está o foco. → Issue #16: o botão "Votar" não
      muda quando recebe o foco.
- [x] Dá para votar com Enter.

### Leitura

- [x] O texto se lê bem sobre o fundo.
- [x] O dia de hoje aparece com a palavra "Hoje", não só com uma cor
      diferente.
- [x] Com o zoom em 200%, a página continua usável.
- [x] Os títulos seguem uma ordem.

### Imagens e campos

- [x] O logotipo da cantina tem o texto alternativo "Cantina da escola".
- [x] O ícone de enfeite do topo não é lido.
- [x] A página não tem campos.
- [x] A mensagem de erro diz "Sem conexão, tente de novo".

### Ferramenta automática

- [x] O Lighthouse não aponta problemas graves. Nota: 94.
```
