# Image comparison and deep zoom

An image viewer shows a picture you can zoom far into while presenting, or two pictures to compare: a painting and its X-ray, scans from before and after treatment, a street then and now. You can save views, such as a signature or a lesion, and each click of the slide flies to the next one with its caption.

## Making one

1. Open **Insert** in the toolbar and, under **Media**, choose **Image viewer**, then **Deep zoom** or **Compare two images**.
2. Upload a picture, or paste its address and click **Use**. Use the largest copy you have: zooming in shows its own pixels.
3. To compare, add a second picture under it.
4. Give each picture alt text, and a label if you want one on it, such as *Before* and *After*.
5. Click **Insert**.

Double-click the viewer on the slide to edit it again. The canvas shows the view it starts at.

## Comparing two pictures

| Compare | What it does |
|---|---|
| **Slider** | Both pictures in the same place, with a divider to drag between them, left and right or top and bottom |
| **Fade** | The second picture fades in over the first, with a slider under them |
| **Side by side** | Next to each other or one above the other, zoomed and moved together |

The second picture is drawn in the first one's frame. If they don't match, open **Line the second up with the first** and change how far right and down it is, and its size.

## Views at steps

1. Scroll to zoom and drag to move until the picture shows what you want. For a comparison, also set the divider or the fade.
2. Click **Add this view** and write a caption if you want one.
3. Add the next view. Reorder them with the arrows, or use the target button to set one to what you see now.
4. **Preview steps** plays them as your slide will.

**Use this view** under **Starts at** sets what shows when the slide opens. The views count with the slide's other steps from **First at slide step**.

## Presenting

- Scroll or pinch to zoom, drag to move, and double-click to zoom in. The buttons zoom too, and the last one shows the whole picture again.
- While zoomed in, a small map shows where you are.
- The next step flies on from wherever you've moved to. Coming back to the slide puts the viewer at its step's view.
- The keyboard still changes slides.
- On a [scrolling slide](/tutorials/scrolling-slides), the wheel scrolls the slide. Hold `Ctrl` to zoom, or use the buttons.

A PDF has a page for each view. PowerPoint gets the whole picture, or both next to each other.

## Museum and library pictures (IIIF)

Many museums and libraries publish very large pictures through [IIIF](https://iiif.io). Paste a picture's IIIF address, ending in `info.json` or like `…/full/max/0/default.jpg`, and only the parts you zoom into are loaded, as sharp as the museum has them.

These come from the museum while you present, so they need an internet connection. The smaller copy under them isn't kept with your presentation either. To present offline, download the picture and upload it. Check the picture's license, and credit it on the slide.

## Limits

- An uploaded picture is loaded whole, so one over about 100 megapixels may be slow or fail on some devices.
- Whole-slide microscopy files (SVS, NDPI) and medical scans (DICOM) need exporting to JPEG or PNG first. Remove anything that identifies a patient, including text burned into the picture.
- The viewer is for teaching and talks, not for diagnosis.
