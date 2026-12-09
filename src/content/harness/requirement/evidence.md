# 需求阶段证据

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

## REQ-01

- MUST 必产文件齐全：proposal.md、catalog.md、每子领域 subdomain.md 与对应 business-services.md、quality.md、project.md。

## REQ-02

- MUST proposal.md 的 development-mode 等于 .sparrow/sparrow-state.json。

## REQ-03

- MUST catalog.md 含价值流、结构索引、EBP→BS 表（步骤序号、BS-*、SD-*；四层另有 C-*/S-*，两层能力场景为「省略」）。

## REQ-04

- MUST 每条 EBP 中需本系统处理的步骤至少对应一个 BS-*。

## REQ-05

- MUST 每个 BS-* 至少出现在一条 EBP。

## REQ-06

- MUST 每个业务服务含编号、动宾名、作为…我想要…以便…描述、触发、基本流程、替代流程、EARS 验收、追溯。

## REQ-07

- MUST 验收标准句式属于 harness 五种 EARS 句式之一。

## REQ-08

- MUST 已命名 BS 数未达阈值则禁止存在 capability.md/scenario.md；达到或超过阈值则场景含谁/为何/何时/做什么/何处。

## REQ-09

- MUST quality.md 无空章节；每条可观察质量条款标注至少一个 BS-*，且该 BS 存在。

## REQ-10

- MUST 每条 UI 操作流程步骤可回溯到 EBP-*，无孤儿页、无无 BS 的页面操作。

## REQ-11

- MUST 每页 data-page 对应 ui-spec 页面；每页至少一个 data-region；build-ui-contract.mjs 退出码 0；契约含 prototypeHash。

## REQ-12

- MUST 每个 data-action 等于某个已有 BS-*（或文档化的 BS 动作 id）。

## REQ-13

- MUST 正文语言等于 sparrow-config.json 的 lang。
