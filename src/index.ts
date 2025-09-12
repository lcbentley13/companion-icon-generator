import fs from "fs-extra";
import path from "path";
import sharp, { Sharp } from "sharp";
import { glob } from "glob";

const INPUT_DIR: string = path.resolve("input");
const OUTPUT_DIR: string = path.resolve("output");

// Font-Awesome
// const OUTPUT_WIDTH: number = 144;
// const OUTPUT_HEIGHT: number = 116;
// const ICON_MAX_WIDTH: number = 100;
// const ICON_MAX_HEIGHT: number = 56;

// const ICON_COLOR: string = 'black';
// const ICON_ALIGNMENT: string = 'top';
// const ICON_ALIGNMENT_PADDING: number = 10;
// const TRIM_ICON: boolean = false;

// Custom
const OUTPUT_WIDTH: number = 144;
const OUTPUT_HEIGHT: number = 116;
const ICON_MAX_WIDTH: number = 100;
const ICON_MAX_HEIGHT: number = 46;

const ICON_COLOR: string = 'white';
const ICON_ALIGNMENT: string = 'top';
const ICON_ALIGNMENT_PADDING: number = 10;
const TRIM_ICON: boolean = true;

async function processSVG(inPath: string, outPath: string) {
  let svg: string = await fs.readFile(inPath, "utf-8");

  // Change fill color
  svg = svg.replace(/fill="[^"]*"/g, `fill="${ICON_COLOR}"`);

  // Resize to fit within specified constraints
  let resized: Sharp = await sharp(Buffer.from(svg));

  if (TRIM_ICON) {
    resized = resized.trim();
  }
  
  resized = resized.resize(ICON_MAX_WIDTH, ICON_MAX_HEIGHT, { fit: "inside" });
  
  const { width, height } = await sharp(await resized.toBuffer()).metadata();
  const verticalSpace = OUTPUT_HEIGHT - height;
  const horizontalSpace = OUTPUT_WIDTH - width;
  const distributedVerticalSpace = Math.floor(verticalSpace / 2);
  const distributedHorizontalSpace = Math.floor(horizontalSpace / 2);

  const TOP_PADDING =
    ICON_ALIGNMENT === 'top' ? distributedVerticalSpace - ICON_ALIGNMENT_PADDING :
    ICON_ALIGNMENT === 'bottom' ? distributedVerticalSpace + ICON_ALIGNMENT_PADDING :
    distributedVerticalSpace;

  const BOTTOM_PADDING =
    ICON_ALIGNMENT === 'top' ? distributedVerticalSpace + ICON_ALIGNMENT_PADDING :
    ICON_ALIGNMENT === 'bottom' ? distributedVerticalSpace - ICON_ALIGNMENT_PADDING :
    distributedVerticalSpace;

  const LR_PADDING = distributedHorizontalSpace;

  // Add padding and save as PNG
  await resized.extend(
    {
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

  const svgs = await glob('**/*.svg', { cwd: INPUT_DIR, absolute: true });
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
