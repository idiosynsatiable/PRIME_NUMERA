import { RESEARCH_NODES } from "./omega-research-graph";
export const AXIOM_VERSION="axiom-v1";
export type ProtocolDraft={question:string;hypothesis:string;alternative:string;measure:string;population:string;comparison:string;criterion:string;evidenceIds:string[]};
export type FrozenProtocol=Readonly<Omit<ProtocolDraft,"evidenceIds">&{evidenceIds:readonly string[];version:string;registeredAt:string}>;
export type Finding={note:string;status:"supports"|"challenges"|"inconclusive";recordedAt:string};
export const EMPTY_PROTOCOL:ProtocolDraft={question:"",hypothesis:"",alternative:"",measure:"",population:"",comparison:"",criterion:"",evidenceIds:[]};
export function freezeProtocol(draft:ProtocolDraft,registeredAt:string):FrozenProtocol{
 const fields=["question","hypothesis","alternative","measure","population","comparison","criterion"] as const;
 if(fields.some(k=>typeof draft[k]!=="string"||draft[k].trim().length<5||draft[k].length>2000))throw new RangeError("Complete every protocol field (5–2000 characters).");
 if(!Number.isFinite(Date.parse(registeredAt)))throw new RangeError("Invalid registration timestamp.");
 const known=new Set<string>(RESEARCH_NODES.map(n=>n.id));
 if(!Array.isArray(draft.evidenceIds)||draft.evidenceIds.some(id=>!known.has(id)))throw new RangeError("Unknown evidence node.");
 return Object.freeze({...Object.fromEntries(fields.map(k=>[k,draft[k].trim()])) as Omit<ProtocolDraft,"evidenceIds">,evidenceIds:Object.freeze([...new Set(draft.evidenceIds)]),version:AXIOM_VERSION,registeredAt:new Date(registeredAt).toISOString()});
}
export function appendFinding(protocol:FrozenProtocol,findings:readonly Finding[],note:string,status:Finding["status"],recordedAt:string):Finding[]{
 if(findings.length>=200||note.trim().length<5||note.length>2000||!["supports","challenges","inconclusive"].includes(status)||!Number.isFinite(Date.parse(recordedAt))||Date.parse(recordedAt)<Date.parse(protocol.registeredAt))throw new RangeError("Invalid finding or timestamp.");
 return [...findings,{note:note.trim(),status,recordedAt:new Date(recordedAt).toISOString()}];
}
