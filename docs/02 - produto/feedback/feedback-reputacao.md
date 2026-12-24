# Documento de Produto — Sistema de Feedback e Reputação
 
**Classificação:** Documento de Produto / Funcionalidade
**Camada:** 2 — Documentos de Produto e Funcionalidades
**Status do documento:** Versão 2.1 — regras do ciclo de avaliação definidas (02/11/2026)
**Status da implementação:** 🟡 parcial — schema (#911), envio da avaliação, pendências, recebidas com publicação de texto, registro de denúncia, tela `/dashboard/feedbacks` e bloco do portfólio prontos; faltam a liberação automática ao fim do prazo (#1066), a apuração das denúncias (#952), o e-mail de notificação, os incentivos para avaliar e o selo "Avalia a equipe"
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)
 
> ⚠️ **Esta versão substitui a v1.** A v1 previa `rating` numérico agregado como
> média simples exibida publicamente. Essa decisão foi revertida — o motivo está
> na seção 15.
 
---
 
## 1. Identificação da Funcionalidade
 
- **Nome da funcionalidade:** Sistema de Feedback e Reputação
- **Domínio do produto:** Reputação, Qualidade e Governança
- **Entidade principal:** `Feedback`
- **Entidades relacionadas:** `Project`, `User`, `StackTaken`, `FeedbackAttribute` (nova)
- **Documentos relacionados:** Gestão de Projetos; Perfis de Usuário; Portfólio;
  Permissões e Papéis; Governança de Dados e LGPD
---
 
## 2. Contexto e Objetivo
 
### 2.1 O problema que esta funcionalidade resolve
 
Código deixou de ser evidência confiável de competência. Uma ferramenta de IA
escreve um projeto inteiro em uma tarde, e o repositório resultante não distingue
quem sabe trabalhar em equipe de quem apenas soube pedir.
 
O que uma IA **não** faz:
 
- avisar a equipe que vai atrasar;
- revisar o trabalho de outra pessoa;
- perguntar antes de decidir uma regra de negócio que não estava escrita;
- aparecer na semana seguinte.
**A funcionalidade existe para registrar exatamente o que sobra quando o código
deixa de provar alguma coisa: comportamento colaborativo observável.**
 
Isso reposiciona a feature. Não é avaliação de competência técnica — para isso
existem os projetos concluídos e as skills no portfólio. É **atestado de conduta
em trabalho real, dado por quem estava lá.**
 
### 2.2 Quando é acionada
 
Exclusivamente após um projeto atingir status `CONCLUIDO`.
 
> ✅ **Dependência resolvida.** Desde o PR #708, o owner pode marcar o projeto
> como concluído. Ver `docs/02 - produto/projetos/gestao-projetos.md`.
 
---
 
## 3. Princípios que governam esta funcionalidade
 
Derivados do Documento Estratégico — Plano Geral de Comunicação e dos Textos
Institucionais de Qualidade, Avaliação e Feedback:
 
1. **Não existe lado negativo público.** A camada pública registra apenas o que
   foi observado de positivo. Ausência de atestado significa ausência de
   evidência, nunca avaliação ruim.
2. **Sem ranking, sem nota, sem média pública.** Duas médias lado a lado são um
   ranking, independentemente de como sejam rotuladas.
3. **Sem teto.** Nenhum indicador comunica "70% preenchido". Quem tem poucos
   atestados aparece com poucos, não aparece incompleto.
4. **Comportamento, não personalidade.** "Avisa antes de travar" é testemunhável.
   "É comunicativo" não é.
5. **Anonimato público, identificação interna.** Ver seção 7.
6. **Iniciante nunca aparece pior por ser iniciante.** Quem entrou agora tem
   poucos sinais — o que é honesto — e nunca um sinal de baixa qualidade.
---
 
## 4. Arquitetura da funcionalidade: duas camadas
 
A funcionalidade tem **duas camadas de natureza diferente**. A separação não é um
toggle de visibilidade: são coisas distintas, com finalidade, formato e regras
próprias.
 
| | Camada A — Corroborações | Camada B — Feedback de desenvolvimento |
|---|---|---|
| **O que é** | Atestados de comportamento observado | Texto livre construtivo |
| **Formato** | Seleção de até 3 eixos | Texto aberto |
| **Onde vive** | Portfólio público (agregado) | Área privada do avaliado |
| **Quem vê** | Qualquer visitante, se habilitado | Só o avaliado — e só ele decide publicar |
| **Tem lado negativo?** | Não. Só existe atestado positivo | Sim, pode conter crítica construtiva |
| **Vira número?** | Nunca | Nunca |
 
---
 
## 5. Camada A — Corroborações
 
### 5.1 Os eixos
 
Sete eixos fixos, todos redigidos como **comportamento observável em projeto
real**. A lista é fechada por decisão de produto: eixo livre viraria elogio
genérico e destruiria a comparabilidade entre perfis.
 
| Chave interna | Selo público | O que a pessoa atesta ao marcar |
|---|---|---|
| `COMUNICA_IMPEDIMENTOS` | 🗣️ Avisa antes de travar | Comunicou bloqueio ou atraso com antecedência útil |
| `ENTREGA_O_COMBINADO` | 📦 Entrega o que assume | Cumpriu o que assumiu, no escopo e no prazo combinados |
| `ENCARA_STACK_NOVA` | 🧗 Encara stack que não conhecia | Assumiu uma tecnologia que ainda não conhecia e entregou |
| `APOIA_A_EQUIPE` | 🤝 Ajuda a equipe a avançar | Ajudou colega, revisou trabalho de outro, destravou alguém |
| `PERGUNTA_ANTES_DE_DECIDIR` | 🧭 Pergunta antes de decidir | Não inventou regra de negócio por conta própria |
| `RECEBE_REVISAO` | 🔄 Ouve a crítica e ajusta | Absorveu crítica técnica e seguiu, sem parar o fluxo |
| `ADAPTA_A_MUDANCA` | 🛠️ Se ajusta quando o plano muda | Seguiu produzindo quando escopo ou prazo mudaram |
 
**Regra dos rótulos:** todo selo começa com verbo na terceira pessoa e descreve
ação. É proibido rótulo com superlativo (*"Mestre em..."*), com traço inato
(*"...nato"*) ou que implique escala (*"nível avançado em..."*). Superlativo
pressupõe hierarquia, e hierarquia é ranking.

#### Eixos avaliados e não incluídos — 19/08/2026

Registrado para não serem repropostos sem contexto.

| Proposta | Por que ficou de fora |
|---|---|
| **Criatividade** | Não testemunhável — como se comprova? Julgamento de criatividade carrega viés documentado: a mesma ideia é lida como criativa ou estranha conforme quem propôs |
| **Disciplina** | Sinônimo de comprometimento no uso corrente, já coberto por *Entrega o que assume*. Carrega julgamento moral |
| **Trabalha bem em equipe** | Já coberto por *Ajuda a equipe a avançar*, que diz a mesma coisa como ação observada em vez de qualidade da pessoa |
| **Comprometimento** | Idem — *Entrega o que assume* é a versão testemunhável |
| **Domínio da stack** | "Domínio" implica escala, e escala é nível. O portfólio já exibe as stacks assumidas por projeto — isso é registro factual, não precisa de atestado |
| **Aprende rápido** | Único eixo comparativo proposto: rápido em relação a quem? Fere o princípio 6 com mais força que qualquer outro, porque quem está começando *está aprendendo por definição*. Há ainda o efeito perverso de que "aprende rápido" costuma significar "já sabia" |
| **Entrega no prazo** *(existia até 02/11/2026)* | Removido em 02/11/2026: o prazo passou a fazer parte de *Entrega o que assume* ("no escopo e no prazo combinados"). Seu lugar foi ocupado por *Encara stack que não conhecia*, versão comportamental de *Aprende rápido* |
| **Autonomia na stack** *(existia na v2)* | Substituído por *Se ajusta quando o plano muda*. A frase original — "Resolve sem ser conduzido" — definia a pessoa pela ausência de ajuda e colidia com *Pergunta antes de decidir*, podendo ensinar a quem chega que pedir ajuda custa um selo |

> 💡 **Critério que guiou a lista:** adjetivo é opinião, comportamento é
> testemunho. Como aval profissional, *"Entrega o que assume · 5 pessoas ·
> 3 projetos"* vale mais que *"é comprometida"* — todo perfil se diz
> comprometido, e recrutador desconta adjetivo.
 
### 5.2 Como se avalia
 
- O avaliador seleciona **no máximo 3 eixos** por pessoa avaliada.
- O limite de 3 é deliberado: obriga escolha e impede marcar tudo por gentileza,
  o que esvaziaria o sinal.
- Selecionar zero eixos é permitido — ver seção 5.6.
### 5.3 Como aparece no portfólio
 
Formato de exibição:
 
```
🗣️  Avisa antes de travar        4 pessoas · 3 projetos
📦  Entrega o que assume         5 pessoas · 3 projetos
🤝  Ajuda a equipe a avançar     3 pessoas · 2 projetos
```
 
Regras de exibição:
 
1. **Sem N mínimo (10/12/2026).** Um eixo aparece publicamente a partir do
   primeiro atestado. Substitui o N mínimo de 3, que deixava o portfólio vazio
   enquanto a plataforma tem poucas equipes por pessoa.
2. **Duplo denominador obrigatório.** Sempre exibir *pessoas* **e** *projetos*.
   Atestado espalhado por projetos diferentes é muito mais difícil de combinar
   que quatro do mesmo time — é o que devolve credibilidade ao sinal anônimo.
3. **Intensidade sem teto.** O selo pode ganhar destaque visual conforme acumula
   (peso tipográfico, opacidade, tamanho), mas **nunca exibe percentual, barra
   preenchida, termômetro, estrelas ou qualquer elemento com máximo implícito.**
4. **Ordenação por volume de atestados**, nunca por "força" ou "pontuação".
5. Exibição condicionada a `showFeedback = true` no perfil e à liberação das
   avaliações do projeto (seção 8).
### 5.4 Antipadrões visuais explicitamente proibidos
 
- Barra de progresso, termômetro, medidor ou gauge;
- Estrelas, notas, percentuais;
- Comparação com média da plataforma ("acima da média");
- Badge de nível (bronze/prata/ouro, iniciante/avançado);
- Qualquer elemento que sugira que falta algo para completar.
### 5.5 O que a corroboração **não** faz
 
- Não gera nota única;
- Não gera ranking nem listagem ordenada de pessoas;
- Não é usada para bloquear participação em projeto;
- Não expira nem decai com o tempo (mas o contexto — projeto e data — fica
  registrado).
### 5.6 Avaliação sem atestado
 
O avaliador pode concluir o fluxo sem marcar nenhum eixo para determinada pessoa.
Nesse caso o registro existe internamente (com os campos de contexto), mas não
produz sinal público. **Isso é intencional:** obrigar atestado positivo produziria
atestado de cortesia, que é ruído.
 
---
 
## 6. Camada B — Feedback de desenvolvimento
 
### 6.1 Natureza
 
Texto livre, escrito para a pessoa avaliada. É aqui que cabe o construtivo — o
que poderia ter sido melhor, o que travou, o que ela pode observar na próxima.
 
### 6.2 Onde vive
 
**Fonte da verdade: área privada no dashboard do membro** (`/dashboard/feedbacks`,
aba "Recebidos"). Somente o avaliado acessa.
 
O e-mail é **notificação, não canal de entrega**:
 
> Assunto: Você recebeu um feedback do projeto [Nome]
>
> Corpo: aviso de que existe feedback novo + link para a área privada.
> **O conteúdo do feedback não vai no corpo do e-mail.**
 
Motivos para não entregar por e-mail:
 
- e-mail some, cai em spam, a pessoa troca de endereço — e o feedback é o
  instrumento de desenvolvimento, precisa continuar acessível;
- conteúdo pessoal sobre alguém trafegando só por e-mail é difícil de auditar e
  impossível de excluir a pedido (ver LGPD);
- o Documento Estratégico de Comunicação Transacional determina que e-mail
  comunica ação e contexto, sem excesso de narrativa.
### 6.3 Publicação do texto: decisão de quem recebe

O avaliado **decide sozinho** quais textos recebidos exibe no portfólio. Quem
escreve não escolhe: é avisado, antes de enviar, de que o texto pode ser
publicado.

Fluxo:

1. Ao escrever, o avaliador vê junto ao campo de texto: *"{Nome} pode escolher
   mostrar este texto no portfólio, sem o seu nome."*
2. O avaliado escolhe, em cada texto recebido, **Privado** ou **Público**. O
   padrão é Privado.
3. O texto público é exibido **sem identificar o autor**, com contexto de projeto
   (seção 7). O anonimato não é escolha de quem escreve.
4. Os eixos marcados não são escolhidos um a um: entram nas corroborações quando
   o bloco de feedback está ligado (`showFeedback`).

**Por que a decisão é de quem recebe:** o portfólio é dela, e o texto aparece sem
o nome de quem escreveu. O acordo com quem escreve é preservado pelo aviso no
formulário: o texto nunca é escrito sob uma promessa de privacidade que depois
seja quebrada.

**Limitação assumida e registrada:** como o avaliado escolhe o que publicar, o
texto público é uma vitrine selecionada e tem menos valor probatório que as
corroborações. Ele é complemento narrativo, não evidência. **As corroborações não
são selecionáveis individualmente** — o toggle `showFeedback` liga ou desliga o
bloco inteiro. É isso que preserva o valor do sinal.
 
---
 
## 7. Anonimato e responsabilização
 
**Decisão:** anonimato **na exibição pública**, identificação **completa e
permanente no banco**.
 
| Camada | Identidade do avaliador |
|---|---|
| Banco de dados (`fromUserId`) | Sempre registrada, obrigatória, nunca nula em registro ativo |
| Painel administrativo | Visível para ADMIN em caso de denúncia ou apuração |
| Área privada do avaliado | **Não exibida** |
| Portfólio público | **Não exibida** |
 
**Justificativa:** avaliador que teme ser julgado por ser sincero não é sincero.
O anonimato na interface protege a honestidade do feedback; o registro interno
impede que ele vire escudo para desrespeito.
 
**Consequência assumida:** para um observador externo, o sinal anônimo é menos
verificável. A mitigação é o duplo denominador (seção 5.3), não a
quebra do anonimato.
 
**Regra de comunicação:** a interface deve deixar explícito para o avaliador, no
momento da avaliação, que a identidade dele não aparece publicamente **mas fica
registrada na plataforma**. Omitir isso seria enganoso.

### 7.1 Denúncia

*Decidido em 02/11/2026.* A denúncia existe em dois momentos:

| Onde | Quem usa | Para quê |
|---|---|---|
| Formulário de avaliação | Quem avalia | **"Relatar um problema com esta pessoa"**: aviso privado à administração sobre conduta grave durante o projeto. Não aparece para a pessoa avaliada nem afeta as corroborações |
| Cada texto recebido, na aba "Recebidos" | Quem recebeu | **"Denunciar abuso ou desrespeito"**: pede a apuração de um texto desrespeitoso, abusivo ou falso |

A denúncia vai para o painel administrativo. ADMIN apura com acesso à autoria
(seção 6.6 de `governanca-dados-lgpd.md`, com registro em log) e, se o texto
violar as regras, **oculta** o feedback (`hiddenByAdmin`, com motivo). Nunca
edita. Enquanto a função não existir na plataforma, a denúncia é feita pelo
e-mail de contato.
 
---
 
## 8. Janela de avaliação e liberação (anti-retaliação)

**Regra:**

1. Quando o projeto é concluído, cada participante tem **14 dias** para avaliar
   a equipe.
2. A janela **fecha** ao fim dos 14 dias. Depois disso, ninguém avalia mais
   aquele projeto.
3. **As avaliações recebidas nunca se perdem, mas ficam ocultas até serem
   liberadas.** Enquanto não forem liberadas, não aparecem para a pessoa na área
   privada nem contam no portfólio dela.
4. "Avaliar a equipe" significa enviar avaliação para:

   | Colegas no projeto (sem contar a própria pessoa) | Mínimo para liberar |
   |---|---|
   | até 5 | **todos** |
   | 6 ou mais | **pelo menos 5** |

5. Enviar uma avaliação sem marcar nenhum eixo conta (seção 5.6). A regra exige
   participação, não atestado.
6. Durante a janela, as avaliações são liberadas **quando a pessoa cumpre o
   mínimo**. Antes disso, o dashboard mostra apenas a contagem de avaliações
   recebidas e o que falta para liberar.
7. **Quando a janela fecha**, as avaliações recebidas são liberadas
   automaticamente para todas as pessoas da equipe, tenham avaliado ou não. Não
   há pedido de liberação.

**Por que assim:** durante a janela, só lê o que recebeu quem já enviou as
próprias avaliações, o que impede o padrão "vi que me avaliaram mal, agora avalio
mal de volta". Depois que a janela fecha, ninguém avalia mais, então ler já não
permite retaliar: por isso a liberação é automática, sem pedido, sem
justificativa e sem trabalho manual para a administração. Essa proteção depende
de o projeto concluído não voltar a `EM_ANDAMENTO` (`gestao-projetos.md`, seção
6.2): uma nova conclusão recomeçaria a janela. **A intenção é fazer
com que todos se avaliem**, o que aumenta o volume de sinal para a equipe
inteira: quem avalia vê na hora o que recebeu.

**Comunicação obrigatória:** o convite para avaliar (e-mail e pendência no
dashboard) e o topo do formulário devem dizer, de forma explícita:

> Você tem 14 dias para avaliar a sua equipe. Depois de avaliar, você já vê o que
> recebeu neste projeto. Se não avaliar, as avaliações aparecem quando o prazo
> terminar.

### 8.1 Incentivos para avaliar

Como as avaliações são liberadas para todos no fim do prazo, esperar os 14 dias
parece não custar nada. Se todos esperarem, ninguém é avaliado. Os incentivos
abaixo mostram o que a pessoa ganha ao avaliar e o que a equipe perde quando ela
não avalia, sem punir e sem sinal negativo público.

1. **Quem já avaliou você.** Durante a janela, o aviso do painel mostra quantos
   colegas já avaliaram a pessoa naquele projeto, sem dizer quem: "2 colegas já
   avaliaram você. Avalie a equipe para ver o que disseram." Só aparece a partir
   da primeira avaliação recebida.
2. **Quanto tempo leva.** O aviso e o topo do formulário dizem "Leva cerca de 2
   minutos por colega".
3. **Lembrete antes do prazo.** Três dias antes de a janela fechar, quem ainda
   não avaliou toda a equipe recebe um e-mail com a data em que o prazo termina.
4. **Registro privado depois do prazo.** Quando a janela fecha e a pessoa não
   avaliou nenhum colega, a aba "Recebidos" mostra, naquele projeto: "Você não
   avaliou a sua equipe neste projeto." Só a própria pessoa vê. Nada disso vai
   para o portfólio.
5. **Selo "Avalia a equipe"** no portfólio público (seção 8.2). O topo do
   formulário avisa: "Avaliando toda a equipe no prazo, este projeto conta para o
   seu selo Avalia a equipe."

### 8.2 Selo "Avalia a equipe"

<img src="../../../public/selo-avalia-a-equipe.svg" alt="Selo Avalia a equipe" width="64" height="64">

Reconhece quem avalia todos os colegas. Diferente das corroborações, não é
atestado de colega: **é registro da plataforma**, feito a partir das avaliações
enviadas.

**Regra:**

1. Um projeto conta para o selo quando a pessoa enviou avaliação para **todos**
   os colegas daquele projeto dentro da janela de 14 dias. Em equipes com 6 ou
   mais colegas, o mínimo de 5 libera as avaliações (seção 8), mas não conta para
   o selo.
2. Avaliação sem eixo marcado conta (seção 5.6). O selo reconhece quem passou
   pela avaliação de cada colega, não quem atestou.
3. Colega cuja conta foi excluída antes de a janela fechar não entra na conta.
4. A contagem só muda quando a janela do projeto fecha. Assim o selo não revela
   nada durante a avaliação.
5. O portfólio mostra o selo e o total de projetos: "Avalia a equipe · 4
   projetos". Nunca mostra "X de Y", nem quais projetos contaram, nem os projetos
   em que a pessoa não avaliou.
6. Aparece em Competências, abaixo dos comportamentos ("O que as equipes
   reconhecem"), só com `showFeedback = true`. O selo sozinho faz essa coluna
   aparecer, mesmo sem nenhum comportamento liberado (`portfolio.md`, seção
   7.5).
7. Quem nunca ganhou o selo não tem nada no lugar dele: ausência não é sinal
   negativo.

**Visual:** é um selo desenhado (`public/selo-avalia-a-equipe.svg`), não um emoji
como os comportamentos, para ficar claro que é outra coisa. Usa só as cores da
marca: roseta em Primária Clara (`#D9D9ED`), círculo em Primária (`#3B38A0`), três
pessoas e um visto em branco. Abaixo do nome, "Registrado pela plataforma". Para
leitores de tela: "Avalia a equipe: registrado pela plataforma em 4 projetos."

**Por que não é badge de nível (seção 5.4):** há um selo só, sem etapas, sem
próxima meta, sem cor que muda com o total. O número é uma contagem de fatos,
como o "3 projetos" das corroborações, e não tem teto.

---

## 9. Usuários envolvidos e permissões
 
| Papel | Pode |
|---|---|
| Participante confirmado de projeto `CONCLUIDO` | Avaliar os demais participantes do mesmo projeto |
| Pessoa avaliada | Ver os próprios feedbacks (respeitada a regra de liberação da seção 8); escolher publicar textos recebidos (seção 6.3); ligar/desligar `showFeedback`; denunciar texto (seção 7.1) |
| ADMIN | Receber e apurar denúncias (seção 7.1); consultar autoria em caso de denúncia; ocultar feedback que viole as regras da plataforma |
| Visitante | Ver corroborações agregadas e textos publicados, se `showFeedback = true` |
 
Restrições:
 
- Ninguém avalia a si mesmo;
- Somente participantes confirmados (com `StackTaken` no projeto) avaliam;
- Um avaliador produz **no máximo um registro de feedback por pessoa avaliada por
  projeto**;
- Feedback não é editável pelo autor após envio;
- ADMIN não edita conteúdo de feedback — apenas oculta, com registro do motivo.
---
 
## 10. Fluxo de uso (UX)
 
### 10.1 Avaliar
 
1. Owner marca o projeto como `CONCLUIDO`;
2. Todos os participantes recebem notificação por e-mail e pendência no dashboard,
   com o aviso obrigatório da seção 8 (prazo de 14 dias e consequência);
3. No painel (`/dashboard`), quem tem colegas para avaliar vê um aviso com
   quantas pessoas faltam, a data em que o prazo termina, o aviso obrigatório da
   seção 8, quantos colegas já avaliaram a pessoa e quanto tempo leva (seção
   8.1) e o botão "Avaliar a equipe". O painel é o caminho para a página de
   feedbacks: ela não tem item no menu, e o detalhe do projeto não repete o aviso;
4. A pessoa acessa `/dashboard/feedbacks`, aba "Pendentes";
5. Vê a lista dos colegas daquele projeto, com a stack que cada um assumiu;
6. Para cada colega:
   - seleciona até 3 eixos (ou nenhum),
   - opcionalmente escreve o feedback de desenvolvimento,
   - se escreveu, vê o aviso de que quem recebe pode publicar o texto, sem o nome de quem escreveu,
   - se necessário, usa **"Relatar um problema com esta pessoa"** (seção 7.1);
7. Envia. **Não há edição depois.** A interface deve avisar disso antes do envio,
   junto com o aviso da seção 6.5 de `governanca-dados-lgpd.md` (o que acontece
   com as avaliações dadas se a conta for excluída).

> 🔒 **Pendências são de quem vê.** O aviso do passo 3 mostra só o
> que **a própria pessoa** ainda deve e quantos colegas já a avaliaram. A
> interface nunca mostra se outra pessoa já avaliou alguém, nem quem avaliou quem: isso quebraria o anonimato (seção 7)
> e a proteção contra retaliação (seção 8).

### 10.2 Receber
 
1. Notificação por e-mail: existe feedback novo (sem conteúdo);
2. Acessa `/dashboard/feedbacks`, aba "Recebidos", pelo botão "Ver todos
   os feedbacks" do card "Reconhecimentos" do painel;
3. Se ainda não cumpriu o mínimo da seção 8 e a janela está aberta, vê apenas a
   contagem e o que falta para liberar. Quando a janela fecha, as avaliações são
   liberadas; se a pessoa não avaliou nenhum colega, vê também o registro
   privado da seção 8.1;
4. Liberado: lê os textos e vê os eixos que recebeu; cada texto tem o botão
   **"Denunciar abuso ou desrespeito"** (seção 7.1);
5. Escolhe, em cada texto, **Privado** ou **Público** (seção 6.3);
6. Controla a exibição do bloco inteiro via `showFeedback`.
### 10.3 Estados relevantes
 
- Projeto concluído com avaliações pendentes;
- Avaliações recebidas, aguardando a pessoa cumprir o mínimo para liberar;
- Janela de avaliação encerrada sem o mínimo (avaliações liberadas automaticamente);
- Feedback denunciado, em apuração;
- Feedback liberado;
- Projeto concluído sem nenhuma avaliação enviada;
- Janela encerrada com toda a equipe avaliada (o projeto conta para o selo,
  seção 8.2).
---
 
## 11. Regras de negócio
 
1. Feedback só pode ser criado se `Project.status = CONCLUIDO`.
2. Feedback é sempre vinculado a `projectId`.
3. Avaliador e avaliado devem ter participação registrada no mesmo projeto.
4. `fromUserId ≠ toUserId`.
5. Máximo um registro por par (avaliador, avaliado, projeto).
6. Máximo 3 atributos por registro de feedback.
7. Atributos pertencem à lista fechada da seção 5.1.
8. Um eixo é exibido publicamente a partir do primeiro atestado (sem N mínimo
   desde 10/12/2026).
9. `anonymous` deixa de ser opcional do avaliador: **a exibição pública é sempre
   anônima**. O campo passa a ser irrelevante para o público (ver seção 14).
10. Quem escreve é avisado, antes de enviar, de que o texto pode ser publicado sem o seu nome.
11. Só o avaliado publica um texto, e só os próprios textos já liberados (seção 6.3).
12. Feedback não é editável nem excluível pelo autor.
13. Exclusão de conta segue a regra de anonimização da seção 13.
14. `stackTakenId` é opcional; se informado, deve pertencer ao mesmo projeto.
15. Avaliação só pode ser criada dentro da janela de 14 dias após a conclusão do
    projeto (seção 8).
16. As avaliações recebidas em um projeto só são lidas e só contam no portfólio
    depois de liberadas: pelo mínimo de avaliações enviadas, durante a janela, ou
    pelo fim da janela de 14 dias (seção 8). A regra vale no backend.
17. A avaliação não tem nota numérica (seção 14).
18. Um projeto conta para o selo "Avalia a equipe" quando a pessoa avaliou todos
    os colegas dentro da janela; a contagem só muda quando a janela fecha e o
    portfólio mostra só o total (seção 8.2).
19. Todas as regras aplicadas no backend e testáveis.
---
 
## 12. Impactos em dados
 
### 12.1 Mudança de schema necessária
 
O modelo atual não comporta os eixos. É necessária migration.
 
**Estrutura proposta** (a validar em spike técnico — ver seção 16):
 
```prisma
model Feedback {
  id                  String   @id @default(cuid())
  projectId           String
  fromUserId          String
  toUserId            String
  stackTakenId        String?
 
  comment             String?  // Camada B
  publicationAllowed  Boolean  @default(false)
  publishedByReceiver Boolean  @default(false)
 
  anonymous           Boolean  @default(true) // legado — ver seção 14
 
  hiddenByAdmin       Boolean  @default(false)
  hiddenReason        String?
 
  attributes          FeedbackAttribute[]
 
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
 
  @@unique([projectId, fromUserId, toUserId])
}
 
model FeedbackAttribute {
  id         String            @id @default(cuid())
  feedbackId String
  attribute  FeedbackAttrEnum
  feedback   Feedback @relation(fields: [feedbackId], references: [id], onDelete: Cascade)
 
  @@unique([feedbackId, attribute])
}
 
enum FeedbackAttrEnum {
  COMUNICA_IMPEDIMENTOS
  ENTREGA_O_COMBINADO
  ENCARA_STACK_NOVA
  APOIA_A_EQUIPE
  PERGUNTA_ANTES_DE_DECIDIR
  RECEBE_REVISAO
  ADAPTA_A_MUDANCA
}
```

> ✅ **Migration aplicada (#911, decisões de 02/11/2026):**
> `20261201160736_feedback_v2_ciclo` remove `rating`, troca `ENTREGA_NO_PRAZO`
> por `ENCARA_STACK_NOVA` (registros antigos passam a `ENTREGA_O_COMBINADO`) e
> cria:
>
> - `Project.completedAt`: data de conclusão, preenchida por
>   `PATCH /api/team-project/user`. Marca o início da janela de 14 dias;
> - `FeedbackReport`: denúncias da seção 7.1, com tipo (`RECEIVED_TEXT` ou
>   `TEAM_MEMBER`), situação (`OPEN` ou `RESOLVED`) e quem resolveu;
> - `FeedbackRelease`: criada para a liberação por pedido, que não existe mais
>   (seção 8). Nenhuma tela grava nela. A consulta no código sai na #1066, e a
>   tabela é removida em seguida (#1073).
 
> ✅ **Decidido em 19/08/2026** pela
> [spike de schema](../../03%20-%20tecnico/spikes/spike-schema-atributos-feedback.md):
> **tabela relacional**, como proposto acima. O critério não foi desempenho — em
> memória, agregar ~120 linhas por perfil é irrelevante — e sim **integridade**:
> só a tabela impede, no banco, que o mesmo eixo seja contado duas vezes na mesma
> avaliação. Com array de enum o Postgres aceita repetição, e a contagem pública
> — que é o valor da corroboração — fica à mercê de um bug de aplicação.
 
### 12.2 Agregação para o portfólio
 
A consulta pública precisa devolver, por eixo:
 
- contagem de avaliadores distintos;
- contagem de projetos distintos;
- filtrando `hiddenByAdmin = false`;
- considerando só os projetos em que a pessoa teve as avaliações liberadas (seção 8);
- sem N mínimo de atestados (removido em 10/12/2026).

Para o selo "Avalia a equipe" (seção 8.2), a consulta devolve só o número de
projetos com a janela fechada em que a pessoa avaliou todos os colegas. Sai das
tabelas que já existem (`Project.completedAt`, `StackTaken` e `Feedback`), sem
tabela nova.
---
 
## 13. Privacidade, LGPD e exclusão de conta
 
Esta seção existe porque a v1 continha contradição direta com o Documento
Estratégico de Governança de Dados: lá se garante exclusão de conta, aqui se
determinava que feedback é imutável e indelével.
 
**Resolução adotada — anonimização assimétrica.** Ao excluir a conta:
 
| Dado | Destino |
|---|---|
| Feedbacks **recebidos** pela pessoa | Excluídos. São dados sobre ela. |
| Corroborações **recebidas** | Excluídas junto. |
| Feedbacks **dados** por ela a terceiros | **Preservados**, com `fromUserId` substituído por marcador de conta removida. São dados sobre outras pessoas — a saída dela não pode apagar a reputação alheia. |
| Contadores de outras pessoas | Recalculados: aquele atestado continua contando como "1 pessoa", agora sem vínculo. |
| Selo "Avalia a equipe" | Some junto com o portfólio. Não é gravado: é calculado a partir das avaliações. |
 
**Consequência a comunicar:** os textos e atestados que a pessoa deixou para
outras permanecem. Isso deve estar explícito nos termos de uso e na FAQ, **antes**
de a pessoa avaliar — não é aceitável descobrir isso na hora de sair.
 
Detalhamento completo em
`docs/01 - estrategia/governanca-dados/governanca-dados-lgpd.md`.
 
---
 
## 14. Destino dos campos legados
 
### `rating`

**Decisão de 02/11/2026: eliminado.** Substitui a decisão anterior
("despublicado, não removido").

- O formulário de avaliação **não pede nota**;
- A coluna é **removida do schema** na próxima migration; as notas antigas são
  apagadas (já não apareciam em nenhuma superfície pública);
- A afirmação de `modelagem-dados.md` — *"a reputação é calculada como média
  simples dos ratings recebidos"* — continua revogada.

**Por quê:** o objetivo do sistema é mostrar a quem visita o portfólio, inclusive
recrutadores, em que comportamentos a pessoa se destaca, confirmados por quem
trabalhou com ela. Isso é papel das corroborações. Uma nota, mesmo interna, vira
ranking oculto, é dado pessoal que pode ser pedido pelo titular e contradiz os
princípios da seção 3. O sinal de "equipe com problema", que justificava manter
o `rating`, passa a vir da denúncia no formulário de avaliação (seção 7.1).

### `anonymous`
 
O anonimato deixa de ser escolha do avaliador e passa a ser regra fixa da camada
pública. O campo perde função de produto. Mantido apenas por compatibilidade com
registros existentes; **código novo não deve lê-lo para decidir exibição.**

### `publicationAllowed`

Era a autorização de quem escreveu para publicar o texto (consentimento na
origem). Desde 08/12/2026 a publicação é decisão só de quem recebe (seção 6.3), e
o campo perdeu a função de produto. Ficou no schema para não exigir migration;
**o código não grava nem lê o campo.** Pode ser removido numa migration futura.
 
---
 
## 15. Por que a v1 não fechava
 
Registro do raciocínio, para que a decisão não seja revertida sem contexto.
 
A v1 declarava, simultaneamente:
 
- "não cria ranking público";
- "não gera nota pública única";
- "foco em aprendizado, não em nota";
- e um campo `rating` agregado como **média simples exibida no portfólio**.
**Uma média de notas é uma nota. Duas médias lado a lado são um ranking.** Os
princípios eram bons e o mecanismo os contradizia — por isso o formato de
exibição nunca fechava. A v2 não muda os princípios; troca o mecanismo por um que
os sustenta.
 
---
 
## 16. Riscos identificados e mitigações
 
| Risco | Mitigação |
|---|---|
| Retaliação | Janela de 14 dias que fecha: durante ela, só lê o que recebeu quem avaliou; depois dela, ninguém avalia mais (seção 8) |
| Conluio em grupo fechado | Duplo denominador pessoas × projetos |
| Atestado de cortesia (marcar tudo) | Limite de 3 eixos por pessoa |
| Desrespeito sob anonimato | Identidade registrada; denúncia nos dois momentos (seção 7.1); ocultação por ADMIN |
| Todos esperam o fim do prazo e ninguém é avaliado | Incentivos da seção 8.1: quantos colegas já avaliaram, tempo estimado, lembrete por e-mail, registro privado depois do prazo e selo "Avalia a equipe" |
| Avaliação apressada só para liberar a leitura | Avaliar sem marcar eixo é permitido (seção 5.6), então não há incentivo a atestado de cortesia |
| Vitrine selecionada no texto público | Corroborações não são selecionáveis; texto é complemento, não evidência |
| Viés inconsciente | Eixos comportamentais e observáveis, não traços de personalidade |
| Iniciante desmotivado | Não existe sinal negativo público; ausência ≠ nota baixa |
| Encerramento prematuro para gerar feedback | Regra de encerramento em `gestao-projetos.md` (todas as stacks assumidas) |
 
---
 
## 17. Métricas relacionadas
 
- Taxa de envio de feedback por projeto concluído;
- Distribuição de atestados por eixo (eixo que ninguém marca deve ser revisto ou
  removido);
- Número médio de eixos marcados por avaliação (se convergir para 3, o limite
  está sendo tratado como formulário a preencher e precisa de revisão);
- Percentual de avaliados que publicam texto;
- Tempo entre conclusão do projeto e envio da avaliação;
- Percentual de participantes que avaliam toda a equipe dentro da janela (mede
  se os incentivos da seção 8.1 funcionam).
Nenhuma dessas métricas deve ser exibida publicamente por usuário.
 
---
 
## 18. Relação com implementação técnica
 
- Depende de `Project.status = CONCLUIDO` → **bloqueado pelo épico #553**;
- Depende de `StackTaken` para validar participação;
- Integra-se ao portfólio via `showFeedback`;
- Exige migration (seção 12.1);
- Exige nova rota de agregação por eixo;
- Notificação por e-mail segue `docs/03 - tecnico/adrs.md` (ADR-004, React Email).
Documentos técnicos relacionados:
 
- `docs/03 - tecnico/modelagem/modelagem-dados.md`
- `docs/03 - tecnico/arquitetura/arquitetura-geral.md`
- `docs/02 - produto/portfolio/portfolio.md`
---
 
## 19. Antipadrões evitados
 
- Média pública de notas (v1) — vira ranking;
- Termômetro, barra ou gauge — implicam teto e "incompletude";
- Rótulos com superlativo ou traço inato ("Mestre em...", "...nato") — reintroduzem
  hierarquia e não são testemunháveis;
- Eixo de texto livre — vira elogio genérico, destrói comparabilidade;
- Entrega de feedback só por e-mail — perde-se, não se audita, não se exclui;
- Publicação de texto sem que o autor tenha sido avisado, ao escrever, de que isso pode acontecer;
- Avaliação obrigatória com atestado obrigatório — produz cortesia, não sinal.
---
 
## 20. Status e próximos passos
 
**Status:** modelo de produto e regras do ciclo definidos; implementação em andamento, com o que falta marcado na ordem abaixo.
 
**Ordem de execução:**
 
1. ✅ ~~Encerramento manual de projeto~~ — disponível desde o PR #708
2. ✅ ~~Spike de schema~~ — concluída em 19/08/2026: tabela relacional
3. 🛠️ ~~Migration~~ (#911) + rotas (criação, agregação, publicação de texto)
4. ✅ Tela `/dashboard/feedbacks`: abas Pendentes (#918) e Recebidos (#919), com acesso pelo aviso e pelo cartão do painel (#973, #974)
5. 🛠️ Liberação automática das avaliações ao fim da janela (#1066)
6. ✅ ~~Bloco de corroborações no portfólio público~~ — com os textos publicados (#915, #920, #994)
7. ✉️ E-mail de notificação (sem conteúdo)
8. 📄 FAQ e termos: o que acontece com o feedback ao excluir a conta
9. 🛠️ Incentivos para avaliar (seção 8.1): quantos colegas já avaliaram e tempo
   estimado no aviso, lembrete por e-mail 3 dias antes do prazo, registro privado
   depois do prazo (#1077, #1078, #1079)
10. 🛠️ Selo "Avalia a equipe" no portfólio público (seção 8.2) (#1075, #1076)
**Decisões ainda em aberto:**
 
- N mínimo removido em 10/12/2026 — revisar com dados reais se um atestado isolado virar problema.
- Prazo de 14 dias confirmado em 04/11/2026, sem avaliação atrasada, para motivar a avaliação rápida — revisar se não funcionar na prática.
---
 
## 21. Histórico de decisões
 
| Data | Decisão |
|---|---|
| v1 | Rating contextualizado; anonimato opcional; proibição de ranking; separação entre feedback privado e reputação agregada |
| v2 | **Revogada** a média pública de ratings — contradizia os princípios do próprio documento |
| v2 | Adotado modelo de corroborações por eixos comportamentais fechados |
| v2 | Rótulos com verbo e lastro; proibidos superlativos e traços inatos |
| v2 | Proibida representação com teto (termômetro, barra, estrelas) |
| v2 | Anonimato público fixo; identificação interna permanente |
| 19/08/2026 | Schema dos atributos: **tabela relacional**, por integridade — ver [spike](../../03%20-%20tecnico/spikes/spike-schema-atributos-feedback.md) |
| v2 | Blind duplo como mitigação de retaliação |
| v2 | N mínimo de 3 atestados para exibição pública (removido em 10/12/2026) |
| v2 | Duplo denominador (pessoas × projetos) |
| v2 | Feedback escrito entregue na área privada; e-mail apenas notifica |
| v2 | Publicação de texto por consentimento na origem (substituída em 08/12/2026) |
| v2 | Anonimização assimétrica na exclusão de conta |
| v2 | `rating` despublicado; `anonymous` sem função de produto |
| 02/11/2026 | Janela de avaliação de 14 dias que fecha; só vê as avaliações recebidas quem avaliou a equipe (todos os colegas até 5; pelo menos 5 acima disso); aviso explícito no convite. Substitui o blind duplo |
| 04/11/2026 | Avaliações recebidas não se perdem: ficam ocultas, na área privada e no portfólio, até a pessoa avaliar a equipe ou, com a janela fechada, pedir a liberação por e-mail com justificativa |
| 02/11/2026 | N mínimo de 3 confirmado |
| 02/11/2026 | `rating` **eliminado**: fora do formulário e removido do schema |
| 02/11/2026 | Denúncia em dois momentos: ao avaliar ("Relatar um problema com esta pessoa") e em cada texto recebido ("Denunciar abuso ou desrespeito") |
| 02/11/2026 | Eixos: sai *Entrega no prazo* (prazo incorporado a *Entrega o que assume*); entra *Encara stack que não conhecia*; *Puxa a equipe junto* vira *Ajuda a equipe a avançar*; *Recebe revisão sem travar o time* vira *Ouve a crítica e ajusta* |
| 01/12/2026 | Detalhe do projeto passa a mostrar a quem participou as próprias pendências: aviso no topo e selo "Avaliar" no nome de cada colega ainda não avaliado (#948). Nunca mostra as avaliações de outras pessoas |
| 08/12/2026 | Publicação do texto passa a ser decisão só de quem recebe (Privado ou Público em cada texto); quem escreve é avisado no formulário. Substitui o consentimento na origem; `publicationAllowed` perde a função (seção 14) (#988) |
| 10/12/2026 | **N mínimo de 3 removido:** um comportamento aparece no portfólio a partir do primeiro atestado. Sem nenhum comportamento liberado, a seção de feedback do portfólio some inteira, textos incluídos (#983) |
| 15/12/2026 | **Liberação automática ao fim da janela:** quando os 14 dias terminam, as avaliações recebidas são liberadas para toda a equipe, sem pedido por e-mail (#1066). Substitui a liberação por pedido com justificativa, que era burocrática, soava como punição e dava trabalho manual; a proteção contra retaliação continua, porque depois da janela ninguém avalia. A tela de registro da liberação (#917) foi descartada |
| 15/12/2026 | O caminho para `/dashboard/feedbacks` é o painel: o aviso de avaliações pendentes e o cartão "Feedbacks". O item no menu (#922) e o aviso com selo "Avaliar" no detalhe do projeto (#948) foram descartados por redundância |
| 16/12/2026 | **Incentivos para avaliar (seção 8.1):** com a liberação automática, esperar o prazo parecia não custar nada. Entram a contagem de colegas que já avaliaram, o tempo estimado, o lembrete por e-mail 3 dias antes do prazo e o registro privado "Você não avaliou a sua equipe neste projeto". Nenhum deles é público (#1077, #1078, #1079) |
| 16/12/2026 | **Selo "Avalia a equipe" (seção 8.2):** registro da plataforma, público no portfólio com `showFeedback`, para quem avaliou todos os colegas dentro da janela. Mostra só o total de projetos e sozinho faz a seção de feedback aparecer. Selo único, sem níveis (#1075, #1076) |
| 20/12/2026 | O cartão "Feedbacks" do painel virou o card "Reconhecimentos", com o botão "Ver todos os feedbacks" (#1163) |
| 16/12/2026 | A tabela `FeedbackRelease` é removida (#1073), depois que a #1066 tirar do código a consulta a ela e estiver em produção. A ordem evita que o código no ar procure uma tabela que não existe mais |