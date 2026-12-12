import { useMarket } from "./MarketStore";
import directLinks from "./prototypeLinks.json";
import React, { memo, useMemo, useRef, useState } from "react";
import {
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageStyle,
  type ViewStyle,
} from "react-native";
import { Image } from "expo-image";
import { assets, screens } from "./layouts";
import { colors, makeStyles } from "./theme";
import { destination } from "./routes";
import type { Layout } from "./types";
import { Favorites, Moderation, Selection, type Choices } from "./selection";
import {
  createFavorites,
  firstSampleReport,
  notificationDetail,
  reportDetails,
  reportedListing,
  sampleReport,
  updateReportRows,
  type SampleReport,
} from "./prototypeData";
import { arrange } from "./catalog";
import {
  filterRail,
  notificationForRow,
  type SampleNotification,
} from "./railFilters";
import { authMenu } from "./prototypeMode";
import { codes, Links, ReviewData } from "./Scenario";
import { panels } from "./dialogs";
import { PreviewBar } from "./Preview";

export type ScreenDetails = {
  report?: SampleReport;
  notification?: SampleNotification;
};

type Props = ScreenDetails & {
  id: number;
  width: number;
  go: (id: number, details?: ScreenDetails) => void;
  teamReview: boolean;
  reference?: boolean;
};
const pressedStyle = { opacity: 0.7 };
const { favoriteGrid, favoriteIds, isFavorite, managedFavorites } =
  createFavorites(screens[1683](), screens[9734](), screens[10216]());
const defaultReport = firstSampleReport(screens[32807]());
const styles = StyleSheet.create({
  input: { padding: 0, margin: 0, color: colors.ink, minWidth: 0 },
  scroll: { flexGrow: 1 },
  empty: { padding: 16, color: colors.muted, fontFamily: "Regular" },
  selected: {
    backgroundColor: colors.tint,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  bubble: {
    alignSelf: "flex-end",
    margin: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  message: { color: colors.white, fontFamily: "Regular" },
  currentPhoto: { borderWidth: 2, borderColor: colors.primary },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  button: { padding: 16, backgroundColor: colors.primary, borderRadius: 12 },
});
function Toggle({
  style,
  children,
  label,
}: {
  style: ViewStyle;
  children: React.ReactNode;
  label: string;
}) {
  const [active, set] = useState(false);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: active }}
      onPress={() => set((x) => !x)}
      style={[style, active && styles.selected]}
    >
      {active && !label.includes("Yêu thích") ? <Text>✓</Text> : children}
    </Pressable>
  );
}
function Search({
  hint,
  style,
  go,
}: {
  hint: string;
  style: ViewStyle;
  go: Props["go"];
}) {
  const [query, set] = useState("");
  return (
    <TextInput
      accessibilityLabel={hint}
      placeholder={hint}
      placeholderTextColor={colors.muted}
      style={[style, styles.input]}
      returnKeyType="search"
      value={query}
      onChangeText={set}
      onSubmitEditing={() =>
        go(
          /laptop|dell|máy tính|casio|giáo trình|balo|sách|tai nghe|bàn phím/i.test(
            query,
          )
            ? 1805
            : 1841,
        )
      }
    />
  );
}
export const Frame = memo(function Frame({
  id,
  width,
  go,
  teamReview,
  reference = false,
  report,
  notification,
}: Props) {
  const { values, change, commit } = React.useContext(Selection);
  const { data, update: reviewChange } = React.useContext(ReviewData);
  const { changes, update } = React.useContext(Favorites);
  const market = useMarket();
  const { reviewing, startReview } = React.useContext(Moderation);
  const currentReport = report ?? defaultReport;
  const picked = (values.picked || "").split(",").filter(Boolean);
  const [pending, setPending] = useState<Choices>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [schoolQuery, setSchoolQuery] = useState("");
  const staged = { ...values, ...pending };
  const sheet = useMemo(
    () => makeStyles(width, market.s.dark),
    [width, market.s.dark],
  );
  const root = useMemo(() => {
    const layout = screens[id]?.();
    if (!layout) return;
    if (id === 33229)
      return reportDetails(
        layout,
        defaultReport,
        currentReport,
        reviewing[currentReport.id],
      );
    if (id === 32343 && report) return reportedListing(layout, report);
    if (id === 18852 && notification)
      return notificationDetail(layout, notification);
    if (id === 30596 || id === 32807)
      return updateReportRows(layout, reviewing);
    return layout;
  }, [id, currentReport, report, reviewing, notification]);
  const [visible, setVisible] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [photo, setPhoto] = useState(0);
  const [filter, setFilter] = useState("");
  const [railFilter, setRailFilter] = useState("");
  const notifications = id === 17915 || id === 18101;
  const management = id === 31878 || id === 32807;
  const [inbox, setInbox] = useState("");
  const photos = useMemo(() => {
    const result: Layout[] = [];
    if (id === 2172 || id === 2192) {
      function collect(n: Layout) {
        if (n.asset?.endsWith(".png")) result.push(n);
        n.children?.forEach(collect);
      }
      collect(screens[id]());
    }
    return result;
  }, [id]);
  const [draft, setDraft] = useState("");
  const [reportText, setReportText] = useState("");
  function send() {
    const value = draft.trim();
    if (!value) return;
    setMessages((prev) => [...prev, value]);
    setDraft("");
  }
  function render(
    n: Layout,
    index: number,
    owner = "",
    parentNotification?: SampleNotification,
  ): React.ReactNode {
    const rowNotification =
      parentNotification ?? (notifications ? notificationForRow(n) : undefined);
    const style = sheet[n.style];
    let text = n.text ?? "";
    if (id === 1683 && text === "4")
      text = String(
        market.s.guest ? 0 : market.s.notices.filter((x) => !x.read).length,
      );
    if ([2927, 4913].includes(id) && data.area && text.includes("Đà Nẵng"))
      text = text.replace("Đà Nẵng", data.area);
    if (id === 4913 && data.condition && text === "Còn như mới")
      text = data.condition;
    if (id === 2927 && data.count && text === "0/5 ảnh")
      text = data.count + "/5 ảnh";
    if (id === 10216 && text === "0 đã chọn") text = picked.length + " đã chọn";
    if (id === 9734 && text === "6 sản phẩm")
      text = favoriteIds(changes).length + " sản phẩm";
    if (id === 2242 && text === "0/500") text = reportText.length + "/500";
    if (id === 2242 && text.startsWith("Hãy mô tả"))
      return (
        <TextInput
          key={index}
          style={[style, styles.input]}
          placeholder={text}
          accessibilityLabel={text}
          value={reportText}
          maxLength={500}
          onChangeText={(value) => setReportText(value.slice(0, 500))}
          multiline
        />
      );
    if (id === 17915 && values.read) {
      if (text === "Bạn có 4 thông báo chưa đọc.")
        text = "Bạn đã đọc tất cả thông báo.";
      if (text === "Chưa đọc (4)") text = "Chưa đọc (0)";
    }
    if (id === 30596 && values.period && text.startsWith("7 ngày qua"))
      text = values.period + "  ▾";
    if (id === 29725 && text === "3")
      text = String(
        3 -
          Object.keys(values).filter((k) => k.startsWith("cancelled:")).length,
      );
    if (id === 3717 && text === "4/5 hình ảnh")
      text =
        4 -
        Object.keys(values).filter((k) => k.startsWith("deleted:")).length +
        "/5 hình ảnh";
    if (text === "Tìm trường học" && id === 184)
      return (
        <TextInput
          key={index}
          style={[style, styles.input]}
          placeholder={text}
          accessibilityLabel={text}
          value={schoolQuery}
          onChangeText={setSchoolQuery}
        />
      );
    if (
      id === 1860 &&
      /^(Giá thấp nhất|Giá cao nhất|Không giới hạn)$/.test(text)
    ) {
      const key = text === "Giá thấp nhất" ? "min" : "max";
      return (
        <TextInput
          key={index}
          style={[style, styles.input]}
          keyboardType="numeric"
          placeholder={text}
          accessibilityLabel={text}
          value={staged[key] ?? ""}
          onChangeText={(v) =>
            setPending((s) => ({
              ...s,
              [key]: v.replace(/\D/g, ""),
              price: "6",
            }))
          }
        />
      );
    }
    if (text === "Chọn danh mục sản phẩm" && values.listCategory)
      text = values.listCategory;
    if (text === "Chọn tình trạng sản phẩm" && values.listCondition)
      text = values.listCondition;
    if (
      ![184, 1958, 29321].includes(id) &&
      (text === "Chọn trường học" || text === "Tất cả trường") &&
      values.school
    )
      text = values.school;
    if (
      ![222, 1941, 29348].includes(id) &&
      (text === "Chọn khu vực" ||
        text === "Tất cả khu vực" ||
        text.includes("Khu vực của bạn")) &&
      values.region
    )
      text = values.region;
    if (id === 1790 && text === "Tìm kiếm gần đây" && values.cleared)
      text = "Chưa có tìm kiếm gần đây";
    if (n.asset) {
      const source = n === photos[0] ? (photos[photo + 1] ?? n) : n;
      return (
        <Image
          key={index}
          source={assets[source.asset!]}
          style={sheet[source.style] as ImageStyle}
          contentFit={source.fit ?? "fill"}
          accessible={false}
        />
      );
    }
    if (n.type === "text") {
      if (photos.length && text === "1/4")
        return (
          <Text key={index} style={style}>
            {photo + 1}/4
          </Text>
        );
      if (id === 11196 && text.startsWith("Tìm kiếm cuộc"))
        return (
          <TextInput
            key={index}
            style={[style, styles.input]}
            accessibilityLabel={text}
            placeholder={text}
            value={inbox}
            onChangeText={setInbox}
          />
        );
      if (id === 1790 && text.startsWith("Tìm kiếm sản phẩm"))
        return <Search key={index} hint={text} style={style} go={go} />;
      if (id === 11567 && text.startsWith("Nhập tin nhắn"))
        return (
          <TextInput
            key={index}
            value={draft}
            style={[style, styles.input]}
            placeholder={text}
            accessibilityLabel={text}
            placeholderTextColor={colors.muted}
            onChangeText={setDraft}
            onSubmitEditing={send}
            returnKeyType="send"
          />
        );
      if (
        (id === 107
          ? text === "Nhập địa chỉ email"
          : /^(Nhập |Ví dụ:|Mô tả tình trạng)/.test(text)) &&
        [75, 89, 107, 135, 150, 2927, 16117, 27167, 27525].includes(id)
      ) {
        const password = /mật khẩu/i.test(text);
        return (
          <TextInput
            key={index}
            style={[style, styles.input]}
            placeholder={text}
            accessibilityLabel={text}
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            multiline={text.startsWith("Mô tả")}
            secureTextEntry={password && !visible}
            keyboardType={
              /email/.test(text)
                ? "email-address"
                : /giá bán|điện thoại/.test(text)
                  ? "numeric"
                  : "default"
            }
          />
        );
      }
      return (
        <Text
          key={index}
          style={style}
          numberOfLines={n.singleLine ? 1 : undefined}
        >
          {text}
        </Text>
      );
    }
    const tabLabel =
      n.style === 740 ? n.children?.find((c) => c.text)?.text : undefined;
    if (id === 28500 && n.action?.name === "Deletion acknowledgement")
      return (
        <Pressable
          key={index}
          style={style}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!values.ack }}
          onPress={() => change("ack", values.ack ? "" : "yes")}
        >
          <Text style={{ color: colors.primary }}>
            {values.ack ? "☑" : "☐"} {n.action.label}
          </Text>
        </Pressable>
      );
    if (id === 28500 && n.style === 619)
      return (
        <Pressable
          key={index}
          accessibilityRole="button"
          disabled={!values.ack}
          style={[
            style,
            values.ack ? { backgroundColor: colors.primary } : null,
          ]}
          onPress={() => go(teamReview ? 28626 : 28574)}
        >
          <Text style={{ color: values.ack ? "white" : colors.muted }}>
            Tiếp tục
          </Text>
        </Pressable>
      );
    const action = tabLabel ? { name: "Admin tab", label: tabLabel } : n.action;
    if (teamReview && action && authMenu(id, action.label)) return null;
    const product =
      action?.name.match(/^Product \/ (P\d+)$/)?.[1] ??
      n.children?.[0]?.action?.name.match(/^Product \/ (P\d+)$/)?.[1];
    if (product) owner = product;

    if (
      owner &&
      (/^Action \/ Save product$/.test(action?.name ?? "") ||
        (id === 9734 && action?.name === "" && !action.label))
    ) {
      const saved = reference
        ? isFavorite(changes, owner)
        : !market.s.guest && market.s.saved.includes(owner);
      return (
        <Pressable
          key={index}
          style={style}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: saved }}
          accessibilityLabel="Yêu thích"
          onPress={() => {
            if (market.s.guest) return go(75);
            market.save(owner);
            update({ [owner]: !saved });
            change("lastProduct", owner);
            go(saved ? 11047 : 11045);
          }}
        >
          {saved ? (
            <Image
              source={assets["6250e6eb874ce231.svg"]}
              style={{ width: (24 * width) / 390, height: (24 * width) / 390 }}
            />
          ) : (
            n.children?.map((child, k) => render(child, k, owner))
          )}
        </Pressable>
      );
    }
    if (id === 3717 && n.children?.[0]?.action?.name.startsWith("P13 /")) {
      owner = n.children[0].action.name;
      if (values["deleted:" + owner]) return null;
    }
    if (
      id === 29725 &&
      n.children?.some((child) => child.action?.label === "Xem thao tác")
    ) {
      owner = String(index);
      if (values["cancelled:" + owner]) return null;
    }
    if (
      id === 1790 &&
      n.children?.some((c) => c.action?.name === "btn_RemoveHistory")
    ) {
      const word =
        n.children.find((c) => c.action?.label || c.text)?.action?.label ??
        n.children.find((c) => c.text)?.text;
      if (values.cleared || (word && removed.includes(word))) return null;
      if (word)
        return (
          <View key={index} style={style}>
            {n.children.map((child, j) =>
              child.action?.name === "btn_RemoveHistory" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={"Xóa " + word}
                  key={j}
                  onPress={() => setRemoved((old) => [...old, word])}
                >
                  {render(child, j)}
                </Pressable>
              ) : (
                render(child, j)
              ),
            )}
          </View>
        );
    }
    if (
      id === 184 &&
      action?.name.startsWith("School / Option") &&
      !action.label.toLowerCase().includes(schoolQuery.toLowerCase())
    )
      return null;
    if (
      n.children?.[0]?.action?.name === "option_0" &&
      [1860, 1914].includes(id)
    ) {
      const key =
        id === 1914 ? "sort" : n.children.length === 10 ? "category" : "price";
      const chosen = Number(staged[key] ?? 0);
      const options = n.children;
      return (
        <View key={index} style={style}>
          {options.map((row, j) => {
            const dot = options[j === chosen ? 0 : 1].children?.[0];
            return (
              <Pressable
                key={j}
                accessibilityRole="radio"
                accessibilityState={{ checked: j === chosen }}
                accessibilityLabel={row.action?.label}
                style={sheet[row.style]}
                onPress={() =>
                  setPending((prev) => ({ ...prev, [key]: String(j) }))
                }
              >
                {row.children?.map((part, k) =>
                  render(k === 0 && dot ? dot : part, k),
                )}
              </Pressable>
            );
          })}
        </View>
      );
    }
    let items = n.children;
    const category = notifications && action?.name.startsWith("Category / ");
    if (
      category ||
      (management &&
        (action?.name.startsWith("Filter Chip") || n.style === 752))
    ) {
      const label =
        action?.name === "Category / all"
          ? "Tất cả"
          : action?.label || "Tất cả";
      const value =
        label === "Tất cả" ? "" : category ? action!.name.slice(11) : label;
      const active = railFilter === value;
      const chip = category ? items?.[0] : n;
      if (chip) {
        const content =
          category && active && !value ? (items?.[1] ?? chip) : chip;
        const body = content.children?.map((c, j) => render(c, j));
        const fill = { backgroundColor: active ? colors.tint : colors.white };
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={() => setRailFilter(value)}
            style={[style, !category && fill]}
          >
            {category ? (
              <View
                style={[
                  sheet[content.style],
                  fill,
                  active && { borderColor: colors.primary },
                ]}
              >
                {body}
              </View>
            ) : (
              body
            )}
          </Pressable>
        );
      }
    }
    let emptyRail = false;
    if (
      (notifications || management) &&
      items?.some((c) => c.type === "rail")
    ) {
      const result = filterRail(items, railFilter);
      items = result.rows;
      emptyRail = result.empty;
    }
    if (action?.name.startsWith("Product Grid /") && items) {
      items = arrange(items, values).filter(
        (it) =>
          !market.s.items.some(
            (p) =>
              it.action?.name === "Product / " + p.id &&
              (p.status !== "ACTIVE" ||
                market.s.suspended.includes(p.seller) ||
                (market.s.offline &&
                  !market.s.saved.includes(p.id) &&
                  !market.s.seen.includes(p.id))),
          ),
      );
      if (!items.length)
        return (
          <Text key={index} style={styles.empty}>
            Không có sản phẩm phù hợp. Hãy thử thay đổi bộ lọc.
          </Text>
        );
    }
    if (
      id === 9734 &&
      items?.some((child) =>
        child.children?.[0]?.action?.name.match(/^Product \/ P\d/),
      )
    ) {
      items = favoriteGrid(changes, values.sort);
      if (!items.length)
        return (
          <Text key={index} style={styles.empty}>
            Bạn chưa lưu sản phẩm nào.
          </Text>
        );
    }
    if (
      id === 10216 &&
      items?.some((child) => child.action?.name.startsWith("Manage item /"))
    ) {
      items = managedFavorites(changes);
    }
    const children = items?.map((child, j) =>
      render(child, j, owner, rowNotification),
    );
    if (emptyRail)
      children?.push(
        <Text key="no-results" style={styles.empty}>
          {id === 32807
            ? "Không có báo cáo phù hợp."
            : "Không có thông báo phù hợp."}
        </Text>,
      );
    if (id === 1860 && n === root && Platform.OS === "web") {
      return (
        <View key={index} style={style}>
          {children}
          <View style={{ alignSelf: "center" }}>
            <PreviewBar id={id} width={width} bottom />
          </View>
        </View>
      );
    }
    if (n.type === "scroll" || n.type === "rail") {
      const {
        alignItems,
        justifyContent,
        padding,
        gap,
        flexDirection,
        ...container
      } = style;
      const horizontal = n.type === "rail";
      const isChat = id === 11567 && !horizontal;
      return (
        <Viewport
          key={index}
          style={container}
          horizontal={horizontal}
          keyboardShouldPersistTaps="handled"
          followMessages={isChat}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.scroll,
            {
              alignItems,
              justifyContent,
              padding,
              gap,
              flexDirection: horizontal ? "row" : flexDirection,
            },
          ]}
        >
          {id === 1683 && !horizontal && market.s.offline && (
            <Pressable
              accessibilityRole="button"
              onPress={market.sync}
              style={styles.button}
            >
              <Text style={styles.message}>Ngoại tuyến · Kết nối lại</Text>
            </Pressable>
          )}
          {id === 1683 &&
            !horizontal &&
            market.s.items
              .filter(
                (i) => i.mine && i.status === "ACTIVE" && i.id.startsWith("M"),
              )
              .map((i) => (
                <Pressable
                  style={styles.button}
                  key={i.id}
                  accessibilityRole="button"
                  onPress={() => {
                    market.open(i.id);
                    go(2172);
                  }}
                >
                  <Text style={styles.message}>
                    {i.title} · {i.price.toLocaleString("vi-VN")}đ
                  </Text>
                </Pressable>
              ))}
          {children}
          {!horizontal && <Links id={id} go={go} />}
          {isChat
            ? messages.map((m, i) => (
                <View key={"msg" + i} style={styles.bubble}>
                  <Text style={styles.message}>{m}</Text>
                </View>
              ))
            : null}
        </Viewport>
      );
    }
    const sendButton =
      id === 11567 && n.children?.some((c) => c.text === "Gửi");
    if (action || sendButton) {
      const { name, label } = action ?? { name: "", label: "Gửi" };
      if (name.startsWith("reason_") || name.startsWith("Manage item /")) {
        const key = name.slice(-3);
        const report = name.startsWith("reason_");
        const checked = report ? values.reason === name : picked.includes(key);
        return (
          <Pressable
            key={index}
            accessibilityRole={report ? "radio" : "checkbox"}
            accessibilityLabel={label}
            accessibilityState={{ checked }}
            style={[style, checked && styles.selected]}
            onPress={() =>
              report
                ? change("reason", name)
                : change(
                    "picked",
                    (checked
                      ? picked.filter((x) => x !== key)
                      : [...picked, key]
                    ).join(","),
                  )
            }
          >
            {children}
          </Pressable>
        );
      }
      if (name.startsWith("condition_") || /^Sort( option)? \/ /.test(name)) {
        const key = name.startsWith("condition_") ? "condition" : "sort";
        const value =
          key === "condition"
            ? label
            : label.includes("thấp đến")
              ? "2"
              : label.includes("cao đến")
                ? "3"
                : /Cũ|lâu nhất/.test(label)
                  ? "1"
                  : "0";
        const selected = staged[key] === value;
        return (
          <Pressable
            key={index}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ checked: selected }}
            style={[style, selected && styles.selected]}
            onPress={() =>
              setPending((old) => ({ ...old, [key]: selected ? "" : value }))
            }
          >
            {children}
          </Pressable>
        );
      }
      const pick = () => {
        if (!label || /^(Hủy|Đóng|Bỏ qua)$/.test(label)) return;
        if (
          (id === 184 && name.startsWith("School / Option")) ||
          id === 1958 ||
          (id === 29321 && !name.includes("Search"))
        )
          return "school";
        if ([222, 1941, 29348].includes(id)) return "region";
        if (id === 4174 && name.startsWith("Option /")) return "listCategory";
        if (id === 4821 && name.startsWith("Option /")) return "listCondition";
      };
      const field = pick();
      const local = field
        ? () => {
            change(
              field,
              field === "listCondition" ? name.replace("Option / ", "") : label,
            );
            go(-1);
          }
        : id === 11047 && label === "Hoàn tác"
          ? () => {
              if (!market.s.saved.includes(values.lastProduct))
                market.save(values.lastProduct);
              update({ [values.lastProduct]: true });
              go(-1);
            }
          : id === 10216 && name === "Select all"
            ? () => change("picked", favoriteIds(changes).join(","))
            : id === 10216 && label === "Bỏ chọn"
              ? () => change("picked", "")
              : id === 10216 && label === "Bỏ yêu thích"
                ? () => {
                    if (picked.length) go(11057);
                  }
                : id === 11057 && label === "Bỏ yêu thích"
                  ? () => {
                      update(Object.fromEntries(picked.map((k) => [k, false])));
                      change("picked", "");
                      go(11050);
                    }
                  : [272, 285, 27468, 2443].includes(id) &&
                      /^(Ảnh \d|Dùng ảnh mẫu|Dùng ảnh này)$/.test(label)
                    ? () => {
                        change("sample", label);
                        go(-2);
                      }
                    : id === 20111 && label === "Đọc tất cả"
                      ? () => {
                          change("read", "yes");
                          go(-2);
                        }
                      : id === 34560 && label !== "Hủy"
                        ? () => {
                            change("period", label);
                            go(-1);
                          }
                        : id === 29725 && label === "Xem thao tác"
                          ? () => {
                              change("queueItem", owner);
                              go(30470);
                            }
                          : id === 30499 && label === "Hủy thay đổi"
                            ? () => {
                                change("cancelled:" + values.queueItem, "yes");
                                go(-2);
                              }
                            : id === 3717 && name === "Delete photo"
                              ? () => {
                                  change("photo", owner);
                                  go(5477);
                                }
                              : id === 5477 && label === "Xóa ảnh"
                                ? () => {
                                    change("deleted:" + values.photo, "yes");
                                    go(-1);
                                  }
                                : label === "Áp dụng" && panels[id]
                                  ? () => {
                                      commit(pending);
                                      go(-1);
                                    }
                                  : label === "Đặt lại" && id === 1860
                                    ? () =>
                                        setPending({
                                          category: "0",
                                          price: "0",
                                          condition: "",
                                          min: "",
                                          max: "",
                                          school: "",
                                          region: "",
                                        })
                                    : id === 1926 && label === "Xóa lịch sử"
                                      ? () => {
                                          change("cleared", "yes");
                                          go(-1);
                                        }
                                      : id === 184 && name === "Action / Clear"
                                        ? () => setSchoolQuery("")
                                        : undefined;
      if (
        photos.length &&
        /^(thumb_\d|btn_PreviousImage|btn_NextImage)$/.test(name)
      ) {
        const thumb = name.startsWith("thumb_");
        const target = thumb
          ? Number(name.slice(-1)) - 1
          : (photo + (name === "btn_NextImage" ? 1 : 3)) % 4;
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={"Ảnh " + (target + 1)}
            style={[style, thumb && photo === target && styles.currentPhoto]}
            onPress={() => setPhoto(target)}
          >
            {children}
          </Pressable>
        );
      }
      if (id === 11196 && name.startsWith("Conversation filter"))
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={[style, filter === label && styles.selected]}
            onPress={() => setFilter((old) => (old === label ? "" : label))}
          >
            {children}
          </Pressable>
        );
      if (id === 11196 && name.startsWith("Conversation / CV")) {
        if (data.hiddenChat === name) return null;
        const selling = label.includes("Casio");
        if (!label.toLowerCase().includes(inbox.trim().toLowerCase()))
          return null;
        if (filter === "Chưa đọc" && !/CV0[12]$/.test(name)) return null;
        if (filter === "Đang bán" && !selling) return null;
        if (filter === "Đang mua" && selling) return null;
      }
      if (
        /Save product|Favorite button|Toggle favorite/i.test(name) ||
        (!name && !label && [75, 89].includes(id))
      )
        return (
          <Toggle
            key={index}
            style={style}
            label={
              id === 75
                ? "Ghi nhớ đăng nhập"
                : id === 89
                  ? "Đồng ý điều khoản"
                  : "Yêu thích"
            }
          >
            {children}
          </Toggle>
        );
      const mapped = (directLinks as Record<number, Record<string, number>>)[
        id
      ]?.[name + "|" + label];
      const to =
        id === 3717 && label === "Thêm ảnh"
          ? codes.D02plus
          : id === 2927 && name === "Option / Khu vực giao dịch"
            ? codes["D-AREA"]
            : action
              ? id >= 30596 && mapped
                ? mapped
                : (destination(id, action, reference) ?? mapped)
              : undefined;
      const open = to
        ? () => {
            if (to === 18852) go(to, { notification: rowNotification });
            else if (to === 33229) go(to, { report: sampleReport(label) });
            else if (to === 32343 && id === 33229)
              go(to, { report: currentReport });
            else if (to === 32343 && id === 31878 && label.includes("P14"))
              go(to, { report: defaultReport });
            else open?.();
          }
        : undefined;
      const activate =
        id === 1683 && label === "Khám phá ngay"
          ? () => go(1790)
          : id === 1683 && name === "btn_Notifications"
            ? () => go(market.s.guest ? 75 : 17915)
            : id === 1683 && name === "btn_Filter"
              ? () => go(1860)
              : id === 1683 && name === "btn_Sort"
                ? () => go(1914)
                : id === 1683 && name === "Nav / Create Listing"
                  ? () => {
                      market.set({ editing: null });
                      go(2927);
                    }
                  : /^P\d+$/.test(owner) &&
                      market.s.items.some((p) => p.id === owner) &&
                      (!name || name.startsWith("Product /"))
                    ? () => {
                        market.open(owner);
                        go(2172);
                      }
                    : name.includes("category_")
                      ? () => {
                          market.set({
                            filter:
                              market.s.categories.indexOf(label) > 0
                                ? market.s.categories.indexOf(label)
                                : 0,
                          });
                          go(1757);
                        }
                      : ((id === 13639 && label === "Ẩn cuộc trò chuyện"
                          ? () => {
                              reviewChange({
                                hiddenChat:
                                  data.activeChat || "Conversation / CV01",
                              });
                              go(11196);
                            }
                          : undefined) ??
                        (id === 33229 && label === "Bắt đầu xem xét"
                          ? () => {
                              startReview(currentReport.id);
                              open?.();
                            }
                          : local) ??
                        (sendButton
                          ? send
                          : /Toggle visibility/i.test(name)
                            ? () => setVisible((x) => !x)
                            : to
                              ? () => {
                                  if (
                                    id === 11196 &&
                                    name.startsWith("Conversation / CV")
                                  )
                                    reviewChange({ activeChat: name });
                                  go(to);
                                }
                              : panels[id] && !n.children?.some((c) => c.action)
                                ? () => go(-1)
                                : undefined));
      if (activate)
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={
              id === 1683 && name === "btn_Notifications"
                ? "Thông báo"
                : name === "Open notification" && rowNotification
                  ? "Mở thông báo: " + rowNotification.title
                  : photos.length && label === "1/4"
                    ? photo + 1 + "/4"
                    : values.region && label?.includes("Khu vực của bạn")
                      ? values.region + " · Khu vực của bạn"
                      : label || name
            }
            onPress={activate}
            onLongPress={() => go(0)}
            style={({ pressed }) => [style, pressed && pressedStyle]}
          >
            {children}
          </Pressable>
        );
    }
    return (
      <View key={index} style={style}>
        {children}
      </View>
    );
  }
  if (!root)
    return (
      <View style={styles.fallback}>
        <Text>Không tải được màn hình.</Text>
        <Pressable style={styles.button} onPress={() => go(1683)}>
          <Text style={styles.message}>Về trang chủ</Text>
        </Pressable>
      </View>
    );
  return render(root, 0);
});

function Viewport({
  followMessages,
  ...props
}: React.ComponentProps<typeof ScrollView> & { followMessages: boolean }) {
  const chat = useRef<React.ComponentRef<typeof ScrollView>>(null);
  return (
    <ScrollView
      {...props}
      ref={chat}
      onContentSizeChange={
        followMessages ? () => chat.current?.scrollToEnd() : undefined
      }
    />
  );
}
