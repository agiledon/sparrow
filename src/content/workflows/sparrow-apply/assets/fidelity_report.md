# UI Fidelity Report — {slug}

> 生成时间：{ISO_8601}
> 真相源：`requirement/ui/ui-contract.yaml` 与 `design/{ui-slug}/ui-map.md`

## 摘要

- 页面数：N
- required 区域覆盖率：{100% / n%}
- DOM 保真用例：{通过 / 失败}
- 截图视口：desktop / tablet / mobile
- 阻塞偏差：{n}

## 逐页核对

| 页面 | required 区域 | 已实现 | 区域顺序 | CTA 位置 | stepper | DOM 用例 | 截图 |
|------|---------------|--------|---------|---------|---------|---------|------|
| {slug} | {n} | {n} | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | {path} |

## 截图

| 页面 | desktop | tablet | mobile |
|------|---------|--------|--------|
| {slug} | {path} | {path} | {path} |

## 偏差清单

| 级别 | 页面 | 偏差 | 处理 |
|------|------|------|------|
| P1 | {slug} | {缺失区域 / CTA 错位 / 画布表格化} | {修复 / 待修复} |

## 结论

{通过 / 需修复}。存在 P0/P1 偏差时不得标记 plan 完成。
