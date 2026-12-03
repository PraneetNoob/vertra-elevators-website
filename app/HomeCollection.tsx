'use client';
import {useState} from 'react';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import CabinCombinations from './CabinCombinations';
import LiveCabin from './LiveCabin';
import {cabinPresets} from '../domain/cabin-presets';
import {choiceName,wallFinishes,floors,metals} from '../domain/cabin';

export default function HomeCollection(){
 const [index,setIndex]=useState(0);
 const item=cabinPresets[index],c=item.choices;
 const move=(amount:number)=>setIndex(current=>(current+amount+cabinPresets.length)%cabinPresets.length);
 return <section className="catalogue-feature" aria-labelledby="cabin-title">
  <div className="catalogue-feature-heading">
   <h2 id="cabin-title">Cabins and<br/>finishes.</h2>
   <p>Find a cabin that feels like your space. Browse the designs one at a time, then make your favourite your own.</p>
   <a className="quiet-link" href="/collections">Explore all cabins</a>
  </div>
  <div className="catalogue-preview"><LiveCabin id={item.id}/><span>Design visualization · automatic sliding doors</span></div>
  <div className="catalogue-selection">
   <div className="catalogue-select-row"><span className="catalogue-position" aria-label={'Cabin '+(index+1)+' of '+cabinPresets.length}>{String(index+1).padStart(2,'0')} / {cabinPresets.length}</span><div className="catalogue-nav"><button type="button" onClick={()=>move(-1)} aria-label="Previous cabin"><ArrowLeft size={20}/></button><button type="button" onClick={()=>move(1)} aria-label="Next cabin"><ArrowRight size={20}/></button></div></div>
   <div className="catalogue-description" aria-live="polite"><h3>{item.name}</h3><p>{item.description}</p><dl><div><dt>Walls</dt><dd>{c.panelStyle==='panoramic'?'Rear glazing':choiceName(wallFinishes,c.wallFinish)}</dd></div><div><dt>Metal details</dt><dd>{choiceName(metals,c.copFinish)}</dd></div><div><dt>Floor</dt><dd>{choiceName(floors,c.floorFinish)}</dd></div></dl></div>
   <a className="gold-button" href={'/collections?look='+item.id}>Customize this cabin</a>
   <a className="quiet-link" href={'/collections/'+item.id}>View design details</a>
   <p className="fine-print">A design starting point. Confirm physical samples, dimensions and suitability with VERTRA.</p>
  </div>
  <div className="landing-combinations"><CabinCombinations/></div>
 </section>;
}
