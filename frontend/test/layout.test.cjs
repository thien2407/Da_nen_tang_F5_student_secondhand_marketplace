const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { destination } = require("../src/routes.ts");
const styles = require("../src/styles.json");
const geometry = require("./figma-frames.json");
const overlays = require("../src/overlaySizes.json");
const { arrange } = require("../src/catalog.ts");
test("B06/B07 filter and sort the original product data without mutating it", () => {
  const grid = [...nodes(frames.get(1683))].find(
    (n) => n.action?.name === "Product Grid / Home",
  ).children;
  const original = grid.map((x) => x.action.name);
  assert.equal(arrange(grid, { sort: "3" })[0].action.name, "Product / P03");
  assert.equal(arrange(grid, { sort: "2" })[0].action.name, "Product / P01");
  assert.deepEqual(
    arrange(grid, { category: "2", price: "4" }).map((x) => x.action.name),
    ["Product / P03"],
  );
  assert.equal(arrange(grid, { price: "6", min: "9999999" }).length, 0);
  assert.deepEqual(
    grid.map((x) => x.action.name),
    original,
  );
});
test("Overlay transitions match key Figma actions", () => {
  for (const [id, expected] of [
    [1860, 1941],
    [1860, 1958],
    [2336, 2351],
    [2336, 2242],
    [2242, 2381],
    [2242, 2478],
    [5393, 5412],
    [5393, 5418],
    [5412, 3717],
    [13367, 13378],
    [13367, 13388],
    [20077, 20111],
    [20077, 20129],
    [27420, 27448],
    [27420, 27458],
    [34551, 34200],
  ]) {
    const actions = [...nodes(frames.get(id))].filter((n) => n.action);
    assert.ok(
      actions.some((n) => destination(id, n.action) === expected),
      id + " -> " + expected,
    );
  }
});
const frames = new Map(
  fs
    .readdirSync("src/screens")
    .map((file) => [parseInt(file), require("../src/screens/" + file)]),
);
function* nodes(node) {
  yield node;
  for (const child of node.children ?? []) yield* nodes(child);
}
// Figma 25:15, measured at 1x. Fixture columns: width, height, status bar, scroll viewport.
test("Pinned sections leave the original viewport on all full screens", () => {
  function fixedHeight(node) {
    const s = styles[node.style];
    if (s.position === "absolute") return 0;
    if (s.height) return s.height;
    const kids = node.children ?? [];
    const heights = kids.map(fixedHeight);
    return (
      2 * (s.paddingVertical ?? s.padding ?? 0) +
      (s.flexDirection === "row"
        ? Math.max(0, ...heights)
        : heights.reduce((x, y) => x + y, 0) +
          Math.max(0, kids.length - 1) * (s.gap ?? 0))
    );
  }
  assert.equal(
    frames.size,
    Object.keys(geometry).length + Object.keys(overlays).length,
  );
  for (const [id, root] of frames) {
    if (overlays[id]) {
      const [w, h] = overlays[id];
      assert.ok(h > 0 && h <= 844);
      assert.equal(styles[root.style].width, w, String(id));
      continue;
    }
    const [width, height, status, expected] = geometry[id];
    const viewport = root.children.find((n) => n.type === "scroll");
    if (!status) {
      assert.equal(styles[viewport.children[0].style].width, width, String(id));
      continue;
    }
    assert.equal(styles[viewport.style].width, width, String(id));
    assert.equal(styles[viewport.style].flex, 1, String(id));
    const pinned = root.children
      .filter((n) => n !== viewport)
      .reduce((sum, n) => sum + fixedHeight(n), 0);
    assert.equal(height - status - 34 - pinned, expected, String(id));
  }
});
test("Layouts use valid tokens, bundled assets and existing screens", () => {
  const images = new Set();
  for (const [id, root] of frames) {
    const all = [...nodes(root)];
    assert.ok(
      all.some((n) => n.text),
      String(id),
    );
    for (const n of all) {
      assert.ok(styles[n.style]);
      if (n.asset) {
        assert.ok(fs.statSync("assets/design/" + n.asset).size > 0, n.asset);
        images.add(n.asset);
      }
      if (n.action) {
        const target = destination(id, n.action);
        if (target && target !== -1)
          assert.ok(frames.has(target) || states[target], id + " -> " + target);
      }
    }
  }
  assert.ok(images.size > 100);
});
test("A04 starts registration, while Skip and Login open A05", () => {
  const actions = [...nodes(frames.get(55))]
    .map((n) => n.action)
    .filter(Boolean);
  for (const [label, target] of [
    ["Bắt đầu ngay", 89],
    ["Bỏ qua", 75],
    ["Đã có tài khoản? Đăng nhập", 75],
  ]) {
    const action = actions.find((a) => a.label === label);
    assert.ok(action, label);
    assert.equal(destination(55, action), target, label);
  }
});
test("Main navigation and onboarding", () => {
  for (const [id, ...expected] of [
    [19, 36, 75],
    [36, 55],
    [55, 75],
    [75, 1683, 89, 107],
    [89, 121],
    [150, 244, 166, 184, 222],
    [244, 1683],
    [1790, 1926],
    [1683, 1914, 1860, 1941],
    [2172, 2336, 2351],
    [2336, 2242, 2351],
    [2927, 5393, 4174, 4821],
    [11567, 13367],
    [1683, 9734, 2927, 11196, 26480, 2172, 1790, 17915],
    [2172, 11567, 2192],
    [2927, 4913],
    [4913, 5502],
    [5502, 4950],
    [11196, 11567],
    [26480, 13720, 28460],
  ]) {
    const targets = [...nodes(frames.get(id))]
      .filter((n) => n.action)
      .map((n) => destination(id, n.action));
    for (const target of expected)
      assert.ok(targets.includes(target), id + " -> " + target);
  }
});
test("Every frame has a vertically scrollable region", () => {
  for (const [id, root] of frames)
    assert.ok(
      root.type === "scroll" || root.children.some((n) => n.type === "scroll"),
      String(id),
    );
});
test("Notification filters remove empty date groups and preserve all source rows", () => {
  const { filterRail } = require("../src/railFilters.ts");
  for (const id of [17915, 18101]) {
    const items = [...nodes(frames.get(id))].find((n) =>
      n.children?.some((c) => c.type === "rail"),
    ).children;
    const counts = ["message", "favorite", "listing", "security", "system"].map(
      (key) => {
        const result = filterRail(items, key);
        const count = result.rows
          .filter((n) => n.style === 575)
          .reduce((sum, n) => sum + n.children.length - 1, 0);
        assert.equal(result.empty, count === 0);
        return count;
      },
    );
    assert.deepEqual(counts, id === 17915 ? [2, 2, 2, 1, 3] : [2, 1, 1, 0, 0]);
    assert.equal(filterRail(items, "").rows, items);
  }
});
test("Admin filters match each sample listing and report status", () => {
  const { filterRail } = require("../src/railFilters.ts");
  for (const [id, keys, expected] of [
    [31878, ["Đang bán", "Đã bán", "Đã ẩn", "Có báo cáo"], [4, 1, 1, 1]],
    [
      32807,
      ["Chờ xử lý", "Đang xem xét", "Đã xử lý", "Không vi phạm"],
      [2, 1, 1, 1],
    ],
  ]) {
    const items = [...nodes(frames.get(id))].find((n) =>
      n.children?.some((c) => c.type === "rail"),
    ).children;
    assert.deepEqual(
      keys.map(
        (k) =>
          filterRail(items, k).rows.filter((row) =>
            row.action?.name.startsWith("Management Card"),
          ).length,
      ),
      expected,
    );
  }
});
test("Listing dialog secondary actions only close the top overlay", () => {
  for (const [id, label] of [
    [5477, "Giữ ảnh"],
    [5483, "Tiếp tục chỉnh sửa"],
    [5496, "Tiếp tục chỉnh sửa"],
    [5502, "Kiểm tra lại"],
  ]) {
    const button = [...nodes(frames.get(id))].find(
      (n) => n.action?.label === label,
    );
    assert.ok(button, label);
    assert.equal(destination(id, button.action), -1);
  }
  assert.equal(destination(5502, { name: "", label: "Đăng bán" }), 4950);
});
test("Team review starts on Home without changing auth links or Figma comparison", () => {
  const { prototypeMode, authMenu } = require("../src/prototypeMode.ts");
  assert.deepEqual(prototypeMode(null, null, false), {
    teamReview: true,
    initial: 1683,
  });
  assert.deepEqual(prototypeMode(null, "0", false), {
    teamReview: false,
    initial: 4,
  });
  for (const id of [0, 75, 121, 1933, 2411, 11063, 28460])
    assert.deepEqual(prototypeMode(String(id), null, false), {
      teamReview: false,
      initial: id,
    });
  assert.equal(prototypeMode("26480", null, true).teamReview, false);
  assert.equal(prototypeMode("30596", "1", false).initial, 30596);
  assert.equal(authMenu(26480, "Đăng xuất ›"), true);
  assert.equal(authMenu(27879, "Đổi mật khẩu ›"), true);
  assert.equal(authMenu(26480, "Quản lý tin đăng ›"), false);
  assert.equal(
    destination(34853, { name: "", label: "Mở tổng quan quản trị" }),
    30596,
  );
});
const { registry, shortcuts } = require("../src/scenarios.ts");
const { ids: codes, states } = registry(require("../src/additions.json"));
test("Current Figma routes retain exact report and listing destinations", () => {
  for (const [id, label, expected] of [
    [5118, "Thử lại", 4950],
    [5118, "Chỉnh sửa thông tin", 3237],
    [33229, "Bắt đầu xem xét", 33267],
    [33229, "Xem chi tiết tin đăng", 32379],
  ]) {
    const n = [...nodes(frames.get(id))].find((n) =>
      n.action?.label.startsWith(label),
    );
    assert.equal(destination(id, n.action), expected);
  }
  assert.equal(
    destination(31008, { name: "Admin tab", label: "Báo cáo" }),
    32807,
  );
  assert.equal(codes.K05a, 32379);
});
test("Imported layers, assets and prototype links resolve to bundled screens", () => {
  const extra = require("../src/prototypeFrames.json"),
    pool = require("../src/prototypeLayers.json");
  const known = (target) =>
    target === -1 || frames.has(target) || states[target];
  assert.equal(Object.keys(states).length, 621);
  assert.equal(Object.keys(extra).length, 621);
  for (const [id, [, scroll, indices, links]] of Object.entries(extra)) {
    assert.ok(states[id], id);
    for (const i of indices) {
      const layer = pool[i];
      assert.ok(layer && layer[0] <= scroll.length, id);
      if (["v", "i"].includes(layer[5]))
        assert.ok(fs.existsSync("assets/design/" + layer[6]), layer[6]);
    }
    for (const action of links)
      assert.ok(known(action[5]), id + " -> " + action[5]);
  }
  for (const list of Object.values(shortcuts))
    for (const [, key] of list) assert.ok(codes[key], key);
  for (const list of Object.values(require("../src/prototypeLinks.json")))
    for (const target of Object.values(list)) assert.ok(known(target));
  assert.ok(extra[32379][2].some((i) => pool[i][6] === "Tin đăng mẫu P14"));
  assert.ok(extra[33267][3].some((a) => a[5] === 33521));
});

test("Prototype delays lead to available screens or close the overlay", () => {
  const delays = require("../src/prototypeTimers.json");
  for (const [id, [ms, target]] of Object.entries(delays)) {
    assert.ok(states[id] && ms > 0);
    assert.ok(target === -1 || states[target] || frames.has(target));
    assert.notEqual(+id, target);
  }
});

test("new favorites appear in the grid and management list and can be removed", () => {
  const { createFavorites, findLayout } = require("../src/prototypeData.ts");
  const favorites = createFavorites(
    require("../src/screens/1683.json"),
    require("../src/screens/9734.json"),
    require("../src/screens/10216.json"),
  );
  assert.equal(favorites.isFavorite({}, "P04"), false);
  const changes = { P04: true, P01: false };
  assert.equal(favorites.favoriteIds(changes).length, 6);
  assert.ok(favorites.favoriteIds(changes).includes("P04"));
  assert.equal(favorites.isFavorite(changes, "P01"), false);
  const grid = favorites.favoriteGrid(changes, "2");
  assert.equal(grid.length, 6);
  assert.equal(grid[0].children[0].action.name, "Product / P09");
  assert.ok(
    grid.some((row) => row.children[0].action.name === "Product / P04"),
  );
  const managed = favorites.managedFavorites(changes);
  const p04 = managed.find((row) => row.action?.name === "Manage item / P04");
  assert.match(p04.action.label, /Balo sinh viên 120\.000đ/);
  assert.ok(findLayout(p04, (node) => node.text === "Balo sinh viên"));
  assert.ok(!favorites.favoriteIds({ ...changes, P04: false }).includes("P04"));
});

test("reported listings and review status follow the selected sample report", () => {
  const {
    findLayout,
    firstSampleReport,
    sampleReport,
    reportDetails,
    reportedListing,
    updateReportRows,
  } = require("../src/prototypeData.ts");
  const reports = require("../src/screens/32807.json");
  const template = require("../src/screens/33229.json");
  const first = firstSampleReport(reports);
  const review = reportDetails(template, first, first, true);
  assert.ok(
    findLayout(
      review,
      (node) => node.text === "Đang xem xét" && node.style === 735,
    ),
  );
  assert.ok(
    !findLayout(review, (node) => node.action?.label === "Bắt đầu xem xét"),
  );
  const changed = updateReportRows(reports, { R001: true });
  const firstRow = findLayout(changed, (node) =>
    node.action?.label.startsWith("R001"),
  );
  assert.equal(sampleReport(firstRow.action.label).status, "Đang xem xét");
  const secondRow = findLayout(changed, (node) =>
    node.action?.label.startsWith("R002"),
  );
  const second = sampleReport(secondRow.action.label);
  assert.equal(second.productId, "P15");
  assert.ok(
    findLayout(
      reportDetails(template, first, second, false),
      (node) => node.text === "R002 · Tin đăng mẫu P15",
    ),
  );
  const listing = reportedListing(require("../src/screens/32343.json"), first);
  assert.ok(findLayout(listing, (node) => node.text === "P14"));
  assert.ok(!findLayout(listing, (node) => node.text?.startsWith("P01")));
});

test("listing retry and the admin reports tab have destinations", () => {
  const { findLayout } = require("../src/prototypeData.ts");
  const error = require("../src/screens/5118.json");
  const retry = findLayout(error, (node) => node.action?.label === "Thử lại");
  assert.equal(destination(5118, retry.action), 4950);
  const edit = findLayout(
    error,
    (node) => node.action?.label === "Chỉnh sửa thông tin",
  );
  assert.equal(destination(5118, edit.action, false), 2927);
  const admin = require("../src/screens/31008.json");
  const reportsTab = findLayout(
    admin,
    (node) => node.action?.name === "Nav / Reports",
  );
  assert.equal(destination(31008, reportsTab.action), 32807);
});

test("notification detail uses the selected row from All and Unread inboxes", () => {
  const { notificationForRow } = require("../src/railFilters.ts");
  const { findLayout, notificationDetail } = require("../src/prototypeData.ts");
  const template = require("../src/screens/18852.json");

  function notifications(node) {
    const record = notificationForRow(node);
    return record ? [record] : (node.children ?? []).flatMap(notifications);
  }

  for (const [id, count] of [
    [17915, 10],
    [18101, 4],
  ]) {
    const records = notifications(require("../src/screens/" + id + ".json"));
    assert.equal(records.length, count);
    assert.equal(new Set(records.map((record) => record.id)).size, count);
    for (const record of records) {
      const detail = notificationDetail(template, record);
      assert.equal(
        findLayout(detail, (node) => node.style === 83).text,
        record.title,
      );
      assert.equal(
        findLayout(detail, (node) => node.style === 581).text,
        record.category,
      );
      assert.equal(
        findLayout(detail, (node) => node.style === 582).text,
        record.time,
      );
      const body = findLayout(detail, (node) => node.style === 350);
      if (record.id === "N08") {
        assert.equal(detail, template);
        assert.match(body.children[2].text, /Giữ mật khẩu/);
      } else {
        assert.deepEqual(
          body.children.map((node) => node.text),
          [record.message],
        );
      }
    }
  }
});
