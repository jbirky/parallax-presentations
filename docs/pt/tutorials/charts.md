---
source: b7dcd62db6c5
---

# Gráficos de barras, linhas, cascata e pizza

Crie um gráfico com alguns números sem sair do slide: digite uma pequena tabela ou cole as células de uma planilha, e o Parallax a desenha como barras, linhas, cascata ou pizza. Cada tipo tem sua própria ferramenta em **Gráficos** na barra de ferramentas, e todos usam o mesmo tipo de tabela. Durante a apresentação, um gráfico pode ser montado uma categoria, um ponto, uma fatia ou uma série por vez.

Para números ao longo de um eixo x (medições, as linhas de um conjunto de dados, uma função), use um [gráfico de funções](./graphs.md).

## Gráficos de barras

1. Abra **Gráficos** na barra de ferramentas e clique em **Gráfico de barras**.
2. O editor abre com um exemplo: horas de telescópio por instrumento ao longo de quatro semestres. Edite a tabela à esquerda ou escolha outro exemplo em **Começar de…**: colunas agrupadas de uma pesquisa, as respostas de uma pesquisa como barras de 100% ou uma série como colunas.
3. Clique em **Inserir**.

O gráfico é redesenhado enquanto você digita. Se a tabela não puder ser lida, a caixa abaixo dela explica o motivo. Para alterá-lo depois, clique duas vezes no gráfico ou selecione-o e clique em **Editar gráfico de barras…** no painel à direita.

### A tabela

A primeira linha é o cabeçalho: um nome para as categorias e, depois, um nome para cada série. Cada linha seguinte é uma categoria: seu nome e, depois, seus valores.

```
title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees, Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
"Pro, yearly", 0.08, 0.02, 0.31, of $8 · 95% margin
Team seat, 0.08, 0.03, 0.53, of $12 · 95% margin
```

- Separe as células com vírgulas ou com tabulações (células copiadas de uma planilha vêm com tabulações). Coloque entre aspas um nome que tenha vírgula.
- Os números podem ser escritos como você os escreveria: `$1,200`, `45%`, `−3`. Uma célula vazia vale 0.
- Uma coluna chamada **Note**, ou qualquer coluna de palavras, vira uma linha de texto abaixo do total de cada categoria, na cor de destaque.

As linhas acima do cabeçalho definem o resto:

| Linha | O que faz |
| --- | --- |
| `title Text` | Um título acima do gráfico. |
| `format $0.00` | Como os números aparecem: o que vem antes do número, quantas casas decimais, o que vem depois (`0%`, `0.0 kg`, `$#,##0` com separador de milhares). Sem ela, os valores aparecem com tantas casas decimais quanto a tabela tiver, até duas. |
| `colors #2B5CFF, #EE2B2B` | As cores das séries, em ordem. As demais vêm da paleta do gráfico. |
| `max 1` | Onde o eixo de valores termina, no mínimo, para que vários gráficos possam compartilhar uma escala. |

### A aparência

No painel à direita:

- **Cores**: para um slide escuro ou claro.
- **Barras**: **Na horizontal** (uma linha para cada, nomes à esquerda, como no exemplo acima) ou **Na vertical** (colunas). Com várias séries, **Empilhadas** as coloca uma após a outra, **Lado a lado** dá a cada uma sua própria barra, e **100%** deixa todas as barras do mesmo comprimento, com as partes mostradas como proporções dela (com cada proporção escrita dentro da sua parte quando couber).
- **Totais nas pontas, com as notas**: o total de cada pilha e sua nota (lado a lado: o valor de cada barra).
- **Uma legenda das séries**, no topo.

Valores negativos vão para o lado oposto a partir do zero.

## Gráficos de linhas

1. Abra **Gráficos** na barra de ferramentas e clique em **Gráfico de linhas**.
2. O editor abre com artigos por ano em três áreas, cada linha com um rótulo na ponta. **Começar de…** também tem uma linha sombreada com um valor em cada ponto.
3. Clique em **Inserir**.

A tabela é a mesma de um gráfico de barras: as categorias (anos, meses, condições) na primeira coluna e uma coluna para cada linha. As categorias ficam espaçadas igualmente, na ordem da tabela. Deixe uma célula vazia para criar uma lacuna naquela linha. O eixo de valores começa em zero, a menos que todos os valores estejam bem acima dele.

No painel à direita, **Linhas** mostra o último valor de cada linha na sua ponta (com o nome da linha, quando houver várias), o valor de cada ponto ou nada. **Sombrear sob as linhas** preenche a área abaixo de cada uma. **Uma legenda das linhas** coloca os nomes delas no topo.

## Gráficos de cascata

1. Abra **Gráficos** na barra de ferramentas e clique em **Gráfico de cascata**.
2. O editor abre com os gastos do primeiro ano de um financiamento. **Começar de…** também tem uma contagem de um ano para o seguinte, como barras na horizontal.
3. Clique em **Inserir**.

A primeira linha é o ponto de partida, desenhada como um total a partir do zero. Cada linha seguinte é uma variação: valores positivos sobem, negativos descem, e cada barra começa onde a anterior terminou, com uma linha tracejada ligando-as. Escreva `=` como valor de uma linha para mostrar o total até ali.

```
title A grant's first year
format $#,##0
Item, Amount
Award, 500000
Salaries, -310000
Equipment, -60000
Travel, -25000
Left, =
```

Aumentos ficam em verde, reduções em vermelho e totais em azul; uma linha `colors` define essas cores nessa ordem. No painel à direita, escolha barras **Na vertical** (colunas, o padrão) ou **Na horizontal**, a variação ou o total de cada barra escrito ao lado dela (com as notas) e uma legenda das cores.

## Gráficos de pizza

1. Abra **Gráficos** na barra de ferramentas e clique em **Gráfico de pizza**.
2. O editor abre com o orçamento de um financiamento. Edite a tabela ou escolha **Rosca, com total** em **Começar de…**.
3. Clique em **Inserir**.

A tabela é a mesma de um gráfico de barras, uma linha por fatia:

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

A pizza usa a primeira coluna de números; valores iguais ou menores que zero ficam de fora. As fatias começam no topo e seguem no sentido horário, na ordem da tabela.

No painel à direita, **Fatias** mostra a porcentagem ou o valor de cada fatia dentro dela (quando a fatia é larga o bastante) ou nada. **Uma rosca** recorta o centro e escreve o total ali. **Uma legenda** lista as fatias ao lado da pizza, com o valor e a proporção de cada uma.

## Etapas

Em **Etapas**, escolha como o gráfico é montado durante a apresentação:

- **Por categoria** (gráfico de barras): as barras de cada categoria crescem a cada clique, com seu total.
- **Por série** (gráfico de barras com várias séries): as barras de cada série crescem a cada clique, junto com sua entrada na legenda. Os totais aparecem com a última.
- **Ponto a ponto** (gráfico de linhas): as linhas avançam até a próxima categoria a cada clique. **Por linha** desenha uma linha inteira a cada clique.
- **Por barra** (cascata): cada barra cresce a cada clique, com seu rótulo.
- **Por fatia** (gráfico de pizza): cada fatia se abre a cada clique, com sua linha na legenda.

**Esmaecer as etapas anteriores** escurece o que veio antes. **Pré-visualizar a sequência**, no topo, percorre as etapas como no slide apresentado. Selecione o gráfico para definir, no painel à direita, em qual etapa do slide entra a primeira etapa dele.

## Copiar

**Copiar** no editor fornece a tabela como CSV, para uma planilha, ou o gráfico como uma imagem SVG. Em um PDF ou arquivo do PowerPoint, o gráfico vira uma imagem, como fica na etapa de cada página.
