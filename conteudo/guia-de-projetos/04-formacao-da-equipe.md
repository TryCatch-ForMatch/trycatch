# Etapa 4 — Formação da equipe

> **Em uma frase:** calcule de quantas pessoas e de quantas horas o projeto
> precisa, e chegue a um prazo que dá para cumprir.

## O que é

Nesta etapa, você junta três números:

| Número | A pergunta | De onde vem |
|---|---|---|
| **Esforço** | Quantas horas de trabalho o projeto tem? | A soma das issues da etapa 3, mais uma margem |
| **Capacidade** | Quantas horas por semana a equipe tem? | Pessoas × horas por semana de cada uma |
| **Prazo** | Em quantas semanas o projeto fica pronto? | Esforço ÷ capacidade |

Com eles, você decide **quantas pessoas** o projeto precisa, **quais
papéis** elas ocupam e **quanto tempo** cada uma combina dedicar.

### A conta

```text
Esforço    = soma das issues + margem
Capacidade = pessoas × horas por semana
Prazo      = esforço ÷ capacidade (arredonde para cima)
```

**A conta também vale para cada pessoa.** A soma da equipe pode caber e,
mesmo assim, uma pessoa ficar com o dobro do trabalho das outras. Faça a
mesma conta com as issues e as horas de cada pessoa: o prazo do projeto é
o da pessoa mais carregada.

**Por que a margem.** Como a etapa 3 explicou, as estimativas quase
sempre ficam abaixo do real. A margem cobre os imprevistos e o trabalho
que não vira issue: reuniões, revisões, dúvidas, uma semana corrida.
Comece com **30%**.

**De tamanho para horas.** Se você deu tamanhos às issues na etapa 3, use
esta conversão. Ela parte de um dia de trabalho focado, que rende umas 6
horas:

| Tamanho | Horas |
|---|---|
| P (até meio dia) | 3 h |
| M (um dia) | 6 h |
| G (até dois dias) | 12 h |

### Os papéis

Cada pessoa da equipe ocupa um ou mais papéis. Os mais comuns:

| Papel | O que faz |
|---|---|
| **Front-end** | Constrói o que aparece na tela. |
| **Back-end** | Constrói a API, as regras e o acesso ao banco. |
| **Design** | Desenha as telas e cuida da experiência de uso. |
| **Testes** | Confere se cada issue cumpre os critérios de aceite. |
| **Organização** | Cuida do quadro, marca as reuniões e destrava quem está parado. |

No TryCatch, os papéis técnicos viram as **stacks** do projeto (o
desenho da etapa 2 já disse quais são), e cada stack é uma vaga. A
organização costuma ficar com quem cadastrou o projeto.

## Para que serve

Quando se pula esta etapa:

- o prazo é chutado e estoura, e a equipe se frustra;
- uma pessoa fica com muito mais trabalho que as outras;
- o projeto abre vagas demais, ou de menos;
- ninguém sabe quanto tempo cada um combinou dedicar, e as cobranças
  viram conflito.

## O que decidir

- **Quantas pessoas**, e em quais papéis.
- **Quantas horas por semana** cada pessoa dedica.
- **O prazo**, e o que fazer se ele não couber.
- No Completo: **quem fica com cada papel** e **o acordo da equipe**.

### Quando o prazo não cabe

Se a conta der mais semanas do que o projeto tem, há três saídas:

| Saída | O que muda | Cuidado |
|---|---|---|
| **Menos escopo** | Tira ou simplifica issues: Should e Could primeiro. | Quase sempre é a melhor saída. Confira se o MVP continua resolvendo o problema da etapa 0. |
| **Mais horas** | Cada pessoa dedica mais tempo por semana. | Só funciona se as pessoas tiverem esse tempo de verdade. Promessa de hora extra costuma não se cumprir. |
| **Mais pessoas** | A capacidade aumenta. | Não divide o prazo na mesma proporção (veja abaixo). |

### Por que dobrar a equipe não divide o prazo pela metade

- **Quem chega precisa aprender.** Uma pessoa nova passa os primeiros
  dias entendendo o projeto e tira tempo de quem explica.
- **Mais gente, mais conversa.** Com 3 pessoas, há 3 pares que precisam
  se entender. Com 6, são 15. O tempo combinando cresce mais rápido que a
  equipe.
- **Nem tudo se divide.** Uma issue que depende de outra espera, não
  importa quantas pessoas estejam livres.

Por isso, aumentar a equipe ajuda mais no começo do projeto do que no
meio, e ajuda pouco quando o prazo já está apertado.

## Como fazer

### Essencial

Meia hora com a equipe, depois do planejamento.

1. **Some as horas das issues** do MVP, com a conversão de tamanho para
   horas.
2. **Acrescente 30% de margem.** Esse é o esforço.
3. **Pergunte a cada pessoa** quantas horas por semana ela consegue
   dedicar, de verdade. Some: essa é a capacidade.
4. **Divida o esforço pela capacidade** e arredonde para cima. Esse é o
   prazo, em semanas.
5. **Confira a carga de cada pessoa:** separe as issues por pessoa e faça
   a mesma conta para cada uma. Se alguém passa do prazo, redistribua as
   issues.
6. **Se não couber,** escolha uma das três saídas e refaça a conta.
7. **Transforme as semanas numa data:** some o prazo à data de início do
   projeto.
8. **Cadastre o projeto no TryCatch:** as vagas no campo **Stacks** e a
   data no campo **Prazo**.

### Completo

Tudo do Essencial, e mais:

1. **Calcule a capacidade semana a semana.** As horas nem sempre são
   iguais: semanas de prova, férias ou viagem têm horas a menos. Nesse
   caso, a divisão não serve. Some a capacidade de cada semana, uma por
   uma, até a soma chegar ao esforço: o prazo é a semana em que isso
   acontece.
2. **Ajuste a margem ao risco.** Use 30% como base e suba até 50% se o
   projeto usa uma tecnologia que a equipe não conhece, guarda dados
   pessoais ou depende de serviços externos.
3. **Confira o prazo contra os marcos** da etapa 3. Cada marco precisa
   caber na capacidade até a sua data.
4. **Defina quem fica com cada papel,** incluindo a organização e os
   testes, que não têm stack própria.
5. **Escreva o acordo da equipe** (veja o modelo abaixo): como a equipe se
   comunica, quando se reúne, quanto tempo cada pessoa dedica e o que
   fazer se alguém precisar sair.

## Exemplo

### Cardápio da Cantina — Essencial

**Esforço.** As oito issues da etapa 3:

| Tamanho | Issues | Horas |
|---|---|---|
| P | 1 e 4 | 2 × 3 h = 6 h |
| M | 2, 3, 6, 7 e 8 | 5 × 6 h = 30 h |
| G | 5 | 1 × 12 h = 12 h |
| **Total** | | **48 h** |

Com 30% de margem: 48 h × 1,3 ≈ **63 h**.

**Capacidade.** 3 pessoas × 6 h por semana = **18 h por semana**.

**Prazo da equipe.** 63 ÷ 18 = 3,5, arredondado para **4 semanas**. Parece
caber no prazo que a cantina pediu.

**A carga de cada pessoa.** Separando as issues por papel, a conta muda:

| Pessoa | Issues | Horas | Com margem | Semanas |
|---|---|---|---|---|
| Ana (front-end) | 1, 3, 4, 6 e 8 | 24 h | 31 h | 5,2 → 6 |
| Bruno (back-end) | 2, 5 e 7 | 24 h | 31 h | 5,2 → 6 |
| Carla (design e testes) | — | 0 h | — | — |

A equipe cabe em 4 semanas, mas a Ana e o Bruno precisariam de 6. A
equipe fez dois ajustes:

- **Redistribuiu:** a Carla, que desenhou as telas, assume a issue 4
  (deixar legível no celular) e a 8 (tela de resultado).
- **Simplificou:** o serviço do banco escolhido na etapa 2 já oferece uma
  API pronta para gravar e ler os votos. A issue 5 caiu de G para M.

| Pessoa | Issues | Horas | Com margem | Semanas |
|---|---|---|---|---|
| Ana (front-end) | 1, 3 e 6 | 15 h | 19,5 h | 3,3 → 4 |
| Bruno (back-end) | 2, 5 e 7 | 18 h | 23,4 h | 3,9 → 4 |
| Carla (design e testes) | 4 e 8 | 9 h | 11,7 h | 2, e o resto do tempo para design e testes |

Agora todo mundo cabe em **4 semanas**.

**E a história Should?** A história 5 (ver o cardápio da semana seguinte)
seria mais uma issue M. Ninguém tem 6 h livres sem tirar tempo do MVP. A
equipe decidiu deixá-la para depois, se sobrar tempo.

**O prazo como data.** O projeto começa na segunda-feira, 01/03. Quatro
semanas depois, o prazo é a sexta-feira, **26/03**.

**No TryCatch:** as stacks React e Node.js, e 26/03 no campo Prazo. Quem
cadastrou o projeto cuida da organização.

### TryCatch — Completo

- **Stacks como vagas:** no TryCatch, o projeto é cadastrado com as
  stacks e o prazo, e cada stack é uma vaga. A equipe pode começar a
  trabalhar antes de todas as vagas estarem ocupadas, desde que pelo menos
  uma esteja. As regras estão na seção 6.2 de
  [`gestao-projetos.md`](../../docs/02%20-%20produto/projetos/gestao-projetos.md).
- **Sem prazo fixo:** a própria plataforma é feita por uma comunidade
  voluntária e não tem data para acabar. Em vez de calcular um prazo para
  tudo, a equipe trabalha por entregas: cada épico é uma entrega.
- **Acordo da equipe:** fica em dois documentos públicos. O
  [guia de contribuição](../../CONTRIBUTING.md) diz como trabalhar no
  projeto, do ambiente ao pull request. O
  [código de conduta](../../CODE_OF_CONDUCT.md) diz como as pessoas se
  tratam.

## Modelo

- [Cálculo da equipe](modelos/04-calculo-da-equipe.md): a conta de
  esforço, capacidade e prazo, numa tabela. Serve para os dois níveis.
- [Acordo da equipe](modelos/04-acordo-da-equipe.md): comunicação,
  reuniões, disponibilidade e saídas. Para o Completo.

## Checklist de saída

A etapa terminou quando:

- [ ] o esforço está calculado, com a margem;
- [ ] cada pessoa disse quantas horas por semana consegue dedicar;
- [ ] o prazo cabe, ou a equipe escolheu uma saída e refez a conta;
- [ ] a carga de cada pessoa também cabe no prazo;
- [ ] todo papel técnico tem uma vaga no TryCatch;
- [ ] o campo Prazo do projeto no TryCatch tem a data: o início mais as
      semanas da conta.

No **Completo**, também:

- [ ] a capacidade foi somada semana a semana, com as semanas de menos
      horas;
- [ ] a margem foi ajustada ao risco do projeto;
- [ ] cada marco cabe na capacidade até a sua data;
- [ ] todo papel tem uma pessoa, inclusive organização e testes;
- [ ] o acordo da equipe está escrito e todos concordaram.

## Ferramentas

Todas têm opção gratuita.

- **Uma planilha** ou **uma tabela no `README.md`**, para a conta.
- **O cadastro de projeto do TryCatch**, para as vagas e o prazo.
