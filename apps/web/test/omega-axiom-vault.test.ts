import {describe,it,expect} from "vitest";
import {sealAxiom,openAxiom,validateAxiomVault,type AxiomVault} from "../src/omega-axiom-vault";
import {freezeProtocol} from "../src/omega-axiom";
const profile={name:"Example Person",birth:"1990-01-01",system:"pythagorean"};
const protocol=freezeProtocol({question:"Does calendar group predict ratings?",hypothesis:"Mean ratings differ between groups.",alternative:"Weekday effects and selection bias.",measure:"Daily rating on a 1–5 scale.",population:"One participant, consecutive daily records.",comparison:"Compare high and low groups.",criterion:"Report uncertainty and null results.",evidenceIds:["fixed28"]},"2027-01-01T00:00:00Z");
const data:AxiomVault={schema:1,profile,protocol,findings:[{note:"No observed difference",status:"challenges",recordedAt:"2027-01-02T00:00:00.000Z"}]};
describe("AXIOM vault",()=>{
 it("authenticates, restores and scopes private protocols",async()=>{const enc=await sealAxiom(data,"a strong passphrase");expect(enc).not.toContain(profile.name);expect(await openAxiom(enc,"a strong passphrase",profile)).toEqual(data);await expect(openAxiom(enc,"a strong passphrase",{...profile,name:"Other"})).rejects.toThrow();await expect(openAxiom(enc,"incorrect phrase",profile)).rejects.toThrow();},20000);
 it("rejects unknown schema and invalid findings",()=>{expect(()=>validateAxiomVault({...data,schema:2})).toThrow();expect(()=>validateAxiomVault({...data,findings:[{...data.findings[0],recordedAt:"2026-01-01T00:00:00Z"}]})).toThrow();});
});
