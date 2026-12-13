test("C05 mock · upload only on submit, preserve selection on cancellation", async () => {
  const { view, upload, api, go } = await open("C05", "USER", id);
  await view.findByText("Xe P14");
  preparePhoto.mockResolvedValueOnce("file:///test.jpg");
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await view.findByText("Bỏ ảnh");
  expect(upload).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText("Bỏ ảnh"));
  preparePhoto.mockResolvedValueOnce(undefined);
  await fireEvent.press(view.getByText("Chọn ảnh"));
  expect(upload).not.toHaveBeenCalled();
  preparePhoto.mockResolvedValueOnce("file:///proof.jpg");
  await fireEvent.press(view.getByText("Chọn ảnh"));
  await view.findByText("Bỏ ảnh");
  await fireEvent.press(view.getByText("Sản phẩm bị cấm"));
  await fireEvent.press(view.getByText("Gửi báo cáo"));
  await view.findByText("Đã gửi báo cáo");
  expect(upload).toHaveBeenCalledTimes(1);
  expect(api.request).toHaveBeenCalledWith(
    expect.objectContaining({
      url: "/reports",
      data: expect.objectContaining({
        listingId: id,
        reason: "R02",
        evidenceId: owner,
      }),
    }),
  );
  await fireEvent.press(view.getByText("Xem kết quả"));
  expect(go).toHaveBeenCalledWith({ page: "H03", id: owner });
  await view.unmount();
});
test("K07 mock · open the reported listing, not the report ID", async () => {
  const { view, go } = await open("K07", "ADMIN", owner);
  await fireEvent.press(await view.findByText(/Xe P14/));
  expect(go).toHaveBeenCalledWith({ page: "K05", id });
  await view.unmount();
});
test("mock · no session, no admin read", async () => {
  const { view, api, login } = await open("K01", null);
  await fireEvent.press(await view.findByText("Đăng nhập"));
  expect(api.get).not.toHaveBeenCalled();
  expect(login).toHaveBeenCalled();
  await view.unmount();
});
test("K07 mock · racing decision causes refetch", async () => {
  const { api, view } = await open("K07", "ADMIN", owner, {
    request: jest.fn(async () => {
      throw Object.assign(Error("Xung đột"), { status: 409 });
    }),
  });
  await fireEvent.press(await view.findByText("Bắt đầu xem xét"));
  await waitFor(() =>
    expect(
      api.get.mock.calls.filter(([url]) => url === "/admin/reports/" + owner)
        .length,
    ).toBeGreaterThan(1),
  );
  await view.findByText(/Xung đột/);
  await view.unmount();
});
