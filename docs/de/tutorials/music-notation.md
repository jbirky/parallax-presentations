---
source: 6bac49c3fe58
---

# Notenschrift

Bring eine Melodie, eine Tonleiter, eine Akkordfolge oder ein Klavierstück auf eine Folie, gesetzt auf Notensystemen. Du schreibst sie in [ABC-Notation](https://abcnotation.com/wiki/abc:standard:v2.1), dem Textformat, in dem Volksliedsammlungen ihre Stücke festhalten. Ein Stück aus einer solchen Sammlung lässt sich also unverändert einfügen. Beim Präsentieren kann die Partitur Takt für Takt oder Zeile für Zeile erscheinen, und ein Abspiel-Button spielt sie ab, wobei jede Note beim Erklingen aufleuchtet.

## Erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Notenschrift**.
2. Der Editor öffnet sich mit einer Melodie mit Liedtext. Bearbeite links den Text oder wähle unter **Starten mit…** eine andere Partitur: eine Dur-Tonleiter, eine Akkordfolge I–IV–V–I, ein Menuett im Klaviersystem, Notenwerte und Pausen, Dynamik und Artikulation oder ein Volkslied mit Wiederholungen sowie erster und zweiter Klammer.
3. Klicke auf **Abspielen**, um sie anzuhören, und dann auf **Einfügen**.

Die Partitur wird beim Tippen neu gezeichnet. Kann eine Zeile nicht gelesen werden, zeigt das Feld unter dem Text, welche Zeile es ist und warum.

Um sie später zu ändern, doppelklicke auf die Partitur oder wähle sie aus und klicke im rechten Bereich auf **Partitur bearbeiten…**.

## Eine Partitur schreiben

Zuerst ein Kopf mit einem Feld pro Zeile, der mit der Tonart endet, danach die Musik:

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Feld | Bedeutung |
|---|---|
| `T:` | Der Titel (ein zweites `T:` ist ein Untertitel) |
| `C:` | Der Komponist, rechts |
| `M:` | Die Taktart: `4/4`, `3/4`, `6/8`, `C` (4/4-Takt), `C\|` (Alla breve) |
| `L:` | Die Länge einer einfachen Note: `1/4` macht `C` zur Viertelnote, `1/8` zur Achtelnote |
| `Q:` | Das Tempo, über der Partitur angezeigt und beim Abspielen verwendet: `Q:1/4=120` oder `Q:"Allegro" 1/4=120` |
| `K:` | Die Tonart, zuletzt: `C`, `G`, `Bb`, `F#m`, `D dor` (auch Kirchentonarten). Ergänze `bass`, `alto`, `tenor` oder `treble-8` für einen anderen Schlüssel |

Jede Musikzeile wird zu einer Zeile der Partitur.

### Noten

| Du schreibst | Du bekommst |
|---|---|
| `C D E F G A B` | Die Oktave ab dem mittleren C aufwärts |
| `c d e` · `c'` · `C,` | Eine Oktave höher · zwei höher · eine tiefer |
| `^F` `_B` `=E` `^^F` | Kreuz, B, Auflösungszeichen, Doppelkreuz |
| `A2` `A/` `A3/2` `A/4` | Doppelt so lang, halb, anderthalb, ein Viertel |
| `A>B` · `A<B` | A punktiert und B kurz · umgekehrt |
| `z` `z2` `Z` | Pausen; `Z` pausiert den ganzen Takt |
| `[CEG]2` | Ein Akkord |
| `A-A` | Ein Haltebogen |
| `(ABc)` | Ein Bindebogen |
| `(3ABc` | Eine Triole (auch `(5` und Ähnliches) |

Noten, die ohne Leerzeichen zusammengeschrieben sind, werden mit Balken verbunden: `ABcd` ist eine Gruppe aus vier Achteln, `AB cd` sind zwei Paare. Versetzungszeichen werden so angezeigt, wie du sie schreibst, und gelten bis zum Ende des Takts, wie im Notendruck. Die Vorzeichen der Tonart werden automatisch angewendet.

### Taktstriche, Wiederholungen und Klammern

`|` ein Taktstrich, `||` ein Doppelstrich, `|]` der Schluss, `|:` und `:|` Wiederholungen (`::` beides zugleich). Klammern: `|1 … :|2 … ||`.

### Akkordsymbole, Text und Zeichen

- `"Am7"A` setzt ein Akkordsymbol über die Note; `"^rit."A` setzt Text darüber, `"_dolce"A` darunter.
- Vor einer Note: `.A` Staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Dynamik: `!pp!`, `!p!`, `!mp!`, `!mf!`, `!f!`, `!ff!`, `!sfz!` und Ähnliches, unter dem System.
- Gabeln: `!<(!` dort, wo ein Crescendo beginnt, und `!<)!` dort, wo es endet; `!>(!` und `!>)!` für ein Diminuendo.
- `w:` unter einer Musikzeile gibt ihren Liedtext an, eine Silbe pro Note: Bindestriche teilen ein Wort auf Noten auf, `_` hält eine Silbe über eine weitere Note, `*` überspringt eine Note und `|` springt zum nächsten Takt.

### Mehrere Systeme

Benenne jede Stimme mit `V:` und beginne dann jede ihrer Zeilen mit `[V:name]`:

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

Eine Violinschlüssel-Stimme über einer Bassschlüssel-Stimme wird mit einer geschweiften Klammer zum Klaviersystem verbunden, die Taktstriche gehen durch beide. Andere Gruppen, etwa die vier Stimmen eines Chors, werden mit einer eckigen Klammer verbunden. `name="Soprano"` beschriftet ein System.

Eine `K:`- oder `M:`-Zeile zwischen Musikzeilen ändert ab dort die Tonart oder Taktart, und `K: bass` ändert den Schlüssel.

Vorschlagsnoten (`{g}`) und Stimmüberlagerungen (`&`) werden noch nicht gezeichnet.

## Aussehen

- **Farben**: für eine dunkle oder eine helle Folie. Eine neue Partitur passt sich der Folie an, auf der sie steht.
- **Notennamen**: Buchstaben (C D E, mit Kreuzen und Bs) oder Solmisation (do re mi) unter jeder Note, zum Notenlesenlernen.

## Schritt für Schritt aufdecken

Wähle unter **Schritte** im Editor **Taktweise** oder **Zeilenweise**. Jeder Klick zeigt dann den nächsten Takt (oder die nächste Zeile) in allen Systemen gleichzeitig. **Frühere Schritte abblenden** dimmt, was bereits zu sehen ist.

Klicke auf **Aufbau-Vorschau**, um die Schritte so durchzugehen wie in der Präsentation (→ und ←). **Erster Schritt bei Folienschritt** im rechten Bereich ordnet die Schritte zwischen den anderen Animationen der Folie ein.

Auf der Arbeitsfläche ist immer die ganze Partitur zu sehen. In einem PDF bekommt jeder Schritt eine eigene Seite.

## Abspielen

**Abspielen** im Editor spielt die Partitur im Tempo aus `Q:` ab (ohne Angabe 100 Viertelnoten pro Minute), wobei jede Note beim Erklingen aufleuchtet. Wiederholungen sowie erste und zweite Klammer werden wie notiert gespielt, übergebundene Noten werden gehalten.

Beim Präsentieren sitzt oben rechts an der Partitur ein runder Abspiel-Button. Klicke darauf, um abzuspielen, und noch einmal, um zu stoppen. Auch der Wechsel zu einer anderen Folie stoppt die Wiedergabe. Entferne im rechten Bereich das Häkchen bei **Abspiel-Button beim Präsentieren**, um ihn auszublenden. Tasten wechseln weiterhin nur die Folien.

## Herauskopieren

- **ABC kopieren** im rechten Bereich oder im Editor kopiert den Quelltext für MuseScore (über dessen ABC-Import), EasyABC oder abcjs.
- **SVG** im Editor kopiert die Zeichnung als Text einer SVG-Datei.
- Beim Export als **PowerPoint (.pptx)** kommt die Partitur als Bild auf ihre Folie.
