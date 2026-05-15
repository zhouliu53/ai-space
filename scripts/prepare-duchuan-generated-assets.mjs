import sharp from "sharp";

const input = "src/assets/scene-duchuan-train-interior-empty-source.png";
const output = "src/assets/scene-duchuan-train-interior-empty.png";
const webpOutput = "src/assets/scene-duchuan-train-interior-empty.webp";
const outsideInput = "src/assets/scene-duchuan-outside-generated.png";
const outsideWebp = "src/assets/scene-duchuan-outside-generated.webp";

const image = sharp(input).ensureAlpha();
const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });

let transparent = 0;
let partial = 0;
for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const greenDominance = g - Math.max(r, b);

  if (g > 82 && greenDominance > 22) {
    const hardKey = g > 138 && greenDominance > 42;
    const alpha = hardKey ? 0 : Math.max(0, Math.min(255, Math.round((72 - greenDominance) * 4.8)));
    data[i + 3] = alpha;
    data[i] = Math.min(r, 40);
    data[i + 1] = Math.min(g, 70);
    data[i + 2] = Math.min(b, 40);
    if (alpha === 0) transparent += 1;
    else if (alpha < 255) partial += 1;
  }
}

await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(output);
await sharp(data, { raw: info }).webp({ quality: 84, effort: 6 }).toFile(webpOutput);
await sharp(outsideInput).webp({ quality: 82, effort: 6 }).toFile(outsideWebp);

console.log(JSON.stringify({ output, webpOutput, outsideWebp, width: info.width, height: info.height, transparent, partial }, null, 2));
