const test = require("node:test");
const assert = require("node:assert/strict");

test("feature registry matches actual feature folders",async()=>{
  const {features}=await import("../src/app/bootstrap/features.ts");
  const dirs=require("node:fs").readdirSync("src/features",{withFileTypes:true});
  assert.deepEqual(Object.keys(features).sort(),dirs.filter(d=>d.isDirectory()).map(d=>d.name).sort());
});

test("mock is offline and invalid live responses never fall back to mock",async()=>{
  const {categories}=await import("../src/features/catalog/data/categories.ts");
  const api={get:async()=>({data:{}})};
  assert.equal((await categories(api,"mock").categories())[0].name,"Sách");
  await assert.rejects(categories(api,"http").categories());
});

test("API reads current session for each request",async()=>{
  const {createApiClient}=await import("../src/core/api/client.ts");
  let token="fixture";
  const api=createApiClient("https://example.test",()=>token);
  api.defaults.adapter=async config=>({data:config.headers.get("Authorization")});
  assert.equal((await api.get("/me")).data,"Bearer fixture");
  token=null;
  assert.equal((await api.get("/me")).data,undefined);
});

test("rotation preserves filters and logout forgets credentials",async()=>{
  const {createAppState}=await import("../src/app/providers/state.ts");
  const state=createAppState();
  state.setSession("a","one");
  state.filters.setState({search:"sách"});
  state.setSession("a","two");
  assert.equal(state.filters.getState().search,"sách");
  assert.equal(state.token(),"two");
  state.changeAccount(null);
  assert.equal(state.token(),null);
});
