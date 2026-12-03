import {cabinSchema,defaultCabin,type CabinConfig} from './cabin';
export type DesignHistory={past:(CabinConfig|null)[];present:CabinConfig|null;future:(CabinConfig|null)[]};
export const initialDesignHistory:DesignHistory={past:[],present:null,future:[]};
export type DesignAction={type:'change';value:CabinConfig|null}|{type:'undo'|'redo'}|{type:'restore';value:CabinConfig|null};
export function designReducer(state:DesignHistory,action:DesignAction):DesignHistory{
  if(action.type==='restore')return{past:[],present:action.value?cabinSchema.parse(action.value):null,future:[]};
  if(action.type==='change'){
    const value=action.value?cabinSchema.parse(action.value):null;
    if(JSON.stringify(value)===JSON.stringify(state.present))return state;
    if(!value || !state.present)return{past:[],present:value,future:[]};
    return{past:[...state.past.slice(-39),state.present],present:value,future:[]};
  }
  if(action.type==='undo'&&state.past.length)return{past:state.past.slice(0,-1),present:state.past[state.past.length-1],future:[state.present,...state.future]};
  if(action.type==='redo'&&state.future.length)return{past:[...state.past,state.present],present:state.future[0],future:state.future.slice(1)};
  return state;
}
export function blankCabin():CabinConfig{return cabinSchema.parse({...defaultCabin,panelStyle:'vertical',wallFinish:'white',rearWallFinish:null,rearFeature:'none',floorFinish:'grey-stone',ceiling:'four-spots',copStyle:'slim',copFinish:'stainless',gateFinish:'stainless',landingFinish:'stainless',landingStyle:'none',hallStyle:'slim',hallFinish:'stainless',handrail:'none',lightingTemperature:'neutral'});}
