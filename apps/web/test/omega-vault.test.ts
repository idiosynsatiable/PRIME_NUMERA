import {describe,it,expect} from "vitest";
import {sealJournal,openJournal,validateVault,type VaultData} from "../src/omega-vault";
const data:VaultData={schema:1,profile:{name:"Example Person",birth:"1990-01-01",system:"pythagorean"},records:[],plan:null};
describe("Encrypted research journal",()=>{
 it("round trips authenticated ciphertext without plaintext profile",async()=>{const encrypted=await sealJournal(data,"a strong passphrase");expect(encrypted).not.toContain("Example Person");expect(await openJournal(encrypted,"a strong passphrase")).toEqual(data);await expect(openJournal(encrypted,"wrong passphrase")).rejects.toThrow();},20000);
 it("rejects unsupported or malformed records",()=>{expect(()=>validateVault({...data,schema:2})).toThrow();expect(()=>validateVault({...data,records:[{date:"bad"}]})).toThrow();});
});
