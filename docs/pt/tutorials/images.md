---
source: 54986a179d9b
---

# Imagens

Este tutorial mostra como inserir imagens e usar os recursos interativos: clicar para ampliar e texto pop-up.

## Inserir uma imagem

**De uma URL:**
1. Clique em **Imagem** na barra de ferramentas e escolha **Imagem de URL…**.
2. Cole a URL da imagem na caixa de diálogo e clique em OK.

**Enviando um arquivo:**
1. Clique em **Imagem** na barra de ferramentas e escolha **Enviar imagem…**, ou cole uma imagem com `Ctrl+V`, ou arraste um arquivo para o slide.
2. Selecione um arquivo do seu computador. Ele é enviado ao servidor e inserido no slide.

## Ajustar uma imagem

Selecione uma imagem para ver as propriedades dela no painel à direita:

- **Ajuste do objeto**: `contain` (com faixas), `cover` (preenche e corta), `fill` (estica), `none` (tamanho original)
- **Brilho / Contraste / Escala de cinza**: controles deslizantes de filtro
- **Cantos arredondados**: raio da borda ajustável
- **Cortar**: clique duas vezes na imagem para entrar no modo de corte; arraste as alças para cortar

Para ampliar uma imagem durante a apresentação ou comparar duas, use um [visualizador de imagens](/tutorials/image-viewer).

## Clicar para ampliar

Com este recurso, o público pode clicar em uma imagem durante a apresentação para vê-la ocupando a tela inteira.

1. Selecione o elemento de imagem.
2. No painel à direita, marque **Clicar para ampliar no modo de apresentação**.
3. No modo de apresentação, passar o mouse sobre a imagem mostra um contorno índigo discreto. Clicar nela abre uma visualização em tela cheia.
4. Clique fora da imagem ou pressione `Escape` para fechar.

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/expand-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>

## Texto pop-up

Mostre um texto quando alguém clicar em uma imagem durante a apresentação.

1. Selecione o elemento de imagem.
2. No painel à direita, encontre **Texto pop-up (modo de apresentação)** e digite sua legenda.
3. Escolha a **Posição** (Abaixo, Centralizado ou Lateral) e o **Tamanho da fonte**.
4. No modo de apresentação, clicar na imagem mostra a caixa de texto. Clique fora ou pressione `Escape` para fechar.

::: tip
Você pode ativar **ao mesmo tempo** o clicar para ampliar e o texto pop-up na mesma imagem. Ao clicar, a imagem é ampliada para a tela inteira e o texto pop-up aparece ao lado da imagem ampliada.
:::

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/popup-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>
