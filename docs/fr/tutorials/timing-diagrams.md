---
source: c24d63738436
---

# Chronogrammes

Tracez des signaux d’horloge, des signaux logiques et des bus à partir de quelques lignes de WaveJSON, le format de [WaveDrom](https://wavedrom.com), celui qu’utilisent les fiches techniques de composants et les supports de cours. Pendant la présentation, les signaux peuvent apparaître cycle par cycle, avec un curseur sur le front et une légende à chaque étape. WaveDrom trace aussi les champs de bits d’un registre.

## Créer un chronogramme

1. Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Chronogramme**.
2. L’éditeur s’ouvre avec une horloge, un bus de données et une poignée de main requête/acquittement. Modifiez le WaveJSON à gauche, ou choisissez un autre schéma dans **Partir de…** : un octet SPI, de l’I²C, une trame UART, une poignée de main valid/ready de type AXI, un pipeline ou les champs d’une instruction RISC-V.
3. Cliquez sur **Insérer**.

Le schéma à droite se redessine au fil de la saisie. Si le WaveJSON est illisible, la ligne en dessous indique pourquoi et à quelle ligne.

Pour le modifier ensuite, double-cliquez sur le schéma, ou sélectionnez-le et cliquez sur **Modifier le chronogramme…** dans le panneau de droite.

## Écrire du WaveJSON

Un schéma est une liste de signaux, chacun avec un nom et une forme d’onde, à raison d’un caractère par cycle :

```js
{ signal: [
  { name: 'clk',  wave: 'p.....' },
  { name: 'data', wave: 'x.34.x', data: ['head', 'body'] },
  { name: 'req',  wave: '0.1..0' },
] }
```

| Caractère | Trace |
|---|---|
| `p` `n` | Une horloge montant ou descendant au début de chaque cycle ; `P` `N` ajoutent une flèche sur le front |
| `0` `1` | Niveau bas ou haut |
| `l` `h` | Niveau bas ou haut avec un front net, comme celui d’une horloge |
| `x` | Inconnu |
| `z` | Haute impédance |
| `=` et `2` à `9` | Une valeur sur un bus, étiquetée dans l’ordre à partir de la liste `data` du signal ; le chiffre fixe sa couleur |
| `.` | Identique au cycle précédent |
| `\|` | Une coupure, pour du temps omis |
| `u` `d` | Tiré vers le haut ou vers le bas |

Autres possibilités :

- `{}` laisse une ligne vide ; `['Name', signal, signal]` place des signaux dans un groupe nommé.
- `period: 2` étire les cycles d’un signal ; `phase: 0.5` le décale.
- `node: '..a...'` nomme des événements, et `edge: ['a~>b label']` trace une flèche entre eux : `->` droite, `~>` courbe, `-|>` à angle droit, `<->` dans les deux sens.
- `head: { text: 'Title', tick: 0 }` ajoute un titre et numérote les cycles ; `foot` place du texte en dessous.
- `config: { hscale: 2 }` élargit tous les cycles.

Les clés n’ont pas besoin de guillemets, les chaînes peuvent utiliser des apostrophes et une liste peut se terminer par une virgule, comme dans l’éditeur de WaveDrom. Le [tutoriel](https://wavedrom.com/tutorial.html) de WaveDrom présente toutes les fonctionnalités.

### Registres

Une liste de champs sous `reg` trace un registre, les bits de poids faible à droite :

```js
{ reg: [
  { bits: 7,  name: 'opcode', attr: 'OP-IMM' },
  { bits: 5,  name: 'rd' },
  { bits: 3,  name: 'funct3' },
  { bits: 5,  name: 'rs1' },
  { bits: 12, name: 'imm[11:0]' },
], config: { bits: 32 } }
```

## Couleurs

**Pour une diapositive sombre** utilise le thème sombre de WaveDrom ; **Pour une diapositive claire**, son thème habituel. Un nouveau schéma s’accorde à la diapositive où il se trouve. Changez-le dans l’éditeur ou dans le panneau de droite.

## Le révéler cycle par cycle

Dans les **Étapes** de l’éditeur, chaque étape affiche les signaux jusqu’à un cycle donné :

- **Ajouter une étape** révèle un cycle de plus que l’étape précédente ; saisissez un autre cycle pour le changer. Une étape peut s’arrêter au milieu d’un cycle (2.5).
- **Une étape tous les _n_ cycles** crée une étape tous les _n_ cycles jusqu’à la fin.
- **Avant la première, afficher** définit ce qui est visible à l’ouverture de la diapositive. À 0, seuls les noms des signaux apparaissent.
- Donnez une **légende** à une étape : elle s’affiche sous le schéma à partir de cette étape, jusqu’à ce que la légende d’une étape suivante la remplace.
- **Un curseur là où s’arrêtent les signaux** trace une ligne pointillée à la limite de ce qui est affiché.

Cliquez sur **Aperçu de l’animation** pour le parcourir comme pendant la présentation (→ et ←). **Première étape à l’étape de la diapositive**, dans le panneau de droite, place les étapes parmi les autres animations de la diapositive.

Le canevas affiche toujours tous les cycles. Dans un PDF, chaque étape a sa propre page. Les registres n’ont pas d’étapes.

## L’exporter

- **Copier le WaveJSON**, dans le panneau de droite ou l’éditeur, copie la source, qui s’ouvre aussi dans [l’éditeur de WaveDrom](https://wavedrom.com/editor.html).
- **SVG**, dans l’éditeur, copie le dessin sous forme de texte de fichier SVG, pour un article ou une fiche technique.
- L’export **PowerPoint (.pptx)** place le schéma sur sa diapositive sous forme d’image.

WaveDrom est l’œuvre d’Aliaksei Chapyzhenka et d’autres contributeurs, sous licence MIT.
