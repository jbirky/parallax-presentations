// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The hero deck's words in each language Parallax shows (decks.js hero()):
// its three slides' field, title, sentence and hint ({key}: the key to press),
// the Feynman diagram's captions, and the galaxy chart's labels, which the
// chart picks by its page's <html lang> (embeds get the deck's language).
// English is the source; the rest were drafted by Claude on 2026-12-05 and
// wait for a native speaker's review.

export const HERO_WORDS = {
  "en": {
    "fields": {
      "astronomy": "Astronomy",
      "physics": "Physics",
      "mathematics": "Mathematics"
    },
    "galaxy": {
      "title": "Why galaxies spin too fast",
      "text": "The visible disk alone says outer stars should slow down. They don’t: a dark halo keeps the curve flat."
    },
    "higgs": {
      "title": "Gluon fusion to a Higgs",
      "text": "How the LHC makes most of its Higgs bosons: two gluons, one from each proton, meet through a loop of top quarks.",
      "hint": "Press {key} to draw each propagator in turn",
      "captions": [
        "Two gluons, one from each proton,",
        "fuse through a loop of top quarks",
        "and make a Higgs boson."
      ]
    },
    "euclid": {
      "title": "Euclid I.1: an equilateral triangle",
      "text": "The first proposition of the Elements: two circles, each through the other’s center, cross at the triangle’s third corner.",
      "hint": "Press {key} to draw each step, then drag A or B"
    },
    "chart": {
      "halo": "Dark halo mass",
      "scale": "Disk scale length",
      "aria": "A rotation curve: measured orbital speeds stay flat far from the center, as the disk with a dark halo does, not the visible disk alone",
      "distance": "Distance from the center",
      "speed": "Orbital speed",
      "disk": "Visible disk alone",
      "total": "Disk + dark halo",
      "measured": "Measured speeds"
    }
  },
  "de": {
    "fields": {
      "astronomy": "Astronomie",
      "physics": "Physik",
      "mathematics": "Mathematik"
    },
    "galaxy": {
      "title": "Warum Galaxien zu schnell rotieren",
      "text": "Die sichtbare Scheibe allein sagt: Äußere Sterne müssten langsamer werden. Das tun sie nicht – ein Halo aus Dunkler Materie hält die Kurve flach."
    },
    "higgs": {
      "title": "Gluonfusion zum Higgs",
      "text": "So erzeugt der LHC die meisten seiner Higgs-Bosonen: Zwei Gluonen, eines aus jedem Proton, treffen sich über eine Schleife aus Top-Quarks.",
      "hint": "Drück {key}, um die Propagatoren nacheinander zu zeichnen",
      "captions": [
        "Zwei Gluonen, eines aus jedem Proton,",
        "verschmelzen über eine Top-Quark-Schleife",
        "und erzeugen ein Higgs-Boson."
      ]
    },
    "euclid": {
      "title": "Euklid I.1: ein gleichseitiges Dreieck",
      "text": "Der erste Satz der Elemente: Zwei Kreise, jeder durch den Mittelpunkt des anderen, schneiden sich in der dritten Ecke des Dreiecks.",
      "hint": "Drück {key} für jeden Schritt, dann zieh A oder B"
    },
    "chart": {
      "halo": "Masse des Halos aus Dunkler Materie",
      "scale": "Skalenlänge der Scheibe",
      "aria": "Eine Rotationskurve: Die gemessenen Bahngeschwindigkeiten bleiben weit vom Zentrum flach, wie bei der Scheibe mit Halo aus Dunkler Materie, nicht wie bei der sichtbaren Scheibe allein",
      "distance": "Abstand vom Zentrum",
      "speed": "Bahngeschwindigkeit",
      "disk": "Nur sichtbare Scheibe",
      "total": "Scheibe + Dunkle-Materie-Halo",
      "measured": "Gemessene Geschwindigkeiten"
    }
  },
  "fr": {
    "fields": {
      "astronomy": "Astronomie",
      "physics": "Physique",
      "mathematics": "Mathématiques"
    },
    "galaxy": {
      "title": "Pourquoi les galaxies tournent trop vite",
      "text": "À lui seul, le disque visible prédit que les étoiles lointaines devraient ralentir. Elles ne ralentissent pas : un halo de matière noire garde la courbe plate."
    },
    "higgs": {
      "title": "La fusion de gluons en un Higgs",
      "text": "Ainsi le LHC produit-il la plupart de ses bosons de Higgs : deux gluons, un de chaque proton, se rencontrent via une boucle de quarks top.",
      "hint": "Appuyez sur {key} pour tracer chaque propagateur tour à tour",
      "captions": [
        "Deux gluons, un de chaque proton,",
        "fusionnent via une boucle de quarks top",
        "et produisent un boson de Higgs."
      ]
    },
    "euclid": {
      "title": "Euclide I.1 : un triangle équilatéral",
      "text": "La première proposition des Éléments : deux cercles, chacun passant par le centre de l’autre, se coupent au troisième sommet du triangle.",
      "hint": "Appuyez sur {key} pour tracer chaque étape, puis faites glisser A ou B"
    },
    "chart": {
      "halo": "Masse du halo de matière noire",
      "scale": "Longueur d’échelle du disque",
      "aria": "Une courbe de rotation : les vitesses orbitales mesurées restent constantes loin du centre, comme pour le disque avec un halo de matière noire, et non pour le disque visible seul",
      "distance": "Distance au centre",
      "speed": "Vitesse orbitale",
      "disk": "Disque visible seul",
      "total": "Disque + halo de matière noire",
      "measured": "Vitesses mesurées"
    }
  },
  "es": {
    "fields": {
      "astronomy": "Astronomía",
      "physics": "Física",
      "mathematics": "Matemáticas"
    },
    "galaxy": {
      "title": "Por qué las galaxias giran demasiado rápido",
      "text": "El disco visible por sí solo dice que las estrellas exteriores deberían frenar. No lo hacen: un halo de materia oscura mantiene la curva plana."
    },
    "higgs": {
      "title": "Fusión de gluones en un Higgs",
      "text": "Así produce el LHC la mayoría de sus bosones de Higgs: dos gluones, uno de cada protón, se encuentran a través de un bucle de quarks top.",
      "hint": "Pulsa {key} para dibujar cada propagador por turnos",
      "captions": [
        "Dos gluones, uno de cada protón,",
        "se fusionan en un bucle de quarks top",
        "y crean un bosón de Higgs."
      ]
    },
    "euclid": {
      "title": "Euclides I.1: un triángulo equilátero",
      "text": "La primera proposición de los Elementos: dos circunferencias, cada una por el centro de la otra, se cortan en el tercer vértice del triángulo.",
      "hint": "Pulsa {key} para dibujar cada paso y luego arrastra A o B"
    },
    "chart": {
      "halo": "Masa del halo de materia oscura",
      "scale": "Longitud de escala del disco",
      "aria": "Una curva de rotación: las velocidades orbitales medidas se mantienen planas lejos del centro, como en el disco con un halo de materia oscura, no en el disco visible solo",
      "distance": "Distancia al centro",
      "speed": "Velocidad orbital",
      "disk": "Solo el disco visible",
      "total": "Disco + halo de materia oscura",
      "measured": "Velocidades medidas"
    }
  },
  "pt": {
    "fields": {
      "astronomy": "Astronomia",
      "physics": "Física",
      "mathematics": "Matemática"
    },
    "galaxy": {
      "title": "Por que as galáxias giram rápido demais",
      "text": "Só o disco visível diz que as estrelas mais externas deveriam desacelerar. Elas não desaceleram: um halo de matéria escura mantém a curva plana."
    },
    "higgs": {
      "title": "Fusão de glúons em um Higgs",
      "text": "É assim que o LHC produz a maioria de seus bósons de Higgs: dois glúons, um de cada próton, se encontram por um laço de quarks top.",
      "hint": "Pressione {key} para desenhar cada propagador, um por vez",
      "captions": [
        "Dois glúons, um de cada próton,",
        "se fundem por um laço de quarks top",
        "e produzem um bóson de Higgs."
      ]
    },
    "euclid": {
      "title": "Euclides I.1: um triângulo equilátero",
      "text": "A primeira proposição dos Elementos: duas circunferências, cada uma passando pelo centro da outra, se cruzam no terceiro vértice do triângulo.",
      "hint": "Pressione {key} para desenhar cada passo, depois arraste A ou B"
    },
    "chart": {
      "halo": "Massa do halo de matéria escura",
      "scale": "Escala do disco",
      "aria": "Uma curva de rotação: as velocidades orbitais medidas ficam planas longe do centro, como no disco com halo de matéria escura, e não como no disco visível sozinho",
      "distance": "Distância ao centro",
      "speed": "Velocidade orbital",
      "disk": "Só o disco visível",
      "total": "Disco + halo de matéria escura",
      "measured": "Velocidades medidas"
    }
  },
  "nl": {
    "fields": {
      "astronomy": "Sterrenkunde",
      "physics": "Natuurkunde",
      "mathematics": "Wiskunde"
    },
    "galaxy": {
      "title": "Waarom sterrenstelsels te snel draaien",
      "text": "Volgens de zichtbare schijf alleen zouden de buitenste sterren langzamer moeten gaan. Dat doen ze niet: een halo van donkere materie houdt de curve vlak."
    },
    "higgs": {
      "title": "Gluonfusie tot een higgsboson",
      "text": "Zo maakt de LHC de meeste van zijn higgsbosonen: twee gluonen, uit elk proton één, ontmoeten elkaar via een lus van topquarks.",
      "hint": "Druk op {key} om de propagatoren een voor een te tekenen",
      "captions": [
        "Twee gluonen, uit elk proton één,",
        "smelten samen via een lus van topquarks",
        "en maken een higgsboson."
      ]
    },
    "euclid": {
      "title": "Euclides I.1: een gelijkzijdige driehoek",
      "text": "De eerste propositie van de Elementen: twee cirkels, elk door het middelpunt van de ander, snijden elkaar in het derde hoekpunt van de driehoek.",
      "hint": "Druk op {key} voor elke stap en sleep dan A of B"
    },
    "chart": {
      "halo": "Massa van de halo van donkere materie",
      "scale": "Schaallengte van de schijf",
      "aria": "Een rotatiecurve: de gemeten baansnelheden blijven ver van het centrum vlak, zoals bij de schijf met een halo van donkere materie, niet zoals bij de zichtbare schijf alleen",
      "distance": "Afstand tot het centrum",
      "speed": "Baansnelheid",
      "disk": "Alleen de zichtbare schijf",
      "total": "Schijf + donkere-materiehalo",
      "measured": "Gemeten snelheden"
    }
  },
  "ru": {
    "fields": {
      "astronomy": "Астрономия",
      "physics": "Физика",
      "mathematics": "Математика"
    },
    "galaxy": {
      "title": "Почему галактики вращаются слишком быстро",
      "text": "Если учитывать только видимый диск, внешние звёзды должны двигаться медленнее. Но это не так: гало тёмной материи держит кривую ровной."
    },
    "higgs": {
      "title": "Глюонное слияние в бозон Хиггса",
      "text": "Так на БАК рождается большинство бозонов Хиггса: два глюона, по одному из каждого протона, встречаются через петлю топ-кварков.",
      "hint": "Нажимайте {key}, чтобы рисовать пропагаторы по очереди",
      "captions": [
        "Два глюона, по одному из каждого протона,",
        "сливаются через петлю топ-кварков",
        "и рождают бозон Хиггса."
      ]
    },
    "euclid": {
      "title": "Евклид I.1: равносторонний треугольник",
      "text": "Первое предложение «Начал»: две окружности, каждая через центр другой, пересекаются в третьей вершине треугольника.",
      "hint": "Нажимайте {key}, чтобы рисовать каждый шаг, затем перетащите A или B"
    },
    "chart": {
      "halo": "Масса гало тёмной материи",
      "scale": "Масштаб диска",
      "aria": "Кривая вращения: измеренные орбитальные скорости остаются постоянными вдали от центра, как у диска с гало тёмной материи, а не у одного видимого диска",
      "distance": "Расстояние от центра",
      "speed": "Орбитальная скорость",
      "disk": "Только видимый диск",
      "total": "Диск + гало тёмной материи",
      "measured": "Измеренные скорости"
    }
  },
  "ja": {
    "fields": {
      "astronomy": "天文学",
      "physics": "物理学",
      "mathematics": "数学"
    },
    "galaxy": {
      "title": "銀河はなぜ速く回りすぎるのか",
      "text": "目に見える円盤だけなら、外側の星ほど遅くなるはずです。しかし実際はそうならず、暗黒物質のハローが曲線を平らに保っています。"
    },
    "higgs": {
      "title": "グルーオン融合によるヒッグス生成",
      "text": "LHC でヒッグス粒子の大半が生まれる仕組み：陽子それぞれから来た 2 つのグルーオンが、トップクォークのループを通じて出会います。",
      "hint": "{key} を押すとプロパゲーターを 1 本ずつ描きます",
      "captions": [
        "陽子それぞれから来た 2 つのグルーオンが",
        "トップクォークのループを通じて融合し",
        "ヒッグス粒子を生み出します。"
      ]
    },
    "euclid": {
      "title": "ユークリッド I.1：正三角形",
      "text": "『原論』の最初の命題：互いの中心を通る 2 つの円が、三角形の 3 つ目の頂点で交わります。",
      "hint": "{key} を押すと 1 ステップずつ描きます。その後 A や B をドラッグできます"
    },
    "chart": {
      "halo": "暗黒物質ハローの質量",
      "scale": "円盤のスケール長",
      "aria": "回転曲線：測定された軌道速度は中心から遠くても平らなままで、目に見える円盤だけでなく暗黒物質ハローを含む円盤の予測に一致します",
      "distance": "中心からの距離",
      "speed": "軌道速度",
      "disk": "目に見える円盤のみ",
      "total": "円盤 + 暗黒物質ハロー",
      "measured": "測定された速度"
    }
  },
  "ko": {
    "fields": {
      "astronomy": "천문학",
      "physics": "물리학",
      "mathematics": "수학"
    },
    "galaxy": {
      "title": "은하는 왜 너무 빨리 도는가",
      "text": "눈에 보이는 원반만 보면 바깥쪽 별은 느려져야 합니다. 하지만 그렇지 않습니다. 암흑 물질 헤일로가 곡선을 평평하게 유지합니다."
    },
    "higgs": {
      "title": "글루온 융합으로 만드는 힉스",
      "text": "LHC가 힉스 보손 대부분을 만드는 방식: 양성자마다 하나씩 나온 두 글루온이 톱 쿼크 고리를 통해 만납니다.",
      "hint": "{key} 키를 누르면 전파인자를 하나씩 그립니다",
      "captions": [
        "양성자마다 하나씩 나온 두 글루온이",
        "톱 쿼크 고리를 통해 융합해",
        "힉스 보손을 만듭니다."
      ]
    },
    "euclid": {
      "title": "유클리드 I.1: 정삼각형",
      "text": "『원론』의 첫 번째 명제: 서로의 중심을 지나는 두 원이 삼각형의 세 번째 꼭짓점에서 만납니다.",
      "hint": "{key} 키를 누르면 단계별로 그립니다. 그다음 A나 B를 끌어 보세요"
    },
    "chart": {
      "halo": "암흑 물질 헤일로 질량",
      "scale": "원반 규모 길이",
      "aria": "회전 곡선: 측정된 궤도 속도는 중심에서 멀어져도 평평하게 유지되며, 보이는 원반만이 아니라 암흑 물질 헤일로가 있는 원반과 같습니다",
      "distance": "중심으로부터의 거리",
      "speed": "궤도 속도",
      "disk": "보이는 원반만",
      "total": "원반 + 암흑 물질 헤일로",
      "measured": "측정된 속도"
    }
  },
  "zh": {
    "fields": {
      "astronomy": "天文学",
      "physics": "物理学",
      "mathematics": "数学"
    },
    "galaxy": {
      "title": "星系为何转得太快",
      "text": "仅凭可见的星盘，外侧的恒星应该转得更慢。但事实并非如此：暗物质晕让曲线保持平坦。"
    },
    "higgs": {
      "title": "胶子聚变产生希格斯玻色子",
      "text": "LHC 产生的大多数希格斯玻色子就是这样来的：两个胶子各来自一个质子，通过顶夸克圈相遇。",
      "hint": "按 {key} 依次画出每条传播子",
      "captions": [
        "两个胶子各来自一个质子，",
        "通过顶夸克圈聚变，",
        "产生一个希格斯玻色子。"
      ]
    },
    "euclid": {
      "title": "欧几里得 I.1：等边三角形",
      "text": "《几何原本》的第一个命题：两个圆各自经过对方的圆心，交于三角形的第三个顶点。",
      "hint": "按 {key} 逐步作图，然后拖动 A 或 B"
    },
    "chart": {
      "halo": "暗物质晕质量",
      "scale": "星盘标长",
      "aria": "一条旋转曲线：测得的轨道速度在远离中心处保持平坦，与带暗物质晕的星盘一致，而不是仅有可见星盘",
      "distance": "到中心的距离",
      "speed": "轨道速度",
      "disk": "仅可见星盘",
      "total": "星盘 + 暗物质晕",
      "measured": "测量速度"
    }
  },
  "ar": {
    "fields": {
      "astronomy": "علم الفلك",
      "physics": "الفيزياء",
      "mathematics": "الرياضيات"
    },
    "galaxy": {
      "title": "لماذا تدور المجرات بسرعة كبيرة؟",
      "text": "لو اعتمدنا على القرص المرئي وحده، لتباطأت النجوم البعيدة. لكنها لا تتباطأ: هالة من المادة المظلمة تُبقي المنحنى مسطحًا."
    },
    "higgs": {
      "title": "اندماج الغلوونات لإنتاج بوزون هيغز",
      "text": "هكذا ينتج مصادم الهادرونات الكبير معظم بوزونات هيغز: يلتقي غلوونان، واحد من كل بروتون، عبر حلقة من كواركات القمة.",
      "hint": "اضغط {key} لرسم كل ناشر بالترتيب",
      "captions": [
        "غلوونان، واحد من كل بروتون،",
        "يندمجان عبر حلقة من كواركات القمة",
        "وينتجان بوزون هيغز."
      ]
    },
    "euclid": {
      "title": "إقليدس I.1: مثلث متساوي الأضلاع",
      "text": "القضية الأولى من «الأصول»: دائرتان، تمر كل منهما بمركز الأخرى، تتقاطعان عند الرأس الثالث للمثلث.",
      "hint": "اضغط {key} لرسم كل خطوة، ثم اسحب A أو B"
    },
    "chart": {
      "halo": "كتلة هالة المادة المظلمة",
      "scale": "طول مقياس القرص",
      "aria": "منحنى دوران: تبقى سرعات المدار المقيسة ثابتة بعيدًا عن المركز، كما في القرص مع هالة المادة المظلمة، لا القرص المرئي وحده",
      "distance": "المسافة من المركز",
      "speed": "السرعة المدارية",
      "disk": "القرص المرئي وحده",
      "total": "القرص + هالة المادة المظلمة",
      "measured": "السرعات المقيسة"
    }
  },
  "vi": {
    "fields": {
      "astronomy": "Thiên văn học",
      "physics": "Vật lý",
      "mathematics": "Toán học"
    },
    "galaxy": {
      "title": "Vì sao các thiên hà quay quá nhanh",
      "text": "Nếu chỉ có đĩa nhìn thấy được, các ngôi sao ở rìa ngoài phải quay chậm lại. Nhưng chúng không chậm lại: một quầng vật chất tối giữ cho đường cong luôn phẳng."
    },
    "higgs": {
      "title": "Hợp nhất gluon tạo ra hạt Higgs",
      "text": "Cách LHC tạo ra phần lớn các boson Higgs: hai gluon, mỗi hạt đến từ một proton, gặp nhau qua một vòng quark top.",
      "hint": "Nhấn {key} để vẽ lần lượt từng hàm truyền",
      "captions": [
        "Hai gluon, mỗi hạt đến từ một proton,",
        "hợp nhất qua một vòng quark top",
        "và tạo ra một boson Higgs."
      ]
    },
    "euclid": {
      "title": "Euclid I.1: tam giác đều",
      "text": "Mệnh đề đầu tiên của bộ Cơ sở: hai đường tròn, mỗi đường đi qua tâm của đường kia, cắt nhau tại đỉnh thứ ba của tam giác.",
      "hint": "Nhấn {key} để vẽ từng bước, rồi kéo A hoặc B"
    },
    "chart": {
      "halo": "Khối lượng quầng tối",
      "scale": "Chiều dài thang đĩa",
      "aria": "Đường cong quay: tốc độ quỹ đạo đo được vẫn phẳng ở xa tâm, giống như đĩa có quầng tối, chứ không giống chỉ riêng đĩa nhìn thấy được",
      "distance": "Khoảng cách từ tâm",
      "speed": "Tốc độ quỹ đạo",
      "disk": "Chỉ riêng đĩa nhìn thấy được",
      "total": "Đĩa + quầng tối",
      "measured": "Tốc độ đo được"
    }
  }
}
