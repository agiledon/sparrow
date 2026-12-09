# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.6.2]

### Added

- **Stage evidence catalog and in-stage audit**: Each process step has template-A evidence (`src/content/evidence/{id}.yaml`) whose `claim` is copied into harness MUST, `sparrow-supporting-audit`, and `sparrow-verify` replay. Findings use DEBUG…FATAL; `.sparrow/sparrow-config.json` `verify.blockAt` (default `ERROR`) blocks `done`. Mechanical kinds `files-exist` / `set-equal` / `count-equal` run via `sparrow-probe` / `sparrow probe <id>`. The audit skill is installed through every ToolCommandAdapter; `done` is a kernel refusal, not a host-specific sub-agent API.
  - **阶段证据与事中审计**：同一条 claim 进入事前 harness、事中 `sparrow-supporting-audit`、事后 verify。`set-step`/`set-context done` 读取 `audit.yaml`；无审计或 `openBlocking` 非空则拒绝。与 Cursor / OpenCode / Claude Code / Codex / Pi / Qoder / Trae / Kiro 解耦。

- **Machine-checkable UI contract**: Requirement prototypes are annotated with `data-region` / `data-role` / `data-action` / `data-cta`; `build-ui-contract.mjs` emits `requirement/ui/ui-contract.yaml`. Architecture writes `design/{ui-slug}/ui-map.md`, plan tasks carry per-region fidelity acceptance, apply produces `fidelity_report.md` with DOM tests and screenshots, and verify blocks missing regions, collapsed layouts, misplaced CTAs, and table-based canvases.
  - **可校验 UI 契约**：原型标注区域/操作/CTA，脚本生成契约；架构产出区域→组件映射；计划、实现、验证逐级以契约为门禁，防止用通用骨架替代原型。

### Changed

- **Requirement input**: `@` paths that are plain text or Markdown (`.txt`, `.text`, `.md`, `.markdown`) are read directly. `.doc`, `.docx`, and `.pdf` still go through `sparrow ingest`.
  - **需求输入**：纯文本与 Markdown 直接读取；`.doc`、`.docx`、`.pdf` 仍执行 `sparrow ingest`。

### Added

- **Change revisions**: An unarchived change is revised in place. After a full archive, only `sparrow-requirement` may start the next change, in `increment` mode. Each revision appends `change/current/{id}/delta.md` with an impact scope and ADDED / MODIFIED / REMOVED / RENAMED. Specs stay full documents. Code changes happen only in `sparrow-apply`, and only for slugs named in that scope. `delta.md` is not promoted to `master/`.
  - **变更修订**：未归档时修订当前 change；完整归档后只能从 requirement 进入 increment。每次修订把影响范围和四种 Delta 追加到 `delta.md`。规格仍是全文。代码只在 apply 中按影响范围修改。对账不进入 master。

## [0.6.1] - 2026-10-04

### Changed

- **On-demand skill files**: Each skill's `SKILL.md` names only the first `steps/` file. References and assets are named inside the step that uses them, so later files (such as Grill Me or UI templates) are not read at the start.
  - **技能按需加载**：`SKILL.md` 只点名第一步；`references` 与 `assets` 留在对应步骤文件中，避免一开始读完全部附属文件。

- **project.md at change-id confirmation**: `ensure-change-workspace.mjs` writes `change/current/{change-id}/project.md` from the shared template as soon as the change-id is confirmed (on `--create`, and on `--check` when the workspace already exists). Existing files are not overwritten. The requirement phase still updates checkbox status at the end.
  - **确认 change-id 时生成 project.md**：工作区创建时即写入向导；已存在不覆盖。需求阶段结束时仍只更新勾选。

- **Workflow taxonomy (docs)**: Sparrow **core workflows** are the full schema `workflows` set (process + supporting). Pipeline steps use `kind: process` (过程工作流); auxiliary commands use `kind: supporting` (支持工作流). README updated; replaces the old core-vs-supporting top-level split and `kind: core`.
  - **工作流分类（文档）**：**核心工作流** = schema 全部 workflow；**过程工作流**（`process`）与 **支持工作流**（`supporting`）为其下两类。

### Added

- **Requirement document ingest**: `sparrow ingest` parses `.md` / `.doc` / `.docx` / `.pdf` into a content-addressed cache (sections, verbatim `signals.md`, OCR'd figures, `read-plan.json`). `/sparrow-requirement @path` runs ingest and reads only the plan. Progress goes to stderr; stdout is a one-line summary.
  - **需求文档解析**：`sparrow ingest` 将 md/doc/docx/pdf 解析为缓存文本与 `read-plan.json`；requirement skill 只按清单阅读。进度在 stderr，不经过模型。

### Changed

- **Nested business-requirement tree**: Problem-space specs nest as `requirement/business/{sd-slug}/[{c-slug}/]{s-slug}/` with fixed filenames (`subdomain.md`, optional `capability.md`, `scenario.md`, `business-services.md`). Multiple BS under one scenario merge into that scenario's `business-services.md` (`## BS-{id}`). Omit the capability layer when that SD has about ≤3 capabilities or only 1 C. `project.md` §1 is a fixed template: **1. 产品需求（问题空间）**; §1.1 links only `catalog.md`. Arch `source` and workflow-block require `business-services.md`. Flat four-directory layouts migrate via `compat-migrate.md`.
  - **业务需求嵌套目录**：按 SD→C（可选）→S 落盘；同场景 BS 合并为 `business-services.md`；`project.md` 1.1 只链 catalog。旧扁平四目录按 `compat-migrate.md` 迁移。

- **Quality attributes path**: Renamed `requirement/quality/prd-quality.md` to `requirement/quality/quality.md` (skill asset `quality.md`). Migrate via `compat-migrate.md`.
  - **质量属性路径**：`prd-quality.md` 更名为 `quality.md`。

- **Removed deprecated skill asset** `prd-business.md` (legacy single-file business requirements). Use nested `catalog.md` + `business-services.md`; migrate existing repos via `compat-migrate.md`.
  - **移除** 已弃用模板 `prd-business.md`；新产出使用嵌套业务需求树。

### Fixed

- **Local `npm link` CLI**: `bin/sparrow.js` is a launcher that runs TypeScript source in a git checkout, so `sparrow init` writes the current skill templates without requiring a rebuild. Published installs still load `dist/sparrow.js`.
  - **本地链接**：开发目录下 `sparrow` 直接跑源码模板，避免 `init` 写出过期 skill。

## [0.6.0] - 2026-09-21

### Added

- **Document language**: `sparrow-config.json` field `lang` (BCP 47). `sparrow init --lang` sets it; otherwise the OS UI language is detected (macOS `AppleLanguages`, Windows `CurrentUICulture`, Linux `LC_ALL` / `LC_MESSAGES` / `LANG`), falling back to `zh-Hans`. Always-harness `common/always/document-language.md` requires Markdown deliverables in that language (source and HTML prototypes excluded; EARS / property tokens stay in English).
  - **文档语言**：`lang` 写入配置；`--lang` 优先，否则按操作系统探测，失败为简体中文。文档型交付物遵循该语言。

### Changed

- **Problem-space hierarchy**: Requirement produces `catalog.md` + `subdomains/` / `capabilities/` / `scenarios/` / `services/` (EARS acceptance, EBP coverage). Subdomain partitioning moves out of arch. Grill Me aligns with SD→C→S→EBP→BS; UI converts EBP to end-to-end operation flows.
  - **问题空间分层**：requirement 产出 catalog 与分层资产；子领域前移到 requirement；Grill Me 对齐层次与端到端流程；UI 由 EBP 转操作流程。
- **Solution-space rename**: Arch produces `architecture/bounded-contexts.md` (not business/application architecture). Spec slices are thin projections + **Properties** (EARS→P). Harness: `requirement/subdomains.md`, `arch/bounded-contexts.md`, `arch/spec-slice.md`.
  - **解空间更名**：arch 产出 `bounded-contexts.md`；spec 为薄投影 + Property；harness 路径同步调整。
- **Breaking paths**: Prefer new layout; migrate `prd-business.md`, `architecture/business.md`, `architecture/application.md` via skill `compat-migrate.md`. Re-run `sparrow init` / `sparrow update`.
  - **破坏性路径变更**：旧路径按 `compat-migrate.md` 迁移；重新执行 init/update 刷新 skill。
- **Archive readiness gate**: `sparrow-state.mjs check-archive` / `prune-contexts` gate archive on per-slug `verify`+`done`. Full vs partial archive. Promote via generated `sparrow-promote.mjs` (**append-only delta**). Canonical narrative: skill `references/archive-gate.md`. State script is generated from `src/kernel/runtime/project-state*` (single source).
  - **归档门控**：按 slug 的 `verify`+`done`；完整/部分归档；`sparrow-promote.mjs` 只追加 delta；契约见 `archive-gate.md`。
- **Core workflow levels**: `archive` is product-level (once per change, after all slugs). Team-level steps are design → verify (per slug). Product-level bookends are requirement → arch and archive.
  - **核心工作流层级**：`archive` 为产品级（每个 change 在全部 slug 完成后运行一次）。团队级为 design → verify（按 slug）。产品级两端为 requirement → arch 与 archive。
- **Project state**: `.sparrow/sparrow-state.json` holds `active-change`, `development-mode` (`tbd` until `/sparrow-requirement` detects it), and `pipeline` progress. Replaces `active-change.json`. If mode is `tbd`, `pipeline` is always null. Brownfield is detected then aborted (not implemented). Re-run `sparrow init` / `sparrow update` to refresh skills; `sparrow init --force` wipes specs after confirmation.
  - **项目状态**：`.sparrow/sparrow-state.json` 记录 change-id、开发模式与阶段进度。`tbd` 时 pipeline 为空。棕地探测后暂不进入核心流程。`sparrow init --force` 会在确认后清空规格。
- **Config rename**: `.sparrow/sparrow.json` → `.sparrow/sparrow-config.json` (legacy file is migrated then deleted).
  - **配置更名**：`sparrow.json` 更名为 `sparrow-config.json`。
- **Harness layout**: Cross-stage constraint directory renamed from `harness/global/` to `harness/common/` to avoid confusion with global-level vs project-level harness. Re-run `sparrow init` / `sparrow update` to refresh managed templates.
  - 跨阶段约束目录由 `global/` 更名为 `common/`，避免与「全局级 / 项目级」harness 混淆。重新执行 `sparrow init` / `sparrow update` 以刷新受管模板。
- **Schema layout**: Flattened `src/schemas/sparrow-ddd/` into `src/schemas/` (schema, templates, workflow-blocks).
  - schema 内容从 `src/schemas/sparrow-ddd/` 上提至 `src/schemas/`。
- **Spec layout init**: `sparrow init` creates empty `master/`, `change/current/`, and `change/archive/` directories, and does not pre-fill `master/project.md` or a change-id workspace. The change-id subdirectory appears after confirmation (`change/current/{id}/`); archive promote fills `master/`. If the user aborts without a change-id, `current/` stays empty. Re-run `sparrow init` to refresh skill instructions.
  - **修复**：init 创建空的 `master/`、`change/current/`、`change/archive/`，不预填内容。未确认 change-id 时 `current/` 为空；首次归档前 `master/` 为空。产出写在 `change/current/{change-id}/`。
- **Skill bundles**: Each generated skill is a directory (`SKILL.md` + `references/` + `assets/` + optional `scripts/`). Output document structure lives in `assets/` templates (e.g. `catalog.md`, `bounded-contexts.md`); changing artifact format does not require editing skill process text. Slash commands are short pointers to the skill directory. Re-run `sparrow init` / `sparrow update` to refresh.
  - **Skill 目录化**：每个 skill 生成为目录；产出物章节结构只在 `assets/` 模板中维护。斜杠命令改为指向 skill 目录的短指令。重新执行 `sparrow init` / `sparrow update` 以刷新。

---

## [0.5.0] - 2026-09-15

### Added

- **Master / change spec layout**: `docs/sparrow/master/` (promoted baseline) and `docs/sparrow/change/current|archive/` (active and archived changes). Domain revision histories: `master/requirement/revision-history.md` and `master/design/revision-history.md` (each entry includes **synced-at**). See `docs/prd/sparrow-change-management.md`.
  - **规格 master/change 布局**：活动变更在 `change/current/{id}/` 编辑，archive promote 合并至 `master/`。
- **Development modes** (`greenfield` | `iteration` | `brownfield`) documented in `docs/prd/sparrow-development-modes.md`; brownfield harness `harness/brownfield.md`.
  - **绿地 / 版本迭代 / 棕地** 三模式；棕地 plan 支持 solidify / refactor 分支。
- **`spec-promote` module** and tests for archive-time promote (excludes `plan.md` under BC dirs).

### Changed

- **Breaking**: `/sparrow-explore` renamed to **`/sparrow-requirement`**. Harness path `explore/requirements.md` → `requirement/requirements.md`. Re-run `sparrow init` to regenerate skill files; deprecated `sparrow-explore` assets are cleaned up automatically.
  - **破坏性变更**：需求阶段命令更名为 **`/sparrow-requirement`**；约束资产路径同步调整。重新执行 `sparrow init` 以更新 skill 文件。
- **Breaking**: `sparrow init` creates master/change skeleton; wizard file at `docs/sparrow/master/project.md`. Requirement paths: `requirement/business/prd-business.md`, `requirement/quality/prd-quality.md`. Project-level API catalog: `architecture/api.md` (not repo root under master). Core skills embed `SPEC_LAYOUT_GUIDE`. Legacy flat `docs/sparrow/changes/` deprecated.
  - **破坏性变更**：规格目录与 archive promote 流程；项目级 API 总目录位于 `architecture/api.md`。

---

## [0.4.0] - 2026-09-09

### Added

- **`kind` field** on skills: `core` (DDD pipeline) and `supporting` (auxiliary). Supporting skills use the `sparrow-supporting-` prefix.
  - 新增 skill 分类字段 `kind`：`core`（核心工作流）与 `supporting`（辅助工作流）；辅助 skill 统一使用 `sparrow-supporting-` 前缀。
- **`/sparrow-supporting-reconcile`** — reconcile existing spec docs and harness constraints with current code and conversation history after vibe coding or bugfixes. Does not change architecture or create new spec files.
  - 新增 **`/sparrow-supporting-reconcile`**（规格对账）：vibe coding 或 bugfix 后，将已有规格文档与 harness 约束对齐到代码实现；不修改架构、不创建新规格文件。
- **Reconcile constraint-gap heuristic** — when specs are unchanged but implementation drifts from a clear, verifiable spec, the gap is attributed to missing harness constraints (not spec ambiguity). Reconcile then updates project-level harness assets with Must rules requiring implementation to follow the spec, leaving specs untouched.
  - reconcile 新增**约束缺口判定**：当各类规格均未变化、但实现相对清晰规格出现漂移时，判定为约束资产缺口（而非规格歧义），更新项目级约束资产补充 Must 规则，不改动规格。
- **`/sparrow-verify`** (core step 7) — verify bounded context code against spec.md, api.md, tech.md, and model.md; outputs `verify_report.md` with severity-classified findings.
  - 新增 **`/sparrow-verify`**（核心流程第 7 步）：验证代码与规格文档的一致性，输出分级问题报告。
- Core pipeline expanded from 6 to **8 steps**: explore → arch → design → model → plan → apply → **verify** → **archive**.
  - 核心流程由 6 步扩展为 **8 步**，apply 之后新增 verify，verify 通过后进入 archive。

### Changed

- **Breaking**: `/sparrow-harness` → `/sparrow-supporting-harness`. Re-run `sparrow init` to regenerate skill files; deprecated skill directories are cleaned up automatically.
  - **破坏性变更**：harness 辅助命令更名；重新执行 `sparrow init` 以更新 skill 文件。
- **`sparrow-archive`** is now a **core** pipeline step (step 8). Command is `/sparrow-archive` (replaces `sparrow-supporting-archive`).
  - **`sparrow-archive`** 移入 **core** 第 8 步，命令名为 `/sparrow-archive`。
- `sparrow-apply` next step is now **sparrow-verify**; after verify passes, next is **sparrow-archive** (revise mode).
  - apply 完成后提示执行 verify；verify 通过后提示 archive。

---

## [0.3.2] - 2026-09-05

## [0.3.1] - 2026-08-11

> **This release introduces Interaction Context**, solving the fundamental mismatch between DDD's bounded-context-driven pipeline and UI/frontend development. Frontend design and implementation are no longer fragmented by BC boundaries. Instead, the Interaction Context serves as a BC peer — sharing the same `design → model → plan → apply` pipeline — while remaining fully orthogonal, enabling UI+frontend and backend BCs to evolve independently and in parallel.

### Added

- **Interaction Context** — a first-class architecture concept parallel to Bounded Contexts. Each product has exactly one Interaction Context encompassing all client UIs and BFF aggregation. It shares the same `design → model → plan → apply` pipeline as backend BCs, yet is fully orthogonal (no mutual dependencies, capable of parallel execution).
  - 新增**交互上下文（Interaction Context）**：与后端限界上下文同级的架构概念。每个产品有且仅有一个交互上下文，涵盖全部客户端 UI + BFF 聚合层。共享同一套 `design → model → plan → apply` 命令体系，但与其他 BC 完全正交——无相互依赖，可以并行执行。
- **UI design exploration** integrated into `/sparrow-explore` as an optional phase 3. Uses Grill Me to explore personas, user journeys, page concepts, visual preferences, and device types. Pure UX exploration — no bounded context association.
  - UI 设计探索合并入 `/sparrow-explore` 的可选阶段三。使用 Grill Me 模式探索用户画像、旅程、页面概念、视觉偏好和客户端类型。纯 UX 探索，不关联 BC。
- **BFF aggregation layer** explicitly modeled in the frontend architecture. BFF endpoints aggregate multiple BC APIs per UI page, with formal degradation strategies. BFF code generated to `edge/bff/`.
  - **BFF 聚合层**在前端架构中显式建模。BFF 端点按 UI 页面聚合多个 BC API，定义正式降级策略。BFF 代码生成到 `edge/bff/`。
- **API contract binding tables** generated in `sparrow-arch` as the sole synchronization point between Interaction Context and backend BCs. Contract consistency guaranteed by both sides deriving from the same business service definitions — no mutual file reading required.
  - **API 契约绑定表**在 `sparrow-arch` 中生成，作为交互上下文与后端 BC 之间的唯一同步点。双方从同一业务服务定义推导，契约天然一致——无需互读对方产物。
- **Technology selection dialogues** in `sparrow-arch` frontend architecture phase: interactive client framework selection (Web/Mobile/QT/Electron) and BFF selection (RESTful/GraphQL/same-process), each with recommended+alternative options.
  - `sparrow-arch` 前端架构阶段新增**交互式技术选型**：客户端方案（Web/移动端/QT/Electron）和 BFF 方案（RESTful/GraphQL/同进程），每种方案提供推荐+备选。

### Changed

- **`/sparrow-ui` removed** as a standalone command. UI design exploration is now an optional phase in `/sparrow-explore`, and frontend architecture design is an optional phase in `/sparrow-arch`.
  - **移除 `/sparrow-ui` 独立命令**。UI 设计探索作为 `/sparrow-explore` 的可选阶段，前端架构设计作为 `/sparrow-arch` 的可选阶段。
- **Frontend code organization**: changed from `frontend/{bc-slug}/` to `frontend/features/{feature-name}/`, reflecting that frontend pages span multiple BCs, not mirror BC boundaries.
  - **前端代码组织**：从 `frontend/{bc-slug}/` 改为 `frontend/features/{feature-name}/`，反映前端页面跨 BC 的现实，而非镜像 BC 边界。
- All team-level commands (`design`, `model`, `plan`, `apply`) now detect slug type from `project.md` and branch accordingly: backend BC logic (unchanged) vs. Interaction Context logic (new).
  - 所有团队级命令（`design`, `model`, `plan`, `apply`）现在从 `project.md` 检测 slug 类型并分支处理：后端 BC 逻辑（不变）vs. 交互上下文逻辑（新增）。
- **UI output path** changed from `docs/sparrow/ui/` to `docs/sparrow/requirement/ui/`, reflecting its nature as a requirement-level artifact.
  - **UI 产出路径**从 `docs/sparrow/ui/` 改为 `docs/sparrow/requirement/ui/`，体现其需求层产物的性质。

### Removed

- Per-BC frontend-aware logic removed from BC-level `design`, `model`, `plan`, and `apply`. All frontend concerns now handled exclusively by Interaction Context.
  - 从 BC 级的 `design`、`model`、`plan`、`apply` 中移除前端感知逻辑。所有前端关注点完全由交互上下文独立处理。
- `sparrow-ui` standalone skill and its harness (`ui/requirements.md`) deleted. UI exploration constraints merged into `explore/requirements.md`.
  - 删除 `sparrow-ui` 独立技能及其 harness (`ui/requirements.md`)。UI 探索约束合并入 `explore/requirements.md`。

---

## [0.2.1] - 2026-08-07

### Added

- **Constraint assets (Harness)** for the whole DDD pipeline. DDD rules are decoupled from the stage skills and loaded progressively per stage, with two tiers — global (`~/.config/sparrow/harness/`) and project (`docs/sparrow/harness/`) — and project precedence on conflict. A `constitution.md` acts as the aggregate index mapping each stage to its constraint files.
  - 新增覆盖整个 DDD 流程的**约束资产（Harness）**：DDD 纪律与各阶段 skill 解耦，按阶段渐进加载；分全局/项目两级，冲突时项目级优先；`constitution.md` 作为聚合索引。
- New `/sparrow-harness` helper command to view, add, update, or delete project constraints at any time; new constraints are auto-classified into the correct stage file, so you never have to pick a stage.
  - 新增 `/sparrow-harness` 辅助命令：可随时查看、添加/更新/删除项目级约束；新约束自动分类到对应阶段，无需手动选择阶段。
- `sparrow update` CLI command that checks the npm registry, prompts to install the latest `sparrow-ddd`, and syncs global constraint assets on every run.
  - 新增 `sparrow update` CLI 命令：检查 npm 最新版本、确认后安装，并在每次运行时同步全局约束资产。
- **Grill Me interactive requirements exploration** in `sparrow-explore`: one question at a time with a recommended answer, confirmed by **yes / no / modify**, covering actors, core flows, business rules, boundary conditions, exception scenarios, and quality attributes.
  - `sparrow-explore` 新增 **Grill Me 互动式需求探索**：一问一答并给出推荐答案，由用户以“是 / 否 / 修改”确认，覆盖参与者、核心流程、业务规则、边界条件、异常场景、质量属性等维度。
- Publisher-Subscriber added to the context-mapping pattern list.
  - 上下文映射模式新增 **Publisher-Subscriber**（发布-订阅）。

### Changed

- Reworked subdomain identification in `sparrow-arch`: semantic correlation is prioritized over functional correlation, then abstraction and adjustment rules follow.
  - 重构 `sparrow-arch` 子领域识别流程：语义相关性优先于功能相关性，再归纳共同特征并遵循调整规则。
- Refined the bounded-context **autonomy principle**: domain knowledge is minimally complete and self-fulfilling; the logical boundary covers the corresponding data model; isolation is logical only — a bounded context is **not necessarily a microservice**.
  - 细化限界上下文**自治原则**：领域知识最小完备且能自我履行；逻辑边界覆盖领域层对应数据模型；隔离仅体现为逻辑隔离，不必然设计为微服务。
- Split the southbound infrastructure into `port` and `adapter`; a Persistent Object (PO) is a south-gateway message contract responsible for bidirectional conversion; port interfaces must not declare types from outside the domain layer.
  - 南向网关分为 `port` 与 `adapter`；持久化对象（PO）作为南向网关的消息契约并负责双向转换；端口接口禁止声明领域层之外的对象类型。
- Applied OOP principles (Information Expert, Law of Demeter, anti-anemic model, encapsulation) to `sparrow-model` and `sparrow-apply`.
  - 在 `sparrow-model` 与 `sparrow-apply` 中落实面向对象原则（信息专家、迪米特法则、反贫血模型、封装原则）。
- Aligned the cross-context communication constraints in the implementation stage with the application-architecture stage — same-process via southbound Client → northbound local service, cross-process via public API / domain events, and no direct access to another BC's domain objects.
  - 实现阶段跨限界上下文通信约束与应用架构阶段保持一致：同进程经南向 Client → 北向本地服务，跨进程经公开 API / 领域事件，禁止直接跨 BC 访问领域对象。

### Refactored

- Removed duplication between skills and the harness; the constraint assets are now the single source of truth for DDD discipline.
  - 消除 skill 与 harness 间的约束重复，约束资产作为 DDD 纪律的唯一事实来源。

---

## [0.2.0] - 2026-07-18

### Added

- **Revise / change-management workflow**: `docs/sparrow/changes/` with change proposals, per-BC progress tiers (S0–S4), deltas, ADRs, and the `sparrow-archive` command to archive a completed change.
  - 新增变更管理（revise）流程：`docs/sparrow/changes/`、按 BC 档位（S0–S4）确定改动范围、delta 机制，以及 `sparrow-archive` 归档命令。
- Support for more AI coding tools (Codex, Kiro, Qoder, Trae).
  - 支持更多 AI 编码工具（Codex、Kiro、Qoder、Trae）。

### Changed

- Phased the pipeline into **product-level** (explore, arch) and **team-level** (design, model, plan, apply) execution.
  - 流水线阶段按**产品级**（explore、arch）与**团队级**（design、model、plan、apply）划分。

---

## [0.1.1] - 2026-07-03

### Added

- Renamed the npm package from **`sparrow`** to **`sparrow-ddd`** (CLI binary remains `sparrow`), and added the Sparrow brand logo.
  - 将 npm 包名由 **`sparrow`** 改名为 **`sparrow-ddd`**（CLI 命令仍为 `sparrow`），并新增 Sparrow 品牌标识图。
- **`docs/sparrow/project.md`** project catalog index, with project config moved to the `.sparrow/` config directory.
  - 新增 **`docs/sparrow/project.md`** 项目目录索引，并将项目配置迁移至 `.sparrow/` 配置目录管理。
- **`docs/sparrow/design/{slug}/api.md`** — service API contract document spanning the whole project, generated by `sparrow-design` and consumed by `sparrow-model` & `sparrow-apply`.
  - 新增 **`docs/sparrow/design/{slug}/api.md`** 全项目服务接口契约文档，由 `sparrow-design` 生成、`sparrow-model` 与 `sparrow-apply` 消费。
- **Business service** term in `sparrow-explore` and `sparrow-design`: requirements are now decomposed and expressed as business services.
  - 在 `sparrow-explore` 与 `sparrow-design` 中引入**业务服务（business service）**术语：需求以业务服务为单位进行分解和表达。

---

## [0.1.0] - 2026-06-29

### Added

- Initial release — a **spec-driven DDD framework** for AI coding assistants.
  - 首个发布版——面向 AI 编程助手的**规格驱动 DDD 框架**。
- A structured **6-step DDD pipeline**: `sparrow-explore`, `sparrow-arch`, `sparrow-design`, `sparrow-model`, `sparrow-plan`, `sparrow-apply`.
  - 结构化的 **6 阶段 DDD 流水线**：`sparrow-explore`、`sparrow-arch`、`sparrow-design`、`sparrow-model`、`sparrow-plan`、`sparrow-apply`。
- Generate **skills & commands** for Claude Code, OpenCode, and Cursor via `sparrow init` — each stage produces a version-controlled Markdown artifact, read by the next stage.
  - 通过 `sparrow init` 为 Claude Code、OpenCode、Cursor 生成**技能与命令模块**——每个阶段产出可版本化的 Markdown 制品，供下一阶段读取。
- **No multi-agent framework**: relies on each tool's native AI, keeps you free from tools (no lock-in), with **multi-language support** (Java, Python, Node.js/TypeScript, Go, Rust) — each bounded context may choose a different tech stack.
  - **不依赖多代理框架**：复用各工具原生 AI 能力、无供应商锁定，并支持**多语言**（Java、Python、Node.js/TypeScript、Go、Rust）——每个限界上下文可选择不同技术栈。