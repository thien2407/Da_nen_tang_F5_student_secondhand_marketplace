import { MarketDashboard, listingStats } from "./MarketDashboard";
import {
  Glyph,
  CategoryIcon,
  ProductPhoto,
  Summary,
  MenuRow,
  AdminTabs,
} from "./MarketVisuals";
import { MarketTabs } from "./MarketTabs";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
  type TextInputProps,
} from "react-native";
import { Image } from "expo-image";
import { assets } from "./layouts";
import {
  useMarket,
  samplePhotos,
  sampleMembers,
  notice,
  seed,
  fresh,
} from "./MarketStore";
import {
  blank,
  validate,
  changeStatus,
  canSend,
  publish,
  search,
  toggle,
  resolve,
  restrictUntil,
  hasDraft,
  rememberSearch,
  emailExpiry,
  emailState,
  loadDraft,
  matchRequest,
  reasons,
  statusNames,
  type Item,
} from "./market";

type Go = (n: number) => void;
const money = (n: number) => n.toLocaleString("vi-VN") + "đ";
const now = () => new Date().toLocaleString("vi-VN");
const css = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    minHeight: 55,
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
  },
  heading: { fontFamily: "SemiBold", fontSize: 18, flex: 1 },
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  block: { borderRadius: 18, padding: 16, gap: 10 },
  label: { fontFamily: "SemiBold", fontSize: 16, lineHeight: 23 },
  text: { fontFamily: "Regular", fontSize: 14, lineHeight: 21 },
  input: {
    fontFamily: "Regular",
    fontSize: 15,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  btn: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 9, flexWrap: "wrap" },
  image: {
    width: "100%",
    height: 212,
    borderRadius: 14,
    backgroundColor: "#edf4f2",
  },
});
export function MarketScreen({ id, go }: { id: number; go: Go }) {
  const { s, set, save, open, sync, switchAccount, storageError } = useMarket();
  const [pid] = useState(s.selected);
  const [phone, setPhone] = useState(s.phone);
  const [bio, setBio] = useState(s.bio);
  const p = s.items.find((i) => i.id === pid) ?? seed[2];
  const d = s.editing ?? s.draft;
  const [error, warn] = useState(""),
    [q, query] = useState(id === 27167 ? s.name : ""),
    [note, write] = useState(""),
    [choice, choose] = useState(
      id === 31008 && s.restrictedOnly ? "Hạn chế" : "",
    ),
    [phase, step] = useState(""),
    [photo, show] = useState(id === 2192 ? s.photo : 0);
  React.useEffect(() => {
    if (id === 31008 && s.restrictedOnly) set({ restrictedOnly: false });
  }, [id, s.restrictedOnly, set]);
  const [cat, category] = useState(
      id === 1757 && !s.disabled.includes(s.categories[s.filter])
        ? s.filter
        : 0,
    ),
    [school, schoolSet] = useState(""),
    [area, areaSet] = useState(""),
    [condition, conditionSet] = useState(""),
    [min, low] = useState(""),
    [max, high] = useState(""),
    [sort, order] = useState("Mới nhất");
  const [extra, change] = useState(""),
    [confirm, ask] = useState(""),
    [limit, more] = useState(8);
  const dark = s.dark || id === 2192,
    bg = dark ? "#11272d" : "#f4f8f7",
    paper = dark ? "#19373b" : "white",
    ink = dark ? "#f1faf8" : "#142e35",
    muted = dark ? "#c3d7d3" : "#48616a",
    accent = dark ? "#80ebd1" : "#007560";
  const activeUntil =
    s.restrictions[
      s.account === "Minh Anh" ? "Nguyễn Minh Anh" : "Trần Khánh Linh"
    ] ?? 0;
  const restricted = activeUntil > Date.now();
  const back = () => go(-1);
  const line = (v: string) => (
    <Text style={[css.text, { color: muted }]}>{v}</Text>
  );
  const title = (v: string) => (
    <Text style={[css.label, { color: ink }]}>{v}</Text>
  );
  const menu = (label: string, press: () => void, detail?: string) => (
    <MenuRow
      key={label}
      label={label}
      press={press}
      detail={detail}
      icon={id === 31008 || id === 11196 ? "530b981b054566b0" : undefined}
    />
  );
  const btn = (
    label: string,
    press: () => void,
    primary = false,
    disabled = false,
  ) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        warn("");
        press();
      }}
      style={({ pressed }) => [
        css.btn,
        {
          backgroundColor:
            primary &&
            (/^(Xóa|Đăng xuất)/.test(label) || [28460, 16918].includes(id))
              ? "#bd2533"
              : primary
                ? "#007560"
                : dark
                  ? "#25484a"
                  : "#dff5ef",
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
      ]}
    >
      <Text
        style={{
          color: primary ? "white" : accent,
          fontFamily: "SemiBold",
          fontSize: 14,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
  const field = (
    label: string,
    value: string,
    onChangeText: (v: string) => void,
    opts: TextInputProps = {},
  ) => (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={muted}
      style={[
        css.input,
        { color: ink, borderColor: dark ? "#48616a" : "#c9dcd8" },
      ]}
      value={value}
      onChangeText={(v) => {
        warn("");
        onChangeText(opts.maxLength ? v.slice(0, opts.maxLength) : v);
      }}
      {...opts}
    />
  );
  const box = (...children: React.ReactNode[]) => (
    <View style={[css.block, { backgroundColor: paper }]}>
      {React.Children.toArray(children)}
    </View>
  );
  const row = (...children: React.ReactNode[]) => (
    <View style={css.row}>{React.Children.toArray(children)}</View>
  );
  const options = (
    values: string[],
    selected: string,
    select: (v: string) => void,
  ) => row(...values.map((v) => btn(v, () => select(v), v === selected)));
  const image = (file: string) =>
    file === samplePhotos[4] ? (
      <ProductPhoto item={d} index={d.photos.indexOf(file)} />
    ) : (
      <Image source={assets[file]} contentFit="contain" style={css.image} />
    );
  const page = (heading: string, ...children: React.ReactNode[]) => {
    const fixed = [2927, 16117, 4913, 3717, 2242, 11567].includes(id)
      ? children.pop()
      : null;
    return (
      <View style={{ flex: 1, backgroundColor: bg }}>
        <View style={[css.header, { backgroundColor: paper }]}>
          {id !== 30596 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              onPress={back}
              hitSlop={10}
            >
              <Glyph name="4f8c9e7d7d34a0d2" color={ink} />
            </Pressable>
          )}
          <Text style={[css.heading, { color: ink }]}>{heading}</Text>
          {id === 30596 && (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Thông báo"
                hitSlop={6}
                onPress={() => go(17915)}
              >
                <Glyph name="9b919a2634d31758" color={ink} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cá nhân"
                onPress={() => go(26480)}
                style={{
                  padding: 10,
                  borderRadius: 22,
                  backgroundColor: "#cff5e8",
                }}
              >
                <Glyph name="530b981b054566b0" color="#007560" />
              </Pressable>
            </>
          )}
          {s.offline ? btn("Kết nối lại", sync) : null}
        </View>
        {error || storageError ? (
          <Text
            accessibilityRole="alert"
            style={{
              padding: 12,
              color: "#862e16",
              backgroundColor: "#fff0de",
            }}
          >
            {error ||
              "Không lưu được trên máy. Dữ liệu chỉ giữ trong phiên này."}
          </Text>
        ) : null}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={css.body}
        >
          {React.Children.toArray(children)}
        </ScrollView>
        {fixed && (
          <View
            style={{
              backgroundColor: paper,
              padding: 10,
              borderTopWidth: 1,
              borderColor: "#d7e6e2",
            }}
          >
            {fixed}
          </View>
        )}
        {id === 2172 && !p.mine && (
          <View style={{ padding: 12, backgroundColor: paper }}>
            {btn("Nhắn tin cho người bán", chat, true)}
          </View>
        )}
        <AdminTabs id={id} go={go} />
        <MarketTabs id={id} go={go} />
      </View>
    );
  };
  function patch(v: Partial<Item>) {
    set(s.editing ? { editing: { ...d, ...v } } : { draft: { ...d, ...v } });
  }
  function view(i: Item) {
    open(i.id);
    go(id === 29463 || s.offline ? 29690 : 2172);
  }
  function auth(fn: () => void) {
    if (s.guest) go(75);
    else if (s.deletedAt) go(35518765);
    else fn();
  }
  const audit = (v: string) => [now() + " · Admin · " + v, ...s.log];
  function chat() {
    auth(() => {
      if (s.offline) return warn("Cần kết nối để bắt đầu hội thoại.");
      if (s.suspended.includes(p.seller))
        return warn("Người bán đã ngừng hoạt động.");
      if (!canSend(p, !!s.chats[p.id], restricted))
        return warn("Không thể bắt đầu hội thoại với tin này.");
      set({
        hidden: s.hidden.filter((k) => k !== p.id),
        chats: { ...s.chats, [p.id]: s.chats[p.id] ?? [] },
      });
      open(p.id);
      go(11567);
    });
  }
  const card = (i: Item) => (
    <View
      key={i.id}
      style={{
        width: "48%",
        backgroundColor: paper,
        borderRadius: 12,
        padding: 8,
        gap: 6,
        borderWidth: 1,
        borderColor: dark ? "#25484a" : "#d7e6e2",
      }}
    >
      <Pressable
        accessibilityLabel={i.title}
        accessibilityRole="button"
        onPress={() => view(i)}
        style={{ gap: 6 }}
      >
        <ProductPhoto item={i} height={136} />
        <Text
          style={{ fontFamily: "SemiBold", color: ink, fontSize: 14 }}
          numberOfLines={2}
        >
          {i.title}
        </Text>
        <Text style={{ fontFamily: "Bold", color: accent, fontSize: 16 }}>
          {money(i.price)}
        </Text>
        {line(i.school + " · " + i.area)}
        {line(i.status === "ACTIVE" ? i.condition : statusNames[i.status])}
      </Pressable>
      {!i.mine && (
        <Pressable
          onPress={() => auth(() => save(i.id))}
          accessibilityRole="button"
          accessibilityLabel={
            !s.guest && s.saved.includes(i.id)
              ? "Bỏ yêu thích"
              : "Lưu yêu thích"
          }
          style={{
            position: "absolute",
            right: 10,
            top: 10,
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: paper,
          }}
        >
          <Text style={{ color: accent, fontSize: 21 }}>
            {!s.guest && s.saved.includes(i.id) ? "♥" : "♡"}
          </Text>
        </Pressable>
      )}
    </View>
  );
  const pickCategory = (
    current: number,
    select: (n: number) => void,
    all = false,
  ) =>
    row(
      ...s.categories.map((v, n) =>
        v && (n || all) && !s.disabled.includes(v)
          ? btn(v, () => select(n), n === current)
          : null,
      ),
    );
  if (
    s.suspended.includes(
      s.account === "Minh Anh" ? "Nguyễn Minh Anh" : "Trần Khánh Linh",
    ) &&
    !s.guest &&
    id !== 75 &&
    id < 30596
  )
    return page(
      "Tài khoản bị vô hiệu hóa",
      btn("Quản trị viên mẫu", () => go(30596)),
      btn("Đăng xuất", () => {
        set({ guest: true });
        go(75);
      }),
    );
  if (id === 2172 || id === 2192) {
    const gallery = (
      <>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xem ảnh"
          onPress={() => {
            if (id !== 2192) {
              open(p.id);
              set({ photo });
              go(2192);
            }
          }}
        >
          <ProductPhoto
            item={p}
            index={photo}
            height={id === 2192 ? 365 : 280}
          />
        </Pressable>
        {row(
          ...p.photos.map((v, n) => (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={"Ảnh " + (n + 1)}
              onPress={() => show(n)}
              style={{
                borderWidth: 2,
                borderRadius: 12,
                borderColor: n === photo ? accent : "transparent",
              }}
            >
              <ProductPhoto item={p} index={n} height={50} width={50} />
            </Pressable>
          )),
        )}
      </>
    );
    if (id === 2192)
      return page(
        photo + 1 + "/" + p.photos.length + " · " + p.title,
        gallery,
        line("Chọn ảnh thu nhỏ để chuyển ảnh."),
      );
    return page(
      "Chi tiết sản phẩm",
      box(
        gallery,

        title(p.title),
        title(money(p.price)),
        line(statusNames[p.status] + " · " + p.condition),
        line(s.categories[p.category] + " · " + p.area),
        s.offline && line("Dữ liệu đã lưu · Có thể đã thay đổi"),
      ),
      box(
        title("Mô tả sản phẩm"),
        line(p.description),
        title("Người bán"),
        line(p.seller + " · " + p.school),
        btn("Xem trang cá nhân", () => {
          open(p.id);
          go(2209);
        }),
      ),
      p.mine
        ? btn("Quản lý tin đăng", () => go(13720))
        : box(
            btn(
              !s.guest && s.saved.includes(pid)
                ? "Bỏ yêu thích"
                : "Lưu yêu thích",
              () => auth(() => save(pid)),
            ),
            btn("Báo cáo sản phẩm", () =>
              auth(() => {
                open(p.id);
                go(2242);
              }),
            ),
          ),
      title("Tin tương tự"),
      row(
        ...s.items
          .filter(
            (i) =>
              !i.historyOnly &&
              i.id !== pid &&
              i.category === p.category &&
              i.status === "ACTIVE",
          )
          .map(card),
      ),
    );
  }
  if (id === 2209 && s.suspended.includes(p.seller))
    return page("Trang cá nhân người bán", line("Hồ sơ không còn công khai."));
  if (id === 2209)
    return page(
      "Trang cá nhân người bán",
      <Summary
        heading={p.seller}
        detail={p.school + " · " + p.area}
        stats={[
          [
            "Đang bán",
            s.items.filter(
              (i) => i.seller === p.seller && i.status === "ACTIVE",
            ).length,
          ],
          [
            "Đã bán",
            s.items.filter((i) => i.seller === p.seller && i.status === "SOLD")
              .length,
          ],
        ]}
      />,
      !p.mine && btn("Nhắn tin", chat, true),
      row(
        ...s.items
          .filter((i) => i.seller === p.seller && i.status === "ACTIVE")
          .map(card),
      ),
    );
  if (id === 2927 || id === 16117) {
    const preview = () => {
      const e = validate(d);
      if (e) return warn(e);
      go(4913);
    };
    return page(
      d.id ? "Chỉnh sửa tin" : "Đăng bán sản phẩm",
      <Summary
        heading="Biến đồ cũ thành giá trị mới"
        detail={"Tự lưu nháp trên máy · " + d.photos.length + "/5 ảnh"}
      />,
      box(
        title("Hình ảnh sản phẩm *"),
        line("Thêm từ 1 đến 5 ảnh để người mua xem rõ sản phẩm."),
        d.photos.length > 0 && image(d.photos[0]),
        btn(d.photos.length ? "Quản lý hình ảnh" : "Thêm ảnh", () => go(3717)),
        btn("AI gợi ý danh mục", () => go(4122), false, !d.photos.length),
      ),
      box(
        title("Tên sản phẩm *"),
        field(
          "Ví dụ: Máy tính Casio FX-570VN Plus",
          d.title,
          (v) => patch({ title: v }),
          { maxLength: 100 },
        ),
        line(d.title.length + "/100"),
        title("Danh mục *"),
        btn(
          s.categories[d.category] && d.category
            ? s.categories[d.category]
            : "Chọn danh mục sản phẩm",
          () => go(4174),
        ),
        title("Giá bán *"),
        field(
          "Nhập giá bán · VNĐ",
          d.price < 0 ? "" : String(d.price),
          (v) => {
            if (/^\d{0,12}$/.test(v)) patch({ price: v ? Number(v) : -1 });
          },
          { keyboardType: "numeric" },
        ),
        title("Tình trạng *"),
        btn(d.condition || "Chọn tình trạng sản phẩm", () => go(4821)),
        title("Mô tả sản phẩm *"),
        field(
          "Mô tả tình trạng, phụ kiện đi kèm và các lưu ý cho người mua…",
          d.description,
          (v) => patch({ description: v }),
          { multiline: true, maxLength: 2000 },
        ),
        btn("Khu vực giao dịch " + d.area + " · Thay đổi", () => go(35618928)),
      ),
      btn("Điền dữ liệu mẫu", () =>
        patch({
          title: d.title || seed[1].title,
          description: d.description || seed[1].description,
          price: d.price < 0 ? 350000 : d.price,
          condition: d.condition || "Còn như mới",
          category: d.category || 3,
          photos: d.photos.length ? d.photos : samplePhotos.slice(0, 4),
        }),
      ),
      row(
        btn("Lưu nháp", () => go(13720)),
        btn("Xem trước", preview, true),
      ),
    );
  }
  if (id === 35618928)
    return page(
      "Khu vực giao dịch",
      title("Chọn khu vực cho tin"),
      line(
        "Khu vực chỉ áp dụng cho tin này. Trường trong hồ sơ của bạn không thay đổi.",
      ),
      options(["Ngũ Hành Sơn", "Hải Châu", "Đà Nẵng"], d.area, (v) => {
        patch({ area: v });
        back();
      }),
      field("Khu vực khác", q, query),
      btn(
        "Áp dụng",
        () => {
          patch({ area: q.trim() });
          back();
        },
        true,
        !q.trim(),
      ),
    );
  if (id === 4174)
    return page(
      "Chọn danh mục",
      field("Tìm danh mục", q, query),
      ...s.categories.map((c, n) =>
        n > 0 &&
        c &&
        !s.disabled.includes(c) &&
        c.toLowerCase().includes(q.toLowerCase())
          ? menu(c, () => {
              patch({ category: n });
              back();
            })
          : null,
      ),
    );
  if (id === 4821)
    return page(
      "Tình trạng sản phẩm",
      ...["Mới", "Còn như mới", "Đã qua sử dụng", "Cần sửa chữa"].map((v) =>
        menu(v, () => {
          patch({ condition: v });
          back();
        }),
      ),
    );
  if (id === 3717)
    return page(
      "Quản lý hình ảnh",
      title(d.photos.length + "/5 hình ảnh"),
      line("JPEG, PNG hoặc WebP · Tối đa 5 MB mỗi ảnh"),
      row(
        ...d.photos.map((file, n) => (
          <Pressable
            key={file}
            accessibilityRole="button"
            accessibilityLabel={"Ảnh " + (n + 1)}
            onPress={() => show(n)}
            style={{
              width: "47%",
              borderRadius: 14,
              padding: 6,
              backgroundColor: paper,
              borderWidth: 2,
              borderColor: n === photo ? accent : "transparent",
            }}
          >
            <ProductPhoto item={d} height={116} index={n} />
            {line(n ? "Ảnh " + (n + 1) : "Ảnh bìa")}
          </Pressable>
        )),
      ),
      ...d.photos.map((file, n) =>
        n !== Math.min(photo, d.photos.length - 1)
          ? null
          : box(
              line(n ? "Ảnh " + (n + 1) : "Ảnh bìa"),
              row(
                btn(
                  "Đặt làm bìa",
                  () =>
                    patch({
                      photos: [file, ...d.photos.filter((x) => x !== file)],
                    }),
                  false,
                  !n,
                ),
                btn(
                  "Sang trái",
                  () => {
                    const a = d.photos.slice();
                    a.splice(n, 1);
                    a.splice(n - 1, 0, file);
                    patch({ photos: a });
                  },
                  false,
                  !n,
                ),
                btn("Xóa ảnh", () =>
                  patch({ photos: d.photos.filter((x) => x !== file) }),
                ),
              ),
            ),
      ),
      btn("Thêm ảnh", () => step("add"), false, d.photos.length >= 5),
      btn(
        "Chọn nhiều ảnh mẫu",
        () =>
          patch({
            photos: [
              ...new Set([...d.photos, ...samplePhotos.slice(0, 3)]),
            ].slice(0, 5),
          }),
        false,
        d.photos.length >= 5,
      ),
      phase === "add" &&
        box(
          btn("Ảnh hợp lệ · 5 MB", () => {
            patch({
              photos: [
                ...d.photos,
                samplePhotos.find((x) => !d.photos.includes(x))!,
              ],
            });
            step("");
          }),
          btn("Ảnh 6 MB", () => warn("Ảnh vượt quá 5 MB.")),
          btn("Ảnh GIF", () => warn("Định dạng không được hỗ trợ.")),
        ),
      btn("Hoàn tất", back, true),
    );
  if (id === 4122)
    return page(
      "AI gợi ý danh mục",
      image(d.photos[0] ?? samplePhotos[0]),
      line("Nhận diện trên máy · Mô phỏng từ ảnh bìa"),
      title("Đồ dùng học tập"),
      btn(
        "Dùng gợi ý",
        () => {
          patch({ category: 3 });
          back();
        },
        true,
        s.disabled.includes(s.categories[3]),
      ),
      btn("Chọn khác", () => step("manual")),
      phase === "manual" &&
        pickCategory(d.category, (n) => {
          patch({ category: n });
          back();
        }),
      line("Chỉ phân tích trực tuyến khi bạn đồng ý. Bản demo không gửi ảnh."),
      btn("Đồng ý và gợi ý mô tả", () => step("suggest"), false, s.offline),
      phase === "suggest" &&
        box(
          line(seed[1].description),
          btn("Dùng mô tả", () => {
            patch({ description: seed[1].description });
            back();
          }),
        ),
      btn("Từ chối và nhập tay", back),
    );
  if (id === 4913 || id === 5502) {
    if (!d.title && !d.photos.length)
      return page(
        "Xem trước tin đăng",
        line("Chưa có bản nháp."),
        btn("Soạn tin", () => go(2927), true),
      );
    const post = () => {
      if (s.offline || restricted || s.deletedAt)
        return warn("Chưa thể đăng. Kiểm tra kết nối hoặc hạn chế tài khoản.");
      const items = publish(
        s.items,
        { ...d, school: s.school },
        d.id || "M" + Date.now(),
      );
      if (items === s.items || s.disabled.includes(s.categories[d.category]))
        return warn(
          validate(d) ||
            "Tin hoặc danh mục đã thay đổi. Vui lòng kiểm tra lại.",
        );
      set({
        items,
        editing: null,
        draft: d.id ? s.draft : blank(),
        notices: [notice("Đã lưu " + d.title, 13720), ...s.notices],
      });
      go(4950);
    };
    if (id === 5502)
      return page(
        d.id ? "Lưu thay đổi?" : "Đăng bán sản phẩm?",
        line(d.title + " · " + money(d.price)),
        line("Tin sẽ được cập nhật sau khi xác nhận."),
        btn("Xác nhận", post, true),
        btn("Hủy", back),
      );
    return page(
      "Xem trước tin đăng",
      <Summary
        heading="Đây là bản xem trước"
        detail="Kiểm tra lại nội dung trước khi công khai tin đăng."
      />,
      d.photos.length > 0 && image(d.photos[0]),
      row(
        ...d.photos.map((file, n) => (
          <ProductPhoto key={file} item={d} width={52} height={52} index={n} />
        )),
      ),
      title(d.title),
      title(money(d.price)),
      line([s.categories[d.category], d.condition, d.area].join(" · ")),
      line(d.description),
      row(
        btn("Chỉnh sửa", back),
        btn(d.id ? "Lưu thay đổi" : "Đăng bán", () => go(5502), true),
      ),
    );
  }
  if ([31334, 34611, 35518973, 35519014].includes(id)) {
    const username = s.restrictedName;
    const untilForUser = s.restrictions[username] ?? 0;
    const restricted = untilForUser > Date.now();
    const restrict = () => {
      const until = restrictUntil(Number(q), note, Date.now());
      if (!until || !choice || !phase)
        return warn(
          "Chọn loại, mức độ, nhập lý do và thời hạn từ 1 đến 365 ngày.",
        );
      const msg = [
        username,
        choice,
        phase,
        note.trim(),
        "Đến " + new Date(until).toLocaleString("vi-VN"),
      ].join(" · ");
      set({
        until,
        restrictions: { ...s.restrictions, [username]: until },
        log: audit(msg),
        notices: [notice("Tài khoản bị hạn chế · " + msg, 18852), ...s.notices],
      });
      go(34200);
    };
    if (id === 31334)
      return page(
        "Chi tiết người dùng",
        <Summary
          heading={username}
          detail={
            s.suspended.includes(username)
              ? "Đã vô hiệu hóa"
              : "Hồ sơ người dùng"
          }
          stats={[
            ["Tin đăng", s.items.filter((i) => i.seller === username).length],
            [
              "Báo cáo",
              s.tickets.filter((t) =>
                s.items.some((i) => i.id === t.item && i.seller === username),
              ).length,
            ],
          ]}
        />,
        line(
          restricted
            ? "Hạn chế đến " + new Date(untilForUser).toLocaleString("vi-VN")
            : "Đang hoạt động",
        ),
        btn("Tạm khóa tài khoản", () => go(34611), true),
        btn(
          s.suspended.includes(username)
            ? "Kích hoạt lại"
            : "Vô hiệu hóa tài khoản",
          () => {
            if (s.deletedAt && username === s.name)
              return warn("Không thể thay đổi tài khoản chờ xóa.");
            set({
              suspended: toggle(s.suspended, username),
              log: audit(
                (s.suspended.includes(username)
                  ? "Kích hoạt lại "
                  : "Vô hiệu hóa ") + username,
              ),
            });
          },
        ),
        restricted &&
          btn("Kết thúc hạn chế sớm", () => {
            set({
              until: 0,
              restrictions: { ...s.restrictions, [username]: 0 },
              log: audit("Khôi phục " + username),
              notices: [notice("Đã khôi phục quyền", 18852), ...s.notices],
            });
          }),
        btn("Nhật ký", () => go(34200)),
      );
    return page(
      "Hạn chế tài khoản",
      title(username),
      title("Loại vi phạm"),
      options(
        ["Spam", "Thông tin sai lệch", "Nội dung không phù hợp"],
        choice,
        choose,
      ),
      title("Mức độ"),
      options(["Nhẹ", "Vừa", "Nặng"], phase, step),
      field("Lý do", note, write),
      field("Thời hạn (ngày)", q, query, { keyboardType: "numeric" }),
      !!restrictUntil(+q, note, Date.now()) &&
        line(
          "Hạn kết thúc · " +
            new Date(Date.now() + Number(q) * 86400000).toLocaleString("vi-VN"),
        ),
      btn("Xác nhận hạn chế", restrict, true),
      btn("Hủy", back),
    );
  }
  if (id === 1734)
    return page(
      "Danh mục sản phẩm",
      row(
        ...s.categories.map((c, n) =>
          c && n && !s.disabled.includes(c) ? (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={c}
              style={{
                width: "31.5%",
                borderWidth: 1,
                borderColor: dark ? paper : "#d7e6e2",
                backgroundColor: paper,
                borderRadius: 14,
                alignItems: "center",
                padding: 10,
                gap: 10,
                minHeight: 122,
              }}
              onPress={() => {
                set({ filter: n });
                go(1757);
              }}
            >
              <CategoryIcon index={c === "Khác" ? 8 : n - 1} />
              <Text
                style={{
                  textAlign: "center",
                  fontFamily: "Medium",
                  fontSize: 12,
                  lineHeight: 17,
                  color: ink,
                }}
              >
                {c}
              </Text>
            </Pressable>
          ) : null,
        ),
      ),
    );
  if ([1734, 1757, 1790, 1805, 1860, 1914, 35518588, 35518630].includes(id)) {
    const ai = id === 35518588 || id === 35518630;
    const available = s.items.filter(
      (i) => !i.historyOnly && !s.suspended.includes(i.seller),
    );
    const rows = search(
      ai ? matchRequest(available, q, max) : available,
      ai ? "" : q,
      cat,
      school,
      area,
      Number(min) || 0,
      max ? Number(max) : Infinity,
      condition,
      sort,
    ).filter(
      (i) => !s.offline || s.seen.includes(i.id) || s.saved.includes(i.id),
    );
    const distinct = (k: "school" | "area") => [
      "Tất cả",
      ...new Set(s.items.map((i) => i[k])),
    ];
    function find() {
      if (min && max && +min > +max)
        return warn("Giá thấp nhất phải nhỏ hơn hoặc bằng giá cao nhất.");
      if (q.trim() && !s.guest)
        set({
          history: rememberSearch(s.history, q),
        });
      step("results");
      more(8);
    }
    return page(
      ai
        ? "Hỏi AI"
        : id === 1757
          ? s.categories[cat]
          : id === 1805
            ? "Kết quả tìm kiếm"
            : "Tìm kiếm",
      field("Tìm kiếm sản phẩm…", q, query, {
        returnKeyType: "search",
        onSubmitEditing: find,
      }),
      ai
        ? box(
            line("Nhập nhu cầu hoặc ngân sách, ví dụ máy tính dưới 400 nghìn."),
            field("Ngân sách tối đa", max, (v) => high(v.replace(/\D/g, "")), {
              keyboardType: "numeric",
            }),
            btn("Tìm theo nhu cầu", () => {
              query(q || "Casio");
              high(max || "400000");
              areaSet("Đà Nẵng");
              step("results");
            }),
            rows.length >= 2 &&
              btn("So sánh hai tin đầu", () => ask("compare")),
            confirm === "compare" &&
              rows.length >= 2 &&
              box(
                ...rows
                  .slice(0, 2)
                  .map((i) =>
                    line(
                      i.title + " · " + money(i.price) + " · " + i.condition,
                    ),
                  ),
                line(
                  "Chênh lệch " +
                    money(Math.abs(rows[0].price - rows[1].price)) +
                    ". Tin không cung cấp thêm thông số kỹ thuật.",
                ),
              ),
            btn("AI không khả dụng · Tìm thủ công", () => go(1790)),
          )
        : row(
            btn("Hỏi AI", () => go(35518588), false, s.offline),
            btn("Bộ lọc", () => step(phase === "filters" ? "" : "filters")),
            btn("Tìm kiếm", find, true),
          ),
      !q &&
        id === 1790 &&
        !s.guest &&
        s.history.length > 0 &&
        box(
          title("Tìm kiếm gần đây"),
          options(s.history, q, query),
          btn("Xóa lịch sử", () => set({ history: [] })),
        ),
      (phase === "filters" || (!phase && [1734, 1860].includes(id))) &&
        box(
          title("Danh mục"),
          pickCategory(cat, category, true),
          title("Khoảng giá"),
          field("Giá thấp nhất", min, (v) => low(v.replace(/\D/g, ""))),
          field("Giá cao nhất", max, (v) => high(v.replace(/\D/g, ""))),
          title("Trường học"),
          options(distinct("school"), school || "Tất cả", (v) =>
            schoolSet(v === "Tất cả" ? "" : v),
          ),
          title("Khu vực"),
          options(distinct("area"), area || "Tất cả", (v) =>
            areaSet(v === "Tất cả" ? "" : v),
          ),
          title("Tình trạng"),
          options(
            ["Tất cả", "Mới", "Còn như mới", "Đã qua sử dụng"],
            condition || "Tất cả",
            (v) => conditionSet(v === "Tất cả" ? "" : v),
          ),
          btn("Áp dụng", find, true),
          btn("Đặt lại", () => {
            category(0);
            low("");
            high("");
            conditionSet("");
            areaSet("");
            schoolSet("");
            query("");
            order("Mới nhất");
          }),
        ),
      !q && id === 1790 && phase === "" && title("Gợi ý cho bạn"),
      options(["Mới nhất", "Giá tăng", "Giá giảm"], sort, order),
      title(rows.length + " kết quả"),
      row(...rows.slice(0, limit).map(card)),
      rows.length > limit && btn("Xem thêm", () => more(limit + 8)),
      !rows.length &&
        btn("Tìm kiếm lại", () => {
          query("");
          category(0);
          schoolSet("");
          areaSet("");
          conditionSet("");
          low("");
          high("");
          step("");
        }),
    );
  }
  if (id === 29690)
    return page(
      "Chi tiết đã lưu",
      <Summary
        heading="Dữ liệu ngoại tuyến"
        detail="Giá và trạng thái có thể đã thay đổi."
      />,
      <ProductPhoto item={p} height={240} />,
      title(p.title),
      title(money(p.price)),
      line(p.description),
      btn(
        s.saved.includes(pid) ? "Bỏ lưu ngoại tuyến" : "Lưu ngoại tuyến",
        () => auth(() => save(pid)),
      ),
      btn("Kết nối lại", () => {
        sync();
        go(2172);
      }),
    );
  if ([9734, 27746, 29463, 29690, 29725].includes(id)) {
    const fav = id === 9734,
      ids = fav || id === 29463 ? s.saved : s.seen;
    return page(
      fav ? "Yêu thích" : id === 29463 ? "Chợ Sinh Viên" : "Sản phẩm đã xem",
      fav && (
        <Summary
          heading="Sản phẩm bạn quan tâm"
          detail={ids.length + " sản phẩm đã lưu"}
        />
      ),
      id === 29463 && (
        <Summary
          heading="Đang ngoại tuyến"
          detail="Bạn có thể xem các tin đã lưu trên máy."
        />
      ),
      line(s.offline ? "Đang xem dữ liệu đã lưu trên máy" : "Đã kết nối"),
      s.queue.length > 0 &&
        box(
          title(s.queue.length + " thay đổi chờ đồng bộ"),
          ...s.queue.map((x) => line((x.save ? "Lưu " : "Bỏ lưu ") + x.id)),
          btn("Thử lại khi có mạng", sync),
        ),
      !ids.length && line("Chưa có sản phẩm."),
      row(
        ...ids.flatMap((k) =>
          s.items.filter((i) => i.id === k && i.status !== "DELETED").map(card),
        ),
      ),
      btn("Trang chủ", () => go(1683)),
    );
  }
  if ([13720, 13958, 14196, 14434, 16771, 16801, 16918, 5069].includes(id)) {
    const filter =
      choice ||
      (
        { 13958: "Đang bán", 14196: "Đã bán", 14434: "Đã ẩn" } as Record<
          number,
          string
        >
      )[id] ||
      "Tất cả";
    const list = s.items.filter(
      (i) =>
        i.mine &&
        i.title.toLowerCase().includes(q.toLowerCase()) &&
        i.status !== "DELETED" &&
        (filter === "Tất cả" || filter === statusNames[i.status]),
    );
    function transition(i: Item, v: string) {
      if (s.offline) return warn("Cần kết nối để cập nhật tin.");
      if (restricted && v === "ACTIVE")
        return warn("Tài khoản đang bị hạn chế.");
      set({
        items: s.items.map((x) => (x.id === i.id ? changeStatus(x, v) : x)),
      });
      if ([16771, 16801, 16918].includes(id)) return back();
      ask("");
      choose(statusNames[v] === "Đã xóa" ? "Tất cả" : statusNames[v]);
    }
    if ([16771, 16801, 16918].includes(id)) {
      const item =
        s.items.find((i) => i.id === s.subject && i.mine) ??
        s.items.find((i) => i.mine)!;
      const target =
        id === 16771 ? "SOLD" : id === 16801 ? "HIDDEN" : "DELETED";
      return page(
        id === 16771
          ? "Đánh dấu đã bán?"
          : id === 16801
            ? "Ẩn tin đăng?"
            : "Xóa tin đăng?",
        row(
          <ProductPhoto item={item} width={60} height={60} />,
          line(item.title),
        ),
        line(
          target === "DELETED"
            ? "Không thể hoàn tác. Lịch sử trò chuyện vẫn được giữ."
            : "Tin sẽ không còn hiển thị công khai.",
        ),
        btn("Xác nhận", () => transition(item, target), true),
        btn("Hủy", back),
      );
    }
    return page(
      id === 5069 ? "Đăng bán thành công!" : "Quản lý tin đăng",
      <Summary
        heading="Tổng quan tin đăng"
        stats={["ALL", "ACTIVE", "SOLD", "HIDDEN"].map((v) => [
          v === "ALL" ? "Tổng số" : statusNames[v],
          s.items.filter(
            (i) =>
              i.mine && (v === "ALL" ? i.status !== "DELETED" : i.status === v),
          ).length,
        ])}
      />,
      field("Tìm kiếm tin đăng của bạn", q, query),
      options(["Tất cả", "Đang bán", "Đã bán", "Đã ẩn"], filter, choose),
      filter === "Tất cả" &&
        box(
          title("Bản nháp"),
          btn("Soạn tin mới", () => {
            set(loadDraft(s.draft, s.drafts));
            go(2927);
          }),
          ...[
            { item: s.draft, n: -1 },
            ...s.drafts.map((item, n) => ({ item, n })),
          ]
            .filter((x) => hasDraft(x.item))
            .map(({ item, n }) =>
              box(
                title("Nháp · " + (item.title || "Chưa đặt tên")),
                line(item.area + " · " + item.photos.length + " ảnh"),
                btn("Tiếp tục soạn", () => {
                  set(
                    n < 0 ? { editing: null } : loadDraft(s.draft, s.drafts, n),
                  );
                  go(2927);
                }),
                btn("Xóa nháp", () => ask("draft" + n)),
                confirm === "draft" + n &&
                  row(
                    btn("Xác nhận xóa nháp", () => {
                      set(
                        n < 0
                          ? { draft: blank() }
                          : { drafts: s.drafts.filter((_, j) => n !== j) },
                      );
                      ask("");
                    }),
                    btn("Hủy", () => ask("")),
                  ),
              ),
            ),
        ),
      ...list.map((i) =>
        box(
          <ProductPhoto item={i} width={75} height={75} />,
          title(i.title),
          line(money(i.price) + " · " + statusNames[i.status]),
          i.status === "REMOVED"
            ? line("Chỉ quản trị viên có thể khôi phục tin này.")
            : row(
                btn("Chỉnh sửa", () => {
                  set({ editing: i });
                  go(16117);
                }),
                ...(i.status === "ACTIVE"
                  ? ["SOLD", "HIDDEN", "DELETED"]
                  : ["ACTIVE", "DELETED"]
                ).map((v) =>
                  btn(
                    (
                      {
                        SOLD: "Đánh dấu đã bán",
                        HIDDEN: "Ẩn tin",
                        ACTIVE: "Mở bán lại",
                        DELETED: "Xóa tin",
                      } as Record<string, string>
                    )[v],
                    () => {
                      if (v === "ACTIVE") ask(i.id + ":" + v);
                      else {
                        set({ subject: i.id });
                        go(
                          v === "SOLD" ? 16771 : v === "HIDDEN" ? 16801 : 16918,
                        );
                      }
                    },
                  ),
                ),
              ),
          confirm.startsWith(i.id + ":") &&
            box(
              title("Xác nhận · " + statusNames[confirm.split(":")[1]] + "?"),
              btn("Xác nhận", () => transition(i, confirm.split(":")[1]), true),
              btn("Hủy", () => ask("")),
            ),
        ),
      ),
      btn(
        "Đăng bán",
        () => {
          if (d.id) set({ editing: null });
          go(2927);
        },
        true,
      ),
      btn("Trang chủ", () => go(1683)),
    );
  }
  if (id === 11196) {
    const list = s.items.filter(
      (i) =>
        s.chats[i.id] &&
        (choice !== "Chưa đọc" ||
          s.notices.some(
            (n) => n.target === 11567 && !n.read && n.item === i.id,
          )) &&
        (choice !== "Đang mua" || !i.mine) &&
        (choice !== "Đang bán" || i.mine) &&
        !s.hidden.includes(i.id) &&
        (i.title + " " + i.seller).toLowerCase().includes(q.toLowerCase()),
    );
    return page(
      "Tin nhắn",
      line(
        s.notices.filter((n) => n.target === 11567 && !n.read).length +
          " tin chưa đọc",
      ),
      field("Tìm kiếm cuộc trò chuyện", q, query),
      options(
        ["Tất cả", "Chưa đọc", "Đang mua", "Đang bán"],
        choice || "Tất cả",
        choose,
      ),
      ...list.map((i) =>
        menu(
          i.seller + " · " + i.title,
          () => {
            open(i.id);
            set({
              notices: s.notices.map((n) =>
                n.item === i.id && n.target === 11567
                  ? { ...n, read: true }
                  : n,
              ),
            });
            go(11567);
          },
          (s.notices.some(
            (n) => n.item === i.id && !n.read && n.target === 11567,
          )
            ? "● "
            : "") + (s.chats[i.id].at(-1) || "Chưa có tin nhắn"),
        ),
      ),
      !list.length && line("Không có cuộc trò chuyện phù hợp."),
      btn("Trang chủ", () => go(1683)),
    );
  }
  if ([11567, 12260, 12607].includes(id)) {
    const messages = s.chats[pid] ?? [];
    const allowed =
      !s.suspended.includes(p.seller) &&
      canSend(p, !!s.chats[pid], restricted) &&
      !s.offline;
    function send(v: string) {
      if (!allowed || !v.trim()) return;
      set({ chats: { ...s.chats, [pid]: [...messages, v.trim()] } });
      write("");
      step("");
    }
    if (id === 12260)
      return page(
        "Chọn hình ảnh",
        title("Ảnh trên thiết bị · Mô phỏng"),
        row(
          ...samplePhotos.slice(0, 4).map((file, n) => (
            <Pressable
              key={file}
              accessibilityRole="button"
              accessibilityLabel={"Chọn ảnh " + (n + 1)}
              onPress={() => show(n)}
              style={{
                borderColor: n === photo ? accent : "transparent",
                borderWidth: 2,
                borderRadius: 12,
              }}
            >
              <ProductPhoto item={seed[1]} width={94} height={100} index={n} />
            </Pressable>
          )),
        ),
        btn("Ảnh 6 MB", () => warn("Ảnh vượt quá 5 MB.")),
        btn("Ảnh không hỗ trợ", () => warn("Chỉ hỗ trợ JPEG, PNG hoặc WebP.")),
        title("Xem trước"),
        <ProductPhoto item={seed[1]} index={photo} height={145} />,
        btn(
          "Gửi ảnh",
          () => {
            send("Ảnh mẫu · " + photo);
            back();
          },
          true,
          !allowed,
        ),
        btn("Hủy", back),
      );
    if (id === 12607)
      return page(
        "Tùy chọn",
        <Summary heading={p.seller} detail={p.title} />,
        menu("Xem tin đăng", () => {
          open(pid);
          go(2172);
        }),
        menu("Báo cáo sản phẩm", () => {
          open(pid);
          go(2242);
        }),
        menu(
          "Ẩn cuộc trò chuyện",
          () => {
            set({ hidden: [...new Set([...s.hidden, pid])] });
            go(11196);
          },
          "Chỉ ẩn khỏi danh sách của bạn.",
        ),
        btn("Hủy", back),
      );
    return page(
      p.seller,
      box(
        <ProductPhoto item={p} width={62} height={62} />,
        title(p.title),
        line(money(p.price) + " · " + statusNames[p.status]),
        btn("Tùy chọn hội thoại", () => {
          open(pid);
          go(12607);
        }),
      ),
      phase === "failed" &&
        box(
          title("Gửi thất bại"),
          line(extra),
          btn(
            "Thử gửi lại",
            () => {
              if (!allowed) return warn("Chưa thể gửi tin nhắn.");
              send(extra);
              change("");
            },
            true,
          ),
          btn("Bỏ qua", () => step("")),
        ),
      ...messages.map((m, j) => (
        <View
          key={j}
          style={{
            alignSelf: m.startsWith("Người bán") ? "flex-start" : "flex-end",
            backgroundColor: m.startsWith("Người bán")
              ? paper
              : dark
                ? "#25484a"
                : "#dff5ef",
            padding: 14,
            borderRadius: 16,
            maxWidth: "85%",
          }}
        >
          {m.startsWith("Ảnh mẫu · ") ? (
            <ProductPhoto
              item={seed[1]}
              index={Number(m.split(" · ")[1]) || 0}
              width={178}
            />
          ) : (
            line(m)
          )}
        </View>
      )),
      allowed
        ? box(
            field("Nhập tin nhắn…", note, write, {
              onSubmitEditing: () => send(note),
            }),
            row(
              btn("Gửi", () => send(note), true, !note.trim()),
              btn("Thêm ảnh", () => {
                open(pid);
                go(12260);
              }),
            ),
            !!note.trim() &&
              btn("Mô phỏng lỗi gửi", () => {
                change(note);
                write("");
                step("failed");
              }),
            btn("Mô phỏng tin đến", () => {
              const msg = "Người bán · Bạn cần thêm thông tin gì?";
              set({
                chats: { ...s.chats, [pid]: [...messages, msg] },
                notices: [notice(msg, 11567, pid), ...s.notices],
              });
            }),
          )
        : line(
            "Chỉ đọc · Tin hoặc tài khoản không cho phép gửi, hoặc bạn đang ngoại tuyến.",
          ),
    );
  }
  if (id === 2242) {
    function report() {
      if (!choice || p.mine || s.offline)
        return warn("Chọn lý do và kiểm tra kết nối. Không thể tự báo cáo.");
      if (
        s.tickets.some(
          (t) => t.item === pid && ["PENDING", "IN_REVIEW"].includes(t.status),
        )
      )
        return warn("Báo cáo này đang chờ xử lý.");
      const number = "R" + String(s.tickets.length + 1).padStart(3, "0");
      set({
        tickets: [
          {
            id: number,
            item: pid,
            reason: choice,
            reporter: s.name,
            note: note.slice(0, 500),
            proof: extra,
            status: "PENDING",
            resolution: "",
          },
          ...s.tickets,
        ],
        notices: [notice("Đã gửi báo cáo " + number, 18852, pid), ...s.notices],
      });
      step("done");
    }
    return phase === "done"
      ? page(
          "Đã gửi báo cáo",
          line("Thông tin người gửi được bảo mật."),
          btn("Hoàn tất", back),
        )
      : page(
          "Báo cáo sản phẩm",
          <ProductPhoto item={p} width={64} height={64} />,
          title(p.title),
          line(money(p.price)),
          line(p.seller),
          title("Tại sao bạn muốn báo cáo sản phẩm này?"),
          box(
            ...reasons.map((r) => (
              <Pressable
                key={r}
                accessibilityRole="radio"
                accessibilityLabel={r}
                accessibilityState={{ checked: r === choice }}
                onPress={() => choose(r)}
                style={{ paddingVertical: 8 }}
              >
                {line((choice === r ? "◉  " : "○  ") + r)}
              </Pressable>
            )),
          ),
          field("Hãy mô tả vấn đề bạn gặp phải...", note, write, {
            multiline: true,
            maxLength: 500,
          }),
          line(note.length + "/500"),
          extra && image(extra),
          btn(extra ? "Bỏ minh chứng" : "Thêm hình ảnh", () =>
            change(extra ? "" : samplePhotos[0]),
          ),
          row(
            btn("Để sau", back),
            btn("Gửi báo cáo", () => auth(report), true),
          ),
        );
  }
  if (id === 18852) {
    const n = s.notices[s.notification];
    return page(
      "Chi tiết thông báo",
      title(n?.text ?? "Thông báo"),
      n?.detail && line(n.detail),
      line(s.items.find((i) => i.id === n?.item)?.title ?? "Chợ Sinh Viên"),
      line("Nếu cần hỗ trợ, bạn có thể xem hướng dẫn trong mục Trợ giúp."),
      btn("Trợ giúp và hỗ trợ", () => go(28229)),
    );
  }
  if ([17915, 18101, 18852].includes(id)) {
    const mode = choice || (id === 18101 ? "Chưa đọc" : "Tất cả");
    const unread = s.notices.filter((n) => !n.read).length;
    const visible = s.notices
      .map((n, j) => ({ n, j }))
      .filter(
        ({ n }) => mode === "Tất cả" || (mode === "Đã đọc" ? n.read : !n.read),
      );
    return page(
      "Thông báo",
      <View
        style={{
          padding: 12,
          borderRadius: 14,
          backgroundColor: dark ? paper : "#dff5ef",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{ flex: 1, color: ink, fontFamily: "Medium", lineHeight: 20 }}
        >
          Bạn có {unread} thông báo chưa đọc.
        </Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() =>
            set({ notices: s.notices.map((n) => ({ ...n, read: true })) })
          }
        >
          <Text style={{ color: accent, fontFamily: "SemiBold", fontSize: 12 }}>
            Đọc tất cả
          </Text>
        </Pressable>
      </View>,
      <View style={{ flexDirection: "row", gap: 8 }}>
        {["Tất cả", "Chưa đọc", "Đã đọc"].map((v, i) => (
          <Pressable
            key={v}
            accessibilityRole="button"
            accessibilityLabel={v}
            accessibilityState={{ selected: mode === v }}
            onPress={() => choose(v)}
            style={{
              backgroundColor:
                mode === v ? (dark ? "#25484a" : "#dff5ef") : paper,
              paddingVertical: 11,
              flex: 1,
              borderRadius: 20,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                textAlign: "center",
                fontFamily: "SemiBold",
                color: mode === v ? accent : ink,
              }}
            >
              {v} ({[s.notices.length, unread, s.notices.length - unread][i]})
            </Text>
          </Pressable>
        ))}
      </View>,
      !visible.length && line("Không có thông báo."),
      ...visible.map(({ n, j }, i) => (
        <View key={j} style={{ gap: 8 }}>
          {(!i ||
            (visible[i - 1].n.group ?? "Hôm nay") !== (n.group ?? "Hôm nay")) &&
            title(n.group ?? "Hôm nay")}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              (n.read ? "Xem lại" : "Mở thông báo") + " · " + n.text
            }
            onPress={() => {
              set({
                notices: s.notices.map((x, k) =>
                  j === k ? { ...x, read: true } : x,
                ),
                notification: j,
              });
              if (n.item) open(n.item);
              go(n.target);
            }}
            style={{
              backgroundColor: n.read ? paper : dark ? "#25484a" : "#dff5ef",
              flexDirection: "row",
              padding: 14,
              borderRadius: 16,
              gap: 12,
              minHeight: 112,
            }}
          >
            <View
              style={{
                backgroundColor: paper,
                borderRadius: 22,
                padding: 10,
                alignSelf: "flex-start",
              }}
            >
              <Glyph name={n.icon ?? "3a10ea241ab717a2"} color={accent} />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              {title(n.text)}
              {n.detail && (
                <Text
                  style={{
                    fontFamily: "Regular",
                    fontSize: 12,
                    lineHeight: 18,
                    color: muted,
                  }}
                >
                  {n.detail}
                </Text>
              )}
              <Text style={{ color: muted, fontSize: 12 }}>
                {n.time ?? "Vừa xong"}
              </Text>
            </View>
            {!n.read && (
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: accent,
                }}
              />
            )}
          </Pressable>
        </View>
      )),
      btn(s.push ? "Tắt thông báo đẩy mẫu" : "Bật thông báo đẩy mẫu", () =>
        set({ push: !s.push }),
      ),
    );
  }
  if (id === 30596)
    return page(
      "Quản trị hệ thống",
      <MarketDashboard go={go} />,
      btn("Xem tất cả báo cáo", () => go(32807)),
      btn("Nhật ký quản trị", () => go(34200)),
      btn("Về trang chủ", () => go(1683)),
    );

  const filters = (names: string[]) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6 }}
    >
      {["Tất cả", ...names].map((name) => (
        <Pressable
          accessibilityRole="button"
          key={name}
          accessibilityState={{ selected: name === (choice || "Tất cả") }}
          onPress={() => choose(name)}
          style={{
            backgroundColor:
              name === (choice || "Tất cả")
                ? dark
                  ? "#25484a"
                  : "#dff5ef"
                : paper,
            borderRadius: 20,
            paddingHorizontal: 12,
            paddingVertical: 11,
          }}
        >
          <Text style={{ fontSize: 12, color: ink, fontFamily: "Medium" }}>
            {name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
  if (id === 31008) {
    const sellers = new Set(
      s.items.filter((i) => !i.mine).map((i) => i.seller),
    );
    const members = Array.from(
      new Set([
        ...sampleMembers.filter((name) => sellers.has(name)),
        ...sellers,
      ]),
    );
    const stateOf = (name: string) =>
      s.suspended.includes(name)
        ? "Vô hiệu hóa"
        : s.restrictions[name] > Date.now()
          ? "Hạn chế"
          : "Hoạt động";
    const people = members.map((name, i) => ({
      name,
      code: "U" + String(i + 1).padStart(3, "0"),
      school: ["VKU", "ĐH Bách khoa", "ĐH Kinh tế", "ĐH Duy Tân"][i % 4],
      status: stateOf(name),
    }));
    const matched = people.filter(
      (x) =>
        (!choice || choice === "Tất cả" || x.status === choice) &&
        (x.name + " " + x.code).toLowerCase().includes(q.toLowerCase()),
    );

    return page(
      "Quản lý người dùng",
      <Summary
        heading="Tổng quan"
        detail={
          members.length +
          " tổng cộng · " +
          people.filter((x) => x.status === "Hoạt động").length +
          " hoạt động · " +
          people.filter((x) => x.status === "Hạn chế").length +
          " bị hạn chế" +
          (s.suspended.length
            ? " · " + s.suspended.length + " vô hiệu hóa"
            : "")
        }
      />,
      field("Tìm tên hoặc mã người dùng", q, query),
      filters(["Hoạt động", "Hạn chế", "Vô hiệu hóa"]),
      ...matched.slice(0, limit).map((x) =>
        menu(
          x.name,
          () => {
            set({ restrictedName: x.name });
            go(31334);
          },
          x.code + " · " + x.school + " · " + x.status,
        ),
      ),
      !matched.length && line("Không có người dùng phù hợp."),
      matched.length > limit && btn("Xem thêm", () => more(limit + 16)),
      btn("Báo cáo", () => go(32807)),
    );
  }
  if (id === 34200)
    return page(
      "Nhật ký quản trị",
      <Summary
        heading="Lịch sử thao tác"
        detail="Chỉ đọc · Hoạt động quản trị trên thiết bị này."
      />,
      ...s.log.map((v) => box(line(v))),
      !s.log.length && line("Chưa có thao tác quản trị."),
      btn("Tổng quan", () => go(30596)),
    );
  if (id === 33641) {
    function saveCategory() {
      const v = q.trim(),
        index = Number(choice);
      if (!v || s.categories.some((c) => c.toLowerCase() === v.toLowerCase()))
        return warn("Nhập tên danh mục chưa sử dụng.");
      set({
        categories: index
          ? s.categories.map((c, n) => (n === index ? v : c))
          : [...s.categories, v],
        disabled: s.disabled.map((c) => (c === s.categories[index] ? v : c)),
        log: audit("Lưu danh mục " + v),
      });
      query("");
      choose("");
    }
    return page(
      "Quản lý danh mục",
      <Summary
        heading="Tổng quan"
        detail={
          s.categories.filter(Boolean).length -
          1 +
          " danh mục · " +
          s.disabled.length +
          " đã tắt"
        }
      />,
      field("Tên danh mục", q, query),
      btn(choice ? "Lưu thay đổi" : "Thêm danh mục", saveCategory, true),
      ...s.categories.map((v, n) =>
        !v || !n
          ? null
          : box(
              title(v),
              row(
                btn("Sửa", () => {
                  query(v);
                  choose(String(n));
                }),
                btn(s.disabled.includes(v) ? "Bật lại" : "Tắt", () =>
                  set({
                    disabled: toggle(s.disabled, v),
                    log: audit("Đổi trạng thái danh mục " + v),
                  }),
                ),
                btn("Xóa", () => {
                  if (s.items.some((i) => i.category === n) || d.category === n)
                    return warn("Không thể xóa danh mục đã sử dụng.");
                  set({
                    categories: s.categories.map((x, k) => (k === n ? "" : x)),
                    log: audit("Xóa danh mục " + v),
                  });
                  choose("");
                  query("");
                }),
              ),
            ),
      ),
    );
  }
  if (id === 31878) {
    const results = s.items.filter(
      (i) =>
        i.status !== "DELETED" &&
        (!choice ||
          choice === "Tất cả" ||
          statusNames[i.status] === choice ||
          (choice === "Có báo cáo" &&
            s.tickets.some((t) => t.item === i.id))) &&
        (i.id + " " + i.title).toLowerCase().includes(q.toLowerCase()),
    );
    return page(
      "Quản lý tin đăng",
      <Summary
        heading="Tổng quan"
        detail={listingStats(s).total + " tin · " + listingStats(s).summary}
      />,
      field("Tìm tin đăng", q, query),
      filters(["Đang bán", "Đã bán", "Đã ẩn", "Có báo cáo", "Bị gỡ"]),
      !results.length && line("Không có tin phù hợp."),
      ...results.slice(0, limit).map((i) =>
        menu(
          i.id + " · " + i.title,
          () => {
            open(i.id);
            go(32343);
          },
          statusNames[i.status] + " · " + money(i.price),
        ),
      ),
      results.length > limit && btn("Xem thêm", () => more(limit + 16)),
      btn("Quản lý danh mục", () => go(33641)),
    );
  }
  if (id === 32343) {
    const removed = p.status === "REMOVED";
    return page(
      "Kiểm duyệt tin đăng",
      <ProductPhoto item={p} />,
      title(p.title),
      line(p.id + " · " + statusNames[p.status]),
      line(p.description),
      field("Lý do", note, write),
      p.status === "ACTIVE" &&
        btn("Ẩn tin đăng", () => {
          if (!note.trim()) return warn("Cần nhập lý do.");
          const msg = "Ẩn tin " + p.id + " · " + note;
          set({
            items: s.items.map((i) =>
              i.id === pid ? changeStatus(i, "REMOVED", true) : i,
            ),
            log: audit(msg),
            notices: [notice(msg, 18852, pid), ...s.notices],
          });
          back();
        }),
      btn("Cảnh báo người bán", () => {
        if (!note.trim()) return warn("Cần nhập lý do.");
        const msg = "Cảnh báo " + p.id + " · " + note;
        set({
          log: audit(msg),
          notices: [notice(msg, 18852, pid), ...s.notices],
        });
        back();
      }),
      btn(
        removed ? "Khôi phục tin" : "Gỡ tin",
        () => {
          if (!note.trim()) return warn("Cần nhập lý do.");
          const msg = (removed ? "Khôi phục " : "Gỡ ") + p.id + " · " + note;
          set({
            items: s.items.map((i) =>
              i.id === pid
                ? changeStatus(i, removed ? "ACTIVE" : "REMOVED", true)
                : i,
            ),
            log: audit(msg),
            notices: [notice(msg, 18852, pid), ...s.notices],
          });
          back();
        },
        true,
        !["ACTIVE", "REMOVED"].includes(p.status),
      ),
    );
  }
  const reportLabels: Record<string, string> = {
    PENDING: "Chờ xử lý",
    IN_REVIEW: "Đang xem xét",
    RESOLVED: "Đã xử lý",
    REJECTED: "Bác bỏ",
  };
  if (id === 32807)
    return page(
      "Quản lý báo cáo",
      <Summary
        heading="Tổng quan"
        detail={
          s.tickets.filter((t) => t.status === "PENDING").length +
          " chờ xử lý · " +
          s.tickets.filter((t) => t.status === "IN_REVIEW").length +
          " đang xem xét · " +
          s.tickets.filter((t) => t.status === "RESOLVED").length +
          " đã xử lý · " +
          s.tickets.filter((t) => t.status === "REJECTED").length +
          " bác bỏ"
        }
      />,
      field("Tìm mã báo cáo", q, query),
      filters(Object.values(reportLabels)),
      ...s.tickets
        .filter(
          (t) =>
            !choice || choice === "Tất cả" || reportLabels[t.status] === choice,
        )
        .filter((t) =>
          [t.id, t.item, t.reason]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase()),
        )
        .map((t) =>
          box(
            title(t.id + " · " + s.items.find((i) => i.id === t.item)?.title),
            line(t.reason + " · " + reportLabels[t.status]),
            btn("Xem báo cáo", () => {
              set({ ticket: t.id, selected: t.item });
              go(33229);
            }),
          ),
        ),
    );
  if ([33229, 33267, 33521].includes(id)) {
    const t = s.tickets.find((x) => x.id === s.ticket) ?? s.tickets[0],
      item = s.items.find((i) => i.id === t.item)!;
    const update = (ticket: typeof t) =>
      s.tickets.map((x) => (x.id === t.id ? ticket : x));
    function review() {
      set({
        tickets: update({ ...t, status: "IN_REVIEW" }),
        log: audit("Xem xét " + t.id),
      });
      if (id === 33229) go(33267);
    }
    function finish() {
      if (!note.trim() || !choice) return warn("Chọn kết quả và nhập lý do.");
      const accepted = choice !== "Bác bỏ báo cáo",
        msg = t.id + " · " + choice + " · " + note;
      set({
        tickets: update(resolve(t, note, accepted)),
        items: s.items.map((i) =>
          i.id === t.item && choice === "Gỡ bỏ tin đăng"
            ? changeStatus(i, "REMOVED", true)
            : i,
        ),
        log: audit(msg),
        notices: [
          notice(msg, 18852, t.item),
          ...(accepted ? [notice(choice + " · " + note, 18852, t.item)] : []),
          ...s.notices,
        ],
      });
      go(32807);
    }
    return page(
      id === 33521 ? "Xử lý báo cáo" : "Chi tiết báo cáo",
      <Summary
        heading={t.id + " · " + item.title}
        detail={t.reason + " · " + reportLabels[t.status]}
      />,
      line(t.reason + " · " + reportLabels[t.status]),
      line("Người gửi · " + (t.reporter ?? "Sinh viên mẫu")),
      line("Chủ tin · " + item.seller),
      line(t.note),
      !!t.proof && image(t.proof),
      btn("Xem chi tiết tin đăng " + item.id, () => {
        open(item.id);
        go(32343);
      }),
      t.status === "PENDING"
        ? btn("Bắt đầu xem xét", review, true)
        : t.status !== "IN_REVIEW"
          ? line(t.resolution)
          : id !== 33521
            ? box(
                title("Đang xem xét"),
                btn("Chọn kết quả xử lý", () => go(33521), true),
              )
            : box(
                options(
                  ["Bác bỏ báo cáo", "Gửi cảnh báo", "Gỡ bỏ tin đăng"],
                  choice,
                  choose,
                ),
                field("Lý do xử lý", note, write, { multiline: true }),
                btn("Xác nhận kết quả", finish, true),
                btn("Hạn chế tài khoản", () => {
                  set({ restrictedName: item.seller });
                  go(31334);
                }),
              ),
    );
  }
  if (id === 26480)
    return page(
      "Cá nhân",
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Chỉnh sửa hồ sơ"
        onPress={() => go(27167)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 16,
          gap: 12,
          borderRadius: 18,
          backgroundColor: dark ? "#25484a" : "#dff5ef",
        }}
      >
        <View
          style={{
            padding: 14,
            backgroundColor: dark ? paper : "#c7f1e5",
            borderRadius: 30,
          }}
        >
          <Glyph name="bf30c5ad4927885e" color={accent} size={28} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          {title(s.name)}
          {line(s.school + " · Đà Nẵng")}
          <Text style={{ color: muted, fontSize: 12 }}>
            {restricted
              ? "Hạn chế đến " + new Date(activeUntil).toLocaleString("vi-VN")
              : "Tham gia tháng 9/2026"}
          </Text>
        </View>
        <Glyph name="5e7f29f662d7ccc0" color={accent} />
      </Pressable>,
      <Summary
        heading=""
        stats={[
          [
            "Đang bán",
            s.items.filter((i) => i.mine && i.status === "ACTIVE").length,
          ],
          [
            "Đã bán",
            s.items.filter((i) => i.mine && i.status === "SOLD").length,
          ],
          ["Yêu thích", s.saved.length],
        ]}
      />,
      title("Tài khoản của tôi"),
      menu(
        "Thông tin cá nhân",
        () => go(26996),
        "Thông tin tài khoản và hồ sơ",
      ),
      menu("Quản lý tin đăng", () => go(13720)),
      menu("Sản phẩm yêu thích", () => go(9734)),
      menu("Sản phẩm đã xem", () => go(27746), "Xem lại lịch sử đã lưu."),
      title("Cài đặt và hỗ trợ"),
      menu("Thông báo", () => go(17915)),
      menu("Cài đặt", () => go(27879)),
      menu("Trợ giúp và hỗ trợ", () => go(28229)),
      title("Công cụ demo"),
      btn("Quản trị viên", () => go(30596)),
      btn(s.offline ? "Đồng bộ lại" : "Mô phỏng mất mạng", () =>
        s.offline ? sync() : set({ offline: true }),
      ),
      btn("Đổi tài khoản mẫu", () => {
        switchAccount(s.account === "Minh Anh" ? "Khánh Linh" : "Minh Anh");
        go(1683);
      }),
      btn("Trang chủ", () => go(1683)),
    );
  if (id === 26996)
    return page(
      "Thông tin cá nhân",
      <Summary heading={s.name} detail={s.school} />,
      box(
        title("Họ và tên"),
        line(s.name),
        title("Email"),
        line(s.email),
        title("Số điện thoại"),
        line(s.phone || "Chưa cập nhật"),
        title("Trường học"),
        line(s.school),
        title("Giới thiệu"),
        line(s.bio || "Chưa cập nhật"),
      ),
      btn("Chỉnh sửa", () => go(27167), true),
    );
  if (id === 27167)
    return page(
      "Chỉnh sửa hồ sơ",
      <Summary heading={s.name} detail="Hồ sơ cá nhân" />,
      title("Họ và tên"),
      field("Họ tên", q, query),
      title("Email"),
      line(s.email),
      title("Số điện thoại"),
      field("Số điện thoại", phone, setPhone, { keyboardType: "phone-pad" }),
      title("Giới thiệu"),
      field("Giới thiệu", bio, setBio, { multiline: true }),
      title("Trường học"),
      options(
        ["VKU", "ĐH Bách khoa", "ĐH Kinh tế", "ĐH Duy Tân"],
        choice || s.school,
        choose,
      ),
      btn(
        "Lưu",
        () => {
          set({
            phone,
            bio,
            school: choice || s.school,
            name: q.trim() || s.name,
          });
          back();
        },
        true,
      ),
    );
  if (id === 27879)
    return page(
      "Cài đặt",
      title("Tài khoản"),
      menu("Thông tin cá nhân", () => go(26996)),
      menu("Đổi mật khẩu", () => go(27525)),
      title("Ứng dụng"),
      menu("Giao diện", () => go(28073), dark ? "Chế độ tối" : "Chế độ sáng"),
      menu("Cài đặt thông báo", () => go(17915)),
      title("Hỗ trợ và thông tin"),
      menu("Trợ giúp và hỗ trợ", () => go(28229)),
      menu("Xóa tài khoản", () => go(28500)),
      menu("Đăng xuất", () => go(28460)),
      btn("Đặt lại dữ liệu mẫu", () => ask("reset")),
      confirm === "reset" &&
        btn(
          "Xác nhận đặt lại",
          () => {
            set({ ...fresh(), account: s.account });
            go(1683);
          },
          true,
        ),
    );
  if (id === 28073)
    return page(
      "Giao diện",
      <Summary
        heading="Chọn giao diện bạn yêu thích"
        detail="Xem trước và chọn chế độ hiển thị."
      />,
      row(
        ...[false, true].map((x) => (
          <View
            key={String(x)}
            style={{
              width: "47%",
              gap: 8,
              backgroundColor: x ? "#11272d" : "white",
              padding: 10,
              borderRadius: 14,
            }}
          >
            <ProductPhoto item={seed[2]} height={92} />
            <Text
              style={{ color: x ? "white" : "#142e35", fontFamily: "Medium" }}
            >
              {seed[2].title}
            </Text>
            <Text style={{ color: "#007560" }}>{money(seed[2].price)}</Text>
          </View>
        )),
      ),
      options(
        ["Chế độ sáng", "Chế độ tối"],
        dark ? "Chế độ tối" : "Chế độ sáng",
        (v) => set({ dark: v === "Chế độ tối" }),
      ),
    );
  if (id === 28229)
    return page(
      "Trợ giúp và hỗ trợ",
      <Summary heading="Chúng tôi có thể giúp gì cho bạn?" />,
      field("Tìm câu hỏi", q, query),
      title("Câu hỏi thường gặp"),
      ...[
        [
          "Đăng bán sản phẩm",
          "Chọn Đăng bán, thêm ảnh, nhập thông tin và xem trước khi xác nhận.",
        ],
        [
          "Tìm kiếm và lọc",
          "Dùng bộ lọc để kết hợp giá, trường học và khu vực.",
        ],
        [
          "Tin nhắn và hẹn gặp",
          "Mở chi tiết sản phẩm rồi chọn Nhắn tin cho người bán.",
        ],
        ["Báo cáo vi phạm", "Chọn Báo cáo sản phẩm trong chi tiết tin."],
      ]
        .filter(([k]) => k.toLowerCase().includes(q.toLowerCase()))
        .map(([k, v]) =>
          menu(
            k,
            () => choose(choice === k ? "" : k),
            choice === k ? v : undefined,
          ),
        ),
      title("Giao dịch an toàn"),
      line(
        "Kiểm tra sản phẩm khi gặp trực tiếp. Không chia sẻ mã xác minh hay chuyển tiền đặt cọc.",
      ),
      btn("Quay về cài đặt", back),
    );
  if (id === 28460)
    return page(
      "Đăng xuất khỏi thiết bị này?",
      line("Bạn có thể đăng nhập lại để tiếp tục sử dụng tài khoản."),
      btn(
        "Xác nhận",
        () => {
          set({ guest: true, authFlow: 0 });
          go(75);
        },
        true,
      ),
      btn("Hủy", back),
    );
  if (id === 28500)
    return page(
      "Xóa tài khoản",
      <Summary
        heading="Bạn muốn xóa tài khoản?"
        detail="Bản nháp sẽ mất ngay. Thời hạn khôi phục là 30 ngày."
      />,
      title("Dữ liệu bị ảnh hưởng"),
      line(
        "Tin ngừng hiển thị và bản nháp mất ngay. Bạn có 30 ngày để khôi phục.",
      ),
      btn(
        choice
          ? "✓ Tôi hiểu mình có 30 ngày để khôi phục."
          : "Tôi hiểu mình có 30 ngày để khôi phục.",
        () => choose(choice ? "" : "yes"),
      ),
      btn("Tiếp tục", () => ask("yes"), true, !choice),
      confirm &&
        box(
          title("Xác nhận xóa tài khoản mẫu?"),
          btn("Sai mật khẩu mẫu", () => warn("Xác nhận không hợp lệ.")),
          btn(
            "Xóa tài khoản",
            () => {
              set({
                deletedAt: Date.now(),
                draft: blank(),
                drafts: [],
                editing: null,
                items: s.items.map((i) =>
                  i.mine && i.status === "ACTIVE"
                    ? { ...i, status: "HIDDEN" }
                    : i,
                ),
              });
              go(35518765);
            },
            true,
          ),
          btn("Hủy", () => ask("")),
        ),
    );
  if (id === 35518765 || id === 35518785) {
    const end = (s.deletedAt || Date.now()) + 30 * 86400000;
    return page(
      "Tài khoản chờ xóa",
      line("Hạn khôi phục · " + new Date(end).toLocaleString("vi-VN")),
      Date.now() >= end
        ? line("Đã hết hạn khôi phục.")
        : id === 35518765
          ? btn("Khôi phục", () => go(35518785), true)
          : box(
              title("Hủy yêu cầu xóa?"),
              btn(
                "Xác nhận khôi phục",
                () => {
                  if (Date.now() >= end) return warn("Đã hết hạn.");
                  set({ deletedAt: 0, guest: false });
                  go(35518805);
                },
                true,
              ),
              btn("Mô phỏng đến hạn 30 ngày", () =>
                set({ deletedAt: Date.now() - 30 * 86400000 }),
              ),
            ),
      btn("Đăng xuất", () => go(75)),
    );
  }
  if (id === 35518805)
    return page(
      "Đã khôi phục tài khoản",
      line("Bản nháp đã xóa không thể khôi phục."),
      btn("Trang chủ", () => go(1683), true),
    );
  if (id === 75)
    return page(
      "Đăng nhập",
      <Summary
        heading="Chào mừng trở lại!"
        detail="Đăng nhập để tiếp tục mua bán trên Chợ Sinh Viên."
      />,
      title("Email"),
      field("Email mẫu", q, query, {
        keyboardType: "email-address",
        autoCapitalize: "none",
      }),
      title("Mật khẩu"),
      field("Mật khẩu mẫu", note, write, { secureTextEntry: true }),
      line("Tài khoản mẫu · Không nhập mật khẩu thật"),
      options(["Minh Anh", "Khánh Linh"], choice || s.account, choose),
      btn(
        "Đăng nhập",
        () => {
          const name = choice || s.account;
          if (
            s.suspended.includes(
              name === "Minh Anh" ? "Nguyễn Minh Anh" : "Trần Khánh Linh",
            )
          )
            return warn("Tài khoản bị vô hiệu hóa.");
          if (q.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(q))
            return warn("Email mẫu không hợp lệ.");
          switchAccount(name);
          go(1683);
        },
        true,
      ),
      btn("Quên mật khẩu?", () => go(107)),
      btn("Chưa có tài khoản? Đăng ký ngay", () => go(89)),
      btn("Tiếp tục với tư cách khách", () => {
        set({ guest: true, offline: false });
        go(1683);
      }),
    );
  if (id === 89 || id === 107)
    return page(
      id === 89 ? "Đăng ký" : "Khôi phục mật khẩu",
      <Summary
        heading={id === 89 ? "Tạo tài khoản" : "Quên mật khẩu?"}
        detail={
          id === 89
            ? "Tham gia cộng đồng Chợ Sinh Viên. Chỉ dùng dữ liệu mẫu."
            : "Nhập email mẫu để nhận hướng dẫn đặt lại mật khẩu."
        }
      />,
      id === 89 &&
        box(title("Họ và tên"), field("Nhập họ và tên", extra, change)),
      title("Email"),
      field("Nhập địa chỉ email", q, query, {
        keyboardType: "email-address",
        autoCapitalize: "none",
      }),
      id === 89 &&
        box(
          title("Mật khẩu mẫu"),
          field("Nhập mật khẩu mẫu", note, write, { secureTextEntry: true }),
          line("Không nhập mật khẩu thật."),
        ),
      btn(
        "Gửi yêu cầu",
        () => {
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(q))
            return warn("Email không hợp lệ.");
          if (id === 89 && note && note.length < 8)
            return warn("Mật khẩu mẫu cần ít nhất 8 ký tự.");
          set({
            authFlow: id,
            expires: emailExpiry(id, Date.now()),
            consumed: false,
          });
          go(121);
        },
        true,
      ),
    );
  if (id === 121)
    return page(
      "Kiểm tra email",
      <Summary
        heading="Kiểm tra hộp thư"
        detail="Liên kết mô phỏng. Không gửi email thật."
      />,
      title(s.authFlow === 107 ? "Đặt lại mật khẩu" : "Xác thực email của bạn"),
      line(
        "Mở email để tiếp tục. Nếu liên kết hết hạn, bạn có thể gửi lại yêu cầu.",
      ),
      line(
        s.authFlow === 107
          ? "Liên kết có hiệu lực 15 phút."
          : "Liên kết có hiệu lực 24 giờ.",
      ),
      s.consumed && line("Liên kết đã được sử dụng."),
      phase === "expired" ||
        s.consumed ||
        (s.expires > 0 && s.expires <= Date.now())
        ? btn("Gửi lại yêu cầu", () => {
            set({
              expires: emailExpiry(s.authFlow, Date.now()),
              consumed: false,
            });
            step("sent");
          })
        : btn(
            "Mở email",
            () => {
              if (
                emailState(s.expires || Infinity, s.consumed, Date.now()) !==
                "valid"
              ) {
                warn("Liên kết đã hết hạn.");
                step("expired");
                return;
              }
              set({ consumed: true });
              go(s.authFlow === 107 ? 27525 : 150);
            },
            true,
          ),
      btn("Mô phỏng liên kết hết hạn", () => {
        step("expired");
        warn("Liên kết đã hết hạn.");
      }),
    );
  if (id === 150)
    return page(
      "Hoàn thiện hồ sơ",
      <Summary
        heading="Đã xác minh email"
        detail="Hoàn thiện thông tin để mọi người dễ nhận biết bạn."
      />,
      title("Họ và tên"),
      field("Họ và tên", q, query),
      title("Trường học"),
      options(
        ["VKU", "ĐH Bách khoa", "ĐH Kinh tế", "ĐH Duy Tân"],
        choice || s.school,
        choose,
      ),
      btn(
        "Đăng nhập",
        () => {
          set({ name: q.trim() || s.name, school: choice || s.school });
          go(75);
        },
        true,
      ),
    );
  if (id === 27525)
    return page(
      "Đổi mật khẩu",
      <Summary
        heading="Bảo vệ tài khoản của bạn"
        detail="Chọn mật khẩu có ít nhất 8 ký tự."
      />,
      line("Chỉ dùng dữ liệu thử. Không lưu mật khẩu."),
      s.authFlow !== 107 &&
        field("Mật khẩu hiện tại (mẫu)", extra, change, {
          secureTextEntry: true,
        }),
      field("Mật khẩu mẫu mới", q, query, { secureTextEntry: true }),
      field("Nhập lại mật khẩu mẫu", note, write, { secureTextEntry: true }),
      btn(
        "Xác nhận",
        () => {
          if (q.length < 8 || q !== note)
            return warn("Cần ít nhất 8 ký tự và hai giá trị trùng nhau.");
          set({ guest: true, authFlow: 0 });
          go(75);
        },
        true,
      ),
    );
  return null;
}
