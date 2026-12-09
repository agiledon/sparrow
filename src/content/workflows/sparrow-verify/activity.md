# Sparrow Verify — 事后重放证据

相对 `docs/sparrow/change/current/{activeChangeId}/`，对该 slug **重放**已登记证据的 `probe.replay`，并检查 VER-01…05。不再从零对照四份 md 与代码，也不再使用无轴的「完整性/正确性/一致性」空句。

## 完成标准

- 重放该 slug 已登记证据（requirement…apply）的 `sparrow-probe` 命令，结果与事中审计一致
- 写入 `design/{slug}/verify_report.md`：先按轴（完整性、一致性、正确性）分组，组内 FATAL→DEBUG；标明当时 `blockAt`
- 写入 `evidence/{slug}/verify/findings.yaml` 与 `evidence/{slug}/verify/audit.yaml`
- `openBlocking` 为空后才 `set-context {slug} verify done`
- 更新 `project.md`

## 按需加载

现在只读取 `steps/01-gate.md`，并只执行该文件。
禁止列举或预读步骤目录及其附属文件。
未进入的步骤、被跳过的分支，不得读取其文件。

## 步骤

1. 确认状态与 slug
2. 读取术语
3. 检查是否已实现
4. 重放证据
5. 写入报告
6. 更新项目向导

## 下一步

- `openBlocking` 非空：列出阻断项，不提示 archive；修正后重新 verify。
- `openBlocking` 为空：该 slug 通过。全部相关 slug 通过后，revise 模式执行 **sparrow-archive**。
