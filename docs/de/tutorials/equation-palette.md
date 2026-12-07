---
source: c00e86215957
---

# Formelpalette

Die Formelpalette ist eine visuelle Symbolauswahl im LaTeX-Editor. Damit fügst du mathematische Symbole, griechische Buchstaben und Formelstrukturen per Klick ein, ohne LaTeX-Befehle auswendig kennen zu müssen.

## Formelpalette öffnen

1. Füge deiner Folie ein **LaTeX**-Element hinzu (über das Text-Menü in der Werkzeugleiste).
2. Doppelklicke auf das LaTeX-Element, um den Editor zu öffnen.
3. Die Formelpalette erscheint als Leiste mit Reitern unten im linken Bereich des Editors, unter dem Textfeld.

## Palette verwenden

1. Setze den Cursor im LaTeX-Textfeld an die Stelle, an der du ein Symbol einfügen möchtest.
2. Klicke auf einen **Kategorie-Reiter** (Griechisch, Operatoren, Relationen usw.).
3. Klicke auf eine **Symbolschaltfläche**, um den zugehörigen LaTeX-Befehl an der Cursorposition einzufügen.
4. Die Vorschau rechts wird sofort aktualisiert.

Fahre mit der Maus über eine Schaltfläche, um ihren LaTeX-Befehl als Tooltip zu sehen.

## Kategorien

| Kategorie | Inhalt | Beispiele |
|---|---|---|
| **Griechisch** | Griechische Klein- und Großbuchstaben | α β γ δ Σ Ω |
| **Operatoren** | Arithmetik-, Analysis- und Mengenoperatoren | × ÷ ± ∇ ∂ ∞ |
| **Relationen** | Gleichheit, Ungleichheit und Mengenrelationen | ≠ ≤ ≥ ≈ ∝ ∈ ⊂ |
| **Pfeile** | Richtungspfeile | → ← ⇒ ⇔ ↦ |
| **Funktionen** | Mathematische Standardfunktionen | sin cos tan log lim |
| **Akzente** | Zeichen über Variablen | x̂ x̄ x⃗ ẋ x̃ |
| **Strukturen** | Brüche, Wurzeln, Matrizen, Integrale | frac, sqrt, sum, int, matrix, cases |
| **Sonstiges** | Physik-, Logik- und weitere Symbole | ℏ ℓ ⟨⟩ ∀ ∃ ∅ |

## Strukturvorlagen

Die Kategorie **Strukturen** enthält Vorlagen, die mehrteilige LaTeX-Konstrukte einfügen:

- **Bruch**: `\frac{a}{b}` – ersetze `a` und `b` durch deinen Inhalt
- **Quadratwurzel**: `\sqrt{x}`
- **n-te Wurzel**: `\sqrt[n]{x}`
- **Summe**: `\sum_{i=1}^{n}` – mit unterer und oberer Grenze
- **Integral**: `\int_{a}^{b}`
- **Matrix**: `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` – Vorlage für eine 2x2-Matrix
- **Fallunterscheidung**: `\begin{cases} a & \text{if } x > 0 \\ b & \text{otherwise} \end{cases}`

Bearbeite nach dem Einfügen einer Struktur die Platzhalter direkt im Textfeld.

::: tip
Du kannst Klicks in der Palette mit Tippen kombinieren. Klicke zum Beispiel auf die Bruch-Schaltfläche, um `\frac{a}{b}` einzufügen, markiere dann `a` und tippe deinen Zähler ein. Die Palette fügt an der Cursorposition ein, sodass du komplexe Ausdrücke Schritt für Schritt aufbauen kannst.
:::

## Mit Inline-Mathe verwenden

Die Formelpalette hilft auch beim Bearbeiten von Inline-Mathe in Textelementen. Die Palette gibt es zwar nur im vollständigen LaTeX-Editor, du kannst aber so vorgehen:

1. Erstelle ein LaTeX-Element mit deiner Formel.
2. Kopiere den LaTeX-Quelltext.
3. Füge ihn über den Mathe-Editor im Eigenschaftenbereich in die Inline-Mathe ein.
