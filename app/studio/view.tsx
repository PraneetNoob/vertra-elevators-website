'use client';
import {useEffect,useReducer,useRef,useState} from 'react';
import {ArrowRight,Share2,Check,ShieldCheck} from 'lucide-react';
import CabinGallery from '../CabinGallery';
import CabinCombinations from '../CabinCombinations';
import CabinAccessDialog,{type CabinAccess} from '../CabinAccessDialog';
import {looks} from '../../domain/catalogue';
import {cabinSchema,type CabinConfig} from '../../domain/cabin';
import {customerCabin} from '../../domain/customer-cabin';
import {designReducer,initialDesignHistory} from '../../domain/design-history';
import {readDesigns,writeDesign,type SavedDesign} from '../../domain/saved-designs';
import {PageIntro} from '../website-ui';

export default function Studio({initialLook=looks[0].id,embedded=false}:{initialLook?:string;embedded?:boolean}){
 const [look,setLook]=useState(initialLook),[history,dispatch]=useReducer(designReducer,initialDesignHistory),[ready,setReady]=useState(false),[saved,setSaved]=useState(false),[message,setMessage]=useState('');
 const [drafts,setDrafts]=useState<SavedDesign[]>([]),[draftId,setDraftId]=useState(''),[name,setName]=useState('My cabin design'),[changed,setChanged]=useState(false);
 const [access,setAccess]=useState<CabinAccess>({enabled:false,verified:false}),[gate,setGate]=useState(false),pending=useRef<CabinConfig|null>(null);
 const allowed=access.verified&&!!access.expiresAt&&access.expiresAt>Date.now();
 useEffect(()=>{let live=true;void fetch('/api/cabin-access',{cache:'no-store'}).then(async response=>{if(!response.ok)return;const status=await response.json() as CabinAccess;if(live)setAccess(status)}).catch(()=>{});return()=>{live=false}},[]);
 useEffect(()=>{if(!access.verified||!access.expiresAt)return;const remaining=access.expiresAt-Date.now();const timer=setTimeout(()=>setAccess(current=>({...current,verified:false})),Math.max(0,remaining));return()=>clearTimeout(timer)},[access.verified,access.expiresAt]);
 useEffect(()=>{
  const selected=new URLSearchParams(location.search).get('look');if(selected&&looks.some(item=>item.id===selected))setLook(selected);
  try{const items=readDesigns(localStorage);setDrafts(items);const requested=new URLSearchParams(location.search).get('draft'),design=items.find(item=>item.id===requested);
   if(design){setLook(design.look);setDraftId(design.id);setName(design.name);dispatch({type:'restore',value:design.config});setSaved(true)}
   else if(location.hash.startsWith('#design=')){const data=JSON.parse(decodeURIComponent(location.hash.slice(8)));if(looks.some(item=>item.id===data.look))setLook(data.look);if(data.config)dispatch({type:'restore',value:cabinSchema.parse(data.config)})}
   else if(!selected&&!embedded&&items.length){const design=items[0];setLook(design.look);setDraftId(design.id);setName(design.name);dispatch({type:'restore',value:design.config});setSaved(true)}
  }catch{setMessage('Saved designs could not be read. You can continue browsing the collection.')}setReady(true);
 },[embedded]);
 useEffect(()=>{if(!ready||!changed||!allowed)return;const id=draftId||crypto.randomUUID();try{const items=writeDesign(localStorage,{id,name:name.trim()||'My cabin design',look,config:history.present,updated:new Date().toISOString()});setDrafts(items);setDraftId(id);setSaved(true);address(id,true)}catch{setSaved(false);setMessage('This browser could not save your changes. Export your design from the editor before leaving.')}setChanged(false)},[ready,changed,allowed,draftId,name,look,history.present]);
 function address(id:string,saved=false){const url=new URL('/collections',location.origin);url.searchParams.set(saved?'draft':'look',id);window.history.replaceState(null,'',url.pathname+url.search)}
 function requestCustomization(configuration:CabinConfig){if(allowed){dispatch({type:'change',value:configuration});setChanged(true);setSaved(false);setMessage('');return}pending.current=configuration;setGate(true)}
 function edit(configuration:CabinConfig|null){if(!configuration){browse(look);return}requestCustomization(configuration)}
 function unlocked(status:CabinAccess){setAccess(status);setGate(false);if(pending.current){dispatch({type:'change',value:pending.current});pending.current=null;setChanged(true);setSaved(false)}setMessage('Your phone is verified. You can now customize your cabin.')}
 function browse(id:string){address(id);setLook(id);dispatch({type:'restore',value:null});setDraftId('');setName('My cabin design');setChanged(false);setSaved(false)}
 function resume(id:string){const design=drafts.find(item=>item.id===id);if(!design)return;address(id,true);setLook(design.look);dispatch({type:'restore',value:design.config});setDraftId(id);setName(design.name);setChanged(false);setSaved(true);setMessage('Resumed '+design.name)}
 function saveCopy(){if(!allowed){requestCustomization(history.present||customerCabin(look));return}try{const id=crypto.randomUUID(),items=writeDesign(localStorage,{id,name:name.trim()||'My cabin design',look,config:history.present,updated:new Date().toISOString()});setDrafts(items);setDraftId(id);setSaved(true);address(id,true);setMessage('A separate copy is saved on this device.')}catch{setMessage('Could not save a copy. Export your design from the editor before leaving.')}}
 async function share(){const url=new URL('/collections',location.origin);url.searchParams.set('look',look);if(history.present)url.hash='design='+encodeURIComponent(JSON.stringify({look,config:history.present}));try{await navigator.clipboard.writeText(url.href);setMessage('Design link copied. Share it with your family, architect or Vertra.')}catch{setMessage('Copy this design link: '+url.href)}}
 return <main className="studio-page">
  {!embedded&&<PageIntro eyebrow="VERTRA / CABIN COLLECTION" title="Cabin collection."><p>Explore {looks.length} cabins in live 3D. Verify your phone when you’re ready to customize.</p></PageIntro>}
  {allowed?<><div className="collection-access-note wrap"><p><ShieldCheck size={18} aria-hidden="true"/> Customization unlocked for {access.name}.</p><a href="/contact">Talk to Vertra</a></div><div className="draft-toolbar wrap"><label>Design name<input value={name} maxLength={80} onChange={event=>{setName(event.target.value);if(draftId)setChanged(true)}}/></label><button className="outline-button" disabled={!ready} onClick={saveCopy}>Save a separate copy</button><label>Resume a saved design<select value={draftId} onChange={event=>resume(event.target.value)}><option value="">Choose a saved design</option>{drafts.map(design=><option key={design.id} value={design.id}>{design.name} · {looks.find(item=>item.id===design.look)?.name}</option>)}</select></label><button className="gold-link" onClick={()=>browse(initialLook)}>Start a new design</button></div></>:<div className="collection-access-note collection-access-intro wrap"><p>Browse freely. Make a cabin your own after a quick phone verification.</p><button className="outline-button" onClick={()=>requestCustomization(history.present||customerCabin(look))}><ShieldCheck size={18}/>Customize a cabin</button></div>}
  <CabinGallery look={look} onChange={browse} context="design" customCabin={history.present} onCustomChange={edit} customizationAllowed={allowed} onUndo={()=>{if(allowed){dispatch({type:'undo'});setChanged(true)}}} onRedo={()=>{if(allowed){dispatch({type:'redo'});setChanged(true)}}} canUndo={history.past.length>0} canRedo={history.future.length>0} draftSaved={saved} onUse={()=>{location.href='/contact'}}/>
  <div className="studio-actions"><div className="inline"><a className="gold-button" href="/contact">Talk to Vertra about this cabin<ArrowRight size={16}/></a><button className="outline-button" onClick={share}><Share2 size={15}/>Share design</button></div><p>{saved&&<Check size={12}/>} {saved?'Design saved on this device.':'Explore every cabin, then make your favourite your own.'} <a href="#design-collection">Browse all {looks.length} cabins</a></p></div>
  <div className="wrap"><CabinCombinations/></div>
  {message&&<div className="notice wrap" role="status" style={{overflowWrap:'anywhere'}}>{message}</div>}
  {gate&&<CabinAccessDialog look={look} onClose={()=>{setGate(false);pending.current=null}} onVerified={unlocked}/>}
 </main>
}