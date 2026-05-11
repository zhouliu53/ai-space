import sharp from 'sharp';
import { readdir } from 'fs/promises';
import { join } from 'path';

const assetsDir = join('src', 'assets');

async function convertToWebP() {
  const files = await readdir(assetsDir);
  const pngFiles = files.filter(f => f.endsWith('.png'));
  
  for (const pngFile of pngFiles) {
    const pngPath = join(assetsDir, pngFile);
    const webpFile = pngFile.replace('.png', '.webp');
    const webpPath = join(assetsDir, webpFile);
    
    try {
      await sharp(pngPath)
        .webp({ quality: 80 })
        .toFile(webpPath);
      console.log(`Converted: ${pngFile} -> ${webpFile}`);
    } catch (err) {
      console.error(`Failed to convert ${pngFile}:`, err);
    }
  }
}

convertToWebP().catch(console.error);
