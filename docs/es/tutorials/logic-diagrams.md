---
source: 14b752270ddd
---

# Diagramas lógicos

Dibuja circuitos lógicos con compuertas, entradas, salidas, relojes y flip-flops, y la diapositiva muestra cada señal tal como está: cambia una entrada o haz avanzar el reloj en un paso, observa cómo el cambio recorre las compuertas y mantén la tabla de verdad junto al diagrama con la fila actual iluminada. El mismo diagrama se copia a un artículo como CircuiTikZ, y su tabla de verdad como un tabular de LaTeX.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Compuertas lógicas**.
2. El editor se abre con un semisumador. Modifícalo, elige otro diagrama en **Empezar desde…** o elige **En blanco**.
3. Haz clic en **Insertar**.

Para modificarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama lógico…** en el panel derecho.

## Colocar y conectar

La columna izquierda tiene las piezas. Elige una (o presiona su tecla) y haz clic para colocarla:

| Pieza | Tecla | Salida |
|---|---|---|
| Entrada | `I` | su valor |
| Salida | `O` | se ilumina en 1 |
| Reloj | `K` | cambia en cada paso |
| AND | `A` | 1 si todas sus entradas son 1 |
| OR | `R` | 1 si alguna es 1 |
| NOT | `N` | lo contrario |
| NAND, NOR | | lo contrario de AND, OR |
| XOR | `X` | 1 si un número impar es 1 |
| XNOR | | 1 si un número par es 1 |
| Buffer | | lo mismo |
| Flip-flop D | `F` | D, tomado cuando su reloj sube |

- AND, OR, NAND, NOR, XOR y XNOR admiten de dos a cuatro entradas. Cambia el número en el panel derecho.
- Con **Cable** (`W`), arrastra de un pin a otro. Los cables van en horizontal, luego en vertical y de nuevo en horizontal. Si un arrastre empieza o termina en un cable, crea ahí un empalme, con su punto.
- Con **Seleccionar** (`V`), arrastra una pieza o un empalme para moverlo, y sus cables lo siguen. Selecciona un cable y arrastra su controlador redondo para mover su tramo vertical.
- Haz clic en el recuadro de una entrada para ponerla en 0 o 1, y el diagrama se actualiza al instante.
- `Delete` elimina lo seleccionado. `Ctrl+Z` y `Ctrl+Shift+Z` deshacen y rehacen.

## Señales

Cada cable muestra su señal: verde para 1, gris para 0 y ámbar discontinuo para desconocido, como una entrada sin conectar o un latch antes de fijarse. Las salidas se iluminan en 1 y las entradas muestran su valor. Desactiva los colores con **Colorear cables según la señal**.

- Una compuerta decide por sí sola cuando una entrada basta para determinarla: un 0 en una AND da 0 aunque su otra entrada sea desconocida.
- Los latches y flip-flops recuerdan su estado de un paso al siguiente. Un flip-flop D toma D cuando su reloj sube.
- El panel Diagrama avisa sobre entradas sin conectar, un cable alimentado por dos salidas que no coinciden y un bucle que nunca se estabiliza (un anillo impar de inversores), que muestra como desconocido.

## Tablas de verdad

Un diagrama sin flip-flops, relojes ni realimentación, y con hasta seis entradas, tiene una tabla de verdad, calculada probando todas las entradas. Está en el panel Diagrama, con la fila de las entradas actuales iluminada. Marca **Mostrarla en la diapositiva** para dibujarla junto al diagrama, donde la fila iluminada sigue a las entradas cuando cambian. **Copiar como LaTeX** la copia como un tabular.

Las entradas son las columnas de la tabla, de arriba abajo del diagrama, y las salidas igual.

## Construirlo al presentar

- Una entrada empieza en 0 o 1 y cambia en los pasos que indiques, como `1, 3`.
- Un reloj está alto en su primer paso, bajo en el siguiente, y así hasta que se detiene.
- Las piezas y los cables pueden aparecer en un paso, y cada paso puede tener un pie de texto.
- Cuando una entrada cambia, el nuevo valor de cada cable aparece después de los anteriores en la lógica, así que el cambio recorre las compuertas.
- **Primer paso en el paso de la diapositiva** alinea los pasos del diagrama con los demás fragmentos de la diapositiva.
- **Vista previa de la construcción** en el editor recorre el diagrama paso a paso, como lo hará la diapositiva.

El lienzo muestra el diagrama como empieza la diapositiva, con todas las piezas dibujadas. Un PDF impreso tiene una página por paso, con las señales de ese paso.

## CircuiTikZ

**Copiar CircuiTikZ** copia el diagrama con cada compuerta como un puerto lógico de CircuiTikZ en su posición, y cada cable trazado entre sus anclajes:

```latex
\usepackage[american]{circuitikz}
\usetikzlibrary{calc}
...
\begin{circuitikz}
  \draw (0.75, 2) node[ocirc] (A) {} node[left] {$A$};
  \draw (3, 1.75) node[xor port] (g1) {};
  \draw (g1.out) -- (S);
  ...
\end{circuitikz}
```

CircuiTikZ dibuja sus puertos con su propio tamaño, así que el espaciado puede quedar un poco distinto al de la diapositiva. Revisa los pines de un flip-flop D con tu versión de CircuiTikZ: la exportación usa el pin 1 para D, el pin 3 para el reloj, el pin 6 para Q y el pin 4 para Q̄.

La exportación a PowerPoint dibuja el diagrama como imagen, tal como empieza la diapositiva, con sus etiquetas como texto simple.
