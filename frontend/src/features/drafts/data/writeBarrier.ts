// A writer belongs to a single account generation. An old editor cannot
// enqueue work after deletion, even if the same account signs back in.
export function createWriteBarrier() {
  const lanes = new Map<string, { closed: boolean; tail: Promise<void> }>();
  function laneFor(account: string) {
    let lane = lanes.get(account);
    if (!lane) {
      lane = { closed: false, tail: Promise.resolve() };
      lanes.set(account, lane);
    }
    return lane;
  }
  function writer(account: string) {
    const lane = laneFor(account);
    function check() {
      if (lane.closed) throw Error("Tài khoản đã ngừng lưu nháp.");
    }
    function run<T>(work: () => Promise<T>): Promise<T> {
      const result = lane.tail.then(() => {
        check();
        return work();
      });
      lane.tail = result.then(
        () => {},
        () => {},
      );
      return result;
    }
    return { run, check };
  }
  async function clear(account: string, remove: () => Promise<void>) {
    const lane = laneFor(account);
    lane.closed = true;
    await lane.tail;
    await remove();
  }
  function authenticated(account: string) {
    if (lanes.get(account)?.closed) lanes.delete(account);
  }
  return { writer, clear, authenticated };
}
