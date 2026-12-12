const request = require("supertest");
const { Router } = require("express");
const { moduleRouter } = require("../dist/modules");
const { createApp } = require("../dist/app");

const catalog = Router().get("/sample", (_req,res) => res.sendStatus(204));
test("registered controllers receive relative paths", async () => {
  const app = require("express")().use(moduleRouter({ catalog }));
  await request(app).get("/sample").expect(204);
});

test("business endpoints are versioned", async () => {
  const app = createApp(undefined,{catalog});
  await request(app).get("/api/v1/sample").expect(204);
  await request(app).get("/sample").expect(404);
});
