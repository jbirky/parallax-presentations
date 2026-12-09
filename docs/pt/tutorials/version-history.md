---
source: a51aa2de9640
---

# Histórico de versões

**Histórico** (ao lado de Compartilhar) guarda versões de uma apresentação para você voltar a elas e mostra o que mudou entre uma versão e o estado atual.

## Salvar e restaurar versões

1. Escolha **Histórico**.
2. Se quiser, digite um nome para a versão (é opcional) e clique em **Salvar**.
3. Para voltar a uma versão, clique em **Restaurar** ao lado dela.

Uma versão também é salva antes da primeira alteração de um agente de IA depois de um tempo, para que essas alterações também possam ser desfeitas por aqui (veja [Colaboradores de IA](./ai-collaborators.md)).

## Comparar versões

Compare quaisquer duas versões para ver exatamente o que mudou: quais slides foram adicionados ou removidos e quais elementos foram movidos, redimensionados ou tiveram o conteúdo atualizado.

## Abrir a comparação

Há duas formas de comparar versões:

### A partir dos instantâneos

1. Abra sua apresentação no editor.
2. Escolha **Histórico**.
3. Ao lado de cada instantâneo salvo, clique em **Comparar**.
4. O visualizador de diferenças é aberto, comparando esse instantâneo com o estado atual da apresentação.

### A partir do histórico do git

1. Clique em **Sincronizar** no canto superior direito do editor e escolha **Histórico do Git…**.
2. Ao lado de cada commit, clique em **Comparar**.
3. O visualizador de diferenças é aberto, comparando a apresentação naquele commit com a sua versão atual.

::: tip
Salve um instantâneo antes de fazer grandes alterações para ter sempre um ponto de comparação. Instantâneos são gratuitos e instantâneos de criar.
:::

## Ler o visualizador de diferenças

O visualizador de diferenças é uma janela dividida em dois painéis:

### Lista de slides (painel esquerdo)

Cada slide da apresentação aparece com um ponto colorido que indica seu status:

| Cor | Significado |
|-------|---------|
| Verde | O slide foi adicionado (novo na versão atual) |
| Vermelho | O slide foi removido (existia apenas na versão antiga) |
| Âmbar | O slide foi modificado (elementos ou propriedades mudaram) |
| Cinza | O slide não mudou |

O cabeçalho mostra um resumo: o total de slides adicionados, removidos e modificados.

Clique em qualquer slide da lista para ver os detalhes no painel direito.

### Painel de detalhes (direita)

Para **slides modificados**, o painel mostra duas seções:

**Propriedades do slide** — alterações no próprio slide (cor de fundo, notas do apresentador, transição, rótulo da seção).

**Alterações nos elementos** — uma lista de todos os elementos adicionados, removidos ou modificados. Cada item mostra:

- Um ícone que indica o tipo de alteração (movimento, redimensionamento, edição de conteúdo, mudança de estilo)
- O tipo do elemento (texto, imagem, forma etc.)
- Um selo de status

Clique em qualquer linha de alteração de elemento para expandi-la e ver as diferenças de cada propriedade, por exemplo:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Categorias de alteração

As alterações nos elementos são classificadas nestas categorias:

| Status | Significado | Exemplo |
|--------|---------|---------|
| **added** | O elemento existe na versão atual, mas não na antiga | Adicionou uma nova imagem |
| **removed** | O elemento existia na versão antiga, mas foi excluído | Removeu uma caixa de texto |
| **moved** | A posição (x, y) mudou | Arrastou um elemento para outro lugar |
| **resized** | As dimensões (largura, altura) mudaram | Esticou uma imagem para ficar mais larga |
| **content-changed** | O conteúdo do elemento foi editado | Alterou o texto, trocou o src da imagem |
| **style-changed** | Propriedades visuais mudaram | Opacidade, cor de preenchimento, arredondamento da borda |

Se um elemento foi movido e redimensionado, ele aparece como "moved" (a alteração espacial mais significativa). Alterações de conteúdo têm prioridade sobre alterações de estilo.

## Como a correspondência funciona

A comparação associa slides e elementos pelos IDs internos, e não pela posição ou pelo conteúdo. Isso significa que:

- **Reordenar slides** não conta como alteração — a comparação reconhece que o slide 3 foi para a posição 1.
- **Reordenar elementos** (trazer para a frente / enviar para trás) altera o `zIndex`, o que aparece como mudança de estilo.
- **Duplicar um slide** cria um novo slide com novos IDs, então ele aparece como "added" (e não como "cópia modificada de").

::: tip
Pequenas diferenças de posição em ponto flutuante (menos de 0,5px) são ignoradas para evitar ruído causado por arredondamentos ao arrastar.
:::

## Dicas

- **Verificação rápida após grandes edições**: salve um instantâneo, faça as alterações e depois compare para revisar tudo antes de apresentar.
- **Revisar as alterações de um colega**: se alguém enviar alterações para o repositório compartilhado no GitHub, puxe o histórico do git e compare o commit dessa pessoa com a sua versão local.
- **Encontrar regressões**: se uma apresentação ficar diferente depois de restaurar um backup, compare para ver quais elementos mudaram de lugar.
