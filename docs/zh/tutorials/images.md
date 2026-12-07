---
source: 54986a179d9b
---

# 图片

本教程介绍如何插入图片，以及两项交互功能：点击放大和弹出文字。

## 插入图片

**从 URL 插入：**
1. 点击工具栏中的**图片**，然后选择**从 URL 添加图片…**。
2. 在弹出的输入框中粘贴图片 URL，然后点击“确定”。

**上传图片：**
1. 点击工具栏中的**图片**，然后选择**上传图片…**；也可以用 `Ctrl+V` 粘贴图片，或将文件拖放到幻灯片上。
2. 从电脑中选择文件。文件会上传到服务器并插入到幻灯片上。

## 调整图片

选中图片后，右侧面板会显示它的属性：

- **对象适应** — `contain`（完整显示，留出空白）、`cover`（填满并裁剪）、`fill`（拉伸）、`none`（原始大小）
- **亮度 / 对比度 / 灰度** — 滤镜滑块
- **圆角** — 可调整圆角半径
- **裁剪** — 双击图片进入裁剪模式，拖动控制点进行裁剪

如需在演示时放大图片或对比两张图片，请使用[图片查看器](/tutorials/image-viewer)。

## 点击放大

开启此功能后，观众可以在演示时点击图片，将其放大到整个视口大小。

1. 选中图片元素。
2. 在右侧面板中勾选**在演示模式下点击放大**。
3. 在演示模式下，鼠标悬停在图片上时会显示淡淡的靛蓝色轮廓。点击图片即可打开全屏灯箱。
4. 点击图片以外的区域或按 `Escape` 即可关闭。

### 示例效果

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/expand-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>

## 弹出文字

在演示时点击图片，即可显示一段文字提示。

1. 选中图片元素。
2. 在右侧面板中找到**弹出文字（演示模式）**，输入说明文字。
3. 选择**位置**（下方、居中或侧边）和**字号**。
4. 在演示模式下，点击图片会显示文本框。点击其他位置或按 `Escape` 即可关闭。

::: tip
同一张图片可以**同时**启用点击放大和弹出文字。点击后，图片会放大到整个视口，弹出文字则显示在放大后的图片旁边。
:::

### 示例效果

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/popup-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>
