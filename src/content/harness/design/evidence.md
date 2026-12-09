# 设计阶段证据

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

## DES-01

- MUST 公开 API 个数 = 本 slug spec 中 BS 个数。

## DES-02

- MUST 每个 API 具备方法、路径、请求字段、响应字段、错误。

## DES-03

- MUST 组件图 required 接口 = 序列图中全部跨 BC 调用。

## DES-04

- MUST architecture/api.md provided 路径集合 = 各 slug api.md 公开路径的并集。

## DES-05

- MUST tech.md 选定栈为闭集，仅列用户确认项。

## DES-06

- MUST 本 slug 相关 quality 条款被 tech 引用。

## DES-07

- MUST required 调用的对端已有 provided，或明确「待设计」且不得标完成。

## DES-08

- MUST BFF 端点数 = ui-spec 页面数；RealClient 目标 ⊆ architecture/api.md。

## DES-09

- MUST tech.md 写明保真命令、三视口、DOM 断言与截图。

## DES-10

- MUST 交互上下文 API 字段名 = 绑定表字段名（同一 BS id）。
