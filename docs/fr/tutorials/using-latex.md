---
source: ac0898a3fbb4
---

# LaTeX et maths

Cette page explique en détail comment écrire des notations mathématiques et des schémas dans Parallax, des simples expressions en ligne aux figures TikZ complexes.

## Insérer un bloc LaTeX

Un **bloc LaTeX** est un élément de diapositive dédié aux maths centrées et aux schémas.

1. Ouvrez **Insérer** dans la barre d’outils.
2. Sous **Maths et code**, choisissez **LaTeX et TikZ**.
3. Un élément LaTeX est placé sur la diapositive et le **panneau de l’éditeur LaTeX** s’ouvre à droite.
4. Le panneau comporte deux volets : à gauche l’éditeur, à droite un aperçu en direct.

Une fois le panneau fermé, vous pouvez déplacer et redimensionner le bloc LaTeX comme n’importe quel autre élément.

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Écrire des maths centrées

Utilisez les délimiteurs LaTeX habituels pour les maths centrées. Tous les suivants fonctionnent :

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

### Équations alignées sur plusieurs lignes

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

### Cas (fonctions définies par morceaux)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## Utiliser TikZ pour les schémas

TikZJax s’exécute dans le navigateur grâce à WebAssembly. Utilisez un environnement `tikzpicture` :

### Schéma simple à nœuds

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Diagramme commutatif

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

### Tracé / courbe de fonction

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Maths en ligne dans les éléments de texte

Dans n’importe quelle **zone de texte**, entourez les expressions de `$...$` :

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

Les maths en ligne sont rendues par KaTeX quand vous quittez l’éditeur de texte (appuyez sur `Escape`).

## Packages et commandes KaTeX courants

KaTeX prend en charge nativement les packages LaTeX les plus courants. En voici une sélection :

| Package / fonctionnalité | Exemple |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (partiel) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Consultez le [tableau de prise en charge de KaTeX](https://katex.org/docs/support_table.html) pour la liste complète des fonctions prises en charge.

### Équations chimiques

`\ce{…}`, issu du package mhchem, écrit des formules et des réactions chimiques, et `\pu{…}` écrit des unités physiques :

| Vous tapez | Vous obtenez |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | un équilibre, avec ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | le carbone 14, avec son nombre de masse et son numéro atomique |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | une condition au-dessus de la flèche |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Elles fonctionnent partout où les maths fonctionnent : maths en ligne dans les zones de texte, blocs LaTeX, équations et étiquettes de schémas, dans l’éditeur comme en présentation. L’éditeur de schémas TikZ fait exception, car ses étiquettes sont écrites pour LaTeX, qui nécessite `\usepackage{mhchem}`. Pour les structures 3D, voir [Molécules](/tutorials/molecules).

## Résoudre les problèmes de rendu

**Erreur « Unknown command » dans l’aperçu**
La commande n’est pas prise en charge par KaTeX. Consultez le tableau de prise en charge de KaTeX et trouvez un équivalent. Par exemple, utilisez `\mathbf` au lieu de `\bm`.

**L’équation s’affiche mais est coupée**
L’élément bloc LaTeX est trop petit. Redimensionnez-le en faisant glisser les poignées d’angle.

**Le schéma TikZ est vide (aucun rendu, aucune erreur)**
- Vérifiez que vous avez bien `\begin{tikzpicture}` et `\end{tikzpicture}`.
- Certaines bibliothèques TikZ (`tikz-cd`, `pgfplots`) peuvent ne pas être disponibles dans TikZJax. Essayez de retirer les appels `\usetikzlibrary{...}` si vous en avez ajouté : TikZ de base fonctionne sans eux.

**Les maths en ligne ne s’affichent pas après la saisie**
Appuyez d’abord sur `Escape` pour quitter l’éditeur de texte. Les maths en ligne ne sont rendues qu’en mode affichage.
