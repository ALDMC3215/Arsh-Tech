import {build} from 'vite'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
const data=(path,type)=>'data:'+type+';base64,'+readFileSync('public/'+path,'base64')
const photos=Object.fromEntries(readdirSync('public/images/products').map(name=>['/images/products/'+name,data('images/products/'+name,'image/jpeg')]))
photos['/arsh-logo.png']=data('arsh-logo.png','image/png')
const result=await build({
  plugins:[{name:'offline',enforce:'pre',transform(code,id){
    if(!id.includes('/src/')||!id.match(/\.tsx?$/))return
    if(id.endsWith('/lib/routes.ts')) code=code.replace('export function routeHref(view: RouteView): string {', "export function routeHref(view: RouteView): string {return '#'+pathFor(view)} function pathFor(view: RouteView): string {")
    return code.replaceAll('readRoute(window.location)',"readRoute(new URL(window.location.hash.slice(1) || '/', 'https://offline.invalid'))")
      .replaceAll('window.location.pathname + window.location.search','window.location.hash')
      .replace(/src="(\/(?:images\/products\/[^"]+|arsh-logo.png))"/g,'src={window.offlineImages["$1"]}')
      .replace(/image: '(\/images\/products\/[^']+)'/g,"image: window.offlineImages['$1']")
      .replace(/src={(\x60\/images\/products\/[^\x60]+\x60)}/g,'src={window.offlineImages[$1]}')
  }}],
  build:{cssCodeSplit:false,write:false,modulePreload:false,rollupOptions:{input:'src/main.tsx',output:{format:'iife',inlineDynamicImports:true}}}
})
const js=result.output.find(x=>x.type==='chunk').code
new Script(js)
const css=result.output.find(x=>x.fileName.endsWith('.css')).source.replaceAll('/fonts/Vazirmatn-Variable.woff2',data('fonts/Vazirmatn-Variable.woff2','font/woff2'))
  .replace(/\/fonts\/yekan-bakh\/[\w-]+\.ttf/g,path=>data(path.slice(1),'font/ttf'))
if(!css.includes('market-aurora')||!js.includes('offline.invalid')||!js.includes('offlineImages'))throw Error('Missing resources')
const html=readFileSync('index.html','utf8').replace('/favicon.svg',data('favicon.svg','image/svg+xml')).replace('/favicon.ico',data('favicon.ico','image/x-icon')).replace('</head>',()=>'<style>'+css+'</style></head>').replace(/<script type="module".*?<\/script>/,()=>'<script>window.offlineImages='+JSON.stringify(photos)+';\n'+js.replaceAll('</script','<\\/script')+'</script>')
const reactBitsLicense=readFileSync('public/react-bits-license.txt','utf8')
writeFileSync('Arsh-Preview.html',html.replace('</head>',()=>`<!-- React Bits\n${reactBitsLicense}\n--></head>`))
console.log(html.length)

