// Development uses exactly the same HTTP handlers as Vercel; never the retired SQLite API.
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import {createServer} from 'vite';
import status from '../api/status';
import chat from '../api/chat';
const mode=process.argv.includes('--preview')?'preview':'development';
process.env.VERCEL_ENV=mode;
const app=express();
app.disable('x-powered-by');
// No express JSON parser here: the webhook verifies original request bytes.
app.all('/api/chat',(req,res)=>void Promise.resolve(chat(req as any,res as any)).catch(()=>res.status(500).end()));
app.all('/api/*',(req,res)=>void status(req,res).catch(()=>res.status(500).end()));
app.get('/sitemap.xml',(req,res)=>void status(req,res).catch(()=>res.status(500).end()));
if(mode==='development'){
 const vite=await createServer({server:{middlewareMode:true},appType:'spa'});app.use(vite.middlewares);
}else{
 app.use(express.static(path.resolve('dist')));
 app.get('*',(_req,res)=>res.sendFile(path.resolve('dist/index.html')));
}
app.listen(Number(process.env.PORT)||3000,'127.0.0.1',()=>console.log('SpoteraDeals local server listening on localhost'));
