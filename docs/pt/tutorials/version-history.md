---
source: 74493ff7b9e5
---

# Histórico de versões

O **Histórico** (ao lado de Compartilhar) guarda versões de uma apresentação para você voltar a elas e mostra o que mudou entre uma versão e a atual.

## Salvar e restaurar versões

1. Escolha **Histórico**.
2. Se quiser, digite um nome para a versão (é opcional) e clique em **Salvar**.
3. Para voltar a uma versão, clique em **Restaurar** ao lado dela.

Ao restaurar, a apresentação como estava logo antes é guardada como uma versão chamada **Antes de restaurar**, então também dá para desfazer uma restauração.

## Pontos de controle

Você não precisa salvar versões para poder voltar. Enquanto você edita, o Parallax guarda **pontos de controle**: a apresentação como estava antes das suas alterações, no máximo um a cada 10 minutos enquanto ela está mudando. Alterações feitas por coeditores, agentes de IA e pelo app para desktop também contam. Cada apresentação guarda os 30 pontos de controle mais recentes, e eles não contam para o limite de versões que você pode salvar. Desenhar nos slides durante a apresentação não cria um ponto de controle.

Para voltar a como a apresentação estava antes, abra o **Histórico**, encontre o ponto de controle de mais ou menos aquele momento e clique em **Comparar** para conferir ou em **Restaurar** para voltar a ele.

Uma versão também é salva antes da primeira alteração de um agente de IA depois de um tempo, para que as alterações dele também possam ser desfeitas por aqui (veja [Colaboradores de IA](./ai-collaborators.md)).

## Comparar versões

Compare duas versões quaisquer para ver exatamente o que mudou: quais slides foram adicionados ou removidos e quais elementos foram movidos, redimensionados ou tiveram o conteúdo alterado.

## Abrir a comparação

Há duas formas de comparar versões:

### A partir de snapshots

1. Abra a apresentação no editor.
2. Escolha **Histórico**.
3. Ao lado de cada snapshot salvo, clique em **Comparar**.
4. O visualizador de diferenças abre, comparando esse snapshot com o estado atual da apresentação.

### A partir do histórico do Git

1. Clique em **Sincronizar** no canto superior direito do editor e escolha **Histórico do Git…**.
2. Ao lado de cada commit, clique em **Comparar**.
3. O visualizador de diferenças abre, comparando a apresentação naquele commit com a sua versão atual.

::: tip
Salve um snapshot antes de fazer grandes alterações para sempre ter um ponto de comparação. Snapshots são gratuitos e instantâneos.
:::

## Ler o visualizador de diferenças

O visualizador de diferenças é uma janela dividida em dois painéis:

### Lista de slides (painel esquerdo)

Cada slide da apresentação aparece com um ponto colorido indicando o status:

| Cor | Significado |
|-------|---------|
| Verde | O slide foi adicionado (novo na versão atual) |
| Vermelho | O slide foi removido (existia só na versão antiga) |
| Âmbar | O slide foi modificado (elementos ou propriedades mudaram) |
| Cinza | O slide não mudou |

O cabeçalho mostra um resumo: o total de slides adicionados, removidos e modificados.

Clique em qualquer slide da lista para ver os detalhes no painel direito.

### Painel de detalhes (direita)

Para **slides modificados**, o painel mostra duas seções:

**Propriedades do slide** — alterações no próprio slide (cor de fundo, notas do apresentador, transição, rótulo de seção).

**Alterações nos elementos** — uma lista de todos os elementos que foram adicionados, removidos ou modificados. Cada item mostra:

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

O comparador classifica as alterações nos elementos nestas categorias:

| Status | Significado | Exemplo |
|--------|---------|---------|
| **adicionado** | O elemento existe na versão atual, mas não na antiga | Adicionou uma nova imagem |
| **removido** | O elemento existia na versão antiga, mas foi excluído | Removeu uma caixa de texto |
| **movido** | A posição (x, y) mudou | Arrastou um elemento para outro lugar |
| **redimensionado** | As dimensões (largura, altura) mudaram | Esticou uma imagem para deixá-la mais larga |
| **conteúdo alterado** | O conteúdo do elemento foi editado | Mudou o texto, trocou o src da imagem |
| **estilo alterado** | Propriedades visuais mudaram | Opacidade, cor de preenchimento, arredondamento da borda |

Se um elemento foi movido e redimensionado ao mesmo tempo, ele aparece como "movido" (a alteração espacial mais significativa). Alterações de conteúdo têm prioridade sobre alterações de estilo.

## Como funciona a correspondência

O comparador associa slides e elementos pelos IDs internos, não pela posição nem pelo conteúdo. Isso significa que:

- **Reordenar slides** não conta como alteração — o comparador reconhece que o slide 3 foi para a posição 1.
- **Reordenar elementos** (trazer para a frente / enviar para trás) altera o `zIndex`, o que aparece como mudança de estilo.
- **Duplicar um slide** cria um novo slide com novos IDs, então ele aparece como "adicionado" (e não como "cópia modificada de").

::: tip
Pequenas diferenças de ponto flutuante na posição (menos de 0,5px) são ignoradas para evitar ruído causado por arredondamentos ao arrastar.
:::

## Dicas

- **Conferência rápida depois de grandes edições**: salve um snapshot, faça suas alterações e compare para revisar tudo antes de apresentar.
- **Revise as alterações de um colega**: se alguém enviar alterações para o seu repositório compartilhado no GitHub, puxe o histórico do Git e compare o commit da pessoa com a sua versão local.
- **Encontre regressões**: se uma apresentação parecer diferente depois de restaurar um backup, compare para ver quais elementos mudaram de lugar.
