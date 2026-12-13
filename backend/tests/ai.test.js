const request=require("supertest");
const jwt=require("jsonwebtoken");
const {createApp}=require("../dist/app");
const {aiRouter}=require("../dist/modules/ai/controller");
const {aiSettings}=require("../dist/modules/ai/config");
const {consult}=require("../dist/modules/ai/context");
const ids=[1,2,3].map(n=>"00000000-0000-4000-8000-00000000000"+n);
const secret="demo".repeat(10);
function setup({role="USER",restricted=false,status="ACTIVE",verified=true,disabled=false}={}){
 const provider=jest.fn().mockResolvedValue({keyword:"laptop"});
 const accountId=ids[0];
 const token=jwt.sign({sub:accountId,sid:ids[1]},secret);
 const tx={
  $executeRaw:async()=>1,$queryRaw:async()=>[{ok:true}],
  session:{findFirst:async({where})=>where.account.status===status&&verified&&where.account.verifiedAt.not===null?{accountId,account:{role}}:null},
  restriction:{findFirst:async()=>restricted?{id:"r"}:null},
  aiDailyUsage:{findUnique:async()=>({requestCount:2})},
  school:{findMany:async()=>[]},category:{findMany:async()=>[]},area:{findMany:async()=>[]},listing:{findMany:async()=>[]}
 };
 const db={$transaction:fn=>fn(tx)};
 const app=createApp({info:jest.fn()},{ai:aiRouter(db,secret,disabled?null:{AI_PROVIDER_DAILY_LIMIT:25},provider)});
 const send=(op="search")=>request(app)[op==="usage"?"get":"post"]("/api/v1/ai/"+op).set("Authorization","Bearer "+token);
 return {app,send,provider,tx};
}
test("authenticated search and disabled fallback",async()=>{
 expect(aiSettings({AI_ENABLED:"true"})).toBeUndefined();
 const {send,provider}=setup();
 const res=await send().send({question:"Laptop dưới 7 triệu"}).expect(200);
 expect(res.body.data.filters.maxPrice).toBe(6999999);
 expect(provider).toHaveBeenCalledTimes(1);
 const off=setup({disabled:true});
 await off.send().send({question:"x"}).expect(503);
 await request(off.app).get("/api/health").expect(200);
 expect(off.provider).not.toHaveBeenCalled();
});
test("guest unverified disabled and restricted access",async()=>{
 await request(setup().app).post("/api/v1/ai/search").expect(401);
 for(const state of [{verified:false},{status:"DISABLED"}]){
 const {send,provider}=setup(state);
 await send().send({question:"Laptop"}).expect(401);
 expect(provider).not.toHaveBeenCalled();
 }
 for(const role of ["USER","ADMIN"]){
 const {send,provider}=setup({role,restricted:true});
 const usage=await send("usage").expect(200);
 expect(usage.body.data.remaining).toBe(18);
 await send("describe").expect(403);
 expect(provider).not.toHaveBeenCalled();
 await send().send({question:"Bàn"}).expect(200);
 }
});
const signal=new AbortController().signal;
const cards=ids.map((id,i)=>({id,title:"Laptop",priceVnd:6000000+i*1000000,condition:"GOOD",status:"ACTIVE"}));
const refs=async()=>({schools:[],categories:[],areas:[]});
test("reject fabricated fields prices and foreign ids",async()=>{
 const {provider,send}=setup();
 provider.mockResolvedValueOnce({keyword:"Bàn",privateKey:secret});
 const response=await send().send({question:"Bàn"}).expect(502);
 expect(JSON.stringify(response.body)).not.toContain(secret);
 for(const data of [{order:ids.slice(1),priority:"price"},{order:ids.slice(0,2),priority:"price",priceVnd:1},{order:ids.slice(0,2),priority:"price",spec:"64GB"}]){
 await expect(consult("compare",{listingIds:ids.slice(0,2)},{refs,find:async()=>cards},async()=>data,signal)).rejects.toMatchObject({status:502});
 }
});
