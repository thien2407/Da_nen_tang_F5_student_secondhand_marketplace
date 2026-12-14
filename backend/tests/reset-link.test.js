const request = require("supertest");
const { createApp } = require("../dist/app");
const { authRouter } = require("../dist/modules/auth/controller");

test.each([
  [null, "RESET_INVALID"],
  [{ usedAt: new Date() }, "RESET_USED"],
  [{ revokedAt: new Date() }, "RESET_REPLACED"],
  [{ expiresAt: new Date(0) }, "RESET_EXPIRED"],
])("H16.02.05 reset link %j returns %s", async (record, code) => {
  const findFirst = jest.fn().mockResolvedValue(record);
  const tx = {
    $executeRaw: jest.fn(),
    accountVerification: {
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      findFirst,
    },
  };
  const db = { $transaction: work => work(tx) };
  const app = createApp({ info() {} }, {
    auth: authRouter(db, jest.fn(), "test-only"),
  });
  const response = await request(app).post("/api/v1/auth/reset-password")
    .send({ token: "test-link", newPassword: "fixture-only" })
    .expect(400);
  expect(response.body.code).toBe(code);
  expect(findFirst.mock.calls[0][0].where.purpose).toBe("PASSWORD_RESET");
});
