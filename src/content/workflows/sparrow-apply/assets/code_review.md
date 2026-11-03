# Code Review — {slug}

> 生成时间：{ISO_8601}
> 生成者：sparrow-apply

## 范围

- 产品代码：`backend/` 或 `frontend/` + `edge/bff/`
- 对照：`spec.md` / `api.md` / `tech.md` / `model.md` / `plan.md`

## 构建与测试

- 构建：{通过 / 失败及命令}
- 测试：{通过 / 失败及命令}

## DDD 与模型对齐

- [ ] 领域层与 model.md 静态模型对齐
- [ ] 非领域层与 model.md 动态模型对齐
- [ ] API 层与 api.md 契约一致
- [ ] 无裸 getter/setter；聚合间 ID 引用；无跨聚合链式调用
- [ ] 引用路径 / 包名与文件位置一致

## 技术栈与规范

- [ ] 符合 tech.md
- [ ] 符合 `apply/implementation.md` 语言反模式禁令

## UI 保真核对（仅交互上下文）

> 对照 `requirement/ui/ui-contract.yaml`、`design/{ui-slug}/ui-map.md`、`design/{ui-slug}/fidelity_report.md` 与截图。

- [ ] 每页 `required` 区域覆盖率 = 100%
- [ ] 区域集合、顺序、父子关系与契约一致
- [ ] 所有 `data-cta` 位于 ui-map 指定区域
- [ ] stepper 仅在契约要求时出现，位置与状态文案一致
- [ ] `data-role="canvas"` 区域为可视化实现，未表格化
- [ ] Playwright DOM 保真用例通过，固定视口截图已归档

| 页面 | required 区域 | 已实现 | 区域顺序 | CTA 位置 | stepper | DOM 用例 | 截图 |
|------|---------------|--------|---------|---------|---------|---------|------|
| | | | | | | | |

偏差必须写入下方问题表；缺区域、结构不一致、CTA/stepper 位置错误属于**阻塞**，不得以“结构化骨架”通过评审。

## 问题

| 级别 | 描述 | 建议 |
|------|------|------|
| | | |

## 结论

{通过 / 需修复}
