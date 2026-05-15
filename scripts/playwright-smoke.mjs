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
if (homeCards !== 4) throw new Error(`Expected 4 scene cards, got ${homeCards}`);

if (await page.getByText("来过", { exact: false }).count()) {
  throw new Error("Home cover should not show visit count");
}

await page.locator('.scene-card[data-card="duchuan"]').click();
await page.waitForLoadState("networkidle");
await page.waitForTimeout(1200);
await page.screenshot({ path: resolve(outputDir, "01a-room-duchuan.png"), fullPage: true });
const duchuanScene = await page.locator(".app").getAttribute("data-scene");
if (duchuanScene !== "duchuan") {
  throw new Error(`Expected to enter duchuan scene, got ${duchuanScene}`);
}
if ((await page.locator(".back-fab").getAttribute("class"))?.includes("hidden")) {
  await page.locator(".room-hit-area").click({ position: { x: 180, y: 320 } });
  await page.waitForTimeout(180);
}
await page.locator(".back-fab").click();
await page.waitForTimeout(900);

await page.locator('.scene-card[data-card="weiyang"]').click();
await page.waitForLoadState("networkidle");
await page.waitForTimeout(1200);
await page.screenshot({ path: resolve(outputDir, "02-room-weiyang.png"), fullPage: true });

const composer = page.locator(".composer");
const backButton = page.locator(".back-fab");
const soundButton = page.locator(".sound-fab");
if (!(await composer.isVisible()) || !(await backButton.isVisible()) || !(await soundButton.isVisible())) {
  throw new Error("Room controls should be visible when entering a room");
}

await soundButton.dispatchEvent("click");
await page.waitForTimeout(180);
const soundPanelClass = await page.locator(".sound-panel").getAttribute("class");
if (soundPanelClass?.includes("hidden")) {
  throw new Error("Sound panel should open from the sound button");
}
await page.screenshot({ path: resolve(outputDir, "02a-sound-panel.png"), fullPage: true });

await page.locator(".room-hit-area").click({ position: { x: 180, y: 320 } });
await page.waitForTimeout(180);
const tappedHideComposerClass = await composer.getAttribute("class");
const tappedHideBackClass = await backButton.getAttribute("class");
const tappedHideSoundClass = await soundButton.getAttribute("class");
if (!tappedHideComposerClass?.includes("hidden") || !tappedHideBackClass?.includes("hidden") || !tappedHideSoundClass?.includes("hidden")) {
  throw new Error("Room controls should hide after tapping the scene");
}

await page.locator(".room-hit-area").click({ position: { x: 180, y: 320 } });
await page.waitForTimeout(180);
const tappedShowComposerClass = await composer.getAttribute("class");
const tappedShowBackClass = await backButton.getAttribute("class");
const tappedShowSoundClass = await soundButton.getAttribute("class");
if (tappedShowComposerClass?.includes("hidden") || tappedShowBackClass?.includes("hidden") || tappedShowSoundClass?.includes("hidden")) {
  throw new Error("Room controls should reappear after tapping the scene again");
}

await page.waitForTimeout(4700);
await page.screenshot({ path: resolve(outputDir, "02b-room-controls-hidden.png"), fullPage: true });

const idleComposerClass = await composer.getAttribute("class");
const idleSoundClass = await soundButton.getAttribute("class");
if (!idleComposerClass?.includes("hidden") || !idleSoundClass?.includes("hidden")) {
  throw new Error("Room controls should hide after inactivity");
}

await page.locator(".room-hit-area").click({ position: { x: 180, y: 320 } });
await page.waitForTimeout(180);

await page.locator(".composer input").fill("你现在在哪里");
await page.locator(".composer button").click();
await page.waitForTimeout(4500);
await page.screenshot({ path: resolve(outputDir, "03-room-chat.png"), fullPage: true });

const bubbles = await page.locator(".bubble").count();
if (bubbles < 2 || bubbles > 3) throw new Error(`Expected 2-3 visible subtitle bubbles, got ${bubbles}`);
const userBubbles = await page.locator(".bubble.user").count();
if (userBubbles < 1) throw new Error("User message should be visible in the subtitle stream");

const viewport = page.viewportSize();
const composerBox = await page.locator(".composer").boundingBox();
if (!viewport || !composerBox || composerBox.y + composerBox.height > viewport.height + 1) {
  throw new Error("Composer overflows below the mobile viewport");
}

await page.locator(".room-hit-area").dispatchEvent("pointerdown", { pointerId: 1, clientX: 10, clientY: 320 });
await page.locator(".room-hit-area").dispatchEvent("pointerup", { pointerId: 1, clientX: 140, clientY: 324 });
await page.waitForTimeout(2300);

if (!(await page.locator(".home-view").isVisible())) {
  throw new Error("Right swipe from the left edge should return to the home cover");
}

await browser.close();

console.log(JSON.stringify({
  ok: true,
  baseUrl,
  screenshots: [
    "test-results/ui-smoke/01-home.png",
    "test-results/ui-smoke/01a-room-duchuan.png",
    "test-results/ui-smoke/02-room-weiyang.png",
    "test-results/ui-smoke/02a-sound-panel.png",
    "test-results/ui-smoke/02b-room-controls-hidden.png",
    "test-results/ui-smoke/03-room-chat.png"
  ],
  consoleErrors
}, null, 2));
