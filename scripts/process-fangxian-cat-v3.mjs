import sharp from "sharp";

const INPUT = "src/assets/fangxian-cat-sheet-green-v3.png";
const OUTPUT = "src/assets/fangxian-cat-sheet-v3.png";

const { data, info } = await sharp(INPUT).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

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

await sharp(data, { raw: info }).png().toFile(OUTPUT);

