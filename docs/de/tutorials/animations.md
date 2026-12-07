---
source: 64c951c08098
---

# Animationen und Fragmente

## Eingangsanimationen

Lass Elemente erscheinen, sobald eine Folie aktiv wird.

1. Wähle ein Element aus.
2. Öffne im Inspektor rechts den Tab **Animieren** und suche **Eingangsanimation beim Öffnen der Folie**.
3. Wähle eine Vorlage:

| Animation | Beschreibung |
|-----------|-------------|
| Fade In | Einfaches Einblenden über die Deckkraft |
| Fade Up/Down/Left/Right | Einblenden + Bewegung in eine Richtung |
| Zoom In / Zoom Out | Skalieren von kleiner/größer |
| Slide Up/Down/Left/Right | Vollständiges Hereingleiten von außerhalb |
| Flip X / Flip Y | 3D-Drehung |

4. Lege **Dauer** (ms) und **Verzögerung** (ms) fest.

### Beispiel

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## Animationszeitleiste

Für die genaue Steuerung der Reihenfolge von Animationen:

1. Wähle **Ansicht › Animationszeitleiste**.
2. Unten öffnet sich eine Zeitleiste mit allen animierten Elementen.
3. Ziehe Elemente, um ihre Reihenfolge zu ändern.
4. Passe die Verzögerungen an, um die Eingänge zeitlich zu staffeln.

## Fragmente

Mit Fragmenten deckst du Elemente innerhalb einer einzelnen Folie Schritt für Schritt auf (weiter mit Pfeiltasten oder Klicks).

1. Wähle ein Element aus.
2. Aktiviere im Tab **Animieren** des Inspektors **Bei Klick erscheinen** (ein reveal.js-Fragment).
3. Wähle die Fragmentanimation: fade-in, fade-up, highlight usw.
4. Lege den **Fragmentindex** fest, um die Reihenfolge zu steuern (niedrigere Zahlen erscheinen zuerst).

Im Präsentationsmodus deckt jeder Klick oder Pfeiltastendruck das nächste Fragment auf, bevor es zur nächsten Folie weitergeht.

::: tip
Kombiniere Fragmente mit Eingangsanimationen für maximale Wirkung: Das Fragment steuert, *wann* das Element erscheint, und die Eingangsanimation, *wie* es erscheint.
:::
