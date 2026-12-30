import { cpSync } from 'node:fs'

// Exclude previously built JS, styles and fonts from new production builds.
cpSync('public','dist/client',{
  recursive:true,
  filter:file=>file!=='public/compiled'
})
