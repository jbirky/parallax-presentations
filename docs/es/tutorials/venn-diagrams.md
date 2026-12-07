---
source: 0e24c3522496
---

# Diagramas de Venn

Escribe una expresión de conjuntos, como `A \cap (B \cup C)`, y se sombrean las regiones que nombra. O haz clic en las regiones y la expresión se escribe sola en su forma más simple. Construye el sombreado operación por operación mientras presentas, comprueba una identidad como la ley de De Morgan con ambos lados dibujados uno junto al otro, completa los conteos de un problema de enunciado y copia el diagrama a un artículo como TikZ.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Diagrama de Venn**.
2. El editor se abre con *A* ∩ (*B* ∪ *C*), construido en cuatro pasos. Escribe encima, elige otro diagrama en **Empezar desde…** o elige **En blanco**.
3. Haz clic en **Insertar**.

Para cambiarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama de Venn…** en el panel derecho.

## Escribir expresiones

Escribe en el cuadro **Sombrear** de arriba. Funcionan el TeX de un artículo, los símbolos del teclado de la izquierda y los caracteres normales del teclado:

| Operación | Se ve así | Escribe cualquiera de |
|---|---|---|
| Unión | *A* ∪ *B* | `\cup` `∪` `\|` `+` `or` |
| Intersección | *A* ∩ *B* | `\cap` `∩` `&` `and`, o `AB` juntas |
| Diferencia | *A* ∖ *B* | `\setminus` `∖` `-` `A\B` `minus` |
| Diferencia simétrica | *A* △ *B* | `\triangle` `\ominus` `\oplus` `Δ` `xor` |
| Complemento | *A*′, *A*ᶜ, *A̅* | `A'` `A^c` `A^\complement` `\overline{A}` `~A` `not A` |
| Universo | *U*, Ω, *S*, ξ | la etiqueta del universo, `U`, `\Omega`, `\xi` o `\mathcal{E}` |
| Conjunto vacío | ∅ | `\varnothing` `\emptyset` `∅` |

Primero se lee el complemento, luego la intersección y después la unión, la diferencia y la diferencia simétrica de izquierda a derecha. Cuando ese orden decidió algo, la línea debajo del cuadro indica cómo se leyó, con paréntesis: `A \cup B \setminus C` se lee como (*A* ∪ *B*) ∖ *C*.

Si la expresión no se puede leer, la línea debajo del cuadro dice por qué y marca dónde. El diagrama conserva su último sombreado hasta que la expresión vuelva a leerse.

En las expresiones, cada conjunto se nombra con una sola letra. Su etiqueta en el diagrama puede ser cualquier cosa, como `\text{French}`, en la pestaña **Estilo**.

## Conjuntos y disposiciones

La columna izquierda define cuántos conjuntos hay, de uno a cuatro, y su disposición. Dos conjuntos pueden superponerse, estar uno dentro del otro o separados, y tres pueden superponerse, estar en fila o anidados. Cuatro conjuntos se dibujan como elipses, porque cuatro círculos no pueden formar las 16 regiones.

Arrastra el contorno de un conjunto para moverlo y mantén presionado `Shift` para cambiar su tamaño. Una región para la que la disposición no tiene espacio no se dibuja, y el panel lo indica si la expresión la sombrea.

## Hacer clic en regiones

Haz clic en una región para sombrearla o quitarle el sombreado. La expresión se reescribe como la más simple que nombra lo sombreado, con la sintaxis en que la escribiste. **Deshacer** recupera lo que habías escrito.

La pestaña **Regiones** muestra cada región por número (de I a VIII para tres conjuntos, en el orden habitual de los libros de texto), por nombre, como *A* ∩ *B*′ ∩ *C*′, y en palabras, como *solo A*. Haz clic en una fila para sombrearla. **Etiquetar regiones** escribe los números o los nombres en el diagrama.

## Construirlo paso a paso

En la pestaña **Pasos**, **Construir paso a paso** escribe pasos a partir de la expresión. Para cada operación, de adentro hacia afuera, un paso raya sus dos lados en direcciones distintas y el siguiente rellena el resultado. Cada paso tiene un texto que explica qué significa la operación. **Un paso por lado** omite las operaciones.

Los pasos son capas que puedes editar. Cada capa es una expresión con un estilo (sólido, líneas en cuatro direcciones, puntos o contorno), un color, el paso en que aparece y el paso tras el que va. **Agregar una capa** agrega una al final, por ejemplo para resaltar el contorno de una región al terminar la construcción. Los textos pueden usar `$…$` para matemáticas.

## Comparar dos lados

Una expresión con `=`, `\neq`, `\subseteq` o `\supseteq` dibuja ambos lados uno junto al otro, con la relación entre ellos y un veredicto debajo: si se cumple y, si no, qué regiones marcan la diferencia. Haz clic en una región de cualquiera de los diagramas para cambiar ese lado.

Una disposición que omite una región la cuenta como vacía, así que con *A* dibujado dentro de *B*, *A* ∩ *B* = *A* se cumple, y el panel indica que se cumple por la disposición.

## Números en las regiones

En la pestaña **Números**, elige qué va en las regiones:

- **Conteos**: escribe datos, uno por línea, como `|U| = 40`, `|F \cap S| = 7` o `n(F) = 22`. El conteo de cada región se calcula a partir de ellos. Las regiones que los datos no determinan muestran un signo de interrogación. El total del conjunto sombreado aún puede determinarse: a partir de `|F| = 22`, `|S| = 18` y `|F \cap S| = 7`, se obtiene |*F* ∪ *S*| = 33 sin |*U*|.
- **Probabilidad**: lo mismo, con datos como `P(A) = 0.3`, `P(A \cap B) = 1/10` o `P(A | B) = 0.5`, y las regiones suman 1.
- **Elementos**: escribe los elementos de cada conjunto separados por comas (funcionan rangos como `1..12`), y cada elemento se escribe en su región.

El panel señala cualquier dato que no pueda leer o que contradiga los anteriores, y cualquier conteo que resulte negativo o no entero.

**Mostrar** presenta los números todos a la vez o de adentro hacia afuera, un paso por anillo: primero el centro, luego las regiones de dos conjuntos, luego las de uno y después el exterior, que es el orden en que se resuelven estos problemas.

## Presentar

Cada capa, número y texto aparece en su paso, con un fundido. **Atenuar pasos anteriores** atenúa lo que vino antes. **Vista previa de la construcción** recorre los pasos en el editor. **Primer paso en el paso de diapositiva** permite que los pasos del diagrama empiecen más tarde en la diapositiva.

El lienzo muestra el último paso. Un PDF tiene una página por cada paso. La exportación a PowerPoint incluye el diagrama como imagen, con el rayado dibujado como líneas.

## TikZ

**Copiar TikZ** (en el editor o en el panel derecho) copia el diagrama como TikZ simple. Cada conjunto es una macro de trayecto, como `\setA`, y cada parte sombreada es un scope de `\clip`. El exterior de un conjunto es el universo y el conjunto recortados juntos con la regla even-odd. El rayado necesita `\usetikzlibrary{patterns}`. Marca **Pasos de Beamer** en el editor para envolver cada paso en `\only<…>` para Beamer. **Copiar expresión** copia la expresión como TeX.
