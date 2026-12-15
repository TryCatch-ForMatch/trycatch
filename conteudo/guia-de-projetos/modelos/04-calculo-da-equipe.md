# Cálculo da equipe

> Modelo da [etapa 4 do Guia de Projetos](../04-formacao-da-equipe.md).
> Copie o bloco abaixo para o seu repositório ou para uma planilha, apague
> as instruções entre colchetes e preencha.
> No **Essencial**, a capacidade pode ser uma linha só: pessoas × horas.

```markdown
## Cálculo da equipe

### Esforço

| Tamanho | Quantas issues | Horas por issue | Total |
|---|---|---|---|
| P | [n] | 3 h | [n × 3] h |
| M | [n] | 6 h | [n × 6] h |
| G | [n] | 12 h | [n × 12] h |
| **Soma** | | | **[soma] h** |

[Se estimou em horas na etapa 3, use a soma das estimativas.]

**Margem:** [30%, ou até 50% se o projeto tem tecnologia nova, dados
pessoais ou serviços externos.]

**Esforço:** [soma] h × [1,3] = **[esforço] h**

### Capacidade

| Pessoa | Papel | Horas por semana | Semanas com menos horas |
|---|---|---|---|
| [Nome] | [Ex.: front-end] | [h] | [Ex.: semana 3, provas: 2 h] |
| [Nome] | [Papel] | [h] | [—] |
| **Total** | | **[soma] h por semana** | |

### Prazo

[esforço] ÷ [capacidade] = [resultado], arredondado para cima: **[n]
semanas**.

[Se alguma semana tem menos horas, não divida. Some semana a semana até
passar do esforço:]

| Semana | Capacidade | Soma até aqui |
|---|---|---|
| 1 | [h] | [h] |
| 2 | [h] | [h] |
| [...] | [...] | [chegou ao esforço? Esse é o prazo.] |

### Carga de cada pessoa

| Pessoa | Issues | Horas | Com margem | Semanas |
|---|---|---|---|---|
| [Nome] | [Números das issues] | [h] | [h × 1,3] | [com margem ÷ horas por semana da pessoa] |

[O prazo do projeto é o da pessoa mais carregada. Se alguém passa do
prazo, redistribua as issues.]

**Cabe no prazo que o projeto tem?** [Sim, ou a saída escolhida: menos
escopo, mais horas ou mais pessoas, e a conta refeita.]

### No TryCatch

- **Stacks:** [as stacks, uma por vaga.]
- **Prazo:** [a data de início mais as semanas da conta.]
```

## Exemplo preenchido

```markdown
## Cálculo da equipe

### Esforço

| Tamanho | Quantas issues | Horas por issue | Total |
|---|---|---|---|
| P | 2 | 3 h | 6 h |
| M | 6 | 6 h | 36 h |
| G | 0 | 12 h | 0 h |
| **Soma** | | | **42 h** |

**Margem:** 30%.

**Esforço:** 42 h × 1,3 ≈ **55 h**

### Capacidade

3 pessoas × 6 h = **18 h por semana**.

### Prazo

55 ÷ 18 = 3,1, arredondado para cima: **4 semanas**.

### Carga de cada pessoa

| Pessoa | Issues | Horas | Com margem | Semanas |
|---|---|---|---|---|
| Ana | 1, 3 e 6 | 15 h | 19,5 h | 3,3 → 4 |
| Bruno | 2, 5 e 7 | 18 h | 23,4 h | 3,9 → 4 |
| Carla | 4 e 8 | 9 h | 11,7 h | 2, e o resto para design e testes |

**Cabe no prazo que o projeto tem?** Sim, depois de passar as issues 4 e 8
para a Carla e de simplificar a issue 5 (de G para M). A história Should
fica para depois do MVP, se sobrar tempo.

### No TryCatch

- **Stacks:** React e Node.js.
- **Prazo:** início em 01/03, mais 4 semanas: 26/03.
```
