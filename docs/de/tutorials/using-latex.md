---
source: ac0898a3fbb4
---

# LaTeX und Mathe

Diese Seite geht ausführlich darauf ein, wie du in Parallax mathematische Notation und Diagramme schreibst – von einfachen Inline-Ausdrücken bis zu komplexen TikZ-Abbildungen.

## Einen LaTeX-Block einfügen

Ein **LaTeX-Block** ist ein eigenes Folienelement für abgesetzte Mathe und Diagramme.

1. Öffne **Einfügen** in der Werkzeugleiste.
2. Wähle unter **Mathe und Code** den Eintrag **LaTeX und TikZ**.
3. Ein LaTeX-Element wird auf der Folie platziert, und rechts öffnet sich der **LaTeX-Editor-Bereich**.
4. Der Bereich hat zwei Hälften: links den Editor, rechts eine Live-Vorschau.

Nachdem du den Bereich geschlossen hast, kannst du den LaTeX-Block wie jedes andere Element verschieben und in der Größe ändern.

### Beispielausgabe

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Abgesetzte Mathe schreiben

Verwende für abgesetzte Mathe die üblichen LaTeX-Begrenzer. Alle folgenden funktionieren:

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

### Ausgerichtete mehrzeilige Gleichungen

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### Matrizen

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### Fallunterscheidungen (stückweise definierte Funktionen)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## TikZ für Diagramme verwenden

TikZJax läuft mit WebAssembly im Browser. Verwende eine `tikzpicture`-Umgebung:

### Einfaches Knotendiagramm

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Kommutatives Diagramm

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

### Plot / Funktionskurve

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Inline-Mathe in Textelementen

Setze Ausdrücke in jedem **Textfeld** zwischen `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

Inline-Mathe wird mit KaTeX gerendert, sobald du den Texteditor verlässt (drücke `Escape`).

## Gängige KaTeX-Pakete und -Befehle

KaTeX unterstützt die gängigsten LaTeX-Pakete von Haus aus. Eine Auswahl:

| Paket / Funktion | Beispiel |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (teilweise) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Eine vollständige Liste der unterstützten Funktionen findest du in der [KaTeX-Unterstützungstabelle](https://katex.org/docs/support_table.html).

### Chemische Gleichungen

`\ce{…}` aus dem Paket mhchem schreibt chemische Formeln und Reaktionen, `\pu{…}` schreibt physikalische Einheiten:

| Du tippst | Du bekommst |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | ein Gleichgewicht mit ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | Kohlenstoff-14 mit Massen- und Ordnungszahl |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | eine Bedingung über dem Pfeil |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Sie funktionieren überall, wo Mathe funktioniert: Inline-Mathe in Textfeldern, LaTeX-Blöcke, Gleichungen und Diagrammbeschriftungen, im Editor und beim Präsentieren. Die Ausnahme ist der TikZ-Diagrammeditor, denn seine Beschriftungen werden für LaTeX geschrieben, das dafür `\usepackage{mhchem}` braucht. Für 3D-Strukturen siehe [Moleküle](/tutorials/molecules).

## Probleme beim Rendern beheben

**Fehler „Unknown command“ in der Vorschau**
Der Befehl wird von KaTeX nicht unterstützt. Sieh in der KaTeX-Unterstützungstabelle nach und such eine Entsprechung. Verwende zum Beispiel `\mathbf` statt `\bm`.

**Gleichung wird gerendert, ist aber abgeschnitten**
Das LaTeX-Block-Element ist zu klein. Vergrößere es, indem du an den Eckpunkten ziehst.

**TikZ-Diagramm bleibt leer (keine Ausgabe, kein Fehler)**
- Stell sicher, dass `\begin{tikzpicture}` und `\end{tikzpicture}` vorhanden sind.
- Manche TikZ-Bibliotheken (`tikz-cd`, `pgfplots`) sind in TikZJax eventuell nicht verfügbar. Entferne testweise `\usetikzlibrary{...}`-Aufrufe, falls du welche hinzugefügt hast – einfaches TikZ funktioniert auch ohne sie.

**Inline-Mathe wird nach dem Tippen nicht gerendert**
Drücke zuerst `Escape`, um den Texteditor zu verlassen. Inline-Mathe wird nur im Ansichtsmodus gerendert.
