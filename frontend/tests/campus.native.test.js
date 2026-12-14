jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
import { render, fireEvent } from "@testing-library/react-native";
import { matchesCampus, schoolLabel } from "../src/shared/campus";
import { LookupSheet } from "../src/features/catalog/presentation/LookupSheet";
import { Selector } from "../src/features/listings/presentation/Selector";
const data = require("../../backend/scripts/reference-draft.json");
const items = data.areas.map((row, index) => ({ ...row, id: "area-" + index }));
test("each member school resolves its own code without conflating exchange points", () => {
  for (const school of data.schools) {
    const code = school.shortName;
    expect(data.schools.filter((row) => matchesCampus(row.name, code))).toEqual(
      [school],
    );
    expect(schoolLabel(school.name)).toContain(code);
    expect(items.filter((row) => matchesCampus(row.name, code))).toHaveLength(
      code === "VKU" ? 3 : 1,
    );
  }
  expect(
    items.filter((row) => matchesCampus(row.name, "SU PHAM")),
  ).toHaveLength(2);
  expect(
    items.filter((row) => matchesCampus(row.name, "  đh   bach khoa ")),
  ).toHaveLength(1);
  expect(items.filter((row) => matchesCampus(row.name, "SPKT"))).toHaveLength(
    1,
  );
});
test("region picker selects the API id, supports clearing and no matches", async () => {
  const choose = jest.fn();
  const ui = await render(
    <LookupSheet items={items} value="" choose={choose} close={() => {}} />,
  );
  const input = ui.getByLabelText("Tìm khu vực");
  await fireEvent.changeText(input, "abcxyz");
  expect(ui.getByText(/Không tìm thấy lựa chọn/)).toBeTruthy();
  await fireEvent.changeText(input, "bach khoa");
  await fireEvent.press(ui.getByText("ĐH Bách khoa (DUT)"));
  expect(choose).toHaveBeenCalledWith("area-3");
  await fireEvent.press(ui.getByText("Tất cả khu vực"));
  expect(choose).toHaveBeenLastCalledWith("");
});
test("listing area requires explicit confirmation", async () => {
  const apply = jest.fn();
  const ui = await render(
    <Selector
      title="Khu vực giao dịch"
      campus
      items={items}
      value=""
      apply={apply}
    />,
  );
  await fireEvent.press(ui.getByText(/Chọn khu vực giao dịch/));
  await fireEvent.changeText(ui.getByLabelText("Tìm Khu vực giao dịch"), "ute");
  await fireEvent.press(ui.getByText("ĐH Sư phạm Kỹ thuật (UTE)"));
  expect(apply).not.toHaveBeenCalled();
  await fireEvent.press(ui.getByText("Xác nhận"));
  expect(apply).toHaveBeenCalledWith("area-7");
});

test("profile and browse find each school by full name and common aliases", async () => {
  const options = data.schools.map((row, index) => ({
    id: "school-" + index,
    name: row.name,
  }));
  const choose = jest.fn();
  const ui = await render(
    <LookupSheet
      school
      items={options}
      value=""
      choose={choose}
      close={() => {}}
    />,
  );
  await fireEvent.changeText(ui.getByLabelText("Tìm trường học"), "DHSPKT");
  await fireEvent.press(ui.getByText("Trường Đại học Sư phạm Kỹ thuật (UTE)"));
  expect(choose).toHaveBeenCalledWith("school-5");
  expect(matchesCampus("ĐH Bách khoa (DUT)", "Trường Đại học Bách khoa")).toBe(
    true,
  );
  expect(matchesCampus("Trường Đại học Ngoại ngữ", "UFLS")).toBe(true);
  expect(matchesCampus("Thư viện VKU", "viet han")).toBe(true);
  expect(matchesCampus("constructor", "DUT")).toBe(false);
});

test("legacy areas remain selectable after campus choices without changing the source", () => {
  const { campusOptions } = require("../src/shared/campus");
  const old = { id: "legacy", name: "Khu mẫu" };
  const mixed = [old, ...items];
  expect(campusOptions(mixed, "")).toEqual([...items, old]);
  expect(campusOptions(mixed, "khu mau")).toEqual([old]);
  expect(mixed[0]).toBe(old);
});
