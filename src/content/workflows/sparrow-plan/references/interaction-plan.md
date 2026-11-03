## 🖥️ 交互上下文实现计划

> 以下内容适用于**交互上下文**。仅当当前 slug 在 project.md 中标注为「交互上下文」时执行。

### 任务组织原则

1. **以页面/交互上下文的用户旅程为粒度**，不以限界上下文（Bounded Context）为粒度
2. 任务按"基础设施 → BFF → 页面 → 集成"的顺序排列
3. 同一页面内的前后端任务可以标注并行
4. 每个页面任务**必须**自带保真验收标准；未通过 UI 契约校验的页面不得标记完成

### 保真前提

计划生成前**必须**读取 `requirement/ui/ui-contract.yaml` 与 `design/{ui-slug}/ui-map.md`。页面任务中的区域清单必须来自契约，**禁止**用“页面骨架”“通用容器”等措辞替代具体区域。

### 实现计划模板

\`\`\`markdown
# {交互上下文中文名称} 实现计划

## 任务 1：前端项目脚手架

**执行方**：\`dev\`
**可并行**：\`否\`

- [ ] 创建 frontend/ 项目结构
- [ ] 配置构建工具（{构建工具}）
- [ ] 初始化 UI 组件库和设计令牌
- [ ] 配置路由框架
- [ ] 配置状态管理

## 任务 2：BFF 聚合层脚手架

**执行方**：\`dev\`
**可并行**：\`是\`（可与任务 1 并行）

- [ ] 创建 edge/bff/ 项目结构
- [ ] 配置 BFF 运行时（{BFF 技术栈}）
- [ ] 配置 HTTP 客户端
- [ ] 定义 BFF 南向网关 port 接口（依据契约绑定表）

## 任务 3：限界上下文 API 契约桩（MockClient）

**执行方**：\`dev\`
**可并行**：\`是\`（可与任务 1/2 并行）

- [ ] 依据契约绑定表为每个下游限界上下文 API 生成 MockClient（fixture）
- [ ] 依据项目级 \`docs/sparrow/change/current/{activeChangeId}/architecture/api.md\` 预留 RealClient 端点映射（ACL）
- [ ] 配置装配层切换开关（如 \`BC_ADAPTER=mock|real\`）

## 任务 4：共享组件开发

**执行方**：\`dev\`
**可并行**：\`是\`（可与任务 5 并行）

- [ ] 实现共享 UI 组件（根据 component-library.md）
- [ ] 实现全局样式

## 任务 5：页面模块开发 — {页面名称1}

**执行方**：\`dev\`
**可并行**：\`是\`（不同页面可并行开发）

- [ ] 读取 `ui-contract.yaml`，列出本页全部 required 区域
- [ ] 创建 {PageName} 页面组件
- [ ] 逐区域实现组件（{Region1} → {Component1}、{Region2} → {Component2}…），禁止合并为通用容器
- [ ] 为页面与区域添加 `data-region` 标识
- [ ] 还原 CTA 位置：{action} 位于 `{region-id}`
- [ ] 还原 stepper：{有/无}，位置 `{region-id}`
- [ ] 实现 {BFF endpoint} BFF 聚合端点
- [ ] 实现 ViewModel 适配器（{VMName} ↔ BFF 响应映射）
- [ ] 实现前端服务层（调用 BFF 端点）
- [ ] 实现状态管理
- [ ] 编写/更新 Playwright DOM 保真用例（区域集合/顺序/父子关系/CTA 归属）
- [ ] 运行保真测试并更新 `fidelity_report.md`

## 任务 6：页面模块开发 — {页面名称2}
...

## 任务 7：集成测试

**执行方**：\`qa\`

- [ ] BFF 端点契约测试（基于 MockClient）
- [ ] 页面组件交互测试
- [ ] E2E 关键用户旅程测试（基于桩）

## 任务 8：契约桩切换（联调）

**执行方**：\`dev\`
**依赖**：本交互上下文聚合的所有目标限界上下文的 apply 均完成（其公开 API 已进项目级 \`docs/sparrow/change/current/{activeChangeId}/architecture/api.md\`）
**可并行**：\`否\`（跨上下文串行，排在最后）

- [ ] 运行契约测试，验证真实限界上下文实现满足契约绑定表
- [ ] 通过后切换 \`BC_ADAPTER=real\`，装配 RealClient
- [ ] 验证无残留桩（MockClient 未在生产启用）

## 任务 9：构建验证与评审准备

**执行方**：`dev`

- [ ] 运行完整构建与测试套件

## 任务 10：全页面 UI 保真验收

**执行方**：`dev`
**依赖**：任务 5–8 全部完成
**可并行**：`否`

- [ ] 对照 `ui-contract.yaml` 检查每页 required 区域覆盖率 = 100%
- [ ] 运行全部 Playwright DOM 保真用例，结果全绿
- [ ] 按 desktop / tablet / mobile 固定视口归档截图
- [ ] 检查 CTA 与 stepper 位置无偏差
- [ ] 写入 `design/{ui-slug}/fidelity_report.md`；存在 P0/P1 偏差时不得标记完成
\`\`\`

### 并行标记规则

- \`[P]\` 标记：可独立并行执行的任务
- 不同页面模块天然可并行
- BFF 聚合端点开发可与其调用的页面模块并行
- **契约桩切换（联调）是唯一的跨上下文串行节点**：依赖所有目标限界上下文完成，排在最后

