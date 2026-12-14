import {useMemo,useState} from "react";
import type {calculateSky,HouseSystem} from "./omega-astra";
import {transitReport} from "./omega-transits";

export function TransitPanel({chart,first,system}:{chart:ReturnType<typeof calculateSky>;first?:number;system:HouseSystem}){
  const [instant,setInstant]=useState("");
  const [orb,setOrb]=useState(2);
  const [body,setBody]=useState("");
  const result=useMemo(()=>{
    if(!instant) return null;
    try {return {value:transitReport(chart,instant,orb,first)};}
    catch {return {error:"Enter a valid UTC date and time from 1900 through 2100."};}
  },[chart,instant,orb,first]);
  const report=result?.value;
  const shown=report?.contacts.filter(c=>!body||c.moving===body)??[];
  function save() {
    if(!report) return;
    const data={...report,houseSystem:first===undefined?null:system,firstCusp:first??null,natalPositions:chart.positions};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;link.download="numera-transits-private.json";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section aria-label="Transit comparison">
    <h4>Transits · compare two skies</h4>
    <p>Choose a second instant in UTC. The comparison uses the same ten bodies and tropical frame as your birth chart. These angles describe geometry and carry no event forecast.</p>
    <div className="omega-cards">
      <label>Transit date and time (UTC)<input type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" value={instant} onChange={e=>setInstant(e.target.value)}/></label>
      <label>Maximum orb<select value={orb} onChange={e=>setOrb(Number(e.target.value))}>{[.5,1,2,3,4,5,6].map(n=><option value={n} key={n}>{n}°</option>)}</select></label>
    </div>
    <button type="button" onClick={()=>setInstant(new Date().toISOString().slice(0,16))}>Use current UTC minute</button>
    {result?.error&&<p role="alert">{result.error}</p>}
    {report&&<>
      <p>{chart.utc.slice(0,16).replace("T"," ")} UTC compared with {instant.replace("T"," ")} UTC</p>
      <label>Transiting body<select value={body} onChange={e=>setBody(e.target.value)}><option value="">All bodies</option>{report.positions.map(p=><option key={p.body}>{p.body}</option>)}</select></label>
      <p role="status">{shown.length} contacts within {orb}° · closest first</p>
      <div className="omega-cards">{shown.map(c=><article key={c.moving+":"+c.natal}><h4>{c.moving} · {c.name}</h4><p>Natal {c.natal} · {c.difference.toFixed(3)}° from exact</p><small>Separation {c.separation.toFixed(3)}°</small></article>)}</div>
      <details><summary>Positions and apparent motion</summary><p>{report.motionMethod}</p>
        <div className="omega-cards">{report.positions.filter(p=>!body||body===p.body).map(p=><article key={p.body}><h4>{p.body} · {p.sign} {p.degree.toFixed(2)}°</h4>
          <p>{p.direction} · {p.degreesPerDay.toFixed(4)}°/day</p>{p.natalHouse!==null&&<small>Natal house {p.natalHouse} · {system}</small>}
        </article>)}</div>
      </details>
      <button type="button" onClick={save}>Export all transits privately</button>
      <small>Includes both UTC instants and the full comparison, even when filtered.</small>
    </>}
  </section>;
}
