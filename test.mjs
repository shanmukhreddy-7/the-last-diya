import { chromium } from "playwright";
import { puzzles, solve } from "./src/puzzles.js";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  page.on("pageerror", (e) => console.error(e));
  page.setDefaultTimeout(9000);
  await page.goto(process.env.URL || "http://localhost:5173");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(650);
  await page.screenshot({ path: "docs/title.jpg" });
  await page.click("#start");
  for (let i = 0; i < 9; i++) {
    const p = puzzles[i],
      solution = solve(p);
    assert.equal(solution.length, p.edges.length);
    for (const [j, v] of solution.entries()) {
      await page
        .getByRole("button", { name: "Diya " + (v + 1), exact: true })
        .click();
      if (j === 2 && i === 6) {
        await page.waitForTimeout(200);
        await page.screenshot({ path: "docs/game.jpg" });
      }
    }
    await page.waitForSelector("dialog[open]");
    console.log(await page.innerText("#heading"));
    if (i < 8) await page.click("#actions .gold");
  }
  assert.equal(await page.innerText("#heading"), "A city awake");
} finally {
  await browser.close();
}
