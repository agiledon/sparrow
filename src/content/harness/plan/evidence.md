# 计划阶段证据

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

## PLN-01

- MUST 每个 spec BS、公开 API、聚合至少被一个 ## 任务 引用。

## PLN-02

- MUST 每个任务挂至少一个证据 ID。

## PLN-03

- MUST 脚手架任务依赖列表 = tech.md 选定依赖集合。

## PLN-04

- MUST 基础设施任务写明库名/schema/迁移工具，且工具属于 tech.md。

## PLN-05

- MUST 任务验收不得把 Stub/空实现/通用骨架写成完成条件。

## PLN-06

- MUST 任务顺序：领域 → 基础设施 → 应用 → api。

## PLN-07

- MUST 每个公开 API 有 qa 契约测试任务。

## PLN-08

- MUST 每页任务列出契约 required region id；存在全页保真任务。
