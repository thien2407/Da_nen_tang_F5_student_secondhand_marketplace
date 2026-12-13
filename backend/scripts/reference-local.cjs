// Local rehearsal only. Supply TEST_DATABASE_URL explicitly, never read DATABASE_URL.
const { PrismaClient } = require("@prisma/client");
const data = require("./reference-draft.json");
function localDb(raw) {
  const url = new URL(raw);
  if (
    url.protocol !== "postgresql:" ||
    url.hostname !== "127.0.0.1" ||
    url.pathname !== "/marketplace_test" ||
    url.search ||
    url.hash ||
    !url.port
  )
    throw Error("Expected isolated loopback marketplace_test");
  return new PrismaClient({ datasourceUrl: url.href });
}
async function apply(db) {
  return db.$transaction(
    async (tx) => {
      const counts = [];
      for (const [model, rows, defaults] of [
        [tx.school, data.schools, { active: true }],
        [tx.category, data.categories, { status: "ACTIVE" }],
        [tx.area, data.areas, { active: true }],
      ]) {
        const existing = await model.findMany();
        let count = 0;
        const fold = (value) => value.normalize("NFC").trim().toLowerCase();
        for (const row of rows) {
          const matches = existing.filter(
            (x) =>
              fold(x.name) === fold(row.name) ||
              (row.shortName && fold(x.shortName) === fold(row.shortName)),
          );
          if (matches.length) {
            if (
              matches.length !== 1 ||
              !Object.entries({ ...row, ...defaults }).every(
                ([key, value]) => matches[0][key] === value,
              )
            )
              throw Error("Reference conflict: " + row.name);
            continue;
          }
          await model.create({ data: row });
          count++;
        }
        counts.push(count);
      }
      return counts;
    },
    { isolationLevel: "Serializable" },
  );
}
module.exports = { localDb, apply };
if (require.main === module) {
  const db = localDb(process.env.TEST_DATABASE_URL);
  apply(db)
    .then((counts) => console.log("Created schools, categories, areas", counts))
    .catch(() => {
      console.error("Reference rehearsal failed");
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
