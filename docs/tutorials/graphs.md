# Graphs

Graph functions, curves, points and shaded regions on a slide, typed the way you would in Desmos. Sliders change the graph live, and while presenting you and your audience can drag it around, zoom, and read values off a curve.

## Making a graph

1. Open **Diagrams** in the toolbar and click **2D graph**.
2. Type expressions in the list on the left, one per line. The preview on the right shows the graph as the slide will.
3. Click **Insert**.

To change it later, double-click the graph or select it and click **Edit Graph…** in the right panel.

In the expression list, **Enter** adds a line, **Backspace** on an empty line removes it, and the arrow keys move between lines. **Add an example…** at the bottom inserts one of each kind of expression.

## What you can type

| Type | Example |
| --- | --- |
| Function | `y = x^2 - 2`, or just `x^2 - 2` |
| Sideways function | `x = sin y` |
| Equation | `x^2 + y^2 = 9` |
| Shaded region | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Parametric curve | `(3cos t, 2sin t)` |
| Polar curve | `r = 2 + 2cos θ` |
| Point | `(2, 3)` |
| Piecewise | `y = {x < 0: -x, x^2}` |
| Restricted domain | `y = √x {0 < x < 4}` |
| Your own function | `f(x) = e^(-x^2)`, then `y = f(x - 1)` |
| Slider | `a = 2` |
| Vector field | `F(x, y) = (-y, x)` |
| System of equations | `x' = y` and `y' = -sin x` |
| Slope field | `dy/dx = x - y` |
| Surface (in 3D) | `z = sin x cos y` |
| Value in space, as color (in 3D) | `w = x y z` |

Vector fields, systems and slope fields have their own section below, and so do 3D graphs.

Multiplication doesn't need a sign: `2x`, `3(x + 1)`, `ab`. Functions work with or without parentheses: `sin 2x`, `sin^2 x`, `sin^-1 x`. You can use `π` or `pi`, `θ` or `theta`, `e`, `√` or `sqrt`, `|x|` for absolute value, and subscripts like `a_1`.

Functions: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (base 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

For probability and statistics:

| Function | What it is |
| --- | --- |
| `erf(x)`, `erfc(x)` | The error function, and 1 − erf(x), accurate far into the tail |
| `normcdf(x)`, `normcdf(x, μ, σ)` | The normal distribution's cumulative probability; μ = 0 and σ = 1 when left out |
| `normpdf(x)`, `normpdf(x, μ, σ)` | The normal density, the same way |
| `gamma(x)`, `lgamma(x)` | Γ(x), exact on whole numbers (`gamma(5)` is 24), and log Γ(x), for arguments too large for Γ |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | n choose k, exact on whole numbers; between them it follows Γ, a smooth curve through them |

So a Beta density with sliders `a` and `b` is `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, a normal tail beyond a slider `z` is `0 <= y <= normpdf(x) {x >= z}`, and the binomial probabilities are `y = nCr(n, x) p^x (1-p)^(n-x)`, through the points at whole numbers.

`beta(…)` and `gamma(…)` are the functions only written out and followed by parentheses. The Greek letters `β` and `γ`, and `beta` or `gamma` without parentheses after them, are still sliders.

::: tip
A power covers only what comes right after `^`, so `e^2x` is e² · x. For a longer exponent use parentheses or braces: `e^(2x)` or `e^{2x}`.
:::

## Sliders

Any letter that isn't `x`, `y`, `t`, `θ` or `r` is a slider, and so are Greek letters such as `α`, `λ` and `μ`. When you use one that doesn't exist yet, the line offers **add slider**. A slider line like `a = 2` shows its range below it. Under its options (the sliders icon) you can set its step and speed, and make it **play when the slide opens**.

The sliders appear on the slide, bottom left, where the ▶ button plays them. Hide a slider (the eye) to keep it off the slide. Turn off **Sliders on the slide** to hide them all.

A point made of sliders, like `(p, q)`, can be dragged while presenting, and its sliders follow.

## Step by step

Under a line's options, **Appears** sets the step it's added at, and **Leaves** the step it goes at. The graph then builds up as you advance, one step at a time, alongside the slide's other animations: raw data first, then a fit over it, then the raw data gone. In the editor every line shows, whatever its steps.

## Vector fields and phase portraits

A graph can draw vector fields, systems of differential equations and slope fields, with the paths that follow them.

| Type | Example |
| --- | --- |
| Vector field | `F(x, y) = (-y, x)`, or just `(-y, x)` when it uses both x and y |
| Gradient | `f(x, y) = x^2 - y^2`, then `∇f` (or `grad f`) |
| System | `x' = y` on one line and `y' = -sin x - c y` on another; or `dx/dt = …`; or `(x', y') = (y, -sin x)` on one line |
| System in polar coordinates | `r' = μr - r^3` and `θ' = 1` |
| Slope field | `dy/dx = x - y`, or `y' = x - y` with no `x'` line |
| Solution of a slope field | `y(0) = 1`, through (0, 1) |
| Path along a field or system | `(x, y)(0) = (1, 0)`, from (1, 0) |

A path follows the field or system above it in the list, or the first one below if there's none above. Its starting point can be sliders, like `(x, y)(0) = (p, q)`; then it can be dragged, as a point made of sliders can. A field can be restricted as a curve can: `F(x, y) = (1, 0) {x^2 + y^2 > 1}` is the field outside the unit circle.

A field's own sliders work as elsewhere, so dragging one shows how the whole picture changes, such as a bifurcation as `μ` passes 0.

### Drawing a field

In a field's options (the sliders icon):

- **Draw as**: **Streamlines** (evenly spaced lines along the flow, with arrowheads), **Arrows** (on a grid), **Slope marks** (for slope fields), **Particles moving** along the flow while presenting, or **Nothing**, to show only what goes with it. **Density** sets how close together they are.
- **Color**: the line's color, or **fainter where weaker**. Arrows can be all one length, or longer where the field is stronger.
- **Shade**, for a vector field: its strength, divergence or curl behind it, orange where positive and blue where negative.

A system draws streamlines by default, a vector field arrows, and a slope field slope marks.

### Equilibria, separatrices and nullclines

For a system, or a vector field's zeros, the graph finds the equilibria in view and classifies each one from its Jacobian. Each kind has its own shape, so a portrait reads in grayscale too: a filled disc is stable (a node or a spiral), an open ring unstable, a disc half filled inside a ring a saddle, a dot in a ring a center, and an open diamond a degenerate point. Point at one to read its kind, beside its shape, its eigenvalues, and the trace and determinant of its Jacobian. A center is found from the linearization, which can't tell it from a very slow spiral.

Also in the options:

- **Separatrices of saddles**: the curves into and out of each saddle, drawn heavier: the stable ones, coming in, solid, and the unstable ones, going out, dashed. A curve that is both, one saddle's way out and another's way in, is a solid line under a dash.
- **Nullclines**: dashed lines where x′ = 0 and where y′ = 0, with a key.
- **Trace–determinant plane**: a small chart, top right, of where each equilibrium sits among saddles, nodes, spirals and centers, each in its shape. It moves as the sliders do.

Each of these can appear at its own step, so a portrait can build up as you present: the field, then the equilibria, then the separatrices.

The shapes and separatrices are in the graph's own ink and the line's color. A theme can give them colors of stability instead: Separatrix draws what attracts in blue and what repels in vermilion, so a saddle is half blue inside a vermilion ring.

### Paths while presenting

Click anywhere on the graph to start a path through that point, both ways in time (for a slope field, the solution through it). **Clear paths**, at the top right, removes them, and they're gone when the slide is shown again. Dragging still moves the view. Turn this off with **A click starts a path through it** in the field's options.

A path line can run forward, backward or both ways, and a dot can ride along it at the system's own pace. Paths stop where they come to rest, leave the view, or come round to where they started.

In a PDF, particles are drawn as still streamlines, dots are at rest, and clicked paths are left out.

## 3D graphs

Switch a graph to **3D** at the top of its editor, or choose **3D graph** under **Diagrams** in the toolbar. The same expression list then draws surfaces, curves and points in a box, which you can turn while presenting.

| Type | Example |
| --- | --- |
| Surface | `z = sin x cos y`, or just `sin x cos y` |
| Surface along another axis | `x = y z`, `y = x^2 + z` |
| Cylindrical coordinates | `z = 8 - r^2/4`, using r and θ |
| Restricted surface | `z = 8 - r^2/4 {r < 6}` |
| Implicit surface | `x^2 + y^2 + z^2 = 36`, `r = 4` (a cylinder) |
| Parametric surface | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, over u and v |
| Curve | `(5cos t, 5sin t, t/2)`, over t |
| Point | `(2, 3, 4)` |
| Your own function | `f(x, y) = x y / 10`, drawn as z = f(x, y) |

In 3D, `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` and `w` are variables, so they can't be sliders; every other letter can. A parametric surface's u and v ranges are under the line (0 to 2π and 0 to π to start), as a curve's t range is. A surface ends where its restriction does, along the edge itself.

Shaded regions, and the vector fields and systems above, are 2D only.

In a surface's options:

- **Color**: the line's color, by height (the viridis color map, from the box's bottom to its top), or by a function (see below).
- **Mesh lines**: the grid drawn on a surface, every so many units (or every 16th of u and v).
- **Contour lines**: where z is a round number.
- **Detail**: Fine draws it on a finer grid.

### A fourth dimension, as color

A value at every point of space, such as a temperature or a density, is three dimensions of place and one of color.

| Type | Example |
| --- | --- |
| Value in space | `w = sin x + sin y + sin z` |
| As a function | `f(x, y, z) = x^2 + y^2 - z^2` |
| Restricted | `w = x y z {x^2 + y^2 + z^2 < 64}` |

In its options, **Draw as**:

- **Slices through it**: planes at x, y and z, colored by the value and left unlit so the colors read true. Each starts in the middle of the box. Type a number to move one, or a slider's name (like `c`) to move it with the slider; played while presenting, the slice sweeps through. **Contour lines** add lines where the value is a round number.
- **Level surfaces**: see-through surfaces where the value is constant, evenly spaced within the color range, so `x^2 + y^2 - z^2` shows its cone between the two kinds of hyperboloid. Choose how many and how see-through.
- **Points**: a grid of dots, each colored by the value there. With **Size by value**, dots are larger toward the top of the range (or, for blue to orange, toward either end), so where the value is large stands out.

Any surface or curve can be colored by a function too: under its options, choose **Color: By a function…** and type it, such as `x y z` on a sphere, or `t` along a curve. A surface's function can use x, y and z (and r and θ); a parametric surface's, u and v too; a curve's, t. It can call your own function, like `f(x, y, z)`; hide the eye on f's line to color by it without drawing it as well.

Colors come from one of two maps:

- **Viridis**, dark purple to yellow, for values that only go up.
- **Blue to orange**, gray at 0, for values that are both negative and positive.

**Auto** chooses blue to orange when the values have both signs, and viridis otherwise. The range runs from the least value to the greatest, rounded out; set either end to fix it. A color bar at the right labels each line shown in color; turn it off with **Color bars**.

### The view

Under the preview, set the box's x, y and z ranges. Drag the preview to turn it, and scroll to zoom: zooming scales the box's ranges, so more or less of a surface shows. Where the preview is turned to is where the slide starts, and **Reset** goes back to −10 to 10 on every axis. The box is always drawn as a cube, so a surface fills it whatever its units.

While presenting, drag to turn it, scroll or pinch to zoom, and double-click to zoom in; ⟲ goes back to the starting view. **Spin while presenting** turns it slowly until someone drags it. **Lock turning and zooming** keeps it as it is.

3D graphs are drawn with WebGL 2, which current browsers have. In a PDF they're drawn at the starting view, still.

## Plotting data

A graph can plot a dataset's rows beside its curves. Link the dataset to the deck first (**Tools › Datasets…**; see [Live datasets](./live-datasets.md)), then click **+ Data** under the expression list. The new line plots the dataset's first two number columns; choose the dataset, and the columns for **x** and **y**, in its row. In a new graph it takes the example's place, and the view fits the rows once they arrive.

| Choice | What it does |
| --- | --- |
| **Points**, **Line** or **Bars** | How each row is drawn. A line joins the rows in their order. Bars stand on 0, from x to **Bars end at** (a histogram step's `_to` column) or halfway to their neighbors. |
| **Color by** | A column of categories gets a color each (the eight commonest; the rest are gray), with a key; a column of numbers gets a color scale. |
| **Size by** | Bigger values, bigger points, by area. |
| **Label** | The column shown, with the row's values, when you point at it. |
| **x errors**, **y errors** | Error bars, ± the column's value. |
| **Point size**, **Opacity**, **Appears** | As for any line. |

Under each data line, the graph says how many rows it has, or why it has none. It plots up to 200,000 rows of a dataset. The rows are the deck's: a version the deck pins, with the dataset's steps applied. A dataset's **Steps** are the place to filter rows or bin them for a histogram.

For an exoplanet plot, use the dataset from [Live datasets](./live-datasets.md): `pl_orbper` across, `pl_bmasse` up, both scales **Log**, colored by `discoverymethod` and labeled by `pl_name`. Then add a curve such as `y = 0.5 x^(2/3)` over the points.

Graphs show their data everywhere the deck goes: the editor, Present, share links, live sessions, exported HTML files and PDFs, and decks published to GitHub or Zenodo. The deck carries the columns its graphs plot, so it works offline and never waits on a source (see [Live datasets](./live-datasets.md#data-in-presented-decks)).

## Importing a matplotlib figure

A figure you saved from matplotlib can come into a slide with its layers coming and going a step at a time: **Insert › Diagrams › Plot from SVG/PDF…** (or **File › Import › Plot from a PDF or SVG figure…**). Or drop the PDF or SVG on the slide: it goes in whole, as one image, and **Edit figure layers…** in its right-click menu cuts it into its layers, stacked where it is. (An SVG that isn't a matplotlib figure goes in as an image, and a PDF that isn't one offers its pages.) Parallax reads the figure in your browser and shows what it found beside it: the axes, with their scales (linear or log), ranges and labels, and each layer, named from the legend. Each layer can be renamed, left out, and given the step it appears at and the step it leaves at; **One a step** brings them in in the legend's order. Then choose what to make of it:

- **Keep the figure as it is**: the figure stays exactly as matplotlib drew it. It's cut, in the order matplotlib drew it, into images stacked in one group: an SVG into SVG images, a PDF into PNG images. Each layer is hidden until its step, and again from the step it leaves at, with an ordinary state and state steps. Where matplotlib drew one layer partly over another (a line between a series' error bars and its markers, say) or the legend over the data, that layer's images keep their places in the stack, so with every layer showing the slide matches the figure. Each layer's legend entry comes and goes with it, and the legend's frame shows from the step its first entry appears until its last one leaves. A layer left out is taken out of the figure, legend entry and all (the frame keeps its size). **Transparent background** leaves out the white behind the figure and behind its axes, as `savefig(transparent=True)` does, and inside the legend's box, so the slide shows through (the box keeps its outline). **Axes and text: Dark** makes the figure for a dark slide: black text, spines and ticks turn white, and every other gray turns over too (a white background black, the legend's light gray outline dark gray), while the layers keep their colors. Click a layer's color to draw it in another: its line or markers, error bars and legend entry change, its label doesn't, and ↺ puts its own color back. (Only the layer's main color changes: edges or error bars matplotlib drew in a color of their own keep it.) A legend entry for the whole figure takes the new color once every layer it names has it. Under **Titles and labels**, change the words of a panel's title, its axis labels or the figure's title (`fig.suptitle`): they're drawn again the way matplotlib draws text, in its own DejaVu fonts, at the same size and angle, and centered (or lined up at one end) where the old words were. Math in a label (`$…$`) is drawn as plain text once changed, so type symbols such as μ directly. The preview shows the figure as it will look. The file is saved with the images: to rename the layers, change their steps or colors, put one back, change the titles and labels, or change the background or the slide it's for, right-click the figure and choose **Edit figure layers…**.
- **Make a graph of its data** (a PDF or an SVG): the layers' data goes into a dataset ("*figure* data") linked to the deck, plotted by a Parallax graph in the figure's colors (or the ones you chose), which can be pointed at, restyled and changed like any graph. Markers, bars and error bars come in exactly; lines come through the points the file draws them with (matplotlib leaves out points that don't change the picture; save with `plt.rcParams['path.simplify'] = False` to keep them all).

To annotate a figure kept as it is, use **Annotations** in the same editor: **+ Arrow** and click a point for words with an arrow to it, **+ Ring** to circle a point, or **+ Box** and drag over a stretch of the data. A click snaps to the nearest data point, and an arrow's words start as its value. Type the words, choose the steps they come and go at (after the layers, to begin with), and drag them over the figure to move them. Each annotation is pinned to its place in the data, in its panel, log axes too. On the slide it's ordinary text, arrows and shapes in the figure's group, so it can be restyled like any other; opened again, the editor keeps those looks and where the words were moved, redrawing an arrow to point from them.

A figure of several panels (`plt.subplots`, an inset) kept as it is lists each panel with its layers under it. A panel comes and goes as a whole (its axes, labels and title), and its layers show only while it does; **One a step** brings in the first panel with the slide, then its layers, then the next panel and its layers. Panels are named from their titles, or by where they are (top left, inset). Layers are named from their panel's legend, or else from a legend for the whole figure (`fig.legend`), whose entries come and go too: each from the step the first layer it names appears (in any panel) until the last one leaves, its frame while any entry shows. The figure's own title stays as drawn.

A graph of its data is made of one set of axes, with numbered ticks. Of a figure with several panels, choose which under **Make a graph of**: any panel whose numbers can be read (shared axes leave some panels without), starting with the largest; the dataset is named after the figure and the panel. A PNG or JPEG has no data to read. Filled areas such as `fill_between`, and pictures such as `imshow`'s, are left out, and the dialog says so.

## Styling

- **Color**: click the dot beside a line.
- **Line**: solid, dashed or dotted, and its thickness (in the line's options). A strict inequality (`<`, `>`) always has a dashed edge.
- **Fill** (for a shaded region, in its options): solid, or hatched, diagonal lines in the line's color over a lighter tint. A hatched tail or region still stands apart from a solid one when the slide is printed in gray.
- **Points**: a label, or their coordinates.
- **Colors for a light or dark slide**: sets the grid, axes and numbers to suit the slide.
- **Background**: see-through by default, so the slide shows behind the graph.

## The view

Set the range of **x** under the preview, or drag the preview to move around and scroll to zoom. What the preview shows is what the slide starts with. With **Equal scales**, one unit is the same length on both axes and the height follows the width. **Reset** goes back to −10 ≤ x ≤ 10. **Fit to data** shows every row of the graph's data lines.

Under **Scales**, each axis can be **Linear** or **Log**. A log axis spaces powers of ten evenly, so it shows only positive values, and its numbers fall on 1, 10, 100 and so on (with 2 to 9 between as you zoom in). Curves follow the scale: `y = x^2` is a straight line on two log axes.

You can also turn the grid, axes, numbers and sliders on or off, and label the axes.

## Presenting

- Drag to move around, scroll or pinch to zoom, and double-click to zoom in.
- Hover over a curve to read its value, or over a data point to read its row.
- The ⟲ button goes back to the starting view.

Turn on **Lock panning and zooming** to keep the view fixed. Sliders and draggable points still work.

In a PDF, graphs are drawn finished: every step shown, sliders at their saved values.
