

## 영문 연봉 실수령액 계산기 2027년 기준
- 국민연금 근로자 부담률 5.0%, 건강보험 3.595%, 장기요양보험 건강보험료의 13.90%, 고용보험 0.9%를 적용.
- 한국어 계산기와 영문 계산기는 동일한 2027년 보험료율을 사용하도록 유지한다.
- 연도별 변경 시 한국어/영어 계산식, 안내 문구, FAQ, 출처 및 확인일을 함께 점검한다.
## Google AdSense 코드 관리 (2026-12-13)
- AdSense 로더 스크립트는 사이트 공통 레이아웃 `app/layout.tsx`에서 관리한다.
- 2026-12-13 기준 기존 게시자 ID의 로더 스크립트는 제거되어 있다. 새 AdSense 코드를 발급받으면 Google이 제공한 최신 코드를 확인한 뒤 이 위치에 추가한다.
- Naver 사이트 인증 및 나머지 SEO metadata는 AdSense 코드와 별개이므로 유지한다.

## 방문자 통계: 페이지뷰 기준 (2026-11-29)
- 홈 헤더 TODAY는 Cloudflare GraphQL `httpRequests1hGroups.sum.pageViews`를 사용한다. UTC 기준 최근 24개 완료 시간 버킷을 조회하며, 현재 진행 중인 시간은 제외한다.
- `sum.pageViews` 전체 값을 직접 합산해 `browserMap`에 분류된 브라우저만 집계하는 누락 가능성을 제거한다. 페이지뷰는 Cloudflare가 정의한 성공한 HTML 요청이며 새로고침과 반복 방문을 포함한다.
- GraphQL 오류, HTTP 오류, 대상 Zone 누락/중복, 잘못된 시간 버킷, 중복 시간 버킷, 잘못된 pageViews 값은 0으로 처리하지 않고 통계 API 오류로 처리한다.
- TOTAL은 `httpRequests1dGroups.sum.pageViews`를 UTC 날짜별로 `visitor-stats/pageviews-daily/YYYY-MM-DD.json`에 저장한다. 시작일 2026-11-17부터 오늘까지 모든 날짜를 순회해 합산한다. Cloudflare 일별 조회는 보존 기간 한도에 대비해 최근 28일만 다시 요청하고, 그보다 오래된 날짜는 R2 스냅샷을 사용한다.
- Cloudflare가 최근 28일 조회 범위에서 특정 날짜 row를 일시적으로 반환하지 않으면 기존 R2 스냅샷을 보존한다. 이전 스냅샷도 없으면 0으로 초기화하며, 이후 조회에서 해당 날짜 row가 나타나면 덮어써 지연된 데이터를 반영한다. 날짜별 고정 키를 사용하므로 API 반복 호출이 TOTAL을 중복 증가시키지 않는다. `.github/workflows/reconcile-visitor-pageviews.yml`이 매일 06:17 UTC에 운영 통계 API를 호출해 R2 날짜별 스냅샷을 갱신하므로 홈페이지 방문 여부에 의존하지 않는다. GitHub Actions의 `workflow_dispatch`로 수동 실행도 가능하다. R2 객체의 customMetadata에도 날짜와 pageViews를 기록하고, 목록은 cursor 기반으로 끝까지 읽어 누적 날짜가 늘어도 매번 모든 객체 본문을 내려받지 않는다. 이전 형식의 객체는 첫 조회 시 metadata를 보강한다.
- 기존 unique-IP 기준 R2 데이터와 pageViews 데이터는 절대 합산하지 않는다. TOTAL은 2026-11-17 이후 누적 페이지뷰다.
- 실제 Cloudflare 응답과 R2 저장·재조회, Build Check, Preview/운영 API를 확인하기 전에는 운영 정상화 또는 배포 완료로 보고하지 않는다.
## favicon 캐시 진단 및 배포
- Cloudflare Workers Static Assets는 public/의 _headers 파일에서 정적 리소스별 응답 헤더를 설정할 수 있다.
- /favicon.ico에 과거 캐시 응답이 남은 경우 public/_headers의 Cache-Control: no-store 규칙을 적용한다.
- 운영 배포 workflow는 Worker 배포 직후 Cloudflare Zone Cache API로 https://utilwise.kr/favicon.ico만 선택적으로 purge한다. 토큰에는 Zone Cache Purge 권한이 필요하다.
- 검증은 캐시 우회 쿼리가 없는 기본 URL을 브라우저에서 직접 열어 실제 ICO 이미지가 표시되는지 확인한다. 네이버 Search Advisor의 수집제한 상태는 재진단 결과로 별도 판정한다.

## favicon 및 앱 아이콘 정적 리소스
- 정적 파일은 `public/` 아래에서 제공한다: `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `manifest.json`.
- 아이콘 경로는 `app/layout.tsx`의 Next.js `metadata.icons` 및 `metadata.manifest`와 일치시킨다.
- `app/favicon.ico/route.ts` 형태의 route handler로 favicon을 대체하지 않는다. Next.js favicon 특수 파일 규칙과 경로 충돌을 피하기 위해 정적 파일을 사용한다.
- Preview 브라우저에서 5개 파일이 정상 표시되는 것을 확인했다. 운영 배포 후 HTTP 상태·Content-Type·파일 형식 및 홈페이지 head 링크를 재검증한다.

## 2026-11-21 방문자 통계 집계 기준 (이전 구현 기록, 현재 비활성)\n- 과거에는 `uniq.uniques` 고유 IP를 사용했으나, 2026-11-25 이후 페이지뷰 기준으로 변경했다. 아래 과거 기록은 현재 구현 기준이 아니다.\n## Cloudflare 방문자 통계 (이전 구현 기록, 현재 비활성)\n- 과거 D1/고유방문자 및 최초 baseline 1,260명 기반 설명은 현재 사용하지 않는다. 현재 기준은 문서 상단의 2026-11-29 페이지뷰 기준이다.\n## AI 블로그 관리 API (작업 브랜치)
- Endpoint: `GET/POST /api/agent/blog/posts`
- Authentication: `Authorization: Bearer <BLOG_AGENT_API_TOKEN>`
- Cloudflare Worker Secret `BLOG_AGENT_API_TOKEN`에 최소 32자의 별도 무작위 토큰을 설정한다. `ADMIN_PASSWORD`와 재사용하지 않는다.
- 토큰은 GitHub 저장소, 코드, 브라우저 프론트엔드, 채팅, 로그에 기록하지 않는다.
- GET은 게시글 목록을 조회한다. POST는 `id`가 없으면 신규 글을 만들고, 기존 게시글 ID가 있으면 수정한다.
- 요청 본문 주요 필드: `language`(ko/en), `title`, `content_md`, `status`(draft/published/archived), 선택 필드 `id`, `excerpt`, `category_name`, `tags`, `seo_title`, `seo_description`, `cover_image_key`.
- 삭제 API는 제공하지 않는다. 이미지 업로드는 `POST /api/agent/blog/images`를 사용하며, 동일한 Bearer 토큰 인증으로 기존 R2 버킷에 JPG/PNG/WebP/AVIF(최대 5MB)를 저장한다. 응답의 `key`를 게시글 저장 요청의 `cover_image_key`에 전달한다.
- 이 API는 main 병합 및 운영 Worker Secret 설정 전까지 사용할 수 없다.
- 필수 검증: 토큰 누락/오류 시 401, 유효 토큰으로 목록 조회, 초안 생성 및 기존 ID 수정, 허용되지 않은 필드/길이 검증, 기존 관리자 화면 로그인·저장 회귀 테스트.

## 블로그 SEO 작성·발행 구조 (2026-11-15)
- 관리자 컴포넌트 `components/AdminBlogManager.tsx`: SEO 제목/설명 입력 및 검색 미리보기, 키워드 안내, H2/H3·FAQ·본문 이미지 ALT·외부 출처 점검. 체크리스트는 작성 보조이며 검색 순위 보장은 아님.
- `app/api/admin/posts/route.ts`: SEO 제목 180자, SEO 설명 300자 제한 검증. `seo_title`은 D1에 저장됨.
- `components/BlogArticle.tsx`: 게시글별 BlogPosting JSON-LD. 발행/수정 시각, 제목, 설명, canonical URL, 작성자/발행자, 언어, 대표 이미지, 카테고리/태그 사용. 대표 이미지 ALT는 게시글 제목.
- RSS: 한국어 `/blog/rss.xml`, 영어 `/en/blog/rss.xml`; `lib/blog/rss.ts`가 공개 발행 게시글 최대 30개를 RSS 2.0으로 출력.
- Sitemap: 게시글의 `updated_at`을 lastModified로 사용.
- 검증: 관리자 SEO 제목 저장 후 재편집 시 유지, JSON-LD 필드와 페이지 본문 일치, RSS XML 파싱 및 언어별 글 필터링, 수정일 기반 sitemap 확인.

## 이미지 도구 2단계 SEO 개선 (2026-11-15)
- 대상 페이지: `app/image-converter/page.tsx`, `app/en/image-converter/page.tsx`, `app/image-to-text/page.tsx`, `app/en/image-to-text/page.tsx`
- 페이지별 고유 title/description/Open Graph와 기존 canonical/hreflang 유지
- 화면에 표시하는 FAQ 배열로 FAQPage JSON-LD 생성. 구조화 데이터와 화면 문답의 내용 일치 유지
- 이미지 변환기는 HEIC/HEIF 입력, JPG/PNG/WebP 출력, 파일당 20MB 및 변당 12,000px 제한, 브라우저 처리와 EXIF 보존 주의 안내
- OCR은 한국어/영어 옵션, 15MB 이미지 제한, 브라우저 처리, 최초 CDN 다운로드 및 인식 한계 안내
- 검증 시 GitHub Actions production build, 한·영 페이지의 메타데이터/FAQ JSON-LD, 내부 링크, 모바일 UI 확인. 실제 HEIC/HEIF 파일 변환과 한국어/영어 OCR은 실제 샘플로 별도 QA

## 인기 도구 1단계 SEO 및 내부 연결 개선 (2026-11-15)
- Background remover: `app/background-remover/page.tsx`, `app/en/background-remover/page.tsx`
- Text-to-speech: `app/text-to-speech/page.tsx`, `app/en/text-to-speech/page.tsx`
- 각 페이지의 Metadata에 검색 의도에 맞는 고유 title/description/Open Graph를 설정하고, 한·영 canonical 및 hreflang 관계를 유지한다.
- 각 페이지의 안내 콘텐츠는 실제 기능 제한과 처리 방식에 맞춰 지원 형식, 파일 크기/해상도, 지원 언어, WAV 출력, 모델 최초 다운로드, 브라우저 내 개인정보 처리를 설명한다.
- FAQPage JSON-LD는 화면에 표시되는 동일 FAQ 배열에서 생성한다.
- 배경 제거기 관련 도구: 이미지 압축기, 이미지 크기 조절기, 이미지 형식 변환기. TTS 관련 도구: 글자 수 세기, 발표 시간 계산기.
- 이 변경은 SEO/설명/내부 링크만 수정하며 AI 추론 및 TTS 모델 로직은 변경하지 않는다.
- 검증: GitHub Actions production build, Preview에서 한국어/영어 페이지 및 JSON-LD, 내부 링크, 모바일 레이아웃을 확인한다. 실제 이미지 추론/투명 PNG 및 실제 WAV 생성은 별도 기능 QA로 관리한다.

## AI 배경 제거 수정 검증 기록 (2026-11-15)
- PR #30 commit `f14f585`: GitHub Actions production build 및 Cloudflare Preview 배포 성공.
- Preview URL: `https://fix-background-remover-inference-memory-utilwise.mmw833.workers.dev/background-remover`.
- 브라우저에서 페이지 로드와 업로드 UI/지원 조건 확인. 자동화 환경은 OS 파일 선택 창을 조작하지 못해 실파일 추론 및 PNG 알파 검증은 수행하지 못함.
- 운영 배포 전 실제 JPG/PNG/WebP 파일 업로드, 모델 다운로드/추론, 투명 PNG 다운로드 및 PC/모바일 확인 필요.

## AI image background remover compatibility and memory fix (2026-11-15)
- Shared component: `components/BackgroundRemover.tsx`; Korean route `/background-remover`, English route `/en/background-remover`.
- Transformers.js image-segmentation pipeline receives decoded `HTMLImageElement` inputs (preview and original) rather than Blob objects.
- WebGPU uses `fp16`. WASM fallback uses `fp32`: the selected Hugging Face repository publishes `onnx/model.onnx` and `onnx/model_fp16.onnx`, but no quantized ONNX graph.
- Full-resolution PNG alpha composition uses Canvas `destination-in` rather than multiple full-size ImageData buffers to reduce peak memory.
- Input dimensions are limited to 4,096 px per side; file size remains limited to 20 MB. Images remain local to the browser.
- Model attribution in both language pages is aligned to BiRefNet Lite ONNX, based on ZhengPeng7/BiRefNet_lite.
- Verification pending: production build, WebGPU inference, WASM fallback inference, transparent PNG alpha validation, and desktop/mobile memory/download checks.

## Homepage visitor counter (2026-11-15)
- Shared UI: `components/SiteVisitorStats.tsx`; shown in the Korean `/` and English `/en` homepage headers only.
- Shared tracking: existing `components/BlogVisitorTracker.tsx` is mounted in `app/layout.tsx`, so every route under the root layout contributes to one site-wide count regardless of language.
- Data source: existing D1 tables `blog_site_visitors` and `blog_site_visits`; no migration or reset is required. TODAY uses Korea Standard Time and counts each anonymous visitor once per day; TOTAL counts unique visitor tokens since tracking began.
- Privacy: the existing random cookie token is SHA-256 hashed before storage; raw IP addresses are not stored.
- `GET /api/blog/visit` returns fresh statistics with `Cache-Control: no-store`; `POST` retains the existing visit-recording behavior.
- Build and live browser verification pending.

## Text-to-speech engine loading and voice preview (2026-11-15)
- Shared UI: `components/TextToSpeechTool.tsx`; Korean route `/text-to-speech`, English route `/en/text-to-speech`.
- Engine/model loading progress appears directly below the engine-load button. The model loader callback updates the progress bar and current model name.
- Selecting a voice only changes selection; it does not load a voice style or synthesize audio.
- The explicit preview action loads the selected voice style and synthesizes up to 180 characters from the current input using at most 8 inference steps. Preview audio is a temporary browser Blob URL and has no download link.
- Full output is synthesized only after the user presses Generate; the existing WAV player/download remains unchanged.
- Verified: GitHub Actions Next.js production build passed; production page confirmed the loading progress directly below the engine button; engine reached ready state; F1 preview produced a visible audio player without creating a WAV download/output file. PR #28 merged and production deployment confirmed.
- Remaining optional QA: all 10 voice styles, language compatibility matrix, mobile layout, browser memory usage, and full speech generation/download after preview.

## AI 이미지 배경 제거 - Cloudflare 빌드 및 브라우저 로딩 (2026-11-14)
- 컴포넌트: `components/BackgroundRemover.tsx`; 모델: `onnx-community/BEN2-ONNX`
- Transformers.js는 공식 CDN ESM 빌드 `https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1`를 브라우저에서 동적 import한다. 공식 설치 문서가 번들러 없이 CDN ESM 사용을 지원한다.
- 동적 import에는 `webpackIgnore: true`를 사용해 Next.js/webpack이 원격 모듈을 서버 번들 의존성으로 추적하지 않도록 한다.
- `package.json`에는 `@huggingface/transformers`를 의존성으로 추가하지 않는다. 서버 빌드에 포함되면 `onnxruntime-node` 네이티브 `.node` 파일이 OpenNext/esbuild 단계에서 로딩 오류를 일으켰다.
- `next.config.ts`는 기존 OpenNext 개발 바인딩 초기화 설정을 유지하며 별도 `serverExternalPackages` 지정은 하지 않는다.
- 브라우저 실행 시 Transformers.js가 ONNX Runtime Web 및 WASM 자산을 CDN에서 불러오고, 모델은 Hugging Face에서 다운로드한다. 이미지 원본은 브라우저에 머문다.
- 빌드 검증: GitHub Actions Next.js production build 및 Cloudflare Workers preview build 성공 (2026-11-14)
- 기능 검증 필수: 실제 브라우저에서 CDN 모듈/CORS/WASM 다운로드, BEN2 추론 및 투명 PNG 알파 채널 확인. CDN 차단 환경은 기능이 동작하지 않을 수 있음.

## 2026-11-13 운영 배포 및 블로그 구성
- 운영 배포 workflow: `.github/workflows/production-deploy.yml`
- `main` push 시 Node.js 22 / OpenNext 빌드 → `wrangler d1 migrations apply utilwise-blog --remote --config wrangler.jsonc` → `wrangler deploy --config wrangler.jsonc` 순서로 실행
- 운영 `wrangler.jsonc`: D1 binding `BLOG_DB`, R2 binding `BLOG_IMAGES` (bucket `utilwise-blog-images`)
- 배포 성공 확인: GitHub Actions run 43338420224
- 관리자 로그인에는 Cloudflare 운영 Worker Secret `ADMIN_PASSWORD`가 필요. Secret은 Cloudflare Dashboard의 Workers & Pages → `utilwise` → Settings → Variables and Secrets에서 Secret으로 등록하고 새 배포/재시작 후 확인. 값은 GitHub나 코드에 저장하지 않는다.
- 운영 관리자 비밀번호가 설정되지 않으면 로그인 페이지에서 `cloudflarePasswordPresent: false`로 진단됨. 현재 확인된 미완료 항목


## 영어 홈페이지 SEO 안내 콘텐츠 관리
- 영어 홈페이지(`/en`)는 계산기·온라인 도구·텍스트 도구·테스트 목록에 집중하며 긴 SEO 소개 문단을 하단에 반복 노출하지 않는다.
- 서비스 전체 설명과 관련 도구 내부 링크는 `/en/about` 소개 페이지에서 관리한다.
- 영어 SEO 문구를 추가/수정할 때 사용자 화면의 가독성을 우선하고, 키워드 반복이나 홈 하단의 장문 블록을 만들지 않는다.




## 온라인 도구 및 QR 코드 생성기
- 온라인 도구 카테고리: `/online-tools`, 영어 `/en/online-tools`
- QR 코드 생성기: `/qr-code-generator`, 영어 `/en/qr-code-generator`
- 공통 UI 및 생성: `components/QRCodeGenerator.tsx`
- `qrcode` 패키지의 브라우저용 API로 URL, 텍스트, Wi-Fi, 이메일, 전화번호 QR 코드를 생성한다.
- Wi-Fi QR 문자열은 WIFI 형식이며 네트워크 이름/비밀번호의 구분 문자를 이스케이프한다. WPA/WPA2 및 암호 없는 네트워크를 지원한다.
- 이메일은 `mailto:` URI, 전화번호는 `tel:` URI로 인코딩한다.
- 생성 이미지는 PNG data URL이며 다운로드는 브라우저에서 수행한다.
- 사용자 입력과 QR 이미지 데이터는 서버로 전송하지 않는다. 정책 페이지에도 브라우저 내 처리 사실을 명시한다.
- 새 의존성: `qrcode` 및 타입 패키지 `@types/qrcode`
- 검증: 한국어·영어 문자 인코딩, Wi-Fi 연결 QR, 이메일/전화 앱 연결, QR 스캔, PNG 다운로드, 모바일 레이아웃 및 GitHub Actions 빌드


## 영어권 검색 최적화 운영
- 영어 페이지는 한국어 페이지의 단순 번역이 아니라 영어 검색 의도에 맞는 고유 title, description, H1, 본문을 갖춘다.
- 일반 도구(날짜, 부피, 텍스트, 연료 등)는 국제 사용자 검색 의도를 고려하고, 한국의 법률·세금·급여·부동산 계산기는 South Korea / Korea / KRW 적용 범위를 제목 또는 설명과 본문에 명확히 표시한다.
- 영어 검색어 후보는 SEO_KEYWORD_MAP.md의 English keyword expansion을 참고하되 실제 Search Console 쿼리와 성과로 검증한다.
- 실제 계산이 지원하지 않는 기능·공식(예: 복리 계산)을 키워드나 본문에 넣지 않는다.
- MBTI 스타일 퀴즈는 비공식 자체 제작 콘텐츠임을 명시하고 공식 MBTI 검사로 오인시키지 않는다.


## SEO 운영 기준
- 페이지별 대표 검색어와 보조 검색어는 저장소 루트의 SEO_KEYWORD_MAP.md를 기준으로 관리한다.
- 각 기능 페이지는 고유한 title, description, H1 및 실제 기능을 설명하는 본문을 제공한다. 키워드 반복 삽입보다 검색 의도에 맞는 설명을 우선한다.
- 한국어·영어 대응 페이지는 자기 URL을 canonical로 유지하고 alternates.languages로 언어별 대체 페이지를 연결한다.
- 계산기 안내에는 실제 코드의 계산 방식, 예시, 적용 한계 및 공식 출처를 정확히 반영한다. 기준일은 공식 자료 확인 후 갱신한다.
- 텍스트 도구 설명은 실제 구현의 한계(줄 단위 비교, 공백 기준 단어 수, 문장 구분 규칙)를 과장하지 않는다.
- 검사 소개 페이지는 색인 대상으로, 응답 진행 및 개인 결과 화면은 noindex 정책을 유지한다.
- sitemap에는 검색에 노출할 공개 canonical 랜딩 페이지만 포함하고, noindex 페이지를 추가하지 않는다.


## 모바일 홈 내비게이션
- 한국어/영어 홈의 헤더는 PC에서 기존 가로 내비게이션을 유지한다.
- 760px 이하에서는 가로 내비게이션 대신 `details.mobile-menu` 접이식 메뉴를 표시한다.
- 모바일 메뉴는 카테고리/서비스 소개 링크를 2열로 배치하고 하단에 공통 `LanguageSwitcher`를 표시한다.
- 관련 구현: `app/page.tsx`, `app/en/page.tsx`, `app/globals.css`.
## 문서·텍스트 도구
- 카테고리: /text-tools 및 /en/text-tools
- 기능 페이지: character-counter, text-compare, remove-duplicates
- 글자 수는 유니코드 코드 포인트 기준, 공백 제외 수는 공백 문자를 제외해 계산한다.
- 단어 수는 공백 구분 기준으로 계산한다. 한국어는 어절 기준으로 표시한다.
- 텍스트 비교는 줄 단위로 각 입력에만 존재하는 줄을 표시한다.
- 중복 문장 제거는 문장부호 및 줄바꿈을 기준으로 구분하고 첫 번째 문장을 유지한다.
- 입력 텍스트는 브라우저에서만 처리하며 서버로 전송하지 않는다.
- 빌드 및 실제 브라우저 테스트 후 검증 상태를 갱신한다.

# DEVELOPMENT

## 技術構成
- Next.js 15 / React 19 / TypeScript
- Cloudflare Workers + OpenNext
- 初期計算はブラウザで実行하며 별도 데이터베이스를 사용하지 않음

## 설치 및 실행
```bash
npm install
npm run dev
```

## 빌드 및 배포 전 확인
```bash
npm run build
npm run preview
```

배포는 빌드와 미리보기 검증 후에만 수행한다.

## 신규 라우트
- `/savings`: 예금·적금 이자 추정
- `/dsr`: 입력한 DSR 한도와 가산금리를 이용한 대출 여력 시뮬레이션
- `/rent-conversion`: 사용자가 입력한 전환율 기준 전월세 환산
- `/fuel`: 입력한 거리·연비·유가 기준 유류비
- `/vat`: 입력한 세율 기준 공급가액·부가세 계산

## 계산 관련 유의사항
- 모든 신규 계산 결과는 참고용 추정치다.
- DSR은 규제기관/금융기관의 실제 심사와 스트레스 DSR 적용을 자동 판정하지 않는다.
- 전월세 전환율은 사용자가 입력하며 법정 상한을 자동 판정하지 않는다.
- 부가세율은 기본 10%이며 면세·영세율·특례 여부는 사용자가 별도 확인해야 한다.
- 예금·적금은 단순 이자 모델이며 상품별 일수 계산, 우대금리, 복리, 세제 혜택을 모두 반영하지 않는다.

## SEO 설정
- 사이트 전역 title/description, canonical 기본 주소, robots index/follow, Googlebot 미리보기 설정은 `app/layout.tsx`에서 관리한다.
- 각 계산기 라우트의 고유 title/description/canonical/Open Graph는 해당 `app/<route>/page.tsx`의 Metadata에서 관리한다.
- 계산기별 WebApplication 및 BreadcrumbList JSON-LD는 `CalculatorShell`에서 렌더링한다.
- `app/robots.ts`와 `app/sitemap.ts`는 Next.js Metadata Route로 자동 제공한다.
- SEO 변경 후 `npm run build`, Cloudflare preview, 실제 배포 URL의 robots/sitemap/canonical/JSON-LD 확인을 수행한다.

## 2026년 급여 계산 기준
- 연봉 계산기는 국민연금 근로자 부담 4.75%, 건강보험 3.595%, 장기요양보험료(건강보험료×0.9448/7.19), 고용보험 근로자 부담 0.9%를 적용한다.
- 2026.7.1~2027.6.30 국민연금 기준소득월액 하한 410,000원, 상한 6,590,000원을 반영한다. 매년 공식 공지 후 갱신한다.
- 소득세는 가족 수·자녀 수·월 급여·비과세 항목 등에 따라 달라지므로 임의 산출하지 않고 월 소득세·지방소득세 합계를 입력받는다. 국세청 간이세액표 확인을 안내한다.
- 퇴직금은 실제 퇴직 전 3개월 일수와 임금 총액으로 평균임금을 계산하고 상여금·해당 연차수당의 3/12를 반영하며, 통상임금이 더 높으면 이를 적용한다. 제외기간 등은 별도 확인이 필요하다.
- 계산기별 안내 콘텐츠는 app/tools.tsx의 calculatorGuides에서 공식, 예시, FAQ, 공식 출처를 관리한다.

## MBTI 서비스
- `/mbti`: 독립적인 검사 소개 페이지
- `/mbti/test`: 24문항, 5단계 답변 검사
- `/mbti/result/[type]`: 유형별 공유 결과 페이지
- 문항 및 16개 유형별 콘텐츠: `app/mbti/data.ts`
- 점수는 5단계 응답을 1~5점으로 환산하고 반대 방향 문항은 `6-응답값`으로 역산한다. 각 축 6문항 합계는 6~30점이며 18점을 경계로 유형 코드를 결정한다.
- 공식 MBTI® 검사가 아닌 자체 성격유형 참고 테스트로 안내한다.
- 검사 결과는 브라우저에서 계산하며 서버에 답변을 저장하지 않는다.

### MBTI UI/공유 보완
- `app/mbti/layout.tsx`가 `mbti.css`를 로드해 MBTI 화면에만 스타일을 적용한다.
- 검사 결과 링크에는 유형 코드와 4개 축 점수가 쿼리로 전달된다. 유형 경로만 공유하면 개인 점수는 노출되지 않고 유형별 공통 설명만 표시된다.
- 결과 공유는 Web Share API를 우선 사용하고, 미지원 환경에서는 클립보드 링크 복사를 제공한다.

## CI 빌드 검사
- `.github/workflows/build.yml`에서 PR 및 `feature/mbti-service` push 시 Node.js 22 기반 `npm install`, `npm run build`를 실행한다.
- 저장소에 `package-lock.json`이 없으므로 현재 CI는 `npm install`을 사용한다. 의존성 설치 재현성을 높이려면 추후 lockfile을 생성·커밋하고 `npm ci`로 전환한다.

## MBTI 결과 점수 표시
- 각 성향 점수는 6~30점이며 18점을 중립 기준으로 본다.
- 결과 화면의 막대는 중앙(18점)에서 해당 선호 방향으로 표시하며, 좌우 성향 라벨과 방향을 일치시킨다.

## Cloudflare 미리보기 실행 참고
- 저장소의 `package.json`에 `preview` 스크립트가 있으며, `opennextjs-cloudflare build && opennextjs-cloudflare preview`를 실행한다.
- 미리보기는 로컬 개발 환경에서 실행하는 절차다. 현재 저장소에서 PR별 원격 Preview URL을 자동 생성하는 배포 워크플로는 확인되지 않았다.
- `npm run preview` 실행 후 표시되는 로컬 주소에서 주요 라우트와 반응형 화면을 확인한다. `deploy` 스크립트는 운영 배포이므로 검증 단계에서 실행하지 않는다.

## 홈 화면 개선 (2026-11-07)
- 홈 페이지 및 섹션 UI: `app/page.tsx`
- 상단 메뉴는 `#calculators`, `#tests`, `#about` 앵커로 이동
- 계산기 목록과 테스트 모음은 독립 섹션으로 구성
- 서비스 소개 및 연락처는 홈 하단 `#about` 영역에서 관리
- 전역 SEO title/description 및 Open Graph/Twitter 메타데이터는 `app/layout.tsx`에서 관리
- 홈 및 공통 반응형 스타일은 `app/globals.css`에서 관리
- SEO 제목: UTILWISE | 일상에 필요한 모든 도구
- 서비스 소개는 중앙 정렬 브랜드 소개로 구성하고 이메일은 mailto 링크로 연결
- 검색어는 계산기와 테스트 모음에 함께 적용


## 서비스 소개 페이지 (2026-11-07)
- 전용 라우트: `/about` (`app/about/page.tsx`)
- 홈 상단 서비스 소개 메뉴에서 독립 페이지로 이동한다.
- 소개 문장은 짧은 단락으로 구성하고 중앙 정렬 및 타이포그래피 위계를 적용한다.
- 이메일 문의 링크는 `mailto:mmw833@gmail.com`으로 연결한다.
- `app/sitemap.ts`에 `/about` 경로를 포함한다.


## 다국어 구조 (2026-11-07, 1차)
- 한국어는 기존 기본 경로를 유지한다.
- 영어 경로는 `/en` prefix를 사용한다.
- 공통 언어 전환 컴포넌트: `components/LanguageSwitcher.tsx`
- 영어 홈/소개: `app/en/page.tsx`, `app/en/about/page.tsx`
- 영어 MBTI: `app/en/mbti`, `app/en/mbti/test`, `app/en/mbti/result/[type]`
- 영어 MBTI 문항 및 유형 콘텐츠는 `app/en/mbti/data.ts`에서 관리한다. 채점 방식은 한국어판과 동일하다.
- 국내 법령·세금·금융 제도를 사용하는 계산기는 한국어 페이지에 대한민국 기준 안내를 표시한다.
- 영어 홈의 계산기 카드들은 영어 계산기 구현 전까지 비활성 안내 카드로 표시해 잘못된 링크를 만들지 않는다.
- **후속 필수 작업:** 모든 계산기 10종의 영어 UI, 단위/통화/공식/FAQ/출처/SEO를 구현하고 언어 전환 링크를 각 대응 페이지에 연결한다. 해당 구현 전까지 영어 계산기 링크는 완성으로 간주하지 않는다.


## 영어 계산기
- 공통 경로: `app/en/[tool]/page.tsx`
- UI 및 계산 로직: `app/en/[tool]/EnglishCalculator.tsx`
- 지원 도구: `area`, `loan`, `brokerage`, `salary`, `severance`, `savings`, `dsr`, `rent-conversion`, `fuel`, `vat`
- 한국어판의 기존 계산 규칙과 기본값을 유지하면서 영어 UI, 공식, 예시, FAQ, 유의사항 및 출처를 제공한다.
- 국내 제도 기반 도구에는 South Korea 기준 안내를 표시한다.
- 영어 MBTI 레이아웃은 공통 CSS를 불러오고 children을 반환하는 정상적인 Next.js layout 구조를 사용한다.

## 날짜 계산기
- 공통 UI/계산 로직: components/DateCalculator.tsx
- 한국어: app/date/page.tsx (/date)
- 영어: app/en/date/page.tsx (/en/date)
- 기능: 날짜 차이(양 끝 날짜 포함 선택), D-day, 날짜 더하기·빼기, 근무일, 만 나이, 태어난 지 일수, 다음 생일까지 남은 날짜
- 근무일은 토·일 제외 옵션과 사용자가 직접 입력한 공휴일 날짜 제외를 제공한다. 공휴일은 국가·연도·사업장마다 다르므로 자동으로 단정하지 않는다.


### MBTI 결과 공유 유입 개선
- 한국어 결과 페이지는 `/mbti/test`, 영어 결과 페이지는 `/en/mbti/test`로 바로 이동하는 검사 시작 CTA를 제공한다.
- 결과 공유 버튼은 별도로 유지하며, 결과를 공유받은 방문자가 자신의 검사를 시작하도록 안내 문구를 표시한다.

- 결과 페이지 검사 시작 버튼 문구는 방문자 유형과 관계없이 자연스럽도록 'MBTI 테스트하기 / Take the MBTI test'를 사용한다.


## 빅파이브 성격검사
- 한국어 소개/검사/결과: `/big-five`, `/big-five/test`, `/big-five/result`
- 영어 소개/검사/결과: `/en/big-five`, `/en/big-five/test`, `/en/big-five/result`
- 공통 UI 및 문항·채점 로직: `components/BigFiveExperience.tsx`
- 총 50문항, 개방성(O)·성실성(C)·외향성(E)·우호성(A)·정서적 안정성(S) 각 10문항
- 각 차원에 역방향 문항 5개 포함. 1~5 응답을 역채점한 후 평균을 0~100점으로 선형 환산
- 점수는 자기이해를 위한 참고 지표이며 높고 낮음이 우열이나 진단을 뜻하지 않는다.
- 공개 IPIP 5요인 체계를 참고해 자체 작성한 문항이다. 공식 IPIP 척도 또는 별도 표준화·타당화된 한국어/영어 검사가 아니다.
- 응답은 브라우저에서만 계산한다. 공유 URL에는 차원별 요약 점수만 담고 개별 응답은 전송하지 않는다.
- 결과 화면은 점수별 수준 해석과 성격 차원 설명, 공유 및 재검사 기능을 제공한다.


### 빅파이브 결과 리포트 상세 구성
- 결과 UI 및 분석 문구는 `components/BigFiveExperience.tsx`에서 한국어·영어 공통 관리한다.
- 다섯 요인의 0~100 환산 점수를 레이더 차트와 진행 막대로 시각화한다.
- 종합 요약, 요인별 일상·업무·활용 팁, 대인관계·소통, 스트레스·회복 안내를 제공한다.
- 0~100 점수는 해당 자체 문항의 환산 점수이며 모집단 백분위나 규준 점수가 아니다. 화면에서 백분위로 표현하지 않는다.
- 결과 스타일은 `app/big-five/big-five.css`에서 관리하며 모바일에서는 차트·상세 카드가 한 열로 배치된다.
- 검사 문항·채점 산식·공유 URL의 점수 전달 구조는 유지한다.


### 빅파이브 개인화 분석 리포트 확장
- 상위 두 점수 조합에 따른 참고 해석은 `components/BigFiveExperience.tsx`의 `pairCopy`에서 관리한다.
- 상위 3개 요인에서 활용 가능한 강점 문구를 표시하고, 하위 3개 영역은 결함이 아닌 자기점검 주제로 안내한다.
- 관계·소통, 업무·의사결정, 스트레스·회복 문구는 결과 점수에 따라 달라지는 참고 해석이다.
- 성장 가이드는 실천 아이디어이며 심리치료나 임상적 권고가 아니다.
- 모든 해석은 자체 문항 응답을 바탕으로 한 자기성찰 자료로 제공하며, 표준화된 성격 진단이나 인구 규준 비교로 표현하지 않는다.
- 관련 스타일은 `app/big-five/big-five.css`에서 관리한다.


### 빅파이브 결과 공유
- `components/BigFiveExperience.tsx`의 결과 공유는 `navigator.share()`를 우선 사용한다.
- Web Share API를 지원하지 않거나 실행할 수 없는 환경에서는 Clipboard API를 사용하고, 해당 API도 사용할 수 없으면 `document.execCommand('copy')`를 보조 수단으로 사용한다.
- 사용자가 공유창을 취소한 경우 자동으로 링크를 복사하지 않는다.
- Web Share API의 공유 대상 앱은 브라우저·운영체제·설치 앱에 따라 다르므로 PC에서 카카오톡 표시 여부를 보장하지 않는다.


### 카카오톡 인앱 브라우저 공유 처리
- MBTI 및 빅파이브 결과 페이지는 KakaoTalk 인앱 브라우저를 감지하면 Web Share API 대신 결과 URL 복사를 시도한다.
- Clipboard API가 실패하거나 지원되지 않으면 임시 textarea와 `document.execCommand('copy')`를 대체 사용한다.
- 복사 성공/실패를 화면에 표시하며, 외부 브라우저 열기 안내는 카카오톡 화면 하단의 ⋮ 메뉴 기준으로 작성한다.


### 공유 링크 미리보기 메타데이터
- 빅파이브 결과 페이지는 `app/big-five/result/page.tsx` 및 `app/en/big-five/result/page.tsx`에서 페이지별 Open Graph와 Twitter 메타데이터를 정의한다.
- 카카오톡 링크 미리보기는 공유 버튼의 `navigator.share()` 텍스트가 아니라 공유 URL을 크롤링해 읽은 페이지 메타데이터를 사용한다. 미리보기 변경 후에도 기존 URL 캐시가 남을 수 있다.


### 페이지별 공유 미리보기 작성 규칙
- 계산기 페이지의 Open Graph 제목은 사용자 행동 중심으로 작성한다. 예: '대출이자 계산하기', '연봉 실수령액 계산하기'. '계산 결과 확인하기' 표현은 사용하지 않는다.
- 성격검사는 시작 페이지에 '검사하기', 결과 페이지에 '결과 확인하기/결과보기' 표현을 사용한다.
- 모든 페이지는 Open Graph title/description/url을 해당 페이지 내용에 맞게 명시한다.


### 검색 크롤링 및 사이트맵 관리 (2026-11-07)
- `app/sitemap.ts`는 실제 공개 검색 유입 대상 페이지를 등록한다.
- 한국어·영어 계산기와 소개/검사 소개 페이지, MBTI 16개 유형별 설명 페이지를 사이트맵에 포함한다.
- 개인 답변을 입력하는 MBTI 검사 진행 화면은 `noindex,follow`로 설정하고 사이트맵에서 제외한다.
- 빅파이브 검사 진행 및 개인 결과 화면도 기존 `noindex,follow` 설정을 유지한다.
- 검사 소개 페이지를 검색 유입용 랜딩 페이지로 사용하며, 검사 진행/개인 결과 화면을 검색 결과에 노출하지 않는다.
- 사이트맵의 `lastModified`는 실제 콘텐츠 수정일을 확실히 관리할 수 있을 때만 제공한다. 임의의 고정 날짜나 매 요청마다 현재 시각을 넣지 않는다.


### 개인정보처리방침 및 이용약관
- 한국어 정책: /privacy, /terms
- 영어 정책: /en/privacy, /en/terms
- 관련 페이지 메타데이터 및 canonical을 각 페이지에서 관리하고 sitemap.xml에 공개 등록한다.
- 광고/분석 도구, 쿠키, 처리 위탁사, 운영자 법적 정보가 변경되거나 확정되면 실제 운영 구성과 법적 요건을 확인해 정책을 갱신한다.
- 광고 플랫폼 활성화 전에는 해당 플랫폼의 개인정보·쿠키·맞춤광고 관련 고지를 별도 검토한다.


## 감성지능(EQ) 테스트
- 한국어 소개/검사/결과: `/eq`, `/eq/test`, `/eq/result`
- 공통 UI·문항·채점·심층 분석: `components/EQExperience.tsx`
- 스타일: `app/eq/eq.css`
- 총 36문항, 자기 감정 인식·감정 조절·공감·대인관계/소통·자기 동기부여·갈등 대응 6개 영역에 각 6문항
- 영역별 5점 응답 평균을 0~100점으로 환산하며 역방향 문항은 역채점한다.
- 결과 링크에는 영역별 6개 요약 점수만 포함하고 개별 답변은 URL이나 서버로 전달하지 않는다. 응답과 점수 계산은 브라우저 내에서 처리한다.
- 결과 리포트: 종합 참고 점수, 6개 영역별 점수·수준·상세 해석, 강점/주의 습관/실천 아이디어, 연애·가족·친구·직장·스트레스 자기점검, 7일 실천 가이드 및 공유/재검사
- 자체 제작 자기보고식 참고 테스트이며 표준화·타당화된 EQ 검사나 임상 진단으로 표현하지 않는다. 0~100점은 모집단 백분위가 아니다.
- 검사 진행 및 개인 결과 페이지는 noindex,follow이며 소개 페이지만 sitemap에 등록한다.
- CI 빌드 및 실제 브라우저/모바일 테스트는 변경 반영 후 확인해야 한다.


## 재미형 심리테스트
- 한국어 소개/검사/결과: `/psychology`, `/psychology/test`, `/psychology/result`
- 영어 소개/검사/결과: `/en/psychology`, `/en/psychology/test`, `/en/psychology/result`
- 공통 UI·질문·결과: `components/PsychologyExperience.tsx`; 스타일: `app/psychology/psychology.css`
- 18개 상황형 선택 질문을 3개 축(혼자/함께 충전, 논리/공감, 계획/변화)에 배분하고 8개 조합 결과 제공
- 결과 URL에는 세 축의 요약 점수만 포함. 개별 응답은 브라우저 상태로만 처리
- 재미와 자기성찰 목적의 자체 콘텐츠이며 임상 진단 또는 표준화된 심리검사가 아님을 명시
- 소개 페이지는 sitemap 등록, 검사 진행 및 개인 결과 페이지는 noindex,follow
- 홈의 테스트 모음은 성격테스트(MBTI·Big Five·EQ)와 심리테스트를 별도 영역으로 구분. 생활 도구 카테고리는 보류


## 2026-11-07 심리테스트 2종 추가
- '내 마음속 진짜 욕망은 무엇일까?'와 '사람들이 보는 나 vs 진짜 나'를 한국어·영어로 추가
- 각 테스트 12문항, 3개 요약 축, 8개 결과 유형 및 결과 공유·재검사·다른 테스트 이동 제공
- 소개/검사/결과: `/psychology/desire`, `/psychology/desire/test`, `/psychology/desire/result`; `/psychology/mirror` 및 `/en` 대응 경로
- 공통 구현: `components/PsychologyCollection.tsx`; 기존 심리테스트 CSS 재사용
- 소개 페이지만 sitemap 등록, 검사/결과는 noindex,follow
- 브라우저 내 응답 계산, 공유 URL에는 요약 점수만 포함
- GitHub main 반영. GitHub Actions 빌드 및 Cloudflare 운영 반영 검증 대기.


## 심리테스트 2종 상세 결과 리포트
- 공통 구현: `components/PsychologyCollection.tsx`의 `DETAIL` 데이터
- 욕망 테스트와 겉과 속 테스트 각각 8개 결과 유형에 유형별 상세 문구를 제공한다.
- 결과 구성: 기본 요약, 자연스러운 강점, 균형을 위해 살펴볼 점, 일상 적용 아이디어, 자기성찰 질문
- 한국어·영어 결과는 항목과 깊이를 맞춰 관리한다.
- 스타일은 `app/psychology/psychology.css`에서 관리한다.
- 기존 12문항 및 3개 축 점수 계산, 결과 URL의 요약 점수 전달, 브라우저 내 응답 처리 방식은 변경하지 않는다.
- 본 결과는 자기성찰을 위한 재미형 참고 콘텐츠이며 심리 진단이나 표준화된 평가가 아니다.


## 첫 번째 심리테스트 상세 결과 리포트
- 구현 파일: `components/PsychologyExperience.tsx`
- `deepInsights` 데이터에서 8개 결과 키별 한국어·영어 해석을 관리한다.
- 결과 구성: 기존 요약 및 강점, 일상에서 나타나는 모습, 관계에서 드러나는 특징, 성장 방향, 자기성찰 질문, 기존 주의점 및 작은 실천 제안
- 기존 18문항, 3개 축 점수 계산, 결과 URL 파라미터 및 공유 기능은 변경하지 않는다.
- 결과는 재미와 자기 성찰을 위한 참고 콘텐츠이며 전문 심리 진단이나 표준화된 평가가 아니다.


## 심리테스트 결과 일러스트
- 첫 번째 심리테스트 결과 이미지는 `public/images/psychology/`의 정사각형 SVG 8개로 관리한다.
- 유형별 파일명 매핑은 `components/PsychologyExperience.tsx`의 `resultIllustrations`에서 관리한다.
- 한국어와 영어는 같은 결과 키를 사용하므로 별도 이미지 세트가 필요하지 않다.

## 부피 계산기
- 한국어: `/volume`, 영어: `/en/volume`
- 공통 UI·계산 로직: `components/VolumeCalculator.tsx`
- 직육면체: 가로 × 세로 × 높이. 원기둥: π × (지름 ÷ 2)² × 높이
- 입력 단위: mm, cm, m. 결과 단위: m³, L, cm³, mL
- 기하학적 부피이며 실제 사용 가능 용량은 벽 두께·내부 구조 등에 따라 달라질 수 있다.
- 한국어·영어 홈 계산기 목록과 sitemap에 등록한다.


## 심리테스트 1번 결과 이미지 원본
- 실제 결과 화면은 `public/images/psychology/`에 업로드된 8개 WebP 파일을 사용한다.
- 파일명 매핑은 `components/PsychologyExperience.tsx`의 `resultIllustrations`에 정의한다.
- 기존 SVG 파일은 fallback/이전 리소스로 남아 있으며 현재 결과 이미지 매핑에서는 사용하지 않는다.


## 두 번째 심리테스트 결과 이미지
- 파일 위치: `public/images/psychology/desire/`
- 이미지 파일명 순서는 `components/PsychologyCollection.tsx`의 `desireIllustrations` 배열에서 결과 인덱스 0~7과 연결한다.
- 한국어/영어 결과 페이지가 동일한 결과 인덱스를 사용하므로 동일 이미지가 표시된다.


## 세 번째 심리테스트 결과 이미지
- 파일 위치: `public/images/psychology/mirror/`
- 파일명 순서는 `components/PsychologyCollection.tsx`의 `mirrorIllustrations` 배열에서 결과 인덱스 0~7과 연결한다.
- 두 번째 테스트의 `desireIllustrations` 매핑과 분리해 관리하며, 각 테스트의 한·영 결과 화면에서 공통 사용한다.


## 홈 헤더 반응형 내비게이션 (2026-11-08)
- `app/page.tsx`, `app/en/page.tsx`는 데스크톱 `.nav`, 모바일 `.mobile-language-toggle`, `.mobile-menu`를 각각 렌더링한다.
- 기본(PC) 화면에서는 `.mobile-language-toggle`와 `.mobile-menu`를 숨기고 데스크톱 `.nav` 안의 언어 전환만 표시한다.
- 760px 이하에서는 `.nav`를 숨기고 모바일 언어 전환과 햄버거 메뉴를 표시한다.
- 관련 공통 스타일은 `app/globals.css`의 Mobile navigation 구역에서 관리한다. 이 영역의 CSS 줄바꿈은 실제 줄바꿈이어야 하며 문자열 `\\n`이 CSS 파일에 들어가지 않도록 한다.


## 발표시간 계산기
- 공통 UI/계산: `components/SpeechTimeCalculator.tsx`
- 한국어: `/text-tools/speech-time`, 영어: `/en/text-tools/speech-time`
- 한국어 예상 시간은 공백 제외 글자 수 ÷ 분당 글자 수(기본 300자), 영어는 단어 수 ÷ 분당 단어 수(기본 130단어)로 산출한다.
- 말하기 속도는 기본 속도의 60~140%, 목표 시간과 추가 여유 시간(초)을 설정할 수 있다. 고급 모드는 도입·본론·마무리 원고를 구분한다.
- 계산은 브라우저에서 수행하며 원고를 서버에 전송하지 않는다.

## 발표 연습 녹음
- `components/SpeechTimeCalculator.tsx`의 발표 연습 모드는 브라우저 `getUserMedia`와 `MediaRecorder`를 사용한다.
- 녹음 타이머, 일시정지/재개, 종료 후 브라우저 내 재생 및 파일 다운로드를 지원한다.
- 마이크 접근은 HTTPS 등 보안 컨텍스트와 사용자 권한이 필요하다. 녹음 데이터는 서버로 전송하지 않는다.
- 테스트 시 권한 허용/거부, 녹음 시작·일시정지·재개·종료, 재생 및 다운로드, 모바일 브라우저 호환성을 확인한다.


## 이미지 온라인 도구
- 공통 UI/처리: `components/ImageTools.tsx`
- 한국어/영어 압축기: `/image-compressor`, `/en/image-compressor`
- 한국어/영어 크기 조절기: `/image-resizer`, `/en/image-resizer`
- 브라우저 Canvas API로 JPG·PNG·WebP 입력을 처리하며 파일을 서버에 업로드하지 않는다.
- 다중 파일을 선택해 개별 결과 파일로 다운로드할 수 있다. 압축 품질, 출력 형식, 픽셀 크기 및 비율 유지 옵션을 제공한다.
- 검증 시 PNG 투명 배경과 JPEG 변환, WebP 출력, 여러 이미지 선택, 최대 20MB 제한, 모바일 파일 선택/다운로드를 확인한다.


## 이미지 도구
- 한국어: /image-compressor, /image-resizer; 영어: /en/image-compressor, /en/image-resizer
- 공통 UI/처리: components/ImageTools.tsx. 브라우저 Canvas API 처리, 파일별 최대 20MB, 개별 다운로드 지원. ZIP 미지원.

## 팁 계산기
- 한국어: /tip, 영어: /en/tip; 공통 계산: components/TipCalculator.tsx
- 팁=결제금액×선택비율, 총액=결제금액+팁, 인원별 분할 지원. 통화 표시는 환율 변환이 아님.

## PDF 도구
- `pdf-lib`를 사용해 PDF 합치기, 페이지 추출, 페이지 회전, 페이지 순서 변경, 이미지 PDF 변환을 브라우저에서 처리한다.
- 공통 UI 및 로직: `components/PDFTools.tsx`
- 각 도구는 `app/[tool]/page.tsx`, 영어 버전은 `app/en/[tool]/page.tsx`에서 공통 컴포넌트를 사용한다.
- 파일 업로드 API나 서버 저장소를 사용하지 않는다. 대용량 파일은 브라우저 메모리 제약을 받을 수 있다.
- PDF 압축, 암호화/복호화, OCR은 제공하지 않는다.

## 모바일 반응형 화면 밀도 최적화
- 공통 반응형 규칙은 `app/globals.css`의 파일 마지막 Mobile-first density pass 구역에서 관리한다.
- 480px 이하 홈 카드 그리드는 2열이며, 설명은 카드 높이가 과도해지지 않도록 최대 3줄(360px 이하는 2줄)로 표시한다.
- 360px 이하에서는 좌우 여백과 카드 내부 간격을 추가 축소한다.
- 계산기 입력/결과 패널, FAQ/SEO 안내 영역, 문서·이미지·PDF 도구 UI도 모바일 여백을 별도 조정한다.
- 데스크톱 스타일은 이 구역에서 변경하지 않는다. 헤더/메뉴 동작은 기존 모바일 내비게이션 구현을 유지한다.
- 검증 시 360px, 390px, 430px 폭과 PC 1280px 이상을 비교하고 가로 스크롤, 버튼/입력 가림, 텍스트 잘림, 계산 결과 표시를 확인한다.



## 네이티브 블로그 및 Cloudflare D1
- 작업 브랜치: `feature/blog-d1-foundation`
- D1 데이터베이스: `utilwise-blog` / ID: `607946e3-d4cd-4cce-b7e9-eaf515244cb4`
- Wrangler binding: `BLOG_DB`; migration directory: `migrations/`
- 최초 스키마: `migrations/0001_blog_initial.sql`
- 최초 D1 SQL은 2026-11-10 Cloudflare Console에서 직접 실행해 원격 테이블/트리거/인덱스 생성까지 확인했다. 이 경로는 Wrangler migration ledger를 자동 등록하지 않으므로, Wrangler 원격 migration을 사용하기 전 `d1_migrations` 상태를 확인하고 중복 실행 여부를 판단한다.
- 원격 적용 전에는 migration SQL과 대상 database ID를 다시 확인하고 `wrangler d1 migrations apply utilwise-blog --remote` 실행 결과를 검증한다.
- D1 binding은 서버 측 코드에서만 사용한다. Worker 배포 전 `npm run cf-typegen`으로 Cloudflare binding 타입을 갱신하고 TypeScript/Next.js 빌드를 수행한다.
- 조회수 API는 `blog_view_dedup`에 (post_id, visitor_hash) 복합 키를 사용하고, 마지막 집계 시각에서 86,400초가 지난 경우에만 UPSERT가 반영되도록 구현한다. 트리거가 게시글 누적 조회수를 갱신한다.
- 방문자 토큰은 서버에서 생성하고 HttpOnly/Secure/SameSite 쿠키로 관리한다. 원 IP 주소와 원 토큰은 저장하지 않는다.
- 초기 범위에서 댓글, AI 번역, 관리자 인증, R2 업로드는 아직 구현하지 않았으며 별도 단계로 진행한다.


## 블로그 D1 서버 데이터 접근

- `lib/blog/db.ts`는 `getCloudflareContext()`를 요청 시점에 호출해 `BLOG_DB`를 반환한다. 모듈 최상위에서 Cloudflare 컨텍스트를 호출하지 않는다.
- `lib/blog/posts.ts`는 공개 발행 글의 최신 목록, 인기글, slug 상세 조회 및 조회수 UPSERT를 제공한다.
- 조회수 UPSERT에 전달하는 `visitorHash`는 서버가 무작위 HttpOnly 쿠키 토큰을 생성하고 SHA-256으로 해시한 값이어야 한다. 브라우저가 전달한 식별값을 그대로 사용하면 안 된다.
- 동일 게시글/방문자 조합은 마지막 집계 시각에서 86,400초가 지나야 다시 집계된다. D1 트리거가 `view_count`를 갱신한다.
- `next.config.ts`의 `initOpenNextCloudflareForDev()`는 `next dev`에서 Cloudflare 바인딩을 사용할 수 있게 한다.
- 현재 구현은 데이터 접근 계층만 포함한다. 관리자 인증, 쿠키 발급/갱신 API, 게시글 CRUD, 공개 화면, R2는 별도 구현 및 검증이 필요하다.



## 블로그 관리자 인증 설정

관리자 인증은 저장소에 비밀번호나 세션 서명키를 저장하지 않는다. Cloudflare Worker의 secret으로 등록한다.

프로덕션 Worker에 다음 두 값을 각각 등록한다.

```bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SESSION_SECRET
```

- `ADMIN_PASSWORD`: 관리자가 직접 정하는 12자 이상의 강력한 비밀번호
- `ADMIN_SESSION_SECRET`: 최소 32자 이상의 무작위 비밀값. 예: `openssl rand -base64 48`로 생성
- secret 등록 후 Worker에 새 버전 배포가 필요하다. 운영 Worker 배포 전 PR 검토 및 사용자 승인 필요.
- 로컬 개발은 저장소에 커밋하지 않는 `.env.local`에 같은 이름으로 값을 설정할 수 있다. 이 파일을 Git에 추가하지 않는다.
- 로그인 주소: `/admin/blog/login`; 인증 후 관리자 경로: `/admin/blog`
- 세션은 8시간 후 만료되며 HttpOnly, SameSite=Strict 쿠키로 전달된다. 운영 환경에서는 Secure 속성이 활성화된다.
- 관리자 페이지는 검색엔진 색인에서 제외된다.
- 배포 전 Cloudflare WAF/Rate Limiting에서 `/api/admin/login`의 반복 요청 제한을 설정하고, 실패 횟수/차단 동작을 확인한다. 현재 애플리케이션 코드 자체의 분산 환경 로그인 시도 제한은 아직 구현되지 않았다.
- 인증 구현은 로그인/로그아웃과 페이지 보호까지다. 관리자 게시글 CRUD 및 카테고리 편집 기능은 별도 단계다.



### 블로그 관리자 CMS 1차 구현
- `app/admin/blog/page.tsx`는 서버에서 `isAdminAuthenticated()`를 확인한 뒤 `components/AdminBlogManager.tsx`를 렌더링한다.
- `GET/POST/DELETE /api/admin/posts`는 세션 인증된 관리자만 게시글을 조회/저장/삭제할 수 있다. 저장 입력은 언어, slug, 제목, 소개, Markdown 본문, 카테고리, SEO 메타데이터, 상태를 검증한다.
- `GET/POST /api/admin/categories`는 관리자용 카테고리 태그 조회/추가를 제공한다. 공개 카테고리별 피드는 만들지 않는다.
- `lib/blog/admin-posts.ts`가 D1 쿼리를 담당한다. D1의 `blog_posts`와 `blog_categories` 테이블을 사용한다.
- 게시글 상태는 `draft`, `published`, `archived`. 발행 시 `published_at`을 최초 발행 시각으로 설정하고, 발행 취소 시 null 처리한다.
- Markdown은 원문으로 저장한다. 공개 화면에서 HTML로 렌더링할 때 반드시 안전한 Markdown 파서/HTML sanitization을 적용하고 원문을 신뢰 가능한 HTML로 직접 삽입하지 않는다.
- 현재 관리자 화면은 작성/수정/삭제/상태 관리/조회수 확인을 제공하지만, 공개 블로그 화면·미리보기·R2 이미지 업로드·카테고리 수정/삭제는 아직 제공하지 않는다.
- API는 인증 후에만 응답하며 `Cache-Control: no-store`를 적용한다. 변경 요청은 Origin을 확인하고 입력값 크기/형식을 제한한다.


## 블로그 공개 페이지
- 공개 URL: /blog, /blog/[slug], /en/blog, /en/blog/[slug]
- D1 binding BLOG_DB를 사용하는 서버 컴포넌트에서 발행 게시글만 조회
- 인기글은 view_count 내림차순, 전체 글은 published_at 내림차순
- 조회수 API: POST /api/blog/view에 {language, slug} 전송. 서버가 발급한 uw_blog_visitor HttpOnly 쿠키를 사용하며 원문 IP는 저장하지 않음
- Markdown은 안전한 제한 문법으로 렌더링. 원시 HTML/스크립트는 허용하지 않음
- R2 이미지 업로드 및 이미지 렌더링은 별도 후속 구현


## UTILWISE 저널형 블로그 메인 화면
- 공개 피드 컴포넌트: `components/BlogFeed.tsx`; 스타일: `app/globals.css` 마지막의 `UTILWISE Journal redesign` 구역
- 한국어 `/blog`, 영어 `/en/blog`가 동일한 컴포넌트를 사용하며 언어별 문구와 링크를 분기한다.
- 메인 구성: 홈/블로그/도구 탐색 헤더, 언어 전환, 에디토리얼 히어로, 콘텐츠 주제 소개, 인기글, 최신글, 게시글이 없을 때의 안내 및 도구 탐색 링크, 푸터
- 게시글 카드 데이터는 기존 D1 공개 피드(`popular`, `posts`)를 사용한다. 게시글 이미지 업로드/R2 연결 전에는 CSS 기반 추상 그래픽을 사용하며 이미지가 실제 업로드된 것처럼 표시하지 않는다.
- 900px/620px 기준으로 태블릿·모바일 레이아웃을 조정한다. 배포 후 PC 1280px, 태블릿 768px, 모바일 390px/360px에서 overflow와 링크·카드 배치를 확인한다.


## 블로그 게시글 상세 화면 디자인
- 공통 상세 화면 컴포넌트: `components/BlogArticle.tsx`; 스타일은 `app/globals.css`의 `UTILWISE Journal article reading experience` 구역
- 한국어 `/blog/[slug]`, 영어 `/en/blog/[slug]`는 같은 컴포넌트를 사용하며 언어별 내비게이션/문구/도구 링크를 제공한다.
- D1에서 가져온 카테고리, 발행일, 조회수, 제목, 소개, Markdown 본문을 표시한다. 본문은 기존 `BlogMarkdown` 컴포넌트를 통해 렌더링하며 안전한 Markdown 처리 규칙을 유지한다.
- 대표 이미지 업로드 전에는 CSS 추상 그래픽을 표시한다. 실제 이미지가 업로드된 것처럼 가장하지 않는다.
- 배포 검증 시 실제 발행 게시글의 한·영 상세 URL을 열어 metadata, 본문, 조회수, 내부 링크와 PC/모바일 레이아웃을 확인한다.

## Cloudflare R2 블로그 대표 이미지 (2026-11-10)
- R2 버킷 `utilwise-blog-images`는 Standard 클래스로 생성 완료.
- Preview 전용 `wrangler.preview.jsonc`에 `BLOG_IMAGES` binding을 연결하고 preview workflow에서 해당 config만 사용한다. 운영 `wrangler.jsonc`는 변경하지 않는다.
- 관리자 업로드 API는 관리자 세션과 same-origin을 확인하고 JPG/PNG/WebP/AVIF의 실제 파일 시그니처 및 5MB 제한을 검사한다. 객체 키는 `blog/{uuid}.{ext}`이며 기존 객체를 교체/삭제하지 않는다.
- 공개 GET API는 blog UUID 키만 허용하고 `nosniff` 및 immutable cache 헤더를 설정한다.
- 관리자 UI에서 업로드/미리보기/키 제거가 가능하며 게시글 저장 시 D1의 `cover_image_key`에 반영한다. 공개 한국어·영어 피드와 상세 페이지에서 실제 이미지가 표시된다.
- 검증: GitHub Actions preview build/deploy 및 실제 업로드·표시 테스트 대기. 운영 배포 및 main 병합은 하지 않는다.

## 블로그 관리자 인증
- 관리자 비밀번호는 Cloudflare Worker Secret `ADMIN_PASSWORD` 하나로 관리한다.
- 비밀번호는 최소 12자 이상으로 설정한다. 소스 코드, GitHub 파일, 클라이언트 번들에 비밀번호를 저장하지 않는다.
- 별도의 `ADMIN_SESSION_SECRET`은 사용하지 않는다. 세션 서명은 서버에서 관리자 비밀번호를 HMAC 키로 사용한다.
- 로그인 성공 시 8시간 만료 HttpOnly, SameSite=Strict 쿠키를 발급한다. 로그아웃 시 쿠키를 만료한다.
- 인증 값은 OpenNext의 `getCloudflareContext({ async: true })`에서 요청 시점에 조회한다.
- 로그인 페이지는 `/admin/blog/login`, 관리자 화면은 `/admin/blog`이다.
- Secret 값 자체는 페이지/로그/진단 출력에 표시하지 않는다.


## 블로그 편집기 개선 작업 (2026-11-11)
- 작업 브랜치: `feat/blog-editor-improvements`
- 복수 태그는 D1 `blog_posts.tags_json`에 JSON 배열로 저장한다. migration: `migrations/0002_blog_post_tags.sql`
- 기존 게시글 보존을 위해 컬럼은 `NOT NULL DEFAULT '[]'`로 추가한다. 원격 D1 적용 전 `d1_migrations` ledger 및 대상 database ID를 확인하고 Preview DB에만 적용한다.
- 관리자 본문은 Markdown 원문으로 저장하고 `BlogMarkdown`에서 허용한 문법만 렌더링한다. 미리보기 역시 동일 렌더러를 사용한다.
- 운영 main 및 운영 Worker에는 Preview 검증과 사용자 승인 전 반영하지 않는다.


### 본문 이미지 및 카테고리 입력
- 관리자 본문 이미지 업로드는 기존 `POST /api/admin/blog-images`를 재사용하며, R2 객체 키를 Markdown에 기록한다.
- 공개 렌더러는 `/api/blog/images/blog/{uuid}.{ext}` 형식의 내부 경로만 이미지로 허용한다. HTML 및 임의 외부 이미지 주소는 허용하지 않는다.
- 이미지 표기 확장 문법: `![대체 텍스트|width=80%|align=center](/api/blog/images/blog/{uuid}.webp)`. 너비는 100/80/60/40%, 정렬은 left/center/right만 허용한다.
- 카테고리 이름은 게시글 저장 API에서 기존 항목을 찾아 연결하고, 없으면 신규 카테고리를 생성한다.
- 한글 slug 자동 생성은 단순 로마자 변환이므로 고유명사/발음이 복잡한 단어는 저장 전에 운영자가 직접 수정한다.


### 작성 화면 UX 후속 개선 (2026-11-12)
- Markdown 서식 도구는 본문 textarea의 현재 커서 또는 선택 영역에 삽입한다.
- 편집/미리보기/나란히 보기 모드를 제공하고 본문 단어·문자 수를 표시한다.
- `feat/blog-editor-improvements` 브랜치도 Preview 배포 workflow 대상이다.
- Preview D1 migration과 배포/브라우저 검증을 완료하기 전 운영 환경에 적용하지 않는다.

### 블로그 메인 검색·탐색
- 공개 피드에 포함된 게시글 요약(제목, 소개, 카테고리, 태그)을 이용해 브라우저에서 검색한다. 검색어는 서버로 전송하지 않는다.
- 카테고리 필터는 현재 페이지에 로드된 최신 게시글 집합에서 구성한다.
- 최신순/인기순 정렬은 현재 공개 피드 데이터 범위 안에서 수행한다. 별도 검색 API나 D1 변경은 없다.
- 한국어 `/blog`와 영어 `/en/blog`는 동일한 컴포넌트를 사용하며 언어별 텍스트/검색 대소문자 정규화를 적용한다.


### 블로그 대표글·방문자·이미지 편집 (2026-11-12)
- `blog_posts.is_featured`는 언어별 발행 게시글 중 1개만 선택되도록 partial unique index를 둔다. `migrations/0003_blog_featured_and_visitors.sql` 적용 필요
- 대표글 선택 API는 관리자 인증과 same-origin을 검사한다. 메인 피드는 선택된 대표글을 우선하고 미지정 시 최신 발행글을 표시한다.
- 블로그 방문자 쿠키 `uw_blog_visitor`는 HttpOnly/SameSite=Lax로 발급한다. 서버는 토큰 SHA-256만 `blog_site_visitors` 및 `blog_site_visits`에 저장하며 IP 원문은 저장하지 않는다. 일일 집계는 KST 기준이다.
- 신규 게시글 slug는 제목의 영문 의미 키워드 또는 영문 제목에서 생성하며, 중복 시 숫자 접미사를 붙인다. 기존 게시글 수정 시 기존 slug를 유지한다.
- WYSIWYG 본문 이미지는 드롭 위치에 삽입하고 너비를 30~100% 범위에서 조절한다. Markdown에 width/align 메타데이터로 저장하여 재편집 시 복원한다.
- Preview workflow는 D1 migration을 적용한 뒤 `wrangler.preview.jsonc`로 Preview Worker만 배포한다. 운영 config/Worker는 변경하지 않는다.

## 블로그 Preview 검증 기준 및 현황 (2026-11-13)
- Preview 주소: `https://utilwise-preview.mmw833.workers.dev`
- 공개 목록: `/blog`, `/en/blog`; 영문 상세 라우트는 `/en/blog/[slug]`
- 영문 목록은 `listPublishedPosts("en", 30)` 결과를 표시한다. 한국어 게시글은 번역된 영어 게시글 데이터가 별도로 발행되어야 영문 목록에 나타난다.
- 푸터 관리자 링크는 화면상 `Life` 텍스트를 유지하고 접근성 라벨은 언어별로 현지화한다.
- 이미지 너비 조절은 선택된 본문 이미지의 `data-width` 및 인라인 스타일을 동기화하고 Markdown 변환 결과에 저장한다.
- Preview 자동 점검은 공개 페이지 로드만 확인한다. 관리자 저장/업로드 테스트는 로그인 가능한 브라우저 세션에서 별도로 수행해야 한다.
- 운영 D1/Worker에는 Preview 검증 전 변경을 적용하지 않는다.



## 블로그 언어별 콘텐츠 운영 정책
- `/blog`와 `/en/blog`는 독립 콘텐츠 채널이다.
- 한국어 게시글을 영어로 자동 번역하거나 영어 채널에 복제하지 않는다. 영어 게시글은 관리자에서 영어로 별도 작성·발행한다.
- 게시글 목록, 대표글, 카테고리, 발행 상태는 `ko`/`en` 언어별로 독립 관리한다.
- 영어 발행 게시글이 0건일 때 `/en/blog`의 준비 중 안내는 정상 빈 상태다.


- 블로그 카드 정보 순서는 이미지, 제목, 카테고리·날짜·조회수로 유지한다. 인기글/전체글 및 대표글의 한국어·영어 화면에 동일 적용한다.


## SEO 롱테일 키워드 운영
- 키워드 전략과 페이지별 매핑은 SEO_KEYWORD_MAP.md에서 관리한다.
- 검색량/경쟁도 데이터가 확인되지 않은 후보는 검증된 수치처럼 표현하지 않는다.
- 메타데이터 수정 후 한국어·영어 페이지의 title, description, H1, canonical/hreflang, sitemap, 모바일 표시를 확인한다.
- 키워드 유입을 위해 유사 페이지를 대량 생성하지 않으며, 현재 기능이 실제 지원하는 검색 의도만 공략한다.


## 2026-11-13 SEO 2차 메타데이터 변경
- 발표시간 계산기 및 PDF 도구의 한국어·영어 페이지 메타데이터를 실제 기능 범위에 맞게 구체화했다.
- 빌드 및 Preview 브라우저 확인이 끝나기 전에는 변경 완료/운영 반영으로 간주하지 않는다.

### 블로그 메인 검색 영역 하단 배치 (2026-11-13)
- `components/BlogFeed.tsx`에서 대표글 → 인기글 → 전체글 → 검색/정렬/카테고리 필터 → 푸터 순서로 렌더링한다.
- 검색·정렬·카테고리 필터는 기존처럼 로드된 게시글 데이터에 대해 브라우저에서 동작하며, 화면 배치만 전체글 아래로 이동했다.
- 한국어 `/blog`와 영어 `/en/blog`에 공통 적용한다. 변경 후 Preview 배포 및 모바일/데스크톱 검증을 수행하고 운영 반영은 별도 승인 전까지 금지한다.

### 메인 네비게이션 업데이트 (2026-11-13)
- 한국어 `app/page.tsx`, 영어 `app/en/page.tsx`의 블로그 링크에 강조 버튼 클래스를 부여하고 `app/globals.css`에서 네이비 캡슐형 스타일 적용. 모바일 메뉴에서도 별도 강조 스타일을 사용한다.
- 성격테스트와 심리테스트의 메뉴 링크를 단일 `성격·심리테스트` 앵커로 통합한다. 두 테스트 영역 및 개별 테스트 링크는 유지한다.
- 메인 페이지의 footer 마크업/링크는 수정하지 않는다. 관리자 진입 방식은 기존 구현을 보존한다. 변경 후 Preview 배포 및 모바일/데스크톱 검증을 수행하고 운영 반영은 별도 승인 전까지 금지한다.


## 이미지 파일 형식 변환기
- 한국어 `/image-converter`, 영어 `/en/image-converter`
- UI/처리: `components/ImageFormatConverter.tsx`
- JPG, PNG, WebP 상호 변환은 브라우저 Canvas API로 수행. HEIC/HEIF는 heic2any 0.0.4 브라우저 번들을 필요 시 jsDelivr에서 로드해 PNG로 디코딩한 뒤 Canvas 출력 파이프라인으로 변환
- 다중 파일 선택 및 개별 다운로드 지원
- JPG/WebP 출력 품질 50~100% 조절, PNG는 무손실 저장. JPG 출력은 투명 영역을 흰색으로 채움
- 파일당 20MB, 가로·세로 각각 최대 12,000px 제한
- 원본 파일은 UTILWISE 서버로 전송하지 않음
- 배포 전 데스크톱·모바일 브라우저에서 각 형식 변환, PNG 투명도, 다중 파일 처리, 다운로드 파일 열기 검증

## AI 이미지 배경 제거 도구
- 한국어: /background-remover; 영어: /en/background-remover
- UI 및 처리: components/BackgroundRemover.tsx
- @huggingface/transformers의 background-removal pipeline과 onnx-community/BEN2-ONNX 모델을 브라우저에서 실행한다.
- 모델 카드의 라이선스 표기는 MIT이며 BEN2(Prama LLC)를 기반으로 한다. 모델 저장소와 라이선스 변경 여부를 배포 전 다시 확인하고 저작자 표기를 유지한다.
- 사진 파일은 서버로 전송하지 않는다. 첫 실행 시 모델 파일을 Hugging Face에서 내려받고 브라우저 캐시를 활용한다. 네트워크 연결 및 기기 성능에 따라 최초 실행이 느릴 수 있다.
- JPG/PNG/WebP, 파일당 최대 20MB, 가로·세로 각 8,000px 제한. 출력은 투명 PNG이며 배경색 선택은 미리보기용이다.
- 확인 항목: 모델 다운로드/실행, 투명 알파 채널, 큰 이미지 메모리 사용, 모바일 Safari/Chrome, 데스크톱 Chrome/Firefox/Edge, 한·영 canonical/hreflang 및 sitemap.
- 새 의존성: @huggingface/transformers ^3.8.1
- 운영 반영 전 GitHub Actions 빌드 및 실제 브라우저에서 테스트 이미지(인물·제품·복잡한 배경) 검증을 완료한다.


## AI 이미지 배경 제거 도구 UX 및 성능 개선
- 이미지 선택 후 최대 640px 크기의 임시 이미지로 먼저 추론해 제거 예상 영역을 붉은 오버레이로 표시한다. 예상 마스크는 참고용이며 최종 결과와 다를 수 있다.
- 예상 영역 확인 후 원본 파일을 다시 처리해 고화질 투명 PNG를 생성한다.
- 모델 다운로드는 제공되는 다운로드 진행률을 표시하고, 모델 추론처럼 정확한 퍼센트를 제공하지 않는 단계는 단계명과 불확정 진행 표시를 사용한다.
- WebGPU를 우선 시도하고 초기화/실행이 지원되지 않으면 WASM으로 폴백한다. 모델은 기존 브라우저 캐시를 사용하며 이미지는 서버로 전송하지 않는다.
- 검증: GitHub Actions 빌드, Chrome/Edge WebGPU 및 WASM 폴백, Safari/WASM, 모바일 메모리 사용, 저해상도 마스크와 최종 결과의 차이를 확인한다.


## 블로그 썸네일 표시 규칙 보완
- 실제 목록 구성 요소 클래스는 BlogFeed의 journal-featured-image 및 journal-card-art, 상세 페이지는 BlogArticle의 journal-article-cover이다.
- 해당 요소에 1:1 aspect ratio를 강제하고 이미지에 object-fit: contain을 적용하여 정사각형 원본의 전체 영역이 보이도록 한다.
- 기존 모바일 고정 높이 및 상세 대표 이미지 4:3 규칙을 최종 CSS에서 덮어쓴다.


## 배경 제거 예상 영역 합성
- 예상 영역은 원본 사진 위에 반투명 붉은 마스크를 별도 캔버스로 만든 뒤 drawImage로 합성한다.
- putImageData는 알파 블렌딩을 수행하지 않고 픽셀을 교체하므로 원본 캔버스에 반투명 마스크를 직접 기록하지 않는다.
- 사전 분석용 축소 이미지는 최대 448px로 생성한다. 최종 결과는 원본 파일로 다시 처리한다.
- BEN2 인식 품질은 사진 종류별 검증이 필요하며, 마스크 미리보기 합성 수정과 모델 정확도 개선을 구분해서 보고한다.


## AI 배경 제거 모델
- 기본 모델은 shozebDev/birefnet-lite-512-onnx이며 Transformers.js `image-segmentation` 파이프라인을 사용한다.
- WebGPU를 우선 사용하고 사용할 수 없으면 WASM으로 폴백한다. 모델 옵션은 FP16 가중치를 선택한다.
- 파이프라인의 첫 번째 segmentation mask를 투명 PNG 마스크로 변환한다. 최종 PNG는 원본 이미지에 마스크 알파를 적용해 생성한다.
- 모델 카드 기준 512x512 입력, FP16 가중치 파일 약 100MB. 속도 및 인식률은 실제 기기 테스트 결과로만 평가한다.
- 모델 정보: https://huggingface.co/shozebDev/birefnet-lite-512-onnx


## Image-to-text OCR
- Korean: `/image-to-text`; English: `/en/image-to-text`.
- Shared client component: `components/ImageToTextOCR.tsx`.
- Uses Tesseract.js 6.0.1 loaded dynamically from jsDelivr; languages: `kor+eng`, `kor`, and `eng`.
- Image OCR runs in the visitor's browser. Image files are not uploaded. The OCR engine and language data require an internet connection on first use.
- Supports image selection, drag-and-drop, files up to 15 MB, editable result text, clipboard copy, and TXT download.
- Test clear Korean, English, mixed-language screenshots, mobile upload, copy/download, CDN loading, and Cloudflare production build before release.


## 텍스트 음성 변환기 (개발 중)
- 경로: `/text-to-speech`, `/en/text-to-speech`
- UI: `components/TextToSpeechTool.tsx`
- Supertonic 3 ONNX 모델을 브라우저에서 실행하며 텍스트를 서버로 전송하지 않는다.
- 모델 파일은 Hugging Face의 고정 revision에서 최초 약 398MB 다운로드하고, helper 모듈은 jsDelivr에서 불러온다.
- 현재 지원 UI: 한국어/영어 및 일부 다국어 선택, 10개 음성 스타일, 속도·생성 단계 설정, WAV 재생/다운로드.
- MP3 변환은 미구현. 모델 로딩, CORS, ONNX Runtime Web/WASM 경로, 실제 음성 출력, 모바일 메모리, Cloudflare 배포 호환성을 반드시 검증한 뒤 공개한다.


## 이미지 텍스트 추출 OCR
- Tesseract.js 6.0.1을 브라우저에서 동적 로드하며 이미지 파일은 서버로 업로드하지 않는다.
- OCR 전 Canvas에서 작은 이미지를 확대하고 회색조/명암 보정을 적용한다. 캔버스 최대 변 길이를 제한해 메모리 급증을 방지한다.
- PSM 3(자동 레이아웃), PSM 4(단일 열), PSM 6(문서 블록), PSM 11(흩어진 텍스트)을 각각 실행한다. 신뢰도 차이가 작을 때는 더 많은 글자를 포함한 결과를 우선해 짧은 결과가 선택되는 문제를 줄인다.
- 한국어+영어 혼합 문서에는 `kor+eng`, 한 언어만 있는 문서에는 해당 언어만 선택하도록 안내한다.
- OCR 인식률은 글꼴·레이아웃·해상도에 따라 달라지므로 실제 한국어/영어 샘플로 정확도와 모바일 메모리를 확인한 후 배포한다.


## 관리자 블로그 임시저장 검토 및 발행 흐름 (2026-11-16)
- `components/AdminBlogManager.tsx` 게시글 목록에서 전체/임시저장/발행/보관 필터를 제공한다.
- 임시저장 행의 `검토 후 발행`은 편집기를 미리보기 모드로 열고 저장할 상태를 `published`로 설정한다. 이 단계에서는 서버에 저장하거나 공개하지 않는다.
- 사용자가 제목, 대표이미지, 본문을 검토한 뒤 하단 `저장하고 발행`을 직접 눌러야 기존 `/api/admin/posts` API가 `published` 상태로 저장한다.
- 미리보기에는 대표이미지를 포함한다. 기존 D1 게시글 스키마, R2 이미지 저장, 공개 라우트 및 인증 방식은 변경하지 않는다.

## 블로그 본문 내 도구 버튼
- 편집기에서 도구를 선택하고 `본문에 버튼 넣기`를 누르면 커서 위치에 `[[tool:tool-id]]` 토큰이 삽입된다.
- `components/BlogMarkdown.tsx`는 토큰을 `lib/tools/registry.ts`의 실제 페이지 링크 버튼으로 렌더링한다. 알 수 없는 ID는 출력하지 않는다.
- 한국어·영어 대응 페이지가 모두 존재하는 항목만 registry에 등록하며 D1 스키마 변경은 없다.


## 사이트맵 및 도구 경로 검증
- 도구를 추가하거나 `lib/tools/registry.ts`를 수정한 경우 `npm run check:sitemap-tools`를 실행한다.
- 검사는 registry의 모든 도구에 대해 한국어 페이지 파일, 사이트맵 경로 등록, 중복 경로, 영어 페이지 또는 영어 동적 라우트 존재 여부를 확인한다.
- 한국 전용 연말정산 도구의 영어 페이지는 현재 정책에 따라 검사 대상에서 제외한다.
- GitHub Actions Build Check에서도 이 검사를 Next.js 빌드 전에 자동 실행한다.


## 도구 사용량 분석
- 관리자 URL: `/admin/blog/usage` (기존 관리자 로그인 필요).
- API: `POST /api/analytics/tool-usage`는 이벤트 수집, `GET`은 관리자 통계 조회.
- D1 migration: `migrations/0004_tool_usage_analytics.sql`.
- 날짜는 한국시간(KST) 기준으로 저장한다. 날짜별 합계와 기간별 합계를 제공하며 오늘의 실시간 카운터는 제공하지 않는다.
- 이벤트는 UUID를 기본키로 중복 삽입을 방지한다. 개인정보 및 테스트 답변은 수집하지 않는다.
- 클라이언트 함수: `trackToolUsage(toolId, category, eventType, locale)`, `trackToolUsageStart(...)`.
- 공통 한국어 계산기 및 영어 동적 계산기는 입력 변경 후 포커스 이탈/입력 중단 시 `run` 이벤트를 집계한다. 값 자체는 API로 전송하지 않는다.
- 날짜/부피/팁 계산기는 CalculatorShell 이벤트 캡처로 추적한다.
- 이미지/PDF/QR/OCR/텍스트/음성 등 주요 온라인 도구는 변환·생성·인식 성공 또는 결과 다운로드 시 `run` 이벤트를 전송한다. 이벤트에는 기능 ID/카테고리/언어만 포함한다.
- CI의 구조 검사와 Next.js production build, Preview OpenNext build 및 D1 migration/Worker 배포/한·영 블로그 smoke test까지 통과했다. 관리자 UI 로그인과 실제 통계 이벤트 집계는 별도 브라우저 확인이 필요하다.
- 로컬 검증: `npm run check:tool-usage-analytics`, `npm run build`; D1 migration 적용 후 Preview에서 API 및 관리자 UI를 테스트한다.


## Google AdSense 사이트 소유권 스크립트
- Google에서 발급한 AdSense 스크립트는 `app/layout.tsx`의 루트 공통 `<head>`에 한 번만 등록한다.
- 현재 등록 코드의 게시자 ID는 `ca-pub-4474701368810632`이며 `next/script`의 `beforeInteractive` 전략을 사용한다.
- 개별 페이지에 중복 삽입하지 않는다. 변경 후 빌드, 실제 페이지 소스의 `<head>` 내 스크립트 존재, Cloudflare 운영 배포를 확인한다.


## PDF 도구 안내 콘텐츠 (2026-12-24)
- PDF 도구 안내는 components/PDFGuide.tsx에서 관리하며 merge, split, rotate, organize, images, compress 모드별 한국어·영어 콘텐츠를 제공한다.
- 각 페이지는 해당 모드와 언어를 명시해 사용 절차, 기능별 제한, FAQ 및 관련 도구 링크를 렌더링한다.
- 안내는 components/PDFTools.tsx의 실제 동작과 일치해야 한다. 특히 PDF 압축은 메타데이터 제거와 구조 최적화이며 스캔 이미지 재인코딩/해상도 변경을 수행하지 않는다.
- PDF 처리 및 이미지 데이터는 브라우저 내에서 유지하며 서버 업로드 기능을 추가하지 않는다.


## 연봉 실수령액 계산기 2027년 기준
- 2027년 근로자 부담 기준: 국민연금 5.0%, 건강보험 3.595%, 장기요양보험은 건강보험료의 13.90%, 고용보험 0.9%.
- 국민연금 기준소득월액 하한·상한 41만~659만원은 2026-07-01~2027-06-30 적용.
- 월 소득세·지방소득세는 개인별 원천징수 조건 차이로 사용자가 직접 입력하며, 기본값 0원은 면세를 의미하지 않는다.
- 연도별 보험료율 변경 시 공식 기관 자료를 확인하고 계산 로직, 설명, 메타데이터, 업데이트 일자를 함께 갱신한다.


## Cloudflare Production Deploy 캐시 정리 단계
- OpenNext 빌드, D1 migration, Worker deploy는 핵심 배포 단계다.
- favicon cache purge는 배포 후 선택 작업이며 실패해도 이미 성공한 Worker 배포를 실패로 표시하지 않도록 warning 처리한다.
- 실제 purge 권한은 GitHub Actions secret CLOUDFLARE_API_TOKEN이 해당 Zone의 Cache Purge 권한을 갖는지 별도로 확인한다. Warning 처리만으로 캐시가 삭제되는 것은 아니다.
