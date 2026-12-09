## 检查清单

- [ ] 每个 api.md API 都有任务树入口（后端）或每个页面有 ViewModel（交互上下文）
- [ ] 类图与序列图操作一致；无裸 getter/setter；聚合间仅 ID 引用
- [ ] `project.md` 已更新
- [ ] 已执行 **sparrow-supporting-audit**（`stage=model` `slug={slug}`）；`evidence/{slug}/model/audit.yaml` 可通过门禁后才 `set-context {slug} model done`

## 阶段审计

写出本步产物后必须执行 **sparrow-supporting-audit**，参数 `stage=model slug={slug}`。只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。机械 probe 先跑 `sparrow-probe.mjs`。仅当 `sparrow-state.mjs set-context {slug} model done` 退出码为 0 时本阶段完成。产物：`evidence/{slug}/model/findings.yaml` 与 `evidence/{slug}/model/audit.yaml`。

## 下一步

执行 **sparrow-plan @{slug}**。

{{PLUGIN:archify}}
{{HARNESS}}
