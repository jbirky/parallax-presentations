---
source: 35cf438487b9
---

# Construções geométricas

Monte uma construção com régua e compasso a partir de pontos, retas e círculos, cada um feito a partir dos anteriores. Arraste um ponto e tudo o que foi feito a partir dele acompanha, então um teorema continua valendo enquanto a figura se move. Durante a apresentação, a construção pode se desenhar uma linha por vez, cada uma com uma legenda, e quem assiste a uma apresentação compartilhada também pode arrastar os pontos. Cada construção pode ser copiada como tkz-euclide para LaTeX.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Geometria**.
2. O editor abre com a primeira proposição de Euclides: um triângulo equilátero sobre um segmento. Altere-a ou escolha outra em **Começar de…**: a mediatriz com compasso, a circunferência circunscrita, a circunferência inscrita, a reta de Euler, o teorema de Tales, o teorema do ângulo inscrito, as tangentes por um ponto ou uma figura em branco.
3. Clique em **Inserir**.

Para alterá-la depois, clique duas vezes na figura ou selecione-a e clique em **Editar geometria…** no painel da direita.

## Desenhar com as ferramentas

Escolha uma ferramenta à esquerda e clique na figura. Cada ferramenta recebe seus cliques em sequência, e a linha no topo diz onde clicar em seguida. O lugar do clique define o ponto:

- Sobre um ponto, ela usa esse ponto.
- Onde duas retas ou círculos se cruzam, ela cria o ponto de interseção.
- Sobre uma reta ou um círculo, ela cria um ponto que fica preso a ele.
- Em qualquer outro lugar, ela cria um ponto livre.

Enquanto uma ferramenta espera o último clique, uma prévia clara acompanha o ponteiro. **Esc** reinicia a ferramenta.

| Ferramenta | Clique |
|---|---|
| **Mover** | Arraste um ponto. Os pontos azuis são livres; os verdes deslizam pela reta ou pelo círculo em que estão. Arraste um espaço vazio para mover a vista e use a rolagem para aplicar zoom. |
| **Ponto** | Em qualquer lugar |
| **Interseção** | Duas retas ou círculos, o segundo perto da interseção desejada |
| **Ponto médio** | Dois pontos |
| **Segmento**, **Reta**, **Semirreta** | Dois pontos (primeiro a origem da semirreta) |
| **Perpendicular**, **Paralela** | Uma reta e, depois, o ponto por onde passa a nova reta |
| **Mediatriz** | Dois pontos |
| **Bissetriz**, **Ângulo** | Um ponto em um lado, o vértice e um ponto no outro lado |
| **Círculo** | O centro e, depois, um ponto por onde ele passa |
| **Círculo por 3 pontos** | Três pontos |
| **Polígono** | Os vértices e, depois, o primeiro de novo |
| **Distância** | Dois pontos |
| **Excluir** | Algo a excluir, junto com tudo o que foi feito a partir dele |

Os demais pontos são feitos a partir de pontos anteriores, então só se movem quando estes se movem. Os ângulos aparecem em graus, com uma marca quadrada no ângulo reto. **Desfazer**, **Refazer** (Ctrl+Z, Ctrl+Shift+Z) e **Ajustar**, que enquadra a figura, ficam no topo.

## A construção

A aba **Construção** lista todos os objetos em ordem, por extenso: "C é onde c e d se cruzam". Clique em um para selecioná-lo e defina a cor, o rótulo, se é **Auxiliar** (desenhado fino e tracejado, como os arcos do compasso) e se está **Oculto**. **Delete** ou **Backspace** exclui o objeto selecionado. Um objeto que não pode existir na figura como ela está, como uma tangente por um ponto dentro do círculo, aparece riscado e só é desenhado quando passa a existir.

## O script

A aba **Script** mostra a mesma construção como texto, um objeto por linha, com os nomes de comandos do GeoGebra em inglês. Edite e clique em **Aplicar**:

```
A = Point(-2, -1.5)
B = Point(2, -1.5)
s = Segment(A, B)
c = Circle(A, B) {construction}
d = Circle(B, A) {construction}
C = Intersect(c, d, 0)
t = Polygon(A, B, C)
α = Angle(B, A, C)
```

| Comando | Cria |
|---|---|
| `Point(x, y)` | Um ponto livre |
| `PointOn(c, t)` | Um ponto sobre uma reta ou um círculo: em um círculo, `t` é o ângulo em radianos; em uma reta, 0 é o primeiro ponto e 1 o segundo |
| `Intersect(a, b, n)` | Onde duas retas ou círculos se cruzam; `n` (0 ou 1) escolhe qual das duas interseções |
| `Midpoint(A, B)` | O ponto médio |
| `Segment(A, B)`, `Line(A, B)`, `Ray(A, B)` | Um segmento, uma reta, uma semirreta de A passando por B |
| `Circle(O, A)` | O círculo de centro O passando por A |
| `Circle(A, B, C)` | O círculo que passa por três pontos |
| `Perpendicular(P, l)`, `Parallel(P, l)` | A reta por P perpendicular ou paralela a `l`; `Perpendicular(P, A, B)` usa a reta AB |
| `PerpendicularBisector(A, B)` | A mediatriz |
| `AngleBisector(A, B, C)` | A bissetriz do ângulo em B |
| `Polygon(A, B, C, …)` | Um polígono preenchido |
| `Angle(A, B, C)` | O ângulo em B, em graus |
| `Distance(A, B)` | A distância, escrita ao lado do segmento |

Um nome começa com uma letra, incluindo letras gregas, seguida de letras, dígitos, `_` ou `'`. Nomes como `P1` e `M_a` aparecem como P₁ e Mₐ. Depois de uma linha, entre chaves:

- `{construction}` desenha o objeto como auxiliar.
- `{hidden}` não desenha o objeto, mas o que é feito a partir dele continua sendo desenhado.
- `{dashed}` deixa o objeto tracejado.
- `{color=red}`: red, blue, green, yellow ou purple, ajustadas às cores da figura, ou uma cor hexadecimal como `#e07000`.
- `{label=P'}` define o rótulo em TeX; `{label}` rotula uma reta ou um círculo com o próprio nome; `{label=none}` deixa um ponto sem rótulo.

Combine-os com vírgulas: `{construction, color=blue}`. Se uma linha não puder ser lida, o editor diz qual e por quê, e Aplicar só funciona depois que ela for corrigida.

## Montar etapa por etapa

Na aba **Etapas**, cada etapa mostra a construção até um de seus objetos, e o que é novo se desenha: as retas se traçam de ponta a ponta, os círculos giram como um compasso e os pontos e rótulos aparecem gradualmente.

- **Uma etapa por linha** cria uma etapa para cada objeto depois dos pontos com que a figura começa. Os modelos começam assim.
- **Mostrados antes da primeira** define quantos objetos aparecem quando o slide abre.
- O número de uma etapa é o último objeto que ela mostra; altere-o para mostrar vários objetos de uma vez.
- A **legenda** de uma etapa aparece abaixo da figura. Se ficar vazia, ela diz qual é o último objeto da etapa, como na aba Construção. Desative **Legendas abaixo da figura** para não mostrar nenhuma.
- **Uma última etapa que oculta os auxiliares** termina com a figura pronta, sem as linhas auxiliares.

Clique em **Pré-visualizar etapas** para percorrê-las como no slide apresentado (→ e ←). **Primeira etapa no passo do slide**, no painel da direita, posiciona as etapas entre as outras animações do slide.

A tela de edição sempre mostra a construção inteira. Em um PDF, cada etapa ganha uma página.

## Arrastar durante a apresentação

Em uma apresentação ao vivo ou compartilhada, qualquer pessoa pode arrastar os pontos azuis e verdes em todas as etapas, e a figura acompanha como no editor. Em uma tela sensível ao toque, um dedo sobre a figura arrasta um ponto em vez de passar o slide. Quando o slide é mostrado de novo, a figura volta a ficar como foi salva.

## Eixos, grade e cores

Na aba **Figura** ou no painel da direita:

- **Eixos** numera os eixos x e y.
- **Grade** desenha uma grade, e os pontos livres se encaixam nela, no editor e durante a apresentação.
- **Para slide escuro** e **Para slide claro** definem as cores. Uma figura nova combina com o slide em que está.

Redimensionar o elemento no slide nunca distorce a figura: a largura define a escala, e uma caixa mais alta mostra mais acima e abaixo.

## Copiar

- **Copiar tkz-euclide**, no painel da direita ou na aba Figura do editor, copia a figura como LaTeX para o pacote [tkz-euclide](https://ctan.org/pkg/tkz-euclide). A própria construção é mantida, então mover um ponto no LaTeX move o resto, e o recorte é a mesma vista do slide.
- **Script**, na aba Figura, copia o texto da construção.
- A exportação para **PowerPoint (.pptx)** coloca a figura no slide como imagem.
