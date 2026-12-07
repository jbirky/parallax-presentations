---
source: 3eb440adbca5
---

# HTML 임베드와 p5.js

D3 시각화, 캔버스 애니메이션, 임의의 HTML, p5.js 스케치 등 직접 만든 대화형 콘텐츠를 슬라이드에 바로 넣을 수 있습니다.

## HTML / D3 임베드

1. 도구 모음에서 **삽입**을 열고 **임베드** 아래의 **D3**를 클릭합니다(빈 페이지로 시작하려면 **HTML**을 클릭합니다).
2. D3 산점도 예제가 들어 있는 코드 편집기가 열립니다.
3. 유효한 HTML이면 무엇이든 작성할 수 있습니다. 콘텐츠는 샌드박스 iframe 안에서 렌더링됩니다.
4. **적용**을 클릭하여 삽입합니다. 요소가 슬라이드에서 실시간으로 미리 표시됩니다.

임베드된 HTML은 완전히 독립적입니다. 발표 모드, 내보낸 파일, 공유 링크에서 모두 작동합니다. 외부 스크립트(D3, Three.js 등)는 CDN으로 불러올 수 있습니다.

### 결과 예시

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### 편집 가능한 콘텐츠

임베드의 텍스트와 숫자를 스크립트 안이 아니라 JSON 블록에 담아 둘 수 있습니다. 그러면 Parallax가 이 블록을 양식으로 보여 주므로 누구나 코드를 읽지 않고도 텍스트를 바꿀 수 있습니다. 디자인 검토 템플릿의 임베드가 이렇게 작동합니다.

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

콘텐츠 블록이 있는 임베드를 두 번 클릭하거나 오른쪽 패널에서 **콘텐츠 편집…**을 클릭하면 임베드 미리 보기 옆에 양식이 열립니다. 전체 페이지는 계속 **코드** 탭에서 볼 수 있습니다. 양식에는 다음과 같이 표시됩니다.

- 단어나 문장은 텍스트 상자로, 숫자는 숫자 상자로, true 또는 false 값은 체크박스로 표시됩니다.
- 단어나 숫자의 목록은 한 줄에 항목 하나씩 표시됩니다.
- 위의 `parts`처럼 레코드의 목록은 표로 표시됩니다. 필드마다 열이 하나씩 있고, 행을 추가, 이동, 삭제하는 버튼이 있습니다.
- 필드 그룹 `{ … }`은 그 안의 필드들이 들여쓰기되어 표시됩니다.

두 가지 선택 키로 양식을 조정할 수 있습니다. `$`로 시작하는 키는 필드로 표시되지 않습니다.

- `"$labels": { "dv": "Δv (km/s)" }`는 필드에 이름을 붙입니다. 레이블이 없으면 `altitudeKm`는 "Altitude km"로 표시됩니다.
- `"$choices": { "status": ["Open", "In work", "Closed"] }`는 해당 필드가 나오는 모든 곳에서 그 필드를 메뉴로 바꿉니다.

양식에 입력한 `<`가 그대로 표시되도록 텍스트는 `innerHTML`이 아니라 `textContent`로 설정하세요.

### 클릭할 때마다 단계별로 구성하기

Parallax의 기본 다이어그램처럼, 임베드도 슬라이드를 클릭하며 진행할 때마다 단계별로 구성되게 할 수 있습니다. 오른쪽 패널에서 **단계**를 필요한 클릭 수로 설정하고, 슬라이드의 다른 요소가 먼저 나타나야 한다면 **첫 단계를 시작할 슬라이드 단계**도 설정합니다. 스크립트는 `parallax`를 통해 클릭을 전달받습니다.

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

- 이전 단계가 무엇이었든 각 단계의 모습을 그대로 그리도록 작성하세요. 뒤로 이동해 슬라이드로 돌아오면 바로 마지막 단계로 넘어갑니다.
- 프레젠테이션은 열릴 때 모든 슬라이드의 임베드를 불러오므로, 애니메이션은 페이지가 로드될 때가 아니라 `onShow`에서 시작하세요.
- 편집기에서는 임베드가 마지막 단계 상태로 표시됩니다.
- `parallax.step`, `parallax.steps`, `parallax.shown`으로 현재 상태를 알 수 있습니다.

## p5.js 스케치

1. 도구 모음에서 **삽입**을 열고 **임베드** 아래의 **p5.js**를 클릭합니다.
2. p5.js 라이브러리가 미리 로드된 코드 편집기가 열립니다.
3. `setup()`과 `draw()`를 사용해 p5.js 스케치를 작성합니다.
4. **적용**을 클릭합니다. 스케치가 슬라이드에서 실시간으로 렌더링됩니다.

### 결과 예시

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## 팁

- HTML 임베드는 `EMBED_WIDTH`와 `EMBED_HEIGHT`를 JavaScript 전역 변수로 받습니다. 이를 사용해 캔버스 크기를 반응형으로 맞추세요.
- 오른쪽 패널의 **슬라이드 미리 보기** 버튼을 누르면 전체 덱을 넘겨 보지 않고도 발표 모드에서 임베드를 테스트할 수 있습니다.
- 임베드는 발표 모드에서 마우스 조작을 지원합니다. 호버 효과, 클릭 핸들러, 스크롤 모두 iframe 안에서 작동합니다.
- 임베드가 비어 있다면 대개 스크립트가 실패한 것입니다. 브라우저 콘솔에서 원인을 확인할 수 있으며, AI 에이전트의 `render_slide`는 오류와 해당 줄, 불러오지 못한 라이브러리를 알려 줍니다.
- HTML 임베드와 p5 스케치는 편집기에서나 발표할 때나 `parallax.datasets.query("name")`로 덱의 데이터 세트를 읽을 수 있습니다. [실시간 데이터 세트](./live-datasets.md#datasets-in-html-p5-and-plugin-elements)를 참고하세요.
