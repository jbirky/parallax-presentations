---
source: ac0898a3fbb4
---

# LaTeX en wiskunde

Deze pagina gaat dieper in op het schrijven van wiskundige notatie en diagrammen in Parallax, van eenvoudige inline formules tot complexe TikZ-figuren.

## Een LaTeX-blok invoegen

Een **LaTeX-blok** is een speciaal dia-element voor losstaande formules en diagrammen.

1. Open **Invoegen** in de werkbalk.
2. Kies onder **Wiskunde en code** de optie **LaTeX en TikZ**.
3. Er wordt een LaTeX-element op de dia geplaatst en rechts opent het **LaTeX-editorpaneel**.
4. Het paneel heeft twee delen: links staat de editor, rechts een live voorbeeld.

Nadat je het paneel hebt gesloten, kun je het LaTeX-blok net als elk ander element verplaatsen en van grootte veranderen.

### Voorbeeld van het resultaat

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Losstaande formules schrijven

Gebruik de gewone LaTeX-scheidingstekens voor losstaande formules. Al deze vormen werken:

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

### Uitgelijnde formules over meerdere regels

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

### Gevallen (stuksgewijs gedefinieerde functies)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## TikZ gebruiken voor diagrammen

TikZJax draait in de browser met WebAssembly. Gebruik een `tikzpicture`-omgeving:

### Eenvoudig knopendiagram

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Commutatief diagram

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

### Grafiek / functiekromme

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Inline formules in tekstelementen

Zet formules in een **tekstvak** tussen `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

Inline formules worden met KaTeX weergegeven zodra je de teksteditor verlaat (druk op `Escape`).

## Veelgebruikte KaTeX-pakketten en -opdrachten

KaTeX heeft ingebouwde ondersteuning voor de meest gebruikte LaTeX-pakketten. Een selectie:

| Pakket / functie | Voorbeeld |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (deels) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Zie de [KaTeX-ondersteuningstabel](https://katex.org/docs/support_table.html) voor een volledige lijst van ondersteunde functies.

### Chemische vergelijkingen

`\ce{…}`, uit het pakket mhchem, schrijft chemische formules en reacties, en `\pu{…}` schrijft natuurkundige eenheden:

| Je typt | Je krijgt |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | een evenwicht, met ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | koolstof-14, met massagetal en atoomnummer |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | een voorwaarde boven de pijl |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Ze werken overal waar formules werken: inline formules in tekstvakken, LaTeX-blokken, vergelijkingen en diagramlabels, zowel in de editor als tijdens het presenteren. De uitzondering is de TikZ-diagrameditor: de labels daarin worden voor LaTeX geschreven, en dat heeft `\usepackage{mhchem}` nodig. Zie [Moleculen](/tutorials/molecules) voor 3D-structuren.

## Problemen met de weergave oplossen

**Foutmelding "Unknown command" in het voorbeeld**
KaTeX ondersteunt de opdracht niet. Zoek in de KaTeX-ondersteuningstabel een alternatief. Gebruik bijvoorbeeld `\mathbf` in plaats van `\bm`.

**De formule wordt weergegeven maar is afgesneden**
Het LaTeX-blok is te klein. Maak het groter door aan de hoekgrepen te slepen.

**Het TikZ-diagram is leeg (geen resultaat, geen fout)**
- Controleer of `\begin{tikzpicture}` en `\end{tikzpicture}` er allebei staan.
- Sommige TikZ-bibliotheken (`tikz-cd`, `pgfplots`) zijn mogelijk niet beschikbaar in TikZJax. Haal eventuele `\usetikzlibrary{...}`-aanroepen weg; basis-TikZ werkt zonder.

**Inline formule wordt na het typen niet weergegeven**
Druk eerst op `Escape` om de teksteditor te verlaten. Inline formules worden alleen in de weergavemodus getoond.
