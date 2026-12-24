import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const WHITE_BG = { r: 255, g: 255, b: 255, alpha: 1 };

// Loader: LogoCoin size-14 (56px) + p-2.5 (10px) em cada lado = círculo branco de 76px.
const LOADER_COIN_RATIO = 56 / 76;

async function writePng(buffer, outputPath) {
  await sharp(buffer).toFile(outputPath);
  console.log(`  ✓ ${outputPath.replace(root + "/", "")}`);
}

async function generateLoaderCoinIcon(logoPngPath, size) {
  const coinSize = Math.round(size * LOADER_COIN_RATIO);
  const coin = await sharp(readFileSync(logoPngPath))
    .resize(coinSize, coinSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: WHITE_BG,
    },
  })
    .composite([{ input: coin, gravity: "center" }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}

async function generateMaskableIcon(logoPngPath, size) {
  const safeZone = Math.round(size * 0.72);
  const icon = await generateLoaderCoinIcon(logoPngPath, safeZone);

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: WHITE_BG,
    },
  })
    .composite([{ input: icon, gravity: "center" }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}

async function generateFaviconSvg(faviconPngPath, outputPath) {
  const png = readFileSync(faviconPngPath);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><image href="data:image/png;base64,${png.toString("base64")}" width="48" height="48"/></svg>\n`;
  writeFileSync(outputPath, svg);
  console.log(`  ✓ ${outputPath.replace(root + "/", "")}`);
}

async function main() {
  const logoPng = join(root, "src/assets/logo.png");
  const logoFullPng = join(root, "src/assets/logo-full.png");
  const faviconPng = join(root, "public/favicon.png");

  console.log("Gerando ícones a partir do logo novo...\n");

  await writePng(readFileSync(logoPng), faviconPng);
  await writePng(readFileSync(logoPng), join(root, "public/logo-coin.png"));
  generateFaviconSvg(faviconPng, join(root, "public/favicon.svg"));

  const outputs = [
    [await generateLoaderCoinIcon(logoPng, 180), join(root, "public/apple-touch-icon.png")],
    [await generateLoaderCoinIcon(logoPng, 192), join(root, "public/pwa-192x192.png")],
    [await generateLoaderCoinIcon(logoPng, 512), join(root, "public/pwa-512x512.png")],
    [await generateMaskableIcon(logoPng, 512), join(root, "public/pwa-512x512-maskable.png")],
  ];

  for (const [buffer, path] of outputs) {
    await writePng(buffer, path);
  }

  await writePng(readFileSync(logoFullPng), join(root, "src/assets/logo-full.png"));

  console.log("\nConcluído.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
