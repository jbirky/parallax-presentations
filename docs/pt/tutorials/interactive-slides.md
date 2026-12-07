---
source: 7801c92541a5
---

# Links e ações de clique e de passar o mouse

Crie slides que respondem a cliques e ao passar o mouse, como um site: botões que levam a outro slide, texto com link para um slide, abas que trocam o conteúdo exibido, elementos que aparecem ao clicar, rótulos que aparecem enquanto o ponteiro está sobre uma parte de um diagrama, cartões que viram e respostas que ficam verdes. As ações de clique e de passar o mouse funcionam na apresentação, em arquivos HTML exportados e em links de compartilhamento.

## Criar um link de texto para um slide

1. Clique duas vezes em um elemento de texto e selecione as palavras do link.
2. Clique em **Adicionar link** na barra de ferramentas de texto ou pressione `Ctrl+K`.
3. Escolha **Slide** no topo da caixa de diálogo, selecione o slide e clique em **Inserir**.

Links de slide apontam para o próprio slide, e não para a posição dele, por isso continuam funcionando quando você reordena os slides. Para criar um link para um endereço da web, escolha **Página web**.

## Ações de clique

Qualquer elemento pode fazer algo quando é clicado durante a apresentação:

1. Selecione o elemento.
2. No inspetor à direita, abra a aba **Animar** e localize **Interações**.
3. Escolha o que acontece em **Ao clicar**:

| Ao clicar | O que faz |
|----------|--------------|
| Ir para o slide | Vai para o slide escolhido |
| Próximo slide, Slide anterior | Avança ou volta um slide |
| Mostrar, ocultar ou alterar elementos | Mostra, oculta ou alterna outros elementos do mesmo slide, ou os coloca em [estados](#states) |
| Abrir página web | Abre um endereço `https://`, `http://` ou `mailto:`, em uma nova aba, a menos que você desmarque **Abrir em nova aba** |

Elementos com ação de clique exibem um pequeno selo azul na tela, como **↗ Slide** ou **◐ Mostrar/ocultar**, e os que têm ação de passar o mouse exibem **◑ Passar o mouse**.

Na apresentação, elementos clicáveis mostram um ponteiro e reagem quando o mouse passa sobre eles. **Estilo ao passar o mouse** define como: **Clarear** (o padrão), **Elevar**, **Aumentar** ou **Nada**. Também é possível chegar até eles com `Tab` e clicá-los com `Enter` ou `Space`.

Algumas observações:

- Uma ação de clique definida em um elemento agrupado vale para o grupo inteiro, então todas as partes de um botão agrupado funcionam.
- Incorporações HTML, sketches p5.js, vídeo, áudio, desenhos e plugins recebem os próprios cliques, por isso não aceitam ação de clique ou de passar o mouse. Um clique ou o mouse sobre outro elemento ainda pode mostrá-los ou ocultá-los.
- Uma imagem com **Clique para ampliar** ou **Texto pop-up** faz isso quando clicada. Desative essas opções para dar a ela outra ação de clique.
- Um link no texto de um elemento clicável é seguido no lugar da ação do elemento.

## Ações de passar o mouse

Um elemento também pode mostrar ou ocultar outros enquanto o ponteiro está sobre ele:

1. Selecione o elemento.
2. Em **Interações**, defina **Ao passar o mouse** como **Mostrar, ocultar ou alterar elementos**.
3. Defina cada elemento da lista como **Mostrar** ou **Ocultar**.

Na apresentação:

- O que o mouse mostra ou oculta volta ao normal quando o ponteiro sai do elemento. Isso acontece após um breve instante, para que o ponteiro possa atravessar um espaço até um cartão exibido, e o cartão continua visível enquanto o ponteiro estiver sobre ele.
- Chegar ao elemento com `Tab` também ativa a ação de passar o mouse.
- Em telas sensíveis ao toque, um toque ativa a ação e um segundo toque a desativa, assim como um toque em outro lugar. Se o elemento também tiver uma ação de clique, o toque executa a ação de clique.
- A ação de passar o mouse se sobrepõe ao que os cliques fizeram: um elemento ocultado por um clique aparece enquanto o mouse o mostra e volta a ficar oculto depois.

### Pontos interativos

Para adicionar um ponto interativo já configurado, abra **Inserir** na barra de ferramentas e, em **Interativo**, clique em **Ponto interativo**. Isso adiciona um marcador redondo e um cartão que aparece enquanto o ponteiro está sobre o marcador. Clique duas vezes no texto do cartão para editá-lo e arraste o marcador e o cartão para onde quiser. A caixa e o texto do cartão estão agrupados, por isso se movem juntos.

## Mostrar e ocultar elementos

**Mostrar, ocultar ou alterar elementos** lista tudo o que há no slide. Defina cada item como **Mostrar**, **Ocultar** ou **Alternar** (ao clicar), ou deixe em **—**. Um grupo conta como um item, e clicar em um nome seleciona o elemento. A lista de uma ação de passar o mouse não inclui o próprio elemento.

Para que algo apareça só ao clicar ou passar o mouse, selecione-o e marque **Oculto até que um clique ou o mouse o mostre**, por exemplo em uma resposta revelada por um botão "Mostrar resposta". Se nada no slide o mostrar, o painel avisa.

Na apresentação, os elementos surgem e somem gradualmente, e sempre que você volta a um slide ele recomeça como era.

## Abas

Para adicionar abas já configuradas:

1. Abra **Inserir** na barra de ferramentas e, em **Interativo**, abra **Abas**.
2. Clique em **2 abas**, **3 abas** ou **4 abas**.

Isso adiciona uma fileira de botões de aba sobre um painel. Clicar em uma aba mostra o texto dela, com uma barra abaixo da aba, e oculta o texto das outras. A aba 1 aparece primeiro.

- Para renomear uma aba, selecione-a e altere **Texto do rótulo** no painel Propriedades.
- Clique duas vezes no texto de uma aba para editá-lo.
- Para mover o componente inteiro, arraste uma caixa de seleção ao redor dele. As partes não são agrupadas, porque um grupo compartilha uma única ação de clique.

## Estados

Um elemento pode ter estados: outras aparências para as quais um clique ou o mouse o leva, com uma transição suave. Um estado pode mudar a posição, o tamanho, a rotação, a escala e a opacidade do elemento, virá-lo, mudar as cores de preenchimento, contorno e rótulo de uma forma, alterar os filtros de uma imagem e trazê-lo à frente de tudo. O estado de uma forma também pode transformá-la em outra forma, como um círculo que vira uma estrela: o contorno se transforma de um no outro.

### Gravar um estado

1. Selecione o elemento.
2. Em **Interações**, ao lado de **Estados**, clique em **+ Estado**. Uma barra acima do slide indica que o estado está sendo gravado.
3. Mova, redimensione, gire ou mude as cores do elemento na tela ou no painel Propriedades. Essas alterações vão para o estado, e o próprio elemento fica como estava. A caixa do estado também define quanto tempo ele **Leva**, a suavização (**Mola** passa um pouco do ponto), **Virar na horizontal**, **Virar na vertical**, **Escala** e **À frente de tudo** e, para uma forma, a **Forma** no estado (exceto linhas).
4. Clique em **Padrão**, clique em **Concluir** ou pressione `Esc` para parar.

Clique no nome de um estado para gravar mais alterações nele e em **Padrão** para editar o próprio elemento. **Começa como** define o estado em que ele fica sempre que o slide é aberto. **Limpar alterações** esvazia um estado, e **Excluir estado** o remove. Um elemento pode ter até 8 estados.

### Colocar elementos em estados

Com **Ao clicar** ou **Ao passar o mouse** definido como **Mostrar, ocultar ou alterar elementos**, a lista abaixo tem uma seção **Estados** com cada elemento que tem estados, incluindo este. Escolha o estado em que um clique ou o mouse o coloca, ou **Padrão**. Um clique também pode **Alternar** um estado (entre ele e **Padrão**) ou ir para o **Próximo estado** em sequência. O estado definido pelo mouse volta ao normal quando o mouse sai, assim como o que ele mostra e oculta.

Na apresentação, cada estado entra com o próprio tempo e suavização e volta para **Padrão** com o tempo do estado que está deixando. Sempre que você volta a um slide, os elementos recomeçam no primeiro estado. Com a redução de movimento ativada nas configurações do sistema do espectador, os estados mudam instantaneamente.

### Mudar estados passo a passo

Um elemento também pode mudar de estado conforme você avança pelo slide com `→`, `Space` ou um passador de slides, como um fragmento:

1. Selecione o elemento, que precisa ter pelo menos um estado.
2. Em **Estados**, clique em **+ Etapa**. Aparece uma linha **Na etapa 1 → Estado**.
3. Defina o número da etapa e o estado para o qual ele vai nessa etapa, ou **Padrão**.

As etapas são contadas junto com os fragmentos do slide: um elemento que muda de estado na etapa 2 faz isso no mesmo toque que os fragmentos de número 2. Uma etapa sem fragmentos recebe um toque próprio. Voltar uma etapa desfaz a mudança, e voltar ao slide a partir do seguinte o mostra como estava no fim. A **Linha do tempo** lista as mudanças de estado com os fragmentos de cada etapa, marcadas com ◆, e um PDF tem uma página para cada etapa, com os elementos nos estados daquele momento.

### Modelos com estados

- **Interativo ▾ → Cartão virável** adiciona uma frente e um verso que viram, em 3D, ao clicar. Eles são agrupados, e clicar no cartão seleciona a face visível: altere o texto com **Texto do rótulo**. Para editar o verso, escolha o nome do cartão em **Mostrar na tela**, que mostra o slide depois que o cartão é clicado.
- **Interativo ▾ → Respostas de quiz** adiciona uma pergunta e três respostas. Clicar na primeira a deixa verde, e as outras ficam vermelhas.
- **Ampliar ao clicar**, em **Estados** de um elemento que ainda não tem nenhum, adiciona um estado **Ampliado** que leva o elemento para o centro do slide, maior e à frente, e um clique que o alterna.

## Linhas do tempo de eventos

Um elemento de linha do tempo desenha eventos datados ao longo de uma linha.

1. Abra **Diagramas** na barra de ferramentas e clique em **Linha do tempo**.
2. Selecione-a e, no painel à direita, defina as datas de **Início** e **Fim** e o **Espaçamento das marcas** (Auto ou a cada 1, 10, 100 ou 1000 anos; períodos longos passam a usar anos inteiros).
3. Em **Eventos**, dê a cada um uma data, um **Rótulo** e, se quiser, uma descrição e uma imagem, e coloque-o acima ou abaixo da linha.

Na apresentação, clicar em um evento que tenha uma imagem ou uma **Descrição detalhada (mostrada ao ampliar)** o abre sobre a linha do tempo, em tamanho maior; clique de novo para fechar. As cores de **Linha**, **Pontos** e do texto e o **Tamanho da fonte** ficam no mesmo painel.

## Editar slides com elementos ocultos

Em um slide em que cliques ou o mouse mostram ou ocultam elementos ou mudam estados, a barra **Mostrar na tela** acima do slide define o que a tela exibe:

- **Ao abrir**: o slide antes de qualquer clique ou passagem do mouse, que é o padrão
- O nome de um elemento clicável, como **Aba 2**: o slide depois desse clique
- **Mouse sobre:** e o nome de um elemento, como **Mouse sobre: i**: o slide enquanto o ponteiro está sobre esse elemento
- **Tudo**: todos os elementos, com os que começam ocultos esmaecidos, e cada um como é, e não em um estado

Os elementos aparecem no estado em que estariam, exceto o selecionado, que aparece como é para que você possa editá-lo. Selecionar uma aba ou o marcador de um ponto interativo muda para a visualização correspondente, para que você possa editar o texto de cada aba ou o cartão de um ponto interativo sem os outros por cima. Isso só altera o que o editor exibe e não é salvo na apresentação.

## Onde as ações de clique e de passar o mouse funcionam

| Onde | Ações de clique e de passar o mouse |
|-------|---------------|
| Apresentar | Sim |
| Exportar HTML, Exportar HTML offline | Sim |
| Links de compartilhamento, GitHub Pages | Sim |
| Exportar PDF | Links de slide e ações de clique levam à página certa, e ações de página web viram links da web. Cada slide é impresso como abre, sem efeitos de passar o mouse, e cada elemento em seu primeiro estado; cada etapa ganha uma página. |
| Exportar PPTX | Não |

**Pré-visualizar slide** mostra apenas o slide atual, por isso é bom para testar mostrar e ocultar, mas links para outros slides não levam a lugar nenhum ali.

::: tip
Na apresentação, a barra de endereço mostra o slide atual como `#/s-…` em vez de um número. Esse endereço aponta para o mesmo slide mesmo depois de você reordenar a apresentação, então é seguro compartilhá-lo.
:::

Ao excluir um slide para o qual algo aponta, o Parallax pede confirmação antes. Duplicar slides, importar slides de outra apresentação e criar uma apresentação a partir de um modelo mantêm os links e as ações de mostrar/ocultar funcionando.
