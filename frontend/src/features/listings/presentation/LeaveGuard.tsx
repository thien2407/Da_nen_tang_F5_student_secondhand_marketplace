import {
  usePreventRemove,
  type NavigationAction,
} from "@react-navigation/native";
export function LeaveGuard({
  blocked,
  attempt,
}: {
  blocked: boolean;
  attempt: (a: NavigationAction) => void;
}) {
  usePreventRemove(blocked, ({ data }) => attempt(data.action));
  return null;
}
