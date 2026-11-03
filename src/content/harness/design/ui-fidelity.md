# UI 保真验证约束（design / ui-fidelity）

本文件定义 sparrow-design 阶段**在存在 UI 契约时**必须确定的保真验证方式。

> ⚠️ 本约束文件仅在 `requirement/ui/ui-contract.yaml` 存在时生效。

## 验证方式纪律

1. **必须**在 `tech.md` 的「构建、测试与部署」中写明保真验证工具与命令；Web 端默认 Playwright。
2. **必须**定义固定视口：`desktop`、`tablet`、`mobile`，并记录宽高；截图与 DOM 断言都使用同一组视口。
3. **必须**定义两类证据：
   - **DOM 契约断言**：原型与实现的 `data-region` 集合、顺序、父子关系一致；`data-cta` 位于 ui-map 指定区域。
   - **截图**：每个页面按固定视口截图，作为人工视觉对照与回归基线。
4. **必须**把保真测试放在可重复执行的测试命令中，**禁止**只依赖人工目测。
5. 若项目已有视觉回归工具（如 Playwright `toHaveScreenshot`、Storybook、Chromatic），**必须**在 `tech.md` 记录并复用。

## 失败处理

1. `required` 区域缺失、区域顺序或父子关系不一致、CTA 位置错误 → 阻塞。
2. 截图与原型存在明显布局差异 → 阻塞；颜色 / 间距偏差按 P2 记录。
3. 保真测试未实现或未运行 → 视为未完成，不得进入 apply 的评审与 verify。
