type Notice = {
  notificationId: string;
  recipientId: string;
};

type Target = {
  id: string;
  accountId: string;
  sessionId: string;
  expoPushToken: string;
};

type ProviderResult =
  | { status: "accepted"; ticketId: string }
  | { status: "unregistered" }
  | { status: "retry" };

type Dependencies = {
  activeTargets: (accountId: string) => Promise<readonly Target[]>;
  send: (input: {
    token: string;
    data: { notificationId: string; accountId: string; sessionId: string };
  }) => Promise<ProviderResult>;
  disable: (deviceId: string, token: string) => Promise<unknown>;
};

export function pushNoticeDelivery({
  activeTargets,
  send,
  disable,
}: Dependencies) {
  return async ({ notificationId, recipientId }: Notice) => {
    const targets = await activeTargets(recipientId);
    return Promise.allSettled(
      targets
        .filter((target) => target.accountId === recipientId)
        .map(async ({ id, accountId, sessionId, expoPushToken }) => {
          const result = await send({
            token: expoPushToken,
            data: { notificationId, accountId, sessionId },
          });
          if (result.status === "unregistered")
            await disable(id, expoPushToken);
          return { deviceId: id, token: expoPushToken, ...result };
        }),
    );
  };
}
