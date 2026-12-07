---
source: 023d2b9821ca
---

# KI-Zugriff

**KI-Zugriff** im Avatar-Menü auf dem Dashboard ist der Ort, an dem du die KI-Agenten siehst und steuerst, die in deinem gesamten Konto arbeiten. Ein Agent dort kann deine Präsentationen auflisten, neue aus einer Vorlage oder einem Design erstellen und die bearbeiten, die du bearbeiten darfst, während du zusiehst. KI-Zugriff gehört zur Cloud-Version von Parallax.

Die meisten Agenten melden sich mit deinem Parallax-Konto an: Claude mit dem Parallax-Plugin, in claude.ai, der Desktop-App, Cowork oder Claude Code, und ChatGPT oder eine andere MCP-App über den MCP-Server deines Kontos. Das Tutorial [KI-Agenten](./ai-agents.md) führt dich durch jede Variante. Für ein Skript oder einen Agenten, der sich nicht anmelden kann, erstellst du stattdessen ein KI-Zugriffstoken.

Um eine einzelne Präsentation mit einer KI-Chat-App wie claude.ai oder ChatGPT zu teilen, verwende stattdessen einen [KI-Mitarbeiter-Link](./ai-collaborators.md).

## Verbundene Apps

Jede App, über die du dich anmeldest, erscheint unter **Verbundene Apps** in **KI-Zugriff**, mit ihrem Namen, ihrer Website und dem Zeitpunkt der letzten Nutzung. Eine verbundene App kann Präsentationen erstellen und ändern, so wie ein Token mit **Kann Präsentationen erstellen und ändern**.

Klicke auf das Power-Symbol neben einer App, um sie abzuschalten: Sie verliert sofort den Zugriff, auch wenn sie sich erneut anmeldet. Mit **Wieder erlauben** lässt du sie wieder zu.

## Was die KI kann

Angemeldet oder mit einem Token hat eine KI jedes Werkzeug, das auch ein KI-Mitarbeiter-Link hat, für jede Präsentation, die du öffnen kannst, und sechs weitere:

| Werkzeug | Was es tut |
|------|--------------|
| `list_decks` | Listet deine Präsentationen, die mit dir geteilten und die deiner Teams auf, mit ihren IDs |
| `create_deck` | Erstellt eine Präsentation, leer in einem Design oder aus einer Vorlage |
| `list_templates` | Listet die Vorlagen auf, mit denen sie beginnen kann |
| `list_themes` | Listet die Designs auf, mit ihrem jeweiligen Aussehen |
| `save_theme` | Speichert das Aussehen einer Präsentation in deiner Designbibliothek oder der deines Teams, für deine anderen Präsentationen |
| `submit_plugin` | Reicht ein Community-Plugin aus seinem GitHub-Repo zur Prüfung ein und zeigt, wie es um seine Versionen steht |

Jedes der anderen Werkzeuge benennt seine Präsentation per ID oder über ihren genauen Titel. Die KI kann ansehen, was du ansehen kannst, und ändern, was du bearbeiten kannst: Eine Präsentation, die du nur ansehen darfst, oder eine jenseits des Limits deines Plans kann sie lesen, aber nicht ändern.

Ihre Änderungen erscheinen im Editor, während sie sie vornimmt, unter dem Namen der App oder des Tokens bei den Avataren, und vor jeder Sitzung an einer Präsentation wird eine Version gespeichert, sodass du sie über **Verlauf** rückgängig machen kannst.

Eine neue Präsentation zählt wie jede andere zu deinem Plan. Wenn du das Limit deines Plans erreicht hast, wird die KI abgewiesen, statt eine Präsentation zu erstellen, durch die deine älteste Präsentation schreibgeschützt würde.

## KI-Zugriffstokens

### Ein Token erstellen

1. Klicke auf deinem Dashboard oben rechts auf deinen Avatar und wähle **KI-Zugriff**.
2. Gib dem Token einen Namen, etwa „Laborskripte“, und wähle, wie lange es gültig ist: 30 Tage, 90 Tage oder ein Jahr.
3. Lass **Kann Präsentationen erstellen und ändern** an oder schalte es aus, für ein Token, das nur liest.
4. Klicke auf **Token erstellen** und dann auf **Kopieren**.

Das Token wird nur einmal angezeigt. Wenn du es verlierst, erstelle ein neues und widerrufe das alte.

### Ein Token verwenden

Sende das Token an den MCP-Server deines Kontos, `https://parallax-presentations.com/mcp`, im Header `Authorization: Bearer plx_pat_…`. In Claude Code zum Beispiel:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Jeder andere MCP-Client, der einen Header senden kann, funktioniert genauso.

### Ein Token widerrufen

Öffne erneut **KI-Zugriff** und klicke auf das Papierkorb-Symbol neben dem Token. Der Agent, der es verwendet, verliert sofort den Zugriff und verschwindet aus den Avataren.
