---
source: 96ed4067c7ad
---

# Neuronale Netze

Schreib ein Netz als Text, eine Schicht pro Zeile. Parallax berechnet die Form jedes Tensors und die Parameter jeder Schicht, markiert Verbindungen, die nicht passen, und zeichnet das Netz als Blöcke, 3D-Tensoren, Neuronen oder Übersichtstabelle. Klick auf eine Schicht, um hineinzuzoomen: zu ihren Tensoren, dann zu den Kanälen und Einheiten eines Tensors, dann dazu, wie eine Einheit berechnet wird, mit ihrer gewichteten Summe und ihrer Aktivierungsfunktion.

## Ein Netz erstellen

1. Öffne **Schaubilder** in der Werkzeugleiste und klick auf **Neuronales Netz**.
2. Der Editor öffnet sich mit LeNet-5. Ändere es oder wähle unter **Beginnen mit…** ein anderes Netz: ein vollständig verbundenes Netz für MNIST, ResNet-18, ein U-Net, den Transformer, einen Vision Transformer (ViT-B/16) oder einen LSTM-Klassifikator.
3. Klick auf **Einfügen**.

Um es später zu ändern, doppelklick auf das Schaubild oder wähle es aus und klick im rechten Bereich auf **Neuronales Netz bearbeiten…**.

## Die Spezifikation schreiben

Die Spezifikation steht links im Editor: eine Schicht pro Zeile oder mehrere durch Kommas getrennt. Der Tensor fließt von jeder Schicht zur nächsten. Formen lassen die Batch-Dimension weg und stellen die Kanäle voran, wie in PyTorch.

| Schreibweise | Wofür |
|---|---|
| `784 -> 128 relu -> 10` | Ein vollständig verbundenes Netz in einer Zeile: eine Eingabe, dann lineare Schichten, jeweils mit dem, was auf sie folgt |
| `input 3x224x224` | Ein Bild. `input 784` ist ein Vektor, `input 64 tokens` sind Token-IDs, `input 50x300` ist eine Folge von 50 Vektoren der Länge 300 |
| `conv 64 k3 s2 p1` | 64 Filter, 3×3, Schrittweite 2, Padding 1. Außerdem `same`, `d2` (Dilatation), `g32` (Gruppen), `nobias` |
| `bn @main` | Benennt den Tensor, den diese Schicht erzeugt. Eine Zeile, die nur `@r` enthält, benennt den bisherigen Tensor |
| `add @x`, `concat @e1` | Eine Residualverbindung oder die Skip-Verbindung eines U-Net, die den bisherigen Tensor mit einem benannten zusammenführt. `addnorm @r` ist das Add & Norm eines Transformers |
| `from @x` | Startet einen Zweig von einem benannten Tensor, neben dem Hauptpfad gezeichnet: einen Projektions-Shortcut oder einen Pfad eines Inception-Moduls |
| `block "Encoder" x6 collapsed` … `end` | Ein Block, eingerahmt, mit 6× daneben und sechsmal gezählt; `collapsed` zeichnet ihn als ein einziges Kästchen, bis er geöffnet wird. Ein wiederholter Block muss die Form zurückgeben, die er bekommt |
| `column "Decoder"` | Ein zweiter Stapel neben dem ersten, mit eigener Eingabe; `crossattn 8 @enc` liest den ersten |
| `turn` | Schickt das Netz den Weg zurück, den es gekommen ist, und richtet Schichten an den Tensoren aus, die sie aufnehmen: das U eines U-Net |
| `"Label"` | Was im Kästchen einer Schicht steht, anstelle des generierten Namens |
| `# …` | Ein Kommentar |

Die Schichten sind `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` und `gru`, mit den üblichen Aliasen (`dense`, `fc`, `conv2d`, `mha`).

Unter der Spezifikation zählt der Editor die Parameter des Netzes, und zwar die trainierbaren, so wie PyTorch sie zählt. Ein Problem, etwa eine Skip-Verbindung zwischen Tensoren, die nicht zusammenpassen, wird mit seiner Zeile und der Lösung aufgeführt; klick darauf, um diese Zeile auszuwählen.

## Vier Ansichten

Wähle unter der Arbeitsfläche, wie das Netz gezeichnet wird:

- **Blöcke**: ein Kästchen pro Schicht, nach Art eingefärbt, mit den Formen an den Pfeilen. Das Netz verläuft nach unten, nach oben (wie im Transformer-Paper) oder nach rechts; eine lange Kette nach rechts bricht in mehrere Zeilen um, um die Folie zu füllen. Skip-Verbindungen laufen an der Seite hinunter zu einem ⊕, Zweige liegen in Spuren neben dem Hauptpfad, und Blöcke sind eingerahmt. **Normierungen und Aktivierungen einklappen** setzt BatchNorm, ReLU und Dropout als zweite Zeile auf die Schicht davor, wie in den Abbildungen der meisten Paper.
- **Tensoren**: die Ausgabe jeder Schicht als 3D-Block, bemessen nach Kanälen, Höhe und Breite, im Stil der Abbildung aus AlexNet.
- **Neuronen**: ein Kreis pro Einheit mit allen Verbindungen, für kleine vollständig verbundene Netze.
- **Tabelle**: Ausgabeform und Parameter jeder Schicht, mit der Summe.

Klick auf einen eingeklappten Block, um ihn zu öffnen, und auf den Namen eines offenen Blocks, um ihn zu schließen. Blöcke bleiben auf der Folie so offen oder geschlossen, wie du sie verlässt.

## Hineinzoomen

Klick auf eine Schicht, um hineinzuzoomen. Die neue Ebene wächst aus dem heraus, was du angeklickt hast, und der Pfad darüber führt wieder nach oben; Esc zoomt eine Ebene heraus.

| Ebene | Was sie zeigt | Klick führt zu |
|---|---|---|
| Schicht | Was hineingeht, jede Operation als beschrifteter Pfeil, was jeder Schritt erzeugt, und darunter, was sie lernt: die Filter und den Bias einer Faltung, γ und β einer eingeklappten BatchNorm, W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> der Attention und ihre Attention-Gewichte. Die Karte zeigt die Formel jeder Operation | Einem beliebigen Tensor |
| Tensor | Einen Vektor als seine Einheiten, ein Bild als Raster seiner Kanäle, eine Folge oder eine Gewichtsmatrix als Heatmap | Einem Kanal oder einer Einheit |
| Kanal | Eine Feature-Map, jede Einheit eine Zelle | Einer Einheit |
| Einheit | Ihre Eingaben, jedes Gewicht als Linie, deren Breite seine Größe und deren Farbe sein Vorzeichen zeigt, hinein in Σ mit dem Bias; dann jeden eingeklappten Schritt; die Aktivierungsfunktion als Plot, mit z und f(z) dieser Einheit markiert; die Ausgabe. Die Einheit einer Faltung zeigt, wohin sie auf der Eingabe schaut, die eines Max-Poolings, welche Eingabe gewonnen hat, die eines Softmax ihren Anteil gegenüber den anderen Klassen | Einer Eingabe: der Einheit, die sie erzeugt hat, eine Schicht zurück |

Wenn du dich durch die Eingaben einer Einheit zurückklickst, verfolgst du einen Wert Einheit für Einheit rückwärts durch das Netz: ein Vorwärtsdurchlauf von Hand.

Die Werte dienen der Veranschaulichung und sind als solche gekennzeichnet. Gewichte sind Zufallszahlen mit festem Seed, Faltungsfilter haben den Mittelwert null, damit Feature-Maps auf Kanten reagieren, und eine Schicht wird überall dort exakt aus der darunterliegenden berechnet, wo das schnell geht, sodass die Ebenen zueinander passen. In LeNet-5 ist jede Zahl, von der Eingabe bis zu den Klassenwahrscheinlichkeiten, ein echter Vorwärtsdurchlauf durch ein zufälliges Netz.

Der Tab **Karte** rechts beschreibt, worauf du zeigst, oder die Ebene, auf der du gerade bist.

## Auf der Folie

Im Tab **Einstellungen**:

- **Titel**: der Name des Netzes, in seiner Karte und am Anfang des Pfads.
- **Farben**, für eine dunkle oder eine helle Folie.
- **Auf der Folie**: Die Folie zeigt das ganze Netz, oder du zoomst irgendwo hinein und klickst auf **Diese Ebene auf der Folie zeigen**, damit sie dort bleibt.
- **Beim Präsentieren**: Mit **Klicks zoomen hinein** funktioniert die präsentierte Folie wie die Arbeitsfläche des Editors: Zeig auf eine Schicht, um ihre Karte zu sehen, klick, um hineinzuzoomen, und klick auf den Pfad, um wieder herauszukommen. **Nur Karten** lässt sie unbewegt.

## Schritt für Schritt aufbauen

Füge im Tab **Schritte** die Schritte in ihrer Reihenfolge hinzu:

- **Schicht für Schicht aufbauen**: ein Folienschritt pro Schicht.
- **Vorwärtsdurchlauf** und **Rückwärtsdurchlauf**: Beide heben die Schichten der Reihe nach hervor, ein Folienschritt pro Schicht; der Rückwärtsdurchlauf läuft in einer anderen Farbe von der Ausgabe zurück.
- Einen Block **öffnen** oder **schließen**.
- **Hier als Schritt zoomen**: Zoom irgendwo auf der Arbeitsfläche hinein und füge den Schritt hinzu; die Folie zoomt dann bei diesem Schritt dorthin. **Zum Netz herauszoomen** kehrt zurück.

Ein Schritt, dessen Block oder Stelle nach einer Änderung nicht mehr existiert, wird markiert. Klick auf **Aufbau-Vorschau**, um die Schritte so durchzugehen, wie die präsentierte Folie es tun wird (→ und ←). **Erster Schritt bei Folienschritt** im rechten Bereich ordnet die Schritte zwischen den anderen Animationen der Folie ein. Im PDF bekommt jeder Schritt eine eigene Seite, und PowerPoint bekommt das Schaubild im Ruhezustand.

## PyTorch

Der Tab **PyTorch** schreibt ein `nn.Module` für die Spezifikation: Wiederholte Blöcke werden zu eigenen Klassen in einer `ModuleList`, benannte Tensoren zu Variablen, und die Encoder-Ausgabe eines Decoders kommt als Argument an. **Code kopieren** legt den Code in die Zwischenablage.
