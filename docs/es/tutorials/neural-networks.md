---
source: 96ed4067c7ad
---

# Redes neuronales

Escribe una red como texto, una capa por línea. Parallax calcula la forma de cada tensor y los parámetros de cada capa, marca las conexiones que no encajan y dibuja la red como bloques, tensores 3D, neuronas o una tabla resumen. Haz clic en una capa para acercarte: primero a sus tensores, luego a los canales y unidades de un tensor y, por último, a cómo se calcula una unidad, con su suma ponderada y su función de activación.

## Crear una

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Red neuronal**.
2. El editor se abre con LeNet-5. Modifícala o elige otra red en **Empezar desde…**: una red totalmente conectada para MNIST, ResNet-18, una U-Net, el Transformer, un Vision Transformer (ViT-B/16) o un clasificador LSTM.
3. Haz clic en **Insertar**.

Para modificarla más adelante, haz doble clic en el diagrama, o selecciónalo y haz clic en **Editar red neuronal…** en el panel derecho.

## Escribir la especificación

La especificación está a la izquierda del editor: una capa por línea, o varias separadas por comas. El tensor pasa de cada capa a la siguiente. Las formas omiten la dimensión del lote y ponen los canales primero, como en PyTorch.

| Escribe | Para |
|---|---|
| `784 -> 128 relu -> 10` | Una red totalmente conectada en una línea: una entrada y luego capas lineales, cada una con lo que la sigue |
| `input 3x224x224` | Una imagen. `input 784` es un vector, `input 64 tokens` son ids de tokens, `input 50x300` es una secuencia de 50 vectores de 300 |
| `conv 64 k3 s2 p1` | 64 filtros de 3×3, stride 2, padding 1. También `same`, `d2` (dilatación), `g32` (grupos), `nobias` |
| `bn @main` | Da nombre al tensor que produce esta capa. Una línea que solo contiene `@r` da nombre al tensor hasta ese punto |
| `add @x`, `concat @e1` | Una conexión residual, o el skip de una U-Net, que une el tensor hasta ese punto con uno con nombre. `addnorm @r` es el Add & Norm de un transformer |
| `from @x` | Inicia una rama desde un tensor con nombre, dibujada junto al camino principal: un atajo de proyección o uno de los caminos de un módulo Inception |
| `block "Encoder" x6 collapsed` … `end` | Un bloque, enmarcado con 6× al lado y contado seis veces; `collapsed` lo dibuja como una sola caja hasta que se abre. Un bloque repetido debe devolver la misma forma que recibe |
| `column "Decoder"` | Una segunda pila junto a la primera, con su propia entrada; `crossattn 8 @enc` lee la primera |
| `turn` | Hace que la red vuelva por donde vino y alinea las capas con los tensores que reciben: la U de una U-Net |
| `"Label"` | El texto de la caja de una capa, en lugar del nombre generado |
| `# …` | Un comentario |

Las capas son `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` y `gru`, con los alias habituales (`dense`, `fc`, `conv2d`, `mha`).

Debajo de la especificación, el editor cuenta los parámetros de la red, los entrenables, tal como los cuenta PyTorch. Cada problema, como un skip entre tensores que no coinciden, aparece con su línea y la solución; haz clic en él para seleccionar esa línea.

## Cuatro vistas

Debajo del lienzo, elige cómo se dibuja:

- **Bloques**: una caja por capa, coloreada según su tipo, con las formas sobre las flechas. Fluye hacia abajo, hacia arriba (como en el artículo del Transformer) o hacia la derecha; una cadena larga que fluye hacia la derecha se divide en filas para llenar la diapositiva. Los skips bajan por un lado hasta un ⊕, las ramas van en carriles junto al camino principal y los bloques aparecen enmarcados. **Integrar normalizaciones y activaciones** coloca BatchNorm, ReLU y Dropout como segunda línea en la capa anterior, como en las figuras de la mayoría de los artículos.
- **Tensores**: la salida de cada capa como un bloque 3D, con el tamaño de sus canales, alto y ancho, al estilo de la figura de AlexNet.
- **Neuronas**: un círculo por unidad con todas sus conexiones, para redes pequeñas totalmente conectadas.
- **Tabla**: la forma de salida y los parámetros de cada capa, con el total.

Haz clic en un bloque contraído para abrirlo, y en el nombre de un bloque abierto para cerrarlo. Los bloques quedan abiertos o cerrados en la diapositiva tal como los dejes.

## Acercarse

Haz clic en una capa para acercarte. El nuevo nivel surge de lo que tocaste, y la ruta de arriba permite volver; Esc aleja un nivel.

| Nivel | Qué muestra | Haz clic para ir a |
|---|---|---|
| Capa | Lo que entra, cada operación como una flecha con etiqueta, lo que produce cada paso y, debajo, lo que aprende: los filtros y el sesgo de una convolución, la γ y la β de una BatchNorm integrada, las W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> de la atención y sus pesos de atención. La tarjeta da la fórmula de cada operación | Cualquier tensor |
| Tensor | Un vector como sus unidades, una imagen como una cuadrícula de sus canales, una secuencia o una matriz de pesos como un mapa de calor | Un canal o una unidad |
| Canal | Un mapa de características, con cada unidad como una celda | Una unidad |
| Unidad | Sus entradas, con cada peso como una línea cuyo grosor indica su magnitud y cuyo color indica su signo, hacia Σ con el sesgo; luego cada paso integrado; la función de activación graficada con la z y la f(z) de esta unidad marcadas; la salida. La unidad de una convolución muestra dónde mira en la entrada, la de un max pool qué entrada ganó y la de un softmax su proporción frente a las demás clases | Una entrada: la unidad que la produjo, una capa atrás |

Al hacer clic hacia atrás por las entradas de una unidad, recorres un valor en sentido inverso por la red, unidad por unidad: es un pase hacia adelante hecho a mano.

Los valores son ilustrativos y así se indica. Los pesos son números aleatorios con semilla, los filtros de convolución promedian cero para que los mapas de características respondan a los bordes, y cada capa se calcula exactamente a partir de la anterior siempre que sea rápido, así que los niveles coinciden entre sí. En LeNet-5, cada número, desde la entrada hasta las probabilidades de clase, es un pase hacia adelante real por una red aleatoria.

La pestaña **Tarjeta** de la derecha describe lo que señalas o el nivel en el que estás.

## En la diapositiva

En la pestaña **Configuración**:

- **Título**: el nombre de la red, en su tarjeta y al inicio de la ruta.
- **Colores**, para una diapositiva oscura o clara.
- **En la diapositiva**: la diapositiva muestra la red completa, o acércate a algún lugar y haz clic en **Mostrar este nivel en la diapositiva** para quedarte ahí.
- **Al presentar**: con **Los clics acercan**, la diapositiva presentada funciona como el lienzo del editor: señala una capa para ver su tarjeta, haz clic para acercarte y haz clic en la ruta para volver. **Solo tarjetas** la mantiene fija.

## Construirla paso a paso

En la pestaña **Pasos**, agrega pasos en el orden en que van:

- **Construirla capa por capa**: un paso de diapositiva por capa.
- **Pase hacia adelante** y **Pase hacia atrás**: cada uno ilumina las capas en orden, un paso de diapositiva por capa; el pase hacia atrás recorre la red desde la salida en otro color.
- **Abrir** o **cerrar** un bloque.
- **Acercar aquí como paso**: acércate a algún lugar del lienzo y luego agrégalo; la diapositiva se acerca ahí en ese paso. **Alejar a la red** vuelve atrás.

Un paso cuyo bloque o lugar ya no existe después de una modificación queda marcado. Haz clic en **Vista previa de la construcción** para recorrerla como se verá al presentar (→ y ←). **Primer paso en el paso de diapositiva**, en el panel derecho, sitúa los pasos entre las demás animaciones de la diapositiva. En un PDF, cada paso tiene su propia página, y PowerPoint recibe el diagrama tal como queda.

## PyTorch

La pestaña **PyTorch** escribe un `nn.Module` para la especificación: los bloques repetidos se convierten en sus propias clases dentro de un `ModuleList`, los tensores con nombre se convierten en variables y la salida del encoder llega al decoder como argumento. **Copiar código** lo copia al portapapeles.
