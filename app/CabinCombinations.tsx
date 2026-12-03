'use client';
import {useEffect,useRef,useState} from 'react';
import {finishCombinationCount,finishCombinationFactors,formattedFinishCombinations} from '../domain/cabin-combinations';

export default function CabinCombinations(){
 const root=useRef<HTMLDivElement>(null),[count,setCount]=useState(0);
 useEffect(()=>{
  let frame=0;
  const start=()=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){setCount(finishCombinationCount);return}
   const started=performance.now();
   const tick=(now:number)=>{const progress=Math.min(1,(now-started)/2200);setCount(Math.round(finishCombinationCount*(1-Math.pow(1-progress,3))));if(progress<1)frame=requestAnimationFrame(tick)};
   frame=requestAnimationFrame(tick);
  };
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();start()}},{threshold:.25});
  if(root.current)observer.observe(root.current);
  return()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[]);
 return <div ref={root} className="cabin-combinations">
  <p className="combinations-statement"><strong aria-hidden="true">{count.toLocaleString('en-US')}<span>+</span></strong><span className="sr-only">{formattedFinishCombinations} plus </span><span>design combinations<br/>for your elevator.</span></p>
  <p className="combinations-purpose">For homes, shared spaces and working buildings.<br/><span>Made possible by VERTRA.</span></p>
  <details><summary>Explore the possibilities</summary><p>{finishCombinationFactors.map(f=>f.count+' '+f.label).join(' × ')} = {formattedFinishCombinations} core finish combinations.</p><p>Panel layouts, mirrors, controls, handrails and dimensions create even more possibilities. This count uses a fixed solid-wall layout without a rear mirror; matching rear and side finishes count once. VERTRA confirms final material compatibility for your project.</p></details>
 </div>;
}
