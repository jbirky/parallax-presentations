---
source: 6e41c62c579c
---

# Анимированный текст

Инструмент «Анимированный текст» позволяет вставлять текст с анимационными эффектами из галереи шаблонов — без программирования.

## Как открыть галерею

Откройте меню **Вставить** на панели инструментов и в разделе **Текст** нажмите **Анимированный текст**. Откроется окно с сеткой шаблонов, предпросмотром в реальном времени и настройками параметров.

## Порядок работы

1. **Выберите шаблон** на левой панели.
2. **Введите текст** в текстовое поле.
3. **Настройте параметры**: шрифт, размер, цвет, длительность.
4. Следите, как **предпросмотр** обновляется в реальном времени.
5. Нажмите **Вставить**, чтобы разместить анимацию на текущем слайде как встроенный HTML-элемент.

После вставки элемент можно перемещать и менять его размер, как любой другой. Чтобы позже изменить содержимое, дважды щёлкните элемент — откроется редактор HTML.

## Шаблоны

### Пишущая машинка

Символы появляются по одному с мигающим курсором, будто текст набирают на клавиатуре.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-typewriter.html" style="width:100%;height:100px;border:none"></iframe>
</div>

### Появление слов

Слова по очереди проявляются и выезжают вверх с небольшой задержкой.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-word-reveal.html" style="width:100%;height:100px;border:none"></iframe>
</div>

### Вращение

Текст появляется из-за плоскости, поворачиваясь в 3D вокруг оси Y, а затем плавно покачивается.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-revolve.html" style="width:100%;height:120px;border:none"></iframe>
</div>

### Волна

Буквы поднимаются и опускаются по очереди, образуя синусоидальную волну.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-wave.html" style="width:100%;height:100px;border:none"></iframe>
</div>

### Табло

Буквы перелистываются, как на табло вылетов в аэропорту: каждый символ поворачивается сверху вниз.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-splitflap.html" style="width:100%;height:100px;border:none"></iframe>
</div>

### Каскадное проявление

Буквы одна за другой проступают из размытия, постепенно открывая текст.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-fade.html" style="width:100%;height:100px;border:none"></iframe>
</div>

### Круговая орбита

Текст расположен по кругу и непрерывно вращается.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-circular.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Глитч

Цифровой сбой с расслоением цветовых каналов на голубой и пурпурный.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-glitch.html" style="width:100%;height:110px;border:none"></iframe>
</div>

### Отскок

Буквы падают сверху и пружинисто отскакивают.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-bounce.html" style="width:100%;height:110px;border:none"></iframe>
</div>

### Разлёт из центра

Буквы с поворотом разлетаются от центра наружу.

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/kinetic-stagger.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Советы

- После вставки подгоните размер элемента под макет слайда.
- Созданный HTML полностью автономен — он работает при экспорте и в общих ссылках.
- Чтобы изменить анимацию после вставки, дважды щёлкните элемент — откроется редактор HTML.
- В режиме показа анимация воспроизводится заново каждый раз, когда слайд становится активным.
