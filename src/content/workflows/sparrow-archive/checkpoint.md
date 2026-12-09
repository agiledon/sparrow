## 检查清单

- [ ] change-id 已选；`check-archive` 已确认（verify+done 且 apply/verify 的 `audit.yaml` 过门禁）
- [ ] 已执行 **sparrow-supporting-audit**（`stage=archive`）；产物 `evidence/archive/findings.yaml` 与 `evidence/archive/audit.yaml`
- [ ] 未完成 slug 未归档/promote（部分时）
- [ ] 限界上下文（Bounded Context）拓扑已确认（若适用）
- [ ] archive + `sparrow-promote.mjs` 已执行
- [ ] 未 promote 源代码
- [ ] 完整 → `archive-done`；部分 → `prune-contexts` 保留 changeId

## 完成

- 完整：变更已归档；下次从 **/sparrow-requirement** 开始。
- 部分：已完成 slug 已同步 master；未完成仍在 `current`。

{{HARNESS}}
