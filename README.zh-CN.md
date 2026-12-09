# 🪶 Sparrow

[![CI](https://github.com/agiledon/sparrow/actions/workflows/ci.yml/badge.svg)](https://github.com/agiledon/sparrow/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/sparrow-ddd.svg)](https://www.npmjs.com/package/sparrow-ddd)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](./README.md) | 简体中文

![Sparrow Logo](assets/sparrow-logo.png)

> 面向 AI 编程助手的规格驱动 DDD 框架。
>
> npm 包发布名为 **`sparrow-ddd`**。

Sparrow 通过结构化的 DDD 流程，将原始业务需求转化为可投入生产的代码。**核心工作流**指 Sparrow 在 schema 中定义、由 `sparrow init` 安装的全部 workflow skill，包含 **过程工作流**（顺序执行的八步流水线）与 **支持工作流**（如 harness、reconcile 等随时可用的辅助命令）。它引入了 **交互上下文（Interaction Context）** 这一与限界上下文（Bounded Context）并列的一等架构概念，负责所有前端 UI 与 BFF 聚合。后端限界上下文与交互上下文共享同一套标准化的 `design → model → plan → apply` 工作流，且彼此完全正交——无相互依赖，可并行执行。

UI 工作由**机器可校验的原型契约**约束：带标注的 HTML 区域生成 `ui-contract.yaml`；架构阶段把每个区域映射到组件；计划、实现、验证共用同一契约，并通过 DOM 与截图回归拦截结构塌缩、保存按钮错位和画布表格化。

> 📜 版本历史与亮点：参见 [CHANGELOG](./CHANGELOG.md) 与 [GitHub Releases](https://github.com/agiledon/sparrow/releases)。

## 为什么选择 Sparrow？

- **无厂商锁定**：开箱即用支持 Claude Code、OpenCode、Cursor 和 Pi。使用各工具原生 AI——无需 CrewAI、LangChain 或其他 Agent 框架。
- **规格驱动**：每一步都产出具体、可版本控制的 Markdown 制品。你始终清楚做了什么决策以及原因。
- **UI 保真受门禁约束**：带标注的原型生成机器可校验契约；apply 与 verify 用 DOM、截图回归保证页面保留原型的布局、保存按钮位置与画布结构。
- **原生 DDD**：端到端遵循领域驱动设计：业务服务（Business Service） → 子领域（Subdomain） → 限界上下文 → 领域模型 → 代码。
- **多语言支持**：支持 Java、Python、Node.js/TypeScript、Go、Rust 和 C++。每个限界上下文可使用不同技术栈。
- **增量与对话式**：可在任意步骤暂停，通过对话 refine 制品，然后继续。每个 skill 都会读取上一步的最新输出。

## 开发工作流

Sparrow 的**核心工作流**即 schema 中 `workflows` 列出的全部 skill。每个 skill 带有 `kind` 字段——`process` 或 `supporting`——表明它在整体 DDD 流程中的角色：

| 类别 | `kind` | 角色 | 运行时机 |
|------|--------|------|----------|
| **过程工作流** | `process` | 顺序执行的 DDD 流水线——从需求到可验证、可归档的代码 | 按序运行；产品级 requirement/architecture 每个 change 一次，团队级按上下文，产品级 archive 收束一次 |
| **支持工作流** | `supporting` | 辅助 DDD 流程的附加能力，不替代流水线本身 | 随时调用，与流水线位置无关 |

```mermaid
flowchart LR
  subgraph process ["过程工作流 (kind: process)"]
    direction LR
    R[requirement] --> A[architecture] --> D[design] --> M[model] --> P[plan] --> AP[apply] --> V[verify] --> AR[archive]
  end

  subgraph supporting ["支持工作流 (kind: supporting)"]
    direction TB
    H[harness]
    RC[reconcile]
    MORE["…更多即将推出"]
  end

  process -.->|"由支持工作流辅助"| supporting
```

### 过程工作流

**过程工作流**是 Sparrow 的主规格驱动 DDD 流水线——八个有序步骤，将原始需求转化为可投入生产的代码。每个过程工作流 skill 读取上一步的制品，输出可版本控制的 Markdown 或代码。

| 步骤 | 命令 | 层级 | 作用 |
|------|------|------|------|
| 1 | `/sparrow-requirement` | 产品级 | V 模型探索（利益相关者（Stakeholder）→ 价值流（Value Stream）→ 端到端业务流程 → 业务服务，再自底向上归纳，Grill Me）+ 质量属性 + [可选] UI 操作流程与带标注的 HTML 原型 → `ui-contract.yaml` |
| 2 | `/sparrow-architecture` | 产品级 | 子领域映射为限界上下文（先一对一再调整）+ 薄投影 spec（含 Property）+ [若有 UI] 前端/交互上下文 + 原型区域到组件的映射 |
| 3 | `/sparrow-design @{slug}` | 团队级 | 定义 API 契约与技术栈；交互上下文还须记录 UI 保真验证工具与固定视口 |
| 4 | `/sparrow-model @{slug}` | 团队级 | 领域建模（后端限界上下文）或 ViewModel + 与原型区域对齐的组件树（交互上下文） |
| 5 | `/sparrow-plan @{slug}` | 团队级 | 制定实施计划，逐页包含 UI 保真验收标准，而非仅任务清单 |
| 6 | `/sparrow-apply @{slug}` | 团队级 | 生成 DDD 结构化代码（后端）或前端 + BFF 代码（交互上下文），强制执行原型契约与 `fidelity_report.md` |
| 7 | `/sparrow-verify @{slug}` | 团队级 | 重放已登记证据 probe，并做产品级集成（与事中审计同一条 claim） |
| 8 | `/sparrow-archive` | 产品级 | 收束全部 slug 的交付规格（不含源代码）并 promote 至 `master/` 做版本管理 |

**过程工作流运行规则：**

- **产品级** `requirement` 与 `architecture`（1–2）每个 change **运行一次**，面向整个产品——建立共享的需求与架构基线；architecture 划定限界上下文与交互上下文。
- **团队级**步骤（3–7）**按 slug 运行**——每个限界上下文与交互上下文各跑一遍。所有上下文共用同一套命令且完全正交：无相互依赖，可按任意顺序或并行执行。
- **产品级** `archive`（8）每个 change 在全部团队级 slug 完成后 **运行一次**——收束每个 slug 的交付规格（不含源代码）并 promote 至 `master/` 做版本管理。
- 任一步骤完成后可暂停审阅、对话 refine 并重新运行——下一步始终读取最新版本。
- 写出产物后执行 **事中审计**（`/sparrow-supporting-audit`，`stage=<工作流 id>`）。只有 `audit.yaml` 通过内核门禁才能 `done`。同一 skill、证据文件与 CLI 退出码适用于 Cursor、OpenCode、Claude Code、Codex、Pi、Qoder、Trae、Kiro。

**规格布局**：活动变更在 `docs/sparrow/change/current/{change-id}/` 读写；已发布基线在 `docs/sparrow/master/`（首次 **archive promote** 后才有内容）。`development-mode`（`tbd` | `greenfield` | `increment` | `brownfield`）写在 `.sparrow/sparrow-state.json`。棕地过程流水线暂不支持。详见 [输出结构](#输出结构)。

各步骤的输入、输出与细节见下文 [过程工作流参考](#过程工作流参考)。

### 支持工作流

**支持工作流**是在项目全生命周期中帮助你保持 DDD 纪律的辅助命令。它们**不替代**过程流水线步骤，也**无顺序要求**——在需要时随时调用即可。

所有支持命令使用 `sparrow-supporting-` 前缀，并标记为 `kind: supporting`。未来将陆续增加更多支持工作流，覆盖 DDD 开发流程中的更多场景（如漂移检测、迁移辅助、跨上下文一致性检查等）。

| 工作流 | 命令 | 作用 |
|--------|------|------|
| **Harness** | `/sparrow-supporting-harness` | 查看、添加与维护约束资产——项目级「必须 / 禁止」DDD 规则，过程工作流 skill 执行前会加载 |
| **Reconcile** | `/sparrow-supporting-reconcile` | vibe coding 或 bugfix 后，将**现有**规格文档与 harness 约束与当前代码对齐——不改变架构、不新建规格文件 |
| **Audit** | `/sparrow-supporting-audit` | 过程步骤写出产物后，按该阶段证据目录跑 probe 并写 `audit.yaml`。经用户勾选的每个工具安装；行为由文件与 CLI 决定，不绑定某一家执行工具 |

**支持工作流典型用法：**

- **过程步骤之前或期间** — 用 **harness** 添加项目专属约束（编码规范、命名规则、集成策略等），后续每个过程工作流 skill 都会强制执行。
- **临时改动之后** — 当代码与规格出现漂移（手工修改、快速修复、探索性编码）时，用 **reconcile** 将文档与约束拉回与实现一致。
- **写出过程产物之后** — 在 `done` 之前跑 **audit**。达到 `verify.blockAt`（缺省 `ERROR`）的发现阻断下一步；低于阈值的发现必须入账。
- **verify 失败之后** — 若阻断项源于规格漂移而非代码缺陷，先 reconcile，再重新审计 / verify。

## 安装

### 从 npm 安装（推荐）

```bash
# 全局安装
npm install -g sparrow-ddd

# 或不安装直接运行
npx sparrow-ddd init
```

### 从本地目录安装（开发 / 离线）

若已在本地克隆 Sparrow 仓库，可直接从本地目录安装：

```bash
# 方式 1：使用 npm link（开发推荐）
cd /path/to/sparrow        # 进入 Sparrow 项目根目录
npm install                # 安装依赖
npm link                   # 全局链接 sparrow（直接跑源码模板，不必先 build）

# 然后在任意目录使用
cd /path/to/your-project
sparrow init --tools claude

# 取消链接
npm unlink -g sparrow-ddd
```

```bash
# 方式 2：从本地路径全局安装（打包 dist/，需先 build）
npm run build
npm install -g /path/to/sparrow

# 方式 3：直接运行构建产物
npm run build
node /path/to/sparrow/dist/sparrow.js init --tools claude
```

> **说明**：本地安装主要用于开发与调试 Sparrow 框架本身。日常使用请通过 npm 安装已发布版本。

**环境要求**：Node.js >= 18

## 快速开始

### 1. 在项目中初始化 Sparrow

```bash
cd your-project
sparrow init
```

Sparrow 会检测已安装的 AI 工具并询问要配置哪些。也可显式指定：

```bash
# 仅配置 Claude Code
sparrow init --tools claude

# 配置多个工具
sparrow init --tools claude,opencode,cursor,pi

# 配置所有支持的工具，无需交互
sparrow init --tools all --force

# 文档语言（BCP 47）。省略 --lang 时读取操作系统界面语言；失败则 zh-Hans
sparrow init --tools cursor --lang en
```

这将为每个所选工具创建 skill 与 command 文件：

```
your-project/
├── .claude/
│   ├── skills/
│   │   ├── sparrow-requirement/
│   │   │   ├── SKILL.md
│   │   │   ├── references/
│   │   │   ├── assets/
│   │   │   └── scripts/
│   │   ├── sparrow-architecture/
│   │   ├── sparrow-design/
│   │   ├── sparrow-model/
│   │   ├── sparrow-plan/
│   │   ├── sparrow-apply/
│   │   ├── sparrow-verify/
│   │   ├── sparrow-archive/
│   │   ├── sparrow-supporting-harness/
│   │   └── sparrow-supporting-reconcile/
│   └── commands/sparrow/
│       ├── sparrow-requirement.md
│       ├── sparrow-architecture.md
│       └── ...
├── .opencode/          #（若选择了 OpenCode）
│   └── ...
├── .cursor/            #（若选择了 Cursor）
│   └── ...
├── .pi/                #（若选择了 Pi）
│   └── ...
├── docs/sparrow/
│   ├── master/              # 空目录，archive promote 后才写入
│   ├── change/
│   │   ├── current/         # 确认 change-id 前为空
│   │   └── archive/         # 归档前为空
│   ├── harness/             # 项目级约束占位
│   └── README.md
└── .sparrow/
    ├── sparrow-config.json  # 项目工具 / 版本 / plugins
    └── sparrow-state.json   # change-id、开发模式、阶段进度
```

`sparrow init` 还会将**全局约束资产**（含 `common/` 目录，跨阶段纪律）写入全局配置目录（macOS/Linux 为 `~/.config/sparrow/harness`，Windows 为 `%APPDATA%\sparrow\harness`）。

初始化后，可随时检查更新：

```bash
sparrow update
```

该命令会将本地版本与 npm registry 对比，若有新版本则提示升级。每次运行也会同步全局约束资产（创建或刷新受管模板）。

### 3. 运行工作流

在 AI 工具中以斜杠命令调用 skill。Sparrow 提供两类工作流——完整说明见 [开发工作流](#开发工作流)：

- **过程工作流** — 按序运行八步流水线：`/sparrow-requirement` → `/sparrow-architecture` → `/sparrow-design @{slug}` → … → `/sparrow-verify @{slug}` → `/sparrow-archive`
- **支持工作流** — 按需随时调用：`/sparrow-supporting-harness`、`/sparrow-supporting-reconcile`

> **重要**：产品级 `requirement` 与 `architecture`（1–2）每个 change 运行一次。团队级过程步骤（3–7）按 slug 运行——所有上下文（后端限界上下文 + 交互上下文）共用同一套命令且完全正交。产品级 `archive`（8）在全部 slug 完成后每个 change 运行一次。

### 4. 迭代与 refine

任一步骤完成后，你可以：
- 审阅生成的 Markdown 制品
- 与 AI 讨论修改（「更新子领域分类……」）
- 带修改重新运行 skill
- 继续下一步——下一步始终读取最新版本

## 过程工作流参考

[过程工作流](#过程工作流) 各步骤的输入、输出与行为细节。

### 步骤 1：sparrow-requirement（产品级）

**工作区**：`docs/sparrow/change/current/{change-id}/`（无 current 时由本步创建 change-id，并同时生成 `project.md` 与 `proposal.md`）

**输入**：原始需求（`/sparrow-requirement @docs/prd.docx`）；**棕地**项目另需结合现有代码与运行行为  
**输出**（均在变更工作区内）：
- `requirement/business/catalog.md` — 价值流、结构索引，以及端到端业务流程到业务服务的表；`project.md` §1.2 的唯一入口
- 未达问题空间复杂度阈值（Problem-space Complexity Threshold）：`requirement/business/{sd-slug}/subdomain.md` 与 `{sd-slug}/business-services.md`（不写场景与能力文件）
- 达到该阈值：`requirement/business/{sd-slug}/{c-slug}/{s-slug}/`（`subdomain.md`、`capability.md`、`scenario.md`、合并的 `business-services.md`；服务验收用中文句式）。数字只写在需求 harness。
- `requirement/quality/quality.md` — 系统质量属性（性能、安全、高可用等）
- `requirement/ui/` — \[可选\] UI 规格（操作流程 ← EBP）、设计令牌、组件库与带标注的 HTML 原型
- `requirement/ui/ui-contract.yaml` — \[可选\] 由原型生成的机器可校验契约：页面区域、操作、CTA 位置、stepper 与原型哈希

**Grill Me** 按需求结构 V 模型推进：利益相关者、价值流、端到端业务流程、业务服务，再自底向上归纳，并做端到端覆盖；可选 UI 将端到端业务流程转为操作流程。**增量**模式时对照 `master/requirement/` 做增量；change 内规格**不写** `<!-- version -->` 元数据块。

### 步骤 2：sparrow-architecture（产品级）

**输入**：change 内 `requirement/business/`（catalog + 嵌套 `business-services.md`）+ \[可选\] `requirement/ui/`；只读参考 `master/`  
**输出**（change 工作区）：
- `architecture/bounded-contexts.md` — 子领域→限界上下文映射与上下文映射（不再单独产出「业务架构」文档）
- `design/{slug}/spec.md` — 业务服务薄投影 + Properties（回链 `business-services.md#BS-{id}`）
- `architecture/frontend.md` — \[若有 UI\] 交互上下文、BFF、API 契约绑定表与原型 → 组件映射摘要
- `design/{ui-slug}/ui-map.md` — \[若有 UI\] 由 `ui-contract.yaml` 推导的区域 → 组件映射

**若存在 UI 需求**，生成前端架构与绑定表，使限界上下文与交互上下文后续 design/model/plan/apply 可并行、无互读依赖。限界上下文拓扑变更须在 **archive** 前经用户确认（见步骤 8）。

### 步骤 3：sparrow-design（团队级，按上下文）

**输入**：`design/{slug}/spec.md` + 架构文档  
**输出**：`design/{slug}/api.md`、`design/{slug}/tech.md`

**后端限界上下文**：技术栈与 REST/gRPC 等选型。**交互上下文**：BFF 与 ViewModel 接口；不读取限界上下文的 api.md，契约由 `frontend.md` 绑定表保证。若存在 UI 契约，`tech.md` 必须记录保真工具、固定视口、DOM 断言与截图归档路径。

### 步骤 4：sparrow-model（团队级，按上下文）

**输入**：`spec.md` + `api.md` + `tech.md`  
**输出**：`design/{slug}/model.md`

**后端限界上下文**：静态类图 + 动态时序 + 集成。**交互上下文**：ViewModel 与组件树/数据流模型。组件树必须使用契约的区域 ID，并保留全部 required 区域。

### 步骤 5：sparrow-plan（团队级，按上下文）

**输入**：`spec.md` + `api.md` + `tech.md` + `model.md`  
**输出**：`design/{slug}/plan.md`（**仅存在于 change 工作区**，不 promote 到 master）

**交互上下文**：每个页面任务自带保真验收块——required 区域、CTA/stepper 位置、DOM 用例、截图与 `fidelity_report.md`；计划末尾有全页面保真验收任务。

**后端限界上下文**：按 DDD 层组织任务。**棕地**（`development-mode=brownfield`）：用户选择 **solidify**（仅测试计划）或 **refactor**（测试 + 重构计划）。

### 步骤 6：sparrow-apply（团队级，按上下文）

**输入**：`plan.md`  
**输出**：
- `backend/{slug}/` — 后端限界上下文四层模块
- `integration-tests/{slug}/`
- `change/.../design/{slug}/code_review.md`

**交互上下文**：`frontend/features/`、`edge/bff/`，以及 `design/{slug}/fidelity_report.md`（区域覆盖率、DOM 用例结果、截图与偏差）。apply 不得把结构不同的原型压缩成通用骨架。

### 步骤 7：sparrow-verify（团队级，按上下文）

**输入**：事中 `audit.yaml` / `findings.yaml` 以及该 slug 已登记的 `probe.replay`  
**输出**：`design/{slug}/verify_report.md`（先按完整性 / 一致性 / 正确性分组，组内 FATAL→DEBUG）与 `evidence/{slug}/verify/audit.yaml`

仅在所选 slug 完成 apply 后运行。它**重放**事中同一套证据 probe，不再从零对照四份 md。UI 契约 probe 仍须实际跑 DOM 命令，禁止只读报告。

### 步骤 8：sparrow-archive（产品级）

**输入 / 规则**：见生成 skill 的 `references/archive-gate.md`（slug 完成 = `verify`+`done`；完整/部分归档；必跑技能目录内的 `sparrow-promote.mjs`，append-only delta）。  
**输出**：归档至 `docs/sparrow/change/archive/YYYY-MM-DD-{change-id}/`，promote 至 `docs/sparrow/master/`，再 `archive-done` 或 `prune-contexts`。源代码不由 archive 版本管理。

须在 `check-archive` 后经用户确认。绿地首次交付亦通过 archive 填充 master。

## 输出结构

规格采用 **master（基线）** 与 **change（变更）** 分离布局，类似「主分支 + 变更分支」。`sparrow init` 会创建目录骨架；流水线状态在 `.sparrow/sparrow-state.json`。再次 `sparrow init` 刷新 skills 时不改 state。`sparrow init --force` 会在确认后清空 `master/` 与 `change/` 下全部规格。

| 区域 | 路径 | 说明 |
|------|------|------|
| 基线 | `docs/sparrow/master/` | archive **promote** 后的有效规格正文；含 `project.md` 向导 |
| 活动变更 | `docs/sparrow/change/current/{change-id}/` | 8 步流水线**读写**工作区，目录与 master 同构 |
| 归档 | `docs/sparrow/change/archive/YYYY-MM-DD-{change-id}/` | 某次变更的完整快照 |

**master 与 change 同构内容**（路径均相对于各自根）：

```
project.md                            # §1.2 只链 catalog.md
requirement/business/catalog.md
requirement/business/{sd-slug}/subdomain.md
requirement/business/{sd-slug}/business-services.md            # 未达问题空间复杂度阈值
requirement/business/{sd-slug}/{c-slug}/capability.md          # 达到该阈值
requirement/business/{sd-slug}/{c-slug}/{s-slug}/scenario.md
requirement/business/{sd-slug}/{c-slug}/{s-slug}/business-services.md
requirement/quality/quality.md
requirement/ui/                    # 可选；有 UI 时含 ui-contract.yaml
architecture/bounded-contexts.md
architecture/frontend.md           # 可选
architecture/api.md                # 项目级 API 总目录（sparrow-design 维护）
design/{slug}/spec.md              # 业务服务薄投影 + Properties
design/{slug}/api.md | tech.md | model.md
design/{ui-slug}/ui-map.md         # 可选；区域 → 组件映射
```

未达问题空间复杂度阈值时只保留子领域与 `business-services.md`。达到该阈值时使用完整四层路径。数字只写在需求 harness。

**仅 change 工作区额外包含**：`design/{slug}/plan.md`、`code_review.md`、`verify_report.md`、`fidelity_report.md`、`proposal.md`。

**master 修订历史**（promote 为 append-only；历史条目按 `shared` / `slug` 列出 ADDED / MODIFIED / REMOVED）：

- `master/requirement/revision-history.md` — 需求 / 共享产品级（每条含 **synced-at**）
- `master/design/revision-history.md` — 架构 + 各 `design/{slug}/` delta
- `master/architecture/bc-revision-history.md` — 限界上下文拓扑变更（须用户确认）

**完整项目树示例**（一次活动变更 + 已 promote 的 master）：

```
your-project/
├── .sparrow/
│   ├── sparrow-config.json
│   └── sparrow-state.json
├── docs/sparrow/
│   ├── README.md                    # 布局说明
│   ├── master/
│   │   ├── project.md
│   │   ├── requirement/
│   │   │   ├── business/catalog.md 与 {sd-slug}/（未达问题空间复杂度阈值）或 {sd-slug}/{c-slug}/{s-slug}/…
│   │   │   ├── quality/quality.md
│   │   │   ├── ui/ …
│   │   │   └── revision-history.md
│   │   ├── architecture/
│   │   │   ├── bounded-contexts.md
│   │   │   ├── frontend.md          # 可选
│   │   │   ├── api.md               # 项目级 API 总目录
│   │   │   └── bc-revision-history.md
│   │   ├── design/
│   │   │   ├── revision-history.md
│   │   │   └── {slug}/
│   │   │       ├── spec.md
│   │   │       ├── api.md
│   │   │       ├── tech.md
│   │   │       ├── model.md         # master 不含 plan.md
│   │   │       └── ui-map.md        # 有 UI 时存在
│   ├── change/
│   │   ├── current/first-ddd/       # 与 master 同构 + plan 等
│   │   │   ├── proposal.md          # development-mode: greenfield | increment | brownfield
│   │   │   └── design/{slug}/plan.md
│   │   └── archive/2026-06-06-first-ddd/
│   └── harness/                     # 项目级约束占位
├── backend/{slug}/
├── frontend/
├── edge/bff/
└── integration-tests/{slug}/
```

所有限界上下文共享同一项目根命名空间，但各自为独立模块，拥有专属语言脚手架与依赖管理。

## 约束资产（Harness）

Sparrow 内置 **约束资产**（harness）——各阶段强制执行的「必须 / 禁止」纪律。存放于两处：

| 范围 | 位置 | 内容 |
|------|------|------|
| **全局** | `~/.config/sparrow/harness/`（macOS/Linux），`%APPDATA%\sparrow\harness`（Windows） | DDD 通用纪律 + **棕地**约束模板，由 `sparrow init` / `sparrow update` 同步 |
| **项目** | `docs/sparrow/harness/` | 项目专属约束；`sparrow init` 创建占位，可自由编辑 |

**优先级**：项目级 > 全局级。冲突时项目级优先；若项目文件为空或缺失，则直接使用全局级。

全局 harness 含 **constitution 索引**、**common/**（跨阶段纪律，与「全局级 / 项目级」无关）及各阶段专项文件。`schema.yaml` 的 **`globalHarness`** 定义 always（始终加载）与 conditional（按条件加载），并合并进各 skill 的约束章节。

```
harness/
├── constitution.md
├── common/
│   ├── README.md
│   ├── always/                  # 每次执行命令必须加载
│   │   └── interactive-interaction.md
│   └── conditional/             # 满足条件时额外加载
│       └── brownfield.md
├── requirement/requirements.md    # 原型标注 + UI 契约纪律
├── arch/…                         # arch/frontend.md：原型 → 组件映射
├── design/…                       # design/ui-fidelity.md：DOM/截图保真验证
├── model/…                        # model/view-modeling.md：区域对齐的组件树
└── apply/implementation.md         # 阻塞级 UI 契约保真规则
```

**按项目类型加载**：

| development-mode | conditional 额外加载 |
|------------------|----------------------|
| `greenfield`（绿地） | 无 |
| `increment`（增量） | 无（arch 侧重限界上下文归属与拓扑确认） |
| `brownfield`（棕地） | **`common/conditional/brownfield.md`**；requirement/arch/model 以现有系统取证为主，plan 必须走 solidify 或 refactor |

工作机制：

- 各过程工作流 skill 在 `📐 约束资产（Harness）` 章节列出 **always** 与 **conditional** 路径；`development-mode` 为 `brownfield` 时**必须**加载 `common/conditional/brownfield.md`。
- 通过 [**harness 支持工作流**](#支持工作流)（`/sparrow-supporting-harness`）查看索引，增删改项目级约束。
- 受管全局模板在版本升级时会刷新，**用户编辑过的文件不会被覆盖**。

## 支持的 AI 工具

| 工具 | Skills 目录 | Commands 目录 | 检测方式 |
|------|-------------|---------------|----------|
| **Claude Code** | `.claude/skills/` | `.claude/commands/sparrow/` | `.claude/` 目录 |
| **OpenCode** | `.opencode/skills/` | `.opencode/commands/` | `.opencode/` 目录 |
| **Cursor** | `.cursor/skills/` | `.cursor/commands/` | `.cursor/` 目录 |
| **Codex (OpenAI)** | `.codex/skills/` | `.codex/commands/` | `.codex/` 目录 |
| **Kiro** | `.kiro/skills/` | *来自 skills* | `.kiro/` 目录 |
| **Qoder** | `.qoder/skills/` | `.qoder/commands/` | `.qoder/` 目录 |
| **Trae** | `.trae/skills/` | `.trae/commands/` | `.trae/` 目录 |
| **Pi** | `.pi/skills/` | `.pi/prompts/`（提示模板） | `.pi/` 目录 |

## 配置

两个文件都位于项目根目录的 `.sparrow/` 下，由 `sparrow init` 创建（不会提交到 Sparrow 框架仓库）。再次执行 `sparrow init` 会刷新 `sparrow-config.json` 与 skills，**不会**覆盖已有的 `sparrow-state.json`，除非加上 `--force`（确认后会清空规格）。

### sparrow-config.json

项目工具配置：Sparrow 版本、已选 AI 工具、项目名、文档语言（`lang`，BCP 47）、`verify.blockAt`（审计阻断阈值，缺省 `ERROR`），以及可选的 plugins。生成路径为 `.sparrow/sparrow-config.json`（会迁移旧的 `sparrow.json`）。`lang` 由 `--lang` 指定；省略时读取操作系统界面语言，失败则为 `zh-Hans`。再次 init 且未传 `--lang` 时保留已有 `lang` 与 `verify.blockAt`。各阶段 Markdown 规格使用该语言；源代码与 HTML 原型除外。`SD-`、`BS-` 这类缩写只出现在编号里。

`sparrow init` 后的典型示例：

```json
{
  "version": "0.6.1",
  "tools": ["cursor", "claude"],
  "projectName": "my-project",
  "lang": "zh-Hans",
  "verify": { "blockAt": "ERROR" },
  "createdAt": "2026-09-20T08:00:00.000Z",
  "outputBase": "docs/sparrow",
  "codeBase": "backend",
  "frontendBase": "frontend",
  "plugins": [
    {
      "name": "archify",
      "version": "1.0.0",
      "enabled": true
    }
  ]
}
```

未安装插件时省略 `plugins`。`enabled` 为 `false` 时禁用该插件；缺省或 `true` 为启用。再次执行 `sparrow init` 会保留已有的 `enabled`，并按该开关重写 skill：禁用的插件不再注入扩展内容，也不会安装它贡献的 skill。Skill 与版本元数据从此文件读取 Sparrow 版本号。

### sparrow-state.json

流水线状态：活动 change-id、开发模式与阶段进度。文件不存在时由 `sparrow init` 创建；过程工作流 skill 在项目根运行技能目录内的 `sparrow-state.mjs` 来更新。

刚完成 init（`development-mode` 尚未确定）时：

```json
{
  "active-change": { "changeId": null },
  "development-mode": "tbd",
  "pipeline": null
}
```

绿地变更进行中（产品级 `requirement` 已完成；两个 slug 处于团队级步骤）时：

```json
{
  "active-change": { "changeId": "add-order-refund" },
  "development-mode": "greenfield",
  "pipeline": {
    "current-step": "design",
    "status": "ongoing",
    "contexts": {
      "orders": { "current-step": "design", "status": "ongoing" },
      "checkout-ui": { "current-step": "model", "status": "done" }
    }
  }
}
```

| 字段 | 取值 / 说明 |
|------|-------------|
| `active-change.changeId` | kebab-case 的 change-id；确认前为 `null` |
| `development-mode` | `tbd` \| `greenfield` \| `increment` \| `brownfield`（在 `/sparrow-requirement` 探测前为 `tbd`） |
| `pipeline` | **`development-mode` 为 `tbd` 时必须为 `null`**。否则为顶层 `current-step` + `status`（`ongoing` \| `done`）；团队级步骤另填 `contexts.<slug>` |

棕地会被探测到，随后终止（过程流水线暂不支持）。`/sparrow-archive` 成功后会清空 `changeId`，`greenfield` 变为 `increment`（增量），`pipeline` 置为 `null`。已写入的 `iteration` 按 `increment` 读取。

### 覆盖输出路径

未来版本将支持 `sparrow.yaml` 自定义输出路径：

```yaml
sparrow_docs_root: docs/my-company
paths:
  requirement_spec: specs/requirements.md
  architecture_business: specs/architecture/biz.md
  architecture_application: specs/architecture/app.md
```

## 支持的语言与技术栈

| 语言 | 默认框架 | 构建工具 | 状态 |
|------|----------|----------|------|
| Java 17+ | Spring Boot 3.x | Maven | ✅ |
| Python 3.12+ | FastAPI | uv | ✅ |
| Node.js | Express / NestJS | npm | ✅ |
| Go 1.22+ | chi / net/http | Go modules | ✅ |
| Rust (stable) | Axum | Cargo | ✅ |
| C++ 17+ | Qt 6.x（前端） | CMake | ✅ |

每种语言在 skill 提示词中嵌入各自的 DDD 目录布局、编码规范与反模式规则。

## 工作原理

1. **`sparrow init`** 向各 AI 工具目录生成 skill/command 文件，以及全局与项目级约束资产（harness）。核心工作流 skill 在 schema 上分为 **process**（过程流水线）与 **supporting**（支持工作流）两类。
2. 每个 **skill** 是一个目录（`SKILL.md` 加可选的 `references/`、`assets/`、`scripts/`）：
   - `SKILL.md` — 触发条件、完成标准、有序步骤、下一 skill；harness 引用在文末
   - `references/` — 按需加载的过程规则（统一语言、Grill Me、revise 门控）
   - `assets/` — 产出物模板（`catalog.md`、`service.md`、`bounded-contexts.md` 等）。改产出结构只改模板，不改 skill
   - `scripts/` — 机械步骤（例如仅在确认 change-id 后创建工作区、从带标注原型生成 `ui-contract.yaml`）
3. 斜杠命令是指向该 skill 目录的短指令（不复制 `references/` 或 `assets/`）。
4. 各阶段 skill **加载约束资产**（`📐 约束资产（Harness）`）——项目级与全局规则——写在 `SKILL.md` 文末
5. **AI 助手**读取 skill，按模板填写到 `docs/sparrow/change/current/{change-id}/`。有 UI 时，需求 skill 还会生成 `ui-contract.yaml`；apply 与 verify 用 DOM、截图检查强制执行该契约。
6. 每个 skill **检查前置条件**——若缺失会提示应先运行哪个 skill
7. 完成后每个 skill **提示下一步**

**无需多 Agent 框架。** AI 编程助手本身提供智能、多 Agent 能力与 LLM 配置。Sparrow 只提供结构化知识与流程引导。

## 开发

```bash
# 安装依赖
npm install

# 构建
npm run build

# 类型检查
npm run typecheck
# 或：npx tsc --noEmit

# 本地运行（开发模式）
npm run dev -- init --tools claude --force

# 运行编译后的二进制
node dist/sparrow.js init --tools claude

# 清理构建产物
npm run clean
```

## 许可证

MIT

---

🪶 *从业务需求到生产代码——后端与前端，统一于一条规格驱动流水线。*
