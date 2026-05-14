import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const baseUrl = process.env.APP_URL || "http://127.0.0.1/";
const outputDir = resolve("test-results", "visual-layers");

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ...devices["iPhone 13"],
  locale: "zh-CN"
});
const page = await context.newPage();

const sceneIds = ["boming", "fangxian", "duchuan"];

for (const sceneId of sceneIds) {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.locator(`.scene-card[data-card="${sceneId}"]`).click();
  await page.waitForTimeout(sceneId === "duchuan" ? 2600 : 1600);
  await page.screenshot({ path: resolve(outputDir, `${sceneId}.png`), fullPage: true });
}

await browser.close();

console.log(JSON.stringify({
  ok: true,
  screenshots: sceneIds.map((sceneId) => `test-results/visual-layers/${sceneId}.png`)
}, null, 2));
