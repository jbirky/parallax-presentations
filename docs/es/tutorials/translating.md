---
source: 8fc187bab00e
---

# Traducir presentaciones

Una presentación puede leerse en varios idiomas. Escribes las diapositivas una sola vez, en el **idioma del contenido**, y luego agregas traducciones. Cada traducción guarda su propio texto y, cuando las palabras necesitan más espacio, sus propios tamaños de cuadro. Las diapositivas en sí (su diseño, imágenes, gráficos y animaciones) se comparten, así que un cambio en ellas se ve en todos los idiomas.

Los espectadores eligen un idioma en un menú junto a **Pantalla completa**. Las exportaciones, Live Present y la vista del presentador también permiten elegir idioma.

## Antes de empezar: el idioma del contenido

Las traducciones parten del idioma en que están escritas las diapositivas.

1. Haz clic en **Configuración** en la barra de herramientas del editor.
2. En **Idioma del contenido**, elige el idioma de las diapositivas.

Las presentaciones nuevas toman el idioma en que se muestra Parallax al crearlas. Este ajuste también indica a los lectores de pantalla, los buscadores, la división en sílabas y las fuentes en qué idioma están las diapositivas.

## Agregar un idioma

1. En **Configuración**, busca **Traducciones** y elige un idioma en **Agregar un idioma**.
2. El idioma aparece en la lista con el recuento de sus textos: vigentes, borradores, desactualizados y faltantes.

En el plan Free del sitio alojado, una presentación puede traducirse a un idioma. Pro y Team permiten traducir a todos los que quieras. Una presentación que ya tiene más idiomas los conserva, pero en Free no se pueden agregar más. Parallax autoalojado y la app de escritorio no tienen límite.

Cada idioma de la lista tiene tres acciones:

| Acción | Qué hace |
| --- | --- |
| **Revisar** | Abre la tabla de revisión de ese idioma (ver abajo) |
| **Convertir en idioma de origen** | Convierte ese idioma en el texto propio de las diapositivas. El texto de origen anterior se conserva como traducción, así que no se pierde nada. Los textos sin traducción quedan como están y aparecen como faltantes en el idioma anterior |
| **Quitar** | Elimina el idioma con todas sus traducciones y tamaños de cuadro |

## Qué significa el estado de un texto

Cada texto de una traducción tiene uno de cuatro estados:

| Estado | Significado |
| --- | --- |
| **Faltante** | Aún no está traducido. Los espectadores ven el texto de origen en su lugar |
| **Borrador** | Traducido por una máquina (tu navegador, DeepL, Google o una IA) y aún sin revisar |
| **Desactualizado** | Traducido, pero el texto de origen cambió después, así que la traducción puede ya no coincidir |
| **Vigente** | Traducido y revisado |

Cuando un idioma solo tiene borradores y ningún texto revisado, el menú de idiomas del espectador lo marca como **Traducción automática**.

## La tabla de revisión

La tabla de revisión muestra todos los textos de un idioma en el orden de las diapositivas, con su diapositiva, el tipo de elemento en que están, el texto de origen, la traducción y su estado. Se abre a un lado del editor, para que la diapositiva siga a la vista.

Para abrirla, haz una de estas cosas:

- En **Configuración** → **Traducciones**, haz clic en **Revisar** junto a un idioma.
- En el selector **Idioma de edición** de la barra de herramientas, elige **Revisar traducciones**, o haz clic en el recuento **por revisar** que aparece a su lado.

En la tabla:

- **Filtra** por **Estado** (faltante, borrador, desactualizado, vigente) o por **Diapositiva**.
- **Haz clic en una fila** para ver su diapositiva en ese idioma.
- **Escribe en el cuadro de traducción** para redactar o corregir una traducción. Se guarda al salir del cuadro (o al presionar Ctrl+Enter, ⌘+Enter en Mac) y cuenta como revisada (**Vigente**). Si una traducción rompería su texto, se rechaza y el motivo aparece debajo del cuadro. Por ejemplo, se rechaza un gráfico cuyo código ya no se puede interpretar.
- **Confirmar** marca un borrador como revisado. **Confirmar todos los borradores** los marca todos a la vez.
- **Cómo se usa** abre esta página.

## Traducir automáticamente

Los botones de la parte superior de la tabla de revisión traducen de una vez todos los textos **faltantes** y **desactualizados**. Los borradores y los textos vigentes no se tocan. Todo lo que escribe una máquina se guarda como **borrador** para que lo revises. Una traducción desactualizada se reemplaza por el nuevo borrador.

Qué envía y qué conserva cada traductor:

- Los **cuadros de texto** se traducen por partes. Las fórmulas, citas y código que contienen se conservan tal cual.
- Las **notas del orador, el título de la presentación, las secciones del pie de página, las etiquetas de las formas y las preguntas y respuestas de las encuestas** se traducen como texto simple.
- Los **gráficos, diagramas y la notación musical** se escriben en pequeños lenguajes propios, cuya sintaxis un traductor rompería. Por eso se omiten. Tradúcelos a mano en la tabla, o con un chat o agente de IA.

Mientras se traduce, la tabla muestra el progreso y un botón **Detener**. Lo que se tradujo antes de detenerlo se conserva.

### Con tu navegador

**Traducir con tu navegador** usa el traductor integrado en Chrome. Tus textos se traducen en tu propia computadora y no se envían a ningún lado. La primera vez que usas un par de idiomas, Chrome descarga ese modelo de idioma y la tabla muestra cuánto lleva la descarga.

El botón solo aparece cuando el navegador tiene un traductor para ambos idiomas. Otros navegadores muestran un aviso en su lugar.

### Con DeepL o Google, usando tu propia clave

Puedes traducir con **DeepL** o **Google Translate** usando tu propia cuenta en ese servicio. Le pagas directamente al servicio, y ambos tienen un uso gratuito.

1. En la tabla de revisión, haz clic en **Servicios de traducción**.
2. Pega tu clave junto a **DeepL** o **Google** y haz clic en **Guardar**. Parallax primero comprueba la clave con el servicio y, si el servicio la rechaza, te dice por qué.
3. Aparece un botón **Traducir con DeepL** o **Traducir con Google**. Tus claves funcionan en todas tus presentaciones.

Cómo conseguir una clave:

- **DeepL:** regístrate en la [API de DeepL](https://www.deepl.com/pro-api) (el plan Free traduce 500.000 caracteres al mes sin costo) y copia la clave desde [las claves de API de tu cuenta](https://www.deepl.com/your-account/keys). Las claves gratuitas terminan en `:fx`.
- **Google:** en la [consola de Google Cloud](https://console.cloud.google.com), crea un proyecto y vincula una cuenta de facturación. Los primeros 500.000 caracteres al mes son gratis. Luego habilita la **Cloud Translation API** y, en **APIs y servicios** → **Credenciales**, crea una **clave de API**. Restringe la clave a la Cloud Translation API. No la restrinjas por sitio web: las llamadas las hace el servidor de Parallax, no tu navegador.

Tus claves se guardan cifradas y nunca se vuelven a mostrar ni se envían a tu navegador. Para quitar una, abre **Servicios de traducción** y haz clic en **Quitar**. Los textos que traduces se envían al servicio que elijas, según sus propias condiciones. No se le envía nada a menos que agregues una clave y hagas clic en su botón.

Si una traducción se detiene a medias, la tabla dice por qué. Los motivos más comunes son una cuota agotada, una clave rechazada o que el servicio esté ocupado. Los textos traducidos hasta ese momento se conservan.

### Con un chat de IA

Cualquier chat de IA puede traducir, y el proceso de ida y vuelta mantiene cada texto en su lugar:

1. Haz clic en **Copiar para un chat de IA**. Esto copia las instrucciones y todos los textos faltantes o desactualizados, cada uno con un id.
2. Pégalo en el chat. La IA responde con una línea por texto.
3. Haz clic en **Pegar traducciones**, pega la respuesta de la IA y haz clic en **Agregar como borradores**.

Los textos que la IA hizo mal, como un id modificado o un gráfico que ya no se puede interpretar, aparecen como rechazados, cada uno con su motivo. El resto se guarda como borradores.

### Con un agente de IA (Claude y otras apps MCP)

Si conectaste una app de IA a Parallax (consulta [Agentes de IA: Claude y MCP](./ai-agents.md)), puedes pedirle que traduzca una presentación. Por ejemplo: "Traduce mi charla *Manchas estelares* al español". Lee los textos con `get_translatable`, los escribe como borradores con `set_translations` y puede revisar el resultado con `check_deck` para detectar texto que se sale de su cuadro. Puedes ver cómo llegan los borradores a la tabla de revisión y luego revisarlos como de costumbre.

## Editar en otro idioma

El selector **Idioma de edición** de la barra de herramientas muestra las diapositivas en una de sus traducciones. Mientras editas una traducción:

- Un aviso indica qué idioma estás editando. Desde ahí puedes usar **Cambiar a** para volver al idioma de origen.
- Solo puedes cambiar las **palabras** y el **tamaño y la posición de los cuadros**. Cada idioma guarda los suyos, así que una frase más larga en alemán puede tener un cuadro más ancho sin mover nada en inglés. Cualquier otro cambio, como agregar una diapositiva o cambiar una imagen, se rechaza con un recordatorio para volver al idioma de origen.
- Un texto seleccionado muestra su estado. Ahí puedes **Confirmar** un borrador, o **Mostrar** el texto de origen junto a él.

## Cuando cambian las diapositivas

Si editas el texto de origen, sus traducciones pasan a estar **desactualizadas**. No se eliminan: los espectadores siguen viendo la traducción anterior hasta que la actualices. Para ponerte al día, abre la tabla de revisión y filtra por **Desactualizado** para corregirlas a mano, o vuelve a usar un traductor, que solo rehace los textos faltantes y desactualizados.

## Presentar y compartir en varios idiomas

**El menú de idiomas del espectador.** Un enlace compartido, una presentación de ejemplo y la ventana **Presentar** del editor muestran un botón de idioma junto a **Pantalla completa** siempre que la presentación tenga traducciones. Al elegir un idioma, el espectador sigue en la misma diapositiva. Un enlace compartido recuerda la elección del espectador la próxima vez que lo abra.

**En qué idioma se abre un enlace.** De forma predeterminada, un enlace compartido se abre en el idioma del espectador, si la presentación lo tiene, y si no, en el idioma de origen. Para que se abra en un idioma para todos, abre **Compartir** y elígelo en **Se abre en**. Los espectadores igual pueden cambiarlo desde el menú. Para enlazar tú mismo a un idioma, agrega `?lang=` y el código del idioma al enlace, por ejemplo `?lang=es`.

**Live Present.** Los teléfonos del público muestran las encuestas y sus preguntas en el idioma del teléfono cuando la presentación lo tiene. Todos votan en la misma encuesta, así que los resultados se combinan.

**La vista del presentador.** Cuando presentas en una traducción, la vista del presentador indica **Presentando en** ese idioma y muestra las notas del orador en él. Usa **Mostrar las notas en** el idioma de origen para leer tus notas originales.

## Exportaciones

En el menú **Exportar**, **Idioma** elige el idioma de las exportaciones a PDF, PowerPoint, HTML y GitHub. **HTML sin conexión, todos los idiomas** crea un solo archivo que funciona sin internet y tiene el mismo menú de idiomas que un enlace compartido.

## Consejos

- Las traducciones a idiomas que se escriben de derecha a izquierda, como el árabe y el hebreo, se disponen de derecha a izquierda. Las fuentes para chino, japonés, coreano y árabe se cargan cuando una diapositiva las necesita.
- Las traducciones automáticas son un punto de partida. Lee cada borrador en su diapositiva, ya que una traducción más larga puede no caber en su cuadro. Ensancha el cuadro en ese idioma o acorta el texto.
- Las traducciones se guardan dentro de la presentación, así que se guardan con ella y quedan en su historial de versiones.
