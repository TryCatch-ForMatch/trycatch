# Roteiro de teste

> Modelo da [etapa 7 do Guia de Projetos](../07-qualidade-e-testes.md).
> Copie o bloco abaixo para a issue da história ou para um arquivo de
> testes, apague as instruções entre colchetes e preencha. Um roteiro por
> história.

```markdown
## Roteiro de teste — [história]

**Quem testou:** [nome, de preferência quem não fez a issue]
**Onde:** [navegador e aparelho: ex.: Chrome no computador, celular]
**Data:** [dd/mm]

| # | Passos | Esperado | Resultado |
|---|---|---|---|
| 1 | [O caminho principal, de um critério de aceite] | [O que deve acontecer] | [✅ ou ❌] |
| 2 | [Outro critério de aceite] | [...] | [...] |
| 3 | [Um caso que pode dar errado: campo vazio, sem internet, clique duplo] | [...] | [...] |

**Bugs encontrados:** [o número das issues abertas, ou "nenhum".]
```

## Registro de bug

Para cada ❌, abra uma issue com este texto:

```markdown
## O que aconteceu

[Uma frase: ex.: votar sem internet deixa o botão girando para sempre.]

## Passos para repetir

1. [Passo]
2. [Passo]

## O que devia acontecer

[O resultado esperado.]

## Onde

[Navegador e aparelho.]

## Prioridade

[Alta, média ou baixa. Alta: impede o uso, afeta muita gente ou não tem
contorno.]
```

## Exemplo preenchido

```markdown
## Roteiro de teste — História 3: votar no prato favorito

**Quem testou:** Carla
**Onde:** Chrome no computador e navegador padrão no celular
**Data:** 18/03

| # | Passos | Esperado | Resultado |
|---|---|---|---|
| 1 | Abrir o site e tocar em "Votar" num prato | Aparece "Voto registrado" | ✅ |
| 2 | Depois de votar, recarregar a página | O botão "Votar" não aparece | ✅ |
| 3 | Abrir o site em outro navegador e votar | O voto é aceito | ✅ |
| 4 | Votar sem internet | Aparece uma mensagem de erro, e nada trava | ❌ |
| 5 | Fazer tudo de novo no celular | Igual ao computador | ✅ |

**Bugs encontrados:** #14 (votar sem internet).
```
