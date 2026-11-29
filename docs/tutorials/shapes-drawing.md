# Shapes and drawing

This page covers shape elements, icons, numbered callouts, freehand drawing, non-objective compositions and modular grids, and moving, arranging and grouping anything on a slide.

## Inserting shapes

1. Click **Shape** in the toolbar.
2. Choose from: **Rectangle**, **Rounded Rectangle**, **Circle**, **Triangle**, **Diamond**, **Arrow**, **Star**, or **Line**.
3. The shape appears on the slide. Drag to reposition, drag handles to resize.

## Shape properties

Select a shape to configure in the right panel:

- **Fill** — color picker, or "none" for transparent
- **Stroke** — border color and width
- **Opacity** — 0 (transparent) to 1 (fully opaque)
- **Text** — add a label inside the shape
- **Round Corners** — border radius for rectangles

### Example output

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/shapes.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Icons

1. Click **Shape** in the toolbar. Under **Icons**, type in **Search icons...** to narrow the list (`arrow`, `star`, `user`).
2. Click an icon to put it on the slide.

Select it to set its **Color** and **Stroke** (line width) in the right panel. Icons are drawn as lines, so they stay sharp at any size: drag a corner to resize.

## Callouts

A callout is a numbered circle, for pointing at parts of a figure ("1", "2", "3") and talking through them in order.

1. Open **Insert** in the toolbar and, under **Shapes and layout**, click **Callout**.
2. Each new callout takes the next number on the slide. Drag it onto the part of the figure it marks.

Select a callout to change its **Number**, **Font Size**, **Text Color** and circle **Color** in the right panel. To show callouts one at a time, give them fragments (see [Animations and fragments](./animations.md)).

## Freehand drawing

1. Open **Insert** in the toolbar and, under **Shapes and layout**, click **Draw**.
2. Choose a color and stroke width in the toolbar, which shows the pen's settings while you draw.
3. Draw directly on the slide canvas.
4. Click **Done** (or press `Escape`) to stop drawing.

Drawn strokes are SVG elements that can be selected, moved, and deleted like any other element.

## Non-objective compositions

Inspired by Bauhaus and De Stijl: lines, circles and blocks of tone to compose a slide with.

1. Open **Insert** in the toolbar and, under **Shapes and layout**, open **Lines and rules**.
2. Pick a line, a circle or a tone block. It appears on the slide.
3. Each piece can be selected, moved and edited like any shape.

## Modular grid

Creates a grid of identical shapes as a structural framework.

1. Open **Insert** in the toolbar and, under **Shapes and layout**, open **Modular grid**.
2. Pick a grid: 2 × 2 squares, 3 × 2 or 4 × 3 rectangles, 3 × 3 circles, 4 × 2 cards, or a 6 × 1 strip.
3. The grid's shapes go on the slide in rows and columns.
4. Assign content to individual cells as needed.

## Moving, resizing and rotating

These work for every element, not just shapes:

- **Drag** an element to move it; the arrow keys nudge it 1 px, or 10 px with `Shift`.
- **Drag a handle** to resize it. Hold `Shift` on a corner handle to keep its proportions.
- **Drag the rotation handle** to rotate it. Hold `Shift` to snap to 15° steps.
- For exact values, the inspector's **Format** tab has the position, size and rotation under **Arrange**.

## Layers

When elements overlap, right-click one, or choose **Format › Arrange**, for **Bring to front**, **Bring forward**, **Send backward** and **Send to back**.

## Grouping

Select several elements (`Shift`-click them) and press `Ctrl+G` to group them, so they move and resize together. `Ctrl+Shift+G` ungroups them. Both are on the right-click menu and the toolbar too.
