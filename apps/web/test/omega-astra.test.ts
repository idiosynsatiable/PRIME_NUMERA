import {describe,it,expect} from "vitest";
import {SiderealTime} from "astronomy-engine";
import {calculateSky,angularDistance,zodiacSector,calculateAngles,houseCusps} from "../src/omega-astra";

// NASA/JPL Horizons observer ephemerides, Earth geocenter (500@399),
// quantity 31 (apparent ecliptic longitude and latitude of date), degrees.
// TLIST (UT Julian dates): 2451545.0 and 2460409.264583333.
// https://ssd-api.jpl.nasa.gov/doc/horizons.html
const horizonsPositions = [
 ["Sun", 280.3689092, 0.0002381, 19.4005236, -0.0000529],
 ["Moon", 223.3237860, 5.1707422, 19.4018948, 0.3494598],
 ["Mercury", 271.8892699, -0.9948190, 24.7977805, 2.8340714],
 ["Venus", 241.5657794, 2.0663548, 4.4452099, -1.4965087],
 ["Mars", 327.9632921, -1.0677752, 343.0514938, -1.2447202],
 ["Jupiter", 25.2530685, -1.2621868, 49.0457560, -0.8016485],
 ["Saturn", 40.3956366, -2.4448533, 344.4552371, -1.6844357],
 ["Uranus", 314.8091680, -0.6583240, 51.1711282, -0.2705868],
 ["Neptune", 303.1930007, 0.2350026, 358.1901377, -1.2219176],
 ["Pluto", 251.4547644, 10.8552605, 301.9676432, -2.9641512],
] as const;

describe("ASTRA astronomy",()=>{
 it("normalizes sign boundaries and wrapped aspects",()=>{expect(zodiacSector(360)).toEqual({sign:"Aries",degree:0});expect(zodiacSector(30).sign).toBe("Taurus");expect(angularDistance(359,1)).toBe(2);});
 it("matches USNO March 2024 equinox (03:06 UTC)",()=>{const c=calculateSky("2024-03-20T03:06:00.000Z");expect(angularDistance(c.positions[0]!.longitude,0)).toBeLessThan(.05);expect(c.positions).toHaveLength(10);expect(c.positions.every(p=>Number.isFinite(p.longitude)&&p.longitude>=0&&p.longitude<360&&Math.abs(p.latitude)<=90)).toBe(true);});
 it("matches USNO April 2024 new moon at 18:21 UTC",()=>{const c=calculateSky("2024-04-08T18:21:00.000Z");expect(angularDistance(c.lunarPhaseAngle,0)).toBeLessThan(.15);});
 it("does not accept normalized invalid or unknown timestamps",()=>{expect(()=>calculateSky("2024-02-30T00:00:00.000Z")).toThrow();expect(()=>calculateSky("")).toThrow();});
 it.each([
  ["2000-01-01T12:00:00.000Z", 1, 2],
  ["2024-04-08T18:21:00.000Z", 3, 4],
 ] as const)("matches NASA/JPL longitude and latitude for all ten bodies at %s", (utc, lonColumn, latColumn) => {
  const positions=calculateSky(utc).positions;
  expect(positions.map(({body})=>body)).toEqual(horizonsPositions.map(([body])=>body));
  for (const [index,position] of positions.entries()) {
   const reference=horizonsPositions[index]!;
   expect(angularDistance(position.longitude,reference[lonColumn]),position.body+" longitude").toBeLessThan(0.01);
   expect(Math.abs(position.latitude-reference[latColumn]),position.body+" latitude").toBeLessThan(0.01);
  }
 });
});

describe("Local horizon geometry",()=>{
 it("matches equatorial cardinal geometry when local sidereal time is zero",()=>{const utc="2000-01-01T12:00:00.000Z";const longitude=(((-SiderealTime(new Date(utc))*15+180)%360+360)%360)-180;const a=calculateAngles(utc,{latitude:0,longitude});expect(a).not.toBeNull();expect(angularDistance(a!.ascendant.longitude,90)).toBeLessThan(.00001);expect(angularDistance(a!.midheaven.longitude,0)).toBeLessThan(.00001);});
 it("distinguishes equal and whole sign cusps and wraps the zodiac",()=>{expect(houseCusps(355,"equal").map(h=>h.longitude).slice(0,3)).toEqual([355,25,55]);expect(houseCusps(355,"whole-sign").map(h=>h.longitude).slice(0,3)).toEqual([330,0,30]);expect(calculateAngles("2000-01-01T12:00:00.000Z",{latitude:90,longitude:0})).toBeNull();});
});
