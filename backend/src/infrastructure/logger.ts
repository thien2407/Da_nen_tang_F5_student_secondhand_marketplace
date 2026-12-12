import pino, { type DestinationStream } from "pino";

export function createLogger(destination?: DestinationStream) {
  const options = {
    level: destination || process.env.NODE_ENV !== "test" ? "info" : "silent",
    base: undefined,
    redact: {
      paths: ["password", "token", "accessToken", "refreshToken", "authorization",
        "headers", "body", "req", "res", "photo", "message", "cookie"],
      remove: true,
    },
  };
  return destination ? pino(options, destination) : pino(options);
}

export const logger = createLogger();
