# 모아검색 (abbbb)

한 번의 검색어로 여러 도서·지식 사이트를 동시에 여는 멀티 검색 도구입니다.
배포 주소: https://abbbb.pages.dev/

## 구조
```
index.html             화면 + 검색 로직 (목록은 브라우저 localStorage에 저장)
functions/api/sites.js 검색 사이트 '기본 목록'을 Cloudflare KV에 읽고 쓰는 API
```

## KV 동작 방식
- `GET /api/sites` : KV에 저장된 기본 목록을 돌려줍니다(누구나).
- `PUT /api/sites` : 기본 목록을 저장합니다. `X-Admin-Key` 헤더가 `ADMIN_KEY`와 같아야 합니다.
- 처음 방문한 사람(브라우저에 저장된 목록이 없음)은 KV 목록을 받습니다.
- **기본 목록 복원**을 누르면 KV 목록으로 돌아갑니다.
- 화면 아래 **☁ 서버 기본목록으로 저장**을 누르고 관리자 키를 넣으면 현재 목록이 KV에 저장됩니다.
- KV가 비어 있거나 연결되지 않았으면 `index.html` 안의 기본 6개 사이트를 씁니다.

## Cloudflare 설정 (한 번만)
1. Workers & Pages → **KV** → Create namespace (예: `moa-kv`)
2. Pages 프로젝트 `abbbb` → Settings → **Bindings** → Add → KV namespace
   - Variable name: `MOA_KV`, Namespace: `moa-kv`
3. Settings → **Variables and Secrets** → Add (Secret)
   - Name: `ADMIN_KEY`, Value: 본인만 아는 긴 문자열
4. 이 GitHub 저장소를 Pages 프로젝트에 연결(Settings → Builds → Connect to Git)하거나,
   `npx wrangler pages deploy . --project-name abbbb` 로 배포
   - 빌드 명령: 없음 / 출력 디렉터리: `/`
5. 설정 변경 후에는 재배포해야 바인딩이 적용됩니다.
