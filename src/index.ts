import pino from "pino";
import { startBot } from "./bot/index";

export { createBot, startBot } from "./bot/index";
export { loadSlackCredentials } from "./bot/credentials";

const logger = pino({ name: "hermes-chat" });

if (require.main === module) {
  startBot().catch((error: unknown) => {
    logger.error({ err: error }, "Hermes bot failed to start");
    process.exitCode = 1;
  });
}
