# Definição de pronto

> Modelo da [etapa 5 do Guia de Projetos](../05-preparacao-do-ambiente.md).
> Copie o bloco abaixo para o README ou para um arquivo
> `docs/definicao-de-pronto.md`, ajuste com a equipe e apague as
> instruções entre colchetes.

**Critério de aceite e definição de pronto não são a mesma coisa.** O
critério de aceite muda em cada issue e diz se ela faz **o que devia**. A
definição de pronto vale para todas as issues e diz se o trabalho tem **a
qualidade combinada**. Uma issue só termina quando cumpre as duas.

```markdown
## Definição de pronto

Uma issue está pronta quando:

- [ ] cumpre todos os critérios de aceite;
- [ ] o PR foi revisado e aprovado por outra pessoa;
- [ ] a CI passou: [ex.: lint e testes];
- [ ] [os testes novos cobrem o que mudou;]
- [ ] funciona no celular [se o projeto exige];
- [ ] o README ou a documentação foram atualizados, se a mudança pede;
- [ ] o PR foi juntado à branch [principal].
```

## Exemplo preenchido

```markdown
## Definição de pronto

Uma issue está pronta quando:

- [ ] cumpre todos os critérios de aceite;
- [ ] o PR foi revisado e aprovado por outra pessoa;
- [ ] a Carla testou no celular;
- [ ] o README foi atualizado, se a mudança muda como rodar o projeto;
- [ ] o PR foi juntado à `main`.
```
