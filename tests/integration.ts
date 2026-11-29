import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3420";
if (!["localhost","127.0.0.1"].includes(new URL(base).hostname)) throw new Error("Use um ambiente de teste local.");
const post = (path:string,data:unknown) => fetch(base+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
assert.equal((await fetch(base+"/api/health/ready")).status,200);
const user = {firstName:"Teste",lastName:"CI",email:randomUUID()+"@example.invalid",password:"senha de teste",confirmPassword:"senha de teste"};
assert.equal((await post("/api/v1/sign-up",{...user,confirmPassword:"outra"})).status,400);
const accounts=await Promise.all([post("/api/v1/sign-up",user),post("/api/v1/sign-up",user)]);
assert.deepEqual(accounts.map(r=>r.status).sort(),[201,400]);
const feedback={id:randomUUID(),product:"fones-sem-fio",rating:4,comment:"A bateria durou bastante."};
assert.equal((await post("/api/v1/feedback",feedback)).status,201);
assert.equal((await post("/api/v1/feedback",feedback)).status,200);
assert.equal((await post("/api/v1/feedback",{...feedback,rating:1})).status,409);
const digest = await (await fetch(base+"/api/v1/automations/digest")).json();
assert(digest.stats.total >= 1 && digest.topics.some((t:{topic:string})=>t.topic==="bateria"));
assert.equal((await post("/api/v1/automations/digest",{})).status,401);
assert.equal((await fetch(base+"/api/v1/automations/daily")).status,401);
const report = await (await post("/api/v1/automations/daily",{})).json();
assert(report.registrations >= 1);
assert.deepEqual(await (await post("/api/v1/automations/daily",{})).json(),report);
console.log("Contrato HTTP, concorrência, persistência, idempotência e automações aprovados.");
const createProduct = async (name:string) => {
  const response=await post("/api/v1/products",{name});
  assert.equal(response.status,201);
  return (await response.json()).id as string;
};
const lamp=await createProduct("Luminária "+randomUUID());
const book=await createProduct("Livro "+randomUUID());
assert.equal((await post("/api/v1/feedback",{...feedback,id:randomUUID(),product:lamp,rating:3})).status,201);
for(const [product,total] of [[lamp,1],[book,0]] as const) {
  const snapshot=await (await fetch(base+"/api/v1/automations/digest?product="+product)).json();
  assert.equal(snapshot.product,product);
  assert.equal(snapshot.stats.total,total);
}
