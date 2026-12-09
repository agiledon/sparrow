# 证据严重级别与阻断开关

阶段审计发现使用日志级别，从低到高：`DEBUG < INFO < WARN < ERROR < FATAL`。

- **DEBUG**：probe 执行轨迹，默认不写入 `verify_report.md` 正文。
- **INFO**：措辞、命名风格等不会被下游当完成态继承的备注。
- **WARN**：可延后的非结构偏差；不修也能继续。
- **ERROR**：实现与上游证据不一致，或按该做法实现会导致缺陷。
- **FATAL**：本阶段必产缺失或覆盖表有洞。

禁止把 FATAL/ERROR 无依据写成 WARN/INFO。只允许上提，且必须写 `severityReason`。

`.sparrow/sparrow-config.json` 的 `verify.blockAt`（缺省或非法值为 **ERROR**）决定阻断阈值：`severity >= blockAt` 的未关闭发现不得 `done`、不得进入下一步。低于阈值的发现必须入账。任一发现未入账视为审计失败。事中审计、事后 verify、archive 读同一 `blockAt`。
