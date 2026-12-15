# Etapa 7 — Qualidade e testes

> **Em uma frase:** confira se cada história faz o que prometeu, para
> qualquer pessoa, antes de entregar.

## O que é

Testar é conferir se o sistema faz o que devia. A base de todo teste já
existe: são os **critérios de aceite** da etapa 1. Cada critério vira uma
verificação, com um passo a passo e um resultado esperado.

### Tipos de teste

| Tipo | O que confere | Quem faz | Quando usar |
|---|---|---|---|
| **Manual** | Uma pessoa usa o sistema seguindo um roteiro. | Alguém da equipe, de preferência quem não fez a issue | Sempre. É o primeiro teste de todo projeto. |
| **Unitário** | Uma parte pequena do código, sozinha. Ex.: a função que conta os votos. | Código, rodando sozinho | Nas regras do negócio, que não podem quebrar. |
| **Integração** | Partes que trabalham juntas. Ex.: a API grava o voto no banco. | Código, rodando sozinho | Nas rotas da API e no acesso ao banco. |
| **Ponta a ponta** | O caminho inteiro, como a pessoa usaria, num navegador controlado por código. | Código, rodando sozinho | No caminho principal, o que não pode falhar nunca. |

Os testes automatizados (os três últimos) rodam em segundos e repetem a
mesma conferência sempre que alguém muda o código. O manual pega o que o
código não vê: um texto confuso, um botão difícil de achar.

### Cobertura de testes

**Cobertura** é a parte do código que os testes automatizados percorrem,
em porcentagem. Ela mostra **o que não foi testado**, mas não garante que
o que foi testado está certo: um teste pode passar por uma linha sem
conferir nada.

Use a cobertura como alerta, não como nota. Uma meta comum fica entre 60%
e 80%, com atenção maior às regras do negócio. Buscar 100% costuma gerar
testes que não conferem nada.

### Acessibilidade básica

Um sistema acessível pode ser usado por mais pessoas: quem não enxerga bem,
quem usa só o teclado, quem usa leitor de tela, quem está no sol com o
celular. As conferências mais simples:

- **Teclado:** dá para usar tudo só com Tab, Enter e as setas?
- **Contraste:** o texto se lê bem sobre o fundo?
- **Imagens:** toda imagem que informa algo tem um texto alternativo?
- **Campos:** todo campo de formulário tem um rótulo visível?
- **Zoom:** a página continua usável com o zoom em 200%?

### Bugs

Um **bug** é quando o sistema faz algo diferente do esperado. Todo bug vira
uma issue, com:

- os **passos** para repetir o problema;
- o que **devia** acontecer;
- o que **aconteceu**, com um print se ajudar;
- onde aconteceu: navegador, celular ou computador.

**Para priorizar,** pergunte: o bug impede alguém de usar o sistema? Afeta
muita gente? Existe um jeito de contornar? Um bug numa história Must, sem
contorno, vem antes de qualquer issue nova.

## Para que serve

Quando se pula esta etapa:

- a pessoa que usa o sistema é quem encontra os erros, e perde a
  confiança nele;
- uma correção quebra outra parte, e ninguém percebe;
- quem usa só o teclado ou um leitor de tela não consegue usar o sistema;
- os bugs se espalham por mensagens soltas e se perdem.

## O que decidir

- **Quem testa** cada história, de preferência outra pessoa.
- **Onde testar:** quais navegadores e aparelhos.
- **Como registrar** e priorizar os bugs.
- No Completo: **quais testes automatizar**, **a meta de cobertura** e
  **o nível de acessibilidade**.

## Como fazer

### Essencial

1. **Escreva um roteiro de teste** para cada história Must, a partir dos
   critérios de aceite (veja o modelo abaixo).
2. **Inclua os casos que podem dar errado:** campo vazio, sem internet,
   clique duas vezes.
3. **Teste no celular e no computador.**
4. **Teste o que outra pessoa fez.** Quem fez a issue sabe o caminho
   certo e, sem querer, evita o errado.
5. **Registre cada bug como issue,** com os passos, e decida a prioridade
   com a equipe.
6. **Teste de novo** depois de cada correção.

### Completo

Tudo do Essencial, e mais:

1. **Escreva testes unitários** para as regras do negócio e **de
   integração** para a API.
2. **Rode os testes na CI** (etapa 5): o PR só entra se passar.
3. **Defina uma meta de cobertura** e acompanhe a cobertura do código
   novo em cada PR.
4. **Automatize o caminho principal** com um teste de ponta a ponta.
5. **Confira a acessibilidade** com o checklist (veja o modelo abaixo) e
   com uma ferramenta automática, como o Lighthouse.
6. **Classifique os bugs** com etiquetas de prioridade no GitHub.

## Exemplo

### Cardápio da Cantina — Essencial

**O roteiro da história 3** (votar no prato favorito), testada pela Carla:

| # | Passos | Esperado | Resultado |
|---|---|---|---|
| 1 | Abrir o site e tocar em "Votar" num prato | Aparece "Voto registrado" | ✅ |
| 2 | Depois de votar, recarregar a página | O botão "Votar" não aparece | ✅ |
| 3 | Abrir o site em outro navegador e votar | O voto é aceito | ✅ |
| 4 | Votar sem internet | Aparece uma mensagem de erro, e nada trava | ❌ |
| 5 | Fazer tudo de novo no celular | Igual ao computador | ✅ |

**O bug do caso 4** virou uma issue:

> **Votar sem internet deixa o botão girando para sempre.**
> Passos: desligar o wi-fi, tocar em "Votar". Esperado: a mensagem "Sem
> conexão, tente de novo". Aconteceu: o botão fica carregando e não volta.
> Celular, navegador padrão.

A equipe deu prioridade alta: afeta quem usa os dados do celular na
escola, e votar é uma história Must.

**Uma limitação aceita.** A Carla percebeu que dá para votar de novo numa
janela anônima. O critério de aceite diz "um voto por semana em cada
navegador", e a janela anônima conta como outro navegador. A equipe
decidiu que isso é aceitável sem login e anotou no README.

### TryCatch — Completo

- **Testes automatizados:** o TryCatch tem testes unitários e de
  integração, que ficam em [`src/tests/`](../../src/tests/). Eles rodam na
  CI em todo PR.
- **Cobertura:** a CI confere a cobertura geral, e o SonarCloud confere a
  cobertura do código novo em cada PR.
- **Bugs:** o modelo de bug, em
  [`.github/ISSUE_TEMPLATE/`](../../.github/ISSUE_TEMPLATE/), pede a
  descrição, o impacto, os passos para repetir e o comportamento esperado.
- **Acessibilidade:** os princípios e as diretrizes estão no
  [documento de acessibilidade](../../docs/01%20-%20estrategia/acessibilidade/acessibilidade-inclusao-digital.md).

## Modelo

- [Roteiro de teste](modelos/07-roteiro-de-teste.md): os casos de uma
  história e o registro de bug.
- [Checklist de acessibilidade](modelos/07-checklist-de-acessibilidade.md):
  as conferências básicas. Para o Completo.

## Checklist de saída

A etapa terminou quando:

- [ ] toda história Must tem um roteiro de teste;
- [ ] os roteiros incluem casos que podem dar errado;
- [ ] cada história foi testada por quem não a fez;
- [ ] o sistema foi testado no celular e no computador;
- [ ] todo bug encontrado virou uma issue com os passos;
- [ ] nenhum bug de prioridade alta ficou aberto.

No **Completo**, também:

- [ ] as regras do negócio têm testes unitários;
- [ ] a API tem testes de integração;
- [ ] os testes rodam na CI, e o PR só entra se passar;
- [ ] a cobertura atinge a meta combinada;
- [ ] o caminho principal tem um teste de ponta a ponta;
- [ ] o checklist de acessibilidade foi conferido.

## Ferramentas

Todas têm opção gratuita.

- **GitHub Issues**, para registrar os bugs.
- **Um framework de testes da linguagem.** Em JavaScript, os mais comuns
  são o Jest e o Vitest; para ponta a ponta, o Playwright.
- **Lighthouse**, que vem no Chrome, para uma primeira checagem de
  acessibilidade.
