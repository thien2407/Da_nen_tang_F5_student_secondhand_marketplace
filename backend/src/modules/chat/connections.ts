import type { Delivery, Publisher } from "./delivery";

type Session = { accountId: string; sessionId: string };
type Connection = {
  send: (name: Delivery["name"], payload: Delivery["payload"]) => void;
  close: () => void;
};
type Authorize = (credential: string) => Promise<Session>;
type Verify = (session: Session) => Promise<boolean>;

export function accountConnections(authorize: Authorize, valid: Verify) {
  const members = new Map<string, Map<Connection, Session>>();
  const pending = new Set<Set<string>>();

  async function attach(credential: string, connection: Connection) {
    const revoked = new Set<string>();
    pending.add(revoked);
    let session: Session;
    try {
      session = await authorize(credential);
      if (!(await valid(session)) || revoked.has(session.sessionId))
        throw new Error("Cần xác thực lại phiên.");
    } finally {
      pending.delete(revoked);
    }
    const group =
      members.get(session.accountId) ?? new Map<Connection, Session>();
    members.set(session.accountId, group);
    group.set(connection, session);
    return () => {
      group.delete(connection);
      if (!group.size && members.get(session.accountId) === group)
        members.delete(session.accountId);
    };
  }

  function disconnect(sessionId: string) {
    for (const revoked of pending) revoked.add(sessionId);
    for (const [accountId, group] of members) {
      for (const [connection, session] of group)
        if (session.sessionId === sessionId) {
          group.delete(connection);
          connection.close();
        }
      if (!group.size) members.delete(accountId);
    }
  }

  const publish: Publisher = async ({ accountIds, name, payload }) => {
    await Promise.allSettled(
      [...new Set(accountIds)].flatMap((accountId) =>
        [...(members.get(accountId) ?? [])].map(
          async ([connection, session]) => {
            if (!(await valid(session))) {
              disconnect(session.sessionId);
              return;
            }
            if (members.get(accountId)?.get(connection) === session)
              connection.send(name, payload);
          },
        ),
      ),
    );
  };

  return { attach, disconnect, publish };
}
