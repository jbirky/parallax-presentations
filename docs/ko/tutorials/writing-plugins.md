---
source: 59fa89d5418e
---

# 플러그인 작성

플러그인은 한 종류의 슬라이드 요소를 그리는 웹 페이지입니다. Parallax는 이 페이지를 샌드박스 프레임에 표시하고, 요소의 설정을 전달하며, 페이지가 변경한 설정을 저장합니다. 플러그인은 공개 GitHub 저장소에 둡니다. Parallax는 태그에서 버전을 가져오고, 관리자가 검토한 뒤에 [갤러리](https://parallax-presentations.com/plugins)에 등록됩니다.

[플러그인 템플릿](https://github.com/jbirky/parallax-plugin-template)에서 시작하세요. **Use this template**를 선택하면, 새 저장소에 처음 푸시할 때 저장소 이름이 플러그인 이름이 됩니다. 템플릿에는 동작하는 예제, 의존성 없는 빌드, 테스트, 그리고 이 페이지의 규칙을 검사하는 `npm run check`가 들어 있습니다. [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets)은 같은 방식으로 만든 더 큰 플러그인입니다.

## 저장소

게시하는 태그 시점의 저장소에는 다음이 있어야 합니다.

```
parallax-plugin.json   매니페스트
README.md              갤러리의 플러그인 페이지에 표시됨
dist/
  sandbox.html         요소의 페이지
  icon.svg             선택 사항: .svg 또는 .png
```

`dist/`의 빌드된 파일을 커밋하세요. Parallax는 태그 시점의 저장소 내용을 가져와 각 파일을 커밋과 대조하며, 저장소에서 아무것도 빌드하거나 실행하지 않습니다. 한 버전의 `dist/`에는 파일이 최대 40개, 전체 2MB, 파일당 1MB까지 들어갈 수 있으며 심볼릭 링크는 허용되지 않습니다.

## 매니페스트

```json
{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "description": "Kepler orbits you can drag, with the areas swept out in equal times.",
  "license": "MIT",
  "author": { "name": "Your Name", "url": "https://github.com/you" },
  "homepage": "https://github.com/you/parallax-orbits",
  "sandbox": "./sandbox.html",
  "icon": "./icon.svg",
  "categories": ["physics", "astronomy"],
  "keywords": ["Kepler", "orbits"],
  "permissions": [],
  "contributes": {
    "elementTypes": [
      {
        "type": "kepler-orbits",
        "label": "Kepler orbits",
        "defaultSize": { "width": 640, "height": 420 },
        "defaultData": { "eccentricity": 0.5 }
      }
    ]
  }
}
```

| 필드 | 규칙 |
| --- | --- |
| `id` | `io.github.you.orbits`처럼 소문자 역DNS 형식. 프레젠테이션은 id로 플러그인을 찾으므로, 저장소에서 한 번 사용한 id는 바꿀 수 없고 다른 저장소가 가져갈 수도 없습니다. `com.parallax.`로 시작하는 id는 Parallax 전용입니다. |
| `version` | 태그와 같은 Semver. 태그 `v1.2.0` 또는 `1.2.0`에는 `"version": "1.2.0"`이 필요합니다 |
| `name`, `description` | 필수, 각각 최대 60자, 300자 |
| `license` | 필수: `MIT` 같은 SPDX id |
| `sandbox` | 필수: 페이지, `dist/`에 있는 `.html` 파일 |
| `icon` | 선택 사항: `dist/`에 있는 `.svg` 또는 `.png`, 갤러리에 표시됨 |
| `homepage`, `author` | 선택 사항. 링크는 `https`여야 합니다 |
| `categories` | 선택 사항, 다음 중 최대 3개: math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | 선택 사항, 최대 10개, 각각 최대 30자. 갤러리 검색에 사용됩니다 |
| `permissions` | 페이지가 접근할 수 있는 호스트. `network:cdn.jsdelivr.net` 또는 `network:*.example.org`처럼 각각 `network:<host>` 형식으로 씁니다. 최대 20개. |
| `contributes.elementTypes` | 요소 유형 1~10개. `type`은 소문자, 숫자, 하이픈으로 최대 40자이며, 다른 플러그인이 이미 쓰는 것은 사용할 수 없습니다. `label`은 필수이며 최대 60자입니다. `defaultSize`는 가로세로 각각 20~4,000픽셀입니다. `defaultData`는 최대 64KB이며, 새 요소의 설정 초깃값이 됩니다. |

커뮤니티 플러그인에는 편집기 내부에서 실행되는 스크립트인 `main`이나, 이를 필요로 하는 기여 항목(`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`)을 넣을 수 없습니다. 이런 항목이 있으면 가져오기가 거부되고 위반한 규칙이 표시됩니다.

## 페이지

`sandbox.html`은 하나의 독립된 페이지입니다. Parallax가 프레임에 직접 써 넣기 때문에 `dist/`의 다른 파일로 연결하는 링크는 동작하지 않습니다. 스크립트, 스타일, 데이터는 페이지 안에 넣거나, `permissions`에 나열한 호스트에서 라이브러리를 불러오세요.

프레임은 요소 크기와 같으므로 페이지 크기를 `window.innerWidth`와 `window.innerHeight`에 맞추고 `resize` 때 다시 그리세요. 슬라이드가 비쳐 보이도록 페이지 배경을 투명하게 두거나, 배경을 정하는 설정을 제공하세요.

편집기에서는 요소가 선택된 동안에만 클릭과 마우스 오버를 받습니다. 프레젠테이션을 발표할 때는 항상 받습니다.

## Parallax와 주고받기

Parallax는 페이지 자체 스크립트가 실행되기 전에 페이지에 `window.parallax`를 넣습니다.

| 호출 | 하는 일 |
| --- | --- |
| `parallax.data` | 요소의 설정. `defaultData`에서 시작하는 사본입니다 |
| `parallax.onDataChanged(fn)` | 설정이 바뀔 때 설정을 인수로 `fn`을 호출합니다. 편집기가 처음 설정을 보낼 때, **실행 취소** 후, 함께 편집하는 사람이 설정을 바꿀 때가 해당합니다 |
| `parallax.updateData(patch)` | `patch`를 설정에 병합합니다. 편집기에서는 변경이 저장되고 실행 취소할 수 있습니다. 발표 중인 프레젠테이션에서는 발표하는 동안만 유지됩니다. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | 요소의 크기 |
| `parallax.datasets` | 프레젠테이션의 데이터 세트. [라이브 데이터 세트](./live-datasets.md#datasets-in-html-p5-and-plugin-elements)에 설명된 `list()`, `schema(name)`, `query(name, { columns, limit, offset })`, `load(name)` |
| `parallax.fetch(url, options)` | `permissions`에 나열한 호스트에 대한 `fetch` |
| `parallax.reportError(message)` | 편집기 콘솔에 메시지를 기록합니다 |

편집기에서 `parallax.data`는 페이지가 로드되고 잠시 뒤 편집기가 설정을 보낼 때까지 비어 있습니다. 이 값으로 그리고, 값이 바뀔 때마다 다시 그리세요.

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

발표되는 프레젠테이션에는 요소가 이름으로 지정한 데이터 세트만 포함됩니다. 요소 설정에 들어 있는 데이터 세트 이름도 해당되므로, 사용자가 고른 이름을 요소 데이터에 저장해 두세요. `parallax.datasets.query`에 그 이름이 필요합니다.

## 페이지가 접근할 수 있는 것

페이지는 자체 출처를 가진 샌드박스에서 실행됩니다. 쿠키나 Parallax의 다른 부분을 읽을 수 없고 `localStorage`는 예외를 발생시키므로, 유지해야 할 내용은 요소 설정에 저장하세요.

페이지는 `permissions`에 나열한 호스트에서만 `https`로 불러오거나 가져올 수 있습니다. 인라인 스크립트와 스타일, `data:` 및 `blob:` 주소는 동작하며, 다른 사이트의 이미지와 글꼴을 포함한 나머지는 모두 차단됩니다. 호스트를 하나도 나열하지 않은 플러그인은 오프라인과 내보낸 프레젠테이션에서도 동작합니다.

## 시험해 보기

`dist/sandbox.html`을 브라우저에서 단독으로 여세요. 이때는 `window.parallax`가 없으므로, Exoplanet plot처럼 없을 때는 기본값에서 시작하도록 하세요. 가능한 부분은 일반 함수로 테스트하세요. Exoplanet plot의 테스트는 `dist/`를 소스와 대조하고 매니페스트가 이 규칙을 따르는지도 검사합니다.

## 게시

1. 커밋에 `v1.0.0` 같은 버전 태그를 붙이고 태그를 푸시합니다.
2. 편집기에서 **플러그인 › 플러그인 찾아보기… › 게시**를 엽니다. 저장소 주소를 붙여 넣고 **조회**를 선택한 다음, 태그를 고르고 **가져오기**를 선택합니다. 플러그인이 규칙을 어기면 가져오기가 거부되고 위반한 규칙이 모두 표시됩니다.
3. 관리자가 버전을 검토합니다. 관리자는 커밋, 접근 가능한 호스트, 파일, 마지막으로 승인된 버전 이후의 변경 사항, 기본 설정으로 실행되는 플러그인을 확인합니다. **게시** 아래의 **내 가져오기**에서 상태와 관리자가 남긴 메모를 볼 수 있습니다.

버전이 승인되면 플러그인이 갤러리와 **찾아보기**에 등록됩니다.

## 새 버전

`parallax-plugin.json`의 버전을 바꾸고 빌드, 커밋, 태그를 한 뒤 태그를 푸시합니다. Parallax는 매일 밤 등록된 플러그인 저장소에서 새 버전 태그를 찾아 검토용으로 가져옵니다. 더 빨리 검토받으려면 **게시**에서 직접 가져오세요.

프레젠테이션은 요소를 삽입할 때의 버전을 유지합니다. 더 새로운 버전이 승인되면, 해당 플러그인을 쓰는 프레젠테이션을 여는 사람에게 편집기가 새 버전을 제안합니다. 따라서 한 버전의 설정을 다음 버전이 읽을 수 있도록 유지하세요. 기존 설정의 이름을 바꾸지 말고 기본값이 있는 새 설정을 추가하세요.
