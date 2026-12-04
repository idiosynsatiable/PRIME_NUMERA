import {useMemo,useState} from "react";
import {calculateSky,TROPICAL_SIGNS} from "./omega-astra";
export function AstronomicalChart({candidates}:{candidates:string[]}){
 const [choice,setChoice]=useState("");
 const utc=candidates.length===1?candidates[0]!:candidates.includes(choice)?choice:"";
 const result=useMemo(()=>{try{return utc?{chart:calculateSky(utc),error:""}:{chart:null,error:""};}catch(e){return {chart:null,error:e instanceof Error?e.message:"Calculation failed."};}},[utc]);
 const c=result.chart;
 const point=(angle:number,r:number)=>({x:160+r*Math.cos((angle-90)*Math.PI/180),y:160+r*Math.sin((angle-90)*Math.PI/180)});
 function save(){if(!c)return;const url=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="numera-astra-private.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <section aria-label="ASTRA astronomical chart"><h3>ASTRA Ω · calculated celestial positions</h3><p>Uses the locally bundled Astronomy Engine. Tropical zodiac sectors and aspects are conventions, not demonstrated personality traits.</p>
 {candidates.length>1&&<label>Confirmed UTC instant<select aria-label="Confirmed UTC instant" value={utc} onChange={e=>setChoice(e.target.value)}><option value="">Unresolved: select only with evidence</option>{candidates.map(t=><option key={t}>{t}</option>)}</select></label>}
 {result.error&&<p role="alert">{result.error}</p>}{!c&&<p>Enter a birth time and IANA timezone to calculate positions. Unknown or unresolved time is never silently replaced with noon.</p>}
 {c&&<><p>UTC: <code>{c.utc}</code> · {c.version}</p>
 <svg viewBox="0 0 320 320" width="100%" role="img" aria-label="Tropical zodiac wheel with ten celestial position markers">
 <circle cx={160} cy={160} r={135} fill="none" stroke="currentColor"/><circle cx={160} cy={160} r={110} fill="none" stroke="currentColor" opacity={.5}/>
 {TROPICAL_SIGNS.map((s,i)=>{const a=point(i*30,110),b=point(i*30,135),t=point(i*30+15,122);return <g key={s}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor"/><text x={t.x} y={t.y+3} fontSize={9} textAnchor="middle" fill="currentColor">{s.slice(0,3)}</text></g>;})}
 {c.positions.map((p,i)=>{const a=point(p.longitude,108),b=point(p.longitude,48+i*5);return <g key={p.body}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" opacity={.45}/><circle cx={b.x} cy={b.y} r={4} fill="#d6bd87"/><text x={b.x} y={b.y-6} textAnchor="middle" fontSize={8} fill="currentColor">{p.body.slice(0,2)}</text></g>;})}
 </svg><div className="omega-cards">{c.positions.map(p=><article key={p.body}><h4>{p.body}</h4><p>{p.sign} {p.degree.toFixed(2)}°</p><small>Longitude {p.longitude.toFixed(3)}° · latitude {p.latitude.toFixed(3)}°</small></article>)}</div><p>Lunar phase angle: {c.lunarPhaseAngle.toFixed(2)}° (0° new, 180° full).</p><h4>Conventional aspects · 6° orb</h4>{c.aspects.length?c.aspects.map(a=><p key={a.a+a.b+a.name}>{a.a} · {a.name} · {a.b} (orb {a.orb.toFixed(2)}°)</p>):<p>No major aspects within this orb.</p>}<button type="button" onClick={save}>Export private ASTRA chart</button></>}
 <small>Geocentric true ecliptic of date; not a topocentric chart. No houses, ascendant, lunar nodes, sidereal ayanamsha or Human Design gates are calculated here. <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine (MIT)</a>.</small></section>;
}
