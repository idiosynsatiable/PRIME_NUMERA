import {describe,it,expect} from "vitest";
import {analyzeFortunaStudy,analyzeFortunaTiming,RADIX_MAX,convertRadix,gregorianToJdn,jdnToGregorian,permutationTest,holmAdjust,julianToJdn,jdnToJulian,gregorianToOrdinal,ordinalToGregorian} from "../src/omega-research";
import {RESEARCH_NODES,RESEARCH_EDGES} from "../src/omega-research-graph";
describe("Research extension",()=>{
 it("converts exact integers both ways",()=>{expect(convertRadix("28",10,12)).toBe("24");expect(convertRadix("24",12,10)).toBe("28");expect(convertRadix("Z",36,10)).toBe("35");expect(()=>convertRadix("2",2,10)).toThrow();});
 it("round-trips Julian day indices",()=>{expect(gregorianToJdn("2000-01-01")).toBe(2451545);for(const d of ["0001-01-01","1900-03-01","2024-02-29","9999-12-31"])expect(jdnToGregorian(gregorianToJdn(d))).toBe(d);});
 it("reproduces exploratory randomization and effect size",()=>{const rows=Array.from({length:20},(_,i)=>({score:i<10?4:2,rating:i<10?5:1}));const a=permutationTest(rows);expect(a?.meanDifference).toBe(4);expect(a?.pValue).toBeLessThan(.05);expect(permutationTest(rows)).toEqual(a);expect(permutationTest(rows.slice(0,5))).toBeNull();});
 it("adjusts a family of p-values",()=>{expect(holmAdjust([.01,.04,.03])).toEqual([.03,.06,.06]);});
 it("preserves the primary threshold and corrects the full sensitivity family with sparse groups",()=>{
  const observations=Array.from({length:20},(_,i)=>({score:i<10?4:2,rating:i<10?5:1}));
  const {comparisons}=analyzeFortunaStudy(observations);
  expect(comparisons.map(result=>[result.threshold,result.primary])).toEqual([[3,false],[4,true],[5,false]]);
  expect(comparisons[1]).toMatchObject({higherMean:5,lowerMean:1,higherCount:10,lowerCount:10,randomization:permutationTest(observations)});
  expect(comparisons[1]?.adjustedPValue).toBe(Math.min(1,3*permutationTest(observations)!.pValue));
  expect(comparisons[2]).toMatchObject({higherCount:0,lowerCount:20,randomization:null,adjustedPValue:null});
 });
 it("has no dangling graph references",()=>{const ids=new Set<string>(RESEARCH_NODES.map(n=>n.id));expect(RESEARCH_EDGES.every(e=>ids.has(e.from)&&ids.has(e.to))).toBe(true);});
 it("enumerates cyclic phase alignments and ties, including across leap day",()=>{
  const start=gregorianToJdn("2024-02-25");
  const days=Array.from({length:10},(_,index)=>({date:jdnToGregorian(start+index),score:index<5?4:0,rating:index<5?5:1}));
  const result=analyzeFortunaTiming(days);
  expect(result.comparisons[1]?.result).toEqual({asExtreme:2,alignments:10,fraction:.2});
  expect(result.comparisons[2]?.result).toBeNull();
  expect(analyzeFortunaTiming([...days].reverse())).toEqual(result);
  expect(analyzeFortunaTiming(days.map(day=>({...day,rating:3}))).comparisons[1]?.result?.fraction).toBe(1);
  for (const invalid of [[...days.slice(0,4),...days.slice(5)], [...days,days[0]!]]) {
   expect(analyzeFortunaTiming(invalid)).toMatchObject({contiguous:false,comparisons:[{result:null},{result:null},{result:null}]});
  }
 });
});

describe("Civil and ordinal calendar boundaries",()=>{
 it("matches USNO Gregorian reform fixtures",()=>{expect(julianToJdn("1582-10-04")).toBe(2299160);expect(gregorianToJdn("1582-10-15")).toBe(2299161);expect(jdnToJulian(gregorianToJdn("2000-01-01"))).toBe("1999-12-19");});
 it("preserves the distinct Julian century leap rule",()=>{expect(jdnToJulian(julianToJdn("1900-02-29"))).toBe("1900-02-29");expect(()=>julianToJdn("1901-02-29")).toThrow();});
 it("round trips ordinal leap boundaries",()=>{expect(gregorianToOrdinal("2024-12-31")).toEqual({year:2024,day:366});expect(ordinalToGregorian(2024,60)).toBe("2024-02-29");expect(()=>ordinalToGregorian(1900,366)).toThrow();});
 it("round trips every date in a Gregorian 400-year cycle through Julian civil dates",()=>{const start=gregorianToJdn("1600-01-01");for(let n=start;n<start+146097;n++){if(julianToJdn(jdnToJulian(n))!==n||gregorianToJdn(jdnToGregorian(n))!==n)throw new Error("Calendar roundtrip failed at "+n);}},20000);
});

describe("Radix domain closure",()=>{it("round-trips the maximum integer through all 35 bases",()=>{const canonical="Z".repeat(100);for(let b=2;b<=36;b++){const output=convertRadix(canonical,36,b);expect(convertRadix(output,b,36)).toBe(canonical);}expect(convertRadix(canonical,36,2)).toHaveLength(517);});it("rejects overflow uniformly and normalizes leading zeros",()=>{for(let b=2;b<=36;b++)expect(()=>convertRadix((RADIX_MAX+1n).toString(b),b,10)).toThrow();expect(convertRadix("0000",2,36)).toBe("0");expect(convertRadix("000Z",36,36)).toBe("Z");});});
