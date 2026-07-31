import type { App } from '@slack/bolt';
import type { Logger } from 'pino';

export type CommandName = 'route' | 'stats' | 'plan' | 'board';

export const COMMAND_NAMES: CommandName[] = ['route', 'stats', 'plan', 'board'];

const COMMAND_DESCRIPTIONS: Record<CommandName, string> = {
  route: 'Trigger or inspect Auriga swarm routing.',
  stats: 'Fetch Argus observability stats.',
  plan: 'Kick off a Minerva plan.',
  board: 'Query the Multica board.',
};

/** Builds the reply for a recognized command; the real swarm adapters land in follow-up stories. */
export function handleCommand(name: CommandName, text: string): string {
  const description = COMMAND_DESCRIPTIONS[name];
  const withArgs = text.trim() ? ` (\`${text.trim()}\`)` : '';
  return `\`/${name}\`${withArgs} received — ${description} This capability isn't wired up yet; it's coming in a follow-up story.`;
}

export function registerCommandHandlers(app: App, logger: Logger): void {
  for (const name of COMMAND_NAMES) {
    app.command(`/${name}`, async ({ ack, respond, command }) => {
      await ack();
      logger.info({ command: command.command, text: command.text }, 'slash command received');
      await respond(handleCommand(name, command.text));
    });
  }
}
