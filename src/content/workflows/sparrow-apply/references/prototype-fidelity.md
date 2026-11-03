# 原型保真回归（Playwright）

> 仅当 `requirement/ui/ui-contract.yaml` 存在时使用。框架无关：DOM 锚点统一为 `data-region`。

## 目标

把 `ui-contract.yaml` 转成可执行断言，证明实现没有偏离原型结构。

## 用例骨架

项目按自身目录调整路径；下面是最小可落地版本。

```ts
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const contract = readFileSync('docs/sparrow/change/current/{changeId}/requirement/ui/ui-contract.yaml', 'utf8');

function pages() {
  // 项目可换成 js-yaml / JSON 版本；契约是稳定 YAML。
  return parseYaml(contract).pages;
}

for (const page of pages()) {
  test(`${page.slug} keeps prototype structure`, async ({ page: browserPage }) => {
    await browserPage.goto(`/${page.slug}`);

    for (const region of page.regions.filter((item: { required: boolean }) => item.required)) {
      await expect(browserPage.locator(`[data-region="${region.id}"]`)).toHaveCount(1);
    }

    const implemented = await browserPage
      .locator('[data-region]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-region')));
    const expected = page.regions.map((region: { id: string }) => region.id);
    expect(implemented).toEqual(expected);

    for (const action of page.actions.filter((item: { cta: string | null }) => item.cta)) {
      const target = browserPage.locator(`[data-action="${action.id}"], [data-cta="${action.cta}"]`).first();
      await expect(target).toHaveCount(1);
      if (action.placement) {
        await expect(target.locator(`xpath=ancestor::*[@data-region="${action.placement}"]`)).toHaveCount(1);
      }
    }

    if (page.stepper.present === false) {
      await expect(browserPage.locator('[data-region="stepper"], .stepper')).toHaveCount(0);
    }

    await browserPage.screenshot({ path: `fidelity/${page.slug}-desktop.png`, fullPage: true });
  });
}
```

## 固定视口

在 `playwright.config` 中至少配置：

| 名称 | 宽 × 高 |
|------|---------|
| desktop | 1440 × 900 |
| tablet | 834 × 1112 |
| mobile | 390 × 844 |

## 证据

测试通过后，把逐页结果写入 `design/{ui-slug}/fidelity_report.md`：

| 页面 | required 区域 | 已实现 | 区域顺序 | CTA 位置 | stepper | DOM 用例 | 截图 |
|------|---------------|--------|---------|---------|---------|---------|------|
| {slug} | {n} | {n} | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | {path} |

## 失败处理

1. 缺区域或顺序不一致：回到页面组件，按 ui-map 拆出区域。
2. CTA 位置错误：把按钮移回 ui-map 指定区域，不允许保留页面级按钮。
3. canvas 被表格化：改为可视化组件。
4. 修正后重跑全部用例，禁止只跑单页。
