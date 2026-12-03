import {cabinSummary,type CabinConfig} from '../domain/cabin';
export default function CustomDesignSummary({configuration}:{configuration:CabinConfig}){
  return <div><p className="fine-print">Concept cabin proportions and appearance. Project stops and approved dimensions are confirmed separately.</p><dl className="custom-design-summary">{cabinSummary(configuration).map(([k,v])=><div key={k}><dt>{k==='COP'?'Cabin controls':k==='Backer'?'Panel backing':k==='Cab size'?'Concept cabin size':k==='Stops'?'Preview stops':k}</dt><dd>{v}</dd></div>)}</dl></div>
}
