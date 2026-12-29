# 앱솔루트솔루션 홈페이지

산업용 자석과 정밀 고무 부품을 소개하고 견적 문의를 받는 홈페이지입니다. (한국어 · 영어 · 중국어)

Vue 3 · Vite · vite-ssg(정적 페이지 생성) · Three.js(첫 방문 3D 영상)

## 실행

```
npm ci            # 처음 한 번: 필요한 패키지 설치
npm run dev       # 개발 서버 http://localhost:7222
npm run build     # 배포용 파일을 dist/ 에 생성
npm run preview   # 빌드 결과 확인 http://localhost:7222
```

## 환경 설정 (`.env`)

최상위 폴더에 `.env` 파일을 만들고 아래 값을 채웁니다. 이 파일은 git에 올라가지 않습니다.

| 이름 | 용도 |
|---|---|
| `VITE_EMAILJS_PUBLIC_KEY` | 견적 메일 전송 (EmailJS) |
| `VITE_EMAILJS_SERVICE_ID` | 견적 메일 전송 (EmailJS) |
| `VITE_EMAILJS_TEMPLATE_ID` | 견적 메일 전송 (EmailJS) |
| `VITE_EMAILJS_REPLY_TO` | 견적 메일 회신 주소 |
| `STAFF_PASSWORD` | 사내 공지 사번. 비우면 사내 공지는 열리지 않음 |

`VITE_`로 시작하는 값은 사이트 파일에 그대로 들어가 외부에서 볼 수 있습니다. 비밀값은 넣지 마세요.

## 폴더

| 위치 | 내용 |
|---|---|
| `content/` | 게시글과 첨부 파일 ([작성 가이드](content/README.md)) |
| `src/data/` | 회사 정보, 제품, 기술정보, 약관 |
| `src/i18n/locales/` | 언어별 화면 문구 |
| `src/views/`, `src/components/` | 화면과 부품 |
| `public/` | 이미지와 글꼴 ([이미지 출처](CREDITS.md)) |
| `private/` | 외부에 공개하면 안 되는 자료. git에 올라가지 않음 |

## 버전

`.version` 파일의 값이 홈페이지 맨 아래에 표시됩니다.
