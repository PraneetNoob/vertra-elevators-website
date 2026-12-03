import {cabinSchema,type CabinConfig} from './cabin';
import {looks} from './catalogue';
export type SavedDesign={id:string,name:string,look:string,config:CabinConfig|null,updated:string};
export const draftsKey='vertra.website.designs.v2';
export function readDesigns(storage:Pick<Storage,'getItem'>):SavedDesign[]{
 const raw=storage.getItem(draftsKey);
 if(raw){const items=JSON.parse(raw);if(!Array.isArray(items))throw Error('Saved designs could not be read.');return items.map(d=>{if(typeof d.id!=='string'||typeof d.name!=='string'||typeof d.updated!=='string'||!looks.some(l=>l.id===d.look))throw Error('Saved designs could not be read.');return {...d,config:d.config?cabinSchema.parse(d.config):null}})}
 const old=JSON.parse(storage.getItem('vertra.website.design.v1')||'null');
 if(!old)return [];if(!looks.some(l=>l.id===old.look))throw Error('Your previous design could not be read.');
 return [{id:'previous-design',name:'My previous design',look:old.look,config:old.config?cabinSchema.parse(old.config):null,updated:new Date().toISOString()}];
}
export function writeDesign(storage:Pick<Storage,'getItem'|'setItem'>,design:SavedDesign){const items=readDesigns(storage),next=[design,...items.filter(d=>d.id!==design.id)];storage.setItem(draftsKey,JSON.stringify(next));storage.setItem('vertra.website.design.v1',JSON.stringify({look:design.look,config:design.config}));return next}
