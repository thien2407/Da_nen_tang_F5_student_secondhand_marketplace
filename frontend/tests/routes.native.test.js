import { test, expect } from "@jest/globals";
import { getPathFromState, getStateFromPath, StackRouter } from "@react-navigation/native";
import { linking, moderationParams } from "../src/app/navigation/routes";
import { rewrites } from "../vercel.json";

test.each([
  ["Home", "/market"],
  ["Categories", "/market/categories"],
  ["Search", "/market/search"],
  ["Results", "/market/results?q=laptop"],
])("H10.17.01 · direct URL opens %s through the staging SPA", (name, url) => {
  const path = url.split("?")[0];
  const rule = rewrites.find(({ source }) =>
    source === path || (source === "/market/:path*" && path.startsWith("/market/")),
  );
  expect(rule?.destination).toBe("/index.html");
  expect(getStateFromPath(url, linking.config)?.routes.at(-1)?.name).toBe(name);
});

test("detail link goes back to the marketplace", () => {
  const id = "b11da9f1-79ba-453d-8417-ccae3a3dfe60";
  const partial = getStateFromPath("/listings/" + id, linking.config);
  const router = StackRouter({});
  const options = {
    routeNames: ["Launch", "Home", "Detail"],
    routeParamList: {},
    routeGetIdList: {},
  };
  const state = router.getRehydratedState(partial, options);
  expect(state.routes[state.index].params.id).toBe(id);
  const back = router.getStateForAction(state, { type: "GO_BACK" }, options);
  expect(back.routes[back.index].name).toBe("Home");
});

test.each(["C05", "H03", "K07"])("moderation link preserves %s and its target", (page) => {
  const id = "b11da9f1-79ba-453d-8417-ccae3a3dfe60";
  const state = getStateFromPath("/moderation/" + page + "/" + id, linking.config);
  expect(state.routes.at(-1)).toMatchObject({ name: "Moderation", params: { page, id } });
});

const target = "b11da9f1-79ba-453d-8417-ccae3a3dfe60";
const range = { from: "2026-12-01T00:00:00.000Z", to: "2026-12-10T00:00:00.000Z" };

test.each([
  ["K02", { ...range, restricted: "true" }],
  ["K04", { sellerId: target }],
  ["K06", { ...range, listingId: target, status: "PENDING" }],
  ["K11", { targetId: target }],
])("refresh restores filters on %s", (page, filters) => {
  const params = { page, filters };
  const url = getPathFromState({ routes: [{ name: "Moderation", params }] }, linking.config);
  const state = getStateFromPath(url, linking.config);
  expect(moderationParams(state.routes.at(-1).params)).toMatchObject(params);
});

test.each([
  "[object Object]", "{", "null", "[]", '{"sellerId":45}', '{"sellerId":"bad"}',
  '{"targetId":"' + target + '"}', '{"from":"invalid"}',
  JSON.stringify({ from: range.to, to: range.from }),
])("invalid K04 filters are ignored: %s", (raw) => {
  const url = "/moderation/K04?filters=" + encodeURIComponent(raw);
  const state = getStateFromPath(url, linking.config);
  expect(moderationParams(state.routes.at(-1).params).filters ?? {}).toEqual({});
});
