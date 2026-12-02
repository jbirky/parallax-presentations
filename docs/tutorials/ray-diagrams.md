# Ray diagrams

Put lenses, mirrors, prisms and glass on an optical axis, shine an object, a beam or a laser at them, and every ray is traced: through ideal lenses and mirrors the way textbooks draw them, or through real glass with Snell's law, total internal reflection and dispersion. The diagram finds the image, works the lens or mirror equation with your numbers, and can draw itself in ray by ray while you present.

## Making one

1. Open **Diagrams** in the toolbar and click **Ray diagram**.
2. The editor opens with a camera: an object beyond 2F, a converging lens and the three textbook rays. Change it, or pick another diagram from **Start from…**: a magnifying glass, a diverging lens, concave and convex mirrors, Snell's law and total internal reflection, a prism splitting white light, a Keplerian telescope, spherical aberration, a Cassegrain telescope, or apparent depth in water.
3. Click **Insert**.

To change it later, double-click the diagram or select it and click **Edit Ray Diagram…** in the right panel.

## Parts and light

Click a part or a kind of light on the left to add it where it's likely wanted: a lens 15 cm past the last one, an object 25 cm before the first.

| Part | What it does |
|---|---|
| Converging and diverging lens | An ideal thin lens, with its focal length |
| Concave and convex mirror | A spherical mirror, ideal or (**Exact sphere**) as a real one, with an optional hole in the middle |
| Plane mirror | Reflects from its hatched side, at any angle |
| Glass block, prism, semicircle | Refract exactly, with total internal reflection |
| Glass lens | Two spherical surfaces and a thickness; the panel gives its focal length from the lensmaker's equation |
| Water surface | A boundary with a material beyond it |
| Aperture stop, screen | Block light outside the opening, or all of it |

Materials are water, acrylic, crown glass, flint glass and diamond, or any index. Each index changes with wavelength, which is what makes a prism spread white light.

Light comes from an **object** (an arrow whose tip sends the textbook rays and as many others as you like), a **point source**, a **parallel beam** (a star, or sunlight; it can be white light) or a **laser** (red, green or violet).

Lengths are centimeters, with the optical axis along y = 0.

## Moving things

- Drag a part to move it. Lenses, mirrors, stops and screens slide along the axis; hold Shift to lift them off it.
- A selected lens or mirror shows its focal point as a dot: drag it to change the focal length, and past the lens or mirror to switch between converging and diverging. A mirror's center of curvature works the same way.
- Glass, plane mirrors and prisms have a handle that turns them, and a beam or laser has a dot that aims it.
- An object slides along the axis, and its tip changes its height.
- Everything snaps to 0.5 cm and 5°. Hold Alt to place freely, Shift to turn freely.

The right panel's **What it does** tab says what the light does, and changes as you drag:

- For an object: where the image is (16.7 cm past the lens · real · inverted · ×0.667, smaller), and the lens or mirror equation worked through with the numbers. Through several lenses or mirrors, a table of what each does and the total magnification.
- For a laser: Snell's law with its numbers at each surface, and total internal reflection when it happens.
- For a beam: how far a prism turns red and violet, the angular magnification of a telescope, or the spread of a spherical mirror's focus.

Below it are the selected part's settings. Its **textbook rays** (parallel to the axis, through the center, through the focal point, and for a mirror through C or to the vertex) can each be turned on or off and given a step.

## The diagram

On the **Diagram** tab:

- **Colors**, for a dark slide or a light one.
- **Sign convention**: real is positive (1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>), as in most introductory courses, or Cartesian (1/v − 1/u = 1/f). Only how the readout writes the equation changes.
- **Surroundings**: air or water.
- What rays show: arrows, dashed lines back to virtual images, textbook rays reaching a lens past its edge (drawn dashed out to where they meet it), normals and the angles θ₁ and θ₂ where light bends, and weak reflections at glass.
- The **image**: whether it's drawn, its label and its step.

## Building it up

Give each textbook ray a step, a beam or laser a step, and the image a step. When the slide is presented, each ray draws in from its source through every surface it meets, then its arrows and dashed lines fade in, then the image appears. On the **Steps** tab, give any step a caption, with `$…$` for math (`A ray through $F$ leaves parallel.`), and choose **Dim earlier steps** to fade the rays already explained.

Click **Preview build** to step through it as the presented slide will (→ and ←). **First step at slide step**, in the right panel, places the steps among the slide's other animations. In a PDF, each step gets its own page.

## Copying it out

- **TikZ**, on the editor's TikZ tab or **Copy TikZ** in the right panel, is plain TikZ in centimeters (with `arrows.meta` and `decorations.markings`), each ray a path you can adjust by hand. **Beamer steps** wraps each step in `\only<…>`.
- **SVG** copies the drawing as an SVG file's text.
- **PowerPoint (.pptx)** export puts the diagram on its slide as an image.

## What it leaves out

Ray diagrams are geometric optics in two dimensions: no diffraction, interference or polarization. Ideal lenses and mirrors image perfectly unless a mirror is made exact or the lens is a glass lens. Through glass, the image is the paraxial one, where rays close to the axis meet, and the readout says so.
