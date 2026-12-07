---
source: 64c951c08098
---

# Animações e fragmentos

## Animações de entrada

Faça os elementos entrarem com animação quando um slide fica ativo.

1. Selecione um elemento.
2. No inspetor à direita, abra a aba **Animar** e encontre **Animação de entrada, ao abrir o slide**.
3. Escolha uma predefinição:

| Animação | Descrição |
|-----------|-------------|
| Fade In | Esmaecimento simples da opacidade |
| Fade Up/Down/Left/Right | Esmaecimento + deslizamento em uma direção |
| Zoom In / Zoom Out | Escala a partir de um tamanho menor/maior |
| Slide Up/Down/Left/Right | Deslizamento completo de fora da tela |
| Flip X / Flip Y | Giro com rotação 3D |

4. Defina **Duração** (ms) e **Atraso** (ms).

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## Linha do tempo das animações

Para controlar com precisão a ordem das animações:

1. Escolha **Exibir › Linha do tempo das animações**.
2. Um painel de linha do tempo se abre na parte inferior, mostrando todos os elementos animados.
3. Arraste os elementos para reordenar a sequência.
4. Ajuste os atrasos para escalonar os momentos de entrada.

## Fragmentos

Os fragmentos permitem revelar elementos passo a passo dentro de um único slide (avançando com as setas do teclado ou com cliques).

1. Selecione um elemento.
2. Na aba **Animar** do inspetor, marque **Aparecer ao clicar** (um fragmento do reveal.js).
3. Escolha a animação do fragmento: fade-in, fade-up, highlight etc.
4. Defina o **índice do fragmento** para controlar a ordem de exibição (números menores aparecem primeiro).

No modo de apresentação, cada clique ou toque nas setas revela o próximo fragmento antes de avançar para o slide seguinte.

::: tip
Combine fragmentos com animações de entrada para o máximo de impacto: o fragmento controla *quando* o elemento aparece, e a animação de entrada controla *como* ele aparece.
:::
