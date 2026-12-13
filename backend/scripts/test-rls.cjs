const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');
const { withActor } = require('../dist/db/withActor');
const { randomUUID } = require('node:crypto');
const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
const a = randomUUID(), b = randomUUID(), eventId = randomUUID();

async function run() {
  assert.ok(process.env.TEST_DATABASE_URL, 'Requires a dedicated test DB');
  try {
    await db.account.createMany({ data: [a,b].map(id => ({
      id, email: id+'@example.test', passwordHash:'fixture', publicName:'fixture'
    })) });
    await db.notification.createMany({ data:[a,b].map(recipientId => ({
      recipientId, eventId, type:'fixture', targetId:eventId
    })) });
    for (const id of [a,b,null,a]) {
      await withActor(db, id, async tx => {
        const rows = await tx.notification.findMany({where:{eventId}});
        assert.deepEqual(rows.map(r => r.recipientId), id ? [id] : []);
        assert.equal(await tx.account.count({where:{id:{in:[a,b]}}}), id ? 1 : 0);
      });
    }
    await db.account.update({where:{id:a},data:{status:'DISABLED'}});
    assert.equal(await withActor(db,a,tx => tx.notification.count({where:{eventId}})),0);
    console.log('PASS RLS account isolation, guest, reuse, disabled');
  } finally {
    await db.notification.deleteMany({where:{eventId}});
    await db.account.deleteMany({where:{id:{in:[a,b]}}});
  }
}
run().catch(e => { console.error(e.message); process.exitCode=1; }).finally(() => db.$disconnect());
