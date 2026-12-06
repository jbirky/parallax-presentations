# Translating presentations

One presentation can be read in several languages. You write the slides once, in the **language of the content**, then add translations. Each translation holds its own wording and, when the words need more room, its own box sizes. The slides themselves (their layout, pictures, graphs and animations) stay shared, so a change to them shows in every language.

Viewers pick a language from a menu beside **Fullscreen**. Exports, Live Present and the presenter view each take a language too.

## Before you start: the language of the content

Translations start from the language the slides are written in.

1. Click **Settings** in the editor's toolbar.
2. Under **Language of the content**, choose the slides' language.

New presentations get the language Parallax is showing in when you make them. The setting also tells screen readers, search engines, hyphenation and fonts which language the slides are in.

## Adding a language

1. In **Settings**, find **Translations** and choose a language under **Add a language**.
2. The language appears in the list with counts of its texts: current, drafts, out of date and missing.

On the hosted site's Free plan, a presentation can be translated into one language. Pro and Team translate into as many as you like. A presentation that already has more languages keeps them, but no more can be added on Free. Self-hosted Parallax and the desktop app have no limit.

Each language in the list has three actions:

| Action | What it does |
| --- | --- |
| **Review** | Opens the review table for that language (below) |
| **Make this the source language** | Makes that language the slides' own text. The old source text is kept as a translation, so nothing is lost. Texts with no translation stay as they are and show as missing in the old language |
| **Remove** | Deletes the language with all its translations and box sizes |

## What a text's status means

Every text in a translation has one of four statuses:

| Status | Meaning |
| --- | --- |
| **Missing** | Not translated yet. Viewers see the source text in its place |
| **Draft** | Translated by a machine (your browser, DeepL, Google or an AI) and not reviewed yet |
| **Out of date** | Translated, but the source text has changed since, so the translation may no longer match |
| **Current** | Translated and reviewed |

When a language has only drafts and no reviewed texts, the viewer's language menu marks it **Machine translated**.

## The review table

The review table lists every text of one language in slide order, with its slide, the kind of element it's in, the source text, the translation and its status. It opens at the side of the editor, so the slide stays in view.

To open it, do one of these:

- In **Settings** → **Translations**, click **Review** beside a language.
- On the toolbar's **Editing language** switch, choose **Review translations**, or click the **to check** count beside it.

In the table:

- **Filter** by **Status** (missing, draft, out of date, current) or by **Slide**.
- **Click a row** to show its slide in that language.
- **Type in the translation box** to write or fix a translation. It's saved when you leave the box (or press Ctrl+Enter, ⌘+Enter on a Mac), and counts as reviewed (**Current**). A translation that would break its text is refused, with the reason under the box. For example, a chart whose source no longer parses is refused.
- **Confirm** marks one draft as reviewed. **Confirm all drafts** marks every draft at once.
- **How to use** opens this page.

## Translating automatically

The buttons at the top of the review table translate every **missing** and **out-of-date** text at once. Drafts and current texts are left alone. Whatever a machine writes is saved as a **draft** for you to review. An out-of-date translation is replaced by the new draft.

What each translator sends and keeps:

- **Text boxes** are translated piece by piece. Math, citations and code inside them are kept exactly as they are.
- **Speaker notes, the presentation's title, footer sections, shape labels and poll questions and answers** are translated as plain text.
- **Charts, diagrams and music notation** are written in small languages of their own, whose syntax a translator would break. They're skipped. Translate those by hand in the table, or with an AI chat or agent.

While a run is going, the table shows its progress and a **Stop** button. What was translated before you stop is kept.

### With your browser

**Translate with your browser** uses the translator built into Chrome. Your texts are translated on your own computer and aren't sent anywhere. The first time you use a pair of languages, Chrome downloads that language model, and the table shows how far the download has got.

The button is offered only where the browser has a translator for both languages. Other browsers show a note instead.

### With DeepL or Google, using your own key

You can translate with **DeepL** or **Google Translate** under your own account with that service. You pay the service directly, and both have free allowances.

1. In the review table, click **Translation services**.
2. Paste your key beside **DeepL** or **Google** and click **Save**. Parallax checks the key with the service first, and says why if the service refuses it.
3. A **Translate with DeepL** or **Translate with Google** button appears. Your keys work in all your presentations.

Getting a key:

- **DeepL:** sign up for the [DeepL API](https://www.deepl.com/pro-api) (the Free plan translates 500,000 characters a month at no cost), then copy the key from [your account's API keys](https://www.deepl.com/your-account/keys). Free keys end in `:fx`.
- **Google:** in the [Google Cloud console](https://console.cloud.google.com), make a project and link a billing account. The first 500,000 characters a month are free. Then enable the **Cloud Translation API**, and under **APIs & Services** → **Credentials**, create an **API key**. Restrict the key to the Cloud Translation API. Don't restrict it by website: Parallax's server makes the calls, not your browser.

Your keys are stored encrypted and are never shown again or sent to your browser. To remove one, open **Translation services** and click **Remove**. The texts you translate are sent to the service you choose, under that service's own terms. Nothing is sent to it unless you add a key and click its button.

If a run stops partway, the table says why. Common reasons are a used-up quota, a refused key, or the service being busy. The texts translated before that are kept.

### With an AI chat

Any AI chat can translate, and the round trip keeps each text matched to its place:

1. Click **Copy for an AI chat**. This copies instructions and every missing or out-of-date text, each with an id.
2. Paste it into the chat. The AI answers with one line per text.
3. Click **Paste translations**, paste the AI's reply, and click **Add as drafts**.

Texts the AI got wrong, such as a changed id or a chart that no longer parses, are listed as refused, with the reason for each. The rest are saved as drafts.

### With an AI agent (Claude and other MCP apps)

If you've connected an AI app to Parallax (see [AI agents: Claude and MCP](./ai-agents.md)), you can ask it to translate a presentation. For example: "Translate my talk *Stellar spots* into Spanish." It reads the texts with `get_translatable`, writes them with `set_translations` as drafts, and can check the result for text that overflows its box with `check_deck`. You can watch the drafts arrive in the review table, then review them as usual.

## Editing in another language

The **Editing language** switch on the toolbar shows the slides in one of their translations. While you edit in a translation:

- A banner says which language you're editing. **Switch to** the source language from it.
- You can change **words** and **box sizes and positions** only. Each language keeps its own, so a longer German sentence can have a wider box without moving anything in English. Anything else, such as adding a slide or changing a picture, is refused, with a reminder to switch back to the source.
- A selected text shows its status. You can **Confirm** a draft there, or **Show the** source text beside it.

## When the slides change

Edit the source text and its translations become **out of date**. They aren't deleted: viewers keep seeing the old translation until you update it. To catch up, open the review table and either filter by **Out of date** to fix them by hand, or run a translator again, which redoes only the missing and out-of-date texts.

## Presenting and sharing in several languages

**The viewer's language menu.** A shared link, an example deck and the editor's **Present** window show a language button beside **Fullscreen** whenever the presentation has translations. Choosing a language keeps the viewer on the same slide. A shared link remembers the viewer's choice the next time they open it.

**Which language a link opens in.** By default, a shared link opens in the viewer's own language, if the presentation has it, and in the source language otherwise. To make it open in one language for everyone, open **Share** and choose it under **Opens in**. Viewers can still switch from the menu. To link to one language yourself, add `?lang=` and the language's code to the link, such as `?lang=es`.

**Live Present.** Audience phones show polls and their questions in the phone's language when the presentation has it. Everyone votes in the same poll, so the results combine.

**The presenter view.** When you present in a translation, the presenter view says **Presenting in** that language and shows the speaker notes in it. Use **Show the notes in** the source language to read your original notes instead.

## Exports

In the **Export** menu, **Language** chooses the language for PDF, PowerPoint, HTML and GitHub exports. **Offline HTML, every language** makes one file that works without the internet and has the same language menu as a shared link.

## Tips

- Translations into right-to-left languages, such as Arabic and Hebrew, are laid out right to left. Chinese, Japanese, Korean and Arabic fonts are loaded when a slide needs them.
- Machine translations are a starting point. Read each draft on its slide, since a longer translation may not fit its box. Widen the box in that language, or shorten the words.
- Translations are kept in the presentation, so they're saved with it and kept in its version history.
