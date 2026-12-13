type Status = { isConnected?: boolean; isInternetReachable?: boolean };
type Network = {
  getNetworkStateAsync(): Promise<Status>;
  addNetworkStateListener(fn: (event: Status) => void): { remove(): void };
};

export function monitor(
  network: Network,
  update: (online: boolean | null) => void,
) {
  let live = true;
  let changed = false;
  function publish(event: Status) {
    if (live)
      update(
        event.isConnected === false
          ? false
          : (event.isInternetReachable ?? event.isConnected ?? null),
      );
  }
  const subscription = network.addNetworkStateListener((event) => {
    changed = true;
    publish(event);
  });
  network
    .getNetworkStateAsync()
    .then((event) => {
      if (!changed) publish(event);
    })
    .catch(() => {
      if (live && !changed) update(null);
    });
  return () => {
    live = false;
    subscription.remove();
  };
}
