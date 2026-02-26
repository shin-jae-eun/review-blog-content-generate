# bloggen

**키워드 하나만 입력하면, SEO 최적화된 블로그 글이 자동으로 완성됩니다.**

체험단/맛집/제품 리뷰 블로거를 위한 CLI 블로그 글 자동 생성 도구입니다.
키워드 → SEO 메타데이터 → 아웃라인 → 본문 → Markdown(`.md`) + 텍스트(`.txt`) 파일까지 한 번에 생성합니다.

---

## 주요 기능

- **체험단/리뷰 특화** — "~했어요", "~더라구요" 자연스러운 블로그 말투
- **기술블로그 모드** — 가이드/튜토리얼 스타일 글도 지원
- **SEO 자동 최적화** — 제목(60자 이내), 설명(155자 이내), 슬러그, 태그 자동 생성
- **3개 언어 지원** — 한국어 / 영어 / 일본어
- **OpenAI 연동** — GPT 기반 고품질 본문 생성 (API 키 없으면 템플릿 모드로 자동 전환)
- **파일 충돌 방지** — 같은 이름의 파일이 있으면 자동으로 `-1`, `-2` 접미사 추가
- **Markdown + TXT 동시 출력** — `.md`에는 프론트매터 포함, `.txt`는 제목+본문만

---

## 설치

```bash
# 1. 의존성 설치
npm install

# 2. (선택) 프로덕션 빌드
npm run build
```

### OpenAI 설정 (선택)

OpenAI를 사용하면 훨씬 자연스러운 본문이 생성됩니다.
API 키가 없어도 템플릿 모드로 동작하니, 우선 설치만으로도 바로 사용 가능합니다.

```bash
# .env 파일 생성
cp .env.example .env
```

`.env` 파일을 열어 API 키를 입력하세요:

```
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-4o-mini
```

| 환경 변수 | 설명 | 기본값 |
|-----------|------|--------|
| `OPENAI_API_KEY` | OpenAI API 키 | — (없으면 템플릿 모드) |
| `OPENAI_MODEL` | 사용할 GPT 모델 | `gpt-4o-mini` |
| `OUTPUT_DIR` | 기본 출력 폴더 | `content/posts` |

---

## 사용법

### 기본 실행 방법

```bash
npx tsx src/cli.ts generate -k "키워드"
```

또는 빌드 후:

```bash
npm run build
node dist/cli.js generate -k "키워드"
```

### 실전 예시

#### 1. 맛집 체험단 후기 (가장 많이 쓰는 패턴)

```bash
npx tsx src/cli.ts generate -k "강남 훠궈 맛집"
```

이것만으로 리뷰 스타일 블로그 글이 자동 생성됩니다.
기본값이 `--style review`, `--lang ko`, `--tone casual`이라 체험단 글에 최적화되어 있어요.

#### 2. 제품 리뷰 체험단

```bash
npx tsx src/cli.ts generate -k "다이슨 에어랩 사용 후기" --length long
```

#### 3. 카페 방문 후기

```bash
npx tsx src/cli.ts generate -k "성수동 감성 카페" --title "성수동 카페 추천! 직접 가본 솔직 후기"
```

`--title`을 지정하면 제목을 자동 생성 대신 원하는 제목을 직접 쓸 수 있어요.

#### 4. 영어 리뷰

```bash
npx tsx src/cli.ts generate -k "Tokyo Ramen" --lang en
```

#### 5. 일본어 리뷰

```bash
npx tsx src/cli.ts generate -k "渋谷カフェ" --lang ja
```

#### 6. 기술블로그 모드

```bash
npx tsx src/cli.ts generate -k "React 상태관리" --style tech --tone professional --length long
```

#### 7. AI 없이 템플릿만으로 생성

```bash
npx tsx src/cli.ts generate -k "홍대 브런치 맛집" --no-ai
```

#### 8. 아웃라인만 먼저 확인

```bash
npx tsx src/cli.ts outline -k "제주 흑돼지 맛집"
```

아웃라인을 파일로 저장하려면:

```bash
npx tsx src/cli.ts outline -k "제주 흑돼지 맛집" --save
```

---

## CLI 명령어

### `generate` — 블로그 글 전체 생성

```bash
npx tsx src/cli.ts generate [옵션]
```

| 옵션 | 설명 | 기본값 |
|------|------|--------|
| `-k, --keyword <keyword>` | **필수.** 주제 키워드 | — |
| `-s, --style <style>` | 스타일: `review` (체험단/리뷰) \| `tech` (기술블로그) | `review` |
| `-l, --lang <lang>` | 언어: `ko` \| `en` \| `ja` | `ko` |
| `-t, --tone <tone>` | 말투: `formal` \| `casual` \| `professional` | `casual` |
| `--length <length>` | 길이: `short` \| `medium` \| `long` | `medium` |
| `--title <title>` | 제목 직접 지정 (자동 생성 대신) | 자동 생성 |
| `--target-audience <audience>` | 타겟 독자 설명 | 스타일에 따라 자동 |
| `--category <category>` | 블로그 카테고리 | — |
| `--date <date>` | 날짜 지정 (YYYY-MM-DD) | 오늘 |
| `--no-draft` | 발행 상태로 저장 (draft=false) | `draft: true` |
| `--canonical <url>` | 캐노니컬 URL | — |
| `--output-dir <dir>` | 출력 폴더 | `content/posts` |
| `--no-ai` | AI 미사용 (템플릿 모드 강제) | API 키 자동 감지 |

### `outline` — SEO 메타데이터 + 아웃라인만 생성

```bash
npx tsx src/cli.ts outline [옵션]
```

`generate`와 동일한 옵션에 추가로:

| 옵션 | 설명 |
|------|------|
| `-s, --save` | 아웃라인을 `.md` 파일로 저장 |

---

## 스타일 비교

### `--style review` (기본값) — 체험단/맛집/리뷰

블로그 체험단 블로거를 위한 스타일입니다.

**아웃라인 구조:**
1. {키워드} 소개
2. 매장 분위기 & 인테리어
3. 메뉴 소개 & 가격대
4. 직접 먹어본 솔직 후기
5. 서비스 & 편의시설
6. 좋았던 점 & 아쉬운 점
7. 총평 & 추천 포인트
8. 찾아가는 길 & 기본 정보 정리

**특징:**
- "~했어요", "~더라구요" 자연스러운 1인칭 말투
- `[사진]` 마커 — 사진 넣을 위치를 자동으로 표시
- 장점뿐 아니라 아쉬운 점도 포함 (진정성 있는 리뷰)
- 가격, 주차, 영업시간 등 실용 정보 포함

### `--style tech` — 기술블로그

개발/IT/가이드 스타일 블로그를 위한 스타일입니다.

**아웃라인 구조:**
1. {키워드}이란 무엇인가
2. {키워드}이 중요한 이유
3. {키워드} 시작하기
4. {키워드} 핵심 전략
5. {키워드} 실전 활용법
6. {키워드} 베스트 프랙티스
7. 흔히 하는 실수와 해결법
8. {키워드}의 미래 전망
9. TL;DR 요약
10. 자주 묻는 질문 (FAQ)

**특징:**
- 전문적이고 구조화된 글 구성
- 코드 예제 포함 가능 (OpenAI 모드)
- TL;DR + FAQ 섹션 자동 추가

---

## 지원 언어

| 언어 | `--lang` | 설명 |
|------|----------|------|
| 한국어 | `ko` (기본값) | 한국어 리뷰/기술블로그 — 가장 풍부한 템플릿 |
| 영어 | `en` | English review/tech blog |
| 일본어 | `ja` | 日本語レビュー/技術ブログ |

한국어 키워드도 자동으로 로마자 슬러그로 변환됩니다:
- "강남 훠궈 맛집" → `gangnam-hweogweo-masjib`
- "다이슨 에어랩" → `daiseun-eieollaeb`

---

## 글 길이 옵션

| `--length` | 단어 수 | H2 섹션 수 | H2당 H3 수 |
|------------|---------|-----------|------------|
| `short` | 800 ~ 1,200 | 4 ~ 5개 | 1 ~ 2개 |
| `medium` (기본값) | 1,500 ~ 2,500 | 5 ~ 7개 | 1 ~ 3개 |
| `long` | 3,000 ~ 4,500 | 6 ~ 8개 | 2 ~ 3개 |

---

## 콘텐츠 생성 모드

| 모드 | 조건 | 특징 |
|------|------|------|
| **OpenAI** | `OPENAI_API_KEY` 설정됨 | GPT 기반 고품질 자연어 생성 |
| **Template** | API 키 없음 또는 `--no-ai` | 미리 준비된 템플릿으로 즉시 생성 (오프라인 가능) |

- API 키가 있으면 **자동으로 OpenAI 모드**로 동작합니다.
- API 키가 없으면 **자동으로 Template 모드**로 전환됩니다.
- `--no-ai` 옵션으로 API 키가 있어도 강제로 템플릿 모드를 사용할 수 있습니다.

---

## 출력 파일 예시

### Markdown 파일 (`.md`)

프론트매터(YAML) + 본문이 포함됩니다:

```markdown
---
title: 강남 훠궈 맛집 솔직 후기 — 직접 다녀왔습니다
description: >-
  강남 훠궈 맛집 직접 다녀온 솔직 후기! 분위기, 메뉴, 가격, 맛 평가까지 상세하게
  정리했어요.
date: "2026-02-26"
tags:
  - 강남
  - 훠궈
  - 맛집
  - 후기
  - 리뷰
  - 추천
  - 방문후기
  - 솔직후기
slug: gangnam-hweogweo-masjib
draft: true
---

# 강남 훠궈 맛집 솔직 후기 — 직접 다녀왔습니다

(본문 시작...)
```

### 텍스트 파일 (`.txt`)

프론트매터 없이 제목 + 본문만 포함됩니다:

```
강남 훠궈 맛집 솔직 후기 — 직접 다녀왔습니다

(본문 시작...)
```

### 파일 저장 위치

기본적으로 `content/posts/` 폴더에 저장됩니다:

```
content/posts/
├── 2026-02-26-gangnam-hweogweo-masjib.md
└── 2026-02-26-gangnam-hweogweo-masjib.txt
```

같은 이름의 파일이 이미 존재하면 자동으로 `-1`, `-2`를 붙여서 저장합니다:

```
content/posts/
├── 2026-02-26-gangnam-hweogweo-masjib.md
├── 2026-02-26-gangnam-hweogweo-masjib-1.md    ← 두 번째 생성
└── 2026-02-26-gangnam-hweogweo-masjib-2.md    ← 세 번째 생성
```

---

## 프로젝트 구조

```
bloggen/
├── src/
│   ├── cli.ts                  # CLI 진입점 (Commander.js)
│   ├── types.ts                # 공유 타입/인터페이스 정의
│   ├── commands/
│   │   ├── generate.ts         # generate 명령 — 전체 글 생성 파이프라인
│   │   └── outline.ts          # outline 명령 — 아웃라인만 생성
│   ├── generator/
│   │   ├── seo.ts              # SEO 메타데이터 생성 (제목/설명/슬러그/태그)
│   │   ├── outline.ts          # 아웃라인 생성 (H1/H2/H3 구조)
│   │   ├── content.ts          # 본문 생성 (OpenAI + Template 프로바이더)
│   │   ├── frontmatter.ts      # YAML 프론트매터 빌더
│   │   ├── render.ts           # 최종 Markdown/텍스트 렌더러
│   │   └── index.ts            # 배럴 파일
│   └── utils/
│       ├── slugify.ts          # 한글 → 로마자 슬러그 변환
│       ├── date.ts             # 날짜 포맷 (YYYY-MM-DD)
│       ├── file-io.ts          # 파일 저장 + 충돌 회피
│       ├── validate.ts         # 입력 옵션 유효성 검사
│       └── index.ts            # 배럴 파일
├── templates/
│   └── post.md                 # Markdown 템플릿
├── tests/
│   ├── slugify.test.ts         # 슬러그 변환 테스트 (9개)
│   ├── frontmatter.test.ts     # 프론트매터 테스트 (8개)
│   └── file-io.test.ts         # 파일 충돌 회피 테스트 (9개)
├── content/posts/              # 생성된 블로그 글 출력 폴더
├── .env.example                # 환경변수 예시
├── package.json
├── tsconfig.json
├── tsup.config.ts              # 빌드 설정
└── vitest.config.ts            # 테스트 설정
```

---

## 개발

```bash
# 테스트 실행
npm test

# 테스트 감시 모드
npm run test:watch

# 타입 체크
npm run typecheck

# 프로덕션 빌드
npm run build
```

### 기술 스택

- **런타임**: Node.js
- **언어**: TypeScript
- **CLI 프레임워크**: Commander.js
- **AI**: OpenAI API (gpt-4o-mini)
- **빌드**: tsup
- **테스트**: Vitest
- **한글 로마자 변환**: transliteration

---

## 라이선스

MIT
