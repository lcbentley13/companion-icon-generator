import fs from "fs-extra";
import path from "path";
import sharp from "sharp";

const INPUT_DIR: string = path.resolve("input");
const OUTPUT_DIR: string = path.resolve("output");
const OUTPUT_WIDTH: number = 144;
const OUTPUT_HEIGHT: number = 116;

const ICON_COLOR: string = 'white';
const ICON_SIZE: number = 56;
const ICON_ALIGNMENT: string = 'top';
const ICON_ALIGNMENT_PADDING: number = 20;

const TOP_PADDING =
  ICON_ALIGNMENT === 'top' ? ICON_ALIGNMENT_PADDING :
  ICON_ALIGNMENT === 'bottom' ? OUTPUT_HEIGHT - ICON_SIZE - ICON_ALIGNMENT_PADDING :
  Math.floor((OUTPUT_HEIGHT - ICON_SIZE) / 2);
const BOTTOM_PADDING =
  ICON_ALIGNMENT === 'bottom' ? ICON_ALIGNMENT_PADDING :
  ICON_ALIGNMENT === 'top' ? OUTPUT_HEIGHT - ICON_SIZE - ICON_ALIGNMENT_PADDING :
  Math.floor((OUTPUT_HEIGHT - ICON_SIZE) / 2);
const LR_PADDING = 
  Math.floor((OUTPUT_WIDTH - ICON_SIZE) / 2);

async function processSVG(inPath: string, outPath: string) {
  let svg: string = await fs.readFile(inPath, "utf-8");
  svg = svg.replace(/fill="[^"]*"/g, `fill="${ICON_COLOR}"`);

  await sharp(Buffer.from(svg))
    .resize(ICON_SIZE, ICON_SIZE, { fit: "inside", withoutEnlargement: true })
    .extend({
      top: TOP_PADDING,
      bottom: BOTTOM_PADDING,
      left: LR_PADDING,
      right: LR_PADDING,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(outPath);
}

async function main() {
  await fs.ensureDir(INPUT_DIR);
  await fs.emptyDir(OUTPUT_DIR);

  const svgs = (await fs.readdir(INPUT_DIR)).filter((f) => f.endsWith(".svg")).map((f) => path.join(INPUT_DIR, f));
  for (const svg of svgs) {
    const name = path.basename(svg, ".svg");
    const outPath = path.join(OUTPUT_DIR, `${name}.png`);
    await processSVG(svg, outPath);
    console.log(`✅ Icon processed: ${name}`);
  }

  console.log("\n🎉 All icons processed! ", OUTPUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
