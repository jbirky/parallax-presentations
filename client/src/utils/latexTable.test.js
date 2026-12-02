// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { latexTableHtml, latexTablePage, parseColumns, cellHtml } from './latexTable'

const parse = html => { const d = document.createElement('div'); d.innerHTML = html; return d }
const cells = table => [...table.querySelectorAll('tr')].map(tr => [...tr.querySelectorAll('td')].map(td => td.textContent))

describe('LaTeX tables', () => {
  it('reads a column spec: alignment, widths, rules, repeats', () => {
    expect(parseColumns('|l|c||r|').map(c => [c.align, c.left, c.right])).toEqual([['left', 1, undefined], ['center', 1, undefined], ['right', 2, 1]])
    expect(parseColumns('p{3cm}*{2}{c}@{}').map(c => c.align)).toEqual(['left', 'center', 'center'])
    expect(parseColumns('>{\\bfseries}l<{x}X').map(c => c.align)).toEqual(['left', 'left'])
  })

  it('draws a booktabs table with math in its cells', () => {
    const d = parse(latexTableHtml(String.raw`\begin{tabular}{lrr}
\toprule
Star & $T_\mathrm{eff}$ (K) & $P_\mathrm{rot}$ (d) \\
\midrule
Sun & 5772 & 25.4 \\
AU Mic & 3700 & 4.86 \\
\bottomrule
\end{tabular}`))
    const rows = cells(d)
    expect(rows).toEqual([['Star', ' (K)', ' (d)'], ['Sun', '5772', '25.4'], ['AU Mic', '3700', '4.86']])
    expect(d.querySelectorAll('.tex')[0].getAttribute('data-tex')).toBe('T_\\mathrm{eff}')
    const tds = d.querySelectorAll('td')
    expect(tds[0].getAttribute('style')).toContain('border-top:1.6px')
    expect(tds[3].getAttribute('style')).toContain('border-top:1px')
    expect(tds[8].getAttribute('style')).toContain('border-bottom:1.6px')
    expect(tds[1].getAttribute('style')).toContain('text-align:right')
  })

  it('spans columns, partial rules, escapes and text macros', () => {
    const d = parse(latexTableHtml(String.raw`\begin{tabular}{|c|c|c|}\hline
\multicolumn{2}{|c|}{\textbf{Both}} & 50\% \\ \cline{1-2}
a \& b & $x^2$ & \emph{yes} \\ \hline
\end{tabular}`))
    const first = d.querySelector('td')
    expect(first.getAttribute('colspan')).toBe('2')
    expect(first.innerHTML).toBe('<b>Both</b>')
    expect(cells(d)).toEqual([['Both', '50%'], ['a & b', '', 'yes']])
    const second = d.querySelectorAll('tr')[1].querySelectorAll('td')
    expect(second[0].getAttribute('style')).toContain('border-top')
    expect(second[2].getAttribute('style')).not.toContain('border-top')
  })

  it("doesn't split at & or \\\\ inside math or braces", () => {
    const d = parse(latexTableHtml(String.raw`\begin{tabular}{cc} $\begin{matrix}1 & 2 \\ 3 & 4\end{matrix}$ & {a & b} \\ \end{tabular}`))
    expect(d.querySelectorAll('tr')).toHaveLength(1)
    expect(d.querySelectorAll('td')).toHaveLength(2)
  })

  it('unwraps a table float and shows its caption; drops comments and labels', () => {
    const d = parse(latexTableHtml(String.raw`\documentclass{article}
\begin{document}
\begin{table}[h]\centering
\caption{Rotation periods} \label{tab:p}
\begin{tabular}{ll} a & b % a comment
\\ \end{tabular}
\end{table}
\end{document}`))
    expect(d.querySelector('.caption').textContent).toBe('Rotation periods')
    expect(cells(d)).toEqual([['a', 'b']])
    expect(d.textContent).not.toMatch(/comment|tab:p|documentclass/)
  })

  it('never lets cell text become markup', () => {
    const html = cellHtml('<img src=x onerror=alert(1)> \\textcolor{red;background:url(x)}{t} $"><b>$')
    expect(html).not.toMatch(/<img|<b>|;background/)
  })

  it('draws the math with the bundled KaTeX', () => {
    const page = latexTablePage('\\begin{tabular}{c} $x$ \\end{tabular}', '#fff', 1)
    expect(page).toMatch(/katex@[^/]+\/dist\/katex.min.js/)
    expect(page).toContain('katex.render')
    expect(page).not.toContain('dist/latex.js')
  })
})
