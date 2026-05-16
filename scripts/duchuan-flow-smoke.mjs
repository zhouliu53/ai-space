import { chromium, devices } from "playwright";

const TARGET = process.env.SMOKE_TARGET || "http://127.0.0.1/";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ...devices["iPhone 13"],
  locale: "zh-CN"
});
const page = await context.newPage();
const chatRequests = [];

page.on("request", (request) => {
  if (request.url().includes("/api/chat")) {
    chatRequests.push(request.url());
  }
});

try {
  await page.goto(TARGET, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("ai-space-test-fast-flow", "1"));
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('.scene-card[data-card="duchuan"]').click();
  await page.waitForTimeout(1600);

  let appState = await page.locator(".app").evaluate((element) => ({
    view: element.getAttribute("data-view"),
    scene: element.getAttribute("data-scene"),
    silent: element.getAttribute("data-silent-scene"),
    motion: element.getAttribute("data-train-motion")
  }));

  assert(appState.view === "room", `expected room view, got ${appState.view}`);
  assert(appState.scene === "duchuan", `expected duchuan scene, got ${appState.scene}`);
  assert(appState.silent === "true", "duchuan should be marked as a silent scene");
  assert(appState.motion === "stopped", `duchuan should start stopped, got ${appState.motion}`);

  assert(await page.locator(".composer").count() === 0, "silent scene should not render composer");
  assert(await page.locator(".lock-fab").count() === 0, "silent scene should not render UI lock button");
  assert(await page.locator(".back-fab").isVisible(), "leave button should stay available");
  assert(await page.locator(".sound-fab").isVisible(), "sound button should stay available");
  const foregroundImage = await page.locator(".foreground").evaluate((element) => getComputedStyle(element).backgroundImage);
  assert(foregroundImage.includes("scene-duchuan-train-interior-empty-soft") && foregroundImage.includes(".png"), "duchuan foreground should use the soft illustrated transparent-window PNG tram interior");
  assert(!foregroundImage.includes(".svg"), "duchuan foreground should not fall back to the simplified SVG tram interior");
  assert(!foregroundImage.includes("scene-duchuan-train-foreground"), "duchuan foreground should not draw a visible user/passenger PNG");
  const outsideImage = await page.locator(".visual-train-far").evaluate((element) => getComputedStyle(element).backgroundImage);
  assert(outsideImage.includes("scene-duchuan-outside-generated") && outsideImage.includes(".png"), "duchuan exterior should use the generated PNG city view");
  assert(!outsideImage.includes(".svg"), "duchuan exterior should not fall back to the simplified SVG city strip");

  const entryText = await page.locator(".message-log").innerText();
  assert(entryText.includes("车门合上了"), "entry text should be local environmental text");
  assert(!entryText.includes("（他"), "entry text should not introduce an NPC-style speaker");

  const stoppedLayerState = await page.locator(".visual-train-far").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      display: style.display,
      opacity: Number(style.opacity),
      animationName: style.animationName,
      animationPlayState: style.animationPlayState,
      transform: style.transform
    };
  });

  assert(stoppedLayerState.animationPlayState === "paused", "main moving city layer should pause while the tram is stopped");

  await page.waitForTimeout(2200);
  appState = await page.locator(".app").evaluate((element) => ({
    view: element.getAttribute("data-view"),
    scene: element.getAttribute("data-scene"),
    silent: element.getAttribute("data-silent-scene"),
    motion: element.getAttribute("data-train-motion")
  }));
  assert(appState.motion === "moving", `duchuan should start moving after boarding, got ${appState.motion}`);

  const layerStateBefore = await page.locator(".visual-train-far").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      display: style.display,
      opacity: Number(style.opacity),
      animationName: style.animationName,
      animationPlayState: style.animationPlayState,
      transform: style.transform
    };
  });

  await page.waitForTimeout(1400);

  const layerStateAfter = await page.locator(".visual-train-far").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      transform: style.transform
    };
  });

  assert(layerStateBefore.display !== "none", "main moving city layer must not be hidden");
  assert(layerStateBefore.opacity > 0.2, "main moving city layer opacity is too low");
  assert(layerStateBefore.animationName.includes("train-city-far"), "main moving city layer should use train-city-far animation");
  assert(layerStateBefore.animationPlayState === "running", "main moving city layer should run while the tram is moving");
  assert(
    layerStateBefore.transform !== layerStateAfter.transform,
    `city layer did not move: ${layerStateBefore.transform}`
  );

  await page.waitForTimeout(27000);
  const laterText = await page.locator(".message-log").innerText();
  assert(laterText !== entryText, "silent flow should add an automatic environmental line");
  assert(chatRequests.length === 0, `duchuan should not call chat API, saw ${chatRequests.length} request(s)`);

  await page.screenshot({ path: "test-results/duchuan-flow-smoke.png", fullPage: true });
  console.log(JSON.stringify({
    ok: true,
    appState,
    stoppedLayerState,
    layerStateBefore,
    layerStateAfter,
    chatRequests: chatRequests.length,
    screenshot: "test-results/duchuan-flow-smoke.png"
  }, null, 2));
} finally {
  await browser.close();
}
