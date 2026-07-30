import { readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "tsup";

// The components use hooks + event handlers, so consumers (Next) must treat the
// built module as a client boundary. esbuild strips a source-level "use client"
// directive, so prepend it to the bundles after the build instead.
const OUTPUTS = ["dist/index.mjs", "dist/index.js"];

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  external: ["react", "react-dom"],
  async onSuccess() {
    for (const file of OUTPUTS) {
      const code = await readFile(file, "utf8");
      if (!code.startsWith('"use client"')) {
        await writeFile(file, `"use client";\n${code}`);
      }
    }
  },
});
