# Documento de Produto --- Convites de Acesso (Invite)

Classificação: Documento de Produto / Funcionalidade\
Camada: 2 --- Produto\
**Status do documento:** Versão consolidada alinhada ao schema.prisma  
**Status da implementação:** 🟢 completa — criação, uso no cadastro e gestão no painel  
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)

------------------------------------------------------------------------

## 1. Identificação da Funcionalidade

-   Nome da funcionalidade: Convites de Acesso (Invite)
-   Domínio do produto: Governança e Acesso à Plataforma
-   Entidade principal: Invite
-   Entidades relacionadas: User, UserRole
-   Documentos relacionados: Perfis de Usuário; Permissões e Papéis;
    Solicitação de Convite (InviteRequest)

------------------------------------------------------------------------

## 2. Contexto e Objetivo

A funcionalidade de Convites de Acesso controla o ingresso inicial de
novos usuários na plataforma TryCatch.

Ela existe para:

-   Evitar cadastro aberto e descontrolado;
-   Garantir rastreabilidade de quem convidou cada usuário;
-   Controlar o papel inicial (role) do usuário ao ingressar;
-   Preservar a qualidade e governança da comunidade.

O fluxo é acionado antes da criação completa da conta.

------------------------------------------------------------------------

## 3. Estrutura da Entidade Invite (schema.prisma)

Campos:

-   id
-   email
-   code
-   used (Boolean)
-   invitedBy (opcional)
-   role (UserRole)
-   createdAt
-   usedAt (opcional)
-   sentAt (opcional): último envio do convite por e-mail pela plataforma

------------------------------------------------------------------------

## 4. Escopo da Funcionalidade

### 4.1 O que a funcionalidade faz

-   Permite criação de convite com código único;
-   Associa convite a um e-mail específico;
-   Define o papel inicial (ADMIN, USER ou MENTOR);
-   Registra quem criou o convite (quando aplicável);
-   Valida convite antes de permitir cadastro;
-   Marca convite como utilizado após uso;
-   Registra data de utilização (usedAt);
-   Envia o convite por e-mail pela plataforma, com o link de cadastro já
    preenchido, e registra a data do último envio (sentAt).

### 4.2 O que a funcionalidade não faz

-   Não permite cadastro sem convite válido;
-   Não permite reutilização de convite marcado como used;
-   Não define informações profissionais do usuário (skills, stacks,
    etc.);
-   Não concede permissões além do role definido;
-   Não altera papel após criação da conta (isso é responsabilidade do
    fluxo de RoleRequest).

------------------------------------------------------------------------

## 5. Usuários Envolvidos e Permissões

-   ADMIN: pode criar convites e definir role inicial;
-   Usuário convidado: pode utilizar convite válido para iniciar
    cadastro;
-   Sistema: valida, registra e controla estado do convite.

Restrições:

-   Apenas ADMIN pode criar convites;
-   Convite é vinculado a um e-mail específico;
-   Convite com used = true não pode ser reutilizado.

------------------------------------------------------------------------

## 6. Fluxo de Uso (UX)

1.  ADMIN cria convite no painel administrativo;
2.  Sistema gera código único;
3.  ADMIN envia o convite por e-mail pela plataforma
    (`POST /api/invite/[id]/send`, só ADMIN):
    -   o e-mail sai de `TryCatch <no-reply@trycatch.app.br>`, com resposta
        para `contato@trycatch.app.br` e assunto "Seu acesso ao TryCatch foi
        aprovado 🐝";
    -   cumprimenta pelo primeiro nome de quem pediu o acesso
        (InviteRequest com o mesmo e-mail); convite criado sem pedido
        cumprimenta com "Olá!";
    -   o botão "Criar minha conta" leva a
        `/signup?email=<email>&inviteCode=<código>&role=<papel>`, com os
        campos já preenchidos; o código também aparece no corpo, com o
        endereço `/register`, para quem preferir digitar;
    -   o envio grava `sentAt` e, se o convite ainda não tiver autor,
        `invitedBy` com quem enviou;
    -   convite já usado não é enviado (409); se o serviço de e-mail falhar,
        a rota responde 502, não grava `sentAt` e o convite continua criado;
    -   pode ser reenviado; cada envio atualiza `sentAt`;
4.  Usuário chega ao cadastro por um de dois caminhos:
    -   **pelo botão do e-mail:** abre direto o formulário de cadastro
        (`/signup`), com e-mail, código e papel preenchidos. O convite é
        validado quando o formulário é enviado;
    -   **digitando o código** na tela de primeiro acesso (`/register`): o
        convite é validado antes, e, se for válido, a pessoa segue para o
        formulário de cadastro já preenchido;
5.  Nos dois caminhos, o sistema valida:
    -   Código existente;
    -   Código não utilizado;
    -   E-mail correspondente;
6.  Com o convite válido, a conta é criada; com o convite inválido, o
    cadastro é recusado;
7.  Após cadastro concluído:
    -   used é marcado como true;
    -   usedAt é registrado.

Estados relevantes:

-   Convite válido e ativo;
-   Convite utilizado;
-   Convite inválido;
-   Convite com e-mail divergente.

------------------------------------------------------------------------

## 7. Regras de Negócio

-   Todo cadastro exige convite válido;
-   code deve ser único;
-   invite.email deve corresponder ao e-mail do cadastro;
-   used deve impedir reutilização;
-   usedAt deve ser preenchido no momento da utilização;
-   role definido no convite deve ser atribuído ao novo usuário;
-   o código do convite nunca é registrado em log.

------------------------------------------------------------------------

## 8. Impactos em Dados

-   Criação de registro na tabela Invite;
-   Registro de quem criou (invitedBy);
-   Registro de quando foi utilizado (usedAt);
-   Associação indireta com User criado.

Os dados são utilizados para:

-   Auditoria interna;
-   Rastreabilidade de crescimento;
-   Controle de permissões iniciais.

------------------------------------------------------------------------

## 9. Impactos em Segurança

-   Redução de spam e criação automatizada de contas;
-   Controle de privilégio inicial via role;
-   Registro de autoria do convite (invitedBy);
-   Mitigação de elevação indevida de permissão.

Risco identificado:

-   Uso indevido de convite ADMIN;
-   Compartilhamento não autorizado de código.

Mitigação:

-   Controle restrito de criação;
-   Monitoramento de convites criados por ADMIN.

------------------------------------------------------------------------

## 10. Impactos em Reputação e Confiança

-   Não impacta diretamente reputação pública;
-   Contribui para credibilidade do ambiente;
-   Reforça governança e controle de acesso.

------------------------------------------------------------------------

## 11. Métricas Relacionadas

-   Taxa de conversão convite → cadastro;
-   Tempo médio entre criação e uso do convite;
-   Distribuição de role inicial;
-   Número de convites criados por ADMIN.

------------------------------------------------------------------------

## 12. Relação com Implementação Técnica

-   Implementado via entidade Invite;
-   Integrado ao fluxo de autenticação;
-   Interage com criação de User;
-   Depende de controle de UserRole.

Este documento descreve comportamento esperado e decisões de produto,
não detalhes de implementação técnica.

------------------------------------------------------------------------

## 13. Histórico de Decisões

-   Adoção de convite obrigatório;
-   Associação de role inicial ao convite;
-   Registro de invitedBy para rastreabilidade;
-   Registro de usedAt para auditoria;
-   Separação entre convite e solicitação pública (InviteRequest);
-   Envio do convite por e-mail pela plataforma, com o link de cadastro
    preenchido, no lugar do e-mail montado à mão (21/12/2026, #1178).
