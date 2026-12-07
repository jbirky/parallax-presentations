---
source: d48db9ab567b
---

# Diagramas de circuitos

Dibuja esquemas de circuitos con componentes sobre una cuadrícula, muestra la corriente que circula por ellos y lo que marcan sus medidores, constrúyelos paso a paso mientras presentas y copia el mismo circuito a un artículo como código CircuiTikZ.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Circuito**.
2. El editor se abre con una batería, un interruptor, una resistencia y una lámpara ya dibujados. Modifícalo, elige otro circuito en **Empezar desde…** o elige **En blanco**.
3. Haz clic en **Insertar**.

Para cambiarlo después, haz doble clic en el circuito o selecciónalo y haz clic en **Editar circuito…** en el panel derecho.

## Dibujar

La columna izquierda tiene los componentes. Elige uno (o presiona su tecla) y arrastra entre dos puntos del lienzo:

| Componente | Tecla | Valor |
|---|---|---|
| Cable | `W` | |
| Resistencia | `R` | ohmios |
| Condensador | `C` | faradios |
| Inductor | `L` | henrios |
| Batería | `B` | voltios |
| Fuente de CC | `E` | voltios |
| Fuente de CA | | voltios |
| Fuente de corriente | `I` | amperios |
| Interruptor | `S` | |
| Diodo | `D` | |
| Lámpara | `X` | ohmios |
| Amperímetro | `A` | |
| Voltímetro | `M` | |
| Tierra | `G` | |

- Los puntos se ajustan a una cuadrícula de medio centímetro. Mantén presionada `Alt` para dibujar fuera de la cuadrícula.
- Un cable arrastrado en diagonal forma un ángulo recto, primero en horizontal si es más ancho que alto. Mantén presionada `Shift` para un cable recto en diagonal, como en un puente.
- Al hacer clic en un cable con un componente elegido, ese cable se convierte en el componente. Así puedes dibujar primero un circuito como un lazo de cables y agregar sus componentes después.
- Al hacer clic en un punto vacío, se coloca un componente de 2 cm de largo.
- Un arrastre que empieza o termina en medio de un cable divide el cable en ese punto y crea un nodo.
- Con **Tierra**, haz clic en un vértice o en un cable para conectarlo a tierra ahí. Todas las tierras son el mismo punto.

Con **Seleccionar** (`V`):

- Arrastra un vértice o un componente para moverlo. Suelta un vértice sobre otro para unirlos.
- `Delete` elimina lo seleccionado. Un vértice que queda sin nada conectado también se elimina.
- `Ctrl+Z` y `Ctrl+Shift+Z` deshacen y rehacen.

## Componentes y vértices

Selecciona un componente para cambiar su tipo, invertirlo, cambiar de lado su etiqueta y su valor, darle una etiqueta, un valor, una flecha de corriente o marcas de tensión, o elegir el paso en que aparece.

- Una batería o fuente va de su terminal negativo a su terminal positivo, y un diodo, de ánodo a cátodo. **Invertir** le da la vuelta.
- Los valores admiten prefijos del SI: `4.7k`, `100n`, `2.2µ` (o `2.2u`). Se muestran con su unidad, como 4.7 kΩ.
- Un interruptor puede empezar cerrado y puede abrirse o cerrarse en un paso.

Selecciona un vértice para darle una marca (un punto, o un círculo abierto para un terminal), conectarlo a tierra en cualquier dirección o etiquetarlo. **Auto** pone un punto donde se unen tres o más conexiones.

## Corriente y lecturas

Parallax resuelve el circuito mientras lo dibujas: la tensión en cada punto y la corriente en cada componente, una vez que todo se ha estabilizado (su régimen permanente de CC).

- Unos puntos recorren los cables y componentes en el sentido convencional de la corriente, más rápido donde circula más.
- Una lámpara brilla según la potencia que consume.
- Los amperímetros y voltímetros muestran lo que marcan.
- Al seleccionar un componente se muestran la corriente que lo atraviesa y la tensión entre sus extremos. Al seleccionar un vértice se muestra su tensión.

Desactiva esto con **Mostrar la corriente** y **Mostrar lecturas de los medidores** en el panel Circuito del editor o en el panel derecho. Los condensadores cuentan como abiertos y los inductores como cables, como quedan una vez estabilizados, y las fuentes de CA cuentan como 0 V. Un diodo conduce con una caída de 0.7 V o no conduce.

El panel Circuito avisa de los extremos sueltos (un extremo de cable que no está conectado a nada) y de una fuente cortocircuitada por un cable, un interruptor cerrado o un amperímetro.

## Construirlo al presentar

Cada componente tiene el paso en que aparece, y un interruptor puede cambiar de estado en un paso. En cada paso, Parallax resuelve solo lo que se ha dibujado hasta entonces, con cada interruptor como está en ese momento. Así, una diapositiva puede mostrar cómo crece la corriente de un circuito a medida que se agregan ramas, o cómo empieza cuando se cierra un interruptor.

- Cada paso puede tener un pie, que se muestra debajo del circuito desde ese paso hasta el siguiente pie.
- **Primer paso en el paso de la diapositiva** alinea los pasos del circuito con los demás fragmentos de la diapositiva.
- **Atenuar pasos anteriores** oscurece lo que ya está dibujado. Está desactivado a menos que lo actives, ya que la corriente también circula por lo anterior.
- **Vista previa de la construcción** en el editor recorre el circuito paso a paso como lo hará la diapositiva.

El lienzo muestra el circuito como queda al final, con los puntos quietos; se mueven al presentar. Un PDF impreso tiene una página por cada paso, con las lecturas de ese paso.

## CircuiTikZ

**Copiar CircuiTikZ** (en el editor y en el panel derecho) copia el circuito como código CircuiTikZ, con cada componente como un trazo entre sus dos puntos:

```latex
\usepackage[american]{circuitikz}
...
\begin{circuitikz}
  \draw (0, 0) to[battery1, l=$\mathcal{E}$, a=$9\,\mathrm{V}$] (0, 3);
  \draw (0, 3) to[closing switch, l=$S$] (2.5, 3);
  \draw (2.5, 3) to[R, l=$R$, a=$18\,\Omega$] (5, 3);
  ...
\end{circuitikz}
```

Las fuentes se escriben de su terminal negativo a su terminal positivo. CircuiTikZ ha cambiado entre versiones el sentido en que dibuja la polaridad de una fuente, así que revisa la tuya (su opción `voltage dir`) si una fuente sale invertida.

La exportación a PowerPoint dibuja el circuito como una imagen, como queda al final, con sus etiquetas como texto sin formato en lugar de KaTeX.
