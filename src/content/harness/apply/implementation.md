# 代码实现约束（apply / implementation）

本文件定义 sparrow-apply 阶段**必须遵守 / 禁止**的代码生成纪律。

## 代码与模型一致性

1. 代码实现**必须**与 \`docs/sparrow/design/{slug}/model.md\` 中定义的领域模型严格一致（属性名、方法名、类型语义一致；命名风格按语言转换）。
2. 远程服务（Command / Query）接口必须与 \`docs/sparrow/design/{slug}/api.md\` 中的契约一致。

## DDD 四层 + 菱形对称

1. **api 层（北向网关）**：\`api/command/\`、\`api/query/\`、\`api/dto/\`
2. **application 层（北向网关）**：\`application/\`（\`*AppService\`）
3. **domain 层（领域核心）**：\`domain/aggregate/\`、\`domain/entity/\`、\`domain/valueobject/\`、\`domain/service/\`
4. **infrastructure 层（南向网关）**：\`infrastructure/port/\`（接口）、\`infrastructure/adapter/\`（实现）
5. 依赖方向：外层依赖内层，**领域层零框架依赖**（不依赖 Spring Data / FastAPI / Express / database/sql 等具体类型）。

## 跨限界上下文（Bounded Context）通信（与限界上下文纪律一致）

1. **同一进程**：通过下游限界上下文的南向网关 Client 调用上游限界上下文的北向网关本地服务。
2. **不同进程**：通过公开 API 或领域事件通信。
3. **无论是否同一进程，禁止直接跨限界上下文访问领域对象**；跨限界上下文调用一律经 \`api/\` 或 \`infrastructure/adapter/\`（ACL）边界。
4. 每个限界上下文模块不得直接 import 另一限界上下文模块的领域类型（须经其公开 API / ACL）。

## 领域 TDD

1. 领域层必须 TDD：**先写测试，再写实现**，并在同一任务步骤内完成测试 + 实现对。
2. qa 负责集成 / API / 契约测试；**禁止**领域层单元测试（领域 TDD 属于 dev）。

## 领域对象封装规则

| 规则 | 说明 | 反模式 |
|------|------|--------|
| 不生成默认 get/set | 不默认为每个属性生成访问器 | 为 \`name\`、\`age\` 等字段生成 \`getName()\` / \`setName()\` |
| 聚合根字段 private | 使用最严格的可见性修饰符 | public 字段允许外部直接赋值，绕过业务规则 |
| 聚合间 ID 引用 | 跨聚合引用时只用 ID | \`order.getCustomer().getAddress()\` |
| 值对象不可变 | 构造时初始化所有字段 | 值对象包含 setter 或 mutable 字段 |
| 业务操作为主 | 聚合根暴露体现业务意图的方法 | \`setStatus(APPROVED)\` 代替 \`approve()\` |
| 不暴露内部集合 | 不直接返回内部 List/Map 引用 | \`getItems()\` 返回内部 ArrayList 引用 |

## 语言级反模式（必须禁止）

**Java**：
- 领域层依赖 Spring Data / HTTP 具体类型
- handler 中写核心业务规则
- 禁止 \`application/command\`、\`application/query\` 目录
- 领域对象使用 Lombok \`@Data\` / \`@Getter\` / \`@Setter\`（退化为贫血模型）

**Python**：
- router 中写领域规则
- 领域层依赖 FastAPI / SQLAlchemy 具体类型
- 领域对象使用 dataclass 自动生成 getter / setter
- 使用 print 而非 logging

**Node.js / TypeScript**：
- controller 中写领域规则
- 领域层依赖 Express / NestJS 具体类型
- 领域对象用 class-validator / class-transformer 装饰器污染领域模型
- 聚合根字段非 private / readonly

**Go**：
- handler 中写核心业务规则
- 领域层导入 database/sql 具体驱动
- 领域结构体字段导出（大写），暴露内部切片 / 映射
- 为领域实体生成自动 ORM tag（json / gorm）

**Rust**：
- handler 闭包堆叠领域规则
- 领域层依赖 axum / sqlx 具体类型
- 领域结构体字段 pub
- 为领域实体 derive Serialize / Deserialize

**C++**：
- handler 中写核心业务规则
- 领域层依赖具体 HTTP 框架（drogon / pistache）或数据库驱动类型
- 领域类成员变量 public，暴露内部容器
- 为领域实体提供 JSON 序列化 / 反序列化
- include 目录暴露层级与 \`#include\` 路径不一致（\`target_include_directories\` / \`-I\` 设置过深或过浅，导致多一级 / 少一级）

## 引用路径与命名空间正确性

1. 类 / 文件之间相互引用时，\`import\` / \`#include\` / \`use\` / \`mod\` 语句的路径与命名空间**必须**与实际文件位置、包 / 模块结构精确一致。
2. 相对路径层级**必须**从引用解析的**根**精确计算，禁止多一级或少一级——这是最常见的引用错误，例如把 \`../../../domain/aggregate/valve.hpp\` 误写成 \`../../domain/aggregate/valve.hpp\`。
3. **C++ \`#include\` 以编译期暴露的 include 目录为根**：\`#include <...>\` 只按 include 目录（\`target_include_directories\` / \`-I\`）搜索，\`#include "..."\` 先按当前文件目录、再按 include 目录搜索。\`#include\` 路径**必须**与暴露的 include 根一致——include 根设置过深或过浅都会导致多一级 / 少一级。例如模块暴露 \`backend/{slug}/\` 为 include 根时，应写 \`#include "domain/aggregate/valve.hpp"\`，而非 \`#include "aggregate/valve.hpp"\` 或 \`#include "../../domain/aggregate/valve.hpp"\`。
4. 命名空间 / 包名**必须**与目标类 / 模块的实际声明一致，禁止包名、模块路径、命名空间与实际声明不符。

| 语言 | 引用正确性要求 |
|------|--------------|
| Java | \`import\` 使用目标类的全限定名（包路径 + 类名），包路径与目录结构一致，禁止错误的包名 / 类名 |
| Python | \`import\` / \`from ... import ...\` 模块路径与实际文件层级一致，禁止层级缺失 / 多余 |
| Node.js / TypeScript | \`import\` 相对路径与实际文件位置一致，禁止 \`../\` 层级错误或大小写不一致 |
| Go | \`import\` 使用模块路径（module path + 包目录），包名与目录声明一致 |
| Rust | \`use\` / \`mod\` 路径与模块树（\`crate::...\`）一致，禁止错误的模块路径 |
| C++ | \`#include\` 路径与暴露的 include 根（\`target_include_directories\` / \`-I\`）一致，禁止层级多一级 / 少一级；\`namespace\` 与目标声明一致；头文件使用 include guard / \`#pragma once\` |

## 数据库迁移

1. 数据库结构变更使用**版本化迁移工具**（如 Flyway / Liquibase），**禁止手写 DDL 直接执行**。
2. 若 \`tech.md\` 标明"每限界上下文独立 schema"，各模块不得直接访问他模块的数据表。

## 依赖安装纪律

1. \`install_dependencies\` 仅在以下情况开放：步骤文字明确要求依赖安装，或当前为 dev 任务的最后一个未完成步骤（收尾构建）。
2. 其余步骤只用脚手架 + 文件写入。

## 通用禁止

1. api 层不写领域规则。
2. 禁止跨聚合链式调用（\`a.getB().getC().doX()\`）。
3. 领域对象必须富含行为，**禁止贫血模型**。

## 交互上下文实现约束（前端 + BFF）

> 仅当当前 slug 为「交互上下文」时生效。

1. **必须**结合 sparrow-requirement 产出的全部 UI 规格实现页面：\`requirement/ui/ui-spec.md\`（页面结构、布局、交互方式）、\`design-tokens.md\`（色彩体系、字体层级、间距、圆角/阴影）、\`components/component-library.md\`（组件定义与变体）、\`prototypes/*.html\`（视觉与交互基准）。
2. **必须**确保前端与 edge 层的 API 调用正确：前端 services / adapters 调用的 BFF 端点路径、方法、请求/响应字段与 \`api.md\` 契约及契约绑定表一致。
3. **Web 端**必须支持响应式布局，适配不同分辨率与终端（桌面 / 平板 / 移动）。
4. **桌面窗体端**（如 QT / QML）：
   - **部署方式由用户确定**：是否同进程部署（前后端同进程 vs 分离）不代用户决策，须给出多种选项并说明利弊（如同进程·进程内 BFF / 不同进程·本地 HTTP / 进程间通信），由用户确认后按选定方式实现。
   - **无 CSS 时遵循 QT 最佳实践**：见下方「桌面窗体端（QT）最佳实践」。
5. **禁止**将样式与 UI 页面、窗体及前端代码耦合：设计令牌 / 主题 / QSS / 样式表须与页面结构、组件逻辑解耦，便于主题切换与复用。
6. **禁止**前端直接调用限界上下文 API——必须经 \`edge/bff/\` 聚合层。

### UI 视觉保真（颜色 / 位置 / 大小 / 布局）

> 原型页面（\`requirement/ui/prototypes/*.html\`）与设计令牌（\`design-tokens.md\`）是 UI 实现的视觉基准，实现必须 1:1 还原。

1. **颜色**：所有前景 / 背景 / 边框 / 状态色（hover / active / disabled / error）必须取自 \`design-tokens.md\` 的色彩令牌，禁止使用近似色或未定义的魔数色值。
2. **字体与排版**：字号、字重、行高、字距必须遵循字体层级令牌，禁止自定义偏离值。
3. **间距与尺寸**：外边距 / 内边距 / 组件尺寸必须遵循间距系统与组件尺寸令牌，禁止硬编码魔数。
4. **布局与位置**：页面结构与组件位置必须与 \`ui-spec.md\` 的页面结构（ASCII 布局图）及原型页面一致，禁止擅自调整区域划分或组件摆放。
5. **圆角 / 阴影 / 边框**：遵循 \`design-tokens.md\` 的圆角 / 阴影规范。
6. **组件复用**：优先使用 \`component-library.md\` 定义的组件及其变体，禁止为同一视觉重复造轮子。
7. **禁止**使用框架默认样式或浏览器默认样式替代设计令牌；禁止以近似值替代设计令牌；禁止忽略间距系统；禁止布局与原型明显不符。

### UI 契约保真（阻塞）

> 仅当 `requirement/ui/ui-contract.yaml` 存在时生效。这是 apply 阶段的完成门禁，不是建议。

1. **实现前**读取 `ui-contract.yaml` 与 `design/{ui-slug}/ui-map.md`；把每个 `required` 区域实现为独立组件或独立区块，并在对应 DOM 节点保留同名 `data-region`。
2. **禁止**用统一配置驱动骨架、通用页面容器或一张表格替代契约中的多个结构；只有契约区域集合完全一致的页面才允许复用页面骨架。
3. 保存 / 确认 / 发布等 `data-cta` **必须**位于 ui-map 指定的区域；**禁止**提升为页面级统一按钮。
4. `stepper.present=false` 的页面**禁止**渲染全局向导；`present=true` 时向导区域、位置与状态文案必须与契约一致。
5. `data-role="canvas"` 的区域**必须**以可视化方式实现（SVG / Canvas / 可视化 DOM），**禁止**用表格或文字列表代替。
6. **必须**为每个页面编写或更新 DOM 保真用例：原型与实现的 `data-region` 集合、顺序、父子关系一致，CTA 归属正确；按 desktop / tablet / mobile 固定视口归档截图。
7. **必须**写入 `design/{ui-slug}/fidelity_report.md`，记录逐页区域覆盖率、DOM 用例结果、截图路径与遗留偏差。
8. `required` 区域缺失、区域结构不一致、CTA 或 stepper 位置错误时，**禁止**把 plan 对应步骤标记 `- [x]`，**禁止**进入 verify。

### 契约桩（BFF 南向网关）

1. BFF 南向网关 port 接口与 MockClient / RealClient **均由交互上下文定义与实现**；后端限界上下文团队不写 BFF 代码。
2. **MockClient**：不发出真实调用，返回契约形状的固定假数据（fixture），用于开发期与契约 / E2E 测试。
3. **RealClient**：发出真实调用（HTTP / RPC / 进程内），对接真实限界上下文公开端点（从项目级 \`docs/sparrow/change/current/{activeChangeId}/architecture/api.md\` 读取），做 ACL 映射与序列化 / 超时 / 重试 / 错误处理。
4. 切换在装配 / 配置层（如环境变量 \`BC_ADAPTER=mock|real\`），不改前端 / BFF 端点业务代码。
5. **切换门禁**：目标限界上下文 apply 完成 + 契约测试通过，方可切到 RealClient；切换是 plan 的终态联调任务。
6. **禁止**桩残留：联调后必须确认 MockClient 未在生产启用。

### 桌面窗体端（QT）最佳实践

> 来源：Qt 6 官方文档（doc.qt.io）。窗体端应用没有 CSS，以下最佳实践承担 CSS 的样式与解耦职责。

1. **UI 与业务逻辑分离**：QML（声明式语言）写 UI，C++（强类型语言）写业务逻辑；尽量让 C++ 类型不感知 QML，通过 \`QQmlApplicationEngine::setInitialProperties\` / 单例把 C++ 数据「推送」进 QML。
2. **样式集中管理、解耦**：Widgets 用 \`QApplication::setStyleSheet()\` 统一设置 QSS（支持级联，语法仿 CSS）；QML 用统一 Style（Basic / Fusion / Material / Universal 之一）承载主题。禁止把颜色、字体、间距硬编码进业务代码。
3. **优先使用内置控件**：优先 Qt Quick Controls / Qt Widgets 内置控件，不满足需求时才自定义控件。
4. **UI 声明与逻辑分离**：Widgets 用 Qt Designer 生成 \`.ui\` 文件（\`uic\` 编译，视觉与逻辑分离）；QML 用 \`.ui.qml\` 分离视觉部分与 \`.qml\` 逻辑部分。
5. **响应式 / 可扩展布局**：使用 anchors 或 Qt Quick Layouts，禁止为控件写死宽高；图标用 SVG / 字体图标，支持高 DPI 缩放。
6. **优先声明式绑定**：用声明式绑定而非命令式赋值，避免覆盖绑定、延迟错误到运行时。
7. **状态存模型**：列表 delegate（项）中不存状态，状态存于 model。
8. **用户可见文案可翻译**：用 \`tr()\` / \`qsTr()\` 包裹，从开发初期即支持国际化。
9. **禁止自定义原生样式**：定制控件样式时基于跨平台 Style（如 Basic），避免依赖 Windows / macOS 原生样式（原生样式不支持定制）。