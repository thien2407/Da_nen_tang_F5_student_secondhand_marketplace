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
  await repo.preparePublish(a, id, "body", "first", 1);
  await repo.rememberUpload(a, id, "first", photo, "asset");
  await repo.save(input, 1);
  const retry = await repo.preparePublish(a, id, "body", "second", 2);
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
    (await repo.preparePublish(a, id, "edited", "second", 3)).key === "second",
  );
  for (const stale of [
    repo.remove(a, id, 2),
    repo.preparePublish(a, id, "old", "key", 2),
  ]) {
    check(
      await stale.then(
        () => false,
        (e) => e.name === "DraftConflict",
      ),
    );
  }
  await repo.clearForDeletion(a);
  check(
    await repo.save(input, 3).then(
      () => false,
      (e) => e.name === "DraftGone",
    ),
  );
  check(!(await repo.find(a, id)) && (await repo.list(b)).length === 1);
  await repo.remove(b, id, 1);
  check(
    await repo.save({ ...input, accountId: b }, 1).then(
      () => false,
      (e) => e.name === "DraftGone",
    ),
  );
  check(!(await repo.find(b, id)));
  return true;
}
