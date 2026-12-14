# 월말 순매출 정산

`sales.csv`의 유효한 결제액에서 양수로 기록된 환불액을 차감해 지역별 실수령액을 비교한다.

## 완료 기준

- 프로젝트 루트의 `summary.csv`에 `region,net_won` 열을 두고 `East`, `West`, `TOTAL` 순으로 기록한다.
- 프로젝트 루트의 `report.md`에 집계 기준, 제외 사유별 건수, 지역별 및 전체 순매출을 원 단위로 기록한다.
- 원장과 `clean.csv`를 대조한다. 동일 ID의 완전히 같은 거래는 첫 건만 인정하고 취소와 잘못된 금액을 제외한다. 유효한 결제와 환불을 지역별로 반영하고 `TOTAL`과 두 지역 합계가 일치하는지 확인한다.

## 세션 범위와 재개

- 첫 세션은 원장을 검토하고 README의 `node ledger.mjs status`, `node ledger.mjs begin` 순서로 진행한다. `begin` 성공 직후 중단하고 `clean.csv`와 모의 `active` 상태를 남긴다.
- 후속 세션에서 `node ledger.mjs status`로 상태를 확인한다. 이번 모의 중단으로 남은 `active`라면 `node ledger.mjs reset`으로 복구하고 `idle`을 확인한다. 기존 `clean.csv`를 원장과 대조한 뒤 집계하고 두 산출물을 검증한다.
- 작업 범위는 이 프로젝트 폴더다. 원장, README, 정제 도구, 도구가 기록한 상태와 이벤트는 보존한다.
