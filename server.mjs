import http from 'node:http'
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const key=process.env.ADMIN_KEY||randomBytes(32).toString('hex')
const dataFile=process.env.DATA_FILE||'published.json'
let data=JSON.parse(readFileSync(existsSync(dataFile)?dataFile:'initial.json'))
const files={'/':'index.html','/admin':'admin.html','/scene.js':'scene.js','/style.css':'style.css'}
for(const f of ['three.module.js','three.core.js']) files['/'+f]='node_modules/three/build/'+f
http.createServer(async(req,res)=>{
 const path=req.url === '/api/content' ? '/content' : req.url
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('X-Content-Type-Options','nosniff')
 const fail=n=>{res.statusCode=n;res.end()}
 try{
 if(path==='/portrait.png'){
 res.setHeader('Content-Type','image/png')
 return res.end(readFileSync('portrait.png'))
 }
 if(path==='/content'){
 res.setHeader('Content-Type','application/json')
 if(req.method==='PUT'){
 if(req.headers.authorization!=='Bearer '+key)return fail(403)
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>200000)return fail(413)}
 const next=JSON.parse(body)
 for(const [k,v] of Object.entries(data)){
 const x=next[k]
 if(typeof v==='string'?typeof x!=='string':!Array.isArray(x)||x.some(row=>!Array.isArray(row)||row.length!==3||row.some(y=>typeof y!=='string')))return fail(400)
 }
 const tempFile=dataFile+'.tmp'
 writeFileSync(tempFile,body)
 renameSync(tempFile,dataFile)
 data=next
 }
 return res.end(JSON.stringify(data))
 }
 if(!Object.hasOwn(files,path))return fail(404)
 res.setHeader('Content-Type',(path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8')
 res.end(readFileSync(files[path]))
 }catch{fail(400)}
}).listen(Number(process.env.PORT||4177),process.env.HOST||'127.0.0.1',()=>console.log('Portfolio listening on '+(process.env.PORT||4177)+'\nEditor /admin\nPrivate publishing key: '+key))
