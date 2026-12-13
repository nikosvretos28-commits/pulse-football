'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {adapters}=require('../providers/adapters');

function response(payload){return{ok:true,status:200,headers:{get:()=>null},json:async()=>payload};}
test('all provider adapters call their own live endpoints and auth schemes',async()=>{
 const originalFetch=global.fetch,originalEnv={...process.env},calls=[];
 process.env.PITCH_API_KEY='test-pitch-key';
 process.env.GOAL_API_KEY='test-goal-key';
 process.env.SOCCER_DATA_API_KEY='test-soccer-key';
 global.fetch=async(url,options={})=>{
  calls.push({url:String(url),headers:options.headers||{}});
  const u=String(url);
  if(u.includes('/api/widget/matches/'))return response({matches:[{id:'ss-fixture',status:'live',home:{name:'Home'},away:{name:'Away'},league:{name:'Test League'}}]});
  if(u.includes('/api/widget/match/'))return response({match:{statistics:[{type:'Shots on target',home:0,away:2}]}});
  if(u.includes('/v1/date/'))return response({data:[{id:'pitch-fixture',status:'started',home:{name:'Home'},away:{name:'Away'},competition:{id:'c1',name:'Test League'}}]});
  if(u.includes('/v1/matches/pitch-fixture/live'))return response({data:{stats:{shots_on_target:{home:3,away:1}},clock:{elapsed_minutes:32},score_home:0,score_away:0}});
  if(u.endsWith('/fixtures/live'))return response({data:[{id:'goal-fixture',matchStatus:'LIVE',homeTeamName:'Home',awayTeamName:'Away',leagueName:'Test League'}]});
  if(u.includes('/fixtures/goal-fixture/statistics'))return response({data:{match:{fullTime:[{type:'Shots on target',home:2,away:0}]}}});
  if(u.includes('/matches?status=live'))return response({data:[{id:'soccer-fixture',status:'live',home_team:{name:'Home'},away_team:{name:'Away'},competition:{id:'c2',name:'Test League'}}]});
  if(u.includes('/matches/soccer-fixture/live-stats'))return response({data:{stats:{shots_on_target:{all:{home:0,away:1}}}}});
  throw new Error('unexpected_url');
 };
 try{
  const [ss,pa,ga,sd]=await Promise.all([adapters.sportscore(),adapters.pitchapi(),adapters.goalapi(),adapters.soccerdata()]);
  assert.equal(ss.records[0].observations.shotsOnTarget.home.value,0);
  assert.equal(pa.records[0].observations.shotsOnTarget.home.value,3);
  assert.equal(ga.records[0].observations.shotsOnTarget.away.value,0);
  assert.equal(sd.records[0].observations.shotsOnTarget.home.value,0);
  assert.ok(calls.some(c=>c.url.includes('/api/widget/matches/')));
  assert.ok(calls.some(c=>c.url.includes('/v1/date/')&&c.headers['X-API-KEY']==='test-pitch-key'));
  assert.ok(calls.some(c=>c.url.endsWith('/fixtures/live')&&c.headers.authorization==='Bearer test-goal-key'));
  assert.ok(calls.some(c=>c.url.includes('/matches?status=live')&&c.headers['X-Api-Key']==='test-soccer-key'));
 }finally{
  global.fetch=originalFetch;
  for(const key of Object.keys(process.env))if(!(key in originalEnv))delete process.env[key];
  for(const[key,value]of Object.entries(originalEnv))process.env[key]=value;
 }
});
