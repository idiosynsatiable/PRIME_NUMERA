import { JournalVault } from "./omega-vault-ui";
import { analyzeFortunaStudy, analyzeFortunaTiming } from "./omega-research";
import { useMemo,useState } from "react";
import { FIXED_MONTHS,FIXED_WEEKDAYS,toFixed,fromFixed,fixedExtra,fixedLabel,isLeap,yearDates,parseFavorites,datePatterns,dozenal,MODEL_VERSION,summarizeObservations,makeResearchPlan,inStudy,type ResearchPlan,type Observation } from "./omega-calendar";
export function CalendarLab({birth,personalNumbers,name,system}:{birth:string;personalNumbers:number[];name:string;system:string}){
 const [target,setTarget]=useState(birth),[year,setYear]=useState(2027),[month,setMonth]=useState(1);
 const [frame,setFrame]=useState<"gregorian"|"fixed">("fixed");
 const [favorites,setFavorites]=useState("3, 6, 9, 12, 13, 28");
 const [integer,setInteger]=useState("28"),[rating,setRating]=useState(3);
 const [records,setRecords]=useState<Observation[]>([]);
 const [studyStart,setStudyStart]=useState("2027-01-01"),[studyEnd,setStudyEnd]=useState("2027-12-31"),[plan,setPlan]=useState<ResearchPlan|null>(null),[planError,setPlanError]=useState("");
 const today=new Date().toISOString().slice(0,10);
 const config=useMemo(()=>{try{return {favorites:parseFavorites(favorites),error:""};}catch(e){return {favorites:[],error:e instanceof Error?e.message:"Invalid favorites"};}},[favorites]);
 const selected=useMemo(()=>{try{return toFixed(target);}catch{return null;}},[target]);
 const rows=useMemo(()=>!config.error&&Number.isInteger(year)&&year>=1&&year<=9999?yearDates(year).map(date=>datePatterns(birth,date,config.favorites,frame,personalNumbers)):[],[birth,year,config,frame,personalNumbers]);
 const pattern=selected&&!config.error?datePatterns(birth,target,config.favorites,frame,personalNumbers):null;
 const validYear=Number.isInteger(year)&&year>=1&&year<=9999;
 const matchingRecords=records.filter(r=>r.frame===frame&&r.favorites.join(",")===config.favorites.join(",")&&r.personalNumbers.join(",")===personalNumbers.join(","));
 const summary=summarizeObservations(matchingRecords);
 const studyRecords=useMemo(()=>plan?records.filter(r=>r.frame===plan.frame&&r.favorites.join(",")===plan.favorites.join(",")&&r.personalNumbers.join(",")===plan.personalNumbers.join(",")&&r.recordedAt>=plan.registeredAt&&inStudy(plan,r.date,r.recordedAt.slice(0,10))):[],[plan,records]);
 const [analysisRequested,setAnalysisRequested]=useState(false);
 const stats=useMemo(()=>analysisRequested?analyzeFortunaStudy(studyRecords):null,[analysisRequested,studyRecords]);
 const timing=useMemo(()=>analysisRequested?analyzeFortunaTiming(studyRecords):null,[analysisRequested,studyRecords]);
 function exportData(){const blob=new Blob([JSON.stringify({version:MODEL_VERSION,frame,favorites:config.favorites,personalNumbers,year,rows,researchPlan:plan,observations:records,exploratoryAnalysis:stats?.comparisons.find(result=>result.primary)?.randomization??null,studyAnalysis:stats,timingSensitivity:timing},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="numera-fortuna-private.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <section aria-label="CHRONOS and FORTUNA calendar laboratory">
 <h3>CHRONOS Ω · 13 × 28 calendar</h3><p>International Fixed Calendar: 13 equal months, 52 regular weeks, 364 regular days. Year Day and Leap Day are outside its weekday cycle. Four 91-day analytical quarters are a separate overlay, not four groups of whole months.</p>
 <label>Gregorian date<input aria-label="Gregorian date" type="date" min="0001-01-01" max="9999-12-31" value={target} onChange={e=>setTarget(e.target.value)}/></label>
 {selected&&<div className="omega-cards"><article><h4>Fixed calendar equivalent</h4><strong>{fixedLabel(selected)}</strong>{selected.kind==="regular"?<p>{FIXED_WEEKDAYS[selected.weekday]} · regular day {selected.ordinal}/364 · week {selected.week} · analytical quarter {selected.quarter}, day {selected.quarterDay}</p>:<p>Intercalary day · no fixed weekday or analytical quarter</p>}</article></div>}
 <p>Birth date equivalent: {fixedLabel(toFixed(birth))}. Fixed weekday names are not Gregorian weekdays.</p>
 <label>Calendar year<input aria-label="Calendar year" type="number" min={1} max={9999} value={year||""} onChange={e=>setYear(Number(e.target.value))}/></label>
 <label>Fixed month<select aria-label="Fixed month" value={month} onChange={e=>setMonth(Number(e.target.value))}>{FIXED_MONTHS.map((m,i)=><option key={m} value={i+1}>{i+1}. {m}</option>)}</select></label>
 {validYear&&<><div className="omega-fixed-grid">{FIXED_WEEKDAYS.map(w=><span key={w}>{w.slice(0,3)}</span>)}{Array.from({length:28},(_,i)=>{const date=fromFixed(year,month,i+1);return <button key={date} type="button" aria-label={FIXED_MONTHS[month-1]+" "+(i+1)+", Gregorian "+date} aria-pressed={target===date} onClick={()=>setTarget(date)}>{i+1}</button>;})}</div><div className="actions"><button type="button" onClick={()=>setTarget(fixedExtra(year,"year-day"))}>Year Day</button>{isLeap(year)&&<button type="button" onClick={()=>setTarget(fixedExtra(year,"leap-day"))}>Leap Day</button>}</div></>}
 <h3>Base twelve / dozenal laboratory</h3><label>Decimal integer<input aria-label="Decimal integer" value={integer} maxLength={100} inputMode="numeric" onChange={e=>setInteger(e.target.value)}/></label>{/^\d{1,100}$/.test(integer)&&<p>Base twelve: <strong>{dozenal(integer)}</strong> (A = ten, B = eleven)</p>}
 <h3>FORTUNA Ω · transparent pattern research</h3><p>Count selected date patterns, not luck. All rules have equal weight and overlap; a score is not a probability, prediction or advice. Calendar choice changes some matches.</p>
 <label>Favorite numbers<input aria-label="Favorite numbers" value={favorites} maxLength={1600} onChange={e=>setFavorites(e.target.value)}/></label>{config.error&&<p role="alert">{config.error}</p>}
 <label>Calendar for pattern rules<select aria-label="Calendar for pattern rules" value={frame} onChange={e=>setFrame(e.target.value as typeof frame)}><option value="fixed">13 × 28 fixed calendar</option><option value="gregorian">Gregorian calendar</option></select></label>
 <p>Core personal numbers: {personalNumbers.join(", ")||"Not available for this profile"}.</p>
 {pattern&&<><h4>Selected date: {pattern.score}/7 rule matches</h4><p>{pattern.matches.join(" · ")||"No selected rules matched"}</p><p>Gregorian date root: {pattern.root} · Gregorian personal day: {pattern.personalDay}</p></>}
 {rows.length>0&&<><h4>Yearly rule-match distribution</h4><div className="omega-cards">{Array.from({length:8},(_,score)=><article key={score}><h4>{score} matches</h4><strong>{rows.filter(r=>r.score===score).length}</strong><p>days</p></article>)}</div><details><summary>Browse every day of {year}</summary><div style={{maxHeight:"24rem",overflow:"auto"}}>{rows.map(r=><button key={r.date} type="button" style={{display:"block",width:"100%",textAlign:"left"}} onClick={()=>setTarget(r.date)}>{r.date} · {fixedLabel(r.fixed)} · {r.score}/7</button>)}</div></details></>}
 <h3>Observation journal</h3><p>Optional subjective ratings, not predictions. Entries stay in memory while this profile is open, including tab switches. Export before leaving. This prototype does not establish statistical significance.</p><details><summary>Register a future research plan</summary><p>Freeze calendar choice, favorite numbers, core numbers and the 4-match threshold before collecting future observations. This is a local, exportable plan, not a public preregistration service.</p><label>Study start<input type="date" value={studyStart} disabled={!!plan} onChange={e=>setStudyStart(e.target.value)}/></label><label>Study end<input type="date" value={studyEnd} disabled={!!plan} onChange={e=>setStudyEnd(e.target.value)}/></label><button type="button" disabled={!!plan||!!config.error} onClick={()=>{try{setPlan(makeResearchPlan(studyStart,studyEnd,new Date().toISOString(),frame,config.favorites,personalNumbers));setPlanError("");}catch(e){setPlanError(e instanceof Error?e.message:"Invalid plan");}}}>Freeze research plan</button>{planError&&<p role="alert">{planError}</p>}{plan&&<p>Frozen: {plan.startDate} to {plan.endDate} · {plan.frame} · {studyRecords.length} qualifying observations. Export to retain the plan.</p>}</details><label>Observed day rating<select aria-label="Observed day rating" value={rating} onChange={e=>setRating(Number(e.target.value))}>{[1,2,3,4,5].map(x=><option key={x} value={x}>{x} / 5</option>)}</select></label>
 <button type="button" disabled={!pattern||target>today||records.some(r=>r.date===target)||records.length>=366} onClick={()=>{if(pattern)setRecords([...records,{date:target,rating,score:pattern.score,model:MODEL_VERSION,frame,favorites:config.favorites,personalNumbers,recordedAt:new Date().toISOString()}]);}}>Record observation</button>
 <p>{records.length} observations this session. Matching current model: {matchingRecords.length}. Descriptive averages: 4+ matches {summary.higherMean?.toFixed(2)??"N/A"} (n={summary.higherCount}); fewer than 4 matches {summary.lowerMean?.toFixed(2)??"N/A"} (n={summary.lowerCount}).</p>
 <button type="button" disabled={!plan} onClick={()=>setAnalysisRequested(true)}>Run exploratory randomization</button>
 {stats&&<section aria-label="Exploratory study results">
  <h4>Exploratory study results</h4>
  <p>The frozen comparison uses four matches. The three- and five-match comparisons check sensitivity to the threshold. Each baseline is the mean rating for dates below that threshold.</p>
  <p>Each test uses 1,999 shuffles with seed 28,491. Holm adjustment covers all three comparisons. Shuffling assumes interchangeable ratings. Nearby dates may have related ratings, so treat p-values as exploratory.</p>
  <div className="omega-cards">{stats.comparisons.map(result=><article key={result.threshold}>
   <h5>{result.threshold}+ matches{result.primary?" · primary":""}</h5>
   <p>At or above threshold: {result.higherMean?.toFixed(2)??"N/A"} (n={result.higherCount}) · baseline: {result.lowerMean?.toFixed(2)??"N/A"} (n={result.lowerCount})</p>
   {result.randomization&&result.adjustedPValue!==null
    ? <p>Mean difference: {result.randomization.meanDifference.toFixed(3)} rating points · p={result.randomization.pValue.toFixed(4)} · Holm-adjusted p={result.adjustedPValue.toFixed(4)}</p>
    : <p>At least five qualifying observations per group are required for a test.</p>}
  </article>)}</div>
  {timing&&<details>
   <summary>Timing sensitivity</summary>
   <p>This check keeps ratings in order and rotates their alignment with the dates. It counts how many alignments produce a difference at least as large as the observed one. The fraction describes these alignments and can reflect trends or cycles in the data.</p>
   {!timing.contiguous?<p>Timing sensitivity requires observations on consecutive days.</p>:<ul>{timing.comparisons.map(({threshold,result})=><li key={threshold}>
    {threshold}+ matches · {result?`${result.asExtreme} of ${result.alignments} alignments (${(100*result.fraction).toFixed(1)}%)`:'Need at least five observations per group'}
   </li>)}</ul>}
  </details>}
 </section>}
 <JournalVault data={{schema:1,profile:{name,birth,system},records,plan}} onRestore={d=>{setRecords(d.records);setPlan(d.plan);setAnalysisRequested(false);if(d.plan){setFrame(d.plan.frame);setFavorites(d.plan.favorites.join(", "));setStudyStart(d.plan.startDate);setStudyEnd(d.plan.endDate);}}}/>
 <button type="button" disabled={!!config.error||!validYear} onClick={exportData}>Export private calendar research</button><button type="button" onClick={()=>setRecords([])}>Clear observations</button>
 </section>;
}
