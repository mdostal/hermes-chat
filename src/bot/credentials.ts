import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import dotenv from 'dotenv';

export interface SlackCredentials {
  botToken: string;
  signingSecret?: string;
  appToken?: string;
  /** true when SLACK_APP_TOKEN is present, meaning the bot should connect via Socket Mode. */
  socketMode: boolean;
}

export function defaultCredentialsPath(): string {
  return path.join(os.homedir(), '.hermes', 'slack.env');
}

/**
 * Loads Slack credentials from the existing dostal_agent env file, preserving its
 * on-disk format/location so the live bot never needs a credential migration.
 */
export function loadSlackCredentials(credPath: string = defaultCredentialsPath()): SlackCredentials {
  if (!fs.existsSync(credPath)) {
    throw new Error(
      `Slack credentials not found at ${credPath}. Create this file with SLACK_BOT_TOKEN and ` +
        'either SLACK_APP_TOKEN (Socket Mode) or SLACK_SIGNING_SECRET (HTTP mode) — see ' +
        'slack.env.example for the expected format.',
    );
  }

  const raw = dotenv.parse(fs.readFileSync(credPath));

  const botToken = requireField(raw, 'SLACK_BOT_TOKEN', credPath);
  const appToken = trimmedOrUndefined(raw.SLACK_APP_TOKEN);
  const signingSecret = trimmedOrUndefined(raw.SLACK_SIGNING_SECRET);
  const socketMode = Boolean(appToken);

  if (!socketMode && !signingSecret) {
    throw new Error(
      `Invalid Slack credentials at ${credPath}: provide SLACK_APP_TOKEN for Socket Mode or ` +
        'SLACK_SIGNING_SECRET for HTTP mode.',
    );
  }

  return { botToken, appToken, signingSecret, socketMode };
}

function requireField(raw: Record<string, string>, key: string, credPath: string): string {
  const value = trimmedOrUndefined(raw[key]);
  if (!value) {
    throw new Error(`Invalid Slack credentials at ${credPath}: missing ${key}.`);
  }
  return value;
}

function trimmedOrUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}
