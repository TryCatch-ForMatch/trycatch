# Checklist de revisão de código

> Modelo da [etapa 6 do Guia de Projetos](../06-desenvolvimento.md).
> Use a lista abaixo em cada PR que você revisar. Se quiser, copie para o
> modelo de PR do repositório, para quem abre o PR conferir antes.

```markdown
## Revisão

### O que o PR faz

- [ ] O PR está ligado a uma issue (`Closes #número`).
- [ ] Cumpre todos os critérios de aceite da issue.
- [ ] Não faz mais do que a issue pede. Se faz, o motivo está explicado.

### Funciona

- [ ] Rodei o projeto com a branch do PR e testei o caminho principal.
- [ ] Testei um caso que pode dar errado: [ex.: campo vazio, sem
      internet, planilha sem cardápio].
- [ ] A CI passou.

### Dá para entender

- [ ] Os nomes dizem o que as coisas fazem.
- [ ] Um trecho difícil tem um comentário explicando o porquê.
- [ ] Não há código comentado nem sobras de teste.

### Segurança

- [ ] Nenhuma senha, chave ou dado pessoal no código ou nos commits.
- [ ] [Se o PR mexe em quem pode ver ou mudar algo: a regra está
      conferida.]

### Os comentários

- [ ] Marquei o que é **obrigatório** e o que é **sugestão**.
- [ ] Comentei sobre o código, não sobre a pessoa.
- [ ] Disse também o que ficou bom.
```

## Exemplo de comentários

```markdown
**Obrigatório:** depois de votar, se eu recarregar a página, o botão
"Votar" volta. O critério diz que ele some até a semana seguinte.

**Sugestão:** o nome `x` em `contarVotos` podia ser `voto`; fica mais
fácil de ler.

Ficou bom: a mensagem "Voto registrado" aparece rápido no celular.
```
