---
source: fdb8ac772423
---

# Plugins verwenden

Plugins fügen Elemente hinzu, die andere Leute gebaut haben: Plots, Simulationen, Schaubilder. Jedes stammt aus einem öffentlichen GitHub-Repo, und ein Admin prüft jede Version, bevor sie gelistet wird. Du findest sie in der [Plugin-Galerie](https://parallax-presentations.com/plugins), wo jedes live auf seiner eigenen Seite läuft, oder im Editor.

## Ein Plugin installieren

Öffne im Editor in der Werkzeugleiste **Einfügen** und wähle unter **Plugins** den Eintrag **Plugins durchsuchen…** (oder **Werkzeuge › Plugins › Plugins durchsuchen…**). Suche oder scrolle unter **Durchsuchen** und wähle **Installieren**. Auf der Seite eines Plugins in der Galerie macht **In Parallax installieren** dasselbe und meldet dich vorher an, falls nötig.

Die Elemente eines installierten Plugins findest du im Menü **Einfügen** der Werkzeugleiste unter **Plugins**, in jeder Präsentation. Die Installation gilt für dein Konto; das Menü anderer Leute ändert sich dadurch nicht.

## Das Element eines Plugins verwenden

Füge es über **Einfügen › Plugins** ein und verschiebe und skaliere es dann wie jedes andere Element. Um es auf der Arbeitsfläche zu bedienen, wähle es zuerst aus: Das Element eines Plugins reagiert nur auf Klicks und Hover, solange es ausgewählt ist. Die meisten Plugins haben ihre Einstellungen im Element selbst, zum Beispiel über einen Einstellungsknopf in einer Ecke.

Ist das Element ausgewählt, zeigt der Eigenschaftenbereich, um welches Plugin es sich handelt, seine Version und einen Link zu seiner Seite in der Galerie.

Das Element eines Plugins sieht gleich aus und funktioniert gleich, wenn du präsentierst, einen Link teilst oder exportierst. Es kann die Datensätze der Präsentation lesen; siehe [Live-Datensätze](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).

## Versionen und Updates

Ein Element behält die Version seines Plugins, mit der es eingefügt wurde. Eine neue Version ändert also nie eine Präsentation, die du schon erstellt hast.

Wird eine neuere Version gelistet, weist der Editor über der Arbeitsfläche darauf hin, und auch der Eigenschaftenbereich bietet sie an. **Aktualisieren auf** bringt alle Elemente dieses Plugins in der Präsentation auf die neue Version. Ihre Einstellungen bleiben erhalten, und **Rückgängig** macht es wieder rückgängig. **Nicht jetzt** blendet das Angebot aus, bis du die Präsentation erneut öffnest.

Wird eine Version zurückgezogen, zeigen ihre Elemente „Dieses Plugin ist nicht verfügbar“, und der Editor bietet eine Version an, die du stattdessen verwenden kannst.

## Deinstallieren

Wähle in **Plugins durchsuchen…** beim Plugin **Installiert**. Es verschwindet aus **Einfügen › Plugins**. Seine Elemente, die schon in Präsentationen sind, werden weiterhin angezeigt, für dich und für alle, die diese Präsentationen öffnen: Eine Präsentation zeigt ihre Plugins, egal ob die Person, die sie ansieht, sie installiert hat oder nicht.

## Worauf ein Plugin zugreifen kann

Ein Plugin läuft in einer Sandbox. Es sieht weder dein Konto noch den Rest der Präsentation oder die Seite drumherum. Es sieht die Einstellungen seines eigenen Elements und, wenn es danach fragt, die Datensätze der Präsentation.

Es kann nur die Websites erreichen, die auf seiner Seite in der Galerie unter **Erreicht** aufgeführt sind. Die meisten Plugins erreichen keine und funktionieren offline und in exportierten Präsentationen.

## Eigene Plugins veröffentlichen

Siehe [Plugins schreiben](./writing-plugins.md).
