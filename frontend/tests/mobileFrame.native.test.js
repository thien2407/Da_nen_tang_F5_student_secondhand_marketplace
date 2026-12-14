import { render } from "@testing-library/react-native";
import { Text } from "react-native";
import { MobileFrame } from "../src/app/navigation/MobileFrame";
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ edges, children }) => {
    const { View } = require("react-native");
    return (
      <View testID="safe" accessibilityLabel={edges.join(",")}>
        {children}
      </View>
    );
  },
}));
jest.mock(
  "react-native/Libraries/Components/Keyboard/KeyboardAvoidingView",
  () => ({
    __esModule: true,
    default: ({ behavior, children }) => {
      const { View } = require("react-native");
      return (
        <View testID="avoid" accessibilityLabel={behavior}>
          {children}
        </View>
      );
    },
  }),
);
test.each([
  [{}, "left,right,bottom", true],
  [{ tabs: true }, null, true],
  [{ editListing: true }, "bottom", false],
])(
  "mobile safe edges and keyboard ownership %j",
  async (props, edges, avoid) => {
    const ui = await render(
      <MobileFrame {...props}>
        <Text>input</Text>
      </MobileFrame>,
    );
    expect(ui.queryByTestId("safe")?.props.accessibilityLabel ?? null).toEqual(
      edges,
    );
    expect(ui.queryByTestId("avoid")?.props.accessibilityLabel ?? null).toBe(
      avoid ? "padding" : null,
    );
    expect(ui.getByText("input")).toBeTruthy();
  },
);
