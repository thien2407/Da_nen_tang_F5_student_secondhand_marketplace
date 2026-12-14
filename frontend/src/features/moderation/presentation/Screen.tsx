import {
  View,
  Pressable,
  Text,
  Image,
  Platform,
  Linking,
  ActivityIndicator,
} from "react-native";
import { Banner, Pill, Ask } from "../../../shared/ui/Flow";

import { usePalette } from "../../../shared/theme/usePalette";
import {
  usePreventRemove,
  useNavigation,
  type NavigationAction,
} from "@react-navigation/native";
import { Sheet, Radios } from "../../catalog/presentation/Sheet";
import { CardSection } from "../../catalog/presentation/DetailFrame";
import { appConfig } from "../../../core/config/environment";
import { useState, useMemo, useEffect, useRef } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useStore } from "zustand";
import { useAppState } from "../../../app/providers/AppProviders";
import { Action, Field, Panel } from "../../../shared/ui/Controls";
import { preparePhoto } from "../../../core/api/photo";
import { moderationApi, refresh, type Api } from "../data/api";
import {
  restrictionField,
  permitted,
  pages,
  validRoute,
  reasons,
  draft,
  until,
  localMinute,
  timeRange,
  type Category,
  type Report,
  type UserDetail,
  type Detail,
  type Case,
  type Destination,
  type Filters,
  type Reason,
} from "../domain/useCases";
import {
  Box,
  Choices,
  Line,
  List,
  Search,
  Failure,
  date,
  labels,
  friendly,
} from "./Controls";
type Go = (params: Destination) => void;
type Props = { api: Api; go: Go };
type Upload = (uri: string) => Promise<string>;
type ScreenProps = {
  notices?: () => void;
  market?: () => void;
  back?: () => void;
  params: Destination;
  go: Go;
  login: () => void;
  upload: Upload;
};
function useIdentity() {
  const { session, api } = useAppState();
  const owner = useStore(session, (s) => s.accountId);
  const service = useMemo(() => moderationApi(api), [api]);
  const me = useQuery({
    queryKey: ["moderation", "identity", owner],
    queryFn: service.me,
    enabled: !!owner,
    gcTime: 0,
    refetchInterval: 60000,
    retry: false,
  });
  return { owner, me, service };
}
function useExpiryRefresh(
  end: string | null | undefined,
  refetch: () => Promise<unknown>,
) {
  useEffect(() => {
    if (!end) return;
    const deadline = Date.parse(end);
    if (!Number.isFinite(deadline)) return;
    let stopped = false,
      trying = false,
      index = 0;
    const retries = [1000, 2000, 5000];
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      const remaining = deadline - Date.now() + 150;
      timer = setTimeout(
        () => {
          if (Date.now() < deadline) schedule();
          else void refresh();
        },
        Math.max(100, Math.min(2147483000, remaining)),
      );
    }
    async function refresh() {
      if (stopped || trying) return;
      trying = true;
      clearTimeout(timer);
      try {
        await refetch();
      } finally {
        trying = false;
        if (!stopped) {
          if (Date.now() < deadline) schedule();
          else if (index < retries.length)
            timer = setTimeout(() => void refresh(), retries[index++]);
        }
      }
    }
    schedule();
    const wake = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const web = Platform.OS === "web" && typeof window !== "undefined";
    if (web) {
      window.addEventListener("focus", wake);
      window.addEventListener("online", wake);
      document.addEventListener("visibilitychange", wake);
    }
    return () => {
      stopped = true;
      clearTimeout(timer);
      if (web) {
        window.removeEventListener("focus", wake);
        window.removeEventListener("online", wake);
        document.removeEventListener("visibilitychange", wake);
      }
    };
  }, [end, refetch]);
}
export function ModerationEntry({ go }: { go: Go }) {
  const { me, owner } = useIdentity();
  useExpiryRefresh(me.data?.restriction?.endsAt, me.refetch);
  if (!owner || me.isError || me.data?.id !== owner) return null;
  const r = me.data.restriction;
  if (me.data.role === "ADMIN")
    return <Action label="Quản trị" onPress={() => go({ page: "K01" })} />;
  if (r)
    return (
      <Box>
        <Line>Hạn chế đăng bán và gửi tin đến {date(r.endsAt)}</Line>
        <Line>{r.reason}</Line>
      </Box>
    );
  return null;
}
export function ModerationScreen({
  notices,
  market,
  back,
  params,
  go,
  login,
  upload,
}: ScreenProps) {
  const [menu, open] = useState(false);
  const { me, owner, service } = useIdentity();
  if (!validRoute(params))
    return (
      <Panel>
        <Line>Đường dẫn không hợp lệ.</Line>
      </Panel>
    );
  if (!owner || (me.error as { status?: number })?.status === 401)
    return (
      <Panel>
        <Line>Vui lòng đăng nhập để tiếp tục.</Line>
        <Action label="Đăng nhập" onPress={login} />
      </Panel>
    );
  if (me.error)
    return (
      <Panel>
        <Failure error={me.error} retry={me.refetch} />
      </Panel>
    );
  if (!me.data)
    return (
      <Panel>
        <Line>Đang xác minh quyền…</Line>
      </Panel>
    );
  if (owner !== me.data.id || !permitted(params.page, me.data.role))
    return (
      <Panel>
        <Banner
          warn
          title="Bạn không có quyền quản trị."
          hint="Chỉ tài khoản quản trị mới được truy cập khu vực này."
        />
        {back && <Pill label="Quay lại" run={back} />}
      </Panel>
    );
  return (
    <Panel>
      {params.page.startsWith("K") && market && (
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill label="Tài khoản quản trị" run={() => open(true)} />
          {notices && <Pill label="Thông báo" run={notices} />}
          {menu && (
            <Ask title="Tài khoản quản trị" close={() => open(false)}>
              <Pill
                label="Tài khoản và đăng xuất"
                run={() => {
                  open(false);
                  login();
                }}
              />
              <Pill
                label="Về chợ"
                run={() => {
                  open(false);
                  market();
                }}
              />
            </Ask>
          )}
        </View>
      )}
      {params.page !== "C05" && <Line title>{pages[params.page]}</Line>}
      <Content
        back={back}
        key={owner + params.page + params.id}
        api={service}
        go={go}
        params={params}
        upload={upload}
      />
    </Panel>
  );
}
function Content({
  back,
  api,
  go,
  params,
  upload,
}: Props & { back?: () => void; params: Destination; upload: Upload }) {
  const { page, id = "", filters = {} } = params;
  const props = { api, go };
  switch (page) {
    case "C05":
      return <Submit back={back} {...props} id={id} upload={upload} />;
    case "H03":
      return <Result api={api} id={id} />;
    case "K01":
      return <Overview {...props} />;
    case "K02":
      return <Users {...props} initial={filters} />;
    case "K03":
      return <UserPage {...props} id={id} />;
    case "K04":
      return <Listings {...props} initial={filters} />;
    case "K05":
      return <ListingPage {...props} id={id} />;
    case "K06":
      return <Reports {...props} initial={filters} />;
    case "K07":
      return <Review {...props} id={id} />;
    case "K08":
      return <Categories api={api} />;
    case "K11":
      return <Logs {...props} id={id} initial={filters} />;
  }
}
function useChange() {
  const client = useQueryClient();
  const [message, set] = useState(""),
    [busy, wait] = useState(false);
  const lock = useRef(false);
  async function run(
    fn: () => Promise<unknown>,
    success: string,
    onSuccess?: () => void,
  ) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    set("");
    try {
      await fn();
      await refresh(client);
      set(success);
      onSuccess?.();
    } catch (err) {
      if ((err as { status?: number }).status === 409) {
        set(
          friendly(err) +
            " Đã tải lại dữ liệu. Hãy kiểm tra trước khi tiếp tục.",
        );
        await refresh(client);
      } else set(friendly(err));
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return { run, busy, notice: message ? <Line>{message}</Line> : null };
}
function DraftGuard({ busy, dirty }: { busy: boolean; dirty: boolean }) {
  const navigation = useNavigation(),
    [pending, setPending] = useState<NavigationAction>();
  usePreventRemove(busy || dirty, ({ data }) => {
    if (!busy) setPending(data.action);
  });
  return pending ? (
    <Sheet
      center
      title="Bỏ báo cáo đang soạn?"
      close={() => setPending(undefined)}
    >
      <Line>Ảnh và nội dung chưa gửi sẽ bị mất.</Line>
      <Action label="Tiếp tục soạn" onPress={() => setPending(undefined)} />
      <Action
        label="Bỏ bản nháp"
        onPress={() => navigation.dispatch(pending)}
      />
    </Sheet>
  ) : null;
}
function Submit({
  back,
  api,
  go,
  id,
  upload,
}: Props & { back?: () => void; id: string; upload: Upload }) {
  const { session } = useAppState();
  const account = useStore(session, (s) => s.accountId);
  const [reason, choose] = useState<Reason>(),
    [description, describe] = useState("");
  const count = Array.from(description).length;
  const listing = useQuery({
    queryKey: ["moderation", "subject", id],
    queryFn: () => api.subject(id),
    gcTime: 0,
  });

  const { run, busy, notice } = useChange();
  const [photo, setPhoto] = useState<{ uri: string; id?: string }>();
  const [source, selectSource] = useState<"pick" | "camera" | "library">();
  const pick = (camera: boolean) =>
    run(async () => {
      let uri;
      try {
        uri = await preparePhoto(camera);
      } catch (e) {
        if (camera && (e as Error).message.includes("quyền camera"))
          selectSource("camera");
        throw e;
      }
      if (uri) setPhoto({ uri });
    }, "");
  const [receipt, sent] = useState<Report>();
  const [sending, setSending] = useState(false);
  const [dismissed, dismiss] = useState(false);
  if (receipt)
    return dismissed ? (
      <Line>Mã báo cáo · {receipt.id}</Line>
    ) : (
      <Sheet
        center
        title="Đã gửi báo cáo"
        close={() => (back ? back() : dismiss(true))}
      >
        <Line>Mã báo cáo · {receipt.id}</Line>
        <Line>
          Bạn có thể theo dõi kết quả xử lý trong mục báo cáo của mình.
        </Line>
        <Action
          label="Xem kết quả"
          onPress={() => {
            dismiss(true);
            go({ page: "H03", id: receipt.id });
          }}
        />
        <Action
          label="Hoàn tất"
          onPress={() => (back ? back() : dismiss(true))}
        />
      </Sheet>
    );
  if (listing.error)
    return <Failure error={listing.error} retry={listing.refetch} />;

  if (account && listing.data?.seller?.id === account)
    return <Line>Bạn không thể báo cáo tin của mình.</Line>;
  const send = () =>
    run(async () => {
      if (!reason || count > 500 || !listing.data || receipt) return;
      setSending(true);
      try {
        let evidenceId = photo?.id;
        if (photo && !evidenceId) {
          evidenceId = await upload(photo.uri);
          setPhoto({ ...photo, id: evidenceId });
        }
        const result = await api
          .submit(draft(id, reason, description, evidenceId))
          .catch((e) => {
            if (e?.status === 409)
              throw Error(
                "Báo cáo bị trùng hoặc tin đã thay đổi. Vui lòng kiểm tra trước khi gửi lại.",
              );
            throw e;
          });
        sent(result);
      } finally {
        setSending(false);
      }
    }, "Đã gửi báo cáo.");
  return (
    <>
      {back && (
        <DraftGuard busy={sending} dirty={!!(reason || description || photo)} />
      )}
      <CardSection title="Sản phẩm bị báo cáo">
        {listing.data?.coverId && (
          <Image
            source={{
              uri:
                appConfig.apiOrigin +
                "/api/v1/media/images/" +
                encodeURIComponent(listing.data.coverId),
            }}
            style={{ width: 72, height: 72, borderRadius: 12 }}
          />
        )}
        <Line title>{listing.data?.title || "Đang tải tin…"}</Line>
        {listing.data?.seller && <Line>{listing.data.seller.publicName}</Line>}
      </CardSection>
      <Line>Chọn một lý do. Chủ tin sẽ không thấy danh tính của bạn.</Line>
      <Radios
        label="Lý do báo cáo"
        value={reason ?? null}
        items={Object.entries(reasons).map(([id, name]) => ({ id, name }))}
        choose={(v) => {
          if (!busy) choose(v as Reason);
        }}
      />
      <Field
        label={"Mô tả (không bắt buộc) · " + count + "/500"}
        value={description}
        onChange={describe}
        editable={!busy}
      />
      {count > 500 && <Line>Mô tả tối đa 500 ký tự.</Line>}
      <Line>Một ảnh minh chứng tùy chọn · JPEG, PNG hoặc WebP đến 5 MB</Line>
      {photo ? (
        <>
          <Image
            source={{ uri: photo.uri }}
            accessibilityLabel="Ảnh đã chọn"
            resizeMode="contain"
            style={{ width: "100%", height: 210, borderRadius: 16 }}
          />
          <Action
            label="Đổi ảnh"
            disabled={busy}
            onPress={() => selectSource("pick")}
          />
          <Action
            label="Bỏ ảnh"
            disabled={busy}
            onPress={() => setPhoto(undefined)}
          />
        </>
      ) : (
        <>
          <Action
            label="Chọn ảnh"
            disabled={busy}
            onPress={() => selectSource("pick")}
          />
        </>
      )}
      {sending && (
        <Sheet center title="Đang gửi báo cáo" close={() => {}}>
          <ActivityIndicator />
          <Line>Vui lòng chờ xác nhận.</Line>
        </Sheet>
      )}
      {source === "library" && (
        <Sheet title="Chọn từ thư viện" close={() => selectSource(undefined)}>
          <Line>
            Chọn một ảnh bạn cho phép sử dụng. Nếu quyền bị giới hạn, chỉ các
            ảnh được phép mới hiện. Hủy để giữ lựa chọn cũ.
          </Line>
          <Action
            label="Mở thư viện"
            onPress={() => {
              selectSource(undefined);
              void pick(false);
            }}
          />
        </Sheet>
      )}
      {source === "camera" && (
        <Sheet title="Quyền máy ảnh" close={() => selectSource(undefined)}>
          <Line>
            Chỉ dùng camera để chụp minh chứng. Nếu đã từ chối, bạn có thể cấp
            lại quyền trong cài đặt.
          </Line>
          <Action
            label="Mở máy ảnh"
            onPress={() => {
              selectSource(undefined);
              void pick(true);
            }}
          />
          <Action
            label="Cài đặt thiết bị"
            onPress={() =>
              void Linking.openSettings().catch(() => selectSource("pick"))
            }
          />
        </Sheet>
      )}
      {source === "pick" && (
        <Sheet title="Thêm minh chứng" close={() => selectSource(undefined)}>
          <Action
            label={Platform.OS === "web" ? "Chọn tệp" : "Thư viện ảnh"}
            onPress={() => {
              if (Platform.OS !== "web") return selectSource("library");
              selectSource(undefined);
              void pick(false);
            }}
          />
          {Platform.OS !== "web" && (
            <Action
              label="Chụp ảnh"
              onPress={() => {
                selectSource("camera");
              }}
            />
          )}
        </Sheet>
      )}
      {notice}
      <Action
        label={busy ? "Đang xử lý…" : "Gửi báo cáo"}
        disabled={busy || !reason || count > 500 || !listing.data}
        onPress={send}
      />
    </>
  );
}
function Result({ api, id }: { api: Api; id: string }) {
  const q = useQuery({
    queryKey: ["moderation", "outcome", id],
    queryFn: () => api.outcome(id),
    gcTime: 0,
  });
  if (q.error) return <Failure error={q.error} retry={q.refetch} />;
  if (!q.data) return <Line>Đang tải…</Line>;
  return (
    <Box>
      <Line title>{labels[q.data.status]}</Line>
      <Line>
        {reasons[q.data.reason]} · {date(q.data.createdAt)}
      </Line>
      <Line>{q.data.decisionReason || "Chưa có quyết định."}</Line>
      <Action label="Cập nhật" onPress={() => void q.refetch()} />
    </Box>
  );
}
function Metric({ label, onPress }: { label: string; onPress: () => void }) {
  const c = usePalette();
  const [name, n] = label.split(" · ");
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexGrow: 1,
        flexBasis: "46%",
        borderRadius: 18,
        padding: 16,
        gap: 8,
        backgroundColor: c.card,
        borderWidth: 1,
        borderColor: c.line,
      }}
    >
      <Text style={{ color: c.muted, fontWeight: "600" }}>{name}</Text>
      <Text style={{ fontSize: 26, fontWeight: "800", color: c.primary }}>
        {n}
      </Text>
    </Pressable>
  );
}
function Overview({ api, go }: Props) {
  const [days, setDays] = useState("0");
  const [filters, setFilters] = useState<Filters>({});
  const q = useQuery({
    queryKey: ["moderation", "stats", filters],
    queryFn: () => api.stats(filters),
    gcTime: 0,
  });
  const d = q.data;
  return (
    <>
      <Banner
        title="Tổng quan hệ thống"
        hint="Chọn chỉ số để xem danh sách theo kỳ."
      />
      <Period
        value={days}
        choose={(v) => {
          setDays(v);
          setFilters(timeRange(Number(v)));
        }}
      />
      {q.error ? (
        <Failure error={q.error} retry={q.refetch} />
      ) : !d ? (
        <Line>Đang tải…</Line>
      ) : (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            <Metric
              label={"Tài khoản · " + d.users}
              onPress={() => go({ page: "K02", filters })}
            />
            <Metric
              label={"Đang hạn chế · " + d.restricted}
              onPress={() =>
                go({ page: "K02", filters: { ...filters, restricted: "true" } })
              }
            />
            <Metric
              label={"Tin đăng · " + d.listings}
              onPress={() => go({ page: "K04", filters })}
            />
            <Metric
              label={"Báo cáo · " + d.reports}
              onPress={() => go({ page: "K06", filters })}
            />
          </View>
          <Action
            label={"Chờ xử lý · " + d.pending}
            onPress={() =>
              go({ page: "K06", filters: { ...filters, status: "PENDING" } })
            }
          />
          <Action label="Danh mục" onPress={() => go({ page: "K08" })} />
          <Action
            label="Nhật ký quản trị"
            onPress={() => go({ page: "K11" })}
          />
          <Action
            label="Tải lại"
            onPress={() =>
              days === "0"
                ? void q.refetch()
                : setFilters(timeRange(Number(days)))
            }
          />
        </>
      )}
    </>
  );
}
function Period({
  value,
  choose,
}: {
  value: string;
  choose: (s: string) => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Line title>Khoảng thời gian</Line>
      <Choices
        value={value}
        select={choose}
        options={{
          "0": "Tất cả",
          "1": "24 giờ",
          "7": "7 ngày",
          "30": "30 ngày",
        }}
      />
    </View>
  );
}
function Scope({ filters, reset }: { filters: Filters; reset: () => void }) {
  return filters.from ||
    filters.sellerId ||
    filters.targetId ||
    filters.listingId ? (
    <>
      <Line>
        {filters.from
          ? "Từ " + date(filters.from)
          : "Đang lọc theo đối tượng đã chọn"}
      </Line>
      <Action label="Bỏ bộ lọc" onPress={reset} />
    </>
  ) : null;
}
function Users({ api, go, initial }: Props & { initial: Filters }) {
  const [f, set] = useState(initial);
  return (
    <>
      {(f.q || f.status || f.restricted) && (
        <Pill label="Xóa bộ lọc tài khoản" run={() => set({})} />
      )}
      <UserFilters key={f.q ?? ""} f={f} set={set} />
      <Action label="Báo cáo" onPress={() => go({ page: "K06" })} />
      <List
        key={JSON.stringify(f)}
        name="users"
        filters={f}
        load={api.users}
        render={(u) => (
          <>
            <Banner
              title={u.publicName}
              hint={labels[u.status]}
              warn={u.status !== "ACTIVE" || !!u.restriction}
            />
            <Line>
              {labels[u.status]}
              {u.restriction ? " · Đang hạn chế" : ""} · {date(u.createdAt)}
            </Line>
            <Action
              label="Chi tiết và quyền"
              onPress={() => go({ page: "K03", id: u.id })}
            />
          </>
        )}
      />
    </>
  );
}
function UserFilters({ f, set }: { f: Filters; set: (q: Filters) => void }) {
  return (
    <>
      <Scope filters={f} reset={() => set({})} />
      <Search
        label="Tên, email hoặc mã tài khoản"
        current={f.q}
        apply={(q) => set({ ...f, q: q || undefined })}
      />
      <Choices
        options={{
          "": "Tất cả",
          ACTIVE: "Hoạt động",
          DISABLED: "Vô hiệu hóa",
          PENDING_DELETE: "Chờ xóa",
          DELETED: "Đã xóa",
          restricted: "Đang hạn chế",
        }}
        value={f.restricted ? "restricted" : f.status || ""}
        select={(v) =>
          set({
            ...f,
            status: v === "restricted" ? undefined : v || undefined,
            restricted: v === "restricted" ? "true" : undefined,
          })
        }
      />
    </>
  );
}
function UserPage({ api, id, go }: Props & { id: string }) {
  const q = useQuery({
    queryKey: ["moderation", "account", id],
    queryFn: () => api.user(id),
    gcTime: 0,
  });
  const u = q.data;
  useExpiryRefresh(u?.restriction?.endsAt, q.refetch);
  if (q.error) return <Failure error={q.error} retry={q.refetch} />;
  if (!u) return <Line>Đang tải…</Line>;
  return (
    <>
      <Box>
        <Banner
          title={u.publicName}
          hint={u.restriction ? "Quyền đang bị hạn chế" : labels[u.status]}
          warn={!!u.restriction}
        />
        <Line>{u.id}</Line>
        <Line>
          {u.role} · {labels[u.status]} · {date(u.createdAt)}
        </Line>
      </Box>
      <Action
        label={"Tin của tài khoản · " + u.listings}
        onPress={() => go({ page: "K04", filters: { sellerId: id } })}
      />
      <Action
        label={"Báo cáo về tin · " + u.reports}
        onPress={() => go({ page: "K06", filters: { sellerId: id } })}
      />
      {u.role === "USER" && ["ACTIVE", "DISABLED"].includes(u.status) && (
        <Rights api={api} u={u} />
      )}
      <Action
        label="Lịch sử quản trị"
        onPress={() => go({ page: "K11", filters: { targetId: id } })}
      />
    </>
  );
}
function Rights({ api, u }: { api: Api; u: UserDetail }) {
  const [reason, setReason] = useState(""),
    [severity, setSeverity] = useState(""),
    [violationType, setType] = useState(""),
    [end, setEnd] = useState("");
  const { run, busy, notice } = useChange();
  const [, tick] = useState(0);
  const r = u.restriction,
    endsAt = until(end),
    active = u.status === "ACTIVE";
  const [confirmation, setConfirmation] = useState<{
    mode: "status" | "rights";
    snapshot: string;
  } | null>(null);
  useEffect(() => {
    if (!endsAt) return;
    const delay = Date.parse(endsAt) - Date.now();
    if (delay > 2147483000) return;
    const timer = setTimeout(() => tick((n) => n + 1), Math.max(1, delay + 1));
    return () => clearTimeout(timer);
  }, [endsAt]);
  const snapshot = u.status + ":" + (r?.id ?? "");
  const confirm =
    confirmation?.snapshot === snapshot ? confirmation.mode : null;
  const ask = (mode: "status" | "rights" | null) =>
    setConfirmation(mode ? { mode, snapshot } : null);
  const why = restrictionField(reason, 500),
    kind = restrictionField(violationType, 100),
    level = restrictionField(severity, 50);
  const invalid = busy || why.invalid;
  const invalidRestriction =
    invalid || kind.invalid || level.invalid || !endsAt;
  const clear = () => {
    setReason("");
    setEnd("");
    setSeverity("");
    setType("");
    ask(null);
  };
  if (confirm === "rights" && active)
    return (
      <Box>
        {r && (
          <Banner
            title="Gỡ hạn chế hiện tại"
            hint={r.id + " · đến " + date(r.endsAt)}
          />
        )}
        <Line title>{r ? "Xác nhận khôi phục sớm" : "Xác nhận hạn chế"}</Line>
        <Line>
          {u.publicName} · {u.id}
        </Line>
        {!r && (
          <Line>
            {violationType} · {severity} · đến{" "}
            {endsAt ? date(endsAt) : "Hạn đã qua"}
          </Line>
        )}
        <Line>{reason}</Line>
        <Action
          label="Xác nhận"
          disabled={r ? invalid : invalidRestriction}
          onPress={() =>
            void run(
              () =>
                r
                  ? api.restore(u.id, r.id, reason)
                  : api.restrict(u.id, {
                      reason,
                      violationType,
                      severity,
                      endsAt: endsAt!,
                    }),
              r ? "Đã khôi phục quyền." : "Đã hạn chế quyền.",
              clear,
            )
          }
        />
        <Action label="Quay lại" disabled={busy} onPress={() => ask(null)} />
        {notice}
      </Box>
    );
  return (
    <Box>
      <Banner
        title="Quyền tài khoản"
        hint={u.publicName + " · " + labels[u.status]}
      />
      {r && (
        <>
          <Line>
            {r.violationType} · {r.severity} · đến {date(r.endsAt)}
          </Line>
          <Line>{r.reason}</Line>
        </>
      )}
      <Field label="Lý do quyết định" value={reason} onChange={setReason} />
      <Line>{why.hint}</Line>
      {active && !r && (
        <>
          <Banner
            warn
            title="Phạm vi hạn chế"
            hint="Tạm dừng đăng bán và gửi tin đến thời điểm đã chọn."
          />
          <Field
            label="Loại vi phạm"
            value={violationType}
            onChange={setType}
          />
          <Line>{kind.hint}</Line>
          <Field label="Mức độ" value={severity} onChange={setSeverity} />
          <Line>{level.hint}</Line>
          <Field
            label="Hết hạn theo giờ địa phương (YYYY-MM-DD HH:mm)"
            value={end}
            onChange={setEnd}
          />
          {!violationType.trim() && <Line>Hãy nhập loại vi phạm.</Line>}
          {!severity.trim() && <Line>Hãy nhập mức độ.</Line>}
          {!reason.trim() && <Line>Cần có lý do trước khi xác nhận.</Line>}
          <Line>
            Chỉ nhập ngày sẽ kết thúc lúc 23:59 ngày đó. Có thể thêm giờ, ví dụ
            14:30.
          </Line>
          <Pill
            label="Chọn hạn ngắn (khoảng 2 phút)"
            run={() => setEnd(localMinute(new Date(Date.now() + 120000)))}
          />
          <Line>
            {endsAt
              ? "Hết hạn lúc " + date(endsAt)
              : "Chọn ngày hợp lệ và thời điểm trong tương lai."}
          </Line>
          <Action
            label="Hạn chế đăng bán và gửi tin"
            disabled={invalidRestriction}
            onPress={() => ask("rights")}
          />
        </>
      )}
      {active && r && (
        <Action
          label="Khôi phục quyền sớm"
          disabled={invalid}
          onPress={() => ask("rights")}
        />
      )}
      <Line title>
        {active ? "Vô hiệu hóa tài khoản" : "Kích hoạt lại tài khoản"}
      </Line>
      <Line>
        {active
          ? "Thu hồi mọi phiên và ẩn tin công khai."
          : "Giữ nguyên các hạn chế còn hiệu lực."}
      </Line>
      {confirm === "status" ? (
        <>
          <Banner warn title={u.publicName} hint={u.id + " · " + reason} />
          <Action
            label={active ? "Xác nhận vô hiệu hóa" : "Xác nhận kích hoạt lại"}
            disabled={invalid}
            onPress={() =>
              void run(
                () => api.status(u.id, active ? "DISABLED" : "ACTIVE", reason),
                "Đã cập nhật tài khoản.",
                clear,
              )
            }
          />
          <Action label="Hủy" disabled={busy} onPress={() => ask(null)} />
        </>
      ) : (
        <Action
          label={active ? "Vô hiệu hóa" : "Kích hoạt lại"}
          disabled={invalid}
          onPress={() => ask("status")}
        />
      )}
      {notice}
    </Box>
  );
}
function Listings({ api, go, initial }: Props & { initial: Filters }) {
  const [f, set] = useState(initial);
  return (
    <>
      <Scope filters={f} reset={() => set({})} />
      <Line>
        Tin được hiển thị ngay sau khi đăng. Quản trị viên kiểm tra và xử lý vi
        phạm sau khi đăng.
      </Line>
      <ListingFilters f={f} set={set} />
      <List
        name="listings"
        key={JSON.stringify(f)}
        filters={f}
        load={api.listings}
        render={(r) => (
          <>
            <Banner
              title={r.title}
              hint={r.priceVnd.toLocaleString("vi-VN") + " ₫"}
            />
            <Line>
              {r.seller.publicName} · {labels[r.status]} · {date(r.createdAt)}
            </Line>
            <Action
              label={r.status === "DELETED" ? "Xem chi tiết" : "Kiểm duyệt"}
              onPress={() => go({ page: "K05", id: r.id })}
            />
          </>
        )}
      />
    </>
  );
}
function ListingFilters({ f, set }: { f: Filters; set: (q: Filters) => void }) {
  return (
    <>
      <Search
        label="Tiêu đề tin"
        current={f.q}
        apply={(q) => set({ ...f, q: q || undefined })}
      />
      <Choices
        options={{
          "": "Tất cả",
          ACTIVE: "Đang bán",
          SOLD: "Đã bán",
          HIDDEN: "Đã ẩn",
          REMOVED: "Đã gỡ",
          DELETED: "Đã xóa",
        }}
        value={f.status || ""}
        select={(s) => set({ ...f, status: s || undefined })}
      />
    </>
  );
}
function ListingPage({ api, go, id }: Props & { id: string }) {
  const q = useQuery({
    queryKey: ["moderation", "listing", id],
    queryFn: () => api.listing(id),
    gcTime: 0,
  });
  const r = q.data;
  if (q.error) return <Failure error={q.error} retry={q.refetch} />;
  if (!r) return <Line>Đang tải…</Line>;
  return (
    <>
      <Box>
        <Line title>{r.title}</Line>
        <Line>
          {r.id} · {labels[r.status]}
        </Line>
        <Line>
          {r.priceVnd.toLocaleString("vi-VN")} ₫ · {r.seller.publicName}
        </Line>
        <Line>{r.description}</Line>
      </Box>
      {r.status === "DELETED" ? (
        <Banner
          title="Tin đã xóa"
          hint="Chỉ xem thông tin lưu lại. Ảnh và thao tác kiểm duyệt không còn khả dụng."
        />
      ) : (
        r.photoIds.map((asset) => (
          <PrivateImage api={api} key={asset} id={asset} />
        ))
      )}
      <Action
        label="Xem người bán"
        onPress={() => go({ page: "K03", id: r.seller.id })}
      />
      <Action
        label="Báo cáo về tin này"
        onPress={() => go({ page: "K06", filters: { listingId: id } })}
      />
      {r.status !== "DELETED" && <Moderate api={api} row={r} />}
    </>
  );
}
function Moderate({ api, row }: { api: Api; row: Detail }) {
  const { busy, run, notice } = useChange();
  const [reason, set] = useState("");
  const [selection, select] = useState<{
    action: "WARN" | "REMOVE" | "RESTORE";
    version: number;
  }>();
  const pending =
    selection?.version === row.version ? selection.action : undefined;
  const confirm = (action?: "WARN" | "REMOVE" | "RESTORE") =>
    select(action ? { action, version: row.version } : undefined);
  const button = (label: string, action: "WARN" | "REMOVE" | "RESTORE") => (
    <Action
      label={label}
      disabled={busy || !reason.trim()}
      onPress={() => confirm(action)}
    />
  );
  return (
    <Box>
      <Banner
        warn
        title="Kiểm tra trước khi quyết định"
        hint={row.title + " · " + labels[row.status]}
      />
      <Field label="Lý do kiểm duyệt" value={reason} onChange={set} />
      {row.status === "REMOVED" ? (
        row.previousStatus &&
        button("Khôi phục · " + labels[row.previousStatus], "RESTORE")
      ) : (
        <>
          {button("Cảnh báo người bán", "WARN")}
          {button("Gỡ tin", "REMOVE")}
        </>
      )}
      {pending && (
        <>
          <Line>
            {row.title} · {reason}
          </Line>
          <Action
            label={
              "Xác nhận " +
              { WARN: "cảnh báo", REMOVE: "gỡ tin", RESTORE: "khôi phục" }[
                pending
              ]
            }
            disabled={busy || !reason.trim()}
            onPress={() =>
              void run(
                () => api.moderate(row, pending, reason),
                "Đã lưu quyết định và thông báo cho người bán.",
                () => {
                  set("");
                  confirm(undefined);
                },
              )
            }
          />
          <Action
            label="Hủy"
            disabled={busy}
            onPress={() => confirm(undefined)}
          />
        </>
      )}
      {notice}
    </Box>
  );
}
function Reports({ api, go, initial }: Props & { initial: Filters }) {
  const [f, set] = useState(initial);
  return (
    <>
      <Scope filters={f} reset={() => set({})} />
      <Banner
        title="Hàng đợi báo cáo"
        hint={reportStates[f.status as keyof typeof reportStates] ?? "Tất cả"}
      />
      <Choices
        options={reportStates}
        value={f.status || ""}
        select={(status) => set({ ...f, status: status || undefined })}
      />
      <List
        name="reports"
        key={JSON.stringify(f)}
        filters={f}
        load={api.reports}
        render={(r) => (
          <>
            <Line title>{r.title}</Line>
            <Line>
              {reasons[r.reason]} · {date(r.createdAt)}
            </Line>
            <Action
              label={labels[r.status] + " · Chi tiết"}
              onPress={() => go({ page: "K07", id: r.id })}
            />
          </>
        )}
      />
    </>
  );
}
const reportStates = {
  "": "Tất cả",
  PENDING: "Chờ xử lý",
  IN_REVIEW: "Đang xem xét",
  RESOLVED: "Đã xử lý",
  REJECTED: "Bác bỏ",
};
function Review({ api, go, id }: Props & { id: string }) {
  const q = useQuery({
    queryKey: ["moderation", "report", id],
    queryFn: () => api.report(id),
    gcTime: 0,
  });
  const r = q.data;
  if (q.error) return <Failure error={q.error} retry={q.refetch} />;
  if (!r) return <Line>Đang tải…</Line>;
  return (
    <>
      <Box>
        <Line title>{reasons[r.reason]}</Line>
        <Line>
          {labels[r.status]} · {date(r.createdAt)}
        </Line>
        <Line>{r.description || "Không có mô tả"}</Line>
        <Line>Tin · {r.listing.id}</Line>
        <Action
          label={r.listing.title + " · " + labels[r.listing.status]}
          onPress={() => go({ page: "K05", id: r.listing.id })}
        />
        <Action
          label={"Chủ tin · " + r.listing.seller.publicName}
          onPress={() => go({ page: "K03", id: r.listing.seller.id })}
        />
        <Action
          label={"Người báo cáo · " + r.reporter.publicName}
          onPress={() => go({ page: "K03", id: r.reporter.id })}
        />
      </Box>
      {r.evidenceId ? (
        <PrivateImage api={api} id={r.evidenceId} />
      ) : (
        <Line>Không có ảnh minh chứng</Line>
      )}
      <Banner
        title="Xử lý báo cáo"
        hint="Kiểm tra minh chứng và nội dung tin trước khi kết luận."
      />
      <Decision api={api} row={r} />
    </>
  );
}
function PrivateImage({ api, id }: { api: Api; id: string }) {
  const q = useQuery({
    queryKey: ["moderation", "privateImage", id],
    queryFn: () => api.image(id),
    retry: false,
    gcTime: 0,
  });
  const [zoom, enlarge] = useState(false);
  if (q.error) {
    const status = (q.error as { status?: number }).status;
    if (status === 403 || status === 404 || status === 410)
      return <Line>Ảnh không còn khả dụng hoặc bạn không có quyền xem.</Line>;
    return (
      <Box>
        <Line>Không tải được ảnh.</Line>
        <Action label="Thử tải lại ảnh" onPress={() => void q.refetch()} />
      </Box>
    );
  }
  if (!q.data) return <Line>Đang tải ảnh…</Line>;
  return (
    <>
      <Image
        source={{ uri: q.data }}
        accessibilityLabel="Ảnh kiểm duyệt"
        resizeMode="contain"
        style={{ width: "100%", height: zoom ? 520 : 220 }}
      />
      <Action
        label={zoom ? "Thu gọn" : "Xem ảnh lớn"}
        onPress={() => enlarge(!zoom)}
      />
    </>
  );
}
function Decision({ api, row }: { api: Api; row: Case }) {
  const { busy, run, notice } = useChange();
  const [reason, set] = useState("");
  const [status, decide] = useState<"RESOLVED" | "REJECTED">();
  const [action, chooseAction] = useState<"WARN" | "REMOVE">();
  const [sellerReason, setSellerReason] = useState("");
  const needsAction =
    status === "RESOLVED" &&
    !["REMOVED", "DELETED"].includes(row.listing.status);
  const moderation =
    needsAction && action
      ? { action, version: row.listing.version, reason: sellerReason }
      : undefined;
  if (row.status === "PENDING")
    return (
      <>
        <Action
          label="Bắt đầu xem xét"
          disabled={busy}
          onPress={() =>
            void run(() => api.review(row.id), "Đã bắt đầu xem xét.")
          }
        />
        {notice}
      </>
    );
  if (row.status !== "IN_REVIEW")
    return (
      <Box>
        <Line title>{labels[row.status]}</Line>
        <Line>{row.decisionReason}</Line>
        {notice}
      </Box>
    );
  return (
    <Box>
      <Line title>Kết luận báo cáo</Line>
      <Choices
        value={status}
        options={{ RESOLVED: "Đã xử lý", REJECTED: "Bác bỏ" }}
        select={(v) => decide(v === "RESOLVED" ? "RESOLVED" : "REJECTED")}
      />
      {needsAction && (
        <>
          <Choices
            value={action}
            options={{ WARN: "Cảnh báo", REMOVE: "Gỡ tin" }}
            select={(v) => chooseAction(v === "WARN" ? "WARN" : "REMOVE")}
          />
          <Field
            label="Lý do riêng gửi chủ tin"
            value={sellerReason}
            onChange={setSellerReason}
          />
          <Line>Giữ kín danh tính người báo cáo và minh chứng.</Line>
        </>
      )}
      <Field
        label="Lý do gửi cho người báo cáo"
        value={reason}
        onChange={set}
      />
      {status && <Preview status={status} reason={reason} />}
      {moderation && (
        <Line>
          Chủ tin · {action === "WARN" ? "Cảnh báo" : "Gỡ tin"} · {sellerReason}
        </Line>
      )}
      <Action
        label="Xác nhận quyết định"
        disabled={
          busy ||
          !status ||
          (needsAction &&
            (!action ||
              !sellerReason.trim() ||
              Array.from(sellerReason).length > 500)) ||
          !reason.trim() ||
          Array.from(reason).length > 500
        }
        onPress={() =>
          void run(
            () => api.resolve(row.id, status!, reason, moderation),
            "Đã thông báo kết quả.",
          )
        }
      />
      {notice}
    </Box>
  );
}
function Preview({ status, reason }: { status: string; reason: string }) {
  return (
    <>
      <Line title>Xem trước thông báo riêng</Line>
      <Line>
        {labels[status]} · {reason.trim() || "Chưa nhập lý do"}
      </Line>
    </>
  );
}
function Categories({ api }: { api: Api }) {
  const [name, set] = useState(""),
    [status, filter] = useState("");
  const { busy, run, notice } = useChange();
  return (
    <>
      <Box>
        <Banner
          title="Quản lý danh mục"
          hint="Kiểm tra tên và thứ tự hiển thị trước khi lưu."
        />
        <Field label="Tên danh mục mới" value={name} onChange={set} />
        {!!name && !name.trim() && <Line>Nhập tên khác khoảng trắng.</Line>}
        <Action
          label="Tạo danh mục"
          disabled={busy || !name.trim()}
          onPress={() =>
            void run(
              () => api.create(name),
              "Đã tạo danh mục.",
              () => set(""),
            )
          }
        />
        {notice}
      </Box>
      <Choices
        value={status}
        select={filter}
        options={{ "": "Tất cả", ACTIVE: "Hoạt động", INACTIVE: "Đã tắt" }}
      />
      <List
        name="categories"
        key={status}
        load={api.categories}
        filters={{ status: status || undefined }}
        render={(c) => (
          <CategoryEdit
            key={JSON.stringify([c.name, c.status])}
            api={api}
            row={c}
          />
        )}
      />
    </>
  );
}
function CategoryEdit({ api, row }: { api: Api; row: Category }) {
  const [name, set] = useState(row.name),
    [confirm, ask] = useState(false);
  const { busy, run, notice } = useChange();

  const active = row.status === "ACTIVE";
  return (
    <>
      <Line title>{row.name}</Line>
      <Line>
        {labels[row.status]} · {row.used ? "Đã sử dụng" : "Chưa sử dụng"}
      </Line>
      <Field label="Tên danh mục" value={name} onChange={set} />
      <Action
        label="Lưu tên"
        disabled={busy || !name.trim() || name.trim() === row.name}
        onPress={() =>
          void run(() => api.category(row, { name }), "Đã đổi tên.")
        }
      />
      <Action
        label={active ? "Tắt danh mục" : "Kích hoạt lại"}
        disabled={busy}
        onPress={() =>
          void run(
            () => api.category(row, { status: active ? "INACTIVE" : "ACTIVE" }),
            "Đã cập nhật trạng thái.",
          )
        }
      />
      {!row.used &&
        (confirm ? (
          <>
            <Action
              label="Xác nhận xóa"
              disabled={busy}
              onPress={() => void run(() => api.category(row), "Đã xóa.")}
            />
            <Action label="Hủy" onPress={() => ask(false)} />
          </>
        ) : (
          <Action label="Xóa danh mục" onPress={() => ask(true)} />
        ))}
      {notice}
    </>
  );
}
function Logs({
  api,
  go,
  id,
  initial,
}: Props & { id: string; initial: Filters }) {
  const [f, set] = useState(initial),
    [days, select] = useState("0");
  const q = useQuery({
    queryKey: ["moderation", "log", id],
    enabled: !!id,
    queryFn: () => api.log(id),
    gcTime: 0,
  });
  if (id) {
    if (q.error) return <Failure error={q.error} retry={q.refetch} />;
    const r = q.data;
    if (!r) return <Line>Đang tải…</Line>;
    return (
      <Box>
        <Banner title={r.action} hint="Chi tiết nhật ký · Chỉ đọc" />
        <Line>{date(r.createdAt)}</Line>
        <Line>Admin · {r.actorId}</Line>
        <Line>Đối tượng · {r.targetId}</Line>
        <Line>Lý do · {r.reason}</Line>
        <Line title>Trước</Line>
        <Line>{r.before ? JSON.stringify(r.before, null, 2) : "Chưa có"}</Line>
        <Line title>Sau</Line>
        <Line>{r.after ? JSON.stringify(r.after, null, 2) : "Không còn"}</Line>
      </Box>
    );
  }
  return (
    <>
      <Scope
        filters={f}
        reset={() => {
          set({});
          select("0");
        }}
      />
      <Banner
        title="Lịch sử thao tác"
        hint="Lọc theo mã hành động và thời gian."
      />
      <Search
        label="Mã hành động, ví dụ LISTING_REMOVED"
        current={f.action}
        apply={(s) => set({ ...f, action: s.toUpperCase() || undefined })}
      />
      <Period
        value={days}
        choose={(v) => {
          select(v);
          set({
            ...f,
            from: undefined,
            to: undefined,
            ...timeRange(Number(v)),
          });
        }}
      />
      <List
        key={JSON.stringify(f)}
        name="logs"
        filters={f}
        load={api.logs}
        render={(r) => (
          <>
            <Line title>{r.action}</Line>
            <Line>
              {date(r.createdAt)} · {r.reason}
            </Line>
            <Action
              label="Xem thay đổi"
              onPress={() => go({ page: "K11", id: r.id })}
            />
          </>
        )}
      />
    </>
  );
}
