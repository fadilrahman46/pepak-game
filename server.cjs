const fs=require('fs'),http=require('http'),path=require('path')
const root=process.argv[2]||__dirname
const server=http.createServer((req,res)=>{
let f=req.url.split('?')[0].slice(1)||'index.html'
if(!['127.0.0.1:47931','localhost:47931'].includes(req.headers.host)||! /^(index\.html|style\.css|(client|mentor|logic)\.js|vendor\/three\.module\.min\.js|assets\/(wasm\/)?[a-zA-Z0-9_.-]+\.(js|wasm|task|woff2))$/.test(f)){res.writeHead(404);return res.end()}
let mime={js:'text/javascript',wasm:'application/wasm',woff2:'font/woff2',task:'application/octet-stream',html:'text/html; charset=utf-8',css:'text/css'}
fs.readFile(path.join(root,f),(e,d)=>{res.writeHead(e?404:200,{'Content-Type':mime[f.split('.').pop()],'Cache-Control':'no-store','Permissions-Policy':'camera=(self), microphone=(self)','Cross-Origin-Resource-Policy':'same-origin'});res.end(d)})
})
server.listen(47931,'127.0.0.1',()=>console.log('PEPAK http://127.0.0.1:47931/'))
