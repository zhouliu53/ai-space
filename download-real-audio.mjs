import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const outputDir = resolve("public", "audio-real");

const files = [
  {
    output: "ambient-weiyang-rain.ogg",
    title: "File:Rain_against_the_window.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Rain_against_the_window.ogg",
    license: "Public domain",
    use: "weiyang ambient rain against window"
  },
  {
    output: "ambient-boming-wind.ogg",
    title: "File:Howling_wind.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Howling_wind.ogg",
    license: "CC0",
    use: "boming ambient rooftop wind"
  },
  {
    output: "ambient-fangxian-store.ogg",
    title: "File:Restaurant_ambience.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Restaurant_ambience.ogg",
    license: "Public domain",
    use: "fangxian low-volume convenience-store ambience substitute"
  },
  {
    output: "fx-rain.ogg",
    title: "File:Rain.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Rain.ogg",
    license: "Public domain",
    use: "action rain"
  },
  {
    output: "fx-page.ogg",
    title: "File:Turning_a_page.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Turning_a_page.ogg",
    license: "Public domain",
    use: "action page turn"
  },
  {
    output: "fx-cup.ogg",
    title: "File:Binging_glass.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Binging_glass.ogg",
    license: "Public domain",
    use: "action cup or glass light hit"
  },
  {
    output: "fx-lamp.ogg",
    title: "File:Clicker_sound.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Clicker_sound.ogg",
    license: "CC0",
    use: "action lamp switch click"
  },
  {
    output: "fx-wind.ogg",
    title: "File:Howling_wind.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Howling_wind.ogg",
    license: "CC0",
    use: "action wind emphasis"
  },
  {
    output: "fx-spark.ogg",
    title: "File:Cheap_cigarette_lighter.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Cheap_cigarette_lighter.ogg",
    license: "Public domain",
    use: "action lighter"
  },
  {
    output: "fx-drop.ogg",
    title: "File:Water_sloshing_in_a_small_bottle.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Water_sloshing_in_a_small_bottle.ogg",
    license: "Public domain",
    use: "action water movement"
  },
  {
    output: "fx-can.ogg",
    title: "File:Opening_a_can.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Opening_a_can.ogg",
    license: "Public domain",
    use: "action can opening"
  },
  {
    output: "fx-cat.ogg",
    title: "File:Whiskers'_purr_edit.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Whiskers%27_purr_edit.ogg",
    license: "Public domain",
    use: "action cat purr"
  },
  {
    output: "fx-stone.ogg",
    title: "File:Metal_drop_thump.ogg",
    source: "https://commons.wikimedia.org/wiki/File:Metal_drop_thump.ogg",
    license: "Public domain",
    use: "action small street object hit"
  }
];

await mkdir(outputDir, { recursive: true });
const manifest = [];

for (const item of files) {
  const url = await getOriginalUrl(item.title);
  const bytes = await download(url);
  await writeFile(resolve(outputDir, item.output), bytes);
  manifest.push({ ...item, originalUrl: url, bytes: bytes.length });
  console.log(`wrote public/audio-real/${item.output} ${Math.round(bytes.length / 1024)}KB`);
  await wait(1600);
}

await writeFile(resolve(outputDir, "SOURCES.json"), JSON.stringify(manifest, null, 2));

async function getOriginalUrl(title) {
  const endpoint = new URL("https://commons.wikimedia.org/w/api.php");
  endpoint.searchParams.set("action", "query");
  endpoint.searchParams.set("format", "json");
  endpoint.searchParams.set("prop", "imageinfo");
  endpoint.searchParams.set("iiprop", "url|mime|size");
  endpoint.searchParams.set("titles", title);
  const data = await fetchJson(endpoint);
  const pages = Object.values(data.query?.pages || {});
  const imageInfo = pages[0]?.imageinfo?.[0];
  if (!imageInfo?.url) throw new Error(`No original URL for ${title}`);
  return imageInfo.url;
}

async function fetchJson(url) {
  const response = await fetchWithRetry(url);
  return response.json();
}

async function download(url) {
  const response = await fetchWithRetry(url);
  return Buffer.from(await response.arrayBuffer());
}

async function fetchWithRetry(url, tries = 5) {
  let lastError;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "EchoInnPrototype/0.1 (audio asset preparation; local prototype)"
        }
      });
      if (response.ok) return response;
      lastError = new Error(`${response.status} ${response.statusText}`);
      if (response.status !== 429 && response.status < 500) break;
    } catch (error) {
      lastError = error;
    }
    await wait(1800 * attempt);
  }
  throw lastError;
}
