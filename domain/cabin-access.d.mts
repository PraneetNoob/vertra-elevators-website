export type AccessPayload={kind:'challenge'|'verified';name:string;phone:string;exp:number;nonce?:string;providerId?:string;look?:string};
export type VerificationEnvironment={TWILIO_API_KEY_SID?:string;TWILIO_API_KEY_SECRET?:string;TWILIO_VERIFY_SERVICE_SID?:string;VERTRA_SESSION_SECRET?:string};
export function normalizeIndianPhone(value:unknown):string|null;
export function signAccessToken(payload:AccessPayload,secret:string):Promise<string>;
export function readAccessToken(token:string|undefined,secret:string|undefined,kind:'challenge'|'verified',now?:number):Promise<AccessPayload|null>;
export function verificationConfigured(env:VerificationEnvironment):boolean;
export function twilioVerification(env:VerificationEnvironment,action:'send'|'check',fields:Record<string,string>,send?:typeof fetch):Promise<{status?:string;sid?:string;to?:string}>;
