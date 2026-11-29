# Text and typography

This page covers the text tools: inserting and editing text boxes, formatting, fitting text in its box, text styles for the whole deck, links, inline math, text paths, and 3D text.

## Inserting a text box

1. Click **Text box** in the toolbar (or choose **Insert › Text box**).
2. A text element appears on the slide. Double-click it to start typing.
3. Press `Escape` when you're done editing.

You can also click a text box once to select it, then press `Enter` or `F2`, or just start typing, to edit it at the end of its text.

## Formatting text

While you edit a text box, the toolbar shows its formatting tools in place of the insert tools; they come back when you press `Escape`. With text selected, use the toolbar to:

- **Bold** / **Italic** / **Underline**
- **Font family** — choose from 30+ built-in fonts (Barlow, Inter, Playfair Display, Computer Modern, etc.)
- **Font size** — type a custom size or pick from the dropdown
- **Text color** — click the color swatch to open the picker
- **Alignment** — left, center, or right
- **Lists** — ordered or unordered
- **More** — strikethrough, inline code, code blocks, quotes, images in the text, font weight and line spacing

::: tip
You can mix fonts, sizes, and colors within the same text box by selecting individual words and applying different styles.
:::

### Keys for formatting

| Format | Keys |
|---|---|
| Bold, italic, underline | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Strikethrough, highlight | `Ctrl+Shift+S`, `Ctrl+Shift+H` |
| Heading 1, 2, 3, normal text | `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3`, `Ctrl+Alt+0` |
| Align left, center, right | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` |
| Bullet list, numbered list | `Ctrl+Shift+8`, `Ctrl+Shift+7` |
| Inline code, code block, quote | `Ctrl+E`, `Ctrl+Alt+C`, `Ctrl+Shift+B` |
| Link | `Ctrl+K` |

On a Mac, use `⌘` for `Ctrl` and `⌥` for `Alt`. In a list, `Tab` nests an item and `Shift+Tab` un-nests it. You can change these keys: see [Keyboard shortcuts](../guide/keyboard-shortcuts.md#changing-shortcuts).

## Formatting a whole text box

Click a text box once to select it without editing it. The toolbar then shows the formatting tools, and what you pick applies to all of its text: font, size, bold, color, alignment, lists and the rest. `Ctrl+B`, `Ctrl+I` and `Ctrl+U` do the same for every selected text box. Click the empty slide to get the insert tools back.

## Fitting text in its box

The inspector's **Format** tab, under **Box**, sets what happens when the text is longer than the box:

- **Fixed size**: the box and the text keep their size; what doesn't fit is cut off.
- **Shrink text**: the text gets smaller until it fits, as in PowerPoint and Google Slides. Layouts' placeholders start this way.
- **Grow box**: the box grows taller to hold the text.

## Links

Select text and click the **link** icon in the toolbar, or press `Ctrl+K`, to link it to a web page or to another slide. Links to web pages open in a new tab when you present.

## Text styles for the whole deck

To change every slide's text at once, open **Theme** in the toolbar (or **Slide › Text styles…**) and choose the **Text** tab. The slide beside it shows each change as you make it.

- **Sizes**: Heading 1 (section headers), Heading 2 (the slide titles in every layout), Heading 3, and body text, in pixels on the 960 × 540 slide. Headings keep their size when you change body text. The arrow next to a size puts it back to the default.
- **Fonts**: body text's font (the same setting as **Settings › Font**), and a font of their own for headings.
- **Heading weight**: from Regular to Black.

Text you've given a size or font of its own in the toolbar keeps it. Title and body placeholders still shrink their text to fit their boxes. The styles carry through to the presented deck, shared links, and PDF exports. **Reset sizes and heading font** goes back to the defaults: 42 px body text, with headings at 105, 67, and 55 px.

## Inline math

You can insert LaTeX math expressions directly inside running text. For display equations and TikZ diagrams, use a LaTeX block instead: see [LaTeX and math](./using-latex.md).

1. Double-click a text box to enter edit mode.
2. Type a LaTeX expression between dollar signs: `$E = mc^2$`
3. Press `Space` after the closing `$` — the expression renders inline.
4. To edit the math, click on the rendered expression. A math editor appears in the right panel.

### Example output

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/inline-math.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Text on a path

Text Path lets you place text along a curved line.

1. Open **Insert** in the toolbar and, under **Text**, click **Text path**.
2. A text path element appears with default text on a sine wave.
3. Double-click to edit the text content.
4. In the inspector's **Format** tab, adjust the **path type** (wave, arc, circle) and **amplitude**.

## 3D text

3D Text puts text on a plane you can tilt in 3D, in perspective, like a
sign turned toward the audience. It can be flat, or extruded: copies of the
text stacked behind it, each a little further back and a little darker. It
stays real text, in any font the deck has, in one solid color, and looks
the same in the editor, when presenting, and in PDFs. Presented, it stays
exactly where you tilted it.

1. Open **Insert** in the toolbar and, under **Text**, choose **3D text**. It starts flat and
   slightly tilted.
2. Type your text in **Text Content** in the right panel. Press Enter for a
   new line.
3. To tilt it, double-click it on the slide. Its outline turns cyan and a
   label shows its angles. Drag it: left and right turn it, up and down
   lean it back or toward you. Press Esc, or click elsewhere, when you're
   done. Outside this mode, dragging moves it as usual.
4. Or set the angle in the panel: **Front**, **Turn left**, **Turn right**
   and **Lean back** are starting points, and the **Turn** and **Lean**
   sliders set it exactly. **Perspective**: lower values look closer and
   more dramatic.
5. Choose **Flat** or **Extruded** under **Style**. Extruded text has a
   **Depth**, and **Sides** and **Side shading** for the color of its
   extrusion, which shows on whichever way it's turned away.
6. Set the font, size, weight, spacing and alignment below those. A
   **Drop Shadow** follows the letters, not the element's box.

Keep extruded text to headlines and short phrases. Every pixel of depth (up
to 60 of them) is another copy of the text, which adds up quickly on long
paragraphs.

In a PowerPoint export, 3D text becomes ordinary upright text. Extruded
text gets a hard shadow in the side color, pointing the way the extrusion
goes.
