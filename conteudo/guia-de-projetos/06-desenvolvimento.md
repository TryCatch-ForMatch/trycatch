# Etapa 6 — Desenvolvimento

> **Em uma frase:** combine como cada tarefa anda, do quadro até o merge,
> e como a equipe revisa, conversa e usa IA no dia a dia.

## O que é

É a etapa em que o código é escrito. O que esta etapa ensina não é a
programar, é a **trabalhar junto**: o caminho de cada issue, a revisão de
código, as reuniões curtas e o que fazer quando algo trava ou muda.

### O caminho de uma issue

1. **Pegar a issue.** A pessoa se atribui à issue e a move para
   "Fazendo" no quadro.
2. **Criar a branch** a partir da branch principal, com o nome combinado
   na etapa 5.
3. **Fazer commits pequenos,** cada um com uma mudança que faz sentido
   sozinha.
4. **Abrir o PR,** com o modelo preenchido e `Closes #número` na
   descrição. Assim o GitHub fecha a issue quando o PR for juntado.
5. **Pedir a revisão** de outra pessoa e mover a issue para "Em revisão".
6. **Ajustar** o que a revisão pedir, com novos commits.
7. **Juntar** (fazer o merge) depois da aprovação. A issue vai para
   "Feito".

### A revisão de código

Revisar é ler o PR de outra pessoa antes de ele entrar. A revisão pega
erros, espalha o conhecimento pela equipe e garante que ninguém é o único
que entende uma parte do sistema.

**Para revisar bem:**

- confira primeiro os **critérios de aceite** da issue: o PR faz o que
  devia?
- comente sobre **o código**, nunca sobre a pessoa;
- **pergunte** em vez de afirmar quando não tiver certeza: "o que acontece
  se a planilha estiver vazia?";
- diga o que é **obrigatório** e o que é **sugestão**;
- diga também o que ficou bom.

**Para receber bem:**

- a revisão é sobre o código, não sobre você;
- se não concordar, explique o motivo; a conversa faz parte;
- responda a cada comentário, nem que seja "ajustado".

### Reuniões curtas

Uma reunião rápida, de 15 minutos, mantém a equipe junta. Cada pessoa
responde a três perguntas:

- o que fiz desde a última reunião;
- o que vou fazer até a próxima;
- **onde estou travada ou travado.**

A terceira é a mais importante. Problemas técnicos se resolvem fora da
reunião, só com quem precisa.

### IA com responsabilidade

Usar IA para escrever código, entender um erro ou revisar um texto é
normal. O que importa é que **uma pessoa responda pelo que foi enviado**:

- **entenda o que a IA gerou** antes de enviar; se não entendeu, pergunte
  a ela ou à equipe;
- **revise e teste** como se você tivesse escrito: a IA erra com
  confiança;
- **nunca cole segredos** numa ferramenta de IA: senhas, o conteúdo do
  `.env` ou dados pessoais de quem usa o sistema;
- **conte no PR** quando a IA fez uma parte importante, para a revisão
  saber onde olhar com mais cuidado.

### Quando algo trava ou muda

- **Travou?** Tente sozinha ou sozinho por um tempo combinado, como meio
  dia. Depois, peça ajuda e deixe um comentário na issue explicando o que
  já tentou. Se o quadro tiver a coluna "Travada", mova a issue para ela.
- **Apareceu algo novo no meio?** Não aumente a issue que está em
  andamento. Crie uma issue nova e decida a prioridade dela com o MoSCoW,
  como na etapa 1. Se ela for Must, alguma outra coisa sai ou o prazo muda.

## Para que serve

Quando se pula esta etapa:

- PRs enormes ficam dias sem revisão, porque ninguém tem coragem de ler;
- um código que só uma pessoa entende para o projeto quando ela sai;
- alguém fica travado uma semana sem avisar;
- o escopo cresce um pouco a cada conversa, e o prazo estoura sem ninguém
  saber por quê;
- um código gerado por IA entra sem que ninguém entenda o que ele faz.

## O que decidir

- **Quem revisa** os PRs e em quanto tempo.
- **Quando e como** são as reuniões curtas.
- **Quanto tempo** alguém tenta sozinho antes de pedir ajuda.
- **As regras de uso de IA** no projeto.
- No Completo: **a duração dos ciclos** e como a equipe acompanha o
  quadro.

## Como fazer

### Essencial

1. **Siga o caminho da issue** em toda tarefa, do quadro ao merge.
2. **Mantenha as issues e os PRs pequenos.** Um PR que leva mais de meia
   hora para revisar provavelmente devia ter sido dividido.
3. **Revise todo PR** antes do merge, com o checklist de revisão (veja o
   modelo abaixo). Combine um prazo: por exemplo, até um dia útil.
4. **Faça uma reunião curta** por semana, com as três perguntas.
5. **Combine as regras de uso de IA** (veja o modelo abaixo).
6. **Mudou o escopo? Issue nova,** com a prioridade decidida pela equipe.

### Completo

Tudo do Essencial, e mais:

1. **Trabalhe em ciclos** de uma ou duas semanas, como as sprints da
   etapa 3. O ciclo começa com um **planejamento**: quais issues entram.
   Termina com uma **revisão**: o que ficou pronto é mostrado a quem tem o
   problema.
2. **Faça a reunião curta com mais frequência,** duas ou três vezes por
   semana, se a equipe tiver horário em comum.
3. **Acompanhe o quadro:** uma issue parada em "Fazendo" ou "Em revisão"
   por mais de alguns dias é um sinal de alerta. Pergunte o que está
   acontecendo.
4. **Use revisão automática** como ajuda, nunca como substituta: a CI e as
   ferramentas de revisão com IA apontam problemas, e uma pessoa decide o
   que fazer.

## Exemplo

### Cardápio da Cantina — Essencial

**O caminho da issue 6** (botão "Votar"), feita pela Ana:

1. A Ana se atribui à issue 6 e a move para "Fazendo".
2. Cria a branch `feat/6-botao-votar` a partir da `main`.
3. Faz três commits: o botão, o envio do voto para a API e a mensagem
   "Voto registrado".
4. Abre o PR com `Closes #6` e pede a revisão da Carla.
5. A Carla testa no celular e comenta: *"Depois de votar, se eu recarregar
   a página, o botão volta. O critério diz que ele some até a semana
   seguinte. É obrigatório."*
6. A Ana corrige, e a Carla aprova.
7. A Ana junta o PR. A issue 6 vai para "Feito" sozinha.

**Uma mudança no meio.** Na segunda semana, a cantina pediu para mostrar
as calorias de cada prato. A equipe criou uma issue nova, classificou como
Could e a deixou fora do MVP. A issue 6 não mudou.

**Um bloqueio.** O Bruno passou uma tarde tentando ler a planilha sem
conseguir. Pediu ajuda no grupo e comentou na issue 2 o que já tinha
tentado. A Ana já tinha lido uma planilha num curso, e os dois resolveram
juntos em meia hora.

### TryCatch — Completo

- **O caminho da issue:** está no
  [guia de contribuição](../../CONTRIBUTING.md), nas seções "O fluxo de
  trabalho: branch, commit e PR" e "Acompanhamento da tarefa".
- **Revisão:** os PRs passam por uma revisão automática com IA, e os PRs
  de quem contribui são revisados pela mantenedoria, que decide o que
  entra. O guia de contribuição lembra que pedir ajustes é normal e não é
  crítica pessoal.
- **IA com responsabilidade:** o TryCatch aceita contribuições feitas com
  IA, desde que haja **uma pessoa por trás**: alguém que pediu a issue,
  entende o que enviou e responde à revisão. Veja a seção "Uma pessoa por
  trás de cada contribuição" do guia de contribuição. As regras que valem
  para a IA estão em
  [`IA-REGRAS.md`](../../docs/05%20-%20contribuicao/IA-REGRAS.md).

## Modelo

- [Checklist de revisão de código](modelos/06-checklist-de-revisao.md):
  o que conferir em cada PR.
- [Uso de IA no projeto](modelos/06-uso-de-ia.md): as regras que a equipe
  combina.

## Checklist de saída

Esta etapa dura até o código ficar pronto. Ela vai bem quando:

- [ ] toda issue segue o caminho, do quadro ao merge;
- [ ] todo PR é revisado por outra pessoa antes do merge;
- [ ] os PRs são pequenos e revisados no prazo combinado;
- [ ] a reunião curta acontece toda semana;
- [ ] ninguém fica travado mais que o tempo combinado sem pedir ajuda;
- [ ] toda mudança de escopo virou uma issue nova;
- [ ] a equipe combinou as regras de uso de IA.

No **Completo**, também:

- [ ] cada ciclo começa com um planejamento e termina com uma revisão;
- [ ] issues paradas no quadro são percebidas e conversadas;
- [ ] a revisão automática ajuda, mas uma pessoa decide.

## Ferramentas

Todas têm opção gratuita.

- **GitHub**, para as branches, os PRs e a revisão.
- **O quadro do GitHub Projects**, para acompanhar as issues.
- **Uma chamada de vídeo** ou **o grupo da equipe**, para a reunião curta.
