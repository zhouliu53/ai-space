import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const baseUrl = process.env.APP_URL || "http://127.0.0.1/";
const outputDir = resolve("test-results", "performance-smoke");
const sceneIds = ["weiyang", "boming", "fangxian", "duchuan"];
const shouldThrottle = process.env.PERF_THROTTLE !== "0";
const downloadThroughput = Number(process.env.PERF_DOWNLOAD_BPS || Math.round((3 * 1024 * 1024) / 8));
const uploadThroughput = Number(process.env.PERF_UPLOAD_BPS || Math.round((1 * 1024 * 1024) / 8));

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ...devices["iPhone 13"],
  locale: "zh-CN",
  viewport: { width: 390, height: 844 }
});

await context.addInitScript(() => {
  window.__longTasks = [];
  try {
    new PerformanceObserver((list) => {
      window.__longTasks.push(...list.getEntries().map((entry) => ({
        name: entry.name,
        startTime: Math.round(entry.startTime),
        duration: Math.round(entry.duration)
      })));
    }).observe({ entryTypes: ["longtask"] });
  } catch {}
});

const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send("Network.enable");
await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
if (shouldThrottle) {
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 80,
    downloadThroughput,
    uploadThroughput
  });
}

const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(error.message));

const responseRows = [];
page.on("response", async (response) => {
  const request = response.request();
  if (!["document", "stylesheet", "script", "image", "font", "media"].includes(request.resourceType())) return;
  const url = response.url();
  if (!url.startsWith(baseUrl) && !url.startsWith("http://127.0.0.1")) return;
  const headers = response.headers();
  responseRows.push({
    type: request.resourceType(),
    url: trimAssetUrl(url),
    status: response.status(),
    bytes: Number(headers["content-length"] || 0)
  });
});

const navigationStartedAt = Date.now();
await page.goto(`${baseUrl}?perf=${Date.now()}`, { waitUntil: "domcontentloaded" });
const domContentLoadedAt = Date.now();
await page.waitForLoadState("networkidle");
const networkIdleAt = Date.now();

await page.screenshot({ path: resolve(outputDir, "home-cold.png"), fullPage: true });

const homeMetrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const resources = performance.getEntriesByType("resource");
  return {
    domContentLoaded: Math.round(nav?.domContentLoadedEventEnd || 0),
    load: Math.round(nav?.loadEventEnd || 0),
    resources: resources.map((entry) => ({
      name: entry.name,
      initiatorType: entry.initiatorType,
      startTime: Math.round(entry.startTime),
      responseEnd: Math.round(entry.responseEnd),
      transferSize: Math.round(entry.transferSize || 0),
      encodedBodySize: Math.round(entry.encodedBodySize || 0)
    })),
    longTasks: window.__longTasks || []
  };
});

const sceneResults = [];
for (const sceneId of sceneIds) {
  if ((await page.locator(".app").getAttribute("data-view")) !== "home") {
    await showControlsIfNeeded(page);
    await page.locator(".back-fab").click();
    await page.waitForFunction(() => document.querySelector(".app")?.getAttribute("data-view") === "home", null, { timeout: 5000 });
    await page.waitForTimeout(400);
  }

  const card = page.locator(`.scene-card[data-card="${sceneId}"]`);
  const clickStartedAt = performance.now();
  await card.click();
  await page.waitForFunction((id) => {
    const app = document.querySelector(".app");
    return app?.getAttribute("data-view") === "room" && app?.getAttribute("data-scene") === id;
  }, sceneId, { timeout: 8000 });
  const roomVisibleMs = Math.round(performance.now() - clickStartedAt);
  const entryFrameSample = await sampleFrames(page, 1400);
  await page.waitForTimeout(650);
  const steadyFrameSample = await sampleFrames(page, 1400);
  const appState = await page.locator(".app").evaluate((element) => ({
    scene: element.getAttribute("data-scene"),
    view: element.getAttribute("data-view"),
    silent: element.getAttribute("data-silent-scene"),
    transition: element.getAttribute("data-transition"),
    trainMotion: element.getAttribute("data-train-motion")
  }));
  const controls = {
    composer: await page.locator(".composer").count(),
    backVisible: await page.locator(".back-fab").isVisible(),
    soundVisible: await page.locator(".sound-fab").isVisible()
  };
  await page.screenshot({ path: resolve(outputDir, `scene-${sceneId}.png`), fullPage: true });
  sceneResults.push({
    sceneId,
    roomVisibleMs,
    entryFrameSample,
    steadyFrameSample,
    appState,
    controls
  });
  await showControlsIfNeeded(page);
  await page.locator(".back-fab").click();
  await page.waitForFunction(() => document.querySelector(".app")?.getAttribute("data-view") === "home", null, { timeout: 6000 });
  await page.waitForTimeout(350);
}

await browser.close();

const totalKnownBytes = responseRows.reduce((sum, row) => sum + (row.bytes || 0), 0);
const largestResponses = [...responseRows]
  .filter((row) => row.bytes)
  .sort((a, b) => b.bytes - a.bytes)
  .slice(0, 10);

console.log(JSON.stringify({
  ok: true,
  baseUrl,
  noCache: true,
  network: shouldThrottle ? {
    label: "3Mbps simulated",
    latencyMs: 80,
    downloadThroughput,
    uploadThroughput
  } : { label: "unthrottled" },
  timings: {
    domContentLoadedMs: domContentLoadedAt - navigationStartedAt,
    networkIdleMs: networkIdleAt - navigationStartedAt,
    browserNavigation: {
      domContentLoadedMs: homeMetrics.domContentLoaded,
      loadMs: homeMetrics.load
    }
  },
  sceneResults,
  longTasks: homeMetrics.longTasks,
  resources: {
    responseCount: responseRows.length,
    totalKnownBytes,
    largestResponses
  },
  consoleErrors,
  screenshotsDir: outputDir
}, null, 2));

async function showControlsIfNeeded(page) {
  const back = page.locator(".back-fab");
  const className = await back.getAttribute("class").catch(() => "");
  if (className?.includes("hidden")) {
    await page.locator(".room-hit-area").click({ position: { x: 180, y: 320 } });
    await page.waitForTimeout(180);
  }
}

async function sampleFrames(page, durationMs) {
  return page.evaluate((duration) => new Promise((resolve) => {
    const start = performance.now();
    let last = start;
    let frames = 0;
    let maxGap = 0;
    let over50ms = 0;
    let over100ms = 0;

    function tick(timestamp) {
      frames += 1;
      const gap = timestamp - last;
      if (frames > 1) {
        maxGap = Math.max(maxGap, gap);
        if (gap > 50) over50ms += 1;
        if (gap > 100) over100ms += 1;
      }
      last = timestamp;
      if (timestamp - start < duration) {
        requestAnimationFrame(tick);
      } else {
        resolve({
          durationMs: Math.round(timestamp - start),
          frames,
          approxFps: Math.round((frames / Math.max(1, timestamp - start)) * 1000),
          maxFrameGapMs: Math.round(maxGap),
          over50ms,
          over100ms
        });
      }
    }

    requestAnimationFrame(tick);
  }), durationMs);
}

function trimAssetUrl(url) {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}
