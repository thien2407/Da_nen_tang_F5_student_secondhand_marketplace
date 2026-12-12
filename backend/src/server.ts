import { logger } from "./infrastructure/logger";
import { createApp } from "./app";

const port = Number(process.env.PORT ?? "3000");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer from 1 to 65535");
}
createApp().listen(port, () => logger.info({ module: "server", port }, "listening"));
