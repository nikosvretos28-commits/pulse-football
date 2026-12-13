'use strict';
const {createHttpAdapter}=require('./http-adapter');
const adapters = {
  sportscore:createHttpAdapter({id:'sportscore',envPrefix:'SPORTSCORE',apiKeyEnv:'SPORTSCORE_API_KEY'}),
  pitchapi:createHttpAdapter({id:'pitchapi',envPrefix:'PITCH',apiKeyEnv:'PITCH_API_KEY'}),
  goalapi:createHttpAdapter({id:'goalapi',envPrefix:'GOAL_API',apiKeyEnv:'GOAL_API_KEY'}),
  soccerdata:createHttpAdapter({id:'soccerdata',envPrefix:'SOCCER_DATA',apiKeyEnv:'SOCCER_DATA_API_KEY'})
};
module.exports={adapters};
