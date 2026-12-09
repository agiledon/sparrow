# 运行 probe

对每个证据 ID，在项目根执行：

`node <本 skill 目录>/scripts/sparrow-probe.mjs <id> [--slug <slug>]`

不要把脚本复制到项目根。退出码：0 通过；1 失败；3 该 kind 尚未脚本化，按模板 A 的 `probe.spec` 观察并写入 `observed`。不得改写脚本结果。禁止把失败改写成 WARN，除非填写 `severityReason` 且仅允许上提。

下一步：读取 `steps/03-record.md`。不要提前打开它。
