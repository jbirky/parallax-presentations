# Version history

**History** (beside Share) keeps versions of a presentation to go back to, and shows what changed between one and now.

## Saving and restoring versions

1. Choose **History**.
2. Type a name for the version if you like (it's optional), and click **Save**.
3. To go back to a version, click **Restore** next to it.

Restoring keeps the presentation as it was just before, as a version named **Before restoring**, so a restore can be undone too.

## Checkpoints

You don't have to save versions to go back. As you edit, Parallax keeps **checkpoints**: the presentation as it was before your changes, at most one every 10 minutes while it's changing. Changes made by co-editors, AI agents and the desktop app count too. Each presentation keeps its latest 30 checkpoints, and they don't count toward the versions you can save. Drawing on slides while presenting doesn't make one.

To go back to how the presentation was earlier, open **History**, find the checkpoint from around that time, and click **Compare** to check it or **Restore** to go back to it.

A version is also saved before an AI agent's first change in a while, so its changes can be undone from here too (see [AI collaborators](./ai-collaborators.md)).

## Comparing versions

Compare any two versions to see exactly what changed: which slides were added or removed, and which elements moved, resized, or had content updated.

## Opening the comparison

There are two ways to compare versions:

### From snapshots

1. Open your presentation in the editor.
2. Choose **History**.
3. Next to each saved snapshot, click **Compare**.
4. The diff viewer opens, comparing that snapshot against your current presentation state.

### From git history

1. Click **Sync** at the top right of the editor and choose **Git History…**.
2. Next to each commit, click **Compare**.
3. The diff viewer opens, comparing the presentation at that commit against your current version.

::: tip
Save a snapshot before making large changes so you always have a comparison point. Snapshots are free and instant.
:::

## Reading the diff viewer

The diff viewer is a split-pane modal:

### Slide list (left panel)

Each slide in your presentation appears with a color-coded status dot:

| Color | Meaning |
|-------|---------|
| Green | Slide was added (new in current version) |
| Red | Slide was removed (existed in old version only) |
| Amber | Slide was modified (elements or properties changed) |
| Gray | Slide is unchanged |

The header shows a summary: total added, removed, and modified slides.

Click any slide in the list to see its details in the right panel.

### Detail panel (right)

For **modified slides**, the panel shows two sections:

**Slide properties** — changes to the slide itself (background color, speaker notes, transition, section label).

**Element changes** — a list of every element that was added, removed, or modified. Each entry shows:

- An icon indicating the type of change (move, resize, content edit, style change)
- The element type (text, image, shape, etc.)
- A status badge

Click any element change row to expand it and see the specific property diffs, for example:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Change categories

The diff classifies element changes into these categories:

| Status | Meaning | Example |
|--------|---------|---------|
| **added** | Element exists in current but not in old version | Added a new image |
| **removed** | Element existed in old version but was deleted | Removed a text box |
| **moved** | Position (x, y) changed | Dragged an element to a new spot |
| **resized** | Dimensions (width, height) changed | Stretched an image wider |
| **content-changed** | The element's content was edited | Changed text, swapped image src |
| **style-changed** | Visual properties changed | Opacity, fill color, border radius |

If an element was both moved and resized, it shows as "moved" (the most significant spatial change). Content changes take priority over style changes.

## How matching works

The diff matches slides and elements by their internal IDs, not by position or content. This means:

- **Reordering slides** does not count as a change — the diff recognizes that slide 3 moved to position 1.
- **Reordering elements** (bring to front / send to back) changes `zIndex`, which shows as a style change.
- **Duplicating a slide** creates a new slide with new IDs, so it appears as "added" (not "modified copy of").

::: tip
Small floating-point differences in position (less than 0.5px) are ignored to avoid noise from rounding during drag operations.
:::

## Tips

- **Quick check after large edits**: save a snapshot, make your changes, then compare to review everything before presenting.
- **Review a teammate's changes**: if someone pushes to your shared GitHub repo, pull the git history and compare their commit against your local version.
- **Find regressions**: if a presentation looks different after restoring from a backup, compare to see which elements shifted.
