---
source: 64c951c08098
---

# 动画和片段

## 入场动画

让元素在幻灯片切换到当前时以动画方式出现。

1. 选择一个元素。
2. 在右侧的检查器中打开 **Animate** 选项卡，找到 **Entry animation, as the slide opens**。
3. 选择一种预设：

| 动画 | 说明 |
|-----------|-------------|
| Fade In | 简单的不透明度渐显 |
| Fade Up/Down/Left/Right | 渐显 + 定向滑入 |
| Zoom In / Zoom Out | 从较小/较大尺寸缩放 |
| Slide Up/Down/Left/Right | 从屏幕外完整滑入 |
| Flip X / Flip Y | 3D 旋转翻转 |

4. 设置 **Duration**（毫秒）和 **Delay**（毫秒）。

### 示例效果

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## 动画时间轴

如需精细控制动画顺序：

1. 选择 **View › Animation timeline**。
2. 底部会打开时间轴面板，显示所有带动画的元素。
3. 拖动元素以调整它们的顺序。
4. 调整延迟，使各元素错开出现。

## 片段

片段可以让你在同一张幻灯片内逐步显示元素（按方向键或点击来推进）。

1. 选择一个元素。
2. 在检查器的 **Animate** 选项卡中，勾选 **Appear on click**（即 reveal.js 片段）。
3. 选择片段动画：fade-in、fade-up、highlight 等。
4. 设置 **fragment index** 来控制显示顺序（数字越小越先出现）。

在演示模式下，每次点击或按方向键都会先显示下一个片段，所有片段显示完后才进入下一张幻灯片。

::: tip
将片段与入场动画结合使用，效果最佳：片段控制元素*何时*出现，入场动画控制元素*如何*出现。
:::
