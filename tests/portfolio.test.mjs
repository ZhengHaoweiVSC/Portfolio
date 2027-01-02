import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// Taken from ZhengHaoweiVSC.github.io/index.html before import. Only markup
// indentation is ignored, so punctuation, content and URLs are covered too.
const digest = s => createHash('sha256').update(s).digest('hex')
const projects = readFileSync('src/portfolio/projects.html','utf8')
const articles = projects.match(/<article>[\s\S]*?<\/article>/g)
const checksum = html => digest(html.trim().replace(/\s+/g,' '))
test('the profile matches the original portfolio',()=>{
  const { name, bio, github } = JSON.parse(readFileSync('src/portfolio/profile.json','utf8'))
  assert.equal(digest([name,bio,github].join('\n')), '94be7e796cfb50e62a2984fee65fa15b41b9b88b5c028ee74e7b2aa147b8ee5c')
})
test('experience is preserved verbatim',()=>{
  const html=readFileSync('src/portfolio/experience.html','utf8')
  assert.equal(checksum(html),'bbf29402b91fee0f99ae4c960969901eb1882cac1da7e1b8465604d89e5a25cb')
})

test('all four original project descriptions, links and coffee instructions are preserved verbatim',()=>{
  // The original copy blocks can move independently of their thumbnails.
  const original = [
    'd5d1ff4665dd1f453bdee1dc8985fce7718ce4863549659eaca615dbae2b94d2',
    '8cace52635a2250c30c0b362fc0c50dd425ebc1de0936cd3a062d2eb474b9dcd',
    '40215a79b54beaecf4296def4cc123036a3753125d8bb9104366183f2142f297',
    'b49f14cd1f4d0351102dd3f6541d030e3dfd4dada1418d4de2c0272c039bb6e5',
  ]
  const copies=articles.map(article=>checksum(article.slice(article.indexOf('<div class="project-copy">'),article.indexOf('</article>'))))
  assert.deepEqual(copies.filter(hash=>original.includes(hash)),original)
})

test('DurHack 11 precedes HackSheffield 10 and both Durham projects remain',()=>{
  const solver=articles.findIndex(article=>article.includes('DurHack 11'))
  assert.ok(solver>=0)
  assert.ok(articles[solver].includes('https://github.com/Yaphina/Durhack-2026'))
  assert.ok(articles[solver].includes('Accenture’s Top Creator Award'))
  assert.ok(articles[solver+1].includes('HackSheffield 10'))
  assert.ok(projects.includes('assets/flight.webp'))
  assert.ok(projects.includes('https://zhenghaoweivsc.github.io/'))
})

test('project thumbnails and local screenshot links resolve under the Pages base',()=>{
  for (const article of articles) {
    assert.match(article,/<img src="assets\/.+?" loading="lazy" width="\d+" height="\d+" alt="[^"]+"/)
    for (const [,path] of article.matchAll(/(?:src|href)="(assets\/[^"]+)"/g))
      assert.ok(readFileSync('public/'+path).length>0)
  }
})
