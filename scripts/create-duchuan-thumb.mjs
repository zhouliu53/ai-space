import sharp from "sharp";

await sharp("src/assets/scene-duchuan-window-view.png")
  .resize({ width: 280, height: 280, fit: "cover", position: "center" })
  .webp({ quality: 72, effort: 5 })
  .toFile("src/assets/scene-duchuan-window-thumb.webp");

await sharp("src/assets/scene-duchuan-city-strip-long.webp")
  .resize({ width: 6672 })
  .webp({ quality: 64, effort: 5 })
  .toFile("src/assets/scene-duchuan-city-strip-mobile.webp");

console.log("Created Duchuan performance assets");
