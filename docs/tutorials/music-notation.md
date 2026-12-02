# Music notation

Put a melody, a scale, a chord progression or a piano piece on a slide, engraved on staves. You write it in [ABC notation](https://abcnotation.com/wiki/abc:standard:v2.1), the plain-text format used by folk-tune collections, so a tune from one pastes in as it is. While you present, the score can appear a measure or a line at a time, and a play button plays it with each note lighting up as it sounds.

## Making one

1. Open **Diagrams** in the toolbar and click **Music notation**.
2. The editor opens with a melody that has lyrics. Edit the text on the left, or pick another score from **Start from…**: a major scale, a I–IV–V–I chord progression, a minuet on a grand staff, note values and rests, dynamics and articulation, or a folk tune with repeats and first and second endings.
3. Click **Play** to hear it, then **Insert**.

The score redraws as you type. If a line can't be read, the box under the text says which line and why.

To change it later, double-click the score or select it and click **Edit Score…** in the right panel.

## Writing a score

A header, one field a line, ending with the key, and then the music:

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Field | Means |
|---|---|
| `T:` | The title (a second `T:` is a subtitle) |
| `C:` | The composer, at the right |
| `M:` | The meter: `4/4`, `3/4`, `6/8`, `C` (common time), `C\|` (cut time) |
| `L:` | How long a plain note is: `1/4` makes `C` a quarter note, `1/8` an eighth |
| `Q:` | The tempo, shown above the score and used for playing: `Q:1/4=120`, or `Q:"Allegro" 1/4=120` |
| `K:` | The key, last: `C`, `G`, `Bb`, `F#m`, `D dor` (modes too). Add `bass`, `alto`, `tenor` or `treble-8` for another clef |

Each line of music becomes a line of the score.

### Notes

| You write | You get |
|---|---|
| `C D E F G A B` | The octave from middle C up |
| `c d e` · `c'` · `C,` | An octave higher · two higher · one lower |
| `^F` `_B` `=E` `^^F` | Sharp, flat, natural, double sharp |
| `A2` `A/` `A3/2` `A/4` | Twice as long, half, one and a half, a quarter |
| `A>B` · `A<B` | A dotted and B short · the other way round |
| `z` `z2` `Z` | Rests; `Z` rests for the whole measure |
| `[CEG]2` | A chord |
| `A-A` | A tie |
| `(ABc)` | A slur |
| `(3ABc` | A triplet (`(5` and the like too) |

Notes written together without a space are beamed: `ABcd` is one group of four eighths, `AB cd` two pairs. Accidentals are shown as you write them and last to the end of the measure, as in printed music. The key's sharps and flats are applied for you.

### Bars, repeats and endings

`|` a bar line, `||` a double bar, `|]` the end, `|:` and `:|` repeats (`::` both at once). Endings: `|1 … :|2 … ||`.

### Chord symbols, words and markings

- `"Am7"A` puts a chord symbol above the note; `"^rit."A` puts text above it, `"_dolce"A` below.
- Before a note: `.A` staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Dynamics: `!pp!`, `!p!`, `!mp!`, `!mf!`, `!f!`, `!ff!`, `!sfz!` and the like, under the staff.
- Hairpins: `!<(!` where a crescendo starts and `!<)!` where it ends; `!>(!` and `!>)!` for a diminuendo.
- `w:` under a line of music gives its lyrics, a syllable a note: hyphens split a word between notes, `_` holds a syllable over another note, `*` skips a note, and `|` jumps to the next measure.

### More than one staff

Name each voice with `V:`, then start each of its lines with `[V:name]`:

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

A treble voice over a bass voice is joined by a brace as a grand staff, with bar lines through both. Other groups, such as a choir's four parts, are joined by a bracket. `name="Soprano"` labels a staff.

A `K:` or `M:` line between lines of music changes the key or meter from there on, and `K: bass` changes the clef.

Grace notes (`{g}`) and voice overlays (`&`) aren't drawn yet.

## Looks

- **Colors**: for a dark slide or a light one. A new score matches the slide it's on.
- **Note names**: letters (C D E, with sharps and flats) or solfège (do re mi) under each note, for teaching to read music.

## Revealing it step by step

In the editor's **Steps**, choose **By measure** or **By line**. Each click then shows the next measure (or line) on every staff at once. **Fade the earlier steps** dims what's already shown.

Click **Preview build** to step through it as the presented slide will (→ and ←). **First step at slide step**, in the right panel, places the steps among the slide's other animations.

The canvas always shows the whole score. In a PDF, each step gets its own page.

## Playing it

**Play** in the editor plays the score at its `Q:` tempo (100 quarter notes a minute without one), lighting each note as it sounds. Repeats and first and second endings are played as written, and tied notes are held.

While presenting, a round play button sits at the score's top right corner. Click it to play, and again to stop. Moving to another slide stops it too. Untick **Play button when presenting** in the right panel to leave it off. Keys still only change slides.

## Copying it out

- **Copy ABC**, in the right panel or the editor, copies the source for MuseScore (through its ABC import), EasyABC or abcjs.
- **SVG**, in the editor, copies the drawing as an SVG file's text.
- **PowerPoint (.pptx)** export puts the score on its slide as an image.
