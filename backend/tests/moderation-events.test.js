const { change } = require("../dist/modules/moderation/events");

test.each([true, false])("one event path with callback=%s", async (injected) => {
  const trace = [];
  const db = {
    $transaction: async (run) => {
      await run({
        $executeRaw: async () => {},
        $queryRaw: async ([sql]) => {
          if (sql.includes("pg_notify")) trace.push("notify");
        },
      });
      trace.push("commit");
    },
  };
  const event = { name: "listing.changed", eventId: "e", targetId: "t", version: 2 };
  await change(
    db,
    "actor",
    async ({ events }) => events.push(event),
    injected ? async (sent) => trace.push(sent) : undefined,
  );
  expect(trace).toEqual(injected ? ["commit", event] : ["notify", "commit"]);
});
