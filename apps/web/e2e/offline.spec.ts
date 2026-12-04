import {test,expect} from "@playwright/test";
test("offline shell calculates locally without caching share or API responses",async({page,context})=>{
 await page.goto("/");
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 const cached=await page.evaluate(async()=>{const out:string[]=[];for(const key of await caches.keys())if(key.startsWith("numera-shell-"))for(const request of await (await caches.open(key)).keys())out.push(new URL(request.url).pathname);return out;});
 expect(cached).toContain("/");
 expect(cached).toContain("/icon-192.png");
 expect(cached.some(p=>p.startsWith("/api/")||p.startsWith("/s/"))).toBe(false);
 await context.setOffline(true);
 try{
  await page.reload();
  const form=page.locator("#begin form");
  await form.getByLabel("Birth name",{exact:true}).fill("Ada Lovelace");
  await form.getByLabel("Birth date",{exact:true}).fill("1993-11-21");
  await form.getByRole("button",{name:"Reveal my numbers"}).click();
  await expect(page.locator("#omega")).toContainText("Scorpio");
  await page.locator("#omega").getByRole("button",{name:"13 × 28 & FORTUNA"}).click();
  await expect(page.locator("#omega").getByRole("heading",{name:"CHRONOS Ω · 13 × 28 calendar"})).toBeVisible();
  const apiFailed=await page.evaluate(async()=>{try{await fetch("/api/shares");return false;}catch{return true;}});
  expect(apiFailed).toBe(true);
 }finally{await context.setOffline(false);}
});
