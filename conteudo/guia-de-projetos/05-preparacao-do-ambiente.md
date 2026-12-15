# Etapa 5 — Preparação do ambiente

> **Em uma frase:** deixe o repositório e as regras de trabalho prontos
> antes da primeira linha de código, para a equipe toda começar do mesmo
> jeito.

## O que é

O **ambiente** é tudo o que a equipe precisa para trabalhar junto sem se
atrapalhar: o lugar onde o código fica, as regras para mexer nele e as
conferências automáticas que pegam erros cedo.

### As palavras desta etapa

| Palavra | O que é |
|---|---|
| **Repositório** | A pasta do projeto no GitHub, com o código e todo o histórico de mudanças. |
| **README** | O arquivo que abre o repositório. Diz o que é o projeto e como rodar. |
| **Branch** | Uma cópia paralela do código, para trabalhar sem mexer na versão principal. |
| **Pull request (PR)** | O pedido para juntar uma branch à principal. É onde a equipe revisa o código. |
| **Proteção de branch** | Uma regra do GitHub que impede mudar a branch principal sem PR. |
| **Lint e formatação** | Ferramentas que conferem o estilo do código e arrumam espaços, aspas e quebras de linha sozinhas. |
| **CI** (integração contínua) | Conferências que o GitHub roda sozinho em cada PR, como os testes e o lint. |
| **Definição de pronto** | A lista do que toda issue precisa cumprir para ser considerada terminada. |

### Duas formas de organizar as branches

| Forma | Como funciona | Combina com |
|---|---|---|
| **Uma branch principal** | Cada tarefa ganha uma branch que sai da `main` e volta para ela por PR. | Projetos pequenos e equipes que publicam sempre. |
| **Principal e integração** | As tarefas saem da `develop` e voltam para ela. A `main` só recebe a `develop` quando há uma versão pronta para publicar. | Projetos com mais gente, em que a versão publicada precisa ficar estável. |

Na dúvida, comece com **uma branch principal**. Dá para criar a `develop`
depois, se o projeto crescer.

## Para que serve

Quando se pula esta etapa:

- alguém muda a branch principal sem revisão e quebra o projeto de todo
  mundo;
- cada pessoa formata o código de um jeito, e os PRs ficam cheios de
  mudanças que não importam;
- quem chega no meio do projeto não sabe nem como rodá-lo;
- um erro que um teste pegaria só aparece depois de publicado;
- "pronto" significa uma coisa diferente para cada pessoa.

## O que decidir

- **Onde fica o repositório** e quem tem acesso.
- **Como as branches se organizam** e como cada uma se chama.
- **Que a branch principal só muda por PR,** com a revisão de outra
  pessoa.
- No Completo: **o padrão de código e de commits**, **os modelos de PR e
  de issue**, **o que a CI confere** e **a definição de pronto**.

### Como dar nome às branches e aos commits

Combine um padrão e use sempre. Um comum:

- **Branch:** o tipo, o número da issue e um resumo. Ex.:
  `feat/6-botao-votar`, `fix/12-cardapio-vazio`.
- **Commit:** o tipo e o que mudou. Ex.: `feat: adiciona o botão Votar`.
  Os tipos mais usados são `feat` (funcionalidade), `fix` (correção) e
  `docs` (documentação). Esse padrão se chama *Conventional Commits*.

## Como fazer

### Essencial

Uma hora, de uma pessoa só. Depois, ela mostra o resultado à equipe.

1. **Crie o repositório no GitHub** e convide a equipe.
2. **Escreva o README inicial** (veja o modelo abaixo): o que é o projeto,
   como rodar e como contribuir.
3. **Acrescente o `.gitignore`,** a lista de arquivos que o Git ignora e
   que nunca vão para o repositório, como senhas e dependências. O GitHub
   oferece um pronto para cada linguagem ao criar o repositório. Confira se
   ele inclui os arquivos com senhas, como o `.env`; se não incluir,
   acrescente uma linha com o nome do arquivo. Para testar, crie o `.env` e
   rode `git status`: se ele **não** aparecer na lista, está protegido.
4. **Proteja a branch principal:** nas configurações do repositório, exija
   PR e a aprovação de pelo menos uma pessoa antes de juntar. No plano
   gratuito do GitHub, essa proteção só funciona em repositório
   **público**. Se o repositório for privado, torne-o público ou combine a
   regra com a equipe, sabendo que o GitHub não vai impedir o erro.

   **E quem administra?** Por padrão, a proteção não vale para quem
   administra o repositório. Se mais de uma pessoa administra, marque
   também a opção que impede quem administra de pular a regra: assim
   ninguém muda a branch principal sem revisão. Se só uma pessoa administra
   e não tem quem revise os PRs dela, deixe a opção desmarcada e combine
   que ela só junta sem revisão quando não houver outra saída.
5. **Ligue o repositório ao quadro** da etapa 3.
6. **Combine o nome das branches** e conte à equipe.

### Completo

Tudo do Essencial, e mais:

1. **Decida a organização das branches** e registre no README.
2. **Configure o lint e a formatação** da linguagem escolhida, para
   rodarem antes de cada commit.
3. **Combine o padrão de commits.** Se quiser, uma ferramenta pode conferir
   a mensagem antes de cada commit.
4. **Crie os modelos de PR e de issue** na pasta `.github/`. O GitHub
   mostra o modelo sempre que alguém abre um PR ou uma issue.
5. **Configure a CI** com o GitHub Actions: o lint e os testes rodam em
   todo PR, e o PR só pode ser juntado se passar.
6. **Escreva a definição de pronto** (veja o modelo abaixo) e combine com
   a equipe.

## Exemplo

### Cardápio da Cantina — Essencial

- **Repositório:** `cardapio-cantina`, com as três pessoas da equipe.
- **README:** o problema da etapa 0 em duas frases, os passos para rodar
  o projeto e o link do quadro.
- **`.gitignore`:** o modelo de Node do GitHub, que deixa de fora a pasta
  `node_modules` e o arquivo `.env`, onde fica o endereço do banco.
- **Branch principal protegida:** a `main` só recebe PR, com a aprovação
  de uma pessoa, e a regra vale para todos, inclusive para quem
  administra. Como a equipe é pequena, cada PR é revisado por quem não o
  escreveu.
- **Nome das branches:** `tipo/número-da-issue-resumo`. A primeira foi
  `feat/1-pagina-inicial`.

**Repare no `.env`.** O endereço do banco tem a senha dentro. Se o
arquivo subir para o repositório, qualquer pessoa que veja o código
consegue entrar no banco. Por isso o `.gitignore` vem antes do primeiro
commit.

### TryCatch — Completo

- **Branches:** a `main` é a versão publicada e a `develop` junta o
  trabalho. Toda tarefa sai da `develop` e volta para ela por PR. A
  tabela está no [guia de contribuição](../../CONTRIBUTING.md), na seção
  "O fluxo de trabalho".
- **Modelos de PR e de issue:** ficam em [`.github/`](../../.github/). O
  modelo de PR pede a descrição, a issue, como testar e um checklist.
- **Padrão de commits:** *Conventional Commits*, conferido antes de cada
  commit. Um commit com a mensagem fora do padrão é recusado.
- **CI:** em todo PR, o GitHub roda o lint, os testes, a cobertura de
  testes e uma auditoria das dependências. A configuração está em
  [`.github/workflows/`](../../.github/workflows/).
- **Definição de pronto:** a seção 5 do
  [modelo de gestão de trabalho](../../docs/01%20-%20estrategia/gestao-trabalho/modelo-gestao-trabalho-atualizado.md).

## Modelo

- [Checklist do ambiente](modelos/05-checklist-do-ambiente.md): tudo o que
  deixar pronto, separado em Essencial e Completo.
- [README inicial](modelos/05-readme-inicial.md): o primeiro README do
  repositório.
- [Definição de pronto](modelos/05-definicao-de-pronto.md): a lista que
  toda issue cumpre antes de terminar. Para o Completo.

## Checklist de saída

A etapa terminou quando:

- [ ] o repositório existe e toda a equipe tem acesso;
- [ ] o README diz o que é o projeto, como rodar e como contribuir;
- [ ] o `.gitignore` está no repositório antes do primeiro código, e o
      `.env` não aparece no `git status`;
- [ ] a branch principal só muda por PR aprovado;
- [ ] o repositório está ligado ao quadro;
- [ ] a equipe conhece o padrão de nome das branches.

No **Completo**, também:

- [ ] a organização das branches está escrita no README;
- [ ] o lint e a formatação rodam antes de cada commit;
- [ ] o padrão de commits está combinado;
- [ ] os modelos de PR e de issue estão na pasta `.github/`;
- [ ] a CI roda em todo PR e bloqueia o que não passa;
- [ ] a definição de pronto está escrita e a equipe concorda com ela.

## Ferramentas

Todas têm opção gratuita.

- **GitHub**, para o repositório, a proteção de branch e os modelos.
- **GitHub Actions**, para a CI no Completo.
- **O lint e o formatador da linguagem.** Em JavaScript, os mais comuns são
  o ESLint e o Prettier.
