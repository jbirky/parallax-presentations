---
source: d48db9ab567b
---

# Diagramas de circuitos

Desenhe esquemas de circuitos com componentes em uma grade, mostre a corrente que passa por eles e o que os medidores indicam, monte-os passo a passo enquanto apresenta e copie o mesmo circuito para um artigo como código CircuiTikZ.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Circuito**.
2. O editor abre com uma bateria, uma chave, um resistor e uma lâmpada já desenhados. Altere esse circuito, escolha outro em **Começar de…** ou selecione **Em branco**.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no circuito ou selecione-o e clique em **Editar circuito…** no painel direito.

## Desenho

A coluna da esquerda tem os componentes. Escolha um (ou pressione a tecla dele) e arraste entre dois pontos na tela:

| Componente | Tecla | Valor |
|---|---|---|
| Fio | `W` | |
| Resistor | `R` | ohms |
| Capacitor | `C` | farads |
| Indutor | `L` | henries |
| Bateria | `B` | volts |
| Fonte CC | `E` | volts |
| Fonte CA | | volts |
| Fonte de corrente | `I` | ampères |
| Chave | `S` | |
| Diodo | `D` | |
| Lâmpada | `X` | ohms |
| Amperímetro | `A` | |
| Voltímetro | `M` | |
| Terra | `G` | |

- Os pontos se encaixam em uma grade de meio centímetro. Segure `Alt` para desenhar fora da grade.
- Um fio arrastado na diagonal faz um ângulo reto, começando na horizontal se for mais largo do que alto. Segure `Shift` para um fio reto inclinado, como em uma ponte.
- Clicar em um fio com um componente escolhido transforma esse fio no componente. Assim, você pode desenhar primeiro o circuito como um laço de fios e preencher os componentes depois.
- Clicar em um ponto vazio coloca um componente de 2 cm de comprimento.
- Um arraste que começa ou termina no meio de um fio divide o fio ali, criando uma junção.
- Com **Terra**, clique em um vértice ou em um fio para aterrá-lo ali. Todos os terras são o mesmo ponto.

Com **Selecionar** (`V`):

- Arraste um vértice ou um componente para movê-lo. Solte um vértice sobre outro para uni-los.
- `Delete` remove o que está selecionado. Um vértice que fique sem nada ligado a ele também é removido.
- `Ctrl+Z` e `Ctrl+Shift+Z` desfazem e refazem.

## Componentes e vértices

Selecione um componente para mudar o tipo dele, invertê-lo, trocar o lado do rótulo e do valor, dar a ele um rótulo, um valor, uma seta de corrente ou marcas de tensão, ou escolher o passo em que ele aparece.

- Uma bateria ou fonte vai do terminal negativo ao positivo, e um diodo vai do anodo ao catodo. **Inverter** troca o sentido.
- Os valores aceitam prefixos do SI: `4.7k`, `100n`, `2.2µ` (ou `2.2u`). Eles aparecem com a unidade, como 4,7 kΩ.
- Uma chave pode começar fechada e pode abrir ou fechar em um passo.

Selecione um vértice para dar a ele uma marca (um ponto, ou um círculo aberto para um terminal), aterrá-lo em qualquer direção ou dar a ele um rótulo. **Auto** coloca um ponto onde três ou mais conexões se encontram.

## Corrente e leituras

O Parallax resolve o circuito enquanto você desenha: a tensão em cada ponto e a corrente em cada componente, depois que tudo se estabiliza (o regime permanente CC).

- Pontos percorrem os fios e componentes no sentido convencional da corrente, mais rápido onde passa mais corrente.
- Uma lâmpada brilha conforme a potência que consome.
- Amperímetros e voltímetros mostram o que medem.
- Selecionar um componente mostra a corrente que passa por ele e a tensão sobre ele. Selecionar um vértice mostra a tensão nele.

Desative esses recursos com **Mostrar a corrente** e **Mostrar leituras dos medidores** no painel Circuito do editor ou no painel direito. Capacitores contam como abertos e indutores como fios, como ficam depois de estabilizados, e fontes CA contam como 0 V. Um diodo conduz com uma queda de 0,7 V ou não conduz.

O painel Circuito avisa sobre pontas soltas (uma ponta de fio ligada a nada) e sobre uma fonte em curto por um fio, uma chave fechada ou um amperímetro.

## Montagem durante a apresentação

Cada componente tem o passo em que aparece, e uma chave pode mudar de estado em um passo. Em cada passo, o Parallax resolve apenas o que já foi desenhado até ali, com cada chave no estado em que está naquele momento. Assim, um slide pode mostrar a corrente de um circuito aumentando à medida que ramos são adicionados, ou começando quando uma chave fecha.

- Cada passo pode ter uma legenda, exibida abaixo do circuito a partir daquele passo até a próxima legenda.
- **Primeiro passo no passo do slide** alinha os passos do circuito com os outros fragmentos do slide.
- **Esmaecer passos anteriores** escurece o que já foi desenhado. Fica desligado a menos que você o ative, já que a corrente também passa pelo que veio antes.
- **Pré-visualizar montagem** no editor percorre o circuito passo a passo como o slide fará.

A tela mostra o circuito como ele termina, com os pontos parados; eles se movem durante a apresentação. Um PDF impresso tem uma página para cada passo, com as leituras daquele passo.

## CircuiTikZ

**Copiar CircuiTikZ** (no editor e no painel direito) copia o circuito como código CircuiTikZ, com cada componente sendo um caminho entre seus dois pontos:

```latex
\usepackage[american]{circuitikz}
...
\begin{circuitikz}
  \draw (0, 0) to[battery1, l=$\mathcal{E}$, a=$9\,\mathrm{V}$] (0, 3);
  \draw (0, 3) to[closing switch, l=$S$] (2.5, 3);
  \draw (2.5, 3) to[R, l=$R$, a=$18\,\Omega$] (5, 3);
  ...
\end{circuitikz}
```

As fontes são escritas do terminal negativo para o positivo. O CircuiTikZ mudou entre versões o sentido em que desenha a polaridade de uma fonte, então verifique a sua (a opção `voltage dir`) se uma fonte sair invertida.

A exportação para PowerPoint desenha o circuito como imagem, como ele termina, com os rótulos em texto simples em vez de KaTeX.
