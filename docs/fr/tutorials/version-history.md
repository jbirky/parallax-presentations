---
source: a51aa2de9640
---

# Historique des versions

**Historique** (à côté de Partager) conserve des versions d’une présentation auxquelles revenir, et montre ce qui a changé entre l’une d’elles et maintenant.

## Enregistrer et restaurer des versions

1. Choisissez **Historique**.
2. Saisissez un nom pour la version si vous le souhaitez (c’est facultatif), puis cliquez sur **Enregistrer**.
3. Pour revenir à une version, cliquez sur **Restaurer** à côté de celle-ci.

Une version est aussi enregistrée avant la première modification d’un agent IA depuis un moment, ce qui permet d’annuler ses modifications ici aussi (voir [Collaborateurs IA](./ai-collaborators.md)).

## Comparer des versions

Comparez deux versions pour voir précisément ce qui a changé : quelles diapositives ont été ajoutées ou supprimées, et quels éléments ont été déplacés, redimensionnés ou ont vu leur contenu modifié.

## Ouvrir la comparaison

Il y a deux façons de comparer des versions :

### Depuis les instantanés

1. Ouvrez votre présentation dans l’éditeur.
2. Choisissez **Historique**.
3. À côté de chaque instantané enregistré, cliquez sur **Comparer**.
4. Le comparateur s’ouvre et compare cet instantané avec l’état actuel de votre présentation.

### Depuis l’historique git

1. Cliquez sur **Synchroniser** en haut à droite de l’éditeur et choisissez **Historique Git…**.
2. À côté de chaque commit, cliquez sur **Comparer**.
3. Le comparateur s’ouvre et compare la présentation telle qu’elle était à ce commit avec votre version actuelle.

::: tip
Enregistrez un instantané avant de faire de gros changements, pour toujours avoir un point de comparaison. Les instantanés sont gratuits et instantanés.
:::

## Lire le comparateur

Le comparateur est une fenêtre en deux volets :

### Liste des diapositives (volet de gauche)

Chaque diapositive de votre présentation apparaît avec un point de couleur indiquant son état :

| Couleur | Signification |
|-------|---------|
| Vert | Diapositive ajoutée (nouvelle dans la version actuelle) |
| Rouge | Diapositive supprimée (n’existait que dans l’ancienne version) |
| Orange | Diapositive modifiée (éléments ou propriétés changés) |
| Gris | Diapositive inchangée |

L’en-tête affiche un résumé : le total des diapositives ajoutées, supprimées et modifiées.

Cliquez sur une diapositive de la liste pour voir ses détails dans le volet de droite.

### Volet de détails (droite)

Pour les **diapositives modifiées**, le volet affiche deux sections :

**Propriétés de la diapositive** — les changements apportés à la diapositive elle-même (couleur d’arrière-plan, notes de l’orateur, transition, libellé de section).

**Changements des éléments** — la liste de tous les éléments ajoutés, supprimés ou modifiés. Chaque entrée affiche :

- Une icône indiquant le type de changement (déplacement, redimensionnement, modification du contenu, changement de style)
- Le type d’élément (texte, image, forme, etc.)
- Un badge d’état

Cliquez sur une ligne de changement pour la déplier et voir le détail des propriétés modifiées, par exemple :

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Catégories de changements

Le comparateur classe les changements des éléments dans ces catégories :

| État | Signification | Exemple |
|--------|---------|---------|
| **added** | L’élément existe dans la version actuelle mais pas dans l’ancienne | Ajout d’une nouvelle image |
| **removed** | L’élément existait dans l’ancienne version mais a été supprimé | Suppression d’une zone de texte |
| **moved** | La position (x, y) a changé | Élément glissé à un nouvel endroit |
| **resized** | Les dimensions (largeur, hauteur) ont changé | Image élargie |
| **content-changed** | Le contenu de l’élément a été modifié | Texte modifié, src de l’image remplacée |
| **style-changed** | Des propriétés visuelles ont changé | Opacité, couleur de remplissage, arrondi des bords |

Si un élément a été à la fois déplacé et redimensionné, il apparaît comme « moved » (le changement spatial le plus important). Les changements de contenu priment sur les changements de style.

## Comment fonctionne la correspondance

Le comparateur fait correspondre les diapositives et les éléments par leurs identifiants internes, et non par leur position ou leur contenu. Cela signifie que :

- **Réordonner des diapositives** ne compte pas comme un changement — le comparateur reconnaît que la diapositive 3 est passée en position 1.
- **Réordonner des éléments** (mettre au premier plan / à l’arrière-plan) modifie `zIndex`, ce qui apparaît comme un changement de style.
- **Dupliquer une diapositive** crée une nouvelle diapositive avec de nouveaux identifiants ; elle apparaît donc comme « added » (et non comme une copie modifiée).

::: tip
Les petits écarts de position en virgule flottante (moins de 0,5 px) sont ignorés, pour éviter le bruit dû aux arrondis lors des glissements.
:::

## Conseils

- **Vérification rapide après de gros changements** : enregistrez un instantané, faites vos modifications, puis comparez pour tout passer en revue avant de présenter.
- **Relire les changements d’un collègue** : si quelqu’un pousse sur votre dépôt GitHub partagé, récupérez l’historique git et comparez son commit avec votre version locale.
- **Repérer les régressions** : si une présentation a changé d’aspect après une restauration depuis une sauvegarde, comparez pour voir quels éléments se sont décalés.
