import sharp from "sharp";

async function buildNoCatBackground() {
  await sharp("src/assets/scene-fangxian-storefront-nocat.png")
    .webp({ quality: 82 })
    .toFile("src/assets/scene-fangxian-storefront-nocat.webp");
}

async function buildCatSheet() {
  const { data, info } = await sharp("src/assets/fangxian-cat-sheet-green.png")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    const greenStrength = g - Math.max(r, b);

    if (g > 180 && greenStrength > 70) {
      const edge = Math.min(1, Math.max(0, (greenStrength - 70) / 80));
      const alpha = Math.max(0, Math.round(a * (1 - edge)));
      data[i + 3] = alpha;

      if (alpha < 255) {
        const mix = alpha / 255;
        data[i] = Math.round(r * mix);
        data[i + 1] = Math.round(Math.min(g, 120) * mix);
        data[i + 2] = Math.round(b * mix);
      }
    }
  }

  await sharp(data, { raw: info }).png().toFile("src/assets/fangxian-cat-sheet.png");
}

await buildNoCatBackground();
await buildCatSheet();
