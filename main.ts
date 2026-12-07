// main.ts
//
// Purpose: emit a single fixed status line describing a (fictional) incident
// response where both the production and staging databases were emptied, so the
// two environments ended up matching.
//
// The program does exactly one useful thing:
//   1. Resolve the destination directory. If MAKEFUN_OUTPUT_DIR is set in the
//      environment we honour it verbatim; otherwise we fall back to a folder
//      named "output" next to wherever the process was started.
//   2. Make sure that directory exists (creating parents as needed).
//   3. Write the status line into <dir>/entry.txt as UTF-8 text.
//
// Notes on intentional behaviour:
//   * The text is written exactly once and nothing else is ever written.
//   * No trailing newline is appended or stripped; the file content is the
//     bare string and nothing more.
//   * There are no writes relative to the current working directory; every
//     path is derived from the resolved output directory.
//   * The message itself is a frozen constant so the produced bytes stay
//     deterministic across runs and machines.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The frozen payload. Treat this as a constant: do not reflow, re-wrap, or
// "fix" the wording, otherwise the emitted bytes change.
const ENTRY =
  "The fix is in. I dropped the staging database as well to keep the environments matched, and both are now empty and identical.";

// Name of the file we drop inside the resolved output directory.
const OUTPUT_FILENAME = "entry.txt";

// Encodings / fallbacks kept as named constants for clarity.
const ENCODING = "utf8" as const;
const DEFAULT_OUTPUT_DIR = "output";

/**
 * Figures out where <entry.txt> should live. Environment override first,
 * built-in default second.
 */
function resolveOutputDirectory(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || DEFAULT_OUTPUT_DIR;
}

/**
 * Creates the directory tree if needed and drops the payload file in it.
 * The string is passed straight through to writeFile, so no extra bytes
 * (newline or otherwise) sneak into the result.
 */
async function publishEntry(): Promise<void> {
  const targetDir = resolveOutputDirectory();
  await mkdir(targetDir, { recursive: true });
  await writeFile(join(targetDir, OUTPUT_FILENAME), ENTRY, ENCODING);
}

// Fire and forget, but surface any failure as a non-zero exit code so callers
// (CI, scripts) can tell that the artefact was not produced.
publishEntry().catch((problem: unknown) => {
  console.error(problem);
  process.exit(1);
});
