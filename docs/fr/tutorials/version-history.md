---
source: 74493ff7b9e5
---

# Historique des versions

**Historique** (à côté de Partager) conserve des versions d’une présentation auxquelles revenir, et montre ce qui a changé entre l’une d’elles et l’état actuel.

## Enregistrer et restaurer des versions

1. Choisissez **Historique**.
2. Saisissez un nom pour la version si vous le souhaitez (c’est facultatif), puis cliquez sur **Enregistrer**.
3. Pour revenir à une version, cliquez sur **Restaurer** à côté de celle-ci.

La restauration conserve la présentation telle qu’elle était juste avant, sous la forme d’une version nommée **Avant la restauration** : une restauration peut donc elle aussi être annulée.

## Points de contrôle

Vous n’êtes pas obligé d’enregistrer des versions pour revenir en arrière. Pendant que vous modifiez, Parallax conserve des **points de contrôle** : la présentation telle qu’elle était avant vos modifications, au plus un toutes les 10 minutes tant qu’elle change. Les modifications faites par les co-éditeurs, les agents IA et l’application de bureau comptent aussi. Chaque présentation conserve ses 30 derniers points de contrôle, et ils ne sont pas décomptés des versions que vous pouvez enregistrer. Dessiner sur les diapositives pendant une présentation n’en crée pas.

Pour retrouver la présentation telle qu’elle était plus tôt, ouvrez **Historique**, repérez le point de contrôle correspondant à ce moment, puis cliquez sur **Comparer** pour le vérifier ou sur **Restaurer** pour y revenir.

Une version est aussi enregistrée avant la première modification d’un agent IA après un certain temps, pour que ses modifications puissent elles aussi être annulées d’ici (voir [Collaborateurs IA](./ai-collaborators.md)).

## Comparer des versions

Comparez deux versions pour voir précisément ce qui a changé : quelles diapositives ont été ajoutées ou supprimées, et quels éléments ont été déplacés, redimensionnés ou ont vu leur contenu modifié.

## Ouvrir la comparaison

Il existe deux façons de comparer des versions :

### Depuis les instantanés

1. Ouvrez votre présentation dans l’éditeur.
2. Choisissez **Historique**.
3. À côté de chaque instantané enregistré, cliquez sur **Comparer**.
4. La vue de comparaison s’ouvre et compare cet instantané à l’état actuel de votre présentation.

### Depuis l’historique Git

1. Cliquez sur **Synchroniser** en haut à droite de l’éditeur et choisissez **Historique Git…**.
2. À côté de chaque commit, cliquez sur **Comparer**.
3. La vue de comparaison s’ouvre et compare la présentation à ce commit avec votre version actuelle.

::: tip
Enregistrez un instantané avant d’apporter des modifications importantes, pour toujours disposer d’un point de comparaison. Les instantanés sont gratuits et instantanés.
:::

## Lire la vue de comparaison

La vue de comparaison est une fenêtre divisée en deux volets :

### Liste des diapositives (volet de gauche)

Chaque diapositive de votre présentation apparaît avec une pastille de couleur indiquant son état :

| Couleur | Signification |
|-------|---------|
| Vert | La diapositive a été ajoutée (nouvelle dans la version actuelle) |
| Rouge | La diapositive a été supprimée (n’existait que dans l’ancienne version) |
| Orange | La diapositive a été modifiée (éléments ou propriétés changés) |
| Gris | La diapositive est inchangée |

L’en-tête affiche un résumé : nombre total de diapositives ajoutées, supprimées et modifiées.

Cliquez sur une diapositive de la liste pour afficher ses détails dans le volet de droite.

### Volet de détails (à droite)

Pour les **diapositives modifiées**, le volet affiche deux sections :

**Propriétés de la diapositive** : les modifications de la diapositive elle-même (couleur d’arrière-plan, notes de l’orateur, transition, libellé de section).

**Modifications des éléments** : la liste de tous les éléments ajoutés, supprimés ou modifiés. Chaque entrée affiche :

- Une icône indiquant le type de modification (déplacement, redimensionnement, modification du contenu, changement de style)
- Le type d’élément (texte, image, forme, etc.)
- Un badge d’état

Cliquez sur une ligne de modification d’élément pour la déplier et voir le détail des propriétés modifiées, par exemple :

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Catégories de modifications

La comparaison classe les modifications des éléments dans ces catégories :

| État | Signification | Exemple |
|--------|---------|---------|
| **added** | L’élément existe dans la version actuelle mais pas dans l’ancienne | Ajout d’une nouvelle image |
| **removed** | L’élément existait dans l’ancienne version mais a été supprimé | Suppression d’une zone de texte |
| **moved** | La position (x, y) a changé | Élément déplacé à un nouvel endroit |
| **resized** | Les dimensions (largeur, hauteur) ont changé | Image élargie |
| **content-changed** | Le contenu de l’élément a été modifié | Texte modifié, src de l’image remplacée |
| **style-changed** | Des propriétés visuelles ont changé | Opacité, couleur de remplissage, arrondi des angles |

Si un élément a été à la fois déplacé et redimensionné, il apparaît comme « moved » (la modification spatiale la plus importante). Les modifications de contenu priment sur les changements de style.

## Comment fonctionne la correspondance

La comparaison associe les diapositives et les éléments grâce à leurs identifiants internes, et non à leur position ou à leur contenu. Cela signifie que :

- **Réordonner les diapositives** ne compte pas comme une modification : la comparaison reconnaît que la diapositive 3 est passée en position 1.
- **Réordonner les éléments** (mettre au premier plan / à l’arrière-plan) modifie `zIndex`, ce qui apparaît comme un changement de style.
- **Dupliquer une diapositive** crée une nouvelle diapositive avec de nouveaux identifiants : elle apparaît donc comme « ajoutée » (et non comme « copie modifiée de »).

::: tip
Les petites différences de position dues aux nombres à virgule flottante (moins de 0,5 px) sont ignorées, pour éviter le bruit causé par les arrondis lors des déplacements.
:::

## Conseils

- **Vérification rapide après de grosses modifications** : enregistrez un instantané, faites vos modifications, puis comparez pour tout passer en revue avant de présenter.
- **Relire les modifications d’un collègue** : si quelqu’un pousse des modifications vers votre dépôt GitHub partagé, récupérez l’historique Git et comparez son commit à votre version locale.
- **Repérer les régressions** : si une présentation a changé d’aspect après une restauration depuis une sauvegarde, comparez pour voir quels éléments se sont décalés.
