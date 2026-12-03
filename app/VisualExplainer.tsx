'use client';
import {useId,useState} from 'react';

function ServiceDiagram({part}:{part:number}){
 const titleId=useId(),descriptionId=useId();
 const active='#e5c477',line='#909c90',ink='#f4f1e8';
 const stroke=(index:number)=>part===index?active:line;
 return <svg className="service-diagram" viewBox="0 0 580 520" role="img" aria-labelledby={titleId+' '+descriptionId}>
  <title id={titleId}>{'Lift assembly: '+['cabin and controls','drive and ropes','guide structure'][part]+' highlighted'}</title>
  <desc id={descriptionId}>A simplified lift section showing the cabin within guide rails, with a drive pulley and suspension ropes above it. The selected group is highlighted in gold.</desc>
  <rect x="154" y="38" width="270" height="438" rx="2" fill="#101511" stroke={stroke(2)} strokeWidth={part===2?3:1.5}/>
  <g fill="none" stroke={stroke(2)} strokeWidth={part===2?5:3}>
   <path d="M177 65V450M401 65V450"/>
   <path d="M157 160H177M157 290H177M157 420H177M401 160H422M401 290H422M401 420H422"/>
  </g>
  <g stroke={stroke(1)} fill={part===1?'#514426':'#253128'} strokeWidth={part===1?3:2}>
   <rect x="242" y="65" width="81" height="18" rx="2"/>
   <circle cx="283" cy="111" r="28"/><circle cx="283" cy="111" r="9" fill="#101511"/>
   <path d="M258 122V232M272 136V232M300 135V190M311 123V190" fill="none"/>
   <rect x="294" y="190" width="24" height="81" rx="2"/>
  </g>
  <g stroke={stroke(0)} fill={part===0?'#493e27':'#28352d'} strokeWidth={part===0?3:2}>
   <rect x="202" y="232" width="161" height="188" rx="2"/>
   <rect x="214" y="244" width="119" height="162" fill="#151d18"/>
   <path d="M273 245V405M215 352H332" fill="none"/>
   <rect x="343" y="281" width="10" height="42" rx="1" fill="#101511"/>
   <circle cx="348" cy="294" r="1.5" fill={ink}/><circle cx="348" cy="307" r="1.5" fill={ink}/>
  </g>
  <g fill="none" strokeWidth="1.5">
   <path d="M121 318H196" stroke={stroke(0)}/><path d="M328 111H440" stroke={stroke(1)}/><path d="M408 427H443" stroke={stroke(2)}/>
  </g>
  <g fontFamily="Manrope, sans-serif" fontSize="17" fill={ink}>
   <text x="24" y="310" fill={part===0?active:ink}>Cabin</text><text x="24" y="333" fill={part===0?active:ink}>&amp; controls</text>
   <text x="446" y="103" fill={part===1?active:ink}>Drive</text><text x="446" y="126" fill={part===1?active:ink}>&amp; ropes</text>
   <text x="446" y="419" fill={part===2?active:ink}>Guide</text><text x="446" y="442" fill={part===2?active:ink}>structure</text>
  </g>
  <text x="289" y="501" fill="#c5c0b5" fontFamily="Manrope, sans-serif" fontSize="13" textAnchor="middle">Illustrative section · not a service instruction</text>
 </svg>
}

export default function VisualExplainer({kind='planning'}:{kind?:'planning'|'service'|'products'}){
 const [part,setPart]=useState(0);
 const names=kind==='service'?['Cabin & controls','Drive & ropes','Guide structure']:['The shaft','The cabin','Entrances'];
 const descriptions=kind==='service'?['Describe the fault, displayed messages and whether anyone is inside. For an urgent issue, call VERTRA directly.','Ask which equipment inspections and service arrangements are included in your maintenance proposal.','Share the lift identification and maintenance records so the team can discuss the installation.']:['The shaft is the building space around the lift. Share clear internal measurements or ask for a site review.','The cabin is the space used by people or goods. Its dimensions depend on the reviewed equipment and building.','Show which side opens at each floor. Entrance positions and access routes need to be coordinated with the building.'];
 return <section className="visual-explainer wrap"><div><h2>{kind==='service'?'Know the parts you’re discussing.':kind==='products'?'A lift is part of the building.':'See what needs to be measured.'}</h2><p>Select a topic to highlight it in the illustration and see what to discuss with VERTRA.</p><div className="visual-tabs" role="group" aria-label="Illustration topics">{names.map((n,i)=><button key={n} type="button" aria-pressed={part===i} onClick={()=>setPart(i)}>{n}</button>)}</div><p aria-live="polite">{descriptions[part]}</p><p className="fine-print">Illustrative overview. Not an installation drawing, fit assessment or service instruction.</p></div>{kind==='service'?<ServiceDiagram part={part}/>:<svg viewBox="0 0 580 520" role="img" aria-label={names[part]+': illustrative lift section showing three floors, cabin and entrance positions'}><rect x="140" y="35" width="280" height="450" fill={part===0?'#38584b':'#252b26'} stroke="#c5cdbd" strokeWidth="3"/><rect x="160" y="55" width="240" height="410" fill="#101611"/>{[155,300,445].map(y=><g key={y}><path d={'M40 '+y+'H140M420 '+y+'H540'} stroke="#a8b49e" strokeWidth="8"/><rect x="402" y={y-90} width="20" height="90" fill={part===2?'#c8a45d':'#899780'}/></g>)}<path d="M185 70V445M375 70V445" stroke="#84917c" strokeWidth="4"/><path d="M265 60V235M290 60V235" stroke="#a8b49e" strokeWidth="2"/><rect x="207" y="235" width="145" height="185" fill={part===1?'#c8a45d':'#68785f'} stroke="#eeeae0" strokeWidth="3"/><path d="M279 240V415" stroke="#222b20" strokeWidth="2"/><text x="280" y="110" fill="#eeeae0" fontSize="18" textAnchor="middle">Shaft</text><text x="280" y="337" fill="#101611" fontSize="18" textAnchor="middle">Cabin</text><text x="450" y="110" fill="#eeeae0" fontSize="16">Floor 3</text><text x="450" y="255" fill="#eeeae0" fontSize="16">Floor 2</text><text x="450" y="400" fill="#eeeae0" fontSize="16">Floor 1</text></svg>}</section>
}
