# Documento Estratégico — Governança de Dados e LGPD
 
**Classificação:** Documento Estratégico
**Camada:** 1 — Documentos Estratégicos
**Status:** Versão 2 — expandido para cobrir dados de reputação
 
> ⚠️ **Este documento não é parecer jurídico.** Ele registra decisões de produto e
> engenharia sobre tratamento de dados pessoais e a interpretação adotada pelo
> projeto. Antes de a plataforma operar com base ampla de usuários reais, o
> conteúdo deve ser revisado por profissional habilitado — especialmente as
> seções 4 (bases legais) e 7 (direitos do titular).
 
---
 
## 1. Objetivo
 
Estabelecer os princípios de proteção de dados do TryCatch e as regras concretas
de tratamento, retenção e exclusão, com atenção particular aos **dados de
reputação** — que são a categoria mais sensível da plataforma, por serem
informação pessoal produzida por terceiros sobre uma pessoa identificada.
 
Este documento governa decisões de produto, arquitetura e comunicação. Ele não
descreve implementação.
 
---
 
## 2. Escopo
 
Cobre:
 
- Categorias de dados tratados;
- Finalidade de cada tratamento;
- Regras de retenção e exclusão;
- Direitos do titular e como são atendidos;
- Tratamento de dados de reputação e feedback;
- Compromissos de segurança e auditoria.
Fora de escopo:
 
- Implementação técnica de criptografia, backup ou infraestrutura;
- Redação final de termos de uso e política de privacidade (derivam deste
  documento);
- Contratos com operadores e subprocessadores.
---
 
## 3. Categorias de dados tratados
 
| Categoria | Exemplos | Origem | Sensibilidade |
|---|---|---|---|
| Cadastrais | nome, e-mail, username, avatar | Titular | Média |
| Perfil profissional | bio, título profissional, skills, certificados, GitHub, LinkedIn, disponibilidade para oportunidades, formato de trabalho e contribuição em cada projeto (texto e tecnologias marcadas) | Titular | Baixa (publicação voluntária) |
| Localização | cidade e estado, ou país; nunca endereço (opcional, até 60 caracteres) | Titular | Média (publicação voluntária; identifica a região da pessoa) |
| Disponibilidade | dias e horários | Titular | Baixa |
| Participação | projetos, stacks assumidas, entregas | Sistema | Média |
| **Reputação** | **corroborações e feedback escrito recebidos** | **Terceiros** | **Alta** |
| Acesso e auditoria | logs estruturados com identificadores | Sistema | Média |
| Convites | e-mail, quem convidou, data de uso | Titular e ADMIN | Média |
| Mensagem pelo portfólio | nome, e-mail e mensagem de quem escreve, repassados ao e-mail de quem recebe e nunca guardados; registro do envio com a destinatária, o hash do IP de quem escreveu e a data | Visitante e Sistema | Média (o hash do IP com segredo continua dado pessoal: é pseudonimizado, não anonimizado) |
 
**A categoria de reputação recebe tratamento diferenciado ao longo deste
documento** porque combina três características que nenhuma outra reúne: é
produzida por outra pessoa, descreve conduta de um indivíduo identificado, e pode
ter efeito sobre oportunidades profissionais.
 
---
 
## 4. Bases legais adotadas
 
| Tratamento | Base legal adotada |
|---|---|
| Cadastro e autenticação | Execução de contrato (uso da plataforma) |
| Perfil e portfólio público | Consentimento — controlado por toggles granulares |
| Participação em projetos | Execução de contrato |
| Feedback e corroborações | Legítimo interesse, com salvaguardas descritas na seção 6 |
| Logs e auditoria | Legítimo interesse (segurança e rastreabilidade) |
| E-mails transacionais | Execução de contrato |
| Mensagem pelo portfólio: envio ao e-mail de quem recebe | Consentimento de quem recebe, que liga "Receber mensagens pelo portfólio" e pode desligar a qualquer momento |
| Mensagem pelo portfólio: registro do envio com hash do IP | Legítimo interesse (impedir abuso e proteger a cota de e-mails da plataforma), só para os limites de envio e por 30 dias |
 
> ⚠️ A base de legítimo interesse para feedback é a que mais exige validação
> jurídica. Ela pressupõe: finalidade legítima e informada, mínimo necessário,
> expectativa razoável do titular e possibilidade de oposição. As salvaguardas da
> seção 6 existem justamente para sustentá-la.
 
---
 
## 5. Princípios
 
- **Minimização** — coletar apenas o necessário para a finalidade declarada;
- **Finalidade explícita** — nenhum dado coletado para um fim é reaproveitado em
  outro sem nova base;
- **Transparência** — a pessoa sabe o que é coletado, por quem é visto e o que
  acontece se ela sair;
- **Controle do titular** — visibilidade pública é sempre opt-in ou reversível;
- **Não exposição de identificador interno** — `id` nunca aparece em rota pública;
- **Rastreabilidade** — ações críticas registradas em log estruturado, sem
  conteúdo pessoal;
- **Não punitividade** — dado de reputação não é usado para restringir acesso.
---
 
## 6. Regras específicas de dados de reputação
 
Esta seção resolve a contradição existente entre a garantia de exclusão de conta
e a regra de imutabilidade do feedback.
 
### 6.1 O conflito
 
- Este documento garante ao titular a exclusão de sua conta.
- O documento de Feedback determina que feedback não é editável nem excluível.
Ambas as regras são corretas isoladamente e incompatíveis se aplicadas ao mesmo
conjunto de dados sem distinção.
 
### 6.2 A distinção que resolve
 
**Um registro de feedback contém dados pessoais de duas pessoas diferentes, com
titularidades distintas:**
 
- para o **avaliado**, o conteúdo é dado sobre si;
- para o **avaliador**, a autoria é dado sobre si.
A pessoa que sai da plataforma é titular do que **recebeu**, não do que **deu**
sobre outras pessoas.
 
### 6.3 Regra adotada — anonimização assimétrica
 
Ao excluir a conta:
 
| Dado | Destino | Por quê |
|---|---|---|
| Feedbacks recebidos (texto) | **Excluídos** | São dados sobre o titular |
| Corroborações recebidas | **Excluídas** | Idem |
| Feedbacks dados a terceiros (texto) | **Preservados**, autoria anonimizada | São dados sobre outras pessoas |
| Corroborações dadas a terceiros | **Preservadas**, autoria anonimizada | Idem |
| Contadores das outras pessoas | **Recalculados** | O atestado continua contando como "1 pessoa", sem vínculo |
 
A autoria é anonimizada pelo próprio registro da conta (ver 6.3.2): o
`fromUserId` continua apontando para o registro, que deixa de identificar a
pessoa. **A anonimização é irreversível.**
 
#### 6.3.1 Soft delete ou hard delete
 
*Decidido em 17/10/2026.* A conta é **apagada de vez** (*hard delete*) só
quando não tem nenhum vínculo com outra pessoa. Contam como vínculo:
 
- ter assumido stack em projeto (`StackTaken`);
- ser owner de projeto;
- ter dado feedback ou corroboração;
- ter enviado convite (`Invite.invitedBy`).
Com qualquer vínculo, a conta passa por *soft delete* **com anonimização**
(6.3.2). Sem vínculo, o *hard delete* remove tudo o que é da pessoa.
 
A regra vale igual para a exclusão pedida pela própria pessoa e para a feita
por ADMIN.
 
#### 6.3.2 Anonimização da conta (soft delete)
 
| Dado | Destino | Por quê |
|---|---|---|
| `name` | Substituído por "Conta removida" | Campo obrigatório; é o que aparece onde a pessoa é citada |
| `email` | Substituído por endereço único não entregável (domínio reservado `.invalid`) | Campo obrigatório e único; libera o e-mail para um novo cadastro |
| `userName` | Removido | Libera o nome de usuário e retira o portfólio público |
| `password` | Substituída por hash de valor aleatório | Impede o acesso à conta |
| `bio`, `headline`, `avatar`, `github`, `linkedin`, `location` | Removidos | Dados pessoais |
| `openToWork`, `workModes` | Desligado e lista esvaziada | Dizem o que a pessoa procura; nada permanece público |
| `portfolioPublic`, `acceptMessages` e opções de exibição (`show*`) | Desligados | Nada permanece público, e a conta deixa de receber mensagens |
| `isActive` | `false` | Marca a conta como removida |
| `role`, `createdAt` | Mantidos | Não identificam a pessoa; usados em métricas agregadas |
| Imagem do avatar no serviço de imagens | Apagada | O arquivo continuaria acessível pela URL |
| Certificados, disponibilidade, skills e contribuições nos projetos (`ProjectContribution`, com as skills marcadas) | Excluídos | Dados sobre a pessoa |
| Feedbacks e corroborações recebidos | Excluídos | Tabela 6.3 |
| Feedbacks e corroborações dados | Mantidos | Tabela 6.3; autoria anônima pelo registro anonimizado |
| Projetos de que é owner e `StackTaken` | Mantidos | Fazem parte do histórico da equipe |
| E-mail nos convites recebidos (`Invite.email`) | Anonimizado | Dado pessoal; evita conflito de duplicidade se a pessoa for convidada de novo |
| Nome e e-mail no pedido de convite (`InviteRequest`) | Anonimizados | Dado pessoal; o e-mail é único, e um novo pedido da mesma pessoa daria conflito |
| E-mail nos tokens de redefinição de senha (`PasswordResetToken`) | Anonimizado | Dado pessoal; o token não tem valor de histórico |
| Registros de envio de mensagem pelo portfólio em que a pessoa é a destinatária | Vínculo com a pessoa removido; o registro continua até completar os 30 dias | Sem a destinatária, sobram o hash do IP e a data, que ainda sustentam o limite por IP e o teto diário; apagá-los liberaria novos envios antes da hora |
 
### 6.4 Por que a autoria não pode simplesmente ser apagada junto
 
Apagar as avaliações que a pessoa deu implicaria que qualquer participante pode
destruir a reputação construída por seus colegas apenas encerrando a própria
conta. Isso transformaria a exclusão de conta em vetor de dano a terceiros.
 
### 6.5 Dever de informação prévia
 
**Esta regra deve ser comunicada antes da avaliação, não no momento da saída.**
 
Obrigatório constar em:
 
- Termos de uso;
- FAQ (`conteudos-informativos-e-educacionais.md`);
- Tela de avaliação, em texto curto e visível.
Texto de referência:
 
> As avaliações que você deixa para outras pessoas permanecem na plataforma mesmo
> que você encerre sua conta, sem sua identificação. As avaliações que você
> recebeu são apagadas junto com a conta.
 
### 6.6 Identidade do avaliador
 
- Registrada de forma permanente enquanto a conta existir;
- **Nunca exibida publicamente**;
- **Nunca exibida ao avaliado**;
- Acessível a ADMIN somente mediante denúncia ou apuração de conduta, com o acesso
  registrado em log.
### 6.7 Direito de oposição
 
O titular pode:
 
- desativar a exibição pública de toda a reputação (`showFeedback = false`);
- solicitar apuração de feedback que considere abusivo, desrespeitoso ou falso.
Feedback que viole as regras da plataforma é **ocultado** por ADMIN, com registro
de motivo — nunca editado. Ocultação remove o registro de qualquer agregação
pública.
 
O titular **não pode** excluir seletivamente feedback verdadeiro que não lhe
agrade: isso esvaziaria a finalidade do sistema. O controle disponível é ligar ou
desligar o bloco inteiro.
 
### 6.8 Publicação de texto
 
Texto de feedback só se torna público quando **o avaliado** opta por exibi-lo,
sempre sem identificar o autor (seção 6.6).

Quem escreve é **informado antes de enviar**, junto ao campo de texto, de que o
avaliado pode publicá-lo sem o seu nome. Assim o texto nunca é escrito sob uma
expectativa de privacidade que depois seja quebrada.
 
---
 
## 7. Direitos do titular e como são atendidos
 
| Direito | Como é atendido | Status |
|---|---|---|
| Acesso aos próprios dados | Dashboard privado + exportação | 🔴 exportação não implementada |
| Correção | Edição de perfil e portfólio | 🟢 |
| Exclusão de conta | Fluxo de exclusão com regra da seção 6.3 | 🟡 fluxo existe, sem anonimização |
| Portabilidade | Exportação em formato legível | 🔴 não implementado |
| Oposição | Toggles de visibilidade; denúncia de feedback | 🟡 parcial |
| Informação sobre tratamento | Termos, FAQ, avisos em tela | 🟡 parcial |
 
> ⚠️ **Divergência conhecida, registrada conforme Documento 0, seção 4
> (atualizada em 17/10/2026):** o fluxo de exclusão existe
> (`DELETE /api/user/[id]`), mas ainda não segue a regra 6.3. Quando a conta
> tem vínculo em `StackTaken`, ela só é desativada e os dados pessoais
> permanecem; nos demais casos, é apagada. Até a anonimização (6.3.2) ser
> implementada, pedidos de exclusão de quem tem vínculos devem ser
> complementados manualmente por ADMIN, seguindo a 6.3.2, com registro da
> execução.
 
---
 
## 8. Retenção
 
| Dado | Retenção |
|---|---|
| Conta ativa | Enquanto durar o vínculo |
| Dados de conta excluída | Removidos ou anonimizados, conforme 6.3.1 e 6.3.2 |
| Feedback anonimizado | Indeterminado (deixou de ser dado pessoal do autor) |
| Logs estruturados | 6 meses (decidido em 02/11/2026) |
| Convites usados | Mantidos para auditoria; e-mail anonimizado na exclusão da conta (6.3.2) |
| InviteRequest rejeitada | 6 meses após a recusa (decidido em 02/11/2026) |
| Mensagem pelo portfólio (conteúdo, nome e e-mail de quem escreve) | Não guardada: repassada ao e-mail de quem recebe |
| Registro de envio de mensagem pelo portfólio | 30 dias (decidido em 24/12/2026) |
 
---
 
## 9. Segurança
 
- Autenticação via NextAuth com senha em hash;
- Controle de permissão por papel (`ADMIN`, `USER`, `MENTOR`) verificado no
  backend em toda rota;
- Logs estruturados sem senha, token, e-mail completo ou conteúdo pessoal —
  registram identificadores, não conteúdo;
- Portfólio privado retorna 404 idêntico ao de usuário inexistente, não revelando
  existência de conta;
- Objeto `User` do Prisma nunca retornado íntegro em resposta de API.
- Conta desativada (`isActive: false`) não autentica, e a sessão aberta é
  revalidada no máximo a cada 5 minutos: desativar uma conta encerra o acesso
  sem esperar a sessão expirar. O login usa a mesma mensagem de erro para
  e-mail inexistente, senha errada e conta desativada;
- A identidade de quem avaliou nunca sai em resposta de API (seção 6.6), e o
  texto de feedback só é público pela regra da seção 6.8 e se não
  tiver sido ocultado pela administração (seção 6.7).
> ✅ **SEC-03 resolvida (PR #719):** o hash da senha é omitido de `User` por
> padrão em todo o projeto (`omit` global em `src/lib/prisma.ts`). Os demais
> campos pessoais continuam exigindo `select` explícito em cada rota.
>
> ✅ **Correção de 11/12/2026:** seis rotas de leitura devolviam dados de
> outras pessoas que elas não escolheram mostrar:
> - `GET /api/stack-taken/[id]`, `GET /api/user-skill` e `GET /api/user/[id]`:
>   o cadastro inteiro, com e-mail (ignorando o `showEmail`), papel, conta
>   ativa e preferências;
> - `GET /api/user-skill/[id]`: o mesmo, e **nem exigia login**;
> - `GET /api/user-availability` e `GET /api/user-availability/[id]`: e-mail,
>   GitHub, LinkedIn e bio, ignorando `showEmail`, `showGithub` e
>   `showLinkedin`.
>
> Quando a resposta cita uma pessoa em outro recurso, ela agora sai só com
> `id`, nome e avatar (`PUBLIC_USER_SELECT`, em `src/lib/public-user-select.ts`).
> O cadastro completo em `GET /api/user/[id]` ficou restrito à própria pessoa
> e ao ADMIN. Rotas novas que citem pessoas devem usar a mesma constante.
 
---
 
## 10. Relação com outros documentos
 
Orienta:
 
- `docs/01 - estrategia/governanca-dados/politica-de-privacidade.md` (texto da página `/privacy`)
- `docs/01 - estrategia/governanca-dados/termos-de-uso.md` (texto da página `/terms`)
- `docs/02 - produto/feedback/feedback-reputacao.md`
- `docs/02 - produto/portfolio/portfolio.md`
- `docs/02 - produto/conteudos/conteudos-informativos-e-educacionais.md`
- `docs/03 - tecnico/modelagem/modelagem-dados.md`
Alinhado a:
 
- Documento 0 — Visão Geral, Governança e Arquitetura da Documentação;
- Documento Estratégico — Planejamento de Qualidade de Software;
- Documento Estratégico — Acessibilidade e Inclusão Digital.
---
 
## 11. Antipadrões
 
- Coletar dado "porque pode ser útil depois";
- Publicar dado pessoal por padrão sem opt-in;
- Tratar feedback como dado exclusivo do avaliado ou exclusivo do avaliador;
- Permitir que a saída de uma pessoa apague reputação de terceiros;
- Informar regra de retenção apenas no momento da exclusão;
- Registrar conteúdo pessoal em log;
- Prometer direito não implementado.
---
 
## 12. Decisões em aberto
 
- Formato da exportação de dados;
- Validação jurídica das bases legais da seção 4.
---
 
## 13. Histórico de decisões
 
| Versão | Decisão |
|---|---|
| v1 | Princípios gerais de minimização, finalidade e auditoria |
| v2 | Reputação reconhecida como categoria de sensibilidade alta |
| v2 | Adotada anonimização assimétrica na exclusão de conta |
| v2 | Definido dever de informação prévia sobre permanência do feedback dado |
| v2 | Publicação de texto exige consentimento das duas partes (substituído na v2.4) |
| v2 | Corrigida afirmação sobre exclusão de conta — direito ainda não implementado |
| v2 | Registrada contradição entre compromisso de proteção e a dívida SEC-03 |
| v2.1 | SEC-03 resolvida pelo `omit` global do PR #719 (17/10/2026) |
| v2.1 | Exclusão de conta: soft delete com anonimização quando há vínculo, hard delete sem vínculo, inclusive por ADMIN; e-mail dos convites anonimizado (17/10/2026) |
| v2.1 | Exclusão de conta reclassificada: o fluxo existe, falta a anonimização |
| v2.2 | Pedido de convite (`InviteRequest`) e tokens de redefinição de senha incluídos na anonimização (6.3.2) |
| v2.3 | Portfólio público passa a exigir consentimento explícito no cadastro (caixa opcional, desmarcada), com registro da data e da versão dos termos aceitos (02/11/2026) |
| v2.3 | Retenção de logs e de `InviteRequest` recusada: 6 meses (02/11/2026) |
| v2.3 | Denúncia de feedback pelo avaliado confirmada, com botão no fluxo de feedback (02/11/2026) |
| v2.3 | Textos públicos derivados: `politica-de-privacidade.md` e `termos-de-uso.md` (02/11/2026) |
| v2.2 | Seção 9: conta desativada não autentica e a sessão é revalidada (PR #889); regras 6.6 a 6.8 aplicadas nas respostas de API (PR #891) (25/10/2026) |
| v2.4 | Seção 6.8: publicação de texto passa a ser decisão só do avaliado, com aviso prévio a quem escreve (#988, 08/12/2026) |
| v2.5 | Localização do portfólio (cidade e estado, ou país) incluída como dado pessoal; título profissional, disponibilidade para oportunidades e formato de trabalho no perfil profissional; todos removidos na anonimização (#1186, 21/12/2026) |
| v2.6 | Contribuição em cada projeto (texto e tecnologias marcadas) no perfil profissional; excluída na anonimização (#1189, 22/12/2026) |
| v2.7 | Mensagem pelo portfólio: conteúdo e e-mail de quem escreve não são guardados; envio por consentimento de quem recebe; registro com hash do IP por legítimo interesse, apagado em 30 dias; toggle desligado na anonimização, e os registros perdem o vínculo com a destinatária e ficam até os 30 dias (#1210, 24/12/2026) |
| v2.5 | Seção 9: rotas que expunham e-mail e cadastro de outras pessoas corrigidas; `PUBLIC_USER_SELECT` como padrão (11/12/2026) |