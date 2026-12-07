---
source: 6bac49c3fe58
---

# Notation musicale

Placez une mélodie, une gamme, une grille d’accords ou une pièce pour piano sur une diapositive, gravée sur des portées. Vous l’écrivez en [notation ABC](https://abcnotation.com/wiki/abc:standard:v2.1), le format texte des recueils d’airs traditionnels : un air tiré de l’un d’eux se colle tel quel. Pendant la présentation, la partition peut apparaître mesure par mesure ou ligne par ligne, et un bouton de lecture la joue en allumant chaque note au moment où elle sonne.

## En créer une

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Notation musicale**.
2. L’éditeur s’ouvre avec une mélodie accompagnée de paroles. Modifiez le texte à gauche ou choisissez une autre partition dans **Partir de…** : une gamme majeure, une grille d’accords I–IV–V–I, un menuet sur un système de piano, des valeurs de notes et des silences, des nuances et des articulations, ou un air traditionnel avec reprises et première et deuxième fois.
3. Cliquez sur **Lire** pour l’écouter, puis sur **Insérer**.

La partition se redessine pendant la saisie. Si une ligne est illisible, l’encadré sous le texte indique laquelle et pourquoi.

Pour la modifier plus tard, double-cliquez sur la partition, ou sélectionnez-la et cliquez sur **Modifier la partition…** dans le panneau de droite.

## Écrire une partition

Un en-tête, un champ par ligne, qui se termine par la tonalité, puis la musique :

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Champ | Signification |
|---|---|
| `T:` | Le titre (un second `T:` donne un sous-titre) |
| `C:` | Le compositeur, à droite |
| `M:` | La mesure : `4/4`, `3/4`, `6/8`, `C` (C barré non, 4/4), `C\|` (alla breve) |
| `L:` | La durée d’une note simple : `1/4` fait de `C` une noire, `1/8` une croche |
| `Q:` | Le tempo, affiché au-dessus de la partition et utilisé pour la lecture : `Q:1/4=120`, ou `Q:"Allegro" 1/4=120` |
| `K:` | La tonalité, en dernier : `C`, `G`, `Bb`, `F#m`, `D dor` (modes compris). Ajoutez `bass`, `alto`, `tenor` ou `treble-8` pour une autre clé |

Chaque ligne de musique devient une ligne de la partition.

### Notes

| Vous écrivez | Vous obtenez |
|---|---|
| `C D E F G A B` | L’octave à partir du do central |
| `c d e` · `c'` · `C,` | Une octave plus haut · deux plus haut · une plus bas |
| `^F` `_B` `=E` `^^F` | Dièse, bémol, bécarre, double dièse |
| `A2` `A/` `A3/2` `A/4` | Deux fois plus long, la moitié, une fois et demie, un quart |
| `A>B` · `A<B` | A pointé et B bref · l’inverse |
| `z` `z2` `Z` | Silences ; `Z` dure toute la mesure |
| `[CEG]2` | Un accord |
| `A-A` | Une liaison de prolongation |
| `(ABc)` | Une liaison d’expression |
| `(3ABc` | Un triolet (`(5` et autres aussi) |

Les notes écrites à la suite sans espace sont ligaturées : `ABcd` forme un groupe de quatre croches, `AB cd` deux paires. Les altérations s’affichent comme vous les écrivez et valent jusqu’à la fin de la mesure, comme dans une partition imprimée. Les dièses et bémols de l’armure sont appliqués automatiquement.

### Barres, reprises et fins alternatives

`|` une barre de mesure, `||` une double barre, `|]` la barre finale, `|:` et `:|` des reprises (`::` les deux à la fois). Fins alternatives : `|1 … :|2 … ||`.

### Symboles d’accords, paroles et indications

- `"Am7"A` place un symbole d’accord au-dessus de la note ; `"^rit."A` place du texte au-dessus, `"_dolce"A` en dessous.
- Avant une note : `.A` staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Nuances : `!pp!`, `!p!`, `!mp!`, `!mf!`, `!f!`, `!ff!`, `!sfz!` et autres, sous la portée.
- Soufflets : `!<(!` au début d’un crescendo et `!<)!` à sa fin ; `!>(!` et `!>)!` pour un diminuendo.
- `w:` sous une ligne de musique donne ses paroles, une syllabe par note : les traits d’union répartissent un mot sur plusieurs notes, `_` prolonge une syllabe sur la note suivante, `*` saute une note, et `|` passe à la mesure suivante.

### Plusieurs portées

Nommez chaque voix avec `V:`, puis commencez chacune de ses lignes par `[V:nom]` :

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

Une voix en clé de sol au-dessus d’une voix en clé de fa est réunie par une accolade en système de piano, avec des barres de mesure traversant les deux. Les autres groupes, comme les quatre pupitres d’un chœur, sont réunis par un crochet. `name="Soprano"` donne un nom à une portée.

Une ligne `K:` ou `M:` entre des lignes de musique change la tonalité ou la mesure à partir de là, et `K: bass` change la clé.

Les petites notes (`{g}`) et les superpositions de voix (`&`) ne sont pas encore dessinées.

## Apparence

- **Couleurs** : pour une diapositive sombre ou claire. Une nouvelle partition s’accorde à la diapositive où elle se trouve.
- **Noms des notes** : lettres (C D E, avec dièses et bémols) ou solfège (do ré mi) sous chaque note, pour apprendre à lire la musique.

## Révéler la partition étape par étape

Dans **Étapes** de l’éditeur, choisissez **Par mesure** ou **Par ligne**. Chaque clic affiche alors la mesure (ou la ligne) suivante sur toutes les portées à la fois. **Estomper les étapes précédentes** atténue ce qui est déjà affiché.

Cliquez sur **Aperçu de la progression** pour la parcourir comme lors de la présentation (→ et ←). **Première étape à l’étape de la diapositive**, dans le panneau de droite, place les étapes parmi les autres animations de la diapositive.

Le canevas affiche toujours la partition entière. Dans un PDF, chaque étape a sa propre page.

## La faire jouer

**Lire** dans l’éditeur joue la partition à son tempo `Q:` (100 noires par minute s’il n’y en a pas), en allumant chaque note au moment où elle sonne. Les reprises et les première et deuxième fois sont jouées comme écrites, et les notes liées sont tenues.

Pendant la présentation, un bouton de lecture rond se trouve en haut à droite de la partition. Cliquez dessus pour lancer la lecture, puis à nouveau pour l’arrêter. Passer à une autre diapositive l’arrête aussi. Décochez **Bouton de lecture pendant la présentation** dans le panneau de droite pour le masquer. Les touches ne servent toujours qu’à changer de diapositive.

## L’exporter

- **Copier l’ABC**, dans le panneau de droite ou l’éditeur, copie la source pour MuseScore (via son import ABC), EasyABC ou abcjs.
- **SVG**, dans l’éditeur, copie le dessin sous forme de texte d’un fichier SVG.
- L’export **PowerPoint (.pptx)** place la partition sur sa diapositive sous forme d’image.
