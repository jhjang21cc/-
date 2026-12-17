# 냉장고 털어 수라간 · PWA 배포 패키지

한식 수라간 · 딱맞춤 레시피 미니앱을 어디서든 설치형 앱(PWA)으로 열 수 있게 묶은 정적 웹 패키지입니다.

## 들어 있는 파일
- `index.html` — 앱 본체 (웹폰트 CDN 링크, PWA 메타 태그, 서비스 워커 등록 포함)
- `manifest.json` — 앱 이름·색·아이콘 설정
- `sw.js` — 서비스 워커 (오프라인 캐시)
- `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` — 홈 화면 아이콘
- `img/` — 조리 사진 70장

## 배포 방법 (폴더째 올리면 끝)
- **Netlify Drop** — https://app.netlify.com/drop 에 이 폴더를 끌어다 놓으면 바로 주소가 생깁니다.
- **Cloudflare Pages** — Create project → Direct Upload 로 이 폴더를 올립니다.
- **Vercel** — New Project → 이 폴더를 배포합니다.
- **GitHub Pages** — 저장소에 이 파일들을 올리고 Settings → Pages 에서 공개합니다.

빌드 과정은 없습니다. 어떤 정적 호스팅에 올려도 그대로 동작합니다.

## 알아둘 점
- 설치(홈 화면에 추가)와 오프라인 캐시는 **HTTPS**에서만 동작합니다 (Netlify·Vercel·Cloudflare·GitHub Pages는 모두 HTTPS).
- 웹폰트는 Pretendard(jsDelivr CDN), Hahmlet·JetBrains Mono(Google Fonts)에서 불러오며, 인터넷이 끊기면 기기에 있는 서체로 자연스럽게 대체됩니다.
- 서비스 워커가 처음 한 번 앱을 연 뒤 조리 사진을 조금씩 미리 받아 두어, 비행기 모드에서도 사진까지 보입니다.
- 조리 메모는 기기 브라우저의 localStorage에 저장됩니다.
