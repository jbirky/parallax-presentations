---
source: 35cf438487b9
---

# Construcciones geométricas

Crea una construcción con regla y compás a partir de puntos, rectas y circunferencias, cada uno hecho a partir de los anteriores. Arrastra un punto y todo lo que depende de él lo sigue, así que un teorema se cumple mientras la figura se mueve. Al presentar, la construcción puede dibujarse sola, una línea a la vez, cada una con una leyenda, y cualquiera que vea una presentación compartida también puede arrastrar los puntos. Cada construcción se copia como tkz-euclide para LaTeX.

## Crear una

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Geometría**.
2. El editor se abre con la primera proposición de Euclides: un triángulo equilátero sobre un segmento. Modifícala o elige otra en **Empezar desde…**: la mediatriz con compás, la circunferencia circunscrita, la circunferencia inscrita, la recta de Euler, el teorema de Tales, el teorema del ángulo inscrito, las tangentes desde un punto o una figura en blanco.
3. Haz clic en **Insertar**.

Para modificarla después, haz doble clic en la figura o selecciónala y haz clic en **Editar geometría…** en el panel derecho.

## Dibujar con las herramientas

Elige una herramienta a la izquierda y haz clic en la figura. Cada herramienta recibe sus clics por turno, y la línea de arriba indica dónde hacer clic a continuación. El lugar donde haces clic decide el punto:

- Sobre un punto, usa ese punto.
- Donde se cruzan dos rectas o circunferencias, crea su intersección.
- Sobre una recta o circunferencia, crea un punto que permanece en ella.
- En cualquier otro lugar, crea un punto libre.

Mientras una herramienta espera su último clic, una vista previa tenue sigue al puntero. **Esc** reinicia la herramienta.

| Herramienta | Clic |
|---|---|
| **Mover** | Arrastra un punto. Los puntos azules son libres; los verdes se deslizan por la recta o circunferencia en la que están. Arrastra un espacio vacío para desplazar la vista y usa la rueda para hacer zoom. |
| **Punto** | En cualquier lugar |
| **Intersección** | Dos rectas o circunferencias, la segunda cerca del cruce que quieres |
| **Punto medio** | Dos puntos |
| **Segmento**, **Recta**, **Semirrecta** | Dos puntos (primero el origen de la semirrecta) |
| **Perpendicular**, **Paralela** | Una recta y luego el punto por el que pasa la nueva recta |
| **Mediatriz** | Dos puntos |
| **Bisectriz**, **Ángulo** | Un punto en un lado, el vértice y un punto en el otro lado |
| **Circunferencia** | Su centro y luego un punto por el que pasa |
| **Circunferencia por 3 puntos** | Tres puntos |
| **Polígono** | Sus vértices y luego el primero otra vez |
| **Distancia** | Dos puntos |
| **Eliminar** | Algo que eliminar, junto con todo lo que se hizo a partir de ello |

Los demás puntos se crean a partir de puntos anteriores, así que solo se mueven cuando estos se mueven. Los ángulos se muestran en grados, con una marca cuadrada en los ángulos rectos. **Deshacer**, **Rehacer** (Ctrl+Z, Ctrl+Shift+Z) y **Ajustar**, que encuadra la figura, están arriba.

## La construcción

La pestaña **Construcción** enumera todos los objetos en orden, en palabras: "C es donde se cruzan c y d". Haz clic en uno para seleccionarlo y luego define su color, su etiqueta, si es **Auxiliar** (se dibuja delgado y discontinuo, como los arcos de compás) y si está **Oculto**. **Delete** o **Backspace** elimina el objeto seleccionado. Un objeto que no puede existir tal como está la figura, como una tangente desde un punto dentro de su circunferencia, aparece tachado y no se dibuja hasta que sea posible.

## El script

La pestaña **Script** muestra la misma construcción como texto, un objeto por línea, con los nombres de comandos de GeoGebra en inglés. Edítalo y haz clic en **Aplicar**:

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

| Comando | Crea |
|---|---|
| `Point(x, y)` | Un punto libre |
| `PointOn(c, t)` | Un punto sobre una recta o circunferencia: en una circunferencia, `t` es su ángulo en radianes; en una recta, 0 es el primer punto y 1 el segundo |
| `Intersect(a, b, n)` | Donde se cruzan dos rectas o circunferencias; `n` (0 o 1) elige cuál de los dos cruces |
| `Midpoint(A, B)` | El punto medio |
| `Segment(A, B)`, `Line(A, B)`, `Ray(A, B)` | Un segmento, una recta, una semirrecta desde A que pasa por B |
| `Circle(O, A)` | La circunferencia con centro en O que pasa por A |
| `Circle(A, B, C)` | La circunferencia que pasa por tres puntos |
| `Perpendicular(P, l)`, `Parallel(P, l)` | La recta que pasa por P, perpendicular o paralela a `l`; `Perpendicular(P, A, B)` usa la recta AB |
| `PerpendicularBisector(A, B)` | La mediatriz |
| `AngleBisector(A, B, C)` | La bisectriz del ángulo en B |
| `Polygon(A, B, C, …)` | Un polígono relleno |
| `Angle(A, B, C)` | El ángulo en B, en grados |
| `Distance(A, B)` | La distancia, escrita junto al segmento |

Un nombre empieza con una letra, incluidas las griegas, seguida de letras, dígitos, `_` o `'`. Nombres como `P1` y `M_a` se etiquetan como P₁ y Mₐ. Después de una línea, entre llaves:

- `{construction}` lo dibuja como auxiliar.
- `{hidden}` no lo dibuja, aunque lo que se crea a partir de él sí se dibuja.
- `{dashed}` lo dibuja discontinuo.
- `{color=red}`: red, blue, green, yellow o purple, ajustados a los colores de la figura, o un color hexadecimal como `#e07000`.
- `{label=P'}` lo etiqueta en TeX; `{label}` etiqueta una recta o circunferencia con su nombre; `{label=none}` deja un punto sin etiqueta.

Combínalos con comas: `{construction, color=blue}`. Si una línea no se puede leer, el editor indica cuál y por qué, y Aplicar espera hasta que se pueda.

## Construirla paso a paso

En la pestaña **Pasos**, cada paso muestra la construcción hasta uno de sus objetos, y lo nuevo se dibuja solo: las rectas se trazan de un extremo a otro, las circunferencias se recorren como lo haría un compás, y los puntos y las etiquetas aparecen gradualmente.

- **Un paso por línea** crea un paso para cada objeto después de los puntos con los que empieza la figura. Las plantillas empiezan así.
- **Visibles antes del primero** define cuántos objetos hay cuando se abre la diapositiva.
- El número de un paso es el último objeto que muestra; cámbialo para mostrar varios objetos a la vez.
- La **leyenda** de un paso aparece bajo la figura. Si se deja vacía, indica qué es el último objeto del paso, como lo hace la pestaña Construcción. Desactiva **Leyendas bajo la figura** para no mostrar ninguna.
- **Un último paso que oculta lo auxiliar** termina con la figura completa, sin las líneas auxiliares.

Haz clic en **Vista previa de la secuencia** para recorrerla como se verá al presentar la diapositiva (→ y ←). **Primer paso en el paso de la diapositiva**, en el panel derecho, ubica los pasos entre las demás animaciones de la diapositiva.

El lienzo siempre muestra la construcción completa. En un PDF, cada paso tiene su propia página.

## Arrastrar mientras presentas

En una presentación en curso o compartida, cualquiera puede arrastrar los puntos azules y verdes en cada paso, y la figura los sigue como en el editor. En una pantalla táctil, un dedo sobre la figura arrastra un punto en lugar de pasar la diapositiva. Cuando la diapositiva se vuelve a mostrar, la figura vuelve a estar como se guardó.

## Ejes, cuadrícula y colores

En la pestaña **Figura** o en el panel derecho:

- **Ejes** numera los ejes x e y.
- **Cuadrícula** dibuja una cuadrícula, y los puntos libres se ajustan a ella, en el editor y al presentar.
- **Para diapositiva oscura** y **Para diapositiva clara** definen los colores. Una figura nueva se ajusta a la diapositiva en la que está.

Cambiar el tamaño del elemento en la diapositiva nunca estira la figura: su ancho define la escala, y un cuadro más alto muestra más arriba y abajo.

## Copiarla

- **Copiar tkz-euclide**, en el panel derecho o en la pestaña Figura del editor, copia la figura como LaTeX para el paquete [tkz-euclide](https://ctan.org/pkg/tkz-euclide). Conserva la construcción en sí, así que mover un punto en el LaTeX mueve el resto, y se recorta a la misma vista que en la diapositiva.
- **Script**, en la pestaña Figura, copia el texto de la construcción.
- La exportación a **PowerPoint (.pptx)** coloca la figura en su diapositiva como imagen.
