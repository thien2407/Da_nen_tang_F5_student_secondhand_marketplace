import { logger } from "./infrastructure/logger";
import { createApp } from "./app";
import { serverConfig } from "./config/environment";

const { port, stage } = serverConfig(process.env);
createApp().listen(port, () => logger.info({ module: "server", port, stage }, "listening"));
