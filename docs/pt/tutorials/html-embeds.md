---
source: 3eb440adbca5
---

# Incorporações HTML e p5.js

Incorpore conteúdo interativo personalizado diretamente nos seus slides: visualizações D3, animações em canvas, qualquer HTML ou sketches p5.js.

## Incorporação HTML / D3

1. Abra **Inserir** na barra de ferramentas e, em **Incorporar**, clique em **D3** (ou em **HTML** para uma página vazia).
2. Abre-se um editor de código com um gráfico de dispersão D3 inicial.
3. Escreva qualquer HTML válido. O conteúdo é exibido dentro de um iframe isolado (sandbox).
4. Clique em **Aplicar** para inserir. O elemento é pré-visualizado ao vivo no slide.

O HTML incorporado é totalmente autocontido. Ele funciona no modo de apresentação, em arquivos exportados e em links compartilhados. Scripts externos (D3, Three.js etc.) podem ser carregados via CDN.

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Conteúdo editável

Uma incorporação pode guardar suas palavras e números em um bloco de JSON em vez de no script. O Parallax então mostra esse bloco como um formulário, para que qualquer pessoa possa alterar o texto sem ler o código. As incorporações do modelo de revisão de projeto funcionam assim.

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

Clique duas vezes em uma incorporação com um bloco de conteúdo, ou clique em **Editar conteúdo…** no painel direito, para abrir o formulário ao lado de uma pré-visualização da incorporação. A aba **Código** continua mostrando a página inteira. O formulário mostra:

- cada palavra ou frase como uma caixa de texto, cada número como uma caixa numérica e cada verdadeiro ou falso como uma caixa de seleção;
- uma lista de palavras ou números como um item por linha;
- uma lista de registros, como `parts` acima, como uma tabela: uma coluna por campo, com botões para adicionar, mover e remover linhas;
- um grupo de campos, `{ … }`, como seus campos, com recuo.

Duas chaves opcionais ajustam o formulário. Chaves que começam com `$` não aparecem como campos:

- `"$labels": { "dv": "Δv (km/s)" }` dá nome a um campo. Sem um rótulo, `altitudeKm` aparece como "Altitude km".
- `"$choices": { "status": ["Open", "In work", "Closed"] }` transforma um campo em um menu onde quer que ele apareça.

Defina o texto com `textContent`, não com `innerHTML`, para que um `<` digitado no formulário apareça como ele mesmo.

### Montando clique a clique

Uma incorporação pode ser montada à medida que você avança pelos cliques do slide, como fazem os próprios diagramas do Parallax. No painel direito, defina **Etapas** como o número de cliques necessários e **Primeira etapa na etapa do slide** se outros elementos do slide aparecerem antes. O script recebe os cliques por meio de `parallax`:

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

- Desenhe como cada etapa fica, independentemente da etapa anterior: ao voltar para um slide, ele pula direto para a última etapa.
- Uma apresentação carrega as incorporações de todos os slides ao abrir, então inicie uma animação em `onShow`, e não quando a página carregar.
- No editor, a incorporação é mostrada na última etapa.
- `parallax.step`, `parallax.steps` e `parallax.shown` indicam onde ela está agora.

## Sketches p5.js

1. Abra **Inserir** na barra de ferramentas e, em **Incorporar**, clique em **p5.js**.
2. Abre-se um editor de código já com a biblioteca p5.js carregada.
3. Escreva seu sketch p5.js usando `setup()` e `draw()`.
4. Clique em **Aplicar**. O sketch é exibido ao vivo no slide.

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## Dicas

- Incorporações HTML recebem `EMBED_WIDTH` e `EMBED_HEIGHT` como variáveis globais de JavaScript. Use-as para dimensionar seu canvas de forma responsiva.
- Clique no botão **Pré-visualizar slide** no painel direito para testar sua incorporação no modo de apresentação sem percorrer a apresentação inteira.
- As incorporações aceitam interação com o mouse no modo de apresentação: efeitos de hover, cliques e rolagem funcionam dentro do iframe.
- Uma incorporação em branco geralmente significa que o script falhou. O console do navegador mostra o motivo, e o `render_slide` de um agente de IA lista os erros, com suas linhas, e qualquer biblioteca que não carregou.
- Incorporações HTML e sketches p5 podem ler os conjuntos de dados da apresentação com `parallax.datasets.query("name")`, no editor e durante a apresentação. Veja [Conjuntos de dados ao vivo](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
