jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
import { test, expect, jest } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
jest.mock("@react-native-async-storage/async-storage", () => ({}));
jest.mock("../src/app/providers/AppProviders", () => ({}));
import { Gallery, MemoTile } from "../src/app/navigation/Marketplace";
import { usePalette } from "../src/shared/theme/usePalette";
jest.mock("../src/shared/theme/usePalette", () => ({
  usePalette: jest.fn(() => ({})),
}));
test("unchanged tile skips a render and a changed price renders once", async () => {
  const props = {
    item: { id: "a", title: "Sách", priceVnd: 1 },
    open: jest.fn(),
  };
  const view = await render(<MemoTile {...props} />);
  const count = usePalette.mock.calls.length;
  expect(count).toBeGreaterThan(0);
  await view.rerender(<MemoTile {...props} />);
  expect(usePalette.mock.calls.length).toBe(count);
  await view.rerender(
    <MemoTile {...props} item={{ ...props.item, priceVnd: 2 }} />,
  );
  expect(usePalette.mock.calls.length).toBe(count + 1);
  await view.unmount();
});

test("F02-08 select thumbnail and close viewer with selection intact", async () => {
  const ui = await render(
    <Gallery product={{ photoIds: ["a", "b"], coverId: "b", title: "Book" }} />,
  );
  await fireEvent.press(ui.getByLabelText("Ảnh 2"));
  await fireEvent.press(ui.getByLabelText("Xem ảnh lớn"));
  await fireEvent.press(await ui.findByText("Đóng ảnh"));
  expect(ui.getByLabelText("Ảnh 2").props.accessibilityState.selected).toBe(
    true,
  );
  await ui.unmount();
});

import { detailLayout } from "../src/features/catalog/domain/detailLayout";
test.each([1, 1.3, 1.5, 2])("UI03 responsive sizing at %s", (scale) => {
  for (const [w, h] of [
    [320, 568],
    [360, 800],
    [375, 667],
    [390, 844],
    [412, 915],
    [430, 932],
    [844, 390],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    const shape = detailLayout(w, h, scale);
    expect(shape.photoHeight).toBeLessThanOrEqual(Math.min(w - 32, h * 0.55));
    if (w / scale < 740) expect(shape.wide).toBe(false);
    if (h / scale < 490) expect(shape.dock).toBe(false);
  }
});
