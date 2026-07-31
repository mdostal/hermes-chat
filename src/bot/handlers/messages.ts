import type { App } from '@slack/bolt';
import type { Logger } from 'pino';
import { COMMAND_NAMES, handleCommand, type CommandName } from './commands';

export const HELP_TEXT =
  "I didn't recognize that request. Try a slash command (`/route`, `/stats`, `/plan`, `/board`) " +
  'or mention one of those words in your message.';

const INTENT_KEYWORDS: Record<CommandName, string[]> = {
  route: ['route', 'routing'],
  stats: ['stats', 'statistics', 'metrics'],
  plan: ['plan', 'planning'],
  board: ['board', 'kanban', 'tickets'],
};

/** Best-effort natural language intent match; slash commands remain the precise path. */
export function parseIntent(text: string): CommandName | null {
  const normalized = text.toLowerCase();
  for (const name of COMMAND_NAMES) {
    if (INTENT_KEYWORDS[name].some((keyword) => normalized.includes(keyword))) {
      return name;
    }
  }
  return null;
}

export function routeMessage(text: string): string {
  const intent = parseIntent(text);
  return intent ? handleCommand(intent, text) : HELP_TEXT;
}

export function registerMessageHandlers(app: App, logger: Logger): void {
  app.message(async ({ message, say }) => {
    if (!('text' in message) || !message.text) {
      return;
    }
    logger.info({ text: message.text }, 'message received');
    await say(routeMessage(message.text));
  });

  app.event('app_mention', async ({ event, say }) => {
    const text = 'text' in event && typeof event.text === 'string' ? event.text : '';
    logger.info({ text }, 'app_mention received');
    await say(routeMessage(text));
  });
}
