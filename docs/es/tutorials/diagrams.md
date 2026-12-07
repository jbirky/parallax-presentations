---
source: c458b0c9a219
---

# Editor de diagramas

El editor de diagramas te permite crear diagramas de flujo, diagramas de sistemas y otras ilustraciones esquemáticas directamente en Parallax, sin necesidad de una herramienta externa.

## Abrir el editor de diagramas

1. Abre **Diagramas** en la barra de herramientas (o **Insertar › Diagramas** en la barra de menús).
2. Selecciona **Diagrama básico**.

El mismo menú tiene las demás herramientas de diagramas:

- **Diagrama TikZ**, para diagramas que también quieres tener como código TikZ
- **Diagrama de Feynman** (consulta [Diagramas de Feynman](/tutorials/feynman-diagrams))
- **Diagrama de circuito** (consulta [Diagramas de circuitos](/tutorials/circuit-diagrams))
- **Diagrama lógico** (consulta [Diagramas lógicos](/tutorials/logic-diagrams))
- **Diagrama de cuerpo libre** (consulta [Diagramas de cuerpo libre](/tutorials/free-body-diagrams))
- **Diagrama de Venn**, que sombrea las regiones que indica una expresión de conjuntos (consulta [Diagramas de Venn](/tutorials/venn-diagrams))
- **Diagrama de tiempos**, formas de onda y campos de registro dibujados por WaveDrom (consulta [Diagramas de tiempos](/tutorials/timing-diagrams))
- **Diagrama de rayos**, lentes, espejos, prismas y vidrio con cada rayo trazado y la imagen encontrada (consulta [Diagramas de rayos](/tutorials/ray-diagrams))
- **Red neuronal**, capas escritas como texto y dibujadas como bloques, tensores, neuronas o una tabla, con cada forma y parámetro calculados y clics que hacen zoom hasta una sola unidad (consulta [Redes neuronales](/tutorials/neural-networks))
- **Gráfico de barras**, **Gráfico de líneas**, **Gráfico de cascada** y **Gráfico circular**, con los valores de las categorías escritos o pegados desde una hoja de cálculo (consulta [Gráficos](/tutorials/charts))
- **Diagrama de Gantt**, tareas en una línea de tiempo con hitos y dependencias, a partir de la sintaxis gantt de Mermaid (consulta [Diagramas de Gantt](/tutorials/gantt-charts))
- **Notación musical**, pentagramas y notas escritos en notación ABC, construidos compás a compás y reproducidos (consulta [Notación musical](/tutorials/music-notation))
- **Geometría**, construcciones con regla y compás cuyos puntos se pueden arrastrar (consulta [Construcciones geométricas](/tutorials/geometry-constructions))
- **Molécula**, una estructura 3D para girar mientras presentas (consulta [Moléculas](/tutorials/molecules))
- **Tabla periódica**, que muestra los detalles y electrones de cada elemento al señalarlo (consulta [Tabla periódica](/tutorials/periodic-table))
- **Armónicos esféricos**, dibujados como lóbulos, una esfera coloreada, una forma que vibra, un mapa celeste o una tabla, para girar mientras presentas (consulta [Armónicos esféricos](/tutorials/spherical-harmonics))

El editor de diagramas se abre como una ventana a pantalla completa con un lienzo oscuro y un panel de herramientas a la izquierda.

## Agregar formas

1. Haz clic en una herramienta de forma en el panel izquierdo: **Rectángulo**, **Rect. redondeado**, **Círculo** o **Rombo**.
2. Haz clic en cualquier lugar del lienzo para colocar la forma.
3. Después de colocar una forma, la herramienta vuelve automáticamente a **Seleccionar / Mover**.

## Agregar etiquetas de texto

- Haz **doble clic** en una forma para escribir una etiqueta directamente en el lienzo.
- O selecciona una forma y escribe en el campo **Etiqueta** del panel izquierdo.

Presiona Enter o haz clic fuera para confirmar.

## Conectar formas con flechas

1. Haz clic en la herramienta **Flecha** del panel izquierdo.
2. Haz clic en la forma de **origen** (se resalta en blanco).
3. Haz clic en la forma de **destino**.

Se dibuja una flecha entre las dos formas. Las flechas se conectan automáticamente al borde más cercano de cada forma y se actualizan cuando mueves las formas.

## Dar estilo a las formas

Antes de colocar una forma, elige los colores en la sección **Estilo**:

- **Relleno**: el color de fondo de la forma (haz clic en el botón rayado para no usar relleno)
- **Trazo**: el color del borde de la forma

Para cambiar el estilo de una forma existente, selecciónala y haz clic en **Aplicar colores** en la sección Seleccionado.

## Mover y editar formas

- Haz clic en una forma para seleccionarla (resaltado blanco)
- Arrástrala para moverla
- Haz doble clic para editar su etiqueta
- Haz clic en **Eliminar** en el panel izquierdo para quitarla

## Insertar el diagrama

Haz clic en **Insertar diagrama** en la esquina superior derecha. El diagrama se inserta como un elemento SVG en la diapositiva actual. Puedes cambiar su tamaño y posición como cualquier otro elemento.

::: tip
El SVG exportado tiene fondo transparente, así que funciona con cualquier color de fondo de diapositiva. Los colores de las formas se conservan exactamente como los definiste.
:::

## Ejemplos de uso

- Diagramas de arquitectura de software
- Diagramas de flujo de procesos
- Árboles de decisión
- Diagramas de topología de red
- Mapas conceptuales
