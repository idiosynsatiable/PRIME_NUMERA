import {angularDistance, calculateSky, normalizeLongitude, type SkyPosition} from "./omega-astra";

const angles = [[0,"Conjunction"],[60,"Sextile"],[90,"Square"],[120,"Trine"],[180,"Opposition"]] as const;
type Placement = Pick<SkyPosition,"body"|"longitude">;

/** Both supported systems are consecutive 30° arcs. A cusp belongs to its new house. */
export function houseFor(longitude:number, first:number | undefined) {
  if(first===undefined) return null;
  if(!Number.isFinite(longitude) || !Number.isFinite(first)) throw new RangeError("Invalid house coordinates.");
  return 1+Math.floor(normalizeLongitude(longitude-first)/30);
}

export function motion(before:number, after:number) {
  if(!Number.isFinite(before)||!Number.isFinite(after)) throw new RangeError("Invalid motion samples.");
  const rate=normalizeLongitude(after-before+180)-180;
  return {degreesPerDay:rate, direction:Math.abs(rate)<.001?"Near stationary":rate<0?"Retrograde":"Direct"};
}

export function contacts(natal:readonly Placement[], moving:readonly Placement[], orb:number) {
  if(!Number.isFinite(orb)||orb<0||orb>6) throw new RangeError("Choose an orb between 0 and 6 degrees.");
  const hits=[];
  for(const m of moving) for(const n of natal) {
    const separation=angularDistance(m.longitude,n.longitude);
    if(!Number.isFinite(separation)) throw new RangeError("Invalid longitude.");
    for(const [angle,name] of angles) {
      const difference=Math.abs(separation-angle);
      if(difference<=orb) hits.push({moving:m.body,natal:n.body,name,angle,separation,difference});
    }
  }
  return hits.sort((a,b)=>a.difference-b.difference);
}

export function transitReport(natal:ReturnType<typeof calculateSky>, instant:string, orb:number, first?:number) {
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(instant) || +instant.slice(0,4)<1900 || +instant.slice(0,4)>2100)
    throw new RangeError("Choose a complete UTC date and time from 1900 through 2100.");
  const sky=calculateSky(instant+":00.000Z");
  const sample=(hours:number)=>calculateSky(new Date(Date.parse(sky.utc)+hours*3600000).toISOString()).positions;
  const earlier=sample(-12),later=sample(12);
  const positions=sky.positions.map((p,i)=>({...p,natalHouse:houseFor(p.longitude,first),...motion(earlier[i]!.longitude,later[i]!.longitude)}));
  return {method:"astra-transit-1",version:sky.version,utc:sky.utc,natalUtc:natal.utc,frame:sky.frame,orb,
    motionMethod:"Signed change from twelve hours before to twelve hours after. Near stationary below 0.001 degrees per day.",
    positions,contacts:contacts(natal.positions,positions,orb)};
}
