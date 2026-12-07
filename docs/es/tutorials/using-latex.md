---
source: ac0898a3fbb4
---

# LaTeX y matemáticas

Esta página explica en detalle cómo escribir notación matemática y diagramas en Parallax, desde expresiones sencillas en línea hasta figuras complejas con TikZ.

## Insertar un bloque LaTeX

Un **bloque LaTeX** es un elemento de diapositiva dedicado a las matemáticas en bloque y a los diagramas.

1. Abre **Insertar** en la barra de herramientas.
2. En **Matemáticas y código**, elige **LaTeX y TikZ**.
3. Se coloca un elemento LaTeX en la diapositiva y se abre el **panel del editor de LaTeX** a la derecha.
4. El panel tiene dos secciones: a la izquierda, el editor; a la derecha, una vista previa en vivo.

Después de cerrar el panel, puedes mover el bloque LaTeX y cambiar su tamaño como cualquier otro elemento.

### Ejemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Escribir matemáticas en bloque

Usa los delimitadores estándar de LaTeX para las matemáticas en bloque. Todos estos funcionan:

```latex
\[ E = mc^2 \]
```

```latex
\begin{equation}
  \oint_{\partial \Sigma} \mathbf{B} \cdot d\boldsymbol{\ell} = \mu_0 I_{\text{enc}}
\end{equation}
```

```latex
\begin{equation*}
  \hat{H} \left| \psi \right\rangle = E \left| \psi \right\rangle
\end{equation*}
```

### Ecuaciones alineadas en varias líneas

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### Matrices

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### Casos (funciones por partes)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## Usar TikZ para diagramas

TikZJax se ejecuta en el navegador con WebAssembly. Usa un entorno `tikzpicture`:

### Diagrama sencillo de nodos

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Diagrama conmutativo

```latex
\begin{tikzpicture}
  \node (A) at (0,2) {$A$};
  \node (B) at (2,2) {$B$};
  \node (C) at (0,0) {$C$};
  \node (D) at (2,0) {$D$};
  \draw[->] (A) -- node[above] {$f$} (B);
  \draw[->] (A) -- node[left]  {$g$} (C);
  \draw[->] (B) -- node[right] {$h$} (D);
  \draw[->] (C) -- node[below] {$k$} (D);
\end{tikzpicture}
```

### Gráfica / curva de una función

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Matemáticas en línea en elementos de texto

Dentro de cualquier **cuadro de texto**, encierra las expresiones entre `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

Las matemáticas en línea se renderizan con KaTeX cuando sales del editor de texto (presiona `Escape`).

## Paquetes y comandos comunes de KaTeX

KaTeX incluye compatibilidad integrada con los paquetes de LaTeX más comunes. Una selección:

| Paquete / función | Ejemplo |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (parcial) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Consulta la [tabla de compatibilidad de KaTeX](https://katex.org/docs/support_table.html) para ver la lista completa de funciones compatibles.

### Ecuaciones químicas

`\ce{…}`, del paquete mhchem, escribe fórmulas y reacciones químicas, y `\pu{…}` escribe unidades físicas:

| Escribes | Obtienes |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | un equilibrio, con ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | carbono 14, con su número másico y su número atómico |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | una condición sobre la flecha |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Funcionan en todos los lugares donde funcionan las matemáticas: matemáticas en línea en cuadros de texto, bloques LaTeX, ecuaciones y etiquetas de diagramas, tanto en el editor como al presentar. La excepción es el editor de diagramas TikZ, porque sus etiquetas se escriben para LaTeX, que necesita `\usepackage{mhchem}`. Para estructuras en 3D, consulta [Moléculas](/tutorials/molecules).

## Solución de problemas de renderizado

**Error "Unknown command" en la vista previa**
KaTeX no admite ese comando. Revisa la tabla de compatibilidad de KaTeX y busca un equivalente. Por ejemplo, usa `\mathbf` en lugar de `\bm`.

**La ecuación se renderiza pero aparece cortada**
El elemento del bloque LaTeX es demasiado pequeño. Cambia su tamaño arrastrando los controladores de las esquinas.

**El diagrama TikZ aparece en blanco (sin resultado ni error)**
- Asegúrate de tener `\begin{tikzpicture}` y `\end{tikzpicture}`.
- Es posible que algunas bibliotecas de TikZ (`tikz-cd`, `pgfplots`) no estén disponibles en TikZJax. Si agregaste llamadas a `\usetikzlibrary{...}`, prueba a quitarlas: TikZ básico funciona sin ellas.

**Las matemáticas en línea no se renderizan después de escribirlas**
Primero presiona `Escape` para salir del editor de texto. Las matemáticas en línea solo se renderizan en el modo de visualización.
