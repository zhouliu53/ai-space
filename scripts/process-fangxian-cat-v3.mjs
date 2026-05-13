import sharp from "sharp";

const INPUT = "src/assets/fangxian-cat-sheet-green-v3.png";
const OUTPUT = "src/assets/fangxian-cat-sheet-v3.png";
const BASE = "src/assets/scene-fangxian-storefront-nocat.webp";

const POSES = [
  {
    id: "under-lamp",
    out: "src/assets/scene-fangxian-storefront-cat-under-lamp.webp",
    index: 0,
    left: 0.682,
    top: 0.682,
    widthOn430: 54,
    opacity: 0.9
  },
  {
    id: "by-wall",
    out: "src/assets/scene-fangxian-storefront-cat-by-wall.webp",
    index: 1,
    left: 0.116,
    top: 0.732,
    widthOn430: 48,
    opacity: 0.62
  },
  {
    id: "near-door",
    out: "src/assets/scene-fangxian-storefront-cat-near-door.webp",
    index: 2,
    left: 0.494,
    top: 0.69,
    widthOn430: 52,
    opacity: 0.84
  },
  {
    id: "near-fangxian",
    out: "src/assets/scene-fangxian-storefront-cat-near-fangxian.webp",
    index: 3,
    left: 0.408,
    top: 0.76,
    widthOn430: 50,
    opacity: 0.78
  },
  {
    id: "shadow",
    out: "src/assets/scene-fangxian-storefront-cat-shadow.webp",
    index: 4,
    left: 0.826,
    top: 0.736,
    widthOn430: 44,
    opacity: 0.42
  }
];

function removeGreen(data) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    const greenStrength = g - Math.max(r, b);

    if (g > 150 && greenStrength > 45) {
      const edge = Math.min(1, Math.max(0, (greenStrength - 45) / 95));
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
}

const sheetMeta = await sharp(INPUT).metadata();
const sliceWidth = Math.floor((sheetMeta.width || 2172) / POSES.length);

async function transparentSlice(pose) {
  const left = pose.index * sliceWidth;
  const width = pose.index === POSES.length - 1 ? (sheetMeta.width || 2172) - left : sliceWidth;
  const { data, info } = await sharp(INPUT)
    .extract({ left, top: 0, width, height: sheetMeta.height || 724 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  removeGreen(data);
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .png()
    .toBuffer();
}

const transparentSheet = await sharp(INPUT)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
  .then(({ data, info }) => {
    removeGreen(data);
    return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } }).png().toBuffer();
  });
await sharp(transparentSheet).png().toFile(OUTPUT);

const baseMeta = await sharp(BASE).metadata();
const baseWidth = baseMeta.width || 909;
const baseHeight = baseMeta.height || 1432;
const designWidth = 430;

for (const pose of POSES) {
  const targetWidth = Math.round((pose.widthOn430 / designWidth) * baseWidth);
  const catBuffer = await sharp(await transparentSlice(pose))
    .resize({ width: targetWidth })
    .modulate({ brightness: pose.id === "shadow" ? 0.64 : 0.82, saturation: pose.id === "shadow" ? 0.72 : 0.84 })
    .png()
    .toBuffer();

  const catMeta = await sharp(catBuffer).metadata();
  const catWidth = catMeta.width || targetWidth;
  const catHeight = catMeta.height || Math.round(targetWidth * 1.6);
  const catLeft = Math.round(pose.left * baseWidth);
  const catTop = Math.round(pose.top * baseHeight);

  const shadowSvg = Buffer.from(`
    <svg width="${baseWidth}" height="${baseHeight}" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="${catLeft + catWidth * 0.48}" cy="${catTop + catHeight * 0.94}" rx="${catWidth * 0.34}" ry="${catHeight * 0.055}" fill="rgba(0,0,0,0.28)"/>
    </svg>
  `);

  await sharp(BASE)
    .composite([
      { input: shadowSvg, blend: "multiply" },
      { input: catBuffer, left: catLeft, top: catTop, opacity: pose.opacity }
    ])
    .webp({ quality: 84 })
    .toFile(pose.out);
}
