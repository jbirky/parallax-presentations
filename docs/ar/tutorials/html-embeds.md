---
source: 3eb440adbca5
---

# تضمين HTML وp5.js

ضمِّن محتوى تفاعليًا مخصصًا مباشرةً في شرائحك، مثل تصورات D3 ورسوم canvas المتحركة وأي شيفرة HTML ورسومات p5.js.

## تضمين HTML / D3

1. افتح **إدراج** في شريط الأدوات، ثم انقر **D3** ضمن **تضمين** (أو **HTML** لصفحة فارغة).
2. يُفتح محرر شيفرة يحتوي على مخطط انتشار D3 جاهز للبدء.
3. اكتب أي شيفرة HTML صالحة، إذ يُعرض المحتوى داخل iframe معزول.
4. انقر **تطبيق** لإدراجه. يظهر العنصر بمعاينة حية على الشريحة.

شيفرة HTML المضمَّنة قائمة بذاتها تمامًا. فهي تعمل في وضع العرض وفي الملفات المصدَّرة والروابط المشتركة. ويمكن تحميل السكربتات الخارجية (D3 وThree.js وغيرها) عبر CDN.

### مثال على الناتج

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### محتوى قابل للتحرير

يمكن للعنصر المضمَّن أن يحفظ كلماته وأرقامه في كتلة JSON بدلًا من سكربته. عندها يعرض Parallax هذه الكتلة على هيئة نموذج، فيستطيع أي شخص تغيير النص دون قراءة الشيفرة. وتعمل العناصر المضمَّنة في قالب مراجعة التصميم بهذه الطريقة.

```html
<script type="application/json" data-parallax-content>
{
  "caption": "Parts list",
  "parts": [
    { "item": 1, "description": "Payload fairing" },
    { "item": 2, "description": "Upper stage" }
  ]
}
</script>
<table id="parts"><caption></caption><tbody></tbody></table>
<script>
  const content = JSON.parse(document.querySelector('[data-parallax-content]').textContent)
  document.querySelector('#parts caption').textContent = content.caption
  for (const p of content.parts) {
    const row = document.querySelector('#parts tbody').insertRow()
    row.insertCell().textContent = p.item
    row.insertCell().textContent = p.description
  }
</script>
```

انقر نقرًا مزدوجًا على عنصر مضمَّن يحتوي على كتلة محتوى، أو انقر **تحرير المحتوى…** في اللوحة اليمنى، لفتح النموذج بجانب معاينة للعنصر. ويظل تبويب **الشيفرة** يحتوي على الصفحة كاملة. يعرض النموذج:

- كل كلمة أو جملة في مربع نص، وكل رقم في مربع أرقام، وكل قيمة صحيحة أو خاطئة في مربع اختيار؛
- قائمة الكلمات أو الأرقام بعنصر واحد في كل سطر؛
- قائمة السجلات، مثل `parts` أعلاه، على هيئة جدول: عمود لكل حقل، مع أزرار لإضافة الصفوف ونقلها وإزالتها؛
- مجموعة الحقول `{ … }` على هيئة حقولها، بإزاحة إلى الداخل.

يوجد مفتاحان اختياريان لضبط النموذج. والمفاتيح التي تبدأ بـ `$` لا تظهر كحقول:

- `"$labels": { "dv": "Δv (km/s)" }` يعطي الحقل اسمًا. وبدون تسمية، يظهر `altitudeKm` بالشكل "Altitude km".
- `"$choices": { "status": ["Open", "In work", "Closed"] }` يحوّل الحقل إلى قائمة منسدلة أينما ظهر.

عيِّن النص باستخدام `textContent` لا `innerHTML`، كي يظهر الرمز `<` المكتوب في النموذج كما هو.

### بناؤه نقرة بعد نقرة

يمكن للعنصر المضمَّن أن يُبنى تدريجيًا مع كل نقرة على شريحته، كما تفعل الرسوم التخطيطية الخاصة بـ Parallax. في اللوحة اليمنى، اضبط **الخطوات** على عدد النقرات اللازمة، و**الخطوة الأولى عند خطوة الشريحة** إذا كانت عناصر أخرى على الشريحة تظهر أولًا. يتلقى سكربته النقرات عبر `parallax`:

```html
<script>
  parallax.onStep((step, from) => {
    // 0 before the first click, up to the number of steps
    document.querySelector('#tangent').style.opacity = step >= 1 ? 1 : 0
  })
  parallax.onShow(() => startMoving())   // its slide came up
  parallax.onHide(() => stopMoving())    // its slide was left
</script>
```

- ارسم شكل كل خطوة بغض النظر عن الخطوة التي سبقتها: فالرجوع إلى شريحة ينتقل مباشرةً إلى خطوتها الأخيرة.
- يحمّل العرض التقديمي العناصر المضمَّنة لكل الشرائح عند فتحه، لذا ابدأ الحركة في `onShow` لا عند تحميل الصفحة.
- في المحرر، يُعرض العنصر المضمَّن عند خطوته الأخيرة.
- تشير `parallax.step` و`parallax.steps` و`parallax.shown` إلى موضعه الحالي.

## رسومات p5.js

1. افتح **إدراج** في شريط الأدوات، ثم انقر **p5.js** ضمن **تضمين**.
2. يُفتح محرر شيفرة محمَّل مسبقًا بمكتبة p5.js.
3. اكتب رسمتك في p5.js باستخدام `setup()` و`draw()`.
4. انقر **تطبيق**. تظهر الرسمة حية على الشريحة.

### مثال على الناتج

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## نصائح

- تتلقى عناصر HTML المضمَّنة `EMBED_WIDTH` و`EMBED_HEIGHT` كمتغيرات JavaScript عامة، فاستخدمها لضبط حجم canvas بشكل متجاوب.
- اضغط زر **معاينة الشريحة** في اللوحة اليمنى لاختبار العنصر المضمَّن في وضع العرض دون التنقل عبر العرض التقديمي كاملًا.
- تدعم العناصر المضمَّنة التفاعل بالفأرة في وضع العرض، فتأثيرات التمرير فوق العناصر ومعالجات النقر والتمرير كلها تعمل داخل iframe.
- العنصر المضمَّن الفارغ يعني عادةً أن سكربته فشل. تعرض وحدة تحكم المتصفح السبب، كما تسرد `render_slide` لدى وكيل الذكاء الاصطناعي الأخطاء مع أسطرها وأي مكتبة لم تُحمَّل.
- يمكن لعناصر HTML المضمَّنة ورسومات p5 قراءة مجموعات بيانات العرض التقديمي باستخدام `parallax.datasets.query("name")`، في المحرر وأثناء العرض. راجع [مجموعات البيانات الحية](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
