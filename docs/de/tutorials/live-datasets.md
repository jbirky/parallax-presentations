---
source: 379ea84bf506
---

# Live-Datensätze

Ein Live-Datensatz stammt von einer Webadresse oder aus einer TAP-Abfrage statt aus einer Datei, die du hochlädst. Parallax ruft ihn beim Anlegen ab und danach erneut nach dem Zeitplan, den du wählst, sodass eine Präsentation, die ihn nutzt, mit den Daten Schritt hält. Jedes Mal, wenn sich die Daten ändern, speichert Parallax die neue Version; die letzten fünf und alle, an denen eine Präsentation festhält, bleiben erhalten.

Datensätze gelangen auf Folien über die Datenzeilen eines Graphen (siehe [Graphen](./graphs.md#plotting-data)), über HTML-, p5- und Plugin-Elemente mit `parallax.datasets` (siehe [unten](#datasets-in-html-p5-and-plugin-elements)) und über den eigenen Code von Plugins mit `ctx.datasets.query("name")`. Du öffnest sie über die Schaltfläche **Daten** oben im Editor.

## Einen anlegen

Wähle im Fenster „Datensätze“ **Hinzufügen** und dann **Von einer URL** oder **Aus einer TAP-Abfrage**.

| Quelle | Was du angibst |
| --- | --- |
| **URL** | Die Adresse einer CSV-, TSV- oder JSON-Datei. Ein Google Sheet funktioniert über seinen veröffentlichten CSV-Link. Bei JSON, in dem die Zeilen verschachtelt liegen, gib an, wo: `data.items`. |
| **TAP-Abfrage** | Einen TAP-Dienst und eine ADQL-Abfrage. Das NASA Exoplanet Archive, Gaia, IRSA, SIMBAD und VizieR sind schon eingetragen; jeder andere TAP-Dienst funktioniert ebenfalls. |

Wähle **Testen**, um ihn einmal abzurufen und seine Spalten und ersten Zeilen zu sehen. Wenn die Quelle ablehnt, siehst du den Grund in ihren eigenen Worten, etwa bei einem TAP-Dienst `ORA-00904: 'NOSUCHCOL': invalid identifier`.

Gib ihm dann einen Namen und wähle, wie oft er aktualisiert wird: stündlich, täglich, wöchentlich oder nur, wenn du **Aktualisieren** drückst. Eine **Schlüsselspalte**, etwa der Name eines Planeten, ist optional: Mit ihr zählen Daten, die in anderer Reihenfolge zurückkommen, nicht als Änderung.

Eine Quelle, die einen Schlüssel braucht, nimmt einen Header in der Form `Name: value` (zum Beispiel `X-API-Key: abc123`). Er wird verschlüsselt gespeichert und nie wieder angezeigt.

### Ein Beispiel: alle Exoplaneten mit Masse

Aus einer TAP-Abfrage, mit dem NASA Exoplanet Archive:

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

Verwende `pscomppars`, das eine Zeile pro Planet hat; `ps` hat eine pro Planet und Veröffentlichung. Mach `pl_name` zur Schlüsselspalte.

### Noch eins: die Sterne innerhalb von 50 Parsec

Aus einer TAP-Abfrage, mit Gaia:

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

Eine Parallaxe über 20 Millibogensekunden entspricht einer Entfernung unter 50 Parsec; die übrigen Bedingungen behalten die Sterne, deren Parallaxe und Farbe verlässlich sind. Etwa 28.000 kommen in wenigen Sekunden zurück. Ohne Schlüsselspalte hält `order by source_id` eine unveränderte Antwort in derselben Reihenfolge, sodass eine Aktualisierung ohne Neues nicht als Änderung zählt.

Für ein HR-Diagramm fügst du zwei Spalten hinzu (siehe [Schritte](#steps-shaping-the-data)): `M_G = phot_g_mean_mag + 5 * log(parallax) - 10`, die absolute Helligkeit, und dann `luminosity = 10^(0.4 * (4.67 - M_G))`, die Leuchtkraft des Sterns im G-Band von Gaia im Vergleich zur Sonne. Trage `bp_rp` waagerecht und `luminosity` senkrecht auf einer logarithmischen Skala auf, sodass hellere Sterne weiter oben liegen.

## Aktualisieren

Ein Live-Datensatz wird nach seinem Zeitplan aktualisiert, solange eine Präsentation ihn nutzt (er ist mit der Präsentation verknüpft). Andere warten, bis du **Aktualisieren** drückst, was du einmal pro Minute tun kannst.

Schlägt ein Abruf fehl, behält der Datensatz seine bisherige Version, zeigt den Fehler an und versucht es nach 15 Minuten erneut, dann nach 30 und so weiter, aber nie später als sein Zeitplan. Nach 10 Fehlschlägen in Folge hält er an, bis du **Aktualisieren** drückst.

## Versionen und Fixieren

Der Tab **Versionen** listet die gespeicherten Versionen und die letzten Abrufe. **Für diese Präsentation fixieren** hält die Präsentation bei einer Version, egal was spätere Abrufe bringen – praktisch für einen Vortrag, den du geprobt hast. **Nicht mehr fixieren** folgt wieder der neuesten. Fixieren gilt pro Präsentation: Andere Präsentationen behalten ihre eigene Einstellung.

## Schritte: die Daten aufbereiten

Der Tab **Schritte** bereitet jeden Datensatz auf, ob live oder hochgeladen, bevor die Folien ihn bekommen. Schritte laufen bei jedem Lesen der Reihe nach, folgen also jeder Aktualisierung, und auch eine fixierte Version durchläuft sie. Die Tabelle darunter zeigt schon beim Bearbeiten, was die Folien bekommen.

| Schritt | Was er tut |
| --- | --- |
| **Zeilen behalten** | Behält die Zeilen, für die ein Ausdruck wahr ist: `pl_bmasse > 10 and disc_year >= 2000` |
| **Spalte hinzufügen** | Eine neue Spalte aus einem Ausdruck: `mass_mj = pl_bmasse / 317.83` |
| **Spalten behalten** | Nur die aufgeführten Spalten, in dieser Reihenfolge |
| **Spalte umbenennen** | Gibt einer Spalte einen neuen Namen |
| **Sortieren** | Ordnet die Zeilen nach einer Spalte; fehlende Werte kommen ans Ende |
| **Gruppieren und zählen** | Eine Zeile pro Gruppe, mit `count`, `sum(…)`, `mean(…)`, `min(…)`, `max(…)` oder `median(…)`; mit `as name` benennst du das Ergebnis |
| **Histogramm-Klassen** | Zählt Werte in gleich breiten oder logarithmisch verteilten Klassen, leere Klassen eingeschlossen |
| **2D-Klassen** | Zählt Wertepaare in einem Raster aus Klassen, für ein Dichtediagramm eines großen Datensatzes |
| **Anderen Datensatz verknüpfen** | Fügt Spalten aus einem anderen deiner Datensätze hinzu, wo eine Spalte übereinstimmt |
| **Erste Zeilen** | Behält nur die ersten Zeilen |

Ausdrücke verwenden die Funktionen und Konstanten des Graph-Werkzeugs: `sqrt`, `exp`, `ln` (natürlich), `log` (Basis 10), `log2`, `sin`, `abs`, `round`, `min`, `max`, `mod`, `pi`, `e` und mehr, dazu `if(condition, a, b)`, `isnull(x)` und `coalesce(x, y)`. Text steht in Anführungszeichen: `discoverymethod == "Transit"`.

Anders als in einem Graphen ist ein Name hier ein ganzer Spaltenname, also schreib `*` zwischen zwei Namen: `a * b`. Eine Zahl direkt vor einem Namen multipliziert ihn weiterhin, wie in `2pi`. Setze eine Spalte, deren Name Leerzeichen oder Sonderzeichen enthält, in Backticks: `` `mass (kg)` * 1000 ``. Ein fehlender Wert bleibt fehlend: `pl_bmasse * 2` ist leer, wo `pl_bmasse` leer ist.

Wenn eine Aktualisierung eine Spalte entfernt, die ein Schritt verwendet, meldet das Lesen des Datensatzes, welcher Schritt betroffen ist und warum, und die letzte funktionierende Version bleibt bestehen.

## Daten in vorgeführten Präsentationen

Eine vorgeführte Präsentation bringt die Daten mit, die ihre Folien lesen: Freigabelinks, Live-Sitzungen, Präsentieren, exportierte HTML-Dateien und auf GitHub oder Zenodo veröffentlichte Präsentationen. Sie funktioniert offline und wartet nie auf eine Quelle.

| Wo | Welche Daten |
| --- | --- |
| Freigabelinks und Live-Sitzungen | Die Version, die die Präsentation fixiert, oder die neueste, wenn jemand die Seite öffnet |
| Exportierte HTML-Dateien, GitHub und Zenodo | Die Daten zum Zeitpunkt des Exports oder der Veröffentlichung |
| PDF | Graphen, gezeichnet mit den Daten, die der Editor hat |

Ein Graph bringt nur die Spalten mit, die er darstellt, bis zu 200.000 Zeilen eines Datensatzes. Alle, die einen Freigabelink öffnen, laden die darin enthaltenen Daten herunter, also kürze große Datensätze vor dem Teilen mit **Schritte** (behalte die Spalten und Zeilen, die die Folie braucht, oder fasse sie in Klassen zusammen).

## Datensätze in HTML-, p5- und Plugin-Elementen

HTML-Einbettungen, p5-Sketches und Plugins lesen die Datensätze einer Präsentation mit `parallax.datasets`. Jeder Aufruf gibt ein Promise zurück:

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| Aufruf | Was er liefert |
| --- | --- |
| `list()` | Die Datensätze der Präsentation: jeweils `name`, `columns`, `rowCount` und `asOf`, den Zeitpunkt, zu dem die Daten zuletzt abgerufen oder hochgeladen wurden |
| `schema(name)` | Die Spalten eines Datensatzes |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }`: die angefragten Spalten (standardmäßig alle), ab Zeile `offset` |
| `load(name)` | Wird aufgelöst, sobald der Datensatz gelesen werden kann |

Ein Datensatz wird mit dem Namen aufgerufen, unter dem die Präsentation ihn verknüpft. Schreib diesen Namen in Anführungszeichen in den Code des Elements, wie oben, oder in die Einstellungen eines Plugins: Eine vorgeführte Präsentation bringt nur die Datensätze mit, die ihre Elemente so benennen, vollständig, bis zu 200.000 Zeilen pro Datensatz und insgesamt 2 Millionen Werte. Aufrufe antworten im Editor genauso wie in einer vorgeführten Präsentation, also funktioniert im Vortrag, was auf der Arbeitsfläche funktioniert. Ein Datensatz, der nicht verknüpft oder nicht in Anführungszeichen benannt ist, wird mit einer entsprechenden Meldung abgelehnt.

## Tarife

| Tarif | Live-Datensätze | Schnellste Aktualisierung |
| --- | --- | --- |
| Free | 1 | Täglich |
| Pro | 25 | Stündlich |

Jede gespeicherte Version zählt zu deinem Speicherplatz. Ein einzelner Abruf darf bis zu 100 MB groß sein.

## Selbst hosten

Live-Datensätze sind im selbst gehosteten Parallax und in der Desktop-App aktiviert. Dort werden sie von deinem eigenen Computer abgerufen, und nur solange Parallax läuft; beim Start holt es Versäumtes nach. Diese Einstellungen ändern, was der Server abrufen darf:

| Einstellung | Was sie tut |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | Schaltet Live-Datensätze aus |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | Erlaubt dem Server, aus deinem eigenen Netzwerk abzurufen (private Adressen, beliebiger Port) |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | Ruft nur von diesen Hosts und ihren Subdomains ab |

Ohne `PARALLAX_FETCH_ALLOW_PRIVATE` lehnt der Server Adressen in seinem eigenen Netzwerk ab, auch nach einer Weiterleitung, und akzeptiert nur http und https auf den Ports 80 und 443.
