---
source: 0d7a159a7490
---

# Ecuaciones interactivas

Explica una ecuación parte por parte. Marca partes de ella como términos, dale a cada uno un color, una etiqueta y una explicación breve, y al presentar, cada vez que presiones → se colorea el término siguiente, se atenúan los demás y aparece su etiqueta. Quienes lean una presentación compartida pueden señalar un término para ver qué significa.

## Crear una

1. Abre **Insertar** en la barra de herramientas y, en **Matemáticas y código**, haz clic en **Ecuación interactiva**.
2. Escribe el LaTeX de la ecuación en **Ecuación**, a la izquierda. La paleta de símbolos que está debajo inserta símbolos en la posición del cursor. El lado derecho dibuja la ecuación tal como se verá en la diapositiva.
3. Marca sus términos (ver más abajo) y haz clic en **Insertar**.

Para cambiarla más adelante, haz doble clic en la ecuación, o selecciónala y haz clic en **Editar ecuación…** en el panel derecho.

## Marcar términos

En el modo **Seleccionar términos**, haz clic en una parte de la ecuación dibujada para seleccionarla:

- Haz clic en un símbolo para seleccionarlo. Vuelve a hacer clic para seleccionar más a su alrededor: el numerador en el que está, luego la fracción completa, y así sucesivamente.
- Arrastra de un símbolo a otro para seleccionar todo lo que hay entre ellos.
- Haz `Shift`-clic para ampliar la selección.
- Al seleccionar texto en el cuadro **Ecuación** se selecciona la misma parte del dibujo.

Cuando la parte que quieres esté resaltada con un contorno, haz clic en **Crear término** o presiona `Enter`. El término aparece en la lista **Términos**, donde le asignas:

- un **color**: haz clic en el punto para abrir la paleta, o en **+** para elegir cualquier color
- una **etiqueta**, como *Verosimilitud*
- una **explicación**, una línea breve que se muestra junto con la etiqueta

El orden de la lista es el orden en que se recorren los términos; las flechas mueven un término hacia adelante o hacia atrás. La papelera quita un término, pero conserva su expresión matemática.

En el LaTeX, un término se escribe `\term{name}{…}`, así que también puedes escribir los términos tú mismo:

```latex
\term{t1}{p(\theta \mid D)} = \frac{\term{t2}{p(D \mid \theta)}\,\term{t3}{p(\theta)}}{\term{t4}{p(D)}}
```

El mismo nombre puede usarse en más de un lugar, y esos lugares se colorean juntos. Un término también puede contener otros términos.

## Etiquetas

Elige cómo se etiquetan los términos en **Etiquetas**:

| Estilo | Qué muestra |
|-------|---------------|
| Marcador (predeterminado) | Un recuadro tintado alrededor del término, con una línea hacia una tarjeta con su etiqueta y explicación |
| Llave | Una llave debajo del término (encima, si es un numerador) con su etiqueta y explicación |
| Oración | Una oración debajo de la ecuación cuyas frases tienen los colores de los términos que describen |

Para **Oración**, escribe la oración, selecciona algunas palabras y haz clic en el término que describen, en **Vincular las palabras seleccionadas a**. Una frase vinculada se escribe `[words](name)`.

Un término de la mitad superior de la ecuación, como un numerador, se etiqueta encima, y el resto, debajo. Cuando todos los términos se etiquetan a la vez, las etiquetas que se superpondrían se desplazan a un lado o a otra fila. Las etiquetas pueden sobresalir del cuadro del elemento, así que deja espacio a su alrededor en la diapositiva; la línea discontinua en la vista previa del editor es el borde del cuadro, y **Cuadro**, en **Tamaño**, lo ajusta.

## Presentar

En **Al presentar**, elige cómo se muestran los términos:

- **Colorear un término por paso**: cada vez que presionas → (o el botón de un control remoto) se colorea el término siguiente y aparece su etiqueta. ← retrocede un paso.
- **Colorear un término al pasar el puntero sobre él**: todos los términos están coloreados, y al señalar uno (o tocarlo) aparece su etiqueta.
- **Ambos**: pasos para tu charla y señalar para quien lea la presentación después.

Los pasos se cuentan junto con los fragmentos de la diapositiva. **Primer término en el paso** define en qué paso se colorea el primer término: ponlo en 2 si un fragmento debe aparecer antes. **Terminar con un paso que colorea todos los términos** agrega un último paso que los etiqueta todos, y **Mantener los términos anteriores ligeramente coloreados** deja tintados los términos que ya recorriste.

Haz clic en **Vista previa** en el editor para ver cómo se verá cada paso.

En el lienzo, la ecuación muestra todos los términos etiquetados, para que veas cuánto espacio necesitan las etiquetas. En un PDF, cada paso ocupa su propia página, igual que los fragmentos.
