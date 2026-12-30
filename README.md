# 개발 포트폴리오 V2 — 실제 프로젝트 화면 중심

`index.html`을 브라우저에서 열면 됩니다. GitHub Pages에서도 동일하게 동작합니다.

## 실제 화면 등록

- 프로젝트 상세 상단의 서비스 화면 영역은 원본 배포 URL을 iframe으로 요청합니다. 배포 서버 중단 또는 iframe 차단 시 새 탭 링크를 사용하세요. 현재 두 배포 주소의 접속 상태를 확인하지 못했습니다.
- 실제 스크린샷 PNG를 `screenshots/<프로젝트 ID>/01.png` ~ `04.png`로 넣으면 자동으로 상세 화면 갤러리에 나타납니다. 빈 폴더에는 이미지가 표시되지 않습니다.
- 화면을 인위적으로 생성하거나 샘플 기능으로 대체하지 않습니다. 원본 발표 자료 및 소스는 스크린샷과 구분합니다.
- 캡처 전 계정 정보, 토큰, 개인 식별 정보 및 내부 자료를 가리세요.

| 프로젝트 ID | 권장 실제 화면 |
|---|---|
| safe | 메인 대시보드, 지역별 사고 분석, 정책 비교, 미래전망 |
| lol-churn | 메인 대시보드, 사용자 분석, 모델 평가, SHAP |
| kamp | CN7/RG3 실행 결과와 분석 그래프 (운영 웹 화면이 아닌 분석 증빙) |
| playmate | 메인, 파티 모집, 커뮤니티, 상세 기능 |
| crime-scene | 타이틀, NPC 대화, 증거, 엔딩 |
| escape-home | 독립 설계, 추천, 계약 지원의 실제 개발 화면 |
| resident-103 | 타이틀, 탐색, NPC, 증거 화면 |

## GitHub Pages 배포

Public 저장소 `doldolkooong.github.io`에 이 폴더 내부의 모든 파일을 올립니다. Settings → Pages → Deploy from a branch → main / (root) → Save.

기존 저장소가 없는 경우 GitHub CLI 인증 후 다음 명령을 실행할 수 있습니다.

```powershell
git init -b main
git add .
git commit -m "feat: publish portfolio"
gh repo create doldolkooong.github.io --public --source=. --remote=origin --push
```

공개 사이트 주소: https://doldolkooong.github.io/ (배포 이후 활성화)

프로젝트 기간과 일부 개인 기여·운영 기록의 확인 필요 사항은 V1에서 유지했습니다. 실제 화면 캡처는 미확보 상태로, 링크를 제공하는 것과 실제 운영 확인을 구분합니다.
