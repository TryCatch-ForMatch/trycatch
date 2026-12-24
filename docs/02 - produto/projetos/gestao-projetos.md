# Documento de Produto --- Gestão de Projetos

Classificação: Documento de Produto / Funcionalidade\
Camada: 2 --- Produto\
**Status do documento:** Versão atualizada com regra de edição controlada e encerramento  
**Status da implementação:** 🟡 parcial — encerramento manual pronto (owner e ADMIN); faltam as validações e a tela de edição controlada (#553) e a notificação da equipe; os bugs abertos estão no estado consolidado  
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)

------------------------------------------------------------------------

## 1. Identificação da Funcionalidade

-   Domínio: Projetos
-   Entidade principal: Project
-   Entidades relacionadas: ProjectSkill, ProjectStack, StackTaken,
    Feedback

------------------------------------------------------------------------

## 2. Contexto e Objetivo

A funcionalidade de Gestão de Projetos permite a criação, organização,
execução e conclusão de projetos reais dentro da plataforma.

Ela resolve:

-   Falta de experiência prática estruturada;
-   Ausência de governança em projetos colaborativos;
-   Dificuldade de rastrear participação individual.

------------------------------------------------------------------------

## 3. Estrutura da Entidade Project

Campos principais:

-   id
-   ownerId
-   name
-   description
-   deadline
-   totalValue (fora da interface desde 11/12/2026; ver a seção 6.1)
-   status (BUSCANDO, EM_ANDAMENTO, CONCLUIDO)
-   createdAt
-   updatedAt

------------------------------------------------------------------------

## 4. Estados do Projeto (ProjectStatus)

### BUSCANDO

Projeto criado, aguardando formação de equipe. Na interface: **Aberto**.

### EM_ANDAMENTO

Projeto em execução. Na interface: **Em produção**. Chega aqui de duas formas
(seção 6.2): sozinho, quando todas as stacks são assumidas, ou pelo botão
"Iniciar produção", com a equipe ainda incompleta.

### CONCLUIDO

Projeto finalizado formalmente pelo **owner** ou pelo **ADMIN**.\
Apenas neste estado o feedback pode ser gerado.

------------------------------------------------------------------------

## 5. Relações Estruturais

### 5.1 ProjectSkill

Define quais habilidades são desejadas no projeto.

### 5.2 ProjectStack

Define as stacks tecnológicas do projeto. Cada stack é uma vaga na equipe.
O campo `percentage` (percentual de responsabilidade) continua no banco, mas
saiu da interface em 11/12/2026 (seção 6.1).

O projeto pode ter a mesma stack mais de uma vez (por exemplo, dois Front-end).
Cada uma é uma vaga independente, assumida por uma pessoa. Na edição, cada vaga
é identificada pelo próprio id:

-   adicionar uma stack que já existe cria uma vaga nova, livre;
-   remover uma vaga remove só ela, junto com quem a assumiu;
-   trocar a stack de uma vaga libera a vaga: quem a assumiu sai dela.

### 5.3 StackTaken

Representa qual usuário assumiu qual parte da stack.

-   Assumir uma vaga só é aceito quando ela é do projeto informado e tem a
    stack informada (#1047).
-   Não há troca direta de stack: para mudar, a pessoa deixa a vaga e assume
    outra, e cada passo passa pelas mesmas conferências (#980).

------------------------------------------------------------------------

## 6. Regras de Negócio

### 6.1 Regras Gerais

-   Todo projeto deve possuir descrição clara.
-   Deve possuir deadline definido.
-   ~~Percentual total de ProjectStack deve somar 100%.~~ **Suspensa em
    11/12/2026:** o valor do projeto e o percentual das stacks saíram da
    interface e deixaram de ser exigidos, porque o foco do TryCatch é o
    desenvolvimento de cada pessoa, não o valor do projeto, e o percentual
    travava a formação das equipes. As colunas
    continuam no banco. Motivo e condições para voltar em
    [`backlog-melhorias-futuras.md`](../backlog-melhorias-futuras.md), seção 2.1.
-   Apenas o owner ou o ADMIN podem alterar o status manualmente (seção 6.2).
-   Feedback só é permitido após status CONCLUIDO.

------------------------------------------------------------------------

### 6.2 Regra de Início da Produção e de Encerramento do Projeto

**Como o status muda.** O projeto nasce sempre BUSCANDO, e a edição do
projeto não altera o status. O status só muda pelo botão "Iniciar produção",
pelo botão de concluir e pelo recálculo automático descritos abaixo. A API
descarta o `status` enviado na criação e na edição.

**Início da produção (decisão de 10/12/2026).** A equipe pode começar a
trabalhar antes de estar completa.

-   O projeto passa de BUSCANDO para EM_ANDAMENTO sozinho quando todas as
    stacks são assumidas. Projeto sem nenhuma stack não forma equipe e não
    avança sozinho; por isso a criação e a edição exigem pelo menos uma
    stack, como o formulário (#1112).
-   O owner ou o ADMIN também podem iniciar a produção pelo botão "Iniciar
    produção", no detalhe do projeto, desde que pelo menos uma stack esteja
    assumida.
-   Em EM_ANDAMENTO, o projeto não volta sozinho para BUSCANDO: sair de uma
    stack ou adicionar uma nova não desfaz o início da produção.
-   A data de início da produção (`startedAt`) é gravada na passagem de
    BUSCANDO para EM_ANDAMENTO, pelo botão ou pelo recálculo automático. O
    portfólio público mostra "Desde <mês/ano>" com ela (#1188). Projetos que
    começaram antes de 22/12/2026 ficam sem a data.
-   As stacks vagas continuam abertas: outras pessoas podem assumi-las durante
    a produção, e o ADMIN pode designá-las.

**Encerramento.**

-   O projeto só pode ser marcado como CONCLUIDO pelo owner ou pelo ADMIN,
    com as mesmas regras abaixo (#945).
-   Só pode ser concluído se estiver em status EM_ANDAMENTO.
-   Todas as stacks devem estar assumidas para permitir encerramento. Se a
    produção começou com vagas e elas não foram preenchidas, o owner remove
    as stacks vagas na edição do projeto. Enquanto houver vaga, o detalhe do
    projeto mostra esse aviso no lugar do botão de concluir. (Até 11/12/2026,
    era preciso também redistribuir o percentual; ver a seção 6.1.)
-   Após concluído, o projeto não pode retornar para EM_ANDAMENTO (salvo
    regra futura específica). A data de conclusão (`completedAt`) é gravada
    uma única vez e abre a janela de 14 dias do feedback.
-   O ADMIN pode designar uma stack livre a qualquer pessoa com a conta
    ativa, em projeto não concluído, pelo detalhe do projeto (#1010). Valem
    as mesmas regras de quem assume: stack livre e projeto não concluído.
-   Após concluído, a equipe fica congelada: ninguém assume ou deixa stack,
    nem o ADMIN. A equipe do projeto concluído é quem avalia e é
    avaliada no ciclo de feedback (`feedback-reputacao.md`, seções 8 e 10.1).
    Pelo mesmo motivo, a edição não muda as vagas (os outros campos
    continuam editáveis) e o projeto não pode ser excluído, por ninguém: ele
    sustenta o feedback e o portfólio de quem participou (seção 13 do
    `feedback-reputacao.md`) (#985).

------------------------------------------------------------------------

### 6.3 Regra de Edição do Projeto

#### Antes de existir qualquer StackTaken

O owner pode editar livremente:

-   name
-   description
-   deadline
-   totalValue (fora da interface desde 11/12/2026, seção 6.1)
-   skills
-   stacks

#### Após existir pelo menos um StackTaken

O owner NÃO pode mais alterar:

-   name
-   deadline
-   totalValue (fora da interface desde 11/12/2026, seção 6.1)
-   skills
-   stacks
-   descrição original

O owner pode apenas:

-   Adicionar uma observação à descrição.

A observação deve:

-   Ser adicionada automaticamente com date stamp (data e hora).
-   Não substituir o texto original.
-   Ser concatenada ao final da descrição existente.

Exemplo de formato:

\[Atualização - YYYY-MM-DD HH:mm\]\
Texto da observação adicionada pelo owner.

Essa regra garante transparência e preserva a confiança entre
participantes.

------------------------------------------------------------------------

### 6.4 Revisão de 19/08/2026 — notificar em vez de bloquear

**Decisão:** a restrição da seção 6.3 passa a ser **notificação**, não bloqueio.
O owner pode editar o projeto após a formação da equipe; as pessoas envolvidas
são avisadas da alteração.

**Por que mudou.** A regra foi implementada e desativada em 16/08/2026, por dois
defeitos que só apareceram no uso:

1. **Escopo largo demais.** A verificação tratava `name`, `deadline` e
   `totalValue` como estrutura, travando edições sem relação com a composição da
   equipe — inclusive corrigir um erro de digitação na descrição.

2. **Falso positivo na comparação de datas.** O formulário carregava o prazo sem
   a hora (`deadline.split('T')[0]`) enquanto o banco guardava o timestamp
   completo. Os dois nunca coincidiam, então **abrir a tela de edição e salvar
   sem alterar nada já disparava o bloqueio.** Na prática a regra não protegia a
   estrutura: travava a edição inteira, sem saída pela interface.

**Por que notificar é melhor.** O bloqueio parte da premissa de que mudar é
errado. Notificar parte de que **mudar sem avisar** é que é. Num projeto onde as
pessoas estão aprendendo a trabalhar em equipe, a segunda premissa é mais fiel ao
que acontece no mercado: escopo muda, e a equipe é comunicada.

O bloqueio também criava um beco sem saída — uma vez formada a equipe, nem o
owner nem um ADMIN conseguiam corrigir nada pela tela.

**A regra da observação com data continua valendo.** Ela é o registro histórico
da mudança; a notificação é o aviso ativo. As duas se complementam.

#### O que ainda precisa ser definido

- **Quem é notificado** — todos que assumiram stack, ou apenas os afetados pela
  alteração específica?
- **Por qual canal** — e-mail (o projeto já usa Resend), aviso no painel, ou os
  dois?
- **O que a mensagem informa** — que houve alteração, ou quais campos mudaram?
- **Alguma alteração ainda exige confirmação prévia?** Trocar uma stack já
  assumida afeta diretamente o trabalho de alguém — talvez mereça tratamento
  diferente de corrigir a descrição.

> ⚠️ **Estado atual do código:** a verificação existe em
> `src/app/api/team-project/[id]/route.ts`, desativada por uma constante, com o
> motivo documentado no próprio arquivo. Os três testes que a cobriam estão como
> `it.skip`, descrevendo o comportamento esperado caso a regra volte.

------------------------------------------------------------------------

## 7. Impacto em Dados

-   Criação de registros em Project
-   Criação de registros relacionados em ProjectSkill e ProjectStack
-   Associação posterior via StackTaken
-   Concatenação controlada de descrição em caso de observação

------------------------------------------------------------------------

## 8. Riscos Identificados

-   Má distribuição percentual de stack (suspenso com o percentual; seção 6.1)
-   Projetos criados sem equipe mínima
-   Encerramento prematuro para gerar feedback
-   Alterações indevidas após formação de equipe

------------------------------------------------------------------------

## 9. Métricas Relacionadas

-   Taxa de conclusão de projetos
-   Tempo médio de execução
-   Número médio de participantes por projeto
-   Percentual de projetos com feedback completo

------------------------------------------------------------------------

## 10. Templates Relacionados

-   `docs/templates/02 - template-cadastro-projeto-externo.md`

O template de cadastro de projeto externo padroniza as informações
necessárias para avaliar propostas enviadas por pessoas ou organizações
que ainda não são membros da plataforma.

------------------------------------------------------------------------

## 11. Histórico

Versão consolidada após revisão completa do schema.\
Atualização incluída: Regra de edição controlada e encerramento manual
do projeto.

07/12/2026: seção 6.2 — equipe congelada após a conclusão (#977).

10/12/2026: seção 6.2 — o ADMIN também conclui, com as mesmas regras do owner (#945).

10/12/2026: seção 6.2 — o ADMIN designa stack livre a outra pessoa, em projeto não concluído (#1010).

10/12/2026: seções 4 e 6.2 — o owner ou o ADMIN iniciam a produção com pelo menos uma stack assumida, pelo botão "Iniciar produção"; o status só avança (PR #1016).

11/12/2026: seções 5.2 e 6.1 — o valor do projeto e o percentual das stacks saem da interface e deixam de ser exigidos (PR #1020).

17/12/2026: seção 5.2 — a edição identifica cada vaga pelo id: a mesma stack pode ter várias vagas, cada uma com a sua pessoa (#1102).

17/12/2026: seção 6.2 — o projeto nasce sempre BUSCANDO e a edição não altera o status; a API descarta o `status` enviado na criação e na edição (#1022).

18/12/2026: seção 5.3 — assumir uma vaga confere o projeto e a stack (#1047); a troca direta de stack (`PUT /api/stack-taken/[id]`) foi removida: trocar é deixar a vaga e assumir outra (#980).

18/12/2026: seção 6.2 — projeto concluído não muda as vagas pela edição e não pode ser excluído, nem pelo ADMIN (#985).

18/12/2026: seção 6.2 — projeto sem stacks não vai sozinho para EM_ANDAMENTO, e a criação e a edição exigem pelo menos uma stack (#1112).

22/12/2026: seção 6.2 — o início da produção grava a data `startedAt`, usada no cartão do projeto no portfólio (#1188).
