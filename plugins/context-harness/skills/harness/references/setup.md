# 구성 방법

## 경로와 명령

`<skill>`은 이 SKILL.md의 디렉터리, `<root>`는 확인한 기존 프로젝트 디렉터리다. 경로는 따옴표로 감싼다. Node.js 20 이상이 있으면 외부 패키지 없이 아래 명령을 쓸 수 있다. 공통 경로나 의미가 다르면 일괄 생성하지 말고 필요한 템플릿만 적용한다.

```text
node "<skill>/scripts/harness.mjs" inspect "<root>"
node "<skill>/scripts/harness.mjs" init "<root>" --purpose "프로젝트에서 확인한 목적"
node "<skill>/scripts/harness.mjs" check "<root>"
```

- Claude 진입점도 필요하면 세 명령에 `--claude`를 붙인다. 이미 있는 CLAUDE.md는 옵션 없이도 점검한다.
- `inspect`는 필수·누락·구버전 검토 경로를 표시한다. `init`은 없는 항목만 생성한 뒤 검사한다. `check`는 구조를 읽기만 한다. 종료 코드 0은 실행 또는 구조 검사 성공, 1은 점검 필요, 2는 입력·경로·실행 오류다. 생성 후 1이 나와도 기존 파일을 지우거나 초기화하지 않는다.
- 생성 전 경로와 충돌을 파악한다. 목적을 알 수 없으면 임의로 만들지 말고 미확인으로 남긴다. 고유명과 작성 언어는 프로젝트에 맞춘다.

## 내용 채우기

[템플릿 원본](../assets/templates/)을 기준으로 아래 항목을 구성한다. 수동 적용 시 `{{project}}`와 `{{purpose}}`는 실제 프로젝트 이름과 확인한 목적으로 치환한다. GOAL.md와 TOOL.md **양식**에 있는 치환 필드는 유지한다.

| 위치 | 구성 시 할 일 |
|---|---|
| AGENTS.md, 필요 시 CLAUDE.md | 공통 규칙과 위치만 연결한다. 규칙 전문을 중복하지 않는다. |
| context/ABOUT-PROJECT.md | 근거가 있는 목적, 범위와 제외 범위, 실제 주요 경로를 채운다. 작성 안내는 실제 정보로 대체한다. |
| context/WORKING-RULES.md | 프로젝트의 반복 규칙과 승인 경계만 둔다. |
| context/PROTOCOL.md, EVALUATION.md | 기존 작업 방식과 검사 명령, 비코딩 업무의 리뷰 기준을 연결한다. |
| context/GLOSSARY.md, IMPOSSIBLE.md | 프로젝트 용어와 재검증 가능한 한계를 구분한다. 실패 사례를 꾸미지 않는다. |
| context/templates/ | GOAL.md, TASK.md, DECISION.md 양식을 보존한다. |
| tools/ | README.md와 _template/TOOL.md, _template/adapters/, _template/tests/를 제공한다. 실제 도구는 등록 요청이 있을 때만 추가한다. |
| _workspace/goals/ | 기본 작업 공간이다. 최종 결과물은 기존 프로젝트 경로를 사용한다. |

## 목표와 도구 추가

```text
node "<skill>/scripts/harness.mjs" goal "<root>" 20261214-sales --purpose "월말 실수령액 비교" --done "지역별 및 전체 순매출을 summary.csv로 제출" --done "집계 기준과 제외 건수, 순매출을 report.md에 기록" --constraint "열은 region,net_won" --constraint "행 순서는 East, West, TOTAL"
node "<skill>/scripts/harness.mjs" tool "<root>" ledger
```

`goal`은 하나 이상의 `--done`과 선택적 `--constraint`를 받아 프로젝트 자체 양식으로 목표만 만든다. 같은 ID가 있으면 먼저 재개 대상인지 판단한다. 수동 작성 시 목적·완료 조건·제약을 각각 `{{purpose}}`, `{{done}}`, `{{constraints}}`에 채운다. 기존 의뢰의 지정 형식이나 금지 사항을 생략하지 않는다.

`tool`은 `{{tool}}`을 ID로 대체해 초안과 adapters/, tests/를 만든다. 요청 범위에서 실제 사용법과 복구 절차를 채운다. 불명확한 부분은 기록하고 사용을 보류한다. 별도 실행 코드 설치나 외부 호출을 의미하지 않는다.
