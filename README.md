# AI 아트 스튜디오 수업 플랫폼

교안 111쪽과 추가 화면(107-1쪽, 107-2쪽)을 선생님이 넘기면 학생 화면이 함께 움직이고, 학생은 워크시트를 쓰고 작품을 올립니다.

- 학생: https://amplove75-hash.github.io/vibe_image/
- 선생님: https://amplove75-hash.github.io/vibe_image/teacher.html

## 파이어베이스 설정 (처음 한 번)

[Firebase 콘솔](https://console.firebase.google.com/project/vibe-image-67f27)에서 합니다.

1. **Authentication → 로그인 방법**에서 **익명**과 **Google**을 켭니다. 학생은 익명, 선생님은 Google로 들어옵니다.
2. **Authentication → 설정 → 승인된 도메인**에 `amplove75-hash.github.io`를 추가합니다.
3. **Realtime Database → 규칙**의 내용을 모두 지우고 [`database.rules.json`](database.rules.json) 내용을 붙여 넣은 뒤 **게시**합니다.
4. 곧바로 선생님 주소에서 Google로 로그인합니다. **가장 먼저 로그인한 계정이 선생님으로 등록**됩니다.

선생님 계정을 바꾸려면 Realtime Database에서 `config/owner`를 지우고 새 계정으로 먼저 로그인합니다.

## 수업하기

1. 선생님 화면에서 학교와 학년·반을 적어 반을 만듭니다.
2. **수업 열기** → **반 코드**를 누르면 QR과 주소가 나옵니다. 이 주소로 들어온 학생은 닉네임만 적습니다.
3. 모두 들어오면 **새 닉네임 입장 닫기**를 누릅니다.
4. 학생이 다른 기기에서 같은 닉네임으로 들어오면 선생님 화면에 허락 요청이 뜹니다.

## 활동지 내려받기

- 학생: **내 워크북**에서 전체 또는 차시별로, 활동 쪽에서는 그 활동지만 PDF로 받습니다.
- 선생님: **진도**에서 반 전체를 PDF 한 파일이나 학생별 PDF 압축 파일로 받고, 표의 **PDF** 버튼으로 한 명씩 받습니다.

## 퀴즈 대회

선생님 화면 **퀴즈** 탭에서 **퀴즈 대회 열기**를 누르면 모든 학생 화면이 퀴즈로 바뀝니다. 15문제이고 한 문제에 20초입니다. 문제는 `js/quiz.js`에서 고칩니다.

## 파일

| 위치 | 내용 |
|---|---|
| `js/activities.js` | 쪽마다 학생이 하는 활동 |
| `js/app.js` | 학생 화면과 선생님 화면 |
| `js/download.js` | 활동지 PDF 만들기 |
| `js/script.js` | 쪽마다 선생님 강의 대본 |
| `js/portfolio.js` | 107-1쪽 포트폴리오 프롬프트 예시와 PDF 읽기 |
| `js/site.js` | 107-2쪽 온라인 전시회: 학생 HTML 읽기와 안전하게 보여 주기 |
| `js/quiz.js` | 퀴즈 대회 15문제 |
| `js/camera.js` | 18쪽 카메라 3D 장면 |
| `js/store.js` | 파이어베이스 연결 |
| `js/firebase-config.js` | 파이어베이스 프로젝트 설정 |
| `slides/` | 슬라이드 그림. 같은 이름의 `.webp`로 바꾸면 교체됩니다 |
| `database.rules.json` | 데이터베이스 보안 규칙 |

이미지는 줄여서 Realtime Database에 저장합니다. 수업이 끝난 반은 반 목록에서 삭제하면 기록과 이미지가 함께 지워집니다.
