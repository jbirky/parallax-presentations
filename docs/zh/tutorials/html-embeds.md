---
source: 3eb440adbca5
---

# HTML 嵌入和 p5.js

直接在幻灯片上嵌入自定义的交互内容，如 D3 可视化、canvas 动画、任意 HTML 或 p5.js 草图。

## HTML / D3 嵌入

1. 在工具栏中打开**插入**，在**嵌入**下点击 **D3**（或点击 **HTML** 新建空白页面）。
2. 代码编辑器随即打开，其中已有一个 D3 散点图示例。
3. 编写任意有效的 HTML，内容会在沙盒化的 iframe 中渲染。
4. 点击**应用**即可插入。该元素会在幻灯片上实时预览。

嵌入的 HTML 完全自包含，在演示模式、导出的文件和共享链接中都能正常运行。外部脚本（D3、Three.js 等）可以通过 CDN 加载。

### 示例效果

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### 可编辑的内容

嵌入可以把其中的文字和数字放在一个 JSON 块里，而不是写在脚本中。Parallax 会把这个块显示为表单，这样任何人都无需阅读代码就能修改文字。“设计评审”模板中的嵌入就是这样做的。

```html
<script type="application/json" data-parallax-content>
{
  "caption": "Parts list",
  "parts": [
    { "item": 1, "description": "Payload fairing" },
    { "item": 2, "description": "Upper stage" }
  ]
}
</script>
<table id="parts"><caption></caption><tbody></tbody></table>
<script>
  const content = JSON.parse(document.querySelector('[data-parallax-content]').textContent)
  document.querySelector('#parts caption').textContent = content.caption
  for (const p of content.parts) {
    const row = document.querySelector('#parts tbody').insertRow()
    row.insertCell().textContent = p.item
    row.insertCell().textContent = p.description
  }
</script>
```

双击带有内容块的嵌入，或在右侧面板中点击**编辑内容…**，即可打开表单，旁边会显示嵌入的预览。**代码**选项卡中仍然是完整的页面。表单的显示方式如下：

- 每个词语或句子显示为文本框，每个数字显示为数字框，每个 true 或 false 显示为复选框；
- 由词语或数字组成的列表显示为每行一项；
- 由记录组成的列表（如上面的 `parts`）显示为表格：每个字段一列，并带有添加、移动和删除行的按钮；
- 一组字段 `{ … }` 显示为缩进排列的各个字段。

有两个可选的键可以调整表单。以 `$` 开头的键不会显示为字段：

- `"$labels": { "dv": "Δv (km/s)" }` 为字段命名。如果没有标签，`altitudeKm` 会显示为“Altitude km”。
- `"$choices": { "status": ["Open", "In work", "Closed"] }` 会把该字段在所有出现的位置都变成菜单。

请用 `textContent` 而不是 `innerHTML` 设置文字，这样在表单中输入的 `<` 会按原样显示。

### 逐次点击构建

嵌入可以随着你在幻灯片中逐次点击而逐步呈现，就像 Parallax 自带的示意图一样。在右侧面板中，把**步数**设置为所需的点击次数；如果幻灯片上有其他内容先出现，再设置**首步对应幻灯片步骤**。嵌入的脚本通过 `parallax` 接收点击：

```html
<script>
  parallax.onStep((step, from) => {
    // 0 before the first click, up to the number of steps
    document.querySelector('#tangent').style.opacity = step >= 1 ? 1 : 0
  })
  parallax.onShow(() => startMoving())   // its slide came up
  parallax.onHide(() => stopMoving())    // its slide was left
</script>
```

- 无论前一步是哪一步，都要完整绘制每一步的样子：后退回到某张幻灯片时，会直接跳到它的最后一步。
- 演示文稿打开时会加载所有幻灯片的嵌入，所以请在 `onShow` 中启动动画，而不是在页面加载时启动。
- 在编辑器中，嵌入显示为最后一步的状态。
- `parallax.step`、`parallax.steps` 和 `parallax.shown` 表示当前所处的位置。

## p5.js 草图

1. 在工具栏中打开**插入**，在**嵌入**下点击 **p5.js**。
2. 代码编辑器随即打开，已预先加载 p5.js 库。
3. 使用 `setup()` 和 `draw()` 编写 p5.js 草图。
4. 点击**应用**。草图会在幻灯片上实时渲染。

### 示例效果

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## 提示

- HTML 嵌入会获得 `EMBED_WIDTH` 和 `EMBED_HEIGHT` 两个 JavaScript 全局变量，可用它们自适应地设置 canvas 的大小。
- 点击右侧面板中的**预览幻灯片**按钮，即可在演示模式下测试嵌入，无需浏览整个演示文稿。
- 嵌入在演示模式下支持鼠标交互，悬停效果、点击处理和滚动在 iframe 内都能正常使用。
- 嵌入显示为空白，通常说明其脚本出错。浏览器控制台会显示原因；AI 智能体的 `render_slide` 会列出错误及其所在行，以及未能加载的库。
- HTML 嵌入和 p5 草图可以通过 `parallax.datasets.query("name")` 读取演示文稿中的数据集，在编辑器中和演示时均可使用。请参阅[实时数据集](./live-datasets.md#datasets-in-html-p5-and-plugin-elements)。
