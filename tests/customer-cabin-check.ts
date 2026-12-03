import assert from 'node:assert/strict';
import {customerCabin} from '../domain/customer-cabin';
import {looks} from '../domain/catalogue';
import {defaultCabin,parseCabin} from '../domain/cabin';
import {designReducer,initialDesignHistory,blankCabin} from '../domain/design-history';
import {frontSway,FRONT_SWAY_SECONDS,FRONT_SWAY_RADIANS} from '../domain/cabin-motion';
import {enquirySchema} from '../domain/validation';
for(const look of looks){
  const cabin=customerCabin(look.id);
  assert.doesNotThrow(()=>parseCabin(cabin),look.name+' has a valid model');
  assert.equal(cabin.width,defaultCabin.width,'no invented car width from a shaft');
  assert.equal(cabin.depth,defaultCabin.depth,'no invented car depth from a shaft');
}
const c=customerCabin('walnut-suite',{ceiling:'Halo lighting',controls:'White glass',handrail:'Side handrail',entrance:'Full glass',stops:4});
assert.equal(c.ceiling,'halo');assert.equal(c.copStyle,'white-glass');assert.equal(c.handrail,'left');assert.equal(c.landingStyle,'full-glass');assert.equal(c.stops,4);assert.doesNotThrow(()=>parseCabin(c));
assert.equal(customerCabin('ivory-atelier',{ceiling:'Match this design'}).ceiling,'halo');
console.log(`All ${looks.length} cabin models validate; live finish/ceiling/control/entrance/handrail choices map correctly without inventing cabin dimensions.`);
assert.equal(FRONT_SWAY_SECONDS,24);
assert.ok(Math.abs(frontSway(0))<1e-10);assert.ok(Math.abs(frontSway(24))<1e-10);
assert.equal(frontSway(6),FRONT_SWAY_RADIANS);assert.equal(frontSway(18),-FRONT_SWAY_RADIANS);
for(let t=0;t<120;t+=.05){const a=frontSway(t);assert.ok(Math.abs(a)<=.20+1e-10);assert.ok(Math.cos(a)>.97,'camera stays in the front hemisphere');assert.ok(Math.abs(frontSway(t+.05)-a)<.003,'motion remains slow');}
let history=designReducer(initialDesignHistory,{type:'change',value:blankCabin()});assert.equal(history.past.length,0);
const edited={...history.present!,wallFinish:'walnut' as const,handrail:'right' as const,width:1500};history=designReducer(history,{type:'change',value:edited});history=designReducer(history,{type:'undo'});assert.equal(history.present!.wallFinish,'white');history=designReducer(history,{type:'redo'});assert.equal(history.present!.handrail,'right');assert.equal(history.present!.width,1500);
const fixture={requestId:'d8318fc7-cdab-4ed2-bec9-9c2e72c6112b',name:'Synthetic builder test',phone:'0000000000',email:'',address:'Synthetic test property',city:'Test city',stops:3,stage:'Planning',look:'ivory-atelier',ceiling:'Match this design',entrance:'Match this design',controls:'Match this design',handrail:'Match this design',drive:'Let Vertra recommend',priorities:[],notes:'',shaft:{width:null,depth:null,confirmed:false,basis:'Needs Vertra measurement',source:'Not known',page:null,evidence:''},consent:true,website:'',customCabin:edited};
const parsed=enquirySchema.parse(fixture);assert.deepEqual(parsed.customCabin,edited,'server retains the full custom configuration');
assert.equal(enquirySchema.safeParse({...fixture,customCabin:{...edited,width:100}}).success,false);
assert.equal(enquirySchema.safeParse({...fixture,customCabin:{...edited,wallFinish:'unknown-material'}}).success,false);
console.log('Front-only 24-second sway, undo/redo and validated custom-design submission checks passed.');
