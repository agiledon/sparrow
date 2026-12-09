# 实现阶段证据

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

## APP-01

- MUST 仅当挂接的 probe 为绿时 checklist 可为 [x]。

## APP-02

- MUST 目录符合该语言的 DDD 四层布局。

## APP-03

- MUST 领域层不含框架/ORM/HTTP/规则引擎具体类型。

## APP-04

- MUST 本模块不 import 其他 slug 的 domain/ 类型。

## APP-05

- MUST handler 与 api.md 的 schema diff 为空。

## APP-06

- MUST 每个 P-* 的行为 probe 为真。「类/方法存在」不是 probe。

## APP-07

- MUST lockfile/pom 与 tech 选定集相等；差集须先 revise tech。

## APP-08

- MUST 迁移版本递增；映射字段 round-trip 为绿。

## APP-09

- MUST DOM 与契约的 region/CTA/stepper 一致；禁止不等 region 共用骨架。

## APP-10

- MUST 客户端 path+body ⊆ 对端 provided。

## APP-11

- MUST 前端只请求 BFF；RealClient ⊆ architecture/api.md。

## APP-12

- MUST 未授权/跨项目请求被拒绝。

## APP-13

- MUST code_review.md 通过当且仅当 openBlocking 为空。
