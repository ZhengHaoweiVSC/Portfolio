import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// Taken from ZhengHaoweiVSC.github.io/index.html before import. Only markup
// indentation is ignored, so punctuation, content and URLs are covered too.
const digest = s => createHash('sha256').update(s).digest('hex')
const original = {
  experience: 'bbf29402b91fee0f99ae4c960969901eb1882cac1da7e1b8465604d89e5a25cb',
  projects: 'c55e6735b2e22769c48acd8d394655f2d5bdd84247ec112c946374c3e316d211'
}
test('the profile matches the original portfolio',()=>{
  const { name, bio, github } = JSON.parse(readFileSync('src/portfolio/profile.json','utf8'))
  assert.equal(digest([name,bio,github].join('\n')), '94be7e796cfb50e62a2984fee65fa15b41b9b88b5c028ee74e7b2aa147b8ee5c')
})
for (const [section,expected] of Object.entries(original)) {
  test(section+' is preserved verbatim',()=>{
    const html=readFileSync('src/portfolio/'+section+'.html','utf8')
    assert.equal(digest(html.trim().replace(/\s+/g,' ')),expected)
  })
}
