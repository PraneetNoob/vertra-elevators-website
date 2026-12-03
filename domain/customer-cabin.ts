import { applyCabinPreset } from './cabin-presets';
import { defaultCabin, type CabinConfig } from './cabin';
export type DesignPreferences={ceiling?:string;entrance?:string;controls?:string;handrail?:string;stops?:number};
/** Appearance only: a shaft measurement must never become an assumed car size. */
export function customerCabin(id:string,p:DesignPreferences={}):CabinConfig{
  const c=applyCabinPreset(defaultCabin,id);
  if(p.ceiling==='Linear lighting')c.ceiling='linear';
  if(p.ceiling==='Halo lighting')c.ceiling='halo';
  if(p.ceiling==='Luminous ceiling')c.ceiling='luminous';
  if(p.entrance==='Solid finish'){c.gatePanel='solid';c.landingStyle='sliding';}
  if(p.entrance==='Vision panel'){c.gatePanel='glass';c.landingStyle='vision';}
  if(p.entrance==='Full glass'){c.gatePanel='glass';c.landingStyle='full-glass';}
  if(p.controls==='Slim steel'){c.copStyle='slim';c.copFinish='stainless';}
  if(p.controls==='Black glass')c.copStyle='black-glass';
  if(p.controls==='White glass')c.copStyle='white-glass';
  if(p.handrail==='Rear handrail')c.handrail='back';
  if(p.handrail==='Side handrail')c.handrail='left';
  if(p.stops)c.stops=Math.max(2,Math.min(12,p.stops));
  return c;
}
