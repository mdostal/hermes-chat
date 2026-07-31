import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadSlackCredentials } from '../credentials';

let tmpDir: string | undefined;

function writeCredFile(contents: string): string {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hermes-slack-env-'));
  const credPath = path.join(tmpDir, 'slack.env');
  fs.writeFileSync(credPath, contents);
  return credPath;
}

afterEach(() => {
  if (tmpDir) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    tmpDir = undefined;
  }
});

describe('loadSlackCredentials', () => {
  it('loads Socket Mode credentials when SLACK_APP_TOKEN is present', () => {
    const credPath = writeCredFile(
      [
        '# Dostal Technology Slack tokens',
        'SLACK_BOT_TOKEN=xoxb-test-token',
        'SLACK_APP_TOKEN=xapp-test-token',
        'SLACK_SIGNING_SECRET=test-signing-secret',
        '',
      ].join('\n'),
    );

    const creds = loadSlackCredentials(credPath);

    expect(creds).toEqual({
      botToken: 'xoxb-test-token',
      appToken: 'xapp-test-token',
      signingSecret: 'test-signing-secret',
      socketMode: true,
    });
  });

  it('falls back to HTTP mode when SLACK_APP_TOKEN is absent', () => {
    const credPath = writeCredFile(
      ['SLACK_BOT_TOKEN=xoxb-test-token', 'SLACK_SIGNING_SECRET=test-signing-secret', ''].join(
        '\n',
      ),
    );

    const creds = loadSlackCredentials(credPath);

    expect(creds).toEqual({
      botToken: 'xoxb-test-token',
      appToken: undefined,
      signingSecret: 'test-signing-secret',
      socketMode: false,
    });
  });

  it('throws a clear error when the credentials file is missing', () => {
    const missingPath = path.join(os.tmpdir(), 'hermes-slack-env-missing', 'slack.env');

    expect(() => loadSlackCredentials(missingPath)).toThrowError(/not found at/);
  });

  it('throws a clear error when SLACK_BOT_TOKEN is missing', () => {
    const credPath = writeCredFile('SLACK_SIGNING_SECRET=test-signing-secret\n');

    expect(() => loadSlackCredentials(credPath)).toThrowError(/missing SLACK_BOT_TOKEN/);
  });

  it('throws a clear error when neither SLACK_APP_TOKEN nor SLACK_SIGNING_SECRET is set', () => {
    const credPath = writeCredFile('SLACK_BOT_TOKEN=xoxb-test-token\n');

    expect(() => loadSlackCredentials(credPath)).toThrowError(/SLACK_APP_TOKEN.*SLACK_SIGNING_SECRET/);
  });
});
