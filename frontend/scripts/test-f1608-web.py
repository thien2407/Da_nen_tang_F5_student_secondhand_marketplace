from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

root = Path(sys.argv[1]).resolve()
base = "http://127.0.0.1:3176"
owner = "00000000-0000-4000-8000-000000000001"
listing = "00000000-0000-4000-8000-000000000002"

import time, datetime

calls = []
writes = []


def route(r):
    u = r.request.url.split("?")[0]
    if not u.startswith(base + "/"):
        return r.abort()
    path = u[len(base) :]
    if path.startswith("/api/"):
        data = {"items": []}
        if path.endswith("/auth/refresh"):
            data = dict(accountId=owner, sessionId=listing, accessToken="local")
        if path.endswith("/me"):
            data = dict(id=owner, role="ADMIN", restriction=None)
        if path.endswith("/users/" + listing):
            if not calls:
                calls.append(time.time())
            calls.append(time.time())
            end = calls[0] + 1.5
            limit = (
                dict(
                    id=owner,
                    endsAt=datetime.datetime.fromtimestamp(
                        end, datetime.timezone.utc
                    ).isoformat(),
                    reason="Spam",
                    violationType="Spam",
                    severity="Nhẹ",
                )
                if time.time() < end + 0.8
                else None
            )
            data = dict(
                id=listing,
                role="USER",
                publicName="User",
                createdAt="2026-12-14T00:00:00Z",
                status="ACTIVE",
                restriction=limit,
                listings=1,
                reports=0,
            )
        if path.endswith("/restrictions"):
            writes.append(r.request.post_data_json)
        if path.endswith("/categories"):
            data = {"items": [dict(id=owner, name="Sách")]}
        return r.fulfill(
            json={"data": data, "meta": {"nextCursor": None}, "requestId": "local"}
        )
    file = root / path.lstrip("/")
    r.fulfill(
        path=str(
            file
            if file.is_file() and root in file.resolve().parents
            else root / "index.html"
        )
    )


with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome", headless=True)
    for w, h in [(320, 640), (390, 844), (768, 1024), (1366, 768)]:
        page = b.new_context(viewport=dict(width=w, height=h)).new_page()
        page.route("**/*", route)
        page.on("pageerror", lambda e: print("ERROR", str(e)[:150]))
        page.set_default_timeout(4000)
        page.goto(base + "/sell")
        page.wait_for_timeout(1100)

        def field(p):
            return p.get_by_label("Tên sản phẩm", exact=True)

        def write(p, value):
            field(p).fill(value)
            p.wait_for_timeout(400)

        def reopen(p):
            p.goto(base + "/sell")
            p.get_by_text("Bản nháp (1)", exact=True).click()
            p.get_by_text("Mở nháp", exact=True).click()
            p.wait_for_timeout(400)
            print("open", field(p).input_value())

        write(page, "Old")
        two = page.context.new_page()
        two.route("**/*", route)
        two.set_default_timeout(4000)
        reopen(two)
        write(page, "Updated by A")
        two.get_by_label("Giá (VNĐ)", exact=True).fill("120000")
        two.wait_for_timeout(400)
        two.get_by_text("Nháp đã thay đổi ở tab khác", exact=True).wait_for()
        two.get_by_text("Tải lại nháp mới nhất", exact=True).click()
        from playwright.sync_api import expect

        expect(field(two)).to_have_value("Updated by A")

        page.get_by_text("Bản nháp (1)", exact=True).click() if not page.get_by_text(
            "Xóa nháp", exact=True
        ).is_visible() else None
        page.get_by_text("Xóa nháp", exact=True).click()
        page.get_by_text("Xóa", exact=True).click()
        page.get_by_text("Bản nháp (0)", exact=True).wait_for()
        print("deleted")
        write(two, "Back from B")
        two.get_by_text("Nháp đã bị xóa hoặc đã đăng ở tab khác", exact=True).wait_for()
        expect(page.get_by_text("Bản nháp (0)", exact=True)).to_be_visible()
        two.get_by_text("Lưu thành nháp mới", exact=True).click()
        page.get_by_text("Bản nháp (1)", exact=True).wait_for()
        reopen(page)
        assert field(page).input_value() == "Back from B"
        two.close()
        calls.clear()
        txt = page.get_by_text
        page.goto(base + "/moderation/K03/" + listing)
        early = txt("Khôi phục quyền sớm", exact=True)
        early.wait_for()
        early.wait_for(state="detached", timeout=6000)
        assert len(calls) >= 4
        for label, value in [
            ("Lý do quyết định", "Spam"),
            ("Loại vi phạm", "x" * 101),
            ("Mức độ", "a" * 51),
            ("Hết hạn theo giờ địa phương (YYYY-MM-DD HH:mm)", "2099-12-15"),
        ]:
            page.get_by_label(label, exact=True).fill(value)
        txt("Hết hạn lúc").wait_for()
        assert "23:59" in page.locator("body").inner_text()
        assert txt("Hạn chế đăng bán và gửi tin", exact=True).is_disabled()
        assert not writes
        page.get_by_label("Loại vi phạm", exact=True).fill("x" * 100)
        page.get_by_label("Mức độ", exact=True).fill("a" * 50)
        txt("Hạn chế đăng bán và gửi tin", exact=True).click()
        txt("Xác nhận", exact=True).click()
        page.wait_for_timeout(300)
        assert len(writes) == 1 and writes[0]["endsAt"] == page.evaluate(
            "new Date(2099,11,15,23,59).toISOString()"
        ), writes
        print(len(writes[0]["severity"]), len(writes[0]["violationType"]))
        writes.clear()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(w, h, "PASS")
        page.context.close()
    b.close()
