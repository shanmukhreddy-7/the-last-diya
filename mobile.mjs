import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 667 },
  });
  page.on("pageerror", console.error);
  page.on("requestfailed", (r) => console.log(r.url(), r.failure()));
  page.setDefaultTimeout(6500);
  await page.goto(process.env.URL || "http://localhost:5173");
  await page.tap("#start");
  await page.tap('[aria-label="Diya 2"]');
  assert.match(await page.innerText("#stats"), /^1 /);
  await page.tap("#undo");
  assert.match(await page.innerText("#stats"), /^0 /);
  await page.tap("#hint");
  await page.tap("#help");
  await page.tap("#actions .gold");
  await page.screenshot({ path: "docs/mobile.jpg" });
} finally {
  await browser.close();
}
