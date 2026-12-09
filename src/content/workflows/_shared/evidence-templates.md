# 证据记录模板

事中审计只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。规格与产品代码只读。claim 必须从模板 A 逐字拷贝。

## 模板 B — findings.yaml

```yaml
- findingId: F-YYYYMMDD-001
  evidenceId: REQ-04
  stage: requirement
  claim: |
    （从模板 A 逐字拷贝）
  severity: FATAL
  severityReason: null
  blockAt: ERROR
  blocking: true
  status: open
  observed: |
    probe 看到的值
  location: requirement/business/catalog.md
  message: |
    一句话现场
  recordedAt: 2026-12-09T09:00:00+08:00
  axes: [completeness]
```

`status`：`open` = 达到阻断阈值且未修；`recorded` = 低于阈值已入账；`resolved` = 重跑 probe 已绿。

## 模板 C — audit.yaml

```yaml
stage: apply
slug: identity-access
blockAt: ERROR
catalogIds: [APP-01]
ranIds: [APP-01]
openBlocking: []
ledgered: []
resolved: []
unrecorded: []
```

`openBlocking` 非空、`unrecorded` 非空或 `ranIds` ≠ `catalogIds` 时，`sparrow-state` 拒绝 `done`。
