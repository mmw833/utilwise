## 2026-12-24
- Production Deploy에서 Worker 배포 이후 선택적 favicon cache purge가 401로 실패해 전체 배포 결과가 실패로 표시되던 문제를 보완하는 PR 생성. 캐시 purge 오류는 warning 처리하고 배포 성공/실패와 분리.

## 2026-12-24
- 영문 연봉 실수령액 계산기의 2027년 사회보험료율을 업데이트하는 PR #86 생성 및 Build Check 성공. 한국어 계산기와 동일한 근로자 부담률을 적용.

## 2026-12-24
- 연봉 실수령액 계산기를 2027년 확정 사회보험료율 기준으로 업데이트하는 PR 생성: 국민연금 근로자 5.0%, 건강보험 3.595%, 장기요양보험 건강보험료 대비 13.90%, 고용보험 근로자 0.9%.
- 공식 출처 및 2027년 적용 기준 안내를 보강.

## 2026-12-24
- 애드센스 콘텐츠 품질 개선 1차: PDF 도구 6종의 한국어·영어 안내를 기능별 사용 절차, 사례, 제약사항, FAQ 중심으로 보강하는 PR 생성.
- PDF 처리 기능과 계산 로직은 변경하지 않고 콘텐츠 표시만 보완.

## 2026-12-13 AdSense 코드 재등록
- `app/layout.tsx`의 공통 `<head>`에 사용자가 제공한 Google AdSense 스크립트를 다시 등록.
- `next/script`의 `beforeInteractive` 전략으로 전체 페이지에 공통 적용하고 기존 Naver 인증/SEO 설정은 유지.
- CI 및 Cloudflare 운영 배포 검증 대기.

## 2026-12-13 기존 Google AdSense 태그 제거
- `app/layout.tsx`의 기존 `adsbygoogle.js` 스크립트 로드 및 `next/script` import를 제거.
- Naver 사이트 인증, SEO 메타데이터, 공통 레이아웃 및 방문자 추적 기능은 유지.
- 새 AdSense 코드를 발급받아 재등록하기 전까지 사이트 공통 레이아웃에서 기존 게시자 ID를 불러오지 않도록 정리. `ads.txt` 등 별도 파일은 기존 저장소에서 발견되지 않아 변경하지 않음.
- **검증 상태:** 코드 변경 및 정적 문자열 확인 완료. GitHub Actions 빌드 및 실제 운영 반영은 PR 검증/병합 후 확인 필요.

## 2026-11-29 — 방문자 TODAY/TOTAL 페이지뷰 집계 누락 방지
- TODAY 집계를 시간별 `browserMap.pageViews` 합산에서 시간별 `httpRequests1hGroups.sum.pageViews` 직접 합산으로 변경. UTC 기준 최근 24시간의 완료된 UTC 1시간 버킷 24개를 사용하고 현재 진행 중인 시간은 제외.
- 전체 pageViews 필드를 사용해 브라우저 유형 매핑에 포함되지 않은 요청의 페이지뷰가 빠질 가능성을 제거.
- Cloudflare 응답의 HTTP/GraphQL 오류, Zone 누락/중복, 비정상 값, 중복·범위 밖·시간 정렬 오류를 검사하고 오류 시 잘못된 숫자 대신 503 반환.
- TOTAL은 2026-11-17부터 오늘까지 날짜별 스냅샷을 하나씩 재조정. R2 customMetadata에 날짜와 pageViews를 함께 기록하고 목록 페이지네이션으로 장기 누적 합산 비용을 낮춤. 기존 본문만 저장된 스냅샷은 조회 시 metadata 형식으로 자동 전환. 일시적인 Cloudflare row 누락 시 기존 저장값을 보존하고, 이후 데이터가 확인되면 같은 날짜 키를 갱신해 중복 없이 반영.
- 화면 안내, 회귀 검사, AGENTS/DEVELOPMENT/PROJECT_STATUS 문서를 집계 기준에 맞게 갱신.
- GitHub Actions scheduled workflow를 추가해 매일 06:17 UTC에 운영 API를 호출하고, 홈페이지 방문이 없어도 TOTAL의 날짜별 R2 스냅샷을 갱신. 수동 실행도 지원.
- **CI 검증 완료:** GitHub Actions Build Check #934에서 사이트맵/도구 경로, 방문자 분석 회귀 검사, 도구 사용량 검사 및 Next.js production build 모두 성공. **운영 검증 대기:** Cloudflare 실계정 GraphQL/R2 데이터 대조, 운영 API·화면 확인은 별도 필요.

## 2026-11-28 — 도구 사용량 집계 누락·오분류 보완
- `pdf-compress`를 API 온라인 도구 분류 목록에 추가해 PDF 압축 사용량이 계산기로 잘못 분류되지 않도록 수정.
- QR 코드 사용량 기록 시점을 다운로드 클릭에서 QR 이미지 생성 성공으로 변경. QR 미리보기만 생성하고 다운로드하지 않은 이용도 집계하며 다운로드 클릭으로 인한 중복 기록을 방지. 입력 중 자동 재생성되는 QR 특성을 고려해 성공 후 700ms 디바운스하고, 후속 입력 시 이전 집계를 취소해 한 번의 입력 과정이 여러 회로 부풀려지지 않도록 보완.
- 회귀 검사에서 15개 온라인 도구 ID가 서버 분류 목록에 모두 등록되어 있는지, QR 생성 성공 후 700ms 디바운스 이벤트가 연결되는지 확인하도록 강화. 기존 PDF 압축 오분류 이벤트는 D1 migration으로 온라인 도구 카테고리로 정정하고, 관리자 API의 도구/언어별 집계에서 복수 category 행도 합산하도록 보완.
- D1 스키마와 기존 저장 데이터는 변경하지 않음. 과거 잘못 분류된 데이터는 소급 수정하지 않음.
- PR #77 병합 및 Build Check/Next.js production build 성공. Production Deploy #142에서 D1 migration과 Worker 배포 성공(Worker version `cac89722-5b20-4140-be71-6ae77034ab32`). 후속 favicon purge는 Cloudflare API 401로 실패했으나 Worker 배포와는 별개. 700ms 디바운스 회귀 검사는 PR #78에서 추가 검증 중이며, 실제 이벤트 POST/D1 저장·관리자 화면 대조는 아직 미확인.

## 2026-11-27 — PDF 압축 도구 추가 (검증 대기)
- `pdf-compress` 도구 ID 및 `/pdf-compress`, `/en/pdf-compress` 페이지 추가.
- 기존 PDFTools 컴포넌트를 확장해 브라우저에서 PDF를 다시 저장하고 문서 메타데이터를 제거, PDF 구조를 최적화한 뒤 원본/결과 크기를 비교하도록 구현.
- 온라인 도구 허브와 sitemap에 한·영 경로 등록.
- 스캔 이미지 재인코딩은 지원하지 않으므로 이미지 중심 PDF는 압축률이 낮거나 없을 수 있음을 안내.
- 빌드 및 실제 PDF 테스트 전 운영 반영 완료로 간주하지 않음.

## 2026-11-27 방문자 TOTAL 일별 데이터 재조정
- 최초 1회 backfill에서 누락된 일별 row를 0으로 확정할 수 있는 구조를 제거.
- 매 API 갱신 때 2026-11-17부터 현재 UTC 날짜까지 Cloudflare 일별 pageViews를 다시 조회하고, 반환된 날짜별 R2 스냅샷을 갱신한 뒤 합산.
- stale baseline을 TOTAL 합산에서 제거하고, 현재 날짜의 일별 데이터가 없으면 불완전한 통계를 반환하지 않도록 변경.
- PR #74 병합 및 Build Check #905 성공. 운영 Worker 배포와 실제 Cloudflare 데이터 대조는 후속 확인 필요.

## 2026-11-27 방문자 TOTAL 일별 데이터 재조정
- 최초 1회 backfill에서 누락된 일별 row를 0으로 확정할 수 있는 구조를 제거.
- 방문자 API를 호출할 때마다 2026-11-17부터 현재 UTC 날짜까지 Cloudflare 일별 pageViews를 다시 조회하고, 반환된 날짜별 스냅샷을 R2에 갱신한 뒤 전체 누적값을 계산하도록 변경.
- stale baseline 합산을 제거해 TOTAL 계산을 날짜별 pageViews 스냅샷 합계로 단일화.
- 현재 날짜 데이터가 아직 준비되지 않았으면 통계 오류로 처리해 불완전한 합계를 노출하지 않도록 함.
- 빌드 및 운영 Cloudflare 데이터 대조는 후속 검증 필요.

## 2026-11-27 — 모바일 TODAY/TOTAL 방문자 표시 보완
- 모바일 헤더에서 방문자 통계를 별도 행으로 분리해 로고·언어 전환·메뉴와 공간 경쟁하지 않도록 개선.
- 320px 수준의 좁은 화면에서도 표시되도록 전체 너비와 우측 정렬 적용.
- PC 레이아웃 및 방문자 API/Cloudflare 집계/R2 데이터는 변경하지 않음.
- PR #73 병합 완료. GitHub Actions Build Check 및 Next.js 프로덕션 빌드 성공.
- 운영 배포와 실제 모바일 화면 확인은 별도 대기.

## 2026-11-27 — 모바일 TODAY/TOTAL 방문자 표시 보완
- 모바일 헤더에서 로고·언어 전환·메뉴와 한 줄에 공간을 나눠 쓰던 TODAY/TOTAL 통계를 별도 행으로 분리.
- 320px 수준의 좁은 화면에서도 숫자가 밀리거나 화면 밖으로 잘리지 않도록 전체 너비와 우측 정렬 적용.
- PC 헤더 및 방문자 API/Cloudflare 집계/R2 누적 데이터는 변경하지 않음.

## 2026-11-25 — 도구 사용량 이벤트 전송 안정성 보완
- 계산기 입력 변경 및 실시간 계산은 운영 `/area`에서 정상 확인.
- 운영 D1 migration과 Worker 배포는 성공했으며 Production Deploy #131의 마지막 favicon 캐시 purge만 실패.
- 사용 이벤트 전송 함수가 실패 응답을 무시하던 부분을 개선: fetch HTTP/네트워크 실패 시 동일 이벤트 ID로 sendBeacon 보조 전송, 콘솔 오류 기록 추가.
- 중복 전송은 D1 event_id 기본키와 INSERT OR IGNORE로 방지.
- **검증 대기:** 변경 코드 배포 후 POST HTTP 응답과 D1 레코드 증가 확인. 자동화 브라우저가 DevTools 네트워크 상세를 제공하지 않아 이전 이벤트의 실제 전송 성공 여부는 확정하지 못함.

## 2026-11-25 — 영문 이미지 압축 글 모바일 가독성 개선
- 발행된 영문 이미지 압축 글의 문장과 문단을 모바일 화면에 맞게 짧고 자연스럽게 재구성.
- 제목, slug, 공개 상태, SEO 메타데이터, 대표 이미지, 카테고리/태그 및 이미지 압축·리사이즈 도구 버튼은 유지.
- 기존 글 ID와 translation group을 사용해 새 글을 만들지 않고 기존 게시글 본문을 수정.
- 블로그 Agent Relay에 인증된 게시글 조회 및 기존 글 수정 시 발행 상태/대표 이미지 키 보존 기능 추가.
- GitHub Actions 저장 성공 후 재조회로 게시 상태, 본문, 대표 이미지 및 도구 버튼 유지 확인.

## 2026-11-25 방문자 표시 라벨 정정
- 방문자 수 조회 기준과 숫자 표시를 기존 최근 24시간 페이지뷰 방식으로 복원.
- 화면의 `24H` 문구만 `TODAY`로 변경하고 TOTAL 표시 유지.
- 한국시간 자정 기준 시간별 집계 변경은 취소.
- 블로그 sitemap 및 태그 아카이브 SEO 변경은 유지.

## 2026-11-25 — 방문자 통계를 재방문 포함 페이지뷰로 변경
- 고유 IP 수가 아닌 페이지뷰를 집계하도록 변경해 새로고침과 반복 방문을 포함.
- 홈 헤더 `24H`는 UTC 기준 최근 24개 완료 시간의 페이지뷰 합계, `TOTAL`은 2026-11-17부터 일별 페이지뷰 누적을 표시.
- 기존 unique-IP 데이터와 혼합되지 않도록 R2 별도 저장 경로 및 일회성 페이지뷰 재보정 추가.
- Build Check 성공. Cloudflare 시간별 집계는 `sum.browserMap.pageViews`를 합산하도록 수정했으며, 실계정 응답·R2 backfill·Preview/운영 표시 확인은 남아 있음.

## 2026-11-21 — favicon 캐시 후속 조치
- 운영에서 PNG/Apple 아이콘은 정상 제공되고 /favicon.ico는 cache-busting query가 있을 때 실제 ICO로 표시되는 것을 확인.
- /favicon.ico의 이전 캐시 응답 재사용 가능성에 대응해 정적 파일 응답에 Cache-Control: no-store를 지정하고, 운영 배포 후 Cloudflare에서 해당 URL만 선택적으로 purge하도록 workflow 보완.
- 네이버 재진단은 캐시 없는 기본 URL 응답을 확인한 뒤 진행.

## 2026-11-21 — favicon 정적 파일 및 메타데이터 경로 복구
- Next.js 빌드 라우트에 포함되지 않던 `app/favicon.ico/route.ts`를 제거하고 `public/` 정적 아이콘으로 전환.
- ICO, 16x16/32x32 PNG, Apple Touch Icon 및 manifest를 추가하고 `app/layout.tsx` 메타데이터 경로와 일치시킴.
- Preview 브라우저에서 5개 리소스가 정상 표시되는 것을 확인. 운영 응답 및 네이버 재진단은 배포 후 확인 예정.

## 2026-11-21 — Cloudflare 방문자 통계 일별 집계 오류 수정
- `httpRequests1hGroups(limit: 1)`가 하루 전체가 아니라 한 시간 그룹만 반환할 수 있는 문제를 확인.
- `httpRequests1dGroups`의 일별 `uniq.uniques`로 교체하고 집계 기준을 UTC 달력일로 명확히 표시.
- 기존 R2 날짜별 스냅샷을 2026-11-17부터 일별 롤업 데이터로 한 번 재보정하도록 추가.
- 방문자 통계 조회가 다시 시간별 그룹으로 바뀌지 않도록 자동 검사 및 Build Check 단계 추가.
- PR 및 운영 GraphQL/R2/API 검증 대기.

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

## 2026-11-18 — 운영 배포 경로 단일화 및 재배포 트리거
- Cloudflare Worker 배포 이력에서 GitHub main 자동 배포(`#59`, version `ff3f77c6`) 이후 Wrangler 수동 배포(version `56fc1bf0`)가 다시 운영 활성 버전으로 올라온 것을 확인.
- 현재 활성 수동 배포에는 Git 커밋 SHA가 없어 main 코드와 운영 코드의 일치 여부를 추적할 수 없었음.
- Production Deploy workflow에 `workflow_dispatch`를 추가해 최신 main을 변경 커밋 없이 공식 배포 경로로 재실행할 수 있도록 함.
- 이후 운영 배포는 GitHub Actions Production Deploy를 기준으로 확인하고, 수동 Wrangler 배포를 혼용하지 않도록 함.
- 배포 후 실제 HTML의 canonical/robots를 검증하기 전까지 SEO 수정 완료로 처리하지 않음.

## 2026-11-18 — MBTI 결과 페이지 robots/canonical 후속 보완
- 결과 URL 전용 한·영 layout에 `noindex, follow` 및 Googlebot noindex 명시.
- 한·영 MBTI 결과 canonical을 `utilwise.kr` 절대 URL로 고정.
- sitemap 검사 스크립트에서 결과 layout noindex와 canonical 도메인 검증.
- PR #58 배포 후 실제 HTML에서 기존 `index, follow` 및 `utilwise.com` canonical이 확인되어 추가 보완.
- 운영 raw HTML 재검증 전까지 완료 처리하지 않음.

## 2026-11-18 — 크롤링 효율 개선
- 개인별 MBTI 결과 페이지(한국어·영어 32개)를 사이트맵에서 제외하고 해당 페이지에 noindex, follow 적용.
- MBTI 검사 소개/시작 페이지는 검색 유입 대상이므로 사이트맵에 유지.
- sitemap 자동 검사에 결과 URL 제외 및 양 언어 noindex 규칙 추가.
- 기존 계산기·온라인 도구·블로그 주소, robots.txt 허용 정책은 변경하지 않음.
- PR 및 빌드 검증 대기.

## 2026-11-18 — Google Search Console 색인 검사 및 운영 배포 확인
- PR #56 병합 후 Build Check 및 Production Deploy 성공, Cloudflare Worker 배포와 D1 마이그레이션 완료.
- 운영 sitemap 123개 URL 확인, robots.txt 및 영어 홈페이지 canonical/index 설정 확인. 기존 sitemap 재제출.
- /area, /loan, /brokerage, /severance 색인 요청 접수 확인. 홈은 이미 색인됨.
- /salary, /dsr, /blog 실시간 검사에서 크롤링/가져오기/색인 허용 모두 정상. 색인 요청 최종 접수 확인은 일부 미확보.
- 색인 요청은 등록 보장이 아니며 Google의 실제 색인 결과를 추후 재확인해야 함.
## 2026-11-18 — Google 크롤링 및 사이트맵 점검
- Search Console 색인 현황과 `/area` URL 검사를 확인하고, 운영 공개 HTML·robots.txt·sitemap을 비교 점검.
- sitemap의 중복 `/text-to-speech` 선언 제거 및 최종 URL 단위 중복 방지 로직 추가.
- 영어 메인 페이지의 중복 Text to Speech 카드 제거.
- 색인 미생성 107개가 기술적 차단 때문이라고 단정할 수 없으며, 크롤링 일정과 페이지 품질/선택 문제는 별도 모니터링.

## 2026-11-18 블로그 본문 도구 버튼 삽입 기능 개선 (검증 대기)
- 관리자 글쓰기에서 도구를 기본 자동 선택하지 않고, 검색어로 찾은 뒤 직접 선택하도록 변경
- 선택한 도구를 커서 위치에 삽입하며, 편집기에서도 버튼 형태의 토큰으로 표시
- 편집기 HTML ↔ Markdown 변환에서 도구 토큰을 보존해 저장/재편집 시 누락되지 않도록 수정
- 공개 본문은 기존 `[[tool:id]]` 렌더링을 재사용해 선택한 도구의 실제 페이지로 연결
- registry의 27개 도구 경로가 한/영 페이지 파일에 존재하는지 저장소 트리로 확인
- 기존 게시글 데이터, 도구 기능, 공개 버튼 렌더링 방식은 유지
- **미완료:** Build Check, 편집기 저장→재편집→공개 화면 버튼 링크 E2E 확인

## 2026-11-17
- 블로그 인기글 영역의 대표글 썸네일을 정사각형(1:1)으로 변경하고 이미지 전체가 보이도록 `object-fit: contain` 적용. PC·모바일 공통 반영.
## 2026-11-17 블로그 인기글 대표 콘텐츠 레이아웃 개선
- 관리자에서 지정한 기존 대표글을 인기글 영역의 대형 콘텐츠로 표시하도록 연결
- 우측에는 조회수 기준 인기글을 최대 4개 순위형 목록으로 표시하고 대표글 중복 제거
- 별도 대표글 섹션 제거, 전체글 최신순 3열 카드 구성 유지
- 한국어·영어 블로그 공통 적용, 기존 데이터 및 관리자 설정 기능 변경 없음
- 빌드/운영 배포 검증 대기

## 2026-11-17 문서·텍스트 도구 중복 항목 제거
- 한국어·영어 문서/텍스트 도구 페이지의 중복 텍스트 음성 변환기 카드 제거
- 페이지 하단 설명의 중복 음성 변환 항목도 정리
- 도구 기능과 URL은 변경하지 않음
- GitHub Actions 빌드 및 운영 배포 검증 대기

## 2026-11-17 대표글 지정 기능 전체 게시글 적용 및 운영 배포 (PR #48)
- 관리자에서 임시저장·발행·보관 게시글 모두 대표글 설정 가능하도록 UI 제한 제거
- 서버 대표글 조회/갱신에서 발행 상태 제한 제거. 언어별 대표글은 1개만 유지
- 공개 블로그의 발행 게시글 필터는 유지해 미발행 글이 방문자에게 노출되지 않도록 함
- 대표글 API의 게시글 미발견(404)과 서버 오류(500) 구분 및 Worker 진단 로그 추가
- PR #48 병합 커밋: e53a70a3157b3ac93de6de589cce6f6d5be40cf2
- Next.js production build, Cloudflare Workers build, production Worker build/migrate/deploy workflow 모두 성공
- 운영 관리자 버튼 클릭 및 공개 대표글 표시 E2E는 별도 후속 확인 대상

## 2026-11-17 대표글 지정 대상 전체 게시글로 확대 (작업 브랜치)
- 관리자 UI에서 임시저장·발행·보관 게시글 모두 대표글 설정 가능
- 서버의 대표글 조회/갱신 조건에서 발행 상태 제한 제거
- 공개 블로그는 기존 발행 게시글 조회 조건을 유지해 미발행 글이 방문자에게 노출되지 않도록 함
- 빌드 및 관리자 실제 동작 검증 대기

## 2026-11-17 블로그 대표글 오류 진단 개선 (작업 브랜치)
- 대표글 지정 API에서 게시글 미발견과 D1/SQL 등 서버 예외를 구분하도록 변경
- 게시글 미발견은 404, 예상하지 못한 서버 오류는 500으로 응답하고 서버 로그에 진단 정보 기록
- 기존 게시글 데이터, 발행 상태, 대표글 지정 동작 자체는 변경하지 않음
- GitHub Actions Build Check #780 및 Next.js production build 성공
- 운영 환경 원인 확인 및 E2E 검증 대기

## 2026-11-17 Cloudflare 방문자 TOTAL 누적 방식 변경 (PR #44 작업 브랜치)
- 최초 1회 사용자 제공 최근 30일 고유 방문자 1,260명을 TOTAL 시작값으로 R2에 저장
- 이후 한국시간 날짜별 TODAY 고유 방문자 수를 R2 날짜 키에 저장하고 합산
- 동일 날짜 키를 덮어써 요청 중복으로 같은 날짜 방문자가 중복 합산되지 않도록 구성
- 날짜가 바뀌어 재방문한 사람은 해당 날짜 방문자로 다시 합산
- 기존 R2 버킷 재사용, D1 방문자 통계 조회·저장·fallback 없음
- 빌드, Cloudflare GraphQL 실응답, R2 권한/저장, 운영 화면 검증 대기
## 2026-11-16 블로그 글 텍스트 임시저장 연결 (PR #42)
- 대표 이미지 자동 전송 단계를 제외하고 텍스트 게시글만 전달하도록 GitHub Actions 수정
- 제목, 요약, 본문, SEO 제목/설명, 카테고리, 태그를 기존 게시글 API로 전달
- 저장 상태는 `draft`로 강제하며 자동 발행·수정·삭제는 수행하지 않음
- Actions 실행 결과는 Step Summary에 기록하며 대화 자동 회신은 미지원

## 2026-11-16 블로그 GitHub 자동 등록 릴레이 구현 (PR 검증 대기)
- 운영 배포와 분리된 전용 GitHub Actions 워크플로 추가
- blog-agent-request/** 요청 브랜치의 requests/post.json만 처리
- 선택 대표이미지를 기존 인증 API로 R2 업로드한 뒤 게시글을 D1에 임시저장(draft 강제)
- main 브랜치에 요청 파일을 쓰지 않고, 운영 배포 워크플로와 분리
- 설정 문서 추가: docs/blog-agent-github-relay.md
- GitHub Actions 결과 요약 출력 추가
- GitHub 저장소 Secret BLOG_AGENT_API_TOKEN 설정 및 실제 API E2E 검증 대기

## 2026-11-16 AI 블로그 에이전트 이미지 업로드 API 추가
- `POST /api/agent/blog/images`에 별도 Bearer 토큰 인증 적용
- 기존 R2 이미지 저장 구조 재사용, JPG/PNG/WebP/AVIF 지원 및 5MB 제한
- MIME 유형뿐 아니라 파일 시그니처도 검사하고 캐시 및 no-store 응답 헤더 적용
- 기존 관리자 세션 기반 이미지 업로드 API는 변경하지 않음
- 빌드, 인증 실패/성공, R2 실업로드 테스트 대기

## 2026-11-15 AI 블로그 관리 API 추가 (작업 브랜치)
- 관리자 세션과 분리된 `BLOG_AGENT_API_TOKEN` Bearer 인증 모듈 추가
- 게시글 조회 및 신규 등록/수정 전용 API 추가: `/api/agent/blog/posts`
- 초안/발행/보관 상태, 한국어·영어, 카테고리, 태그, SEO 필드 지원
- 삭제 API는 노출하지 않고 기존 D1 저장 로직 재사용
- Cloudflare Secret 설정, 빌드 및 보안/회귀 테스트 대기

## 2026-11-15 블로그 SEO 작성·발행 구조 개선
- 관리자 글쓰기 화면에 SEO 제목/설명 미리보기와 글자 수, 핵심·연관 검색어 안내, H2/H3·FAQ·이미지 ALT·공식 출처 체크리스트 추가
- SEO 제목이 저장 시 null로 덮어써지던 오류 수정 및 API 길이 검증 추가
- 게시글 페이지에 BlogPosting JSON-LD와 대표 이미지 ALT 적용
- 한국어 `/blog/rss.xml`, 영어 `/en/blog/rss.xml` RSS 피드 추가 (발행 게시글 최대 30개)
- 사이트맵의 게시글 lastModified를 마지막 수정일 기준으로 변경
- 기존 게시글 데이터와 본문 편집 기능은 유지

## 2026-11-15 인기 이미지 도구 2단계 SEO 및 내부 연결 개선
- 이미지 변환기 한·영 페이지에 HEIC·HEIF 검색 의도, 지원 형식/제한, 브라우저 처리 방식, FAQ를 구체화
- 이미지 OCR 한·영 페이지에 한국어·영어 지원, 15MB 제한, CDN 최초 다운로드, 인식 정확도 한계 및 개인정보 안내 보강
- 각 페이지의 FAQ와 일치하는 FAQPage JSON-LD 추가
- 이미지 변환기와 OCR 및 이미지 압축기/크기 조절기/텍스트 도구 사이의 관련 링크 추가
- 기능 컴포넌트와 변환·OCR 처리 로직은 변경하지 않음

## 2026-11-15 인기 도구 1단계 SEO 및 내부 연결 개선
- 배경 제거기 한국어·영어 페이지의 검색 의도에 맞춰 title, description, H1, 사용 사례, 지원 형식/용량/해상도, 개인정보 안내 및 FAQ를 보강
- 배경 제거기 양쪽 언어 페이지에 FAQPage JSON-LD 추가
- 배경 제거 결과 이후 이용할 수 있는 이미지 압축기, 크기 조절기, 이미지 변환기 내부 링크 추가
- 텍스트 음성 변환기 한국어·영어 페이지의 검색 문구, 사용 절차, 지원 언어, WAV 출력, 약 398MB 최초 모델 다운로드 안내 및 FAQ를 명확화
- TTS 양쪽 언어 페이지에 FAQPage JSON-LD 추가
- TTS 페이지에서 글자 수 세기 및 발표 시간 계산기로 내부 링크 연결
- AI 처리 컴포넌트와 음성 생성 로직은 변경하지 않음. 빌드/Preview/운영 QA 대기

## 2026-11-15 OCR 인식률 개선
- Tesseract.js 6.0.1 OCR 전 이미지 확대, 회색조 및 명암 보정 적용
- PSM 3 자동 레이아웃, PSM 4 단일 열, PSM 6 문서 블록, PSM 11 흩어진 텍스트 모드의 결과를 비교
- 신뢰도 차이가 작을 때 더 많은 글자를 포함한 결과를 우선해 짧은 결과만 선택되는 문제 완화
- 인식 진행률 표시 및 Worker/미리보기 URL 정리 로직 개선
- 한국어·영어 사용 가이드 업데이트
- GitHub Actions production build 성공; 첨부 이미지 기준 OCR 결과를 검토하고 레이아웃 비교 로직 추가
- 실제 브라우저의 한글/영문 OCR, 모바일 메모리 및 다운로드 동작은 배포 전 추가 확인

## 2026-11-15 AI 이미지 배경 제거 RawImage 입력 및 메모리 개선 운영 배포
- Transformers.js 파이프라인 입력을 `RawImage.fromBlob()`로 수정
- WebGPU fp16 / WASM fp32 설정 유지, Canvas 알파 마스크 합성으로 메모리 사용 개선
- PR #30 병합 및 Production Deploy run #69 성공
- 실제 이미지 추론/투명 PNG 검증은 별도 QA 대기

## 2026-11-15 AI 배경 제거 수정 검증 진행
- PR #30: GitHub Actions production build 성공, Cloudflare Preview build/deploy 성공.
- Preview 페이지 로드 및 업로드 UI 확인 완료. 자동 브라우저의 파일 선택 창 제어 제한으로 실파일 업로드/AI 추론/투명 PNG 다운로드 테스트는 미완료.
- 운영 병합 및 배포는 실파일 E2E 확인 전까지 보류.

## 2026-11-15
- Fix browser inference input by passing decoded HTMLImageElement objects to Transformers.js instead of Blob objects.
- Keep WebGPU on fp16 and switch the WASM fallback to fp32 because the selected model repository does not publish a quantized ONNX graph.
- Reduce full-resolution compositing memory by applying the segmentation mask with Canvas destination-in compositing instead of allocating multiple full-size ImageData buffers.
- Limit input dimensions to 4,096 px per side and update Korean/English guidance and model attribution to match the actual BiRefNet Lite ONNX model.
- Build, WebGPU/WASM inference, transparent PNG, and mobile QA pending.

## 2026-11-15
- Add a compact TODAY / TOTAL visitor counter to the top-right area of the Korean and English homepage headers.
- Reuse the existing D1 site-wide visitor tables and anonymous hashed visitor cookie; preserve existing totals and avoid storing raw IP addresses.
- Move visitor tracking to the shared root layout so visits across all pages and both languages are counted together.
- Add a no-store GET response for the existing visitor endpoint. Build and browser QA pending.

## 2026-11-15
- PR #28 merged and production deployment verified for the text-to-speech loading progress and explicit voice-preview flow.
- GitHub Actions Next.js production build passed (run #43615375503).
- Live browser QA confirmed engine-loading progress, engine readiness, F1 preview audio player, and no downloadable WAV output created by preview.
- Production URL: `https://utilwise.kr/text-to-speech`; merge commit: `98d44e73ee9a861678a708b1fae7899209053fee`.

## 2026-11-15
- Improve text-to-speech UX with visible speech-engine/model loading progress directly below the load button.
- Add explicit selected-voice preview; choosing a voice no longer triggers style loading or creates an output file.
- Preview uses up to the first 180 characters of the entered text and plays temporary browser audio without a download action.
- Full speech generation and WAV download remain opt-in through the separate Generate button.
- Work branch: `feature/tts-voice-preview-progress`; build, browser QA, and deployment pending.

## 2026-11-15
- Add browser-based image-to-text OCR for Korean and English.
- Add Korean and English standalone pages, homepage and text-tools directory links, sitemap entries, privacy disclosures, and SEO content.
- Support image selection and drag-and-drop, 15 MB file limit, editable OCR output, clipboard copy, and TXT download.
- OCR engine and language data load from jsDelivr on first use; image files remain in the browser.
- Build and real-image recognition tests pending; work is on feature/image-to-text-ocr and is not deployed.

## 2026-11-14 메인 페이지 온라인 도구 목록 누락 수정
- 메인 홈페이지(`/`) 온라인 도구 배열에서 이미지 파일 변환기(`/image-converter`)와 AI 이미지 배경 제거(`/background-remover`)가 누락된 것을 확인
- 한국어 메인 페이지에 두 도구 카드 추가. 영어 메인 페이지에도 Image Format Converter와 AI Background Remover를 동일하게 추가
- `/online-tools` 별도 목록은 기존대로 유지하며 중복 페이지나 새 기능은 만들지 않음
- 메인 페이지 검색 필터에도 배열 기반으로 자동 포함
- 운영 배포 및 실제 메인 페이지 노출 확인은 배포 후 진행

## 2026-11-14 이미지 파일 변환기 HEIC/HEIF 지원 추가
- 기존 변환기에 iPhone HEIC/HEIF 파일 입력과 JPG/PNG/WebP 출력 기능 추가
- 브라우저 전용 heic2any 모듈을 최초 HEIC 변환 시 jsDelivr에서 지연 로드
- EXIF 메타데이터 보존이 보장되지 않는 점을 UI/개인정보처리방침에 안내
- iPhone 실파일 및 모바일 Safari 검증은 미완료

## 2026-11-14 이미지 파일 변환기 개발
- `/image-converter`, `/en/image-converter` 신규 페이지 및 공통 브라우저 변환 컴포넌트 추가
- JPG, PNG, WebP 형식 변환, 다중 파일 처리, 품질 조절, 미리보기 및 개별 다운로드
- 파일당 20MB 및 각 변 12,000px 제한. 파일은 서버로 전송하지 않음
- 온라인 도구 목록, sitemap, 개인정보처리방침, SEO 키워드 맵 및 프로젝트 기록 업데이트
- 작업 브랜치 `feature/image-format-converter`; 빌드·브라우저 테스트·운영 배포는 미완료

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

## 2026-11-14 AI 배경 제거 Cloudflare 빌드 우회 구조 변경 (빌드 검증 통과)
- `serverExternalPackages` 지정만으로는 Cloudflare esbuild의 `onnxruntime-node` 네이티브 파일 오류가 해결되지 않음을 재검증
- NPM의 `@huggingface/transformers` 의존성을 제거하고 브라우저에서 공식 jsDelivr CDN의 Transformers.js 3.8.1 ESM 모듈을 동적 로드하도록 변경
- `next.config.ts`는 기존 최소 설정으로 복구. 서버 번들에 Node ONNX Runtime이 들어가지 않도록 브라우저 전용 CDN 로딩 구조 사용
- GitHub Actions Next.js production build 성공 (run `43539683161`), Cloudflare Workers preview build 성공 확인
- 실제 브라우저의 CDN 모듈 로드, 모델 추론 및 투명 PNG 출력 검증은 남아 있으며 운영 병합/배포 없음

## 2026-11-14 AI 이미지 배경 제거 도구 추가 (작업 브랜치)
- /background-remover, /en/background-remover 한국어·영어 독립 페이지와 AI 배경 제거 UI 추가
- Transformers.js와 MIT 표기 BEN2 ONNX 모델을 이용해 브라우저에서 배경 제거, 투명 PNG 다운로드 제공
- JPG/PNG/WebP 업로드, 드래그앤드롭, 20MB 제한, 결과 미리보기 및 배경색 미리보기 지원
- 온라인 도구 카테고리, sitemap, 개인정보처리방침, SEO 키워드 맵 업데이트
- 작업 브랜치: feature/background-remover; 빌드·모델 실행·실제 브라우저 검증 및 운영 반영 전

## 2026-11-13 운영 블로그 및 내비게이션 업데이트 배포
- PR #17 운영 통합 병합: 블로그 편집기/태그/이미지 삽입/대표글/방문자 통계 개선, 한·영 홈 메뉴 및 SEO 업데이트
- 운영 Worker에 D1 및 R2 binding 설정. GitHub Actions Production Deploy로 빌드, D1 migration, Worker 배포 성공
- 운영 사이트 홈, 한글/영문 블로그, 관리자 로그인 경로 응답 확인
- 관리자 `ADMIN_PASSWORD` Worker Secret 미설정 확인. Cloudflare Dashboard에서 설정 후 관리자 기능 검증 필요


## 2026-11-12 블로그 카드·태그·주소 입력 개선
- 카드 하단의 '글 읽기 / Read article' 문구 제거
- 쉼표를 입력할 때 태그 입력값이 잘리던 문제 수정
- 저장 시 쉼표 기준 태그 분리 및 최대 12개 제한 적용
- 한글 제목을 발음대로 영문 주소로 자동 변환하는 기능 제거
- 주소명은 영문 소문자·숫자·하이픈으로 직접 입력하도록 안내
- Preview 검증 대기, 운영 반영 없음

## 2026-11-12 블로그 작성 화면 간소화 및 이미지 삽입 보완
- 게시글 작성 화면의 '짧은 소개' 입력란 제거
- 본문 이미지 업로드 전 커서 위치에 삽입 마커를 고정하고 업로드 완료 시 이미지로 교체
- 드래그 앤 드롭은 놓은 포인터 위치에 이미지가 삽입되도록 개선
- 이미지 업로드 중 저장 버튼 비활성화
- 기존 Markdown 저장 형식과 대표 이미지 기능은 유지
- Preview 검증 대기, 운영 반영 없음

## 2026-11-12 모바일 블로그 정렬 및 작성 편집기 개선
- 모바일 블로그 메인 주요 소개/섹션 제목·설명·검색·필터 정렬을 중앙 정렬
- 관리자 글 작성 영역에서 굵게, 기울임, 제목, 목록, 인용, 링크 서식을 즉시 표시하는 WYSIWYG 입력 방식 적용
- 본문 이미지 파일 드래그 앤 드롭 업로드 및 현재 커서 위치 삽입 지원
- D1/API/저장 형식은 기존 Markdown 구조 유지
- Preview 빌드 및 실제 작성·드래그 테스트 대기. 운영 반영 없음



## 2026-11-10 블로그 관리자 인증 1차 구현
- 관리자 로그인/로그아웃 API, 로그인 UI, 인증 보호된 관리자 화면 추가
- Worker secrets 기반 관리자 비밀번호와 HMAC 세션 서명키 사용
- 8시간 만료의 HttpOnly/SameSite=Strict 세션 쿠키, 서명 및 만료 검증 구현
- 관리자 페이지 검색엔진 noindex 처리 및 모바일 로그인 UI 스타일 추가
- 실제 secret 등록, 로그인 시도 제한, 배포 및 실환경 검증은 후속 작업

## 2026-11-10 블로그 서버 데이터 접근 계층 1차 구현
- Cloudflare D1 `BLOG_DB`를 요청 시점에 가져오는 서버 전용 접근 모듈 추가
- 게시글 최신 목록/인기글/발행 상세 조회 및 24시간 중복 방지 조회수 UPSERT 함수 추가
- OpenNext 로컬 개발 바인딩 초기화 설정 추가
- 관리자 인증과 게시글 CRUD, 공개 페이지, 조회수 쿠키 연동은 다음 구현 단계

## 2026-11-10 영어 홈페이지 SEO 콘텐츠 이동
- `/en` 하단의 긴 SEO 안내 블록을 제거해 홈페이지 첫 화면과 도구 목록 흐름을 간결하게 정리
- 기존 검색 관련 설명과 관련 도구 내부 링크는 `/en/about` 서비스 소개 페이지로 이동
- 한국어 홈페이지와 기존 계산기·도구 URL 및 기능은 변경하지 않음



## 2026-11-09 모바일 전체 화면 밀도 최적화
- 공통 CSS에 모바일 전용 반응형 밀도 규칙 추가
- 홈의 도구 카드 그리드를 좁은 화면에서도 2열로 유지하고 카드 내부 간격·아이콘·설명 높이를 축소
- 홈 히어로, 검색창, 섹션, 계산기 패널, 결과/안내 콘텐츠의 모바일 여백과 타이포그래피 최적화
- 360px 이하 화면의 좁은 폭 대응 추가
- PC 화면 및 기존 계산·테스트 동작, URL, SEO 콘텐츠는 변경하지 않음
- 작업 브랜치: `feature/mobile-responsive-density`; 빌드 및 실제 기기 검증 대기

## 2026-11-09 PDF 도구를 온라인 도구 카테고리로 통합
- 한국어·영어 홈페이지에서 별도 PDF 도구 섹션과 상단/모바일 PDF 메뉴를 제거하고 PDF 도구 5종을 온라인 도구 목록으로 이동
- 온라인 도구 랜딩 페이지에서도 PDF 도구를 같은 카테고리 안의 별도 소제목으로 묶어 표시
- PDF 도구의 기존 독립 URL, 기능, SEO 페이지 및 사이트맵 경로는 유지
- 변경 파일: app/page.tsx, app/en/page.tsx, app/online-tools/page.tsx, app/en/online-tools/page.tsx
- GitHub 반영 완료. CI 빌드, 한국어·영어 PC/모바일 화면 및 Cloudflare 운영 반영은 확인 대기

## 2026-11-08 QR 코드 생성기 및 온라인 도구 카테고리
- 한국어·영어 온라인 도구 카테고리 랜딩 페이지 추가
- QR 코드 생성기 추가: URL, 텍스트, Wi-Fi, 이메일, 전화번호 QR 생성 및 PNG 다운로드
- qrcode 라이브러리를 이용해 브라우저에서 QR을 생성하고 입력 데이터를 서버로 전송하지 않도록 구성
- 한국어·영어 홈, 반응형 내비게이션, sitemap, SEO 메타데이터 및 개인정보처리방침 반영
- 작업 브랜치 `feature/qr-code-generator`; CI 빌드 및 실제 QR 스캔 검증 대기

## 2026-11-08 영어권 SEO 강화
- 영어 계산기 9종의 title/description을 검색 의도와 국가 적용 범위에 맞게 개선
- 영어 날짜·부피 계산기와 문서 도구 4종의 검색 스니펫 개선
- 영어 MBTI 스타일, Big Five, EQ, 심리퀴즈 페이지의 고유 검색 메타데이터 개선
- 영어 홈페이지에 글로벌 도구와 한국 전용 계산기를 구분하는 안내 콘텐츠 및 내부 링크 추가
- SEO_KEYWORD_MAP.md에 영어권 페이지별 추가 검색어 후보와 표현상 주의사항 기록

## 2026-11-08 기능별 SEO 콘텐츠 및 검색 구조 보완
- 글자 수 세기, 텍스트 비교, 중복 문장 제거 도구에 고유한 검색형 안내 콘텐츠와 FAQ 추가
- 발표시간 계산기에 발표 시간 산정법, 3/5/10분 원고 분량 예시, 연습 녹음 안내 및 FAQ 추가
- 한국어·영어 문서 도구 랜딩 페이지 콘텐츠와 검색 의도별 메타데이터 보완
- 계산기 및 성격·심리테스트 한국어·영어 대체 언어 URL(hreflang) 연결
- 한국어·영어 계산기 사이 관련 도구 내부 링크 추가
- 영어 페이지 주요 콘텐츠 영역에 언어 속성 명시
- SEO_KEYWORD_MAP.md 추가: 페이지별 대표·보조 검색어와 색인 관리 기준 기록

## 2026-11-08 발표시간 계산기 녹음 기능 추가
- 발표 연습·녹음 모드 구현: 브라우저 마이크 녹음, 타이머, 일시정지/재개, 종료, 재생 및 다운로드
- 한국어·영어 UI 제공, 마이크 권한 오류 및 미지원 브라우저 안내
- 녹음 파일은 서버에 업로드하지 않으며 개인정보처리방침에 명시

## 2026-11-08 문서·텍스트 도구 이동 경로 수정
- 홈 화면 문서·텍스트 도구 섹션의 전체 도구 보기 링크 제거(개별 도구 카드 유지)
- 각 도구 페이지의 헤더 이동 링크가 문서·텍스트 도구 목록이 아닌 메인 홈으로 이동하도록 변경
- 한국어·영어 및 발표시간 계산기에 동일 적용

## 2026-11-08 발표시간 계산기 추가
- 한국어·영어 발표시간 계산기 페이지 및 공통 React 컴포넌트 추가
- 기본/고급 모드, 속도 조절, 목표 시간 분석, 여유 시간 반영, 통계 및 결과 복사 구현
- 홈·문서/텍스트 도구 목록과 sitemap 연결, 개인정보처리방침 업데이트
- 원고는 브라우저에서만 처리

## 2026-11-08 문서·텍스트 도구 헤더 정리
- 한국어·영어 문서·텍스트 도구 랜딩 페이지에서 중복 `전체 도구 / All tools` 링크 제거
- 홈 이동은 기존 UTILWISE 로고 링크로 유지

## 2026-11-08 PC/모바일 헤더 표시 오류 수정
- PC 화면의 중복 한국어·English 전환 표시를 방지하도록 모바일 전용 언어 전환 영역을 기본 숨김 처리
- 모바일에서는 데스크톱 메뉴를 숨기고 언어 전환 및 햄버거 메뉴를 표시하도록 반응형 CSS 정리
- 모바일 메뉴 규칙을 무효화하던 CSS 내 잘못된 리터럴 줄바꿈 문자열 수정
- 한국어·영어 홈에 공통 적용

## 2026-11-08 홈 메인 문구 제거
- 한국어 홈 메인 영역의 `복잡한 계산은 UTILWISE가 대신할게요.` 문구 제거
- 그 외 디자인과 기능은 변경하지 않음

## 2026-11-08 모바일 언어 전환 상시 노출\n- 모바일 헤더에서 한국어·English 전환 링크를 햄버거 메뉴 외부로 이동해 외국인 방문자도 쉽게 발견하도록 개선\n- 메뉴 패널 내부 언어 선택 영역 제거, 카테고리 링크만 유지\n- 한국어/영어 홈 및 모바일 전용 CSS 수정\n- 빌드·실기기·Cloudflare 운영 반영 검증 대기\n\n

## 2026-11-08 모바일 상단 내비게이션 개선
- 모바일(760px 이하)에서 홈 상단의 가로 카테고리 메뉴를 숨기고 로고 옆 접이식 메뉴 버튼으로 교체
- 메뉴를 열면 카테고리/서비스 소개 링크를 2열로 표시하고 한국어·English 전환을 하단에 배치
- PC 화면의 기존 가로 메뉴는 유지
- 한국어 홈(`app/page.tsx`)과 영어 홈(`app/en/page.tsx`)에 동일한 동작 적용
- 스타일은 `app/globals.css`에 모바일 전용 규칙으로 추가
- GitHub main 반영 완료. 실제 모바일 기기 및 배포 화면 확인은 사용자 확인 필요
## 2026-11-08 문서·텍스트 도구 카테고리 추가
- 한국어·영어 홈에 문서·텍스트 도구 카테고리 및 도구 링크 추가
- 글자 수·단어 수 세기(공백 포함/제외 글자 수), 텍스트 비교(줄 단위), 중복 문장 제거 기능 구현
- 한국어·영어 랜딩 및 독립 SEO 페이지, sitemap 등록
- 모든 텍스트 처리는 브라우저에서 수행하며 서버 전송 없음
- 한국어·영어 개인정보처리방침에 텍스트 도구의 브라우저 내 처리 및 서버 미전송 사실 명시
- 제외 기능: 공백 제거, 대소문자 변환, 줄 수 세기
- 빌드/기능/모바일 및 Cloudflare 운영 반영 검증 대기

## 2026-11-08 부피 계산기 추가
- 한국어·영어 부피 계산기 페이지 추가
- 직육면체/원기둥 계산 및 mm·cm·m 입력, ㎥·L·㎤·mL 변환 구현
- 계산기 목록, SEO 메타데이터, 사이트맵 및 반응형 스타일 반영
- 빌드·실제 브라우저 테스트 및 배포 확인 대기


## 2026-11-07 영어 EQ 테스트 추가 및 다국어 동시 관리 원칙
- 영어 홈 테스트 모음에 Emotional Intelligence (EQ) Test 카드 추가
- `/en/eq`, `/en/eq/test`, `/en/eq/result` 영어 소개·36문항 검사·결과 리포트 페이지 구현
- 기존 EQ의 영어 문항 데이터를 재사용하고 6개 영역 점수 산식과 `s0`~`s5` 결과 공유 URL 규칙을 한국어판과 동일하게 적용
- 영어 페이지 SEO 메타데이터, noindex 설정, 전용 레이아웃 및 sitemap 등록
- `AGENTS.md`에 신규 기능/수정 시 한국어·영어 버전 동시 확인 원칙 추가
- 변경 파일: `app/en/page.tsx`, `app/en/eq/**`, `components/EQExperience.tsx`, `components/EQExperienceEnglish.tsx`, `app/sitemap.ts`, `AGENTS.md`
- **검증 대기:** GitHub Actions 빌드, 영어 36문항 응답/역채점/결과 URL 새로고침/공유, Cloudflare 운영 배포
# CHANGELOG

## 2026-11-07 EQ 빠른 응답 및 결과 이동 안정화
- 문항 이동을 110ms 타이머에 의존하지 않고 React 상태 변경으로 즉시 처리
- 다음 문항이 화면에 반영된 뒤 입력 잠금을 해제하도록 변경해 연속 클릭 시 문항/응답 인덱스 불일치 가능성 축소
- 제출 전 누락 응답을 재검증하고 누락 문항으로 복귀할 때 안내 메시지 표시
- 결과 URL을 URLSearchParams로 생성해 점수 파라미터 전달을 명확하게 처리
- 변경 파일: `components/EQExperience.tsx`
- GitHub Actions 빌드 및 실제 Cloudflare 운영 테스트 대기

## 2026-11-07 빅파이브 점수 계산 오류 수정
- 연속 클릭으로 자동 문항 이동이 중복 실행되는 현상을 막기 위해 응답 선택 잠금 추가
- 점수 계산 전 모든 응답의 존재 여부와 1~5 범위를 검증하여 NaN 결과 생성 방지
- 누락 응답 발견 시 해당 문항으로 되돌아가도록 처리

## 2026-11-07
- 홈 화면에서 계산기와 MBTI 테스트를 분리하고 테스트 모음 전용 제목 및 소개 문구 추가
- 상단 메뉴를 유용한 계산기/테스트 모음/서비스 소개 섹션 앵커로 재구성
- 서비스 소개를 중앙 정렬·강조 타이포그래피 기반의 간결한 브랜드 소개 영역으로 변경
- 서비스 소개 하단에 mailto:mmw833@gmail.com 이메일 연락처 추가
- 홈 계산기 섹션의 "무료 · 간편 · 회원가입 없음" 문구 제거
- 사이트 title, Open Graph title, Twitter title을 "UTILWISE | 일상에 필요한 모든 도구"로 변경
- 홈 검색 기능을 계산기 및 테스트 모음 콘텐츠에 적용

## 2026-11-06
- 최신 main 커밋의 GitHub Actions 빌드 성공 확인
- 홈 카테고리 필터 및 MBTI 서비스 반영 기록

## 2026-11-07 배포 설정 기록
- Cloudflare Workers Builds의 GitHub main 브랜치 연결 및 OpenNext 빌드/배포 명령 설정을 사용자 화면으로 확인
- 실제 자동 배포 및 최신 변경사항 반영은 Cloudflare 빌드 기록과 운영 URL에서 별도 확인 필요

## 2026-11-07 추가 개선
- 서비스 소개를 홈 하단에서 제거하고 별도 /about 페이지로 분리
- 소개 문장을 짧은 문단으로 재배치하고 중앙 정렬, 글자 크기 및 굵기 위계 개선
- 홈 상단 서비스 소개 메뉴를 독립 페이지로 연결
- /about 페이지 SEO 메타데이터 및 사이트맵 경로 추가
- 홈 하단은 간결한 링크와 저작권 표시만 남김

## 2026-11-07 하단 푸터 복원
- 홈 하단의 간소화된 한 줄 레이아웃을 기존 UTILWISE 브랜드 소개/계산 유의사항/저작권 구성으로 복원
- 서비스 소개 링크는 유지하되 /about 독립 페이지로 연결

## 2026-11-07
- 홈 하단 저작권 문구를 가운데 정렬

## 2026-11-07 다국어 기능 1차
- 한국어/English 전환 컴포넌트 추가
- 영어 홈, 소개 페이지, 24문항 MBTI 검사 및 16개 유형 결과 페이지 추가
- 한국어판과 동일한 MBTI 점수 산정 규칙 유지
- 국내 법령·세금·금융 기준을 사용하는 주요 한국어 계산기에 대한민국 기준 안내 추가
- 영어 계산기 페이지 번역은 후속 작업으로 남김

## 2026-11-07 영어 계산기 10종
- `/en/[tool]` 공통 영어 계산기 화면과 10개 계산기별 입력/결과/공식/예시/FAQ/유의사항/공식 출처 추가
- 영어 홈 카드 연결 및 sitemap 등록
- 영어 MBTI 레이아웃의 Next.js 빌드 타입 오류 수정

## 2026-11-07 모바일 상단 메뉴 개선
- 모바일에서 로고와 메뉴를 2단 배치로 변경
- 상단 메뉴 텍스트 줄바꿈 방지 및 좁은 화면 간격 조정

## 2026-11-07 날짜 계산기 추가
- 한국어 /date, 영어 /en/date 페이지 추가
- 날짜 차이, D-day, 날짜 더하기·빼기, 근무일, 나이 계산 기능 구현
- 근무일 계산에서 주말 및 사용자가 입력한 공휴일 제외 지원
- 한국어·영어 홈 목록 및 sitemap 등록
- 모바일 반응형 스타일 및 계산 안내/FAQ 추가


## 2026-11-07
- 한국어·영어 MBTI 결과 페이지에 '나도 MBTI 테스트하기' 직접 이동 버튼 추가
- 결과 공유 버튼은 유지하고 보조 액션으로 정리해 공유받은 방문자의 검사 진입을 쉽게 개선


## 2026-11-07 MBTI 버튼 문구 수정
- 결과 페이지의 검사 시작 버튼에서 '나도/too' 표현을 제거하고 'MBTI 테스트하기 / Take the MBTI test'로 변경


## 2026-11-07 빅파이브 50문항 검사
- 한국어·영어 빅파이브 검사 페이지와 50문항 설문/결과 화면 추가
- 다섯 성격 차원별 10문항, 역채점, 0~100점 환산 및 차원별 해석 제공
- 브라우저 내 계산, 요약 점수 공유 링크, 다시 검사하기 구현
- 홈 테스트 모음과 sitemap 등록
- IPIP 5요인 구성 참고 자체 문항이며 표준화 검사와 동일한 심리측정 신뢰도를 주장하지 않도록 안내 추가
- CI 빌드 및 운영 배포 검증 대기


## 2026-11-07 빅파이브 결과 리포트 개선
- 5요인 레이더 차트와 0~100 점수 시각화 추가
- 종합 성향 요약 및 요인별 일상·업무·활용 팁 상세 분석 추가
- 대인관계·소통, 스트레스·회복 관련 해석과 심리측정상 유의사항 보강
- 한국어·영어 결과 페이지 공통 적용 및 모바일 반응형 스타일 추가
- 백분위로 오인하지 않도록 점수는 자체 문항의 환산 점수임을 명시


## 2026-11-07 빅파이브 분석 콘텐츠 추가 확장
- 개인별 상위 두 성향의 조합 해석과 점수 표시 추가
- 상위 성향 기반 잠재 강점 및 상대적으로 낮은 점수 영역의 자기점검 항목 추가
- 인간관계·소통, 업무·의사결정, 감정·스트레스·회복 분석을 세분화
- 3단계 실천형 성장 가이드 추가
- 한국어·영어 콘텐츠 및 모바일 반응형 레이아웃 반영
- 진단이나 객관적 능력 평가로 오인하지 않도록 해석상 주의 문구 유지


## 2026-11-07 결과 공유 동작 개선
- 빅파이브 결과 공유 시 기본 공유 메뉴(Web Share API)를 우선 사용
- 미지원 환경에서는 링크 복사로 대체하며, 복사 사실을 사용자에게 안내
- 사용자가 공유창을 취소한 경우 별도 복사를 실행하지 않음


## 2026-11-07 성격검사 결과 공유 개선
- MBTI 유형별 공유 제목/설명을 구체화하고 Open Graph 메타데이터를 개선
- 빅파이브 결과 페이지의 공유 미리보기 문구 개선
- 카카오톡 인앱 브라우저에서 외부 브라우저로 열도록 안내
- 빅파이브 결과 하단 버튼명을 '빅5 성격검사하기'로 변경


## 2026-11-07 카카오톡 인앱 공유 안내 수정
- MBTI/빅파이브 결과 공유에서 카카오톡 인앱 브라우저는 링크 복사를 수행하고 성공/실패 메시지를 표시
- 점 3개 메뉴 위치 안내를 화면 아래쪽으로 정정
- 클립보드 API 실패 시 대체 복사 방식 추가


## 2026-11-07 빅파이브 공유 미리보기 수정
- 빅파이브 결과 페이지의 Open Graph/Twitter 제목과 설명을 별도로 설정해 카카오톡 링크 미리보기에 결과 전용 문구가 표시되도록 개선


## 2026-11-07 페이지별 공유 미리보기 규칙
- 계산기 공유 제목을 'OO 계산하기' 형태로 통일
- 성격검사는 검사 시작 페이지와 결과 페이지의 제목/설명을 구분
- 각 페이지의 Open Graph 설명을 기능에 맞게 개별 설정


## 2026-11-07 SEO 크롤링 구조 개선
- sitemap.xml을 색인 대상 페이지 중심으로 정리하고 실제 업데이트 시점으로 오해할 수 있는 고정 lastModified 제거
- 한국어·영어 계산기 및 소개 페이지와 16개 MBTI 유형별 결과 URL을 사이트맵에 등록
- MBTI 한국어·영어 검사 진행 화면에 noindex,follow 및 개별 canonical 적용
- 답변 전용 검사 화면은 사이트맵에서 제외하고 검색 유입은 검사 소개 페이지로 유도


## 2026-11-07 개인정보처리방침·이용약관 페이지
- 한국어/영어 개인정보처리방침과 이용약관 페이지 추가
- 브라우저 내 계산·검사 응답, 이메일 문의, 기술 로그 가능성, 계산 결과의 참고용 성격 안내
- 홈 푸터에 정책 링크 추가 및 사이트맵 등록


## 2026-11-07 감성지능(EQ) 심층 테스트 추가
- `/eq`, `/eq/test`, `/eq/result` 한국어 소개·검사·결과 페이지 추가
- 자기 감정 인식, 감정 조절, 공감, 대인관계/소통, 자기 동기부여, 갈등 대응 6개 영역에 자체 제작 36문항 구성
- 역방향 문항 채점 및 영역별 0~100 환산 점수 구현
- 종합 요약, 영역별 상세 해석, 강점/주의 습관/실천 아이디어, 관계·직장·스트레스 자기점검, 7일 실천 가이드 제공
- 결과 공유 링크는 6개 요약 점수만 전달하며 개별 응답은 서버로 전송하지 않음
- 홈 테스트 모음과 sitemap에 EQ 소개 페이지 등록, 개인 검사/결과 페이지는 noindex 처리
- 빌드 및 실제 브라우저·모바일 테스트는 검증 대기


## 2026-11-07 재미형 심리테스트 1호 추가
- 신규 테스트 "나도 몰랐던 나의 진짜 모습" 한국어·영어 구현
- 18개 상황형 선택 질문, 3개 선택 축, 8가지 결과 프로필 및 유형별 설명·강점·자기점검·실천 제안 제공
- 소개/검사/결과 경로: /psychology, /psychology/test, /psychology/result 및 /en 대응 경로
- 결과 URL에는 3개 요약 점수만 전달하며 개별 답변은 브라우저에서만 처리
- 검사 소개 페이지만 sitemap에 등록하고 진행/결과 페이지는 noindex
- 홈 화면에서 계산기, 성격테스트(MBTI·Big Five·EQ), 심리테스트를 별도 영역으로 분리
- 생활 도구 카테고리는 보류
- CI 빌드, 실제 브라우저 흐름, 모바일 및 Cloudflare 배포 검증 대기


## 2026-11-07 심리테스트 질문 진행 오류 수정
- 질문 선택 버튼의 disabled 상태가 ref 변경만으로 갱신되지 않아 다음 문항에서 입력이 막히는 문제 수정
- 중복 클릭 방지 로직은 이벤트 핸들러의 lock 검사로 유지
- CI 빌드 및 브라우저 재검증 대기


## 2026-11-07 심리테스트 2종 추가
- '내 마음속 진짜 욕망은 무엇일까?'와 '사람들이 보는 나 vs 진짜 나'를 한국어·영어로 추가
- 각 테스트 12문항, 3개 요약 축, 8개 결과 유형 및 결과 공유·재검사·다른 테스트 이동 제공
- 소개/검사/결과: `/psychology/desire`, `/psychology/desire/test`, `/psychology/desire/result`; `/psychology/mirror` 및 `/en` 대응 경로
- 공통 구현: `components/PsychologyCollection.tsx`; 기존 심리테스트 CSS 재사용
- 소개 페이지만 sitemap 등록, 검사/결과는 noindex,follow
- 브라우저 내 응답 계산, 공유 URL에는 요약 점수만 포함
- GitHub main 반영. GitHub Actions 빌드 및 Cloudflare 운영 반영 검증 대기.


## 2026-11-07
- 심리테스트 '내 마음속 진짜 욕망은 무엇일까?' 및 '사람들이 보는 나 vs 진짜 나'의 8개 결과 유형별 해석을 확장
- 결과에 강점, 주의할 점, 일상 적용 방법, 자기성찰 질문을 한국어·영어로 추가
- 결과 카드의 문단 간격과 모바일 가독성 개선
- 문항, 채점 방식, URL 파라미터 및 공유 로직은 유지


## 2026-11-07
- 첫 번째 심리테스트 '나도 몰랐던 나의 진짜 모습'의 8개 결과 유형 상세 해석 확장
- 일상, 대인관계, 성장 방향, 자기성찰 질문을 한국어·영어로 추가
- 기존 요약·강점·주의점·실천 제안과 문항/채점/공유 기능 유지


## 2026-11-07
- 첫 번째 심리테스트 8개 결과 유형별 정사각형 SVG 일러스트 추가.
- 결과 코드(000~111)에 맞춰 이미지 연결, 한국어/영어 결과 화면 공통 적용.


## 2026-11-08
- 업로드된 심리테스트 1번 결과 일러스트 WebP 8종을 확인하고 결과 화면 연결 경로를 SVG에서 WebP로 변경.
- 원본 이미지 재생성 없이 업로드된 파일을 그대로 사용.


## 2026-11-08
- 두 번째 심리테스트 결과 유형 8개에 업로드된 정사각형 WebP 이미지를 연결하고 한·영 결과 화면에 적용.


## 2026-11-08
- 세 번째 심리테스트 결과 8개 유형에 업로드된 WebP 이미지를 연결하고 한·영 결과 화면에 적용.


## 2026-11-08 이미지 압축기 및 이미지 크기 조절기 추가
- 한국어·영어 이미지 압축기와 이미지 크기 조절기 4개 독립 페이지 추가
- JPG·PNG·WebP 파일 다중 선택, Canvas 기반 브라우저 처리, 압축 품질 및 출력 형식 선택, 픽셀 크기 변경, 비율 유지, 미리보기 및 개별 다운로드 구현
- 온라인 도구 홈 카드 및 한국어·영어 카테고리 랜딩에 연결하고 sitemap/SEO 메타데이터 반영
- 이미지 파일이 서버로 전송되지 않는다는 내용을 개인정보처리방침에 추가
- GitHub 작업 브랜치 `feature/image-tools`; CI 빌드 및 실제 브라우저/모바일 검증 대기


## 2026-11-08 이미지 도구 및 팁 계산기 통합
- 이미지 압축기·크기 조절기 한국어/영어 페이지 추가
- 이미지 처리는 브라우저 Canvas API에서 수행하며 파일 서버 업로드 없음
- 팁 계산기 한국어/영어 페이지와 통화 표시·팁 분할 기능 추가
- 홈페이지, 온라인 도구 카테고리, sitemap, 개인정보처리방침 반영

## 2026-11-08 PDF 도구 1차 구현
- pdf-lib 기반 브라우저 PDF 도구 5종(합치기, 분할, 회전, 페이지 정리, 이미지 PDF 변환) 한국어·영어 페이지 추가
- 홈 및 온라인 도구 카테고리 링크, sitemap, 개인정보처리방침 반영
- 파일은 브라우저에서 처리하고 서버 업로드를 하지 않는 구조로 구현
- 빌드 및 기능 검증 대기


## 2026-11-09 좀비 아포칼립스 생존 유형 심리테스트
- 12개 가상 위기 상황 질문과 8개 생존자 프로필을 한국어·영어로 구현
- 3개 선택 축을 기준으로 결과를 계산하고 결과 URL 공유·재검사 지원
- 결과별 캐릭터 이모지, 상세 해석, 강점, 주의 습관, 실천 팁 제공
- 한국어·영어 홈 심리테스트 카드 및 sitemap 등록
- 진행/결과 페이지는 noindex, 소개 페이지를 검색 유입 랜딩으로 구성
- 빌드·브라우저 테스트·Cloudflare 배포 확인 대기


## 2026-11-10 블로그 D1 기반 구조 준비
- Cloudflare D1 `utilwise-blog`를 생성하고 database ID를 확인
- `feature/blog-d1-foundation` 작업 브랜치에서 `BLOG_DB` Worker binding 및 migration 경로 추가
- `migrations/0001_blog_initial.sql`에 카테고리, 게시글, 언어별 번역 그룹, 발행 상태, 조회수 중복 방지 구조 추가
- 조회수는 익명 방문자 토큰 해시 기준으로 24시간 이내 중복을 방지하도록 설계. IP 원문 미저장
- 블로그 제품 범위 및 보안 원칙을 `BLOG_SPEC.md`에 문서화
- D1 원격 migration 적용, 빌드/기능 테스트, 관리자/공개 페이지 구현은 후속 작업


## 2026-11-10 블로그 D1 원격 스키마 적용
- Cloudflare D1 Console에서 `migrations/0001_blog_initial.sql`과 동일한 초기 SQL을 실행
- `blog_categories`, `blog_posts`, `blog_view_dedup` 3개 테이블 생성 확인
- 24시간 조회수 집계용 트리거 2개와 조회/피드용 인덱스 4개 생성 확인
- SQL 실행 오류 없음. Cloudflare 내부 `_cf_KV` 외 블로그용 객체 생성 확인
- Console 직접 실행이므로 Wrangler migration ledger 등록 여부는 미확인. 향후 Wrangler 적용 전 ledger와 기존 객체를 확인할 것
- Worker 연결/배포 및 애플리케이션 기능 구현은 아직 미완료


## 2026-11-10 — 블로그 관리자 CMS 1차
- 관리자 게시글 CRUD API와 카테고리 조회/추가 API 구현
- 관리자 대시보드에 게시글 목록, 조회수, 상태, 작성/수정 폼, Markdown 본문 입력, 카테고리 태그 관리 연결
- 임시저장/발행/보관 상태 저장 및 발행일 관리
- 인증, Origin, 입력값 검증과 캐시 방지 헤더 적용
- 대표 이미지 업로드와 공개 블로그 화면은 후속 작업
- 작업 브랜치: `feature/blog-d1-foundation`; CI 결과 확인 전이며 main 병합/운영 배포하지 않음


## 2026-11-10 블로그 공개 화면 및 조회수 연결
- 한국어·영어 블로그 통합 피드와 게시글 상세 페이지 추가
- 인기글/최신글 표시, 게시글별 SEO metadata 및 canonical, sitemap 반영
- 제한된 Markdown 렌더러로 원시 HTML 실행을 차단하고 안전한 링크 프로토콜만 허용
- 익명 방문 쿠키 및 서버 SHA-256 해시 기반 조회수 API 연결, D1 24시간 중복 집계 사용
- 한국어·영어 홈페이지 내비게이션에 블로그 진입 링크 추가
- 대표 이미지 R2 업로드와 브라우저 실기기 검증은 후속 단계
- 작업 브랜치 feature/blog-d1-foundation, PR #10 초안. main 병합 및 운영 배포 없음


## 2026-11-10 UTILWISE 블로그 메인 디자인 2차 개선
- 블로그 홈을 계산기 중심이 아닌 종합 유틸리티 플랫폼의 에디토리얼 저널 형태로 재구성
- 한국어·영어 헤더, 언어 전환, 도구 탐색 링크, 히어로, 주제 소개, 인기글/최신글 카드, 콘텐츠 준비 상태, 푸터 반응형 레이아웃 추가
- CSS 기반 임시 아트워크 사용; 실제 대표 이미지 업로드는 R2 연동 단계에서 진행
- 개발 미리보기 브랜치에서 검증 예정. 운영 반영 없음


## 2026-11-10 블로그 게시글 상세 화면 디자인
- 한국어·영어 상세 페이지를 매거진형 읽기 화면으로 개편
- breadcrumb, 게시글 메타정보, 제목/요약, 브랜드 byline, 대표 그래픽, 본문 타이포그래피, 블로그 복귀 및 온라인 도구 CTA 추가
- 기존 안전 Markdown 렌더러와 조회수 트래커 유지
- 반응형 스타일 추가, 운영 반영 전 미리보기 검증 대기

## Cloudflare R2 블로그 대표 이미지 (2026-11-10)
- R2 버킷 `utilwise-blog-images`는 Standard 클래스로 생성 완료.
- Preview 전용 `wrangler.preview.jsonc`에 `BLOG_IMAGES` binding을 연결하고 preview workflow에서 해당 config만 사용한다. 운영 `wrangler.jsonc`는 변경하지 않는다.
- 관리자 업로드 API는 관리자 세션과 same-origin을 확인하고 JPG/PNG/WebP/AVIF의 실제 파일 시그니처 및 5MB 제한을 검사한다. 객체 키는 `blog/{uuid}.{ext}`이며 기존 객체를 교체/삭제하지 않는다.
- 공개 GET API는 blog UUID 키만 허용하고 `nosniff` 및 immutable cache 헤더를 설정한다.
- 관리자 UI에서 업로드/미리보기/키 제거가 가능하며 게시글 저장 시 D1의 `cover_image_key`에 반영한다. 공개 한국어·영어 피드와 상세 페이지에서 실제 이미지가 표시된다.
- 검증: GitHub Actions preview build/deploy 및 실제 업로드·표시 테스트 대기. 운영 배포 및 main 병합은 하지 않는다.

## 2026-11-11 관리자 인증 단일 비밀번호 구조 단순화 (검증 진행 중)
- 관리자 인증 설정을 `ADMIN_PASSWORD` 하나로 통합하고 별도 `ADMIN_SESSION_SECRET` 요구를 제거
- 세션 서명은 관리자 비밀번호에서 HMAC 키를 사용해 생성하며, 8시간 만료 HttpOnly/SameSite=Strict 쿠키와 서명 검증 유지
- OpenNext Cloudflare 컨텍스트를 비동기 API로 읽고, 런타임 환경변수는 보조 경로로만 사용
- 진단 화면은 비밀값을 노출하지 않고 Worker 컨텍스트/설정 존재 여부만 표시
- 작업 브랜치: `fix/admin-single-password-auth`; 빌드·Preview 실로그인 검증 전 운영 반영 금지


## 2026-11-11 블로그 편집기 개선 1차
- 게시글 복수 태그 저장 필드와 공개 상세 태그 표시 추가, 기존 게시글 호환 기본값 migration 작성
- Markdown 서식 도구와 본문 미리보기 UI 추가
- SEO 제목 별도 입력 제거, SEO 설명 미입력 시 소개글 fallback 유지
- 작업 브랜치 `feat/blog-editor-improvements`; Preview D1 migration 및 CI 검증 대기


## 2026-11-11 블로그 편집기 개선 2차
- 카테고리 직접 입력 및 기존 카테고리 자동 재사용/신규 생성
- 한글 제목 로마자 slug 자동 생성
- 본문 이미지 업로드·삽입, 너비/정렬 지정 및 안전한 내부 이미지 렌더링
- 짧은 소개 미입력 시 본문 기반 자동 생성
- PR #13 후속 커밋. CI/Preview 검증 대기
## 2026-11-12 블로그 작성 화면 편집 경험 개선
- 본문 서식 도구가 문서 끝이 아닌 현재 커서 위치 또는 선택 영역에 삽입되도록 개선
- 편집/미리보기/나란히 보기 전환 추가 및 본문 단어·문자 수 표시
- PC·모바일 작성 영역, 도구 모음, 미리보기 패널 스타일 개선
- 카테고리 slug 충돌 시 고유 접미사를 생성하도록 저장 안정성 보완
- 편집기 개선 브랜치를 Preview 배포 workflow 트리거에 추가
- 빌드/Preview 실제 반영 및 작성·업로드 테스트는 확인 대기. 운영 반영 없음
## 2026-11-12 블로그 메인 화면 재구성
- 블로그 메인과 상세 화면의 세리프 폰트 스타일을 정리하고 Pretendard 기반 고딕체로 통일
- 인기글과 최신글 섹션을 명확히 분리하고 인기글은 조회수 기준 상위 3개로 표시
- 최신글 영역에서 인기글 중복 노출을 방지
- 게시글이 없는 초기 상태에도 인기글/최신글 섹션과 안내 문구가 표시되도록 개선
- 히어로 영역은 특정 게시글과 중복되지 않는 브랜드 소개 비주얼로 정리
- PC 3열, 태블릿 2열, 모바일 1열 카드 레이아웃 반영
- 작업 브랜치에서만 수정. Preview 배포 및 브라우저 확인 대기, 운영 반영 없음
## 2026-11-12 블로그 메인 검색·콘텐츠 탐색 개선
- 한국어·영어 블로그 공통 검색창 추가: 게시글 제목, 소개글, 카테고리, 태그를 브라우저에서 필터링
- 발행 게시글 카테고리 필터 칩 및 최신순/인기순 정렬 추가
- 인기글과 최신글을 검색/카테고리 조건에 맞춰 함께 필터링하고 중복 노출 방지
- 인기글·최신글 섹션의 카드 배치와 모바일 검색/필터 컨트롤 스타일 개선
- 검색 결과 없음 및 인기글 데이터 없음 상태 안내 추가
- 검색 데이터는 이미 공개 피드로 전달된 게시글 요약만 사용하며 별도 API/DB 변경 없음
- 작업 브랜치 반영, CI/Preview 브라우저 검증 대기. 운영 반영 없음

## 2026-11-12 WYSIWYG 입력 커서 안정성 보완
- 입력 중 React 재렌더링으로 편집 커서가 이동할 가능성을 줄이도록 편집 DOM과 Markdown 상태 동기화 시점을 조정
- 포커스 이탈, 미리보기 전환 및 저장 시 본문 내용을 Markdown으로 동기화
- Preview 재검증 대기


## 2026-11-12 블로그 인기글 가로 스크롤 및 전체글 그리드
- 인기글 영역을 좌우 스크롤 카드형으로 변경하고 모바일 스와이프 지원
- 추천글 섹션은 두지 않음
- 하단 전체글은 인기글도 포함한 전체 게시글을 기존 그리드형으로 표시
- 작업 브랜치 `feat/blog-editor-and-card-polish`, Preview 검증 대기


## 2026-11-12 블로그 메인·상세·관리자 기능 개선
- 메인 히어로 높이 축소, 우측 상단 소형 방문자/누적 방문자 표시, 두 버튼 스타일 통일
- 대표글 지정 기능과 대형 대표 이미지·제목·카테고리·날짜 메인 레이아웃 추가
- 인기글 가로 스크롤, 전체글 3열/모바일 2열 그리드 유지, 추천글 섹션 미사용
- 게시글 카드에서 소개글 제거하고 제목/조회수만 표시
- 상세 페이지 소개글, 작성자 프로필, USEFUL READ, 하단 슬로건 제거 및 대표이미지 확대
- 신규 글 주소 자동 생성, 중복 slug 자동 접미사, 기존 게시글 주소 보존
- 본문 이미지 위치 드롭 삽입 및 너비 조절 슬라이더, 이미지 크기 저장/재편집 유지
- 방문자/누적 방문자 집계를 위한 D1 테이블 및 방문 기록 API 추가. IP 원문은 저장하지 않고 해시된 무작위 토큰만 저장
- 푸터 Life 링크로 관리자 로그인 진입, 관리자 페이지에서 일반 블로그로 이동 링크 추가
- Preview migration/build/브라우저 테스트 대기, 운영 반영 없음

## 2026-11-13 블로그 Preview 점검 및 영문 푸터 현지화
- 본문 이미지 너비 조절 핸들러 누락을 수정
- 영어 블로그 푸터 관리자 진입 링크의 접근성 라벨을 영어로 변경
- Preview 빌드/배포 및 한국어·영어 공개 페이지 접속 확인
- 영어 발행 게시글 데이터 부재와 관리자 실사용 검증은 미완료. 운영 반영 없음



## 2026-11-13 블로그 언어별 콘텐츠 운영 정책 확정
- 영어 블로그를 한국어 블로그와 분리된 독립 콘텐츠 채널로 운영
- 영어 게시글은 영어로 별도 작성하며 한국어 게시글 자동 번역·복제하지 않음
- 언어별 대표글 및 발행 상태를 독립 관리


## 2026-11-13 블로그 카드 메타 정보 순서 변경
- 이미지 → 제목 → 카테고리·날짜·조회수 순서로 표시
- 인기글/전체글 카드 및 대표글에 한국어·영어 공통 적용


## 2026-11-13 롱테일 SEO 1차 개선
- SEO_KEYWORD_MAP.md에 한국어·영어 롱테일 키워드 실행 우선순위와 검색 의도/과장 방지 기준 추가
- 글자수 계산기, 이미지 압축기, 이미지 크기 조절기, QR 생성기, 날짜 계산기 한국어·영어 메타 제목 및 설명 개선
- 실제 기능 범위를 벗어난 검색어를 약속하지 않도록 검증 규칙 명시


## 2026-11-13 SEO 2차 개선
- 발표시간 계산기 한국어·영어 title/description을 5분·10분 발표 및 presentation length 검색 의도에 맞게 개선
- PDF 합치기, 페이지 순서 변경/삭제, 분할, 회전, 이미지 PDF 변환의 한국어·영어 검색 스니펫 개선
- SEO_KEYWORD_MAP.md에 2차 키워드 매핑 추가

## 2026-11-13 블로그 검색 영역 배치 변경
- 블로그 검색창·정렬·카테고리 필터를 인기글/전체글 아래, 푸터 바로 위로 이동
- 한국어·영어 공통 컴포넌트에 적용하고 검색 동작은 유지
- Preview 빌드 및 PC/모바일 화면 검증 대기. 운영 반영 없음

## 2026-11-13 메인 메뉴 개선
- 한/영 메인 메뉴의 블로그 링크를 네이비 캡슐형 강조 버튼으로 변경(모바일 메뉴 포함)
- 성격테스트/심리테스트 메뉴를 `성격·심리테스트` 하나로 통합하고 기존 각 테스트 콘텐츠 섹션은 유지
- 푸터 영역과 관리자 진입 링크/동작은 변경하지 않음. Preview 검증 대기, 운영 미반영


## 2026-11-13 메인 헤더 정렬 및 블로그 버튼 색상 조정
- 공통 CSS에서 헤더 메뉴 항목과 언어 전환을 세로 중앙 정렬하고 높이/라인 높이를 통일
- 블로그 캡슐 버튼을 부드러운 블루그레이 배경으로 변경
- 한글·영문 메인 공통 적용, 모바일 메뉴 구조는 유지
- 작업 브랜치: `fix/header-nav-alignment`


## 2026-11-14 네이버 서치어드바이저 메타태그 확인
- 기존 `app/layout.tsx`에 등록된 소유확인 메타태그가 운영 한국어·영어 홈페이지의 실제 HTML head에 출력되는지 확인
- 소유확인 코드가 양쪽 페이지에서 일치함을 확인. 코드 중복 추가나 사이트 코드 변경은 불필요
- 네이버 서치어드바이저 대시보드의 최종 소유확인 상태는 별도 확인 필요

## 2026-11-14 블로그 본문 이미지 편집 개선
- 관리자 편집기에서 본문 이미지를 선택해 드래그로 너비를 조절하고, 선택 영역을 잘라 WebP 이미지로 교체하는 기능 추가
- 편집기 및 공개 게시글 본문 기본 가운데 정렬 적용
- 기존 게시글 저장 형식과 이미지 업로드 경로 유지


## 2026-11-14 PR #20 블로그 이미지 편집 기능 운영 배포
- PR #20 병합 커밋 `a896db5d7326d816547bc718f7f70714d0172f6b`이 main 최신 커밋임을 확인
- OpenNext 운영 빌드, D1 migration, Cloudflare Worker 운영 배포 성공 확인
- Next.js production build 및 Cloudflare Workers Builds 성공 확인
- 운영 홈페이지 `https://utilwise.kr` 응답 및 네이버 소유확인 메타태그 노출 확인
- 이미지 선택/너비 조절/자르기(WebP 업로드), 작성기·공개 본문 가운데 정렬 반영
- 이미지 위치 이동 기능은 범위에서 제외
- 관리자 로그인 후 이미지 편집 및 저장의 실제 브라우저 검수는 별도 진행 필요


## 2026-11-14 AI 배경 제거 개선
- 이미지 선택 후 저해상도 AI 분석으로 배경 예상 제거 영역을 붉은색으로 미리 표시
- 고화질 원본 처리는 별도 실행 버튼으로 분리
- 모델 다운로드 퍼센트 및 분석/최종 처리 단계별 상태 표시 추가
- WebGPU 우선 실행 후 WASM 폴백, 브라우저 모델 캐시 유지
- 이미지 파일은 브라우저 안에서 처리하며 서버 업로드 없음


## 2026-11-14 블로그 썸네일 잘림 재수정
- 운영 main 브랜치의 실제 이미지 컨테이너 클래스에 최종 1:1 규칙 적용
- 대표글/인기글/전체글/상세 대표 이미지에 contain을 적용해 이미지 상하 잘림 방지
- 기존 모바일 고정 높이 및 상세 대표 이미지 4:3 덮어쓰기 제거


## 2026-11-14 배경 제거 미리보기 합성 및 속도 수정
- 예상 제거 영역 오버레이를 별도 캔버스에서 알파 합성하도록 변경해 원본이 붉은색/검정색으로 덮이는 문제 수정
- 사전 분석 이미지 최대 크기를 448px로 낮춰 미리보기 처리 부담 완화
- BEN2 모델 인식률은 별도 대체 모델 테스트 전까지 개선 완료로 간주하지 않음


## 2026-11-15 배경 제거 모델 교체
- BEN2에서 BiRefNet Lite 512 ONNX로 기본 모델 교체
- Transformers.js image-segmentation 출력 마스크를 PNG 알파 마스크로 변환
- 최종 결과는 원본 해상도 이미지에 마스크를 적용해 투명 PNG로 생성
- WebGPU 우선, WASM 폴백. FP16 가중치 모델 선택
- 실제 인식률 및 속도 개선 여부는 사용자 이미지와 기기별 테스트 필요


## 2026-11-15
- 텍스트 음성 변환기 한국어/영어 독립 페이지와 브라우저 기반 음성 생성 UI를 개발 브랜치에 추가.
- 홈 화면 및 문서·텍스트 도구 카테고리, 사이트맵 연결 추가.
- Supertonic 3 모델은 외부 저장소에서 최초 약 398MB 다운로드. 실제 동작 및 빌드 검증 전.


## 2026-11-15
- 텍스트 음성 변환기 한국어/영어 독립 페이지와 브라우저 기반 음성 생성 UI를 개발 브랜치에 추가.
- 홈 화면 및 문서·텍스트 도구 카테고리, 사이트맵 연결 추가.
- Supertonic 3 모델은 외부 저장소에서 최초 약 398MB 다운로드. 실제 동작 및 빌드 검증 전.


## 2026-11-15 텍스트 음성 변환기 운영 배포 및 홈 연결 확인
- PR #25 병합 완료: `a7bc2d579c4180a449b65d009b48f4d3f1a58b39`
- 운영 한국어 페이지 `https://utilwise.kr/text-to-speech` 실제 브라우저 접속 확인: 404 없이 텍스트 입력, 언어/음성/속도/품질 설정 및 음성 엔진 로드 UI 표시
- 한국어 메인 페이지에 `텍스트 음성 변환기` 카드가 표시되고 `/text-to-speech`로 연결됨을 확인
- 영어 메인 페이지에 `Text to Speech Converter` 카드가 표시되고 `/en/text-to-speech`로 연결됨을 확인
- 모델은 최초 실행 시 약 398MB 다운로드 안내가 표시됨. 이번 브라우저 점검은 페이지와 내비게이션 확인이며 실제 모델 다운로드·음성 생성 결과 및 모바일 메모리 사용량은 별도 실사용 검증 대상
- 현재 다운로드 형식은 WAV이며 MP3 내보내기는 미구현

## 2026-11-15 텍스트 음성 변환기 로딩 오류 수정 시도 및 운영 재검증
- PR #27 병합 완료: `33bc84b3881ed710f34914e47921183abfedcd41`; GitHub Actions Next.js production build 성공
- ONNX Runtime WebAssembly 경로 명시, WASM 스레드 1개 제한, Supertonic helper revision 고정 및 초기화 오류 상세 표시 추가
- 운영 `/text-to-speech` 실제 브라우저 테스트에서 여전히 `Duration Predictor` 모델 초기화 단계 실패. 음성 생성·재생·WAV 다운로드 검증 불가
- 따라서 PR 병합과 빌드 통과는 확인했으나 TTS 기능 정상화는 미완료. 다음 조치: 운영 Worker가 PR #27 코드로 실제 갱신됐는지 배포 실행 내역 확인 후, 모델 파일 요청/브라우저 콘솔 오류를 추적


## 2026-11-15 블로그 메인 섹션 소개 문구 정리
- 한국어·영어 블로그 메인에서 인기글, 전체글, 콘텐츠 검색 섹션 제목 옆의 보조 소개 문구 제거
- 섹션 제목과 카드, 검색·정렬·카테고리 필터 기능은 유지
- 작업 브랜치 `ui/remove-blog-section-intros`; 빌드 및 운영 배포 검증 대기


## 2026-11-15
- 블로그 작성 화면에서 핵심·연관 검색어 입력란 제거(기존 게시글 태그 데이터는 보존).
- 본문 이미지 크기 조절·삽입 저장·자르기 동작 수정. 이미지 로딩 완료 대기, crop 범위 보정, 네이티브 드래그 방지 및 저장 시 최신 편집 내용 동기화 적용.


## 2026-11-15
- 네이버 브랜드 검색 대응: 홈 title, description, Open Graph, Twitter 메타에 '유틸와이즈' 한글 브랜드명 추가. 실제 색인 여부는 네이버 재수집 후 확인 예정.


## 2026-11-15
- 네이버 서치어드바이저에서 수집 제한 1건의 실제 주소가 `/favicon.ico`임을 확인(과거 HTTP 400). 현재는 404였으므로 `app/favicon.ico/route.ts`를 추가해 HTTP 200 SVG 파비콘을 제공하도록 수정.


## 2026-11-16
- 관리자 블로그 목록에 상태별 필터(전체/임시저장/발행/보관)와 개수 표시 추가
- 임시저장 글의 `검토 후 발행` 동작 추가: 미리보기 화면과 대표이미지를 확인한 뒤 사용자가 `저장하고 발행`을 눌러야 공개됨
- 기존 게시글 저장 API와 D1/R2 데이터 구조는 유지

## 2026-11-17 — 블로그 본문 도구 버튼
- 글쓰기 화면에서 도구를 선택해 본문 커서 위치에 실제 계산기·온라인 도구 버튼 삽입
- 허용된 도구 ID만 렌더링하고 링크 경로는 공통 registry에서 조회
- 기존 Markdown/D1 저장 구조 유지, DB migration 불필요


## 2026-11-17
### 연말정산 환급액 간편 계산기 추가 (PR 검증 대기)
- `/year-end-tax` 한국어 계산기 페이지 추가
- 급여·원천징수·기본공제 가족 수를 중심으로 간단 입력 UI 구성
- 선택 항목으로 국민연금 본인 부담액 및 연금저축·IRP 납입액 지원
- 2026년 귀속 주요 근로소득 계산 규칙 및 공식 출처 링크 반영
- 메인 계산기 목록과 sitemap 연결
- 실제 정산에서 빠질 수 있는 공제 항목과 간편 추정의 한계를 결과 화면에 명시


### 연말정산 계산기 검증 보완
- 총급여 입력이 비과세 급여 포함 총액임을 명확히 안내
- 건강보험·장기요양보험·고용보험 본인 부담액 선택 입력 및 소득공제 반영
- 영어 페이지 미구현 경로의 sitemap 노출 방지


## 2026-11-17 — 메인 페이지 텍스트 음성 변환기 중복 제거
- 메인 페이지의 문서·텍스트 도구 목록에 동일한 텍스트 음성 변환기 링크가 2회 등록된 문제를 수정하고 1회만 표시하도록 정리.
- 전용 문서·텍스트 도구 페이지의 목록은 이미 1회만 등록되어 있어 변경하지 않음.


## 2026-11-18 SEO: 사이트맵 경로 자동 검증
- 도구 registry와 sitemap 경로가 불일치하거나 도구 페이지 파일이 누락되는 상황을 사전에 차단하는 검사 스크립트 추가.
- 영어 페이지/동적 라우트 존재와 registry 중복도 함께 검사.
- Build Check workflow에 검사를 연결해 모든 PR에서 자동 실행.
- 기존 sitemap 생성 방식, 페이지 URL, 공개 콘텐츠 및 배포 설정은 변경하지 않음.


## 2026-11-21 — 도구 사용량 분석 1차 구현
- D1에 날짜별 도구 사용 이벤트 저장 migration 추가.
- 관리자 전용 `/admin/blog/usage` 분석 화면과 기간 필터, 날짜별 그래프, 인기 도구, 카테고리·언어별 집계 구현.
- 기존 관리자 인증 재사용 및 블로그 관리자 메뉴 연결.
- MBTI/빅파이브/EQ/심리테스트의 시작·완료 이벤트 추적 추가(한·영).
- 개인정보 최소화: 테스트 응답·결과·입력값·IP/방문자 식별자 미수집.
- CI 구조 검사 및 Next.js production build 성공. Preview OpenNext build, D1 migration, Worker deploy, 한·영 블로그 smoke test 성공.
- 관리자 통계 화면의 실제 로그인/집계 이벤트 검증 및 일반 온라인 도구 추적은 후속 확인 필요.
- 공통 한국어 계산기 및 영어 동적 계산기의 입력 변경 기반 실행 이벤트를 연결. 입력값 자체는 전송하지 않음.
- 날짜/부피/팁 계산기는 CalculatorShell 이벤트 캡처로 추적.
- 이미지/PDF/QR/OCR/텍스트/음성 등 주요 온라인 도구의 성공 처리 지점에 실행 이벤트 연결.


## 2026-11-21 — 관리자 도구별 상세 사용량 조회
- 도구 사용량 분석 페이지에 세부 도구별 사용량 영역 추가.
- 전체/계산기/온라인 도구/성격테스트/심리테스트 필터로 개별 도구 집계를 분리해 확인.
- 각 도구의 전체 실행 횟수와 한국어·영어별 실행 횟수 표시. 테스트 도구는 시작 횟수도 별도 표시.
- 기존 D1 이벤트 구조와 개인정보 수집 범위는 변경하지 않음.

## 2026-11-21 — 모바일 계산기 입력 즉시 사용량 집계 개선
- 한국어 공통 계산기와 영어 동적 계산기에서 입력 후 포커스 이동/다음 버튼 없이도 사용량이 집계되도록 변경.
- 입력이 700ms 동안 멈추면 해당 계산기 페이지 방문에서 최초 1회 `run` 이벤트를 전송.
- 같은 페이지에서 여러 입력칸을 수정해도 한 번만 집계해 사용량 중복 증가를 방지.
- 실제 입력값은 기존과 동일하게 서버로 전송하지 않음.

## 2026-11-21 — 관리자 세부 도구 목록 0회 항목 표시 수정
- 사용 이벤트가 있는 도구만 API 응답에 포함하던 동작을 수정해 등록된 전체 계산기·온라인 도구·성격/심리테스트를 반환하도록 변경.
- 아직 사용 기록이 없는 개별 도구도 0회로 표시.
- 인기 도구 TOP 20은 기존처럼 실제 사용 기록이 있는 도구만 표시하도록 분리.
- 기존 집계 데이터와 개인정보 수집 방식은 변경하지 않음.


## 2026-11-25 — 블로그 SEO 구조 및 방문자 지표 개선
- 블로그 sitemap 게시글 조회 상한 50 → 50,000으로 확대하고, 발행 게시글이 50개를 넘어도 누락되지 않도록 개선.
- 게시글 태그를 공개 상세 화면에서 링크로 노출하고 한국어·영어 태그 아카이브 페이지를 추가.
- 게시글이 2개 이상인 태그만 sitemap에 포함해 검색엔진이 태그별 관련 글을 탐색하도록 연결.
- 홈페이지 방문자 수 라벨 `24H`를 `TODAY`로 변경하고, 한국시간 자정부터 완료된 시간별 페이지뷰를 합산하도록 변경.
- **검증 대기:** 자동 빌드 및 운영 환경의 Cloudflare Analytics, sitemap, 태그 페이지, 화면 표시 검증.
