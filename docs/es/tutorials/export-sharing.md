---
source: 16e0c5ce3a48
---

# Exportar y compartir

Parallax admite varios formatos de exportación para que puedas compartir tu presentación en cualquier contexto: en vivo en la web, sin conexión en un congreso o incrustada en un documento.

## Exportar a HTML (independiente)

La exportación a HTML predeterminada genera un **archivo `.html` independiente** que carga reveal.js y otros recursos desde una CDN.

- Abre tu presentación en el editor.
- Elige **Archivo › Exportar › HTML**.
- Guarda el archivo `.html` en tu computadora.
- Abre el archivo en cualquier navegador para presentar.

::: tip
El HTML independiente es el formato de archivo más pequeño, porque los recursos se descargan de una CDN al abrirlo. Úsalo cuando cuentes con conexión a internet.
:::

## HTML sin conexión

El HTML sin conexión incorpora al archivo todos los recursos externos de CSS, JavaScript y fuentes, para que funcione **sin conexión a internet**.

- Elige **Archivo › Exportar › HTML sin conexión**.
- La exportación descarga todos los recursos de la CDN y los incorpora al archivo; esto puede tardar unos segundos.
- El archivo resultante es independiente y se puede copiar a una memoria USB o enviar por correo electrónico.

::: tip
Usa el HTML sin conexión cuando presentes en un congreso donde el Wi-Fi puede fallar, o cuando distribuyas las diapositivas a tus estudiantes.
:::

## Una diapositiva como HTML

Elige **Archivo › Exportar › Esta diapositiva como HTML** para descargar solo la diapositiva actual, como una página aparte.

## Con anotaciones

Si dibujaste sobre las diapositivas mientras presentabas, **Archivo › Exportar › Con anotaciones…** exporta la presentación con la tinta de una sesión (consulta [Dibujar sobre las diapositivas](./drawing-on-slides.md)).

## PDF

Exporta un **PDF listo para imprimir** con el cuadro de diálogo de impresión del navegador y los estilos de impresión de reveal.js.

- Elige **Archivo › Exportar › PDF**.
- El editor abre en una pestaña nueva una vista optimizada para impresión, con todos los fragmentos desplegados.
- Presiona **Ctrl+P** (o Cmd+P) y elige "Guardar como PDF" en el cuadro de diálogo de impresión.
- Configura los márgenes en "Ninguno" para obtener mejores resultados.

::: warning
La exportación a PDF depende del motor de impresión del navegador. Los diseños complejos, las fuentes propias o los diagramas TikZ pueden verse un poco distintos que en pantalla. Revisa la vista previa de impresión antes de terminar.
:::

## PPTX (PowerPoint)

Exporta un **archivo `.pptx` compatible con PowerPoint** para editarlo en Microsoft Office, Google Slides o LibreOffice Impress.

- Elige **Archivo › Exportar › PowerPoint (.pptx)**.
- El texto, las imágenes y las formas básicas se exportan como elementos editables de PowerPoint.
- Las imágenes conservan su recorte y ajuste. Es posible que una imagen enlazada desde otro sitio web no permita copiarse; el editor muestra una lista de las que quedaron fuera. En ese caso, súbelas a la presentación.
- Los elementos complejos, como los bloques de LaTeX, se convierten en imágenes en el PPTX.

## Enlaces para compartir

Genera una **URL para compartir** que otras personas pueden abrir para ver tu presentación directamente en su navegador, sin instalar nada.

- Haz clic en **Compartir** (junto a **Presentar**) → **Enlace para compartir…**.
- Haz clic en **Activar uso compartido** y luego en el enlace para copiarlo. Cualquier persona con el enlace puede ver la presentación en modo presentación, sin poder editarla.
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
4. Si usas un dominio propio, puedes indicar una **URL de Pages** (p. ej., `https://yoursite.com/presentations`). Si lo dejas en blanco, se usa `https://<owner>.github.io/<repo>`.
5. Haz clic en **Guardar configuración**.

Esta configuración se guarda una sola vez y se usa en todas tus presentaciones.

### Subir una presentación

1. Elige **Sincronizar › GitHub…**, escribe un mensaje de commit (opcional) y haz clic en **Subir a GitHub**.
2. Parallax exporta un `presentation.html` independiente y el `presentation.json` original a una carpeta con el nombre del título de tu presentación. La tinta que dibujaste mientras presentabas no se incluye.
3. Todas las imágenes y recursos que usa la presentación se suben junto con el HTML a una subcarpeta `assets/`.
4. Se genera automáticamente un `README.md` en la raíz del repositorio con enlaces a todas las presentaciones que subiste.

Cada subida crea un commit nuevo, así que tienes el historial de versiones completo de cada presentación en el repositorio.

### Alojar en GitHub Pages

Una vez subidas, puedes publicar tus presentaciones como sitio web con GitHub Pages:

1. Ve a tu repositorio en GitHub → **Settings → Pages**.
2. En **Source**, selecciona la rama (normalmente `main`) y la carpeta (`/ (root)`).
3. Haz clic en **Save**. GitHub publicará tu sitio en uno o dos minutos.
4. Tus presentaciones ya están publicadas en `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

El `README.md` generado automáticamente contiene enlaces directos a cada presentación. Puedes compartir estos enlaces con quien quieras: se abren al instante en cualquier navegador, sin iniciar sesión ni instalar nada.

::: tip
Si tienes varias presentaciones en un repositorio, cada una tiene su propia carpeta. Sube todas las que quieras: el índice del README se actualiza automáticamente con cada subida.
:::

### Historial de versiones desde GitHub

Parallax también puede traer el historial de commits de GitHub para explorar y restaurar versiones anteriores de una presentación:

- Elige **Archivo › Historial de versiones…** en el editor.
- Explora los commits anteriores con su fecha y mensaje.
- Haz clic en cualquier versión para verla y restáurala si lo necesitas.

Así tienes control de versiones con git, además del sistema de instantáneas integrado.
