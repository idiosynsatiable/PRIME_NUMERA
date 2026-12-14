import {useState} from "react";
import {sealJournal,openJournal,type VaultData} from "./omega-vault";
const SLOT="numera.fortuna.encrypted.v1";
export function JournalVault({data,onRestore}:{data:VaultData;onRestore:(d:VaultData)=>void}){
 const [secret,setSecret]=useState(""),[busy,setBusy]=useState(false),[status,setStatus]=useState(""),[confirm,setConfirm]=useState(false);
 async function act(mode:"save"|"load"){
  setBusy(true);setStatus("");
  try{
   if(mode==="save"){
    if(localStorage.getItem(SLOT)&&!confirm)throw new Error("Confirm replacement of the existing encrypted journal first.");
    localStorage.setItem(SLOT,await sealJournal(data,secret));setStatus("Encrypted journal saved on this browser.");
   }else{
    const raw=localStorage.getItem(SLOT);if(!raw)throw new Error("No encrypted journal saved.");
    const restored=await openJournal(raw,secret);
    if(JSON.stringify(restored.profile)!==JSON.stringify(data.profile))throw new Error("Journal belongs to another profile.");
    onRestore(restored);setStatus("Journal restored.");
   }
   setSecret("");setConfirm(false);
  }catch(e){setStatus(e instanceof Error?e.message:"Journal operation failed.");}finally{setBusy(false);}
 }
 return <details><summary>Encrypted local journal vault</summary><p>Opt-in storage on this browser only. One encrypted journal slot; saving can replace it. AES-GCM with PBKDF2-SHA256 (600,000 iterations). No password recovery, cloud sync or protection from a compromised browser while unlocked. Private JSON research exports remain unencrypted.</p><label>Journal passphrase<input type="password" autoComplete="off" minLength={12} maxLength={256} value={secret} onChange={e=>setSecret(e.target.value)}/></label><label className="check"><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/>Allow replacement or deletion of stored journal</label><div className="actions"><button type="button" disabled={busy||secret.length<12} onClick={()=>void act("save")}>Save encrypted journal</button><button type="button" disabled={busy||secret.length<12} onClick={()=>void act("load")}>Restore encrypted journal</button><button type="button" disabled={busy||!confirm} onClick={()=>{try{localStorage.removeItem(SLOT);setStatus("Stored encrypted journal deleted; current in-memory entries remain.");setConfirm(false);}catch{setStatus("Storage unavailable.");}}}>Delete stored journal</button></div><p role="status">{status}</p></details>;
}
