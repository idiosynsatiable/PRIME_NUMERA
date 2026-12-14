import {GeoMoonState,RotateVector,Rotation_EQJ_ECT,Vector,SunPosition} from "astronomy-engine";
import {calculateSky,normalizeLongitude,angularDistance} from "./omega-astra";
export const GENESIS_VERSION="genesis-v1";
export const GATE_WHEEL=[41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60] as const;
export const CENTERS={Head:[64,61,63],Ajna:[47,24,4,17,43,11],Throat:[62,23,56,35,12,45,33,8,31,20,16],G:[1,2,7,10,13,15,25,46],Heart:[21,26,40,51],Spleen:[48,57,44,50,32,28,18],Sacral:[5,14,29,59,9,3,42,27,34],SolarPlexus:[36,22,37,6,49,55,30],Root:[53,60,52,54,38,58,19,39,41]} as const;
export type Center=keyof typeof CENTERS;
export const CHANNELS=[[1,8],[2,14],[3,60],[4,63],[5,15],[6,59],[7,31],[9,52],[10,20],[10,34],[10,57],[11,56],[12,22],[13,33],[16,48],[17,62],[18,58],[19,49],[20,34],[20,57],[21,45],[23,43],[24,61],[25,51],[26,44],[27,50],[28,38],[29,46],[30,41],[32,54],[34,57],[35,36],[37,40],[39,55],[42,53],[47,64]] as const;
export function gateLine(longitude:number){if(!Number.isFinite(longitude))throw new RangeError("Invalid longitude");const phase=normalizeLongitude(longitude-302),index=Math.floor(phase/5.625);return {gate:GATE_WHEEL[index]!,line:Math.min(6,1+Math.floor((phase-index*5.625)/.9375)),longitude:normalizeLongitude(longitude),distanceToLineBoundary:Math.min(phase%.9375,.9375-phase%.9375)};}
export function centerOf(gate:number):Center{for(const center of Object.keys(CENTERS) as Center[])if((CENTERS[center] as readonly number[]).includes(gate))return center;throw new RangeError("Unknown gate");}
export function channelGraph(gates:readonly number[]){
 const active=new Set(gates);for(const g of active)centerOf(g);
 const channels=CHANNELS.filter(([a,b])=>active.has(a)&&active.has(b)).map(([a,b])=>({a,b,from:centerOf(a),to:centerOf(b)}));
 const graph=new Map<Center,Set<Center>>();for(const c of channels){if(!graph.has(c.from))graph.set(c.from,new Set());if(!graph.has(c.to))graph.set(c.to,new Set());graph.get(c.from)!.add(c.to);graph.get(c.to)!.add(c.from);}
 function component(start:Center){const seen=new Set<Center>();if(!graph.has(start))return seen;const todo=[start];while(todo.length){const x=todo.pop()!;if(seen.has(x))continue;seen.add(x);for(const n of graph.get(x)??[])todo.push(n);}return seen;}
 const defined=[...graph.keys()],throat=component("Throat"),motors:Center[]=["Sacral","Root","Heart","SolarPlexus"],motorToThroat=motors.some(m=>throat.has(m));
 const type=!defined.length?"Reflector":graph.has("Sacral")?(motorToThroat?"Manifesting Generator":"Generator"):motorToThroat?"Manifestor":"Projector";
 const authority=!defined.length?"Lunar":graph.has("SolarPlexus")?"Emotional":graph.has("Sacral")?"Sacral":graph.has("Spleen")?"Splenic":graph.has("Heart")?(type==="Manifestor"?"Ego Manifested":"Ego Projected"):graph.has("G")?"Self-Projected":"Mental / Environmental";
 const unvisited=new Set(defined),components:Center[][]=[];while(unvisited.size){const x=unvisited.values().next().value!;const group=[...component(x)];components.push(group);group.forEach(n=>unvisited.delete(n));}
 const definition=["None","Single","Split","Triple split","Quadruple split"][components.length]??"Multiple";
 return {channels,defined,undefinedCenters:(Object.keys(CENTERS) as Center[]).filter(c=>!graph.has(c)),type,authority,definition,components};
}
export function designInstant(utc:string){
 const birth=calculateSky(utc),t=Date.parse(utc),target=birth.positions[0]!.longitude;
 let low=t-110*86400000,high=t-70*86400000;
 const arc=(ms:number)=>normalizeLongitude(target-SunPosition(new Date(ms)).elon);
 if(arc(low)<88||arc(high)>88)throw new Error("Solar arc not bracketed");
 for(let i=0;i<48&&high-low>1;i++){const mid=Math.floor((low+high)/2);if(arc(mid)>88)low=mid;else high=mid;}
 return {utc:new Date(high).toISOString(),solarArc:arc(high)};
}
/** Osculating ascending node from lunar angular momentum in the true ecliptic frame of date. */
export function trueNode(utc:string){
 const date=new Date(utc),s=GeoMoonState(date),rot=Rotation_EQJ_ECT(date);
 const r=RotateVector(rot,new Vector(s.x,s.y,s.z,s.t)),v=RotateVector(rot,new Vector(s.vx,s.vy,s.vz,s.t));
 const hx=r.y*v.z-r.z*v.y,hy=r.z*v.x-r.x*v.z;
 if(Math.hypot(hx,hy)<1e-15)throw new Error("Degenerate lunar orbit");
 return normalizeLongitude(Math.atan2(hx,-hy)*180/Math.PI);
}
export function calculateGenesis(utc:string){
 const design=designInstant(utc);
 const side=(instant:string)=>{const chart=calculateSky(instant),sun=chart.positions[0]!.longitude,node=trueNode(instant);
 return [...chart.positions.map(p=>({body:p.body,...gateLine(p.longitude)})),{body:"Earth",...gateLine(sun+180)},{body:"North Node",...gateLine(node)},{body:"South Node",...gateLine(node+180)}];};
 const personality=side(utc),unconscious=side(design.utc);
 const graph=channelGraph([...personality,...unconscious].map(a=>a.gate));
 return {version:GENESIS_VERSION,utc,designUtc:design.utc,solarArc:design.solarArc,solarArcError:angularDistance(design.solarArc,88),personality,design:unconscious,profile:personality[0]!.line+"/"+unconscious[0]!.line,...graph,nodeConvention:"True osculating node from lunar state vector",incarnationGates:[personality[0]!.gate,personality.find(p=>p.body==="Earth")!.gate,unconscious[0]!.gate,unconscious.find(p=>p.body==="Earth")!.gate]};
}
