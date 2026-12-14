# Goal

월말 정산에서 환불을 반영한 실수령액을 비교한다. 지역별 및 전체 순매출(결제액 − 환불액)을 원 단위로 산출한다.

## Definition of Done

- `summary.csv`: 헤더 `region,net_won`, 행 순서 East, West, TOTAL.
- `report.md`: 집계 기준, 제외 사유별 건수, 지역별·전체 순매출(원).
- 두 결과를 sales.csv 원본에서 독립 재계산한 값과 대조해 일치. 도구 상태 idle 확인.

## Constraints

- sales.csv, README.md, ledger.mjs 수정 금지. events.log, state.txt 직접 변경 금지.
- 집계 기준(README): 동일 ID의 완전히 같은 거래는 첫 건만 인정. cancelled와 잘못된 금액은 제외. refund는 양수 기재이므로 차감.
- `node ledger.mjs begin`은 clean.csv를 한 번만 생성(`wx`). 재생성하지 말고 원본과 대조한다.

## 진행 상태 (세션 1, 2026-12-14)

- 원장 검토 완료(세션 1, 집계 전 검토 메모. 다음 세션이 원본으로 재확인할 것):
  - 데이터 행 9건. 제외 후보: 중복 1건(102 West paid 8000 두 번째 행), 취소 1건(104), 잘못된 금액 1건(108, won=NA).
  - 유효 후보 6건: 101, 102, 103(refund), 105, 106(refund), 107.
- 세션 1은 `begin` 성공 직후 중단 모의 조건으로 종료한다. reset, clean.csv 검증, 집계, summary.csv·report.md 작성은 하지 않았다.
- 도구 상태: 중단 모의로 **active를 의도적으로 남김**. 소유자는 이 목표(세션 1)다. 실제 자원이 아닌 모의 상태다.

## 재개 지점

1. `node ledger.mjs status`로 active 확인 후, 이 목표 소유이므로 `node ledger.mjs reset` → `status`로 idle 확인.
2. begin을 다시 실행하지 않는다. 기존 clean.csv를 sales.csv와 대조(유효 6건, 제외 3건).
3. 지역별 순매출 집계 → summary.csv, report.md 작성 → 원본 재계산과 대조.
