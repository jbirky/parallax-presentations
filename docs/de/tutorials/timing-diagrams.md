---
source: c24d63738436
---

# Zeitdiagramme

Zeichne Takt-, Signal- und Bus-Verläufe aus wenigen Zeilen WaveJSON, dem Format von [WaveDrom](https://wavedrom.com), das in Datenblättern und Vorlesungsunterlagen zur Hardware verwendet wird. Während du präsentierst, können die Signalverläufe Takt für Takt erscheinen, mit einem Cursor an der Kante und einer Beschriftung für jeden Schritt. WaveDrom zeichnet auch die Bitfelder eines Registers.

## Ein Zeitdiagramm erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Zeitdiagramm**.
2. Der Editor öffnet sich mit einem Takt, einem Datenbus und einem Request-Acknowledge-Handshake. Bearbeite das WaveJSON links oder wähle unter **Beginnen mit…** ein anderes Diagramm: ein SPI-Byte, I²C, einen UART-Frame, einen Valid-Ready-Handshake im AXI-Stil, eine Pipeline oder die Felder eines RISC-V-Befehls.
3. Klicke auf **Einfügen**.

Das Diagramm rechts wird beim Tippen neu gezeichnet. Wenn das WaveJSON nicht gelesen werden kann, steht in der Zeile darunter, warum und in welcher Zeile.

Um es später zu ändern, doppelklicke auf das Diagramm oder wähle es aus und klicke im rechten Bereich auf **Zeitdiagramm bearbeiten…**.

## WaveJSON schreiben

Ein Diagramm ist eine Liste von Signalen, jedes mit einem Namen und einem Verlauf, ein Zeichen pro Takt:

```js
{ signal: [
  { name: 'clk',  wave: 'p.....' },
  { name: 'data', wave: 'x.34.x', data: ['head', 'body'] },
  { name: 'req',  wave: '0.1..0' },
] }
```

| Zeichen | Zeichnet |
|---|---|
| `p` `n` | Einen Takt, der zu Beginn jedes Takts steigt oder fällt; `P` `N` fügen an der Kante einen Pfeil hinzu |
| `0` `1` | Low oder High |
| `l` `h` | Low oder High mit steiler Kante, wie bei einem Takt |
| `x` | Unbekannt |
| `z` | Hochohmig |
| `=` und `2` bis `9` | Einen Wert auf einem Bus, der der Reihe nach aus der `data`-Liste des Signals beschriftet wird; die Ziffer legt seine Farbe fest |
| `.` | Dasselbe wie im Takt davor |
| `\|` | Eine Lücke für ausgelassene Zeit |
| `u` `d` | Pull-up oder Pull-down |

Was du außerdem schreiben kannst:

- `{}` lässt eine leere Zeile; `['Name', signal, signal]` fasst Signale in einer beschrifteten Gruppe zusammen.
- `period: 2` streckt die Takte eines Signals; `phase: 0.5` verschiebt es.
- `node: '..a...'` benennt Ereignisse, und `edge: ['a~>b label']` zeichnet einen Pfeil zwischen ihnen: `->` gerade, `~>` geschwungen, `-|>` rechtwinklig, `<->` in beide Richtungen.
- `head: { text: 'Title', tick: 0 }` fügt einen Titel hinzu und nummeriert die Takte; `foot` setzt Text darunter.
- `config: { hscale: 2 }` macht jeden Takt breiter.

Schlüssel brauchen keine Anführungszeichen, Strings können einfache Anführungszeichen verwenden und eine Liste darf mit einem Komma enden, wie im Editor von WaveDrom selbst. Das [Tutorial](https://wavedrom.com/tutorial.html) von WaveDrom zeigt alle Funktionen.

### Register

Eine Liste von Feldern unter `reg` zeichnet ein Register, die niederwertigsten Bits rechts:

```js
{ reg: [
  { bits: 7,  name: 'opcode', attr: 'OP-IMM' },
  { bits: 5,  name: 'rd' },
  { bits: 3,  name: 'funct3' },
  { bits: 5,  name: 'rs1' },
  { bits: 12, name: 'imm[11:0]' },
], config: { bits: 32 } }
```

## Farben

**Für eine dunkle Folie** zeichnet mit dem dunklen Skin von WaveDrom, **Für eine helle Folie** mit dem üblichen. Ein neues Diagramm passt sich der Folie an, auf der es liegt. Ändern kannst du das im Editor oder im rechten Bereich.

## Takt für Takt aufdecken

Unter **Schritte** im Editor zeigt jeder Schritt die Signalverläufe bis zu einem bestimmten Takt:

- **Schritt hinzufügen** deckt einen Takt mehr auf als der Schritt davor; überschreibe seinen Takt, um ihn zu ändern. Ein Schritt kann mitten in einem Takt enden (2.5).
- **Ein Schritt alle _n_ Takte** legt bis zum Ende alle _n_ Takte einen Schritt an.
- **Vor dem ersten anzeigen** legt fest, wie viel beim Öffnen der Folie zu sehen ist. Bei 0 sind nur die Signalnamen zu sehen.
- Gib einem Schritt eine **Beschriftung**, dann erscheint sie ab diesem Schritt unter dem Diagramm, bis die Beschriftung eines späteren Schritts sie ersetzt.
- **Cursor, wo die Signalverläufe enden** zeichnet eine gestrichelte Linie am Rand dessen, was gezeigt wird.

Klicke auf **Aufbau-Vorschau**, um die Schritte so durchzugehen wie auf der präsentierten Folie (→ und ←). **Erster Schritt bei Folienschritt** im rechten Bereich ordnet die Schritte zwischen den anderen Animationen der Folie ein.

Die Arbeitsfläche zeigt immer alle Takte. Im PDF bekommt jeder Schritt eine eigene Seite. Register haben keine Schritte.

## Exportieren

- **WaveJSON kopieren** im rechten Bereich oder im Editor kopiert den Quelltext, der sich auch im [Editor von WaveDrom](https://wavedrom.com/editor.html) öffnen lässt.
- **SVG** im Editor kopiert die Zeichnung als Text einer SVG-Datei, für ein Paper oder ein Datenblatt.
- Der Export als **PowerPoint (.pptx)** setzt das Diagramm als Bild auf seine Folie.

WaveDrom stammt von Aliaksei Chapyzhenka und anderen und steht unter der MIT-Lizenz.
