import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import { serverConfig } from "../src/config/environment";

const db = new PrismaClient();
const id = (n: number) => "feed0000-0000-4000-8000-" + String(n).padStart(12,"0");

async function seed() {
  assert(serverConfig(process.env).stage === "development" && process.env.SEED_DEMO === "true",
    "Explicit development seed opt-in required");
  await db.$transaction(async tx => {
    await tx.school.createMany({ data: [{id:id(1),name:"VKU Demo",shortName:"VKU",city:"Đà Nẵng"}], skipDuplicates:true });
    const accounts = ["Người bán","Người mua","Quản trị","Đã khóa"];
    await tx.account.createMany({ data: accounts.map((publicName,i) => ({
      id:id(i+2), email:"demo"+i+"@example.test", schoolId:id(1), publicName,
      passwordHash:"!disabled-fixture", verifiedAt:new Date(),
      role:i===2 ? "ADMIN" as const : "USER" as const,
      status:i===3 ? "DISABLED" as const : "ACTIVE" as const,
    })), skipDuplicates:true });
    assert.equal(await tx.account.count({where:{id:{in:[2,3,4,5].map(id)}}}),4);
    assert.equal((await tx.account.findUniqueOrThrow({where:{id:id(4)}})).role,"ADMIN");
  }, {timeout:30000});
}

seed().catch(() => { console.error("Demo seed failed. Check development opt-in and migrations."); process.exitCode=1; })
  .finally(() => db.$disconnect());
