import { Text } from "react-native";
import { ChatScreen } from "../src/features/chat/presentation/Screen";
import { Canvas } from "../src/features/listings/presentation/Canvas";
import { Entry } from "../src/features/listings/presentation/Entry";
import { Input } from "../src/features/auth/presentation/AccountUI";
import { Panel, Field } from "../src/shared/ui/Controls";
jest.mock("@expo-google-fonts/be-vietnam-pro", () => ({
  useFonts: () => [true, null],
}));
import { render, fireEvent } from "@testing-library/react-native";
import { Platform, Keyboard, Dimensions } from "react-native";
import { AiAssistantScreen } from "../src/features/ai/presentation/AiAssistantScreen";
import { MobileFrame } from "../src/app/navigation/MobileFrame";
import { useAppState } from "../src/app/providers/AppProviders";
jest.mock("../src/app/providers/AppProviders", () => ({
  useAppState: jest.fn(),
}));
jest.mock("../src/core/config/environment", () => ({
  appConfig: { source: "api" },
}));
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children, edges }) => {
    const { View } = require("react-native");
    return (
      <View testID="system-safe" accessibilityLabel={edges.join(",")}>
        {children}
      </View>
    );
  },
}));
const sizes = [
  [320, 568, 280],
  [360, 640, 300],
  [360, 800, 320],
  [390, 844, 336],
  [412, 915, 360],
  [600, 960, 366],
  [800, 1280, 400],
  [360, 480, 240],
];
test.each(sizes)(
  "Android assistant %dx%d, keyboard %d dp",
  async (width, height, ime) => {
    const os = Platform.OS;
    const dimensions = jest.spyOn(Dimensions, "get");
    const keyboard = jest.spyOn(Keyboard, "metrics");
    Platform.OS = "android";
    useAppState.mockReturnValue({ api: {} });
    try {
      for (const fontScale of [1, 1.3, 1.5]) {
        for (const bottom of [24, 48]) {
          dimensions.mockImplementation((key) => ({
            width,
            height: key === "screen" ? height : height - bottom,
            fontScale,
            scale: 2,
          }));
          keyboard.mockReturnValue(undefined);
          const screen = () => (
            <MobileFrame>
              <AiAssistantScreen navigation={{}} route={{}} />
            </MobileFrame>
          );
          const ui = await render(screen());
          expect(ui.getByTestId("system-safe").props.accessibilityLabel).toBe(
            "left,right,bottom",
          );
          const draft =
            "Hỏi về laptop" + String.fromCharCode(10) + "Dưới 7 triệu";
          await fireEvent.changeText(
            ui.getByLabelText("Câu hỏi cho trợ lý"),
            draft,
          );
          keyboard.mockReturnValue({
            screenY: height - ime,
            height: ime,
            width,
            screenX: 0,
          });
          await ui.rerender(screen());
          expect(ui.getByTestId("system-safe").props.accessibilityLabel).toBe(
            "left,right",
          );
          const input = ui.getByLabelText("Câu hỏi cho trợ lý");
          expect(input.props.value).toBe(draft);
          expect(input.props.style.maxHeight).toBeLessThanOrEqual(
            height - ime < 350 ? 50 : height - ime < 500 ? 62 : 94,
          );
          expect(ui.getByText(draft.length + "/500")).toBeTruthy();
          expect(
            ui.getByRole("button", { name: "Gửi câu hỏi" }).props
              .accessibilityState.disabled,
          ).toBe(false);
          keyboard.mockReturnValue(undefined);
          await ui.rerender(screen());
          expect(ui.getByLabelText("Câu hỏi cho trợ lý").props.value).toBe(
            draft,
          );
          expect(
            ui.getByTestId("system-safe").props.accessibilityLabel,
          ).toContain("bottom");
          await ui.unmount();
        }
      }
    } finally {
      Platform.OS = os;
      keyboard.mockRestore();
      dimensions.mockRestore();
    }
  },
  30000,
);

test.each(sizes)(
  "chat, listing, account and report %dx%d keyboard %d",
  async (width, height, ime) => {
    const os = Platform.OS;
    const dim = jest.spyOn(Dimensions, "get");
    const keyboard = jest.spyOn(Keyboard, "metrics");
    Platform.OS = "android";
    try {
      for (const fontScale of [1, 1.3, 1.5])
        for (const inset of [24, 48]) {
          dim.mockImplementation((key) => ({
            width,
            height: key === "screen" ? height : height - inset,
            fontScale,
            scale: 2,
          }));
          const send = jest.fn(),
            cancel = jest.fn(),
            noop = () => {};
          const screen = () => (
            <>
              <MobileFrame>
                <ChatScreen
                  status="ready"
                  mode="thread"
                  messages={[]}
                  canSend
                  draft={{
                    phase: "failed",
                    text: "Gửi thử",
                    photo: { uri: "file:///sample.jpg" },
                    error: "Mất mạng",
                  }}
                  editText={noop}
                  send={send}
                  cancelPhoto={cancel}
                  choosePhoto={noop}
                  openPhoto={noop}
                  reload={noop}
                />
              </MobileFrame>
              <Canvas page="form" footer={<Text>Lưu nháp</Text>}>
                <Entry
                  label="Giá bán"
                  value="100000"
                  onChange={noop}
                  editable
                />
                <Entry label="Mô tả" value="Sách" onChange={noop} editable />
              </Canvas>
              <Panel>
                <Input
                  label="Email"
                  secure={false}
                  value="test@example.test"
                  onChange={noop}
                />
                <Field
                  label="Lý do báo cáo"
                  value="Trùng tin"
                  onChange={noop}
                />
              </Panel>
            </>
          );
          keyboard.mockReturnValue(undefined);
          const ui = await render(screen());
          for (const opened of [true, false]) {
            keyboard.mockReturnValue(
              opened
                ? { screenY: height - ime, height: ime, width, screenX: 0 }
                : undefined,
            );
            await ui.rerender(screen());
            expect(ui.getByLabelText("Nhập tin nhắn").props.value).toBe(
              "Gửi thử",
            );
            expect(ui.getByLabelText("Xem trước ảnh").props.style.width).toBe(
              opened || height - inset < 500 ? 48 : 96,
            );
            expect(ui.getByLabelText("Giá bán").props.keyboardType).toBe(
              "number-pad",
            );
            expect(ui.getByLabelText("Mô tả").props.multiline).toBe(true);
            expect(ui.getAllByText("Lưu nháp")).toHaveLength(1);
            expect(ui.getByLabelText("Email").props.value).toBe(
              "test@example.test",
            );
            expect(ui.getByLabelText("Lý do báo cáo").props.value).toBe(
              "Trùng tin",
            );
            expect(send).not.toHaveBeenCalled();
            expect(cancel).not.toHaveBeenCalled();
            if (opened) await fireEvent.press(ui.getByText("Gửi lại"));
            if (opened) {
              expect(send).toHaveBeenCalledTimes(1);
              send.mockClear();
            }
          }
          await ui.unmount();
        }
    } finally {
      Platform.OS = os;
      dim.mockRestore();
      keyboard.mockRestore();
    }
  },
  30000,
);
