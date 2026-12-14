// Execute in an isolated browser origin with the compiled repository.
async function checkDrafts(repo) {
  const a = crypto.randomUUID(),
    b = crypto.randomUUID(),
    id = crypto.randomUUID();
  const photo = "data:image/jpeg;base64,/9j/";
  const input = {
    id,
    accountId: a,
    title: "Máy",
    priceText: "010",
    photoPaths: [photo],
    coverIndex: 0,
    schemaVersion: 1,
  };
  const check = (v) => {
    if (!v) throw Error("Web draft regression");
  };
  await repo.save(input);
  await repo.save({ ...input, accountId: b, title: "B" });
  check(
    (await repo.list(a)).length === 1 && (await repo.find(b, id)).title === "B",
  );
  await repo.preparePublish(a, id, "body", "first");
  await repo.rememberUpload(a, id, "first", photo, "asset");
  await repo.save(input, 1);
  const retry = await repo.preparePublish(a, id, "body", "second");
  check(retry.key === "first" && retry.uploads[photo] === "asset");
  await repo.save({ ...input, title: "Edited" }, 2);
  check(
    await repo.save(input, 2).then(
      () => false,
      (e) => e.name === "DraftConflict",
    ),
  );
  check((await repo.find(a, id)).title === "Edited");
  check(
    (await repo.preparePublish(a, id, "edited", "second")).key === "second",
  );
  await repo.clearForDeletion(a);
  check(!(await repo.find(a, id)) && (await repo.list(b)).length === 1);
  await repo.remove(b, id);
  check(!(await repo.find(b, id)));
  return true;
}
