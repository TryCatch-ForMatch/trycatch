# Issue

> Modelo da [etapa 3 do Guia de Projetos](../03-planejamento.md).
> Copie o bloco abaixo para o texto de uma issue, apague as instruções
> entre colchetes e preencha.

Uma issue é uma **tarefa**. Ela pode cobrir uma história inteira ou só uma
parte. Para escrever a história, use o
[modelo de história de usuário](01-historia-de-usuario.md).

```markdown
## O que fazer

[A tarefa, numa ou duas frases.]

## História

[O número ou o título da história da etapa 1 que esta issue atende. Se não
atende nenhuma, como "criar o repositório", escreva "—".]

## Critérios de aceite

- [ ] [Condição verificável: dá para responder sim ou não.]
- [ ] [Outra condição.]

## Tamanho

[P (até meio dia), M (um dia) ou G (dois ou três dias). No Completo, as
horas ou os pontos.]

## Depende de

[O número das issues que precisam estar prontas antes. Se nenhuma, "—".]
```

## Exemplo preenchido

```markdown
## O que fazer

Mostrar o botão "Votar" em cada prato e registrar o voto na API.

## História

3 — Como estudante, quero votar no prato favorito da semana.

## Critérios de aceite

- [ ] Cada prato do cardápio tem um botão "Votar".
- [ ] Depois de votar, o estudante vê a mensagem "Voto registrado".
- [ ] No mesmo navegador, o botão some até a semana seguinte.

## Tamanho

M.

## Depende de

#3 (mostrar o cardápio) e #5 (API dos votos).
```
