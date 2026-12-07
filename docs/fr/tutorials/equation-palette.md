---
source: c00e86215957
---

# Palette d’équations

La palette d’équations est un sélecteur visuel de symboles intégré à l’éditeur LaTeX. Elle permet d’insérer des symboles mathématiques, des lettres grecques et des structures d’équations d’un simple clic, sans avoir à mémoriser les commandes LaTeX.

## Ouvrir la palette d’équations

1. Ajoutez un élément **LaTeX** à votre diapositive (depuis le menu déroulant Texte de la barre d’outils).
2. Double-cliquez sur l’élément LaTeX pour ouvrir l’éditeur.
3. La palette d’équations apparaît sous forme de barre à onglets en bas du panneau gauche de l’éditeur, sous la zone de texte.

## Utiliser la palette

1. Placez le curseur dans la zone de texte LaTeX, à l’endroit où vous voulez insérer un symbole.
2. Cliquez sur un **onglet de catégorie** (Grec, Opérateurs, Relations, etc.).
3. Cliquez sur un **bouton de symbole** pour insérer sa commande LaTeX à la position du curseur.
4. Le panneau d’aperçu à droite se met à jour immédiatement.

Survolez un bouton pour afficher sa commande LaTeX dans une info-bulle.

## Catégories

| Catégorie | Contenu | Exemples |
|---|---|---|
| **Grec** | Lettres grecques minuscules et majuscules | α β γ δ Σ Ω |
| **Opérateurs** | Opérateurs arithmétiques, d’analyse et d’ensembles | × ÷ ± ∇ ∂ ∞ |
| **Relations** | Égalité, inégalité et relations d’ensembles | ≠ ≤ ≥ ≈ ∝ ∈ ⊂ |
| **Flèches** | Flèches directionnelles | → ← ⇒ ⇔ ↦ |
| **Fonctions** | Fonctions mathématiques usuelles | sin cos tan log lim |
| **Accents** | Décorations sur les variables | x̂ x̄ x⃗ ẋ x̃ |
| **Structures** | Fractions, racines, matrices, intégrales | frac, sqrt, sum, int, matrix, cases |
| **Divers** | Symboles de physique, de logique et autres | ℏ ℓ ⟨⟩ ∀ ∃ ∅ |

## Modèles de structures

La catégorie **Structures** contient des modèles qui insèrent des constructions LaTeX en plusieurs parties :

- **Fraction** : `\frac{a}{b}` — remplacez `a` et `b` par votre contenu
- **Racine carrée** : `\sqrt{x}`
- **Racine n-ième** : `\sqrt[n]{x}`
- **Somme** : `\sum_{i=1}^{n}` — avec bornes inférieure et supérieure
- **Intégrale** : `\int_{a}^{b}`
- **Matrice** : `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` — modèle de matrice 2x2
- **Cas** : `\begin{cases} a & \text{if } x > 0 \\ b & \text{otherwise} \end{cases}`

Après avoir inséré une structure, modifiez les valeurs provisoires directement dans la zone de texte.

::: tip
Vous pouvez combiner les clics dans la palette et la saisie manuelle. Par exemple, cliquez sur le bouton de fraction pour insérer `\frac{a}{b}`, puis sélectionnez `a` et saisissez votre numérateur. La palette insère à la position du curseur : vous pouvez donc construire des expressions complexes petit à petit.
:::

## Utiliser avec les maths en ligne

La palette d’équations est aussi utile pour modifier les maths en ligne dans les éléments de texte. La palette n’est disponible que dans la fenêtre complète de l’éditeur LaTeX, mais vous pouvez :

1. Créer un élément LaTeX contenant votre équation.
2. Copier la source LaTeX.
3. La coller dans un élément de maths en ligne à l’aide de l’éditeur de maths du panneau Propriétés.
