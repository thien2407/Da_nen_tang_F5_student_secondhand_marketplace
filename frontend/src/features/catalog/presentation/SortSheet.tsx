import { useState } from "react";
import { Sheet, Radios } from "./Sheet";
import { Action } from "./BrowseUI";
const orders = [
  { id: "newest", name: "Mới nhất" },
  { id: "price_asc", name: "Giá thấp đến cao" },
  { id: "price_desc", name: "Giá cao đến thấp" },
];
export function SortSheet({
  initial,
  apply,
  close,
}: {
  initial: string;
  apply: (id: string) => void;
  close: () => void;
}) {
  const [order, choose] = useState(initial);
  return (
    <Sheet
      title="Sắp xếp theo"
      close={close}
      footer={<Action label="Áp dụng" press={() => apply(order)} />}
    >
      <Radios label="Thứ tự" items={orders} value={order} choose={choose} />
    </Sheet>
  );
}
