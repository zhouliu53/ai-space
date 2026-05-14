import sharp from "sharp";

const source = "src/assets/scene-duchuan-city-strip.png";
const output = "src/assets/scene-duchuan-city-strip-long.webp";
const overlap = 360;
const edgeBlend = 520;
const metadata = await sharp(source).metadata();
const width = metadata.width;
const height = metadata.height;

const segmentPipelines = [
  sharp(source).resize(width, height).modulate({ brightness: 1, saturation: 1.02, hue: 0 }),
  sharp(source).flop().resize(width, height).modulate({ brightness: 1.04, saturation: 1.08, hue: 7 }),
  sharp(source).resize(width, height).modulate({ brightness: 0.96, saturation: 1.12, hue: 14 }).gamma(1.03),
  sharp(source).flop().resize(width, height).modulate({ brightness: 0.92, saturation: 0.95, hue: -12 }).blur(0.3),
  sharp(source).resize(width, height).modulate({ brightness: 1.06, saturation: 0.92, hue: -6 }).blur(0.35),
  sharp(source).flop().resize(width, height).modulate({ brightness: 0.98, saturation: 1.18, hue: 18 }),
  sharp(source).resize(width, height).modulate({ brightness: 0.9, saturation: 1.04, hue: -18 }).gamma(1.02),
  sharp(source).flop().resize(width, height).modulate({ brightness: 1.02, saturation: 1, hue: 4 })
];

const segments = await Promise.all(segmentPipelines.map((pipeline) => pipeline.removeAlpha().raw().toBuffer()));
const channels = 3;
const stride = width * channels;
const outWidth = width * segments.length - overlap * (segments.length - 1);
const outputBuffer = Buffer.alloc(outWidth * height * channels);

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function copyPixel(targetIndex, segment, segmentIndex) {
  outputBuffer[targetIndex] = segment[segmentIndex];
  outputBuffer[targetIndex + 1] = segment[segmentIndex + 1];
  outputBuffer[targetIndex + 2] = segment[segmentIndex + 2];
}

function blendPixel(targetIndex, segment, segmentIndex, t) {
  const alpha = smoothstep(t);
  outputBuffer[targetIndex] = Math.round(outputBuffer[targetIndex] * (1 - alpha) + segment[segmentIndex] * alpha);
  outputBuffer[targetIndex + 1] = Math.round(outputBuffer[targetIndex + 1] * (1 - alpha) + segment[segmentIndex + 1] * alpha);
  outputBuffer[targetIndex + 2] = Math.round(outputBuffer[targetIndex + 2] * (1 - alpha) + segment[segmentIndex + 2] * alpha);
}

segments.forEach((segment, segmentNumber) => {
  const offsetX = segmentNumber * (width - overlap);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const outX = offsetX + x;
      if (outX < 0 || outX >= outWidth) continue;
      const segmentIndex = y * stride + x * channels;
      const targetIndex = (y * outWidth + outX) * channels;
      if (segmentNumber > 0 && x < overlap) {
        blendPixel(targetIndex, segment, segmentIndex, x / overlap);
      } else {
        copyPixel(targetIndex, segment, segmentIndex);
      }
    }
  }
});

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < edgeBlend; x += 1) {
    const leftIndex = (y * outWidth + x) * channels;
    const rightIndex = (y * outWidth + (outWidth - edgeBlend + x)) * channels;
    const t = smoothstep(x / Math.max(1, edgeBlend - 1));
    for (let c = 0; c < channels; c += 1) {
      const left = outputBuffer[leftIndex + c];
      const right = outputBuffer[rightIndex + c];
      const shared = Math.round(left * t + right * (1 - t));
      outputBuffer[leftIndex + c] = Math.round(shared * (1 - t) + left * t);
      outputBuffer[rightIndex + c] = Math.round(right * (1 - t) + shared * t);
    }
  }
}

await sharp(outputBuffer, {
  raw: {
    width: outWidth,
    height,
    channels
  }
})
  .webp({ quality: 84, effort: 5 })
  .toFile(output);

console.log(JSON.stringify({
  output,
  width: outWidth,
  height,
  ratio: Number((outWidth / height).toFixed(4)),
  overlap,
  edgeBlend
}, null, 2));
