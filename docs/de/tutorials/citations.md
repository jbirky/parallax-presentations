---
source: 1c7a4f39fbe1
---

# Zitate und Literaturverzeichnis

Parallax hat eine eingebaute Literaturverwaltung: Du kannst Quellen aus BibTeX-Dateien oder deiner Zotero-Bibliothek importieren, Zitatmarker in Text einfügen, Quellenangaben für Bilder und Moleküle automatisch ausfüllen und am Ende deiner Präsentation eine Folie mit dem Literaturverzeichnis erzeugen.

## Literaturverwaltung öffnen

Wähle **Tools › Citations and bibliography…**, um das Literaturverzeichnis zu öffnen. Du kannst es auch über die Schaltfläche **Einstellungen** oben rechts (die Präsentationseinstellungen) mit **Manage Bibliography** öffnen.

Das Fenster hat drei Tabs:

- **Library**: Quellen suchen, ansehen, umsortieren und zitieren
- **Import BibTeX**: eine `.bib`-Datei einfügen oder hochladen
- **Zotero**: mit deiner Zotero-Bibliothek verbinden und Einträge importieren

## Quellen importieren

### Aus einer BibTeX-Datei

1. Öffne das Literaturverzeichnis und wechsle zum Tab **Import BibTeX**.
2. Klicke entweder auf **Upload .bib file**, um eine Datei auszuwählen, oder füge BibTeX-Einträge direkt in das Textfeld ein.
3. Klicke auf **Import Entries**. Paper, die schon in deiner Bibliothek sind, werden übersprungen, und der Tab Library zeigt, was übersprungen wurde (siehe [Duplikate](#duplicates)).

Die üblichen BibTeX-Eintragstypen werden unterstützt: `@article`, `@inproceedings`, `@book`, `@incollection`, `@phdthesis`, `@techreport`, `@misc` und weitere.

### Aus Zotero

1. Öffne das Literaturverzeichnis und wechsle zum Tab **Zotero**.
2. Gib deine **numerische User ID** und deinen **API Key** ein. Beides findest du unter [zotero.org/settings/keys](https://www.zotero.org/settings/keys). Die User ID ist die Zahl oben auf dieser Seite (nicht dein Benutzername).
3. Klicke auf **Connect to Zotero**. Deine Sammlungen und Einträge werden geladen.
4. Durchsuche deine Bibliothek nach Titel, Autor oder Jahr. Mit dem Sammlungs-Dropdown filterst du nach Ordner.
5. Klicke neben einzelnen Einträgen auf **Import** oder auf **Import all visible**, um alles auf der aktuellen Seite hinzuzufügen.

::: tip
Zotero-Einträge, die schon in deinem Literaturverzeichnis sind, tragen das Abzeichen „Added“, damit du nicht versehentlich Duplikate importierst. „In library“ erscheint, wenn dasselbe Paper auf anderem Weg hinzugekommen ist, etwa aus einer .bib-Datei unter einem anderen Schlüssel. Fahre mit der Maus darüber, um zu sehen, welchem Eintrag es entspricht.
:::

### Duplikate

Ein Paper, das zweimal importiert wird, etwa einmal aus einer .bib-Datei und einmal aus Zotero, stünde zweimal auf der Literaturfolie, weil die beiden Kopien unterschiedliche Zitierschlüssel haben. Deshalb vergleicht Parallax Paper, nicht nur Schlüssel: Zwei Einträge sind dasselbe Paper, wenn sie dieselbe DOI haben oder, falls einem von beiden die DOI fehlt, denselben Titel und dasselbe Jahr. Groß- und Kleinschreibung, geschweifte Klammern, Satzzeichen und Akzente im Titel spielen keine Rolle. Zwei Einträge mit unterschiedlichen DOIs bleiben immer getrennt, sodass ein Preprint und seine veröffentlichte Fassung beide aufgeführt werden können.

Beim Import wird jeder Eintrag übersprungen, der auf diese Weise schon in der Bibliothek ist. Kopien, die bereits in einer Bibliothek sind, werden im Tab Library mit **duplicate of** und dem Schlüssel der ersten Kopie markiert. Entferne die Kopie, die deine Folien nicht zitieren, also die mit einem Strich statt einer Nummer. Werden beide zitiert, entferne die markierte und zitiere stattdessen die andere.

## Zitierstile

Im Tab **Settings** des Literaturverzeichnisses wählst du zwischen zwei Stilen:

| Stil | Beispiel | Beschreibung |
|---|---|---|
| Nummeriert | [1], [2], [3] | Nummern aus dem Zitatindex (siehe [Einstellungen](#settings)) |
| Autor-Jahr | (Smith, 2020) | Nachname des Erstautors und Jahr |

## Zitate in Text einfügen

1. Klicke in ein **Textelement** auf deiner Folie, sodass der Cursor aktiv ist.
2. Öffne das Literaturverzeichnis (**Tools › Citations and bibliography…**).
3. Klicke im Tab **Library** neben der gewünschten Quelle auf **Cite**.
4. Ein formatierter Zitatmarker (z. B. `[1]` oder `(Smith et al., 2020)`) wird an der Cursorposition eingefügt. Er ist ein einzelnes Stück, wie eine Formel: Er wird als Ganzes verschoben und gelöscht und merkt sich, welchen Eintrag er zitiert.

::: warning
Du musst ein Textelement bearbeiten, bevor du das Fenster öffnest. Ist kein Textcursor aktiv, kann die Schaltfläche Cite den Marker nirgends einfügen.
:::

## Quellenangaben für Bilder und Moleküle

Wenn du ein Bild oder ein Molekül auswählst, zeigt das rechte Panel einen Bereich **Citation** mit den Feldern Text und Link. Diese Felder arbeiten mit deinem Literaturverzeichnis zusammen:

1. Wähle auf der Arbeitsfläche ein Bild oder ein Molekül aus.
2. Suche im rechten Panel den Bereich **Citation**.
3. Tippe im Feld **Text** einen Autorennamen, Titel, ein Jahr oder einen BibTeX-Schlüssel.
4. Ein Dropdown zeigt passende Einträge aus dem Literaturverzeichnis. Klicke auf einen, um ihn auszuwählen.
5. Das Textfeld wird automatisch mit Autor und Jahr ausgefüllt (z. B. „Smith et al. (2020)“), das Linkfeld mit der DOI-URL des Papers.
6. Passt kein Eintrag, kannst du beliebigen Text eingeben.

Eine Bildunterschrift, die aus einem Eintrag entstanden ist, zitiert diesen Eintrag auch dann noch, wenn du ihren Text bearbeitest. Unter den Feldern nennt **Cites …** den Eintrag; klicke dort auf **×**, um ihn nicht mehr zu zitieren. Auch wenn du das Feld Text leerst, wird er vergessen.

Ein Molekül aus PubChem kann seine Quellenangabe stattdessen abrufen: siehe [PubChem zitieren](/tutorials/molecules#citing-pubchem).

Als Anzeigemodus für die Quellenangabe kannst du **Caption bar** (unter dem Bild) oder **Side reference** (senkrechter Text am rechten Folienrand) wählen.

## Literaturfolie

Sobald deine Folien mindestens einen Eintrag zitieren, wird am Ende deiner Präsentation automatisch eine Folie **References** erzeugt. Du musst sie weder anlegen noch von Hand pflegen.

Die Literaturfolie enthält:

- Nummerierte Einträge mit Autor, Jahr, Titel, Zeitschrift/Tagungsort, Band und Seiten
- Anklickbare DOI-Links, wo vorhanden, sonst einen Link zur URL des Eintrags, benannt nach der Website (bei einem PubChem-Eintrag `pubchem.ncbi.nlm.nih.gov`)
- Automatisches zweispaltiges Layout bei mehr als 8 Quellen

Nur Einträge, die du tatsächlich zitierst, kommen in den Index. Ein unzitierter
Eintrag in der Bibliothek bekommt keine Nummer und erscheint nicht auf der Folie:
Der Tab Library zeigt für ihn einen Strich statt einer Nummer, und die Kopfzeile
zählt, wie viele deiner Einträge zitiert werden.

Sie erscheint überall als letzte Folie, wo die Präsentation erscheint: im
Präsentationsmodus, in Freigabelinks und im Live-Viewer, im HTML-Export und im
PDF-Export. Im Editor steht sie als letzte im Folienpanel, markiert mit **REF**;
wähle sie aus, um eine Vorschau mit der Markierung **Auto-generated** zu sehen.
Sie lässt sich nicht bearbeiten: Ändere ihren Inhalt über dein
Literaturverzeichnis, nicht über die Folie. Der einzige Export, der sie weglässt,
ist PowerPoint, weil es kein formatiertes, verlinktes Literaturverzeichnis
übernehmen kann.

## Einstellungen

Der Tab **Settings** des Literaturverzeichnisses enthält die zwei Einstellungen,
die festlegen, wie Zitate nummeriert werden.

**Citation style**: Nummern im Stil `[1]` oder `(Autor, Jahr)`.

**Index order**: wie die Nummern vergeben werden:

| Reihenfolge | Nummerierung |
|-------|-----------|
| Presentation order | In der Reihenfolge des ersten Auftretens: Folie für Folie und innerhalb einer Folie von oben nach unten, von links nach rechts |
| Alphabetical order | Nach Nachname des Erstautors, dann Jahr, dann Titel |

Unter den beiden Einstellungen listet der Tab den Index selbst auf, also jeden
zitierten Eintrag mit seiner aktuellen Nummer, sodass du die Wirkung einer
Änderung sofort siehst.

Die Reihenfolge der Einträge im Tab **Library** beeinflusst die Nummerierung nicht
mehr; sie dient nur dazu, deine Bibliothek zu ordnen.

### Wie Marker auf dem neuesten Stand bleiben

Ein mit **Cite** eingefügter Zitatmarker merkt sich, *auf welchen* Eintrag er
verweist, nicht nur die Nummer, die er damals zeigte. Änderst du Stil oder
Reihenfolge, ziehen alle Marker mit, auf der Arbeitsfläche und in jedem Export.

Marker, die vorher entstanden sind, und jedes von Hand getippte `[1]` tragen nur
eine Nummer. Der Tab Settings erkennt sie und bietet **Link and renumber markers**
an: Damit wird jeder Marker mit dem Eintrag verknüpft, auf den seine Nummer in
der Bibliothek verwies, und in den Index aufgenommen.

## Literaturverzeichnis verwalten

Im Tab **Library** des Literaturverzeichnisses kannst du:

- **Suchen**, mit dem Feld über der Liste: Es durchsucht Titel, Autoren, Jahr, Zeitschrift und Zitierschlüssel, und jedes eingegebene Wort muss irgendwo im Eintrag vorkommen, in beliebiger Reihenfolge (`brown 2016` findet Brown et al. 2016). Akzente spielen keine Rolle, `schrodinger` findet also Schrödinger. Mit Esc leerst du das Feld. Während der Suche sind die Pfeile deaktiviert, da Nachbareinträge ausgeblendet sein können.
- Einträge mit den Pfeiltasten nach oben/unten **umsortieren**. Das ordnet die Bibliothek selbst; die Nummerierung folgt der Indexreihenfolge aus **Settings**.
- Einen Eintrag über die Schaltfläche X **entfernen**. Zitieren deine Folien ihn, verschwindet er aus dem Index und von der Literaturfolie, und seine Marker behalten die zuletzt angezeigte Beschriftung; zitiere also an ihrer Stelle einen anderen Eintrag. Die Nummer neben jedem Eintrag zeigt, ob er zitiert wird: Ein Strich bedeutet, dass er nicht zitiert wird.
- Einen Eintrag über die Schaltfläche Cite **zitieren** (während ein Textelement bearbeitet wird).

Änderungen werden automatisch mit deiner Präsentation gespeichert.
