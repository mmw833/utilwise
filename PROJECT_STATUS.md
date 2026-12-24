## 2026-12-24 Cloudflare 배포 후 선택 캐시 정리 오류 대응 PR
- Production Deploy의 OpenNext 빌드, D1 migration, Worker 배포는 성공했지만 선택적 favicon 캐시 purge가 Cloudflare API 401로 실패해 workflow 전체가 실패로 표시되는 문제를 확인.
- Worker 배포 성공 여부와 선택적 favicon 캐시 purge를 분리. purge 실패/토큰 누락은 warning으로 남기고 workflow를 성공 처리하도록 변경.
- 실제 캐시 purge 권한 문제를 해결하는 것은 아님. 정확한 캐시 정리를 위해 GitHub CLOUDFLARE_API_TOKEN에 해당 Zone의 Cache Purge 권한을 부여해야 함.
- PR에서 Build Check 및 배포 workflow 검증 후 병합 예정. 기존 애플리케이션 코드 및 D1 데이터는 변경하지 않음.

## 2026-12-24 영문 연봉 실수령액 계산기 2027년 기준 반영
- 영문 `/en/salary` 계산기의 국민연금 근로자 부담률을 5.0%로 변경하고 장기요양보험료를 건강보험료의 13.90%로 수정.
- 2027년 계산 설명, 보험료율 안내, FAQ 및 공식 기관 출처를 추가.
- 영문 계산기 PR #86 Build Check 성공. 병합 및 운영 배포 확인 후 완료 상태로 전환.
- 한국어·영어 모두 소득세/지방소득세는 사용자 직접 입력 방식 유지. 실제 급여명세서와 차이 가능성을 안내.

## 2026-12-24 연봉 실수령액 계산기 2027년 보험료 기준 반영 PR
- 2027년 적용이 확정된 국민연금 근로자 부담률 5.0%, 건강보험 근로자 부담률 3.595%, 장기요양보험료 건강보험료 대비 13.90%(소득 대비 0.9994%), 고용보험 근로자 부담률 0.9% 반영.
- 국민연금 기준소득월액 하한·상한 41만~659만원은 2026년 7월~2027년 6월 적용 기준으로 유지.
- 월 소득세·지방소득세는 사용자가 직접 입력하도록 유지하며 0원 기본값이 면세를 뜻하지 않는다는 안내 유지.
- 한국어 계산기와 공통 계산 안내의 연도, 계산식 설명, FAQ, 공식 출처 및 확인일 갱신.
- 계산식 외 다른 계산기 로직은 변경하지 않음. 실제 급여명세서와는 비과세·원천징수·보수 산정·절사 방식 등에 따라 차이가 있을 수 있음을 명시.
- 공식 자료: 국민연금공단, 보건복지부(건강보험·장기요양), 국가법령정보센터(고용보험).
- CI 통과 및 운영 배포 전까지 완료로 간주하지 않음.

## 2026-12-24 애드센스 콘텐츠 가치 개선 1차 (PDF 도구 안내 보강 PR)
- 운영 사이트 점검에서 PDF 개별 도구 6종(합치기·분할·회전·페이지 정리·압축·이미지 PDF 변환)의 본문 설명이 기능 요약/개인정보 안내에 치우친 것을 확인.
- 한국어·영어 각 페이지에 기능별 고유 사용 절차, 실제 사용 상황, 입력 형식 예시, 결과 확인 사항, 기능 한계 및 FAQ를 제공하는 공통 PDFGuide를 추가.
- PDF 압축은 이미지 재인코딩을 하지 않는 현재 구현의 한계를 명시하고 용량 감소를 보장하지 않도록 안내. 원본 파일은 수정하지 않으며 브라우저 내 처리 원칙 유지.
- 변경 범위: components/PDFGuide.tsx 및 PDF 관련 한국어·영어 12개 페이지. 계산 로직, 파일 처리 로직, 개인정보 처리 방식은 변경하지 않음.
- 검증: GitHub PR Build Check 및 Next.js 프로덕션 빌드 결과 확인 예정. CI 통과 및 운영 반영 전 완료로 단정하지 않음.

## 2026-12-13 Google AdSense 사이트 소유권 코드 재등록
- 사용자가 제공한 AdSense 코드(게시자 ID: `ca-pub-4474701368810632`)를 `app/layout.tsx`의 공통 `<head>`에 등록하도록 수정.
- Next.js 루트 레이아웃에 `next/script`의 `beforeInteractive` 전략을 사용해 한국어·영어를 포함한 전체 페이지에 공통 적용.
- 기존 Naver 사이트 인증 및 SEO metadata, 방문자 추적 기능은 유지.
- **검증 상태:** 코드 수정 후 CI 빌드와 실제 페이지 HTML의 head 삽입 여부, Cloudflare 운영 배포를 확인해야 함.

## 2026-12-13 기존 Google AdSense 태그 제거
- `app/layout.tsx`의 기존 `adsbygoogle.js` 스크립트 로드 및 `next/script` import를 제거.
- Naver 사이트 인증, SEO 메타데이터, 공통 레이아웃 및 방문자 추적 기능은 유지.
- 새 AdSense 코드를 발급받아 재등록하기 전까지 사이트 공통 레이아웃에서 기존 게시자 ID를 불러오지 않도록 정리. `ads.txt` 등 별도 파일은 기존 저장소에서 발견되지 않아 변경하지 않음.
- **검증 상태:** 코드 변경 및 정적 문자열 확인 완료. GitHub Actions 빌드 및 실제 운영 반영은 PR 검증/병합 후 확인 필요.

## 2026-11-29 방문자 TODAY/TOTAL 페이지뷰 누락 방지 (PR #79 Build Check 통과, 운영 검증 대기)
- 원인: 기존 TODAY는 `httpRequests1hGroups.sum.browserMap.pageViews`만 브라우저별 합산해 Cloudflare 전체 `pageViews`와 차이가 날 수 있었고, 1시간 단위 집계라 시간 경계와 데이터 지연에 더 둔감했음.
- 수정: TODAY를 `httpRequests1hGroups.sum.pageViews`로 변경해 UTC 기준 최근 24시간의 완료된 UTC 1시간 버킷 24개를 직접 합산. 브라우저 분류 여부에 따른 누락을 방지하고 현재 진행 중인 시간은 제외.
- 응답 검증: Cloudflare GraphQL 오류, HTTP 오류, Zone 결과 누락/중복, 잘못된 pageViews, 시간 범위 밖/중복/시간 정렬 오류를 검출하고 오류 시 숫자 대신 API 503으로 처리.
- TOTAL: 2026-11-17부터 오늘까지 모든 UTC 날짜를 순회해 R2 날짜별 스냅샷을 합산. R2 customMetadata에 날짜와 pageViews를 함께 기록하고 전체 목록을 페이지네이션해 장기 누적에서도 본문 파일을 매번 모두 읽지 않도록 최적화. Cloudflare가 특정 날짜 row를 일시 누락하면 기존 스냅샷을 보존하며, 최초 누락 날짜는 0으로 초기화한 뒤 지연 row가 나타나면 덮어써 보정. 날짜별 키를 사용해 반복 조회 중복 합산 방지.
- UI 안내를 1시간 버킷 기반 최근 24시간 페이지뷰로 갱신. 기존 TOTAL 시작일 및 pageViews 전용 R2 경로 유지. unique-IP 데이터와 혼합하지 않음.
- 매일 06:17 UTC에 운영 API를 호출하는 `.github/workflows/reconcile-visitor-pageviews.yml`을 추가해 홈페이지 방문이 없는 날에도 일별 R2 스냅샷을 갱신하도록 구성. `workflow_dispatch` 수동 실행도 지원.
- 변경 파일: `app/api/analytics/visitors/route.ts`, `components/SiteVisitorStats.tsx`, `scripts/check-visitor-analytics.mjs`, `.github/workflows/reconcile-visitor-pageviews.yml`, `AGENTS.md`, `DEVELOPMENT.md`, `CHANGELOG.md`.
- **CI 검증 완료:** GitHub Actions Build Check #934 성공. 사이트맵/도구 경로 검사, 방문자 통계 회귀 검사, 도구 사용량 검사 및 Next.js production build 모두 통과. 저장소 코드 기준 회귀 조건 12개 정적 확인도 완료.
- **운영 검증 대기:** Cloudflare 실계정 시간별/일별 GraphQL 응답, R2 날짜별 값과 TOTAL 일치, Preview/운영 API 및 화면 확인은 별도 필요. 운영 데이터 대조 전 통계가 완전히 정상화됐다고 단정하지 않음. 실계정 대조 전 완전한 누락 방지 또는 운영 정상화 완료로 단정하지 않음.

## 2026-11-28 도구 사용량 집계 정확도 보완 (PR 검증 대기)
- 코드 점검에서 신규 `pdf-compress` 도구가 API의 온라인 도구 분류 목록에서 빠져, 실행 이벤트가 `calculator`로 잘못 분류될 수 있는 문제 확인 및 수정.
- QR 코드 생성기는 실제 QR 이미지 생성 성공 시점이 아니라 다운로드 링크 클릭 시점에만 기록하던 문제를 수정. 생성 성공 후 700ms 입력 안정화 시 1회 기록하고, 입력이 계속 바뀌면 이전 예약을 취소해 키 입력마다 중복 집계되지 않도록 보완. 다운로드 클릭 중복 기록 제거.
- 집계 회귀 검사에 전체 온라인 도구 ID의 서버 분류 등록 여부와 QR 성공 시점 이벤트 기록을 추가. 과거 PDF 압축 이벤트의 잘못된 계산기 분류는 D1 migration으로 온라인 도구 분류로 바로잡고, API가 도구/언어별 복수 category 행을 합산하도록 수정.
- 기존 D1 데이터, 계산 공식, 개인정보 수집 항목은 변경하지 않음. 과거 잘못 분류된 이벤트는 소급 변경하지 않음.
- **PR #77 병합 완료:** Build Check 및 Next.js production build 성공. Production Deploy #142에서 OpenNext 빌드, 운영 D1 migration, Cloudflare Worker 배포까지 성공했으며 Worker 버전은 `cac89722-5b20-4140-be71-6ae77034ab32`. 마지막 favicon 캐시 purge는 Cloudflare API 401로 실패했으나 Worker 배포 자체는 성공. QR 입력 연속 변경 시 과다 집계를 막는 700ms 디바운스는 후속 PR #78에서 검증 중. 실제 이벤트 POST 응답과 D1 row 증가 및 관리자 통계 대조는 아직 미확인으로, 운영 데이터 정상화 완료로 단정하지 않음. 과거 PDF 압축 분류 수정 및 복수 category 합산은 PR #78에 포함해 검증 중.

## 2026-11-27 PDF 압축 도구 추가 (검증 대기)
- 기존 PDFTools 컴포넌트와 pdf-lib 의존성을 재사용해 브라우저 기반 PDF 재저장/구조 최적화 기능을 추가. 문서 메타데이터 제거, 결과 파일 크기 비교 및 다운로드 지원.
- 한국어 `/pdf-compress`, 영어 `/en/pdf-compress` 페이지와 온라인 도구 목록, 공통 도구 registry, sitemap 연결 추가. 도구 ID는 `pdf-compress`.
- 현재 구현은 PDF 내부 스캔 이미지 재인코딩/해상도 저하는 하지 않으므로 이미지 중심 PDF의 용량 감소를 보장하지 않으며 UI에 제한을 명시. 파일은 브라우저 내 처리.
- 블로그 글 `How to Reduce PDF File Size for Easy Sharing`에 실제 도구 버튼 토큰 연결 예정.
- **검증 대기:** Build Check, sitemap tool check, Next.js production build, PDF 샘플 파일 전후 크기/열림 테스트 및 운영 배포 확인.

## 2026-11-27 방문자 TOTAL 일별 데이터 재조정 (병합 완료)
- 기존 TOTAL은 최초 1회 backfill 때 Cloudflare가 아직 반환하지 않은 날짜를 0으로 저장하고 완료 처리할 수 있어, 이후 해당 날짜의 실제 페이지뷰가 누적에서 빠질 가능성이 있었음.
- 개선: API 갱신마다 2026-11-17부터 현재 UTC 날짜까지 Cloudflare 일별 pageViews를 다시 조회하고, 반환된 날짜별 R2 스냅샷을 갱신한 뒤 전체 합계를 계산.
- 기존 unique-IP baseline을 TOTAL 계산에서 제거. 현재 UTC 날짜의 일별 row가 없으면 불완전한 수치를 반환하지 않도록 처리.
- PR #74 병합 완료(merge commit: 233b578f62e54621673a4efbf98889c332dc7c8b).
- GitHub Actions Build Check #905 성공: 의존성 설치, 사이트맵/도구 경로 검사, 방문자 분석 검사, 도구 사용량 검사, Next.js 프로덕션 빌드 모두 통과.
- **운영 검증 대기:** Production Deploy 결과, 실제 운영 API 응답, Cloudflare 일별 합계와 TOTAL 일치 여부를 확인해야 함. 실계정 대조 전 숫자 정상화를 확정하지 않음.

## 2026-11-27 TOTAL 페이지뷰 누적 재검증 및 보정 로직 개선 (검증 대기)
- 기존 TOTAL은 2026-11-17 이후 Cloudflare 일별 페이지뷰를 최초 1회 backfill한 뒤 R2에 저장된 날짜별 값을 합산하는 구조였음.
- 문제 가능성: 최초 backfill 시 특정 날짜의 Cloudflare 일별 row가 아직 반환되지 않으면 해당 날짜를 0으로 저장하고 완료 표식을 남겨, 이후 데이터가 준비되어도 자동으로 재수집되지 않을 수 있었음.
- 개선: 매 API 갱신 때 2026-11-17부터 현재 UTC 날짜까지의 일별 페이지뷰를 다시 조회하고, 반환된 날짜별 값을 R2 스냅샷에 덮어써 재조정한 뒤 스냅샷 전체를 합산. 과거 unique-IP 기준값 및 별도 baseline은 TOTAL에 더하지 않음.
- 현재 UTC 날짜 row가 반환되지 않으면 불완전한 TOTAL을 응답하지 않고 통계 오류로 처리.
- 변경 파일: `app/api/analytics/visitors/route.ts`, `scripts/check-visitor-analytics.mjs`.
- **검증 대기:** Build Check, 프로덕션 빌드, Cloudflare 실계정 GraphQL 응답, R2 합계 및 운영 화면 숫자 대조. 실계정 확인 전 실제 TOTAL 숫자가 정확히 복구됐다고 단정하지 않음.

## 2026-11-27 모바일 TODAY/TOTAL 방문자 표시 보완 (병합 완료)
- 원인: 모바일 헤더에서 로고·언어 전환·메뉴·방문자 통계가 한 줄에 배치되어 좁은 화면에서 통계가 밀리거나 잘릴 수 있는 구조였음.
- 수정: 모바일 첫 줄은 로고·언어 전환·메뉴로 구성하고 TODAY/TOTAL은 헤더 아래 별도 전체 너비 행에 우측 정렬.
- PC 레이아웃, 방문자 API, Cloudflare 집계 방식, R2 누적 데이터는 변경하지 않음.
- 변경 파일: `app/globals.css`.
- PR #73 병합 완료. GitHub Actions Build Check 성공(의존성 설치, 사이트맵/도구 경로 검사, 방문자 분석 검사, 도구 사용량 검사, Next.js 프로덕션 빌드 모두 성공).
- **운영 확인 대기:** Cloudflare 배포 완료 여부와 실제 모바일 브라우저 320px·360px·390px 표시 확인. 배포/실기기 확인 전 운영 반영 완료로 단정하지 않음.

## 2026-11-27 모바일 TODAY/TOTAL 방문자 표시 보완 (PR 검증 대기)
- 원인: 모바일 헤더가 로고·언어 전환·메뉴·방문자 통계를 한 줄에 배치하고 있어 좁은 화면에서 방문자 통계가 가로 공간 경쟁 및 밀림/잘림을 겪을 수 있는 구조였음.
- 수정: 모바일에서 첫 줄은 로고·언어 전환·메뉴로 구성하고, TODAY/TOTAL은 헤더 아래 별도 전체 너비 행에 우측 정렬해 항상 노출되도록 조정.
- PC 레이아웃, 방문자 API, Cloudflare 집계 방식, R2 누적 데이터는 변경하지 않음. TODAY는 기존 표시 라벨을 유지하며 실제 집계 의미/기간을 변경하지 않음.
- 변경 파일: `app/globals.css`.
- **검증 대기:** GitHub Actions Build Check, Preview/실제 모바일 폭(320px·360px·390px)에서 표시 및 헤더 겹침 확인. 검증 전 운영 반영 완료로 처리하지 않음.

## 2026-11-25 도구 사용량 이벤트 전송 안정성 보완 (운영 검증 진행 중)
- 운영 `/area`에서 입력 변경 및 실시간 계산 결과는 정상 동작하는 것을 브라우저로 확인.
- Production Deploy #131에서 OpenNext 빌드, 운영 D1 migration, Worker 배포 단계는 성공. 후속 favicon 캐시 purge 단계만 실패했으며 도구 분석 배포와 무관.
- 기존 클라이언트 추적 함수는 fetch 실패 및 HTTP 오류를 모두 무시해 수집 실패 원인을 관찰할 수 없었음.
- 동일 eventId/payload로 HTTP 요청 실패 시 sendBeacon 보조 전송을 시도하고, HTTP 오류/네트워크 실패를 브라우저 콘솔에 기록하도록 보완. D1의 event_id PRIMARY KEY 및 INSERT OR IGNORE로 중복 저장 방지.
- **미완료:** 새 코드 배포 후 실제 POST 응답 및 D1 저장 증가를 확인해야 함. 브라우저 자동화 환경에서는 개발자 도구 네트워크 응답을 읽을 수 없어 현재 POST 성공/실패를 확정하지 못함.

## 2026-11-25 영문 이미지 압축 글 모바일 가독성 개선 완료
- 발행된 `How to Compress Images Without Losing Quality` 본문을 짧은 문장과 짧은 문단 중심으로 전면 정리.
- 기존 게시글 ID, slug, translation group, 대표 이미지 키, 카테고리, 태그, SEO 제목/설명, 공개 상태를 유지.
- 이미지 압축기 및 이미지 크기 조절기 도구 버튼 토큰을 유지.
- 기존 글을 새 글로 만들지 않고 동일 게시글 ID로 본문 업데이트.
- GitHub Actions 저장 성공 및 재조회에서 `published` 상태, 본문 길이, slug, 대표 이미지, 도구 버튼 유지 확인.
- Agent Relay에 인증된 게시글 조회 및 기존 게시글 업데이트 시 발행 상태/대표 이미지 키 보존 기능을 추가.
- 공개 페이지 브라우저 확인은 웹 접근 제한으로 수행하지 못했으며, API 재조회 기준 저장 완료 확인.

## 2026-11-25 영문 이미지 압축 글 모바일 가독성 개선 완료
- 기존 영문 게시글 `How to Compress Images Without Losing Quality`의 본문을 모바일에서 짧은 문장과 짧은 문단 중심으로 전면 정리.
- 기존 게시글 ID, slug, translation group, 대표 이미지 키, 카테고리, 태그, SEO 제목/설명, 도구 버튼 토큰을 유지.
- 기존 공개 상태(`published`)를 보존한 채 본문만 업데이트하고, 재조회로 저장 결과 확인.
- 도구 버튼 `[[tool:image-compressor]]`, `[[tool:image-resizer]]` 유지 확인.
- GitHub Actions run #10 성공, 업데이트 후 재조회에서 게시 상태·slug·대표 이미지·연결 그룹·본문 길이 확인.
- 블로그 Agent Relay에 게시글 조회 기능과 기존 게시글 업데이트 시 공개 상태/대표 이미지 키를 보존하는 처리를 추가. 운영 사이트 코드 배포와는 별개인 GitHub Actions workflow 변경.

## 2026-11-25 방문자 라벨 단순 변경으로 정정
- 요청 범위를 재확인해 기존 Cloudflare 최근 24시간 페이지뷰 조회 및 응답 필드(`last24Hours`)를 그대로 복원.
- 홈페이지 방문자 숫자와 TOTAL 집계 로직은 유지하고 첫 번째 지표의 화면 라벨만 `24H`에서 `TODAY`로 변경.
- 한국시간 자정 기준 집계, 시간별 GraphQL 조회 등 불필요하게 추가했던 변경은 제거.
- 블로그 sitemap 확장 및 태그 아카이브 SEO 변경은 그대로 유지.
- **검증 상태:** 코드 변경을 작업 브랜치에 반영. 빌드 및 Preview/운영 확인 전이며 PR #72 병합·배포는 하지 않음.

## 2026-11-25 방문자 통계 재방문 포함 방식으로 변경 (PR/검증 대기)
- 사용자는 동일 방문자의 반복 방문도 사이트 활성도에 포함하기를 원함. 고유 IP(uniq.uniques)가 아니라 Cloudflare `pageViews`를 표시하도록 방향 변경.
- 홈 헤더 첫 번째 지표는 최근 24시간 페이지뷰(`24H`), 두 번째는 2026-11-17 이후 UTC 일별 페이지뷰 누적(`TOTAL`)로 변경.
- Cloudflare GraphQL `httpRequests1hGroups`의 `sum.browserMap.pageViews`를 브라우저별로 합산해 최근 24개 완료 시간(UTC)을 집계하고, `httpRequests1dGroups`의 `sum.pageViews`로 일별 누적을 집계. 페이지 새로고침과 재방문이 페이지뷰에 포함됨.
- 기존 unique-IP 스냅샷/기준값 1,260은 새 페이지뷰 수치와 섞지 않도록 R2의 별도 `pageviews-*` 키 공간 사용. 2026-11-17부터 일별 데이터를 1회 재구성.
- **진행 상태:** GitHub Build Check 성공. Cloudflare 공식 문서의 GraphQL 필드 정의를 대조해 시간별 쿼리를 `browserMap.pageViews`로 수정하고 24개 완료 시간 기준으로 정렬. 다만 계정 실응답, R2 backfill 및 Preview API/UI 실동작은 배포 후 확인 필요.

## 2026-11-21 favicon 운영 캐시 후속 조치 (원인 확인, 캐시 제거 PR 준비)
- 운영 배포 후 두 호스트(utilwise.kr 및 utilwise.mmw833.workers.dev)에서 PNG 16x16/32x32 및 Apple Touch Icon이 실제 이미지로 표시됨.
- /favicon.ico는 일반 URL로 열면 이전 홈페이지 이동 응답이 재사용되는 현상이 관찰됐지만, 쿼리 문자열을 붙인 캐시 우회 URL에서는 양쪽 호스트 모두 실제 ICO 이미지가 표시됨.
- 파일 누락이나 Worker 배포 실패가 아니라 /favicon.ico의 이전 캐시 응답이 남아 있는 현상으로 판단. 브라우저 캐시와 Cloudflare 엣지 캐시를 구분하기 위해 후속 확인 필요.
- 후속 PR에서 /favicon.ico에 Cache-Control: no-store를 적용하고 운영 배포 후 Cloudflare Zone Cache API로 해당 URL만 선택적으로 purge하도록 배포 workflow를 보완.
- 미완료: PR 검사/병합, Cloudflare cache purge 성공, 캐시 우회 없이 https://utilwise.kr/favicon.ico 정상 이미지 응답 확인, 네이버 서치어드바이저 favicon 재진단.

## 2026-11-21 favicon 정적 파일 복구 (Preview 검증 완료, 운영 검증 대기)
- `app/favicon.ico/route.ts`가 Next.js 빌드 라우트에 포함되지 않고 운영에서 홈페이지로 연결되던 문제를 확인.
- `public/`에 정적 ICO, 16x16/32x32 PNG, 180x180 Apple Touch Icon 및 `manifest.json`을 추가하고 `app/layout.tsx` metadata를 실제 파일 경로와 일치시킴.
- 기존 route handler를 제거해 Next.js favicon 특수 파일 경로 충돌을 방지.
- Cloudflare Preview 빌드/배포 성공. Preview에서 `/favicon.ico`, `/favicon-16x16.png`, `/favicon-32x32.png`, `/apple-touch-icon.png`, `/manifest.json` 모두 정상 표시 확인.
- **남은 작업:** 운영 배포 후 동일 5개 URL의 상태·MIME 및 홈페이지 head 링크 확인, 네이버 서치어드바이저의 favicon 수집제한 재진단.

## 2026-11-21 방문자 통계 일별 집계 오류 수정 (진행 중)
- 운영 API `/api/analytics/visitors`를 직접 확인: `today: 63`, `total: 1,930`.
- 기존 GraphQL 조회는 `httpRequests1hGroups(limit: 1)`를 사용하면서 하루 전체 고유 방문자라고 처리해 실제로는 한 시간 그룹만 읽을 수 있는 결함 확인.
- Cloudflare 일별 롤업 `httpRequests1dGroups`의 `uniq.uniques`로 전환하고 UTC 달력일 기준임을 UI 안내에 명시.
- 2026-11-17 이후 R2에 저장된 잘못된 일별 스냅샷을 일별 롤업으로 한 번 재보정하도록 구현.
- 회귀 방지 스크립트 및 Build Check 단계 추가.
- **검증 대기:** PR Build Check, Cloudflare GraphQL 실응답, R2 일별 재보정, 운영 API TODAY/TOTAL 및 실제 화면 확인. 검증 전 운영 반영 완료로 처리하지 않음.

## 2026-11-19 홈페이지 카테고리 전체 보기 링크 제거
- 홈페이지의 `유용한 계산기`, `온라인 도구`, `문서·텍스트 도구` 섹션 제목 옆에 반복 표시되던 `전체 보기 →` 링크 3개 제거.
- 섹션 제목·설명·도구 카드, 개별 도구 경로 및 전용 허브 페이지는 유지.
- 목적: 모바일 화면에서 링크가 섹션 설명과 겹쳐 보이는 문제 해소.
- **검증 대기:** GitHub Actions Build Check 및 Preview/운영 화면에서 세 섹션 헤더 간격 확인.

## 2026-11-18 내부 링크 탐색 구조 개선 (PR 검증 대기)
- 홈페이지 각 도구 영역에 전용 디렉터리 페이지(`/online-tools`, `/text-tools`)로 이동하는 명시적 링크를 추가해 허브 페이지 발견 경로를 강화.
- 계산기 공통 레이아웃에 계산기·온라인 도구·문서/텍스트 도구 카테고리 링크를 추가해 개별 계산기에서 다른 주요 허브로 이동 가능한 크롤러 경로를 확보.
- 한·영 온라인 도구 및 문서/텍스트 허브 페이지 간 상호 링크와 홈/계산기 링크 추가.
- 기존 도구 URL, 계산 기능, 사이트맵, 색인 정책은 변경하지 않음.
- **검증 대기:** Build Check, 링크 HTML 출력 및 주요 허브/계산기 운영 응답 확인.

## 2026-11-18 MBTI 결과 페이지 robots/canonical 후속 보완 (PR 검증 대기)
- PR #58 배포 후 실제 운영 HTML을 재검사했으나 MBTI 결과 페이지에서 robots `index, follow` 및 canonical `utilwise.com`이 관찰됨. 코드 설정과 운영 HTML이 일치하지 않아 후속 조치.
- 결과 URL 전용 중첩 layout에 `noindex, follow` 및 Googlebot noindex를 명시해 부모 메타데이터와 분리.
- 한·영 결과 페이지 canonical을 `https://utilwise.kr/...` 절대 주소로 고정.
- 검사 스크립트에 결과 전용 layout 및 canonical 도메인 검증 추가.
- **검증 대기:** Build Check, Production Deploy, 배포 후 실제 raw HTML 재검사. 운영 HTML 확인 전 완료 처리하지 않음.

## 2026-11-18 크롤링 효율 개선 (PR 검증 대기)
- 사이트맵에 포함되어 있던 한국어·영어 MBTI 개인 결과 URL 32개를 제외하도록 수정. 테스트 랜딩 페이지(/mbti, /en/mbti)는 유지.
- 한국어·영어 MBTI 결과 페이지 메타데이터에 noindex, follow를 명시해 개인화 결과 페이지가 검색 색인 대상이 되지 않도록 함.
- 기존 계산기·온라인 도구·블로그 URL 및 robots.txt의 전체 크롤링 허용 정책은 변경하지 않음.
- sitemap 검사 스크립트에 MBTI 결과 URL 제외 및 한·영 noindex 설정 검증 추가.
- **검증 대기:** GitHub Actions Build Check, sitemap 결과 URL 수/중복, 결과 페이지 robots 메타, 운영 배포 후 공개 응답 확인.

## 2026-11-18 Google Search Console 색인 검사 및 요청 후속
- PR #56 병합 후 GitHub Actions Build Check 및 Production Deploy 모두 성공. 운영 Worker 배포와 D1 마이그레이션 완료.
- 운영 sitemap 123개 URL 및 중복 URL 정리 확인. robots.txt 크롤링 허용, 영어 /en canonical 및 index, follow 확인.
- 기존 sitemap을 삭제하지 않고 Search Console에서 재제출. 이전 보고서의 발견 URL은 125개였으며 재처리 후 새 집계값은 아직 미확인.
- /area, /loan, /brokerage, /severance 색인 요청 접수 확인. 홈 /는 이미 색인됨.
- /salary 실시간 검사: 페이지 사용 가능, 크롤링 허용, 가져오기 성공, 색인 허용, canonical https://utilwise.kr/salary. 기술적 차단 근거 없음. 색인 요청 최종 접수 확인 문구는 미확보.
- /dsr, /blog 실시간 검사 통과 및 미색인 확인. 색인 요청 버튼을 눌렀으나 최종 접수 확인 문구는 미확보.
- 색인 요청은 색인 보장이 아님. 다음 작업은 /salary, /dsr, /blog 요청 접수 상태 재확인 및 색인 모니터링. 현재 근거만으로 코드를 수정하지 않음.
## 2026-11-18 Google 검색 크롤링 기반 정리 (PR 검증 대기)
- Google Search Console 직접 확인: 색인 1개, 미색인 107개. 미색인 사유는 `발견됨 - 현재 색인이 생성되지 않음`; URL 검사에서 `/area`는 Google 미등록 상태로 확인됨.
- 운영 공개 페이지 직접 점검: `/`, `/area`, `/loan`, `/blog` 모두 서버 렌더링 본문과 검색용 제목/설명 확인. `/area`와 `/loan`은 fetch 결과상 각자 canonical이 존재하고 `index, follow` 지시가 확인됨. robots.txt는 전체 허용 및 sitemap 경로를 안내함.
- 사이트맵은 현재 123개 URL을 제공하고 있었으며, `textToolPages`에 `/text-to-speech`가 중복 선언되어 있어 제거. URL이 배열 중복으로 다시 추가되더라도 최종 sitemap은 URL별 1개 항목만 반환하도록 중복 제거 처리.
- 영어 메인 페이지에서 텍스트 음성 변환 카드가 중복 노출되는 코드도 발견해 1개로 정리.
- **중요:** `발견됨 - 현재 색인이 생성되지 않음`은 크롤링/색인 일정 및 페이지 선택 문제일 수 있으며, 이번에 확인한 robots/canonical/초기 HTML만으로 기술적 차단이 원인이라고 판단할 근거는 없음. 색인 생성이나 검색 노출을 보장하지 않음.
- **검증 대기:** GitHub Actions Build Check, sitemap URL 중복 여부, 운영 배포 후 Google URL 검사 및 핵심 URL 색인 요청 여부 판단.

## 2026-11-18 블로그 본문 도구 버튼 삽입 기능 개선 (검증 대기)
- 관리자 글쓰기에서 도구를 기본 자동 선택하지 않고, 검색어로 찾은 뒤 직접 선택하도록 변경
- 선택한 도구를 커서 위치에 삽입하며, 편집기에서도 버튼 형태의 토큰으로 표시
- 편집기 HTML ↔ Markdown 변환에서 도구 토큰을 보존해 저장/재편집 시 누락되지 않도록 수정
- 공개 본문은 기존 `[[tool:id]]` 렌더링을 재사용해 선택한 도구의 실제 페이지로 연결
- registry의 27개 도구 경로가 한/영 페이지 파일에 존재하는지 저장소 트리로 확인
- 기존 게시글 데이터, 도구 기능, 공개 버튼 렌더링 방식은 유지
- **미완료:** Build Check, 편집기 저장→재편집→공개 화면 버튼 링크 E2E 확인

## 2026-11-17 인기글 대표글 썸네일 정사각형 수정 (PR 검증 대기)
- 인기글 좌측 대표글 이미지 영역을 기존 16:9에서 1:1 정사각형으로 변경
- 이미지 표시를 `object-fit: cover`에서 `contain`으로 변경해 원본 썸네일의 상하·좌우가 잘리지 않도록 수정
- PC와 모바일 공통 적용, 대표글 지정 기능·이미지 원본·게시글 데이터는 변경하지 않음
- **검증 대기:** GitHub Actions 빌드, Preview/운영 화면에서 정사각형 비율과 이미지 전체 표시 확인

## 2026-11-17 블로그 인기글 대표 콘텐츠 레이아웃 개선 (작업 브랜치)
- 기존 관리자 대표글 설정(`is_featured`)을 인기글 영역의 대형 대표 콘텐츠로 연결
- 인기글은 좌측 대형 대표글 + 우측 조회수 기준 인기글 목록(최대 4개)으로 구성하고 대표글 중복 노출 방지
- 대표글 미설정 시 조회수 기준 첫 번째 인기글을 대형 영역에 대체 표시
- 기존 별도 대표글 섹션을 제거해 같은 콘텐츠가 반복 노출되는 문제 개선
- 한국어·영어 블로그 공통 적용, 전체글 최신순 3열 그리드는 유지
- 게시글/조회수/대표글 DB 데이터와 관리자 대표글 설정 기능은 변경하지 않음
- GitHub Actions 빌드 및 운영 배포 검증 대기

## 2026-11-17 문서·텍스트 도구 중복 항목 제거 (작업 브랜치)
- 한국어 `/text-tools`와 영어 `/en/text-tools` 목록에서 중복된 텍스트 음성 변환기 카드를 각각 1개 제거
- 두 페이지 하단 설명 영역에서도 중복된 텍스트 음성 변환 안내 문단 제거
- 실제 도구 페이지와 음성 변환 기능은 변경하지 않음
- 빌드 및 운영 배포 검증 대기

## 2026-11-17 대표글 지정 기능 전체 게시글 적용 완료 (PR #48 병합)
- 관리자에서 임시저장·발행·보관 상태와 관계없이 모든 게시글을 대표글로 지정 가능
- 서버는 같은 언어의 게시글 중 1개만 대표글로 유지
- 공개 블로그는 기존대로 발행 게시글만 노출하므로 임시저장/보관 글은 공개되지 않음
- PR #48 병합 커밋: e53a70a3157b3ac93de6de589cce6f6d5be40cf2
- Next.js production build 성공, Cloudflare Workers 빌드 성공, production Worker 빌드·마이그레이션·배포 workflow 성공
- **미완료:** 운영 관리자 화면에서 실제 버튼 클릭 및 대표글 표시 E2E 확인. 게시글 데이터는 이번 배포 과정에서 변경하지 않음

## 2026-11-17 대표글 지정 대상 전체 게시글로 확대 (작업 브랜치)
- 관리자에서 임시저장·발행·보관 상태와 관계없이 모든 게시글에 대표글 설정 버튼을 활성화
- 서버에서도 작성 상태 조건을 제거하고 같은 언어의 게시글 전체 중 1개를 대표글로 지정
- 공개 블로그 조회는 기존처럼 발행된 게시글만 대상으로 유지하므로 임시저장/보관 글은 지정되어도 공개 화면에는 노출되지 않음
- PR #47의 예외 구분 및 Worker 진단 로그는 유지
- 빌드/관리자 E2E 검증 및 운영 반영 대기

## 2026-11-17 블로그 대표글 오류 진단 개선 (PR 준비 중)
- 실제 운영 관리자 로그인 세션 확인: `/admin/blog/login`에서 관리자 대시보드로 리디렉션되며 로그아웃 메뉴 노출
- 운영 관리자 화면에서 게시글 3개 모두 한국어 발행 상태, 1개는 이미 대표글로 지정된 상태 확인. 관리자 목록 화면에는 게시글 ID가 노출되지 않아 실제 API 요청의 ID/language와 D1 레코드 일치 여부는 아직 미확정
- 기존 대표글 API는 `setFeaturedPost` 내부의 게시글 미발견과 D1 binding/SQL 등 모든 예외를 동일한 400 메시지로 반환하는 문제 확인
- `PublishedPostNotFoundError`를 분리하고, 해당 경우만 404로 반환. 그 외 서버 예외는 일반적인 500 응답으로 처리하고 Worker 로그에 게시글 ID/언어와 오류 객체를 기록하도록 수정
- **빌드 검증 완료:** GitHub Actions `Build Check` run #780 / `Next.js production build` 성공 (2026-11-17)
- **미완료:** 운영 환경에서 실패 원인 로그 확인, 정상 발행 게시글 대표글 지정 E2E 테스트
- **주의:** 이번 변경은 오류 원인을 숨기지 않도록 진단을 개선하는 단계이며, 실제 D1/요청 불일치 원인을 확인하기 전 근본 원인 해결 또는 운영 배포로 간주하지 않음

## 2026-11-17 Cloudflare 방문자 TOTAL 누적 방식 (PR #44 검증 대기)
- 작업 브랜치: `fix/cloudflare-visitor-analytics`
- 홈 헤더 TODAY/TOTAL은 Cloudflare Analytics만 사용하며 D1 방문자 데이터는 사용하지 않음
- 최초 TOTAL 기준값 1,260명(사용자 제공, 최근 30일 고유 방문자 1.26k)을 R2에 1회 저장
- 이후 한국시간 날짜별 TODAY 방문자 수를 R2에 저장하고 합산. 같은 날짜는 덮어쓰기 때문에 중복 호출로 이중 합산되지 않음
- 다른 날짜에 다시 방문한 사람은 해당 날짜 방문자로 다시 집계. TOTAL은 누적 방문일 합계이지 평생 고유 인원 수가 아님
- D1은 블로그 등 기존 기능을 위해 그대로 유지
- **미완료:** Cloudflare API 토큰/Zone ID 설정, Analytics 권한, GraphQL 집계값, R2 list/get/put 동작, 빌드/타입 검사, 운영 수치 비교 및 UI 확인
## 2026-11-16 블로그 글 텍스트 임시저장 연결 (PR #42)
- 작업 브랜치: `feature/blog-agent-github-relay`
- 대표 이미지 자동 전송은 제외하고 제목·요약·본문·SEO 제목/설명·카테고리·태그 텍스트만 기존 게시글 API로 전달
- GitHub Actions에서 요청 JSON을 검증하고 게시글 상태를 항상 `draft`로 강제
- 요청 브랜치 `blog-agent-request/**`의 `requests/post.json` 변경만 처리하며 운영 배포와 분리
- 자동 발행·수정·삭제는 수행하지 않음. 실행 결과는 GitHub Actions Step Summary에서 확인
- **미완료:** PR 병합 후 GitHub Actions Secret `BLOG_AGENT_API_TOKEN` 설정 여부 확인, 인증 및 실제 임시저장 E2E 테스트
- **제약:** 실행 결과를 ChatGPT 대화로 자동 회신하지 않음

## 2026-11-16 블로그 GitHub 자동 등록 릴레이 구현 (PR 검증 대기)
- 작업 브랜치: feature/blog-agent-github-relay
- 운영 배포와 분리된 GitHub Actions 워크플로 추가: blog-agent-request/** 브랜치의 requests/post.json 변경만 감지
- 기존 UTILWISE API를 호출해 대표 이미지(R2) 업로드 후 게시글(D1) 임시저장. 상태는 워크플로에서 draft로 강제
- main 브랜치에 요청 데이터를 쓰지 않으며 운영 배포 워크플로를 실행하지 않음
- 등록 결과는 GitHub Actions Step Summary에 표시
- 1회 사용자 설정 필요: GitHub 저장소 Actions Secret BLOG_AGENT_API_TOKEN에 Cloudflare Worker의 동일 토큰 등록
- **미완료:** PR 빌드/워크플로 정적 검토, GitHub Secret 설정, 인증 성공·이미지 업로드·게시글 임시저장 실동작 테스트, Actions 결과 회신 연결
- **제약:** 현재 ChatGPT 대화에서 생성된 이미지 바이너리를 GitHub로 직접 전달할 수 있는 경로는 아직 검증되지 않음. 이미지 첨부/전송 경로를 별도로 확인해야 함

## 2026-11-16 AI 블로그 이미지 업로드 API 추가 (빌드·보안·운영 검증 대기)
- `POST /api/agent/blog/images` 추가: `BLOG_AGENT_API_TOKEN` Bearer 인증으로 대표 이미지 업로드
- 기존 관리자 이미지 API와 동일하게 JPG/PNG/WebP/AVIF, 파일당 5MB 제한, 파일 시그니처 검사, 기존 R2 `BLOG_IMAGES` 버킷 재사용
- 업로드 결과는 게시글 API가 사용하는 `blog/<uuid>.<ext>` 키와 이미지 URL 반환
- 기존 `/api/admin/blog-images` 관리자 세션 인증은 변경하지 않음
- **미완료:** GitHub Actions 빌드/타입 검사, 미인증·잘못된 토큰 401, 유효 토큰 이미지 업로드 및 R2 확인, 게시글 저장·수정 테스트 필요

## 2026-11-15 AI 블로그 관리 API 구현 (빌드·보안·운영 검증 대기)
- 작업 브랜치: `feature/ai-blog-agent-api` (main 기준)
- 기존 관리자 세션 쿠키와 비밀번호 인증은 그대로 유지하고, 별도 `BLOG_AGENT_API_TOKEN` Cloudflare Worker Secret으로 인증하는 전용 API 추가
- `GET /api/agent/blog/posts`: 관리자 게시글 목록 조회
- `POST /api/agent/blog/posts`: 게시글 신규 생성 및 ID 기반 수정, 한국어/영어, 초안/발행/보관, 카테고리·태그·SEO 제목/설명 지원
- 삭제 기능은 의도적으로 제공하지 않으며 기존 D1/R2 데이터 구조와 저장 함수를 재사용
- Bearer 토큰 최소 32자, SHA-256 비교 및 상수 시간 비교, 입력 길이/형식 검증, no-store 응답 적용
- **미완료:** GitHub Actions 빌드/타입 검사, 미인증·잘못된 토큰 401, 유효 토큰 GET/POST, 기존 관리자 화면 회귀 테스트 필요
- **운영 연결 전제:** Cloudflare Worker `utilwise`에 별도 `BLOG_AGENT_API_TOKEN` Secret을 설정하고 배포해야 함. 토큰 값은 코드·GitHub·채팅에 기록하지 않음
- 현재 main에는 미반영이며 운영에서 사용할 수 있는 상태가 아님

## 2026-11-15 블로그 SEO 작성·발행 구조 개선 (작업 브랜치 검증 대기)
- 작업 브랜치: `seo/blog-publishing-foundation`
- 관리자 글쓰기 화면에서 SEO 제목 입력값이 저장 시 항상 null로 덮어써지던 문제 수정. SEO 제목/설명 글자 수, 검색 결과 미리보기, 핵심·연관 검색어 안내, 발행 전 체크리스트 추가
- 게시글 API에서 SEO 제목·설명 입력 길이 검증 추가
- 공개 게시글에 BlogPosting JSON-LD 추가: 제목, 설명, canonical URL, 발행일, 수정일, UTILWISE 작성자/발행자, 언어, 대표 이미지, 카테고리 및 태그
- 대표 이미지 ALT를 게시글 제목으로 지정. 본문 이미지 ALT 작성 상태를 관리자 체크리스트에 안내
- 한국어 `/blog/rss.xml`, 영어 `/en/blog/rss.xml` RSS 2.0 피드 추가. 발행된 글만 최대 30개 제공
- 사이트맵 게시글 lastModified를 실제 수정일(updated_at) 기준으로 변경
- 기존 게시글/DB 데이터와 계산기 기능은 변경하지 않음
- **검증 대기:** GitHub Actions 빌드, RSS XML 유효성 및 한·영 피드, BlogPosting JSON-LD, 기존 SEO 제목 저장/수정, 사이트맵 수정일 확인 후 main 병합 및 운영 배포

## 2026-11-15 인기 이미지 도구 2단계 SEO 개선 (PR 검증 대기)
- 작업 브랜치: `growth/image-tools-seo-phase-2`
- 이미지 변환기 한국어·영어 페이지의 검색 제목/설명, HEIC·HEIF 입력 및 JPG·PNG·WebP 출력 범위, 사용 방법, 파일 제한과 브라우저 내 처리 안내 보강
- 이미지 OCR 한국어·영어 페이지의 검색 제목/설명, 지원 언어·15MB 제한·처리 방식·인식 한계 및 결과 활용 안내 보강
- 두 도구 모두 화면에 표시되는 FAQ와 동일한 내용의 FAQPage JSON-LD 추가
- 이미지 변환기↔OCR 및 관련 이미지 도구 간 내부 링크 연결
- 계산·변환·OCR 엔진 동작은 변경하지 않음
- **검증 대기:** GitHub Actions 빌드, 한·영 Preview/운영 화면, JSON-LD, 내부 링크 및 모바일 레이아웃 확인. 실제 HEIC 변환과 OCR 샘플 인식은 별도 브라우저 기능 QA 유지

## 2026-11-15 인기 도구 1단계 개선 (PR 검증 대기)
- 작업 브랜치: `growth/priority-tools-seo-ux`
- 최근 24시간 Cloudflare Visitors Analytics 관찰에서 배경 제거 페이지 조회 30회(한국어 16 + 영어 14), 텍스트 음성 변환 15회 확인. 페이지 조회수이며 실제 기능 실행 횟수는 아님.
- 배경 제거기 한·영 페이지의 검색 의도 중심 title/description/H1/안내 콘텐츠/지원 범위/FAQ 보강, FAQPage JSON-LD 추가
- 배경 제거 후 이미지 압축·크기 조절·형식 변환으로 이어지는 내부 링크 보강
- TTS 한·영 페이지의 검색 의도 중심 메타데이터/사용법/지원 언어/모델 다운로드 안내/FAQ 보강, FAQPage JSON-LD 추가
- TTS에서 글자 수 세기 및 발표 시간 계산기로 이어지는 내부 링크 추가
- 기존 AI 모델, 브라우저 내 처리, 입력 제한 및 기능 동작은 변경하지 않음
- **검증 대기:** GitHub Actions 빌드, Preview/운영 화면에서 한·영 콘텐츠와 구조화 데이터 확인, 실제 AI 이미지 처리 및 음성 생성은 별도 QA 유지

## 2026-11-15 이미지 텍스트 추출 OCR 인식률 개선 (빌드 및 실제 샘플 검증 대기)
- 작업 브랜치: `improve/ocr-recognition-quality`
- 기존 Tesseract.js 6.0.1 기본 인식 흐름에 이미지 전처리 추가: 작은 이미지 확대, 회색조 변환, 명암 보정
- 문서형 레이아웃(PSM 6)과 흩어진 텍스트 레이아웃(PSM 11)을 각각 인식하고 엔진 신뢰도를 기준으로 결과 선택
- 인식 엔진 로딩/처리 진행률 표시 및 이미지 미리보기 변경 시 Worker가 불필요하게 종료되던 effect 정리
- 한국어·영어 설명과 사용 팁을 실제 처리 방식에 맞게 갱신
- 브라우저 내 OCR 및 이미지 비업로드 원칙 유지
- **검증 대기:** GitHub Actions 빌드, 실제 한국어·영어 샘플 이미지 인식 결과 비교, 모바일 메모리/처리 시간, 복사 및 TXT 다운로드
- 샘플 이미지 검증 전 인식률이 충분히 개선됐다고 단정하지 않으며 운영 배포 전 QA 수행

## 2026-11-15 AI 이미지 배경 제거 수정 운영 배포
- PR #30 병합 완료: `6f79fc829db0e8563ff0c96c1649f8867bd2369b`
- GitHub Actions Production Deploy run #69 (`43666850072`) 성공
- Transformers.js 이미지 입력을 `RawImage.fromBlob()` 방식으로 변경하고 WebGPU fp16 / WASM fp32 경로 유지
- Canvas `destination-in` 합성 및 최대 이미지 치수 제한으로 메모리 사용 개선
- **남은 검증:** 실제 브라우저 이미지 추론과 투명 PNG 결과는 별도 실파일 테스트가 필요하며, 배포 성공만으로 AI 추론 완료로 간주하지 않음

## 2026-11-15 메인 페이지 통합 방문자 통계 (PR #29, 검증 대기)
- 작업 브랜치: `feature/homepage-visitor-counter`
- 한국어 `/` 및 영어 `/en` 메인 헤더 우측에 작은 `TODAY` / `TOTAL` 카운터 추가
- 기존 블로그 D1 방문자 집계(`blog_site_visitors`, `blog_site_visits`)를 재사용해 기존 누적 통계를 초기화하지 않음
- 루트 레이아웃에서 공통 방문자 추적을 실행해 홈페이지·블로그·계산기·온라인 도구 등 전체 페이지 방문을 언어 구분 없이 합산
- 기존 익명 쿠키 토큰의 SHA-256 해시만 저장하며 IP 원문은 수집하지 않음. TODAY는 한국 시간 기준 하루 1회, TOTAL은 누적 고유 방문자 수
- `/api/blog/visit`에 통계 조회 GET 추가. 기존 POST 방문 기록 방식과 D1 테이블 유지. 전역 추적 완료 이벤트 이후 화면에서 통계를 다시 조회해 초기 요청 중복 집계를 방지
- 빌드, 모바일 헤더, 운영 배포 및 실제 숫자 반영 검증 대기

## 2026-11-15 텍스트 음성 변환기 목소리 미리 듣기 및 로딩 진행 표시 개선 (운영 배포 및 검증 완료)
- PR #28 병합 완료: `98d44e73ee9a861678a708b1fae7899209053fee`; 운영 사이트 `https://utilwise.kr/text-to-speech` 반영 확인
- 음성 엔진 불러오기 버튼 바로 아래에 단계별 상태와 모델 다운로드 진행률 표시 추가
- 목소리 선택 시 자동으로 음성 파일을 생성하지 않으며, 별도 '선택한 목소리 미리 듣기' 버튼을 눌렀을 때 입력 문장의 앞부분(최대 180자)으로 짧은 미리 듣기를 생성·재생
- 미리 듣기는 브라우저 임시 오디오로만 재생하고 다운로드 링크를 제공하지 않음. 실제 전체 음성 생성과 WAV 다운로드는 사용자가 생성 버튼을 눌렀을 때만 실행
- 한국어·영어 UI 공통 컴포넌트에 적용. 기존 Supertonic 모델, 브라우저 내 처리 및 WAV 출력 구조 유지
- 변경 파일: `components/TextToSpeechTool.tsx`, `app/globals.css`, 프로젝트 기록 문서
- **빌드 검증 완료:** GitHub Actions `Build Check` / `Next.js production build` 성공 (run #43615375503)
- **운영 브라우저 검증 완료:** 음성 엔진 로딩 진행 표시가 버튼 아래 나타나고 엔진 준비 완료까지 확인. 선택한 목소리 미리 듣기 버튼으로 F1 미리 듣기 플레이어가 표시되며, 이 단계에서는 WAV 다운로드/생성 파일이 만들어지지 않는 것 확인
- PR #28 병합 및 운영 배포 반영 완료. 전체 음성 생성/WAV 다운로드와 10개 음성·다국어·모바일 조합 테스트는 별도 추가 QA 항목

## 2026-11-15 텍스트 음성 변환기 로딩 오류 (미해결)
- PR #27 병합 완료: `33bc84b3881ed710f34914e47921183abfedcd41`; GitHub Actions Next.js production build 성공
- `components/TextToSpeechTool.tsx`: ONNX Runtime WebAssembly 파일 경로 명시, WASM 스레드 1개로 제한, Supertonic helper revision 고정, 초기화 예외 상세 노출 추가
- 운영 브라우저에서 `https://utilwise.kr/text-to-speech` 접속은 정상이나 엔진 로딩이 여전히 실패. 진행 상태가 `Duration Predictor`에서 멈춘 후 오류 표시
- 실제 음성 생성, 재생, WAV 다운로드는 아직 검증 불가. TTS를 정상 완료로 처리하지 말 것
- 다음 작업: 운영 Worker 배포가 PR #27 커밋을 포함하는지 배포 실행 내역 확인. 이어서 Hugging Face 모델 파일별 요청 실패/HTTP 상태와 브라우저 콘솔 오류 확인. 필요하면 Supertonic 모델 URL·로더의 파일명/경로 규약 재검증

## 2026-11-15 이미지 텍스트 추출 OCR 도구 추가 (Preview 검증 대기)
- 작업 브랜치: `feature/image-to-text-ocr` (main 기준)
- 한국어 `/image-to-text`, 영어 `/en/image-to-text` 독립 페이지 및 공통 컴포넌트 `components/ImageToTextOCR.tsx` 추가
- Tesseract.js 6.0.1을 브라우저에서 동적 로드해 한국어+영어, 한국어, 영어 OCR 지원. 이미지 파일은 서버로 업로드하지 않음
- 이미지 선택/드래그앤드롭, 파일당 15MB 제한, 결과 텍스트 편집, 클립보드 복사, TXT 다운로드 제공
- 한국어·영어 홈의 문서·텍스트 도구 카드, 카테고리 목록, sitemap, 개인정보처리방침, SEO 메타데이터 및 FAQ 반영
- OCR 엔진과 언어 데이터는 첫 사용 시 jsDelivr CDN에서 다운로드되므로 인터넷 연결 필요. 손글씨·저해상도·복잡한 배경은 인식 오류 가능
- **검증 대기:** GitHub Actions 빌드, 실제 한국어/영어 샘플 이미지 인식, 혼합 언어, 모바일 파일 선택/드래그, 복사·TXT 다운로드, CDN 및 Cloudflare 운영 호환성
- PR 및 운영 배포 전. 검증 완료 전 공개 기능 완료로 간주하지 않음

## 2026-11-14 메인 페이지 온라인 도구 목록 누락 수정
- 메인 홈페이지(`/`) 온라인 도구 배열에서 이미지 파일 변환기(`/image-converter`)와 AI 이미지 배경 제거(`/background-remover`)가 누락된 것을 확인
- 한국어 메인 페이지에 두 도구 카드 추가. 영어 메인 페이지에도 Image Format Converter와 AI Background Remover를 동일하게 추가
- `/online-tools` 별도 목록은 기존대로 유지하며 중복 페이지나 새 기능은 만들지 않음
- 메인 페이지 검색 필터에도 배열 기반으로 자동 포함
- 운영 배포 및 실제 메인 페이지 노출 확인은 배포 후 진행

## 2026-11-14 이미지 파일 변환기 HEIC/HEIF 지원 추가
- 기존 이미지 변환기에 HEIC·HEIF 파일 입력 지원 및 JPG/PNG/WebP 출력 연결
- heic2any 0.0.4 브라우저용 번들을 필요 시 jsDelivr에서 지연 로드하고, 변환된 PNG를 기존 Canvas 출력 파이프라인으로 전달
- HEIC/HEIF 파일도 다중 선택, 파일당 20MB 제한, 각 변 12,000px 제한을 적용
- HEIC/HEIF 변환 시 EXIF 메타데이터가 보존되지 않을 수 있음을 화면과 개인정보처리방침에 안내
- 실제 iPhone 원본 샘플, 모바일 Safari, 회전 방향 및 변환 파일 다운로드 테스트는 검증 대기

## 2026-11-14 이미지 파일 변환기 개발
- 작업 브랜치: `feature/image-format-converter` (main 기준)
- 한국어 `/image-converter`, 영어 `/en/image-converter` 독립 페이지 추가
- JPG, PNG, WebP 상호 변환, 다중 파일 일괄 처리, JPG/WebP 품질 설정, 결과 미리보기 및 개별 다운로드
- 브라우저 Canvas에서 처리하며 파일을 UTILWISE 서버로 업로드하지 않음
- 파일당 20MB, 가로·세로 각각 12,000px 제한. JPG 출력 시 투명 영역은 흰색 배경으로 변환
- 온라인 도구 한·영 목록, sitemap, 개인정보처리방침, SEO 키워드 맵 및 개발 기록 반영
- **검증 대기:** GitHub Actions 빌드, 실제 브라우저 이미지 형식별 변환·투명도·일괄 다운로드·모바일 레이아웃 테스트. 운영 배포 전

## 2026-11-14 배경 제거 ESM 의존성 번들링 보완
- 브라우저 전용 `transformers.web.js` 직접 import 파일을 검사한 결과 `onnxruntime-common`, `onnxruntime-web` bare imports가 남아 브라우저에서 모듈 해석이 실패할 수 있음을 확인
- jsDelivr `+esm` 엔드포인트로 변경해 의존성 import를 브라우저가 해석 가능한 CDN 경로로 재작성하도록 보완
- 운영 자동화 테스트에서는 로컬 파일 선택창이 자동화 환경에서 열리지 않아 실제 모델 추론 테스트는 미완료
- 변경 파일: `components/BackgroundRemover.tsx`
- GitHub main 반영 완료. 빌드 및 운영 배포 확인 대기

## 2026-11-14 AI 배경 제거 모듈 로딩 경로 수정
- 운영 페이지는 정상 렌더링되지만 자동화 환경에서 파일 선택을 제공하지 못해 실제 추론 검증은 미완료였음
- Transformers.js 3.8.1 패키지 기본 CDN 경로가 package.json의 jsdelivr 엔트리(`dist/transformers.min.js`)로 해석되는 점 확인
- 브라우저 ESM import와 일치하도록 `dist/transformers.web.js`를 직접 지정하고 원격 모델 로딩을 명시적으로 허용
- 변경 파일: `components/BackgroundRemover.tsx`
- GitHub main 반영 완료. 빌드 및 Cloudflare 운영 배포 확인 대기; 브라우저 실파일 추론 테스트는 별도 확인 필요

## 2026-11-14 블로그 본문 이미지 선택·크기 조절 오류 수정
- 이미지 첫 포인터 입력 시 선택 상태를 즉시 지정하도록 변경해 선택 후에만 리사이즈가 동작하던 이벤트 순서 문제 수정
- 선택 이미지를 파란 테두리로 표시하고, 선택 이미지의 실제 너비·정렬 값을 도구에 반영
- 이미지 우측 하단 핸들 드래그 시 포인터 이동량으로 너비를 변경하고 pointerup/pointercancel 모두 정리
- 편집기 이미지 포인터 이벤트 및 모바일 터치 동작 보완
- 자르기 기능은 선택 이미지 기준 기존 Canvas → WebP 업로드 흐름 유지
- 변경 파일: `components/AdminBlogManager.tsx`, `app/globals.css`
- GitHub main 반영 완료. GitHub Actions 빌드 및 Cloudflare 운영 배포 확인 대기

## 2026-11-14 블로그 메인 히어로 중앙 정렬 디자인 적용
- 블로그 메인 상단을 중앙 정렬형 에디토리얼 구성으로 변경: 작은 UTILWISE, 큰 세리프 BLOG, 짧은 설명, 버튼 2개
- 기존 오른쪽 장식 그래픽은 히어로에서 숨기고 방문자 통계는 우측 상단에 유지
- 콘텐츠 둘러보기는 글 목록으로, 유용한 도구 살펴보기는 언어별 메인 도구 페이지(`/` 또는 `/en`)로 연결
- 한국어·영어 공통 `BlogFeed` 및 반응형 스타일에 적용
- 변경 파일: `components/BlogFeed.tsx`, `app/globals.css`
- GitHub main 반영 완료. 빌드 및 Cloudflare 운영 배포 확인 대기

## 2026-11-14 AI 이미지 배경 제거 Cloudflare 빌드 검증 통과 (브라우저 기능 검증 대기)
- Cloudflare Build #49 및 후속 Build에서 `onnxruntime-node`의 네이티브 `.node` 파일 6개를 esbuild가 처리하지 못하는 오류 확인
- `serverExternalPackages` 설정만으로는 오류가 해결되지 않아 해당 설정을 되돌림
- Transformers.js NPM 의존성을 제거하고, 브라우저에서만 공식 jsDelivr CDN의 Transformers.js 3.8.1 ESM 빌드를 동적 import하도록 변경
- 모델 실행은 계속 브라우저에서 수행하며 이미지 원본을 UTILWISE 서버로 전송하지 않음. CDN/WASM 및 모델 파일 다운로드를 위해 사용자 브라우저의 외부 네트워크 연결은 필요
- 관련 변경: `components/BackgroundRemover.tsx`, `package.json`, `next.config.ts`
- 최신 커밋 `5a8dfa3bd842f4e499723a5255ccf58f1c0995d4`에서 GitHub Actions Next.js production build 성공 (run `43539683161`), Cloudflare Workers preview build 성공 확인
- 아직 브라우저에서 CDN 모듈 로드, 모델 다운로드/추론, 투명 PNG 알파 채널 및 모바일/PC UI를 검증하지 않음
- PR #21은 draft/open 유지. main 병합 및 운영 배포 없음

## 2026-11-14 AI 이미지 배경 제거 도구 개발 (Preview 검증 전)
- 작업 브랜치: feature/background-remover (main 기준으로 생성, 운영 코드 변경 없음)
- 한국어 /background-remover, 영어 /en/background-remover 독립 페이지 및 온라인 도구 목록 연결
- 브라우저 내 AI 처리: Transformers.js + onnx-community/BEN2-ONNX (모델 저장소 표기 MIT License). 이미지 파일은 서버로 업로드하지 않고 투명 PNG 결과를 브라우저에서 생성
- 이미지 선택/드래그앤드롭, JPG/PNG/WebP, 파일당 20MB 제한, 8,000px 최대 치수 검사, 결과 미리보기, 배경색 미리보기, PNG 다운로드
- SEO metadata, canonical/hreflang, sitemap, 한국어·영어 개인정보처리방침, 온라인 도구 목록 및 SEO 키워드 맵 반영
- 모델 파일은 첫 사용 시 외부 저장소에서 다운로드되므로 초기 로딩이 길 수 있음. 이후 브라우저 캐시 사용
- 검증 대기: 의존성 설치 및 GitHub Actions 빌드, 실제 모델 다운로드/실행, 투명 PNG 알파 채널, 한·영 페이지, 모바일 PC 레이아웃 및 브라우저 호환성
- 주의: 기능은 작업 브랜치에만 있으며 PR/운영 병합/Cloudflare 배포 전. 검증 전 사용자 공개 완료로 간주하지 않음

## 2026-11-14 PR #20 블로그 이미지 편집 기능 운영 배포 확인
- PR #20 `Improve blog image editing and centered writing layout` 병합 완료: `a896db5d7326d816547bc718f7f70714d0172f6b` (main 최신 커밋)
- Cloudflare Workers 운영 빌드 및 배포 체크 성공 확인
- GitHub Actions `Build, migrate and deploy production Worker`: OpenNext 빌드, 운영 D1 migration, Cloudflare Worker 배포 단계 모두 성공
- GitHub Actions `Next.js production build` 및 `Workers Builds: utilwise` 성공
- 운영 `https://utilwise.kr` 응답 확인. 홈 페이지와 Naver verification 메타태그 정상 노출
- PR #20 변경 파일: `components/AdminBlogManager.tsx`, `app/globals.css`, `wrangler.jsonc`, `wrangler.preview.jsonc`, 프로젝트 기록
- 반영 기능: 본문 이미지 선택·드래그 너비 조절·이미지 자르기(WebP 교체), 편집기 및 공개 게시글 본문 가운데 정렬
- 이미지 위치 이동 기능은 추가하지 않음
- **남은 확인:** 관리자 인증이 가능한 브라우저 세션으로 실제 이미지 선택/크기 조절/자르기/저장과 기존 게시글 호환을 직접 검수할 것. 공개 홈 응답 및 배포 파이프라인 성공은 확인했으나 관리자 편집 동작까지 실사용 검수 완료로 간주하지 않음

## 2026-11-13 운영 배포 완료 및 관리자 비밀번호 설정 대기
- 운영 통합 PR #17 병합 완료. 운영 커밋: `acef42c0c75e3dfaba35228f95fefba757ac445d`
- 포함: 블로그 관리자/편집기 개선, 태그·대표글·방문자 통계, 본문 이미지 삽입 개선, 한국어·영어 블로그 및 홈 내비게이션/SEO 업데이트
- 운영용 `wrangler.jsonc`에 D1 `BLOG_DB` 및 R2 `BLOG_IMAGES` 연결 구성
- GitHub Actions `Production Deploy`에서 OpenNext 빌드, 원격 D1 migrations, Cloudflare Worker 배포 모두 성공 확인
- 실제 URL 확인: `/`, `/blog`, `/en/blog`, `/admin/blog/login` 응답 정상. 한/영 블로그 페이지는 아직 발행 게시글이 없어 빈 상태
- **미완료/차단:** 운영 Worker에서 `ADMIN_PASSWORD` Secret이 전달되지 않아 관리자 로그인 화면에 설정 오류가 표시됨. Cloudflare Dashboard에서 운영 Worker `utilwise`에 `ADMIN_PASSWORD` Secret을 설정한 뒤 로그인 확인 필요. 비밀번호를 채팅이나 저장소에 입력하지 말 것
- 관리자 로그인 및 실제 게시글 저장/이미지 업로드/대표글 지정은 아직 미검증. 비밀번호 설정 후 확인 예정


## 2026-11-12 블로그 카드 및 관리자 입력 개선
- 블로그 카드 하단의 '글 읽기 / Read article' 문구 제거
- 태그 입력을 별도 문자열 상태로 관리해 쉼표 입력 중 React 렌더링으로 구분자가 사라지는 문제 수정
- 저장 시 쉼표 기준으로 태그를 분리·정리하고 최대 12개 제한 유지
- 제목의 한글 발음 로마자 자동 변환 제거. 주소(slug)는 영문 소문자·숫자·하이픈으로 직접 입력하도록 변경
- Preview 빌드 및 실제 관리자 저장 테스트 대기. 운영 반영 없음

## 2026-11-12 블로그 관리자 소개 입력 제거 및 본문 이미지 삽입 개선
- 관리자 게시글 작성 화면에서 '짧은 소개' 입력란 제거. 소개 문구는 기존 자동 생성/기존 저장값 처리 흐름을 유지
- 본문 이미지 업로드 전에 커서 위치에 삽입 지점을 고정해 파일 선택 창/비동기 업로드 중에도 위치가 바뀌지 않도록 개선
- 이미지 드롭 시 마우스 포인터 아래 본문 위치를 기준으로 삽입하고, 업로드 완료 후 해당 지점을 실제 이미지로 교체
- 업로드 중 저장을 막아 이미지가 빠진 상태로 게시글이 저장되는 상황 방지
- Preview 배포 및 관리자 실제 이미지 업로드/저장/재편집 테스트 대기. 운영 반영 없음


## 2026-11-11 관리자 인증 단일 비밀번호 구조 변경 (검증 진행 중)
- 별도 `ADMIN_SESSION_SECRET` 설정을 제거하고 Cloudflare Worker Secret `ADMIN_PASSWORD` 하나만 사용하도록 인증 모듈 단순화
- 세션 서명 키는 관리자 비밀번호에서 파생하며 8시간 만료 HttpOnly/SameSite=Strict 쿠키 유지
- OpenNext Cloudflare context를 `getCloudflareContext({ async: true })`로 요청 시점에 조회하도록 변경
- 비밀값은 화면/로그에 노출하지 않고 boolean 진단 정보만 제공
- 작업 브랜치: `fix/admin-single-password-auth`
- **검증 대기:** GitHub Actions 빌드, Preview 로그인 성공/실패, 관리자 페이지 접근 제어, 로그아웃 및 세션 만료 확인
- **운영 반영:** 미실시
## 2026-11-11 블로그 에디토리얼 디자인 1차 수정
- 블로그 메인에서 주제/카테고리 탐색 메뉴와 영역 제거. 인기글·최신글 중심 구성으로 변경
- 인기글 1위를 메인 히어로의 대표 스토리로 연결하고 등록된 대표 이미지가 있으면 사진 중심으로 표시, 이미지가 없을 때는 절제된 브랜드 그래픽으로 대체
- 따뜻한 아이보리 배경, Georgia 계열 에디토리얼 제목 글꼴, 차분한 자연색 포인트, 카드/본문 여백과 이미지 비율 조정
- 한국어·영어 공통 컴포넌트 및 반응형 CSS에 적용
- 변경 파일: `components/BlogFeed.tsx`, `app/globals.css`, `PROJECT_STATUS.md`, `CHANGELOG.md`
- 작업 브랜치: `preview/blog-system`. GitHub 반영 완료. Preview 자동 배포 및 실제 화면 갱신은 확인 대기, 운영 병합/배포 없음

## 2026-11-11 블로그 에디토리얼 디자인 개선 진행
- 블로그 메인에서 주제 탐색/주제 메뉴 영역 제거. 인기글과 최신글 중심 구조로 정리
- 메인 히어로 오른쪽에 실제 인기 게시글을 연결하고 대표 이미지가 있으면 이미지로 노출하도록 변경
- 다음 단계: 에디토리얼 타이포그래피/아이보리 톤/카드 및 상세 읽기 화면을 한국어·영어 공통으로 다듬고 Preview 검증
- 작업 브랜치 `preview/blog-system`; 운영 반영 없음

## 2026-11-11 관리자 로그인 설정 진단 보강
- 관리자 로그인 경고 화면에서 비밀값을 노출하지 않고 두 Secret의 전달 여부와 최소 길이 조건만 구분해 안내하도록 보강
- ADMIN_PASSWORD 최소 12자, ADMIN_SESSION_SECRET 최소 32자 조건은 유지
- 작업 브랜치 `preview/blog-system`; Preview 재배포 후 실제 로그인 및 CMS 기능 검증 예정. 운영 Worker 변경 없음



## 2026-11-10 블로그 관리자 인증 1차 구현
- `/admin/blog/login` 로그인 화면과 `/admin/blog` 보호된 관리자 진입 화면 추가
- `/api/admin/login`, `/api/admin/logout` 로그인/로그아웃 API 추가
- 비밀번호 및 HMAC 세션 서명키는 Cloudflare Worker secret(`ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`)에서 읽고 저장소에는 포함하지 않음
- 8시간 만료, HttpOnly, SameSite=Strict 세션 쿠키와 HMAC-SHA256 서명 검증 적용
- 관리자 화면은 인증 전 접근 시 로그인 페이지로 이동하며 검색엔진 noindex 처리
- 아직 비밀값 등록, Cloudflare 배포, 실제 브라우저 로그인 테스트, 로그인 시도 제한 정책 확인 전. 빌드/CI 검증 대기
- 현재 관리자 화면은 인증 연결 확인용 placeholder이며 게시글 CRUD는 미구현

## 2026-11-10 블로그 서버 데이터 접근 계층 1차 구현
- OpenNext `getCloudflareContext()`를 사용하는 서버 전용 D1 접근 모듈 `lib/blog/db.ts` 추가
- `lib/blog/posts.ts`에 언어별 최신 게시글 목록, 조회수 기준 인기글, 발행 게시글 상세 조회 함수 추가
- 조회수는 서버가 생성·해시한 방문자 식별값을 받는 UPSERT 방식으로 24시간 중복 집계를 DB에서 원자적으로 처리하도록 구현
- `next.config.ts`에 `initOpenNextCloudflareForDev()`를 추가해 로컬 개발에서도 OpenNext Cloudflare 바인딩을 사용할 수 있도록 설정
- 아직 관리자 인증/API/UI, 방문자 쿠키 발급, 공개 블로그 화면, R2 업로드는 미구현
- GitHub Actions 빌드 결과 및 실제 Cloudflare Preview 실행 검증 대기. 운영 Worker 배포 및 main 병합 없음

## 2026-11-10 블로그 D1 기반 구조 준비
- Cloudflare D1 `utilwise-blog` 생성 확인: database ID `607946e3-d4cd-4cce-b7e9-eaf515244cb4`
- 작업 브랜치 `feature/blog-d1-foundation` 생성 (main 기준, 운영 코드와 분리)
- `wrangler.jsonc`에 서버 전용 D1 binding `BLOG_DB`와 migrations 경로 추가
- 초기 migration `migrations/0001_blog_initial.sql` 설계: 카테고리, 언어별 게시글/번역 연결, 발행 상태, 조회수 및 24시간 중복 집계 테이블/트리거
- 익명 방문자는 서버 생성 토큰의 해시만 저장하도록 설계하고 IP 원문 저장은 제외
- 블로그 요구사항을 `BLOG_SPEC.md`로 정리. 전체 통합 피드/인기글/최신순, 카테고리는 글의 태그만 표시
- **완료:** Cloudflare D1 Console에서 초기 SQL migration 실행 및 원격 확인. `blog_categories`, `blog_posts`, `blog_view_dedup` 3개 테이블, 2개 조회수 트리거, 4개 인덱스 생성 확인. Cloudflare 내부 테이블 `_cf_KV`는 기존 항목
- **주의:** Console에서 SQL을 직접 실행했으므로 Wrangler migration ledger 등록 여부는 미확인. 이후 `wrangler d1 migrations apply utilwise-blog --remote` 실행 전 기존 객체와 migration ledger를 확인해야 함. SQL은 `IF NOT EXISTS`로 재실행 안전성 확보
- **미완료:** Worker 타입 생성, 서버 데이터 접근 계층, 관리자 인증 및 UI, R2, 공개 블로그 화면
- **검증 상태:** 원격 D1 객체 생성 및 sqlite_master 확인 완료. GitHub Actions 빌드/Cloudflare Worker 배포는 미완료
- **배포 상태:** PR #10 초안 작성. main 병합 및 운영 배포 없음

## 2026-11-10 영어 홈페이지 SEO 안내 콘텐츠 위치 조정
- 영어 홈페이지 하단에 길게 노출되던 SEO 안내 문단을 홈페이지에서 제거하고 `/en/about` 서비스 소개 페이지로 이동
- 검색 의도에 필요한 계산기·QR·이미지·PDF·텍스트 도구 관련 설명과 내부 링크는 소개 페이지에 유지
- 한국어 홈페이지는 변경하지 않음. 사용자 화면에서 영어 홈 하단의 긴 회색 소개 블록이 사라지도록 구성
- 변경 파일: `app/en/page.tsx`, `app/en/about/page.tsx`, `PROJECT_STATUS.md`, `CHANGELOG.md`, `DEVELOPMENT.md`
- 작업 브랜치: `fix/english-home-seo-content-placement`
- **검증 대기:** GitHub Actions 빌드, `/en` 및 `/en/about` 데스크톱·모바일 표시, 내부 링크 확인
- **배포 상태:** PR 및 운영 배포 전. 운영 사이트 반영 완료로 간주하지 않음



## 2026-11-09 모바일 전체 화면 밀도 최적화 (작업 브랜치)
- 기존 Next.js/공통 CSS 구조를 유지하고 `app/globals.css`에 모바일 전용 밀도 조정 규칙을 추가
- 모바일 홈의 계산기·온라인 도구·문서 도구·테스트 카드를 2열로 배치하고 카드 여백/아이콘/설명 줄 수를 축소
- 홈 히어로·검색·섹션 간격과 계산기 입력 패널, 결과 영역, SEO 안내/FAQ 주변 여백을 모바일에서 간결하게 조정
- 360px 이하 화면의 가로 넘침과 작은 글자 크기를 추가 보정
- PC 스타일은 변경하지 않으며 계산 기능, URL, 검색 메타데이터, 페이지 콘텐츠는 유지
- 변경 파일: `app/globals.css`, `PROJECT_STATUS.md`, `CHANGELOG.md`, `DEVELOPMENT.md`
- 작업 브랜치: `feature/mobile-responsive-density`
- **검증 대기:** GitHub Actions 빌드, 360px/390px/430px 모바일 레이아웃, 한국어·영어 주요 도구 화면, PC 회귀 확인
- **배포 상태:** main 병합 및 Cloudflare 운영 배포 전. 운영 반영 완료로 간주하지 않음

## 2026-11-09 PDF 도구를 온라인 도구 카테고리로 통합
- 한국어·영어 홈페이지에서 별도 PDF 도구 섹션과 상단/모바일 PDF 메뉴를 제거하고 PDF 도구 5종을 온라인 도구 목록으로 이동
- 온라인 도구 랜딩 페이지에서도 PDF 도구를 같은 카테고리 안의 별도 소제목으로 묶어 표시
- PDF 도구의 기존 독립 URL, 기능, SEO 페이지 및 사이트맵 경로는 유지
- 변경 파일: app/page.tsx, app/en/page.tsx, app/online-tools/page.tsx, app/en/online-tools/page.tsx
- GitHub 반영 완료. CI 빌드, 한국어·영어 PC/모바일 화면 및 Cloudflare 운영 반영은 확인 대기

## 2026-11-08 QR 코드 생성기 및 온라인 도구 카테고리 추가 (작업 브랜치)
- 한국어·영어 신규 카테고리 랜딩: `/online-tools`, `/en/online-tools`
- QR 코드 생성기: `/qr-code-generator`, `/en/qr-code-generator`
- URL, 일반 텍스트, Wi-Fi(WPA/WPA2·암호 없음), 이메일(mailto), 전화번호(tel) 유형 지원
- QR 코드 크기 선택 및 PNG 다운로드 지원, 한글 입력은 UTF-8 QR 데이터로 인코딩
- qrcode 라이브러리로 브라우저 내 생성. 입력 데이터는 UTILWISE 서버로 전송하지 않음
- 한국어·영어 홈 카테고리, PC/모바일 내비게이션, sitemap, 페이지별 title/description/canonical/hreflang/Open Graph 반영
- 신규 파일: `components/QRCodeGenerator.tsx`, `app/qr-code-generator/page.tsx`, `app/en/qr-code-generator/page.tsx`, `app/online-tools/page.tsx`, `app/en/online-tools/page.tsx`
- 변경 파일: `package.json`, `app/page.tsx`, `app/en/page.tsx`, `app/sitemap.ts`, `app/globals.css`, 개인정보처리방침 및 프로젝트 문서
- 작업 브랜치: `feature/qr-code-generator`
- **검증 대기:** GitHub Actions 빌드, 한글/영문·URL·Wi-Fi·이메일·전화 QR 스캔, PNG 다운로드, PC/모바일 레이아웃, 개인정보처리방침 문구 확인
- **배포 상태:** 아직 main 병합 및 Cloudflare 운영 배포 전. 배포 완료로 간주하지 않음

## 2026-11-08 영어권 검색 유입 SEO 강화
- 영어 방문자 비중이 약 50%라는 운영자 공유 정보를 반영해 영어 페이지를 독립적인 글로벌 검색 유입 랜딩 페이지로 보완
- 영어 계산기별 title/description을 실제 기능과 국가 적용 범위에 맞게 재작성: 일반 도구는 글로벌 검색 의도, 한국 제도 기반 금융·부동산 도구는 South Korea/Korea/KRW 범위를 명시
- 날짜 계산기, 부피 계산기, 글자 수 세기, 텍스트 비교, 중복 문장 제거, 발표시간 계산기의 검색어 표현과 설명을 구체화
- MBTI 스타일, Big Five/OCEAN, EQ, 가치관, 자기인식 심리퀴즈 페이지의 영어 메타데이터를 실제 질문 수와 콘텐츠에 맞게 개선
- 영어 홈페이지에 온라인 계산기·문서 도구·심리테스트를 설명하는 검색 친화적 본문 및 관련 내부 링크 추가
- SEO_KEYWORD_MAP.md에 영어권 검색어 변형과 키워드 사용 제한(예: 현재 복리 미지원, 비공식 MBTI)을 기록
- 기존 한국어 페이지 및 영어 URL, canonical/hreflang 구조는 유지
- GitHub 반영 완료. 빌드·배포·검색엔진 실제 노출 성과는 별도 검증 필요

## 2026-11-08 기능별 SEO 콘텐츠 및 검색 구조 보완
- 문서·텍스트 도구 3종(글자 수/단어 수, 텍스트 비교, 중복 문장 제거)에 검색 의도별 고유 설명, 사용 사례, 작동 방식, 한계, FAQ를 추가
- 발표시간 계산기 한국어·영어 페이지에 발표 원고 분량 기준, 말하기 속도, 목표 시간, 녹음 연습 방법, 브라우저 처리 안내 및 FAQ 추가
- 문서·텍스트 도구 카테고리 페이지에 개별 기능을 설명하는 본문과 내부 링크를 보강
- 계산기 한국어·영어 페이지의 hreflang 대체 URL 연결, 영어 본문 주요 영역에 lang=en 적용
- 계산기 간 관련 도구 내부 링크 추가(한국어·영어)
- 성격·심리테스트의 한국어·영어 대응 소개 페이지에 hreflang 연결. 기존 테스트 진행·개인 결과 noindex 정책은 유지
- SEO_KEYWORD_MAP.md에 각 페이지 대표 검색어, 보조 검색어, 색인 정책과 추후 검증 항목 기록
- Google Search Central 및 네이버 서치어드바이저 가이드 기준으로 메타데이터·콘텐츠·내부 링크를 보완
- GitHub 반영 완료. 빌드 성공, 배포 및 실제 검색엔진 색인/노출 개선은 별도 확인 필요

## 2026-11-08 발표시간 계산기 녹음 기능 추가
- 발표시간 계산기에 `발표 연습·녹음` 모드 추가(한국어·영어 공통)
- 브라우저 MediaRecorder 및 마이크 권한으로 녹음, 녹음 중 타이머, 일시정지/재개, 종료, 재생 및 파일 다운로드 지원
- 녹음은 브라우저에서 처리하고 서버로 전송하지 않음. 권한 거부 및 미지원 브라우저 안내 추가
- 한국어·영어 개인정보처리방침에 녹음 데이터 처리 및 마이크 권한 안내 반영
- GitHub 반영 완료. Actions 빌드 및 HTTPS 환경의 실제 마이크 녹음/재생/다운로드 검증 필요

## 2026-11-08 문서·텍스트 도구 이동 경로 수정
- 메인 페이지 문서·텍스트 도구 섹션의 `전체 도구 보기 / View all tools` 링크 제거
- 글자 수·텍스트 비교·중복 문장 도구의 헤더 링크를 도구 목록 페이지가 아닌 언어별 메인 홈(`/`, `/en`)으로 변경하고 표시 문구를 `홈으로 / Home`으로 수정
- 발표시간 계산기 헤더도 동일하게 메인 홈으로 이동하도록 통일
- 한국어·영어 공통 적용. GitHub 반영 완료, 빌드 및 실제 화면 확인 필요

## 2026-11-08 발표시간 계산기 추가
- 문서·텍스트 도구에 한국어 `/text-tools/speech-time`, 영어 `/en/text-tools/speech-time` 페이지 추가
- 기본 모드 원고 입력, 공백 포함/제외 글자 수, 단어·문장 수, 말하기 속도 조절, 목표 시간 비교, 추가 여유 시간 및 결과 복사 제공
- 고급 모드는 도입·본론·마무리 원고를 구분해 구간별 분량 확인
- 한국어는 공백 제외 글자 수/분(기본 300자), 영어는 단어/분(기본 130단어)을 기준으로 예상 시간 계산
- 한국어·영어 홈과 문서·텍스트 도구 랜딩에 링크 추가, sitemap 및 개인정보처리방침 반영
- 모든 원고 처리는 브라우저 내에서 수행
- GitHub 반영 완료. 빌드, 계산 테스트, PC/모바일 실제 화면 및 Cloudflare 운영 배포 확인 필요

## 2026-11-08 문서·텍스트 도구 헤더 정리
- 문서·텍스트 도구 랜딩 페이지 오른쪽의 `← 전체 도구` 버튼은 홈으로 이동하는 중복 링크여서 제거
- 한국어 `/text-tools`와 영어 `/en/text-tools`에 동일 적용
- 로고 클릭으로 기존처럼 각 언어 홈으로 이동 가능
- GitHub 반영 완료. 빌드 및 실제 화면 확인 필요

## 2026-11-08 PC/모바일 헤더 표시 오류 수정
- PC에서는 데스크톱 내비게이션 안의 언어 전환만 표시하고 별도 모바일 언어 전환은 숨기도록 CSS 기본값 수정
- 모바일(760px 이하)에서는 데스크톱 내비게이션을 숨기고 모바일 언어 전환과 햄버거 메뉴를 표시하도록 반응형 규칙 수정
- 모바일 메뉴가 사라진 원인으로 확인된 CSS 내 리터럴 `\\n` 문자열을 실제 줄바꿈으로 정리
- 한국어·영어 홈 헤더 구조는 유지하고 공통 CSS로 함께 수정
- GitHub 반영 완료. GitHub Actions 빌드 및 PC/모바일 실제 화면 확인 필요

## 2026-11-08 홈 메인 문구 정리
- 한국어 홈 히어로 영역에서 `복잡한 계산은 UTILWISE가 대신할게요.` 문구 제거
- 검색창 및 다른 홈 콘텐츠/영문 페이지는 변경하지 않음
- GitHub 반영 완료, 빌드 및 운영 화면 확인 필요

## 2026-11-08 모바일 언어 전환 위치 개선\n- 모바일 상단에서 `한국어 | English` 전환을 햄버거 메뉴 바깥, 로고 오른쪽에 항상 노출하도록 변경\n- 햄버거 메뉴 안에는 카테고리와 서비스 소개 링크만 유지\n- 한국어·영어 홈에 동일 적용, 데스크톱 가로 메뉴는 기존 유지\n- GitHub 반영 후 CI 및 실제 모바일 배포 화면 확인 필요\n\n

## 2026-11-08 모바일 상단 내비게이션 개선
- 모바일(760px 이하)에서 홈 상단의 가로 카테고리 메뉴를 숨기고 로고 옆 접이식 메뉴 버튼으로 교체
- 메뉴를 열면 카테고리/서비스 소개 링크를 2열로 표시하고 한국어·English 전환을 하단에 배치
- PC 화면의 기존 가로 메뉴는 유지
- 한국어 홈(`app/page.tsx`)과 영어 홈(`app/en/page.tsx`)에 동일한 동작 적용
- 스타일은 `app/globals.css`에 모바일 전용 규칙으로 추가
- GitHub main 반영 완료. 실제 모바일 기기 및 배포 화면 확인은 사용자 확인 필요
## 2026-11-08 문서·텍스트 도구 추가
- 한국어·영어 카테고리 랜딩: /text-tools, /en/text-tools
- 글자 수·단어 수 세기: /text-tools/character-counter 및 /en 대응 경로
- 텍스트 비교: /text-tools/text-compare 및 /en 대응 경로(줄 단위 비교)
- 중복 문장 제거: /text-tools/remove-duplicates 및 /en 대응 경로(첫 등장 문장 유지)
- 공백 포함·제외 글자 수와 단어 수를 실시간 계산
- 모든 텍스트 처리는 브라우저 내에서만 수행. 입력 내용을 서버로 전송하지 않음
- 홈 카테고리, SEO 메타데이터, sitemap, 반응형 스타일 반영
- 한국어·영어 개인정보처리방침에 텍스트 도구 입력값의 브라우저 내 처리 및 서버 미전송 사실 반영
- 요청에 따라 공백 제거, 대소문자 변환, 줄 수 세기는 구현하지 않음
- **검증 대기:** GitHub Actions 빌드, 한글/영문 단어 수와 유니코드 글자 수, 중복 문장 구분, 텍스트 비교, 모바일 레이아웃 및 Cloudflare 배포/운영 URL 확인

## 2026-11-08 부피 계산기 한국어·영어 추가
- 신규 계산기 `/volume`, `/en/volume` 구현
- 직육면체 및 원기둥 부피 계산, mm/cm/m 입력 단위 선택
- 계산 결과를 ㎥, L, ㎤, mL로 자동 변환하고 입력 변경 시 실시간 갱신
- 계산 공식, 예시, FAQ, 실제 사용 가능 용량 관련 유의사항 제공
- 한국어 홈 계산기 목록, 영어 홈 계산기 목록, sitemap 등록
- 공통 구현: `components/VolumeCalculator.tsx`; 한국어 페이지: `app/volume/page.tsx`; 영어 페이지: `app/en/volume/page.tsx`
- **검증 대기:** GitHub Actions 빌드, 직육면체/원기둥 계산값, 단위 변환, 모바일 레이아웃 및 Cloudflare 운영 반영 확인

# UTILWISE 프로젝트 상태

## 2026-11-07 빅파이브 점수 계산 오류 수정
- 50문항 검사에서 빠른 연속 선택으로 문항 이동 타이머가 중복 실행될 수 있는 문제를 방지하도록 선택 잠금 추가
- 점수 계산 전 50개 응답이 모두 1~5의 유효한 정수인지 검사하고, 누락 응답이 있으면 해당 문항으로 이동하도록 보호 로직 추가
- 변경 파일: components/BigFiveExperience.tsx
- GitHub main 반영 완료. GitHub Actions 및 Cloudflare 운영 배포 확인 대기.

- 기준 소스: GitHub 저장소 mmw833/utilwise의 main 브랜치
- 기준 기술: Next.js 15, React 19, TypeScript, Cloudflare Workers + OpenNext
- 현재 운영 대상 Worker: utilwise
- 배포 명령: npm run deploy (OpenNext Cloudflare build 후 Wrangler deploy)
- GitHub Actions 빌드 검사: .github/workflows/build.yml
- Cloudflare 대시보드의 Git 연동/자동 배포 여부: 계정 화면 확인 권한이 없어 미확인
- 별도 API 토큰 기반 GitHub Actions 배포 방식은 보류하고 관련 임시 workflow 제거

## 2026-11-07 배포 방식 재검토
- 기존 build workflow는 main push 시 빌드 검사만 수행하며 Cloudflare 배포는 하지 않음
- package.json에는 기존 npm run deploy 명령과 wrangler.jsonc Worker 설정이 이미 존재
- 임시로 추가했던 .github/workflows/deploy-cloudflare.yml은 별도 API Token 및 Account ID 등록을 요구하므로 제거
- Cloudflare 계정 설정에 접근할 수 없어 기존 Worker의 Git 연결 및 이전 배포 경로는 아직 확인 불가
- 기존 배포 방식 확인 전까지 추가 인증정보 설정이나 배포 자동화 변경을 진행하지 않음

## 기존 기능 및 서비스 상태
- 홈 카테고리 필터 및 MBTI 서비스는 main에 반영됨
- MBTI 답변 선택 시 다음 문항으로 자동 이동하도록 개선
- MBTI 결과 페이지에 16개 유형별 일상·의사결정·관계·업무·스트레스 상세 설명 추가
- 위 MBTI 개선사항은 GitHub main 반영 완료; 자동 배포 여부 및 운영 반영은 별도 확인 필요
- GitHub Actions 빌드 검사: 이전 성공 기록 확인
- 운영 Worker 활성 버전: Cloudflare 대시보드에서 버전 ID 2238e5dc 확인 기록
- 활성 버전이 최신 main 코드를 포함하는지는 미검증
- /mbti 운영 URL 및 실제 배포 반영 여부는 미검증

## 2026-11-07 Cloudflare 자동 배포 연결
- 사용자 확인 화면 기준 Cloudflare Workers Builds에서 GitHub 저장소 mmw833/utilwise 연결 상태 확인
- 프로덕션 브랜치: main
- 빌드 명령: npx opennextjs-cloudflare build
- 배포 명령: npx opennextjs-cloudflare deploy
- 루트 디렉터리: /
- 버전 명령: npx opennextjs-cloudflare preview (유지)
- 실제 자동 배포 트리거 및 배포 성공은 새 main 커밋 이후 Cloudflare 빌드 기록으로 확인 필요

## 2026-11-07 홈 화면 및 브랜드 소개 개선
- 사이트 전역 SEO title, Open Graph, Twitter title을 "UTILWISE | 일상에 필요한 모든 도구"로 통일
- 홈의 계산기와 MBTI 테스트를 별도 영역으로 분리하고 구분선 및 독립적인 테스트 모음 제목/설명 추가
- 상단 메뉴를 "유용한 계산기", "테스트 모음", "서비스 소개" 앵커 메뉴로 재구성
- 서비스 소개를 중앙 정렬 브랜드 소개 레이아웃으로 변경하고 간결한 소개 문구 반영
- 소개 영역 하단에 mailto:mmw833@gmail.com 연락처 추가
- 계산기 섹션 중간의 "무료 · 간편 · 회원가입 없음" 문구 제거
- 변경 파일: app/page.tsx, app/layout.tsx, app/globals.css
- GitHub main 반영 완료. Cloudflare 배포 및 운영 사이트 확인은 별도 검증 필요.

## 다음 작업
- GitHub Actions 최신 main 빌드 결과 확인
- Cloudflare Workers Builds에서 최신 커밋 배포 성공 여부 확인
- utilwise.kr에서 홈 메뉴 앵커, 계산기/테스트 분리, 이메일 링크, 모바일 레이아웃 확인


## 2026-11-07 서비스 소개 페이지 분리 및 타이포그래피 개선
- 홈 상단의 서비스 소개 메뉴를 /about 독립 페이지 링크로 변경
- 홈 하단에서 긴 소개 문구를 제거하고 간단한 하단 링크/저작권 표시만 유지
- /about 페이지를 신규 생성하고 소개 문장을 짧은 문단 단위로 나눠 중앙 정렬 및 굵기/크기 위계 적용
- 서비스 소개 페이지에 이메일 연락처 및 홈으로 돌아가기 링크 유지
- app/sitemap.ts에 /about 경로 추가
- 변경 파일: app/page.tsx, app/about/page.tsx, app/globals.css, app/sitemap.ts, PROJECT_STATUS.md, CHANGELOG.md, DEVELOPMENT.md
- GitHub main 반영 완료. Cloudflare 자동배포의 최신 빌드/운영 URL 반영은 별도 확인 필요.


## 2026-11-07 하단 푸터 디자인 복원
- 홈 하단을 기존 브랜드명/서비스 한 줄 소개/계산 유의사항/저작권으로 구성된 레이아웃으로 복원
- 서비스 소개 링크는 별도 /about 페이지로 연결되도록 추가
- 변경 파일: app/page.tsx, app/globals.css
- GitHub main 반영 완료. Cloudflare 자동배포 및 운영 사이트 반영은 최신 배포 상태 확인 필요.


## 2026-11-07 푸터 저작권 중앙 정렬
- 홈 하단의 © 2026 UTILWISE. All rights reserved. 문구를 별도 요소로 분리하고 중앙 정렬
- 변경 파일: app/page.tsx, app/globals.css
- GitHub main 반영 완료. Cloudflare 자동배포 및 운영 사이트 적용 확인 필요.


## 2026-11-07 다국어 기능 1차 구현
- 공통 LanguageSwitcher 컴포넌트 추가: components/LanguageSwitcher.tsx
- 한국어 홈, 소개 페이지, MBTI 소개/검사/결과 페이지에 한국어·English 전환 링크 추가
- 영어 홈 및 영어 서비스 소개 페이지 추가: /en, /en/about
- 영어 MBTI 서비스 추가: /en/mbti, /en/mbti/test, /en/mbti/result/[type]
- 영어 MBTI는 24문항, 5단계 답변, 역채점 및 4개 축 점수 기준을 한국어판과 동일하게 유지하며 16개 유형 결과 문구를 영어로 제공
- 영어 MBTI 결과에 강점, 주의할 점, 생활·의사결정·관계·업무·스트레스 안내 및 공유 기능 제공
- 부동산 중개수수료, 연봉, 퇴직금, DSR, 전월세 전환, 부가세, 예금·적금 계산기에 대한민국 기준 안내 배지 추가
- 영어 라우트 일부와 SEO 메타데이터 및 sitemap 등록
- 변경 파일: components/LanguageSwitcher.tsx, app/en/**, app/page.tsx, app/about/page.tsx, app/mbti/**, app/tools.tsx, app/globals.css, app/sitemap.ts
- **미완료:** 영어 계산기 10종의 입력/결과/공식/FAQ 번역 및 영어 경로 구현. 영어 홈에는 아직 번역 전인 계산기 카드가 비활성 안내 상태로 표시되며, 404 링크는 제공하지 않음.
- **검증 대기:** GitHub Actions 빌드 및 Cloudflare 배포/실제 브라우저 동작 확인.


## 2026-11-07 영어 계산기 10종 구현
- 공통 경로 `app/en/[tool]/page.tsx`와 계산기 UI/산식 `app/en/[tool]/EnglishCalculator.tsx` 추가
- 면적, 대출, 중개보수, 급여, 퇴직금, 저축, DSR, 전월세 전환, 유류비, 부가세 영어 페이지 구현
- 입력 항목, 실시간 결과, 계산 공식, 예시, FAQ, 유의사항, 공식 출처를 영어로 제공
- 국내 제도 기반 계산기에 South Korea 기준 표시
- 영어 홈에서 10개 계산기 페이지 연결 및 sitemap 등록
- GitHub Actions 빌드 및 Cloudflare 배포, 실제 결과 대조는 확인 대기


## 2026-11-07 모바일 상단 메뉴 개선
- 모바일 화면(760px 이하)에서 로고와 메뉴를 2단으로 배치해 메뉴명이 세로로 쪼개지지 않도록 수정
- 메뉴 항목과 언어 전환 버튼을 한 줄로 정렬하고, 매우 좁은 화면에서는 글자/간격을 추가 조정
- 변경 파일: `app/globals.css`
- GitHub Actions 빌드 및 실제 모바일 기기 확인 대기


## 2026-11-07 날짜 계산기 한국어·영어 버전 추가
- 공통 컴포넌트 components/DateCalculator.tsx 추가
- 한국어 /date, 영어 /en/date 독립 페이지와 SEO 메타데이터 추가
- 날짜 차이(시작·종료일 포함 선택), D-day, 날짜 더하기·빼기, 근무일, 만 나이·태어난 지 일수·다음 생일까지 남은 날짜 제공
- 근무일은 주말 제외 옵션 및 사용자가 입력한 공휴일 날짜 제외 기능 제공
- 국가·연도·사업장마다 다른 공휴일을 임의로 고정하지 않고 직접 입력 방식으로 안내
- 한국어/영어 홈 계산기 목록 및 sitemap에 등록
- 반응형 입력·결과 UI 스타일 추가
- 검증 대기: GitHub Actions 빌드 및 실제 브라우저 계산 테스트. 날짜 경계(윤년, 월말, 과거/미래 날짜), 근무일 포함 옵션 확인 필요.


## 2026-11-07 MBTI 결과 공유 후 검사 유도 개선
- 한국어·영어 MBTI 결과 화면에서 공유받은 방문자가 바로 검사를 시작할 수 있도록 눈에 띄는 'MBTI 테스트하기 / Take the MBTI test' 버튼을 결과 액션 첫 번째에 배치
- 기존 결과 공유 기능은 보조 버튼으로 유지하고, 공유받은 방문자를 위한 짧은 안내 문구 추가
- 변경 파일: app/mbti/result/[type]/MbtiResult.tsx, app/en/mbti/result/[type]/MbtiResult.tsx, app/mbti/mbti.css 및 프로젝트 기록 문서
- GitHub main 반영 후 CI 빌드 및 Cloudflare 운영 반영 확인 필요


## 2026-11-07 MBTI 테스트 버튼 문구 정리
- 결과 화면은 본인과 공유받은 방문자 모두 보는 화면이므로 한국어 버튼을 'MBTI 테스트하기'로 변경
- 영어 버튼도 'Take the MBTI test'로 통일해 불필요한 'too' 표현 제거


## 2026-11-07 빅파이브 50문항 성격검사 추가
- 신규 서비스: `/big-five`, `/big-five/test`, `/big-five/result` 및 영어 `/en/big-five`, `/en/big-five/test`, `/en/big-five/result`
- 50개 자체 작성 문항을 개방성·성실성·외향성·우호성·정서적 안정성 5개 차원에 각 10문항씩 배정
- 각 차원별 긍정·역방향 문항을 혼합하고 역채점 후 0~100점으로 환산
- 문항 진행률, 5단계 응답, 이전 문항, 결과별 해석, 결과 링크 공유, 다시 검사하기 제공
- 응답은 브라우저 내에서만 처리하며 서버에 저장하지 않음. 공유 URL에는 5개 요약 점수만 포함하고 개별 응답은 포함하지 않음
- IPIP 공개 5요인 체계를 참고한 자체 문항이며 공식 IPIP 척도 또는 표준화·타당화된 임상 검사가 아님을 명시
- 한국어·영어 페이지, 홈 테스트 모음 카드, sitemap 및 전용 반응형 스타일 추가
- 주요 파일: `components/BigFiveExperience.tsx`, `app/big-five/**`, `app/en/big-five/**`
- **검증 대기:** GitHub Actions 빌드, 점수 산식 및 문항 흐름 테스트, Cloudflare 배포 및 운영 URL 확인


## 2026-11-07 빅파이브 결과 리포트 상세화
- 한국어·영어 결과 화면에 5요인 레이더 차트와 0~100 점수 막대 시각화 추가
- 점수 수준 라벨, 종합 프로필 요약, 요인별 일상·업무·활용 팁 상세 분석 추가
- 대인관계·소통, 스트레스·회복 안내와 점수 해석상 주의사항 추가
- 점수는 모집단 백분위가 아닌 자체 문항의 환산 점수임을 차트 및 안내문에 명확히 표시
- 검사 문항, 자동 진행, 채점 산식, 공유 URL 구조는 유지
- 변경 파일: components/BigFiveExperience.tsx, app/big-five/big-five.css
- GitHub Actions 빌드 및 Cloudflare 운영 반영 확인 대기


## 2026-11-07 빅파이브 개인화 분석 리포트 확장
- 기존 5요인 차트 및 상세 분석에 상위 2개 성향 조합 해석 추가
- 상대적으로 높은 3개 성향에서 활용 가능한 강점 문구, 상대적으로 낮은 영역의 자기점검 안내 추가
- 인간관계·소통, 업무·의사결정, 감정·스트레스·회복, 실천형 성장 가이드 영역 확장
- 한국어·영어 문구를 공통 컴포넌트에서 제공하고 모바일 반응형 카드 레이아웃 추가
- 분석은 응답 점수 기반 자기성찰 참고자료이며 진단·능력 판정·고정 유형이 아님을 명시
- 변경 파일: components/BigFiveExperience.tsx, app/big-five/big-five.css
- GitHub Actions 빌드 및 Cloudflare 운영 배포 검증 대기


## 2026-11-07 빅파이브 결과 공유 기능 개선
- 결과 공유 버튼에서 Web Share API를 우선 호출해 모바일 및 지원 PC 브라우저의 기본 공유 메뉴를 실행하도록 변경
- 공유 API 미지원 또는 실행 오류 시 클립보드 복사로 대체하고 안내 문구 표시
- 사용자가 공유 메뉴를 직접 닫은 경우에는 원치 않는 링크 복사를 하지 않도록 처리
- 변경 파일: components/BigFiveExperience.tsx
- GitHub Actions 빌드 및 실제 모바일·PC 브라우저 확인 대기


## 2026-11-07 성격검사 결과 공유/표시 개선
- MBTI 유형 결과 페이지의 공유 제목·설명을 유형별 결과 확인 문구로 구체화하고 Open Graph 메타데이터 개선
- 빅파이브 결과 페이지의 검색/공유 미리보기 제목과 설명을 검사 결과 중심으로 개선
- 카카오톡 인앱 브라우저에서는 링크 복사로 조용히 대체하지 않고 외부 브라우저(Chrome/삼성 인터넷) 열기 안내 표시
- 빅파이브 결과 하단 버튼명을 '빅5 성격검사하기'로 변경(영문 포함)
- MBTI 결과 하단에는 기존 'MBTI 테스트하기' 동작 유지
- 실제 카카오톡 인앱 브라우저, 모바일 공유창, 카카오톡 링크 미리보기 검증은 배포 후 확인 필요


## 2026-11-07 카카오톡 인앱 브라우저 공유 보완
- 카카오톡 인앱 브라우저에서 공유창 대신 결과 URL 복사를 우선 수행하도록 MBTI/빅파이브 결과 페이지 수정
- 복사 성공 시 '결과 링크가 복사되었습니다' 안내 및 화면 하단 ⋮ 메뉴 기준의 외부 브라우저 안내 표시
- Clipboard API 실패 시 textarea/execCommand 복사 대체 처리
- 변경 파일: components/BigFiveExperience.tsx, app/mbti/result/[type]/MbtiResult.tsx, app/en/mbti/result/[type]/MbtiResult.tsx
- 빌드/실기기 검증 대기


## 2026-11-07 빅파이브 공유 링크 미리보기 메타데이터 수정
- 빅파이브 한국어/영어 결과 페이지에 Open Graph 및 Twitter 메타데이터를 명시
- 카카오톡 등 링크 미리보기에서 사이트 기본 제목 대신 '빅5 성격검사 결과보기' 제목과 결과 전용 설명이 사용되도록 설정
- 변경 파일: app/big-five/result/page.tsx, app/en/big-five/result/page.tsx
- 배포 및 카카오톡 링크 미리보기 캐시 갱신 확인 대기


## 2026-11-07 전체 페이지별 공유 제목 규칙 적용
- 계산기 11종의 Open Graph 공유 제목을 '대출이자 계산하기'처럼 계산 행동 중심으로 변경
- MBTI/빅5 검사 시작 페이지는 검사하기, 결과 페이지는 결과 확인/보기 문구로 구분
- 공유 설명도 각 페이지의 실제 기능에 맞게 설정
- 변경된 계산기: area, loan, brokerage, salary, severance, date, dsr, fuel, rent-conversion, savings, vat
- 변경된 검사 페이지: mbti, big-five
- 배포 및 카카오톡 캐시 반영 확인 대기


## 2026-11-07 SEO 크롤링 구조 개선
- 사이트맵을 실제 공개·색인 대상 페이지 기준으로 재구성하고 오래된 고정 lastModified 날짜 제거
- 한국어·영어 계산기, 소개/검사 소개 페이지 및 16개 MBTI 유형별 결과 URL을 사이트맵에 등록
- 답변 입력 전용 MBTI 검사 화면은 검색 결과에 노출할 필요가 없어 noindex,follow 및 자체 canonical 적용
- MBTI 검사 진행 페이지는 사이트맵에서 제외하고 검사 소개 페이지를 검색 유입 랜딩 페이지로 사용
- 빅파이브 검사 진행/결과 화면은 기존 noindex 설정 유지
- 변경 파일: app/sitemap.ts, app/mbti/test/layout.tsx, app/en/mbti/test/layout.tsx
- GitHub Actions 빌드 및 Cloudflare 운영 배포/사이트맵 실응답 검증 대기
- 후속 SEO 과제: 개인정보처리방침·이용약관 공개 페이지, Search Console/네이버 서치어드바이저 색인 상태 확인


## 2026-11-07 개인정보처리방침·이용약관 페이지 추가
- 한국어/영어 개인정보처리방침: /privacy, /en/privacy
- 한국어/영어 이용약관: /terms, /en/terms
- 브라우저 내 계산·검사 응답 처리, 이메일 문의, 기술 로그 가능성 및 이용자 권리 안내
- 계산 결과의 참고용 성격, 성격검사의 비공식성, 이용자 준수사항 및 책임 범위 안내
- 홈 푸터에 정책 링크 추가, 사이트맵에 정책 페이지 4개 경로 등록
- 광고·분석 서비스 및 인프라 세부 처리 관계는 실제 도입/확인 후 정책을 추가 갱신해야 함
- 운영자 법적 성명·사업자 정보 등 미확인 정보는 임의로 기재하지 않음
- GitHub 반영 후 빌드 및 운영 URL 확인 대기


## 2026-11-07 감성지능(EQ) 테스트 1차 구현
- 신규 한국어 서비스 `/eq`, `/eq/test`, `/eq/result` 추가
- 36문항, 6개 영역(자기 감정 인식·감정 조절·공감·대인관계/소통·자기 동기부여·갈등 대응), 영역별 6문항 및 역채점 적용
- 결과 리포트에 종합 참고 점수, 영역별 수준/상세 해석, 강점 및 주의 습관, 생활 장면별 자기점검, 7일 실천 가이드 추가
- 공유 URL에는 6개 영역 요약 점수만 포함. 개별 응답은 브라우저 내에서만 처리
- 홈 테스트 모음 및 sitemap 등록. 검사 진행/개인 결과 페이지 noindex 설정
- 주요 변경 파일: `components/EQExperience.tsx`, `app/eq/**`, `app/page.tsx`, `app/sitemap.ts`
- **검증 대기:** TypeScript/Next.js 빌드, 36문항 전체 응답과 역채점 산식, 결과 링크 공유/새로고침, 모바일 레이아웃, Cloudflare 운영 반영


## 2026-11-07 EQ 빠른 응답/결과 오류 방어 수정
- `components/EQExperience.tsx`의 110ms 자동 이동 타이머를 제거하고 문항 인덱스가 실제 화면에 반영된 후 입력 잠금을 해제하도록 수정
- 연속 클릭으로 문항 상태와 답변 배열이 어긋날 수 있는 가능성을 줄임
- 제출 전 모든 문항 응답을 재검증하며 누락 문항이 있으면 해당 문항으로 복귀시키고 안내 표시
- 결과 점수 쿼리 문자열은 `URLSearchParams`로 생성
- GitHub 반영 커밋: `b22e2c80373ad93efea3ba6d9b8d55188acf939d`
- **검증 대기:** GitHub Actions 빌드 성공 여부, Cloudflare 자동 배포 완료 여부, 빠른 연속 클릭/정상 완료/결과 새로고침 실제 테스트


## 2026-11-07 영어 EQ 테스트 구현
- 영어 홈에 EQ 테스트 카드 추가
- 영어 소개/검사/결과 경로 `/en/eq`, `/en/eq/test`, `/en/eq/result` 추가
- 36개 영어 문항과 한국어판과 동일한 6개 영역 역채점·점수 공유 규칙 적용
- 영어 SEO 메타데이터 및 sitemap 반영
- AGENTS.md에 한국어 기능 변경 시 영어 버전도 함께 관리하는 규칙 기록
- **검증 대기:** CI 빌드와 브라우저 테스트, Cloudflare 운영 반영


## 2026-11-07 재미형 심리테스트 1호 구현
- "나도 몰랐던 나의 진짜 모습" 신규 한국어·영어 테스트 구현
- 18개 질문, 3개 성향 축(에너지 충전 방식·판단 관점·계획/변화 선호), 8가지 결과 프로필
- 결과별 소개, 강점, 주의할 점, 자기성찰 제안 제공
- 신규 라우트: /psychology, /psychology/test, /psychology/result 및 /en/psychology 대응 경로
- 결과 URL은 3개 요약 점수만 포함하며 개별 응답은 브라우저 내에서 처리
- 홈에서 계산기/성격테스트/심리테스트 섹션을 분리. EQ는 성격테스트 섹션에 유지
- 생활 도구 카테고리는 보류
- 사이트맵에는 소개 페이지만 추가, 검사 진행/결과는 noindex
- **검증 대기:** GitHub Actions 빌드, 18문항 완료/이전/결과 공유·새로고침, 8개 결과 유형, 영어 화면, 모바일 및 Cloudflare 배포


## 2026-11-07 심리테스트 2번 문항 진행 오류 수정
- 원인: 클릭 잠금 ref를 변경해도 React 재렌더링이 발생하지 않아, 두 번째 문항 렌더 후 버튼이 disabled 상태로 남는 문제 확인
- 수정: 버튼의 disabled 속성에서 ref 직접 참조를 제거하고, choose 함수의 동기 잠금 검사 및 index 변경 후 effect 해제는 유지
- 검증: 코드 수정 및 GitHub 반영 완료. 새 CI 빌드/브라우저 실사용 테스트 대기


## 2026-11-07 심리테스트 2종 추가
- '내 마음속 진짜 욕망은 무엇일까?'와 '사람들이 보는 나 vs 진짜 나'를 한국어·영어로 추가
- 각 테스트 12문항, 3개 요약 축, 8개 결과 유형 및 결과 공유·재검사·다른 테스트 이동 제공
- 소개/검사/결과: `/psychology/desire`, `/psychology/desire/test`, `/psychology/desire/result`; `/psychology/mirror` 및 `/en` 대응 경로
- 공통 구현: `components/PsychologyCollection.tsx`; 기존 심리테스트 CSS 재사용
- 소개 페이지만 sitemap 등록, 검사/결과는 noindex,follow
- 브라우저 내 응답 계산, 공유 URL에는 요약 점수만 포함
- GitHub main 반영. GitHub Actions 빌드 및 Cloudflare 운영 반영 검증 대기.


## 2026-11-07 심리테스트 2종 결과 리포트 보강
- `components/PsychologyCollection.tsx`의 욕망 테스트·겉과 속 테스트 8개 결과 유형 각각에 유형별 상세 해석 추가
- 결과 항목: 핵심 해석, 자연스러운 강점, 균형을 위해 살펴볼 점, 일상 적용 아이디어, 자기성찰 질문
- 한국어·영어 콘텐츠를 동일한 구조와 깊이로 제공
- 기존 12문항, 3축 점수 계산, 8개 결과 분기, 결과 URL 및 공유 방식은 변경하지 않음
- `app/psychology/psychology.css`에 상세 결과 가독성 스타일 추가
- GitHub main 반영 완료. CI 빌드 및 Cloudflare 운영 배포/실제 화면 확인 필요.


## 2026-11-07 첫 번째 심리테스트 결과 리포트 보강
- `components/PsychologyExperience.tsx`에서 8개 결과 유형별 상세 해석을 한국어·영어로 추가
- 결과 항목: 일상에서 나타나는 모습, 관계에서 드러나는 특징, 성장을 위해 살펴볼 점, 자기성찰 질문
- 기존 유형별 요약, 강점, 주의점, 실천 제안은 유지
- 기존 18문항, 3개 성향 축, 8개 결과 분기 및 결과 URL/공유 흐름은 변경하지 않음
- 기존 공통 결과 스타일을 재사용. GitHub main 반영 완료. CI 빌드 및 실제 배포 확인 필요.


## 2026-11-07 심리테스트 1번 결과 일러스트
- 첫 번째 심리테스트의 8개 결과 유형별 정사각형 SVG 일러스트를 `public/images/psychology/`에 추가했다.
- `PsychologyExperience.tsx` 결과 화면에 유형별 이미지 매핑을 연결했다. 한국어/영어 결과 화면은 동일 이미지를 사용한다.
- 이미지와 코드 변경은 GitHub main에 반영했다. CI 빌드 및 실제 Cloudflare 배포 확인은 별도 확인이 필요하다.


## 2026-11-08 심리테스트 1번 원본 이미지 업로드 확인 및 연결
- GitHub `public/images/psychology/`에 업로드된 정사각형 WebP 일러스트 8개를 확인했다: quiet-observer, curious-explorer, warm-empath, free-spirit, steady-strategist, bold-pioneer, thoughtful-connector, energetic-connector.
- `components/PsychologyExperience.tsx`의 결과 이미지 매핑을 기존 임시 SVG에서 업로드된 WebP 파일로 변경했다.
- 이미지 파일은 재생성하지 않고 저장소에 업로드된 원본 WebP를 사용한다.
- GitHub 코드 반영 완료. CI 빌드 및 Cloudflare 실서비스 배포는 별도 확인 필요.


## 2026-11-08 두 번째 심리테스트 결과 이미지 연결
- `public/images/psychology/desire/`에 업로드된 WebP 일러스트 8개를 확인했다.
- `components/PsychologyCollection.tsx`에서 desire 결과 인덱스(0~7)와 이미지 파일 8개를 연결했다.
- 두 번째 테스트의 한국어/영어 결과 화면에 같은 이미지가 표시되도록 적용했다. 세 번째 테스트(mirror)에는 영향 없다.
- 코드 커밋: `1470575a88ae7abf5a837a70d9825023f20d9daf`. CI 및 실서비스 배포는 별도 확인 필요.


## 2026-11-08 세 번째 심리테스트 결과 이미지 연결
- `public/images/psychology/mirror/`에 업로드된 WebP 일러스트 8개를 확인했다.
- `components/PsychologyCollection.tsx`에 mirror 결과 인덱스(0~7)와 이미지 파일 매핑을 추가했다.
- 세 번째 테스트의 한국어/영어 결과 화면에 유형별 이미지를 연결했다. 기존 desire 이미지 연결은 유지했다.
- 코드 커밋: `e6f2b774c022a85176a4cf6b10f0f58d7ba74ac9`. CI 및 Cloudflare 배포 확인은 별도 필요.


## 2026-11-08 이미지 압축기 및 이미지 크기 조절기 추가 (작업 브랜치)
- 한국어·영어 온라인 도구 페이지 추가: `/image-compressor`, `/en/image-compressor`, `/image-resizer`, `/en/image-resizer`
- 공통 클라이언트 컴포넌트 `components/ImageTools.tsx`에서 브라우저 Canvas API로 이미지 처리
- JPG·PNG·WebP 입력, 다중 파일 선택, 압축 품질 조절, WebP/JPEG/PNG 출력, 이미지 픽셀 크기 변경 및 비율 유지 옵션 제공
- 변환 결과 미리보기, 원본/결과 용량과 픽셀 정보 표시, 개별 다운로드 제공. 파일당 20MB 제한
- 이미지 원본/결과는 서버로 업로드하지 않으며 개인정보처리방침 한국어·영어 문구 반영
- 한국어·영어 홈 카드, 온라인 도구 카테고리, sitemap, SEO 메타데이터 및 관련 도구 내부 링크 추가
- 작업 브랜치: `feature/image-tools`
- **검증 대기:** GitHub Actions 빌드, JPG/PNG/WebP 입력 및 변환, 투명 PNG→JPEG 배경, 다중 파일, 비율 유지, 다운로드, 모바일 화면 및 Cloudflare 배포 확인
- **주의:** 현재 개별 파일 다운로드를 지원하며 ZIP 일괄 다운로드는 구현하지 않음. PNG 출력은 브라우저 Canvas 특성상 품질 슬라이더가 적용되지 않을 수 있음
## 2026-11-08 이미지 도구 및 팁 계산기 통합 브랜치
- 한국어/영어 이미지 압축기와 이미지 크기 조절기: /image-compressor, /image-resizer, /en/image-compressor, /en/image-resizer
- 브라우저 Canvas API에서 이미지 처리, 파일별 최대 20MB, 개별 다운로드 지원. ZIP 미지원.
- 한국어/영어 팁 계산기: /tip, /en/tip. 팁 비율, 통화 표시, 인원 분할 지원. 통화 표시는 환율 변환 아님.
- 홈페이지, 온라인 도구 카테고리, sitemap, 개인정보처리방침 반영.
- 통합 브랜치: integration/tip-and-image-tools. CI 및 실제 배포 검증 전.

## 2026-11-08 PDF 도구 1차 구현 (작업 브랜치)
- 한국어·영어 PDF 도구 5종 추가: PDF 합치기, PDF 분할, PDF 회전, PDF 페이지 정리, 이미지 PDF 변환
- 독립 URL: `/pdf-merge`, `/pdf-split`, `/pdf-rotate`, `/pdf-organize`, `/image-to-pdf` 및 `/en` 대응 URL
- `pdf-lib`를 이용해 브라우저에서 PDF 문서 처리. 문서와 이미지를 서버로 업로드하지 않음
- 홈, 온라인 도구 카테고리, sitemap, 개인정보처리방침에 신규 기능 반영
- 작업 브랜치: `feature/pdf-tools`
- **검증 대기:** GitHub Actions 빌드, 샘플 PDF 합치기/분할/회전/페이지 재정렬, 이미지 변환(JPG/PNG/WebP), 손상·암호화 PDF 오류 처리, 모바일 UI, Cloudflare 운영 배포
- **주의:** PDF 파일 암호 해제, OCR, 압축, 비밀번호 설정, 대용량 문서 안정성은 이번 범위에 포함하지 않음. 암호화 PDF는 처리되지 않을 수 있음.
- **배포 상태:** PR 검토 및 빌드 확인 전. 운영 반영 완료로 간주하지 않음


## 2026-11-09 좀비 아포칼립스 생존 유형 심리테스트 추가
- 신규 테스트: `/psychology/zombie`, `/psychology/zombie/test`, `/psychology/zombie/result` 및 영어 `/en/psychology/zombie` 대응 경로 추가
- 12개 가상 위기 상황 선택형 문항, 3개 성향 축(침착/행동, 논리/공감, 계획/본능), 8개 생존 캐릭터 결과 구성
- 결과별 설명, 강점, 주의 습관, 다음 미션 팁 및 공유 기능 추가
- 한국어·영어 소개/검사/결과 페이지, 홈 심리테스트 카드, sitemap 반영
- 개별 응답은 브라우저 상태로만 처리하며 결과 URL에는 3개 축 요약 코드만 포함
- 결과는 재미·자기성찰 콘텐츠이며 실제 생존 능력 또는 전문 심리 진단이 아님을 명시
- **검증 대기:** TypeScript/Next.js 빌드, 12문항 이동·이전·점수 분기, 8개 결과 링크 직접 접속/공유, 모바일 UI, GitHub Actions 및 Cloudflare 운영 배포 확인


## 2026-11-10 블로그 관리자 CMS 1차 구현
- 인증된 관리자 전용 게시글 목록/작성/수정/삭제 API 추가: `/api/admin/posts`
- 카테고리 목록/추가 API 추가: `/api/admin/categories`. 카테고리는 글의 태그로만 사용하며 카테고리별 공개 피드는 만들지 않음
- 관리자 화면 `/admin/blog`를 인증 확인용 placeholder에서 실제 CMS 화면으로 교체
- 게시글 제목, slug, 언어(ko/en), 짧은 소개, Markdown 본문, SEO 제목/설명, 카테고리, 임시저장/발행/보관 상태 입력 지원
- 게시글 목록에 언어, 발행 상태, 카테고리, 수정일, 누적 조회수 표시
- 게시글 저장 시 D1에 저장하고 발행 상태일 때 published_at을 설정. 임시저장/보관으로 바꾸면 공개 발행 상태 해제
- 관리자 API는 세션 인증, no-store 응답, 변경 요청 Origin 검사 및 입력 길이/형식 검증 적용
- 대표 이미지 업로드는 R2 연결 단계에서 구현 예정. 현재는 이미지 키 입력을 비활성화
- 공개 블로그 목록/상세 페이지, Markdown 안전 렌더링, 미리보기, R2 업로드, 운영 로그인 검증은 아직 미완료
- 현재 작업 브랜치 `feature/blog-d1-foundation`, PR #10 초안. 병합 및 운영 배포 없음
- **검증 대기:** GitHub Actions production build 및 TypeScript 빌드 결과 확인 필요


## 2026-11-10 블로그 공개 화면 1차 구현
- /blog, /blog/[slug], /en/blog, /en/blog/[slug] 공개 라우트 추가
- 블로그 메인: 언어별 인기글 3개와 최신순 전체 글 30개를 하나의 피드로 제공. 카테고리별 탐색 페이지는 만들지 않음
- 게시글 상세: 제목/요약/카테고리 태그/발행일/조회수와 안전한 Markdown 일부 렌더링 지원
- Markdown 렌더러는 제목, 문단, 목록, 인용, 굵게/기울임, 안전한 http(s)/mailto 링크만 허용하며 원시 HTML은 실행하지 않음
- 게시글 방문 집계 API 추가: 서버 발급 HttpOnly 익명 쿠키의 SHA-256 해시만 D1에 전달하고 24시간 dedup 로직 재사용. IP 원문 저장 없음
- 홈 한국어/영어 데스크톱·모바일 메뉴에 블로그 링크 추가, sitemap에 블로그 메인 2개 URL 등록
- 대표 이미지(R2 업로드), 관리자 미리보기, 카테고리 편집/삭제, 게시글 페이지네이션, 실제 게시글 테스트는 후속
- CI 최신 결과 확인 필요. PR #10 draft, main 병합/운영 배포 없음


## 2026-11-10 블로그 메인 디자인 2차 개선
- 작업 브랜치: `preview/blog-system` (블로그 개발 기반 브랜치에서 분기한 독립 미리보기 브랜치)
- `components/BlogFeed.tsx`를 UTILWISE 종합 유틸리티 플랫폼의 매거진형 저널 홈으로 재구성
- 한국어·영어 공통 헤더/언어 전환, 플랫폼 도구 탐색 링크, 에디토리얼 히어로, 주제 소개, 인기 콘텐츠, 최신 콘텐츠, 빈 상태 안내, 푸터 반응형 구성
- `app/globals.css`에 데스크톱/태블릿/모바일 저널 전용 스타일 추가. 기존 전역/기능별 스타일은 유지하고 마지막에 전용 스타일을 추가
- 실제 게시글이 없을 때도 준비 중 안내와 UTILWISE 도구로 이어지는 링크를 표시. 실제 게시글이 있으면 인기글/최신글 데이터로 카드 렌더링
- 대표 이미지 업로드/R2는 아직 연결 전이므로 카드 비주얼은 CSS 기반 임시 그래픽이며 실제 게시글 이미지를 가장한 콘텐츠는 넣지 않음
- **검증 대기:** Cloudflare preview workflow의 OpenNext 빌드/배포 및 `/blog`, `/en/blog` smoke test. PC·모바일 실기기 시각 검증도 필요
- main 병합 및 운영 사이트 배포 없음


## 2026-11-10 블로그 게시글 상세 디자인 1차
- `components/BlogArticle.tsx`를 저널형 읽기 화면으로 재구성하고 한국어·영어 공통 적용
- 브랜드 헤더/언어 전환/도구 링크, breadcrumb, 카테고리·발행일·조회수, 제목·요약, 작성 주체, 대표 비주얼, 본문 읽기 레이아웃, 블로그 복귀 링크, 도구 탐색 CTA 추가
- Markdown 렌더링은 기존 `BlogMarkdown`을 그대로 사용해 안전한 제한 문법을 유지
- PC·모바일 전용 CSS를 `app/globals.css`에 추가. 실제 이미지 업로드 전까지 추상 그래픽 사용
- **검증 대기:** 최신 브랜치 Cloudflare build/deploy 및 한국어·영어 smoke test. 게시글 실제 데이터가 있는 상세 URL로 PC/모바일 시각 확인 필요
- main 병합 및 운영 배포 없음

## Cloudflare R2 블로그 대표 이미지 (2026-11-10)
- R2 버킷 `utilwise-blog-images`는 Standard 클래스로 생성 완료.
- Preview 전용 `wrangler.preview.jsonc`에 `BLOG_IMAGES` binding을 연결하고 preview workflow에서 해당 config만 사용한다. 운영 `wrangler.jsonc`는 변경하지 않는다.
- 관리자 업로드 API는 관리자 세션과 same-origin을 확인하고 JPG/PNG/WebP/AVIF의 실제 파일 시그니처 및 5MB 제한을 검사한다. 객체 키는 `blog/{uuid}.{ext}`이며 기존 객체를 교체/삭제하지 않는다.
- 공개 GET API는 blog UUID 키만 허용하고 `nosniff` 및 immutable cache 헤더를 설정한다.
- 관리자 UI에서 업로드/미리보기/키 제거가 가능하며 게시글 저장 시 D1의 `cover_image_key`에 반영한다. 공개 한국어·영어 피드와 상세 페이지에서 실제 이미지가 표시된다.
- 검증: GitHub Actions preview build/deploy 및 실제 업로드·표시 테스트 대기. 운영 배포 및 main 병합은 하지 않는다.


## 2026-11-11 블로그 편집기 개선 1차 진행
- 작업 브랜치: `feat/blog-editor-improvements` (기존 관리자 인증 작업 브랜치 기준)
- 게시글에 복수 태그를 저장할 `tags_json` 컬럼을 추가하는 additive migration `0002_blog_post_tags.sql` 작성. 기존 글은 기본값 빈 배열을 유지
- 관리자 작성 화면에 쉼표 구분 태그 입력 추가, 공개 상세 페이지에 태그 표시 연결
- 본문 Markdown 서식 버튼(소제목/작은 제목/굵게/기울임/목록/인용/링크)과 본문 미리보기 추가
- SEO 제목 입력은 관리자 화면에서 제거하고 페이지 제목을 기본으로 사용하도록 저장 시 null 처리. SEO 설명은 별도 입력, 미입력 시 소개글을 메타 설명으로 사용
- 변경은 작업 브랜치에만 반영. 운영 main/Worker 변경 없음
- **주의:** D1 migration은 파일로 작성했으나 원격 Preview D1에는 아직 적용하지 않음. 적용 전까지 새 태그 컬럼을 참조하는 Preview 기능은 검증 불가
- **미완료:** 카테고리 자유 입력 전환, 한글 제목의 영문 slug 생성 개선, 본문 이미지 삽입/크기·정렬, PC/모바일 실제 화면 검증
- **검증:** migration의 기존 데이터 기본값 및 신규 태그 저장 SQL을 로컬 SQLite에서 확인. Next.js 빌드 및 브라우저 테스트는 미실시


## 2026-11-11 블로그 편집기 개선 2차
- 관리자 카테고리를 기존 목록 선택 외에 직접 입력할 수 있도록 변경. 저장 시 기존 카테고리명과 일치하면 재사용하고, 없으면 자동 생성
- 한글 제목을 로마자 기반 영문 slug로 자동 생성하고 운영자가 직접 수정할 수 있도록 개선
- 본문 이미지 업로드 기능 추가. 기존 관리자 이미지 업로드 API와 R2를 재사용하며, 업로드 후 Markdown 본문에 자동 삽입
- 본문 이미지 너비(100/80/60/40%)와 정렬(좌/가운데/우) 지정 지원. 공개 Markdown 렌더러는 내부 R2 이미지 경로만 허용
- 짧은 소개를 비워두면 본문에서 텍스트를 추출해 자동 생성
- 1차 작업과 함께 PR #13에 반영. GitHub Actions 후속 빌드 및 Preview 화면/이미지 업로드 테스트 대기
- 원격 D1 migration은 아직 적용하지 않음. 운영 DB 및 운영 Worker 변경 없음


## 2026-11-12 블로그 작성 화면 UX 후속 개선
- 본문 Markdown 도구를 커서/선택 영역 삽입 방식으로 개선
- 편집/미리보기/나란히 보기 모드와 단어·문자 수 표시 추가
- 데스크톱/모바일 작성 영역과 미리보기 스타일 보강
- 신규 카테고리 slug 중복 충돌 방지
- `feat/blog-editor-improvements` 브랜치를 Preview 배포 workflow에 추가
- 미완료: GitHub Actions 결과, Preview 반영 여부, 실제 저장/이미지 업로드/모바일 테스트 확인
- 주의: `0002_blog_post_tags.sql` 원격 Preview D1 적용 여부 미확인. 운영 main/DB/Worker 변경 없음

## 2026-11-12 블로그 메인 검색 및 콘텐츠 큐레이션
- 한국어·영어 공통 BlogFeed에 제목/소개/카테고리/태그 검색 추가
- 게시글 카테고리 칩 필터, 최신순/인기순 정렬 추가
- 인기글·최신글에 동일 검색/필터를 적용하고 인기글 중복을 최신글 목록에서 제외
- PC/태블릿/모바일 검색·카테고리 컨트롤 및 콘텐츠 카드 레이아웃 보강
- 별도 서버 API, D1 schema, 게시글 URL은 변경하지 않음
- 검증 대기: GitHub Actions 빌드, Preview 배포, 한국어/영어 검색·필터·정렬 브라우저 테스트
- 운영 main/DB/Worker 변경 없음


## 2026-11-12 Preview 배포 인증 설정 점검
- Cloudflare 대시보드의 로그인된 계정에서 계정 ID를 읽기 전용으로 확인: `22d2885f057f1bde31d4638a26c107bb`
- GitHub Actions의 `CLOUDFLARE_ACCOUNT_ID` Secret에 저장된 값은 확인할 수 없으므로, Preview workflow에서 검증된 계정 ID를 명시적으로 사용하도록 변경
- `CLOUDFLARE_API_TOKEN`만 GitHub Secret으로 유지하며 토큰 값은 조회/노출하지 않음
- 변경 브랜치: `feat/blog-editor-improvements`
- 재실행 workflow에서 Preview D1 migration → Worker deploy → 한국어/영어 smoke test 결과 확인 필요
- 운영 `wrangler.jsonc`, 운영 Worker 및 운영 DB는 변경하지 않음


## 2026-11-12 모바일 블로그 정렬 및 WYSIWYG 편집기 개선
- 모바일 블로그 메인 히어로, 섹션 제목/설명, 검색·정렬·카테고리 필터 및 빈 상태 문구를 중앙 정렬해 시각적 일관성 개선
- 관리자 본문 입력을 실제 서식이 표시되는 편집 영역으로 전환: 제목, 굵게, 기울임, 목록, 인용, 링크 적용
- 기존 Markdown 저장 형식을 유지하도록 편집 영역의 서식을 Markdown으로 변환
- 이미지 파일을 편집 영역으로 드래그하면 기존 관리자 업로드 API/R2를 이용해 업로드하고 현재 커서 위치에 삽입
- 기존 대표 이미지 업로드, 글 데이터, 게시 API 및 공개 Markdown 렌더러 구조 유지
- 작업 브랜치 `feat/blog-mobile-wysiwyg-editor`; 빌드/Preview 브라우저 검증 대기. 운영 반영 없음

- 추가 점검에서 입력 중 React 렌더링으로 커서 위치가 초기화될 가능성을 확인해, 본문 입력 중에는 편집 DOM을 유지하고 포커스 이탈/미리보기 전환/저장 시 Markdown을 동기화하도록 보완


## 2026-11-12 블로그 메인 게시글 배치 변경
- 인기글은 최대 8개를 가로 스크롤 카드로 표시하고 모바일 터치 스와이프 및 스냅 지원
- 별도 추천글 섹션은 추가하지 않음
- 하단 전체글은 인기글 중복 여부와 관계없이 모든 검색/필터 결과를 그리드로 표시
- 작업 브랜치 `feat/blog-editor-and-card-polish`에 반영. Preview 재배포 및 화면 검증 대기, 운영 반영 없음


## 2026-11-12 블로그 메인·상세·관리자 통합 개선 (Preview 검증 대기)
- 메인 히어로 높이를 축소하고 방문자/누적 방문자 수를 우측 상단에 작은 글씨로 배치. 두 CTA 버튼 디자인 통일
- 대표글 1개를 관리자에서 직접 지정하도록 추가. 메인에는 대표 이미지, 제목, 카테고리, 날짜만 표시하며 미지정 시 최신 게시글을 대체 표시
- 인기글 가로 스크롤 유지, 추천글 영역 미사용, 전체글 PC 3열/모바일 2열 그리드
- 게시글 카드에서 본문 소개글 제거, 제목과 조회수만 표시
- 게시글 상세 화면에서 제목 아래 소개글/작성자 프로필/USEFUL READ/브랜드 슬로건 제거. 대표이미지를 본문 위 전체 너비로 확대
- 관리자 글쓰기에서 주소 입력을 제거하고 신규 게시글은 제목 의미를 반영한 영문 slug를 자동 생성. 중복은 숫자 접미사, 기존 글의 slug는 수정 시 보존
- 본문 이미지 데스크톱 드래그 앤 드롭 위치 삽입 및 30~100% 너비 슬라이더 추가. 저장/재편집 시 이미지 크기 메타데이터 유지
- 블로그 방문자 집계는 임의 IP 저장 없이 1년 HttpOnly 방문자 토큰의 SHA-256 해시만 D1에 저장. 오늘 방문자는 한국 시간 기준, 누적 방문자는 고유 방문자 기준
- 공개 블로그 푸터의 저작권 문구에서 'Life'만 관리자 로그인 경로로 연결. 관리자 화면에는 일반 블로그로 돌아가는 링크 추가
- D1 migration `0003_blog_featured_and_visitors.sql` 추가. Preview 자동 migration 및 빌드/실제 관리자·이미지·방문자 기능 테스트 대기
- 작업 브랜치 `feat/blog-editor-and-card-polish`, 운영 반영 없음

## 2026-11-13 블로그 Preview 검증 및 영문 푸터 문구 수정
- 본문 이미지 너비 슬라이더가 호출하는 `resizeSelectedInlineImage` 누락 함수 정의 추가 (commit `c193084`)
- 한국어/영어 블로그 공개 페이지 브라우저 점검: 양쪽 라우트 정상 로드, 한국어 게시글 3건 노출 확인
- 영문 푸터 관리자 진입 링크의 접근성 라벨을 영어 `Admin login`으로 현지화 (commit `411fc5a`)
- 주의: 영문 발행 게시글이 D1에 없어 영문 피드는 빈 상태. 번역 원문 검토 없이 한국어 글을 자동 복제하지 않음
- 빌드 및 Preview 배포는 이미지 핸들러 수정 커밋에서 성공. 영문 라벨 수정 후 재배포/모바일 검증 대기
- 관리자 로그인 및 이미지 업로드/저장/재편집, 대표글 변경, 방문자 통계 기능은 인증 세션이 없어 브라우저 실사용 미검증
- 운영 사이트/운영 DB 미반영



## 2026-11-13 한국어·영어 블로그 콘텐츠 운영 정책 확정
- 사용자 결정: 영어 블로그는 한국어 글의 번역판이 아니라 영어로 별도 작성하는 독립 콘텐츠 채널로 운영
- 언어별 게시글/대표글/카테고리/발행 상태 독립 관리. 자동 번역·복제 금지
- 영어 게시글이 아직 없는 경우 빈 상태 안내는 정상 동작이며 별도 결함으로 취급하지 않음


## 2026-11-13 블로그 카드 정보 순서 개선
- 게시글 카드와 대표글에서 제목을 이미지 바로 아래에 배치하고, 그 아래 카테고리·날짜·조회수를 표시하도록 변경
- 한국어/영어 공통 컴포넌트에 반영
- Preview 배포 및 브라우저 확인 대기


## 2026-11-13 롱테일 SEO 1차 적용
- SEO_KEYWORD_MAP.md에 한국어·영어 검색 의도별 롱테일 후보와 1차 우선순위, 기능 불일치 키워드 금지 기준 기록
- 한국어/영어 글자수 계산기, 이미지 압축기, 이미지 크기 조절기, QR 생성기, 날짜 계산기 메타 제목·설명을 구체적 사용 목적 중심으로 개선
- 검색량·경쟁도 실측값은 아직 미확보. Search Console/네이버 검색어 데이터로 후속 우선순위 조정 필요
- GitHub Actions 빌드/Preview 배포 및 실제 브라우저 메타·모바일 확인 대기. 운영 반영 없음


## 2026-11-13 SEO 2차 적용
- 발표시간 계산기와 PDF 합치기/페이지 정리/분할/회전, 이미지 PDF 변환 한국어·영어 메타 제목·설명 개선
- SEO_KEYWORD_MAP.md에 해당 페이지 롱테일 검색어 및 기능 범위 기준 기록
- Preview 빌드 및 페이지 메타/모바일 브라우저 검증 대기. 운영 사이트 미반영

## 2026-11-13 블로그 검색·정렬 영역 하단 이동
- `/blog`와 `/en/blog` 공통 피드에서 검색창, 정렬, 카테고리 필터를 인기글·전체글 목록 다음으로 이동
- 대표글 → 인기글 → 전체글 → 검색·정렬/카테고리 필터 → 푸터 순서로 구성
- 검색·필터 기능과 브라우저 내 처리 방식은 유지. Preview 검증 대기, 운영 반영 없음

## 2026-11-13 메인 메뉴 블로그 강조 및 테스트 메뉴 통합
- 한국어/영어 메인 헤더에서 블로그 링크를 네이비 캡슐형 버튼으로 강조하고 모바일 메뉴에서도 같은 포인트 스타일 적용
- `성격테스트`와 `심리테스트`의 개별 메뉴 링크를 `성격·심리테스트` 단일 메뉴로 통합. 기존 두 콘텐츠 섹션과 테스트 링크는 유지
- 메인 페이지 하단 푸터 및 관리자 진입 동작은 수정하지 않음
- Preview 빌드/화면 검증 대기, 운영 반영 없음


## 2026-11-13 메인 헤더 정렬 및 블로그 버튼 색상 조정
- 한글·영문 메인 공통 헤더 내비게이션을 세로 중앙 정렬하고 링크별 최소 높이/라인 높이를 통일
- 블로그 강조 버튼 배경을 진한 네이비에서 연한 블루그레이로 변경하고 글자색 대비 조정
- 모바일 내비게이션 높이 영향은 최소화
- 작업 브랜치 `fix/header-nav-alignment`; 빌드 및 화면 검증, 운영 반영 대기


## 2026-11-14 네이버 서치어드바이저 소유확인 메타태그 운영 확인
- 사용자가 제공한 네이버 소유확인 코드가 `app/layout.tsx`의 `metadata.verification.other`에 등록되어 있음 확인
- 운영 사이트 `https://utilwise.kr` 및 `https://utilwise.kr/en`의 실제 응답 HTML head 메타데이터에서 동일한 `naver-site-verification` 값 노출 확인
- 한국어·영어 전체 페이지에 공통 적용되는 RootLayout 메타데이터이므로 중복 삽입하지 않음
- **확인 범위:** 메타태그의 운영 사이트 출력 확인 완료. 네이버 서치어드바이저 계정에서 소유확인 완료 상태인지 여부는 별도 확인 대상

## 2026-11-14 블로그 본문 이미지 편집 개선 (PR #20)
- 관리자 편집기에서 본문 이미지 선택 및 모서리 드래그 너비 조절 지원
- 선택 이미지 자르기: 위치와 영역을 조절해 WebP로 업로드하고 본문 이미지 교체
- 편집기 및 공개 게시글 본문 기본 가운데 정렬 적용
- 기존 Markdown 이미지 너비/정렬 메타데이터, R2 업로드 경로 및 게시글 데이터 구조 유지
- 변경 범위: `components/AdminBlogManager.tsx`, `app/globals.css`, 관련 프로젝트 문서
- 운영 반영 전 빌드 및 실제 관리자 편집·저장 동작 확인 필요


## 2026-11-14 AI 배경 제거 도구 UX·속도 개선
- 이미지 선택 직후 최대 640px 저해상도 분석을 실행하고 제거 예상 영역을 붉은 오버레이로 표시
- 사용자가 예상 영역을 확인한 뒤 원본 파일로 고화질 배경 제거를 실행하도록 단계 분리
- 모델 파일 다운로드 진행률과 분석/최종 처리 단계를 구분해 표시. 추론 중에는 측정 가능한 퍼센트가 없으므로 진행 애니메이션 사용
- WebGPU 지원 브라우저에서는 WebGPU를 우선 시도하고 실패하면 WASM으로 폴백. 기존 브라우저 캐시 및 로컬 처리·개인정보 보호 유지
- 변경 파일: components/BackgroundRemover.tsx, app/globals.css 및 프로젝트 문서
- 자동 빌드 및 실제 브라우저(Chrome/Safari, WebGPU/WASM) 검증 후 운영 기능 완료 판정


## 2026-11-14 블로그 전체 이미지 정사각형 표시 수정
- 실제 운영 main 브랜치의 BlogFeed 및 BlogArticle 클래스에 맞춰 최종 CSS 우선순위 재정의
- 대표글, 인기글, 전체글, 상세 페이지 대표 이미지 모두 1:1 비율 강제
- object-fit: contain 및 중앙 정렬로 정사각형 원본 이미지 상하가 잘리지 않게 표시
- 기존 고정 높이, 모바일 4:3 규칙, 장식 배경 및 hover 확대 효과 제거
- 변경 파일: app/globals.css. GitHub Actions 빌드 및 운영 화면 확인 대기


## 2026-11-14 배경 제거 예상 영역 합성 오류 및 미리보기 속도 수정
- 원인: 예상 영역 캔버스에서 putImageData로 반투명 붉은 픽셀을 원본 캔버스에 직접 기록해 알파 블렌딩이 되지 않고 원본이 어둡게 가려짐
- 수정: 별도 오버레이 캔버스에 마스크를 기록한 뒤 drawImage로 원본 위에 합성
- 예상 영역 분석용 임시 이미지 최대 변 길이를 640px에서 448px로 줄여 1차 분석 시간 및 메모리 사용 감소
- BEN2 모델의 실제 분할 정확도 자체는 별도 모델 비교/실기기 테스트가 필요하며, 이번 변경으로 인식률이 개선됐다고 단정하지 않음


## 2026-11-15 AI 배경 제거 모델 BiRefNet Lite 교체
- 기존 BEN2-ONNX를 shozebDev/birefnet-lite-512-onnx로 교체
- Transformers.js image-segmentation 파이프라인 사용, WebGPU 우선 및 WASM 폴백
- WebGPU/WASM 모두 FP16 가중치 모델 선택
- 세그멘테이션 마스크를 투명 PNG 마스크로 변환하고 원본 이미지 알파 채널에 적용
- 모델 카드상 512x512 입력, FP16 모델 약 100MB. 실제 속도·인식률은 운영 브라우저와 기기별 실측 전까지 개선 완료로 단정하지 않음
- 변경 파일: components/BackgroundRemover.tsx 및 프로젝트 문서
- 빌드/배포 및 실기기 테스트 대기


## 2026-11-15 텍스트 음성 변환기 운영 반영 (페이지·홈 연결 확인)
- PR #25 병합 완료: `a7bc2d579c4180a449b65d009b48f4d3f1a58b39`
- 한국어 `/text-to-speech`, 영어 `/en/text-to-speech` 운영 라우트 구현 및 한국어·영어 메인 홈페이지 카드 연결
- 운영 한국어 페이지 브라우저 확인 완료: 404 없이 입력창, 6개 언어, 10개 음성, 속도·품질 설정 및 엔진 로드 버튼 표시
- 한국어 메인 카드 `텍스트 음성 변환기` → `/text-to-speech`, 영어 메인 카드 `Text to Speech Converter` → `/en/text-to-speech` 연결 확인
- 최초 모델 다운로드 안내 약 398MB. 이번 점검에서는 페이지/내비게이션만 확인했으며 실제 모델 다운로드·음성 생성 및 모바일 메모리 검증은 미완료
- WAV 다운로드 지원, MP3 다운로드는 미구현


## 2026-11-15 텍스트 음성 변환기 운영 반영 (페이지·홈 연결 확인)
- PR #25 병합 완료: `a7bc2d579c4180a449b65d009b48f4d3f1a58b39`
- 한국어 `/text-to-speech`, 영어 `/en/text-to-speech` 운영 라우트 구현 및 한국어·영어 메인 홈페이지 카드 연결
- 운영 한국어 페이지 브라우저 확인 완료: 404 없이 입력창, 6개 언어, 10개 음성, 속도·품질 설정 및 엔진 로드 버튼 표시
- 한국어 메인 카드 `텍스트 음성 변환기` → `/text-to-speech`, 영어 메인 카드 `Text to Speech Converter` → `/en/text-to-speech` 연결 확인
- 최초 모델 다운로드 안내 약 398MB. 이번 점검에서는 페이지/내비게이션만 확인했으며 실제 모델 다운로드·음성 생성 및 모바일 메모리 검증은 미완료
- WAV 다운로드 지원, MP3 다운로드는 미구현


## 2026-11-15 블로그 메인 섹션 소개 문구 정리
- 한국어·영어 블로그 메인에서 인기글, 전체글, 콘텐츠 검색 섹션 제목 옆의 보조 소개 문구 제거
- 섹션 제목과 카드, 검색·정렬·카테고리 필터 기능은 유지
- 작업 브랜치 `ui/remove-blog-section-intros`; 빌드 및 운영 배포 검증 대기


## 블로그 편집기 이미지 기능 개선 (검증 대기)
- 핵심·연관 검색어 입력 UI와 발행 전 체크 항목 제거. 기존 저장된 태그 데이터는 보존한다.
- 본문 이미지의 네이티브 드래그 충돌을 막고 이미지 크기 조절 포인터 영역을 확대했다.
- 크기 조절 중 불필요한 본문 동기화를 제거하고 저장 시 편집 DOM의 최신 내용을 직접 저장한다.
- 이미지 자르기는 이미지 decode 완료 후 원본 픽셀 크기와 자르기 경계를 검증해 Canvas 처리한다.


## 네이버 브랜드 검색 색인 점검
- 운영 페이지에서 robots allow, index/follow, Naver verification meta, sitemap 119 URLs 확인.
- `site:utilwise.kr` 검색 결과 없음. 홈 title/description 및 OG/Twitter 메타에 한글 브랜드명 '유틸와이즈'를 명시하도록 main에 반영.
- 네이버 수집 요청은 접수 기록만 확인되며 색인 완료는 미확인. 서치어드바이저 사이트 진단(색인/수집제한/색인제외) 추가 점검 필요.


## 네이버 수집 제한 favicon 오류 수정
- 2026-11-15 네이버 진단 상세에서 `https://utilwise.kr/favicon.ico`가 HTTP 400으로 수집 제한된 것을 확인했다(갱신시각 2026-11-07 14:55:48).
- 현재 운영 URL은 `/favicon.ico`, `/favicon.svg` 모두 404였음.
- `app/favicon.ico/route.ts`를 추가해 `/favicon.ico`에서 브랜드 SVG를 HTTP 200으로 반환하도록 수정했다. 운영 배포 후 응답 및 네이버 재수집을 확인해야 한다.


## 2026-11-16 관리자 블로그 임시저장 검토·발행 UX 개선 (PR 검증 대기)
- 작업 브랜치: `feature/blog-draft-review-publish`
- 관리자 게시글 목록에 전체/임시저장/발행/보관 상태 필터와 상태별 개수 표시 추가
- 임시저장 글에 `검토 후 발행` 버튼 추가. 버튼은 편집기를 미리보기 모드로 열고 상태를 발행으로 준비하지만, 사용자가 `저장하고 발행`을 누르기 전에는 공개하지 않음
- 미리보기 화면에 대표이미지를 함께 표시해 발행 전 제목·본문·대표이미지를 확인 가능
- 기존 게시글 API, D1/R2 구조 및 공개 게시글 데이터는 변경하지 않음
- **검증 대기:** GitHub Actions 빌드, 관리자에서 임시저장 필터·검토 미리보기·대표이미지·발행 확인, 모바일 레이아웃, 공개 URL 및 RSS/사이트맵 반영 확인 후 병합·배포

## 2026-11-17 블로그 본문 내 도구 버튼 삽입 기능
- 글쓰기 편집기에서 실제 UTILWISE 계산기·온라인 도구를 커서 위치에 버튼 형태로 삽입
- 본문에는 `[[tool:도구ID]]` 토큰을 저장하고 공개 Markdown 렌더러에서 허용된 도구 registry 경로로 버튼 렌더링
- D1 스키마 변경 없이 기존 게시글 본문 저장 구조 재사용
- 한국어·영어 라벨과 언어별 도구 경로 지원
- 작업 브랜치 `feature/blog-inline-tool-buttons`; 빌드 및 Preview 검증 전 운영 미반영


## 2026-11-17 연말정산 환급액 간편 계산기 (개발 브랜치)
- 작업 브랜치: `feat/year-end-tax-estimator`
- 한국어 페이지 `/year-end-tax` 및 `components/YearEndTaxCalculator.tsx` 추가
- 필수 입력을 연간 총급여, 비과세 급여, 연간 원천징수 소득세, 기본공제 대상 가족 수로 단순화하고 국민연금·연금저축/IRP는 선택 입력으로 제공
- 2026년 귀속 근로소득공제, 기본공제, 국민연금 본인 부담액, 누진세율, 근로소득세액공제, 연금계좌 세액공제를 반영
- 신용카드·보험료·의료비·교육비·월세·주택자금·기부금·자녀 등 미입력 공제는 반영하지 않고 결과에 한계를 명시
- 입력값은 브라우저 내에서만 계산하며 서버 전송 없음
- 한국어 메인 계산기 목록 및 sitemap에 페이지 연결
- 공식 기준 출처: 국세청 연말정산 세액계산방법·근로소득공제, 소득세법 제59조
- **검증 대기:** GitHub Actions production build, 미리보기 배포, 실제 계산 시나리오 및 모바일 화면 확인. main 병합 및 운영 배포 없음


## 2026-11-17 연말정산 계산기 검증 보완
- 연간 총급여 입력 설명을 비과세 급여 포함 총액으로 명확히 수정
- 건강보험·장기요양보험·고용보험 근로자 부담액을 선택 입력으로 추가하고 과세표준에서 공제
- 영어 계산기 페이지가 없는 상태에서 `/en/year-end-tax`가 사이트맵에 노출되지 않도록 제외
- 공식 국세청 자료와 2026년 시행 소득세법을 대조해 계산 범위 및 미반영 공제 안내 재확인


## 최근 수정 — 2026-11-17
- 메인 페이지 문서·텍스트 도구 목록의 텍스트 음성 변환기 중복 등록을 1개로 수정. PR 병합 및 운영 배포 확인 필요.


## 2026-11-18 사이트맵·도구 경로 자동 검증 추가 (PR 검증 대기)
- 현재 구조 확인 결과: 블로그 게시글은 `listPublishedPosts`로 동적 수집하지만, 계산기·온라인 도구 경로는 `app/sitemap.ts`의 배열에 수동 등록하는 방식.
- `lib/tools/registry.ts`의 도구 27개 경로를 기준으로 한국어 페이지 파일 존재, 사이트맵 경로 등록, 중복 경로 여부, 영어 페이지 또는 영어 동적 라우트 존재를 검사하는 `scripts/check-sitemap-tools.mjs` 추가.
- `npm run check:sitemap-tools` 명령 추가 및 GitHub Actions Build Check에서 Next.js 빌드 전에 자동 실행하도록 연결.
- 한국 전용 연말정산 도구의 영어 페이지 제외 정책은 기존대로 유지.
- 작업 브랜치: `seo/automated-sitemap-route-check`.
- **미완료:** CI에서 경로 검사와 Next.js 빌드 실행 결과 확인, 운영 사이트맵 URL 및 중복 여부 재확인, PR 검토/병합.


## 도구 사용량 분석 시스템 (2026-11-21)
- 작업 브랜치: `feat/tool-usage-analytics` (PR/빌드 검증 대기)
- 관리자 페이지: `/admin/blog/usage`; 기존 블로그 관리자 세션을 재사용하고 관리자 메뉴에 링크 추가.
- 집계 기준: 날짜별 실제 실행(`run`) 및 테스트 완료(`complete`)만 전체 사용량에 포함. 테스트 시작(`start`)은 완료율 계산용 별도 지표.
- 조회: 최근 7일/30일/전체 기간, 날짜별 추이, 도구 TOP 20, 카테고리별·언어별 사용량.
- 저장: D1 `tool_usage_events`, KST 날짜 기준, UUID 이벤트 중복 방지. 답변·입력값·결과·IP·방문자 식별자는 저장하지 않음.
- 초기 추적 범위: 한국어/영어 MBTI, 빅파이브, EQ, 일반 심리테스트, 욕망/미러 테스트, 좀비 생존 테스트의 시작 및 완료 이벤트.
- 한국어 공통 계산기(면적, 대출, 중개수수료, 급여, 퇴직금, 저축, 유류비, 부가세, 전월세, DSR 등)와 영어 동적 계산기는 입력 변경 후 포커스를 벗어날 때 짧은 입력 중단 구간을 거쳐 `run` 이벤트를 집계. 입력값은 전송하지 않음.
- 부피/날짜/팁 계산기 등 별도 컴포넌트 및 일반 온라인 도구는 아직 실행 이벤트 연결이 남아 있음. 해당 기능은 연결 완료 전 사용량 통계에 나타나지 않음.
- D1 migration `0004_tool_usage_analytics.sql` 적용 필요. 미적용 시 API는 503을 반환하며 공개 테스트 기능은 계속 동작.
- 검증 결과: GitHub Build Check 성공, OpenNext Preview 빌드 성공, Preview D1 migration 적용 성공, Preview Worker 배포 성공, 한국어·영어 블로그 smoke test 성공.
- 미완료 검증: 실제 브라우저에서 관리자 화면 로그인/표시, 테스트 및 온라인 도구 이벤트의 D1 저장/날짜별 집계, 비관리자 API 401 확인.
- 운영 main 병합 및 운영 Worker 배포는 하지 않음. 실제 관리자/통계 검증 후 별도 승인 필요.


## 2026-11-21 관리자 도구별 상세 사용량 조회 개선
- 후속 작업 브랜치 `feat/tool-usage-detail-breakdown`에서 세부 도구별 사용량 조회 UI를 추가.
- 카테고리 필터: 전체, 계산기, 온라인 도구, 성격테스트, 심리테스트.
- 각 개별 도구별 전체 실행 수 및 한국어/영어 실행 수 표시. 테스트는 시작 이벤트 수도 표시.
- 기존 API가 반환하는 도구 ID별 집계 데이터를 활용하며 DB migration 및 개인정보 수집 범위 변경 없음.
- **검증 대기:** Build Check, Preview/운영 배포 및 실제 도구별 통계 표시 확인.

## 2026-11-21 모바일 계산기 입력 기반 집계 개선
- 한국어 공통 계산기 및 영어 동적 계산기의 사용량 추적을 blur 의존 방식에서 입력 후 700ms debounce 방식으로 변경.
- 입력이 시작되고 700ms간 멈추면 포커스 이동 없이 `run` 이벤트 전송. 한 페이지 방문에서 최초 1회만 집계해 입력칸별 중복 카운트를 방지.
- 입력값 자체는 전송하지 않음.
- **검증 대기:** Build Check 및 모바일 실사용에서 입력 중 포커스 유지 상태의 이벤트 집계 확인.

## 2026-11-21 관리자 개별 도구 0회 표시 개선
- API가 이벤트가 발생한 도구만 반환하던 문제를 수정 중. 도구 registry 전체(계산기·온라인 도구)와 성격/심리테스트를 기준으로 0회 데이터까지 포함.
- 세부 도구 목록은 카테고리 필터별 전체 목록을 표시하고, 인기 TOP 20은 사용 이력이 있는 도구만 유지.
- **검증 대기:** Build Check, 운영 배포 및 관리자 페이지에서 0회 포함 개별 도구 목록 확인.


## 2026-11-25 블로그 사이트맵·태그 아카이브·방문자 지표 개선 (작업 브랜치)
- 사이트맵의 블로그 게시글 조회 상한을 언어별 50개에서 50,000개로 확대. Google XML sitemap 단일 파일 URL 한도 내에서 발행 글 누락 방지.
- 공개 게시글의 태그를 실제 링크로 출력하고 `/blog/tag/[tag]`, `/en/blog/tag/[tag]` 서버 렌더링 아카이브 페이지 추가.
- 발행 글 2개 이상인 태그만 태그 아카이브 URL을 사이트맵에 포함해 얇은 페이지 색인 확대를 억제.
- 태그 JSON이 잘못된 레코드는 JSON 유효성 검사 후 빈 배열로 처리해 조회 오류 방지.
- 홈페이지 방문자 통계의 `24H` 라벨을 `TODAY`로 변경. 수치도 한국시간 자정 이후 완료된 시간 단위 페이지뷰로 계산하도록 API 변경(새로고침·재방문 포함, 현재 진행 중인 시간은 제외).
- TOTAL 누적 집계 및 R2 일별 스냅샷 저장 방식은 유지.
- **검증 대기:** PR Build Check/Next.js build, Cloudflare GraphQL 시간별 조회 실제 응답, 사이트맵 URL 및 태그 아카이브 운영 HTML, 홈페이지 TODAY 숫자 표시, 운영 배포.

- 추가 점검: 기존 `check-visitor-analytics.mjs`가 24H/browserMap 기준을 강제하고 있어 TODAY/hourly pageViews 기준으로 테스트 스크립트도 함께 갱신. Cloudflare 시간별 집계 쿼리는 `sum { pageViews }` 형태로 단순화하고 중복 집계 코드를 제거.
- GitHub 커밋 상태/Actions 조회 결과 해당 커밋의 자동 워크플로 실행이 확인되지 않아 빌드 성공으로 간주하지 않음. PR #72는 빌드 검증 전 상태 유지.
