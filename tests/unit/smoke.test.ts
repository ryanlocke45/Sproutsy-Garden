import { describe, expect, it } from 'vitest';
import { copy } from '@/copy';

describe('smoke', () => {
  it('has the app name', () => {
    expect(copy.app.name).toBe('Sproutsy Garden');
  });
});
