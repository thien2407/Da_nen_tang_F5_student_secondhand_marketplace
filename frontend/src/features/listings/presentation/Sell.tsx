import { FocusInput } from "../../../shared/ui/FocusScroll";
import { releaseUpload, missingUpload, rejectedMedia } from "./mediaLifecycle";
import { latestInventory, initialEdit, ownedError, toForm } from "./owned";
import { LeaveGuard } from "./LeaveGuard";
import { Related } from "./Related";
import { orders, matching } from "./sort";
import {
  ActivityIndicator,
  Pressable,
  Linking,
  Platform,
  Text,
  View,
  Image,
} from "react-native";
import { Feedback } from "./Feedback";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import { conditions } from "./conditions";
import { Selector } from "./Selector";
import { Entry as Field } from "./Entry";
import { Box, Line, Sheet, Button as Action } from "./Parts";
import { Canvas } from "./Canvas";
import { ImageConsent } from "../../ai/presentation/ImageConsent";
import { useValidatedForm } from "../../../shared/hooks/formOptions";
import { listingSchema } from "../../../shared/hooks/marketForms";
import { useSuggestion } from "../../ai/presentation/useSuggestion";
import { useLocalDraft } from "../../drafts/useLocalDraft";
import { restoredImages } from "../../drafts/data/sqliteDrafts";
import { draftFiles } from "../../drafts/data/draftFiles";
import type { DraftInput } from "../../drafts/domain/DraftRepository";
import { upload, preparePhoto, uploadUri } from "../../../core/api/photo";
import { randomUUID } from "expo-crypto";
import { useRef, useEffect, useState } from "react";
import { useStore } from "zustand";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Panel, useAction } from "../../../shared/ui/Controls";
import { useAppState } from "../../../app/providers/AppProviders";
import { usePalette } from "../../../shared/theme/usePalette";

import { labels, empty, type Form, type Row } from "./model";
type Nav = NativeStackNavigationProp<RootStackParams, "Sell">;
export function Sell({
  navigation,
  route,
}: {
  navigation?: Nav;
  route?: { params?: RootStackParams["Sell"] };
} = {}) {
  const { session, api } = useAppState();
  const owner = useStore(session, (s) => s.accountId ?? s.localOwner);
  const focus = route?.params?.listingId;
  const sid = useStore(session, (s) => s.sessionId);
  const detail = useQuery<Row>({
    queryKey: ["owned-listing", owner, sid, focus],
    enabled: !!owner && !!focus && !!sid,
    retry: false,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    queryFn: async ({ signal }) => {
      const row = (
        await api.get("/me/listings/" + encodeURIComponent(focus!), { signal })
      ).data.data;
      if (row?.id !== focus) throw Error("Tin không hợp lệ");
      return row;
    },
  });
  if (owner && focus && !detail.data)
    return (
      <Panel>
        {sid && detail.isPending ? (
          <ActivityIndicator accessibilityLabel="Đang tải tin" />
        ) : (
          <>
            <Line>
              {sid
                ? ownedError((detail.error as { status?: number })?.status)
                : "Cần kết nối để mở tin của bạn."}
            </Line>
            {!!sid && (
              <Action label="Thử lại" onPress={() => void detail.refetch()} />
            )}
            <Action
              label="Tin của tôi"
              onPress={() => navigation?.replace("Sell", { manage: true })}
            />
          </>
        )}
      </Panel>
    );
  return owner ? (
    <Editor
      key={JSON.stringify([owner, focus, route?.params?.intent])}
      targetRow={detail.isError ? undefined : detail.data}
      intent={route?.params?.intent}
      navigation={navigation}
      owner={owner}
      initial={route?.params?.manage}
      focus={route?.params?.listingId}
    />
  ) : (
    <Panel>
      <Text>Vui lòng đăng nhập để đăng tin.</Text>
    </Panel>
  );
}
function Editor({
  targetRow,
  intent,
  owner,
  focus,
  navigation,
  initial,
}: {
  navigation?: Nav;
  targetRow?: Row;
  intent?: string;
  initial?: boolean;
  owner: string;
  focus?: string;
}) {
  const [discard, askDiscard] = useState<string>();
  const [drawer, expand] = useState(false);
  const start = initialEdit(targetRow, intent);
  const [manage, mode] = useState(!start && (!!focus || !!initial));
  const draft = useLocalDraft(owner);
  const { api, catalog, token, session, auth, drafts } = useAppState(),
    c = usePalette();
  const aiSession = useStore(session, (s) => s.sessionId);
  const localOnly = useStore(session, (s) => !!s.localOwner);
  const { busy, run, notice } = useAction();
  const [restoreCount, resetConsent] = useState(0);
  const [form, set] = useState(() => (start ? toForm(start) : empty));
  const [slide, selectSlide] = useState("");
  const [preview, show] = useState(false);
  const [editing, edit] = useState<Row | null>(start);
  const [checked, check] = useState(false);
  const resultCheck = checked ? listingSchema.safeParse(form) : null;
  const problem = (field: string) =>
    resultCheck?.error?.issues.find((x) => x.path[0] === field)?.message;
  const afterSave = useRef<null | (() => void)>(null);
  const [dirty, mark] = useState(false),
    [exit, leave] = useState<(() => void) | null>(null);
  useEffect(() => {
    if (afterSave.current && !busy && !dirty) {
      const next = afterSave.current;
      afterSave.current = null;
      next();
    }
  }, [busy, dirty]);
  function guard(next: () => void) {
    if (dirty) leave(() => next);
    else next();
  }
  useEffect(() => {
    if (!dirty || Platform.OS !== "web" || typeof window === "undefined")
      return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const change = (patch: Partial<Form>) => {
    retry(false);
    mark(true);
    const next = { ...form, ...patch };
    set(next);
    if (!editing)
      draft.persist({
        title: next.title,
        description: next.description,
        priceText: next.price,
        priceVnd:
          /^\d+$/.test(next.price) && Number.isSafeInteger(Number(next.price))
            ? Number(next.price)
            : undefined,
        condition: next.condition as DraftInput["condition"],
        area: next.area,
        categoryId: next.categoryId,
        photoPaths: next.photoIds,
        coverIndex: next.coverId ? next.photoIds.indexOf(next.coverId) : null,
      });
    show(false);
  };
  async function restore(key: string, force = false) {
    const d = await draft.open(key, force);
    if (!d) return;
    retry(false);
    mark(false);
    check(false);
    ignore("");
    expand(false);
    mode(false);
    const photos = restoredImages(
      d,
      owner,
      key,
      (path) => !!draftFiles?.exists(owner, key, path),
    );
    remember(photos.uris);
    resetConsent((n) => n + 1);
    set({
      title: d.title ?? "",
      description: d.description ?? "",
      price:
        d.priceText ?? (d.priceVnd === undefined ? "" : String(d.priceVnd)),
      area: d.area ?? "",
      categoryId: d.categoryId ?? "",
      condition: d.condition ?? "GOOD",
      photoIds: photos.paths,
      coverId: photos.cover,
    });
    show(false);
    if (photos.missing)
      return "Thiếu ảnh trên máy. Kiểm tra lại ảnh bìa trước khi đăng.";
  }
  const action = (label: string, fn: () => Promise<string | void>) => (
    <Action
      label={label}
      disabled={busy}
      onPress={() =>
        run(async () => {
          try {
            return await fn();
          } catch (error) {
            const status = (error as { status?: number }).status;
            if (status === 409 || status === 404) {
              await refresh();
              throw Error(
                "Tin đã thay đổi hoặc không còn. Kiểm tra lại trước khi thao tác.",
              );
            }
            if (status === 403)
              throw Error(
                "Bạn không có quyền thực hiện. Kiểm tra hạn chế tài khoản.",
              );
            throw error;
          }
        })
      }
    />
  );
  const text = (s: string) => (
    <Text style={{ color: c.ink, fontSize: 16 }}>{s}</Text>
  );
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => catalog.categories(),
  });
  const areas = useQuery({
    queryKey: ["areas"],
    queryFn: async () => (await api.get("/areas")).data.data.items,
  });
  const validation = useValidatedForm(listingSchema);
  async function validated() {
    check(true);
    validation.reset(form);
    await validation.handleSubmit(
      () => {},
      (errors) => {
        throw Error(
          Object.values(errors)
            .map((e) => e?.message)
            .filter(Boolean)
            .join(" · "),
        );
      },
    )();
    const { price, ...data } = form;
    return { ...data, priceVnd: Number(price) };
  }
  const client = useQueryClient();
  async function refresh() {
    await Promise.all([
      mine.refetch(),
      client.invalidateQueries({ queryKey: ["profileListings", owner] }),
      client.invalidateQueries({ queryKey: ["owned-listing", owner] }),
      client.invalidateQueries({ queryKey: ["public"] }),
    ]);
  }
  const [filter, setFilter] = useState("ALL");
  const mine = useQuery<Row[]>({
    queryKey: ["my-listings", owner],
    enabled: !localOnly,
    queryFn: async () => (await api.get("/me/listings")).data.data.items,
  });
  const [query, search] = useState(""),
    [order, sort] = useState(0),
    [sorting, sortMenu] = useState(false);
  const target = focus ?? (initial ? "mine" : "");
  const [lastTarget, rememberTarget] = useState(target);
  if (lastTarget !== target) {
    rememberTarget(target);
    if (target) {
      mode(true);
      show(false);
      setFilter("ALL");
      search("");
    }
  }
  const inventory = latestInventory(
    mine.data,
    intent === "notification" ? targetRow : undefined,
  );
  const visibleRows = matching(inventory ?? [], filter, query, order, focus);
  function begin(row: Row | null) {
    retry(false);
    mode(false);
    if (row) {
      draft.reset();
      remember({});
      ignore("");
      resetConsent((n) => n + 1);
    }
    mark(false);
    check(false);
    edit(row);
    show(false);
    if (!row) {
      set(empty);
      return;
    }
    set(toForm(row));
  }
  const [related, threads] = useState<string>();
  const [optionId, menu] = useState<string>();
  const options = inventory?.find((row) => row.id === optionId);
  const [request, setRequest] = useState<{ row: Row; status: string }>();
  async function transition(row: Row, status: string) {
    if (status === "DELETED")
      await api.delete("/listings/" + row.id, {
        params: { version: row.version },
      });
    else
      await api.patch("/listings/" + row.id + "/status", {
        version: row.version,
        status,
      });
    if (editing?.id === row.id) begin(null);
    setFilter(status === "DELETED" ? "ALL" : status);
    await refresh();
    return (
      {
        ACTIVE: "Đã đăng lại tin.",
        HIDDEN: "Đã ẩn tin.",
        SOLD: "Đã đánh dấu đã bán.",
        DELETED: "Đã xóa tin.",
      } as Record<string, string>
    )[status];
  }
  const [uris, remember] = useState<Record<string, string>>({});
  const [ignored, ignore] = useState("");
  const {
    categories: available,
    option,
    durationMs,
    status: labelStatus,
  } = useSuggestion(uris[form.coverId] ?? form.coverId, categories.data);
  const [denied, deny] = useState(false);
  async function pickPhoto(camera: boolean, replace?: string) {
    try {
      await addPhoto(camera, replace);
    } catch (e) {
      if (e instanceof Error && /quyền|permission/i.test(e.message)) {
        deny(true);
        return;
      }
      throw e;
    }
  }
  const [permission, explain] = useState<boolean>();
  const temporary = useRef(new Set<string>());
  function release(id: string) {
    if (session.getState().sessionId === aiSession && aiSession)
      void releaseUpload(id, temporary.current, (key) =>
        api.delete("/media/images/" + encodeURIComponent(key)),
      );
  }
  const [drop, removePhoto] = useState<string>();
  const [broken, fail] = useState<string[]>([]);
  const [source, chooseSource] = useState<string>();
  async function addPhoto(camera: boolean, replace?: string) {
    if (!replace && form.photoIds.length >= 5) throw Error("Tối đa 5 ảnh.");
    async function local() {
      const uri = await preparePhoto(camera);
      if (!uri || !draftFiles) return;
      draft.writer.check();
      const id = await draftFiles.copy(owner, draft.id, uri);
      draft.writer.check();
      return { id, uri: id };
    }
    const result =
      !editing && draftFiles
        ? await local()
        : await upload(api, camera, "LISTING");
    if (!result) return;
    const { id, uri } = result;
    if (editing || !draftFiles) temporary.current.add(id);
    if (form.photoIds.includes(id) && replace !== id)
      throw Error("Ảnh này đã được chọn.");
    if (replace && replace !== id) release(replace);
    remember((old) => ({ ...old, [id]: uri }));
    change({
      photoIds: replace
        ? form.photoIds.map((v) => (v === replace ? id : v))
        : [...form.photoIds, id],
      coverId: !form.coverId || form.coverId === replace ? id : form.coverId,
    });
  }
  function photo(id: string) {
    return id.startsWith("file:") || id.startsWith("data:image/jpeg;base64,")
      ? { uri: id }
      : uris[id]
        ? { uri: uris[id] }
        : {
            uri: api.getUri({ url: "/media/images/" + id }),
            headers: { Authorization: "Bearer " + token() },
          };
  }
  const [pending, setPending] = useState<{ key: string; body: string } | null>(
    null,
  );
  const [publishing, confirmPublish] = useState(false);
  const [uncertain, retry] = useState(false);
  const [sending, send] = useState(false);
  async function publish() {
    retry(false);
    send(true);
    try {
      return await saveListing();
    } catch (e) {
      const err = e as { status?: number; code?: string };
      if (err.status === 409) {
        await refresh();
        throw Error("Tin đã thay đổi. Mở lại tin từ danh sách để kiểm tra.");
      }
      if (
        err.code === "NETWORK" ||
        (e instanceof Error && e.message === "NETWORK")
      ) {
        retry(true);
        throw Error(
          "Chưa xác nhận được kết quả. Chọn Thử lại để gửi cùng mã yêu cầu.",
        );
      }
      throw e;
    } finally {
      send(false);
    }
  }
  const [success, complete] = useState<{
    id?: string;
    title: string;
    price: number;
    warning: boolean;
  }>();
  async function saveListing(repair = false): Promise<string | void> {
    let replaced = false;
    if (localOnly || !token())
      throw Error("Hãy xác thực lại phiên trước khi đăng tin.");
    const payload = await validated();
    let savedKey: string | undefined;
    if (!editing && draftFiles && drafts) {
      await draft.ensureSaved();
      const repo = await drafts();
      // Use a canonical field order so reopening a draft cannot change its retry identity.
      const source = JSON.stringify([
        payload.title,
        payload.description,
        payload.priceVnd,
        payload.categoryId,
        payload.area,
        payload.condition,
        payload.photoIds,
        payload.coverId,
      ]);
      draft.writer.check();
      const saved = await repo.preparePublish(
        owner,
        draft.id,
        source,
        randomUUID(),
        draft.revision?.current,
      );
      savedKey = saved.key;
      const ids: string[] = [];
      for (const path of payload.photoIds) {
        if (!draftFiles.exists(owner, draft.id, path))
          throw Error("Thiếu ảnh. Vui lòng chọn lại.");
        let id = saved.uploads[path];
        if (
          repair &&
          id &&
          (await missingUpload(() =>
            api.get("/media/images/" + encodeURIComponent(id), {
              responseType: "blob",
            }),
          ))
        ) {
          draft.writer.check();
          id = "";
          replaced = true;
        }
        if (!id) {
          id = (await uploadUri(api, path, "LISTING")).id;
          draft.writer.check();
          await repo.rememberUpload(owner, draft.id, saved.key, path, id);
        }
        ids.push(id);
      }
      payload.coverId = ids[payload.photoIds.indexOf(payload.coverId)];
      payload.photoIds = ids;
    }
    draft.writer.check();
    if (repair && !replaced)
      throw Error("Ảnh không khả dụng. Vui lòng kiểm tra lại ảnh.");
    const body = JSON.stringify([draft.id, payload]);
    const attempt = savedKey
      ? { key: savedKey, body }
      : pending?.body === body
        ? pending
        : { key: randomUUID(), body };
    setPending(attempt);
    let created: string | undefined;
    temporary.current.clear();
    try {
      if (editing)
        await api.patch("/listings/" + editing.id, {
          ...payload,
          version: editing.version,
        });
      else
        created = (
          await api.post("/listings", payload, {
            headers: { "Idempotency-Key": attempt.key },
          })
        ).data?.data?.id;
    } catch (e) {
      if (!repair && savedKey && rejectedMedia(e)) return saveListing(true);
      throw e;
    }
    let cleanupFailed = false;
    if (!editing && draft.enabled) {
      try {
        await draft.discard(draft.id);
      } catch {
        cleanupFailed = true;
        draft.reset();
      }
    }
    if (!editing)
      complete({
        id: created,
        title: payload.title,
        price: payload.priceVnd,
        warning: cleanupFailed,
      });
    setPending(null);
    begin(null);
    if (editing) mode(true);
    await refresh();
    if (!editing && !cleanupFailed) return;
    return cleanupFailed
      ? "Đã đăng tin. Không gửi lại, hãy xóa nháp còn sót."
      : "Đã lưu tin.";
  }
  return success ? (
    <Canvas page="success">
      <Box tint>
        <Text style={{ fontSize: 22, color: c.primary, fontWeight: "700" }}>
          ✓ Đăng tin thành công
        </Text>
        {text(
          success.title + " · " + success.price.toLocaleString("vi-VN") + " ₫",
        )}
      </Box>
      {success.warning &&
        text("Tin đã đăng. Không gửi lại, hãy xóa nháp còn sót.")}
      {success.id && navigation && (
        <Action
          label="Xem tin"
          onPress={() => navigation.navigate("Detail", { id: success.id! })}
        />
      )}
      <Action
        label="Quản lý tin đăng"
        kind="light"
        onPress={() => {
          complete(undefined);
          setFilter("ALL");
          search("");
          sort(0);
          mode(true);
        }}
      />
      <Action
        label="Đăng tiếp"
        kind="plain"
        onPress={() => complete(undefined)}
      />
    </Canvas>
  ) : (
    <Canvas
      footer={
        !manage &&
        !sending && (
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            {preview ? (
              <>
                <View style={{ flex: 1 }}>
                  <Action
                    label="Quay lại chỉnh sửa"
                    kind="light"
                    onPress={() => show(false)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  {localOnly
                    ? text("Xác thực lại để đăng tin.")
                    : action(
                        uncertain
                          ? "Thử lại"
                          : editing
                            ? "Lưu thay đổi"
                            : "Đăng tin",
                        async () => confirmPublish(true),
                      )}
                </View>
              </>
            ) : (
              <>
                {!editing && draft.enabled && (
                  <Action
                    disabled={busy || !dirty}
                    label="Lưu nháp"
                    kind="light"
                    onPress={() =>
                      void run(async () => {
                        await draft.ensureSaved();
                        mark(false);
                        return "Đã lưu nháp trên máy";
                      })
                    }
                  />
                )}
                <View style={{ flex: 1 }}>
                  {action("Xem trước", async () => {
                    await validated();
                    selectSlide(form.coverId);
                    show(true);
                  })}
                </View>
              </>
            )}
          </View>
        )
      }
      page={manage ? "manage" : preview ? "preview" : "form"}
    >
      {navigation && (
        <LeaveGuard
          blocked={busy || preview || dirty}
          attempt={(a) => {
            if (busy) return;
            if (preview) show(false);
            else leave(() => () => navigation.dispatch(a));
          }}
        />
      )}
      <Line>
        {navigation && (
          <Action
            label="←"
            hint="Quay lại"
            kind="plain"
            disabled={busy}
            onPress={() => {
              if (preview) show(false);
              else if (navigation.canGoBack()) navigation.goBack();
              else navigation.replace("Home");
            }}
          />
        )}
        <Text
          style={{ flex: 1, color: c.ink, fontSize: 18, fontWeight: "700" }}
        >
          {manage
            ? "Quản lý tin đăng"
            : preview
              ? "Xem trước tin đăng"
              : editing
                ? "Chỉnh sửa tin"
                : "Đăng bán sản phẩm"}
        </Text>
        {editing && !preview && (
          <Action
            label="Hủy chỉnh sửa"
            disabled={busy}
            kind="plain"
            onPress={() =>
              guard(() => {
                begin(null);
                mode(true);
              })
            }
          />
        )}
        {!editing && !localOnly && !preview && (
          <Action
            kind="light"
            disabled={busy}
            label={manage ? "+ Đăng tin" : "Tin của tôi"}
            onPress={() =>
              manage
                ? mode(false)
                : guard(() => {
                    if (editing || !draft.enabled) {
                      begin(null);
                      setPending(null);
                      remember({});
                    }
                    mode(true);
                  })
            }
          />
        )}
      </Line>
      {exit && (
        <Sheet
          title={
            draft.enabled && !editing
              ? "Lưu nháp trước khi thoát?"
              : "Rời màn hình đang sửa?"
          }
          close={() => leave(null)}
        >
          {text(
            draft.enabled && !editing
              ? "Có thể tiếp tục trên thiết bị này."
              : "Thay đổi chưa lưu có thể bị mất.",
          )}
          <Action
            label="Tiếp tục chỉnh sửa"
            kind="light"
            onPress={() => leave(null)}
          />
          <Action
            disabled={busy}
            label={draft.enabled && !editing ? "Lưu và thoát" : "Rời màn hình"}
            onPress={() =>
              void run(async () => {
                if (!editing) await draft.ensureSaved();
                mark(false);
                leave(null);
                afterSave.current = exit;
              })
            }
          />
          {!!notice && <Feedback message={notice} />}
        </Sheet>
      )}
      {manage && !!notice && <Feedback message={notice} />}
      {localOnly && (
        <View>
          {text("Ngoại tuyến · chỉ soạn nháp trên máy")}
          {action("Xác thực lại", () => auth.restore())}
          {action("Đăng xuất trên máy", () => auth.clear())}
        </View>
      )}
      {!editing && !preview && draft.enabled && (
        <Action
          kind="light"
          label={"Bản nháp (" + draft.items.length + ")"}
          onPress={() => expand(!drawer)}
        />
      )}
      {!preview && drawer && !editing && draft.enabled && (
        <View>
          {text("Bản nháp trên máy")}
          {action("Tạo nháp mới", async () => {
            await draft.ensureSaved();
            draft.reset();
            expand(false);
            begin(null);
          })}
          {draft.items.map((item) => (
            <View
              key={item.id}
              style={{
                gap: 6,
                padding: 12,
                backgroundColor: c.card,
                borderRadius: 14,
              }}
            >
              {!!item.photoPaths?.length &&
                draftFiles?.exists(
                  owner,
                  item.id,
                  item.photoPaths[item.coverIndex ?? 0] ?? "",
                ) && (
                  <Image
                    style={{ width: 72, height: 72, borderRadius: 10 }}
                    source={{ uri: item.photoPaths[item.coverIndex ?? 0] }}
                  />
                )}
              <Action
                label="Mở nháp"
                disabled={busy}
                onPress={() => guard(() => void run(() => restore(item.id)))}
              />
              <Action
                label="Xóa nháp"
                disabled={busy}
                kind="plain"
                onPress={() => askDiscard(item.id)}
              />
              {text(
                (item.title || "Chưa đặt tên") +
                  " · " +
                  new Date(item.updatedAt).toLocaleString(),
              )}
            </View>
          ))}
        </View>
      )}
      {discard && (
        <Sheet
          title="Xóa nháp và ảnh trên máy?"
          close={() => askDiscard(undefined)}
        >
          <Action
            label="Giữ lại"
            kind="light"
            onPress={() => askDiscard(undefined)}
          />
          <Action
            label="Xóa"
            kind="danger"
            disabled={busy}
            onPress={() =>
              void run(async () => {
                await draft.discard(discard);
                if (discard === draft.id) begin(null);
                askDiscard(undefined);
              })
            }
          />
          {!!notice && <Feedback message={notice} />}
        </Sheet>
      )}
      {!manage && (
        <>
          {sending ? (
            <Box tint>
              <ActivityIndicator color={c.primary} />
              {text(editing ? "Đang lưu thay đổi…" : "Đang đăng sản phẩm…")}
            </Box>
          ) : (
            busy && text("Đang xử lý…")
          )}
          {!!notice && <Feedback message={notice} />}
          {!editing && !!draft.status && text(draft.status)}
          {!editing && draft.conflict && (
            <>
              {draft.conflict === "changed" &&
                action("Tải lại nháp mới nhất", () => restore(draft.id, true))}
              {action("Lưu thành nháp mới", draft.saveCopy)}
            </>
          )}
          <View style={{ gap: 14 }} pointerEvents={busy ? "none" : "auto"}>
            {!preview && (
              <>
                <Box tint>
                  <Text
                    style={{ color: c.ink, fontWeight: "700", fontSize: 17 }}
                  >
                    {editing
                      ? "Cập nhật thông tin sản phẩm"
                      : "Biến đồ cũ thành giá trị mới"}
                  </Text>
                  <Text style={{ color: c.muted }}>
                    {editing
                      ? "Kiểm tra lại thông tin trước khi lưu."
                      : draft.enabled
                        ? "Tự lưu nháp trên máy · " +
                          form.photoIds.length +
                          "/5 ảnh"
                        : "Giữ trang mở khi soạn. Trình duyệt chưa lưu nháp."}
                  </Text>
                </Box>
                <Box>
                  <Text
                    style={{ fontWeight: "700", color: c.ink, fontSize: 16 }}
                  >
                    Hình ảnh sản phẩm * · {form.photoIds.length}/5
                  </Text>
                  {!!problem("photoIds") && (
                    <Text accessibilityRole="alert" style={{ color: c.alert }}>
                      {problem("photoIds")}
                    </Text>
                  )}
                  <Text style={{ color: c.muted }}>
                    Chọn ảnh rõ nét. Ảnh bìa sẽ xuất hiện trong danh sách.
                  </Text>
                  {form.photoIds.length < 5 && (
                    <Action
                      label="+  Thêm ảnh"
                      kind="light"
                      onPress={() => chooseSource("")}
                    />
                  )}
                  {denied && (
                    <Sheet
                      title="Chưa có quyền truy cập"
                      close={() => deny(false)}
                    >
                      {text(
                        "Cho phép truy cập trong cài đặt hoặc chọn nguồn ảnh khác.",
                      )}
                      {Platform.OS !== "web" && (
                        <Action
                          label="Mở cài đặt"
                          onPress={() => {
                            deny(false);
                            void run(() => Linking.openSettings());
                          }}
                        />
                      )}
                    </Sheet>
                  )}
                  {permission !== undefined && (
                    <Sheet
                      title={
                        permission
                          ? "Cho phép chụp ảnh?"
                          : "Chọn ảnh từ thư viện?"
                      }
                      close={() => explain(undefined)}
                    >
                      {text(
                        !permission
                          ? "Chỉ ảnh bạn chọn được dùng cho tin đăng."
                          : "Camera giúp bạn chụp sản phẩm cho tin đăng.",
                      )}
                      <Action
                        label="Cho phép"
                        onPress={() => {
                          chooseSource(undefined);
                          explain(undefined);
                          void run(() =>
                            pickPhoto(!!permission, source || undefined),
                          );
                        }}
                      />
                    </Sheet>
                  )}
                  {source !== undefined && permission === undefined && (
                    <Sheet
                      title="Thêm hình ảnh"
                      close={() => chooseSource(undefined)}
                    >
                      {[true, false].map((camera) => (
                        <Action
                          key={String(camera)}
                          kind="light"
                          label={camera ? "Chụp ảnh" : "Chọn từ thư viện"}
                          onPress={() => {
                            if (Platform.OS !== "web") {
                              explain(camera);
                              return;
                            }
                            chooseSource(undefined);
                            void run(() =>
                              pickPhoto(camera, source || undefined),
                            );
                          }}
                        />
                      ))}
                    </Sheet>
                  )}
                  <Line>
                    {form.photoIds.map((id, i) => (
                      <View
                        key={id}
                        style={{
                          gap: 6,
                          width: "47%",
                          flexGrow: 1,
                          backgroundColor: c.paper,
                          padding: 6,
                          borderRadius: 14,
                        }}
                      >
                        <Image
                          accessibilityLabel={"Ảnh " + (i + 1)}
                          onError={() =>
                            fail((old) =>
                              old.includes(id) ? old : [...old, id],
                            )
                          }
                          source={
                            id.startsWith("file:")
                              ? { uri: id }
                              : uris[id]
                                ? { uri: uris[id] }
                                : {
                                    uri: api.getUri({
                                      url: "/media/images/" + id,
                                    }),
                                    headers: {
                                      Authorization: "Bearer " + token(),
                                    },
                                  }
                          }
                          style={{
                            width: "100%",
                            aspectRatio: 1.15,
                            borderRadius: 12,
                          }}
                        />
                        {broken.includes(id) &&
                          text("Không tải được ảnh. Hãy thay ảnh.")}
                        <Action
                          kind={form.coverId === id ? "primary" : "light"}
                          label={
                            form.coverId === id ? "✓ Ảnh bìa" : "Chọn làm bìa"
                          }
                          onPress={() => change({ coverId: id })}
                        />
                        {i > 0 && (
                          <Action
                            kind="plain"
                            label="Di chuyển lên"
                            onPress={() => {
                              const ids = [...form.photoIds];
                              ids.splice(i, 1);
                              ids.splice(i - 1, 0, id);
                              change({ photoIds: ids });
                            }}
                          />
                        )}
                        <Action
                          kind="light"
                          label="Thay ảnh"
                          onPress={() => chooseSource(id)}
                        />
                        <Action
                          kind="plain"
                          label="Bỏ ảnh"
                          onPress={() => removePhoto(id)}
                        />
                      </View>
                    ))}
                  </Line>
                </Box>
                {!form.coverId && !localOnly && aiSession && (
                  <Box tint>
                    <Text style={{ fontWeight: "700", color: c.ink }}>
                      ✧ AI hỗ trợ chọn danh mục
                    </Text>
                    <Text style={{ color: c.muted }}>
                      Thêm ảnh bìa để nhận gợi ý hoặc chọn danh mục thủ công.
                    </Text>
                  </Box>
                )}
                {drop && (
                  <Sheet
                    title="Bỏ ảnh này?"
                    close={() => removePhoto(undefined)}
                  >
                    {text("Ảnh sẽ được bỏ khỏi tin đăng.")}
                    <Action
                      kind="danger"
                      label="Xác nhận bỏ ảnh"
                      onPress={() => {
                        release(drop);
                        const photoIds = form.photoIds.filter(
                          (id) => id !== drop,
                        );
                        change({
                          photoIds,
                          coverId:
                            form.coverId === drop
                              ? (photoIds[0] ?? "")
                              : form.coverId,
                        });
                        removePhoto(undefined);
                      }}
                    />
                  </Sheet>
                )}
                {form.coverId.startsWith("file:") &&
                  durationMs === null &&
                  !form.categoryId &&
                  ignored !== form.coverId && (
                    <Box tint>
                      {text("Đang nhận diện sản phẩm…")}
                      <Action
                        kind="plain"
                        label="Bỏ qua"
                        onPress={() => ignore(form.coverId)}
                      />
                    </Box>
                  )}
                {!option &&
                  labelStatus &&
                  form.coverId.startsWith("file:") &&
                  !form.categoryId &&
                  ignored !== form.coverId && (
                    <Box tint>
                      {text(
                        labelStatus === "invalid-image"
                          ? "Ảnh không hợp lệ. Hãy đổi ảnh hoặc chọn danh mục."
                          : labelStatus === "unavailable"
                            ? "Nhận diện trên máy chưa khả dụng. Hãy chọn danh mục."
                            : "Chưa tìm được danh mục phù hợp. Bạn có thể chọn thủ công.",
                      )}
                    </Box>
                  )}
                {!localOnly && aiSession && uris[form.coverId] && (
                  <ImageConsent
                    key={
                      restoreCount +
                      aiSession +
                      form.coverId +
                      uris[form.coverId]
                    }
                    uri={uris[form.coverId]!}
                    apply={(patch) => {
                      const { categoryId, ...fields } = patch;
                      change(
                        categoryId && !form.categoryId
                          ? { ...fields, categoryId }
                          : fields,
                      );
                    }}
                    categories={categories.data ?? []}
                  />
                )}
                {option && !form.categoryId && ignored !== form.coverId && (
                  <Box tint>
                    {!!uris[form.coverId] && (
                      <Image
                        source={{ uri: uris[form.coverId] }}
                        style={{ height: 120, borderRadius: 16 }}
                        resizeMode="contain"
                      />
                    )}
                    {text("Gợi ý từ ảnh bìa · " + option.name)}
                    <Line>
                      <Action
                        label="Dùng gợi ý"
                        onPress={() => change({ categoryId: option.id })}
                      />
                      <Action
                        kind="plain"
                        label="Bỏ qua"
                        onPress={() => ignore(form.coverId)}
                      />
                    </Line>
                  </Box>
                )}
                <Box>
                  <Field
                    label="Tên sản phẩm"
                    editable={!busy}
                    error={problem("title")}
                    value={form.title}
                    onChange={(title) => change({ title })}
                  />
                  <Field
                    label="Giá (VNĐ)"
                    editable={!busy}
                    error={problem("price")}
                    value={form.price}
                    onChange={(price) => change({ price })}
                  />
                  <Field
                    label="Mô tả"
                    editable={!busy}
                    error={problem("description")}
                    value={form.description}
                    onChange={(description) => change({ description })}
                  />
                  <Selector
                    title="Danh mục"
                    value={form.categoryId}
                    error={problem("categoryId")}
                    loading={categories.isLoading}
                    items={available}
                    apply={(categoryId) => change({ categoryId })}
                  />
                  {categories.isError && (
                    <Action
                      label="Tải lại danh mục"
                      onPress={() => categories.refetch()}
                    />
                  )}
                  <Selector
                    title="Tình trạng"
                    searchable={false}
                    value={form.condition}
                    items={conditions}
                    apply={(condition) => change({ condition })}
                  />
                  <Selector
                    title="Khu vực giao dịch"
                    campus
                    error={problem("area")}
                    value={form.area}
                    loading={areas.isLoading}
                    items={areas.data ?? []}
                    apply={(area) => change({ area })}
                  />
                  {areas.isError && (
                    <Action
                      label="Tải lại khu vực"
                      onPress={() => areas.refetch()}
                    />
                  )}
                </Box>
              </>
            )}
            {preview && !sending && (
              <View
                style={{
                  padding: 16,
                  gap: 10,
                  backgroundColor: c.card,
                  borderRadius: 16,
                }}
              >
                <Image
                  accessibilityLabel="Ảnh xem trước"
                  source={photo(slide)}
                  resizeMode="contain"
                  style={{
                    width: "100%",
                    height: 248,
                    backgroundColor: c.paper,
                    borderRadius: 16,
                  }}
                />
                <Line>
                  {form.photoIds.map((id, i) => (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={"Xem ảnh " + (i + 1)}
                      key={id}
                      onPress={() => selectSlide(id)}
                    >
                      <Image
                        source={photo(id)}
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 10,
                          borderWidth: id === slide ? 2 : 0,
                          borderColor: c.primary,
                        }}
                      />
                    </Pressable>
                  ))}
                </Line>
                <Text style={{ color: c.muted }}>
                  {areas.data?.find(
                    (a: { id: string; name: string }) => a.id === form.area,
                  )?.name ?? "Khu vực đã chọn"}
                </Text>
                <Text style={{ fontWeight: "700", fontSize: 20, color: c.ink }}>
                  {form.title}
                </Text>
                {text(
                  (available.find((x) => x.id === form.categoryId)?.name ??
                    "Danh mục đã chọn") +
                    " · " +
                    ({
                      NEW: "Mới",
                      LIKE_NEW: "Như mới",
                      GOOD: "Còn tốt",
                      FAIR: "Đã qua sử dụng",
                      POOR: "Cần sửa chữa",
                    }[form.condition] ?? form.condition),
                )}
                <Text
                  style={{ fontWeight: "700", fontSize: 19, color: c.primary }}
                >
                  {Number(form.price).toLocaleString("vi-VN") + " ₫"}
                </Text>
                {text(form.description)}
                {publishing && (
                  <Sheet
                    title={editing ? "Lưu thay đổi?" : "Đăng bán sản phẩm?"}
                    close={() => confirmPublish(false)}
                  >
                    {text(
                      form.title +
                        " · " +
                        Number(form.price).toLocaleString("vi-VN") +
                        " ₫",
                    )}
                    <Action
                      label="Xác nhận"
                      disabled={busy}
                      onPress={() => {
                        confirmPublish(false);
                        void run(publish);
                      }}
                    />
                    <Action
                      kind="light"
                      label="Hủy"
                      onPress={() => confirmPublish(false)}
                    />
                  </Sheet>
                )}
              </View>
            )}
          </View>
        </>
      )}
      {manage && (
        <>
          {mine.isLoading && (
            <ActivityIndicator
              accessibilityLabel="Đang tải tin"
              color={c.primary}
            />
          )}
          {mine.isError &&
            text(
              "Không tải được danh sách. Kiểm tra kết nối hoặc quyền truy cập.",
            )}
          {mine.isError && (
            <Action
              label="Tải lại tin của tôi"
              onPress={() => mine.refetch()}
            />
          )}
          {inventory && (
            <Box tint>
              <Text style={{ fontSize: 17, fontWeight: "700", color: c.ink }}>
                Tổng quan tin đăng
              </Text>
              <Line>
                {["ALL", "ACTIVE", "SOLD", "HIDDEN"].map((k) => (
                  <View
                    key={k}
                    style={{ flexGrow: 1, minWidth: 52, alignItems: "center" }}
                  >
                    <Text
                      style={{
                        color: c.primary,
                        fontSize: 21,
                        fontWeight: "700",
                      }}
                    >
                      {
                        inventory.filter(
                          (x) =>
                            x.status !== "DELETED" &&
                            (k === "ALL" || x.status === k),
                        ).length
                      }
                    </Text>
                    <Text style={{ fontSize: 12, color: c.ink }}>
                      {k === "ALL" ? "Tổng tin" : labels[k]}
                    </Text>
                  </View>
                ))}
              </Line>
            </Box>
          )}
          {inventory && (
            <Line>
              <FocusInput
                accessibilityLabel="Tìm tin đăng"
                placeholder="Tìm kiếm tin đăng của bạn"
                placeholderTextColor={c.muted}
                style={{
                  flex: 1,
                  minWidth: 145,
                  color: c.ink,
                  backgroundColor: c.card,
                  borderRadius: 13,
                  padding: 13,
                }}
                value={query}
                onChangeText={search}
              />
              <Action
                label={orders[order]! + "  ↓"}
                kind="light"
                onPress={() => sortMenu(true)}
              />
            </Line>
          )}
          {sorting && (
            <Sheet title="Sắp xếp tin đăng" close={() => sortMenu(false)}>
              {orders.map((name, i) => (
                <Action
                  key={name}
                  kind={i === order ? "primary" : "light"}
                  label={name}
                  onPress={() => {
                    sort(i);
                    sortMenu(false);
                  }}
                />
              ))}
            </Sheet>
          )}
          {inventory && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {["ALL", "ACTIVE", "SOLD", "HIDDEN"].map((id) => (
                <Action
                  key={id}
                  compact
                  kind={filter === id ? "primary" : "light"}
                  label={
                    id === "ALL"
                      ? "Tất cả"
                      : id === "HIDDEN"
                        ? "Đã ẩn"
                        : labels[id]!
                  }
                  hint={
                    (filter === id ? "✓ " : "") +
                    (id === "ALL" ? "Tất cả" : labels[id]) +
                    " (" +
                    inventory.filter(
                      (x) =>
                        x.status !== "DELETED" &&
                        (id === "ALL" || x.status === id),
                    ).length +
                    ")"
                  }
                  onPress={() => setFilter(id)}
                />
              ))}
            </View>
          )}
          {inventory && visibleRows.length === 0 && (
            <Box>
              {text(
                query.trim()
                  ? "Không tìm thấy tin phù hợp."
                  : inventory?.length
                    ? "Chưa có tin trong nhóm này."
                    : "Bạn chưa có tin đăng",
              )}
              <Action
                label={query.trim() ? "Xóa tìm kiếm" : "Đăng tin mới"}
                onPress={() => (query.trim() ? search("") : mode(false))}
              />
            </Box>
          )}
          {visibleRows?.map((row) => (
            <View
              key={row.id}
              style={{
                padding: 14,
                gap: 10,
                backgroundColor: c.card,
                borderRadius: 16,
              }}
            >
              {row.id === focus &&
                intent === "notification" &&
                text("Tin từ thông báo")}
              <Line>
                {!!row.coverId && (
                  <Image
                    accessibilityLabel="Ảnh bìa"
                    style={{ width: 78, height: 78, borderRadius: 12 }}
                    source={photo(row.coverId)}
                  />
                )}
                <View style={{ flex: 1, gap: 5 }}>
                  {text(row.title + " · " + (labels[row.status] ?? row.status))}
                  <Text
                    style={{
                      color: c.primary,
                      fontSize: 17,
                      fontWeight: "700",
                    }}
                  >
                    {row.priceVnd?.toLocaleString("vi-VN")} ₫
                  </Text>
                </View>
              </Line>
              {!!row.moderationReason &&
                text("Lý do xử lý: " + row.moderationReason)}
              <Line>
                <Action
                  kind="plain"
                  label="Trao đổi"
                  onPress={() => threads(row.id)}
                />
                {["ACTIVE", "HIDDEN", "SOLD"].includes(row.status) && (
                  <Action
                    kind="light"
                    label="Tùy chọn tin đăng"
                    onPress={() => menu(row.id)}
                  />
                )}
              </Line>
            </View>
          ))}
        </>
      )}
      {related && (
        <Related
          owner={owner}
          id={related}
          close={() => threads(undefined)}
          open={(id) => {
            threads(undefined);
            navigation?.navigate("Chat", { id });
          }}
        />
      )}
      {options && (
        <Sheet title="Tùy chọn tin đăng" close={() => menu(undefined)}>
          {text(options.title)}
          {["ACTIVE", "HIDDEN"].includes(options.status) && (
            <Action
              label="Sửa tin"
              kind="light"
              onPress={() => {
                menu(undefined);
                void run(async () => {
                  await draft.ensureSaved();
                  begin(options);
                });
              }}
            />
          )}
          {(options.status === "ACTIVE"
            ? ["SOLD", "HIDDEN", "DELETED"]
            : ["ACTIVE", "DELETED"]
          ).map((status) => (
            <Action
              key={status}
              kind={status === "DELETED" ? "danger" : "plain"}
              label={
                (
                  {
                    SOLD: "Đã bán",
                    HIDDEN: "Ẩn tin",
                    ACTIVE: "Đăng lại",
                    DELETED: "Xóa tin",
                  } as Record<string, string>
                )[status]!
              }
              onPress={() => {
                menu(undefined);
                setRequest({ row: options, status });
              }}
            />
          ))}
        </Sheet>
      )}
      {request && (
        <Sheet
          title={
            (
              {
                DELETED: "Xóa tin?",
                HIDDEN: "Ẩn tin?",
                ACTIVE: "Đăng lại tin?",
                SOLD: "Đánh dấu đã bán?",
              } as Record<string, string>
            )[request.status]!
          }
          close={() => setRequest(undefined)}
        >
          {text(request.row.title)}
          {text(
            request.status === "DELETED"
              ? "Bạn không thể khôi phục tin từ ứng dụng sau khi xóa."
              : request.status === "ACTIVE"
                ? "Tin sẽ hiển thị lại với người mua."
                : "Tin sẽ không còn xuất hiện trong danh sách đang bán.",
          )}
          <Action
            kind={request.status === "DELETED" ? "danger" : "primary"}
            label="Xác nhận"
            disabled={busy}
            onPress={() => {
              setRequest(undefined);
              void run(async () => {
                try {
                  return await transition(request.row, request.status);
                } catch (e) {
                  await refresh();
                  if ((e as { status?: number }).status === 409)
                    throw Error("Tin đã thay đổi. Kiểm tra lại danh sách.");
                  throw e;
                }
              });
            }}
          />
          <Action
            label="Hủy"
            kind="light"
            onPress={() => setRequest(undefined)}
          />
        </Sheet>
      )}
    </Canvas>
  );
}
