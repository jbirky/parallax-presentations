---
source: 69df1763a63a
---

# Texto e tipografia

Esta página trata das ferramentas de texto: inserir e editar caixas de texto, formatação, ajuste do texto à caixa, estilos de texto para toda a apresentação, links, matemática em linha, texto em caminho e texto 3D.

## Inserir uma caixa de texto

1. Clique em **Caixa de texto** na barra de ferramentas (ou escolha **Inserir › Caixa de texto**).
2. Um elemento de texto aparece no slide. Clique duas vezes nele para começar a digitar.
3. Pressione `Escape` quando terminar de editar.

Você também pode clicar uma vez em uma caixa de texto para selecioná-la e depois pressionar `Enter` ou `F2`, ou simplesmente começar a digitar, para editá-la no final do texto.

## Formatar texto

Enquanto você edita uma caixa de texto, a barra de ferramentas mostra as ferramentas de formatação no lugar das ferramentas de inserção; elas voltam quando você pressiona `Escape`. Com o texto selecionado, use a barra de ferramentas para:

- **Negrito** / **Itálico** / **Sublinhado**
- **Família da fonte**: escolha entre mais de 30 fontes integradas (Barlow, Inter, Playfair Display, Computer Modern etc.)
- **Tamanho da fonte**: digite um tamanho personalizado ou escolha na lista
- **Cor do texto**: clique na amostra de cor para abrir o seletor
- **Alinhamento**: à esquerda, ao centro ou à direita
- **Listas**: numeradas ou com marcadores
- **Mais**: tachado, código em linha, blocos de código, citações, imagens no texto, peso da fonte e espaçamento entre linhas

::: tip
Você pode misturar fontes, tamanhos e cores na mesma caixa de texto selecionando palavras individuais e aplicando estilos diferentes.
:::

### Teclas de formatação

| Formato | Teclas |
|---|---|
| Negrito, itálico, sublinhado | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Tachado, realce | `Ctrl+Shift+S`, `Ctrl+Shift+H` |
| Título 1, 2, 3, texto normal | `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3`, `Ctrl+Alt+0` |
| Alinhar à esquerda, ao centro, à direita | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` |
| Lista com marcadores, lista numerada | `Ctrl+Shift+8`, `Ctrl+Shift+7` |
| Código em linha, bloco de código, citação | `Ctrl+E`, `Ctrl+Alt+C`, `Ctrl+Shift+B` |
| Link | `Ctrl+K` |

No Mac, use `⌘` no lugar de `Ctrl` e `⌥` no lugar de `Alt`. Em uma lista, `Tab` recua um item e `Shift+Tab` desfaz o recuo. Você pode mudar essas teclas: veja [Atalhos de teclado](../guide/keyboard-shortcuts.md#changing-shortcuts).

## Formatar uma caixa de texto inteira

Clique uma vez em uma caixa de texto para selecioná-la sem editá-la. A barra de ferramentas mostra então as ferramentas de formatação, e o que você escolher se aplica a todo o texto dela: fonte, tamanho, negrito, cor, alinhamento, listas e o resto. `Ctrl+B`, `Ctrl+I` e `Ctrl+U` fazem o mesmo em todas as caixas de texto selecionadas. Clique em uma área vazia do slide para voltar às ferramentas de inserção.

## Ajustar o texto à caixa

Na guia **Formato** do inspetor, em **Caixa**, você define o que acontece quando o texto é maior que a caixa:

- **Tamanho fixo**: a caixa e o texto mantêm o tamanho; o que não cabe é cortado.
- **Reduzir texto**: o texto diminui até caber, como no PowerPoint e no Google Slides. Os espaços reservados dos layouts começam assim.
- **Aumentar caixa**: a caixa fica mais alta para comportar o texto.

## Links

Selecione um texto e clique no ícone de **link** na barra de ferramentas, ou pressione `Ctrl+K`, para vinculá-lo a uma página web ou a outro slide. Links para páginas web abrem em uma nova aba durante a apresentação.

## Estilos de texto para toda a apresentação

Para mudar o texto de todos os slides de uma vez, abra **Tema** na barra de ferramentas (ou **Slide › Estilos de texto…**) e escolha a guia **Texto**. O slide ao lado mostra cada mudança à medida que você a faz.

- **Tamanhos**: Título 1 (cabeçalhos de seção), Título 2 (os títulos dos slides em todos os layouts), Título 3 e corpo do texto, em pixels no slide de 960 × 540. Os títulos mantêm o tamanho quando você muda o corpo do texto. A seta ao lado de um tamanho volta ao padrão.
- **Fontes**: a fonte do corpo do texto (a mesma configuração de **Configurações › Fonte**) e uma fonte própria para os títulos.
- **Peso dos títulos**: de Regular a Black.

O texto ao qual você deu um tamanho ou uma fonte própria pela barra de ferramentas os mantém. Os espaços reservados de título e de corpo continuam reduzindo o texto para caber nas caixas. Os estilos valem também para a apresentação ao vivo, os links compartilhados e as exportações em PDF. **Redefinir tamanhos e fonte dos títulos** volta aos padrões: corpo do texto de 42 px, com títulos de 105, 67 e 55 px.

## Matemática em linha

Você pode inserir expressões matemáticas em LaTeX diretamente no meio do texto. Para equações em bloco e diagramas TikZ, use um bloco LaTeX: veja [LaTeX e matemática](./using-latex.md).

1. Clique duas vezes em uma caixa de texto para entrar no modo de edição.
2. Digite uma expressão LaTeX entre cifrões: `$E = mc^2$`
3. Pressione `Space` depois do `$` de fechamento; a expressão é renderizada em linha.
4. Para editar a fórmula, clique na expressão renderizada. Um editor de matemática aparece no painel à direita.

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/inline-math.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Texto em um caminho

O texto em caminho permite colocar o texto ao longo de uma linha curva.

1. Abra **Inserir** na barra de ferramentas e, em **Texto**, clique em **Texto em caminho**.
2. Um elemento de texto em caminho aparece com um texto padrão sobre uma onda senoidal.
3. Clique duas vezes para editar o texto.
4. Na guia **Formato** do inspetor, ajuste o **tipo de caminho** (onda, arco, círculo) e a **amplitude**.

## Texto 3D

O texto 3D coloca o texto em um plano que você pode inclinar em 3D, em perspectiva, como uma placa voltada para o público. Ele pode ser plano ou extrudado: cópias do texto empilhadas atrás dele, cada uma um pouco mais para trás e um pouco mais escura. Ele continua sendo texto de verdade, em qualquer fonte da apresentação, em uma única cor sólida, e fica igual no editor, na apresentação e em PDFs. Ao apresentar, ele fica exatamente na inclinação que você deu.

1. Abra **Inserir** na barra de ferramentas e, em **Texto**, escolha **Texto 3D**. Ele começa plano e levemente inclinado.
2. Digite o texto em **Conteúdo do texto** no painel à direita. Pressione Enter para uma nova linha.
3. Para incliná-lo, clique duas vezes nele no slide. O contorno fica ciano e um rótulo mostra os ângulos. Arraste: para a esquerda e a direita ele gira, para cima e para baixo ele se inclina para trás ou na sua direção. Pressione Esc, ou clique em outro lugar, quando terminar. Fora desse modo, arrastar o move normalmente.
4. Ou defina o ângulo no painel: **Frente**, **Girar à esquerda**, **Girar à direita** e **Inclinar para trás** são pontos de partida, e os controles deslizantes **Giro** e **Inclinação** o ajustam com precisão. **Perspectiva**: valores menores parecem mais próximos e mais dramáticos.
5. Escolha **Plano** ou **Extrudado** em **Estilo**. O texto extrudado tem **Profundidade**, além de **Laterais** e **Sombreamento lateral** para a cor da extrusão, que aparece no lado para onde ele estiver virado.
6. Defina a fonte, o tamanho, o peso, o espaçamento e o alinhamento logo abaixo. Uma **Sombra projetada** acompanha as letras, não a caixa do elemento.

Use texto extrudado só em títulos e frases curtas. Cada pixel de profundidade (até 60) é mais uma cópia do texto, o que pesa rápido em parágrafos longos.

Em uma exportação para PowerPoint, o texto 3D vira texto comum, na vertical. O texto extrudado ganha uma sombra rígida na cor das laterais, apontando na direção da extrusão.
