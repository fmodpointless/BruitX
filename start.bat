@echo off
setlocal
cd /d "%~dp0"

set "PORT=4173"
set "URL=http://127.0.0.1:%PORT%"

title BruitX guns.lol - Local Server (%URL%)
echo.
echo  =============================================
echo   BruitX // guns.lol Page Launcher
echo  =============================================
echo   URL: %URL%
echo   Druecke Strg+C oder schliesse dieses Fenster,
echo   um den Server wieder zu beenden.
echo  =============================================
echo.

python -c "import http.server" >nul 2>nul
if %errorlevel%==0 (
    start /b "" cmd /c ping -n 2 127.0.0.1 ^>nul ^& start "" %URL%
    python -m http.server %PORT% --bind 127.0.0.1
    goto :end
)

py -3 -c "import http.server" >nul 2>nul
if %errorlevel%==0 (
    start /b "" cmd /c ping -n 2 127.0.0.1 ^>nul ^& start "" %URL%
    py -3 -m http.server %PORT% --bind 127.0.0.1
    goto :end
)

node -v >nul 2>nul
if %errorlevel%==0 (
    start /b "" cmd /c ping -n 2 127.0.0.1 ^>nul ^& start "" %URL%
    node -e "const http=require('http'),fs=require('fs'),path=require('path');const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.m4a':'audio/mp4','.txt':'text/plain'};http.createServer((req,res)=>{const rel=decodeURIComponent((req.url||'/').split('?')[0]);const fp=path.join(process.cwd(),rel==='/'?'index.html':rel);if(!fp.startsWith(process.cwd()))return res.writeHead(403).end();fs.stat(fp,(err,st)=>{if(err)return res.writeHead(404).end('Not found');if(st.isDirectory()){fs.readdir(fp,(e,files)=>{if(e)return res.writeHead(500).end();res.writeHead(200,{'Content-Type':'text/html'});res.end(files.map(f=>'<a href=\"'+encodeURIComponent(f)+'\">'+f+'</a>').join('<br>'));});return;}const ext=path.extname(fp).toLowerCase();res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream','Content-Length':st.size,'Accept-Ranges':'bytes'});fs.createReadStream(fp).pipe(res);});}).listen(%PORT%,'127.0.0.1');"
    goto :end
)

echo [WARN] Weder Python noch Node.js gefunden. Oeffne index.html direkt...
start "" "%~dp0index.html"
pause

:end
endlocal
