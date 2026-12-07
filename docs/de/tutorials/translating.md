---
source: 8fc187bab00e
---

# Präsentationen übersetzen

Eine Präsentation lässt sich in mehreren Sprachen lesen. Du schreibst die Folien einmal in der **Sprache des Inhalts** und fügst dann Übersetzungen hinzu. Jede Übersetzung hat ihren eigenen Wortlaut und, wenn die Wörter mehr Platz brauchen, ihre eigenen Feldgrößen. Die Folien selbst (Layout, Bilder, Diagramme und Animationen) werden geteilt, sodass eine Änderung daran in jeder Sprache erscheint.

Zuschauer wählen eine Sprache in einem Menü neben **Vollbild**. Auch Exporte, Live Present und die Referentenansicht haben jeweils eine Sprache.

## Bevor du anfängst: die Sprache des Inhalts

Übersetzungen gehen von der Sprache aus, in der die Folien geschrieben sind.

1. Klicke in der Werkzeugleiste des Editors auf **Einstellungen**.
2. Wähle unter **Sprache des Inhalts** die Sprache der Folien.

Neue Präsentationen bekommen die Sprache, in der Parallax beim Anlegen angezeigt wird. Die Einstellung teilt außerdem Screenreadern, Suchmaschinen, der Silbentrennung und den Schriften mit, in welcher Sprache die Folien sind.

## Eine Sprache hinzufügen

1. Suche in den **Einstellungen** den Bereich **Übersetzungen** und wähle unter **Sprache hinzufügen** eine Sprache.
2. Die Sprache erscheint in der Liste, mit der Anzahl ihrer Texte: aktuell, Entwürfe, veraltet und fehlend.

Im Free-Plan der gehosteten Website lässt sich eine Präsentation in eine Sprache übersetzen. Mit Pro und Team übersetzt du in beliebig viele. Eine Präsentation, die schon mehr Sprachen hat, behält sie, aber im Free-Plan kommen keine weiteren dazu. Selbst gehostetes Parallax und die Desktop-App haben keine Begrenzung.

Jede Sprache in der Liste hat drei Aktionen:

| Aktion | Was sie tut |
| --- | --- |
| **Prüfen** | Öffnet die Prüftabelle für diese Sprache (siehe unten) |
| **Zur Ausgangssprache machen** | Macht diese Sprache zum eigentlichen Text der Folien. Der bisherige Ausgangstext bleibt als Übersetzung erhalten, es geht also nichts verloren. Texte ohne Übersetzung bleiben, wie sie sind, und erscheinen in der alten Sprache als fehlend |
| **Entfernen** | Löscht die Sprache mit allen Übersetzungen und Feldgrößen |

## Was der Status eines Texts bedeutet

Jeder Text einer Übersetzung hat einen von vier Status:

| Status | Bedeutung |
| --- | --- |
| **Fehlt** | Noch nicht übersetzt. Zuschauer sehen stattdessen den Ausgangstext |
| **Entwurf** | Maschinell übersetzt (von deinem Browser, DeepL, Google oder einer KI) und noch nicht geprüft |
| **Veraltet** | Übersetzt, aber der Ausgangstext hat sich seitdem geändert, sodass die Übersetzung womöglich nicht mehr passt |
| **Aktuell** | Übersetzt und geprüft |

Hat eine Sprache nur Entwürfe und keine geprüften Texte, kennzeichnet das Sprachmenü der Zuschauer sie als **Maschinell übersetzt**.

## Die Prüftabelle

Die Prüftabelle listet alle Texte einer Sprache in Folienreihenfolge auf, jeweils mit Folie, Art des Elements, Ausgangstext, Übersetzung und Status. Sie öffnet sich seitlich im Editor, sodass die Folie sichtbar bleibt.

So öffnest du sie:

- Klicke unter **Einstellungen** → **Übersetzungen** neben einer Sprache auf **Prüfen**.
- Wähle im Umschalter **Bearbeitungssprache** in der Werkzeugleiste **Übersetzungen prüfen** oder klicke auf die Anzahl **zu prüfen** daneben.

In der Tabelle kannst du:

- Nach **Status** (fehlt, Entwurf, veraltet, aktuell) oder nach **Folie** **filtern**.
- **Auf eine Zeile klicken**, um ihre Folie in dieser Sprache anzuzeigen.
- **Ins Übersetzungsfeld tippen**, um eine Übersetzung zu schreiben oder zu korrigieren. Sie wird gespeichert, wenn du das Feld verlässt (oder Ctrl+Enter drückst, auf dem Mac ⌘+Enter), und gilt dann als geprüft (**Aktuell**). Eine Übersetzung, die ihren Text kaputt machen würde, wird abgelehnt, der Grund steht unter dem Feld. Abgelehnt wird zum Beispiel ein Diagramm, dessen Quelltext sich nicht mehr verarbeiten lässt.
- Mit **Bestätigen** einen Entwurf als geprüft markieren. **Alle Entwürfe bestätigen** markiert alle Entwürfe auf einmal.
- Mit **Anleitung** diese Seite öffnen.

## Automatisch übersetzen

Die Schaltflächen oben in der Prüftabelle übersetzen alle **fehlenden** und **veralteten** Texte auf einmal. Entwürfe und aktuelle Texte bleiben unberührt. Alles, was eine Maschine schreibt, wird als **Entwurf** gespeichert, damit du es prüfen kannst. Eine veraltete Übersetzung wird durch den neuen Entwurf ersetzt.

Was jeder Übersetzer sendet und was erhalten bleibt:

- **Textfelder** werden Stück für Stück übersetzt. Mathe, Zitate und Code darin bleiben genau so, wie sie sind.
- **Sprechernotizen, der Titel der Präsentation, Fußzeilenbereiche, Formbeschriftungen sowie Fragen und Antworten von Umfragen** werden als reiner Text übersetzt.
- **Diagramme, Schaubilder und Notensatz** sind in eigenen kleinen Sprachen geschrieben, deren Syntax ein Übersetzer zerstören würde. Sie werden übersprungen. Übersetze sie von Hand in der Tabelle oder mit einem KI-Chat oder -Agenten.

Während ein Durchlauf läuft, zeigt die Tabelle den Fortschritt und eine Schaltfläche **Stopp**. Was bis zum Anhalten übersetzt wurde, bleibt erhalten.

### Mit deinem Browser

**Mit dem Browser übersetzen** nutzt den in Chrome eingebauten Übersetzer. Deine Texte werden auf deinem eigenen Computer übersetzt und nirgendwohin gesendet. Beim ersten Mal mit einem Sprachpaar lädt Chrome das passende Sprachmodell herunter, und die Tabelle zeigt, wie weit der Download ist.

Die Schaltfläche erscheint nur, wenn der Browser einen Übersetzer für beide Sprachen hat. Andere Browser zeigen stattdessen einen Hinweis.

### Mit DeepL oder Google und eigenem Schlüssel

Du kannst mit **DeepL** oder **Google Translate** über dein eigenes Konto bei diesem Dienst übersetzen. Du bezahlst den Dienst direkt, und beide haben ein kostenloses Kontingent.

1. Klicke in der Prüftabelle auf **Übersetzungsdienste**.
2. Füge deinen Schlüssel neben **DeepL** oder **Google** ein und klicke auf **Speichern**. Parallax prüft den Schlüssel zuerst beim Dienst und sagt dir, warum, falls der Dienst ihn ablehnt.
3. Eine Schaltfläche **Mit DeepL übersetzen** oder **Mit Google übersetzen** erscheint. Deine Schlüssel funktionieren in allen deinen Präsentationen.

So bekommst du einen Schlüssel:

- **DeepL:** Registriere dich für die [DeepL API](https://www.deepl.com/pro-api) (der Free-Plan übersetzt 500.000 Zeichen im Monat kostenlos) und kopiere den Schlüssel aus [den API-Schlüsseln deines Kontos](https://www.deepl.com/your-account/keys). Kostenlose Schlüssel enden auf `:fx`.
- **Google:** Lege in der [Google Cloud Console](https://console.cloud.google.com) ein Projekt an und verknüpfe ein Rechnungskonto. Die ersten 500.000 Zeichen im Monat sind kostenlos. Aktiviere dann die **Cloud Translation API** und erstelle unter **APIs & Services** → **Credentials** einen **API key**. Beschränke den Schlüssel auf die Cloud Translation API. Beschränke ihn nicht auf Websites: Die Aufrufe macht der Server von Parallax, nicht dein Browser.

Deine Schlüssel werden verschlüsselt gespeichert und nie wieder angezeigt oder an deinen Browser gesendet. Um einen zu entfernen, öffne **Übersetzungsdienste** und klicke auf **Entfernen**. Die Texte, die du übersetzt, gehen an den gewählten Dienst und unterliegen dessen eigenen Bedingungen. Es wird nichts an ihn gesendet, solange du keinen Schlüssel hinzufügst und auf seine Schaltfläche klickst.

Bricht ein Durchlauf mittendrin ab, nennt die Tabelle den Grund. Häufige Gründe sind ein aufgebrauchtes Kontingent, ein abgelehnter Schlüssel oder ein ausgelasteter Dienst. Die bis dahin übersetzten Texte bleiben erhalten.

### Mit einem KI-Chat

Jeder KI-Chat kann übersetzen, und beim Hin und Zurück bleibt jeder Text seiner Stelle zugeordnet:

1. Klicke auf **Für einen KI-Chat kopieren**. Das kopiert Anweisungen und alle fehlenden oder veralteten Texte, jeweils mit einer ID.
2. Füge das in den Chat ein. Die KI antwortet mit einer Zeile pro Text.
3. Klicke auf **Übersetzungen einfügen**, füge die Antwort der KI ein und klicke auf **Als Entwürfe hinzufügen**.

Texte, bei denen die KI etwas falsch gemacht hat, etwa eine geänderte ID oder ein Diagramm, das sich nicht mehr verarbeiten lässt, werden als abgelehnt aufgeführt, jeweils mit Grund. Der Rest wird als Entwurf gespeichert.

### Mit einem KI-Agenten (Claude und andere MCP-Apps)

Wenn du eine KI-App mit Parallax verbunden hast (siehe [KI-Agenten: Claude und MCP](./ai-agents.md)), kannst du sie bitten, eine Präsentation zu übersetzen. Zum Beispiel: „Übersetze meinen Vortrag *Stellar spots* ins Spanische.“ Sie liest die Texte mit `get_translatable`, schreibt sie mit `set_translations` als Entwürfe und kann mit `check_deck` prüfen, ob Text über sein Feld hinausläuft. Du kannst zusehen, wie die Entwürfe in der Prüftabelle ankommen, und sie dann wie gewohnt prüfen.

## In einer anderen Sprache bearbeiten

Der Umschalter **Bearbeitungssprache** in der Werkzeugleiste zeigt die Folien in einer ihrer Übersetzungen. Während du in einer Übersetzung bearbeitest:

- Ein Banner zeigt, welche Sprache du bearbeitest. Über **Wechseln zu** kommst du von dort zurück zur Ausgangssprache.
- Du kannst nur **Wörter** sowie **Größe und Position von Feldern** ändern. Jede Sprache hat ihre eigenen, sodass ein längerer deutscher Satz ein breiteres Feld bekommen kann, ohne dass sich im Englischen etwas verschiebt. Alles andere, etwa eine Folie hinzufügen oder ein Bild ändern, wird abgelehnt, mit dem Hinweis, zur Ausgangssprache zurückzuwechseln.
- Ein ausgewählter Text zeigt seinen Status. Dort kannst du einen Entwurf **bestätigen** oder dir mit **Anzeigen** den Ausgangstext daneben ansehen.

## Wenn sich die Folien ändern

Bearbeitest du den Ausgangstext, werden seine Übersetzungen **veraltet**. Sie werden nicht gelöscht: Zuschauer sehen weiter die alte Übersetzung, bis du sie aktualisierst. Um nachzuziehen, öffne die Prüftabelle und filtere entweder nach **Veraltet**, um sie von Hand zu korrigieren, oder lass erneut einen Übersetzer laufen, der nur die fehlenden und veralteten Texte neu übersetzt.

## In mehreren Sprachen präsentieren und teilen

**Das Sprachmenü der Zuschauer.** Ein geteilter Link, eine Beispielpräsentation und das Fenster **Präsentieren** im Editor zeigen neben **Vollbild** eine Sprachschaltfläche, sobald die Präsentation Übersetzungen hat. Bei einem Sprachwechsel bleiben die Zuschauer auf derselben Folie. Ein geteilter Link merkt sich die Wahl der Zuschauer für das nächste Öffnen.

**In welcher Sprache sich ein Link öffnet.** Standardmäßig öffnet sich ein geteilter Link in der Sprache der Zuschauer, sofern die Präsentation sie hat, und sonst in der Ausgangssprache. Damit er sich für alle in einer bestimmten Sprache öffnet, öffne **Teilen** und wähle sie unter **Öffnet auf**. Zuschauer können trotzdem im Menü wechseln. Um selbst auf eine bestimmte Sprache zu verlinken, hänge `?lang=` und den Sprachcode an den Link an, etwa `?lang=es`.

**Live Present.** Die Handys im Publikum zeigen Umfragen und ihre Fragen in der Sprache des Handys, wenn die Präsentation sie hat. Alle stimmen in derselben Umfrage ab, die Ergebnisse werden also zusammengezählt.

**Die Referentenansicht.** Wenn du in einer Übersetzung präsentierst, zeigt die Referentenansicht **Präsentation auf** mit dieser Sprache und die Sprechernotizen in ihr. Mit **Notizen anzeigen auf** und der Ausgangssprache liest du stattdessen deine ursprünglichen Notizen.

## Exporte

Im Menü **Exportieren** wählt **Sprache** die Sprache für PDF-, PowerPoint-, HTML- und GitHub-Exporte. **Offline-HTML, alle Sprachen** erstellt eine Datei, die ohne Internet funktioniert und dasselbe Sprachmenü hat wie ein geteilter Link.

## Tipps

- Übersetzungen in Sprachen, die von rechts nach links geschrieben werden, etwa Arabisch und Hebräisch, werden von rechts nach links gesetzt. Schriften für Chinesisch, Japanisch, Koreanisch und Arabisch werden geladen, wenn eine Folie sie braucht.
- Maschinelle Übersetzungen sind ein Ausgangspunkt. Lies jeden Entwurf auf seiner Folie, denn eine längere Übersetzung passt vielleicht nicht in ihr Feld. Verbreitere das Feld in dieser Sprache oder kürze den Text.
- Übersetzungen sind Teil der Präsentation, werden also mit ihr gespeichert und in ihrem Versionsverlauf aufbewahrt.
