# fb-link-expander (페북 공유 링크 변환기)

페이스북 앱에서 나온 `facebook.com/share/...` 링크를 **최종 게시글 링크**로 풀어서 보여주는 간단한 웹사이트야.

## 1) 로컬 실행 (테스트)
1. Node.js 18 이상 설치
2. 폴더에서 실행:

```bash
npm install
npm start
```

브라우저에서 `http://localhost:3000` 접속.

## 2) 배포 (아무 Node 호스팅에 올리면 됨)
- Render / Railway / Fly.io / AWS / Naver Cloud 등 **Node 서버 실행 가능한 곳**이면 OK
- `npm install` 후 `npm start`만 돌리면 됨.
- 포트는 환경변수 `PORT`를 자동으로 따라가.

## 엔드포인트
- `GET /api/expand?url=<facebook url>` : `{ input, finalUrl }` 반환
- `GET /u?url=<facebook url>` : 최종 URL로 301 리다이렉트 (카톡에 붙여넣기용)

## 참고
- 악용 방지 때문에 facebook.com / m.facebook.com / fb.watch만 허용해.
