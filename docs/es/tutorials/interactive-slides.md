---
source: 7801c92541a5
---

# Enlaces y acciones al hacer clic o pasar el puntero

Crea diapositivas que respondan a clics y al paso del puntero, como un sitio web: botones que saltan a otra diapositiva, texto que enlaza a una diapositiva, pestañas que cambian lo que se muestra, elementos que aparecen al hacer clic, etiquetas que aparecen mientras el puntero está sobre una parte de un diagrama, y tarjetas que se dan vuelta o respuestas que se ponen verdes. Las acciones al hacer clic y al pasar el puntero funcionan al presentar, en los archivos HTML exportados y en los enlaces para compartir.

## Enlazar texto a una diapositiva

1. Haz doble clic en un elemento de texto y selecciona las palabras que quieres enlazar.
2. Haz clic en **Agregar enlace** en la barra de herramientas de texto, o presiona `Ctrl+K`.
3. Elige **Diapositiva** en la parte superior del cuadro de diálogo, selecciona la diapositiva y haz clic en **Insertar**.

Los enlaces a diapositivas apuntan a la diapositiva en sí y no a su posición, así que siguen funcionando cuando reordenas las diapositivas. Elige **Página web** para enlazar a una dirección web.

## Acciones al hacer clic

Cualquier elemento puede hacer algo cuando se hace clic en él al presentar:

1. Selecciona el elemento.
2. En el inspector de la derecha, abre la pestaña **Animar** y busca **Interacciones**.
3. Elige qué pasa en **Al hacer clic**:

| Al hacer clic | Qué hace |
|----------|--------------|
| Ir a la diapositiva | Salta a la diapositiva que elijas |
| Diapositiva siguiente, Diapositiva anterior | Avanza o retrocede una diapositiva |
| Mostrar, ocultar o cambiar elementos | Muestra, oculta o alterna otros elementos de la misma diapositiva, o los pone en [estados](#states) |
| Abrir página web | Abre una dirección `https://`, `http://` o `mailto:`, en una pestaña nueva a menos que desmarques **Abrir en una pestaña nueva** |

Los elementos con una acción al hacer clic tienen una pequeña insignia azul en el lienzo, como **↗ Diapositiva** o **◐ Mostrar/ocultar**, y los que tienen una acción al pasar el puntero dicen **◑ Al pasar**.

Al presentar, los elementos en los que se puede hacer clic muestran un puntero y responden cuando pasas el puntero sobre ellos. **Estilo al pasar el puntero** define cómo: **Iluminar** (predeterminado), **Elevar**, **Agrandar** o **Nada**. También se puede llegar a ellos con `Tab` y activarlos con `Enter` o `Space`.

Algunas cosas que conviene saber:

- Una acción al hacer clic en un elemento agrupado se aplica a todo el grupo, así que funciona en cualquier parte de un botón agrupado.
- Los HTML insertados, los bocetos de p5.js, los videos, los audios, los dibujos y los complementos reciben sus propios clics, por lo que no admiten acciones al hacer clic ni al pasar el puntero. Un clic o el paso del puntero sobre otro elemento sí puede mostrarlos u ocultarlos.
- Una imagen con **Clic para ampliar** o **Texto emergente** hace eso al hacer clic. Desactiva esas opciones para darle otra acción al hacer clic.
- Si el texto de un elemento en el que se puede hacer clic contiene un enlace, se sigue el enlace en lugar de la acción del elemento.

## Acciones al pasar el puntero

Un elemento también puede mostrar u ocultar otros mientras el puntero está sobre él:

1. Selecciona el elemento.
2. En **Interacciones**, cambia **Al pasar el puntero** a **Mostrar, ocultar o cambiar elementos**.
3. Pon cada elemento de la lista en **Mostrar** u **Ocultar**.

Al presentar:

- Lo que se muestra u oculta al pasar el puntero vuelve a como estaba cuando el puntero sale del elemento. Antes espera un momento, para que el puntero pueda cruzar un espacio hasta una tarjeta que se muestra, y la tarjeta se queda mientras el puntero esté sobre ella.
- Llegar al elemento con `Tab` también activa su acción al pasar el puntero.
- En una pantalla táctil, un toque activa la acción y un segundo toque la desactiva, igual que un toque en otro lugar. Si el elemento también tiene una acción al hacer clic, un toque ejecuta la acción al hacer clic.
- El paso del puntero se superpone a lo que hicieron los clics: un elemento que un clic ocultó se muestra mientras el puntero lo muestre, y luego vuelve a ocultarse.

### Puntos interactivos

Para agregar un punto interactivo ya configurado, abre **Insertar** en la barra de herramientas y, en **Interactivo**, haz clic en **Punto interactivo**. Esto agrega un marcador redondo y una tarjeta que se muestra mientras el puntero está sobre el marcador. Haz doble clic en el texto de la tarjeta para editarlo, y arrastra el marcador y la tarjeta adonde quieras. El cuadro y el texto de la tarjeta están agrupados, así que se mueven juntos.

## Mostrar y ocultar elementos

**Mostrar, ocultar o cambiar elementos** lista todo lo que hay en la diapositiva. Pon cada uno en **Mostrar**, **Ocultar** o **Alternar** (al hacer clic), o déjalo en **—**. Un grupo cuenta como una sola entrada, y al hacer clic en un nombre se selecciona ese elemento. La lista de una acción al pasar el puntero no incluye el propio elemento.

Para que algo aparezca solo al hacer clic o pasar el puntero, selecciónalo y marca **Oculto hasta que un clic o el puntero lo muestre**, por ejemplo en una respuesta que revela un botón "Mostrar respuesta". Si nada en la diapositiva lo muestra, el panel lo indica.

Al presentar, los elementos aparecen y desaparecen con un fundido, y cada vez que vuelves a una diapositiva, empieza otra vez como estaba.

## Pestañas

Para agregar pestañas ya configuradas:

1. Abre **Insertar** en la barra de herramientas y, en **Interactivo**, abre **Pestañas**.
2. Haz clic en **2 pestañas**, **3 pestañas** o **4 pestañas**.

Esto agrega una fila de botones de pestaña sobre un panel. Al hacer clic en una pestaña se muestra su propio texto, con una barra debajo de la pestaña, y se oculta el texto de las demás. Primero se muestra la pestaña 1.

- Para cambiar el nombre de una pestaña, selecciónala y cambia **Texto de la etiqueta** en el panel Propiedades.
- Haz doble clic en el texto de una pestaña para editarlo.
- Para mover todo el componente, arrastra un cuadro de selección a su alrededor. Sus partes no están agrupadas, porque un grupo comparte una sola acción al hacer clic.

## Estados

Un elemento puede tener estados: otros aspectos a los que cambia con un clic o al pasar el puntero, con una transición suave. Un estado puede cambiar la posición, el tamaño, la rotación, la escala y la opacidad del elemento, darlo vuelta, cambiar el color del relleno, el contorno y la etiqueta de una forma, cambiar los filtros de una imagen y ponerlo delante de todo lo demás. El estado de una forma también puede convertirla en otra forma, como un círculo que se vuelve una estrella: se transforma de un contorno al otro.

### Grabar un estado

1. Selecciona el elemento.
2. En **Interacciones**, junto a **Estados**, haz clic en **+ Estado**. Una barra encima de la diapositiva indica que se está grabando el estado.
3. Mueve, cambia el tamaño, gira o cambia el color del elemento en el lienzo o en el panel Propiedades. Estos cambios se guardan en el estado, y el elemento en sí queda como estaba. El cuadro del estado también define cuánto **Dura**, su aceleración (**Resorte** se pasa un poco), **Voltear horizontalmente**, **Dar vuelta**, **Escala** y **Delante de todo**, y en una forma, su **Forma** en el estado (no en las líneas).
4. Haz clic en **Predeterminado**, haz clic en **Listo** o presiona `Esc` para terminar.

Haz clic en el nombre de un estado para grabar más cambios en él, y en **Predeterminado** para editar el elemento en sí. **Empieza como** define el estado en que está cada vez que se abre su diapositiva. **Borrar cambios** vacía un estado y **Eliminar estado** lo quita. Un elemento puede tener hasta 8 estados.

### Poner elementos en estados

Con **Al hacer clic** o **Al pasar el puntero** en **Mostrar, ocultar o cambiar elementos**, la lista que aparece debajo tiene una parte **Estados** con cada elemento que tiene estados, incluido este. Elige el estado en que lo pone un clic o el paso del puntero, o **Predeterminado**. Un clic también puede **Alternar** un estado (entre ese y **Predeterminado**) o pasar al **Estado siguiente** en orden. El estado de una acción al pasar el puntero se revierte cuando termina, igual que lo que muestra y oculta.

Al presentar, cada estado entra con su propia duración y aceleración, y vuelve a **Predeterminado** con la duración del estado del que sale. Cada vez que vuelves a una diapositiva, sus elementos empiezan otra vez en su primer estado. Si el espectador tiene activado el movimiento reducido en la configuración de su sistema, los estados cambian de inmediato.

### Cambiar estados paso a paso

Un elemento también puede cambiar de estado a medida que avanzas por la diapositiva con `→`, `Space` o un control remoto, como un fragmento:

1. Selecciona el elemento, que necesita al menos un estado.
2. En **Estados**, haz clic en **+ Paso**. Aparece una fila **En el paso 1 → Estado**.
3. Define el número de paso y el estado al que pasa en ese paso, o **Predeterminado**.

Los pasos se cuentan junto con los fragmentos de la diapositiva: un elemento que cambia de estado en el paso 2 lo hace con la misma pulsación que los fragmentos numerados 2. Un paso sin fragmentos tiene su propia pulsación. Retroceder deshace el cambio, y volver a la diapositiva desde la siguiente la muestra como estaba al final. La **Línea de tiempo** lista los cambios de estado con los fragmentos de cada paso, marcados con ◆, y un PDF tiene una página por cada paso con los elementos en los estados de ese momento.

### Ajustes predefinidos con estados

- **Interactivo ▾ → Tarjeta giratoria** agrega un frente y un reverso que se dan vuelta, en 3D, al hacer clic. Están agrupados, y al hacer clic en la tarjeta se selecciona la cara que ves: cambia su texto con **Texto de la etiqueta**. Para editar el reverso, elige el nombre de la tarjeta en **Mostrar en el lienzo**, que muestra la diapositiva después de hacer clic en la tarjeta.
- **Interactivo ▾ → Respuestas de cuestionario** agrega una pregunta y tres respuestas. Al hacer clic en la primera, se pone verde, y las otras se ponen rojas.
- **Ampliar al hacer clic**, en **Estados** para un elemento que no tiene ninguno, agrega un estado **Ampliado** que lleva el elemento al centro de la diapositiva, más grande y delante, y un clic que lo alterna.

## Líneas de tiempo de eventos

Un elemento de línea de tiempo dibuja eventos con fecha a lo largo de una línea.

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Línea de tiempo**.
2. Selecciónala y, en el panel de la derecha, define sus fechas de **Inicio** y **Fin** y el **Espaciado de marcas** (Auto, o cada 1, 10, 100 o 1000 años; los periodos largos pasan a años completos).
3. En **Eventos**, dale a cada uno una fecha, una **Etiqueta** y, si quieres, una descripción y una imagen, y ponlo encima o debajo de la línea.

Al presentar, hacer clic en un evento que tiene una imagen o una **Descripción detallada (al ampliar)** lo abre sobre la línea de tiempo, más grande; haz clic otra vez para cerrarlo. Los colores de **Línea**, **Puntos** y texto y el **Tamaño de fuente** están en el mismo panel.

## Editar diapositivas con elementos ocultos

En una diapositiva donde los clics o el paso del puntero muestran u ocultan cosas o cambian estados, la barra **Mostrar en el lienzo** encima de la diapositiva define qué muestra el lienzo:

- **Al abrirse**: la diapositiva antes de cualquier clic o paso del puntero, que es la opción predeterminada
- El nombre de un elemento en el que se puede hacer clic, como **Pestaña 2**: la diapositiva después de ese clic
- **Al pasar:** y el nombre de un elemento, como **Al pasar: i**: la diapositiva mientras el puntero está sobre ese elemento
- **Todo**: todos los elementos, con los que empiezan ocultos atenuados, y cada uno tal como es y no en un estado

Los elementos se muestran en el estado en que estarían, excepto el que seleccionaste, que se muestra tal como es para que puedas editarlo. Al seleccionar una pestaña o el marcador de un punto interactivo, se cambia a su vista, para que puedas editar el texto de cada pestaña, o la tarjeta de un punto interactivo, sin las demás encima. Esto solo cambia lo que muestra el editor y no se guarda con la presentación.

## Dónde funcionan las acciones al hacer clic y al pasar el puntero

| Dónde | Acciones al hacer clic y al pasar el puntero |
|-------|---------------|
| Presentar | Sí |
| Exportar HTML, Exportar HTML sin conexión | Sí |
| Enlaces para compartir, GitHub Pages | Sí |
| Exportar PDF | Los enlaces a diapositivas y las acciones al hacer clic enlazan a la página correcta, y las acciones de página web se convierten en enlaces web. Cada diapositiva se imprime como se abre, sin acciones al pasar el puntero, y cada elemento en su primer estado; cada paso tiene su propia página. |
| Exportar PPTX | No |

**Vista previa de la diapositiva** muestra solo la diapositiva actual, así que sirve para probar mostrar y ocultar, pero ahí los enlaces a otras diapositivas no llevan a ningún lado.

::: tip
Al presentar, la barra de direcciones muestra la diapositiva actual como `#/s-…` en lugar de un número. Esa dirección apunta a la misma diapositiva incluso después de reordenar la presentación, así que puedes compartirla sin problema.
:::

Si eliminas una diapositiva a la que algo enlaza, primero se te pide confirmación. Duplicar diapositivas, importar diapositivas de otra presentación y crear una presentación a partir de una plantilla conservan los enlaces y el funcionamiento de mostrar y ocultar.
