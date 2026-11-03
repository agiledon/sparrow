# 对照规格与代码

对照 `spec.md`、`api.md`、`tech.md`、`model.md` 与代码，按完整性 / 正确性 / 一致性检查。本步不打开新的附属文件。

若该 slug 为交互上下文且存在 `requirement/ui/ui-contract.yaml`，必须额外执行 UI 保真核对：

1. 读取 `ui-contract.yaml`、`design/{slug}/ui-map.md`、`design/{slug}/fidelity_report.md`。
2. 实际运行 DOM 保真用例与截图命令，**禁止**只读报告判定通过。
3. 逐页检查：`required` 区域覆盖率、区域集合 / 顺序 / 父子关系、`data-cta` 归属、stepper 存在性。
4. 缺区域、结构不一致、CTA 或 stepper 位置错误 → P1（核心画布缺失可判 P0）；颜色 / 间距偏差 → P2。
5. 保真用例未实现或未运行 → P1。

下一步：读取 `steps/05-report.md`。不要提前打开它。
