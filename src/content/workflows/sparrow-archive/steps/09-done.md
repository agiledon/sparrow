# 结束或剪枝

若尚无 `evidence/archive/audit.yaml`，先执行 **sparrow-supporting-audit**（`stage=archive`）。产物：`evidence/archive/findings.yaml` 与 `evidence/archive/audit.yaml`。

在项目根执行本 skill 目录下的 `scripts/sparrow-state.mjs`。不要把脚本复制到项目根。

- 完整：`archive-done`
- 部分：`prune-contexts <ready-slug…>`，**保留** changeId

本阶段结束。
