---
source: b8f9eacce0b4
---

# Diagramas de corpo livre

Desenhe um corpo e as forças que atuam nele: um bloco sobre o chão ou sobre um plano inclinado, uma placa presa por duas cordas, uma bola caindo no ar. Deixe como incógnitas as forças que você não conhece, e o diagrama as calcula pela segunda lei de Newton, para que as setas saiam com o comprimento certo. Monte o diagrama força por força enquanto apresenta e copie-o para um artigo como TikZ.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Diagrama de corpo livre**.
2. O editor abre com um bloco em repouso sobre um plano inclinado. Altere-o, escolha outro diagrama em **Começar de…** ou escolha **Em branco**.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar diagrama de corpo livre…** no painel à direita.

## Adicionar forças

A coluna da esquerda tem os tipos de força. Clique em um deles, ou pressione a tecla correspondente, para adicioná-lo na direção habitual:

| Força | Tecla | Começa | Módulo |
|---|---|---|---|
| Peso | `W` | para baixo | *mg*, a partir da massa do corpo |
| Normal | `N` | para fora da superfície | calculado |
| Atrito | `F` | rampa acima, ou para trás ao longo do chão | calculado em repouso; μ vezes a força normal ao deslizar |
| Tração | `T` | ao longo da corda | dado |
| Aplicada | `A` | para a direita | dado |
| Arrasto | `D` | para cima | dado |
| Mola | `S` | para trás ao longo da superfície | dado |
| Outra | `O` | a 45° | dado |

Você também pode arrastar a partir do corpo para desenhar uma força aplicada em qualquer ângulo.

Arraste a seta de uma força para girá-la. Se o módulo for dado, o arraste também o define. Os ângulos se ajustam de 5° em 5°, e à horizontal, à vertical, ao longo da superfície e perpendicular a ela. Segure `Alt` para girar livremente. Selecione uma força para defini-la com precisão no painel à direita:

- **Rótulo**: em TeX, com botões para os nomes mais usados.
- **Módulo**: **Dado** em newtons, **Calculado**, **Pela massa** (peso) ou **μ × a força normal** (atrito).
- **Direção**: um ângulo a partir da horizontal ou da superfície. A força normal fica a 90° da superfície e o atrito fica ao longo dela, então ambas acompanham o plano inclinado quando você o inclina.
- **Mostrar componentes** ao longo dos eixos do diagrama, como setas tracejadas com rótulos próprios, como *mg* sen θ.
- **Marcar o ângulo** em relação à horizontal, à vertical, à superfície ou à normal.
- **Desenhar a corda**, para trações e puxões.
- **Cor** e a **etapa** em que aparece.

## O corpo, o entorno e o movimento

Sem nenhuma força selecionada, o painel à direita define:

- **Corpo**: uma caixa, uma bola ou um ponto, com rótulo e massa.
- **Entorno**: nenhum, um chão, um plano inclinado (com um controle deslizante para o ângulo), uma parede ou um teto. Um diagrama de corpo livre rigoroso mostra o corpo sozinho, por isso **Desenhar o entorno** pode ser desligado.
- **Movimento**:
  - **Em repouso ou constante**: as forças calculadas assumem os valores que equilibram as demais, de modo que Σ*F* = 0.
  - **Deslizando sobre a superfície**: a aceleração ao longo da superfície também é calculada.
  - **Livre**: nada é calculado, e *a* = Σ*F* / *m*.
- **Desenho**: se as forças partem do centro (o padrão na física introdutória) ou de onde atuam, os eixos (nivelados ou ao longo da superfície), a escala em newtons por centímetro de seta, os valores nos rótulos e a força resultante.

O topo do painel sempre mostra a soma das forças: cada módulo e de onde ele veio, Σ*F*, *a* e o que precisar de atenção.

## Calcular as incógnitas

Podem ser calculadas até duas forças, ou uma força e a aceleração ao deslizar. Por exemplo:

- Um bloco em repouso sobre um plano inclinado: a força normal e o atrito estático.
- Um bloco deslizando rampa abaixo com atrito cinético: a força normal e a aceleração.
- Uma placa presa por duas cordas: as duas trações.

Se um resultado der negativo, a seta é desenhada no sentido real, e o painel explica o que isso significa. Atrito negativo aponta para o outro lado. Uma força normal negativa significa que o corpo sairia da superfície, e uma tração negativa significa que a corda teria que empurrar. Mais de duas incógnitas, ou duas na mesma linha, não podem ser calculadas, e o painel avisa.

## Apresentar

Atribua etapas às forças para montar o diagrama enquanto fala. Cada força é desenhada a partir do ponto onde atua e, em seguida, o rótulo, os componentes e a marca de ângulo aparecem gradualmente. A força resultante pode ter uma etapa própria, geralmente a última. As etapas podem ter legendas, escritas na seção **Etapas** sem nenhuma força selecionada. **Esmaecer etapas anteriores** atenua o que veio antes. **Pré-visualizar construção** percorre as etapas no editor.

A força resultante é desenhada tracejada ao lado do diagrama, para não ficar sobreposta às forças que ela soma.

Um PDF tem uma página para cada etapa. A exportação para PowerPoint inclui o diagrama como imagem.

## TikZ

**Copiar TikZ** (no editor ou no painel à direita) copia o diagrama como TikZ simples. É necessário `\usetikzlibrary{arrows.meta, patterns}`. Cada força é uma seta em forma polar a partir do ponto onde atua, como `\draw[force] (0,0) -- ++(-90:3.27) node[below] {$mg$};`, então é fácil alterar o ângulo e o comprimento à mão.
