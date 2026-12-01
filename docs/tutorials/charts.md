# Bar and pie charts

Chart a few numbers without leaving the slide: type a small table, or paste the cells from a spreadsheet, and Parallax draws it as bars or as a pie. While you present, the chart can build up a category, a slice or a series at a time.

For numbers along an x axis (measurements, a dataset's rows, a function), use a [graph](./graphs.md) instead.

## Bar charts

1. Open **Charts** in the toolbar and click **Bar chart**.
2. The editor opens with an example: telescope hours by instrument over four semesters. Edit the table on the left, or pick another from **Start from…**: grouped columns from a survey, or one series as columns.
3. Click **Insert**.

The chart redraws as you type. If the table can't be read, the box under it says why. To change it later, double-click the chart or select it and click **Edit Bar Chart…** in the right panel.

### The table

The first row is the header: a name for the categories, then a name for each series. Each row after it is a category: its name, then its values.

```
title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees, Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
"Pro, yearly", 0.08, 0.02, 0.31, of $8 · 95% margin
Team seat, 0.08, 0.03, 0.53, of $12 · 95% margin
```

- Separate the cells with commas, or with tabs (cells copied from a spreadsheet come with tabs). Put quotes around a name that has a comma in it.
- Numbers can be written as you'd write them: `$1,200`, `45%`, `−3`. An empty cell is 0.
- A column called **Note**, or any column of words, is a line of text under each category's total, in the accent color.

Lines above the header set the rest:

| Line | What it does |
| --- | --- |
| `title Text` | A title above the chart. |
| `format $0.00` | How the numbers show: what comes before the number, how many decimals, what comes after (`0%`, `0.0 kg`, `$#,##0` with thousands separated). Without it, values show as many decimals as the table has, up to two. |
| `colors #2B5CFF, #EE2B2B` | The series' colors, in order. The rest come from the chart's palette. |
| `max 1` | Where the value axis ends, at least, so several charts can share a scale. |

### Its look

In the right panel:

- **Colors**: for a dark slide or a light one.
- **Bars**: **Across** (a row each, names at the left, like the example above) or **Up** (columns). With several series, **Stacked** puts them end to end, and **Side by side** gives each its own bar.
- **Totals at the ends, with the notes**: each stack's total and its note (side by side: each bar's value).
- **A key to the series**, at the top.

Negative values go the other way from zero.

## Pie charts

1. Open **Charts** in the toolbar and click **Pie chart**.
2. The editor opens with a grant's budget. Edit the table, or pick **Donut, with a total** from **Start from…**.
3. Click **Insert**.

The table is the same as a bar chart's, one row a slice:

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

A pie draws the first column of numbers; values of zero or less are left out. The slices start at the top and go clockwise, in the table's order.

In the right panel, **Slices** shows each slice's percent or value inside it (when the slice is wide enough), or nothing. **A donut** cuts out the middle and writes the total there. **A key** lists the slices beside the pie, with each one's value and share.

## Steps

Under **Steps**, choose how the chart builds while you present:

- **By category** (a bar chart): each category's bars grow in at a click, with its total.
- **By series** (a bar chart with several series): each series' bars grow in at a click, and its entry in the key with them. The totals come in with the last one.
- **By slice** (a pie chart): each slice opens out at a click, with its line in the key.

**Fade the earlier steps** dims what came before. **Preview build** at the top steps through it as the presented slide will. Select the chart to set the slide step its first step comes at, in the right panel.

## Copying

**Copy** in the editor gives the table as CSV, for a spreadsheet, or the chart as an SVG picture. In a PDF or a PowerPoint file the chart is a picture, as at each page's step.
