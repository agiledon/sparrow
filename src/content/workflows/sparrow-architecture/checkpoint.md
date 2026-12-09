## 检查清单

- [ ] 先有子领域（Subdomain）→限界上下文（Bounded Context）一对一表，偏离有理由；未在 arch 重划子领域
- [ ] ReAct 迭代至验证通过后才定稿 bounded-contexts.md
- [ ] 每个限界上下文有薄投影 spec；含 source 与 P-*；无流程全文副本
- [ ] 有 UI 则 frontend.md 契约绑定表无未解决的 ⚠️
- [ ] `project.md` 已列出全部 slug
- [ ] 已执行 **sparrow-supporting-audit**（`stage=architecture`）；`evidence/architecture/audit.yaml` 可通过门禁后才 `set-step architecture done`

## 阶段审计

写出本步产物后必须执行 **sparrow-supporting-audit**，参数 `stage=architecture`。只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。机械 probe 先跑 `sparrow-probe.mjs`。仅当 `sparrow-state.mjs set-step architecture done` 退出码为 0 时本阶段完成。产物：`evidence/architecture/findings.yaml` 与 `evidence/architecture/audit.yaml`。

## 下一步

按 project.md 中的 slug 执行 **/sparrow-design @{slug}**。各限界上下文与交互上下文互相独立，可并行。

{{PLUGIN:archify}}
{{HARNESS}}
