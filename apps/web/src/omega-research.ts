import { dateParts } from "./omega-engine";
// A base-independent 36^100 exclusive bound ensures every valid output can be converted back.
export const RADIX_MAX=36n**100n-1n;
export const RADIX_INPUT_LIMIT=517;
export function convertRadix(raw:string,from:number,to:number){
 if(![from,to].every(x=>Number.isInteger(x)&&x>=2&&x<=36)||! /^[0-9A-Z]{1,517}$/i.test(raw))throw new RangeError("Use 1–517 digits and bases 2–36.");
 let n=0n;
 for(const c of raw.toUpperCase()){const d=parseInt(c,36);if(d>=from)throw new RangeError("Digit outside source base.");n=n*BigInt(from)+BigInt(d);}
 if(n>RADIX_MAX)throw new RangeError("Value exceeds 100 base-36 digits.");
 return n.toString(to).toUpperCase();
}
export function gregorianToJdn(date:string){
 const {year,month,day}=dateParts(date);const a=Math.floor((14-month)/12),y=year+4800-a,m=month+12*a-3;
 return day+Math.floor((153*m+2)/5)+365*y+Math.floor(y/4)-Math.floor(y/100)+Math.floor(y/400)-32045;
}
export function jdnToGregorian(n:number){
 if(!Number.isInteger(n)||n<1721426||n>5373484)throw new RangeError("JDN outside Gregorian years 1–9999.");
 const a=n+32044,b=Math.floor((4*a+3)/146097),c=a-Math.floor(146097*b/4),d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
 const day=e-Math.floor((153*m+2)/5)+1,month=m+3-12*Math.floor(m/10),year=100*b+d-4800+Math.floor(m/10);
 return [String(year).padStart(4,"0"),String(month).padStart(2,"0"),String(day).padStart(2,"0")].join("-");
}
type StudyRow = { score: number; rating: number };

export function permutationTest(rows: readonly StudyRow[], seed=28491, iterations=1999, threshold=4){
 if(rows.length>366||rows.some(r=>!Number.isInteger(r.score)||r.score<0||r.score>7||!Number.isInteger(r.rating)||r.rating<1||r.rating>5)||!Number.isInteger(iterations)||iterations<99||iterations>10000||!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(threshold)||threshold<1||threshold>7)throw new RangeError("Invalid study inputs.");
 const labels=rows.map(r=>r.score>=threshold),ratings=rows.map(r=>r.rating),n=labels.filter(Boolean).length,m=rows.length-n;
 if(n<5||m<5)return null;
 const diff=(values:number[])=>{let a=0,b=0;values.forEach((v,i)=>{if(labels[i])a+=v;else b+=v;});return a/n-b/m;};
 const observed=diff(ratings);let state=seed>>>0;const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
 let extreme=0;for(let i=0;i<iterations;i++){const shuffled=[...ratings];for(let j=shuffled.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[shuffled[j],shuffled[k]]=[shuffled[k]!,shuffled[j]!];}if(Math.abs(diff(shuffled))>=Math.abs(observed)-1e-12)extreme++;}
 return {higherCount:n,lowerCount:m,meanDifference:observed,pValue:(extreme+1)/(iterations+1),iterations,seed};
}
export function holmAdjust(p:readonly number[]){if(p.some(x=>!Number.isFinite(x)||x<0||x>1))throw new RangeError("Invalid p-value.");const out=Array<number>(p.length),sorted=p.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v);let prior=0;sorted.forEach((x,i)=>{prior=Math.min(1,Math.max(prior,x.v*(p.length-i)));out[x.i]=prior;});return out;}

const FORTUNA_THRESHOLDS = [3, 4, 5] as const;

/** Compare the observed alignment with every cyclic shift of the same rating sequence. */
export function analyzeFortunaTiming(rows: readonly (StudyRow & { date: string })[]) {
 const ordered = [...rows].sort((a, b) => a.date.localeCompare(b.date));
 const offsets = ordered.map(({ date }) => gregorianToJdn(date));
 const contiguous = offsets.every((day, index) => day === offsets[0]! + index);
 const comparisons = FORTUNA_THRESHOLDS.map((threshold) => {
  const label = ordered.map(({ score }) => score >= threshold);
  const higher = label.filter(Boolean).length;
  const lower = ordered.length - higher;
  if (higher < 5 || lower < 5 || !contiguous) return { threshold, result: null };

  const ratings = ordered.map(({ rating }) => rating);
  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  // This integer is the difference of means multiplied by higher * lower.
  const contrast = (shift: number) => {
   let sumHigher = 0;
   for (const [index, qualifies] of label.entries()) {
    if (qualifies) sumHigher += ratings[(index + shift) % ratings.length]!;
   }
   return sumHigher * ordered.length - total * higher;
  };
  const observed = Math.abs(contrast(0));
  let asExtreme = 0;
  for (let shift = 0; shift < ordered.length; shift++) {
   if (Math.abs(contrast(shift)) >= observed) asExtreme++;
  }
  return { threshold, result: { asExtreme, alignments: ordered.length, fraction: asExtreme / ordered.length } };
 });
 return { method: "fortuna-cyclic-alignment-1", contiguous, observations: ordered.length, comparisons };
}

/** Keep the frozen four-match comparison and correct the fixed sensitivity family. */
export function analyzeFortunaStudy(rows: readonly StudyRow[]) {
 const comparisons = FORTUNA_THRESHOLDS.map((threshold) => {
  const higher = rows.filter((row) => row.score >= threshold);
  const lower = rows.filter((row) => row.score < threshold);
  const mean = (group: readonly StudyRow[]) => group.length
   ? group.reduce((sum, row) => sum + row.rating, 0) / group.length
   : null;
  return {
   threshold,
   primary: threshold === 4,
   higherCount: higher.length,
   lowerCount: lower.length,
   higherMean: mean(higher),
   lowerMean: mean(lower),
   randomization: permutationTest(rows, 28491, 1999, threshold),
  };
 });
 // Reserve a place for every planned comparison even when a group is too small.
 const adjusted = holmAdjust(comparisons.map((comparison) => comparison.randomization?.pValue ?? 1));
 return {
  method: "fortuna-permutation-holm-1",
  comparisons: comparisons.map((comparison, index) => ({
   ...comparison,
   adjustedPValue: comparison.randomization ? adjusted[index]! : null,
  })),
 };
}

/** Proleptic Julian civil calendar, distinct from a jurisdiction's historical adoption date. */
export function julianToJdn(date:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new RangeError("Use Julian YYYY-MM-DD.");
 const [year,month,day]=date.split("-").map(Number);
 const days=[31,year%4===0?29:28,31,30,31,30,31,31,30,31,30,31];
 if(year<1||year>9999||month<1||month>12||day<1||day>days[month-1]!)throw new RangeError("Invalid Julian civil date.");
 const a=Math.floor((14-month)/12),y=year+4800-a,m=month+12*a-3;
 return day+Math.floor((153*m+2)/5)+365*y+Math.floor(y/4)-32083;
}
export function jdnToJulian(n:number){
 if(!Number.isInteger(n)||n<julianToJdn("0001-01-01")||n>julianToJdn("9999-12-31"))throw new RangeError("JDN outside Julian years 1–9999.");
 const c=n+32082,d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
 const day=e-Math.floor((153*m+2)/5)+1,month=m+3-12*Math.floor(m/10),year=d-4800+Math.floor(m/10);
 return [String(year).padStart(4,"0"),String(month).padStart(2,"0"),String(day).padStart(2,"0")].join("-");
}
export function gregorianToOrdinal(date:string){
 const {year}=dateParts(date);return {year,day:gregorianToJdn(date)-gregorianToJdn(String(year).padStart(4,"0")+"-01-01")+1};
}
export function ordinalToGregorian(year:number,day:number){
 if(!Number.isInteger(year)||year<1||year>9999||!Number.isInteger(day)||day<1)throw new RangeError("Invalid ordinal date.");
 const first=gregorianToJdn(String(year).padStart(4,"0")+"-01-01");
 const last=gregorianToJdn(String(year).padStart(4,"0")+"-12-31");
 if(first+day-1>last)throw new RangeError("Ordinal exceeds year length.");
 return jdnToGregorian(first+day-1);
}
