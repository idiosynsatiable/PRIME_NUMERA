import {Body,Ecliptic,GeoVector,SunPosition,EclipticGeoMoon,MoonPhase,MakeTime,RotateVector,Rotation_ECT_EQD,Vector,SiderealTime} from "astronomy-engine";
export const EPHEMERIS_VERSION="astronomy-engine@2.1.19";
export const TROPICAL_SIGNS=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"] as const;
export const normalizeLongitude=(n:number)=>((n%360)+360)%360;
export function angularDistance(a:number,b:number){const x=normalizeLongitude(a-b);return Math.min(x,360-x);}
export function zodiacSector(longitude:number){if(!Number.isFinite(longitude))throw new RangeError("Invalid longitude.");const n=normalizeLongitude(longitude),index=Math.floor(n/30);return {sign:TROPICAL_SIGNS[index]!,degree:n-index*30};}
const PLANETS=[Body.Mercury,Body.Venus,Body.Mars,Body.Jupiter,Body.Saturn,Body.Uranus,Body.Neptune,Body.Pluto] as const;
export type SkyPosition={body:string;longitude:number;latitude:number;sign:string;degree:number;method:string};
function utcDate(utc:string){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(utc))throw new RangeError("Use a resolved ISO UTC timestamp.");
 const date=new Date(utc);if(!Number.isFinite(date.getTime())||date.toISOString()!==utc||date.getUTCFullYear()<1899||date.getUTCFullYear()>2101)throw new RangeError("Invalid or out-of-range UTC instant.");
 return date;
}
export function calculateSky(utc:string){
 const date=utcDate(utc),sun=SunPosition(date),moon=EclipticGeoMoon(date);
 const make=(body:string,lon:number,lat:number,method:string):SkyPosition=>({body,longitude:normalizeLongitude(lon),latitude:lat,...zodiacSector(lon),method});
 const positions=[make("Sun",sun.elon,sun.elat,"SunPosition: apparent geocentric true ecliptic of date"),make("Moon",moon.lon,moon.lat,"EclipticGeoMoon: geocentric true ecliptic of date"),...PLANETS.map(body=>{const p=Ecliptic(GeoVector(body,date,true));return make(body,p.elon,p.elat,"GeoVector with aberration, transformed to true ecliptic of date");})];
 const aspects:{a:string;b:string;name:string;separation:number;orb:number}[]=[];
 for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
  const a=positions[i]!,b=positions[j]!,separation=angularDistance(a.longitude,b.longitude);
  for(const [name,angle] of [["Conjunction",0],["Sextile",60],["Square",90],["Trine",120],["Opposition",180]] as const){const orb=Math.abs(separation-angle);if(orb<=6)aspects.push({a:a.body,b:b.body,name,separation,orb});}
 }
 return {version:EPHEMERIS_VERSION,utc,frame:"geocentric true ecliptic of date",zodiac:"tropical equal 30-degree sectors",positions,lunarPhaseAngle:MoonPhase(date),aspectOrb:6,aspects};
}

export type ObserverCoordinates={latitude:number;longitude:number};
export type HouseSystem="equal"|"whole-sign";
/** Intersections of the ecliptic with the local geometric horizon and upper meridian.
 * No atmospheric refraction. At polar or degenerate configurations we return no ascendant.
 */
export function calculateAngles(utc:string,{latitude,longitude}:ObserverCoordinates){
 const date=utcDate(utc);
 if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)throw new RangeError("Invalid observer coordinates.");
 if(Math.abs(latitude)===90)return null;
 const rad=Math.PI/180,theta=(SiderealTime(date)*15+longitude)*rad,phi=latitude*rad;
 const time=MakeTime(date),rotation=Rotation_ECT_EQD(time),x=RotateVector(rotation,new Vector(1,0,0,time)),y=RotateVector(rotation,new Vector(0,1,0,time));
 const east=[-Math.sin(theta),Math.cos(theta),0] as const;
 const zenith=[Math.cos(phi)*Math.cos(theta),Math.cos(phi)*Math.sin(theta),Math.sin(phi)] as const;
 const meridian=[Math.cos(theta),Math.sin(theta),0] as const;
 const dot=(v:Vector,n:readonly number[])=>v.x*n[0]!+v.y*n[1]!+v.z*n[2]!;
 function intersection(normal:readonly number[],positive:readonly number[]){
  const a=dot(x,normal),b=dot(y,normal);if(Math.hypot(a,b)<1e-10)return null;
  let lambda=Math.atan2(-a,b);const side=dot(x,positive)*Math.cos(lambda)+dot(y,positive)*Math.sin(lambda);
  if(Math.abs(side)<1e-10)return null;
  if(side<0)lambda+=Math.PI;
  const longitude=normalizeLongitude(lambda/rad);return {longitude,...zodiacSector(longitude)};
 }
 const ascendant=intersection(zenith,east),midheaven=intersection(east,meridian);
 if(!ascendant||!midheaven)return null;
 return {ascendant,midheaven,descendant:zodiacSector(ascendant.longitude+180),imumCoeli:zodiacSector(midheaven.longitude+180),method:"True ecliptic of date, geometric eastern horizon and upper meridian; GAST plus east-positive longitude."};
}
export function houseCusps(ascendant:number,system:HouseSystem){
 if(!Number.isFinite(ascendant)||!["equal","whole-sign"].includes(system))throw new RangeError("Invalid house system or ascendant.");
 const origin=system==="equal"?normalizeLongitude(ascendant):Math.floor(normalizeLongitude(ascendant)/30)*30;
 return Array.from({length:12},(_,i)=>{const longitude=normalizeLongitude(origin+30*i);return {house:i+1,longitude,...zodiacSector(longitude)};});
}
