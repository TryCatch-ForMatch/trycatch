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

**Cabe no prazo que o projeto tem?** [Sim, ou a saída escolhida: menos
escopo, mais horas ou mais pessoas, e a conta refeita.]

### Vagas no TryCatch

[As stacks do campo "Stacks" e o valor do campo "Prazo".]
```

## Exemplo preenchido

```markdown
## Cálculo da equipe

### Esforço

| Tamanho | Quantas issues | Horas por issue | Total |
|---|---|---|---|
| P | 2 | 3 h | 6 h |
| M | 5 | 6 h | 30 h |
| G | 1 | 12 h | 12 h |
| **Soma** | | | **48 h** |

**Margem:** 30%.

**Esforço:** 48 h × 1,3 ≈ **63 h**

### Capacidade

3 pessoas × 6 h = **18 h por semana**.

### Prazo

63 ÷ 18 = 3,5, arredondado para cima: **4 semanas**.

**Cabe no prazo que o projeto tem?** Sim. A história Should (mais 6 h)
também caberia, mas sem folga: fica para o fim, se sobrar tempo.

### Vagas no TryCatch

Stacks: React e Node.js. Prazo: 4 semanas.
```
