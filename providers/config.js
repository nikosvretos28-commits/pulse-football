'use strict';
const PROVIDERS=Object.freeze({
 sportscore:{envKey:null,envPrefix:null,priority:1,role:'primary',public:true},
 pitchapi:{envKey:'PITCH_API_KEY',envPrefix:'PITCH',priority:2,role:'primary'},
 goalapi:{envKey:'GOAL_API_KEY',envPrefix:'GOAL_API',priority:3,role:'primary'},
 soccerdata:{envKey:'SOCCER_DATA_API_KEY',envPrefix:'SOCCER_DATA',priority:4,role:'primary'},
 espn:{envKey:null,envPrefix:null,priority:90,role:'auxiliary'},
 sportapi:{envKey:'SPORTAPI_API_KEY',envPrefix:'SPORTAPI',priority:91,role:'auxiliary'}
});
function providerConfig(env=process.env){return Object.fromEntries(Object.entries(PROVIDERS).map(([id,meta])=>[id,{...meta,configured:Boolean(meta.public||(meta.envKey&&env[meta.envKey])),enabled:Boolean(meta.public||(meta.envKey&&env[meta.envKey]))}]));}
module.exports={PROVIDERS,providerConfig};
