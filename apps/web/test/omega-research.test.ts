import {describe,it,expect} from "vitest";
import {convertRadix,gregorianToJdn,jdnToGregorian,permutationTest,holmAdjust} from "../src/omega-research";
import {RESEARCH_NODES,RESEARCH_EDGES} from "../src/omega-research-graph";
describe("Research extension",()=>{
 it("converts exact integers both ways",()=>{expect(convertRadix("28",10,12)).toBe("24");expect(convertRadix("24",12,10)).toBe("28");expect(convertRadix("Z",36,10)).toBe("35");expect(()=>convertRadix("2",2,10)).toThrow();});
 it("round-trips Julian day indices",()=>{expect(gregorianToJdn("2000-01-01")).toBe(2451545);for(const d of ["0001-01-01","1900-03-01","2024-02-29","9999-12-31"])expect(jdnToGregorian(gregorianToJdn(d))).toBe(d);});
 it("reproduces exploratory randomization and effect size",()=>{const rows=Array.from({length:20},(_,i)=>({score:i<10?4:2,rating:i<10?5:1}));const a=permutationTest(rows);expect(a?.meanDifference).toBe(4);expect(a?.pValue).toBeLessThan(.05);expect(permutationTest(rows)).toEqual(a);expect(permutationTest(rows.slice(0,5))).toBeNull();});
 it("adjusts a family of p-values",()=>{expect(holmAdjust([.01,.04,.03])).toEqual([.03,.06,.06]);});
 it("has no dangling graph references",()=>{const ids=new Set<string>(RESEARCH_NODES.map(n=>n.id));expect(RESEARCH_EDGES.every(e=>ids.has(e.from)&&ids.has(e.to))).toBe(true);});
});
