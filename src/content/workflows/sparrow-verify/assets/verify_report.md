# Verify Report — {slug}

> 生成时间：{ISO_8601}
> 生成者：sparrow-verify
> blockAt：{verify.blockAt}

## 摘要

- 阻断（severity >= blockAt）：N
- openBlocking：[]
- recorded（低于阈值已入账）：N
- resolved：N

## 完整性

### FATAL

- [ ] {findingId} {evidenceId} — {message}

### ERROR

- [ ] {findingId} {evidenceId} — {message}

## 一致性

### FATAL / ERROR / WARN / INFO

- [ ] {findingId} {evidenceId} — {message}

## 正确性

### FATAL / ERROR / WARN / INFO

- [ ] {findingId} {evidenceId} — {message}

DEBUG 级发现默认不写入正文，保留在 `evidence/{slug}/verify/findings.yaml`。
