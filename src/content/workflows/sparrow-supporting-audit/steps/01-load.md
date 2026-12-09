# 读取参数与模板

参数：`stage=<过程工作流 id>`，slug 级再加 `slug=<slug>`，可选 `--ids ID` 子集。

读取 `.sparrow/sparrow-config.json` 的 `verify.blockAt`（缺省 ERROR）。读取 `references/ubiquitous-language.md` 与 `references/evidence-templates.md`。

本阶段证据 ID 列表来自该阶段 harness 的 `evidence.md`（verify 为 `replay.md`），与 `src/content/evidence/*.yaml` 中 `stage` 匹配的条目一致。子集跑完只更新对应 finding；收尾 `ranIds` 仍须等于全部 `catalogIds`。

只准写入 `docs/sparrow/change/current/{changeId}/evidence/**`。

下一步：读取 `steps/02-probe.md`。不要提前打开它。
