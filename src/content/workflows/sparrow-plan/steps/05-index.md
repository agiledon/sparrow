# 更新项目向导

读 `references/project-md-update.md` 与 `references/revise-gate.md`。按对账格式追加 `delta.md` 一节（含 `plan.md`），并更新「变更管理」块的当前修订号。不改 `backend/`，不自动重跑 apply。若尚无 `evidence/{slug}/plan/audit.yaml`，停止并执行 **sparrow-supporting-audit**（`stage=plan slug={slug}`）。再在项目根执行 `node <本 skill 目录>/scripts/sparrow-state.mjs set-context {slug} plan done`。脚本拒绝时不得改写清单为完成。不要把脚本复制到项目根。

本阶段结束。
