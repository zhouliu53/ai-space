import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const baseUrl = process.env.APP_URL || "http://127.0.0.1/";
const outputDir = resolve("test-results", "ui-smoke");

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ...devices["iPhone 13"],
  locale: "zh-CN"
});
const page = await context.newPage();

const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(error.message));

await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.screenshot({ path: resolve(outputDir, "01-home.png"), fullPage: true });

const homeCards = await page.locator(".scene-card").count();
if (homeCards !== 3) throw new Error(`Expected 3 scene cards, got ${homeCards}`);

if (!(await page.locator(".home-footer").isVisible())) {
  throw new Error("Home footer is not visible");
}

await page.locator('.scene-card[data-card="weiyang"]').click();
await page.waitForLoadState("networkidle");
await page.waitForTimeout(1200);
await page.screenshot({ path: resolve(outputDir, "02-room-weiyang.png"), fullPage: true });

const composer = page.locator(".composer");
const topbar = page.locator(".room-topbar");
if (!(await composer.isVisible()) || !(await topbar.isVisible())) {
  throw new Error("Room controls should be visible when entering a room");
}

await page.waitForTimeout(4700);
await page.screenshot({ path: resolve(outputDir, "02b-room-controls-hidden.png"), fullPage: true });

const topbarHiddenClass = await topbar.getAttribute("class");
const composerHiddenClass = await composer.getAttribute("class");
if (!topbarHiddenClass?.includes("hidden") || !composerHiddenClass?.includes("hidden")) {
  throw new Error("Room controls should hide after inactivity");
}

await page.locator(".room-hit-area").click({ position: { x: 180, y: 320 } });
await page.waitForTimeout(180);

const topbarShownClass = await topbar.getAttribute("class");
const composerShownClass = await composer.getAttribute("class");
if (topbarShownClass?.includes("hidden") || composerShownClass?.includes("hidden")) {
  throw new Error("Room controls should reappear after tapping the scene");
}

await page.locator(".composer input").fill("你现在在哪里");
await page.locator(".composer button").click();
await page.waitForTimeout(4500);
await page.screenshot({ path: resolve(outputDir, "03-room-chat.png"), fullPage: true });

const bubbles = await page.locator(".bubble").count();
if (bubbles !== 1) throw new Error(`Expected 1 visible subtitle bubble, got ${bubbles}`);

const viewport = page.viewportSize();
const composerBox = await page.locator(".composer").boundingBox();
if (!viewport || !composerBox || composerBox.y + composerBox.height > viewport.height + 1) {
  throw new Error("Composer overflows below the mobile viewport");
}

await browser.close();

console.log(JSON.stringify({
  ok: true,
  baseUrl,
  screenshots: [
    "test-results/ui-smoke/01-home.png",
    "test-results/ui-smoke/02-room-weiyang.png",
    "test-results/ui-smoke/02b-room-controls-hidden.png",
    "test-results/ui-smoke/03-room-chat.png"
  ],
  consoleErrors
}, null, 2));
