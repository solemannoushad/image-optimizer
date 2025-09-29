// optimize.js
const sharp = require("sharp");
const fs = require("fs-extra");
const path = require("path");

const widths = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const formats = [
  { ext: "avif", options: { quality: 60 } },
  { ext: "webp", options: { quality: 80 } },
  { ext: "jpg", options: { quality: 85 } }
];

const inputDir = path.join(__dirname, "input");
const outputDir = path.join(__dirname, "output");
const manifestFile = path.join(__dirname, "manifest.json");

fs.ensureDirSync(outputDir);

async function optimizeImages() {
  const files = await fs.readdir(inputDir);
  const manifest = {};

  for (const file of files) {
    const inputPath = path.join(inputDir, file);
    const ext = path.extname(file);
    const baseName = path.basename(file, ext);

    manifest[baseName] = {};

    for (const { ext: formatExt, options } of formats) {
      const srcsetEntries = [];

      for (const w of widths) {
        const outputFile = `${baseName}-${w}w.${formatExt}`;
        const outputPath = path.join(outputDir, outputFile);

        await sharp(inputPath)
          .resize({ width: w })
          .toFormat(formatExt, options)
          .toFile(outputPath);

        srcsetEntries.push(`/images/${outputFile} ${w}w`);
      }

      manifest[baseName][formatExt] = srcsetEntries;
    }

    manifest[baseName]["default"] = `/images/${baseName}-1080w.jpg`;

    console.log(`✅ Optimized: ${file}`);
  }

  // Save manifest
  fs.writeJsonSync(manifestFile, manifest, { spaces: 2 });
  console.log(`📦 Manifest saved: ${manifestFile}`);
}

optimizeImages();
