import { cpSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'

// GitHub Pages serves main from the repo root. Reuse the same asset directory
// as Vite, so we only commit one copy of the original photos and 4K maps.
const html = readFileSync('dist/client/index.html', 'utf8')
if (existsSync('public/compiled')) {
  renameSync('public/compiled','dist/previous-'+Date.now())
}
cpSync('dist/client/compiled','public/compiled',{recursive:true})
writeFileSync('index.html',html.replace('<head>', '<head>\n    <base href="./public/">'))
