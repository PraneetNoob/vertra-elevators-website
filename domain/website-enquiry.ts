import {z} from 'zod';
import {cabinSchema} from './cabin';
import {looks} from './catalogue';
export const enquiryIntents=['New lift','Maintenance / AMC','Non-urgent service','Licence renewal','Project reference','General enquiry'] as const;
export const buildingTypes=['Home / villa','Apartment building','Commercial building','Industrial / warehouse','Restaurant / hotel','Other / unsure'] as const;
export const productOptions=['Let Vertra recommend','Villa elevators','Commercial elevators','Goods elevators','Dumbwaiters'] as const;
export const websiteEnquirySchema=z.object({
 websiteVersion:z.literal(1),requestId:z.string().uuid(),intent:z.enum(enquiryIntents),
 name:z.string().trim().min(2,'Please enter your name.').max(100),phone:z.string().trim().min(8,'Please enter a contact number.').max(25).regex(/^[+\d\s()-]+$/,'Please check your contact number.'),
 email:z.union([z.literal(''),z.string().trim().email('Please check your email address.').max(150)]),
 role:z.enum(['Homeowner','Architect','Builder','Business owner','Other']),
 city:z.string().trim().min(2,'Please enter the project city.').max(100),address:z.string().trim().max(500),
 buildingType:z.enum(buildingTypes),product:z.enum(productOptions),stage:z.enum(['Planning','Under construction','Existing building']),
 stops:z.number().int().min(1).max(40).nullable(),
 look:z.string().nullable().refine(id=>id===null||looks.some(l=>l.id===id),'Choose a cabin from the collection.'),customCabin:cabinSchema.nullable(),
 shaft:z.object({width:z.number().int().min(500).max(10000).nullable(),depth:z.number().int().min(500).max(10000).nullable(),basis:z.enum(['Clear internal dimensions','Overall / unsure','Needs Vertra measurement']),confirmed:z.boolean()}),
 notes:z.string().trim().max(3000),consent:z.literal(true,{error:'Please consent to sharing this enquiry with Vertra.'}),website:z.string().max(0),
}).superRefine((v,ctx)=>{const s=v.shaft;if((s.width===null)!==(s.depth===null))ctx.addIssue({code:'custom',path:['shaft'],message:'Provide both dimensions or leave both unknown.'});if(s.width!==null&&!s.confirmed)ctx.addIssue({code:'custom',path:['shaft'],message:'Confirm the measurement basis before sharing dimensions.'});if(s.basis==='Needs Vertra measurement'&&(s.width!==null||s.depth!==null||s.confirmed))ctx.addIssue({code:'custom',path:['shaft'],message:'Unmeasured shafts must have unknown dimensions.'});if(v.customCabin&&!v.look)ctx.addIssue({code:'custom',path:['look'],message:'Include the starting cabin design.'})});
export type WebsiteEnquiry=z.infer<typeof websiteEnquirySchema>;
