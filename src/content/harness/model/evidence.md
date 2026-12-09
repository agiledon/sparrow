# 建模阶段证据

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

## MOD-01

- MUST 每个聚合根对应恰好一个 Repository 端口。

## MOD-02

- MUST 实体与值对象均落在某聚合内，或显式标为瞬态。

## MOD-03

- MUST 跨聚合引用类型为 ID，而非对象类型。

## MOD-04

- MUST 聚合根操作不是成对 getX/setX 且无其它业务操作。

## MOD-05

- MUST 每个 P-* 至少映射到一个操作或不变式名。

## MOD-06

- MUST api.md 每个 Command/Query 是任务树根节点。

## MOD-07

- MUST 类图操作 ⊆ 序列图出现的操作。

## MOD-08

- MUST 调用边 ⊆ 允许表；禁止 AppService→聚合、聚合→端口等。

## MOD-09

- MUST tech 声明持久化时，每个需持久属性有映射行；一聚合一仓储。

## MOD-10

- MUST 组件树 = ui-map 组件；ViewModel 字段 ⊇ 绑定表响应字段。
