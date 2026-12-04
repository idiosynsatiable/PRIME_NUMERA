import {describe,it,expect} from "vitest";
import {SiderealTime} from "astronomy-engine";
import {calculateSky,angularDistance,zodiacSector,calculateAngles,houseCusps} from "../src/omega-astra";
describe("ASTRA astronomy",()=>{
 it("normalizes sign boundaries and wrapped aspects",()=>{expect(zodiacSector(360)).toEqual({sign:"Aries",degree:0});expect(zodiacSector(30).sign).toBe("Taurus");expect(angularDistance(359,1)).toBe(2);});
 it("matches USNO March 2024 equinox (03:06 UTC)",()=>{const c=calculateSky("2024-03-20T03:06:00.000Z");expect(angularDistance(c.positions[0]!.longitude,0)).toBeLessThan(.05);expect(c.positions).toHaveLength(10);expect(c.positions.every(p=>Number.isFinite(p.longitude)&&p.longitude>=0&&p.longitude<360&&Math.abs(p.latitude)<=90)).toBe(true);});
 it("matches USNO April 2024 new moon at 18:21 UTC",()=>{const c=calculateSky("2024-04-08T18:21:00.000Z");expect(angularDistance(c.lunarPhaseAngle,0)).toBeLessThan(.15);});
 it("does not accept normalized invalid or unknown timestamps",()=>{expect(()=>calculateSky("2024-02-30T00:00:00.000Z")).toThrow();expect(()=>calculateSky("")).toThrow();});
});

describe("Local horizon geometry",()=>{
 it("matches equatorial cardinal geometry when local sidereal time is zero",()=>{const utc="2000-01-01T12:00:00.000Z";const longitude=(((-SiderealTime(new Date(utc))*15+180)%360+360)%360)-180;const a=calculateAngles(utc,{latitude:0,longitude});expect(a).not.toBeNull();expect(angularDistance(a!.ascendant.longitude,90)).toBeLessThan(.00001);expect(angularDistance(a!.midheaven.longitude,0)).toBeLessThan(.00001);});
 it("distinguishes equal and whole sign cusps and wraps the zodiac",()=>{expect(houseCusps(355,"equal").map(h=>h.longitude).slice(0,3)).toEqual([355,25,55]);expect(houseCusps(355,"whole-sign").map(h=>h.longitude).slice(0,3)).toEqual([330,0,30]);expect(calculateAngles("2000-01-01T12:00:00.000Z",{latitude:90,longitude:0})).toBeNull();});
});
