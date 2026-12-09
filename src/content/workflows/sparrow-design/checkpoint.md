## 检查清单

- [ ] API 数量 = spec.md 业务服务（Business Service）数（后端）或与 UI 页面对应（交互上下文）
- [ ] 每个序列图中 actor 向当前上下文只发起一次请求
- [ ] 组件图 provided/required 与 API 一致
- [ ] `architecture/api.md` 已录入当前 slug
- [ ] 交互上下文未读取限界上下文（Bounded Context） api.md
- [ ] 已执行 **sparrow-supporting-audit**（`stage=design` `slug={slug}`）；`evidence/{slug}/design/audit.yaml` 可通过门禁后才 `set-context {slug} design done`

## 阶段审计

写出本步产物后必须执行 **sparrow-supporting-audit**，参数 `stage=design slug={slug}`。只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。机械 probe 先跑 `sparrow-probe.mjs`。仅当 `sparrow-state.mjs set-context {slug} design done` 退出码为 0 时本阶段完成。产物：`evidence/{slug}/design/findings.yaml` 与 `evidence/{slug}/design/audit.yaml`。

## 下一步

执行 **sparrow-model @{slug}**。

{{PLUGIN:archify}}
{{HARNESS}}
