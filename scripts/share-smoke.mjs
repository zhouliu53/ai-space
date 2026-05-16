import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const target = process.env.SMOKE_TARGET || process.env.APP_URL || "http://127.0.0.1/";
const outputDir = resolve("test-results", "share-smoke");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });

try {
  const mobileContext = await browser.newContext({
    ...devices["iPhone 13"],
    locale: "zh-CN"
  });
  await mobileContext.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: (payload) => Array.isArray(payload?.files) && payload.files.length > 0
    });
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (payload) => {
        window.__sharePayload = {
          title: payload.title,
          text: payload.text,
          url: payload.url,
          files: (payload.files || []).map((file) => ({
            name: file.name,
            size: file.size,
            type: file.type
          }))
        };
      }
    });
  });

  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto(new URL("/?scene=duchuan&source=share", target).toString(), { waitUntil: "networkidle" });
  const highlightedClass = await mobilePage.locator('.scene-card[data-card="duchuan"]').getAttribute("class");
  assert(highlightedClass?.includes("share-target"), "shared scene should be highlighted on the home view");
  assert(await mobilePage.locator(".home-share-button").count() === 0, "home view should not render share buttons");

  await mobilePage.locator('.scene-card[data-card="duchuan"]').click();
  await mobilePage.waitForTimeout(1300);
  assert(await mobilePage.locator(".share-fab").isVisible(), "room share button should be visible");
  await mobilePage.locator(".share-fab").click();
  await mobilePage.locator(".share-dialog").waitFor({ state: "visible" });
  await mobilePage.locator(".share-preview img").waitFor({ state: "visible" });
  assert(await mobilePage.locator(".share-actions").getByText("复制链接", { exact: true }).count() === 1, "share dialog should show only one copy-link action");
  assert(await mobilePage.locator('.share-actions button[type="submit"]').innerText() === "分享", "primary share action should stay labeled 分享");
  await mobilePage.screenshot({ path: resolve(outputDir, "01-home-share-card.png"), fullPage: true });
  await mobilePage.locator('.share-actions button[type="submit"]').click();
  await mobilePage.waitForFunction(() => Boolean(window.__sharePayload));
  const sharePayload = await mobilePage.evaluate(() => window.__sharePayload);
  assert(sharePayload.url.includes("scene=duchuan"), "native share payload should include the scene link");
  assert(sharePayload.url.includes("source=share"), "native share payload should mark share source");
  assert(sharePayload.files.length === 1, "native share payload should include the generated PNG card");
  assert(sharePayload.files[0].type === "image/png", "share card should be a PNG");
  await mobilePage.waitForTimeout(400);

  const roomShareLink = await mobilePage.locator(".share-link").innerText();
  assert(roomShareLink.includes("scene=duchuan"), "room share should use the current scene link");
  await mobileContext.close();

  const fallbackContext = await browser.newContext({ locale: "zh-CN" });
  await fallbackContext.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "canShare", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.__copiedText = text;
        }
      }
    });
  });

  const fallbackPage = await fallbackContext.newPage();
  await fallbackPage.goto(target, { waitUntil: "networkidle" });
  assert(await fallbackPage.locator(".home-share-button").count() === 0, "fallback home view should not render share buttons");
  await fallbackPage.locator('.scene-card[data-card="weiyang"]').click();
  await fallbackPage.waitForTimeout(1300);
  await fallbackPage.locator(".share-fab").click();
  await fallbackPage.locator(".share-preview img").waitFor({ state: "visible" });
  assert(await fallbackPage.locator(".share-actions").getByText("复制链接", { exact: true }).count() === 1, "fallback dialog should not duplicate copy-link buttons");
  assert(await fallbackPage.locator('.share-actions button[type="submit"]').innerText() === "分享", "fallback primary action should still be labeled 分享");
  await fallbackPage.locator('.share-actions button[type="submit"]').click();
  await fallbackPage.waitForFunction(() => Boolean(window.__copiedText));
  const copiedText = await fallbackPage.evaluate(() => window.__copiedText);
  assert(copiedText.includes("scene=weiyang"), "fallback share should copy the scene link");
  assert(await fallbackPage.locator(".share-status.visible").count(), "fallback share should show a status message");
  await fallbackPage.screenshot({ path: resolve(outputDir, "02-fallback-copy.png"), fullPage: true });
  await fallbackPage.waitForTimeout(500);

  const adminResponse = await fallbackPage.request.get(new URL("/api/admin/feedback", target).toString());
  if (adminResponse.ok()) {
    const adminData = await adminResponse.json();
    const stats = adminData.stats || {};
    assert((stats.shareOpens?.duchuan || 0) >= 1, "admin stats should record share link opens");
    assert((stats.shareClicks?.duchuan || 0) >= 1, "admin stats should record native share clicks");
    assert((stats.shareSuccesses?.duchuan || 0) >= 1, "admin stats should record native share success");
    assert((stats.shareCopies?.weiyang || 0) >= 1, "admin stats should record fallback copied links");
  }
  await fallbackContext.close();

  console.log(JSON.stringify({
    ok: true,
    target,
    screenshots: [
      "test-results/share-smoke/01-home-share-card.png",
      "test-results/share-smoke/02-fallback-copy.png"
    ]
  }, null, 2));
} finally {
  await browser.close();
}
