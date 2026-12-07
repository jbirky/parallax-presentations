---
source: 69df1763a63a
---

# Texte et typographie

Cette page présente les outils de texte : insérer et modifier des zones de texte, la mise en forme, l’ajustement du texte à sa zone, les styles de texte de toute la présentation, les liens, les maths en ligne, le texte sur un tracé et le texte 3D.

## Insérer une zone de texte

1. Cliquez sur **Zone de texte** dans la barre d’outils (ou choisissez **Insérer › Zone de texte**).
2. Un élément de texte apparaît sur la diapositive. Double-cliquez dessus pour commencer à saisir.
3. Appuyez sur `Escape` quand vous avez terminé.

Vous pouvez aussi cliquer une fois sur une zone de texte pour la sélectionner, puis appuyer sur `Enter` ou `F2`, ou simplement commencer à saisir, pour la modifier à la fin de son texte.

## Mettre en forme le texte

Pendant que vous modifiez une zone de texte, la barre d’outils affiche ses outils de mise en forme à la place des outils d’insertion ; ceux-ci reviennent quand vous appuyez sur `Escape`. Avec du texte sélectionné, utilisez la barre d’outils pour :

- **Gras** / **Italique** / **Souligné**
- **Police** : choisissez parmi plus de 30 polices intégrées (Barlow, Inter, Playfair Display, Computer Modern, etc.)
- **Taille de police** : saisissez une taille personnalisée ou choisissez-la dans la liste
- **Couleur du texte** : cliquez sur la pastille de couleur pour ouvrir le sélecteur
- **Alignement** : à gauche, centré ou à droite
- **Listes** : numérotées ou à puces
- **Plus** : barré, code en ligne, blocs de code, citations, images dans le texte, graisse et interligne

::: tip
Vous pouvez mélanger polices, tailles et couleurs dans une même zone de texte en sélectionnant des mots et en leur appliquant des styles différents.
:::

### Raccourcis de mise en forme

| Mise en forme | Touches |
|---|---|
| Gras, italique, souligné | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Barré, surligner | `Ctrl+Shift+S`, `Ctrl+Shift+H` |
| Titre 1, 2, 3, texte normal | `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3`, `Ctrl+Alt+0` |
| Aligner à gauche, centrer, aligner à droite | `Ctrl+Shift+L`, `Ctrl+Shift+E`, `Ctrl+Shift+R` |
| Liste à puces, liste numérotée | `Ctrl+Shift+8`, `Ctrl+Shift+7` |
| Code en ligne, bloc de code, citation | `Ctrl+E`, `Ctrl+Alt+C`, `Ctrl+Shift+B` |
| Lien | `Ctrl+K` |

Sur Mac, utilisez `⌘` pour `Ctrl` et `⌥` pour `Alt`. Dans une liste, `Tab` imbrique un élément et `Shift+Tab` le désimbrique. Vous pouvez modifier ces touches : voir [Raccourcis clavier](../guide/keyboard-shortcuts.md#changing-shortcuts).

## Mettre en forme toute une zone de texte

Cliquez une fois sur une zone de texte pour la sélectionner sans la modifier. La barre d’outils affiche alors les outils de mise en forme, et ce que vous choisissez s’applique à tout son texte : police, taille, gras, couleur, alignement, listes, etc. `Ctrl+B`, `Ctrl+I` et `Ctrl+U` font de même pour toutes les zones de texte sélectionnées. Cliquez sur une partie vide de la diapositive pour retrouver les outils d’insertion.

## Ajuster le texte à sa zone

Dans l’onglet **Format** de l’inspecteur, sous **Zone**, vous choisissez ce qui se passe quand le texte est plus long que la zone :

- **Taille fixe** : la zone et le texte gardent leur taille ; ce qui dépasse est coupé.
- **Réduire le texte** : le texte rapetisse jusqu’à tenir dans la zone, comme dans PowerPoint et Google Slides. Les espaces réservés des dispositions utilisent ce réglage par défaut.
- **Agrandir la zone** : la zone s’allonge en hauteur pour contenir le texte.

## Liens

Sélectionnez du texte et cliquez sur l’icône **lien** dans la barre d’outils, ou appuyez sur `Ctrl+K`, pour le lier à une page web ou à une autre diapositive. Les liens vers des pages web s’ouvrent dans un nouvel onglet pendant la présentation.

## Styles de texte de toute la présentation

Pour modifier le texte de toutes les diapositives d’un coup, ouvrez **Thème** dans la barre d’outils (ou **Diapositive › Styles de texte…**) et choisissez l’onglet **Texte**. La diapositive affichée à côté montre chaque modification au fur et à mesure.

- **Tailles** : Titre 1 (en-têtes de section), Titre 2 (les titres de diapositive dans toutes les dispositions), Titre 3 et texte courant, en pixels sur la diapositive de 960 × 540. Les titres gardent leur taille quand vous modifiez le texte courant. La flèche à côté d’une taille rétablit la valeur par défaut.
- **Polices** : la police du texte courant (le même réglage que **Paramètres › Police**) et une police propre aux titres.
- **Graisse des titres** : de Normal à Noir.

Le texte auquel vous avez donné une taille ou une police particulière dans la barre d’outils la conserve. Les espaces réservés de titre et de corps réduisent toujours leur texte pour qu’il tienne dans leur zone. Les styles s’appliquent à la présentation projetée, aux liens partagés et aux exports PDF. **Réinitialiser les tailles et la police des titres** rétablit les valeurs par défaut : texte courant à 42 px, titres à 105, 67 et 55 px.

## Maths en ligne

Vous pouvez insérer des expressions mathématiques LaTeX directement dans le texte. Pour les équations centrées et les schémas TikZ, utilisez plutôt un bloc LaTeX : voir [LaTeX et maths](./using-latex.md).

1. Double-cliquez sur une zone de texte pour passer en mode modification.
2. Saisissez une expression LaTeX entre signes dollar : `$E = mc^2$`
3. Appuyez sur `Space` après le `$` fermant : l’expression s’affiche dans le texte.
4. Pour modifier la formule, cliquez sur l’expression affichée. Un éditeur de maths apparaît dans le panneau de droite.

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/inline-math.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Texte sur un tracé

Le texte sur un tracé permet de placer du texte le long d’une ligne courbe.

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Texte**, cliquez sur **Texte sur un tracé**.
2. Un élément apparaît avec un texte par défaut sur une sinusoïde.
3. Double-cliquez pour modifier le texte.
4. Dans l’onglet **Format** de l’inspecteur, réglez le **type de tracé** (vague, arc, cercle) et l’**amplitude**.

## Texte 3D

Le texte 3D place le texte sur un plan que vous pouvez incliner en 3D, en perspective, comme un panneau tourné vers le public. Il peut être plat ou extrudé : des copies du texte empilées derrière lui, chacune un peu plus en retrait et un peu plus sombre. Il reste du vrai texte, dans n’importe quelle police de la présentation, d’une seule couleur, et il a le même aspect dans l’éditeur, en présentation et dans les PDF. En présentation, il reste exactement à l’inclinaison que vous lui avez donnée.

1. Ouvrez **Insérer** dans la barre d’outils et, sous **Texte**, choisissez **Texte 3D**. Il commence plat et légèrement incliné.
2. Saisissez votre texte dans **Contenu du texte** dans le panneau de droite. Appuyez sur Enter pour aller à la ligne.
3. Pour l’incliner, double-cliquez dessus sur la diapositive. Son contour devient cyan et une étiquette indique ses angles. Faites-le glisser : vers la gauche et la droite pour le faire pivoter, vers le haut et le bas pour l’incliner vers l’arrière ou vers vous. Appuyez sur Esc, ou cliquez ailleurs, quand vous avez terminé. En dehors de ce mode, le faire glisser le déplace comme d’habitude.
4. Vous pouvez aussi régler l’angle dans le panneau : **Face**, **Tourner à gauche**, **Tourner à droite** et **Incliner vers l’arrière** sont des points de départ, et les curseurs **Rotation** et **Inclinaison** le règlent précisément. **Perspective** : plus la valeur est basse, plus l’effet est proche et spectaculaire.
5. Choisissez **Plat** ou **Extrudé** sous **Style**. Le texte extrudé a une **Profondeur**, ainsi que **Côtés** et **Ombrage des côtés** pour la couleur de son extrusion, visible du côté vers lequel il est tourné.
6. Réglez en dessous la police, la taille, la graisse, l’espacement et l’alignement. Une **Ombre portée** suit les lettres, et non la zone de l’élément.

Réservez le texte extrudé aux titres et aux phrases courtes. Chaque pixel de profondeur (jusqu’à 60) est une copie supplémentaire du texte, ce qui s’accumule vite sur de longs paragraphes.

Dans un export PowerPoint, le texte 3D devient du texte droit ordinaire. Le texte extrudé reçoit une ombre nette dans la couleur des côtés, orientée dans le sens de l’extrusion.
