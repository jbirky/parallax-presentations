---
source: f638497da314
---

# 甘特图

用几行文本就能画出进度计划：任务以条形显示在时间轴上，按分区分组，支持里程碑、从每个任务指向依赖它的任务的箭头、进度，以及一条表示今天的线。它采用 [Mermaid](https://mermaid.js.org/syntax/gantt.html) 的 gantt 语法，所以 README 或笔记中的图表可以直接粘贴使用。演示时，图表可以逐个任务或逐个分区地展开。

## 创建甘特图

1. 在工具栏中打开 **统计图**，点击 **Gantt chart**。
2. 编辑器打开后会显示一年的观测计划示例：一份申请、两次观测、数据分析和一篇论文。可以编辑左侧的文本，也可以从 **Start from…** 中选择其他图表：按月计算的三年期基金项目、博士学习时间线、软件发布、航天任务的各个阶段，或按周排列的学期安排。
3. 点击 **插入**。

图表会随输入实时重绘。如果某一行无法识别，文本下方的框会指出是哪一行以及原因。

之后要修改，双击图表，或选中图表后在右侧面板中点击 **Edit Gantt Chart…**。

## 编写任务

每行一个任务：先写名称，再写冒号，然后写时间：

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

冒号后依次为：

- **标签**（可选）：`done`（颜色较浅）、`active`（带轮廓）、`crit`（红色，用于关键路径）、`milestone`（菱形）。
- **ID**，如果其他任务需要引用这个任务。
- **开始时间**：日期、`after id`（在该任务结束时开始；给出多个 ID 则等待其中最后结束的那个），或者留空，表示在上一个任务结束时开始。
- **结束时间**：日期、时长（`3d`、`2w`、`4mo`、`1y`），或 `until id`（在该任务开始时结束）。
- **进度**（可选）：在末尾写 `40%`，条形就会填充相应比例。

| 写法 | 效果 |
|---|---|
| `Task : 2027-01-04, 3w` | 1 月 4 日开始，持续三周 |
| `Task : a1, 2027-01-04, 2027-02-01` | 名为 a1，从 1 月 4 日到 2 月 1 日 |
| `Task : after a1, 2w` | 从 a1 结束时开始，持续两周，并有一条从 a1 指来的箭头 |
| `Task : 2w` | 从上一个任务结束时开始，持续两周 |
| `Launch : milestone, after a1, 0d` | 在 a1 结束处显示一个菱形 |

与 Mermaid 一样，以日期表示的结束时间是任务结束*后*的第一天：`2027-01-04, 2027-01-06` 表示两天。单独一行写 `inclusiveEndDates`，即可把最后一天也计算在内。

任务名称中可以包含冒号（`Phase A: concept :a, 2024-01-01, 18mo`）；行中最后一个冒号之后才是时间部分。

### 其他行

- `title Text` 在图表上方添加标题。
- `section Name` 开始一个分区。每个分区有各自的颜色和一个标题行。
- `dateFormat` 指定日期的写法：`YYYY-MM-DD`（默认）、`DD/MM/YYYY`、`MM/DD/YYYY`、`YYYY-MM` 等。`2027-01-04` 始终可以识别。
- `today 2027-03-15` 绘制一条标有 Today 的虚线；`marker 2027-06-01 Proposal due` 绘制一条带自定义标签的虚线。最多 12 条。
- Mermaid 的 `gantt` 行、`axisFormat`、`excludes` 等会被忽略，因此粘贴进来的图表仍能正常使用。

### 不用日期，按月、季度和年计算

基金申请和课程计划通常按月或周计算，而不是按日期。写上 `dateFormat number`，然后为每个任务给出开始位置和长度，单位从 0 开始计数：

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` 为坐标轴添加单位标签，`group 12 Year` 在上方添加一行，将月份划分为 Year 1、Year 2 等。坐标轴上的单位从 1 开始编号，因此 `0, 9` 的任务占据第 1 到第 9 个月。

## 外观

- **颜色**：适用于深色或浅色幻灯片。新图表会自动匹配所在的幻灯片。
- **任务名称**：显示在左侧的一列中，或显示在条形上（放得下时显示在条形内，否则紧跟其后），后者能为时间轴留出更多空间。
- **箭头**：从每个任务指向在它之后（`after`）开始的任务。取消勾选即可隐藏。

坐标轴会根据图表跨越的时长自动选择刻度：月份下显示日、月份下显示周、年份下显示月、年份下显示季度，或者只显示年。

## 逐步展示

在编辑器的 **Steps** 中选择 **By task** 或 **By section**。之后每次点击，都会按书写顺序从起点展开下一个任务（或下一个分区）的条形。箭头会随它所连接的两个任务中较晚的那个一起出现。标记线从一开始就显示。**Fade the earlier steps** 会将已显示的内容调暗。

点击 **Preview build**，可以像演示时一样逐步查看（→ 和 ←）。右侧面板中的 **First step at slide step** 用于设置这些步骤在幻灯片其他动画中的位置。

画布上始终显示所有任务。在 PDF 中，每个步骤各占一页。

## 导出

- 右侧面板或编辑器中的 **Copy Mermaid** 会将图表复制为 Mermaid 代码块，可用于 GitHub、GitLab 或 Obsidian。Mermaid 不支持的内容会被省略：标记线、进度、`units` 和 `group`。使用纯单位（`dateFormat number`）的图表无法在 Mermaid 中绘制。
- 编辑器中的 **SVG** 会将图形复制为 SVG 文件的文本。
- **PowerPoint (.pptx)** 导出会将图表以图片形式放在其所在的幻灯片上。
