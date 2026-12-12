import { cpSync, mkdirSync } from "node:fs";
mkdirSync("public/runtime", { recursive: true });
for (const file of ["micropython.mjs", "micropython.wasm"])
  cpSync(
    "node_modules/@micropython/micropython-webassembly-pyscript/" + file,
    "public/runtime/" + file,
  );
cpSync("node_modules/monaco-editor/min/vs", "public/monaco", {
  recursive: true,
});
