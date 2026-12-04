import {Body,Ecliptic,GeoVector,SunPosition,EclipticGeoMoon,MoonPhase} from "astronomy-engine";
export const EPHEMERIS_VERSION="astronomy-engine@2.1.19";
export const TROPICAL_SIGNS=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"] as const;
export const normalizeLongitude=(n:number)=>((n%360)+360)%360;
export function angularDistance(a:number,b:number){const x=normalizeLongitude(a-b);return Math.min(x,360-x);}
export function zodiacSector(longitude:number){if(!Number.isFinite(longitude))throw new RangeError("Invalid longitude.");const n=normalizeLongitude(longitude),index=Math.floor(n/30);return {sign:TROPICAL_SIGNS[index]!,degree:n-index*30};}
const PLANETS=[Body.Mercury,Body.Venus,Body.Mars,Body.Jupiter,Body.Saturn,Body.Uranus,Body.Neptune,Body.Pluto] as const;
export type SkyPosition={body:string;longitude:number;latitude:number;sign:string;degree:number;method:string};
export function calculateSky(utc:string){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(utc))throw new RangeError("Use a resolved ISO UTC timestamp.");
 const date=new Date(utc);if(!Number.isFinite(date.getTime())||date.toISOString()!==utc||date.getUTCFullYear()<1899||date.getUTCFullYear()>2101)throw new RangeError("Invalid or out-of-range UTC instant.");
 const sun=SunPosition(date),moon=EclipticGeoMoon(date);
 const make=(body:string,lon:number,lat:number,method:string):SkyPosition=>({body,longitude:normalizeLongitude(lon),latitude:lat,...zodiacSector(lon),method});
 const positions=[make("Sun",sun.elon,sun.elat,"SunPosition: apparent geocentric true ecliptic of date"),make("Moon",moon.lon,moon.lat,"EclipticGeoMoon: geocentric true ecliptic of date"),...PLANETS.map(body=>{const p=Ecliptic(GeoVector(body,date,true));return make(body,p.elon,p.elat,"GeoVector with aberration, transformed to true ecliptic of date");})];
 const aspects:{a:string;b:string;name:string;separation:number;orb:number}[]=[];
 for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
  const a=positions[i]!,b=positions[j]!,separation=angularDistance(a.longitude,b.longitude);
  for(const [name,angle] of [["Conjunction",0],["Sextile",60],["Square",90],["Trine",120],["Opposition",180]] as const){const orb=Math.abs(separation-angle);if(orb<=6)aspects.push({a:a.body,b:b.body,name,separation,orb});}
 }
 return {version:EPHEMERIS_VERSION,utc,frame:"geocentric true ecliptic of date",zodiac:"tropical equal 30-degree sectors",positions,lunarPhaseAngle:MoonPhase(date),aspectOrb:6,aspects};
}
