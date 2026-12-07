---
source: 48c4becfb25f
---

# Moleküle

Setze ein 3D-Molekül oder -Protein auf eine Folie, aus PubChem, der Protein Data Bank oder einer eigenen Strukturdatei. Du kannst es auf der Arbeitsfläche drehen und zoomen, und du und dein Publikum könnt es während der Präsentation drehen. Moleküle werden mit [3Dmol.js](https://3dmol.org) dargestellt.

## Molekül hinzufügen

1. Öffne **Schaubilder** in der Werkzeugleiste und klicke auf **Molekül**.
2. Wähle, woher die Struktur kommt:
   - **PubChem**: Gib den Namen oder die CID einer Verbindung ein (`caffeine`, `aspirin`, `2519`). Du erhältst die 3D-Form, die PubChem dafür berechnet hat.
   - **Protein Data Bank**: Gib eine PDB-ID ein (`1UBQ`, `4HHB`). Einträge, die für das PDB-Format zu groß sind, kommen als mmCIF.
   - **Datei**: Lade eine PDB-, mmCIF-, SDF-, MOL-, MOL2-, XYZ-, PQR- oder GRO-Datei mit bis zu 50 MB hoch.
3. Klicke auf **Hinzufügen**.

Die Struktur wird wie ein hochgeladenes Bild mit der Präsentation gespeichert. Zum Präsentieren brauchst du also weder PubChem noch die PDB noch eine Internetverbindung.

Um später eine andere Struktur zu verwenden, wähle das Molekül aus und klicke im rechten Bereich auf **Molekül ändern…**. Deine Stileinstellungen bleiben erhalten.

## Drehen

Sobald ein Molekül auf der Arbeitsfläche ausgewählt ist, und immer, wenn es präsentiert wird:

- Ziehen, um es zu drehen.
- Scrollen, um zu zoomen.
- Mit gedrückter Strg-Taste (oder mittlerer Maustaste) ziehen, um es zu verschieben.

Um das Element selbst auf der Arbeitsfläche zu verschieben, klicke zuerst daneben und ziehe es dann.

## Startansicht

Ein Molekül startet passend eingerahmt. Soll es aus einem anderen Winkel starten, drehe es auf der Arbeitsfläche und klicke im rechten Bereich auf **Diese Ansicht behalten**. **Ansicht zurücksetzen** stellt wieder die passend eingerahmte Ansicht her.

## Stil

| Einstellung | Was sie bewirkt |
|---|---|
| **Stil** | **Auto** stellt Proteine und Nukleinsäuren als Cartoon dar und alles andere als Kugel-Stab-Modell. Du kannst auch Cartoon, Kugel-Stab, Stäbchen, Kalotten oder Drahtgitter wählen. Im Cartoon werden Liganden und Ionen als Kugel-Stab-Modell mit grünen Kohlenstoffatomen dargestellt, Wasser wird weggelassen. |
| **Farbe** | **Auto** färbt einen Cartoon als Regenbogen vom N-Terminus zum C-Terminus und Atome nach Element. Du kannst auch nach Element, nach Kette, als Regenbogen oder nach Sekundärstruktur färben. |
| **Hintergrund** | Standardmäßig transparent, sodass die Folie dahinter sichtbar ist. Entferne das Häkchen bei **Transparent**, um ihm eine eigene Farbe zu geben. |
| **Wasserstoff anzeigen** | Zeigt Wasserstoffatome, sofern die Datei welche enthält. |
| **Oberfläche anzeigen** | Fügt eine durchscheinende Moleküloberfläche hinzu. Bei großen Proteinen dauert die Berechnung einige Sekunden. |
| **Von selbst drehen** | Dreht es langsam, solange es angezeigt wird. Sobald du es anfasst, stoppt die Drehung. |

## PubChem zitieren

Bei einer Verbindung aus PubChem klickst du im Abschnitt **Quellenangabe** des rechten Bereichs auf **PubChem zitieren**. Parallax ruft den Datensatz der Verbindung von PubChem ab und:

- fügt die Zitation von PubChem deiner Bibliothek hinzu, so wie sie der **Cite**-Button von PubChem ausgibt: *National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 2519, Caffeine.*, verlinkt mit dem Datensatz, und
- nennt sie unter dem Molekül als **PubChem CID 2519**, verlinkt mit dem 3D-Konformer der Verbindung. So möchte PubChem bei einer wiederverwendeten 3D-Struktur genannt werden.

Die Bildunterschrift zitiert den Bibliothekseintrag, daher erscheint der Datensatz auf der [Literaturfolie](/tutorials/citations#references-slide). Zitierst du dieselbe Verbindung erneut, wird der vorhandene Eintrag verwendet. Text, Farbe und Position der Bildunterschrift kannst du wie bei einem Bild ändern ([Bildquellen](/tutorials/citations#image-and-molecule-citations)).

## Drucken und Export

- **PDF**: zeigt das Molekül unbewegt in seiner Startansicht.
- **Offline-HTML**: enthält die Struktur selbst, lädt 3Dmol.js aber aus dem Internet, so wie 3D-Modelle ihren Viewer laden.
- **PowerPoint (.pptx)**: lässt Moleküle weg, wie andere Einbettungen.

Klicks auf ein Molekül drehen es, daher kann es keine eigene Klickaktion haben. Klicks oder Hovern auf ein anderes Element können es aber ein- oder ausblenden.

## Chemische Gleichungen

Um eine Reaktion in einem Textfeld oder einem LaTeX-Block zu schreiben, verwende `\ce{…}`. Siehe [Chemische Gleichungen](/tutorials/using-latex#chemical-equations).
