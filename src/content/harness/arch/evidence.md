# 架构阶段证据

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

## ARCH-01

- MUST 每个子领域在映射表有且仅有一行初始 BC。

## ARCH-02

- MUST 偏离一对一的拆分/合并必须有非空「调整理由」。

## ARCH-03

- MUST BC 名称为名词，不含「系统」「服务」后缀。

## ARCH-04

- MUST 每条跨 BC 边标注映射模式，且模式属于规定枚举。

## ARCH-05

- MUST 客户-供应方有向图无环。

## ARCH-06

- MUST catalog 中每个 BS 恰好落入一个 design/{slug}/spec.md。

## ARCH-07

- MUST spec 每条含身份字段与指向已存在 business-services.md#BS-* 的 source。

## ARCH-08

- MUST 该 BS 的 P-* 条数 = 源文档 EARS 验收条数。

## ARCH-09

- MUST quality.md 中标注了某 BS 的条款，必须出现在该 BS 所属 slug 的 P-* 列表。

## ARCH-10

- MUST 绑定表覆盖 ui-spec 每一操作；⚠️ 行数为 0。

## ARCH-11

- MUST 绑定表请求/响应字段名 ⊆ 对应 BS 输入/输出字段名。

## ARCH-12

- MUST 每个 required data-region 恰好一个组件；canvas 不得映射为 table/list；region 集合不等的页面不得共用骨架。

## ARCH-13

- MUST 存在且仅一个交互上下文；frontend.md 与 design/{ui-slug}/spec.md 存在。
