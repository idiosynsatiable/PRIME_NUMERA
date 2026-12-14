import {useState} from "react";
import {sealAxiom,openAxiom,type AxiomProfile,type AxiomVault} from "./omega-axiom-vault";
import type {FrozenProtocol,Finding} from "./omega-axiom";
const SLOT="numera.axiom.encrypted.v1";
export function AxiomVaultPanel({profile,protocol,findings,onRestore}:{profile:AxiomProfile;protocol:FrozenProtocol|null;findings:Finding[];onRestore:(x:AxiomVault)=>void}){
 const [secret,setSecret]=useState(""),[busy,setBusy]=useState(false),[confirm,setConfirm]=useState(false),[message,setMessage]=useState("");
 async function act(mode:"save"|"restore"){
  setBusy(true);setMessage("");
  try{
   if(mode==="save"){
    if(!protocol)throw new Error("Freeze a protocol first.");
    if(localStorage.getItem(SLOT)&&!confirm)throw new Error("Confirm replacement of the encrypted journal first.");
    localStorage.setItem(SLOT,await sealAxiom({schema:1,profile,protocol,findings},secret));setMessage("AXIOM journal saved encrypted.");
   }else{
    if(protocol&&!confirm)throw new Error("Confirm replacement of the current in-memory protocol first.");
    const raw=localStorage.getItem(SLOT);if(!raw)throw new Error("No encrypted AXIOM journal saved.");
    onRestore(await openAxiom(raw,secret,profile));setMessage("AXIOM journal restored.");
   }
   setSecret("");setConfirm(false);
  }catch(e){setMessage(e instanceof Error?e.message:"AXIOM vault operation failed.");}finally{setBusy(false);}
 }
 return <details><summary>Encrypted AXIOM vault</summary><p>One independent encrypted slot on this browser. Save explicitly after recording findings. No cloud sync or password recovery. Restoring replaces the current session only after confirmation if a protocol exists.</p><label>AXIOM passphrase<input aria-label="AXIOM passphrase" type="password" autoComplete="off" minLength={12} maxLength={256} value={secret} onChange={e=>setSecret(e.target.value)}/></label><label><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/>Confirm replacement or deletion</label><div className="actions"><button type="button" disabled={busy||!protocol||secret.length<12} onClick={()=>void act("save")}>Save AXIOM vault</button><button type="button" disabled={busy||secret.length<12} onClick={()=>void act("restore")}>Restore AXIOM vault</button><button type="button" disabled={busy||!confirm} onClick={()=>{try{localStorage.removeItem(SLOT);setMessage("Stored AXIOM journal deleted; session remains.");setConfirm(false);}catch{setMessage("Storage unavailable.");}}}>Delete AXIOM vault</button></div><p role="status">{message}</p></details>;
}
