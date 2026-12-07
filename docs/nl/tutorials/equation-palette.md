---
source: c00e86215957
---

# Formulepalet

Het formulepalet is een visuele symboolkiezer in de LaTeX-editor. Je voegt er wiskundige symbolen, Griekse letters en formulestructuren mee in door erop te klikken, zonder LaTeX-opdrachten uit je hoofd te hoeven kennen.

## Het formulepalet openen

1. Voeg een **LaTeX**-element toe aan je dia (via het menu Tekst in de werkbalk).
2. Dubbelklik op het LaTeX-element om de editor te openen.
3. Het formulepalet verschijnt als een balk met tabbladen onderaan het linkerdeelvenster van de editor, onder het tekstvak.

## Het palet gebruiken

1. Zet de cursor in het LaTeX-tekstvak op de plek waar je een symbool wilt invoegen.
2. Klik op een **categorietabblad** (Grieks, Operatoren, Relaties enz.).
3. Klik op een **symboolknop** om de bijbehorende LaTeX-opdracht op de cursorpositie in te voegen.
4. Het voorbeeld rechts wordt meteen bijgewerkt.

Houd de muis boven een knop om de LaTeX-opdracht in een tooltip te zien.

## Categorieën

| Categorie | Inhoud | Voorbeelden |
|---|---|---|
| **Grieks** | Griekse kleine letters en hoofdletters | α β γ δ Σ Ω |
| **Operatoren** | Rekenkundige, analytische en verzamelingsoperatoren | × ÷ ± ∇ ∂ ∞ |
| **Relaties** | Gelijkheid, ongelijkheid en verzamelingsrelaties | ≠ ≤ ≥ ≈ ∝ ∈ ⊂ |
| **Pijlen** | Richtingspijlen | → ← ⇒ ⇔ ↦ |
| **Functies** | Standaard wiskundige functies | sin cos tan log lim |
| **Accenten** | Tekens boven variabelen | x̂ x̄ x⃗ ẋ x̃ |
| **Structuren** | Breuken, wortels, matrices, integralen | frac, sqrt, sum, int, matrix, cases |
| **Overig** | Natuurkundige, logische en andere symbolen | ℏ ℓ ⟨⟩ ∀ ∃ ∅ |

## Structuursjablonen

De categorie **Structuren** bevat sjablonen die LaTeX-constructies uit meerdere delen invoegen:

- **Breuk**: `\frac{a}{b}` — vervang `a` en `b` door je eigen inhoud
- **Vierkantswortel**: `\sqrt{x}`
- **N-de machtswortel**: `\sqrt[n]{x}`
- **Som**: `\sum_{i=1}^{n}` — met onder- en bovengrens
- **Integraal**: `\int_{a}^{b}`
- **Matrix**: `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` — sjabloon voor een 2x2-matrix
- **Gevallen**: `\begin{cases} a & \text{if } x > 0 \\ b & \text{otherwise} \end{cases}`

Pas na het invoegen van een structuur de tijdelijke waarden direct in het tekstvak aan.

::: tip
Je kunt klikken in het palet combineren met zelf typen. Klik bijvoorbeeld op de breukknop om `\frac{a}{b}` in te voegen, selecteer dan `a` en typ je teller. Het palet voegt in op de cursorpositie, zodat je complexe formules stap voor stap kunt opbouwen.
:::

## Gebruiken met inline formules

Het formulepalet is ook handig bij het bewerken van inline formules in tekstelementen. Het palet is alleen beschikbaar in het volledige venster van de LaTeX-editor, maar je kunt wel:

1. Een LaTeX-element met je formule maken.
2. De LaTeX-broncode kopiëren.
3. Die in een inline formule plakken via de formule-editor in het eigenschappenpaneel.
