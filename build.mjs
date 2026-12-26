import {build} from 'esbuild'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const script = (await build({entryPoints:['src/game.js'],bundle:true,format:'iife',write:false,target:'es2020',minify:true,legalComments:'none'})).outputFiles[0].text
const html = fs.readFileSync('src/page.html','utf8').replace('/*styles*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*game*/',()=>script.replaceAll('</script','<\\/script')).replace('<!--license-->',()=> '<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'-->')
const score=fs.readFileSync('docs/score.mp3')
if(!html.includes('__ARC_SCORE__'))throw Error('Missing score placeholder')
const site=html.replace('__ARC_SCORE__','./score.mp3')
const offline=html.replace('__ARC_SCORE__','data:audio/mpeg;base64,'+score.toString('base64'))
fs.writeFileSync('docs/index.html',site)
fs.writeFileSync('The Long Arc.html',offline)
console.log('Pages:',Buffer.byteLength(site),'bytes /',gzipSync(site).byteLength,'gzipped +',score.length,'bytes for music')
console.log('Standalone:',Buffer.byteLength(offline),'bytes')
