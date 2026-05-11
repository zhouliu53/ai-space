import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const sampleRate = 22050;
const outputDir = resolve("public", "audio");

const assets = [
  ["ambient-weiyang-rain.wav", 36, renderWeiyangRain, "ambient"],
  ["ambient-boming-wind.wav", 36, renderBomingWind, "ambient"],
  ["ambient-fangxian-store.wav", 36, renderFangxianStore, "ambient"],
  ["fx-rain.wav", 1.2, renderRainFocus, "effect"],
  ["fx-page.wav", 0.82, renderPage, "effect"],
  ["fx-cup.wav", 0.65, renderCup, "effect"],
  ["fx-lamp.wav", 0.38, renderLamp, "effect"],
  ["fx-wind.wav", 1.35, renderWindFocus, "effect"],
  ["fx-spark.wav", 0.46, renderSpark, "effect"],
  ["fx-drop.wav", 0.75, renderDrop, "effect"],
  ["fx-can.wav", 0.86, renderCan, "effect"],
  ["fx-cat.wav", 1.8, renderCat, "effect"],
  ["fx-stone.wav", 0.74, renderStone, "effect"]
];

await mkdir(outputDir, { recursive: true });

const manifest = [];
for (const [name, seconds, renderer, type] of assets) {
  const samples = renderAsset(seconds, renderer, type);
  await writeFile(resolve(outputDir, name), encodeWav(samples));
  const metrics = analyse(samples, type);
  manifest.push({ name, seconds, type, ...metrics });
  console.log(`wrote public/audio/${name} ${metrics.bytesLabel}`);
}

await writeFile(resolve(outputDir, "MANIFEST.json"), JSON.stringify({
  generatedAt: new Date().toISOString(),
  note: "Procedural ambience designed for Echo Inn MVP. WAV is used for broad browser compatibility.",
  sampleRate,
  channels: 1,
  assets: manifest
}, null, 2));

function renderAsset(seconds, renderer, type) {
  const length = Math.floor(seconds * sampleRate);
  const samples = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    const t = i / sampleRate;
    samples[i] = renderer(t, i, seconds);
  }
  removeDc(samples);
  normalise(samples, type === "ambient" ? 0.34 : 0.72);
  if (type === "ambient") makeLoopGentle(samples, Math.floor(sampleRate * 2.8));
  softLimit(samples);
  return samples;
}

function renderWeiyangRain(t, i) {
  const slow = 0.74 + 0.18 * Math.sin(Math.PI * 2 * 0.027 * t + 0.8) + 0.08 * Math.sin(Math.PI * 2 * 0.061 * t);
  const rainMist = pink(i, 0.11) * slow;
  const fineRain = highPassWhite(i, 0.045) * (0.85 + 0.15 * Math.sin(Math.PI * 2 * 0.19 * t));
  const windowHits = randomDrop(t, 0.19, 0.026, 0.065) + randomDrop(t, 0.43, 0.011, 0.048);
  const roomAir = Math.sin(Math.PI * 2 * 96 * t) * 0.011 + Math.sin(Math.PI * 2 * 192 * t) * 0.004;
  const softPageFar = shapedImpulse(t, 17.7, 4.1, 0.16, 0.045, 280);
  return rainMist + fineRain + windowHits + roomAir + softPageFar;
}

function renderBomingWind(t, i) {
  const gust = 0.58 + 0.24 * Math.sin(Math.PI * 2 * 0.033 * t + 1.3) + 0.18 * Math.sin(Math.PI * 2 * 0.071 * t);
  const windBody = smooth(i, 64, 0.19) * gust;
  const edgeAir = smooth(i + 971, 11, 0.045) * (0.7 + 0.3 * Math.sin(Math.PI * 2 * 0.11 * t));
  const cityLow = Math.sin(Math.PI * 2 * 72 * t) * 0.018 + Math.sin(Math.PI * 2 * 43 * t) * 0.011;
  const drips = shapedImpulse(t, 7.4, 1.2, 0.12, 0.05, 460) + shapedImpulse(t, 12.8, 6.9, 0.09, 0.035, 620);
  const farPlane = Math.sin(Math.PI * 2 * (155 + 12 * Math.sin(Math.PI * 2 * 0.03 * t)) * t) * 0.006;
  return windBody + edgeAir + cityLow + drips + farPlane;
}

function renderFangxianStore(t, i) {
  const hum = Math.sin(Math.PI * 2 * 58 * t) * 0.052 + Math.sin(Math.PI * 2 * 116 * t) * 0.017;
  const compressor = smooth(i, 96, 0.05) * (0.72 + 0.28 * Math.sin(Math.PI * 2 * 0.041 * t + 0.6));
  const street = pink(i + 331, 0.045) * (0.76 + 0.24 * Math.sin(Math.PI * 2 * 0.054 * t));
  const doorChime = bell(t, 19.5, 5.7, 920, 0.055) + bell(t, 19.5, 5.82, 1240, 0.035);
  const carSweep = smooth(i + 1201, 21, 0.035) * pulseWindow(t, 27.5, 11.0, 2.2);
  const canFar = shapedImpulse(t, 22.0, 16.2, 0.11, 0.032, 760);
  return hum + compressor + street + doorChime + carSweep + canFar;
}

function renderRainFocus(t, i) {
  return (pink(i, 0.16) + highPassWhite(i, 0.08) + randomDrop(t, 0.12, 0.015, 0.09)) * env(t, 1.2, 0.03, 0.82);
}

function renderPage(t, i) {
  const scrape = smooth(i, 5, 0.14) * env(t, 0.82, 0.035, 0.58);
  const paperFlex = Math.sin(Math.PI * 2 * (260 + 180 * t) * t) * 0.04 * env(t, 0.82, 0.02, 0.48);
  const settle = shapedImpulse(t, 0.82, -0.54, 0.2, 0.035, 340);
  return scrape + paperFlex + settle;
}

function renderCup(t, i) {
  const clink = ring(t, 910, 18, 0.2) + ring(t, 1370, 26, 0.09) + ring(t, 510, 9, 0.06);
  const ceramic = smooth(i, 7, 0.018) * env(t, 0.65, 0.006, 0.22);
  return clink + ceramic;
}

function renderLamp(t, i) {
  const click = highPassWhite(i, 0.23) * Math.exp(-95 * t);
  const plastic = ring(t, 230, 34, 0.09);
  return (click + plastic) * env(t, 0.38, 0.001, 0.16);
}

function renderWindFocus(t, i) {
  const gust = smooth(i, 34, 0.2) * (0.5 + 0.5 * Math.sin(Math.PI * t / 1.35));
  const hiss = highPassWhite(i, 0.045) * env(t, 1.35, 0.1, 0.95);
  return gust + hiss;
}

function renderSpark(t, i) {
  const thumb = highPassWhite(i, 0.24) * Math.exp(-85 * t);
  const wheel = highPassWhite(i + 112, 0.13) * Math.exp(-120 * Math.max(0, t - 0.06)) * (t > 0.06 ? 1 : 0);
  const flame = smooth(i + 550, 3, 0.04) * env(Math.max(0, t - 0.12), 0.34, 0.01, 0.18);
  return thumb + wheel + flame;
}

function renderDrop(t, i) {
  const splash = highPassWhite(i, 0.15) * Math.exp(-60 * t);
  const water = Math.sin(Math.PI * 2 * 480 * t) * Math.exp(-9 * t) * 0.12;
  const ripple = smooth(i + 55, 8, 0.028) * env(t, 0.75, 0.01, 0.42);
  return splash + water + ripple;
}

function renderCan(t, i) {
  const snap = highPassWhite(i, 0.26) * Math.exp(-85 * t);
  const metal = ring(t, 760, 10, 0.18) + ring(t, 1180, 18, 0.07);
  const fizz = highPassWhite(i + 777, 0.075) * env(Math.max(0, t - 0.13), 0.73, 0.02, 0.42);
  return snap + metal + fizz;
}

function renderCat(t) {
  const purr = Math.sin(Math.PI * 2 * 31 * t) * 0.11 + Math.sin(Math.PI * 2 * 62 * t) * 0.045;
  const throat = Math.sin(Math.PI * 2 * (145 + 9 * Math.sin(Math.PI * 2 * 5.4 * t)) * t) * 0.025;
  return (purr + throat) * env(t, 1.8, 0.08, 1.35);
}

function renderStone(t, i) {
  const first = highPassWhite(i, 0.18) * Math.exp(-90 * t) + ring(t, 315, 21, 0.08);
  const secondT = Math.max(0, t - 0.23);
  const second = (highPassWhite(i + 803, 0.12) * Math.exp(-95 * secondT) + ring(secondT, 240, 16, 0.055)) * (t > 0.23 ? 1 : 0);
  return first + second;
}

function env(t, length, attack, releaseStart) {
  const a = Math.min(1, t / Math.max(0.001, attack));
  const r = t > releaseStart ? Math.max(0, 1 - (t - releaseStart) / Math.max(0.001, length - releaseStart)) : 1;
  return a * r;
}

function randomDrop(t, interval, offset, amp) {
  const x = (t + offset) % interval;
  if (x > 0.018) return 0;
  const seed = Math.floor((t + offset) / interval);
  const strength = 0.45 + seeded(seed, 17) * 0.55;
  const tone = 380 + seeded(seed, 29) * 520;
  return Math.sin(Math.PI * 2 * tone * x) * Math.exp(-110 * x) * amp * strength;
}

function shapedImpulse(t, interval, offset, amp, length, freq) {
  const x = (t + offset) % interval;
  if (x > length) return 0;
  return (Math.sin(Math.PI * 2 * freq * x) + highPassWhite(Math.floor(t * sampleRate), 0.35)) * Math.exp(-46 * x) * amp;
}

function bell(t, interval, offset, freq, amp) {
  const x = (t + offset) % interval;
  if (x > 1.1) return 0;
  return Math.sin(Math.PI * 2 * freq * x) * Math.exp(-5.4 * x) * amp;
}

function pulseWindow(t, interval, offset, length) {
  const x = (t + offset) % interval;
  if (x > length) return 0;
  return Math.sin(Math.PI * x / length);
}

function ring(t, freq, decay, amp) {
  return Math.sin(Math.PI * 2 * freq * t) * Math.exp(-decay * t) * amp;
}

function white(i) {
  return seeded(i, 1) * 2 - 1;
}

function highPassWhite(i, amp) {
  return (white(i) - white(i - 1)) * 0.5 * amp;
}

function smooth(i, step, amp) {
  const x = i / step;
  const a = Math.floor(x);
  const f = x - a;
  const eased = f * f * (3 - 2 * f);
  return lerp(white(a), white(a + 1), eased) * amp;
}

function pink(i, amp) {
  return (
    smooth(i + 13, 2, 0.38) +
    smooth(i + 29, 8, 0.26) +
    smooth(i + 41, 31, 0.2) +
    smooth(i + 67, 117, 0.16)
  ) * amp;
}

function seeded(i, salt) {
  const x = Math.sin((i + 1) * (12.9898 + salt * 0.137)) * 43758.5453;
  return x - Math.floor(x);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function removeDc(samples) {
  let sum = 0;
  for (const sample of samples) sum += sample;
  const avg = sum / samples.length;
  for (let i = 0; i < samples.length; i += 1) samples[i] -= avg;
}

function normalise(samples, targetPeak) {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (peak <= 0.00001) return;
  const gain = targetPeak / peak;
  for (let i = 0; i < samples.length; i += 1) samples[i] *= gain;
}

function makeLoopGentle(samples, fadeSamples) {
  const n = Math.min(fadeSamples, Math.floor(samples.length / 4));
  for (let i = 0; i < n; i += 1) {
    const a = i / n;
    const head = samples[i];
    const tail = samples[samples.length - n + i];
    const mixed = tail * (1 - a) + head * a;
    samples[i] = mixed;
    samples[samples.length - n + i] = mixed;
  }
}

function softLimit(samples) {
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = Math.tanh(samples[i] * 1.08) / Math.tanh(1.08);
    samples[i] = Math.max(-0.96, Math.min(0.96, samples[i]));
  }
}

function analyse(samples, type) {
  let peak = 0;
  let sumSquares = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample));
    sumSquares += sample * sample;
  }
  const rms = Math.sqrt(sumSquares / samples.length);
  const loopGap = Math.abs(samples[0] - samples[samples.length - 1]);
  const bytes = 44 + samples.length * 2;
  return {
    peak: Number(peak.toFixed(4)),
    rms: Number(rms.toFixed(4)),
    loopGap: type === "ambient" ? Number(loopGap.toFixed(4)) : null,
    bytes,
    bytesLabel: `${Math.round(bytes / 1024)}KB`
  };
}

function encodeWav(samples) {
  const bytesPerSample = 2;
  const buffer = Buffer.alloc(44 + samples.length * bytesPerSample);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + samples.length * bytesPerSample, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(samples.length * bytesPerSample, 40);
  for (let i = 0; i < samples.length; i += 1) {
    buffer.writeInt16LE(Math.round(samples[i] * 32767), 44 + i * bytesPerSample);
  }
  return buffer;
}
