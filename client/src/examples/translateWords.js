// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The translations showcase deck's words (decks.js showcase-translate): its
// heading, the sentence introducing the Einstein field equations, their four terms (label and note), the
// sentence that reads the equation, and the hint under it, in English (the
// source) and the languages the landing page's Translations panel switches
// between. Drafted by Claude on 2026-12-06; they wait for a native speaker's
// review, so the deck keeps them as drafts.

export const TRANSLATE_LANGS = ['en', 'es', 'fr', 'de', 'ja', 'zh']

export const TRANSLATE_WORDS = {
  "en": {
    "title": "General relativity: a universal concept",
    "intro": "Einstein’s field equations link the shape of spacetime to the matter and energy in it: matter tells spacetime how to curve, and spacetime tells matter how to move.",
    "terms": [
      {
        "label": "Curvature",
        "note": "How spacetime curves (the Einstein tensor)"
      },
      {
        "label": "Dark energy",
        "note": "The cosmological constant times the metric"
      },
      {
        "label": "Coupling",
        "note": "How strongly matter bends spacetime: very weakly"
      },
      {
        "label": "Matter and energy",
        "note": "What is where, and how it moves (the stress–energy tensor)"
      }
    ],
    "sentence": "[Spacetime’s curvature](t1) plus [dark energy](t2) equals [a tiny coupling](t3) times [the matter and energy in it](t4).",
    "hint": "Click the slide, then press → for each term"
  },
  "es": {
    "title": "Relatividad general: un concepto universal",
    "intro": "Las ecuaciones de campo de Einstein relacionan la forma del espacio-tiempo con la materia y la energía que contiene: la materia le dice al espacio-tiempo cómo curvarse, y el espacio-tiempo le dice a la materia cómo moverse.",
    "terms": [
      {
        "label": "Curvatura",
        "note": "Cómo se curva el espacio-tiempo (el tensor de Einstein)"
      },
      {
        "label": "Energía oscura",
        "note": "La constante cosmológica por la métrica"
      },
      {
        "label": "Acoplamiento",
        "note": "Cuánto curva la materia el espacio-tiempo: muy poco"
      },
      {
        "label": "Materia y energía",
        "note": "Qué hay en cada lugar y cómo se mueve (el tensor de energía-momento)"
      }
    ],
    "sentence": "[La curvatura del espacio-tiempo](t1) más [la energía oscura](t2) es igual a [un acoplamiento diminuto](t3) por [la materia y la energía que contiene](t4).",
    "hint": "Haz clic en la diapositiva y presiona → para cada término"
  },
  "fr": {
    "title": "Relativité générale : un concept universel",
    "intro": "Les équations de champ d’Einstein relient la forme de l’espace-temps à la matière et à l’énergie qu’il contient : la matière dit à l’espace-temps comment se courber, et l’espace-temps dit à la matière comment se mouvoir.",
    "terms": [
      {
        "label": "Courbure",
        "note": "Comment l’espace-temps se courbe (le tenseur d’Einstein)"
      },
      {
        "label": "Énergie noire",
        "note": "La constante cosmologique multipliée par la métrique"
      },
      {
        "label": "Couplage",
        "note": "À quel point la matière courbe l’espace-temps : très peu"
      },
      {
        "label": "Matière et énergie",
        "note": "Ce qui se trouve où, et comment cela bouge (le tenseur énergie-impulsion)"
      }
    ],
    "sentence": "[La courbure de l’espace-temps](t1) plus [l’énergie noire](t2) égale [un couplage minuscule](t3) fois [la matière et l’énergie qu’il contient](t4).",
    "hint": "Cliquez sur la diapositive, puis appuyez sur → pour chaque terme"
  },
  "de": {
    "title": "Allgemeine Relativitätstheorie: ein universelles Konzept",
    "intro": "Einsteins Feldgleichungen verbinden die Form der Raumzeit mit der Materie und Energie darin: Die Materie sagt der Raumzeit, wie sie sich krümmen soll, und die Raumzeit sagt der Materie, wie sie sich bewegen soll.",
    "terms": [
      {
        "label": "Krümmung",
        "note": "Wie sich die Raumzeit krümmt (der Einstein-Tensor)"
      },
      {
        "label": "Dunkle Energie",
        "note": "Die kosmologische Konstante mal die Metrik"
      },
      {
        "label": "Kopplung",
        "note": "Wie stark Materie die Raumzeit krümmt: sehr schwach"
      },
      {
        "label": "Materie und Energie",
        "note": "Was wo ist und wie es sich bewegt (der Energie-Impuls-Tensor)"
      }
    ],
    "sentence": "[Die Krümmung der Raumzeit](t1) plus [Dunkle Energie](t2) ist gleich [einer winzigen Kopplung](t3) mal [der Materie und Energie darin](t4).",
    "hint": "Klicken Sie auf die Folie und drücken Sie dann → für jeden Term"
  },
  "ja": {
    "title": "一般相対性理論：普遍的な概念",
    "intro": "アインシュタイン方程式は、時空の形とその中の物質・エネルギーを結びつけます。物質は時空に曲がり方を伝え、時空は物質に動き方を伝えます。",
    "terms": [
      {
        "label": "曲率",
        "note": "時空の曲がり方（アインシュタイン・テンソル）"
      },
      {
        "label": "ダークエネルギー",
        "note": "宇宙定数と計量の積"
      },
      {
        "label": "結合定数",
        "note": "物質が時空を曲げる強さ。ごくわずか"
      },
      {
        "label": "物質とエネルギー",
        "note": "どこに何があり、どう動いているか（エネルギー・運動量テンソル）"
      }
    ],
    "sentence": "[時空の曲率](t1)と[ダークエネルギー](t2)の和は、[ごく小さな結合定数](t3)と[そこにある物質とエネルギー](t4)の積に等しい。",
    "hint": "スライドをクリックし、→ キーで項を一つずつ表示"
  },
  "zh": {
    "title": "广义相对论：一个普适的概念",
    "intro": "爱因斯坦场方程把时空的形状与其中的物质和能量联系起来：物质告诉时空如何弯曲，时空告诉物质如何运动。",
    "terms": [
      {
        "label": "曲率",
        "note": "时空如何弯曲（爱因斯坦张量）"
      },
      {
        "label": "暗能量",
        "note": "宇宙学常数乘以度规"
      },
      {
        "label": "耦合常数",
        "note": "物质使时空弯曲的强度：非常微弱"
      },
      {
        "label": "物质与能量",
        "note": "何处有什么、如何运动（能量-动量张量）"
      }
    ],
    "sentence": "[时空的曲率](t1)加上[暗能量](t2)，等于[极小的耦合常数](t3)乘以[其中的物质与能量](t4)。",
    "hint": "点击幻灯片，然后按 → 逐项显示"
  }
}
