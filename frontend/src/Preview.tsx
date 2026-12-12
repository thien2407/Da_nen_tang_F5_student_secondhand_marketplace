import { states } from "./Scenario";
import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { Image } from "expo-image";
import { colors, designWidth } from "./theme";
import { names } from "./layouts";

const wifi = require("../assets/design/fca3ac5953d62e0e.svg");
const darkWifi = require("../assets/design/41fbb4b79e068c6d.svg");
const adminWifi = require("../assets/design/60ed3bc672f5e8e5.svg");

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  night: { backgroundColor: colors.ink },
  time: { flex: 1, color: colors.ink, fontFamily: "Medium" },
  admin: { fontFamily: "Bold" },
  light: { color: colors.white },
  fill: { backgroundColor: colors.ink },
  lightFill: { backgroundColor: colors.white },
  bottom: { justifyContent: "center" },
});

// Web has no device status or gesture area. Reserve the same space as the source frames.
export function PreviewBar({
  id,
  width,
  bottom = false,
}: {
  id: number;
  width: number;
  bottom?: boolean;
}) {
  const admin = (names[id] ?? states[id]?.name)?.startsWith("K");
  const dark = id === 2192;
  const scale = width / designWidth;
  const size = (admin ? 24 : 16) * scale;
  const fill = dark ? styles.lightFill : styles.fill;
  if (bottom)
    return (
      <View
        aria-hidden
        style={[
          styles.bar,
          styles.bottom,
          dark && styles.night,
          { height: 34 * scale },
        ]}
      >
        {!admin ? (
          <View
            style={[
              fill,
              {
                height: 4 * scale,
                width: 134 * scale,
                borderRadius: 2 * scale,
              },
            ]}
          />
        ) : null}
      </View>
    );
  return (
    <View
      aria-hidden
      style={[
        styles.bar,
        dark && styles.night,
        {
          height: (admin ? 47 : 44) * scale,
          paddingHorizontal: 16 * scale,
          gap: 8 * scale,
        },
      ]}
    >
      <Text
        style={[
          styles.time,
          admin && styles.admin,
          dark && styles.light,
          { fontSize: 14 * scale, lineHeight: 20 * scale },
        ]}
      >
        9:41
      </Text>
      <Image
        source={admin ? adminWifi : dark ? darkWifi : wifi}
        style={{
          width: size,
          height: size,
          marginRight: admin ? 30 * scale : 0,
        }}
      />
      {!admin ? (
        <View
          style={[
            fill,
            { width: 22 * scale, height: 11 * scale, borderRadius: 4 * scale },
          ]}
        />
      ) : null}
    </View>
  );
}
