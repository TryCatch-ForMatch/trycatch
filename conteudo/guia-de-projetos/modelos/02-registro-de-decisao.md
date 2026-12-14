# Registro de decisão técnica

> Modelo da [etapa 2 do Guia de Projetos](../02-desenho-da-solucao.md).
> Também é conhecido como **ADR** (*Architecture Decision Record*).
> Copie o bloco abaixo para o seu repositório, um registro por decisão,
> apague as instruções entre colchetes e preencha.

**Quando escrever um registro:** quando a decisão é difícil de desfazer
depois (a linguagem, o banco, a hospedagem) ou quando alguém vai perguntar
"por que fizeram assim?".

**Nunca apague um registro.** Se a decisão mudar, escreva um novo e marque
o antigo como "Substituído pelo registro [número]". Assim, quem chega
depois entende o caminho.

```markdown
# Decisão [número] — [título curto]

**Data:** [dd/mm/aaaa]
**Situação:** [Proposta, Aprovada ou Substituída pelo registro número]

## Contexto

[O que aconteceu, ou o que o projeto precisa, que pediu esta decisão.]

## Decisão

[O que a equipe decidiu, numa ou duas frases.]

## Alternativas

- [Outra opção] — [por que ficou de fora].
- [Outra opção] — [por que ficou de fora].

## Consequências

[O que fica mais fácil e o que fica mais difícil por causa da decisão.]
```

## Exemplo preenchido

```markdown
# Decisão 1 — O cardápio fica numa planilha

**Data:** 03/03/2027
**Situação:** Aprovada

## Contexto

A equipe da cantina precisa atualizar o cardápio toda semana, sem pedir
ajuda à equipe de desenvolvimento. O login ficou de fora do projeto na
etapa 0.

## Decisão

A cantina escreve o cardápio numa planilha compartilhada, e o site lê a
planilha.

## Alternativas

- Uma tela de administração no site — exigiria login, que ficou de fora.
- A equipe de desenvolvimento atualiza o cardápio — a cantina dependeria
  de alguém toda semana.

## Consequências

A cantina já sabe usar planilha e não precisa de senha. Em troca, quem tem
o link da planilha consegue editar o cardápio: o link fica só com a equipe
da cantina.
```
