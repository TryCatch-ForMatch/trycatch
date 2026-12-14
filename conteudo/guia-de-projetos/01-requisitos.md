# Etapa 1 — Requisitos

> **Em uma frase:** transforme o problema da etapa 0 numa lista do que o
> sistema precisa fazer, com um jeito claro de saber quando cada item está
> pronto.

## O que é

**Requisito** é algo que o sistema precisa fazer ou uma condição que ele
precisa cumprir. Existem dois tipos:

| Tipo | O que diz | Exemplo |
|---|---|---|
| **Funcional** | O que o sistema **faz** | "O estudante vê o cardápio da semana." |
| **Não funcional** | **Como** o sistema precisa ser | "O site funciona bem no celular." |

Nesta etapa, os requisitos funcionais viram **histórias de usuário**, cada
uma com **critérios de aceite**. É o formato que vai direto para as issues.

## Para que serve

Quando se pula esta etapa:

- cada pessoa da equipe entende uma coisa diferente pela mesma tarefa;
- ninguém sabe quando uma tarefa está pronta, e ela nunca acaba;
- o projeto tenta fazer tudo e não entrega nada, porque faltou decidir o
  que vem primeiro.

## O que decidir

- **Quais histórias** o projeto tem.
- **Quando cada uma está pronta**, com os critérios de aceite.
- **O que entra na primeira versão** (o MVP) e o que fica para depois.
- No Completo: **os requisitos não funcionais** que o projeto precisa
  cumprir.

### A história de usuário

Toda história segue o mesmo molde:

> **Como** [quem], **quero** [o quê], **para** [por quê].

O "para" é a parte mais importante: ele lembra a equipe do problema da
etapa 0. Se não dá para escrever o "para", talvez a história não seja
necessária.

### O critério de aceite

São as condições que a equipe confere para dizer "está pronto". Um bom
critério é **verificável**: dá para responder sim ou não.

| Fraco | Forte |
|---|---|
| "O cardápio é fácil de ler." | "O cardápio mostra os cinco dias úteis, um embaixo do outro." |
| "Votar é rápido." | "O estudante vota com um toque, sem criar conta." |

### O MVP e o método MoSCoW

**MVP** (produto mínimo viável) é a menor versão que já resolve o problema.
Para decidir o que entra, separe as histórias em quatro grupos:

| Grupo | Significa | Entra no MVP? |
|---|---|---|
| **Must** (tem de ter) | Sem isso, o problema não é resolvido | Sim |
| **Should** (deveria ter) | Importante, mas dá para viver sem | Se der tempo |
| **Could** (poderia ter) | Seria bom | Depois |
| **Won't** (não vai ter agora) | Fica de fora desta versão | Não |

O **Won't** confirma o "fica de fora" da etapa 0. Escrever o que não vai
ter evita discussão no meio do projeto.

## Como fazer

### Essencial

Uma reunião de uma hora com a equipe.

1. **Releia o problema e o "fica de fora"** da etapa 0.
2. **Liste quem usa o sistema.** No Cardápio: estudantes e equipe da
   cantina.
3. **Para cada pessoa, escreva as histórias**, no molde "Como…, quero…,
   para…".
4. **Escreva de dois a quatro critérios de aceite** para cada história.
5. **Separe as histórias com o MoSCoW.** O MVP são os **Must**.
6. **Transforme cada história Must numa issue**, com os critérios no
   texto.

### Completo

Tudo do Essencial, e mais:

1. **Volte a quem tem o problema.** Mostre a lista de histórias às pessoas
   que você ouviu na etapa 0 e pergunte o que falta e o que sobra.
2. **Escreva os requisitos não funcionais.** Os mais comuns:
   - **funcionar no celular**;
   - **acessibilidade**: contraste, uso pelo teclado e por leitor de tela;
   - **dados pessoais**: o que o sistema guarda, por quê e por quanto tempo
     (a LGPD vale para qualquer projeto);
   - **segurança**: quem pode ver e mudar o quê;
   - **desempenho**: por exemplo, "a página abre em até 3 segundos no 4G".
3. **Escreva as regras do negócio** que valem para várias histórias. Por
   exemplo: "só a cantina altera o cardápio".
4. **Registre tudo no documento de requisitos** (veja o modelo abaixo).

## Exemplo

### Cardápio da Cantina — Essencial

| # | História | Critérios de aceite | MoSCoW |
|---|---|---|---|
| 1 | **Como** estudante, **quero** ver o cardápio da semana, **para** saber o que vai ter sem ir até a cantina. | Mostra os cinco dias úteis. Cada dia mostra o prato principal e a sobremesa. Abre no celular sem precisar dar zoom. | Must |
| 2 | **Como** equipe da cantina, **quero** atualizar o cardápio, **para** que ele esteja sempre certo. | A cantina troca o cardápio sem pedir ajuda à equipe de desenvolvimento. A mudança aparece no site no mesmo dia. | Must |
| 3 | **Como** estudante, **quero** votar no prato favorito da semana, **para** a cantina saber do que gostamos. | Um voto por semana em cada navegador. Votar não exige conta. | Must |
| 4 | **Como** equipe da cantina, **quero** ver o resultado da votação, **para** planejar os próximos cardápios. | Mostra quantos votos cada prato teve na semana. | Must |
| 5 | **Como** estudante, **quero** ver o cardápio da semana seguinte, **para** me planejar com antecedência. | A partir de sexta-feira, mostra também a próxima semana, quando a cantina já tiver preenchido. | Should |
| 6 | **Como** estudante, **quero** ver a foto dos pratos, **para** decidir com mais facilidade. | Cada prato mostra uma foto. A página continua abrindo sem demora no celular. | Could |
| — | Pedidos, pagamentos e login. | — | Won't |

**Repare na história 2.** A cantina precisa atualizar o cardápio, mas o
login ficou de fora na etapa 0. Os requisitos trouxeram à tona um conflito.
A equipe resolveu assim: a cantina edita uma planilha compartilhada, e o
site lê a planilha. Não precisa de login. Achar esse tipo de conflito agora
custa uma conversa; achar depois que o código está pronto custa refazer.

### TryCatch — Completo

- **Histórias e critérios de aceite:** cada issue do TryCatch tem uma
  seção "Critério de Aceite", com itens verificáveis. Veja a
  [#1047](https://github.com/TryCatch-ForMatch/trycatch/issues/1047): cada
  critério é uma recusa que dá para testar.
- **Regras do negócio:** a seção 6.2 de
  [`gestao-projetos.md`](../../docs/02%20-%20produto/projetos/gestao-projetos.md)
  diz, item por item, quando um projeto pode iniciar a produção e quando
  pode ser concluído.
- **Requisitos não funcionais:** o TryCatch tem documentos próprios para
  [acessibilidade](../../docs/01%20-%20estrategia/acessibilidade/acessibilidade-inclusao-digital.md)
  e para
  [dados pessoais](../../docs/01%20-%20estrategia/governanca-dados/governanca-dados-lgpd.md).

## Modelo

- [Documento de requisitos](modelos/01-documento-de-requisitos.md): a
  tabela de histórias para o Essencial e as seções extras do Completo.
- [História de usuário](modelos/01-historia-de-usuario.md): o texto para
  copiar em cada issue.

## Checklist de saída

A etapa terminou quando:

- [ ] toda pessoa que usa o sistema tem pelo menos uma história;
- [ ] toda história tem o "para";
- [ ] toda história tem critérios de aceite verificáveis;
- [ ] as histórias estão separadas em Must, Should, Could e Won't;
- [ ] o MVP (os Must) resolve o problema da etapa 0;
- [ ] cada história Must virou uma issue.

No **Completo**, também:

- [ ] pessoas que têm o problema viram a lista de histórias;
- [ ] os requisitos não funcionais estão escritos;
- [ ] as regras do negócio estão escritas.

## Ferramentas

- **GitHub Issues**: uma issue por história, com os critérios no texto.
- **Uma tabela** no `README.md` ou numa planilha para a lista de histórias e
  o MoSCoW.
