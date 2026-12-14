import { useMemo } from "react";
import { describeCandidate } from "./omega-birth";
import { AstronomicalChart } from "./omega-astra-ui";
import { resolveSharedBirth,type BirthControl } from "./omega-personal-atlas";

export function BirthTimeLab({date,birth,updateBirth}:{date:string}&BirthControl) {
 const {time,zone,latitude:lat,longitude:lon}=birth;
 const zones = useMemo(() => typeof Intl.supportedValuesOf === "function"
   ? Intl.supportedValuesOf("timeZone") : [], []);
 const result=useMemo(()=>resolveSharedBirth(date,birth),[date,birth]);
 return <details><summary>Exact chart preparation · birth time and location</summary>
   <p>Shared session-local inputs for ASTRA, GENESIS, DRAGON and Vedic. This resolves UTC instants and enables local geocentric astronomical calculations. Coordinates are optional and enable horizon angles and house conventions.</p>
   <label>Birth time<input type="time" value={time} onChange={e=>updateBirth({time:e.target.value})}/></label>
   <label>IANA timezone<input list="birth-zones" placeholder="America/Chicago" value={zone} maxLength={100} onChange={e=>updateBirth({zone:e.target.value})}/></label>
   <datalist id="birth-zones"><option value="UTC"/>{zones.map(z => <option key={z} value={z}/>)}</datalist>
   <small>Use the timezone of the birthplace. Enter decimal degrees with negative numbers for south or west.</small>
   <label>Latitude<input inputMode="decimal" value={lat} maxLength={20} onChange={e=>updateBirth({latitude:e.target.value})}/></label>
   <label>Longitude<input inputMode="decimal" value={lon} maxLength={20} onChange={e=>updateBirth({longitude:e.target.value})}/></label>
   <div aria-live="polite">{result.timeError?<p>{result.timeError}</p>:<><p>{result.status==="unknown"?"Birth time not supplied. Time-dependent chart results remain unknown.":result.status==="nonexistent"?"This wall time did not occur in the selected zone. Check the birth record.":result.status==="ambiguous"?"Two or more UTC interpretations exist. Do not choose without additional evidence.":"One UTC interpretation found."}</p>{result.candidates.map(x=><p key={x}><strong>{describeCandidate(date,time,x)}</strong> · <code>{x}</code></p>)}{result.coordinates&&<p>Coordinates validated: {result.coordinates.latitude}, {result.coordinates.longitude}</p>}</>}</div>
   {!result.timeError&&<AstronomicalChart candidates={result.candidates??[]} coordinates={result.coordinates} choice={birth.confirmedUtc} setChoice={confirmedUtc=>updateBirth({confirmedUtc})} houseSystem={birth.houseSystem} setHouseSystem={houseSystem=>updateBirth({houseSystem})}/>}
   {result.coordinateError&&<p role="alert">{result.coordinateError}</p>}
   <small>Uses this browser's IANA timezone data and offset sampling for 1900–2100. Historical timezone datasets differ; historical timezone accuracy is not independently certified. These fields are not automatically saved; the explicit private ASTRA export includes the resolved instant and optional coordinates.</small>
 </details>;
}
