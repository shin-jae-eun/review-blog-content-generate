# bloggen

키워드 → SEO 구조 → Markdown/TXT 블로그 글을 자동으로 생성하는 CLI 도구입니다.

## 설치

```bash
# 의존성 설치
npm install

# (선택) 전역 빌드
npm run build
```

## 빠른 시작

```bash
# 기본 사용 (템플릿 기반 — API 키 불필요)
npx tsx src/cli.ts generate --keyword "바이브 코딩 생산성" --lang ko --tone casual --length medium

# OpenAI 기반 생성 (고품질)
export OPENAI_API_KEY=sk-your-key
npx tsx src/cli.ts generate --keyword "React 상태관리" --lang ko --tone professional --length long
```

## CLI 명령어

### `generate` — 전체 글 생성

Markdown(`.md`) + 텍스트(`.txt`) 파일을 동시에 생성합니다.

```bash
bloggen generate [options]
```

| 옵션 | 설명 | 기본값 |
|------|------|--------|
| `-k, --keyword <keyword>` | **필수.** 주제 키워드 | — |
| `-l, --lang <lang>` | 언어: `ko`, `en`, `ja` | `ko` |
| `-t, --tone <tone>` | 톤: `formal`, `casual`, `professional` | `casual` |
| `--length <length>` | 길이: `short`, `medium`, `long` | `medium` |
| `--title <title>` | 제목 강제 지정 (자동 생성 대신) | 자동 |
| `--target-audience <audience>` | 타겟 독자 설명 | `general` |
| `--category <category>` | 카테고리 | — |
| `--date <date>` | 날짜 (YYYY-MM-DD) | 오늘 |
| `--no-draft` | draft=false (발행 상태) | `draft: true` |
| `--canonical <url>` | Canonical URL | — |
| `--output-dir <dir>` | 출력 폴더 | `content/posts` |
| `--no-ai` | 템플릿 모드 (OpenAI 미사용) | API 키 자동 감지 |

### `outline` — 아웃라인/메타만 생성

```bash
bloggen outline [options]
```

`generate`와 동일한 옵션 + 추가:

| 옵션 | 설명 |
|------|------|
| `-s, --save` | 아웃라인을 파일로 저장 |

## 출력 예시

### Markdown 파일 (`content/posts/2026-02-26-baibeu-koding-saengsanseong.md`)

```yaml
---
title: 바이브 코딩 생산성 완벽 정리 — 왜 중요하고 어떻게 활용할까
description: 바이브 코딩 생산성의 핵심 개념부터 실전 활용법까지 빠짐없이 정리했습니다.
date: "2026-02-26"
tags:
  - 바이브
  - 코딩
  - 생산성
  - 가이드
  - 팁
slug: baibeu-koding-saengsanseong
draft: true
---

# 바이브 코딩 생산성 완벽 정리 — 왜 중요하고 어떻게 활용할까

(본문)
```

### 텍스트 파일 (`content/posts/2026-02-26-baibeu-koding-saengsanseong.txt`)

```
바이브 코딩 생산성 완벽 정리 — 왜 중요하고 어떻게 활용할까

(프론트매터 없이 제목 + 본문만)
```

## 프로젝트 구조

```
bloggen/
├── src/
│   ├── cli.ts              # CLI 엔트리 포인트
│   ├── types.ts            # 공유 타입/인터페이스
│   ├── commands/
│   │   ├── generate.ts     # generate 명령
│   │   └── outline.ts      # outline 명령
│   ├── generator/
│   │   ├── seo.ts          # SEO 메타 생성 (title/desc/slug/tags)
│   │   ├── outline.ts      # H1/H2/H3 아웃라인 생성
│   │   ├── content.ts      # 본문 생성 (OpenAI + Template 프로바이더)
│   │   ├── frontmatter.ts  # YAML 프론트매터 빌더
│   │   ├── render.ts       # 최종 마크다운/텍스트 렌더러
│   │   └── index.ts
│   └── utils/
│       ├── slugify.ts      # 한글 → 로마자 슬러그 변환
│       ├── date.ts         # YYYY-MM-DD 날짜 포맷
│       ├── file-io.ts      # 파일 쓰기 + 충돌 회피 (-1, -2 suffix)
│       ├── validate.ts     # 입력 유효성 검사
│       └── index.ts
├── templates/
│   └── post.md             # 마크다운 템플릿
├── tests/
│   ├── slugify.test.ts     # 슬러그 테스트 (9 cases)
│   ├── frontmatter.test.ts # 프론트매터 테스트 (8 cases)
│   └── file-io.test.ts     # 파일 충돌 테스트 (9 cases)
├── content/posts/           # 생성된 블로그 글 출력 폴더
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── tsup.config.ts
```

## OpenAI 설정

`.env` 파일을 생성하세요:

```bash
cp .env.example .env
# OPENAI_API_KEY=sk-your-key 입력
```

| 환경 변수 | 설명 | 기본값 |
|-----------|------|--------|
| `OPENAI_API_KEY` | OpenAI API 키 | — (없으면 템플릿 모드) |
| `OPENAI_MODEL` | 사용할 모델 | `gpt-4o-mini` |
| `OUTPUT_DIR` | 기본 출력 폴더 | `content/posts` |

## 콘텐츠 생성 모드

| 모드 | 조건 | 특징 |
|------|------|------|
| **OpenAI** | `OPENAI_API_KEY` 설정됨 | 고품질 LLM 기반 생성 |
| **Template** | API 키 없음 또는 `--no-ai` | 템플릿 기반 구조적 생성 |

## 개발

```bash
# 테스트 실행
npm test

# 타입 체크
npm run typecheck

# 빌드
npm run build
```

## 라이선스

MIT
