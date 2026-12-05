---
source: 03e02a2c45c3
---

# 从 LaTeX Beamer 生成幻灯片

把 Beamer 报告导入 Parallax，或用 Beamer 编写 frame 并得到幻灯片。每个 frame 都会变成可以像其他幻灯片一样编辑的幻灯片：带数学公式的文本框、列表、图片、表格、代码和 TikZ，`\pause` 则变成逐次点击呈现的步骤。

## 向演示文稿添加幻灯片

1. 选择 **File › Import › LaTeX Beamer…**。
2. 在左侧输入或粘贴 Beamer 源码：可以是完整文档，也可以只是几个 frame。幻灯片会随着你的输入出现在右侧。**Start from an example** 会填入一段简短的示例报告供你试用。
3. 点击某个 frame 可以将其排除，或点击 **Select none**，再挑选你需要的。
4. 点击 **Add slides**。它们会插入到你当前所在的幻灯片之后。

## 新建演示文稿

在仪表板上点击 **From Beamer**。打开的是同一个窗口；**Create presentation** 会创建一份演示文稿，名称取自报告的 `\title`，尺寸比例取自其 `aspectratio`（可在 **Size** 下修改）。

## 整个项目

把主 `.tex` 文件拖到窗口上，或拖入 Overleaf 下载的项目 `.zip`（**Menu → Download → Source**），或点击 **Choose files**。随之一并导入的有：

- `\includegraphics` 引用的图片，查找方式与 LaTeX 相同，也会在 `\graphicspath` 指定的文件夹中查找。PDF 图片会以图像形式绘制。它们会在你添加幻灯片时上传。
- `\input` 和 `\include` 引入的文件。
- `.bib` 文件。幻灯片中引用的文献会加入参考文献列表，参考文献页也会自动生成。演示文稿中已有的文献会按原样引用。

之后你还可以继续拖入文件，例如第一次拖入时缺少的图片。

## 可以导入的内容

| Beamer | 在 Parallax 中 |
|---|---|
| Frame、`\frametitle`、`\framesubtitle` | 一张幻灯片，其标题位于提纲可读取的文本框中 |
| `\titlepage` | 由 `\title`、`\subtitle`、`\author`、`\institute` 和 `\date` 生成的标题幻灯片 |
| `itemize`、`enumerate`、`description` | 列表，保持原有嵌套 |
| `$…$`、`\[…\]`、`equation`、`align`、`gather` | 文本中的数学公式，由 KaTeX 绘制 |
| `\newcommand`、`\DeclareMathOperator`、`\def`、`\newenvironment` | 在使用处展开 |
| `block`、`alertblock`、`exampleblock`、`theorem` 等 | 带标题的着色框 |
| `columns`、并排的 `minipage` | 并排排列，保持原有宽度 |
| `figure`、`\includegraphics`、`\caption` | 图片，按源码要求的尺寸显示 |
| `tabular` | 表格；含数学公式的表格保留为 LaTeX |
| `tikzpicture` | LaTeX 元素，由 TikZJax 绘制，并使用导言区的 `\usetikzlibrary` |
| `verbatim`、`lstlisting`、`minted` | 代码，保留其语言 |
| `\cite` 及同类命令 | 引用 |
| `\footnote` | 幻灯片底部的小字 |
| `\note` | 演讲者备注 |
| `\section`、`\subsection` | 章节，以及每个 `\AtBeginSection` frame 生成的幻灯片 |
| `\textbf`、`\emph`、`\alert`、`\textcolor`、`\href`、字号 | 在文本中保持不变 |

文字保持其在 frame 上的大小；内容过多的 frame 会被缩小，直到放得下。

## 步骤

在 **Steps** 下选择 `\pause` 和 `<2->` 这类覆盖层规格如何导入：

- **Build up each slide**：各部分以片段（fragment）形式逐步出现。如果 frame 中的某些部分还会消失（`\only`、`\alt`、`<1-2>`），则会像 Beamer 生成页面那样，改为每一步一张幻灯片。
- **A slide per step**：每个带步骤的 frame 都变成每一步一张幻灯片。
- **Final step only**：每个 frame 都按其最后一步的样子显示。

## 外观

**Light** 是 Beamer 的风格：白色幻灯片，标题和项目符号使用 Beamer 的蓝色，或使用源码中 `\setbeamercolor{structure}` 指定的颜色。**Dark** 适合 Parallax 的深色幻灯片。向演示文稿添加幻灯片时，会默认选择与当前幻灯片相配的那一种。

## 无法导入的内容

窗口无法导入的内容都会列在幻灯片上方，并注明所在的 frame。

- Beamer 的主题：其页眉、页脚和导航。只有其颜色会被导入。
- `\ref` 和 `\eqref`，会显示为“?”。
- EPS 图片：请先转换为 PDF 或 PNG。
- Parallax 不认识的宏包中的命令会保留其文字，并在列表中注明。
- 不在已导入文件中的图片会显示为带有文件名的方框。把它们拖进来即可补上。
