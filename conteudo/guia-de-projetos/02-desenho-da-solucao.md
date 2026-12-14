# Etapa 2 — Desenho da solução

> **Em uma frase:** decida como o sistema vai ser, com as telas, as partes
> e a tecnologia, antes de escrever a primeira linha de código.

## O que é

Na etapa 1, você decidiu **o que** o sistema faz. Agora decide **como** ele
vai ser. O desenho tem quatro partes:

| Parte | A pergunta | Nível |
|---|---|---|
| **Telas e fluxos** | O que a pessoa vê e em que ordem? | Essencial |
| **Stack** | Com que tecnologia vamos construir, e por quê? | Essencial |
| **Arquitetura** | Quais são as partes do sistema e como elas conversam? | Completo |
| **Modelo de dados** | O que o sistema guarda, e como uma coisa se liga à outra? | Completo |

### As partes de um sistema

Quase todo sistema web tem estas peças:

| Peça | O que faz | No Cardápio |
|---|---|---|
| **Front-end** | O que aparece na tela, no navegador ou no celular | O site com o cardápio e o botão de votar |
| **Back-end** | Recebe os pedidos do front-end, aplica as regras e responde | Registra o voto e confere se é um por semana |
| **Banco de dados** | Guarda as informações | Os votos |
| **Serviços externos** | Coisas prontas que o sistema usa, de outra empresa | A planilha onde a cantina escreve o cardápio |

Desenhado, fica assim:

```text
Estudante ──► Front-end (site) ──► Back-end (API) ──► Banco de dados
                    │
                    └──► Planilha da cantina (serviço externo)
```

Um projeto pequeno pode não ter todas as peças. Um site que só mostra
informação, por exemplo, pode não precisar de back-end.

### A stack

**Stack** é o conjunto de tecnologias do projeto: a linguagem, o framework,
o banco e onde o sistema fica no ar. Não existe stack certa. Existe a que
combina com **o que o projeto precisa** e com **o que a equipe sabe**.

### Do desenho às vagas

No TryCatch, a equipe se forma pelas stacks. Ao cadastrar o projeto, cada
stack que você coloca no campo **Stacks** vira uma vaga, e cada vaga é
assumida por uma pessoa. Por isso o desenho vem antes da equipe: só dá para
abrir as vagas depois de saber de quais tecnologias o projeto precisa.

## Para que serve

Quando se pula esta etapa:

- cada pessoa constrói a sua parte de um jeito, e as partes não se
  encaixam;
- a equipe escolhe uma tecnologia que ninguém domina, ou que cobra para
  ficar no ar, e descobre isso no meio do projeto;
- as telas são refeitas várias vezes, porque ninguém combinou o que elas
  mostram;
- no TryCatch, o projeto abre vagas erradas e atrai pessoas para a stack
  que ele não vai usar.

## O que decidir

- **Quais telas** o sistema tem, e o caminho da pessoa por elas.
- **Qual stack** o projeto usa, com o motivo de cada escolha.
- **Quais vagas** abrir no TryCatch.
- No Completo: **as partes do sistema**, **o que ele guarda** e **o
  registro de cada decisão técnica**.

### Como escolher a stack

Responda, nesta ordem:

1. **O que o projeto precisa?** Um site que só mostra informação pede
   menos que um sistema com login e banco. Releia os requisitos da etapa 1.
2. **O que a equipe já sabe?** Num projeto curto, use o que a equipe
   domina. Aprender algo novo cabe num projeto, mas não em tudo ao mesmo
   tempo: escolha **uma** tecnologia nova, no máximo.
3. **Quanto custa?** Confira se a hospedagem e os serviços têm plano
   gratuito que dê conta do projeto, e quais são os limites desse plano.
4. **Onde vai ficar no ar?** A hospedagem precisa aceitar a stack
   escolhida.
5. **Tem material para aprender?** Documentação boa e comunidade ativa
   ajudam quando a equipe trava.

## Como fazer

### Essencial

Uma reunião de uma hora e meia com a equipe.

1. **Liste as telas** a partir das histórias Must da etapa 1. Cada
   história costuma virar uma tela, ou parte de uma.
2. **Rascunhe cada tela** no papel ou numa ferramenta simples: só caixas
   e textos, sem cor nem detalhe. O objetivo é combinar o que aparece.
3. **Desenhe o caminho** da pessoa: da tela em que ela chega até a tela em
   que ela termina o que veio fazer.
4. **Escolha a stack** com as cinco perguntas acima e anote o motivo de
   cada escolha.
5. **Transforme a stack em vagas** no cadastro do projeto no TryCatch.

### Completo

Tudo do Essencial, e mais:

1. **Faça um protótipo** das telas no Figma e mostre a quem tem o
   problema, como na etapa 1. Ajustar um protótipo é bem mais barato que
   ajustar código.
2. **Desenhe a arquitetura:** as partes do sistema e as setas entre elas,
   como no desenho de "O que é". Inclua os serviços externos, como envio de
   e-mail ou armazenamento de imagens.
3. **Desenhe o modelo de dados:** as **entidades** (as coisas que o
   sistema guarda, como "Usuário" e "Projeto") e as **relações** entre
   elas (um projeto tem várias vagas; uma pessoa assume uma vaga).
4. **Registre cada decisão técnica** num registro de decisão (veja o modelo
   abaixo): o contexto, o que foi decidido, o que foi descartado e o que
   muda por causa disso.

## Exemplo

### Cardápio da Cantina — Essencial

**As telas.**

| Tela | Quem usa | O que mostra |
|---|---|---|
| Cardápio da semana | Estudante | Os cinco dias úteis, com o prato principal e a sobremesa. Um botão "Votar" em cada prato. |
| Resultado | Equipe da cantina | Quantos votos cada prato teve na semana. |

**O caminho do estudante:** abre o site → vê o cardápio → toca em "Votar"
no prato favorito → vê a mensagem "Voto registrado".

**A stack.**

| Para quê | Escolha | Por quê |
|---|---|---|
| Front-end | React | A pessoa do front-end já usou React num curso. |
| Back-end | Node.js | A equipe toda sabe JavaScript; uma linguagem só para o projeto inteiro. |
| Banco de dados | PostgreSQL, num serviço com plano gratuito | Guarda os votos. O plano gratuito sobra para uma escola. |
| Cardápio | Planilha compartilhada | Decidido na etapa 1: a cantina edita a planilha, sem login. |
| Hospedagem | Serviço com plano gratuito que aceita React e Node.js | Custo zero. |

**As vagas no TryCatch:** React e Node.js. A terceira pessoa cuida do
design e dos testes: se a lista de stacks da plataforma tiver uma opção de
design, o projeto abre uma vaga para ela também.

**Repare na história 3**, "um voto por semana em cada navegador". Ela não
precisa de login: o navegador guarda a marca de que já votou. Foi o
desenho, e não o código, que mostrou isso.

### TryCatch — Completo

- **Registro das decisões técnicas:** o TryCatch registra cada decisão em
  [`adrs.md`](../../docs/03%20-%20tecnico/adrs/adrs.md). Veja a ADR-001
  (por que Next.js) e a ADR-003 (por que um sistema só, em vez de vários
  serviços separados).
- **Arquitetura e stack:**
  [`arquitetura-geral.md`](../../docs/03%20-%20tecnico/arquitetura/arquitetura-geral.md)
  lista a stack e explica como o sistema se divide.
- **Modelo de dados:**
  [`modelagem-dados.md`](../../docs/03%20-%20tecnico/modelagem/modelagem-dados.md)
  descreve as entidades e as relações. Por exemplo: as pessoas entram num
  projeto assumindo uma vaga.

## Modelo

- [Checklist da stack](modelos/02-checklist-da-stack.md): as cinco
  perguntas e a tabela da stack, com as vagas. Serve para os dois níveis.
- [Registro de decisão técnica](modelos/02-registro-de-decisao.md): uma
  decisão por registro. Para o Completo.

## Checklist de saída

A etapa terminou quando:

- [ ] toda história Must aparece em alguma tela;
- [ ] o caminho principal da pessoa está desenhado;
- [ ] a stack está escolhida, com o motivo de cada escolha;
- [ ] a equipe sabe usar a stack, ou sabe qual é a única coisa nova que
      vai aprender;
- [ ] a hospedagem e os serviços cabem no orçamento, mesmo que seja zero;
- [ ] as vagas do projeto no TryCatch correspondem à stack.

No **Completo**, também:

- [ ] pessoas que têm o problema viram o protótipo;
- [ ] a arquitetura está desenhada, com os serviços externos;
- [ ] o modelo de dados tem as entidades e as relações;
- [ ] cada decisão técnica importante tem um registro.

## Ferramentas

Todas têm opção gratuita.

- **Papel e caneta**, ou o **Excalidraw**, para os rascunhos das telas e
  da arquitetura.
- **Figma**, para o protótipo no Completo.
- **diagrams.net**, para a arquitetura e o modelo de dados no Completo.
