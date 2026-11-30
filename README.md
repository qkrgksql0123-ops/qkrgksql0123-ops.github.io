# 박한비 Portfolio

풀스택 팀 프로젝트 2개(OOTD-LOGIC · 골든아워)를 기술 구조와 UI/UX 중심으로 정리한 학교 과제용 포트폴리오 사이트 (GitHub Pages 배포)

- 메인: `index.html` (HOME · PROJECTS · ENGINEERING · SKILLS · ABOUT · CONTACT)
- 상세: `ootd.html` (OOTD-LOGIC), `goldenhour.html` (골든아워)
- 상세 페이지 공통 목차: Overview → My Role → Tech Stack → Architecture → Backend → Frontend → UI/UX → Challenge → Result

## 폴더 구조

```
portfolio/
├── index.html            # 메인 (HOME · PROJECTS · TECH · UI/UX · ABOUT · CONTACT)
├── ootd.html             # 프로젝트 1 상세 (개선 전후 비교 슬라이더 포함)
├── goldenhour.html       # 프로젝트 2 상세
├── css/style.css
├── js/main.js            # 터미널 · 요청 흐름 애니메이션 · 순위 시뮬레이터 · API 플레이그라운드 · 비교 슬라이더 · 영상 모달
└── assets/
    ├── img/ootd/         # 개선 전후 캡처 15장 (1440×900)
    ├── img/goldenhour/   # 화면 캡처 9장
    └── video/            # ootd-demo.mp4 · goldenhour-demo.mp4
```

## 배포 전 체크리스트

- [ ] 각 페이지 문구가 사실과 맞는지 최종 확인 (특히 My Role, 배운 점, 개선할 점)
- [ ] 영상을 직접 녹화한 것으로 바꾸려면 assets/video/ 에 같은 이름으로 덮어쓰기

## 영상 넣는 방법

버튼의 `data-video` 값만 바꾸면 됩니다.

```html
<!-- 방법 A: 저장소에 mp4 직접 업로드 -->
<button data-video="assets/video/ootd-demo.mp4" data-video-title="OOTD-LOGIC 시연">

<!-- 방법 B: YouTube '일부 공개' 업로드 후 주소 붙여넣기 -->
<button data-video="https://youtu.be/영상ID" data-video-title="OOTD-LOGIC 시연">
```

- GitHub는 **파일당 100MB 초과 시 업로드 거부**, 50MB부터 경고. 영상이 크면 방법 B 추천.
- mp4로 할 경우 1080p, H.264로 인코딩하면 1~2분 영상은 보통 수십 MB 수준.

## GitHub Pages 배포

```bash
# 1. GitHub에서 저장소 생성: YOUR_GITHUB_ID.github.io  (이 이름이면 주소가 https://YOUR_GITHUB_ID.github.io)
# 2. 로컬에서 push
cd portfolio
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_ID/YOUR_GITHUB_ID.github.io.git
git push -u origin main
```

3. 저장소 **Settings → Pages → Build and deployment**
   - Source: `Deploy from a branch`
   - Branch: `main` / `/ (root)` → Save
4. 1~2분 후 `https://YOUR_GITHUB_ID.github.io` 접속

> 저장소 이름을 `portfolio`처럼 다르게 하면 주소는 `https://YOUR_GITHUB_ID.github.io/portfolio/` 가 됩니다. 모든 경로가 상대경로라 그대로 동작합니다.

## 로컬에서 미리보기

```bash
cd portfolio
python -m http.server 5500
# 브라우저에서 http://localhost:5500
```
