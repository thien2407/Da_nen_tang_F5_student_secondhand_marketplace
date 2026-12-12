import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator } from "react-native";
import products from "./products.json";
import {
  blank,
  hasDraft,
  categories,
  toggle,
  applyQueue,
  type Item,
  type Ticket,
} from "./market";
export const samplePhotos = [
  "e7f8bb915f4c0ea5.png",
  "1717519917253aba.png",
  "b1bfbe887f27ee9d.png",
  "cf60539f9e1542f9.png",
  "20e5639ece4cc98f.png",
];
const demoItem = { ...products[1], photos: samplePhotos.slice(0, 4) };
export const seed: Item[] = [
  ...products.map((p) => (p.id === "P02" ? demoItem : p)),
  {
    ...demoItem,
    id: "P13",
    title: "Máy tính Casio FX-570VN Plus",
    description: "Máy tính còn hoạt động tốt, kèm nắp bảo vệ.",
    mine: true,
    seller: "Bạn",
    price: 250000,
  },
  {
    ...products[3],
    id: "P14",
    title: "Tin đăng mẫu P14",
    description: "Tin đăng cần đối chiếu thông tin với nội dung báo cáo R001.",
    seller: "Nguyễn Minh Anh",
  },
];
// Only direct links to contextual steps need an example when there is no current draft.
function enter(state: State, initial: number): State {
  const example = state.items.find((i) => i.mine && i.status === "ACTIVE");
  if (initial === 16117 && example) return { ...state, editing: example };
  if (
    [4913, 5502, 3717].includes(initial) &&
    !state.editing &&
    !hasDraft(state.draft)
  )
    return {
      ...state,
      draft: {
        ...demoItem,
        id: "",
        mine: true,
        status: "DRAFT",
        seller: "Bạn",
      },
    };
  return state;
}
export type Notice = {
  detail?: string;
  time?: string;
  group?: string;
  icon?: string;
  text: string;
  target: number;
  item: string;
  read: boolean;
};
export const notice = (text: string, target: number, item = ""): Notice => ({
  text,
  target,
  item,
  read: false,
});

export const sampleMembers = [
  "Nguyễn Minh Anh",
  "Trần Quốc Bảo",
  "Lê Hoàng Nam",
  "Phạm Thanh Hà",
  "Nguyễn Đức Minh",
  "Trần Gia Huy",
];
const members = [
  ...sampleMembers.slice(1),
  ...Array.from(
    { length: 128 },
    (_, i) =>
      ["Nguyễn", "Trần", "Lê", "Phạm", "Hồ", "Đặng", "Võ", "Đỗ"][i % 8] +
      " " +
      ["Gia", "Thanh", "Hải", "Bảo"][Math.floor(i / 8) % 4] +
      " " +
      ["An", "Hà", "Nam", "Tú"][Math.floor(i / 32)],
  )
    .filter((name) => !sampleMembers.includes(name))
    .slice(0, 119),
];
// Historical listings are searchable in moderation without flooding the buyer feed.
function historyItems(): Item[] {
  return Array.from({ length: 235 }, (_, i) => {
    const cell = i % products.length;
    return {
      ...products[cell],
      historyOnly: true,
      photoCell: cell,
      id: "P" + (15 + i),
      title: i < 17 ? "Tin đăng mẫu P" + (15 + i) : products[cell].title,
      seller: members[i % members.length],
      status: i < 163 ? "ACTIVE" : i < 217 ? "SOLD" : "HIDDEN",
    };
  });
}
function reports(): Ticket[] {
  return [
    "PENDING",
    "IN_REVIEW",
    "RESOLVED",
    "PENDING",
    "REJECTED",
    "PENDING",
    "IN_REVIEW",
    "IN_REVIEW",
    "PENDING",
    "PENDING",
    "REJECTED",
    ...Array(7).fill("RESOLVED"),
  ].map((status, i) => ({
    id: "R" + String(i + 1).padStart(3, "0"),
    item: "P" + (14 + i),
    reason: [
      "Thông tin sai lệch",
      "Nghi ngờ lừa đảo",
      "Nội dung không phù hợp",
      "Đăng tin trùng lặp",
      "Không đúng danh mục",
    ][i % 5],
    note: "",
    proof: "",
    status,
    resolution:
      status === "RESOLVED"
        ? "Đã cảnh báo người bán"
        : status === "REJECTED"
          ? "Chưa đủ bằng chứng"
          : "",
  }));
}
export function fresh() {
  return {
    items: [
      ...seed,
      ...[2, 5, 3].map((i) => ({
        ...products[i],
        mine: true,
        seller: "Bạn",
        id: "M" + i,
        photoCell: i,
        title: i === 3 ? "Balo vải đi học" : products[i].title,
      })),
      ...historyItems(),
      ...[3, 11, 8, 4].map((i, j) => ({
        ...products[i],
        seller: "Bạn",
        mine: true,
        id: "S" + (i + 1),
        status: j < 2 ? "SOLD" : "HIDDEN",
      })),
    ] as Item[],
    draft: blank(),
    drafts: [] as Item[],
    suspended: [] as string[],
    editing: null as Item | null,
    authFlow: 0,
    expires: 0,
    consumed: false,
    photo: 0,
    notification: 0,
    subject: "P13",
    bio: "",
    phone: "",
    email: "minhanh@example.org",
    restrictions: Object.fromEntries(
      members.slice(3, 11).map((name) => [name, Date.now() + 604800000]),
    ) as Record<string, number>,
    account: "Minh Anh",
    school: "VKU",
    name: "Nguyễn Minh Anh",
    dark: false,
    offline: false,
    guest: false,
    selected: "P03",
    seen: ["P01", "P02", "P03", "P04"] as string[],
    saved: ["P01", "P02", "P03", "P06", "P12", "P09"],
    queue: [] as { id: string; save: boolean }[],
    history: ["Giáo trình", "Máy tính Casio", "Balo sinh viên"] as string[],
    chats: {
      P03: ["Bạn ơi, laptop còn không ạ?", "Người bán · Laptop vẫn còn nha."],
      P06: ["Người bán · Bạn có thể xem tai nghe ở VKU."],
      P13: ["Trần Khánh Linh · Máy tính Casio còn không bạn?"],
      P01: ["Người bán · Mình giao ở thư viện nhé."],
      P08: ["Bạn còn bán xe đạp không?"],
      P12: ["Người bán · Bàn phím vẫn còn nhé."],
    } as Record<string, string[]>,
    hidden: [] as string[],
    notices: [
      {
        text: "Bạn có tin nhắn mới",
        detail: "Nguyễn Minh Anh: Bạn ơi, laptop vẫn còn nha.",
        time: "5 phút trước",
        group: "Hôm nay",
        read: false,
        target: 11567,
        item: "P03",
        icon: "e4154838f98fcdc8",
      },
      {
        text: "Sản phẩm yêu thích giảm giá",
        detail: "Tai nghe Bluetooth giảm từ 220.000đ còn 180.000đ.",
        time: "20 phút trước",
        group: "Hôm nay",
        read: false,
        target: 2172,
        item: "P06",
        icon: "33272561e5ccc973",
      },
      {
        text: "Tin đăng đang được kiểm tra",
        detail: "P14 · Xem nội dung báo cáo.",
        time: "1 giờ trước",
        group: "Hôm nay",
        read: false,
        target: 18852,
        item: "P14",
        icon: "ece3c0c1d1fdbfe2",
      },
      {
        text: "Có người liên hệ về sản phẩm",
        detail: "Trần Khánh Linh hỏi về máy tính Casio FX-570VN Plus.",
        time: "2 giờ trước",
        group: "Hôm nay",
        read: false,
        target: 11567,
        item: "P13",
        icon: "e4154838f98fcdc8",
      },
      {
        text: "Đã tiếp nhận báo cáo",
        detail: "R001 · Chờ xử lý tin P14.",
        time: "3 giờ trước",
        group: "Hôm nay",
        read: true,
        target: 18852,
        item: "P14",
        icon: "ece3c0c1d1fdbfe2",
      },
      {
        text: "Sản phẩm yêu thích còn bán",
        detail: "Bàn phím cơ vẫn còn hàng.",
        time: "Hôm qua",
        group: "Hôm qua",
        read: true,
        target: 2172,
        item: "P12",
        icon: "33272561e5ccc973",
      },
      {
        text: "Tài khoản bị hạn chế",
        detail: "Xem lý do và thời hạn áp dụng.",
        time: "Hôm qua",
        group: "Hôm qua",
        read: true,
        target: 18852,
        item: "",
        icon: "799c82da9236ffd1",
      },
      {
        text: "Đã khôi phục quyền",
        detail: "Bạn có thể đăng bán và nhắn tin.",
        time: "Hôm qua",
        group: "Hôm qua",
        read: true,
        target: 18852,
        item: "",
        icon: "972dca3c6f59d0a8",
      },
      {
        text: "Thông báo bảo trì hệ thống",
        detail: "Ứng dụng có thể gián đoạn ngắn trong đợt bảo trì định kỳ.",
        time: "3 ngày trước",
        group: "Trước đó",
        read: true,
        target: 18852,
        item: "",
        icon: "972dca3c6f59d0a8",
      },
      {
        text: "Chào mừng đến Chợ Sinh Viên",
        detail:
          "Khám phá, lưu và trao đổi đồ dùng học tập với sinh viên quanh bạn.",
        time: "5 ngày trước",
        group: "Trước đó",
        read: true,
        target: 1683,
        item: "",
        icon: "972dca3c6f59d0a8",
      },
    ] as Notice[],
    push: false,
    deletedAt: 0,
    until: 0,
    categories,
    disabled: [] as string[],
    log: ["12/12/2026 · Admin mẫu · Tiếp nhận R001 · P14"],
    tickets: reports(),
    ticket: "R001",
    filter: 0,
    restrictedName: "Nguyễn Minh Anh",
    restrictedOnly: false,
  };
}
export type State = ReturnType<typeof fresh>;
type Patch = Partial<State>;
type Store = {
  s: State;
  set: (patch: Patch) => void;
  open: (id: string) => void;
  save: (id: string) => void;
  sync: () => void;
  switchAccount: (name: string) => void;
  storageError: boolean;
};
const StoreContext = createContext<Store | null>(null);
export const useMarket = () => useContext(StoreContext)!;
const key = "csv:review:v3";
export function MarketProvider({
  children,
  preview,
  initial,
}: {
  children: React.ReactNode;
  preview: boolean;
  initial: number;
}) {
  const [ready, readySet] = useState(preview);
  const [storageError, fail] = useState(false);
  const [s, replace] = useState(() => enter(fresh(), initial));
  const initialized = React.useRef(false);
  const accounts = React.useRef<Record<string, State>>({});
  useEffect(() => {
    if (preview) return;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw);
          accounts.current = saved.accounts;
          replace(
            enter(
              {
                ...fresh(),
                ...saved.accounts[saved.current],
                guest: false,
                offline: false,
                saved: applyQueue(
                  saved.accounts[saved.current].saved,
                  saved.accounts[saved.current].queue,
                ),
                queue: [],
                selected: "P03",
                filter: 0,
              },
              initial,
            ),
          );
        }
      })
      .catch(() => fail(true))
      .finally(() => readySet(true));
  }, [preview, initial]);
  useEffect(() => {
    if (!ready || preview) return;
    accounts.current[s.account] = s;
    if (!initialized.current) {
      initialized.current = true;
      return;
    }
    AsyncStorage.setItem(
      key,
      JSON.stringify({ accounts: accounts.current, current: s.account }),
    ).catch(() => fail(true));
  }, [s, ready, preview]);
  if (!ready) return <ActivityIndicator />;
  function set(patch: Patch) {
    replace((old) => ({ ...old, ...patch }));
  }
  function open(id: string) {
    set({
      selected: id,
      seen: s.guest
        ? s.seen
        : [id, ...s.seen.filter((k) => k !== id)].slice(0, 40),
    });
  }
  function save(id: string) {
    const saved = toggle(s.saved, id);
    set({
      saved,
      queue: s.offline
        ? [...s.queue, { id, save: saved.includes(id) }]
        : s.queue,
    });
  }
  function sync() {
    set({ offline: false, saved: applyQueue(s.saved, s.queue), queue: [] });
  }
  function switchAccount(account: string) {
    accounts.current[s.account] = s;
    replace({
      ...(accounts.current[account] ?? {
        ...fresh(),
        account,
        seen: [],
        history: [],
        saved: [],
        name: account,
        chats: {},
        notices: [],
      }),
      guest: false,
    });
  }
  return (
    <StoreContext.Provider
      value={{ s, set, open, save, sync, switchAccount, storageError }}
    >
      {children}
    </StoreContext.Provider>
  );
}
