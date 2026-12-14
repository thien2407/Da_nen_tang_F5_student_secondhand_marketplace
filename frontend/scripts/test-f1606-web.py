from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, subprocess, base64

root = Path(sys.argv[1]).resolve()
assert (root / "index.html").is_file()
frontend = Path(__file__).resolve().parents[1]
bundle = subprocess.check_output(
    [
        "node",
        "-e",
        """const ts=require('typescript'),fs=require('fs');
for(const file of ['domain/DraftRepository','data/webDrafts']){
const source=fs.readFileSync('src/features/drafts/'+file+'.ts','utf8');
console.log(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)
}""",
    ],
    cwd=frontend,
    encoding="utf8",
)
draft_test = (frontend / "tests/webDrafts.browser.js").read_text("utf8")
base = "http://127.0.0.1:3176"
owner = "00000000-0000-4000-8000-000000000001"
listing = "00000000-0000-4000-8000-000000000002"
sold = True
writes = []
deletes = []


def route(r):
    u = r.request.url.split("?")[0]
    if not u.startswith(base + "/"):
        return r.abort()
    path = u[len(base) :]
    if r.request.method == "DELETE":
        deletes.append(True)
    if path.startswith("/api/"):
        data = {"items": []}
        if path.endswith("/me"):
            data = dict(id=owner, role="USER", restriction=None)
        if path.endswith("/auth/refresh"):
            data = dict(accountId=owner, sessionId=listing, accessToken="local")
        if path.endswith("/listings"):
            data = {
                "items": [
                    dict(
                        id=listing,
                        title="Laptop test",
                        priceVnd=1000,
                        photoIds=[],
                        categoryId=owner,
                        condition="GOOD",
                        area="VKU",
                        createdAt="2026-12-14T00:00:00Z",
                    )
                ]
            }
        if path.endswith("/categories"):
            data = {"items": [dict(id=owner, name="Sách")]}
        if path.endswith(("/favorites", "/favorites/changes")):
            data = {
                "items": [
                    dict(
                        listingId=listing,
                        present=True,
                        version=1,
                        revision="1",
                        deletedAt=None,
                        availability="SOLD" if sold else "ACTIVE",
                        snapshot=None
                        if sold
                        else dict(id=listing, title="Laptop test", priceVnd=1000),
                    )
                ]
            }
        if path.endswith("/favorite"):
            writes.append(r.request.post_data_json)
        if path.endswith("/listings/" + listing) and not sold:
            data = dict(
                id=listing,
                title="Laptop test",
                seller=dict(id=listing, publicName="Seller"),
            )
        if path.endswith("/reports") or path.endswith("/me/reports/" + owner):
            data = dict(
                id=owner,
                listingId=listing,
                status="RESOLVED" if resolved else "PENDING",
                decisionReason="Đã xử lý" if resolved else None,
                reason="R02",
                createdAt="2026-12-14T00:00:00Z",
            )
        if path.endswith("/listings/" + listing) and sold:
            return r.fulfill(
                status=404, json=dict(code="LISTING_SOLD", message="Tin đã bán.")
            )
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
        page = b.new_page(viewport=dict(width=w, height=h))
        page.route("**/*", route)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:150]))
        page.set_default_timeout(4000)
        page.goto(base + "/sell")
        page.wait_for_timeout(1100)
        txt = page.get_by_text
        assert page.evaluate(
            "async()=>{const exports={};"
            + bundle
            + "\n"
            + draft_test
            + "\nreturn checkDrafts(exports.webDrafts(exports.checkDraft))}"
        )
        page.context.set_offline(True)
        txt("+ Thêm ảnh", exact=True).click()
        with page.expect_file_chooser() as chooser:
            txt("Chọn từ thư viện", exact=True).click()
        jpeg = page.evaluate(
            """()=>{const c=document.createElement('canvas');c.width=240;c.height=200;c.getContext('2d').fillRect(3,4,120,100);return c.toDataURL('image/jpeg').split(',')[1]}"""
        )
        chooser.value.set_files(
            dict(name="test.jpg", mimeType="image/jpeg", buffer=base64.b64decode(jpeg))
        )
        txt("Bỏ ảnh", exact=True).click()
        txt("Xác nhận bỏ ảnh", exact=True).click()
        txt("Bỏ ảnh", exact=True).wait_for(state="hidden")
        assert not deletes
        txt("+ Thêm ảnh", exact=True).click()
        with page.expect_file_chooser() as chooser:
            txt("Chọn từ thư viện", exact=True).click()
        chooser.value.set_files(
            dict(name="test.jpg", mimeType="image/jpeg", buffer=base64.b64decode(jpeg))
        )
        txt("Bỏ ảnh", exact=True).wait_for()
        assert not deletes
        page.get_by_label("Tên sản phẩm", exact=True).fill("Laptop thử")
        page.get_by_label("Giá (VNĐ)", exact=True).fill("123456")
        txt("Đã lưu nháp trên máy", exact=True).first.wait_for()
        page.wait_for_timeout(250)
        page.context.set_offline(False)
        page.reload()
        txt("Bản nháp (1)", exact=True).click()
        txt("Mở nháp", exact=True).click()
        page.wait_for_timeout(350)
        assert (
            page.get_by_label("Tên sản phẩm", exact=True).input_value() == "Laptop thử"
        )
        assert (
            page.get_by_label("Giá (VNĐ)", exact=True)
            .input_value()
            .replace(".", "")
            .replace(",", "")
            == "123456"
        )
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert "1/5" in page.locator("body").inner_text()
        print(w, "draft ok")
        page.goto(base + "/favorites")
        page.wait_for_timeout(650)
        txt("Đã bán ·", exact=False).first.click()
        page.wait_for_timeout(500)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert "Tin đã bán." in page.locator("body").inner_text()
        sold = False
        writes.clear()
        page.goto(base + "/market")
        page.wait_for_timeout(650)
        page.context.set_offline(True)
        page.wait_for_timeout(350)
        page.get_by_label("♥ Đã lưu").first.click()
        txt("Chờ đồng bộ · Lưu tin").first.click()
        txt("Chờ đồng bộ · Bỏ lưu").first.click()
        txt("Chờ đồng bộ · Lưu tin").first.wait_for()
        assert not writes
        page.context.set_offline(False)
        page.wait_for_timeout(850)
        print(w, "sold and offline favorite ok")
        assert len(writes) == 1 and writes[0]["present"] is False
        resolved = False
        page.goto(base + "/moderation/C05/" + listing)
        txt("Sản phẩm bị cấm", exact=True).click()
        txt("Gửi báo cáo", exact=True).last.click()
        txt("Xem kết quả", exact=True).click()
        txt("Chưa có quyết định.", exact=True).wait_for()
        assert txt("Xem kết quả", exact=True).count() == 0
        resolved = True
        txt("Cập nhật", exact=True).click()
        txt("Đã xử lý", exact=True).last.wait_for()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(w, "report result ok")
        sold = True
        assert not errors, errors
        page.close()
    b.close()
