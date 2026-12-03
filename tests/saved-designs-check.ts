import assert from 'node:assert/strict';
import {readDesigns,writeDesign,draftsKey,type SavedDesign} from '../domain/saved-designs';
import {customerCabin} from '../domain/customer-cabin';
import {designReducer,initialDesignHistory} from '../domain/design-history';
import {cabinSummary} from '../domain/cabin';
const values=new Map<string,string>(),storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v)}};
const custom=customerCabin('walnut-suite');custom.wallFinish='sage';
storage.setItem('vertra.website.design.v1',JSON.stringify({look:'walnut-suite',config:custom}));
const old=readDesigns(storage);assert.equal(old[0].config?.wallFinish,'sage');assert.equal(storage.getItem(draftsKey),null);
const first:SavedDesign={id:'first',name:'Family cabin',look:'ivory-atelier',config:null,updated:'2026-10-27'};
writeDesign(storage,first);assert.equal(readDesigns(storage).length,2);assert.equal(readDesigns(storage)[1].config?.wallFinish,'sage');
writeDesign(storage,{...first,config:customerCabin('ivory-atelier')});assert.equal(readDesigns(storage).length,2);
writeDesign(storage,{...first,id:'copy',name:'Separate copy'});assert.equal(readDesigns(storage).length,3);
assert.equal(readDesigns(storage).find(d=>d.id==='previous-design')?.config?.wallFinish,'sage');
const broken={getItem:()=>'{bad',setItem:()=>{throw Error('Should not overwrite unreadable data')}};assert.throws(()=>writeDesign(broken,first));
assert.throws(()=>writeDesign({getItem:()=>null,setItem:()=>{throw Error('Storage blocked')}},first));
assert.equal(designReducer(initialDesignHistory,{type:'restore',value:null}).present,null);
for(const id of ['ivory-atelier','walnut-suite','midnight-line']){const summary=cabinSummary(customerCabin(id));assert.ok(summary.some(([k])=>k==='Cabin controls'));assert.ok(summary.every(([,v])=>!String(v).includes('undefined')))}
console.log('PASS saved designs: legacy migration, separate copies, editing, corruption preservation, storage failure, reset and customer labels');
