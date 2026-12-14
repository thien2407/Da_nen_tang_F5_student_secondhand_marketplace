import { marketEdges } from "../src/shared/ui/mobileLayout";
test("only standalone results own the bottom edge", () => {
  expect(marketEdges(true)).toContain("bottom");
  expect(marketEdges(false)).not.toContain("bottom");
});
