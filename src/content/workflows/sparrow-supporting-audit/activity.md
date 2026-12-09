# Sparrow Audit — 阶段证据验收

支持工作流。写出过程产物后执行。不替代 requirement…apply，也不写入规格或产品代码。

行为由本 skill 正文、`evidence/**` 文件与 `sparrow-probe.mjs` / `sparrow-state.mjs` 退出码决定，与 Cursor、OpenCode、Claude Code、Codex、Pi、Qoder、Trae、Kiro 等执行工具无关。禁止绑定某一家执行工具的专有启动能力。

## 完成标准

- 对本阶段 catalog 中每个证据 ID 先跑 `sparrow-probe.mjs`（已实现的 kind 以退出码为准）
- 未实现 kind 按 `probe.spec` 观察，写入 `observed`
- 写入 `evidence/{stage}/findings.yaml` 或 `evidence/{slug}/{stage}/findings.yaml`（模板 B）
- 写入对应 `audit.yaml`（模板 C）；`ranIds` 等于 `catalogIds`，`unrecorded` 为空
- 向执行侧列出 `openBlocking`（若有）与 `audit.yaml` 路径。是否完成只认 `sparrow-state.mjs` 退出码

## 按需加载

现在只读取 `steps/01-load.md`，并只执行该文件。
禁止列举或预读步骤目录及其附属文件。

## 步骤

1. 读取参数与模板
2. 运行 probe
3. 写入发现
4. 汇总 audit.yaml
