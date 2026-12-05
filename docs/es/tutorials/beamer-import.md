---
source: 03e02a2c45c3
---

# Diapositivas desde LaTeX Beamer

Trae a Parallax una charla de Beamer, o escribe frames en Beamer y obtén diapositivas. Cada frame se convierte en diapositivas que editas como cualquier otra: cuadros de texto con matemáticas, listas, figuras, tablas, código y TikZ, con `\pause` como pasos que avanzas con clics.

## Añadir diapositivas a una presentación

1. Elige **File › Import › LaTeX Beamer…**.
2. Escribe o pega código fuente de Beamer a la izquierda: un documento completo o solo algunos frames. Las diapositivas aparecen a la derecha mientras escribes. **Start from an example** (empezar con un ejemplo) rellena una charla corta para probar.
3. Haz clic en un frame para dejarlo fuera, o en **Select none** (no seleccionar ninguno) y elige los que quieras.
4. Haz clic en **Add slides** (añadir diapositivas). Se insertan después de la diapositiva en la que estás.

## Empezar una presentación nueva

En el panel principal, haz clic en **From Beamer**. Es la misma ventana; **Create presentation** crea una presentación con el nombre del `\title` de la charla y la forma de su `aspectratio` (cámbiala en **Size**).

## Un proyecto completo

Suelta el `.tex` principal en la ventana, o el `.zip` del proyecto tal como lo descarga Overleaf (**Menu → Download → Source**), o haz clic en **Choose files** (elegir archivos). Con él llegan:

- las figuras que nombra `\includegraphics`, buscadas como las busca LaTeX, también en las carpetas de `\graphicspath`. Las figuras en PDF se dibujan como imágenes. Se suben cuando añades las diapositivas.
- los archivos que traen `\input` e `\include`.
- los archivos `.bib`. Las referencias que citan las diapositivas se suman a la bibliografía, y la diapositiva de referencias se crea sola. Una referencia que la presentación ya tiene se cita tal como está.

Puedes soltar más archivos después, como figuras que faltaban la primera vez.

## Qué se conserva

| Beamer | En Parallax |
|---|---|
| Frames, `\frametitle`, `\framesubtitle` | Una diapositiva, con su título en un cuadro de texto que lee el esquema |
| `\titlepage` | Una diapositiva de título a partir de `\title`, `\subtitle`, `\author`, `\institute` y `\date` |
| `itemize`, `enumerate`, `description` | Listas, anidadas como estaban |
| `$…$`, `\[…\]`, `equation`, `align`, `gather` | Matemáticas en el texto, dibujadas por KaTeX |
| `\newcommand`, `\DeclareMathOperator`, `\def`, `\newenvironment` | Expandidos donde se usan |
| `block`, `alertblock`, `exampleblock`, `theorem` y similares | Un cuadro con color de fondo y su título |
| `columns`, `minipage`s lado a lado | Lado a lado, con sus anchos |
| `figure`, `\includegraphics`, `\caption` | Imágenes, del tamaño que pide el código fuente |
| `tabular` | Una tabla; si tiene matemáticas, se queda en LaTeX |
| `tikzpicture` | Un elemento LaTeX, dibujado por TikZJax con los `\usetikzlibrary` del preámbulo |
| `verbatim`, `lstlisting`, `minted` | Código, en su lenguaje |
| `\cite` y sus variantes | Citas |
| `\footnote` | Texto pequeño al pie de la diapositiva |
| `\note` | Notas del orador |
| `\section`, `\subsection` | Secciones, y la diapositiva que crea cada frame de `\AtBeginSection` |
| `\textbf`, `\emph`, `\alert`, `\textcolor`, `\href`, tamaños | Lo mismo, en el texto |

El texto conserva el tamaño que tenía en el frame, y un frame con demasiado contenido se reduce hasta que cabe.

## Pasos

En **Steps** (pasos), elige cómo se traducen `\pause` y las especificaciones de overlay como `<2->`:

- **Build up each slide** (armar cada diapositiva): las partes aparecen un paso a la vez, como fragmentos. Un frame cuyas partes también desaparecen (`\only`, `\alt`, `<1-2>`) se convierte en una diapositiva por paso, como Beamer crea páginas.
- **A slide per step** (una diapositiva por paso): cada frame con pasos se convierte en una diapositiva por paso.
- **Final step only** (solo el último paso): cada frame tal como lo muestra su último paso.

## Estilo

**Light** es el de Beamer: una diapositiva blanca con títulos y viñetas en su azul, o en los colores propios del código fuente, tomados de `\setbeamercolor{structure}`. **Dark** va bien con las diapositivas oscuras de Parallax. Al añadir a una presentación, empieza con el que va bien con la diapositiva en la que estás.

## Qué no se conserva

Todo lo que la ventana no puede traer aparece en una lista arriba de las diapositivas, con los frames donde está.

- Los temas de Beamer: sus encabezados, pies y navegación. Solo se conservan sus colores.
- `\ref` y `\eqref`, que se muestran como “?”.
- Las figuras EPS: conviértelas antes a PDF o PNG.
- Los comandos de paquetes que Parallax no conoce conservan su texto y se mencionan en la lista.
- Las figuras que no están entre los archivos se muestran como cuadros con su nombre. Suéltalas para completarlas.
