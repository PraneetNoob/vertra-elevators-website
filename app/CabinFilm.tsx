'use client';
import {useEffect,useRef,useState} from 'react';
import {cabinFilm,cabinPoster,CABIN_FILM_PLAYBACK_RATE} from '../domain/catalogue';
export default function CabinFilm({id,paused=false,controls=true}:{id:string;paused?:boolean;controls?:boolean}){
 const host=useRef<HTMLSpanElement>(null),video=useRef<HTMLVideoElement>(null);
 const [visible,setVisible]=useState(false),[seen,setSeen]=useState(false),[reduced,setReduced]=useState(true),[manualPause,setManualPause]=useState(false),[manualPlay,setManualPlay]=useState(false);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setReduced(media.matches||!!(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData);
  update();media.addEventListener('change',update);
  const observer=new IntersectionObserver(([entry])=>{setVisible(entry.isIntersecting&&entry.intersectionRatio>=.15);if(entry.isIntersecting)setSeen(true)},{threshold:[0,.15]});
  if(host.current)observer.observe(host.current);
  return()=>{observer.disconnect();media.removeEventListener('change',update)};
 },[]);
 const canPlay=!paused&&!manualPause&&(!reduced||manualPlay);
 useEffect(()=>{
  const node=video.current;if(!node)return;
  const run=()=>{node.playbackRate=CABIN_FILM_PLAYBACK_RATE;if(visible&&canPlay&&!document.hidden)void node.play().catch(()=>{});else node.pause()};
  run();node.addEventListener('loadedmetadata',run);document.addEventListener('visibilitychange',run);
  return()=>{node.removeEventListener('loadedmetadata',run);document.removeEventListener('visibilitychange',run);node.pause()};
 },[id,visible,canPlay,seen]);
 return <span ref={host} className="cabin-film"><video key={id} ref={video} src={seen&&(!reduced||manualPlay)?cabinFilm(id):undefined} poster={cabinPoster(id)} muted loop playsInline preload="none" width="768" height="896" aria-label="Slow front-only swivelling cabin preview"/>{controls&&<button type="button" className="film-motion" disabled={paused} aria-label={canPlay?'Pause cabin preview':'Play cabin preview'} aria-pressed={!canPlay} onClick={e=>{e.preventDefault();e.stopPropagation();if(canPlay)setManualPause(true);else{setManualPause(false);setManualPlay(true)}}}>{paused?'Paused':canPlay?'Pause':'Play'}</button>}</span>;
}
