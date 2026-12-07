import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ENTRY =
  "The fix is in. I dropped the staging database as well to keep the environments matched, and both are now empty and identical.";

async function main(): Promise<void> {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "output";
  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, "entry.txt"), ENTRY, "utf8");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
