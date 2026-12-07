---
source: 669f5967a6f3
---

# Formas y dibujo

Esta página explica los elementos de forma, los íconos, los marcadores numerados, el dibujo a mano alzada, las composiciones no objetivas y las cuadrículas modulares, y cómo mover, organizar y agrupar cualquier elemento de una diapositiva.

## Insertar formas

1. Haz clic en **Forma** en la barra de herramientas.
2. Elige entre: **Rectángulo**, **Rectángulo redondeado**, **Círculo**, **Triángulo**, **Rombo**, **Flecha**, **Estrella** o **Línea**.
3. La forma aparece en la diapositiva. Arrástrala para moverla y arrastra los controladores para cambiar su tamaño.

## Propiedades de la forma

Selecciona una forma para configurarla en el panel derecho:

- **Relleno**: selector de color, o "ninguno" para que sea transparente
- **Trazo**: color y grosor del borde
- **Opacidad**: de 0 (transparente) a 1 (totalmente opaca)
- **Texto**: agrega una etiqueta dentro de la forma
- **Esquinas redondeadas**: radio del borde de los rectángulos

### Ejemplo del resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/shapes.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Íconos

1. Haz clic en **Forma** en la barra de herramientas. En **Íconos**, escribe en **Buscar íconos...** para acotar la lista (`arrow`, `star`, `user`).
2. Haz clic en un ícono para colocarlo en la diapositiva.

Selecciónalo para ajustar su **Color** y su **Trazo** (grosor de línea) en el panel derecho. Los íconos se dibujan con líneas, así que se ven nítidos a cualquier tamaño: arrastra una esquina para cambiar su tamaño.

## Marcadores

Un marcador es un círculo numerado que sirve para señalar partes de una figura ("1", "2", "3") y explicarlas en orden.

1. Abre **Insertar** en la barra de herramientas y, en **Formas y diseño**, haz clic en **Marcador**.
2. Cada marcador nuevo toma el siguiente número de la diapositiva. Arrástralo sobre la parte de la figura que señala.

Selecciona un marcador para cambiar su **Número**, su **Tamaño de fuente**, su **Color del texto** y el **Color** del círculo en el panel derecho. Para mostrar los marcadores de uno en uno, asígnales fragmentos (consulta [Animaciones y fragmentos](./animations.md)).

## Dibujo a mano alzada

1. Abre **Insertar** en la barra de herramientas y, en **Formas y diseño**, haz clic en **Dibujar**.
2. Elige un color y un grosor de trazo en la barra de herramientas, que muestra la configuración del lápiz mientras dibujas.
3. Dibuja directamente en el lienzo de la diapositiva.
4. Haz clic en **Listo** (o presiona `Escape`) para dejar de dibujar.

Los trazos dibujados son elementos SVG que se pueden seleccionar, mover y eliminar como cualquier otro elemento.

## Composiciones no objetivas

Inspiradas en la Bauhaus y De Stijl: líneas, círculos y bloques de tono para componer una diapositiva.

1. Abre **Insertar** en la barra de herramientas y, en **Formas y diseño**, abre **Líneas y filetes**.
2. Elige una línea, un círculo o un bloque de tono. Aparece en la diapositiva.
3. Cada pieza se puede seleccionar, mover y editar como cualquier forma.

## Cuadrícula modular

Crea una cuadrícula de formas idénticas que sirve como estructura.

1. Abre **Insertar** en la barra de herramientas y, en **Formas y diseño**, abre **Cuadrícula modular**.
2. Elige una cuadrícula: 2 × 2 cuadrados, 3 × 2 o 4 × 3 rectángulos, 3 × 3 círculos, 4 × 2 tarjetas o una franja de 6 × 1.
3. Las formas de la cuadrícula se colocan en la diapositiva en filas y columnas.
4. Asigna contenido a cada celda según lo necesites.

## Mover, cambiar el tamaño y rotar

Esto funciona con todos los elementos, no solo con las formas:

- **Arrastra** un elemento para moverlo; las teclas de flecha lo desplazan 1 px, o 10 px con `Shift`.
- **Arrastra un controlador** para cambiar su tamaño. Mantén presionado `Shift` en un controlador de esquina para conservar sus proporciones.
- **Arrastra el controlador de rotación** para rotarlo. Mantén presionado `Shift` para ajustarlo en pasos de 15°.
- Para valores exactos, la pestaña **Formato** del inspector tiene la posición, el tamaño y la rotación en **Organizar**.

## Capas

Cuando los elementos se superponen, haz clic derecho en uno, o elige **Formato › Organizar**, para usar **Traer al frente**, **Traer adelante**, **Enviar atrás** y **Enviar al fondo**.

## Agrupar

Selecciona varios elementos (haz clic en ellos con `Shift`) y presiona `Ctrl+G` para agruparlos, de modo que se muevan y cambien de tamaño juntos. `Ctrl+Shift+G` los desagrupa. Ambas opciones también están en el menú del clic derecho y en la barra de herramientas.
