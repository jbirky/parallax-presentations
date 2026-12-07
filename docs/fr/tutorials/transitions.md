---
source: 4980981207e9
---

# Transitions

Contrôlez la façon dont les diapositives s’enchaînent pendant votre présentation.

## Transitions intégrées

Définissez la transition de la présentation dans ses paramètres (le bouton **Paramètres** en haut à droite), sous **Transition**, et celle d’une diapositive dans l’onglet **Animer** de l’inspecteur (ou via **Diapositive › Transition…**) :

| Transition | Description |
|-----------|-------------|
| Aucun | Changement instantané |
| Fondu | Fondu enchaîné entre les diapositives |
| Glissement | Les diapositives se déplacent horizontalement |
| Convexe | Rotation 3D convexe |
| Concave | Rotation 3D concave |
| Zoom | Zoom avant/arrière |

Vous pouvez aussi définir une **transition par diapositive** dans l’onglet **Animer** de l’inspecteur, sous **Transition**. Elle remplace alors la transition par défaut de la présentation.

## Rotation différentielle

Une transition personnalisée inspirée de la physique : des bandes horizontales défilent à des vitesses différentes, rapides au centre (l’équateur) et lentes sur les bords (les pôles), à la manière dont tournent les étoiles.

1. Choisissez la transition **Rotation différentielle** (pour toute la présentation ou pour une diapositive).
2. En mode présentation, le passage à la diapositive suivante déclenche l’animation de cisaillement.

### Fonctionnement

16 bandes horizontales couvrent l’écran. Chacune sort à une vitesse constante proportionnelle à cos²(latitude). De fines lignes de séparation aux couleurs primaires du Bauhaus (rouge, bleu, jaune) marquent les limites des bandes. L’animation dure environ 1,4 seconde pour la bande la plus lente.

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/dr-transition.html" style="width:100%;height:240px;border:none"></iframe>
</div>

## Vitesse de transition

Pour toute transition, réglez la vitesse dans l’onglet **Animer** de l’inspecteur :

- **Rapide** : transitions vives pour un rythme soutenu
- **Par défaut** : durée standard
- **Lente** : transitions posées et spectaculaires

## Animation auto

Pour des transitions avec morphing entre diapositives :

1. Dans l’onglet **Animer** de l’inspecteur, activez **Animation auto** sur la diapositive.
2. Dupliquez la diapositive et réorganisez les éléments.
3. Les éléments ayant le même `data-id` (attribué automatiquement) se transforment en douceur : position, taille et style.
