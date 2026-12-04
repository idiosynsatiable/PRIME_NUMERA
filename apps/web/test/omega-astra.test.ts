import {describe,it,expect} from "vitest";
import {calculateSky,angularDistance,zodiacSector} from "../src/omega-astra";
describe("ASTRA astronomy",()=>{
 it("normalizes sign boundaries and wrapped aspects",()=>{expect(zodiacSector(360)).toEqual({sign:"Aries",degree:0});expect(zodiacSector(30).sign).toBe("Taurus");expect(angularDistance(359,1)).toBe(2);});
 it("matches USNO March 2024 equinox (03:06 UTC)",()=>{const c=calculateSky("2024-03-20T03:06:00.000Z");expect(angularDistance(c.positions[0]!.longitude,0)).toBeLessThan(.05);expect(c.positions).toHaveLength(10);expect(c.positions.every(p=>Number.isFinite(p.longitude)&&p.longitude>=0&&p.longitude<360&&Math.abs(p.latitude)<=90)).toBe(true);});
 it("matches USNO April 2024 new moon at 18:21 UTC",()=>{const c=calculateSky("2024-04-08T18:21:00.000Z");expect(angularDistance(c.lunarPhaseAngle,0)).toBeLessThan(.15);});
 it("does not accept normalized invalid or unknown timestamps",()=>{expect(()=>calculateSky("2024-02-30T00:00:00.000Z")).toThrow();expect(()=>calculateSky("")).toThrow();});
});
