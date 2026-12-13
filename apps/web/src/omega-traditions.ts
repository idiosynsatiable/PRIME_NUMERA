import {SearchSunLongitude} from "astronomy-engine";
import {calculateSky,calculateAngles,normalizeLongitude,zodiacSector,TROPICAL_SIGNS,type ObserverCoordinates} from "./omega-astra";
import {resolveBirthTime} from "./omega-birth";
import {gregorianToJdn} from "./omega-research";
import {dateParts} from "./omega-engine";
import {trueNode} from "./omega-genesis";
const mod=(n:number,m:number)=>((n%m)+m)%m;
export const STEMS=["Jia","Yi","Bing","Ding","Wu","Ji","Geng","Xin","Ren","Gui"] as const;
export const BRANCHES=["Zi","Chou","Yin","Mao","Chen","Si","Wu","Wei","Shen","You","Xu","Hai"] as const;
const ANIMALS=["Rat","Ox","Tiger","Rabbit","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"] as const;
const ELEMENTS=["Wood","Fire","Earth","Metal","Water"] as const;
export const SOLAR_TERMS=["Chunfen","Qingming","Guyu","Lixia","Xiaoman","Mangzhong","Xiazhi","Xiaoshu","Dashu","Liqiu","Chushu","Bailu","Qiufen","Hanlu","Shuangjiang","Lidong","Xiaoxue","Daxue","Dongzhi","Xiaohan","Dahan","Lichun","Yushui","Jingzhe"] as const;
function pillar(stem:number,branch:number){const s=mod(stem,10),b=mod(branch,12);return {stem:STEMS[s]!,branch:BRANCHES[b]!,stemIndex:s,branchIndex:b,animal:ANIMALS[b]!,element:ELEMENTS[Math.floor(s/2)]!,polarity:s%2===0?"Yang":"Yin"};}
export function solarTermYear(year:number){
 if(!Number.isInteger(year)||year<1900||year>2100)throw new RangeError("Solar terms support 1900–2100.");
 const start=new Date(Date.UTC(year,0,1));
 return Array.from({length:24},(_,i)=>{const index=(19+i)%24;const event=SearchSunLongitude(index*15,start,370);if(!event)throw new Error("Solar term unavailable.");return {term:SOLAR_TERMS[index]!,longitude:index*15,utc:event.date.toISOString()};}).sort((a,b)=>a.utc.localeCompare(b.utc));
}
export function calculateBazi(date:string,time:string,zone:string,utc:string,dayBoundary:"midnight"|"zi"="midnight"){
 const resolved=resolveBirthTime(date,time,zone);if(!resolved.candidates.includes(utc))throw new RangeError("UTC instant must match supplied local date, time and zone.");
 if(!["midnight","zi"].includes(dayBoundary))throw new RangeError("Unknown day boundary.");
 const {year,month}=dateParts(date),sky=calculateSky(utc),lon=sky.positions[0]!.longitude;
 const solarYear=year-Number(month<=2&&lon>=270&&lon<315);
 const yearIndex=mod(solarYear-4,60),monthIndex=Math.floor(normalizeLongitude(lon-315)/30),hour=Number(time.slice(0,2));
 const dayIndex=mod(gregorianToJdn(date)+49+Number(dayBoundary==="zi"&&hour===23),60),hourBranch=Math.floor((hour+1)%24/2);
 const yearP=pillar(yearIndex,yearIndex),monthP=pillar((yearP.stemIndex%5)*2+2+monthIndex,monthIndex+2),dayP=pillar(dayIndex,dayIndex),hourP=pillar((dayP.stemIndex%5)*2+hourBranch,hourBranch);
 return {version:"dragon-bazi-v1",utc,localDate:date,localTime:time,zone,solarYear,solarLongitude:lon,solarTerm:SOLAR_TERMS[Math.floor(lon/15)]!,dayBoundary,timeConvention:"Local civil time; no apparent solar time correction",pillars:[{label:"Year",...yearP},{label:"Month",...monthP},{label:"Day",...dayP},{label:"Hour",...hourP}],dayMaster:{stem:dayP.stem,element:dayP.element,polarity:dayP.polarity}};
}
export const NAKSHATRAS=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"] as const;
export const DASHA=[["Ketu",7],["Venus",20],["Sun",6],["Moon",10],["Mars",7],["Rahu",18],["Jupiter",16],["Saturn",19],["Mercury",17]] as const;
export function siderealPosition(tropical:number,offset:number){
 if(!Number.isFinite(tropical)||!Number.isFinite(offset)||offset<0||offset>=360)throw new RangeError("Supply an explicit sidereal offset in degrees, 0–<360.");
 const longitude=normalizeLongitude(tropical-offset),part=Math.floor(longitude*3/10),nakshatraIndex=Math.floor(part/4),pada=part%4+1;
 return {longitude,...zodiacSector(longitude),nakshatra:NAKSHATRAS[nakshatraIndex]!,nakshatraIndex,pada,navamsa:TROPICAL_SIGNS[part%12]!};
}
export function vimshottari(siderealMoon:number){
 const m=siderealPosition(siderealMoon,0),width=360/27,remaining=1-(m.longitude-m.nakshatraIndex*width)/width,first=m.nakshatraIndex%9;
 let age=0;return Array.from({length:9},(_,i)=>{const [lord,years]=DASHA[(first+i)%9]!;const duration=i===0?years*remaining:years;const startAge=age;age+=duration;return {lord,durationYears:duration,startAge,endAge:age};});
}
/** Display convention only. Map each relative age from the same epoch so rounding never accumulates. */
export function projectAges<T extends {startAge:number;endAge:number}>(utc:string, periods:readonly T[]) {
 const origin=Date.parse(utc);
 if(!Number.isFinite(origin)||new Date(origin).toISOString()!==utc) throw new RangeError("Use a resolved UTC instant.");
 const at=(age:number)=>new Date(origin+Math.round(age*365.2425*86400000)).toISOString();
 return periods.map(p=>{
  if(!Number.isFinite(p.startAge)||!Number.isFinite(p.endAge)||p.startAge<0||p.endAge<p.startAge||p.endAge>200)throw new RangeError("Invalid relative age.");
  return {...p,startUtc:at(p.startAge),endUtc:at(p.endAge)};
 });
}
export function calculateVedic(utc:string,offset:number,coordinates:ObserverCoordinates|null=null){
 const chart=calculateSky(utc),node=trueNode(utc),angles=coordinates?calculateAngles(utc,coordinates):null;
 const points=[...chart.positions.filter(p=>!["Uranus","Neptune","Pluto"].includes(p.body)).map(p=>({body:p.body,longitude:p.longitude})),{body:"Rahu",longitude:node},{body:"Ketu",longitude:node+180},...(angles?[{body:"Lagna",longitude:angles.ascendant.longitude}]:[])].map(p=>({body:p.body,...siderealPosition(p.longitude,offset)}));
 return {version:"astra-vedic-offset-v1",utc,offset,offsetConvention:"User-supplied offset at the birth instant; not an automatically calculated Lahiri ayanamsha.",points,dasha:projectAges(utc,vimshottari(points.find(p=>p.body==="Moon")!.longitude)),dashaConvention:"Display projection from birth UTC at 365.2425 days per symbolic year. Intervals exclude the ending instant."};
}

export const HIDDEN_STEMS=[[9],[5,9,7],[0,2,4],[1],[4,1,9],[2,4,6],[3,5],[5,3,1],[6,8,4],[7],[4,7,3],[8,0]] as const;
const GODS=[["Friend","Rob Wealth"],["Eating God","Hurting Officer"],["Indirect Wealth","Direct Wealth"],["Seven Killings","Direct Officer"],["Indirect Resource","Direct Resource"]] as const;
export function tenGod(dayStem:number,targetStem:number){
 if(![dayStem,targetStem].every(x=>Number.isInteger(x)&&x>=0&&x<10))throw new RangeError("Invalid stem index.");
 return GODS[mod(Math.floor(targetStem/2)-Math.floor(dayStem/2),5)]![Number(dayStem%2!==targetStem%2)]!;
}
export function baziRelationships(chart:ReturnType<typeof calculateBazi>){
 const day=chart.pillars[2]!.stemIndex;
 return chart.pillars.map(p=>({label:p.label,visible:{stem:p.stem,relation:p.label==="Day"?"Day Master":tenGod(day,p.stemIndex)},hidden:HIDDEN_STEMS[p.branchIndex]!.map(s=>({stem:STEMS[s]!,relation:tenGod(day,s)}))}));
}
export function luckPillars(chart:ReturnType<typeof calculateBazi>,direction:"forward"|"reverse"){
 if(direction!=="forward"&&direction!=="reverse")throw new RangeError("Choose an explicit direction.");
 const instant=Date.parse(chart.utc),sign=direction==="forward"?1:-1;
 // Search month-start solar crossings (315°, 345°, 15° ...), not mid-month terms.
 const start=new Date(instant-40*86400000);
 const events=Array.from({length:12},(_,i)=>{const longitude=mod(315+i*30,360);const first=SearchSunLongitude(longitude,start,81);return first?{longitude,utc:first.date.toISOString(),ms:first.date.getTime()}:null;}).filter(x=>x!==null);
 const next=events.filter(x=>sign*(x.ms-instant)>=0).sort((a,b)=>Math.abs(a.ms-instant)-Math.abs(b.ms-instant))[0];
 if(!next)throw new Error("Adjacent month-start solar term unavailable.");
 const days=Math.abs(next.ms-instant)/86400000,startingAge=days/3,month=chart.pillars[1]!,day=chart.pillars[2]!.stemIndex;
 return {version:"dragon-dayun-v1",direction,boundaryUtc:next.utc,boundaryTerm:SOLAR_TERMS[Math.floor(next.longitude/15)]!,distanceDays:days,startingAge,convention:"Explicit direction, adjacent Jie instant, three elapsed days per symbolic year; not a forecast.",periods:Array.from({length:10},(_,i)=>{const p=pillar(month.stemIndex+sign*(i+1),month.branchIndex+sign*(i+1));return {...p,startAge:startingAge+10*i,endAge:startingAge+10*(i+1),relation:tenGod(day,p.stemIndex)};})};
}
