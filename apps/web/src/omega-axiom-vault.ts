import { AXIOM_VERSION,freezeProtocol,appendFinding,type ProtocolDraft,type FrozenProtocol,type Finding } from "./omega-axiom";
import { sealPrivatePayload,openPrivatePayload } from "./omega-vault";
import { dateParts } from "./omega-engine";
export type AxiomProfile={name:string;birth:string;system:string};
export type AxiomVault={schema:1;profile:AxiomProfile;protocol:FrozenProtocol;findings:Finding[]};
const DOMAIN="numera-axiom-v1";
export function validateAxiomVault(value:unknown):AxiomVault{
 if(!value||typeof value!=="object")throw new Error("Invalid AXIOM journal.");
 const x=value as AxiomVault;
 if(x.schema!==1||!x.profile||typeof x.profile.name!=="string"||!x.profile.name.trim()||x.profile.name.length>200||!["pythagorean","chaldean"].includes(x.profile.system)||!x.protocol||x.protocol.version!==AXIOM_VERSION||!Array.isArray(x.findings)||x.findings.length>200)throw new Error("Invalid AXIOM journal schema.");
 dateParts(x.profile.birth);
 const protocol=freezeProtocol({...x.protocol,evidenceIds:[...x.protocol.evidenceIds]} as ProtocolDraft,x.protocol.registeredAt);
 let findings:Finding[]=[];
 for(const f of x.findings){if(!f||typeof f.note!=="string"||typeof f.recordedAt!=="string")throw new Error("Invalid finding.");findings=appendFinding(protocol,findings,f.note,f.status,f.recordedAt);}
 return {schema:1,profile:{name:x.profile.name,birth:x.profile.birth,system:x.profile.system},protocol,findings};
}
export async function sealAxiom(data:AxiomVault,passphrase:string){return sealPrivatePayload(validateAxiomVault(data),passphrase,DOMAIN);}
export async function openAxiom(raw:string,passphrase:string,profile:AxiomProfile){const x=validateAxiomVault(await openPrivatePayload(raw,passphrase,DOMAIN));if(x.profile.name!==profile.name||x.profile.birth!==profile.birth||x.profile.system!==profile.system)throw new Error("This AXIOM journal belongs to another profile.");return x;}
