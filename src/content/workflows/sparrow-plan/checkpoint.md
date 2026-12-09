## 检查清单

- [ ] 执行方仅为 `dev` 或 `qa`；qa 不写领域单元测试
- [ ] 无按层拆分的构建子模块；无 `application/command` 目录
- [ ] 数据库任务由领域模型推导
- [ ] `project.md` 已更新
- [ ] 已执行 **sparrow-supporting-audit**（`stage=plan` `slug={slug}`）；`evidence/{slug}/plan/audit.yaml` 可通过门禁后才 `set-context {slug} plan done`

## 阶段审计

写出本步产物后必须执行 **sparrow-supporting-audit**，参数 `stage=plan slug={slug}`。只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。机械 probe 先跑 `sparrow-probe.mjs`。仅当 `sparrow-state.mjs set-context {slug} plan done` 退出码为 0 时本阶段完成。产物：`evidence/{slug}/plan/findings.yaml` 与 `evidence/{slug}/plan/audit.yaml`。

## 下一步

执行 **sparrow-apply @{slug}**，完成后 **sparrow-verify @{slug}**。

{{HARNESS}}
