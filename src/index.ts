import { App } from "@slack/bolt";
import pino, { type Logger } from "pino";
import YAML from "yaml";

export interface HermesConfig {
  slackBotToken: string;
  slackSigningSecret: string;
  port: number;
}

const defaultLogger = pino({ name: "hermes-chat" });

export function parseHermesConfig(source: string): HermesConfig {
  const parsed = YAML.parse(source) as Partial<HermesConfig> | null;

  return normalizeConfig(parsed ?? {});
}

export function configFromEnv(env: NodeJS.ProcessEnv = process.env): HermesConfig {
  return normalizeConfig({
    slackBotToken: env.SLACK_BOT_TOKEN,
    slackSigningSecret: env.SLACK_SIGNING_SECRET,
    port: env.PORT ? Number(env.PORT) : undefined,
  });
}

export function createHermesApp(
  config: HermesConfig,
  logger: Logger = defaultLogger,
): App {
  const app = new App({
    token: config.slackBotToken,
    signingSecret: config.slackSigningSecret,
  });

  app.event("app_mention", async ({ say }) => {
    await say("Hermes is online.");
  });

  logger.info({ port: config.port }, "Hermes Slack app configured");

  return app;
}

export async function startHermes(
  config: HermesConfig = configFromEnv(),
  logger: Logger = defaultLogger,
): Promise<void> {
  const app = createHermesApp(config, logger);

  await app.start(config.port);
  logger.info({ port: config.port }, "Hermes Slack app started");
}

function normalizeConfig(config: Partial<HermesConfig>): HermesConfig {
  return {
    slackBotToken: readRequiredString(config.slackBotToken, "slackBotToken"),
    slackSigningSecret: readRequiredString(
      config.slackSigningSecret,
      "slackSigningSecret",
    ),
    port: readPort(config.port),
  };
}

function readRequiredString(value: unknown, name: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing required Hermes config value: ${name}`);
  }

  return value;
}

function readPort(value: unknown): number {
  if (value === undefined) {
    return 3000;
  }

  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new Error("Hermes config port must be a positive integer");
  }

  return value;
}

if (require.main === module) {
  startHermes().catch((error: unknown) => {
    defaultLogger.error({ error }, "Hermes Slack app failed");
    process.exitCode = 1;
  });
}
