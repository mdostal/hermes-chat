import { describe, expect, it } from 'vitest';
import { handleCommand } from '../handlers/commands';

describe('handleCommand', () => {
  it('acknowledges the command and notes it is not yet wired up', () => {
    expect(handleCommand('route', '')).toBe(
      "`/route` received — Trigger or inspect Auriga swarm routing. This capability isn't wired up yet; it's coming in a follow-up story.",
    );
  });

  it('echoes trimmed command arguments back to the user', () => {
    expect(handleCommand('stats', '  last 24h  ')).toBe(
      "`/stats` (`last 24h`) received — Fetch Argus observability stats. This capability isn't wired up yet; it's coming in a follow-up story.",
    );
  });
});
