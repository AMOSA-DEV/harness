# Context Harness v4

[English](README.md) | **한국어**

프로젝트에 AI가 작업을 시작하고, 중단 후 이어서 수행하고, 결과를 검증하는 데 필요한 규칙을 남깁니다. **작업환경 전체가 하네스**입니다. 대상에 별도의 `harness/`를 만들지 않으며, 생성한 문서를 사용하는 데 플러그인이나 특정 모델, 오케스트레이터가 필요하지 않습니다.

## 사용하기

현재 체크아웃의 로컬 마켓플레이스 `harness-marketplace`에서 `context-harness`를 선택하세요. [Codex 카탈로그](.agents/plugins/marketplace.json)와 [Claude Code 카탈로그](.claude-plugin/marketplace.json)가 같은 [harness 스킬](plugins/context-harness/skills/harness/SKILL.md)을 제공합니다. 스킬만 사용한다면 `plugins/context-harness/skills/harness/` 전체를 실행 환경의 스킬 디렉터리로 복사하세요. 동명 스킬을 확인하고 기존 설치에 덮어쓰지 마세요.

플러그인을 설치하려면 이 저장소 루트에서 사용할 CLI에 해당하는 명령만 실행하세요. 이미 같은 이름의 마켓플레이스가 있다면 먼저 등록 경로를 확인하세요. 아래 로컬 예시는 설치 없이도 실행할 수 있습니다.

```sh
codex plugin marketplace add .
codex plugin add context-harness@harness-marketplace
```

```sh
claude plugin marketplace add .
claude plugin install context-harness@harness-marketplace
```

### 요청 예시

- “이 프로젝트에 v4 하네스를 구성해줘. 기존 테스트와 용어를 반영해.”
- “기존 하네스에서 충돌과 누락만 점검해줘. 파일은 수정하지 마.”
- “중복된 하네스 규칙을 찾아줘. 통합 전후를 같은 작업으로 비교하고 적용 전에 변경 내역을 보여줘.”
- “월말 정산 작업을 인계할 수 있게 목표, 완료 기준과 CSV 규격을 남겨줘.”
- “기존 집계 도구로 엑셀도 처리할 수 있게 어댑터와 복구 기준을 정의해줘.”

## 생성되는 구조

```text
AGENTS.md
CLAUDE.md                  (--claude)
context/
├── ABOUT-PROJECT.md
├── WORKING-RULES.md
├── PROTOCOL.md
├── EVALUATION.md
├── GLOSSARY.md
├── IMPOSSIBLE.md
└── templates/
    ├── GOAL.md
    ├── TASK.md
    └── DECISION.md
tools/
├── README.md
└── _template/
    ├── TOOL.md
    ├── adapters/
    └── tests/
_workspace/
└── goals/
```

- **context/** — 프로젝트 지식, 공통 절차와 평가 기준을 둡니다. 일시적인 오류가 아니라 재현 가능한 한계와 재검토 조건만 IMPOSSIBLE.md에 기록합니다.
- **tools/** — 같은 기능은 어댑터로 확장합니다. 성공·실패·취소 후 자신이 변경한 상태만 복구하고 결과를 보존합니다.
- **_workspace/goals/** — 인계나 재개가 필요한 목표마다 `<id>/GOAL.md`를 작성합니다. 단순 작업에는 문서가 필요 없습니다. 목표 아래의 tasks/, decisions/, artifacts/, checks/는 필요할 때만 만듭니다.

## 로컬에서 확인하기

아래 예시는 플러그인 저장소 루트에서 실행합니다. `../project`를 실제로 구성할 **기존 대상 폴더**로 바꾸세요. 보조 명령은 Node.js 20 이상만 사용합니다. [수동 구성과 명령 상세](plugins/context-harness/skills/harness/references/setup.md)도 제공합니다.

```sh
node plugins/context-harness/skills/harness/scripts/harness.mjs inspect "../project"
node plugins/context-harness/skills/harness/scripts/harness.mjs init "../project" --purpose "Monthly sales analysis" --claude
node plugins/context-harness/skills/harness/scripts/harness.mjs goal "../project" 20261214-sales --purpose "Compare net sales" --done "Write summary.csv" --done "Write report.md" --constraint "Columns: region,net_won" --constraint "Order: East, West, TOTAL"
node plugins/context-harness/skills/harness/scripts/harness.mjs check "../project"
```

`inspect`와 `check`는 읽기 전용입니다. `init`은 없는 경로만 추가합니다. CLI는 구조만 만들며, 스킬은 프로젝트를 읽고 실제 목적과 작업 규칙, 검증 방법을 보완합니다. 기존 문서의 충돌은 자동으로 덮어쓰지 않습니다.

```sh
node plugins/context-harness/skills/harness/scripts/harness.mjs tool "../project" ledger
```

이 명령은 도구 초안을 만듭니다. 실제 구현을 설치하지 않습니다. 양식 안내를 실제 절차로 바꾸기 전에는 `check`가 점검 필요 상태를 반환합니다. 구조 검사와 별개로 [결과·수행·인계](plugins/context-harness/skills/harness/assets/templates/context/EVALUATION.md)를 실제 근거로 평가하세요.

## v3에서 이전

[이전 지침](plugins/context-harness/skills/harness/references/migration.md)에 따라 기존 파일과 결과를 보존합니다. ROADMAP, BRIEF, HANDOFF는 필요한 목표에서만 사용합니다. 개인 프로필, 브랜드 문서, LESSONS, audit/human/machine 폴더는 기본 생성하지 않습니다. 기존 경로가 같은 역할을 한다면 복제보다 연결을 우선합니다.

테스트: `node --test tests/harness.test.mjs` · [변경 이력](CHANGELOG.md) · [Apache 2.0](LICENSE) — robin의 [Harness](https://github.com/revfactory/harness) 기반.
