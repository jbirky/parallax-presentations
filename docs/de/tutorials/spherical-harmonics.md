---
source: f59558649e51
---

# Kugelflächenfunktionen

Setze Kugelflächenfunktionen Yₗᵐ und ihre Summen auf eine Folie: als Keulen, als farbige Kugel, als schwingende Oberfläche, als Himmelskarte oder als ganze Tabelle nach ℓ und m. Zieh daran, um sie beim Präsentieren zu drehen, lass sie rotieren oder als Welle laufen und geh Schritt für Schritt durch Bilder, die ineinander übergehen.

## Einfügen

Öffne **Schaubilder** in der Werkzeugleiste und klick auf **Kugelflächenfunktionen**. Auf der Folie erscheint ein komplexes Y₂¹, gezeichnet als Keulen, nach Phase eingefärbt, in Farben passend zum Folienhintergrund. Alles Weitere stellst du im rechten Bereich ein. **Ausgangspunkt** bietet fertige Bilder: die fünf d-Orbitale als Schritte, die reelle und die komplexe Tabelle bis ℓ = 3, Knotenlinien auf einer Kugel, einen schwingenden Stern, ein sp³-Hybridorbital, Term für Term aufgebaut, eine Polkappe mit schrittweise erhöhter Bandbegrenzung und eine zufällige Himmelskarte.

Ist das Element ausgewählt, **ziehst du auf der Arbeitsfläche daran, um es zu drehen**; die z-Achse bleibt dabei aufrecht. **Ansicht übernehmen** speichert diesen Blickwinkel als Startansicht, **Ansicht zurücksetzen** kehrt zur Standardansicht zurück. Zum Verschieben ziehst du das Element, bevor du es auswählst, oder nutzt die Pfeiltasten.

## Die Funktion

| Funktion | Was sie ist |
|---|---|
| **Einzeln** | Eine einzelne Kugelflächenfunktion: Wähle ℓ und m sowie die **Form**. **Komplex** ist Yₗᵐ; **Reell** liefert die reellen Kugelflächenfunktionen, die in der Chemie als Orbitale gezeichnet werden, benannt als s, p_x, d_xy, f_xyz… bis ℓ = 3. |
| **Summe** | Eine Summe, die du eintippst, etwa `(s + p_x + p_y + p_z)/2` oder `Y(2,1) - i Y(2,-1)`. |
| **Kappe** | Eine Scheibe auf der Kugel (innen 1, außen 0) bei (θ₀, φ₀) mit Radius α, begrenzt auf ℓ ≤ ℓmax. Ihr Rand zeigt Überschwinger (das Gibbs-Phänomen), umso feiner, je größer ℓmax wird. |
| **Zufälliger Himmel** | Ein Zufallsfeld mit Leistungsspektrum Cℓ ∝ ℓ⁻ⁿ bis ℓmax, wie eine Karte der kosmischen Hintergrundstrahlung. **Neu ziehen** erzeugt ein anderes. Ein höheres ℓmax fügt Details hinzu, ohne die großen Strukturen zu verschieben. |

In einer eingetippten Summe gilt:

- `Y(2,1)` ist komplex oder reell, je nach **Form**-Schalter; `Y_2^1` und `Y_{2}^{-1}` sind immer komplex; `Y_{2,-1}` ist immer reell.
- Orbitalnamen sind reell: `s`, `p_x`, `p_y`, `p_z`, `d_xy`, `d_yz`, `d_z2` (oder `d_{z^2}`), `d_xz`, `d_x2-y2` und die f-Orbitale wie `f_xyz` und `f_z3`.
- Koeffizienten können Dezimalzahlen, Brüche, `i`, `sqrt(2)` und `pi` sein und auch eine Klammer multiplizieren: `(s + p_z)/sqrt(2)`.

Die Zeile unter dem Feld zeigt, wie die Summe gelesen wurde. Ein Produkt zweier Kugelflächenfunktionen ist nicht erlaubt, da es ohne Clebsch-Gordan-Koeffizienten keine Summe von Kugelflächenfunktionen ist; eine einzelne Zahl ebenfalls nicht.

## Darstellung

**Anzeigen** legt fest, was gezeichnet wird: der Wert **f** selbst (mit Vorzeichen, wenn er reell ist, nach Phase eingefärbt, wenn er komplex ist), sein Real- oder Imaginärteil, |f| oder |f|².

| Ansicht | Was sie zeichnet |
|---|---|
| **Keulen** | r = \|f(θ, φ)\|, das Lehrbuchbild, nach Vorzeichen eingefärbt oder nach Phase, wenn f komplex ist. |
| **Kugel** | Die Einheitskugel, nach f eingefärbt, mit ihren Knotenlinien. |
| **Verformung** | r = 1 + εf: ein schwingender Stern, Tropfen oder Atomkern. **Amplitude** legt ε fest. |
| **Karte** | Eine Karte in Mollweide- oder Plattkarten-Projektion. Aktiviere **Länge wächst nach links** für eine Himmelskarte. |
| **Tabelle** | Alle Kugelflächenfunktionen bis ℓ = 1 bis 5, eine Zeile pro ℓ, als Keulen oder Kugeln. |

Die Farben richten sich nach der Art des Werts. Reelle Werte sind orange, wo sie positiv, und blau, wo sie negativ sind; in den Ansichten Kugel, Verformung und Karte gehen sie über Grau ineinander über, sodass die Knoten als null erkennbar sind. Komplexe Werte werden nach Phase auf einem Farbkreis eingefärbt, beginnend mit demselben Orange bei Phase 0 und mit Blau bei π; auf Kugel und Karte werden die Farben zu |f| = 0 hin dunkler. Die **Farblegende** in der Ecke zeigt, welches Schema verwendet wird.

**Bewegung** lässt sie um die z-Achse **rotieren** oder als **Welle** laufen, multipliziert mit e^(−iωt): Ein komplexes Yₗᵐ wandert um die Achse, ein reelles bleibt als stehende Welle an Ort und Stelle. Ist in den Systemeinstellungen „Bewegung reduzieren“ aktiviert, bleibt sie still.

**Beschriftung** zeigt oben links den Namen an oder den Namen samt exakter Formel. **Knotenlinien**, **Achsen** und **Farblegende** lassen sich ausschalten.

## Die Formel

Unter den Einstellungen zeigt der Bereich die exakte geschlossene Form einer einzelnen Kugelflächenfunktion unter den aktuellen Konventionen, etwa

Y₂¹(θ, φ) = −½ √(15/2π) sin θ cos θ e^(iφ)

Eine reelle Kugelflächenfunktion erhält zusätzlich ihre kartesische Form, etwa d_xy = ½ √(15/π) xy/r², und die Anzahl ihrer Knoten. **TeX kopieren** kopiert die Formel. **Python kopieren** kopiert ein Skript, das dasselbe Bild mit NumPy, SciPy und Matplotlib zeichnet.

## Konventionen

θ ist der Polarwinkel von +z aus und φ der Azimut von +x aus, wie in Physiklehrbüchern und bei SciPys `sph_harm_y`. Unter **Konventionen**:

- **Condon-Shortley-Phase** (standardmäßig an) ist der Faktor (−1)ᵐ bei Yₗᵐ für m > 0. Schalte sie aus, damit Yₗ⁻ᵐ die komplex Konjugierte von Yₗᵐ ist, wie in der Geodäsie und manchen Chemielehrbüchern.
- **Normierung**: orthonormiert (∫|Y|² dΩ = 1, wie in der Quantenmechanik), 4π (Geodäsie), Schmidt-seminormiert (4π/(2ℓ + 1), Geomagnetismus) oder unnormiert (Pₗᵐ(cos θ) e^(imφ)).

Reelle Kugelflächenfunktionen sind √2 (−1)ᵐ Re Yₗᵐ für m > 0 und √2 (−1)ᵐ Im Yₗ^|m| für m < 0, sodass die positive Keule von p_x unabhängig von der Phasenkonvention auf +x liegt. Eine einzelne Kugelflächenfunktion wird immer passend skaliert gezeichnet; die Konventionen ändern ihre Formel und die Gewichte der Terme in einer Summe.

## Schritte

Jeder Schritt ist ein vollständiges Bild: mit Funktion, Ansicht, angezeigter Größe, Bewegung und Blickwinkel sowie einer Bildunterschrift darunter. Über die Schrittleiste im Bereich wählst du, welchen Schritt die Einstellungen bearbeiten; die Arbeitsfläche zeigt ihn an.

- **Schritt hinzufügen** fügt eine Kopie des aktuellen Bildes dahinter ein, die du dann änderst. Mit **↑** und **↓** ordnest du Schritte um, **Entfernen** löscht einen.
- **Aufbauen** erstellt aus dem aktuellen Bild eine ganze Abfolge: jedes m zu seinem ℓ; ℓ = 0, 1, … bis zum eigenen ℓ; Bandbegrenzungen 1, 2, 4, … für eine Kappe oder einen Himmel; oder eine Summe Term für Term, normiert, während sie wächst.
- **Erster Schritt bei Folienschritt** ordnet die Schritte zwischen die übrigen Animationen der Folie ein.

Beim Wechsel zu einem Schritt geht das Bild fließend in das nächste über. Zwischen einer Karte und einer 3D-Ansicht sowie von und zu einer Tabelle wird stattdessen überblendet.

## Drucken und Export

- **PDF**: das Bild beim Öffnen und bei jedem Schritt, unbewegt, in doppelter Bildschirmauflösung.
- **Offline-HTML**: funktioniert wie in der Präsentation, ganz ohne Internet.
- **PowerPoint (.pptx)**: ein Bild davon beim Öffnen, mit dem Namen als einfachem Text.

Gezeichnet wird mit WebGL 2, das aktuelle Browser unterstützen. Wo es deaktiviert ist, weist das Element darauf hin. Da Ziehen das Element dreht, kann es keine eigene Klickaktion haben; der Klick oder das Überfahren eines anderen Elements kann es aber trotzdem ein- oder ausblenden.
