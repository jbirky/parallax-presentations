# Diagram editor

The diagram editor lets you create flowcharts, system diagrams, and other schematic illustrations directly inside Parallax without needing an external tool.

## Opening the diagram editor

1. Open **Diagrams** in the toolbar (or **Insert › Diagrams** in the menu bar).
2. Select **Basic diagram**.

The same menu has the other diagram tools:

- **TikZ Diagram**, for diagrams you also want as TikZ code
- **Feynman Diagram** (see [Feynman diagrams](/tutorials/feynman-diagrams))
- **Circuit Diagram** (see [Circuit diagrams](/tutorials/circuit-diagrams))
- **Logic Diagram** (see [Logic diagrams](/tutorials/logic-diagrams))
- **Free-Body Diagram** (see [Free-body diagrams](/tutorials/free-body-diagrams))
- **Venn Diagram**, shading the regions a set expression names (see [Venn diagrams](/tutorials/venn-diagrams))
- **Timing Diagram**, waveforms and register fields drawn by WaveDrom (see [Timing diagrams](/tutorials/timing-diagrams))
- **Ray Diagram**, lenses, mirrors, prisms and glass with every ray traced and the image found (see [Ray diagrams](/tutorials/ray-diagrams))
- **Neural Network**, layers written as text and drawn as blocks, tensors, neurons or a table, with every shape and parameter worked out and clicks that zoom down to one unit (see [Neural networks](/tutorials/neural-networks))
- **Bar Chart**, **Line Chart**, **Waterfall Chart** and **Pie Chart**, categories' values typed or pasted from a spreadsheet (see [Charts](/tutorials/charts))
- **Gantt Chart**, tasks on a timeline with milestones and dependencies, from Mermaid's gantt syntax (see [Gantt charts](/tutorials/gantt-charts))
- **Music Notation**, staves and notes written in ABC notation, built up a measure at a time and played (see [Music notation](/tutorials/music-notation))
- **Geometry**, ruler-and-compass constructions whose points can be dragged (see [Geometry constructions](/tutorials/geometry-constructions))
- **Molecule**, a 3D structure to turn while presenting (see [Molecules](/tutorials/molecules))
- **Periodic Table**, showing each element's details and electrons as you point at it (see [Periodic table](/tutorials/periodic-table))
- **Spherical Harmonics**, drawn as lobes, a colored sphere, a vibrating shape, a sky map or a table, to turn while presenting (see [Spherical harmonics](/tutorials/spherical-harmonics))

The diagram editor opens as a full-screen modal with a dark canvas and a tool panel on the left.

## Adding shapes

1. Click a shape tool in the left panel: **Rectangle**, **Rounded Rect**, **Circle**, or **Diamond**.
2. Click anywhere on the canvas to place the shape.
3. The tool switches back to **Select / Move** automatically after placing a shape.

## Adding text labels

- **Double-click** a shape to type a label directly on the canvas.
- Or select a shape and type in the **Label** field in the left panel.

Press Enter or click away to confirm.

## Connecting shapes with arrows

1. Click the **Arrow** tool in the left panel.
2. Click the **source** shape (it highlights white).
3. Click the **target** shape.

An arrow is drawn between the two shapes. Arrows automatically connect to the nearest edge of each shape and update when shapes are moved.

## Styling shapes

Before placing a shape, choose colors from the **Style** section:

- **Fill** — the shape's background color (click the hatched button for no fill)
- **Stroke** — the shape's border color

To restyle an existing shape, select it, then click **Apply colors** in the Selected section.

## Moving and editing shapes

- Click a shape to select it (white highlight)
- Drag to move it
- Double-click to edit its label
- Click **Delete** in the left panel to remove it

## Inserting the diagram

Click **Insert Diagram** in the top-right corner. The diagram is inserted as an SVG element on the current slide. You can resize and reposition it like any other element.

::: tip
The exported SVG has a transparent background, so it works on any slide background color. Shape colors are preserved exactly as you set them.
:::

## Example use cases

- Software architecture diagrams
- Process flowcharts
- Decision trees
- Network topology diagrams
- Concept maps
