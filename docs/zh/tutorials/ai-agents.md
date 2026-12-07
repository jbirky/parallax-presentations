---
source: e8f725945a2a
---

# AI 智能体：Claude 和 MCP

AI 智能体可以在 Parallax 中构建演讲，你可以在旁边实时观看：它会和你一起规划演讲，添加带有示意图、公式和演讲者备注的幻灯片，并检查它改动过的每一张幻灯片。智能体运行在你自己的 AI 应用中，使用你自己的订阅；Parallax 通过 MCP 服务器为它提供读取和修改演示文稿的工具。AI 智能体是 Parallax 云端版的功能。

有四种连接方式：

| 你使用 | 连接方式 | 智能体的操作范围 |
|---------|--------------|--------------------|
| Claude：claude.ai、桌面应用、Cowork 或 Claude Code | Parallax 插件，登录即可 | 你的整个账户 |
| ChatGPT 或其他 MCP 应用 | 你账户的 MCP 服务器 `/mcp`，登录即可 | 你的整个账户 |
| 脚本，或无法登录的智能体 | `/mcp` 和 AI 访问令牌 | 你的整个账户 |
| Claude 或 ChatGPT，仅限一个演示文稿 | [AI 协作者链接](./ai-collaborators.md) | 一个演示文稿 |

本教程先设置第一种方式，然后介绍其他几种。无论使用哪种方式，智能体都会出现在演示文稿的头像中，它所做的更改会实时显示，并且在它开始之前会保存一个版本，因此你可以从 **历史记录** 中撤销它的工作。

## 1. 添加插件

插件将 Claude 连接到你的账户，并教它如何组织一场演讲。你使用 Parallax 账户登录即可，无需创建或粘贴令牌。

### 在 claude.ai、桌面应用或 Cowork 中

1. 打开 **Customize › Plugins › Add › Add marketplace**，输入 `jbirky/parallax-agent`，然后添加 **parallax** 插件。
2. 在插件的 **Connectors** 选项卡中，点击 **Connect**。Parallax 登录页面随即打开：登录，然后允许 Claude 使用你的账户。
3. 技能需要代码执行功能，该功能位于 **Settings › Capabilities** 下。

在 claude.ai 上添加的插件也会出现在 Claude Code 中。

### 在 Claude Code 中

添加插件的市场并安装插件：

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

然后运行 `/mcp`，选择 `plugin:parallax:parallax`，再选择 **Authenticate**。Parallax 登录页面会在浏览器中打开：登录，然后允许 Claude Code 使用你的账户。检查连接：

```text
/parallax:connect
```

Claude 会告诉你它能看到多少个演示文稿，或者告诉你出了什么问题以及如何解决。

## 2. 构建演讲

说明演讲的主题、时长和听众，请它构建演讲。在 Claude Code 和 Cowork 中有专门的命令：

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

在 claude.ai 中，直接用文字提出要求：“为二年级学生做一个 15 分钟的 RC 滤波器入门讲座。”

Claude 的工作方式就像一位细心的演讲者：

1. 它会询问需要但你没有说明的信息，例如听众或时长。
2. 它提出一份大纲：按章节划分的幻灯片标题，每张标注分钟数，总和等于演讲时长。然后它会停下来等待你的回复。
3. 你批准或修改大纲后，它会选择适合主题的主题样式创建演示文稿，并给你一个在编辑器中打开它的链接。
4. 它通过版式添加幻灯片，附带大纲备注、分钟数、章节和演讲者备注，并将示意图、图表和公式构建为 Parallax 元素，而不是图片。
5. 它会渲染完成的每一张幻灯片，并修复内容溢出、重叠或太小看不清的问题。

打开链接即可观看幻灯片逐一生成。Claude 工作时你可以继续编辑：你正在输入的文本框在你完成之前一直归你使用。

## 3. 将论文变成演讲

提供 arXiv 编号或链接，或者 PDF 或 LaTeX 源文件夹的路径，并说明时长：

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

在 Claude Code 和 Cowork 中，`paper-reader` 智能体会独立阅读论文，这样长篇文本不会进入你的对话，它还会把演讲可能用到的图转换为 PNG 文件；在 claude.ai 中，Claude 在聊天中阅读论文。随后 Claude 会向你展示论文的核心论点和主要结果，以及它提议的大纲。你批准后，Claude 会构建演讲，将论文自己的图上传到幻灯片并注明出处，同时加入其关键公式。它会审阅完成的演示文稿，修复必须修复的问题，并告诉你哪些图可能需要裁剪，以及它省略了哪些内容。

::: warning
图的版权归论文作者所有。在公开分享演讲之前，请检查论文的许可证：arXiv 会在摘要页面显示许可证。Claude 找到许可证时会告诉你，并告诉你论文中注明经出版商许可转载的是哪些图。
:::

## 4. 审阅演示文稿

```text
/parallax:review my thesis defense, focus on the figures
```

Claude 会按标题找到演示文稿（或选择你最近修改的那个），检查每一张幻灯片，在一张图中查看整个演示文稿，然后按重要程度列出需要修复的问题，并附上幻灯片编号。审阅永远不会修改演示文稿。请让 Claude 进行你认可的修复。

## 用你自己的话提出要求

命令只是快捷方式。你也可以直接提出要求，Claude 会在合适时使用插件的技能：

- “把 talk.md 中的笔记变成一个 12 分钟的会议报告。”
- “在第 4 张幻灯片上添加康普顿散射的费曼图。”
- “在第 11 张幻灯片上为公式添加注释，每次点击显示一项。”
- “在第 6 张幻灯片上把 results.csv 绘制成图表。”
- “让我的讲座看起来像 Beamer 演示文稿。”

## 插件包含的内容

| 部分 | 作用 |
|------|--------------|
| `/parallax:new-talk` | 一份简介、一份标有分钟数的大纲，然后是经过检查的幻灯片 |
| `/parallax:from-paper` | 根据 arXiv 论文、PDF 或 LaTeX 源文件生成演讲，使用论文自己的图 |
| `/parallax:review` | 整体审阅演示文稿，并对需要修复的问题排序 |
| `/parallax:theme` | 根据描述、品牌、图片或网页设计主题，在你的幻灯片上检查效果并保存到你的主题库 |
| `/parallax:new-plugin` | 从模板开始创建社区插件（一种新的幻灯片元素），并在你准备好时提交审核 |
| `/parallax:connect` | 检查连接并说明如何修复 |
| `building-a-talk` | 工作流程：听众、大纲、版式、演讲者备注、检查 |
| `paper-to-talk`、`paper-reader` | 将论文提炼为演讲简介，并将其图放到幻灯片上并注明出处 |
| `scientific-figures`、`figure-builder` | 将你的数据、绘图脚本或 matplotlib 图（SVG 或 PDF）转换为动态图表，无法转换时则转为图片 |
| `diagrams` | 为主题选择内置元素：图表、电路、费曼图、逻辑电路、受力图、维恩图、时序图、甘特图、光路图、乐谱、几何、TikZ |
| `math-and-notation` | 行内公式、带注释的公式、推导过程和化学式 |
| `deck-themes`、`theme-designer` | 为主题和听众选择主题样式，调整颜色、字体和样式表，参照示例设计外观并检查对比度，然后保存到你的主题库 |
| `beamer-migration` | 将 LaTeX Beamer 演讲迁移到 Parallax：导入、放入其中的图，并修复未能转换的内容 |
| `parallax-plugins`、`plugin-developer` | 从模板构建社区插件，按照 Parallax 的规则进行检查，然后提交审核 |
| `review-a-deck`、`deck-reviewer` | 检查每一张幻灯片，查看整个演示文稿，对修复项排序 |

技能在所有地方都可以使用。`/parallax:` 命令、各智能体（`paper-reader`、`figure-builder`、`deck-reviewer`、`theme-designer`、`plugin-developer`）和渲染检查只在 Claude Code 和 Cowork 中运行；在 claude.ai 中，Claude 会在聊天中完成这些智能体的工作。

该插件以 MIT 许可证开源：[github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent)。

### 渲染检查

如果 Claude 修改了幻灯片后没有再查看就结束了本轮操作，插件会让它返回一次，渲染它修改过的幻灯片。要关闭此功能，请在启动 Claude Code 的环境中设置 `PARALLAX_RENDER_GATE=off`。

## 不使用插件：MCP 服务器

你账户的 MCP 服务器地址是 `https://parallax-presentations.com/mcp`。支持登录 MCP 服务器的应用只需要这个地址：将其添加为连接器，并在应用提示时登录 Parallax。智能体获得的工具与使用插件时相同，但没有插件的技能，所以请更详细地告诉它你的要求：先出大纲，每张幻灯片一个论点，渲染它修改的每一张幻灯片。

在 ChatGPT 中，可以修改内容的连接器仅适用于 Business 和 Enterprise 工作区，并由管理员添加：使用该地址的自定义 MCP 服务器，身份验证方式为 OAuth。在 claude.ai 中，插件是更好的方式，但仅使用该地址也可以作为自定义连接器，位于 **Customize › Connectors › Add › Add custom connector** 下。

### 使用 AI 访问令牌

对于脚本或无法登录的智能体，请创建 AI 访问令牌：

1. 在你的仪表板上，点击右上角的头像，然后选择 **AI 访问**。
2. 为令牌命名并选择有效期：30 天、90 天或一年。
3. 保持 **可以创建和修改演示文稿** 为开启状态。关闭后，令牌只能读取。
4. 点击 **生成令牌**，然后点击 **复制**。令牌只显示一次。

在请求头 `Authorization: Bearer plx_pat_…` 中发送令牌。例如在 Claude Code 中：

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

[AI 访问](./ai-access.md) 中有更多关于令牌的信息，例如令牌可以访问哪些内容以及如何撤销令牌。

服务器会向智能体描述它的工具，其中包括：

| 工具 | 作用 |
|-------|--------------|
| `list_decks`、`create_deck`、`list_templates`、`list_themes` | 查找你的演示文稿，或者从模板或使用某个主题创建演示文稿 |
| `get_deck`、`get_slide`、`get_theme` | 读取大纲、单张幻灯片的完整内容或主题 |
| `add_slide`、`update_slide`、`update_outline`、`apply_edits` | 通过版式添加和填充幻灯片，规划分钟数和章节，一次进行多项更改 |
| `add_element`、`get_element_guide` | 添加图表、公式、表格、代码、TikZ、HTML 嵌入和示意图 |
| `request_upload`、`add_image`、`add_dataset` | 从智能体所在的计算机发送图片和数据文件 |
| `import_plot` | 将从 matplotlib 保存的图（SVG 或 PDF）逐层转换为其数据的动态图表 |
| `check_deck`、`render_slide`、`render_deck` | 查找每张幻灯片上的问题，并查看幻灯片放映时的样子 |
| `save_theme`、`submit_plugin` | 将演示文稿的外观保存到你的主题库；提交社区插件以供审核 |

## 在 Claude 或 ChatGPT 中：单个演示文稿

要在聊天应用中处理单个演示文稿，请打开它，点击 **分享**，选择 **AI 协作者链接…**，然后将链接作为连接器添加到应用中。[AI 协作者](./ai-collaborators.md) 中有每个应用的具体步骤。链接只能访问该演示文稿，并且无需登录。

## 保持掌控

- **已连接的应用：** 你登录过的每个应用都会显示在 **AI 访问** 的 **已连接的应用** 下，并显示最近使用时间。已连接的应用可以创建和修改演示文稿。
- **撤销：** 每次更改会话之前都会保存一个版本，以应用或令牌命名，例如“Claude 编辑之前”。可以从 **历史记录** 中恢复。
- **只读：** 未开启 **可以创建和修改演示文稿** 的令牌可以读取你的演示文稿，但不能修改。
- **套餐限制：** 新演示文稿会计入你的套餐额度。达到上限时，智能体的请求会被拒绝，而不会新建一个导致你最早的演示文稿变为只读的演示文稿。
- **关闭：** 在 **AI 访问** 中，点击已连接应用旁的电源图标，或令牌旁的垃圾桶图标。智能体会立即失去访问权限，并从头像中消失。点击 **重新允许** 可让应用重新访问。
- **暂时无法添加的内容：** 视频、分子和插件。智能体会在幻灯片上留下备注，由你在编辑器中添加。

## 故障排除

| 出现的情况 | 解决方法 |
|--------------|------------|
| Parallax 工具没有出现在 Claude Code 中，或者 `/parallax:connect` 提示需要登录 | 运行 `/mcp`，选择 `plugin:parallax:parallax`，然后选择 **Authenticate** |
| claude.ai 中的 Claude 没有使用 Parallax | 打开插件的 **Connectors** 选项卡，检查 Parallax 是否已连接 |
| 应用提示 Parallax 已将其关闭 | 你在 **AI 访问** 中关闭了它。在那里点击它旁边的 **重新允许** |
| 令牌无法使用 | 令牌已过期、已被撤销或输入有误。请创建一个新令牌 |
| 令牌可以读取但不能修改演示文稿 | 创建令牌时未开启 **可以创建和修改演示文稿**。请创建一个开启此项的新令牌 |
| 因有人正在输入而拒绝更改 | 有人正在编辑该文本框。智能体会稍后重试，或者先处理另一张幻灯片 |
| 新建演示文稿被拒绝 | 你已达到套餐上限。删除一个不再需要的演示文稿，或者让智能体在现有演示文稿中工作 |
