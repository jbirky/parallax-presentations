---
source: 1c7a4f39fbe1
---

# Citas y bibliografía

Parallax tiene un gestor de citas integrado que te permite importar referencias desde archivos BibTeX o desde tu biblioteca de Zotero, insertar marcadores de cita en el texto, completar automáticamente las citas de imágenes y moléculas, y generar una diapositiva de referencias al final de tu presentación.

## Abrir el gestor de bibliografía

Elige **Herramientas › Citas y bibliografía…** para abrir la bibliografía. También puedes abrirla desde el botón **Configuración** de la esquina superior derecha (la configuración de la presentación), con **Administrar bibliografía**.

La ventana tiene tres pestañas:

- **Biblioteca**: busca, consulta, reordena y cita las referencias que importaste
- **Importar BibTeX**: pega o sube un archivo `.bib`
- **Zotero**: conéctate a tu biblioteca de Zotero e importa elementos

## Importar referencias

### Desde un archivo BibTeX

1. Abre la ventana de bibliografía y ve a la pestaña **Importar BibTeX**.
2. Haz clic en **Subir archivo .bib** para seleccionar un archivo, o pega las entradas BibTeX directamente en el área de texto.
3. Haz clic en **Importar entradas**. Los artículos que ya están en tu biblioteca se omiten, y la pestaña Biblioteca muestra cuáles se omitieron (consulta [Duplicados](#duplicates)).

Se admiten los tipos de entrada BibTeX estándar: `@article`, `@inproceedings`, `@book`, `@incollection`, `@phdthesis`, `@techreport`, `@misc` y más.

### Desde Zotero

1. Abre la ventana de bibliografía y ve a la pestaña **Zotero**.
2. Escribe tu **ID de usuario numérico** y tu **clave de API**. Puedes encontrar ambos en [zotero.org/settings/keys](https://www.zotero.org/settings/keys). El ID de usuario es el número que aparece en la parte superior de esa página (no tu nombre de usuario).
3. Haz clic en **Conectar con Zotero**. Se cargarán tus colecciones y elementos.
4. Explora tu biblioteca o busca por título, autor o año. Usa el menú desplegable de colecciones para filtrar por carpeta.
5. Haz clic en **Importar** junto a cada elemento, o en **Importar todos los visibles** para agregar todo lo que hay en la página actual.

::: tip
Los elementos de Zotero que ya están en tu bibliografía muestran la etiqueta "Agregado" para que no importes duplicados por error. Un elemento muestra "En la biblioteca" cuando el mismo artículo llegó por otra vía, por ejemplo desde un archivo .bib con otra clave; pasa el cursor sobre él para ver con qué entrada coincide.
:::

### Duplicados

Un artículo importado dos veces, por ejemplo una vez desde un archivo .bib y otra desde Zotero, aparecería dos veces en la diapositiva de referencias, ya que las dos copias tienen claves de cita distintas. Por eso Parallax compara artículos, no solo claves: dos entradas son el mismo artículo si tienen el mismo DOI o, cuando alguna no tiene DOI, el mismo título y año. Las mayúsculas, las llaves, la puntuación y los acentos de los títulos no importan. Dos entradas con DOI distintos siempre se mantienen separadas, así que un preprint y su versión publicada pueden aparecer ambos.

Al importar se omite cualquier entrada que ya esté en la biblioteca según este criterio. Las copias que ya están en una biblioteca se marcan en la pestaña Biblioteca con **duplicado de** y la clave de la primera copia. Quita la copia que tus diapositivas no citan, la que muestra un guion en lugar de un número; si ambas están citadas, quita la marcada y cita la otra en su lugar.

## Estilos de cita

Elige entre dos estilos en la pestaña **Configuración** de la ventana de bibliografía:

| Estilo | Ejemplo | Descripción |
|---|---|---|
| Numerado | [1], [2], [3] | Números del índice de citas (consulta [Configuración](#settings)) |
| Autor-año | (Smith, 2020) | Apellido del primer autor y año |

## Insertar citas en el texto

1. Haz clic en un **elemento de texto** de tu diapositiva para que el cursor quede activo.
2. Abre la bibliografía (**Herramientas › Citas y bibliografía…**).
3. En la pestaña **Biblioteca**, haz clic en el botón **Citar** junto a la referencia que quieres insertar.
4. Se inserta un marcador de cita con formato (p. ej., `[1]` o `(Smith et al., 2020)`) en la posición del cursor. Es una sola pieza, como una ecuación: se mueve y se elimina completa, y recuerda qué entrada cita.

::: warning
Debes estar editando un elemento de texto antes de abrir la ventana. Si no hay un cursor de texto activo, el botón Citar no tiene dónde insertar el marcador.
:::

## Citas de imágenes y moléculas

Cuando seleccionas una imagen o una molécula, el panel derecho muestra una sección **Cita** con los campos Texto y Enlace. Estos campos se integran con tu bibliografía:

1. Selecciona una imagen o una molécula en el lienzo.
2. En el panel derecho, busca la sección **Cita**.
3. Empieza a escribir el nombre de un autor, un título, un año o una clave BibTeX en el campo **Texto**.
4. Aparece un menú desplegable con las entradas de la bibliografía que coinciden. Haz clic en una para seleccionarla.
5. El campo de texto se completa automáticamente con el autor y el año (p. ej., "Smith et al. (2020)"), y el campo de enlace se completa con la URL del DOI del artículo.
6. Si ninguna entrada de la bibliografía coincide, puedes escribir el texto que quieras.

Un pie de imagen creado a partir de una entrada sigue citando esa entrada aunque edites su texto. Debajo de los campos, **Cita …** indica cuál es; haz clic en **×** ahí para dejar de citarla. Si borras el campo Texto, también se olvida.

Una molécula de PubChem puede obtener su cita automáticamente: consulta [Citar PubChem](/tutorials/molecules#citing-pubchem).

El modo de visualización de la cita puede ser **Barra de leyenda** (debajo de la imagen) o **Referencia lateral** (texto vertical en el borde derecho de la diapositiva).

## Diapositiva de referencias

Cuando tus diapositivas citan al menos una entrada, se genera automáticamente una diapositiva de **Referencias** al final de tu presentación. No necesitas crearla ni mantenerla a mano.

La diapositiva de referencias incluye:

- Entradas de referencia numeradas con autor, año, título, revista o lugar de publicación, volumen y páginas
- Enlaces DOI en los que se puede hacer clic cuando están disponibles y, si no, un enlace a la URL de la entrada, con el nombre de su sitio (para un registro de PubChem, `pubchem.ncbi.nlm.nih.gov`)
- Diseño automático en dos columnas cuando hay más de 8 referencias

Solo se indexan las entradas que realmente citas. Una entrada que está en la biblioteca
sin citar no recibe número y no aparece en la diapositiva: la pestaña Biblioteca muestra un guion
en lugar de un número para ella, y el encabezado indica cuántas de tus entradas están
citadas.

Aparece como la última diapositiva en todos los lugares donde aparece la presentación: en el modo de presentación, los enlaces para compartir
y el visor en vivo, y en las exportaciones a HTML y a PDF. En el editor es la última del
panel de diapositivas, marcada como **REF**; selecciónala para ver una vista previa, marcada como
**Generada automáticamente**. No se puede editar: para cambiar lo que dice, edita tu
bibliografía, no la diapositiva. La única exportación que la omite es PowerPoint,
que no puede incluir una lista de referencias con formato y enlaces.

## Configuración

La pestaña **Configuración** de la ventana de bibliografía contiene las dos opciones que determinan
cómo se numeran las citas.

**Estilo de cita**: números del tipo `[1]` o `(Autor, Año)`.

**Orden del índice**: cómo se asignan los números:

| Orden | Numeración |
|-------|-----------|
| Orden de presentación | Según aparecen las citas por primera vez: diapositiva por diapositiva y, dentro de cada diapositiva, de arriba abajo y de izquierda a derecha |
| Orden alfabético | Por apellido del primer autor, luego por año y luego por título |

Debajo de las dos opciones, la pestaña muestra el índice: cada entrada citada con
el número que tiene en ese momento, para que veas al instante el efecto de un cambio.

El orden de las entradas en la pestaña **Biblioteca** ya no afecta la numeración;
solo sirve para organizar tu biblioteca.

### Cómo se mantienen sincronizados los marcadores

Un marcador de cita insertado con **Citar** recuerda *a qué* entrada apunta, no
solo el número que mostraba en ese momento. Si cambias el estilo o el orden, todos los
marcadores se actualizan, en el lienzo y en todas las exportaciones.

Los marcadores creados antes de esta función, y cualquier `[1]` que hayas escrito a mano, solo tienen
un número. La pestaña Configuración los detecta y ofrece **Vincular y renumerar marcadores**,
que asocia cada uno con la entrada a la que apuntaba su número en la biblioteca y
lo incorpora al índice.

## Administrar tu bibliografía

En la pestaña **Biblioteca** de la ventana de bibliografía:

- **Busca** con el cuadro que está sobre la lista: busca en el título, los autores, el año, la revista y la clave de cita, y cada palabra que escribas debe aparecer en algún lugar de la entrada, en cualquier orden (`brown 2016` encuentra Brown et al. 2016). Los acentos no importan, así que `schrodinger` encuentra Schrödinger. Presiona Esc para borrarla. Las flechas se desactivan durante la búsqueda, ya que las entradas vecinas pueden estar ocultas.
- **Reordena** las entradas con los botones de flecha arriba/abajo. Esto ordena la biblioteca en sí; la numeración sigue el orden del índice definido en **Configuración**.
- **Quita** una entrada haciendo clic en el botón X. Si tus diapositivas la citan, sale del índice y de la diapositiva de referencias, y sus marcadores conservan la última etiqueta que mostraron, así que cita otra entrada en su lugar. El número junto a cada entrada indica si está citada: un guion significa que no lo está.
- **Cita** una entrada haciendo clic en el botón Citar (cuando estás editando un elemento de texto).

Los cambios se guardan automáticamente con tu presentación.
