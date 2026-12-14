import {houseFor} from "./omega-transits";
import {resolveBirthTime,validateCoordinates} from "./omega-birth";
import {calculateSky,calculateAngles,houseCusps,type HouseSystem} from "./omega-astra";
import {calculateGenesis} from "./omega-genesis";
import {calculateBazi,calculateVedic} from "./omega-traditions";
export type BirthContext={time:string;zone:string;latitude:string;longitude:string;confirmedUtc:string;ayanamsha:string;dayBoundary:"midnight"|"zi";houseSystem:HouseSystem};
export const EMPTY_BIRTH:BirthContext={time:"",zone:"",latitude:"",longitude:"",confirmedUtc:"",ayanamsha:"",dayBoundary:"midnight",houseSystem:"whole-sign"};
export type BirthControl={birth:BirthContext;updateBirth:(patch:Partial<BirthContext>)=>void};
export function patchBirth(current:BirthContext,patch:Partial<BirthContext>):BirthContext{
 const next={...current,...patch};if(next.time!==current.time||next.zone!==current.zone)next.confirmedUtc="";return next;
}
export function resolveSharedBirth(date:string,birth:BirthContext){
 let candidates:string[]=[],status="unknown",timeError="",coordinateError="";
 try{const r=resolveBirthTime(date,birth.time,birth.zone);candidates=r.candidates;status=r.status;}catch(e){timeError=e instanceof Error?e.message:"Invalid birth time";}
 let coordinates:ReturnType<typeof validateCoordinates>=null;
 try{coordinates=validateCoordinates(birth.latitude,birth.longitude);}catch(e){coordinateError=e instanceof Error?e.message:"Invalid coordinates";}
 const utc=candidates.length===1?candidates[0]!:candidates.includes(birth.confirmedUtc)?birth.confirmedUtc:"";
 return {utc,candidates,status,timeError,coordinateError,coordinates};
}
function attempt<T>(fn:()=>T){try{return {value:fn(),error:""};}catch(e){return {value:null,error:e instanceof Error?e.message:"Calculation failed"};}}
export function buildPersonalAtlas(date:string,birth:BirthContext){
 const r=resolveSharedBirth(date,birth);
 const astra=r.utc?attempt(()=>{const chart=calculateSky(r.utc),angles=r.coordinates?calculateAngles(r.utc,r.coordinates):null;const houses=angles?houseCusps(angles.ascendant.longitude,birth.houseSystem):[];return {...chart,angles,houses,placements:chart.positions.map(p=>({body:p.body,house:houseFor(p.longitude,houses[0]?.longitude)})),houseSystem:angles?birth.houseSystem:null};}):null;
 const genesis=r.utc?attempt(()=>calculateGenesis(r.utc)):null;
 const dragon=r.utc?attempt(()=>calculateBazi(date,birth.time,birth.zone,r.utc,birth.dayBoundary)):null;
 const vedic=r.utc&&birth.ayanamsha.trim()&&/^\d+(?:\.\d+)?$/.test(birth.ayanamsha)?attempt(()=>calculateVedic(r.utc,Number(birth.ayanamsha),r.coordinates)):null;
 return {schemaVersion:1,date,resolution:r,astra,genesis,dragon,vedic,notice:"Astronomical coordinates and traditional classifications are distinct; shared inputs and derived values are not independent evidence."};
}
