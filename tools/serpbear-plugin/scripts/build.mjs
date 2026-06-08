import * as esbuild from '/usr/local/lib/node_modules/paperclipai/node_modules/esbuild/lib/main.js';
import { createPluginBundlerPresets } from '/usr/local/lib/node_modules/paperclipai/node_modules/@paperclipai/plugin-sdk/dist/bundlers.js';

const presets = createPluginBundlerPresets({ pluginRoot: new URL('..', import.meta.url) });
const { manifest, worker } = presets.esbuild;

await esbuild.build({ ...manifest, absWorkingDir: "/paperclip/serpbear-plugin" });
console.log("manifest built");

await esbuild.build({ ...worker, absWorkingDir: "/paperclip/serpbear-plugin" });
console.log("worker built");

// UI: minifyWhitespace must be false — Paperclip's import rewriter looks for
// ' from "react"' with a space; esbuild minifyWhitespace removes that space.
/*
await esbuild.build({
  entryPoints: ["src/ui/index.tsx"],
  outfile: "dist/ui/index.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2020",
  jsx: "automatic",
  sourcemap: true,
  minifyIdentifiers: true,
  minifySyntax: true,
  minifyWhitespace: false,
  external: ["react", "react-dom", "react/jsx-runtime", "@paperclipai/plugin-sdk/ui"],
  absWorkingDir: "/paperclip/serpbear-plugin",
});
console.log("ui built -> dist/ui/index.js");
*/
console.log("Build complete!");
