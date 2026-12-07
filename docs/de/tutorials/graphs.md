---
source: 37e038de3b53
---

# Graphen

Stelle Funktionen, Kurven, Punkte und schattierte Bereiche auf einer Folie dar und gib sie so ein, wie du es aus Desmos kennst. Schieberegler verändern den Graphen live, und beim Präsentieren können du und dein Publikum ihn verschieben, zoomen und Werte an einer Kurve ablesen.

## Einen Graphen erstellen

1. Öffne **Diagramme** in der Werkzeugleiste und klicke auf **2D-Graph**.
2. Gib in der Liste links Ausdrücke ein, einen pro Zeile. Die Vorschau rechts zeigt den Graphen so, wie ihn die Folie zeigen wird.
3. Klicke auf **Einfügen**.

Um ihn später zu ändern, doppelklicke auf den Graphen oder wähle ihn aus und klicke im rechten Bereich auf **Graph bearbeiten…**.

In der Ausdrucksliste fügt **Enter** eine Zeile hinzu, **Backspace** in einer leeren Zeile entfernt sie, und mit den Pfeiltasten wechselst du zwischen den Zeilen. **Beispiel hinzufügen…** unten fügt von jeder Art Ausdruck einen ein.

## Was du eingeben kannst

| Typ | Beispiel |
| --- | --- |
| Funktion | `y = x^2 - 2` oder einfach `x^2 - 2` |
| Funktion von y | `x = sin y` |
| Gleichung | `x^2 + y^2 = 9` |
| Schattierter Bereich | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Parameterkurve | `(3cos t, 2sin t)` |
| Polarkurve | `r = 2 + 2cos θ` |
| Punkt | `(2, 3)` |
| Stückweise Funktion | `y = {x < 0: -x, x^2}` |
| Eingeschränkter Definitionsbereich | `y = √x {0 < x < 4}` |
| Eigene Funktion | `f(x) = e^(-x^2)`, dann `y = f(x - 1)` |
| Schieberegler | `a = 2` |
| Vektorfeld | `F(x, y) = (-y, x)` |
| Gleichungssystem | `x' = y` und `y' = -sin x` |
| Richtungsfeld | `dy/dx = x - y` |
| Fläche (in 3D) | `z = sin x cos y` |
| Wert im Raum als Farbe (in 3D) | `w = x y z` |

Vektorfelder, Systeme und Richtungsfelder haben unten einen eigenen Abschnitt, ebenso 3D-Graphen.

Multiplikation braucht kein Zeichen: `2x`, `3(x + 1)`, `ab`. Funktionen gehen mit oder ohne Klammern: `sin 2x`, `sin^2 x`, `sin^-1 x`. Du kannst `π` oder `pi`, `θ` oder `theta`, `e`, `√` oder `sqrt` verwenden, `|x|` für den Betrag und Indizes wie `a_1`.

Funktionen: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (Basis 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

Für Wahrscheinlichkeit und Statistik:

| Funktion | Was sie ist |
| --- | --- |
| `erf(x)`, `erfc(x)` | Die Fehlerfunktion und 1 − erf(x), genau bis weit in den Ausläufer |
| `normcdf(x)`, `normcdf(x, μ, σ)` | Die Verteilungsfunktion der Normalverteilung; μ = 0 und σ = 1, wenn weggelassen |
| `normpdf(x)`, `normpdf(x, μ, σ)` | Die Dichte der Normalverteilung, ebenso |
| `gamma(x)`, `lgamma(x)` | Γ(x), exakt bei ganzen Zahlen (`gamma(5)` ist 24), und log Γ(x), für Argumente, die für Γ zu groß sind |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | n über k, exakt bei ganzen Zahlen; dazwischen folgt es Γ, einer glatten Kurve durch sie |

Eine Beta-Dichte mit den Schiebereglern `a` und `b` ist also `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, ein Ausläufer der Normalverteilung jenseits eines Schiebereglers `z` ist `0 <= y <= normpdf(x) {x >= z}`, und die Binomialwahrscheinlichkeiten sind `y = nCr(n, x) p^x (1-p)^(n-x)`, durch die Punkte bei ganzen Zahlen.

`beta(…)` und `gamma(…)` sind nur dann die Funktionen, wenn sie ausgeschrieben sind und Klammern folgen. Die griechischen Buchstaben `β` und `γ` sowie `beta` oder `gamma` ohne folgende Klammern sind weiterhin Schieberegler.

::: tip
Eine Potenz umfasst nur das, was direkt nach `^` kommt, `e^2x` ist also e² · x. Für einen längeren Exponenten nutze runde oder geschweifte Klammern: `e^(2x)` oder `e^{2x}`.
:::

## Schieberegler

Jeder Buchstabe außer `x`, `y`, `t`, `θ` oder `r` ist ein Schieberegler, ebenso griechische Buchstaben wie `α`, `λ` und `μ`. Wenn du einen verwendest, den es noch nicht gibt, bietet die Zeile **Schieberegler hinzufügen** an. Eine Schiebereglerzeile wie `a = 2` zeigt darunter ihren Bereich. In ihren Optionen (das Schieberegler-Symbol) kannst du Schrittweite und Geschwindigkeit einstellen und festlegen, dass der Schieberegler **beim Öffnen der Folie abspielt**.

Die Schieberegler erscheinen unten links auf der Folie, wo die Taste ▶ sie abspielt. Blende einen Schieberegler aus (das Auge), damit er nicht auf der Folie erscheint. Schalte **Schieberegler auf der Folie** aus, um alle auszublenden.

Ein Punkt aus Schiebereglern wie `(p, q)` lässt sich beim Präsentieren ziehen, und seine Schieberegler folgen.

## Schritt für Schritt

In den Optionen einer Zeile legt **Erscheint** den Schritt fest, bei dem sie hinzukommt, und **Verschwindet** den Schritt, bei dem sie geht. Der Graph baut sich dann beim Weiterschalten Schritt für Schritt auf, zusammen mit den anderen Animationen der Folie: zuerst die Rohdaten, dann eine Anpassung darüber, dann verschwinden die Rohdaten. Im Editor wird jede Zeile angezeigt, unabhängig von ihren Schritten.

## Vektorfelder und Phasenporträts

Ein Graph kann Vektorfelder, Differentialgleichungssysteme und Richtungsfelder zeichnen, mit den Bahnen, die ihnen folgen.

| Typ | Beispiel |
| --- | --- |
| Vektorfeld | `F(x, y) = (-y, x)` oder einfach `(-y, x)`, wenn es x und y verwendet |
| Gradient | `f(x, y) = x^2 - y^2`, dann `∇f` (oder `grad f`) |
| System | `x' = y` in einer Zeile und `y' = -sin x - c y` in einer anderen; oder `dx/dt = …`; oder `(x', y') = (y, -sin x)` in einer Zeile |
| System in Polarkoordinaten | `r' = μr - r^3` und `θ' = 1` |
| Richtungsfeld | `dy/dx = x - y` oder `y' = x - y` ohne `x'`-Zeile |
| Lösung eines Richtungsfelds | `y(0) = 1`, durch (0, 1) |
| Bahn entlang eines Felds oder Systems | `(x, y)(0) = (1, 0)`, ab (1, 0) |

Eine Bahn folgt dem Feld oder System, das in der Liste darüber steht, oder dem ersten darunter, wenn darüber keins steht. Ihr Startpunkt kann aus Schiebereglern bestehen, etwa `(x, y)(0) = (p, q)`; dann lässt er sich ziehen wie ein Punkt aus Schiebereglern. Ein Feld lässt sich einschränken wie eine Kurve: `F(x, y) = (1, 0) {x^2 + y^2 > 1}` ist das Feld außerhalb des Einheitskreises.

Die eigenen Schieberegler eines Felds funktionieren wie sonst auch: Ziehst du an einem, siehst du, wie sich das ganze Bild verändert, etwa eine Bifurkation, wenn `μ` die 0 durchläuft.

### Ein Feld zeichnen

In den Optionen eines Felds (das Schieberegler-Symbol):

- **Darstellen als**: **Stromlinien** (gleichmäßig verteilte Linien entlang des Flusses, mit Pfeilspitzen), **Pfeile** (auf einem Raster), **Steigungsstriche** (für Richtungsfelder), **Bewegte Teilchen** entlang des Flusses beim Präsentieren oder **Nichts**, um nur zu zeigen, was dazugehört. **Dichte** legt fest, wie eng sie beieinanderliegen.
- **Farbe**: die Farbe der Zeile oder **blasser, wo schwächer**. Pfeile können alle gleich lang sein oder länger, wo das Feld stärker ist.
- **Schattierung**, für ein Vektorfeld: seine Stärke, Divergenz oder Rotation im Hintergrund, orange, wo positiv, und blau, wo negativ.

Ein System zeichnet standardmäßig Stromlinien, ein Vektorfeld Pfeile und ein Richtungsfeld Steigungsstriche.

### Gleichgewichtspunkte, Separatrizen und Nullklinen

Für ein System oder die Nullstellen eines Vektorfelds findet der Graph die sichtbaren Gleichgewichtspunkte und klassifiziert jeden anhand seiner Jacobi-Matrix. Jede Art hat ihre eigene Form, sodass sich ein Porträt auch in Graustufen lesen lässt: Eine gefüllte Scheibe ist stabil (ein Knoten oder eine Spirale), ein offener Ring instabil, eine halb gefüllte Scheibe in einem Ring ein Sattel, ein Punkt in einem Ring ein Zentrum und eine offene Raute ein entarteter Punkt. Zeige auf einen, um neben seiner Form seine Art abzulesen, seine Eigenwerte sowie Spur und Determinante seiner Jacobi-Matrix. Ein Zentrum wird aus der Linearisierung bestimmt, die es nicht von einer sehr langsamen Spirale unterscheiden kann.

Ebenfalls in den Optionen:

- **Separatrizen von Sätteln**: die Kurven in jeden Sattel hinein und aus ihm heraus, dicker gezeichnet: die stabilen, hineinlaufenden durchgezogen, die instabilen, herauslaufenden gestrichelt. Eine Kurve, die beides ist, also der Ausgang eines Sattels und der Eingang eines anderen, ist eine durchgezogene Linie unter einer gestrichelten.
- **Nullklinen**: gestrichelte Linien, wo x′ = 0 und wo y′ = 0, mit Legende.
- **Spur-Determinanten-Ebene**: ein kleines Diagramm oben rechts, das zeigt, wo jeder Gleichgewichtspunkt zwischen Sätteln, Knoten, Spiralen und Zentren liegt, jeder in seiner Form. Es bewegt sich mit den Schiebereglern.

Jedes davon kann bei einem eigenen Schritt erscheinen, sodass sich ein Porträt beim Präsentieren aufbauen kann: das Feld, dann die Gleichgewichtspunkte, dann die Separatrizen.

Die Formen und Separatrizen erscheinen in der Grundfarbe des Graphen und der Farbe der Zeile. Ein Design kann ihnen stattdessen Farben nach Stabilität geben: Separatrix zeichnet Anziehendes in Blau und Abstoßendes in Zinnoberrot, sodass ein Sattel halb blau in einem zinnoberroten Ring ist.

### Bahnen beim Präsentieren

Klicke irgendwo auf den Graphen, um eine Bahn durch diesen Punkt zu starten, zeitlich in beide Richtungen (bei einem Richtungsfeld die Lösung durch ihn). **Bahnen löschen** oben rechts entfernt sie, und sie sind weg, wenn die Folie erneut gezeigt wird. Ziehen verschiebt weiterhin die Ansicht. Schalte das mit **Ein Klick startet eine Bahn hindurch** in den Optionen des Felds aus.

Eine Bahnzeile kann vorwärts, rückwärts oder in beide Richtungen laufen, und ein Punkt kann im eigenen Tempo des Systems auf ihr mitfahren. Bahnen enden, wo sie zur Ruhe kommen, die Ansicht verlassen oder zu ihrem Startpunkt zurückkehren.

In einem PDF werden Teilchen als unbewegte Stromlinien gezeichnet, Punkte stehen still, und angeklickte Bahnen fehlen.

## 3D-Graphen

Stelle einen Graphen oben in seinem Editor auf **3D** um oder wähle in der Werkzeugleiste unter **Diagramme** den Eintrag **3D-Graph**. Dieselbe Ausdrucksliste zeichnet dann Flächen, Kurven und Punkte in einer Box, die du beim Präsentieren drehen kannst.

| Typ | Beispiel |
| --- | --- |
| Fläche | `z = sin x cos y` oder einfach `sin x cos y` |
| Fläche entlang einer anderen Achse | `x = y z`, `y = x^2 + z` |
| Zylinderkoordinaten | `z = 8 - r^2/4`, mit r und θ |
| Eingeschränkte Fläche | `z = 8 - r^2/4 {r < 6}` |
| Implizite Fläche | `x^2 + y^2 + z^2 = 36`, `r = 4` (ein Zylinder) |
| Parameterfläche | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, über u und v |
| Kurve | `(5cos t, 5sin t, t/2)`, über t |
| Punkt | `(2, 3, 4)` |
| Eigene Funktion | `f(x, y) = x y / 10`, gezeichnet als z = f(x, y) |

In 3D sind `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` und `w` Variablen und können daher keine Schieberegler sein; jeder andere Buchstabe kann es. Die Bereiche für u und v einer Parameterfläche stehen unter der Zeile (anfangs 0 bis 2π und 0 bis π), wie der t-Bereich einer Kurve. Eine Fläche endet dort, wo ihre Einschränkung endet, genau an deren Rand.

Schattierte Bereiche sowie die Vektorfelder und Systeme von oben gibt es nur in 2D.

In den Optionen einer Fläche:

- **Farbe**: die Farbe der Zeile, nach Höhe (die Farbskala Viridis, vom Boden der Box bis zu ihrer Oberseite) oder nach einer Funktion (siehe unten).
- **Gitterlinien**: das auf eine Fläche gezeichnete Raster, alle so und so viele Einheiten (oder bei jedem 16. Teil von u und v).
- **Höhenlinien**: wo z eine runde Zahl ist.
- **Detail**: Fein zeichnet sie auf einem feineren Raster.

### Eine vierte Dimension als Farbe

Ein Wert an jedem Punkt des Raums, etwa eine Temperatur oder eine Dichte, besteht aus drei Dimensionen Ort und einer Dimension Farbe.

| Typ | Beispiel |
| --- | --- |
| Wert im Raum | `w = sin x + sin y + sin z` |
| Als Funktion | `f(x, y, z) = x^2 + y^2 - z^2` |
| Eingeschränkt | `w = x y z {x^2 + y^2 + z^2 < 64}` |

In seinen Optionen, unter **Darstellen als**:

- **Schnitte hindurch**: Ebenen bei x, y und z, nach dem Wert gefärbt und unbeleuchtet, damit die Farben unverfälscht wirken. Jede beginnt in der Mitte der Box. Gib eine Zahl ein, um eine zu verschieben, oder den Namen eines Schiebereglers (wie `c`), um sie mit dem Schieberegler zu bewegen; spielst du ihn beim Präsentieren ab, wandert der Schnitt hindurch. **Höhenlinien** fügen Linien hinzu, wo der Wert eine runde Zahl ist.
- **Niveauflächen**: durchscheinende Flächen, auf denen der Wert konstant ist, gleichmäßig über den Farbbereich verteilt, sodass `x^2 + y^2 - z^2` seinen Kegel zwischen den beiden Arten von Hyperboloiden zeigt. Wähle, wie viele es sind und wie durchscheinend.
- **Punkte**: ein Raster aus Punkten, jeder nach dem Wert an seiner Stelle gefärbt. Mit **Größe nach Wert** werden Punkte zum oberen Ende des Bereichs hin größer (bei Blau bis Orange zu beiden Enden hin), sodass große Werte hervorstechen.

Auch jede Fläche oder Kurve lässt sich nach einer Funktion färben: Wähle in ihren Optionen **Farbe: Nach einer Funktion…** und gib sie ein, etwa `x y z` auf einer Kugel oder `t` entlang einer Kurve. Die Funktion einer Fläche kann x, y und z (sowie r und θ) verwenden, die einer Parameterfläche auch u und v, die einer Kurve t. Sie kann deine eigene Funktion aufrufen, etwa `f(x, y, z)`; blende in der Zeile von f das Auge aus, um danach zu färben, ohne f zusätzlich zu zeichnen.

Die Farben stammen aus einer von zwei Skalen:

- **Viridis**, dunkelviolett bis gelb, für Werte, die nur steigen.
- **Blau bis Orange**, grau bei 0, für Werte, die sowohl negativ als auch positiv sind.

**Auto** wählt Blau bis Orange, wenn die Werte beide Vorzeichen haben, sonst Viridis. Der Bereich reicht vom kleinsten bis zum größten Wert, nach außen gerundet; lege eines der Enden fest, um ihn zu fixieren. Eine Farbleiste rechts beschriftet jede in Farbe dargestellte Zeile; schalte sie mit **Farbleisten** aus.

### Die Ansicht

Lege unter der Vorschau die x-, y- und z-Bereiche der Box fest. Ziehe die Vorschau, um sie zu drehen, und scrolle zum Zoomen: Zoomen skaliert die Bereiche der Box, sodass mehr oder weniger von einer Fläche zu sehen ist. So, wie die Vorschau gedreht ist, beginnt die Folie, und **Zurücksetzen** kehrt zu −10 bis 10 auf jeder Achse zurück. Die Box wird immer als Würfel gezeichnet, sodass eine Fläche sie unabhängig von ihren Einheiten ausfüllt.

Beim Präsentieren ziehst du zum Drehen, scrollst oder nutzt die Pinch-Geste zum Zoomen und doppelklickst zum Hineinzoomen; ⟲ kehrt zur Startansicht zurück. **Beim Präsentieren drehen** dreht sie langsam, bis jemand sie zieht. **Drehen und Zoomen sperren** lässt sie, wie sie ist.

3D-Graphen werden mit WebGL 2 gezeichnet, das aktuelle Browser unterstützen. In einem PDF werden sie unbewegt in der Startansicht gezeichnet.

## Daten darstellen

Ein Graph kann die Zeilen eines Datensatzes neben seinen Kurven darstellen. Verknüpfe den Datensatz zuerst mit der Präsentation (**Werkzeuge › Datensätze…**; siehe [Live-Datensätze](./live-datasets.md)), und klicke dann unter der Ausdrucksliste auf **+ Daten**. Die neue Zeile stellt die ersten beiden Zahlenspalten des Datensatzes dar; wähle in ihr den Datensatz und die Spalten für **x** und **y**. In einem neuen Graphen ersetzt sie das Beispiel, und die Ansicht passt sich an die Daten an, sobald sie eintreffen.

| Auswahl | Was sie bewirkt |
| --- | --- |
| **Punkte**, **Linie** oder **Balken** | Wie jede Zeile gezeichnet wird. Eine Linie verbindet die Zeilen in ihrer Reihenfolge. Balken stehen auf 0 und reichen von x bis **Balken enden bei** (die `_to`-Spalte eines Histogramm-Schritts) oder bis zur Hälfte zu ihren Nachbarn. |
| **Färben nach** | Eine Spalte mit Kategorien bekommt je eine Farbe (die acht häufigsten; der Rest ist grau), mit Legende; eine Spalte mit Zahlen bekommt eine Farbskala. |
| **Größe nach** | Größere Werte, größere Punkte, nach Fläche. |
| **Beschriftung** | Die Spalte, die zusammen mit den Werten der Zeile angezeigt wird, wenn du darauf zeigst. |
| **x-Fehler**, **y-Fehler** | Fehlerbalken, ± der Wert der Spalte. |
| **Punktgröße**, **Deckkraft**, **Erscheint** | Wie bei jeder Zeile. |

Unter jeder Datenzeile gibt der Graph an, wie viele Zeilen sie hat oder warum sie keine hat. Er stellt bis zu 200.000 Zeilen eines Datensatzes dar. Die Zeilen sind die der Präsentation: eine Version, die die Präsentation festlegt, mit den angewendeten Schritten des Datensatzes. In den **Schritten** eines Datensatzes filterst du Zeilen oder fasst sie für ein Histogramm in Klassen zusammen.

Für ein Exoplaneten-Diagramm nimm den Datensatz aus [Live-Datensätze](./live-datasets.md): `pl_orbper` waagerecht, `pl_bmasse` senkrecht, beide Skalen **Log**, gefärbt nach `discoverymethod` und beschriftet mit `pl_name`. Füge dann eine Kurve wie `y = 0.5 x^(2/3)` über den Punkten hinzu.

Graphen zeigen ihre Daten überall, wo die Präsentation hinkommt: im Editor, im Präsentationsmodus, in Freigabelinks, Live-Sitzungen, exportierten HTML-Dateien und PDFs sowie in Präsentationen, die auf GitHub oder Zenodo veröffentlicht sind. Die Präsentation enthält die Spalten, die ihre Graphen darstellen, sodass sie offline funktioniert und nie auf eine Quelle wartet (siehe [Live-Datensätze](./live-datasets.md#data-in-presented-decks)).

## Eine matplotlib-Abbildung importieren

Eine aus matplotlib gespeicherte Abbildung kann so auf eine Folie kommen, dass ihre Ebenen Schritt für Schritt erscheinen und verschwinden: **Einfügen › Diagramme › Plot aus SVG/PDF…** (oder **Datei › Importieren › Plot aus einer PDF- oder SVG-Abbildung…**). Oder zieh das PDF oder SVG auf die Folie: Es wird vollständig als ein Bild eingefügt, und **Abbildungsebenen bearbeiten…** in seinem Kontextmenü zerlegt es in seine Ebenen, gestapelt an seiner Stelle. (Ein SVG, das keine matplotlib-Abbildung ist, wird als Bild eingefügt, und ein PDF, das keine ist, bietet seine Seiten an.) Parallax liest die Abbildung in deinem Browser und zeigt daneben, was es gefunden hat: die Achsen mit ihren Skalen (linear oder logarithmisch), Bereichen und Beschriftungen sowie jede Ebene, benannt nach der Legende. Jede Ebene lässt sich umbenennen und weglassen, und du kannst festlegen, bei welchem Schritt sie erscheint und bei welchem sie verschwindet; **Eine pro Schritt** bringt sie in der Reihenfolge der Legende herein. Wähle dann, was daraus werden soll:

- **Abbildung unverändert lassen**: Die Abbildung bleibt genau so, wie matplotlib sie gezeichnet hat. Sie wird in der Reihenfolge, in der matplotlib sie gezeichnet hat, in Bilder zerlegt, die in einer Gruppe gestapelt sind: ein SVG in SVG-Bilder, ein PDF in PNG-Bilder. Jede Ebene ist bis zu ihrem Schritt ausgeblendet und ab dem Schritt, bei dem sie verschwindet, wieder, mit einem gewöhnlichen Zustand und Zustandsschritten. Wo matplotlib eine Ebene teilweise über eine andere gezeichnet hat (etwa eine Linie zwischen den Fehlerbalken und den Markern einer Reihe) oder die Legende über die Daten, behalten die Bilder dieser Ebene ihre Plätze im Stapel, sodass die Folie bei sichtbaren Ebenen der Abbildung entspricht. Der Legendeneintrag jeder Ebene erscheint und verschwindet mit ihr, und der Rahmen der Legende ist ab dem Schritt sichtbar, bei dem ihr erster Eintrag erscheint, bis ihr letzter verschwindet. Eine weggelassene Ebene wird samt Legendeneintrag aus der Abbildung entfernt (der Rahmen behält seine Größe). **Transparenter Hintergrund** lässt das Weiß hinter der Abbildung und hinter ihren Achsen weg, wie `savefig(transparent=True)`, sowie innerhalb des Legendenkastens, sodass die Folie durchscheint (der Kasten behält seinen Umriss). **Achsen und Text: Dunkel** passt die Abbildung an eine dunkle Folie an: Schwarzer Text, schwarze Achsenlinien und Teilstriche werden weiß, und jedes andere Grau wird ebenfalls umgekehrt (ein weißer Hintergrund wird schwarz, der hellgraue Umriss der Legende dunkelgrau), während die Ebenen ihre Farben behalten. Klicke auf die Farbe einer Ebene, um sie in einer anderen zu zeichnen: Ihre Linie oder Marker, Fehlerbalken und Legendeneintrag ändern sich, ihre Beschriftung nicht, und ↺ stellt ihre eigene Farbe wieder her. (Nur die Hauptfarbe der Ebene ändert sich: Ränder oder Fehlerbalken, die matplotlib in einer eigenen Farbe gezeichnet hat, behalten diese.) Ein Legendeneintrag für die ganze Abbildung übernimmt die neue Farbe, sobald jede Ebene, die er benennt, sie hat. Unter **Titel und Beschriftungen** änderst du den Wortlaut des Titels eines Panels, seiner Achsenbeschriftungen oder des Abbildungstitels (`fig.suptitle`): Sie werden so neu gezeichnet, wie matplotlib Text zeichnet, in dessen eigenen DejaVu-Schriften, in gleicher Größe und gleichem Winkel und zentriert (oder an einem Ende ausgerichtet) dort, wo der alte Text stand. Mathematik in einer Beschriftung (`$…$`) wird nach einer Änderung als einfacher Text gezeichnet, gib Symbole wie μ also direkt ein. Die Vorschau zeigt die Abbildung so, wie sie aussehen wird. Die Datei wird mit den Bildern gespeichert: Um die Ebenen umzubenennen, ihre Schritte oder Farben zu ändern, eine wiederherzustellen, die Titel und Beschriftungen zu ändern oder den Hintergrund oder die Art der Folie zu ändern, klicke mit der rechten Maustaste auf die Abbildung und wähle **Abbildungsebenen bearbeiten…**.
- **Graph aus ihren Daten erstellen** (ein PDF oder SVG): Die Daten der Ebenen kommen in einen mit der Präsentation verknüpften Datensatz („*Abbildung*-Daten“), dargestellt von einem Parallax-Graphen in den Farben der Abbildung (oder den von dir gewählten), auf den du zeigen und den du umgestalten und ändern kannst wie jeden Graphen. Marker, Balken und Fehlerbalken werden exakt übernommen; Linien verlaufen durch die Punkte, mit denen die Datei sie zeichnet (matplotlib lässt Punkte weg, die das Bild nicht verändern; speichere mit `plt.rcParams['path.simplify'] = False`, um alle zu behalten).

Um eine unverändert gelassene Abbildung zu beschriften, nutze **Anmerkungen** im selben Editor: **+ Pfeil** und ein Klick auf einen Punkt erzeugt Text mit einem Pfeil darauf, **+ Ring** kreist einen Punkt ein, und mit **+ Rahmen** ziehst du über einen Abschnitt der Daten. Ein Klick rastet am nächsten Datenpunkt ein, und der Text eines Pfeils ist anfangs dessen Wert. Gib den Text ein, wähle die Schritte, bei denen er erscheint und verschwindet (anfangs nach den Ebenen), und ziehe ihn über die Abbildung, um ihn zu verschieben. Jede Anmerkung ist an ihre Stelle in den Daten geheftet, in ihrem Panel, auch bei logarithmischen Achsen. Auf der Folie besteht sie aus gewöhnlichem Text, Pfeilen und Formen in der Gruppe der Abbildung und lässt sich daher wie alles andere umgestalten; beim erneuten Öffnen behält der Editor dieses Aussehen und die Stellen, an die der Text verschoben wurde, und zeichnet einen Pfeil neu, der von dort ausgeht.

Eine unverändert gelassene Abbildung mit mehreren Panels (`plt.subplots`, ein Inset) listet jedes Panel mit seinen Ebenen darunter auf. Ein Panel erscheint und verschwindet als Ganzes (seine Achsen, Beschriftungen und sein Titel), und seine Ebenen sind nur sichtbar, solange es selbst sichtbar ist; **Eine pro Schritt** bringt das erste Panel mit der Folie herein, dann seine Ebenen, dann das nächste Panel und seine Ebenen. Panels werden nach ihren Titeln benannt oder nach ihrer Lage (oben links, Inset). Ebenen werden nach der Legende ihres Panels benannt oder sonst nach einer Legende für die ganze Abbildung (`fig.legend`), deren Einträge ebenfalls erscheinen und verschwinden: jeder ab dem Schritt, bei dem die erste von ihm benannte Ebene erscheint (in einem beliebigen Panel), bis die letzte verschwindet, und ihr Rahmen, solange ein Eintrag sichtbar ist. Der eigene Titel der Abbildung bleibt, wie er gezeichnet ist.

Ein Graph aus ihren Daten besteht aus einem einzigen Achsensystem mit nummerierten Teilstrichen. Bei einer Abbildung mit mehreren Panels wählst du unter **Graph erstellen aus**, welches Panel: jedes, dessen Zahlen sich lesen lassen (bei gemeinsamen Achsen haben manche Panels keine), beginnend mit dem größten; der Datensatz wird nach der Abbildung und dem Panel benannt. Ein PNG oder JPEG enthält keine lesbaren Daten. Gefüllte Flächen wie `fill_between` und Bilder wie die von `imshow` werden weggelassen, und der Dialog weist darauf hin.

## Gestaltung

- **Farbe**: Klicke auf den Punkt neben einer Zeile.
- **Linie**: durchgezogen, gestrichelt oder gepunktet, und ihre Stärke (in den Optionen der Zeile). Eine strikte Ungleichung (`<`, `>`) hat immer einen gestrichelten Rand.
- **Füllung** (für einen schattierten Bereich, in seinen Optionen): einfarbig oder schraffiert, mit diagonalen Linien in der Farbe der Zeile über einem helleren Ton. Ein schraffierter Ausläufer oder Bereich hebt sich auch dann von einem einfarbigen ab, wenn die Folie in Graustufen gedruckt wird.
- **Punkte**: eine Beschriftung oder ihre Koordinaten.
- **Farben für eine helle oder dunkle Folie**: passt Raster, Achsen und Zahlen an die Folie an.
- **Hintergrund**: standardmäßig durchsichtig, sodass die Folie hinter dem Graphen sichtbar ist.

## Die Ansicht

Lege unter der Vorschau den Bereich von **x** fest, oder ziehe die Vorschau, um dich zu bewegen, und scrolle zum Zoomen. Was die Vorschau zeigt, ist das, womit die Folie beginnt. Mit **Gleiche Skalierung** ist eine Einheit auf beiden Achsen gleich lang, und die Höhe richtet sich nach der Breite. **Zurücksetzen** kehrt zu −10 ≤ x ≤ 10 zurück. **An Daten anpassen** zeigt alle Zeilen aus den Datenzeilen des Graphen.

Unter **Skalen** kann jede Achse **Linear** oder **Log** sein. Eine logarithmische Achse verteilt Zehnerpotenzen gleichmäßig, zeigt also nur positive Werte, und ihre Zahlen liegen bei 1, 10, 100 usw. (mit 2 bis 9 dazwischen, wenn du hineinzoomst). Kurven folgen der Skala: `y = x^2` ist auf zwei logarithmischen Achsen eine Gerade.

Du kannst auch Raster, Achsen, Zahlen und Schieberegler ein- oder ausblenden und die Achsen beschriften.

## Präsentieren

- Ziehe, um dich zu bewegen, scrolle oder nutze die Pinch-Geste zum Zoomen, und doppelklicke zum Hineinzoomen.
- Fahre mit der Maus über eine Kurve, um ihren Wert abzulesen, oder über einen Datenpunkt, um seine Zeile zu sehen.
- Die Taste ⟲ kehrt zur Startansicht zurück.

Schalte **Verschieben und Zoomen sperren** ein, um die Ansicht festzuhalten. Schieberegler und ziehbare Punkte funktionieren weiterhin.

In einem PDF werden Graphen im Endzustand gezeichnet: alle Schritte sichtbar, Schieberegler auf ihren gespeicherten Werten.
