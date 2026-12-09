# 验证阶段证据（事后重放）

> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。

本阶段只重放已登记 `probe.replay`，并检查 VER-*。禁止增加目录外的比较句。

| ID | replay |
|----|--------|
| REQ-01 | `sparrow-probe REQ-01` |
| REQ-02 | `sparrow-probe REQ-02` |
| REQ-03 | `sparrow-probe REQ-03` |
| REQ-04 | `sparrow-probe REQ-04` |
| REQ-05 | `sparrow-probe REQ-05` |
| REQ-06 | `sparrow-probe REQ-06` |
| REQ-07 | `sparrow-probe REQ-07` |
| REQ-08 | `sparrow-probe REQ-08` |
| REQ-09 | `sparrow-probe REQ-09` |
| REQ-10 | `sparrow-probe REQ-10` |
| REQ-11 | `sparrow-probe REQ-11` |
| REQ-12 | `sparrow-probe REQ-12` |
| REQ-13 | `sparrow-probe REQ-13` |
| ARCH-01 | `sparrow-probe ARCH-01` |
| ARCH-02 | `sparrow-probe ARCH-02` |
| ARCH-03 | `sparrow-probe ARCH-03` |
| ARCH-04 | `sparrow-probe ARCH-04` |
| ARCH-05 | `sparrow-probe ARCH-05` |
| ARCH-06 | `sparrow-probe ARCH-06` |
| ARCH-07 | `sparrow-probe ARCH-07` |
| ARCH-08 | `sparrow-probe ARCH-08` |
| ARCH-09 | `sparrow-probe ARCH-09` |
| ARCH-10 | `sparrow-probe ARCH-10` |
| ARCH-11 | `sparrow-probe ARCH-11` |
| ARCH-12 | `sparrow-probe ARCH-12` |
| ARCH-13 | `sparrow-probe ARCH-13` |
| DES-01 | `sparrow-probe DES-01` |
| DES-02 | `sparrow-probe DES-02` |
| DES-03 | `sparrow-probe DES-03` |
| DES-04 | `sparrow-probe DES-04` |
| DES-05 | `sparrow-probe DES-05` |
| DES-06 | `sparrow-probe DES-06` |
| DES-07 | `sparrow-probe DES-07` |
| DES-08 | `sparrow-probe DES-08` |
| DES-09 | `sparrow-probe DES-09` |
| DES-10 | `sparrow-probe DES-10` |
| MOD-01 | `sparrow-probe MOD-01` |
| MOD-02 | `sparrow-probe MOD-02` |
| MOD-03 | `sparrow-probe MOD-03` |
| MOD-04 | `sparrow-probe MOD-04` |
| MOD-05 | `sparrow-probe MOD-05` |
| MOD-06 | `sparrow-probe MOD-06` |
| MOD-07 | `sparrow-probe MOD-07` |
| MOD-08 | `sparrow-probe MOD-08` |
| MOD-09 | `sparrow-probe MOD-09` |
| MOD-10 | `sparrow-probe MOD-10` |
| PLN-01 | `sparrow-probe PLN-01` |
| PLN-02 | `sparrow-probe PLN-02` |
| PLN-03 | `sparrow-probe PLN-03` |
| PLN-04 | `sparrow-probe PLN-04` |
| PLN-05 | `sparrow-probe PLN-05` |
| PLN-06 | `sparrow-probe PLN-06` |
| PLN-07 | `sparrow-probe PLN-07` |
| PLN-08 | `sparrow-probe PLN-08` |
| APP-01 | `sparrow-probe APP-01` |
| APP-02 | `sparrow-probe APP-02` |
| APP-03 | `sparrow-probe APP-03` |
| APP-04 | `sparrow-probe APP-04` |
| APP-05 | `sparrow-probe APP-05` |
| APP-06 | `sparrow-probe APP-06` |
| APP-07 | `sparrow-probe APP-07` |
| APP-08 | `sparrow-probe APP-08` |
| APP-09 | `sparrow-probe APP-09` |
| APP-10 | `sparrow-probe APP-10` |
| APP-11 | `sparrow-probe APP-11` |
| APP-12 | `sparrow-probe APP-12` |
| APP-13 | `sparrow-probe APP-13` |
| VER-01 | `sparrow-probe VER-01` |
| VER-02 | `sparrow-probe VER-02` |
| VER-03 | `sparrow-probe VER-03` |
| VER-04 | `sparrow-probe VER-04` |
| VER-05 | `sparrow-probe VER-05` |
| ARC-01 | `sparrow-probe ARC-01` |
| ARC-02 | `sparrow-probe ARC-02` |
| ARC-03 | `sparrow-probe ARC-03` |

## VER-01

- MUST 重放全部 replay，结果与事中审计一致。

## VER-02

- MUST openBlocking 为空。

## VER-03

- MUST unrecorded 为空，低于 blockAt 的发现均为 recorded。

## VER-04

- MUST 重新执行 DOM 保真命令，禁止只读报告。

## VER-05

- MUST 绑定表操作对端可达且字段 diff 为空。
