import {describe,it,expect} from "vitest";
import {freezeProtocol,appendFinding,EMPTY_PROTOCOL} from "../src/omega-axiom";
const draft={question:"Does calendar group predict ratings?",hypothesis:"Mean ratings differ between groups.",alternative:"Weekday effects and selection bias.",measure:"Daily rating on a 1–5 scale.",population:"One participant, consecutive daily records.",comparison:"Compare preregistered high and low groups.",criterion:"Report uncertainty and null results.",evidenceIds:["fixed28"]};
const stamp="2027-01-01T00:00:00.000Z";
describe("AXIOM",()=>{
 it("validates and freezes the original protocol",()=>{const p=freezeProtocol(draft,stamp);expect(Object.isFrozen(p)).toBe(true);expect(Object.isFrozen(p.evidenceIds)).toBe(true);expect(p.evidenceIds).toEqual(["fixed28"]);expect(()=>freezeProtocol(EMPTY_PROTOCOL,stamp)).toThrow();expect(()=>freezeProtocol({...draft,evidenceIds:["missing"]},stamp)).toThrow();});
 it("retains counterexamples and rejects pre-registration timestamps",()=>{const p=freezeProtocol(draft,stamp);expect(appendFinding(p,[],"No observed difference","challenges","2027-01-02T00:00:00Z")[0]?.status).toBe("challenges");expect(()=>appendFinding(p,[],"Old finding","supports","2026-12-31T00:00:00Z")).toThrow();});
});
