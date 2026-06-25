# K-Play 프로젝트 규칙

## Superpowers 분석 결과 자동 저장

다음 작업 중 하나라도 실행했다면, 응답을 마치기 전에 반드시
`reports/pending.json` 파일을 Write 도구로 저장해야 한다.

- 코드 리뷰 (`superpowers:requesting-code-review`)
- 에러 분석 (`superpowers:systematic-debugging`)
- Jest 테스트 실행 (`yarn test`)
- 위 항목들의 조합

이 파일은 Stop hook이 감지해서 localhost HTML 리포트와 Slack 알림을 자동으로 생성한다.

---

### type 선택 기준

| type | 사용 시점 |
|------|----------|
| `code_review` | 코드 리뷰만 실행했을 때 |
| `error_analysis` | 에러/디버깅 분석만 실행했을 때 |
| `test` | Jest 테스트만 실행했을 때 |
| `full_check` | 두 가지 이상 조합했을 때 |

---

### pending.json 형식

```json
{
  "type": "code_review | error_analysis | test | full_check",
  "timestamp": "<ISO 8601 현재 시각>",
  "branch": "<git rev-parse --abbrev-ref HEAD 결과>",
  "commit": "<git rev-parse --short HEAD 결과>",
  "summary": "<전체 결과 한 문장 요약>",
  "sections": [
    {
      "title": "<섹션 이름>",
      "status": "pass | fail",
      "detail": "<섹션 한 줄 요약 (선택)>",
      "items": [
        {
          "severity": "critical | important | minor",
          "file": "<파일 경로 (없으면 생략)>",
          "line": 123,
          "message": "<이슈 설명>"
        }
      ]
    }
  ]
}
```

---

### 섹션 작성 예시

**코드 리뷰 섹션**
```json
{
  "title": "코드 리뷰",
  "status": "fail",
  "detail": "2개 이슈 발견",
  "items": [
    { "severity": "important", "file": "src/presentation/mvi/home/useHomeViewModel.ts", "line": 75, "message": "로딩 상태가 TanStack Query와 Reducer 양쪽에서 관리됩니다." },
    { "severity": "minor", "file": "src/presentation/mvi/home/useHomeViewModel.ts", "line": 58, "message": "fetchRegionCodeFromLocation 정의 위치가 사용 위치보다 아래에 있습니다." }
  ]
}
```

**Jest 테스트 섹션**
```json
{
  "title": "Jest 테스트",
  "status": "pass",
  "detail": "12/12 통과",
  "items": []
}
```

테스트 실패 시:
```json
{
  "title": "Jest 테스트",
  "status": "fail",
  "detail": "10/12 통과, 2개 실패",
  "items": [
    { "severity": "critical", "file": "src/domain/usecase/BookmarkUseCase.ts", "message": "bookmark 저장 후 조회 시 빈 배열 반환" },
    { "severity": "critical", "file": "src/domain/util/dateUtil.ts", "message": "getPreviousMonthLastDay가 잘못된 날짜 반환" }
  ]
}
```

---

### 심각도 기준

| severity | 기준 |
|----------|------|
| `critical` | 즉시 수정 필요 (크래시, 테스트 실패, 보안, 데이터 손실) |
| `important` | 머지 전 수정 권장 (성능, 아키텍처, 버그 가능성) |
| `minor` | 나중에 처리해도 됨 (가독성, 네이밍 등) |

---

### 규칙

- `pending.json` 저장은 반드시 응답의 **마지막 단계**에서 수행한다
- `branch`와 `commit`은 Bash로 `git` 명령을 실행해서 실제 값을 넣는다
- 분석/테스트를 전혀 실행하지 않은 세션에서는 저장하지 않는다
- 코드 리뷰와 테스트를 동시에 요청받으면 두 섹션을 하나의 `pending.json`에 합쳐서 저장한다
