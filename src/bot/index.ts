import { App } from '@slack/bolt';
import pino, { type Logger } from 'pino';
import { loadSlackCredentials, type SlackCredentials } from './credentials';
import { registerCommandHandlers } from './handlers/commands';
import { registerMessageHandlers } from './handlers/messages';

const defaultLogger = pino({ name: 'hermes-bot' });

const DEFAULT_HTTP_PORT = 3000;

export function createBot(credentials: SlackCredentials, logger: Logger = defaultLogger): App {
  const app = credentials.socketMode
    ? new App({ token: credentials.botToken, appToken: credentials.appToken, socketMode: true })
    : new App({ token: credentials.botToken, signingSecret: credentials.signingSecret });

  registerCommandHandlers(app, logger);
  registerMessageHandlers(app, logger);

  logger.info({ socketMode: credentials.socketMode }, 'Hermes bot configured');

  return app;
}

/**
 * Loads credentials from ~/.hermes/slack.env (or credPath) and starts the bot, failing fast
 * with a clear message when credentials are missing or invalid so users aren't left guessing.
 */
export async function startBot(credPath?: string, logger: Logger = defaultLogger): Promise<App> {
  let credentials: SlackCredentials;
  try {
    credentials = loadSlackCredentials(credPath);
  } catch (error) {
    logger.error({ err: error }, 'Failed to load Slack credentials');
    throw error;
  }

  const app = createBot(credentials, logger);

  if (credentials.socketMode) {
    await app.start();
  } else {
    const port = Number(process.env.PORT) || DEFAULT_HTTP_PORT;
    await app.start(port);
  }

  logger.info({ socketMode: credentials.socketMode }, 'Hermes bot started');
  return app;
}
