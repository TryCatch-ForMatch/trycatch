# Documento de Produto --- Gestão de Skills

Classificação: Documento de Produto / Funcionalidade\
Camada: 2 --- Produto\
**Status do documento:** Versão consolidada baseada no schema.prisma  
**Status da implementação:** 🟢 pronto — CRUD no painel e vínculo com usuários e projetos  
**Estado consolidado:** ver [estado-das-funcionalidades.md](../estado-das-funcionalidades.md)

------------------------------------------------------------------------

## 1. Identificação

Entidades envolvidas: 
- Skill 
- UserSkill 
- ProjectSkill

------------------------------------------------------------------------

## 2. Contexto e Objetivo

A gestão de skills permite mapear habilidades técnicas associadas a
usuários e projetos.

Resolve: 
- Falta de clareza sobre competências individuais; 
- Dificuldade de formar equipes adequadas; 
- Ausência de rastreabilidade entre habilidade declarada e projeto executado.

------------------------------------------------------------------------

## 3. Entidade Skill

Representa uma habilidade específica.

Campos: 
- id 
- name (único) 
- iconUrl: informado no cadastro ou, se vier vazio, buscado no devicon pelo
  nome. A busca só acontece quando o nome tem apenas letras, números e hífen
  (ex.: `react`, `vue-3`); nos outros casos, a skill fica sem ícone. 
- createdAt 
- updatedAt

------------------------------------------------------------------------

## 4. UserSkill

Relaciona usuário e habilidade.

Permite: 
- Construção do perfil técnico; 
- Filtro de usuários por habilidade.

Quem pode alterar:
- Cada pessoa adiciona e remove só as próprias skills.
- O ADMIN adiciona e remove skills de qualquer pessoa.

------------------------------------------------------------------------

## 5. ProjectSkill

Relaciona projeto e habilidade desejada.

Permite: 
- Definição de requisitos mínimos; 
- Match entre perfil e projeto.

------------------------------------------------------------------------

## 6. Regras de Negócio

-   Skill é única por nome.
-   Um usuário pode possuir múltiplas skills.
-   Um projeto pode exigir múltiplas skills.
-   Skill não define percentual (isso é responsabilidade de Stack).

------------------------------------------------------------------------

## 7. Métricas Relacionadas

-   Skills mais utilizadas em projetos.
-   Correlação entre skill declarada e feedback recebido.
-   Taxa de match skill ↔ projeto.

------------------------------------------------------------------------

## 8. Histórico

14/12/2026: status passa a 🟡 pelo bug #1048 nas skills do perfil.  
17/12/2026: status volta a 🟢; as rotas de escrita de `/api/user-skill` conferem o dono, e o ADMIN altera as skills de qualquer pessoa (#1048).  
17/12/2026: seção 3 — a busca do ícone no devicon só acontece com nome de letras, números e hífen (#1084).
