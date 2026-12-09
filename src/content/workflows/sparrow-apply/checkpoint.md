## 检查清单

- [ ] plan 步骤全部 `[x]`
- [ ] 构建与测试通过
- [ ] 代码与 model.md / api.md 对齐
- [ ] code_review.md 已生成
- [ ] 已执行 **sparrow-supporting-audit**（`stage=apply` `slug={slug}`）；`evidence/{slug}/apply/audit.yaml` 可通过门禁后才 `set-context {slug} apply done`

## 阶段审计

写出本步产物后必须执行 **sparrow-supporting-audit**，参数 `stage=apply slug={slug}`。只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。机械 probe 先跑 `sparrow-probe.mjs`。仅当 `sparrow-state.mjs set-context {slug} apply done` 退出码为 0 时本阶段完成。产物：`evidence/{slug}/apply/findings.yaml` 与 `evidence/{slug}/apply/audit.yaml`。

## 下一步

执行 **sparrow-verify @{slug}**。

{{HARNESS}}
