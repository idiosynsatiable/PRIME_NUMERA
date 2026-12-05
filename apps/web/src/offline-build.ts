import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import type { Plugin } from "vite";

export function offlineShell():Plugin {
 return {
  name:"numera-offline-shell",
  apply:"build",
  async generateBundle(_options,bundle){
   const publicPaths=["favicon.svg","manifest.webmanifest","astronomy-license.html","art/architect.webp","art/phoenix-v2.webp"];
   const publicFile=(p:string)=>readFileSync(new URL("../public/"+p,import.meta.url));
   const icons=[192,512];
   const iconAssets=await Promise.all(icons.map(async n=>({name:"icon-"+n+".png",data:await sharp(publicFile("favicon.svg"),{density:300}).resize(n,n).png().toBuffer()})));
   const hash=createHash("sha256");
   const files=Object.keys(bundle).sort();
   for(const name of files){const entry=bundle[name]!;hash.update(name);hash.update(entry.type==="chunk"?entry.code:entry.source);}
   for(const p of publicPaths){hash.update(p);hash.update(publicFile(p));}
   for(const icon of iconAssets){hash.update(icon.data);this.emitFile({type:"asset",fileName:icon.name,source:icon.data});}
   const cache="numera-shell-"+hash.digest("hex").slice(0,20);
   const urls=["/",...files.filter(p=>p!=="index.html").map(p=>"/"+p),...publicPaths.map(p=>"/"+p),...iconAssets.map(p=>"/"+p.name)];
   const worker=`const CACHE=${JSON.stringify(cache)};
const URLS=${JSON.stringify(urls)};
const ASSETS=new Set(URLS.filter(p=>p!=="/"));
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(p=>new Request(p,{cache:"reload",credentials:"omit"})));})());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("numera-shell-")&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin||url.search)return;
 // Never intercept share URLs, API requests, personal exports or unknown routes.
 if(req.mode==="navigate"&&url.pathname==="/"){
  event.respondWith(fetch(req).catch(async()=>{const cached=await (await caches.open(CACHE)).match("/");return cached||Response.error();}));return;
 }
 if(ASSETS.has(url.pathname))event.respondWith((async()=>{const cached=await (await caches.open(CACHE)).match(url.pathname);return cached||fetch(req);})());
});
`;
   this.emitFile({type:"asset",fileName:"sw.js",source:worker});
  }
 };
}
