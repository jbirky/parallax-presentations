---
source: ac0898a3fbb4
---

# LaTeX и математика

На этой странице подробно описано, как записывать математические формулы и строить схемы в Parallax — от простых выражений в строке до сложных рисунков TikZ.

## Вставка блока LaTeX

**Блок LaTeX** — это отдельный элемент слайда для выключных формул и схем.

1. Откройте меню **Вставить** на панели инструментов.
2. В разделе **Математика и код** выберите **LaTeX и TikZ**.
3. На слайде появится элемент LaTeX, а справа откроется **панель редактора LaTeX**.
4. Панель состоит из двух частей: слева редактор, справа предварительный просмотр, который обновляется по мере ввода.

После закрытия панели блок LaTeX можно перемещать и менять его размер, как любой другой элемент.

### Пример результата

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Выключные формулы

Для выключных формул используйте стандартные разделители LaTeX. Работают все следующие варианты:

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

### Выровненные многострочные формулы

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### Матрицы

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### Системы (кусочно заданные функции)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## Схемы на TikZ

TikZJax работает в браузере с помощью WebAssembly. Используйте окружение `tikzpicture`:

### Простая схема из узлов

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Коммутативная диаграмма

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

### График функции

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Формулы в строке в текстовых элементах

В любой **надписи** заключайте выражения в `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

Формулы в строке отображаются с помощью KaTeX после выхода из текстового редактора (нажмите `Escape`).

## Распространённые пакеты и команды KaTeX

KaTeX изначально поддерживает самые распространённые пакеты LaTeX. Некоторые из них:

| Пакет / возможность | Пример |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (частично) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Полный список поддерживаемых функций приведён в [таблице поддержки KaTeX](https://katex.org/docs/support_table.html).

### Химические уравнения

Команда `\ce{…}` из пакета mhchem записывает химические формулы и реакции, а `\pu{…}` — физические единицы:

| Вы вводите | Вы получаете |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | равновесие со знаком ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | углерод-14 с массовым числом и атомным номером |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | условие над стрелкой |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Они работают везде, где работают формулы: в формулах в строке в надписях, в блоках LaTeX, в уравнениях и подписях схем — и в редакторе, и во время показа. Исключение — редактор схем TikZ: его подписи пишутся для LaTeX, которому нужен `\usepackage{mhchem}`. О трёхмерных структурах см. раздел [Молекулы](/tutorials/molecules).

## Устранение проблем с отображением

**Ошибка «Unknown command» в предварительном просмотре**
Команда не поддерживается KaTeX. Найдите аналог в таблице поддержки KaTeX. Например, используйте `\mathbf` вместо `\bm`.

**Формула отображается, но обрезана**
Элемент блока LaTeX слишком мал. Увеличьте его, перетащив угловые маркеры.

**Схема TikZ пустая (нет ни результата, ни ошибки)**
- Убедитесь, что есть и `\begin{tikzpicture}`, и `\end{tikzpicture}`.
- Некоторые библиотеки TikZ (`tikz-cd`, `pgfplots`) могут быть недоступны в TikZJax. Если вы добавляли вызовы `\usetikzlibrary{...}`, попробуйте их удалить — базовый TikZ работает и без них.

**Формула в строке не отображается после ввода**
Сначала нажмите `Escape`, чтобы выйти из текстового редактора. Формулы в строке отображаются только в режиме просмотра.
