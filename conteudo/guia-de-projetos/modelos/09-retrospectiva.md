# Retrospectiva

> Modelo da [etapa 9 do Guia de Projetos](../09-encerramento.md).
> Copie o bloco abaixo para um arquivo do repositório, como
> `docs/retrospectiva.md`, ou para a wiki, e preencha com a equipe.

```markdown
# Retrospectiva — [nome do projeto]

**Data:** [dd/mm/aaaa]
**Quem participou:** [nomes]
**Quem conduziu:** [nome]

## O que funcionou

- [O que vamos repetir no próximo projeto.]

## O que não funcionou

- [O que atrapalhou. Fale do que aconteceu, não de quem.]

## O que levamos para o próximo projeto

| Ação | Quem | Até quando |
|---|---|---|
| [Uma ação concreta] | [nome] | [data ou "próximo projeto"] |

## Estado final do projeto

- **Endereço do sistema:** [link]
- **Pronto:** [as histórias entregues]
- **Ficou de fora:** [as histórias que não entraram, com o link das issues]
- **Bugs conhecidos:** [link das issues abertas]
- **Como continuar:** [link do README de manutenção]
- **Quem procurar:** [nome e canal, e até quando]
```

## Exemplo preenchido

```markdown
# Retrospectiva — Cardápio da Cantina

**Data:** 29/03
**Quem participou:** Ana, Bruno e Carla
**Quem conduziu:** Ana

## O que funcionou

- O roteiro de teste achou o bug do voto sem internet antes da entrega.
- Dividir as issues por pessoa na etapa 4 mostrou que a Ana e o Bruno
  não cabiam no prazo, e deu tempo de redistribuir.
- Os PRs pequenos foram revisados no mesmo dia.

## O que não funcionou

- A tela de resultado mudou depois que a API já estava pronta, e o
  back-end teve de ser refeito em parte.
- O fuso do servidor só apareceu no sistema no ar.

## O que levamos para o próximo projeto

| Ação | Quem | Até quando |
|---|---|---|
| Mostrar as telas para quem faz o back-end antes de começar a API | Carla | Próximo projeto |
| Publicar uma versão de teste na primeira semana | Bruno | Próximo projeto |

## Estado final do projeto

- **Endereço do sistema:** [endereço publicado]
- **Pronto:** ver o cardápio da semana, atualizar o cardápio, votar no
  prato favorito e ver o resultado da votação.
- **Ficou de fora:** ver o cardápio da semana seguinte (história Should).
- **Bugs conhecidos:** dá para votar de novo numa janela anônima
  (limitação aceita, anotada no README).
- **Como continuar:** o README do repositório.
- **Quem procurar:** a Ana, pelo e-mail da cantina, até o fim do semestre.
```
