import { describe, expect, it } from 'vitest';
import { HELP_TEXT, parseIntent, routeMessage } from '../handlers/messages';

describe('parseIntent', () => {
  it.each([
    ['can you route this plan for me', 'route'],
    ['what are the current stats', 'stats'],
    ['kick off a plan please', 'plan'],
    ['show me the board', 'board'],
  ] as const)('matches %j to %s', (text, expected) => {
    expect(parseIntent(text)).toBe(expected);
  });

  it('returns null when nothing matches', () => {
    expect(parseIntent('good morning!')).toBeNull();
  });
});

describe('routeMessage', () => {
  it('routes recognized intents to the command handler output', () => {
    expect(routeMessage('check the stats')).toMatch(/^`\/stats`/);
  });

  it('falls back to help text for unrecognized messages', () => {
    expect(routeMessage('hello there')).toBe(HELP_TEXT);
  });
});
