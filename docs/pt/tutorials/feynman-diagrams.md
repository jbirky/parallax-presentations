---
source: 10e9e11a6e0e
---

# Diagramas de Feynman

Desenhe diagramas de Feynman a partir de vértices e linhas de propagadores, construa-os uma linha por vez durante a apresentação e copie o mesmo diagrama para um artigo como código TikZ-Feynman.

## Como criar um

1. Abra **Diagramas** na barra de ferramentas e clique em **Diagrama de Feynman**.
2. O editor abre com e⁺e⁻ → μ⁺μ⁻ desenhado. Altere-o, escolha outro processo em **Começar de…** ou escolha **Em branco**.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar diagrama…** no painel direito.

## Desenho

A coluna da esquerda tem os estilos de linha. Escolha um (ou pressione a tecla dele) e arraste entre dois pontos na tela:

| Estilo | Tecla | Geralmente |
|---|---|---|
| Férmion | `F` | e, μ, q, t |
| Antiférmion | `A` | e⁺, antiquarks |
| Fóton | `P` | γ, Z, W |
| Bóson carregado | | W⁺, W⁻ |
| Glúon | `G` | g |
| Escalar | `S` | H, φ, π⁰ |
| Escalar carregado | | H⁺, π⁺, K⁺ |
| Fantasma | | fantasmas de Faddeev–Popov |
| Gráviton | | grávitons |
| Simples | | qualquer linha, ou uma linha de Majorana |
| Dupla | | quarks pesados, estados compostos |

- As novas extremidades se encaixam em uma grade de quartos de centímetro. Mantenha `Alt` pressionado para desenhar fora da grade.
- Terminar o arraste em um vértice liga a linha a ele.
- Arrastar a partir do meio de uma linha divide a linha nesse ponto. É assim que você liga um fóton a uma linha de elétron.
- Uma segunda linha entre os mesmos dois vértices se curva para longe da primeira, então um loop são dois arrastes.
- Clicar em uma linha com um estilo escolhido muda a linha para esse estilo.

Com **Selecionar** (`V`):

- Arraste um vértice para movê-lo. Solte-o sobre outro vértice para unir os dois.
- Arraste uma linha para movê-la junto com suas extremidades.
- Uma linha selecionada tem uma alça redonda no meio. Arraste-a para curvar a linha em um arco; ela se encaixa em reta e em semicírculo. Em um loop, a alça gira e redimensiona o loop.
- `Delete` remove o que está selecionado. `Ctrl+Z` e `Ctrl+Shift+Z` desfazem e refazem.

**Espelhar** inverte o diagrama da esquerda para a direita, o que inverte o tempo. **Girar** gira o diagrama um quarto de volta, de uma imagem de canal s para uma de canal t. **Ajustar** ajusta a visualização ao diagrama.

## Linhas e vértices

Selecione uma linha para mudar o estilo, invertê-la (o que inverte a seta), endireitá-la, dar a ela um rótulo e uma seta de momento, colori-la ou escolher a etapa em que ela aparece. Os rótulos são em TeX, como `e^-`, `\gamma` ou `\bar{\nu}_e`, e os chips abaixo de cada campo preenchem os mais comuns.

Selecione um vértice para dar a ele um estilo (um ponto, uma mancha para um loop ou vértice efetivo, um ponto com cruz para um contratermo, um ponto vazio ou um quadrado), um rótulo e a posição, ou para adicionar um loop que sai dele e volta a ele. **Auto** desenha um ponto onde três ou mais linhas se encontram e nada nos outros lugares.

Sem nada selecionado, o painel direito verifica o diagrama: ele circula qualquer vértice onde as setas de férmions não seguem adiante, com tantas setas entrando quanto saindo. Isso geralmente significa que uma linha está invertida. Um vértice efetivo pode ficar como está.

## Construção durante a apresentação

Cada linha tem a etapa em que aparece. As linhas **Desde o início** aparecem quando o slide abre; uma linha na etapa 1 é desenhada no primeiro toque em →, e assim por diante. Um vértice aparece com a primeira linha dele, a menos que você dê a ele uma etapa própria.

- **Numerar pelo tempo** dá às linhas etapas da esquerda para a direita.
- Cada etapa pode ter uma legenda, mostrada abaixo do diagrama a partir dessa etapa até a próxima legenda.
- **Primeira etapa na etapa do slide** alinha as etapas do diagrama com os outros fragmentos do slide. Com 2, a primeira etapa do diagrama acontece na segunda etapa do slide.
- **Esmaecer etapas anteriores** escurece o que já foi desenhado, para que as novas linhas se destaquem.
- **Pré-visualizar construção** no editor percorre as etapas do diagrama como o slide fará.

A tela sempre mostra o diagrama inteiro com a última legenda. Um PDF impresso tem uma página para cada etapa.

## TikZ-Feynman

**Copiar TikZ-Feynman** (no editor e no painel direito) copia o diagrama como código TikZ-Feynman, com cada vértice na sua posição, para que compile com pdfLaTeX e não precise do layout do LuaLaTeX:

```latex
\usepackage{tikz-feynman}
...
\begin{tikzpicture}
  \begin{feynman}
    \vertex (i1) at (0, 2) {\(e^-\)};
    \vertex[dot] (a) at (1.5, 1) {};
    ...
    \diagram* {
      (i1) -- [fermion] (a),
      (a) -- [photon, edge label=\(\gamma\), momentum'=\(q\)] (b),
      ...
    };
  \end{feynman}
\end{tikzpicture}
```

No Parallax, as linhas curvas são arcos de circunferência. O TikZ desenha `bend left` como uma curva próxima de um arco, mas não igual, então uma linha curva que não seja um semicírculo pode sair um pouco diferente no LaTeX.

A exportação para PowerPoint desenha o diagrama como imagem, com os rótulos como texto simples em vez de KaTeX.
