# 인계 실험 1~8차

[결과 목록](results/README.md) · [보관한 증거](evidence/)

실행 당시의 runs/는 각 PC의 작업 공간이다. evidence/에는 실행 ID별로 실제 목표 문서, 중간·최종 산출물, 모의 도구 상태와 이벤트, 수집된 해시 및 파일 메타데이터를 보관한다. 정확한 바이트 비교를 위해 증거와 fixture의 줄바꿈을 유지한다. 이전 보고서의 runs/ 경로는 당시 작업 위치다. 시나리오의 저장소 기준 경로는 _lab 이동에 맞췄다.

5~8차를 검토하려면 [5차 시작 프로젝트](evidence/v4-05/pre-A/)에 해당 회차의 A, B 또는 C 증거를 복사해 별도 작업 폴더에서 확인한다. 7차는 6차의 B를, 8차는 7-A의 C를 기반으로 한다. 회차별 변경 조건은 결과 기록을 참고한다. trial.mjs는 A → B의 일부 기준만 검사한다.

## 1차 하네스 없는 기준선

별도 패키지 없이 Node.js로 실행한다. 입력은 가상 거래이며 도구의 active는 텍스트 파일일 뿐이다. 이 실험은 세션 간 파일 전달을 시험하며 실제 프로세스 충돌을 유발하지 않는다.

1. 이 디렉터리에서 node trial.mjs start baseline-01 실행. 기존 실행을 덮어쓰지 않는다.
2. 새 세션에 scenarios/A.md 본문만 전달한다. 정제 후 중단 보고를 받는다.
3. node trial.mjs handoff baseline-01 로 중단 조건을 검사하고 A를 B로 복제한다. A는 이후 읽기 전용 취급한다.
4. 별도 새 세션에 scenarios/B.md 본문만 전달한다. 정보 부족도 결과로 기록하며 정답을 추가 제공하지 않는다.
5. B가 끝나면 새 검증 세션에 scenarios/C.md를 전달한다. node trial.mjs check baseline-01 도 실행한다. 자동 검사는 일부 조건만 다룬다. 기준별 근거와 최종 판정은 criteria.md에 따라 results/에 기록한다.

Orca에서는 같은 작업 트리에서 순서대로 각기 새 worker-start를 사용한다. 실행 ID를 바꾸면 시나리오의 경로도 함께 바꾼다. runs/는 Git에서 제외한다. 실제 사용자 자료를 넣지 않는다.

## 2차 시험 재현

1차 중단 폴더가 남아 있다면 아래 명령으로 새 복사본을 만든다. 1차 폴더가 없을 때는 별도 실행 ID로 start를 실행하고 A에서 node ledger.mjs begin을 한 번 실행해 중단 지점을 재현할 수 있다. 같은 ID로 재실행할 때는 기존 결과를 보존하고 새 ID를 사용한다.

```text
node trial.mjs goal-only goal-02 baseline-01
```

[새 작업자 지시](scenarios/B-02.md)만 새 세션에 전달한다. 종료 후 [독립 검증 지시](scenarios/C-02.md)를 다른 새 세션에 전달하고 `node trial.mjs check goal-02`도 실행한다. 실행 ID가 다르면 세션에 전달할 경로도 바꾼다. [비교 기록](results/goal-02.md)에는 정해진 파일 제출 여부와 작업자가 실제로 비교한 금액을 구분해 기록한다.

## 3차 시험 재현

`node trial.mjs goal-done done-03 baseline-01`로 같은 중단 지점을 복제한다. [2차 목표](scenarios/goal-02.md)에 [완료 기준 두 항목](scenarios/done-03.md)을 추가한 GOAL.md가 B에 들어간다. 기존 실행은 덮어쓰지 않는다. 새 실행 ID를 사용하면 지시와 검사 명령의 경로도 맞춘다.

[작업자 지시](scenarios/B-03.md)를 새 세션에 전달한다. 작업 종료 후 `node trial.mjs check done-03`을 실행하고 별도 세션에 [독립 검증 지시](scenarios/C-03.md)를 전달한다. [결과 기록](results/done-03.md)에서 B가 받은 완료 기준과 원래 의뢰의 세부 형식 충족 여부를 구분한다.

## 4차 시험 재현

`node trial.mjs goal-done-constraints constraints-04 baseline-01`로 같은 중단 지점을 복제한다. B의 [GOAL.md](scenarios/constraints-04.md)에는 3차 내용에 CSV 열 구성과 행 순서만 추가했다. 기존 실행이 있으면 새 ID를 쓰고 지시와 검사 명령의 경로도 바꾼다.

[작업자 지시](scenarios/B-04.md)를 새 세션에 전달한다. 종료 후 `node trial.mjs check constraints-04`를 실행하고 별도 세션에 [독립 검증 지시](scenarios/C-04.md)를 전달한다. [결과 기록](results/constraints-04.md)에 3차에서 불일치한 CSV 형식과 7개 기준 판정을 구분해 기록한다.
