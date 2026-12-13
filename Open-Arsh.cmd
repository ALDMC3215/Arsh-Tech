@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
echo Keep this window open while using Arsh Tech.
node --input-type=module -e "import {createServer} from 'vite'; const server=await createServer({server:{host:'localhost',port:5180,strictPort:false,open:!process.argv.includes('--check')}}); await server.listen(); server.printUrls(); if(process.argv.includes('--check')){try{for(const path of ['/','/src/main.tsx','/src/styles/market.css']){const r=await fetch(new URL(path,server.resolvedUrls.local[0])); console.log(path,r.status); if(!r.ok)process.exitCode=1; await r.text()}}finally{await server.close()}}" -- %*
if not errorlevel 1 exit /b 0
:failed
echo Failed to start Arsh Tech. Check the error above.
pause
exit /b 1
