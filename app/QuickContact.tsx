'use client';
import {useEffect,useRef,useState} from 'react';
import {Phone,X} from 'lucide-react';

// Match the contact destination and introduction used on vertra.in.
const whatsapp='https://wa.me/919036097877?text='+encodeURIComponent("Hi Vertra, I'd like to know more about your elevators.");

function WhatsAppIcon(){return <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M16 .8A15.1 15.1 0 0 0 2.9 23.5L.8 31l7.7-2A15.1 15.1 0 1 0 16 .8Zm0 27.6a12.4 12.4 0 0 1-6.3-1.7l-.5-.3-4.6 1.2 1.2-4.4-.3-.5A12.5 12.5 0 1 1 16 28.4Zm6.9-9.4c-.4-.2-2.2-1.1-2.6-1.2-.3-.1-.6-.2-.8.2-.3.4-1 1.2-1.2 1.4-.2.3-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7.4-.6c.1-.2.1-.4 0-.6l-1.2-2.8c-.3-.7-.6-.6-.8-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.4 3.5 1.6 3.8c.2.2 2.7 4.1 6.5 5.7.9.4 1.6.6 2.2.8.9.3 1.7.2 2.4.1.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.7.2-1.8-.1-.2-.3-.3-.7-.5Z"/></svg>}

function ContactLinks(){return <><a className="quick-contact-call" href="tel:+919036097877" aria-label="Call Vertra at +91 90360 97877"><Phone size={22} aria-hidden="true"/><span>Call</span></a><a className="quick-contact-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with Vertra Elevators on WhatsApp"><WhatsAppIcon/><span>WhatsApp</span></a></>}

export default function QuickContact(){
 const [open,setOpen]=useState(false),host=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const outside=(event:PointerEvent)=>{if(!host.current?.contains(event.target as Node))setOpen(false)};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);trigger.current?.focus()}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
 },[open]);
 return <><div className="quick-contact-desktop" ref={host}><button ref={trigger} type="button" className="quick-contact-toggle" aria-expanded={open} aria-controls="desktop-contact-options" aria-label={open?'Close contact options':'Open call and WhatsApp options'} onClick={()=>setOpen(value=>!value)}>{open?<X size={22} aria-hidden="true"/>:<WhatsAppIcon/>}</button><nav id="desktop-contact-options" className="quick-contact-options" aria-label="Contact options" hidden={!open} onClick={()=>setOpen(false)}><p>Talk to VERTRA</p><ContactLinks/><a className="quick-contact-details" href="/contact">All contact details</a></nav></div><nav className="quick-contact-mobile" aria-label="Quick contact"><ContactLinks/></nav></>
}
