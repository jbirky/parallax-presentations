---
source: ac0898a3fbb4
---

# LaTeX والرياضيات

تتناول هذه الصفحة بالتفصيل كتابة الرموز الرياضية والرسوم التخطيطية في Parallax، من التعبيرات البسيطة ضمن السطر إلى أشكال TikZ المعقدة.

## إدراج كتلة LaTeX

**كتلة LaTeX** عنصر مخصص على الشريحة للرياضيات المعروضة والرسوم التخطيطية.

1. افتح **إدراج** في شريط الأدوات.
2. ضمن **الرياضيات والشيفرة**، اختر **LaTeX وTikZ**.
3. يُوضع عنصر LaTeX على الشريحة وتُفتح **لوحة محرر LaTeX** على الجانب الأيمن.
4. تضم اللوحة جزأين: الجزء الأيسر هو المحرر، والجزء الأيمن معاينة مباشرة.

بعد إغلاق اللوحة، يمكنك تحريك كتلة LaTeX وتغيير حجمها كأي عنصر آخر.

### مثال على النتيجة

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## كتابة الرياضيات المعروضة

استخدم محددات LaTeX القياسية للرياضيات المعروضة. كل ما يلي يعمل:

```latex
\[ E = mc^2 \]
```

```latex
\begin{equation}
  \oint_{\partial \Sigma} \mathbf{B} \cdot d\boldsymbol{\ell} = \mu_0 I_{\text{enc}}
\end{equation}
```

```latex
\begin{equation*}
  \hat{H} \left| \psi \right\rangle = E \left| \psi \right\rangle
\end{equation*}
```

### معادلات متعددة الأسطر ومحاذاة

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### المصفوفات

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### الحالات (الدوال المعرّفة بأجزاء)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## استخدام TikZ للرسوم التخطيطية

يعمل TikZJax في المتصفح باستخدام WebAssembly. استخدم بيئة `tikzpicture`:

### رسم بسيط بالعُقد

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### مخطط تبادلي

```latex
\begin{tikzpicture}
  \node (A) at (0,2) {$A$};
  \node (B) at (2,2) {$B$};
  \node (C) at (0,0) {$C$};
  \node (D) at (2,0) {$D$};
  \draw[->] (A) -- node[above] {$f$} (B);
  \draw[->] (A) -- node[left]  {$g$} (C);
  \draw[->] (B) -- node[right] {$h$} (D);
  \draw[->] (C) -- node[below] {$k$} (D);
\end{tikzpicture}
```

### رسم بياني / منحنى دالة

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## الرياضيات ضمن السطر في عناصر النص

داخل أي **مربع نص**، أحط التعبيرات بـ `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

تُعرض الرياضيات ضمن السطر عبر KaTeX عند الخروج من محرر النص (اضغط `Escape`).

## حزم KaTeX وأوامره الشائعة

يأتي KaTeX بدعم مدمج لأكثر حزم LaTeX شيوعًا. إليك مجموعة منها:

| الحزمة / الميزة | مثال |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (جزئيًا) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

راجع [جدول دعم KaTeX](https://katex.org/docs/support_table.html) للاطلاع على القائمة الكاملة للدوال المدعومة.

### المعادلات الكيميائية

يكتب `\ce{…}`، من حزمة mhchem، الصيغ والتفاعلات الكيميائية، ويكتب `\pu{…}` الوحدات الفيزيائية:

| ما تكتبه | ما تحصل عليه |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | حالة اتزان، مع ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | الكربون-14، مع عدديه الكتلي والذري |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | شرط فوق السهم |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

تعمل هذه الأوامر حيثما تعمل الرياضيات: الرياضيات ضمن السطر في مربعات النص، وكتل LaTeX، والمعادلات، وتسميات الرسوم التخطيطية، في المحرر وأثناء العرض. الاستثناء هو محرر رسوم TikZ، لأن تسمياته تُكتب لـ LaTeX الذي يتطلب `\usepackage{mhchem}`. للبنى ثلاثية الأبعاد، راجع [الجزيئات](/tutorials/molecules).

## حل مشكلات العرض

**خطأ "Unknown command" في المعاينة**
الأمر غير مدعوم في KaTeX. راجع جدول دعم KaTeX وابحث عن بديل مكافئ. على سبيل المثال، استخدم `\mathbf` بدلًا من `\bm`.

**تظهر المعادلة لكنها مقطوعة**
عنصر كتلة LaTeX صغير جدًا. غيّر حجمه بسحب مقابض الزوايا.

**رسم TikZ فارغ (لا نتيجة ولا خطأ)**
- تأكد من وجود `\begin{tikzpicture}` و`\end{tikzpicture}`.
- قد لا تتوفر بعض مكتبات TikZ (`tikz-cd`، `pgfplots`) في TikZJax. جرّب إزالة استدعاءات `\usetikzlibrary{...}` إن كنت قد أضفت أيًا منها، فـ TikZ الأساسي يعمل من دونها.

**الرياضيات ضمن السطر لا تظهر بعد الكتابة**
اضغط `Escape` للخروج من محرر النص أولًا. لا تُعرض الرياضيات ضمن السطر إلا في وضع العرض.
