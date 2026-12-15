# Documento de Produto — Guia de Projetos

**Classificação:** Documento de Produto / Conteúdo
**Camada:** 2 — Documentos de Produto e Funcionalidades
**Status do documento:** aprovado, em implementação
**Status da implementação:** 🟡 parcial — visão geral e projetos de exemplo publicados em [`conteudo/guia-de-projetos/`](../../../conteudo/guia-de-projetos/) (#1029); área `/dashboard/guide` criada (#1040); etapas 0 a 9 publicadas (#1030 a #1039); falta o link no menu e a divulgação
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)
**Documento relacionado:** [conteudos-informativos-e-educacionais.md](conteudos-informativos-e-educacionais.md), seção 3.2

---

## 1. Identificação

- **Nome:** Guia de Projetos
- **Domínio do produto:** Conteúdo / Projetos
- **Em uma frase:** um guia aberto que ensina, passo a passo, a conduzir um
  projeto de software do problema à entrega, em dois níveis: **Essencial**,
  para projetos pequenos, e **Completo**, para projetos maiores.

---

## 2. Contexto e Objetivo

### 2.1 Por que existe

O TryCatch é uma comunidade gratuita, com o objetivo de contribuir com o
desenvolvimento de cada pessoa, ensinando ou aprendendo. Hoje, com a IA,
escrever código ficou fácil. O difícil é o que vem antes e em volta do
código:

- entender o problema e o que precisa ser feito;
- desenhar a solução antes de sair programando;
- dividir o trabalho e saber quantas pessoas e quanto tempo o projeto exige;
- organizar a equipe para chegar até a entrega.

É isso que quem está começando raramente aprende sozinho. É também o que
mais faz projetos de comunidade pararem no meio.

### 2.2 Problema que resolve

- Pessoas cadastram projetos sem requisitos claros, e a equipe não sabe o
  que construir.
- O prazo e o tamanho da equipe são chutados, e o projeto estoura ou
  esvazia.
- A tecnologia é escolhida por gosto, não pelo que o projeto precisa.
- Falta um jeito comum de trabalhar. Cada equipe reinventa o processo.

### 2.3 Objetivo

Dar ao TryCatch um **método próprio e aberto**, que a plataforma aplica na
prática. Assim, o TryCatch deixa de ser só "um lugar para achar projeto" e
passa a ser "o lugar onde se aprende a conduzir um projeto do começo ao fim".

O guia explica o porquê do que a plataforma já pede:

| O que a plataforma já tem | Etapa do guia que explica |
|---|---|
| Cadastro com objetivo, prazo e tecnologias | 0 — Ideia e problema; 2 — Desenho da solução |
| Stacks como vagas | 4 — Formação da equipe |
| Status `BUSCANDO` → `EM_ANDAMENTO` → `CONCLUIDO` | 4, 6 e 8 |
| Feedback ao fim do projeto e portfólio | 9 — Encerramento |

---

## 3. Escopo

### 3.1 O que o guia faz

- Apresenta as **etapas** de um projeto de software, do problema ao
  encerramento (Parte 1, visão geral).
- Detalha **cada etapa** (Parte 2): o que é, para que serve, o que decidir,
  como decidir, um exemplo aplicado e o modelo pronto para usar.
- Oferece **dois níveis** em cada etapa, Essencial e Completo, com um
  critério para escolher.
- Entrega **modelos para copiar**: documento de requisitos, cálculo da
  equipe, plano do projeto e checklist de cada etapa.
- Mostra **dois projetos de exemplo** que atravessam todas as etapas: um
  simples, no nível Essencial, e um real, no nível Completo (seção 5.5).
- Fica disponível **no GitHub** e numa **área da plataforma para quem está
  logado** (`/dashboard/guide`), a partir dos mesmos arquivos.

### 3.2 O que o guia não faz

- Não é um curso de programação nem ensina linguagens.
- Não é um tutorial genérico de Scrum: só traz teoria quando ela ajuda a
  tomar uma decisão no projeto.
- Não é obrigatório: é uma recomendação. Nenhuma funcionalidade da
  plataforma é bloqueada por não seguir o guia.
- Não substitui a mentoria: o guia orienta, e o mentor, quando há,
  acompanha.
- Não emite certificado nem avalia quem o segue.

---

## 4. Público e Permissões

| Público | Como usa |
|---|---|
| Quem cadastra um projeto | Segue as etapas 0 a 4 antes e durante o cadastro |
| Membros de uma equipe | Seguem as etapas 5 a 9 durante o projeto |
| Mentores | Usam o guia como roteiro de acompanhamento e revisam o conteúdo |
| Visitantes | Leem o guia no GitHub, que é público; na plataforma, a área é só para quem tem conta |
| Contribuidores | Melhoram o guia por pull request, como qualquer documentação |

- **Leitura:** pública no GitHub; na plataforma, só com login
  (`/dashboard/guide`, protegida pelo middleware como todo o `/dashboard`).
- **Edição:** pelo fluxo normal de contribuição (issue → branch → PR →
  revisão da mantenedoria).

---

## 5. Estrutura do Guia

### 5.1 Parte 1 — As etapas

| # | Etapa | O que ensina |
|---|---|---|
| 0 | **Ideia e problema** | Qual problema, para quem, como saber se deu certo |
| 1 | **Requisitos** | Requisitos funcionais e não funcionais, histórias de usuário, critérios de aceite, recorte do MVP com MoSCoW |
| 2 | **Desenho da solução** | Fluxos e telas (Figma), arquitetura, modelo de dados, escolha da stack e por quê |
| 3 | **Planejamento** | Metodologia (Kanban, Scrum, cascata e quando usar cada uma), backlog, épicos e issues, estimativa, marcos, riscos |
| 4 | **Formação da equipe** | Papéis, cálculo de pessoas, horas e prazo, acordos da equipe |
| 5 | **Preparação do ambiente** | Repositório, branches, padrão de código, template de PR, CI, definição de pronto |
| 6 | **Desenvolvimento** | Ciclos de trabalho, revisão de código, uso responsável de IA |
| 7 | **Qualidade e testes** | O que testar, testes automatizados e manuais, acessibilidade |
| 8 | **Entrega** | Deploy, documentação para quem usa, apresentação |
| 9 | **Encerramento** | Retrospectiva, feedback, portfólio |

> **Por que o desenho vem antes da equipe:** no TryCatch, a equipe se forma
> pelas stacks. Para saber de quem o projeto precisa, a tecnologia já tem de
> estar decidida.

### 5.2 Parte 2 — Estrutura de cada etapa

Toda etapa segue a mesma estrutura, para o guia ser previsível:

1. **O que é** — em poucas linhas, sem jargão.
2. **Para que serve** — o que dá errado quando se pula a etapa.
3. **O que decidir** — a lista das decisões da etapa.
4. **Como fazer** — passo a passo, separado em Essencial e Completo.
5. **Exemplo** — a etapa aplicada aos projetos de exemplo (seção 5.5).
6. **Modelo** — o arquivo para copiar e preencher.
7. **Checklist de saída** — como saber que a etapa terminou.
8. **Ferramentas** — GitHub, GitHub Projects, Figma etc., só as necessárias.

### 5.3 Os dois níveis

O guia é **um só**, com as mesmas etapas. O nível Essencial não é outro
método: é o mesmo, com menos artefatos. Quem começa no Essencial sabe o que
acrescentar se o projeto crescer.

| Etapa | Essencial | Completo |
|---|---|---|
| 0 — Ideia | Cinco frases: problema, público, objetivo, sinal de sucesso e o que fica de fora | Documento de visão, com conversas, sucesso com número e prazo, e premissas |
| 1 — Requisitos | Lista de histórias com critérios de aceite, priorizada com MoSCoW | Documento de requisitos, com validação com usuários, requisitos não funcionais e regras de negócio |
| 2 — Desenho | Rascunho das telas principais e a stack escolhida | Protótipo no Figma, diagrama de arquitetura, modelo de dados |
| 3 — Planejamento | Kanban no GitHub Projects, com as issues do MVP e um tamanho (P, M ou G) para cada | Épicos, estimativas em horas ou pontos, marcos, sprints (se couber) e plano de riscos |
| 4 — Equipe | Esforço com 30% de margem, capacidade e prazo, e as vagas no TryCatch | Capacidade pessoa a pessoa, margem ajustada ao risco, papéis definidos e acordo da equipe |
| 5 — Ambiente | Repositório, README, `.gitignore` e branch principal protegida | Organização das branches, lint e formatação, padrão de commits, modelos de PR e issue, CI e definição de pronto |
| 6 — Desenvolvimento | Issues e PRs pequenos, revisão em todo PR, reunião curta semanal e regras de uso de IA | Ciclos com planejamento e revisão, reuniões mais frequentes, acompanhamento do quadro e revisão automática como apoio |
| 7 — Qualidade | Roteiro de teste manual a partir dos critérios de aceite, no celular e no computador, e bugs registrados como issue | Testes unitários e de integração na CI, meta de cobertura, ponta a ponta no caminho principal e checklist de acessibilidade |
| 8 — Entrega | Publicação com os segredos fora do repositório, teste no ar, README de uso e canal para bugs | Deploy automático, endereço de teste por PR, documentação de manutenção, apresentação e próximos passos |
| 9 — Encerramento | Feedback na plataforma | Retrospectiva registrada, feedback e portfólio atualizado |

**Critério para escolher o nível.** Use o **Essencial** quando valem todas:

- duração de até cerca de 4 semanas;
- até 3 pessoas;
- sem dados pessoais, pagamentos ou integração com sistemas de terceiros.

Fora disso, use o **Completo**. Um critério que ainda não se sabe conta
como não atendido: se não está claro se o projeto vai lidar com dados
pessoais, por exemplo, use o Completo nas etapas que tratam disso
(requisitos, desenho e qualidade). Quando todos os critérios valem, comece
pelo Essencial e suba de nível na etapa que pedir, se o projeto crescer.

### 5.4 O cálculo da equipe (etapa 4)

É o ponto mais diferenciado do guia: quase nenhum material ensina, e um
prazo realista diminui o risco de o projeto parar no meio. O guia ensina a
fórmula e as saídas:

> - **Esforço:** a soma das issues da etapa 3 (P = 3 h, M = 6 h, G = 12 h),
>   mais 30% de margem para imprevistos. Ex.: 180 h × 1,3 = **234 h**.
> - **Capacidade:** 4 pessoas × 6 h por semana = **24 h por semana**.
> - **Prazo:** 234 ÷ 24 ≈ **10 semanas**. A mesma conta é feita para cada
>   pessoa, porque o prazo do projeto é o da pessoa mais carregada. No
>   cadastro do TryCatch, o prazo entra como data: o início mais as semanas.
> - **Se o prazo precisa ser menor:** mais pessoas, mais horas por pessoa ou
>   menos escopo. O guia ensina a escolher, e por que dobrar a equipe não
>   divide o prazo pela metade.

O modelo da etapa é uma planilha (ou tabela em Markdown) com essas contas.

### 5.5 Projetos de exemplo

Dois projetos atravessam todas as etapas, um para cada nível, descritos em
[`conteudo/guia-de-projetos/exemplo.md`](../../../conteudo/guia-de-projetos/exemplo.md):

- **Cardápio da Cantina** (fictício, Essencial): site com o cardápio da
  semana e voto anônimo no prato favorito; 3 pessoas, 4 semanas.
- **TryCatch** (real, Completo): a própria plataforma, cuja documentação em
  `docs/` mostra como cada etapa ficou de verdade.

---

## 6. Regras de Conteúdo

1. Toda etapa segue a estrutura da seção 5.2.
2. Linguagem simples, em português, com termos técnicos explicados na
   primeira vez em que aparecem.
3. Toda teoria vem ligada a uma decisão prática do projeto.
4. Cada etapa diz o que muda entre o Essencial e o Completo.
5. Os exemplos usam dados fictícios, nunca dados reais de pessoas.
6. O guia não promete resultado: não diz que seguir o método garante
   entrega, vaga ou contratação.
7. Ferramentas são citadas pelo que resolvem, sem exigir ferramenta paga.
8. Cada etapa é revisada pela mantenedoria e, quando houver, por um mentor
   da área.

---

## 7. Impactos em Dados

- O guia é conteúdo estático: não cria nem lê dados de usuários.
- A área na plataforma exige login, mas não registra quem leu nem o que leu.
- Integrações futuras (seção 13) podem gravar o progresso das etapas em um
  projeto. Isso exigirá documento próprio e análise de dados.

---

## 8. Impactos em Reputação e Confiança

- **Não afeta a reputação** de ninguém: seguir ou não o guia não aparece no
  portfólio nem no feedback.
- **Confiança na plataforma:** um conteúdo fraco ou errado prejudica a
  imagem do TryCatch. Por isso a revisão por etapa (regra 8).
- **Uso por outras pessoas:** o texto do guia está sob a licença
  [CC BY 4.0](../../../conteudo/guia-de-projetos/LICENSE.txt): qualquer pessoa
  pode copiar e adaptar, desde que dê o crédito ao TryCatch. Os modelos
  estão sob a [CC0 1.0](../../../conteudo/guia-de-projetos/modelos/LICENSE.txt),
  em domínio público, porque são feitos para serem copiados para outros
  repositórios. O código do repositório continua sob a MIT.

---

## 9. Comunicação com o Usuário

- **Na Home e no Sobre:** apresentar o guia como parte do que o TryCatch
  oferece ("aprenda a conduzir um projeto do começo ao fim").
- **No cadastro de projeto:** link discreto para as etapas 0 a 4.
- **No how-to-join:** citar o guia como forma de conhecer o método antes de
  pedir convite.
- **Para quem não tem conta** (Home, Sobre, how-to-join), o link aponta para
  o guia no GitHub, porque a área da plataforma exige login.
- **No dashboard:** link no menu lateral, quando o guia for divulgado.
- **Tom:** o mesmo dos textos institucionais: direto, acolhedor, sem
  promessas.

---

## 10. Antipadrões Evitados

- **Dois guias separados** (simples e completo): duplicaria conteúdo e
  esconderia que o simples é um subconjunto do completo.
- **Tutorial genérico de metodologia:** existe aos montes; o valor está em
  aplicar a um projeto real.
- **Guia obrigatório ou com bloqueio na plataforma:** afastaria quem quer
  só participar.
- **Conteúdo só na plataforma:** perderia a contribuição da comunidade por
  PR e o versionamento.
- **Conteúdo só no GitHub:** não chegaria a quem nunca abriu um repositório.
- **Escrever tudo de uma vez antes de publicar:** atrasaria a entrega. O
  guia é publicado etapa por etapa.

---

## 11. Relação com Implementação Técnica

### 11.1 Onde fica o conteúdo

- **Fonte única:** arquivos Markdown no repositório, numa pasta própria
  (proposta: `conteudo/guia-de-projetos/`), **separada de `docs/`**, que é a
  documentação interna do projeto.
- Um arquivo por etapa, mais a visão geral e uma pasta de modelos.

### 11.2 Área na plataforma (`/dashboard/guide`)

- **Só para quem está logado**, dentro do dashboard. Até a divulgação, a área
  não tem link no menu: abre só por quem souber o endereço.
- Uma rota só, `/dashboard/guide/[[...slug]]`, atende a tudo:

  | Endereço | Arquivo |
  |---|---|
  | `/dashboard/guide` | `README.md` |
  | `/dashboard/guide/exemplo` | `exemplo.md` |
  | `/dashboard/guide/modelos` | `modelos/README.md` |
  | `/dashboard/guide/01-requisitos` | `01-requisitos.md` |

- As páginas são geradas no build a partir dos arquivos Markdown, com
  `react-markdown` e `remark-gfm` (tabelas e checklists). O HTML cru escrito
  no Markdown é ignorado. Não há cópia do conteúdo no código nem no banco.
- O `next.config.ts` inclui a pasta `conteudo/guia-de-projetos/` no deploy
  (`outputFileTracingIncludes`).
- **Links entre arquivos** viram links entre páginas (`exemplo.md` →
  `/dashboard/guide/exemplo`). Links para fora do guia (`docs/`,
  `CONTRIBUTING.md`) abrem o arquivo no GitHub, em nova aba.
- **Etapa anterior / próxima** aparecem no fim de cada etapa, entre as que
  já existem. A ordem e os nomes dos arquivos são fixos, na lista
  `ETAPAS_DO_GUIA` de `src/lib/guia.ts`: `00-ideia-e-problema.md`,
  `01-requisitos.md`, `02-desenho-da-solucao.md`, `03-planejamento.md`,
  `04-formacao-da-equipe.md`, `05-preparacao-do-ambiente.md`,
  `06-desenvolvimento.md`, `07-qualidade-e-testes.md`, `08-entrega.md` e
  `09-encerramento.md`. Arquivo com outro nome vira página, mas fica fora da
  navegação.
- **Âncoras:** os títulos ganham o mesmo `id` que o GitHub gera, então um
  link como `#as-etapas` funciona nos dois lugares.
- Endereço que não corresponde a um arquivo dá "página não encontrada";
  segmentos fora do padrão (`..`, maiúsculas) são recusados.
- **Ainda não tem:** alternância Essencial/Completo na tela. Depende de como
  as etapas forem escritas.

### 11.3 Ordem de entrega

1. ✅ Este documento e a estrutura da pasta no repositório.
2. ✅ Visão geral (Parte 1) e os projetos de exemplo (#1029).
3. ✅ A área na plataforma (`/dashboard/guide`) (#1040), para ver o
   conteúdo na tela desde a primeira etapa.
4. ✅ As etapas, **em ordem, da 0 à 9**, cada uma com o seu modelo
   (#1030 a #1039).
5. O link no menu e a divulgação, quando as 10 etapas estiverem prontas.

As etapas ficam legíveis no GitHub assim que entram na `develop`.

---

## 12. Histórico de Decisões

| Data | Decisão |
|---|---|
| 11/12/2026 | Criado o guia como proposta: um guia, dois níveis (Essencial e Completo), conteúdo em Markdown no repositório e área pública na plataforma |
| 11/12/2026 | A etapa de desenho da solução vem antes da formação da equipe, porque a equipe se forma pelas stacks |
| 11/12/2026 | Projetos de exemplo: *Cardápio da Cantina* (fictício, Essencial) e o próprio TryCatch (real, Completo) (#1029) |
| 11/12/2026 | Na plataforma, o guia fica em `/dashboard/guide`, só para quem está logado, e sem link no menu até a divulgação. No GitHub continua público (#1040) |
| 11/12/2026 | As etapas são escritas em ordem, da 0 à 9, e a área na plataforma vem antes delas, para conferir cada etapa na tela |
| 13/12/2026 | Etapa 0: o Essencial fica com cinco itens (problema, público, objetivo, sinal de sucesso e o que fica de fora), não com um parágrafo só (#1030) |
| 14/12/2026 | Etapa 1: a priorização MoSCoW entra no Essencial, porque é ela que define o MVP. O Completo acrescenta validação com usuários, requisitos não funcionais e regras de negócio (#1031) |
| 14/12/2026 | Etapa 3: o Essencial dá um tamanho (P, M ou G) a cada issue, para alimentar a conta de prazo da etapa 4; estimativa em horas ou pontos fica no Completo (#1033) |
| 15/12/2026 | Etapa 4: a margem de 30% entra já no Essencial, porque a etapa 3 ensina que as estimativas erram; o Completo ajusta a margem ao risco (até 50%). Tamanhos em horas: P = 3 h, M = 6 h, G = 12 h, e o G passa a ser "até dois dias" (#1034) |
| 15/12/2026 | Licença do conteúdo: o texto do guia sob CC BY 4.0, que exige crédito, e os modelos sob CC0, sem crédito, porque são feitos para copiar. A MIT do repositório foi pensada para código, e a CC BY-SA obrigaria quem copia um modelo a usar a mesma licença no próprio projeto |

---

## 13. Status e Próximos Passos

- **Status:** em implementação — etapas 0 a 9 publicadas; falta o link no menu e a divulgação.
- **Acompanhamento:** épico [#1028](https://github.com/TryCatch-ForMatch/trycatch/issues/1028):
  - [#1029](https://github.com/TryCatch-ForMatch/trycatch/issues/1029) — visão geral, estrutura da pasta e projeto de exemplo;
  - [#1030](https://github.com/TryCatch-ForMatch/trycatch/issues/1030) a [#1039](https://github.com/TryCatch-ForMatch/trycatch/issues/1039) — uma issue por etapa, cada uma com o seu modelo;
  - [#1040](https://github.com/TryCatch-ForMatch/trycatch/issues/1040) — área `/dashboard/guide` na plataforma.
- **Evoluções futuras** (fora deste escopo):
  - link para a etapa certa no cadastro de projeto;
  - checklist das etapas na página do projeto;
  - mentor marcando etapas revisadas.
