---
source: 4980981207e9
---

# Übergänge

Lege fest, wie die Folien während deiner Präsentation wechseln.

## Integrierte Übergänge

Den Übergang für die ganze Präsentation stellst du in den Präsentationseinstellungen (die Schaltfläche **Einstellungen** oben rechts) unter **Übergang** ein, den Übergang einer einzelnen Folie im Tab **Animieren** des Inspektors (oder über **Folie › Übergang…**):

| Übergang | Beschreibung |
|-----------|-------------|
| Keine | Sofortiger Wechsel |
| Überblenden | Weiche Überblendung zwischen den Folien |
| Schieben | Folien bewegen sich horizontal |
| Konvex | Konvexe 3D-Drehung |
| Konkav | Konkave 3D-Drehung |
| Zoom | Hinein- oder herauszoomen |

Du kannst auch einen **Übergang pro Folie** im Tab **Animieren** des Inspektors unter **Übergang** festlegen. Er ersetzt dann den globalen Standard.

## Differentielle Rotation

Ein eigener, von der Physik inspirierter Übergang: Horizontale Streifen ziehen mit unterschiedlicher Geschwindigkeit über den Bildschirm, schnell in der Mitte (Äquator) und langsam an den Rändern (Pole). So wird nachgebildet, wie Sterne rotieren.

1. Stelle den Übergang auf **Differentielle Rotation** (global oder pro Folie).
2. Im Präsentationsmodus löst der Wechsel zur nächsten Folie die Scheranimation aus.

### So funktioniert es

16 horizontale Streifen bedecken den Bildschirm. Jeder gleitet mit konstanter Geschwindigkeit hinaus, die proportional zu cos²(Breitengrad) ist. Dünne Trennlinien in den Bauhaus-Grundfarben (Rot, Blau, Gelb) markieren die Grenzen der Streifen. Für den langsamsten Streifen dauert die Animation etwa 1,4 Sekunden.

### Beispiel

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/dr-transition.html" style="width:100%;height:240px;border:none"></iframe>
</div>

## Übergangsgeschwindigkeit

Für jeden Übergang stellst du die Geschwindigkeit im Tab **Animieren** des Inspektors ein:

- **Schnell**: kurze Übergänge für ein zügiges Tempo
- **Standard**: normale Dauer
- **Langsam**: bewusste, dramatische Übergänge

## Auto-Animate

Für fließende Übergänge zwischen Folien:

1. Aktiviere im Tab **Animieren** des Inspektors **Auto-Animate** für die Folie.
2. Dupliziere die Folie und ordne die Elemente neu an.
3. Elemente mit derselben `data-id` (wird automatisch vergeben) gehen fließend in ihre neue Position, Größe und Gestaltung über.
