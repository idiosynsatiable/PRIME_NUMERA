import { describe, expect, it } from "vitest";
import {
  resolveBirthTime,
  describeCandidate,
  validateCoordinates,
} from "../src/omega-birth";
import fixtures from "./fixtures/timezones.json";

describe("UTC candidates independently generated with Python zoneinfo", () => {
  it.each(fixtures)("$zone · $local", ({ zone, local, utc }) => {
    const [date, time] = local.split("T");
    expect(resolveBirthTime(date!, time!, zone)).toEqual({
      candidates: utc,
      status: ["nonexistent", "unique", "ambiguous"][utc.length],
    });
  });
  it("distinguishes the two offsets of a half-hour fold", () => {
    const date = "2024-04-07",
      time = "01:45";
    const { candidates } = resolveBirthTime(date, time, "Australia/Lord_Howe");
    expect(candidates.map((x) => describeCandidate(date, time, x))).toEqual([
      "UTC+11:00",
      "UTC+10:30",
    ]);
    expect(
      describeCandidate("1900-01-01", "10:00", "1900-01-01T09:50:39.000Z"),
    ).toBe("UTC+00:09:21");
  });
  it("rejects partial and non-decimal coordinates without inventing a location", () => {
    for (const value of ["", "0x20", "1e1", "10,9"])
      expect(() => validateCoordinates(value, "18")).toThrow();
    expect(validateCoordinates("-.5", " +12.00 ")).toEqual({
      latitude: -0.5,
      longitude: 12,
    });
  });
});
