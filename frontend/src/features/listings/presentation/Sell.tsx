import { useState, useRef } from "react";
import { Text, View, Image } from "react-native";
import { useStore } from "zustand";
import { useQuery } from "@tanstack/react-query";
import { Action, Field, Panel, useAction } from "../../../shared/ui/Controls";
import { useAppState } from "../../../app/providers/AppProviders";
import { usePalette } from "../../../shared/theme/usePalette";

type Form = {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  area: string;
  condition: string;
  photoIds: string[];
  coverId: string;
};
type Row = Omit<Form, "price"> & {
  id: string;
  version: number;
  status: string;
  priceVnd: number;
};
const empty: Form = {
  title: "",
  description: "",
  price: "",
  categoryId: "",
  condition: "GOOD",
  area: "",
  photoIds: [],
  coverId: "",
};
export function Sell() {
  const { session } = useAppState();
  const owner = useStore(session, (s) => s.accountId);
  return owner ? (
    <Editor key={owner} />
  ) : (
    <Panel>
      <Text>Vui lòng đăng nhập để đăng tin.</Text>
    </Panel>
  );
}
function Editor() {
  const { api, catalog } = useAppState(),
    c = usePalette();
  const { busy, run, notice } = useAction();
  const [form, set] = useState(empty);
  const [preview, show] = useState(false);
  const [editing, edit] = useState<Row | null>(null);
  const change = (patch: Partial<Form>) => {
    set((old) => ({ ...old, ...patch }));
    show(false);
  };
  const action = (label: string, fn: () => Promise<string | void>) => (
    <Action label={label} disabled={busy} onPress={() => run(fn)} />
  );
  const text = (s: string) => (
    <Text style={{ color: c.ink, fontSize: 16 }}>{s}</Text>
  );
  // setup
  return (
    <Panel>
      {text(editing ? "Chỉnh sửa tin" : "Đăng tin")}
      {busy && text("Đang xử lý…")}
      {!!notice && text(notice)}
      <Field
        label="Tên sản phẩm"
        value={form.title}
        onChange={(title) => change({ title })}
      />
      <Field
        label="Giá (VNĐ)"
        value={form.price}
        onChange={(price) => change({ price })}
      />
      <Field
        label="Mô tả"
        value={form.description}
        onChange={(description) => change({ description })}
      />
      {/* controls */}
      {/* photos */}
      {/* preview */}
      {/* mine */}
    </Panel>
  );
}
