import { z } from 'zod';
import {cabinSchema} from './cabin';
import { choices, looks } from './catalogue';
const pick=(values:readonly string[])=>z.string().refine(v=>values.includes(v),'Choose one of the listed options');
export const enquirySchema=z.object({
  requestId:z.string().uuid(), name:z.string().trim().min(2).max(100),
  phone:z.string().trim().min(8).max(25).regex(/^[+\d\s()-]+$/),
  email:z.union([z.literal(''),z.string().trim().email().max(150)]),
  address:z.string().trim().min(8).max(500),city:z.string().trim().min(2).max(100),
  stops:z.number().int().min(2).max(12), stage:pick(['Planning','Under construction','Existing home']),
  customCabin:cabinSchema.nullable().optional(),
  look:pick(looks.map(l=>l.id)), ceiling:pick(choices.ceiling),entrance:pick(choices.entrance),
  controls:pick(choices.controls),handrail:pick(choices.handrail),drive:pick(choices.drive),
  priorities:z.array(pick(choices.priority)).max(5),notes:z.string().trim().max(2000),
  shaft:z.object({width:z.number().int().min(500).max(6000).nullable(),depth:z.number().int().min(500).max(6000).nullable(),
    confirmed:z.boolean(),basis:pick(['Clear internal dimensions','Overall / unsure','Needs Vertra measurement']),
    source:pick(['Plan text','Plan image OCR','Entered manually','Not known']),page:z.number().int().min(1).max(200).nullable(),evidence:z.string().max(500)}),
  consent:z.literal(true),website:z.string().max(0),
}).superRefine((v,ctx)=>{
  if(v.shaft.basis!=='Needs Vertra measurement'&&(!v.shaft.width||!v.shaft.depth||!v.shaft.confirmed))ctx.addIssue({code:'custom',path:['shaft'],message:'Confirm both shaft dimensions or request a Vertra measurement.'});
  if(v.shaft.basis==='Needs Vertra measurement'&&(v.shaft.width!==null||v.shaft.depth!==null||v.shaft.confirmed))ctx.addIssue({code:'custom',path:['shaft'],message:'Unmeasured shafts cannot contain confirmed dimensions.'});
});
export type Enquiry=z.infer<typeof enquirySchema>;
