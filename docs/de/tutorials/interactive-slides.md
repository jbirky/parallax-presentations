---
source: 7801c92541a5
---

# Links, Klick- und Hover-Aktionen

Gestalte Folien, die wie eine Website auf Klicks und Hover reagieren: Buttons, die zu einer anderen Folie springen, Text, der auf eine Folie verlinkt, Tabs, die wechseln, was angezeigt wird, Elemente, die beim Klicken erscheinen, Beschriftungen, die erscheinen, solange der Mauszeiger über einem Teil eines Schaubilds ist, und Karten, die sich umdrehen, oder Antworten, die grün werden. Klick- und Hover-Aktionen funktionieren beim Präsentieren, in exportierten HTML-Dateien und über Freigabelinks.

## Text mit einer Folie verlinken

1. Doppelklicke auf ein Textelement und markiere die Wörter, die du verlinken willst.
2. Klicke in der Textleiste auf **Link hinzufügen** oder drücke `Ctrl+K`.
3. Wähle oben im Dialog **Folie**, wähle die Folie aus und klicke auf **Einfügen**.

Folienlinks verweisen auf die Folie selbst und nicht auf ihre Position, sie funktionieren also weiter, wenn du Folien umsortierst. Wähle stattdessen **Webseite**, um auf eine Webadresse zu verlinken.

## Klick-Aktionen

Jedes Element kann beim Präsentieren etwas tun, wenn darauf geklickt wird:

1. Wähle das Element aus.
2. Öffne rechts im Inspektor den Tab **Animieren** und suche **Interaktionen**.
3. Wähle unter **Beim Klicken**, was passiert:

| Beim Klicken | Was es tut |
|----------|--------------|
| Zu Folie springen | Springt zu der Folie, die du auswählst |
| Nächste Folie, Vorherige Folie | Geht eine Folie vor oder zurück |
| Elemente ein-/ausblenden oder ändern | Blendet andere Elemente auf derselben Folie ein, aus oder um oder versetzt sie in [Zustände](#states) |
| Webseite öffnen | Öffnet eine `https://`-, `http://`- oder `mailto:`-Adresse, in einem neuen Tab, außer du entfernst den Haken bei **In neuem Tab öffnen** |

Elemente mit einer Klick-Aktion haben auf der Arbeitsfläche ein kleines blaues Abzeichen, etwa **↗ Folie** oder **◐ Ein/aus**, und solche mit einer Hover-Aktion zeigen **◑ Hover**.

Beim Präsentieren zeigen anklickbare Elemente einen Handzeiger und reagieren, wenn du mit der Maus darüberfährst. **Hover-Stil** legt fest, wie: **Aufhellen** (Standard), **Anheben**, **Vergrößern** oder **Nichts**. Sie lassen sich auch mit `Tab` erreichen und mit `Enter` oder `Space` anklicken.

Gut zu wissen:

- Eine Klick-Aktion an einem gruppierten Element gilt für die ganze Gruppe, sodass jeder Teil eines gruppierten Buttons funktioniert.
- HTML-Einbettungen, p5.js-Sketches, Video, Audio, Zeichnungen und Plugins verarbeiten ihre Klicks selbst und bekommen daher keine Klick- oder Hover-Aktion. Ein Klick oder Hover auf etwas anderes kann sie aber ein- oder ausblenden.
- Ein Bild mit **Zum Vergrößern klicken** oder **Pop-up-Text** tut beim Klicken genau das. Schalte diese Optionen aus, um ihm eine andere Klick-Aktion zu geben.
- Ein Link im Text eines anklickbaren Elements wird anstelle der Aktion des Elements geöffnet.

## Hover-Aktionen

Ein Element kann auch andere ein- oder ausblenden, solange der Mauszeiger darüber ist:

1. Wähle das Element aus.
2. Setze unter **Interaktionen** **Beim Überfahren** auf **Elemente ein-/ausblenden oder ändern**.
3. Setze jedes Element in der Liste auf **Anzeigen** oder **Ausblenden**.

Beim Präsentieren:

- Was ein Hover ein- oder ausblendet, wird zurückgesetzt, sobald der Mauszeiger das Element verlässt. Das passiert erst nach einem kurzen Moment, damit der Zeiger eine Lücke zu einer eingeblendeten Karte überqueren kann, und die Karte bleibt, solange der Zeiger auf ihr ist.
- Wenn du das Element mit `Tab` ansteuerst, wird sein Hover ebenfalls angezeigt.
- Auf einem Touchscreen schaltet ein Tippen den Hover ein und ein zweites Tippen wieder aus, ebenso ein Tippen an eine andere Stelle. Hat das Element auch eine Klick-Aktion, führt ein Tippen stattdessen die Klick-Aktion aus.
- Ein Hover liegt über dem, was Klicks bewirkt haben: Ein Element, das ein Klick ausgeblendet hat, ist sichtbar, solange ein Hover es anzeigt, und danach wieder ausgeblendet.

### Hotspots

Um einen fertig eingerichteten Hotspot hinzuzufügen, öffne in der Werkzeugleiste **Einfügen** und klicke unter **Interaktiv** auf **Hotspot**. Damit fügst du eine runde Markierung und eine Karte hinzu, die erscheint, solange der Mauszeiger über der Markierung ist. Doppelklicke auf den Text der Karte, um ihn zu bearbeiten, und zieh Markierung und Karte an die gewünschte Stelle. Kasten und Text der Karte sind gruppiert, sodass sie sich gemeinsam bewegen.

## Elemente ein- und ausblenden

**Elemente ein-/ausblenden oder ändern** listet alles auf der Folie auf. Setze jedes Element auf **Anzeigen**, **Ausblenden** oder **Umschalten** (beim Klicken) oder lass es auf **—**. Eine Gruppe zählt als ein Eintrag, und ein Klick auf einen Namen wählt das Element aus. In der Liste eines Hovers fehlt das Element selbst.

Damit etwas nur beim Klicken oder Hover erscheint, wähle es aus und setze den Haken bei **Verborgen, bis ein Klick oder Hover es anzeigt**, zum Beispiel bei einer Antwort, die ein Button „Antwort zeigen“ aufdeckt. Wenn nichts auf der Folie es anzeigt, weist der Bereich darauf hin.

Beim Präsentieren werden Elemente ein- und ausgeblendet, und jedes Mal, wenn du zu einer Folie zurückkehrst, beginnt sie wieder wie am Anfang.

## Tabs

So fügst du fertig eingerichtete Tabs hinzu:

1. Öffne in der Werkzeugleiste **Einfügen** und unter **Interaktiv** den Eintrag **Tabs**.
2. Klicke auf **2 Tabs**, **3 Tabs** oder **4 Tabs**.

Damit fügst du eine Reihe von Tab-Buttons über einem Bereich hinzu. Ein Klick auf einen Tab zeigt seinen eigenen Text mit einem Balken unter dem Tab und blendet den Text der anderen Tabs aus. Zuerst wird Tab 1 angezeigt.

- Um einen Tab umzubenennen, wähle ihn aus und ändere **Beschriftung** im Eigenschaften-Bereich.
- Doppelklicke auf den Text eines Tabs, um ihn zu bearbeiten.
- Um die ganze Komponente zu verschieben, zieh einen Auswahlrahmen um sie. Ihre Teile sind nicht gruppiert, weil eine Gruppe sich eine Klick-Aktion teilt.

## Zustände

Ein Element kann Zustände haben: andere Erscheinungsbilder, in die es durch einen Klick oder Hover fließend wechselt. Ein Zustand kann Position, Größe, Drehung, Skalierung und Deckkraft des Elements ändern, es umdrehen, Füllung, Umriss und Beschriftung einer Form umfärben, die Filter eines Bilds ändern und es vor alles andere bringen. Der Zustand einer Form kann sie auch zu einer anderen Form machen, etwa einen Kreis, der zum Stern wird: Er verwandelt sich von einem Umriss in den anderen.

### Einen Zustand aufzeichnen

1. Wähle das Element aus.
2. Klicke unter **Interaktionen** neben **Zustände** auf **+ Zustand**. Eine Leiste über der Folie zeigt an, dass der Zustand aufgezeichnet wird.
3. Verschiebe, skaliere, drehe oder färbe das Element auf der Arbeitsfläche oder im Eigenschaften-Bereich um. Diese Änderungen gehen in den Zustand ein, das Element selbst bleibt unverändert. Im Kasten des Zustands legst du außerdem seine **Dauer** fest, seine Beschleunigung (**Feder** schwingt leicht über), **Horizontal wenden**, **Vertikal wenden**, **Skalierung** und **Vor allem anderen** und bei einer Form ihre **Form** im Zustand (nicht bei Linien).
4. Klicke auf **Standard**, auf **Fertig** oder drücke `Esc`, um aufzuhören.

Klicke auf den Namen eines Zustands, um weitere Änderungen daran aufzuzeichnen, und auf **Standard**, um das Element selbst zu bearbeiten. **Startet als** legt fest, in welchem Zustand es sich jedes Mal befindet, wenn seine Folie geöffnet wird. **Änderungen leeren** leert einen Zustand, und **Zustand löschen** entfernt ihn. Ein Element kann bis zu 8 Zustände haben.

### Elemente in Zustände versetzen

Wenn **Beim Klicken** oder **Beim Überfahren** auf **Elemente ein-/ausblenden oder ändern** steht, enthält die Liste darunter einen Teil **Zustände** mit jedem Element, das Zustände hat, auch diesem selbst. Wähle den Zustand, in den ein Klick oder Hover es versetzt, oder **Standard**. Ein Klick kann einen Zustand auch **Umschalten** (zwischen ihm und **Standard**) oder reihum zum **Nächsten Zustand** wechseln. Der Zustand eines Hovers wird zurückgesetzt, wenn der Hover endet, genau wie das, was er ein- und ausblendet.

Beim Präsentieren wechselt jeder Zustand mit seiner eigenen Dauer und Beschleunigung hinein und mit der Dauer des Zustands, den er verlässt, zurück zu **Standard**. Jedes Mal, wenn du zu einer Folie zurückkehrst, beginnen ihre Elemente wieder in ihrem ersten Zustand. Wenn in den Systemeinstellungen der Zuschauenden reduzierte Bewegung aktiviert ist, wechseln Zustände sofort.

### Zustände Schritt für Schritt ändern

Ein Element kann seinen Zustand auch ändern, während du mit `→`, `Space` oder einem Presenter durch die Folie gehst, wie ein Fragment:

1. Wähle das Element aus. Es braucht mindestens einen Zustand.
2. Klicke unter **Zustände** auf **+ Schritt**. Eine Zeile **Bei Schritt 1 → Zustand** erscheint.
3. Lege die Schrittnummer fest und den Zustand, in den es bei diesem Schritt wechselt, oder **Standard**.

Schritte zählen zusammen mit den Fragmenten der Folie: Ein Element, das bei Schritt 2 seinen Zustand ändert, tut das beim selben Tastendruck wie die Fragmente mit der Nummer 2. Ein Schritt ohne Fragmente bekommt einen eigenen Tastendruck. Ein Schritt zurück macht die Änderung rückgängig, und wenn du von der nächsten Folie zurückkommst, wird die Folie so angezeigt, wie sie am Ende war. Die **Zeitleiste** listet Zustandsänderungen zusammen mit den Fragmenten jedes Schritts auf, markiert mit ◆, und ein PDF hat für jeden Schritt eine Seite mit den Elementen in ihren jeweiligen Zuständen.

### Vorlagen mit Zuständen

- **Interaktiv ▾ → Wendekarte** fügt eine Vorder- und eine Rückseite hinzu, die sich beim Klicken in 3D umdrehen. Sie sind gruppiert, und ein Klick auf die Karte wählt die sichtbare Seite aus: Ändere ihre Wörter mit **Beschriftung**. Um die Rückseite zu bearbeiten, wähle unter **Auf der Arbeitsfläche zeigen** den Namen der Karte. Dann siehst du die Folie, nachdem auf die Karte geklickt wurde.
- **Interaktiv ▾ → Quizantworten** fügt eine Frage und drei Antworten hinzu. Ein Klick auf die erste färbt sie grün, die anderen werden rot.
- **Beim Klicken heranzoomen** unter **Zustände** bei einem Element ohne Zustände fügt einen Zustand **Gezoomt** hinzu, der das Element größer und im Vordergrund in die Mitte der Folie holt, sowie einen Klick, der ihn umschaltet.

## Zeitstrahlen mit Ereignissen

Ein Zeitstrahl-Element zeigt datierte Ereignisse entlang einer Linie.

1. Öffne in der Werkzeugleiste **Schaubilder** und klicke auf **Zeitstrahl**.
2. Wähle ihn aus und lege im rechten Bereich die Daten für **Beginn** und **Ende** sowie den **Teilstrichabstand** fest (Auto oder alle 1, 10, 100 oder 1000 Jahre; lange Zeitspannen wechseln zu ganzen Jahren).
3. Gib unter **Ereignisse** jedem Ereignis ein Datum, eine **Beschriftung** und optional eine Beschreibung und ein Bild, und platziere es über oder unter der Linie.

Beim Präsentieren öffnet ein Klick auf ein Ereignis mit Bild oder **Ausführlicher Beschreibung (beim Vergrößern angezeigt)** dieses größer über dem Zeitstrahl; ein weiterer Klick schließt es. Die Farben für **Linie**, **Punkte** und Text sowie die **Schriftgröße** findest du im selben Bereich.

## Folien mit verborgenen Elementen bearbeiten

Auf einer Folie, auf der Klicks oder Hover etwas ein- oder ausblenden oder Zustände ändern, legt die Leiste **Auf der Arbeitsfläche zeigen** über der Folie fest, was die Arbeitsfläche anzeigt:

- **Beim Öffnen**: die Folie vor allen Klicks und Hovern, das ist der Standard
- Der Name eines anklickbaren Elements, etwa **Tab 2**: die Folie nach diesem Klick
- **Hover:** und der Name eines Elements, etwa **Hover: i**: die Folie, während der Mauszeiger über diesem Element ist
- **Alles**: jedes Element, wobei die anfangs verborgenen blass dargestellt werden, und jedes so, wie es selbst ist, statt in einem Zustand

Elemente werden in dem Zustand angezeigt, in dem sie wären, außer dem ausgewählten, das so angezeigt wird, wie es ist, damit du es bearbeiten kannst. Wenn du einen Tab oder die Markierung eines Hotspots auswählst, wechselt die Ansicht entsprechend, sodass du den Text jedes Tabs oder die Karte eines Hotspots bearbeiten kannst, ohne dass die anderen darüberliegen. Das ändert nur, was der Editor anzeigt, und wird nicht mit der Präsentation gespeichert.

## Wo Klick- und Hover-Aktionen funktionieren

| Wo | Klick- und Hover-Aktionen |
|-------|---------------|
| Präsentieren | Ja |
| HTML exportieren, Offline-HTML exportieren | Ja |
| Freigabelinks, GitHub Pages | Ja |
| PDF exportieren | Folienlinks und Klick-Aktionen verlinken auf die richtige Seite, und Webseiten-Aktionen werden zu Weblinks. Jede Folie wird so gedruckt, wie sie sich öffnet, ohne Hover und mit jedem Element in seinem ersten Zustand; jeder Schritt bekommt eine eigene Seite. |
| PPTX exportieren | Nein |

**Folienvorschau** zeigt nur die aktuelle Folie. Sie eignet sich also gut, um Ein- und Ausblenden auszuprobieren, aber Links zu anderen Folien führen dort nirgendwohin.

::: tip
Beim Präsentieren zeigt die Adressleiste die aktuelle Folie als `#/s-…` statt als Nummer an. Diese Adresse verweist auch nach dem Umsortieren der Präsentation auf dieselbe Folie, du kannst sie also bedenkenlos teilen.
:::

Wenn du eine Folie löschst, auf die etwas verlinkt, wirst du vorher gefragt. Beim Duplizieren von Folien, beim Importieren von Folien aus einer anderen Präsentation und beim Erstellen einer Präsentation aus einer Vorlage funktionieren Links und Ein-/Ausblenden weiterhin.
