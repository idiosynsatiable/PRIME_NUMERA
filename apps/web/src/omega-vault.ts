import { dateParts } from "./omega-engine";
import { MODEL_VERSION,makeResearchPlan,type Observation,type ResearchPlan } from "./omega-calendar";
const rounds=600_000;
export type VaultData={schema:1;profile:{name:string;birth:string;system:string};records:Observation[];plan:ResearchPlan|null};
function bytes(x:unknown,length?:number){if(!Array.isArray(x)||x.length>250000||(length!==undefined&&x.length!==length)||x.some(n=>!Number.isInteger(n)||n<0||n>255))throw new Error("Invalid encrypted journal.");return Uint8Array.from(x);}
async function derive(passphrase:string,salt:Uint8Array<ArrayBuffer>){if(passphrase.length<12||passphrase.length>256)throw new Error("Use a passphrase of 12–256 characters.");const material=await crypto.subtle.importKey("raw",new TextEncoder().encode(passphrase),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:rounds,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
function checkNumbers(v:unknown,max:number):v is number[]{return Array.isArray(v)&&v.length<=200&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=max)&&new Set(v).size===v.length;}
function checkDate(v:unknown):v is string{try{if(typeof v!=="string")return false;dateParts(v);return true;}catch{return false;}}
function checkStamp(v:unknown):v is string{return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v));}
function frame(v:unknown){return v==="fixed"||v==="gregorian";}
export function validateVault(value:unknown):VaultData{
 if(!value||typeof value!=="object")throw new Error("Invalid journal.");
 const x=value as VaultData;
 if(x.schema!==1||!x.profile||typeof x.profile.name!=="string"||x.profile.name.length>200||!checkDate(x.profile.birth)||!["pythagorean","chaldean"].includes(x.profile.system)||!Array.isArray(x.records)||x.records.length>366)throw new Error("Invalid journal profile.");
 const dates=new Set<string>();
 for(const r of x.records){if(!r||!checkDate(r.date)||!checkStamp(r.recordedAt)||r.date>r.recordedAt.slice(0,10)||dates.has(r.date)||!Number.isInteger(r.rating)||r.rating<1||r.rating>5||!Number.isInteger(r.score)||r.score<0||r.score>7||r.model!==MODEL_VERSION||!frame(r.frame)||!checkNumbers(r.favorites,999999)||!checkNumbers(r.personalNumbers,99))throw new Error("Invalid journal observation.");dates.add(r.date);}
 if(x.plan!==null){const p=x.plan;if(!p||p.version!==MODEL_VERSION||p.threshold!==4||!checkStamp(p.registeredAt)||!checkDate(p.startDate)||!checkDate(p.endDate)||!frame(p.frame)||!checkNumbers(p.favorites,999999)||!checkNumbers(p.personalNumbers,99))throw new Error("Invalid research plan.");makeResearchPlan(p.startDate,p.endDate,p.registeredAt,p.frame,p.favorites,p.personalNumbers);}
 return x;
}
export async function sealPrivatePayload(data:unknown,passphrase:string,domain:string){
 const plain=new TextEncoder().encode(JSON.stringify(data));if(plain.length>249984)throw new Error("Encrypted journal exceeds the local vault size limit.");
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(passphrase,salt);
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(domain)},key,plain);
 return JSON.stringify({version:1,salt:[...salt],iv:[...iv],cipher:[...new Uint8Array(cipher)]});
}
export async function openPrivatePayload(raw:string,passphrase:string,domain:string):Promise<unknown>{
 if(raw.length>1500000)throw new Error("Journal too large.");
 const x=JSON.parse(raw);if(x.version!==1)throw new Error("Unsupported journal version.");const salt=bytes(x.salt,16),iv=bytes(x.iv,12),cipher=bytes(x.cipher),key=await derive(passphrase,salt);
 const data=await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(domain)},key,cipher);
 return JSON.parse(new TextDecoder().decode(data));
}
export async function sealJournal(data:VaultData,passphrase:string){return sealPrivatePayload(validateVault(data),passphrase,"numera-fortuna-v1");}
export async function openJournal(raw:string,passphrase:string){return validateVault(await openPrivatePayload(raw,passphrase,"numera-fortuna-v1"));}
