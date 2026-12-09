# 更新项目向导

读 `references/project-md-update.md`。若尚无 `evidence/{slug}/verify/audit.yaml`，停止并执行 **sparrow-supporting-audit**（`stage=verify slug={slug}`）。`openBlocking` 为空时，在项目根执行 `node <本 skill 目录>/scripts/sparrow-state.mjs set-context {slug} verify done`。脚本拒绝时不得改写清单为完成。不要把脚本复制到项目根。

- `openBlocking` 非空：列出阻塞项，不提示 archive；修复后重新 verify。
- `openBlocking` 为空：该 slug 通过。全部相关 slug 通过后，revise 模式执行 **sparrow-archive**。
