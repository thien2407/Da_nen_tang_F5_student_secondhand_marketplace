const { communication } = require("../dist/communication");
const { createApp } = require("../dist/app");
const request = require("supertest");
const logger = require("../dist/infrastructure/logger").logger;
const app = createApp(logger, communication({}, "test"));
const routes = [
  "GET /favorites",
  "GET /favorites/changes",
  "PUT /listings/id/favorite",
  "GET /conversations",
  "POST /conversations",
  "GET /conversations/id/messages",
  "POST /conversations/id/messages",
  "PATCH /conversations/id/read",
  "PATCH /conversations/id/hide",
  "GET /notifications",
  "GET /notifications/unread-count",
  "PATCH /notifications/id/read",
  "PATCH /notifications/read-all",
  "POST /devices",
  "DELETE /devices/id",
];
test.each(routes)("protected route %s", async (route) => {
  const [method, path] = route.split(" ");
  await request(app)
    [method.toLowerCase()]("/api/v1" + path)
    .expect(401);
});
