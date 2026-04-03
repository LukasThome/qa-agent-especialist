/**
 * Patch pós-instalação: cria os stubs dos arquivos WASM MongoDB
 * que o Prisma 7 referencia mas não publica no @prisma/client.
 *
 * O Prisma 7 incluiu referências ao query compiler WASM para MongoDB no código
 * gerado, mas os arquivos não existem no pacote publicado. Este script cria
 * stubs vazios para que o Next.js (Turbopack/Webpack) possa compilar.
 *
 * Os stubs nunca são executados em runtime — o MongoDB usa o driver nativo Node.js.
 */

import { writeFileSync, existsSync, mkdirSync } from "fs"
import { resolve } from "path"

const runtimeDir = resolve(
  "node_modules/@prisma/client/runtime"
)

if (!existsSync(runtimeDir)) {
  console.log("[patch-prisma-mongodb] @prisma/client not found — skipping.")
  process.exit(0)
}

const stubs = {
  "query_compiler_fast_bg.mongodb.mjs": `// Stub — MongoDB WASM query compiler not published in @prisma/client 7.x\nexport default null\n`,
  "query_compiler_fast_bg.mongodb.js": `"use strict";\nmodule.exports = null;\n`,
  "query_compiler_fast_bg.mongodb.wasm-base64.mjs": `// Stub — MongoDB WASM base64 not published in @prisma/client 7.x\nexport const wasm = null\nexport default null\n`,
  "query_compiler_fast_bg.mongodb.wasm-base64.js": `"use strict";\nexports.wasm = null;\nmodule.exports = { wasm: null };\n`,
}

for (const [filename, content] of Object.entries(stubs)) {
  const filePath = resolve(runtimeDir, filename)
  if (!existsSync(filePath)) {
    writeFileSync(filePath, content, "utf8")
    console.log(`[patch-prisma-mongodb] Created stub: ${filename}`)
  }
}

console.log("[patch-prisma-mongodb] Done.")
