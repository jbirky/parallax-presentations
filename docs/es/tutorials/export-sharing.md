---
source: fb9f8c0b9afb
---

# Exportar y compartir

Parallax admite varios formatos de exportación para que puedas compartir tu presentación en cualquier contexto: en vivo en la web, sin conexión en un congreso o insertada en un documento.

## Exportar como HTML (independiente)

La exportación HTML predeterminada genera un **archivo `.html` independiente** que carga reveal.js y otros recursos desde una CDN.

- Abre tu presentación en el editor.
- Elige **Archivo › Exportar › HTML**.
- Guarda el archivo `.html` en tu computadora.
- Abre el archivo en cualquier navegador para presentar.

::: tip
El HTML independiente es el formato más liviano, porque los recursos se descargan desde una CDN al abrirlo. Úsalo cuando cuentes con conexión a internet.
:::

## HTML sin conexión

El HTML sin conexión incorpora en el archivo todo el CSS, el JavaScript y las fuentes externas, para que funcione **sin ninguna conexión a internet**.

- Elige **Archivo › Exportar › HTML sin conexión**.
- La exportación descarga todos los recursos de la CDN y los incorpora en el archivo; esto puede tardar unos segundos.
- El archivo resultante es independiente y se puede copiar a una memoria USB o compartir por correo electrónico.

::: tip
Usa el HTML sin conexión cuando presentes en un congreso donde el Wi-Fi puede fallar, o cuando compartas las diapositivas con tus estudiantes.
:::

## Una diapositiva como HTML

Elige **Archivo › Exportar › Esta diapositiva como HTML** para descargar solo la diapositiva actual, como una página independiente.

## Con anotaciones

Si dibujaste sobre las diapositivas mientras presentabas, **Archivo › Exportar › Con anotaciones…** exporta la presentación con los trazos de una sesión (consulta [Dibujar en las diapositivas](./drawing-on-slides.md)).

## PDF

Exporta un **PDF listo para imprimir** con el cuadro de diálogo de impresión del navegador y los estilos de impresión de reveal.js.

- Elige **Archivo › Exportar › PDF**.
- El editor abre en una pestaña nueva una vista optimizada para impresión, con todos los fragmentos desplegados.
- Presiona **Ctrl+P** (o Cmd+P) y elige "Guardar como PDF" en el cuadro de diálogo de impresión.
- Configura los márgenes en "Ninguno" para obtener mejores resultados.

::: warning
La exportación a PDF depende del motor de impresión del navegador. Los diseños complejos, las fuentes personalizadas o los diagramas TikZ pueden verse un poco distintos que en pantalla. Revisa la vista previa de impresión antes de terminar.
:::

## PPTX (PowerPoint)

Exporta un **archivo `.pptx` compatible con PowerPoint** para editarlo en Microsoft Office, Google Slides o LibreOffice Impress.

- Elige **Archivo › Exportar › PowerPoint (.pptx)**.
- El texto, las imágenes y las formas básicas se exportan como elementos editables de PowerPoint.
- Las imágenes conservan su recorte y su ajuste. Es posible que una imagen enlazada desde otro sitio web no permita copiarse; el editor muestra las que quedaron fuera. En ese caso, súbelas a la presentación.
- Los elementos complejos, como los bloques de LaTeX, se convierten en imágenes en el PPTX.

## Enlaces para compartir

Genera una **URL para compartir** que otras personas pueden abrir para ver tu presentación directamente en su navegador, sin instalar nada.

- Haz clic en **Compartir** (junto a **Presentar**) → **Compartir enlace…**.
- Haz clic en **Activar uso compartido** y luego en el enlace para copiarlo. Cualquier persona con el enlace puede ver la presentación en modo presentación, solo lectura.
- **Desactivar uso compartido** hace que el enlace deje de funcionar. Si vuelves a compartir, se crea un enlace nuevo.
- Para que alguien pueda editar, elige **Compartir** → **Editores…** y envíale un enlace de invitación (consulta [Editar con otras personas](./editing-with-others.md)).

::: tip
Compartir solo está disponible en la versión en la nube, en parallax-presentations.com. La versión autoalojada y la app de escritorio guardan todo en tu computadora, así que desde ellas comparte un archivo HTML exportado.
:::

## Sincronización y alojamiento en GitHub

Sube tus presentaciones a un **repositorio de GitHub** y alójalas gratis con **GitHub Pages**, sin configurar un alojamiento aparte.

### Configurar GitHub

1. Abre cualquier presentación, haz clic en **Sincronizar** arriba a la derecha (junto a **Compartir**) y elige **GitHub…**.
2. Escribe el **propietario del repositorio** (tu nombre de usuario u organización) y el **nombre del repositorio**.
3. Crea un [token de acceso personal](https://github.com/settings/tokens) con el alcance `repo` y pégalo en el campo del token.
4. Si usas un dominio propio, puedes indicar una **URL de Pages** (p. ej., `https://yoursite.com/presentations`). Si lo dejas vacío, se usa `https://<owner>.github.io/<repo>`.
5. Haz clic en **Guardar configuración**.

Esta configuración se guarda una sola vez y se usa en todas tus presentaciones.

### Subir una presentación

1. Elige **Sincronizar › GitHub…**, escribe un mensaje de commit si quieres y haz clic en **Enviar a GitHub**.
2. Parallax exporta un `presentation.html` independiente y el `presentation.json` original en una carpeta con el nombre del título de tu presentación. Los trazos que dibujaste al presentar no se incluyen.
3. Todas las imágenes y los recursos de la presentación se suben junto con el HTML a una subcarpeta `assets/`.
4. En la raíz del repositorio se genera automáticamente un `README.md` con enlaces a todas las presentaciones que subiste.

Cada envío crea un commit nuevo, así que tienes el historial de versiones completo de cada presentación en el repositorio.

### Alojar en GitHub Pages

Una vez subidas, puedes publicar tus presentaciones como un sitio web con GitHub Pages:

1. Ve a tu repositorio en GitHub → **Settings → Pages**.
2. En **Source**, selecciona la rama (normalmente `main`) y la carpeta (`/ (root)`).
3. Haz clic en **Save**. GitHub publicará tu sitio en uno o dos minutos.
4. Tus presentaciones ya están disponibles en `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

El `README.md` generado automáticamente tiene enlaces directos a cada presentación. Puedes compartir estos enlaces con cualquier persona: se abren al instante en cualquier navegador, sin iniciar sesión ni instalar nada.

::: tip
Si tienes varias presentaciones en un mismo repositorio, cada una tiene su propia carpeta. Sube todas las que quieras: el índice del README se actualiza automáticamente con cada envío.
:::

### Historial de versiones desde GitHub

Parallax también puede traer el historial de commits de GitHub para que explores y restaures versiones anteriores de una presentación:

- Elige **Historial** (junto a Compartir) en el editor.
- Explora los commits anteriores con su fecha, hora y mensaje.
- Haz clic en cualquier versión para ver una vista previa y restáurala si lo necesitas.

Así tienes control de versiones con git, además del sistema de instantáneas integrado.
