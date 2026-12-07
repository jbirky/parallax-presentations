---
source: b8f9eacce0b4
---

# Freikörperbilder

Zeichne einen Körper und die Kräfte, die auf ihn wirken: einen Block auf dem Boden oder einer schiefen Ebene, ein Schild an zwei Seilen, einen Ball, der durch die Luft fällt. Lass unbekannte Kräfte offen, und das Schaubild berechnet sie mit dem zweiten newtonschen Gesetz, sodass die Pfeile die richtige Länge bekommen. Baue das Schaubild beim Präsentieren Kraft für Kraft auf und kopiere es als TikZ in einen Artikel.

## Ein Freikörperbild erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Freikörperbild**.
2. Der Editor öffnet sich mit einem ruhenden Block auf einer schiefen Ebene. Ändere ihn, wähle unter **Starten mit…** ein anderes Schaubild oder wähle **Leer**.
3. Klicke auf **Einfügen**.

Um es später zu ändern, doppelklicke auf das Schaubild oder wähle es aus und klicke in der rechten Leiste auf **Freikörperbild bearbeiten…**.

## Kräfte hinzufügen

In der linken Spalte stehen die Kraftarten. Klicke auf eine oder drücke ihre Taste, um sie in ihrer üblichen Richtung hinzuzufügen:

| Kraft | Taste | Anfangsrichtung | Ihr Betrag |
|---|---|---|---|
| Gewichtskraft | `W` | senkrecht nach unten | *mg*, aus der Masse des Körpers |
| Normalkraft | `N` | von der Fläche weg | berechnet |
| Reibung | `F` | die Schräge hinauf oder entlang des Bodens zurück | in Ruhe berechnet, beim Gleiten μ mal die Normalkraft |
| Seilkraft | `T` | entlang ihres Seils | vorgegeben |
| Äußere Kraft | `A` | nach rechts | vorgegeben |
| Luftwiderstand | `D` | nach oben | vorgegeben |
| Federkraft | `S` | entlang der Fläche zurück | vorgegeben |
| Sonstige | `O` | unter 45° | vorgegeben |

Du kannst auch vom Körper aus ziehen, um eine äußere Kraft in beliebigem Winkel zu zeichnen.

Ziehe den Pfeil einer Kraft, um sie zu drehen. Ist ihr Betrag vorgegeben, legst du ihn beim Ziehen gleich mit fest. Winkel rasten in 5°-Schritten ein sowie horizontal, vertikal, entlang der Fläche und senkrecht dazu. Halte `Alt` gedrückt, um frei zu drehen. Wähle eine Kraft aus, um sie in der rechten Leiste genau einzustellen:

- **Beschriftung**: TeX, mit Schaltflächen für die üblichen Bezeichnungen.
- **Betrag**: **Vorgegeben** in Newton, **Berechnet**, **Aus der Masse** (Gewichtskraft) oder **μ × Normalkraft** (Reibung).
- **Richtung**: ein Winkel zur Horizontalen oder zur Fläche. Die Normalkraft steht im 90°-Winkel zur Fläche und die Reibung liegt entlang der Fläche, sodass beide einer schiefen Ebene folgen, wenn du sie neigst.
- **Komponenten anzeigen** entlang der Achsen des Schaubilds, als gestrichelte Pfeile mit eigenen Beschriftungen, etwa *mg* sin θ.
- **Winkel markieren** zur Horizontalen, zur Vertikalen, zur Fläche oder zur Normalen.
- **Seil zeichnen**, für Seil- und Zugkräfte.
- **Farbe** und der **Schritt**, in dem sie erscheint.

## Der Körper, seine Umgebung und seine Bewegung

Wenn keine Kraft ausgewählt ist, stellst du in der rechten Leiste Folgendes ein:

- **Körper**: ein Quader, eine Kugel oder ein Punkt, mit Beschriftung und Masse.
- **Umgebung**: keine, ein Boden, eine schiefe Ebene (mit einem Regler für ihren Winkel), eine Wand oder eine Decke. Ein strenges Freikörperbild zeigt nur den Körper, daher lässt sich **Umgebung zeichnen** ausschalten.
- **Bewegung**:
  - **In Ruhe oder gleichförmig**: Die berechneten Kräfte nehmen die Werte an, die alle anderen ausgleichen, sodass Σ*F* = 0.
  - **Gleitet entlang der Fläche**: Die Beschleunigung entlang der Fläche wird ebenfalls berechnet.
  - **Frei**: Nichts wird berechnet, und *a* = Σ*F* / *m*.
- **Darstellung**: ob die Kräfte im Mittelpunkt beginnen (so ist es in der Einführungsphysik üblich) oder dort, wo sie angreifen, die Achsen (waagerecht oder entlang der Fläche), der Maßstab in Newton pro Zentimeter Pfeil, Werte in den Beschriftungen und die resultierende Kraft.

Oben in der Leiste siehst du immer, was die Kräfte zusammen ergeben: jeden Betrag und woher er kommt, Σ*F*, *a* und alles, was deine Aufmerksamkeit braucht.

## Unbekannte berechnen

Bis zu zwei Kräfte lassen sich berechnen, beim Gleiten eine Kraft und die Beschleunigung. Zum Beispiel:

- Ein Block, der auf einer schiefen Ebene ruht: die Normalkraft und die Haftreibung.
- Ein Block, der mit Gleitreibung hinabrutscht: die Normalkraft und wie stark er beschleunigt.
- Ein Schild an zwei Seilen: beide Seilkräfte.

Wird ein Ergebnis negativ, zeigt der Pfeil in die Richtung, in die die Kraft tatsächlich wirkt, und die Leiste erklärt, was das bedeutet. Negative Reibung zeigt in die andere Richtung. Eine negative Normalkraft bedeutet, dass der Körper die Fläche verlassen würde, und eine negative Seilkraft, dass ein Seil drücken müsste. Mehr als zwei Unbekannte oder zwei auf derselben Linie lassen sich nicht berechnen, und die Leiste weist darauf hin.

## Präsentieren

Weise den Kräften Schritte zu, um das Schaubild aufzubauen, während du sprichst. Jede Kraft wird von ihrem Angriffspunkt aus gezeichnet, dann werden ihre Beschriftung, ihre Komponenten und ihre Winkelmarkierung eingeblendet. Die resultierende Kraft kann einen eigenen Schritt bekommen, meist den letzten. Schritte können Untertitel haben, die du im Abschnitt **Schritte** einträgst, wenn keine Kraft ausgewählt ist. **Frühere Schritte abblenden** blendet aus, was davor kam. **Aufbau ansehen** spielt die Schritte im Editor ab.

Die resultierende Kraft wird gestrichelt neben dem Schaubild gezeichnet, damit sie nicht über den Kräften liegt, die sie zusammenfasst.

Ein PDF enthält für jeden Schritt eine Seite. Beim Export nach PowerPoint wird das Schaubild als Bild eingefügt.

## TikZ

**TikZ kopieren** (im Editor oder in der rechten Leiste) kopiert das Schaubild als reines TikZ. Es braucht `\usetikzlibrary{arrows.meta, patterns}`. Jede Kraft ist ein Pfeil in Polarform von ihrem Angriffspunkt aus, etwa `\draw[force] (0,0) -- ++(-90:3.27) node[below] {$mg$};`, sodass du Winkel und Länge leicht von Hand ändern kannst.
