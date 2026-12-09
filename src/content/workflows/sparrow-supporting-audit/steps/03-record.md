# 写入发现

按 `assets/findings.yaml` 结构写入本阶段 findings。claim 与 axes 从模板 A 逐字拷贝。`blocking` 为 `severity >= blockAt`。低于阈值 → `status: recorded`；达到阈值未修 → `open`；重跑已绿 → `resolved`。

产物路径：

- 产品级：`evidence/{stage}/findings.yaml`
- slug 级：`evidence/{slug}/{stage}/findings.yaml`

下一步：读取 `steps/04-summarize.md`。不要提前打开它。
