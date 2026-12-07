---
source: 6bac49c3fe58
---

# Notação musical

Coloque em um slide uma melodia, uma escala, uma progressão de acordes ou uma peça para piano, gravada em pautas. Você a escreve em [notação ABC](https://abcnotation.com/wiki/abc:standard:v2.1), o formato de texto simples usado em coletâneas de música folclórica, então uma melodia de uma delas pode ser colada como está. Durante a apresentação, a partitura pode aparecer um compasso ou uma linha de cada vez, e um botão de reprodução a toca, iluminando cada nota enquanto soa.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Notação musical**.
2. O editor abre com uma melodia com letra. Edite o texto à esquerda ou escolha outra partitura em **Começar de…**: uma escala maior, uma progressão de acordes I–IV–V–I, um minueto em pauta dupla, valores de notas e pausas, dinâmica e articulação, ou uma melodia folclórica com ritornelos e primeira e segunda casas.
3. Clique em **Tocar** para ouvir e depois em **Inserir**.

A partitura é redesenhada enquanto você digita. Se uma linha não puder ser lida, a caixa abaixo do texto diz qual linha e por quê.

Para alterá-la depois, clique duas vezes na partitura ou selecione-a e clique em **Editar partitura…** no painel à direita.

## Como escrever uma partitura

Um cabeçalho, com um campo por linha e terminando com a tonalidade, e depois a música:

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Campo | Significado |
|---|---|
| `T:` | O título (um segundo `T:` é um subtítulo) |
| `C:` | O compositor, à direita |
| `M:` | A fórmula de compasso: `4/4`, `3/4`, `6/8`, `C` (quaternário), `C\|` (alla breve) |
| `L:` | A duração de uma nota simples: `1/4` faz de `C` uma semínima, `1/8` uma colcheia |
| `Q:` | O andamento, mostrado acima da partitura e usado na reprodução: `Q:1/4=120` ou `Q:"Allegro" 1/4=120` |
| `K:` | A tonalidade, por último: `C`, `G`, `Bb`, `F#m`, `D dor` (modos também). Adicione `bass`, `alto`, `tenor` ou `treble-8` para outra clave |

Cada linha de música vira uma linha da partitura.

### Notas

| Você escreve | Você obtém |
|---|---|
| `C D E F G A B` | A oitava a partir do dó central |
| `c d e` · `c'` · `C,` | Uma oitava acima · duas acima · uma abaixo |
| `^F` `_B` `=E` `^^F` | Sustenido, bemol, bequadro, dobrado sustenido |
| `A2` `A/` `A3/2` `A/4` | O dobro da duração, a metade, uma vez e meia, um quarto |
| `A>B` · `A<B` | A pontuada e B curta · o contrário |
| `z` `z2` `Z` | Pausas; `Z` é pausa de compasso inteiro |
| `[CEG]2` | Um acorde |
| `A-A` | Uma ligadura de prolongamento |
| `(ABc)` | Uma ligadura de expressão |
| `(3ABc` | Uma tercina (`(5` e similares também) |

Notas escritas juntas, sem espaço, são unidas por barra: `ABcd` é um grupo de quatro colcheias, `AB cd` são dois pares. Os acidentes aparecem como você os escreve e valem até o fim do compasso, como na música impressa. Os sustenidos e bemóis da tonalidade são aplicados automaticamente.

### Barras, ritornelos e casas

`|` uma barra de compasso, `||` uma barra dupla, `|]` o final, `|:` e `:|` ritornelos (`::` os dois ao mesmo tempo). Casas: `|1 … :|2 … ||`.

### Cifras, letras e indicações

- `"Am7"A` coloca uma cifra acima da nota; `"^rit."A` coloca um texto acima dela, `"_dolce"A` abaixo.
- Antes de uma nota: `.A` staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Dinâmica: `!pp!`, `!p!`, `!mp!`, `!mf!`, `!f!`, `!ff!`, `!sfz!` e similares, abaixo da pauta.
- Forquilhas: `!<(!` onde um crescendo começa e `!<)!` onde termina; `!>(!` e `!>)!` para um diminuendo.
- `w:` abaixo de uma linha de música dá a letra dela, uma sílaba por nota: hífens dividem uma palavra entre notas, `_` estende uma sílaba por outra nota, `*` pula uma nota e `|` salta para o próximo compasso.

### Mais de uma pauta

Dê um nome a cada voz com `V:` e comece cada uma de suas linhas com `[V:nome]`:

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

Uma voz em clave de sol sobre uma voz em clave de fá é unida por uma chave, formando uma pauta dupla, com barras de compasso atravessando as duas. Outros grupos, como as quatro vozes de um coral, são unidos por um colchete. `name="Soprano"` dá um rótulo a uma pauta.

Uma linha `K:` ou `M:` entre linhas de música muda a tonalidade ou a fórmula de compasso dali em diante, e `K: bass` muda a clave.

Apojaturas (`{g}`) e sobreposições de vozes (`&`) ainda não são desenhadas.

## Aparência

- **Cores**: para um slide escuro ou claro. Uma partitura nova combina com o slide em que está.
- **Nomes das notas**: letras (C D E, com sustenidos e bemóis) ou solfejo (dó ré mi) abaixo de cada nota, para ensinar a ler música.

## Revelar passo a passo

Em **Etapas**, no editor, escolha **Por compasso** ou **Por linha**. Cada clique mostra então o próximo compasso (ou linha) em todas as pautas ao mesmo tempo. **Esmaecer as etapas anteriores** escurece o que já foi mostrado.

Clique em **Pré-visualizar etapas** para percorrê-las como no slide apresentado (→ e ←). **Primeira etapa na etapa do slide**, no painel à direita, posiciona as etapas entre as outras animações do slide.

A tela sempre mostra a partitura inteira. Em um PDF, cada etapa ganha sua própria página.

## Reprodução

**Tocar**, no editor, toca a partitura no andamento de `Q:` (100 semínimas por minuto, se não houver), iluminando cada nota enquanto soa. Ritornelos e primeira e segunda casas são tocados como escritos, e notas ligadas são sustentadas.

Durante a apresentação, um botão redondo de reprodução fica no canto superior direito da partitura. Clique nele para tocar e de novo para parar. Passar para outro slide também para a reprodução. Desmarque **Botão de reprodução ao apresentar** no painel à direita para não exibi-lo. As teclas continuam apenas mudando de slide.

## Exportar

- **Copiar ABC**, no painel à direita ou no editor, copia o código-fonte para o MuseScore (pela importação de ABC), EasyABC ou abcjs.
- **SVG**, no editor, copia o desenho como o texto de um arquivo SVG.
- A exportação para **PowerPoint (.pptx)** coloca a partitura no slide como imagem.
