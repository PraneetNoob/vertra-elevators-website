'use client';
import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {applyCabinPreset} from '../domain/cabin-presets';
import {defaultCabin} from '../domain/cabin';
const Viewer=lazy(()=>import('./cabin/CabViewer'));
export default function LiveCabin({id}:{id:string}){const host=useRef<HTMLDivElement>(null),[active,setActive]=useState(false),[open,setOpen]=useState(true);useEffect(()=>{const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setActive(true);observer.disconnect()}},{rootMargin:'120px'});if(host.current)observer.observe(host.current);return()=>observer.disconnect()},[]);return <div className="live-home-model" ref={host}>{active?<Suspense fallback={<p role="status">Preparing the cabin model…</p>}><Viewer configuration={applyCabinPreset(defaultCabin,id)} gateOpen={open} landingOpen={open} turntable={false} view="front" reducedMotion backgroundColor="#0a0a0a" presentationMode/></Suspense>:<p>Interactive cabin preview</p>}<button className="model-door-action" onClick={()=>setOpen(!open)}>{open?'Close sliding doors':'Open sliding doors'}</button></div>}
