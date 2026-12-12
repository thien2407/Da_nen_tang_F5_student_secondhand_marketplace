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
export function fresh() {
  return {
    items: [
      ...seed,
      ...[3, 11, 8, 4].map((i, j) => ({
        ...products[i],
        seller: "Bạn",
        mine: true,
        id: "S" + (i + 1),
        status: j < 2 ? "SOLD" : "HIDDEN",
      })),
    ],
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
    restrictions: {} as Record<string, number>,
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
      P08: ["Bạn còn bán xe đạp không?"],
      P12: ["Người bán · Bàn phím vẫn còn nhé."],
    } as Record<string, string[]>,
    hidden: [] as string[],
    notices: [
      notice("Tin nhắn từ Nguyễn Minh Anh", 11567, "P03"),
      notice("Báo cáo R001 đang chờ xử lý", 18852, "P14"),
      notice("Tin đã đăng thành công", 13720),
      notice("Cập nhật chính sách cộng đồng", 28229),
    ],
    push: false,
    deletedAt: 0,
    until: 0,
    categories,
    disabled: [] as string[],
    log: ["12/12/2026 · Admin mẫu · Tiếp nhận R001 · P14"],
    tickets: [
      {
        id: "R001",
        item: "P14",
        reason: "R03 · Thông tin sai sự thật",
        note: "",
        proof: "",
        status: "PENDING",
        resolution: "",
      },
    ] as Ticket[],
    ticket: "R001",
    filter: 0,
    restrictedName: "Nguyễn Minh Anh",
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
