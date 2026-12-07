---
source: b8f9eacce0b4
---

# Diagramas de cuerpo libre

Dibuja un cuerpo y las fuerzas que actúan sobre él: un bloque sobre el piso o un plano inclinado, un letrero colgado de dos cuerdas, una pelota que cae por el aire. Deja como incógnitas las fuerzas que no conoces y el diagrama las calcula con la segunda ley de Newton, así que las flechas salen del largo correcto. Construye el diagrama fuerza por fuerza mientras presentas y cópialo a un artículo como TikZ.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Diagrama de cuerpo libre**.
2. El editor se abre con un bloque en reposo sobre un plano inclinado. Modifícalo, elige otro diagrama en **Empezar desde…** o elige **En blanco**.
3. Haz clic en **Insertar**.

Para modificarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama de cuerpo libre…** en el panel derecho.

## Agregar fuerzas

La columna izquierda tiene los tipos de fuerza. Haz clic en uno, o presiona su tecla, para agregarlo en su dirección habitual:

| Fuerza | Tecla | Empieza | Su magnitud |
|---|---|---|---|
| Peso | `W` | hacia abajo | *mg*, a partir de la masa del cuerpo |
| Normal | `N` | hacia afuera de la superficie | calculada |
| Fricción | `F` | hacia arriba de la pendiente, o hacia atrás sobre el piso | calculada en reposo, μ por la fuerza normal al deslizarse |
| Tensión | `T` | a lo largo de su cuerda | dada |
| Aplicada | `A` | hacia la derecha | dada |
| Arrastre | `D` | hacia arriba | dada |
| Resorte | `S` | hacia atrás sobre la superficie | dada |
| Otra | `O` | a 45° | dada |

También puedes arrastrar desde el cuerpo para dibujar una fuerza aplicada en cualquier ángulo.

Arrastra la flecha de una fuerza para girarla. Si su magnitud es dada, el arrastre también la ajusta. Los ángulos se ajustan cada 5° y a la horizontal, la vertical, la dirección de la superficie y su perpendicular. Mantén presionada `Alt` para girarla libremente. Selecciona una fuerza para ajustarla con precisión en el panel derecho:

- **Etiqueta**: TeX, con botones para los nombres habituales.
- **Magnitud**: **Dada** en newtons, **Calculada**, **A partir de la masa** (peso) o **μ × la fuerza normal** (fricción).
- **Dirección**: un ángulo respecto a la horizontal o a la superficie. La fuerza normal está a 90° de la superficie y la fricción va a lo largo de ella, así que ambas siguen al plano inclinado cuando lo inclinas.
- **Mostrar sus componentes** según los ejes del diagrama, como flechas punteadas con sus propias etiquetas, como *mg* sen θ.
- **Marcar su ángulo** respecto a la horizontal, la vertical, la superficie o la normal.
- **Dibujar su cuerda**, para tensiones y tirones.
- **Color** y el **paso** en que aparece.

## El cuerpo, su entorno y su movimiento

Sin ninguna fuerza seleccionada, el panel derecho permite ajustar:

- **Cuerpo**: una caja, una pelota o un punto, con una etiqueta y una masa.
- **Entorno**: ninguno, un piso, un plano inclinado (con un control deslizante para su ángulo), una pared o un techo. Un diagrama de cuerpo libre estricto muestra solo el cuerpo, por eso **Dibujar el entorno** se puede desactivar.
- **Movimiento**:
  - **En reposo o constante**: las fuerzas calculadas toman los valores que equilibran las demás, así que Σ*F* = 0.
  - **Deslizándose sobre la superficie**: también se calcula la aceleración a lo largo de la superficie.
  - **Libre**: no se calcula nada y *a* = Σ*F* / *m*.
- **Dibujo**: si las fuerzas parten del centro (lo habitual en física introductoria) o de donde actúan, los ejes (horizontales o a lo largo de la superficie), la escala en newtons por centímetro de flecha, los valores en las etiquetas y la fuerza neta.

La parte superior del panel siempre muestra la suma de las fuerzas: cada magnitud y de dónde sale, Σ*F*, *a* y todo lo que requiera atención.

## Calcular las incógnitas

Se pueden calcular hasta dos fuerzas, o una fuerza y la aceleración cuando el cuerpo se desliza. Por ejemplo:

- Un bloque en reposo sobre un plano inclinado: la fuerza normal y la fricción estática.
- Un bloque que se desliza hacia abajo con fricción cinética: la fuerza normal y cuánto acelera.
- Un letrero colgado de dos cuerdas: ambas tensiones.

Si un resultado sale negativo, la flecha se dibuja en la dirección en que realmente apunta y el panel explica qué significa. Una fricción negativa apunta en sentido contrario. Una fuerza normal negativa significa que el cuerpo se separaría de la superficie, y una tensión negativa significa que una cuerda tendría que empujar. Más de dos incógnitas, o dos sobre una misma línea, no se pueden calcular, y el panel lo indica.

## Presentar

Asigna pasos a las fuerzas para construir el diagrama mientras hablas. Cada fuerza se dibuja desde donde actúa y luego aparecen su etiqueta, sus componentes y la marca de su ángulo. La fuerza neta puede tener su propio paso, normalmente el último. Los pasos pueden tener leyendas, que se escriben en la sección **Pasos** sin ninguna fuerza seleccionada. **Atenuar pasos anteriores** desvanece lo que vino antes. **Vista previa de la secuencia** recorre los pasos en el editor.

La fuerza neta se dibuja punteada al lado del diagrama, para que no quede encima de las fuerzas que suma.

Un PDF tiene una página por cada paso. La exportación a PowerPoint incluye el diagrama como imagen.

## TikZ

**Copiar TikZ** (en el editor o en el panel derecho) copia el diagrama como TikZ simple. Requiere `\usetikzlibrary{arrows.meta, patterns}`. Cada fuerza es una flecha en forma polar desde donde actúa, como `\draw[force] (0,0) -- ++(-90:3.27) node[below] {$mg$};`, así que es fácil cambiar a mano su ángulo y su largo.
