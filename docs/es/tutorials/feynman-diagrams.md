---
source: 10e9e11a6e0e
---

# Diagramas de Feynman

Dibuja diagramas de Feynman a partir de vértices y líneas de propagadores, constrúyelos línea por línea mientras presentas y copia el mismo diagrama en un artículo como código TikZ-Feynman.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Diagrama de Feynman**.
2. El editor se abre con e⁺e⁻ → μ⁺μ⁻ dibujado. Modifícalo, elige otro proceso en **Empezar desde…** o elige **En blanco**.
3. Haz clic en **Insertar**.

Para modificarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama…** en el panel derecho.

## Dibujar

La columna izquierda tiene los estilos de línea. Elige uno (o presiona su tecla) y arrastra entre dos puntos del lienzo:

| Estilo | Tecla | Uso habitual |
|---|---|---|
| Fermión | `F` | e, μ, q, t |
| Antifermión | `A` | e⁺, antiquarks |
| Fotón | `P` | γ, Z, W |
| Bosón cargado | | W⁺, W⁻ |
| Gluon | `G` | g |
| Escalar | `S` | H, φ, π⁰ |
| Escalar cargado | | H⁺, π⁺, K⁺ |
| Fantasma | | fantasmas de Faddeev–Popov |
| Gravitón | | gravitones |
| Simple | | cualquier línea, o una línea de Majorana |
| Doble | | quarks pesados, estados compuestos |

- Los extremos nuevos se ajustan a una cuadrícula de cuartos de centímetro. Mantén presionado `Alt` para dibujar fuera de la cuadrícula.
- Si terminas de arrastrar sobre un vértice, la línea se une a él.
- Si arrastras desde el medio de una línea, la línea se divide en ese punto. Así se agrega un fotón a una línea de electrón.
- Una segunda línea entre los mismos dos vértices se curva alejándose de la primera, así que un lazo se hace con dos arrastres.
- Si haces clic en una línea con un estilo elegido, la línea cambia a ese estilo.

Con **Seleccionar** (`V`):

- Arrastra un vértice para moverlo. Suéltalo sobre otro vértice para fusionarlos.
- Arrastra una línea para moverla junto con sus extremos.
- Una línea seleccionada tiene un control redondo en el medio. Arrástralo para curvar la línea en un arco; se ajusta a recta y a semicírculo. En un lazo, el control gira el lazo y cambia su tamaño.
- `Delete` elimina lo seleccionado. `Ctrl+Z` y `Ctrl+Shift+Z` deshacen y rehacen.

**Reflejar** invierte el diagrama de izquierda a derecha, lo que invierte el tiempo. **Girar** lo rota un cuarto de vuelta, de una representación en canal s a una en canal t. **Ajustar** ajusta la vista al diagrama.

## Líneas y vértices

Selecciona una línea para cambiar su estilo, invertirla (lo que invierte su flecha), enderezarla, ponerle una etiqueta y una flecha de momento, darle color o elegir el paso en que aparece. Las etiquetas son TeX, como `e^-`, `\gamma` o `\bar{\nu}_e`, y los chips debajo de cada campo completan las más comunes.

Selecciona un vértice para darle un estilo (un punto, una mancha para un lazo o un vértice efectivo, un punto con cruz para un contratérmino, un punto vacío o un cuadrado), una etiqueta y su posición, o para agregar un lazo que salga de él y vuelva a él. **Auto** dibuja un punto donde se unen tres o más líneas y nada en los demás casos.

Sin nada seleccionado, el panel derecho revisa el diagrama: marca con un círculo cualquier vértice donde las flechas de fermión no fluyan, es decir, donde no entren tantas flechas como salen. Eso suele significar que una línea está invertida. Un vértice efectivo puede quedar como está.

## Construirlo al presentar

Cada línea tiene el paso en que aparece. Las líneas **Desde el inicio** se muestran al abrir la diapositiva; una línea en el paso 1 se dibuja al presionar → por primera vez, y así sucesivamente. Un vértice aparece con su primera línea, salvo que le asignes un paso propio.

- **Numerar por tiempo** asigna pasos a las líneas de izquierda a derecha.
- Cada paso puede tener un pie, que se muestra debajo del diagrama desde ese paso hasta el siguiente pie.
- **Primer paso en el paso de la diapositiva** alinea los pasos del diagrama con los demás fragmentos de la diapositiva. Con 2, el primer paso del diagrama ocurre en el segundo de la diapositiva.
- **Atenuar pasos anteriores** oscurece lo que ya está dibujado para que las líneas nuevas resalten.
- **Vista previa de la secuencia** en el editor recorre el diagrama paso a paso como lo hará la diapositiva.

El lienzo siempre muestra el diagrama completo con su último pie. Un PDF impreso tiene una página por cada paso.

## TikZ-Feynman

**Copiar TikZ-Feynman** (en el editor y en el panel derecho) copia el diagrama como código TikZ-Feynman, con cada vértice en su posición, así que compila con pdfLaTeX y no necesita el diseño automático de LuaLaTeX:

```latex
\usepackage{tikz-feynman}
...
\begin{tikzpicture}
  \begin{feynman}
    \vertex (i1) at (0, 2) {\(e^-\)};
    \vertex[dot] (a) at (1.5, 1) {};
    ...
    \diagram* {
      (i1) -- [fermion] (a),
      (a) -- [photon, edge label=\(\gamma\), momentum'=\(q\)] (b),
      ...
    };
  \end{feynman}
\end{tikzpicture}
```

En Parallax, las líneas curvas son arcos de circunferencia. TikZ dibuja `bend left` como una curva parecida a un arco, pero no igual, así que una línea curva que no sea un semicírculo puede verse ligeramente distinta en LaTeX.

La exportación a PowerPoint dibuja el diagrama como imagen, con las etiquetas como texto simple en lugar de KaTeX.
