---
source: ac0898a3fbb4
---

# LaTeX와 수식

이 페이지에서는 Parallax에서 수학 표기와 다이어그램을 작성하는 방법을 간단한 인라인 수식부터 복잡한 TikZ 그림까지 자세히 살펴봅니다.

## LaTeX 블록 삽입하기

**LaTeX 블록**은 디스플레이 수식과 다이어그램을 위한 전용 슬라이드 요소입니다.

1. 도구 모음에서 **삽입**을 엽니다.
2. **수식 및 코드**에서 **LaTeX 및 TikZ**를 선택합니다.
3. 슬라이드에 LaTeX 요소가 배치되고 오른쪽에 **LaTeX 편집기 패널**이 열립니다.
4. 패널은 두 개의 창으로 나뉩니다. 왼쪽 창은 편집기이고, 오른쪽 창은 실시간 미리 보기입니다.

패널을 닫은 뒤에는 LaTeX 블록을 다른 요소처럼 이동하고 크기를 조절할 수 있습니다.

### 출력 예시

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## 디스플레이 수식 작성하기

디스플레이 수식에는 표준 LaTeX 구분 기호를 사용합니다. 다음은 모두 사용할 수 있습니다.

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

### 정렬된 여러 줄 수식

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### 행렬

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### 경우 나누기(조각별 함수)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## TikZ로 다이어그램 만들기

TikZJax는 WebAssembly를 사용해 브라우저에서 실행됩니다. `tikzpicture` 환경을 사용하세요.

### 간단한 노드 다이어그램

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### 가환 다이어그램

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

### 그래프 / 함수 곡선

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## 텍스트 요소의 인라인 수식

모든 **텍스트 상자** 안에서 수식을 `$...$`로 감싸세요.

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

인라인 수식은 텍스트 편집기를 빠져나오면(`Escape` 누르기) KaTeX로 렌더링됩니다.

## 자주 쓰는 KaTeX 패키지와 명령

KaTeX는 가장 많이 쓰이는 LaTeX 패키지를 기본으로 지원합니다. 일부를 소개합니다.

| 패키지 / 기능 | 예시 |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics`(일부) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

지원되는 함수의 전체 목록은 [KaTeX 지원 표](https://katex.org/docs/support_table.html)를 참고하세요.

### 화학 반응식

mhchem 패키지의 `\ce{…}`로 화학식과 반응식을, `\pu{…}`로 물리 단위를 작성할 수 있습니다.

| 입력 | 결과 |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | ⇌로 표시되는 평형 |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | 질량수와 원자 번호가 표시된 탄소-14 |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | 화살표 위의 반응 조건 |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

수식을 쓸 수 있는 곳이라면 어디서나 사용할 수 있습니다. 텍스트 상자의 인라인 수식, LaTeX 블록, 수식, 다이어그램 레이블에서 편집할 때와 발표할 때 모두 작동합니다. 단, TikZ 다이어그램 편집기는 예외입니다. 그 레이블은 LaTeX용으로 작성되므로 `\usepackage{mhchem}`이 필요합니다. 3D 구조는 [분자](/tutorials/molecules)를 참고하세요.

## 렌더링 문제 해결

**미리 보기에 "Unknown command" 오류가 표시됨**
KaTeX가 지원하지 않는 명령입니다. KaTeX 지원 표에서 대체할 명령을 찾으세요. 예를 들어 `\bm` 대신 `\mathbf`를 사용하세요.

**수식이 렌더링되지만 잘려 보임**
LaTeX 블록 요소가 너무 작습니다. 모서리 핸들을 끌어 크기를 조절하세요.

**TikZ 다이어그램이 비어 있음(출력도 오류도 없음)**
- `\begin{tikzpicture}`와 `\end{tikzpicture}`가 있는지 확인하세요.
- 일부 TikZ 라이브러리(`tikz-cd`, `pgfplots`)는 TikZJax에서 사용할 수 없을 수 있습니다. `\usetikzlibrary{...}`를 추가했다면 제거해 보세요. 기본 TikZ는 이 없이도 작동합니다.

**입력 후 인라인 수식이 렌더링되지 않음**
먼저 `Escape`를 눌러 텍스트 편집기를 빠져나오세요. 인라인 수식은 보기 모드에서만 렌더링됩니다.
