'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const PORT=Number(process.env.PORT||3000);
const ROOT=__dirname;
const startedAt=new Date().toISOString();
const {providerConfig}=require('./providers/config');
const {refreshLiveData,getLiveState,getCoverage}=require('./live/engine');
function send(res,status,payload,type='application/json; charset=utf-8'){
 res.writeHead(status,{'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff'});
 res.end(type.startsWith('application/json')?JSON.stringify(payload):payload);
}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,`http://${req.headers.host||'localhost'}`);
 if(req.method!=='GET')return send(res,405,{error:'method_not_allowed'});
 if(url.pathname==='/healthz')return send(res,200,{ok:true,service:'pulse-football',startedAt});
 if(url.pathname==='/api/status'){
  const state=getLiveState();
  return send(res,200,{service:'pulse-football',mode:'independent_provider_ingestion',lastCycleAt:state.lastCycleAt,cycleRunning:state.cycleRunning,
   providers:Object.fromEntries(Object.entries(providerConfig()).map(([id,c])=>[id,{role:c.role,configured:c.configured,enabled:Boolean(c.configured&&process.env[c.envPrefix+'_BASE_URL']&&process.env[c.envPrefix+'_LIVE_PATH']),...(state.providers[id]||{status:'not_configured',fixtures:0,lastAttemptAt:null})}])),
   dataPolicy:{missingValue:null,zeroOnlyWhenProviderReportsZero:true,requireSourceAndTimestamp:true}});
 }
 if(url.pathname==='/api/live'){
  const state=getLiveState();
  return send(res,200,{matches:state.matches,lastCycleAt:state.lastCycleAt,feedStatus:state.lastCycleAt?'refreshed':'waiting_for_provider_configuration'});
 }
 if(url.pathname==='/api/coverage')return send(res,200,{lastCycleAt:getLiveState().lastCycleAt,competitions:getCoverage()});
 if(url.pathname==='/live/client.js'){const js=fs.readFileSync(path.join(ROOT,'live','client.js'));res.writeHead(200,{'content-type':'application/javascript; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});return res.end(js);}
 if(url.pathname==='/api/refresh'&&url.searchParams.get('token')&&url.searchParams.get('token')===process.env.REFRESH_TOKEN){
  refreshLiveData().then(result=>send(res,200,result)).catch(error=>send(res,500,{error:'refresh_failed',message:error.message}));return;
 }
 if(url.pathname==='/'||url.pathname==='/index.html'){
  const html=fs.readFileSync(path.join(ROOT,'index.html'));res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});return res.end(html);
 }
 return send(res,404,{error:'not_found'});
});
server.listen(PORT,'0.0.0.0',()=>process.stdout.write(`Pulse listening on ${PORT}\\n`));
// Refresh every 30 seconds; provider calls execute concurrently and are failure-isolated.
refreshLiveData().catch(()=>{});
setInterval(()=>refreshLiveData().catch(()=>{}),30000).unref();
