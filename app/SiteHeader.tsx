'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {Menu,X,ArrowRight} from 'lucide-react';
import VariableFontHoverNav,{navLinks as links} from '@/components/ui/m-variable-font-hover-1';
import {VariableFontHover} from '@/components/ui/variable-font-hover';
export default function SiteHeader(){
 const path=usePathname(),[open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false),toggle=useRef<HTMLButtonElement>(null),header=useRef<HTMLElement>(null);
 const home=path==='/';
 useEffect(()=>{setOpen(false)},[path]);
 useEffect(()=>{const media=matchMedia('(min-width:1101px)');const update=()=>{if(media.matches)setOpen(false)};update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
 useEffect(()=>{if(!home)return;const update=()=>setScrolled(window.scrollY>32);update();window.addEventListener('scroll',update,{passive:true});return()=>window.removeEventListener('scroll',update)},[home]);
 useEffect(()=>{
  if(!open)return;
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  const background=[document.getElementById('main-content'),document.querySelector<HTMLElement>('.site-footer'),document.querySelector<HTMLElement>('.quick-contact-mobile'),document.querySelector<HTMLElement>('.quick-contact-desktop')].filter((element):element is HTMLElement=>!!element).map(element=>({element,inert:element.inert}));
  background.forEach(({element})=>{element.inert=true});
  const frame=requestAnimationFrame(()=>header.current?.querySelector<HTMLElement>('#site-navigation a')?.focus());
  const key=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){setOpen(false);toggle.current?.focus();return}
   if(event.key==='Tab'&&header.current){const controls=[...header.current.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)')].filter(element=>element.getClientRects().length),first=controls[0],last=controls.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}
  };
  window.addEventListener('keydown',key);return()=>{cancelAnimationFrame(frame);document.body.style.overflow=previous;background.forEach(({element,inert})=>{element.inert=inert});window.removeEventListener('keydown',key);toggle.current?.focus()};
 },[open]);
 return <header ref={header} className={['site-header',home?'site-header-home':'',home&&scrolled?'is-scrolled':'',open?'is-menu-open':''].filter(Boolean).join(' ')}>
  <a className="site-logo" href="/" aria-label="VERTRA Elevators home"><img src="/original/vertra-elevators-logo.png" alt="VERTRA Elevators" width="1183" height="259"/></a>
  <div className="desktop-variable-nav"><VariableFontHoverNav pathname={path}/></div>
  <nav className={open?'site-nav open':'site-nav'} aria-label="Main navigation" id="site-navigation">{links.map(([name,href])=><a href={href} key={href} aria-current={path===href||path.startsWith(href+'/')?'page':undefined}><VariableFontHover label={name}/></a>)}<a className="mobile-contact" href="/architects">For architects</a><a className="mobile-plan" href="/contact">Contact Vertra <ArrowRight size={17}/></a></nav>
  <div className="nav-actions"><a className="nav-call" href="tel:+919036097877">Call VERTRA</a><a className="nav-quote" href="/contact">Contact Vertra <ArrowRight size={17}/></a><button ref={toggle} className="menu-toggle" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="site-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
 </header>
}
