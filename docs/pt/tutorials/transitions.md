---
source: 4980981207e9
---

# Transições

Controle como os slides mudam durante a apresentação.

## Transições incluídas

Defina a transição da apresentação nas configurações da apresentação (o botão **Configurações** no canto superior direito), em **Transição**, e a de um slide específico na aba **Animar** do inspetor (ou em **Slide › Transição…**):

| Transição | Descrição |
|-----------|-------------|
| Nenhum | Troca instantânea |
| Esmaecer | Transição cruzada entre slides |
| Deslizar | Os slides se movem na horizontal |
| Convexo | Rotação convexa em 3D |
| Côncavo | Rotação côncava em 3D |
| Zoom | Aproximar/afastar |

Você também pode definir uma **transição por slide** na aba **Animar** do inspetor, em **Transição**, substituindo o padrão global.

## Rotação diferencial

Uma transição personalizada inspirada na física, em que faixas horizontais passam pela tela em velocidades diferentes — rápidas no centro (equador) e lentas nas bordas (polos) —, imitando a rotação das estrelas.

1. Defina a transição como **Rotação diferencial** (de forma global ou por slide).
2. No modo de apresentação, avançar para o próximo slide dispara a animação de cisalhamento.

### Como funciona

16 faixas horizontais cobrem a tela, e cada uma desliza para fora a uma velocidade constante proporcional a cos²(latitude). Linhas separadoras finas nas cores primárias da Bauhaus (vermelho, azul, amarelo) marcam os limites das faixas. A animação dura cerca de 1,4 segundo para a faixa mais lenta.

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/dr-transition.html" style="width:100%;height:240px;border:none"></iframe>
</div>

## Velocidade da transição

Para qualquer transição, defina a velocidade na aba **Animar** do inspetor:

- **Rápida** — transições ágeis para um ritmo acelerado
- **Padrão** — tempo normal
- **Lenta** — transições pausadas e marcantes

## Animação automática

Para transições com transformação entre slides:

1. Na aba **Animar** do inspetor, ative a **Animação automática** no slide.
2. Duplique o slide e reorganize os elementos.
3. Elementos com o mesmo `data-id` (atribuído automaticamente) se transformam suavemente entre posições, tamanhos e estilos.
