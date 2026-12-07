---
source: 692eeb26904e
---

# Colaboradores de IA

Dale a una app de chat con IA, como Claude o ChatGPT, un enlace a una de tus presentaciones, y la IA trabaja en ella contigo mientras conversan: "¿qué le falta a esta charla?", "convierte mi esquema en diapositivas", "haz más concisa la diapositiva 4". Aparece en la presentación como un editor más, y sus cambios se ven a medida que los hace. Los enlaces de colaborador de IA son parte de la versión en la nube de Parallax.

## Crear un enlace

1. Abre la presentación y haz clic en **Compartir**, junto a **Presentar**, arriba a la derecha.
2. Elige **Enlace de colaborador de IA…**.
3. Ponle un nombre al enlace, como "Claude", y elige cuánto dura: 7, 30 o 90 días, o para siempre.
4. Haz clic en **Crear enlace** y luego en **Copiar**.

El enlace se muestra una sola vez. Si lo pierdes, crea uno nuevo y revoca el anterior.

## Agregar el enlace a tu app de IA

| App | Dónde va el enlace |
|-----|---------------------|
| Claude (claude.ai y Claude Desktop) | **Customize › Connectors › Add › Add custom connector**. Pega el enlace y elige **No sign-in**. |
| Claude Code | `claude mcp add --transport http parallax <link>` |
| ChatGPT (en la web) | **Plugins › + › Add custom MCP server**. Pega el enlace como **Server URL**, elige **No authentication** y créalo como plugin. |
| Otras apps | Cualquier app que acepte un servidor MCP remoto por su URL, sin autenticación. |

Algunas cosas que debes saber:

- El plan gratuito de Claude permite un conector personalizado, así que una presentación a la vez.
- En los planes Team y Enterprise de Claude, solo un Owner puede agregar conectores, y se agregan para todos en la organización. Agrega los enlaces a una cuenta personal.
- El plan gratuito de ChatGPT también puede agregar un enlace como plugin. Escribe **@** y elige el plugin en cada mensaje en el que quieras que lo use. En los espacios de trabajo Business y Enterprise, solo los administradores pueden agregar plugins.
- Si en cambio pegas el enlace en un mensaje del chat, abre una página con la presentación como texto, que la IA puede leer pero a través de la cual no puede conectarse.

## Qué puede hacer la IA

Una vez agregado el enlace, la IA tiene herramientas para leer la presentación y para cambiarla:

| Herramienta | Qué hace |
|------|--------------|
| `get_deck` | Lee el esquema: el número, título, diseño y minutos de cada diapositiva, lo que contiene, y un resumen de sus notas de esquema y del orador |
| `get_slide` | Lee una diapositiva completa: cada elemento con su posición y tamaño, su texto, qué pasa al hacer clic en él, y advertencias de todo lo que sobresale de los bordes de la diapositiva o se superpone |
| `get_theme` | Lee el tema: sus colores, fuentes y estilos de texto, la hoja de estilos de la presentación con las reglas que se hayan omitido, y a qué puede apuntar una hoja de estilos |
| `render_slide` | Ve una diapositiva como imagen, tal como se ve al presentar con todos sus pasos visibles, para comprobar cómo quedaron sus cambios |
| `render_deck` | Ve todas las diapositivas a la vez, pequeñas y numeradas, para revisar una presentación completa de un vistazo |
| `check_deck` | Enumera los problemas de cada diapositiva sin dibujarlas: texto que sobresale de los bordes o se superpone, diapositivas sin título o con demasiadas palabras, texto pequeño, imágenes sin texto alternativo, y citas, notas del orador y minutos que faltan |
| `show_deck` | Te muestra la presentación en el chat, en vivo, en las apps que lo permiten (ver abajo); en las demás, te da un enlace para abrirla en el editor |
| `list_datasets` | Lee los conjuntos de datos vinculados a la presentación (**Herramientas › Conjuntos de datos…**): sus columnas, tamaños y primeras filas |
| `add_slide`, `update_slide` | Agrega una diapositiva con un diseño, o cambia una: su diseño, título, subtítulo y texto principal, notas del orador, minutos y fondo |
| `move_slide`, `delete_slide` | Mueve o elimina una diapositiva |
| `add_element`, `update_element`, `delete_element` | Agrega un cuadro de texto, forma, gráfico, ecuación, tabla, bloque de código, imagen LaTeX o TikZ, línea de tiempo, encuesta al público, inserción HTML o diagrama; mueve, cambia el tamaño o elimina cualquier elemento; cambia el contenido de uno |
| `add_image`, `request_upload` | Agrega una imagen, con texto alternativo: desde una dirección web pública, como un archivo pequeño que crea ella misma, o desde un archivo enviado a una dirección de subida de un solo uso (Claude Code lo envía con `curl`). Las imágenes se guardan con los archivos subidos de la presentación, en el almacenamiento de su propietario. Un archivo de datos enviado de la misma forma se convierte en un conjunto de datos |
| `add_dataset` | Agrega datos (CSV, TSV o JSON) como uno de tus conjuntos de datos, vinculado a la presentación para que sus gráficos los representen. Nunca reemplaza un conjunto de datos tuyo: si el nombre ya existe, se le agrega `_2` |
| `get_element_guide` | Lee cómo describir un gráfico o diagrama: sus campos, plantillas y un ejemplo |
| `update_outline` | Cambia las notas de esquema, los minutos y la sección de una diapositiva, nunca lo que hay en ella |
| `update_deck` | Cambia el título, tema, fuente, estilos de texto (el tamaño de los títulos, encabezados y texto principal, y la fuente y el grosor de los encabezados), los colores y la hoja de estilos propios de la presentación (como los configuran las pestañas Personalizar y CSS del panel Temas), la transición y la duración de la charla |
| `import_beamer` | Convierte código fuente de LaTeX Beamer en diapositivas, como lo hace **Archivo › Importar › LaTeX Beamer…**, con las referencias que cita |
| `apply_edits` | Hace varios de estos cambios a la vez, todos o ninguno |

La IA llena las diapositivas a través de sus diseños, así que su texto queda en los lugares del diseño y se reduce para caber. Escribe en Markdown, con `$…$` para matemáticas y `[@key]` para citas. La tinta que dibujaste al presentar y tus ensayos nunca se leen ni se cambian.

Además de texto, la IA puede agregar y cambiar gráficos (2D y 3D, controles deslizantes, campos vectoriales y datos de tus conjuntos de datos), ecuaciones con partes etiquetadas, tablas, código, imágenes LaTeX y TikZ, líneas de tiempo, visores de imágenes (zoom profundo y comparación), inserciones HTML con tu propio JavaScript (por ejemplo, un gráfico de JSXGraph o D3), diagramas de circuitos, de Feynman, lógicos, de cuerpo libre, de Venn, de tiempos, de rayos, de geometría y de redes neuronales, diagramas de Gantt, notación musical, la tabla periódica y armónicos esféricos. Sus gráficos y diagramas se verifican como lo hacen sus editores, así que un error se detecta antes de llegar a la diapositiva, y puede mirar una diapositiva para ver cómo quedó. Los diagramas suelen partir de las mismas plantillas que ofrecen sus editores.

Una inserción HTML que escribe la IA se ejecuta aislada del resto de la presentación, igual que una que pegas tú. Puede agregar imágenes, pero no videos, moléculas ni plugins; los describe y tú los agregas. Sin embargo, sí puede moverlos y cambiarles el tamaño. Cambiar un cuadro de texto reemplaza todo su texto, así que se pierden los colores y tamaños aplicados a mano dentro de él.

## Verla trabajar

Mientras la IA trabaja, aparece entre los avatares en la parte superior del editor, con el nombre del enlace y un ícono de bot, en la diapositiva en la que está trabajando. Haz clic en ella para ir a esa diapositiva. Los elementos que acaba de cambiar se resaltan con un contorno y su nombre. Desaparece de los avatares dos minutos después de detenerse.

Sus cambios llegan a todas las copias abiertas de la presentación al instante, como los de otros editores.

También puedes verla en el chat. En las apps que muestran MCP Apps, entre ellas claude.ai y ChatGPT, `show_deck` abre la presentación en un visor debajo del mensaje de la IA. Unos segundos después de cada cambio, el visor se recarga en la diapositiva que cambió la IA. Desmarca **Seguir cambios** para quedarte en la diapositiva en la que estás. La IA sabe qué diapositiva estás mirando, así que "acorta este título" se refiere a esa diapositiva. **Abrir en el editor** abre la presentación en Parallax, y **Pantalla completa** ocupa toda la ventana del chat, si la app lo permite. El visor muestra la presentación tal como se presenta, desde un enlace que deja de funcionar a la media hora; obtiene uno nuevo por sí solo. Deja de seguir los cambios si se revoca el enlace.

Algunas apps no permiten que el visor muestre páginas de parallax-presentations.com en el chat; Claude no lo permite para la mayoría de los conectores que agregas tú. En esos casos, el visor dibuja la presentación por sí mismo, a partir de los mismos archivos. Los elementos que muestran otra página en un marco, como los plugins y los sitios web insertados, quedan en blanco; **Abrir en el editor** los muestra.

- **Deshacer una sesión.** Antes del primer cambio de la IA tras media hora sin cambios, se guarda una versión llamada "Antes de las ediciones de Claude" (con el nombre del enlace). Para deshacer la sesión, restaura esa versión en **Historial**. Cada presentación conserva las cinco más recientes de estas versiones.
- **Lo que estás escribiendo es tuyo.** La IA no puede cambiar un cuadro de texto en el que estás escribiendo, ni un elemento cuyo editor tienes abierto. Se le indica quién lo tiene, así que puede esperar o trabajar en otra cosa.

## Administrar los enlaces

Vuelve a elegir **Compartir › Enlace de colaborador de IA…** para ver todos los enlaces a la presentación, cuándo vence cada uno y cuándo se usó por última vez.

| Para | Haz esto |
|----|---------|
| Que un enlace dure 30 días más | Haz clic en su botón de renovar. El enlace sigue siendo el mismo. |
| Que un enlace deje de funcionar | Haz clic en su botón de revocar. La app de IA pierde el acceso al instante. |

Una presentación puede tener hasta 10 enlaces. Solo el propietario puede crearlos, renovarlos o revocarlos; los editores no los ven.

## Mantener los enlaces privados

Cualquier persona que tenga un enlace puede leer y cambiar la presentación a través de él, así que trátalo como una contraseña. No lo pegues en ningún lugar público y revócalo cuando termines. Los enlaces que vencen son la opción más segura.

Si una app de IA dice que el enlace no funciona, es porque se revocó, venció o la presentación se eliminó. Crea uno nuevo.
