---
source: b1a8f0c103d1
---

# Historique des versions

**Fichier › Historique des versions…** conserve des versions d’une présentation pour pouvoir y revenir, et montre ce qui a changé entre l’une d’elles et maintenant.

## Enregistrer et restaurer des versions

1. Choisissez **Fichier › Historique des versions…**.
2. Donnez un nom à la version si vous le souhaitez (c’est facultatif), puis cliquez sur **Enregistrer**.
3. Pour revenir à une version, cliquez sur **Restaurer** à côté de celle-ci.

Une version est aussi enregistrée avant la première modification d’un agent IA après un certain temps, pour que ses modifications puissent également être annulées ici (voir [Collaborateurs IA](./ai-collaborators.md)).

## Comparer des versions

Comparez deux versions pour voir exactement ce qui a changé : quelles diapositives ont été ajoutées ou supprimées, et quels éléments ont été déplacés, redimensionnés ou ont vu leur contenu modifié.

## Ouvrir la comparaison

Il y a deux façons de comparer des versions :

### Depuis les instantanés

1. Ouvrez votre présentation dans l’éditeur.
2. Choisissez **Fichier › Historique des versions…**.
3. À côté de chaque instantané enregistré, cliquez sur **Comparer**.
4. La vue de comparaison s’ouvre et compare cet instantané à l’état actuel de votre présentation.

### Depuis l’historique Git

1. Cliquez sur **Synchroniser** en haut à droite de l’éditeur et choisissez **Historique Git…**.
2. À côté de chaque commit, cliquez sur **Comparer**.
3. La vue de comparaison s’ouvre et compare la présentation telle qu’elle était à ce commit avec votre version actuelle.

::: tip
Enregistrez un instantané avant de faire de gros changements, pour toujours avoir un point de comparaison. Les instantanés sont gratuits et immédiats.
:::

## Lire la vue de comparaison

La vue de comparaison est une fenêtre divisée en deux volets :

### Liste des diapositives (volet de gauche)

Chaque diapositive de votre présentation apparaît avec une pastille de couleur indiquant son état :

| Couleur | Signification |
|-------|---------|
| Vert | Diapositive ajoutée (nouvelle dans la version actuelle) |
| Rouge | Diapositive supprimée (présente uniquement dans l’ancienne version) |
| Orange | Diapositive modifiée (éléments ou propriétés changés) |
| Gris | Diapositive inchangée |

L’en-tête affiche un résumé : le nombre total de diapositives ajoutées, supprimées et modifiées.

Cliquez sur une diapositive de la liste pour voir ses détails dans le volet de droite.

### Volet de détails (droite)

Pour les **diapositives modifiées**, le volet affiche deux sections :

**Propriétés de la diapositive** : les changements apportés à la diapositive elle-même (couleur d’arrière-plan, notes de l’orateur, transition, libellé de section).

**Modifications des éléments** : la liste de tous les éléments ajoutés, supprimés ou modifiés. Chaque entrée affiche :

- Une icône indiquant le type de changement (déplacement, redimensionnement, modification du contenu, changement de style)
- Le type d’élément (texte, image, forme, etc.)
- Un badge d’état

Cliquez sur une ligne de modification pour la déplier et voir le détail des propriétés modifiées, par exemple :

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Catégories de changements

La comparaison classe les modifications des éléments dans ces catégories :

| État | Signification | Exemple |
|--------|---------|---------|
| **ajouté** | L’élément existe dans la version actuelle mais pas dans l’ancienne | Ajout d’une nouvelle image |
| **supprimé** | L’élément existait dans l’ancienne version mais a été supprimé | Suppression d’une zone de texte |
| **déplacé** | La position (x, y) a changé | Élément glissé à un nouvel endroit |
| **redimensionné** | Les dimensions (largeur, hauteur) ont changé | Image étirée en largeur |
| **contenu modifié** | Le contenu de l’élément a été modifié | Texte changé, src d’image remplacé |
| **style modifié** | Les propriétés visuelles ont changé | Opacité, couleur de remplissage, arrondi des angles |

Si un élément a été à la fois déplacé et redimensionné, il apparaît comme « déplacé » (le changement spatial le plus important). Les modifications de contenu passent avant les changements de style.

## Comment se fait la correspondance

La comparaison fait correspondre les diapositives et les éléments par leurs identifiants internes, et non par leur position ou leur contenu. Cela signifie que :

- **Réordonner des diapositives** ne compte pas comme un changement : la comparaison reconnaît que la diapositive 3 est passée en position 1.
- **Réordonner des éléments** (mettre au premier plan / à l’arrière-plan) modifie `zIndex`, ce qui apparaît comme un changement de style.
- **Dupliquer une diapositive** crée une nouvelle diapositive avec de nouveaux identifiants : elle apparaît donc comme « ajoutée » (et non comme une copie modifiée).

::: tip
Les petites différences de position en virgule flottante (moins de 0,5 px) sont ignorées, pour éviter le bruit dû aux arrondis lors des déplacements à la souris.
:::

## Conseils

- **Vérification rapide après de grosses modifications** : enregistrez un instantané, faites vos changements, puis comparez pour tout relire avant de présenter.
- **Relire les modifications d’un collègue** : si quelqu’un pousse sur votre dépôt GitHub partagé, récupérez l’historique Git et comparez son commit avec votre version locale.
- **Repérer les régressions** : si une présentation semble différente après restauration d’une sauvegarde, comparez pour voir quels éléments ont bougé.
