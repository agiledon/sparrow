# 重放证据

对该 slug 重放已登记证据的 `probe.replay`（同一 `sparrow-probe.mjs`），并跑 VER-05 集成（若绑定表存在）。禁止增加目录外的比较句。

在项目根执行：

`node <本 skill 目录>/scripts/sparrow-probe.mjs <id> --slug {slug}`

先重放上游阶段已登记 ID，再跑 VER-01…05。UI 契约存在时 VER-04 必须实际运行 DOM 命令，禁止只读报告。

若尚无本阶段审计，执行 **sparrow-supporting-audit**（`stage=verify slug={slug}`）。产物：`evidence/{slug}/verify/findings.yaml` 与 `evidence/{slug}/verify/audit.yaml`。

下一步：读取 `steps/05-report.md`。不要提前打开它。
