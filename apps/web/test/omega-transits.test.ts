import {describe,it,expect} from "vitest";
import {calculateSky} from "../src/omega-astra";
import {contacts,houseFor,motion,transitReport} from "../src/omega-transits";
import {projectAges,calculateVedic} from "../src/omega-traditions";
const utc="2000-01-01T12:00:00.000Z";
const natal=calculateSky(utc);
describe("ASTRA comparison",()=>{
 it("keeps an unresolved horizon absent and assigns wraparound cusps to their incoming house",()=>{
   expect(houseFor(12,undefined)).toBeNull();
   expect(houseFor(359,350)).toBe(1);expect(houseFor(20,350)).toBe(2);
   for(let i=0;i<12;i++) expect(houseFor((350+i*30)%360,350)).toBe(i+1);
 });
 it("handles direct and retrograde passage through zero",()=>{
   expect(motion(359,1).degreesPerDay).toBe(2);
   expect(motion(1,359).direction).toBe("Retrograde");
   expect(motion(21,21.0001).direction).toBe("Near stationary");
 });
 it("orders contacts and includes the exact tolerance boundary",()=>{
   const hits=contacts([{body:"Moon",longitude:359}],[{body:"Sun",longitude:1},{body:"Venus",longitude:179}],2);
   expect(hits.map(h=>h.name)).toEqual(["Opposition","Conjunction"]);
   expect(()=>contacts([],[],NaN)).toThrow();
 });
 it("reproduces all ten same-body conjunctions without mutation",()=>{
   const t=transitReport(natal,"2000-01-01T12:00",0);
   expect(t.contacts.filter(h=>h.moving===h.natal)).toHaveLength(10);
   expect(t.positions.every(p=>p.natalHouse===null)).toBe(true);
   expect(natal.positions[0]).not.toHaveProperty("natalHouse");
 });
 it("uses the embedded Horizons epoch and a centered motion sample",()=>{
   const t=transitReport(natal,"2024-04-08T18:21",2,0);
   const m=t.positions.find(p=>p.body==="Mercury")!;
   expect(m.longitude).toBeCloseTo(24.7977805,2);
   expect(m.direction).toBe("Retrograde");expect(m.natalHouse).toBe(1);
 });
 it("does not normalize invalid dates into another comparison",()=>{
   for(const v of ["","1900-02-29T10:00","2101-01-01T00:00","2000-01-01T24:00"])
     expect(()=>transitReport(natal,v,2)).toThrow();
 });
 it("projects adjacent periods without drift, preserving the partial first period",()=>{
   const d=calculateVedic(utc,24).dasha;
   expect(d[0]!.startUtc).toBe(utc);
   for(let i=1;i<d.length;i++) expect(d[i]!.startUtc).toEqual(d[i-1]!.endUtc);
   expect(Date.parse(d[8]!.endUtc)-Date.parse(utc)).toBe(Math.round(d[8]!.endAge*365.2425*86400000));
   expect(()=>projectAges(utc,[{startAge:12,endAge:11}])).toThrow();
 });
});
