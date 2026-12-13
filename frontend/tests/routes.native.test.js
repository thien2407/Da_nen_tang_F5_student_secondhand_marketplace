import { test, expect } from "@jest/globals";
import { getStateFromPath, StackRouter } from "@react-navigation/native";
import { linking } from "../src/app/navigation/routes";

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
