---
source: 86b5621bb5c5
---

# Enquetes com o público

Faça uma pergunta em um slide e deixe o público responder pelo celular: escolhendo entre as suas respostas, digitando um número, dando uma nota em uma escala ou enviando palavras para uma nuvem de palavras. O público também pode votar em qual slide vem a seguir, fazer perguntas a você e negociar em um jogo de mercado. As respostas aparecem no slide enquanto você fala, os gráficos podem plotá-las e um quiz revela a resposta correta quando você quiser. As enquetes recebem votos em **Apresentar ao vivo**, na versão em nuvem do Parallax.

## Adicionar uma enquete

1. Abra **Inserir** na barra de ferramentas e, em **Interativo**, escolha **Enquete com o público** e depois **Enquete**, **Quiz com resposta correta**, **Palpite numérico**, **Escala de avaliação**, **Nuvem de palavras**, **Perguntas e respostas** ou **Jogo de mercado**.
2. No painel à direita, escreva a pergunta e as respostas. Uma enquete tem de 2 a 10 respostas.
3. Marque **Correta** ao lado de uma resposta para transformar a enquete em um quiz. Um quiz pode ter mais de uma resposta correta.

| Configuração | O que faz |
| --- | --- |
| **Permitir escolher várias** | Quem vota pode escolher mais de uma resposta |
| **Mostrar votos** | **À medida que chegam** desenha as barras enquanto a votação está aberta; **Quando a votação fechar** as mantém ocultas até lá |
| **Tamanho do texto** | O tamanho da pergunta e das respostas |
| **Fecha na etapa** / **Primeira etapa** | Qual dos cliques do slide fecha a votação (um quiz mostra a resposta no clique seguinte) |

Um slide faz uma enquete por vez: se tiver duas, só a primeira recebe votos.

## Enquetes numéricas

Uma enquete numérica pede um número a cada pessoa: um palpite, uma estimativa ou o máximo que ela pagaria. Defina **Responder com** como **Um número** e depois:

| Configuração | O que faz |
| --- | --- |
| **Mínimo** / **Máximo** | O intervalo em que as respostas podem estar; o gráfico do slide cobre esse intervalo |
| **Antes** / **Depois** | Unidades escritas em volta de cada número, como `$` ou ` km` |
| **Resposta correta** | Opcional. Transforma a enquete em um quiz, marcado no gráfico quando você a revela |

O slide mostra como as respostas se distribuem, com a mediana. Os celulares mostram uma caixa para digitar o número.

## Avaliações

Uma avaliação pede a cada pessoa um ponto em uma escala, como de 1 a 5. Defina **Responder com** como **Uma avaliação**, escolha a **Escala** (de 1 a 3 até 0 a 10) e diga o que significam o **Extremo inferior** e o **Extremo superior**. O slide mostra uma barra para cada ponto, com a média. Os celulares mostram os pontos como botões.

## Nuvens de palavras

Uma nuvem de palavras pede palavras ou frases curtas (até 40 caracteres). Defina **Responder com** como **Palavras** e escolha quantas cada pessoa pode enviar (de 1 a 5). Quanto mais comum a palavra, maior ela aparece; letras maiúsculas não tornam uma palavra diferente.

**Aprovar palavras antes de mostrar** vem ligado. Em Apresentar ao vivo, uma palavra fica fora da tela até você aprová-la:

1. No editor, escolha **Revisar** na barra vermelha **AO VIVO**.
2. Abra a página de revisão no celular pelo QR code ou neste computador, em uma tela que o público não veja.
3. Escolha **Aprovar** ou **Ocultar** para cada palavra, ou **Aprovar todas**. Uma palavra aprovada continua aprovada se mais pessoas a enviarem.

O slide mostra quantas palavras estão aguardando. Com a aprovação desligada, as palavras aparecem conforme chegam, e você ainda pode ocultar qualquer uma pela página de revisão. Qualquer pessoa com o link da página de revisão pode aprovar palavras, então não o mostre ao público. Ele deixa de funcionar quando a sessão termina.

## Deixar o público escolher o próximo slide

Cada resposta de uma enquete pode levar a um slide, como dois temas para explorar. Crie os slides aos quais ela pode levar, marque **As respostas escolhem o próximo slide** na enquete e escolha um slide em **Vai para** para cada resposta.

Em Apresentar ao vivo, o primeiro clique fecha a votação e marca a vencedora; o seguinte vai para o slide dela. Em caso de empate, vale a primeira das empatadas. Em qualquer outro modo de apresentação, clicar em uma resposta leva ao slide dela, então uma apresentação compartilhada pode ser explorada no ritmo de quem lê.

## Perguntas do público

Adicione **Perguntas e respostas** a um slide. A partir do momento em que Apresentar ao vivo começa, os celulares podem fazer perguntas e votar nas perguntas dos outros, seja qual for o slide na tela. O slide de Perguntas e respostas lista as perguntas, as mais votadas primeiro. Uma apresentação usa o seu primeiro Perguntas e respostas.

**Aprovar perguntas antes de mostrar** vem ligado. Escolha **Revisar** na barra **AO VIVO** para aprovar ou ocultar perguntas e para marcá-las como **Respondida**, o que as tira do slide. Cada pessoa pode ter 5 perguntas aguardando ou na tela ao mesmo tempo.

## O jogo de mercado

Um jogo de mercado é um leilão duplo para a sala de aula. Cada celular vira um **comprador**, com um valor privado para uma unidade, ou um **vendedor**, com um custo privado para produzi-la, sorteado dentro do intervalo que você definir. Os compradores enviam o máximo que pagariam (no máximo o seu valor) e os vendedores o mínimo que aceitariam (no mínimo o seu custo). As ordens ficam ocultas enquanto o mercado está aberto.

1. O primeiro clique fecha o mercado. Ele combina as ofertas mais altas com os preços mais baixos enquanto se cruzam, a um único **preço** no meio, e o slide mostra a oferta, a demanda e esse preço. Os celulares informam se a pessoa negociou e quanto ganhou.
2. O clique seguinte desenha os valores e custos reais, o preço de **equilíbrio** e quanto dos ganhos possíveis o mercado obteve.

Para outra rodada, duplique o slide: todos recebem um novo papel. Um gráfico pode plotar `quantity`, `bid`, `ask`, `value` e `cost` de um mercado.

## Plotar as respostas

Um gráfico pode plotar as respostas de qualquer enquete e as desenha conforme chegam durante Apresentar ao vivo.

- **O mais rápido:** selecione uma enquete numérica e escolha **Adicionar um gráfico das respostas**. O gráfico do novo slide ordena as respostas, cada uma contra quantas pessoas responderam pelo menos aquele valor. Se a pergunta for o máximo que cada pessoa pagaria, ele desenha a curva de demanda do seu próprio público.
- **Seu próprio gráfico:** no editor de gráficos, escolha **+ Dados** e selecione a enquete em **Respostas da enquete**.

| Enquete | Colunas |
| --- | --- |
| Número | `answer`, `at_least` e `at_most`: quantos responderam aquele valor ou mais, ou menos |
| Número (histograma) | `from`, `to` e `count`: desenhe como barras de `from` até `to` |
| Opções | `option` (1, 2, 3…), `label`, `votes` e `share` (percentual) |
| Avaliação | `value` (cada ponto), `count` e `share` (percentual) |
| Nuvem de palavras | `rank` (1 para a mais comum), `word` e `count`; só as palavras na tela |
| Mercado | `quantity`, `bid` e `ask` (ordenados) e, depois de revelados, `value` e `cost` |

O editor desenha esses dados a partir de respostas de exemplo fictícias. Em Apresentar ao vivo, o gráfico começa vazio e vai se preenchendo conforme as pessoas respondem, ampliando os eixos para caber as respostas, a menos que você tenha movido a visualização. Uma enquete que só mostra os votos quando a votação fecha mantém os gráficos vazios até lá. Adicione equações ao mesmo gráfico para comparar a turma com um modelo.

## Receber votos

1. Abra o menu ao lado de **Apresentar** e escolha **Apresentar ao vivo**. A apresentação abre em uma nova janela.
2. Vá até um slide com enquete. Ele mostra um QR code, um endereço curto e um código de seis caracteres, e a votação abre.
3. O público escaneia o código, ou digita o endereço, e toca em uma resposta. É possível mudá-la até a votação fechar.
4. Pressione → (ou o seu passador) para fechar a votação. Em um quiz, pressione de novo para mostrar a resposta correta.

O selo no canto superior direito da janela de apresentação mostra o código da sessão e quantos celulares estão conectados. Voltar a uma enquete a reabre, com os votos que ela já tem; mudar as respostas dela reinicia os votos. Quando terminar, escolha **Encerrar sessão ao vivo** no mesmo menu.

## Resultados depois de uma sessão

Abra o menu ao lado de **Apresentar** e escolha **Resultados das enquetes…** para ver o que foi respondido e perguntado em cada sessão dos últimos 30 dias. **Baixar CSV** salva as respostas de uma sessão como um arquivo de planilha, uma linha por resposta, com o status de revisão de cada palavra ou pergunta, os votos de cada pergunta e o valor ou custo privado de cada ordem do mercado. O arquivo não informa quem deu cada resposta nem quando.

## O que o público vê

A página no celular mostra só a pergunta atual, com botões grandes para responder, ou caixas para um número ou palavras. Não é preciso conta nem aplicativo. Depois que a votação fecha, ela mostra os resultados (em uma nuvem de palavras, as palavras na tela) e, em um quiz, se a pessoa acertou (ou o quanto o número dela ficou longe).

Quem abre o link de **Apresentar ao vivo** para acompanhar os seus slides vê cada enquete com um link para responder; essa cópia nunca inclui as respostas corretas de um quiz.

## Privacidade e limites

- Os votos são anônimos. Quem apresenta vê quantas pessoas escolheram cada resposta e os números, avaliações, palavras, perguntas e ordens enviados, mas não quem os enviou.
- Cada celular tem um voto, que é substituído se ele responder de novo. Uma pessoa determinada, com vários dispositivos ou navegadores, pode votar mais de uma vez.
- No plano Free, até 50 celulares podem votar em uma sessão; os planos pagos permitem 500.
- Uma sessão termina quando você a encerra ou após 12 horas sem atividade. As sessões e os votos delas são excluídos após 30 dias.

## Fora de uma sessão ao vivo

Em um link compartilhado, em um arquivo HTML exportado ou em um PDF, uma enquete mostra a pergunta e as respostas, ou com o que responder. Um quiz mostra a resposta correta com um clique (em uma página própria no PDF). Os gráficos das respostas avisam que elas aparecem em Apresentar ao vivo. A versão auto-hospedada e o aplicativo para desktop não recebem votos.
