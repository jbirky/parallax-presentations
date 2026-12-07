---
source: 69df1763a63a
---

# Texto y tipografía

Esta página trata sobre las herramientas de texto: insertar y editar cuadros de texto, dar formato, ajustar el texto a su cuadro, estilos de texto para toda la presentación, enlaces, matemáticas en línea, texto en trayecto y texto 3D.

## Insertar un cuadro de texto

1. Haz clic en **Cuadro de texto** en la barra de herramientas (o elige **Insertar › Cuadro de texto**).
2. Aparece un elemento de texto en la diapositiva. Haz doble clic en él para empezar a escribir.
3. Presiona `Escape` cuando termines de editar.

También puedes hacer clic una vez en un cuadro de texto para seleccionarlo y luego presionar `Enter` o `F2`, o simplemente empezar a escribir, para editarlo al final de su texto.

## Dar formato al texto

Mientras editas un cuadro de texto, la barra de herramientas muestra sus herramientas de formato en lugar de las de inserción; estas vuelven cuando presionas `Escape`. Con texto seleccionado, usa la barra de herramientas para:

- **Negrita** / **Cursiva** / **Subrayado**
- **Fuente**: elige entre más de 30 fuentes integradas (Barlow, Inter, Playfair Display, Computer Modern, etc.)
- **Tamaño de fuente**: escribe un tamaño personalizado o elige uno de la lista
- **Color del texto**: haz clic en la muestra de color para abrir el selector
- **Alineación**: izquierda, centro o derecha
- **Listas**: numeradas o con viñetas
- **Más**: tachado, código en línea, bloques de código, citas, imágenes en el texto, grosor de fuente e interlineado

::: tip
Puedes combinar fuentes, tamaños y colores dentro del mismo cuadro de texto seleccionando palabras sueltas y aplicándoles estilos distintos.
:::

### Teclas para dar formato

| Formato | Teclas |
|---|---|
| Negrita, cursiva, subrayado | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Tachado, resaltar | `Ctrl+Shift+S`, `Ctrl+Shift+H` |
| Encabezado 1, 2, 3, texto normal | `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3`, `Ctrl+Alt+0` |
| Alinear a la izquierda, al centro, a la derecha | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` |
| Lista con viñetas, lista numerada | `Ctrl+Shift+8`, `Ctrl+Shift+7` |
| Código en línea, bloque de código, cita | `Ctrl+E`, `Ctrl+Alt+C`, `Ctrl+Shift+B` |
| Enlace | `Ctrl+K` |

En una Mac, usa `⌘` en lugar de `Ctrl` y `⌥` en lugar de `Alt`. En una lista, `Tab` anida un elemento y `Shift+Tab` lo desanida. Puedes cambiar estas teclas: consulta [Atajos de teclado](../guide/keyboard-shortcuts.md#changing-shortcuts).

## Dar formato a todo un cuadro de texto

Haz clic una vez en un cuadro de texto para seleccionarlo sin editarlo. La barra de herramientas muestra entonces las herramientas de formato, y lo que elijas se aplica a todo su texto: fuente, tamaño, negrita, color, alineación, listas y lo demás. `Ctrl+B`, `Ctrl+I` y `Ctrl+U` hacen lo mismo con todos los cuadros de texto seleccionados. Haz clic en una parte vacía de la diapositiva para recuperar las herramientas de inserción.

## Ajustar el texto a su cuadro

En la pestaña **Formato** del inspector, en **Cuadro**, defines qué pasa cuando el texto es más largo que el cuadro:

- **Tamaño fijo**: el cuadro y el texto conservan su tamaño; lo que no cabe se corta.
- **Reducir texto**: el texto se hace más pequeño hasta que cabe, como en PowerPoint y Google Slides. Los marcadores de posición de los diseños empiezan así.
- **Agrandar cuadro**: el cuadro crece en altura para que quepa el texto.

## Enlaces

Selecciona texto y haz clic en el ícono de **enlace** de la barra de herramientas, o presiona `Ctrl+K`, para enlazarlo a una página web o a otra diapositiva. Los enlaces a páginas web se abren en una pestaña nueva cuando presentas.

## Estilos de texto para toda la presentación

Para cambiar el texto de todas las diapositivas a la vez, abre **Tema** en la barra de herramientas (o **Diapositiva › Estilos de texto…**) y elige la pestaña **Texto**. La diapositiva de al lado muestra cada cambio a medida que lo haces.

- **Tamaños**: Encabezado 1 (encabezados de sección), Encabezado 2 (los títulos de diapositiva en todos los diseños), Encabezado 3 y texto del cuerpo, en píxeles sobre la diapositiva de 960 × 540. Los encabezados conservan su tamaño cuando cambias el texto del cuerpo. La flecha junto a un tamaño lo devuelve al valor predeterminado.
- **Fuentes**: la fuente del texto del cuerpo (el mismo ajuste que **Configuración › Fuente**) y una fuente propia para los encabezados.
- **Grosor de los encabezados**: de Regular a Black.

El texto al que le diste un tamaño o una fuente propios en la barra de herramientas los conserva. Los marcadores de posición de título y de cuerpo siguen reduciendo su texto para que quepa en sus cuadros. Los estilos se mantienen en la presentación en vivo, en los enlaces compartidos y en las exportaciones a PDF. **Restablecer tamaños y fuente de encabezados** vuelve a los valores predeterminados: texto del cuerpo de 42 px y encabezados de 105, 67 y 55 px.

## Matemáticas en línea

Puedes insertar expresiones matemáticas en LaTeX directamente dentro del texto. Para ecuaciones en bloque y diagramas TikZ, usa un bloque LaTeX: consulta [LaTeX y matemáticas](./using-latex.md).

1. Haz doble clic en un cuadro de texto para entrar en modo de edición.
2. Escribe una expresión LaTeX entre signos de dólar: `$E = mc^2$`
3. Presiona `Space` después del `$` de cierre: la expresión se muestra en línea.
4. Para editar la fórmula, haz clic en la expresión mostrada. Aparece un editor de matemáticas en el panel derecho.

### Ejemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/inline-math.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Texto en un trayecto

El texto en trayecto te permite colocar texto a lo largo de una línea curva.

1. Abre **Insertar** en la barra de herramientas y, en **Texto**, haz clic en **Texto en trayecto**.
2. Aparece un elemento de texto en trayecto con texto predeterminado sobre una onda sinusoidal.
3. Haz doble clic para editar el texto.
4. En la pestaña **Formato** del inspector, ajusta el **tipo de trayecto** (onda, arco, círculo) y la **amplitud**.

## Texto 3D

El texto 3D coloca el texto sobre un plano que puedes inclinar en 3D, en
perspectiva, como un cartel girado hacia el público. Puede ser plano o
extruido: copias del texto apiladas detrás, cada una un poco más atrás y un
poco más oscura. Sigue siendo texto real, en cualquier fuente de la
presentación y en un solo color, y se ve igual en el editor, al presentar y
en los PDF. Al presentar, se queda exactamente como lo inclinaste.

1. Abre **Insertar** en la barra de herramientas y, en **Texto**, elige **Texto 3D**. Empieza plano y
   ligeramente inclinado.
2. Escribe el texto en **Contenido del texto** en el panel derecho. Presiona Enter para
   una línea nueva.
3. Para inclinarlo, haz doble clic en él en la diapositiva. Su contorno se vuelve cian y una
   etiqueta muestra sus ángulos. Arrástralo: a la izquierda y a la derecha lo giras; hacia arriba y hacia abajo
   lo inclinas hacia atrás o hacia ti. Presiona Esc, o haz clic en otro lugar, cuando
   termines. Fuera de este modo, al arrastrarlo se mueve como siempre.
4. O define el ángulo en el panel: **De frente**, **Girar a la izquierda**, **Girar a la derecha**
   e **Inclinar hacia atrás** son puntos de partida, y los controles deslizantes **Giro** e **Inclinación**
   lo ajustan con precisión. **Perspectiva**: los valores más bajos se ven más cerca y
   más dramáticos.
5. Elige **Plano** o **Extruido** en **Estilo**. El texto extruido tiene
   **Profundidad**, además de **Lados** y **Sombreado lateral** para el color de su
   extrusión, que se ve del lado hacia el que esté girado.
6. Debajo de eso, define la fuente, el tamaño, el grosor, el espaciado y la alineación. Una
   **Sombra paralela** sigue la forma de las letras, no el cuadro del elemento.

Usa el texto extruido solo en titulares y frases cortas. Cada píxel de profundidad (hasta
60) es otra copia del texto, lo que se acumula rápido en párrafos
largos.

Al exportar a PowerPoint, el texto 3D se convierte en texto normal sin inclinación. El texto
extruido recibe una sombra nítida del color de los lados, orientada en la dirección de la
extrusión.
