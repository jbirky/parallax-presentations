---
source: b7dcd62db6c5
---

# Gráficos de barras, de líneas, de cascada y circulares

Grafica algunos números sin salir de la diapositiva: escribe una pequeña tabla o pega las celdas de una hoja de cálculo, y Parallax la dibuja como barras, líneas, una cascada o un gráfico circular. Cada uno tiene su propia herramienta en **Gráficos** en la barra de herramientas, y todos usan el mismo tipo de tabla. Mientras presentas, un gráfico puede aparecer por partes: una categoría, un punto, una porción o una serie a la vez.

Para números a lo largo de un eje x (mediciones, las filas de un conjunto de datos, una función), usa mejor una [gráfica](./graphs.md).

## Gráficos de barras

1. Abre **Gráficos** en la barra de herramientas y haz clic en **Gráfico de barras**.
2. El editor se abre con un ejemplo: horas de telescopio por instrumento a lo largo de cuatro semestres. Edita la tabla de la izquierda o elige otra en **Empezar desde…**: columnas agrupadas de una encuesta, las respuestas de una encuesta como barras al 100 % o una sola serie como columnas.
3. Haz clic en **Insertar**.

El gráfico se vuelve a dibujar mientras escribes. Si la tabla no se puede leer, el cuadro de abajo explica por qué. Para cambiarlo después, haz doble clic en el gráfico o selecciónalo y haz clic en **Editar gráfico de barras…** en el panel derecho.

### La tabla

La primera fila es el encabezado: un nombre para las categorías y luego un nombre para cada serie. Cada fila siguiente es una categoría: su nombre y luego sus valores.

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

- Separa las celdas con comas o con tabulaciones (las celdas copiadas de una hoja de cálculo vienen con tabulaciones). Pon entre comillas un nombre que tenga una coma.
- Los números se pueden escribir como los escribirías normalmente: `$1,200`, `45%`, `−3`. Una celda vacía vale 0.
- Una columna llamada **Note**, o cualquier columna de palabras, es una línea de texto bajo el total de cada categoría, en el color de acento.

Las líneas sobre el encabezado configuran lo demás:

| Línea | Qué hace |
| --- | --- |
| `title Text` | Un título sobre el gráfico. |
| `format $0.00` | Cómo se muestran los números: qué va antes del número, cuántos decimales y qué va después (`0%`, `0.0 kg`, `$#,##0` con separador de miles). Sin esta línea, los valores muestran tantos decimales como tenga la tabla, hasta dos. |
| `colors #2B5CFF, #EE2B2B` | Los colores de las series, en orden. Los demás salen de la paleta del gráfico. |
| `max 1` | Dónde termina el eje de valores, como mínimo, para que varios gráficos puedan compartir escala. |

### Su aspecto

En el panel derecho:

- **Colores**: para una diapositiva oscura o una clara.
- **Barras**: **Horizontales** (una fila cada una, con los nombres a la izquierda, como en el ejemplo de arriba) o **Verticales** (columnas). Con varias series, **Apiladas** las pone una tras otra, **Lado a lado** da a cada una su propia barra y **100%** hace que todas las barras tengan el mismo largo y muestra sus partes como proporciones de ella (con cada proporción escrita dentro de su parte cuando cabe).
- **Totales en los extremos, con las notas**: el total de cada pila y su nota (lado a lado: el valor de cada barra).
- **Una leyenda de las series**, arriba.

Los valores negativos van en sentido contrario desde el cero.

## Gráficos de líneas

1. Abre **Gráficos** en la barra de herramientas y haz clic en **Gráfico de líneas**.
2. El editor se abre con artículos por año en tres áreas, cada línea con su etiqueta al final. **Empezar desde…** también tiene una sola línea sombreada con un valor en cada punto.
3. Haz clic en **Insertar**.

La tabla es la de un gráfico de barras: las categorías (años, meses, condiciones) en la primera columna y una columna para cada línea. Las categorías se distribuyen de forma uniforme en el orden de la tabla. Deja una celda vacía para un hueco en esa línea. El eje de valores empieza en cero, salvo que todos los valores estén bastante por encima.

En el panel derecho, **Líneas** muestra el último valor de cada línea al final (con el nombre de la línea, cuando hay varias), el valor de cada punto o ninguno. **Sombrear bajo las líneas** rellena debajo de cada una. **Una leyenda de las líneas** pone sus nombres arriba en su lugar.

## Gráficos de cascada

1. Abre **Gráficos** en la barra de herramientas y haz clic en **Gráfico de cascada**.
2. El editor se abre con el gasto del primer año de una subvención. **Empezar desde…** también tiene un conteo de un año al siguiente, como barras horizontales.
3. Haz clic en **Insertar**.

La primera fila es el punto de partida, dibujado como un total desde cero. Cada fila siguiente es un cambio: lo positivo sube y lo negativo baja, y cada barra empieza donde terminó la anterior, con una línea punteada que las une. Escribe `=` como valor de una fila para un total parcial.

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

Los aumentos son verdes, las disminuciones rojas y los totales azules; una línea `colors` los define en ese orden. En el panel derecho, elige barras **Verticales** (columnas, la opción predeterminada) u **Horizontales**, el cambio o total de cada barra escrito junto a ella (con las notas) y una leyenda de los colores.

## Gráficos circulares

1. Abre **Gráficos** en la barra de herramientas y haz clic en **Gráfico circular**.
2. El editor se abre con el presupuesto de una subvención. Edita la tabla o elige **Dona, con un total** en **Empezar desde…**.
3. Haz clic en **Insertar**.

La tabla es igual a la de un gráfico de barras, con una fila por porción:

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

Un gráfico circular dibuja la primera columna de números; los valores de cero o menos se omiten. Las porciones empiezan arriba y van en el sentido de las agujas del reloj, en el orden de la tabla.

En el panel derecho, **Porciones** muestra el porcentaje o el valor de cada porción dentro de ella (cuando la porción es lo bastante ancha), o nada. **Una dona** recorta el centro y escribe ahí el total. **Una leyenda** enumera las porciones junto al gráfico, con el valor y la proporción de cada una.

## Pasos

En **Pasos**, elige cómo aparece el gráfico mientras presentas:

- **Por categoría** (un gráfico de barras): las barras de cada categoría crecen con un clic, junto con su total.
- **Por serie** (un gráfico de barras con varias series): las barras de cada serie crecen con un clic, junto con su entrada en la leyenda. Los totales aparecen con la última.
- **Punto por punto** (un gráfico de líneas): las líneas se dibujan hasta la siguiente categoría con cada clic. **Por línea** dibuja una línea completa con cada clic.
- **Por barra** (una cascada): cada barra crece con un clic, junto con su etiqueta.
- **Por porción** (un gráfico circular): cada porción se abre con un clic, junto con su línea en la leyenda.

**Atenuar los pasos anteriores** oscurece lo que vino antes. **Vista previa de la secuencia**, arriba, la recorre como lo hará la diapositiva al presentar. Selecciona el gráfico para definir, en el panel derecho, en qué paso de la diapositiva aparece su primer paso.

## Copiar

**Copiar** en el editor te da la tabla como CSV, para una hoja de cálculo, o el gráfico como imagen SVG. En un PDF o un archivo de PowerPoint, el gráfico es una imagen, tal como se ve en el paso de cada página.
