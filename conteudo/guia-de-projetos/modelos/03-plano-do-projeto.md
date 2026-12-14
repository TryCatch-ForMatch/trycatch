# Plano do projeto

> Modelo da [etapa 3 do Guia de Projetos](../03-planejamento.md).
> Copie o bloco abaixo para o seu repositório (por exemplo, num arquivo
> `docs/plano.md`), apague as instruções entre colchetes e preencha.
> No **Essencial**, preencha só as duas primeiras seções.

```markdown
# Plano do projeto — [nome do projeto]

## Método e quadro

**Método:** [Kanban, Scrum ou outro, e por quê.]

**Link do quadro:** [Endereço do GitHub Projects.]

**Colunas:**

| Coluna | Quando a issue entra nela |
|---|---|
| A fazer | Foi criada e tem critérios de aceite. |
| Fazendo | Alguém começou. No máximo uma por pessoa. |
| Em revisão | O pull request está aberto. |
| Feito | O pull request foi aceito. |
| [Travada] | [Opcional: está esperando outra issue ou uma resposta.] |

## Regras da equipe

- [Ex.: cada pessoa tem no máximo uma issue em "Fazendo".]
- [Ex.: toda issue tem critérios de aceite antes de sair de "A fazer".]

## Sprints

[Só se usar Scrum: a duração, o dia do planejamento e o dia da revisão.]

## Marcos

| Marco | Data | O que dá para mostrar |
|---|---|---|
| [Nome] | [dd/mm] | [A entrega que funciona.] |

## Riscos

| Risco | Chance | Impacto | O que fazer |
|---|---|---|---|
| [O que pode dar errado] | [Baixa, média ou alta] | [Baixo, médio ou alto] | [Evitar, diminuir, ter um plano B ou aceitar.] |
```

## Exemplo preenchido

> O Cardápio da Cantina é Essencial e não precisaria das últimas seções.
> Elas estão preenchidas aqui para mostrar como ficam.

```markdown
# Plano do projeto — Cardápio da Cantina

## Método e quadro

**Método:** Kanban. Cada pessoa trabalha num horário diferente.

**Link do quadro:** (o endereço do GitHub Projects)

**Colunas:** A fazer, Fazendo, Em revisão e Feito.

## Regras da equipe

- Cada pessoa tem no máximo uma issue em "Fazendo".
- Todo pull request é revisado por outra pessoa antes de entrar.

## Sprints

Não usamos.

## Marcos

| Marco | Data | O que dá para mostrar |
|---|---|---|
| Cardápio no ar | Fim da semana 2 | O site mostra o cardápio da planilha, no celular. |
| Votação | Fim da semana 4 | O estudante vota, e a cantina vê o resultado. |

## Riscos

| Risco | Chance | Impacto | O que fazer |
|---|---|---|---|
| A cantina esquece de preencher a planilha | Média | Alto | Diminuir: o site avisa "cardápio ainda não publicado" em vez de ficar em branco. |
| Alguém da equipe sai no meio | Baixa | Alto | Plano B: toda issue tem critérios claros, para outra pessoa assumir. |
| O plano gratuito da hospedagem mudar | Baixa | Médio | Aceitar: dá para trocar de serviço em um dia. |
```
