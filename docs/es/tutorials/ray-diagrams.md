---
source: 3e9a3b7ec28d
---

# Diagramas de rayos

Coloca lentes, espejos, prismas y vidrio sobre un eje óptico, ilumínalos con un objeto, un haz o un láser, y se traza cada rayo: a través de lentes y espejos ideales, como los dibujan los libros de texto, o a través de vidrio real con la ley de Snell, reflexión interna total y dispersión. El diagrama encuentra la imagen, resuelve la ecuación de la lente o del espejo con tus números y puede dibujarse rayo por rayo mientras presentas.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Diagrama de rayos**.
2. El editor se abre con una cámara: un objeto más allá de 2F, una lente convergente y los tres rayos de libro de texto. Modifícalo o elige otro diagrama en **Empezar desde…**: una lupa, una lente divergente, espejos cóncavos y convexos, la ley de Snell y la reflexión interna total, un prisma que separa la luz blanca, un telescopio kepleriano, aberración esférica, un telescopio Cassegrain o la profundidad aparente en el agua.
3. Haz clic en **Insertar**.

Para modificarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama de rayos…** en el panel derecho.

## Piezas y luz

Haz clic en una pieza o un tipo de luz a la izquierda para agregarlo donde probablemente lo quieras: una lente 15 cm después de la última, un objeto 25 cm antes de la primera.

| Pieza | Qué hace |
|---|---|
| Lente convergente y divergente | Una lente delgada ideal, con su distancia focal |
| Espejo cóncavo y convexo | Un espejo esférico, ideal o (**Esfera exacta**) como uno real, con un agujero opcional en el centro |
| Espejo plano | Refleja desde su lado rayado, en cualquier ángulo |
| Bloque de vidrio, prisma, semicírculo | Refractan con exactitud, con reflexión interna total |
| Lente de vidrio | Dos superficies esféricas y un grosor; el panel da su distancia focal con la ecuación del fabricante de lentes |
| Superficie del agua | Un límite con un material del otro lado |
| Diafragma de apertura, pantalla | Bloquean la luz fuera de la abertura, o toda la luz |

Los materiales son agua, acrílico, vidrio crown, vidrio flint y diamante, o cualquier índice. Cada índice cambia con la longitud de onda, y por eso un prisma dispersa la luz blanca.

La luz proviene de un **objeto** (una flecha cuya punta emite los rayos de libro de texto y tantos otros como quieras), una **fuente puntual**, un **haz paralelo** (una estrella o la luz del sol; puede ser luz blanca) o un **láser** (rojo, verde o violeta).

Las longitudes están en centímetros, con el eje óptico en y = 0.

## Mover elementos

- Arrastra una pieza para moverla. Las lentes, los espejos, los diafragmas y las pantallas se deslizan a lo largo del eje; mantén presionada Shift para sacarlos de él.
- Una lente o un espejo seleccionado muestra su punto focal como un punto: arrástralo para cambiar la distancia focal, y más allá de la lente o del espejo para pasar de convergente a divergente. El centro de curvatura de un espejo funciona igual.
- El vidrio, los espejos planos y los prismas tienen un control para girarlos, y un haz o un láser tiene un punto para apuntarlo.
- Un objeto se desliza a lo largo del eje, y su punta cambia su altura.
- Todo se ajusta a 0.5 cm y 5°. Mantén presionada Alt para colocar libremente y Shift para girar libremente.

La pestaña **Qué hace** del panel derecho explica lo que hace la luz y cambia mientras arrastras:

- Para un objeto: dónde está la imagen (16.7 cm después de la lente · real · invertida · ×0.667, más pequeña) y la ecuación de la lente o del espejo resuelta con los números. Con varias lentes o espejos, una tabla con lo que hace cada uno y el aumento total.
- Para un láser: la ley de Snell con sus números en cada superficie, y la reflexión interna total cuando ocurre.
- Para un haz: cuánto desvía un prisma el rojo y el violeta, el aumento angular de un telescopio o la dispersión del foco de un espejo esférico.

Debajo está la configuración de la pieza seleccionada. Cada uno de sus **rayos de libro de texto** (paralelo al eje, por el centro, por el punto focal y, en un espejo, por C o hacia el vértice) se puede activar o desactivar y recibir un paso.

## El diagrama

En la pestaña **Diagrama**:

- **Colores**, para una diapositiva oscura o una clara.
- **Convención de signos**: real positivo (1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>), como en la mayoría de los cursos introductorios, o cartesiana (1/v − 1/u = 1/f). Solo cambia cómo se escribe la ecuación en la explicación.
- **Entorno**: aire o agua.
- Qué muestran los rayos: flechas, líneas discontinuas hacia las imágenes virtuales, rayos de libro de texto que llegan a una lente más allá de su borde (dibujados con línea discontinua hasta donde la encuentran), normales y los ángulos θ₁ y θ₂ donde la luz se desvía, y reflexiones débiles en el vidrio.
- La **imagen**: si se dibuja, su etiqueta y su paso.

## Construirlo paso a paso

Asigna un paso a cada rayo de libro de texto, a un haz o láser y a la imagen. Cuando se presenta la diapositiva, cada rayo se dibuja desde su fuente a través de cada superficie que encuentra, luego aparecen gradualmente sus flechas y líneas discontinuas y, por último, la imagen. En la pestaña **Pasos**, agrega un texto a cualquier paso, con `$…$` para matemáticas (`A ray through $F$ leaves parallel.`), y elige **Atenuar pasos anteriores** para atenuar los rayos ya explicados.

Haz clic en **Vista previa de la secuencia** para recorrerla como en la diapositiva presentada (→ y ←). **Primer paso en el paso de la diapositiva**, en el panel derecho, sitúa los pasos entre las demás animaciones de la diapositiva. En un PDF, cada paso tiene su propia página.

## Exportarlo

- **TikZ**, en la pestaña TikZ del editor o con **Copiar TikZ** en el panel derecho, es TikZ simple en centímetros (con `arrows.meta` y `decorations.markings`), con cada rayo como una ruta que puedes ajustar a mano. **Pasos de Beamer** envuelve cada paso en `\only<…>`.
- **SVG** copia el dibujo como el texto de un archivo SVG.
- La exportación a **PowerPoint (.pptx)** coloca el diagrama en su diapositiva como imagen.

## Qué no incluye

Los diagramas de rayos son óptica geométrica en dos dimensiones: no hay difracción, interferencia ni polarización. Las lentes y los espejos ideales forman imágenes perfectas, salvo que el espejo sea exacto o la lente sea de vidrio. A través del vidrio, la imagen es la paraxial, donde se encuentran los rayos cercanos al eje, y la explicación lo indica.
