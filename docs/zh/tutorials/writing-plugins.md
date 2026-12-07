---
source: 59fa89d5418e
---

# 编写插件

插件是一个网页，用来绘制一种幻灯片元素。Parallax 会在沙盒框架中显示该网页，把元素的设置传给它，并保存它所做的更改。插件存放在公开的 GitHub 仓库中；Parallax 从某个标签导入一个版本，经管理员审核后，插件才会列入[插件库](https://parallax-presentations.com/plugins)。

可以从[插件模板](https://github.com/jbirky/parallax-plugin-template)开始：选择 **Use this template**，新仓库在首次推送时会以自己的名称为插件命名。模板包含一个可运行的示例、一个无依赖的构建流程、测试，以及 `npm run check`，后者会检查本页列出的各项规则。[Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) 是用同样方式制作的一个较大的插件。

## 仓库

在你发布的标签处，仓库包含：

```
parallax-plugin.json   the manifest
README.md              shown on the plugin's page in the gallery
dist/
  sandbox.html         the element's page
  icon.svg             optional: an .svg or .png
```

请将 `dist/` 中构建好的文件提交到仓库。Parallax 导入该标签处仓库中的内容，逐一核对每个文件与提交是否一致，不会在其中构建或运行任何东西。每个版本的 `dist/` 中最多 40 个文件，总大小不超过 2 MB，单个文件不超过 1 MB，且不能包含符号链接。

## 清单文件

```json
{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "description": "Kepler orbits you can drag, with the areas swept out in equal times.",
  "license": "MIT",
  "author": { "name": "Your Name", "url": "https://github.com/you" },
  "homepage": "https://github.com/you/parallax-orbits",
  "sandbox": "./sandbox.html",
  "icon": "./icon.svg",
  "categories": ["physics", "astronomy"],
  "keywords": ["Kepler", "orbits"],
  "permissions": [],
  "contributes": {
    "elementTypes": [
      {
        "type": "kepler-orbits",
        "label": "Kepler orbits",
        "defaultSize": { "width": 640, "height": 420 },
        "defaultData": { "eccentricity": 0.5 }
      }
    ]
  }
}
```

| 字段 | 规则 |
| --- | --- |
| `id` | 小写的反向 DNS 格式，如 `io.github.you.orbits`。演示文稿通过 id 查找插件，因此一旦你的仓库用过某个 id，就不能再更改，其他仓库也不能占用。以 `com.parallax.` 开头的 id 保留给 Parallax 使用。 |
| `version` | 语义化版本号，与标签一致：标签 `v1.2.0` 或 `1.2.0` 需要 `"version": "1.2.0"` |
| `name`、`description` | 必填，分别不超过 60 和 300 个字符 |
| `license` | 必填：SPDX 标识符，如 `MIT` |
| `sandbox` | 必填：插件页面，即 `dist/` 中的一个 `.html` 文件 |
| `icon` | 可选：`dist/` 中的一个 `.svg` 或 `.png` 文件，显示在插件库中 |
| `homepage`、`author` | 可选；链接必须使用 `https` |
| `categories` | 可选，最多 3 个，取值为：math、physics、chemistry、biology、astronomy、data、computer science、teaching、other |
| `keywords` | 可选，最多 10 个，每个不超过 30 个字符；插件库的搜索会用到它们 |
| `permissions` | 页面可以访问的主机，每项写作 `network:<host>`，如 `network:cdn.jsdelivr.net` 或 `network:*.example.org`。最多 20 项。 |
| `contributes.elementTypes` | 1 到 10 种元素类型。`type` 由小写字母、数字和连字符组成，不超过 40 个字符，且不能与其他插件已使用的类型重复。`label` 必填，不超过 60 个字符。`defaultSize` 的宽和高均为 20 到 4,000 像素。`defaultData` 不超过 64 KB，是新元素设置的初始值。 |

社区插件不能包含 `main`（即在编辑器内部运行的脚本），也不能包含需要它的扩展项（`toolbarItems`、`propertyPanels`、`exportHooks`、`dataProcessors`）。包含这些内容的导入会被拒绝，并注明违反的规则。

## 页面

`sandbox.html` 是一个自包含的页面。Parallax 会直接把它写入框架，因此指向 `dist/` 中其他文件的链接都无法访问。请将脚本、样式和数据放在页面中，或从 `permissions` 中列出的主机加载库。

框架的大小与元素相同，因此请根据 `window.innerWidth` 和 `window.innerHeight` 设置页面大小，并在 `resize` 时重新绘制。将页面背景保持透明，可以让幻灯片透出来；也可以为背景提供一个设置项。

在编辑器中，只有选中元素时，它才会响应点击和悬停。放映演示文稿时，它始终会响应。

## 与 Parallax 通信

Parallax 会在页面自身的脚本运行之前，把 `window.parallax` 放入页面。

| 调用 | 作用 |
| --- | --- |
| `parallax.data` | 元素的设置：一份副本，初始值为 `defaultData` |
| `parallax.onDataChanged(fn)` | 设置发生变化时，以设置为参数调用 `fn`：包括编辑器首次发送设置时、**撤销**之后，以及与你协作编辑的人更改设置时 |
| `parallax.updateData(patch)` | 将 `patch` 合并到设置中。在编辑器中，更改会被保存，并且可以撤销。在放映的演示文稿中，更改在本次演讲期间有效。 |
| `parallax.width`、`parallax.height`、`parallax.onResize(fn)` | 元素的大小 |
| `parallax.datasets` | 演示文稿的数据集：`list()`、`schema(name)`、`query(name, { columns, limit, offset })` 和 `load(name)`，详见[实时数据集](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) |
| `parallax.fetch(url, options)` | 用于访问 `permissions` 中所列主机的 `fetch` |
| `parallax.reportError(message)` | 将消息写入编辑器的控制台 |

在编辑器中，页面加载后要稍等片刻，编辑器才会发送设置，在此之前 `parallax.data` 为空。请根据它进行绘制，并在它每次变化时重新绘制：

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

放映的演示文稿只携带其元素所指定的数据集。元素设置中出现的数据集名称也算在内，因此请将用户选择的名称保存在元素的数据中，因为 `parallax.datasets.query` 需要用到它。

## 页面可以访问的内容

页面在拥有独立源的沙盒中运行。它不能读取 Cookie 或 Parallax 的其他部分，并且 `localStorage` 会抛出异常，因此需要保留的内容请存放在元素的设置中。

页面只能通过 `https` 从 `permissions` 中列出的主机加载和获取内容。内联脚本和样式、`data:` 和 `blob:` 地址都可以使用；其他所有内容都会被阻止，包括来自其他网站的图片和字体。未列出任何主机的插件可以离线使用，也可以在导出的演示文稿中使用。

## 试用

直接在浏览器中单独打开 `dist/sandbox.html`。此时没有 `window.parallax`，因此在它缺失时请使用你的默认值，Exoplanet plot 就是这样做的。尽可能把逻辑写成普通函数来测试；Exoplanet plot 的测试还会核对 `dist/` 与源代码是否一致，以及清单文件是否符合上述规则。

## 发布

1. 用版本号为提交打标签，如 `v1.0.0`，然后推送该标签。
2. 在编辑器中，打开**插件 › 浏览插件… › 发布**。粘贴仓库地址，选择**查找**，选好标签后选择**导入**。如果插件违反了某条规则，导入会被拒绝，并列出它违反的每一条规则。
3. 管理员会审核该版本。他们可以看到它的提交、可以访问的主机、文件、自上一个已批准版本以来的更改，以及插件使用默认设置运行的效果。**发布**下的**我的导入**会显示审核状态以及管理员留下的备注。

版本获得批准后，插件就会列入插件库和**浏览**中。

## 新版本

修改 `parallax-plugin.json` 中的版本号，然后构建、提交、打标签并推送标签。Parallax 每晚都会在已列出插件的仓库中查找新的版本标签，并将其导入以供审核；如果希望尽快审核，可以自己在**发布**下导入。

演示文稿会保留插入元素时所用的版本。当更新的版本获得批准后，编辑器会向打开使用该插件的演示文稿的用户提供新版本，因此请确保每个版本的设置都能被下一个版本读取：新增设置时要提供默认值，不要重命名旧设置。
