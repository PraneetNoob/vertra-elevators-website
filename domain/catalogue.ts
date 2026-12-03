import {compareCabinOrder} from "./cabin-display-order";
import {cabinPresets} from './cabin-presets';
import {wallFinishes,metals,choiceName} from './cabin';
const originalLooks = [
  {id:'ivory-atelier', name:'Ivory Atelier', family:'Light & refined', material:'Ivory stone · champagne metal', description:'A luminous stone palette, champagne borders and a softly lit arch mirror.', color:'#e2d9c7'},
  {id:'walnut-suite', name:'Walnut Suite', family:'Warm & natural', material:'Fluted walnut · warm stone', description:'Rich walnut, understated gold details and a welcoming stone floor.', color:'#805b3d'},
  {id:'midnight-line', name:'Midnight Line', family:'Bold & minimal', material:'Dark metal · clean lines', description:'A deep, architectural palette with crisp lighting and restrained detailing.', color:'#343b3c'},
  {id:'panorama-frame', name:'Panorama Frame', family:'Open & architectural', material:'Glass · satin stainless steel', description:'A glazed rear wall and slim metal framing open up the view around you.', color:'#a5b4b0'},
  {id:'pearl-classic', name:'Pearl Classic', family:'Quiet & timeless', material:'Pearl tones · brushed steel', description:'A calm, versatile cabin with a light palette and coordinated metal details.', color:'#d9d8d1'},
  {id:'champagne-deco', name:'Champagne Deco', family:'Expressive & elegant', material:'Champagne accents · feature walls', description:'A decorative statement with warm metallic accents and a coordinated entrance.', color:'#b89b67'},
  {id:'heritage-walnut', name:'Heritage Walnut', family:'Warm & established', material:'Timber tones · classic detailing', description:'A traditional timber-inspired interior with the warmth of a familiar room.', color:'#674c37'},
  {id:'oak-residence', name:'Oak Residence', family:'Soft & natural', material:'Light oak · neutral stone', description:'Light timber tones and an easy, natural finish for contemporary homes.', color:'#c2ab82'},
  {id:'noir-onyx', name:'Noir & Onyx', family:'Dark & dramatic', material:'Dark walls · honey onyx', description:'Dark surroundings meet a warm, expressive feature wall.', color:'#574632'},
  {id:'light-studio', name:'Light Studio', family:'Bright & effortless', material:'Light finishes · simple geometry', description:'A bright, uncomplicated look with an emphasis on clean proportions.', color:'#dbdbd4'},
  {id:'rose-gallery', name:'Rose Gallery', family:'Soft & expressive', material:'Rose metal · light accents', description:'Warm rose tones bring a subtle decorative touch to the home.', color:'#c39885'},
  {id:'sage-retreat', name:'Sage Retreat', family:'Calm & natural', material:'Sage tones · warm neutrals', description:'A gentle, nature-inspired palette with a quiet residential character.', color:'#899482'},
  {id:'urban-silver', name:'Urban Silver', family:'Clean & contemporary', material:'Silver metal · neutral finishes', description:'A crisp, practical metal palette with a modern architectural feel.', color:'#a6abad'},
] as const;
export const looks = [...originalLooks, ...cabinPresets.filter(p=>!originalLooks.some(l=>l.id===p.id)).map(p=>({
  id:p.id,name:p.name,family:p.collection,description:p.description,
  material:choiceName(wallFinishes,p.choices.wallFinish)+' · '+choiceName(metals,p.choices.copFinish),
  color:wallFinishes.find(f=>f.id===p.choices.wallFinish)?.color??'#a6abad',
}))].sort(compareCabinOrder);
export const hasCabinFilm=(id:string)=>looks.some(l=>l.id===id);
export const CABIN_FILM_PLAYBACK_RATE=.5;
export const cabinFilm=(id:string)=>'/cabin-previews/'+id+'.webm?v=dark-swivel-42';
export const cabinPoster=(id:string)=>'/cabin-previews/'+id+'.webp?v=dark-swivel-42';
export function cabinTone(id:string){
  const c=cabinPresets.find(p=>p.id===id)?.choices;
  if(!c)return 'Light';
  if(c.panelStyle==='panoramic'||['hairline','gold-steel','black-steel','rose-gold','champagne'].includes(c.wallFinish))return 'Glass & metal';
  if(['walnut','oak','elm','kenya','maple'].includes(c.wallFinish))return 'Wood';
  return ['black','navy','black-marble'].includes(c.wallFinish)?'Dark':'Light';
}
export const features = [
  {icon:'design', title:'A cabin that feels like home', text:'Coordinate wall finishes, floors, mirrors, ceilings, controls and handrails around your interior.'},
  {icon:'glass', title:'Panoramic possibilities', text:'Explore glazed cabin and entrance concepts for a more open, architectural look.'},
  {icon:'drive', title:'Drive options for your project', text:'Discuss hydraulic and belt-drive configurations with Vertra after a review of your building.'},
  {icon:'plan', title:'Planned around your space', text:'Your floor plan, shaft, stops and intended use guide the technical proposal.'},
  {icon:'service', title:'Support beyond installation', text:'Preventive maintenance, annual maintenance plans and 24/7 support are available. Service scope is agreed in your proposal.'},
  {icon:'team', title:'Guidance at every step', text:'From requirements and cabin selection to site readiness, installation and handover.'},
] as const;
export const choices = {
  ceiling:['Match this design','Linear lighting','Halo lighting','Luminous ceiling'],
  entrance:['Match this design','Solid finish','Vision panel','Full glass'],
  controls:['Match this design','Slim steel','Black glass','White glass'],
  handrail:['Match this design','Rear handrail','Side handrail','Discuss accessible layout'],
  drive:['Let Vertra recommend','Hydraulic','Belt drive'],
  priority:['Design & finish','Ease of use','Budget','Low maintenance','Accessibility'],
} as const;
export const contact = {phone:'9036097877', phone2:'9535450624', email:'vertraelevators@gmail.com'};
