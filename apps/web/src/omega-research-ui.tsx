import { useState } from "react";
import { convertRadix,gregorianToJdn,jdnToGregorian } from "./omega-research";
import { RESEARCH_NODES,RESEARCH_EDGES } from "./omega-research-graph";
export function ResearchLab({birth}:{birth:string}){
 const [raw,setRaw]=useState("28"),[from,setFrom]=useState(10),[to,setTo]=useState(12),[date,setDate]=useState(birth),[jdn,setJdn]=useState(String(gregorianToJdn(birth))),[filter,setFilter]=useState("all");
 let converted="",reverse="",error="";try{converted=convertRadix(raw,from,to);}catch(e){error=e instanceof Error?e.message:"Invalid input";}
 try{reverse=jdnToGregorian(Number(jdn));}catch{/* incomplete input */}
 const nodes=RESEARCH_NODES.filter(n=>filter==="all"||n.kind===filter);
 return <section aria-label="Research and alternative radix laboratory">
 <h3>DUODECIMA Ω · reversible bases 2–36</h3><label>Source digits<input value={raw} onChange={e=>setRaw(e.target.value)} maxLength={100}/></label><label>Source base<input type="number" min={2} max={36} value={from} onChange={e=>setFrom(Number(e.target.value))}/></label><label>Destination base<input type="number" min={2} max={36} value={to} onChange={e=>setTo(Number(e.target.value))}/></label><p aria-live="polite" style={{overflowWrap:"anywhere"}}>{error||"Converted: "+converted}</p>
 <h3>CHRONOS · Julian day number</h3><p>Integer astronomical day index at noon UTC, not the Julian calendar.</p><label>Gregorian date for JDN<input type="date" value={date} onChange={e=>{setDate(e.target.value);try{setJdn(String(gregorianToJdn(e.target.value)));}catch{/* incomplete input */}}}/></label><label>Julian day number<input inputMode="numeric" value={jdn} onChange={e=>setJdn(e.target.value)}/></label><p>Gregorian equivalent: {reverse||"Invalid or out of range"}</p>
 <h3>SOMATOGENESIS Ω · sourced relationship atlas</h3><p>Compare documented quantities and traditions without inferring biological or supernatural causes.</p><label>Evidence category<select aria-label="Evidence category" value={filter} onChange={e=>setFilter(e.target.value)}>{["all","calculation","empirical","historical","hypothesis","symbolic"].map(k=><option key={k}>{k}</option>)}</select></label><div className="omega-cards">{nodes.map(n=><article key={n.id}><h4>{n.title}</h4><p>{n.kind} · {n.value}</p><p>{n.note}</p><small>{n.url?<a href={n.url} target="_blank" rel="noreferrer">{n.source}</a>:n.source}</small></article>)}</div><h4>Typed relationships</h4>{RESEARCH_EDGES.filter(e=>filter==="all"||nodes.some(n=>n.id===e.from||n.id===e.to)).map(e=><p key={e.from+e.to}>{RESEARCH_NODES.find(n=>n.id===e.from)?.title} → {RESEARCH_NODES.find(n=>n.id===e.to)?.title}: {e.relation}</p>)}
 </section>;
}
