# 정지원 JI WON JUNG 포트폴리오

촬영감독, 조명감독 정지원의 영상 포트폴리오 사이트입니다. 빌드 없이 HTML, CSS, JavaScript 파일 그대로 동작합니다.

- 주소: https://jwarchive05.github.io

## 내 컴퓨터에서 보기

`index.html`을 더블클릭하면 작품이 나오지 않습니다. 이 폴더에서 로컬 서버를 켜고 http://localhost:8000 을 엽니다.

```bash
python3 -m http.server 8000
```

## 작품 추가하기

1. 썸네일, 스틸컷, 미리보기 클립을 아래 규칙대로 `assets/`에 넣습니다.
2. `data/works.json`의 `[` 바로 아래에 다음 내용을 붙여넣고 고칩니다.
3. 로컬에서 확인한 뒤 commit, push 하면 1~2분 뒤 사이트에 반영됩니다.

```json
{
  "id": "red-shoes",
  "title": "빨간 구두",
  "titleEn": "Red Shoes",
  "year": 2025,
  "category": "단편영화",
  "role": ["촬영감독", "조명감독"],
  "client": "",
  "thumb": "assets/thumbs/red-shoes.webp",
  "preview": "assets/previews/red-shoes.mp4",
  "video": "https://vimeo.com/000000000",
  "description": "작품 설명 2~4문장",
  "credits": [
    { "role": "감독", "name": "홍길동" }
  ],
  "stills": ["assets/stills/red-shoes-01.webp"],
  "featured": false
},
```

| 항목 | 필수 | 설명 |
|---|---|---|
| `id` | O | 영문 소문자, 숫자, 하이픈. 작품마다 달라야 하고 상세 페이지 주소가 됩니다 |
| `title`, `year`, `category`, `role` | O | 하나라도 없으면 그 작품은 화면에 나오지 않습니다 |
| `thumb` | O | 비워 두면 기본 이미지가 대신 나옵니다 |
| `preview` | | 마우스를 올리면 재생됩니다. 없으면 썸네일이 살짝 커집니다 |
| `video` | | Vimeo 또는 YouTube 주소. 없으면 영상 영역이 숨겨집니다 |
| `titleEn`, `client`, `description`, `credits`, `stills` | | 비워 두면 해당 부분이 숨겨집니다 |
| `featured` | | `true`인 작품이 맨 앞에 오고, 릴이 없을 때는 그중 첫 작품이 메인에 크게 나옵니다 |

필터 버튼은 작품에 적힌 `category`와 `role`로 자동으로 만들어집니다. 같은 항목은 글자를 똑같이 적어야 합니다.

### 작품이 안 보일 때

- 목록 전체가 안 보이면 `works.json`의 쉼표나 따옴표를 확인합니다. 마지막 작품의 `}` 뒤에는 쉼표가 없어야 합니다.
- 한 작품만 안 보이면 브라우저 콘솔(Chrome: `Cmd + Option + J`)에 빠진 항목이 적혀 있습니다.

## 릴과 색으로 보기

`data/extras.json`에 첫 화면 릴과 색 순서가 들어 있습니다.

- `reel.segments`: 릴에서 각 작품이 시작하는 시각(초)과 작품 `id`입니다. 릴 영상(`assets/reel.mp4`)을 바꾸면 이 시각도 함께 고칩니다.
- `spectrum`: 스틸컷을 색 순서로 나열한 목록입니다. 새 작품의 스틸컷은 여기에 없어도 맨 뒤에 자동으로 붙습니다. 색에 맞는 자리에 넣으려면 원하는 위치에 한 줄을 추가합니다.

## 이미지와 영상 규칙

| 종류 | 폴더 | 형식 | 크기 |
|---|---|---|---|
| 썸네일 | `assets/thumbs/` | WebP, 16:9, 가로 1280px (대표작은 1920px) | 200KB 이하 |
| 스틸컷 | `assets/stills/` | WebP, 가로 1920px | 300KB 이하 |
| 작은 스틸컷 | `assets/stills-small/` | WebP, 가로 640px (색으로 보기에 사용) | 50KB 이하 |
| 미리보기 | `assets/previews/` | MP4(H.264), 3~5초, 무음, 720p | 2MB 이하 |

- 대표작 썸네일은 데스크톱에서 위아래가 잘리므로 중요한 부분이 가운데 있는 장면을 고릅니다.
- 본편 영상은 여기에 넣지 않고 Vimeo나 YouTube에 올립니다.

JPG나 PNG를 WebP로 바꾸는 명령입니다. `cwebp`가 없으면 `brew install webp`로 설치합니다.

```bash
cwebp -q 78 -resize 1280 0 원본.jpg -o assets/thumbs/red-shoes.webp
```

## 그 밖에 고칠 곳

- 소개 글, 학력, 이메일: `about.html` (참여 작품 목록은 `works.json`에서 자동으로 만들어집니다)
- 이름과 한 줄 소개: `index.html`, `work.html`, `about.html`, `404.html`
- 색, 글자 크기, 여백: `css/style.css` 맨 위의 변수
- 공유 미리보기 이미지: `assets/og-image.jpg` (1200×630)
- 도메인을 바꿀 때: 각 HTML 파일의 `og:url`, `og:image` 주소
