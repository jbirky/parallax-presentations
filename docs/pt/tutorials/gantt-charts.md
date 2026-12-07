---
source: f638497da314
---

# Gráficos de Gantt

Desenhe um cronograma a partir de algumas linhas de texto: tarefas como barras em um eixo de tempo, agrupadas em seções, com marcos, setas de cada tarefa para as que dependem dela, progresso e uma linha para hoje. Ele é escrito na sintaxe gantt do [Mermaid](https://mermaid.js.org/syntax/gantt.html), então um gráfico de um README ou das suas anotações pode ser colado como está. Durante a apresentação, o gráfico pode crescer uma tarefa ou uma seção por vez.

## Como criar

1. Abra **Gráficos** na barra de ferramentas e clique em **Gráfico de Gantt**.
2. O editor abre com um ano de observações: uma proposta, duas campanhas de observação, a análise e um artigo. Edite o texto à esquerda ou escolha outro gráfico em **Começar de…**: um projeto de três anos contado em meses, o cronograma de um doutorado, o lançamento de um software, as fases de uma missão espacial ou um semestre por semana.
3. Clique em **Inserir**.

O gráfico é redesenhado enquanto você digita. Se uma linha não puder ser lida, a caixa abaixo do texto indica qual linha e por quê.

Para alterá-lo depois, clique duas vezes no gráfico ou selecione-o e clique em **Editar gráfico de Gantt…** no painel à direita.

## Escrevendo tarefas

Uma tarefa por linha: o nome, dois-pontos e, em seguida, quando ela acontece:

```
title Survey plan
dateFormat YYYY-MM-DD
section Observing
Commissioning   :done, comm, 2027-01-04, 6w
Survey          :crit, survey, after comm, 20w
section Analysis
Pipeline        :pipe, 2027-02-01, 12w
First results   :milestone, after survey pipe, 0d
today 2027-03-01
```

Depois dos dois-pontos vêm, nesta ordem:

- **Tags**, se houver: `done` (desenhada mais clara), `active` (com contorno), `crit` (vermelha, para o caminho crítico), `milestone` (um losango).
- **Um id**, se outras tarefas forem fazer referência a esta.
- **Um início**: uma data, `after id` (começa quando aquela tarefa termina; informe vários ids para esperar pela última delas) ou nada, para começar quando a tarefa de cima terminar.
- **Um fim**: uma data, uma duração (`3d`, `2w`, `4mo`, `1y`) ou `until id` (termina quando aquela tarefa começa).
- **Progresso**, se quiser: `40%` no final preenche essa parte da barra.

| Você escreve | Você obtém |
|---|---|
| `Task : 2027-01-04, 3w` | Começa em 4 de janeiro e dura três semanas |
| `Task : a1, 2027-01-04, 2027-02-01` | Chamada a1, de 4 de janeiro a 1º de fevereiro |
| `Task : after a1, 2w` | Duas semanas, a partir do fim de a1, com uma seta vinda de a1 |
| `Task : 2w` | Duas semanas, a partir do fim da tarefa de cima |
| `Launch : milestone, after a1, 0d` | Um losango onde a1 termina |

Como no Mermaid, um fim dado como data é o primeiro dia *depois* da tarefa: `2027-01-04, 2027-01-06` são dois dias. Escreva `inclusiveEndDates` em uma linha separada para contar também o último dia.

O nome de uma tarefa pode conter dois-pontos (`Phase A: concept :a, 2024-01-01, 18mo`); os últimos dois-pontos da linha iniciam o tempo.

### Outras linhas

- `title Text` coloca um título acima do gráfico.
- `section Name` inicia uma seção. Cada seção recebe uma cor e uma linha de cabeçalho.
- `dateFormat` indica como as datas são escritas: `YYYY-MM-DD` (o padrão), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM` e assim por diante. `2027-01-04` é sempre entendido.
- `today 2027-03-15` desenha uma linha tracejada com o rótulo Hoje; `marker 2027-06-01 Proposal due` desenha uma com o seu rótulo. Até 12.
- A linha `gantt` do Mermaid, `axisFormat`, `excludes` e similares são ignorados, então gráficos colados continuam funcionando.

### Meses, trimestres e anos sem datas

Propostas de financiamento e planos de curso contam em meses ou semanas, não em datas. Escreva `dateFormat number` e dê a cada tarefa um início e uma duração em unidades contadas a partir de 0:

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` define o rótulo do eixo, e `group 12 Year` adiciona uma linha acima que agrupa os meses em Year 1, Year 2 e assim por diante. O eixo numera as unidades a partir de 1, então uma tarefa em `0, 9` ocupa os meses 1 a 9.

## Aparência

- **Cores**: para um slide escuro ou claro. Um gráfico novo combina com o slide em que está.
- **Nomes das tarefas**: em uma coluna à esquerda ou nas barras (dentro da barra quando cabem, senão logo depois dela), o que deixa mais espaço para o tempo.
- **Setas**: de cada tarefa para as que começam `after` dela. Desmarque para ocultá-las.

O eixo escolhe a própria escala conforme a duração do gráfico: dias sob meses, semanas sob meses, meses sob anos, trimestres sob anos ou anos.

## Revelando passo a passo

Em **Etapas**, no editor, escolha **Por tarefa** ou **Por seção**. Cada clique faz crescer a barra da próxima tarefa (ou da próxima seção) a partir do início, na ordem em que foram escritas. As setas aparecem junto com a mais tardia das duas tarefas que ligam. Os marcadores aparecem desde o início. **Esmaecer as etapas anteriores** escurece o que já foi mostrado.

Clique em **Pré-visualizar etapas** para percorrê-las como no slide apresentado (→ e ←). **Primeira etapa na etapa do slide**, no painel à direita, posiciona as etapas entre as outras animações do slide.

A tela de edição sempre mostra todas as tarefas. Em um PDF, cada etapa ganha uma página própria.

## Copiando para fora

- **Copiar Mermaid**, no painel à direita ou no editor, copia o gráfico como um bloco Mermaid para GitHub, GitLab ou Obsidian. Fica de fora o que o Mermaid não lê: marcadores, progresso, `units` e `group`. Um gráfico em unidades simples (`dateFormat number`) não é desenhado no Mermaid.
- **SVG**, no editor, copia o desenho como o texto de um arquivo SVG.
- A exportação para **PowerPoint (.pptx)** coloca o gráfico no slide como imagem.
