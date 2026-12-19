import { describe, expect, it } from 'vitest';
import { cleanName, NAME_MAX } from '../components/game/player';

describe('character name', () => {
  it('keeps the name the player typed, without stray spaces', () => {
    expect(cleanName('  Tunih ')).toBe('Tunih');
    expect(cleanName('Ana   Clara')).toBe('Ana Clara');
  });
  it('refuses an empty name', () => {
    expect(cleanName('')).toBe('');
    expect(cleanName('    ')).toBe('');
  });
  it('cuts a name too long to fit beside the portrait', () => {
    expect(cleanName('Maria Antonieta da Silva')).toBe('Maria Antoni');
    expect(cleanName('Maria Antonieta da Silva').length).toBeLessThanOrEqual(NAME_MAX);
  });
});
