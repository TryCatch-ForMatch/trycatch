# Etapa 3 — Planejamento

> **Em uma frase:** transforme as histórias em tarefas pequenas, num
> quadro que toda a equipe vê, e combine a ordem de fazer.

## O que é

Planejar é responder a três perguntas:

- **O que fazer?** As tarefas, quebradas em pedaços pequenos.
- **Em que ordem?** O que vem primeiro e o que depende do quê.
- **Como acompanhar?** Um quadro em que todo mundo vê o que está sendo
  feito, por quem, e o que está parado.

### As palavras desta etapa

| Palavra | O que é |
|---|---|
| **Backlog** | A lista de tudo o que falta fazer. |
| **Issue** | Uma tarefa. No GitHub, cada issue tem um número, um texto e uma pessoa responsável. |
| **Épico** | Um grupo de issues com o mesmo objetivo. Por exemplo: "Votação". |
| **Quadro** | As issues organizadas em colunas, como "A fazer", "Fazendo" e "Feito". |
| **Marco** | Uma entrega parcial com data. Por exemplo: "cardápio no ar". |

### Três jeitos de trabalhar

| Método | Como funciona | Combina com |
|---|---|---|
| **Kanban** | Um quadro com colunas. Quem termina uma tarefa puxa a próxima. Sem ciclos fixos. | Equipes voluntárias, com horários diferentes. Projetos que evoluem sem parar. |
| **Scrum** | O trabalho anda em ciclos curtos, de uma ou duas semanas, as **sprints**. Cada sprint começa com um planejamento e termina com uma revisão. | Equipes com horário combinado e um prazo para entregar. |
| **Cascata** | Uma fase depois da outra: requisitos, desenho, código, testes, entrega. Só volta atrás se der muito errado. | Projetos em que nada muda no caminho. É raro em software. |

Na dúvida, comece pelo **Kanban**: é o mais simples, e as sprints podem
entrar depois, se a equipe sentir falta de um ritmo.

## Para que serve

Quando se pula esta etapa:

- duas pessoas fazem a mesma tarefa, e ninguém faz outra;
- uma tarefa enorme fica semanas "quase pronta";
- ninguém percebe que alguém está travado, porque o problema não aparece
  em lugar nenhum;
- o projeto chega ao fim do prazo sem nada funcionando, porque cada um
  começou por uma ponta.

## O que decidir

- **O método:** Kanban, Scrum ou outro.
- **As issues do MVP**, pequenas o bastante.
- **A ordem:** o que vem primeiro e o que depende do quê.
- **As colunas do quadro.**
- No Completo: **as estimativas**, **os marcos** e **os riscos**.

### Como quebrar o trabalho

Cada história Must da etapa 1 vira uma ou mais issues. Uma boa issue:

- cabe em **poucos dias** de trabalho de uma pessoa;
- tem **critérios de aceite** (os da história, ou uma parte deles);
- pode ser revisada sozinha, num pull request pequeno.

Se uma issue parece grande, ela provavelmente é. Quebre por partes do
sistema (front-end, back-end) ou por passos (primeiro mostrar, depois
editar).

### Por que estimativas erram

Estimar é dar um palpite de quanto uma tarefa vai levar. O palpite quase
sempre fica **abaixo** do real, porque:

- a gente imagina o caminho em que nada dá errado;
- aparecem coisas que ninguém previu: um erro estranho, uma dúvida, uma
  semana corrida;
- quem nunca fez aquilo não tem com o que comparar.

Por isso a etapa 4 soma uma **margem** ao total. Estimar não é acertar: é
ter uma ordem de grandeza para saber se o prazo cabe.

## Como fazer

### Essencial

Uma reunião de uma hora com a equipe.

1. **Crie um quadro no GitHub Projects**, ligado ao repositório.
2. **Crie as colunas:** A fazer, Fazendo, Em revisão e Feito.
3. **Transforme cada história Must em issues pequenas**, com os critérios
   de aceite no texto. Use o modelo de issue abaixo.
4. **Dê um tamanho a cada issue:** P (até meio dia de trabalho), M (um
   dia) ou G (dois ou três dias). Uma issue maior que G deve ser
   quebrada. Os tamanhos servem para a conta de prazo da etapa 4.
5. **Ponha as issues na ordem** em que vão ser feitas, a mais importante
   no alto. Anote quando uma depende de outra.
6. **Combine a regra do quadro:** cada pessoa tem no máximo uma issue em
   "Fazendo" de cada vez.

### Completo

Tudo do Essencial, e mais:

1. **Agrupe as issues em épicos**, um por grande parte do sistema.
2. **Estime em horas** cada issue, com a equipe junta. Quem vai fazer a
   tarefa tem a palavra final. Se preferir, use **pontos**, que comparam o
   tamanho das tarefas entre si em vez de medir tempo.
3. **Marque os marcos:** as entregas parciais, com data. Cada marco
   precisa de algo que funcione e que dê para mostrar.
4. **Decida sobre sprints.** Se a equipe tem horário combinado, use ciclos
   de duas semanas, com um planejamento no começo e uma revisão no fim.
5. **Liste os riscos** e decida o que fazer com cada um (veja o modelo do
   plano).
6. **Registre tudo no plano do projeto.**

## Exemplo

### Cardápio da Cantina — Essencial

As quatro histórias Must da etapa 1 viraram oito issues:

| # | Issue | História | Tamanho | Depende de |
|---|---|---|---|---|
| 1 | Criar o repositório e a página inicial | — | P | — |
| 2 | Ler o cardápio da planilha | 2 | M | 1 |
| 3 | Mostrar o cardápio da semana | 1 | M | 2 |
| 4 | Deixar o cardápio legível no celular | 1 | P | 3 |
| 5 | Criar a API e o banco dos votos | 3 | G | 1 |
| 6 | Botão "Votar" e um voto por semana em cada navegador | 3 | M | 3, 5 |
| 7 | Contar os votos da semana | 4 | M | 5 |
| 8 | Tela de resultado para a cantina | 4 | M | 7 |

**O quadro na segunda semana:**

| A fazer | Fazendo | Em revisão | Feito |
|---|---|---|---|
| 7, 8 | 5 (back-end), 6 (front-end) | 4 | 1, 2, 3 |

**Repare na ordem.** O cardápio (issues 2 a 4) vem antes da votação,
porque já resolve parte do problema sozinho: se o prazo apertar, o site
pode ir ao ar só com o cardápio. A pessoa do back-end começa a API (issue
5) em paralelo, porque ela não depende das telas.

### TryCatch — Completo

- **Método:** o TryCatch usa **Kanban**, sem sprints. A equipe é
  voluntária, cada pessoa tem um horário, e o projeto não tem data para
  acabar.
- **Épicos e issues:** cada parte grande do sistema tem um épico, e as
  issues ficam como sub-issues dele. Veja o épico do próprio guia, o
  [#1028](https://github.com/TryCatch-ForMatch/trycatch/issues/1028), com
  uma issue por etapa.
- **Colunas do quadro:** Backlog, Ready (pronta para começar), In
  Progress, In review, Done e Blocked (travada, esperando outra coisa).
- **Modelos de issue:** ficam em
  [`.github/ISSUE_TEMPLATE/`](../../.github/ISSUE_TEMPLATE/), um para cada
  tipo: funcionalidade, bug, documentação, épico e pesquisa.
- **O que é uma boa issue:** o
  [modelo de gestão de trabalho](../../docs/01%20-%20estrategia/gestao-trabalho/modelo-gestao-trabalho-atualizado.md)
  explica os critérios, na seção 4, e quando uma issue está pronta, na
  seção 5.

## Modelo

- [Issue](modelos/03-issue.md): o texto para copiar em cada tarefa, com
  o tamanho e as dependências.
- [Plano do projeto](modelos/03-plano-do-projeto.md): o método, as
  colunas do quadro, e, no Completo, os marcos e os riscos.

## Checklist de saída

A etapa terminou quando:

- [ ] o quadro existe e toda a equipe tem acesso;
- [ ] toda história Must virou pelo menos uma issue;
- [ ] toda issue tem critérios de aceite e um tamanho;
- [ ] nenhuma issue é maior que G;
- [ ] as issues estão em ordem, com as dependências anotadas;
- [ ] a equipe combinou a regra de uma issue por pessoa em "Fazendo".

No **Completo**, também:

- [ ] as issues estão agrupadas em épicos;
- [ ] toda issue tem uma estimativa em horas ou pontos;
- [ ] os marcos têm data e uma entrega que dá para mostrar;
- [ ] os riscos estão listados, cada um com o que fazer;
- [ ] o plano do projeto está registrado.

## Ferramentas

Todas têm opção gratuita.

- **GitHub Issues**, para as tarefas.
- **GitHub Projects**, para o quadro. Ele já vem com um modelo de quadro
  Kanban.
- **Milestones do GitHub**, para os marcos no Completo.
