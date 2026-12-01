# Gantt charts

Draw a schedule from a few lines of text: tasks as bars on a time axis, grouped in sections, with milestones, arrows from each task to the ones that wait for it, progress, and a line for today. It's written in [Mermaid](https://mermaid.js.org/syntax/gantt.html)'s gantt syntax, so a chart from a README or your notes pastes in as it is. While you present, the chart can grow a task or a section at a time.

## Making one

1. Open **Diagrams** in the toolbar and click **Gantt chart**.
2. The editor opens with a year of observing: a proposal, two observing runs, the analysis and a paper. Edit the text on the left, or pick another chart from **Start from…**: a three-year grant counted in months, a PhD timeline, a software release, a space mission's phases, or a semester by week.
3. Click **Insert**.

The chart redraws as you type. If a line can't be read, the box under the text says which line and why.

To change it later, double-click the chart or select it and click **Edit Gantt Chart…** in the right panel.

## Writing tasks

One task a line, its name, a colon, then when it happens:

```
title Survey plan
dateFormat YYYY-MM-DD
section Observing
Commissioning   :done, comm, 2027-01-04, 6w
Survey          :crit, survey, after comm, 20w
section Analysis
Pipeline        :pipe, 2027-02-01, 12w
First results   :milestone, after survey pipe, 0d
today 2027-03-01
```

After the colon come, in order:

- **Tags**, if any: `done` (drawn paler), `active` (outlined), `crit` (red, for the critical path), `milestone` (a diamond).
- **An id**, if other tasks will refer to this one.
- **A start**: a date, `after id` (it starts when that task ends; give several ids to wait for the last of them), or nothing, to start when the task above it ends.
- **An end**: a date, a duration (`3d`, `2w`, `4mo`, `1y`), or `until id` (it ends when that task starts).
- **Progress**, if you like: `40%` at the end fills that much of the bar.

| You write | You get |
|---|---|
| `Task : 2027-01-04, 3w` | Starts on January 4, lasts three weeks |
| `Task : a1, 2027-01-04, 2027-02-01` | Named a1, from January 4 to February 1 |
| `Task : after a1, 2w` | Two weeks, from the end of a1, with an arrow from a1 |
| `Task : 2w` | Two weeks, from the end of the task above |
| `Launch : milestone, after a1, 0d` | A diamond where a1 ends |

As in Mermaid, an end that's a date is the first day *after* the task: `2027-01-04, 2027-01-06` is two days. Write `inclusiveEndDates` on a line of its own to count the last day too.

A task's name can have a colon in it (`Phase A: concept :a, 2024-01-01, 18mo`); the last colon on the line starts the timing.

### Other lines

- `title Text` puts a title above the chart.
- `section Name` starts a section. Each section gets a color and a header row.
- `dateFormat` says how dates are written: `YYYY-MM-DD` (the default), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM` and so on. `2027-01-04` is always understood.
- `today 2027-03-15` draws a dashed line labeled Today; `marker 2027-06-01 Proposal due` draws one with your label. Up to 12.
- Mermaid's `gantt` line, `axisFormat`, `excludes` and the like are skipped, so pasted charts still work.

### Months, quarters and years without dates

Grant proposals and course plans count in months or weeks, not dates. Write `dateFormat number` and give each task a start and a length in units counted from 0:

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` labels the axis, and `group 12 Year` adds a row above that bands the months into Year 1, Year 2, and so on. The axis numbers the units from 1, so a task at `0, 9` fills months 1 to 9.

## Looks

- **Colors**: for a dark slide or a light one. A new chart matches the slide it's on.
- **Task names**: in a column at the left, or on the bars (inside a bar when it fits, otherwise just after it), which leaves more room for time.
- **Arrows**: from each task to those that start `after` it. Untick to hide them.

The axis picks its own scale from how long the chart runs: days under months, weeks under months, months under years, quarters under years, or years.

## Revealing it step by step

In the editor's **Steps**, choose **By task** or **By section**. Each click then grows the next task's bar (or the next section's) from its start, in the order they're written. Arrows appear with the later of the two tasks they join. Markers show from the start. **Fade the earlier steps** dims what's already shown.

Click **Preview build** to step through it as the presented slide will (→ and ←). **First step at slide step**, in the right panel, places the steps among the slide's other animations.

The canvas always shows every task. In a PDF, each step gets its own page.

## Copying it out

- **Copy Mermaid**, in the right panel or the editor, copies the chart as a Mermaid block for GitHub, GitLab or Obsidian. It leaves out what Mermaid doesn't read: markers, progress, `units` and `group`. A chart in plain units (`dateFormat number`) won't draw in Mermaid.
- **SVG**, in the editor, copies the drawing as an SVG file's text.
- **PowerPoint (.pptx)** export puts the chart on its slide as an image.
