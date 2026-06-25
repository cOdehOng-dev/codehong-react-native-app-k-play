---
name: review-and-test
description: Use when running code review and Jest tests together for K-Play project to generate an HTML report at localhost:3333 and send a Slack notification automatically.
---

# K-Play 코드 리뷰 + 테스트

## Overview

코드 리뷰(superpowers)와 Jest 테스트를 동시에 실행하고,
결과를 `reports/pending.json`에 저장한다.
Stop hook이 자동으로 HTML 리포트와 Slack 알림을 생성한다.

## Workflow

다음 순서를 반드시 지킨다.

```
0. GITHUB_BASE_BRANCH 질문
1. Git 정보 수집
2. 코드 리뷰 실행 (superpowers)
3. Jest 테스트 실행 (yarn test)
4. 결과 합산 → reports/pending.json 저장
   (Stop hook이 HTML + Slack 자동 처리)
```

### Step 0 — GITHUB_BASE_BRANCH 질문 (필수)

**스킬 시작 시 반드시 먼저 질문한다. 이 단계를 건너뛰지 않는다.**

```
비교 기준 브랜치가 무엇인가요?
예) main / develop / master / release/1.0
```

사용자 답변을 `GITHUB_BASE_BRANCH` 변수로 저장한다.

| 사용자 답변 예시 | GITHUB_BASE_BRANCH 값 |
|-----------------|----------------------|
| "main"          | `main`               |
| "develop"       | `develop`            |
| 답변 없음/엔터   | `main` (기본값)       |

이후 모든 단계에서 이 브랜치를 diff 기준으로 사용한다.

### Step 1 — Git 정보 수집

```bash
git rev-parse --abbrev-ref HEAD                          # 현재 branch
git rev-parse --short HEAD                               # 현재 commit
git rev-parse --short ${GITHUB_BASE_BRANCH}              # base commit
```

### Step 2 — 코드 리뷰

`superpowers:requesting-code-review` 스킬을 실행한다.
리뷰 범위: `GITHUB_BASE_BRANCH` → `HEAD` 변경사항.

```bash
# 리뷰 대상 커밋 범위
BASE_SHA=$(git rev-parse ${GITHUB_BASE_BRANCH})
HEAD_SHA=$(git rev-parse HEAD)
```

범위를 사용자가 별도로 명시했다면 그것을 우선한다.

각 이슈를 아래 형식으로 수집한다:

| 필드 | 값 |
|------|-----|
| severity | `critical` / `important` / `minor` |
| file | 파일 경로 |
| line | 줄 번호 (있으면) |
| message | 이슈 설명 |

### Step 3 — Jest 테스트

```bash
yarn test --passWithNoTests --forceExit
```

출력에서 추출:
- 전체 테스트 수 (`Tests: N total`)
- 통과 수 (`N passed`)
- 실패 수 (`N failed`)
- 실패한 테스트 이름 (`● test name`)

### Step 4 — pending.json 저장

아래 형식으로 `reports/pending.json`을 Write 도구로 저장한다.

```json
{
  "type": "full_check",
  "timestamp": "<현재 ISO 8601>",
  "branch": "<현재 브랜치>",
  "base_branch": "<GITHUB_BASE_BRANCH>",
  "commit": "<HEAD SHA>",
  "summary": "<한 문장 전체 요약>",
  "sections": [
    {
      "title": "코드 리뷰",
      "status": "pass | fail",
      "detail": "<이슈 N개 발견 | 이상 없음>",
      "items": [
        {
          "severity": "critical | important | minor",
          "file": "<파일 경로>",
          "line": 0,
          "message": "<이슈 설명>"
        }
      ]
    },
    {
      "title": "Jest 테스트",
      "status": "pass | fail",
      "detail": "<N/N 통과>",
      "items": [
        {
          "severity": "critical",
          "file": "<테스트 파일 경로>",
          "message": "<실패한 테스트 이름>"
        }
      ]
    }
  ]
}
```

**items 규칙:**
- 코드 리뷰: 이슈가 없으면 `items: []`
- Jest: 테스트 전체 통과 시 `items: []`, 실패한 테스트만 포함

## status 판단 기준

| status | 조건 |
|--------|------|
| `pass` | 이슈 0개 / 테스트 전체 통과 |
| `fail` | 이슈 1개 이상 / 테스트 1개 이상 실패 |

## severity 기준

| severity | 기준 |
|----------|------|
| `critical` | 즉시 수정 필요 — 크래시, 테스트 실패, 보안, 데이터 손실 |
| `important` | 머지 전 수정 권장 — 성능, 아키텍처, 버그 가능성 |
| `minor` | 나중에 처리 — 가독성, 네이밍, 스타일 |

## 자동 처리 (Stop hook)

`pending.json` 저장 후에는 아무것도 하지 않아도 된다.
Claude Code Stop hook이 자동으로:

1. `reports/latest-report.html` 생성
2. `http://localhost:3333` 서버 시작
3. Slack 알림 전송
4. `pending.json` 삭제

## 사용 예시

```
사용자: /review-and-test

Claude: 비교 기준 브랜치가 무엇인가요? (예: main / develop / master)

사용자: develop

Claude: → develop 기준으로 코드 리뷰 + 테스트 시작...
```

단독으로 실행할 때:
```
/review-and-test 코드 리뷰만
/review-and-test 테스트만
/review-and-test 둘 다
```

단독 실행 시 `type`을 `code_review` 또는 `test`로 변경한다.
