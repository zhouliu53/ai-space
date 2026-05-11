import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";

const files = [
  ["ambient-weiyang-rain.wav", "ambient"],
  ["ambient-boming-wind.wav", "ambient"],
  ["ambient-fangxian-store.wav", "ambient"],
  ["voice/weiyang-intro.wav", "voice"],
  ["voice/weiyang-leave.wav", "voice"],
  ["events/weiyang-page-real.mp3", "event-mp3"],
  ["events/weiyang-paper-moving-real.mp3", "event-mp3"],
  ["events/weiyang-chair-real.mp3", "event-mp3"],
  ["events/weiyang-glass-clink-real.mp3", "event-mp3"],
  ["events/weiyang-rain-glass-real.mp3", "event-mp3"],
  ["events/boming-rooftop-wind-real.mp3", "event-mp3"],
  ["events/boming-distant-tram-real.mp3", "event-mp3"],
  ["events/boming-lighter-real.mp3", "event-mp3"],
  ["events/boming-airplane-real.mp3", "event-mp3"],
  ["events/fangxian-cat-real.mp3", "event-mp3"],
  ["events/fangxian-auto-door-real.mp3", "event-mp3"],
  ["events/fangxian-doorbell-real.mp3", "event-mp3"],
  ["events/fangxian-passing-car-real.mp3", "event-mp3"],
  ["events/fangxian-empty-can-real.mp3", "event-mp3"],
  ["events/fangxian-plastic-rustle-real.mp3", "event-mp3"],
  ["events/fangxian-register-beep-real.mp3", "event-mp3"]
];

const results = [];

for (const [file, type] of files) {
  const path = resolve("public", "audio", file);
  const info = await stat(path);
  if (info.size < 8_000) {
    throw new Error(`${file} is unexpectedly small: ${info.size} bytes`);
  }
  const buffer = await readFile(path);
  if (type === "event-mp3") {
    const id3 = buffer.subarray(0, 3).toString("ascii");
    const frameSync = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
    if (id3 !== "ID3" && !frameSync) throw new Error(`${file} is not a valid MP3 file`);
    if (info.size > 1_400_000) throw new Error(`${file} mp3 event is too large: ${info.size} bytes`);
    results.push({ file, type, bytes: info.size, peak: null, rms: null, loopGap: null });
    continue;
  }

  const riff = buffer.subarray(0, 4).toString("ascii");
  const wave = buffer.subarray(8, 12).toString("ascii");
  if (riff !== "RIFF" || wave !== "WAVE") {
    throw new Error(`${file} is not a valid WAV file`);
  }

  const samples = decodePcm16(buffer);
  const metrics = analyse(samples);
  if (type === "ambient") {
    if (info.size > 1_700_000) throw new Error(`${file} is too large for MVP H5: ${info.size} bytes`);
    if (metrics.loopGap > 0.08) throw new Error(`${file} loop seam is too obvious: ${metrics.loopGap}`);
    if (metrics.rms > 0.13) throw new Error(`${file} ambient is too loud: ${metrics.rms}`);
  }
  if (type === "voice") {
    if (info.size > 180_000) throw new Error(`${file} voice line is too large: ${info.size} bytes`);
    if (metrics.peak > 0.42) throw new Error(`${file} voice line peak is too loud: ${metrics.peak}`);
    if (metrics.rms > 0.09) throw new Error(`${file} voice line rms is too loud: ${metrics.rms}`);
  }
  results.push({ file, type, bytes: info.size, ...metrics });
}

console.log(JSON.stringify({ ok: true, files: results }, null, 2));

function decodePcm16(buffer) {
  const dataOffset = 44;
  const samples = new Float32Array((buffer.length - dataOffset) / 2);
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = buffer.readInt16LE(dataOffset + i * 2) / 32768;
  }
  return samples;
}

function analyse(samples) {
  let peak = 0;
  let sumSquares = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample));
    sumSquares += sample * sample;
  }
  const rms = Math.sqrt(sumSquares / samples.length);
  const loopGap = Math.abs(samples[0] - samples[samples.length - 1]);
  return {
    peak: Number(peak.toFixed(4)),
    rms: Number(rms.toFixed(4)),
    loopGap: Number(loopGap.toFixed(4))
  };
}
