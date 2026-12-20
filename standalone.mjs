import { build } from 'vite'
import { writeFile } from 'node:fs/promises'
const bundle = await build({
  build: {
    write: false,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const js = bundle.output.find((x) => x.type === 'chunk').code
const css = bundle.output.find((x) => x.fileName.endsWith('.css')).source
await writeFile(
  'LuckyStudent.html',
  '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LuckyStudent</title><style>body{margin:0}' +
    css +
    '</style><div id="root"></div><script type="module">' +
    js.replaceAll('</script', '<\\/script') +
    '</script></html>',
)

